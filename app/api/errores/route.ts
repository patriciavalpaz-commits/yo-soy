// Errores que viven las clientas (Error Boundaries) → error_log, para el resumen de salud del panel (21).
// Mismas defensas que /api/eventos: tamaño acotado, límite por sesión (20/min) y user_id solo desde la sesión.

import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServidor } from "@/lib/supabase/server";

const LIMITE_POR_MINUTO = 20;
const texto = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : null);

export async function POST(request: NextRequest) {
  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ error: "no configurado" }, { status: 503 });

  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = JSON.parse((await request.text()).slice(0, 4096));
  } catch {
    return NextResponse.json({ error: "cuerpo inválido" }, { status: 400 });
  }
  const mensaje = texto(cuerpo.mensaje, 500)?.trim();
  const sesion = texto(cuerpo.session_id, 64);
  if (!mensaje || !sesion || !/^[\w-]{8,64}$/.test(sesion)) return NextResponse.json({ error: "datos inválidos" }, { status: 400 });

  const { count, error: eConteo } = await admin
    .from("error_log")
    .select("id", { count: "exact", head: true })
    .eq("session_id", sesion)
    .gte("creado", new Date(Date.now() - 60_000).toISOString());
  if (eConteo) return NextResponse.json({ error: "procesamiento" }, { status: 500 });
  if ((count ?? 0) >= LIMITE_POR_MINUTO) return NextResponse.json({ error: "demasiados errores" }, { status: 429 });

  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await admin.from("error_log").insert({
    mensaje,
    contexto: texto(cuerpo.contexto, 120),
    ruta: texto(cuerpo.ruta, 200),
    session_id: sesion,
    user_id: user?.id ?? null,
  });
  if (error) return NextResponse.json({ error: "procesamiento" }, { status: 500 });
  return new NextResponse(null, { status: 204 });
}
