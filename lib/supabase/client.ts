// Cliente de Supabase para el navegador (@supabase/ssr). Usa la clave PUBLICABLE (pública por diseño):
// la protección real es RLS en cada tabla (25). La sesión vive en cookies, no en localStorage (26).

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

export function supabaseConfigurado(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

/** null si las variables públicas no están configuradas (p. ej. una vista previa sin conectar). */
export function supabaseNavegador(): SupabaseClient | null {
  if (!supabaseConfigurado()) return null;
  cliente ??= createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string);
  return cliente;
}
