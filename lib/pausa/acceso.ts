// Quién tiene el PLAN COMPLETO, decidido en el SERVIDOR con la sesión verificada (61 Gate 5/8). El navegador solo
// recibe la respuesta: nada que guarde en el celular puede darle acceso.
import "server-only";
import { supabaseServidor } from "@/lib/supabase/server";

export type Acceso = "completo" | "gratis" | "sin_sesion";

// prueba/activa: acceso completo; atrasada (gracia) y cancelada: hasta que vence lo ya pagado;
// cortesia: regalo dado a mano por la dueña, hasta su vencimiento.
const CON_ACCESO = new Set(["prueba", "activa", "atrasada", "cancelada", "cortesia"]);

export async function accesoActual(): Promise<Acceso> {
  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "sin_sesion";
  // RLS: la clienta solo puede leer SU fila de suscripciones (escrita únicamente por el webhook de Hotmart).
  const { data, error } = await supabase.from("suscripciones").select("estado, vence").maybeSingle<{ estado: string; vence: string | null }>();
  if (error) throw error; // → 5xx: el navegador lo trata como "no se pudo revisar", nunca como "no pagaste"
  if (!data || !CON_ACCESO.has(data.estado)) return "gratis";
  return !data.vence || new Date(data.vence) > new Date() ? "completo" : "gratis";
}
