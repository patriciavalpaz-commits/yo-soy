// Refresco de sesión en cada request (patrón canónico de @supabase/ssr, 26) + protección de /app.
// Modelo onboarding-first: la página de ventas, el recorrido, la primera pausa, los planes, /entrar,
// /auth y las páginas legales son PÚBLICAS. Solo /app exige cuenta.

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) return respuesta;

  const supabase = createServerClient(url, clave, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(aEscribir) {
        aEscribir.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        aEscribir.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
      },
    },
  });

  // NO poner lógica entre createServerClient y getUser(): getUser valida el JWT y dispara el refresh.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ruta = request.nextUrl.pathname;
  // Solo para revisar pantallas en la computadora de desarrollo: exige modo desarrollo Y la variable local.
  // En Vercel (preview y producción) NODE_ENV es "production", así que esto nunca aplica allí.
  const revisionLocal = process.env.NODE_ENV === "development" && process.env.YOSOY_REVISION_LOCAL === "1";
  // El panel nunca usa el atajo de revisión local: siempre sesión real (y luego rol + segundo factor en el servidor).
  if (!user && (ruta === "/admin" || ruta.startsWith("/admin/"))) {
    const destino = request.nextUrl.clone();
    destino.pathname = "/entrar";
    destino.search = "?volver=/admin";
    return NextResponse.redirect(destino);
  }
  if (!user && !revisionLocal && (ruta === "/app" || ruta.startsWith("/app/"))) {
    const destino = request.nextUrl.clone();
    destino.pathname = "/entrar";
    destino.search = "";
    return NextResponse.redirect(destino);
  }
  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|biblia/|imagenes/|capturas/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|json)$).*)"],
};
