// Página de pago de Hotmart. La compra se hace con el MISMO correo de la cuenta (prellenado), así el aviso de
// Hotmart (webhook) activa el plan en esa misma cuenta — nunca una segunda (18 §RUTA DE RESCATE).
// Los enlaces de checkout son públicos; viven en variables NEXT_PUBLIC_ para cambiarlos sin tocar código.

import { origen } from "./analitica";

export type PlanPago = "anual" | "mensual";
const CLAVE_INTENCION = "yosoy:plan";

export function urlCheckout(plan: PlanPago, correo?: string | null): string | null {
  const base = plan === "anual" ? process.env.NEXT_PUBLIC_HOTMART_CHECKOUT_ANUAL : process.env.NEXT_PUBLIC_HOTMART_CHECKOUT_MENSUAL;
  if (!base) return null;
  const url = new URL(base);
  if (correo) url.searchParams.set("email", correo);
  const src = origen();
  if (src) url.searchParams.set("src", src); // Hotmart lo devuelve en el aviso de pago → origen de la clienta (panel)
  return url.toString();
}

export function checkoutConfigurado(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_HOTMART_CHECKOUT_ANUAL && process.env.NEXT_PUBLIC_HOTMART_CHECKOUT_MENSUAL);
}

/** Plan que la persona eligió antes de crear su cuenta (página de ventas o pantalla de planes). */
export function leerIntencion(): PlanPago | null {
  try {
    const v = localStorage.getItem(CLAVE_INTENCION);
    return v === "anual" || v === "mensual" ? v : null;
  } catch (e) {
    console.warn("[checkout] no se pudo leer el plan elegido", e);
    return null;
  }
}

export function guardarIntencion(plan: PlanPago | null): void {
  try {
    if (plan) localStorage.setItem(CLAVE_INTENCION, plan);
    else localStorage.removeItem(CLAVE_INTENCION);
  } catch (e) {
    console.warn("[checkout] no se pudo guardar el plan elegido", e);
  }
}
