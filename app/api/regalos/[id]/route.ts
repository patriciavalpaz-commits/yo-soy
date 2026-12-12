// Enlace de descarga de un PDF de regalo. El plan se verifica EN EL SERVIDOR y, además, el bucket es privado con RLS:
// el enlace firmado solo se puede crear con la sesión de alguien que ya hizo su primer pago (o cortesía), y dura 2 minutos.
import { connection, NextResponse } from "next/server";
import { accesoActual } from "@/lib/pausa/acceso";
import { archivoDe, buscarRegalo, planRecibe, regalosAbiertos } from "@/lib/regalos";
import { leerSuscripcion } from "@/lib/suscripcion";
import { supabaseServidor } from "@/lib/supabase/server";

const SIN_CACHE = { "Cache-Control": "private, no-store" };

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  const regalo = buscarRegalo((await params).id);
  if (!regalo) return NextResponse.json({ error: "no existe" }, { status: 404, headers: SIN_CACHE });

  let acceso;
  try {
    acceso = await accesoActual();
  } catch (e) {
    console.error("[regalos] no se pudo revisar el plan", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "no se pudo revisar" }, { status: 503, headers: SIN_CACHE });
  }
  if (acceso === "sin_sesion") return NextResponse.json({ error: "sin sesión" }, { status: 401, headers: SIN_CACHE });
  if (acceso !== "completo") return NextResponse.json({ error: "sin plan" }, { status: 403, headers: SIN_CACHE });

  const supabase = await supabaseServidor();
  // Se revisa el plan real de la cuenta (la política del bucket también lo exige): los regalos se abren con el primer
  // pago, y la agenda además es del plan anual.
  let suscripcion;
  try {
    suscripcion = await leerSuscripcion(supabase);
  } catch (e) {
    console.error("[regalos] no se pudo leer el plan", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "no se pudo revisar" }, { status: 503, headers: SIN_CACHE });
  }
  if (!planRecibe(regalo, suscripcion)) return NextResponse.json({ error: "solo anual" }, { status: 403, headers: SIN_CACHE });
  if (!regalosAbiertos(suscripcion)) return NextResponse.json({ error: "tras el primer pago" }, { status: 403, headers: SIN_CACHE });

  const archivo = archivoDe(regalo, new URL(request.url).searchParams.get("tam"));
  const { data, error } = await supabase.storage.from("regalos").createSignedUrl(archivo, 120, { download: archivo });
  if (error || !data?.signedUrl) {
    console.error("[regalos] no se pudo crear el enlace", regalo.id, error?.message);
    return NextResponse.json({ error: "no disponible" }, { status: 503, headers: SIN_CACHE });
  }
  return NextResponse.json({ url: data.signedUrl }, { headers: SIN_CACHE });
}
