// Fondo de prueba: UNA descarga de regalo por cuenta para quien no tiene plan (con marca discreta). Lo decide el
// servidor: el celular pregunta (GET) y reclama (POST) justo antes de descargar; con plan completo no se gasta nada.
import { connection, NextResponse } from "next/server";
import { accesoActual } from "@/lib/pausa/acceso";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServidor } from "@/lib/supabase/server";

const SIN_CACHE = { "Cache-Control": "private, no-store" };
const VERSICULO = /^[A-Za-z0-9-]{1,40}$/;

type Estado = "completo" | "disponible" | "usado";

async function revisar(): Promise<{ estado: Estado; userId: string } | NextResponse> {
  let acceso;
  try {
    acceso = await accesoActual();
  } catch (e) {
    console.error("[fondo-prueba] no se pudo revisar el plan", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "no se pudo revisar" }, { status: 503, headers: SIN_CACHE });
  }
  if (acceso === "sin_sesion") return NextResponse.json({ error: "sin sesión" }, { status: 401, headers: SIN_CACHE });
  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "sin sesión" }, { status: 401, headers: SIN_CACHE });
  if (acceso === "completo") return { estado: "completo", userId: user.id };

  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ error: "no disponible" }, { status: 503, headers: SIN_CACHE });
  const { data, error } = await admin.from("fondos_prueba").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) {
    console.error("[fondo-prueba] no se pudo leer", error.message);
    return NextResponse.json({ error: "no se pudo revisar" }, { status: 503, headers: SIN_CACHE });
  }
  return { estado: data ? "usado" : "disponible", userId: user.id };
}

export async function GET() {
  await connection();
  const r = await revisar();
  if (r instanceof NextResponse) return r;
  return NextResponse.json({ estado: r.estado }, { headers: SIN_CACHE });
}

export async function POST(request: Request) {
  await connection();
  const cuerpo = (await request.json().catch(() => null)) as { versiculo?: unknown } | null;
  const versiculo = typeof cuerpo?.versiculo === "string" ? cuerpo.versiculo : "";
  if (!VERSICULO.test(versiculo)) return NextResponse.json({ error: "versículo inválido" }, { status: 400, headers: SIN_CACHE });

  const r = await revisar();
  if (r instanceof NextResponse) return r;
  if (r.estado === "completo") return NextResponse.json({ ok: true, marca: false }, { headers: SIN_CACHE });
  if (r.estado === "usado") return NextResponse.json({ error: "ya usado" }, { status: 409, headers: SIN_CACHE });

  // Reclamo atómico: si dos toques llegan a la vez, solo uno inserta la fila.
  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ error: "no disponible" }, { status: 503, headers: SIN_CACHE });
  const { data, error } = await admin
    .from("fondos_prueba")
    .upsert({ user_id: r.userId, versiculo }, { onConflict: "user_id", ignoreDuplicates: true })
    .select("user_id");
  if (error) {
    console.error("[fondo-prueba] no se pudo registrar", error.message);
    return NextResponse.json({ error: "no se pudo registrar" }, { status: 503, headers: SIN_CACHE });
  }
  if (!data?.length) return NextResponse.json({ error: "ya usado" }, { status: 409, headers: SIN_CACHE });
  return NextResponse.json({ ok: true, marca: true }, { headers: SIN_CACHE });
}
