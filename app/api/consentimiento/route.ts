// Tras entrar con el código, el navegador avisa que la persona marcó las casillas; el servidor lo registra para SU
// sesión verificada (el user_id nunca viene del navegador).
import { NextResponse } from "next/server";
import { registrarConsentimiento } from "@/lib/consentimiento-servidor";
import { supabaseServidor } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "sin sesión" }, { status: 401 });
  const ok = await registrarConsentimiento(user.id, "codigo");
  return ok ? new NextResponse(null, { status: 204 }) : NextResponse.json({ error: "procesamiento" }, { status: 500 });
}
