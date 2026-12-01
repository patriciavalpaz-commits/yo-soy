// Cliente con la clave SECRETA (salta RLS). Solo servidor: route handlers, server actions y el panel DESPUÉS de
// verificar que quien pide es la administradora (lib/admin/acceso.ts). Jamás se importa desde un componente cliente.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

export function supabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secreta = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secreta) return null;
  cliente ??= createClient(url, secreta, { auth: { persistSession: false, autoRefreshToken: false } });
  return cliente;
}
