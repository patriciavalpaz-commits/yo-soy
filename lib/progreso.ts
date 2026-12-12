// Progreso diario de Yo Soy (loop de retención — ESTADO.md, Sesión 5).
// El celular (localStorage) es la copia rápida; con cuenta, cada cambio se sube a Supabase (RLS por usuaria)
// mediante el evento "yosoy:pausa-cambiada", que escucha el Sincronizador (lib/sincronizar.ts).

import type { Animo } from "./onboarding";
import { rastrear } from "./analitica";

export interface Pausa {
  /** Día local en formato AAAA-MM-DD. */
  fecha: string;
  animo: Animo;
  completada: boolean;
}

const CLAVE = "yosoy:pausas";
let enMemoria: Pausa[] = [];

export function hoyISO(d = new Date()): string {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function sumarDias(iso: string, dias: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  const f = new Date(a, m - 1, d + dias);
  return hoyISO(f);
}

export function leerPausas(): Pausa[] {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as Pausa[]) : enMemoria;
  } catch (e) {
    console.warn("[progreso] no se pudo leer el historial", e);
    return enMemoria;
  }
}

/** Guarda el historial. Si el celular no deja guardar (modo privado, sin espacio), la pausa sigue en memoria
 * durante esta visita y se avisa a la usuaria con el evento "yosoy:no-guardado" (lo muestra AvisoGuardado). */
function guardar(pausas: Pausa[]): boolean {
  enMemoria = pausas;
  let ok = true;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(pausas));
  } catch (e) {
    console.warn("[progreso] no se pudo guardar el historial", e);
    ok = false;
    window.dispatchEvent(new Event("yosoy:no-guardado"));
  }
  window.dispatchEvent(new Event("yosoy:progreso"));
  return ok;
}

function avisarCambio(p: Pausa): void {
  window.dispatchEvent(new CustomEvent<Pausa>("yosoy:pausa-cambiada", { detail: p }));
}

/** Reemplaza el historial local por uno ya fusionado con la cuenta (lo usa el Sincronizador). */
export function reemplazarPausas(pausas: Pausa[]): void {
  guardar([...pausas].sort((a, b) => a.fecha.localeCompare(b.fecha)));
}

/** Registra (o actualiza) el ánimo de hoy. */
export function registrarAnimo(animo: Animo, fecha = hoyISO()): boolean {
  const pausas = leerPausas().filter((p) => p.fecha !== fecha);
  const previa = leerPausas().find((p) => p.fecha === fecha);
  const nueva = { fecha, animo, completada: previa?.completada ?? false };
  const ok = guardar([...pausas, nueva].sort((a, b) => a.fecha.localeCompare(b.fecha)));
  avisarCambio(nueva);
  rastrear("pausa_completada", { animo });
  return ok;
}

/** Marca la pausa de hoy como completada (el "Amén"). */
export function completarPausa(animo: Animo, fecha = hoyISO()): boolean {
  const pausas = leerPausas().filter((p) => p.fecha !== fecha);
  const nueva = { fecha, animo, completada: true };
  const ok = guardar([...pausas, nueva].sort((a, b) => a.fecha.localeCompare(b.fecha)));
  avisarCambio(nueva);
  return ok;
}

/** Deshace el "Amén" de hoy (toque por error): la pausa vuelve a quedar sin completar, con su ánimo. */
export function deshacerPausa(animo: Animo, fecha = hoyISO()): boolean {
  const pausas = leerPausas().filter((p) => p.fecha !== fecha);
  const nueva = { fecha, animo, completada: false };
  const ok = guardar([...pausas, nueva].sort((a, b) => a.fecha.localeCompare(b.fecha)));
  avisarCambio(nueva);
  return ok;
}

export function pausaDe(fecha: string, pausas = leerPausas()): Pausa | undefined {
  return pausas.find((p) => p.fecha === fecha);
}

/**
 * Racha AMABLE: días seguidos con pausa completada, contando hacia atrás desde hoy (o ayer si hoy aún no).
 * Un solo día sin pausa por cada 7 se perdona (día de gracia) — la racha no es una cárcel (24).
 */
export function calcularRacha(pausas = leerPausas(), hoy = hoyISO()): { dias: number; hoyHecha: boolean; graciaUsada: boolean } {
  const hechas = new Set(pausas.filter((p) => p.completada).map((p) => p.fecha));
  const hoyHecha = hechas.has(hoy);
  let cursor = hoyHecha ? hoy : sumarDias(hoy, -1);
  let dias = 0;
  let gracias = 0;
  let graciaUsada = false;
  for (let i = 0; i < 400; i++) {
    if (hechas.has(cursor)) {
      dias++;
    } else {
      const permitidas = Math.floor(dias / 7) + 1;
      if (dias > 0 && gracias < permitidas && hechas.has(sumarDias(cursor, -1))) {
        gracias++;
        graciaUsada = true;
      } else {
        break;
      }
    }
    cursor = sumarDias(cursor, -1);
  }
  return { dias, hoyHecha, graciaUsada };
}

/** Los 7 días de la semana actual (lunes a domingo) con su estado. */
export function semanaActual(pausas = leerPausas(), hoy = hoyISO()) {
  const [a, m, d] = hoy.split("-").map(Number);
  const dia = new Date(a, m - 1, d).getDay(); // 0 = domingo
  const lunes = sumarDias(hoy, -((dia + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const fecha = sumarDias(lunes, i);
    const p = pausaDe(fecha, pausas);
    return { fecha, hecha: Boolean(p?.completada), esHoy: fecha === hoy, futura: fecha > hoy };
  });
}

/** Insight de la semana: el ánimo que más la visitó en los últimos 7 días (la inversión hecha visible — M0). */
export function animoFrecuente(pausas = leerPausas(), hoy = hoyISO()): { animo: Animo; veces: number; dias: number } | null {
  const desde = sumarDias(hoy, -6);
  const recientes = pausas.filter((p) => p.fecha >= desde && p.fecha <= hoy);
  if (recientes.length < 2) return null;
  const cuenta = new Map<Animo, number>();
  for (const p of recientes) cuenta.set(p.animo, (cuenta.get(p.animo) ?? 0) + 1);
  const [animo, veces] = [...cuenta.entries()].sort((x, y) => y[1] - x[1])[0];
  return { animo, veces, dias: recientes.length };
}
