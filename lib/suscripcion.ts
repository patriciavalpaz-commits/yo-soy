// Lectura del plan REAL de la cuenta (tabla suscripciones, solo lectura por RLS: la escribe el webhook de Hotmart)
// y lo que la app puede hacer al respecto. La facturación la controla Hotmart (58): cancelar y pedir reembolso se
// hacen en el portal del comprador de Hotmart; la app explica, registra el motivo y lleva hasta allí.

import type { SupabaseClient } from "@supabase/supabase-js";

export const PORTAL_HOTMART = "https://consumer.hotmart.com/purchase";
export const DIAS_GARANTIA = 7;
export const PRECIO_ANUAL = "US$24.99";
export const PRECIO_MENSUAL = "US$3.99";

export type EstadoPlan = "gratis" | "prueba" | "activa" | "atrasada" | "cancelada" | "vencida" | "reembolsada" | "contracargo" | "cortesia";
export type PlanPago = "anual" | "mensual";

export interface Suscripcion {
  estado: EstadoPlan;
  plan: PlanPago | null;
  vence: string | null;
  prueba_termina: string | null;
  primer_cobro: string | null;
}

export type MotivoCancelacion = "caro" | "no_uso" | "falta" | "otra_app" | "otro";

export const MOTIVOS: readonly { id: MotivoCancelacion; texto: string }[] = [
  { id: "no_uso", texto: "No me da el tiempo para usarla" },
  { id: "caro", texto: "Me resulta cara" },
  { id: "falta", texto: "Le falta algo que necesito" },
  { id: "otra_app", texto: "Encontré otra forma de orar" },
  { id: "otro", texto: "Otro motivo" },
];

const DIA_MS = 86_400_000;

export async function leerSuscripcion(supabase: SupabaseClient): Promise<Suscripcion | null> {
  const { data, error } = await supabase
    .from("suscripciones")
    .select("estado, plan, vence, prueba_termina, primer_cobro")
    .maybeSingle<Suscripcion>();
  if (error) throw error;
  return data;
}

/** El webhook guarda prueba_termina con 1 día de margen sobre los 7 de Hotmart: el cobro es el día anterior. */
export function diaDelCobro(s: Suscripcion): Date | null {
  if (!s.prueba_termina) return null;
  return new Date(new Date(s.prueba_termina).getTime() - DIA_MS);
}

/** Último día de la Garantía de Paz, contada desde el primer cobro real. */
export function finDeGarantia(s: Suscripcion): Date | null {
  if (!s.primer_cobro) return null;
  return new Date(new Date(s.primer_cobro).getTime() + DIAS_GARANTIA * DIA_MS);
}

export function enGarantia(s: Suscripcion, ahora = Date.now()): boolean {
  const fin = finDeGarantia(s);
  return fin !== null && fin.getTime() > ahora && (s.estado === "activa" || s.estado === "cancelada");
}

export function fechaLarga(d: Date): string {
  return d.toLocaleDateString("es", { day: "numeric", month: "long" });
}

export async function guardarMotivo(supabase: SupabaseClient, motivo: MotivoCancelacion, detalle: string): Promise<boolean> {
  const limpio = detalle.trim().slice(0, 500);
  const { error } = await supabase.from("encuestas_cancelacion").insert({ motivo, detalle: limpio || null });
  if (error) console.warn("[suscripcion] no se pudo guardar el motivo", error.code);
  return !error;
}
