// Derecho de eliminación (47 §3 / LGPD · Ley 1581 · LFPDPPP · CCPA): la clienta borra su cuenta y TODOS sus datos.
// Borrar el usuario de auth arrastra en cascada perfil, pausas, plan, encuestas y consentimientos; los registros de
// pago (transacciones) se conservan SIN su identidad (user_id → null) porque son obligación contable/fiscal.
// Si tiene un plan pagado activo, avisa primero: borrar la cuenta NO cancela el cobro en Hotmart.
import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServidor } from "@/lib/supabase/server";

const PLAN_QUE_COBRA = new Set(["prueba", "activa", "atrasada"]);

export async function POST(request: NextRequest) {
  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ error: "no configurado" }, { status: 503 });

  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "sin sesión" }, { status: 401 });

  let cuerpo: { confirmo?: unknown; aunConPlan?: unknown } = {};
  try {
    cuerpo = (await request.json()) as typeof cuerpo;
  } catch {
    return NextResponse.json({ error: "cuerpo inválido" }, { status: 400 });
  }
  if (cuerpo.confirmo !== true) return NextResponse.json({ error: "falta confirmación" }, { status: 400 });

  const { data: plan, error: ePlan } = await admin.from("suscripciones").select("estado").eq("user_id", user.id).maybeSingle<{ estado: string }>();
  if (ePlan) return NextResponse.json({ error: "procesamiento" }, { status: 500 });
  if (plan && PLAN_QUE_COBRA.has(plan.estado) && cuerpo.aunConPlan !== true) {
    return NextResponse.json({ error: "plan activo", estado: plan.estado }, { status: 409 });
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("[cuenta] no se pudo eliminar", error.status);
    return NextResponse.json({ error: "procesamiento" }, { status: 500 });
  }
  await supabase.auth.signOut();
  console.info("[cuenta] cuenta eliminada a pedido de su titular");
  return NextResponse.json({ eliminada: true });
}
