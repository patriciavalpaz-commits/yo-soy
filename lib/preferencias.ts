// Preferencias pequeñas guardadas en el celular (fondo elegido). Pasan a la cuenta en la Sesión 6.

import { FONDOS } from "./contenido";

export type IdFondo = (typeof FONDOS)[number]["id"];
const CLAVE_FONDO = "yosoy:fondo";

export function leerFondo(): IdFondo {
  try {
    const v = localStorage.getItem(CLAVE_FONDO);
    return FONDOS.some((f) => f.id === v) ? (v as IdFondo) : "olivar";
  } catch (e) {
    console.warn("[preferencias] no se pudo leer el fondo", e);
    return "olivar";
  }
}

export function guardarFondo(id: IdFondo): void {
  try {
    localStorage.setItem(CLAVE_FONDO, id);
    window.dispatchEvent(new Event("yosoy:progreso"));
  } catch (e) {
    console.warn("[preferencias] no se pudo guardar el fondo", e);
  }
}

export function fondoPorId(id: IdFondo) {
  return FONDOS.find((f) => f.id === id) ?? FONDOS[0];
}
