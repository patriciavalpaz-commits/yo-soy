// Recibe eventos de producto (36) y los guarda en event_log. Público por necesidad (el recorrido de inicio es
// anónimo), así que: lista cerrada de eventos, props chicas y planas, límite por sesión (60/min, contado en la base:
// sirve en serverless) y el user_id SOLO sale de la sesión verificada en el servidor.

import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServidor } from "@/lib/supabase/server";

const PERMITIDOS = new Set([
  "landing_vista",
  "onboarding_iniciado",
  "onboarding_paso_completado",
  "onboarding_completado",
  "resultado_visto",
  "paywall_visto",
  "paywall_plan_elegido",
  "checkout_iniciado",
  "app_abierta",
  "sesion_iniciada",
  "pausa_completada",
]);
const LIMITE_POR_MINUTO = 60;

function propsLimpias(crudo: unknown): Record<string, string | number | boolean> {
  if (!crudo || typeof crudo !== "object" || Array.isArray(crudo)) return {};
  const limpio: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(crudo).slice(0, 8)) {
    if (!/^[a-z_]{1,32}$/.test(k)) continue;
    if (typeof v === "string") limpio[k] = v.slice(0, 64);
    else if (typeof v === "number" && Number.isFinite(v)) limpio[k] = v;
    else if (typeof v === "boolean") limpio[k] = v;
  }
  return limpio;
}

export async function POST(request: NextRequest) {
  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ error: "no configurado" }, { status: 503 });

  let cuerpo: { evento?: unknown; session_id?: unknown; source?: unknown; props?: unknown };
  try {
    cuerpo = JSON.parse((await request.text()).slice(0, 4096));
  } catch {
    return NextResponse.json({ error: "cuerpo inválido" }, { status: 400 });
  }
  const evento = typeof cuerpo.evento === "string" ? cuerpo.evento : "";
  const sesion = typeof cuerpo.session_id === "string" ? cuerpo.session_id : "";
  if (!PERMITIDOS.has(evento) || !/^[\w-]{8,64}$/.test(sesion)) {
    return NextResponse.json({ error: "evento inválido" }, { status: 400 });
  }
  const source = typeof cuerpo.source === "string" ? cuerpo.source.toLowerCase().slice(0, 64).replace(/[^\w.\-:]/g, "") || null : null;

  const haceUnMinuto = new Date(Date.now() - 60_000).toISOString();
  const { count, error: eConteo } = await admin
    .from("event_log")
    .select("id", { count: "exact", head: true })
    .eq("session_id", sesion)
    .gte("creado", haceUnMinuto);
  if (eConteo) return NextResponse.json({ error: "procesamiento" }, { status: 500 });
  if ((count ?? 0) >= LIMITE_POR_MINUTO) return NextResponse.json({ error: "demasiados eventos" }, { status: 429 });

  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await admin.from("event_log").insert({ evento, session_id: sesion, source, props: propsLimpias(cuerpo.props), user_id: user?.id ?? null });
  if (error) {
    console.error("[eventos] no se pudo guardar", error.code);
    return NextResponse.json({ error: "procesamiento" }, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}
