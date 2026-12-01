// Vuelta del enlace del correo: cambia el código de un solo uso por la sesión (cookies) y entra a la app.

import { NextResponse, type NextRequest } from "next/server";
import { supabaseServidor } from "@/lib/supabase/server";
import { registrarConsentimiento } from "@/lib/consentimiento-servidor";
import { VERSION_LEGAL } from "@/lib/legal";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const codigo = searchParams.get("code");
  if (codigo) {
    const supabase = await supabaseServidor();
    const { data, error } = await supabase.auth.exchangeCodeForSession(codigo);
    // Consentimiento marcado antes de pedir el enlace: se registra ya con la identidad verificada.
    if (!error && data.user && searchParams.get("consiente") === VERSION_LEGAL) await registrarConsentimiento(data.user.id, "enlace");
    // Lista cerrada de destinos (anti open-redirect): solo el panel de la dueña además de la app.
    const destino = searchParams.get("next") === "/admin" ? "/admin" : "/app";
    if (!error) return NextResponse.redirect(`${origin}${destino}`);
    console.warn("[auth] el enlace no se pudo usar", error.message);
  }
  return NextResponse.redirect(`${origin}/entrar?enlace=vencido`);
}
