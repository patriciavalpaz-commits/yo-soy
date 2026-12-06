// Enlace de descarga de un PDF de regalo. El plan se verifica EN EL SERVIDOR y, además, el bucket es privado con RLS:
// el enlace firmado solo se puede crear con la sesión de alguien con plan completo, y dura 2 minutos.
import { connection, NextResponse } from "next/server";
import { accesoActual } from "@/lib/pausa/acceso";
import { buscarRegalo } from "@/lib/regalos";
import { supabaseServidor } from "@/lib/supabase/server";

const SIN_CACHE = { "Cache-Control": "private, no-store" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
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
  const { data, error } = await supabase.storage.from("regalos").createSignedUrl(regalo.archivo, 120, { download: regalo.archivo });
  if (error || !data?.signedUrl) {
    console.error("[regalos] no se pudo crear el enlace", regalo.id, error?.message);
    return NextResponse.json({ error: "no disponible" }, { status: 503, headers: SIN_CACHE });
  }
  return NextResponse.json({ url: data.signedUrl }, { headers: SIN_CACHE });
}
