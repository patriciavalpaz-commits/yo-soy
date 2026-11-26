"use client";

import { useMemo, useSyncExternalStore } from "react";
import { leerPausas, type Pausa } from "./progreso";

function suscribir(aviso: () => void): () => void {
  window.addEventListener("yosoy:progreso", aviso);
  window.addEventListener("storage", aviso);
  return () => {
    window.removeEventListener("yosoy:progreso", aviso);
    window.removeEventListener("storage", aviso);
  };
}

/** Historial de pausas, reactivo a los cambios (misma pestaña y otras pestañas). null hasta hidratar. */
export function useProgreso(): Pausa[] | null {
  const crudo = useSyncExternalStore(
    suscribir,
    () => JSON.stringify(leerPausas()),
    () => null,
  );
  return useMemo(() => (crudo === null ? null : (JSON.parse(crudo) as Pausa[])), [crudo]);
}
