// Hotmart → Yo Soy: verificación del hottok y traducción de eventos a estados de suscripción (18).
// Solo servidor. Nada aquí viaja al navegador.

import crypto from "node:crypto";

export type EstadoSuscripcion = "prueba" | "activa" | "atrasada" | "cancelada" | "vencida" | "reembolsada" | "contracargo";
export type Plan = "anual" | "mensual";

/** Comparación en tiempo constante (anti timing-attack). Hashear ambos lados iguala la longitud. */
export function hottokValido(recibido: string | null, esperado: string): boolean {
  if (!recibido) return false;
  const a = crypto.createHash("sha256").update(recibido).digest();
  const b = crypto.createHash("sha256").update(esperado).digest();
  return crypto.timingSafeEqual(a, b);
}

/** Forma mínima del payload v2 de Hotmart que usamos (todo opcional: es input de internet). */
export interface PayloadHotmart {
  id?: string;
  event?: string;
  creation_date?: number;
  data?: {
    product?: { id?: number | string };
    buyer?: { email?: string; name?: string };
    subscriber?: { email?: string; code?: string };
    purchase?: {
      transaction?: string;
      offer?: { code?: string };
      price?: { value?: number; currency_value?: string };
      origin?: { src?: string; sck?: string; xcod?: string };
    };
    subscription?: { subscriber?: { code?: string }; plan?: { name?: string }; user?: { email?: string }; product?: { id?: number | string } };
    affiliates?: { affiliate_code?: string; name?: string }[];
    // SWITCH_PLAN (cambio de plan): forma tomada de la documentación v2 de Hotmart — VERIFICAR con un evento real.
    plans?: { name?: string; current?: boolean; offer?: { key?: string; code?: string } }[];
    commissions?: { value?: number; source?: string; currency_value?: string }[];
  };
}

const aMinor = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 100) : null);

export interface DetalleEconomico {
  montoMinor: number | null;
  comisionHotmartMinor: number | null;
  comisionAfiliadoMinor: number | null;
  netoMinor: number | null;
  afiliado: string | null;
  origen: string | null;
}

/**
 * Lo que Hotmart informa del dinero de UNA venta (comisiones reales por fuente) y de dónde vino la clienta.
 * Si Hotmart no manda comisiones, quedan en null y el panel las rotula ESTIMADAS (nunca "reales").
 */
export function detalleEconomico(p: PayloadHotmart): DetalleEconomico {
  const com = p.data?.commissions ?? [];
  const suma = (fuente: string) => {
    const filas = com.filter((c) => c.source?.toUpperCase() === fuente);
    if (!filas.length) return null;
    return filas.reduce((t, c) => t + (aMinor(c.value) ?? 0), 0);
  };
  // Lo que le queda a la productora según Hotmart (la parte de una coproductora, si existiera, no es suya).
  const productor = suma("PRODUCER");
  const afiliado = p.data?.affiliates?.[0];
  const limpiar = (t?: string) => (t ? t.trim().slice(0, 64).replace(/[^\w.\-:]/g, "") || null : null);
  const origen = limpiar(p.data?.purchase?.origin?.src) ?? limpiar(p.data?.purchase?.origin?.sck) ?? (afiliado ? "afiliados" : null);
  return {
    montoMinor: aMinor(p.data?.purchase?.price?.value),
    comisionHotmartMinor: suma("MARKETPLACE"),
    comisionAfiliadoMinor: suma("AFFILIATE"),
    netoMinor: productor,
    afiliado: afiliado?.affiliate_code ? afiliado.affiliate_code.slice(0, 64) : null,
    origen,
  };
}

export interface EventoTraducido {
  estado: EstadoSuscripcion;
  economico: "venta" | "reembolso" | "contracargo" | null;
}

/**
 * ⚠️ VERIFICAR con una compra de prueba real: asumimos que el inicio de la prueba gratis llega como
 * PURCHASE_APPROVED con precio 0. Si Hotmart usa otro evento/flag, ajustar aquí (18 §"evento de inicio de trial").
 */
export function traducirEvento(p: PayloadHotmart): EventoTraducido | null {
  const precio = Number(p.data?.purchase?.price?.value ?? NaN);
  switch (p.event) {
    case "PURCHASE_APPROVED":
    case "PURCHASE_COMPLETE":
      return precio === 0 ? { estado: "prueba", economico: null } : { estado: "activa", economico: "venta" };
    case "PURCHASE_DELAYED":
      return { estado: "atrasada", economico: null };
    case "SUBSCRIPTION_CANCELLATION":
      return { estado: "cancelada", economico: null };
    case "PURCHASE_EXPIRED":
    case "PURCHASE_CANCELED":
      return { estado: "vencida", economico: null };
    case "PURCHASE_REFUNDED":
      return { estado: "reembolsada", economico: "reembolso" };
    case "PURCHASE_CHARGEBACK":
      return { estado: "contracargo", economico: "contracargo" };
    default:
      return null; // SWITCH_PLAN y otros: se registran como "ignorado" (manejo propio pendiente, ESTADO.md)
  }
}

/**
 * PURCHASE_COMPLETE llega días después del APPROVED (al cerrar la garantía) por la MISMA compra: confirma, no estrena.
 * Devuelve el estado a aplicar, o null si no hay que tocar la suscripción.
 */
export function estadoFinal(tipo: string, nuevo: EstadoSuscripcion, antes: EstadoSuscripcion | "gratis" | null): EstadoSuscripcion | null {
  // Sin fila previa (se perdió el APPROVED) sí da acceso.
  if (tipo !== "PURCHASE_COMPLETE" || !antes || antes === "gratis") return nuevo;
  if (nuevo === "prueba") return null; // no revive una prueba cancelada ni baja a prueba a quien ya paga
  if (antes === "cancelada" || antes === "vencida" || antes === "reembolsada" || antes === "contracargo") return antes;
  return nuevo;
}

const DIA = 86_400_000;

/** Hasta cuándo dura el acceso según el estado (incluye unos días de gracia para cobros que se demoran). */
export function venceSegun(estado: EstadoSuscripcion, plan: Plan | null, ahora = Date.now()): Date {
  switch (estado) {
    case "prueba":
      return new Date(ahora + 8 * DIA);
    case "activa":
      return new Date(ahora + (plan === "anual" ? 368 : 34) * DIA);
    case "atrasada":
      return new Date(ahora + 5 * DIA);
    case "cancelada":
      return new Date(ahora); // la RPC conserva el vencimiento ya pagado
    default:
      return new Date(ahora);
  }
}

export function correoDe(p: PayloadHotmart): string | null {
  const c = (p.data?.buyer?.email ?? p.data?.subscriber?.email ?? p.data?.subscription?.user?.email ?? "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c) ? c : null;
}

/** Id estable por evento (nunca Date.now(): rompería el dedupe). */
export function idDeEvento(p: PayloadHotmart): string | null {
  if (p.id) return String(p.id);
  const t = p.data?.purchase?.transaction;
  return t && p.event ? `${p.event}:${t}` : null;
}
