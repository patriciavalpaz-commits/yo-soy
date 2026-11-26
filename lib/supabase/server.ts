// Cliente de Supabase para el servidor (Route Handlers): lee y escribe las cookies de sesión.

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function supabaseServidor() {
  const almacen = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string, {
    cookies: {
      getAll() {
        return almacen.getAll();
      },
      setAll(aEscribir) {
        for (const { name, value, options } of aEscribir) almacen.set(name, value, options);
      },
    },
  });
}
