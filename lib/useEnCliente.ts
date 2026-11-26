import { useSyncExternalStore } from "react";

const sinSuscripcion = () => () => {};

/** true solo en el navegador (después de hidratar): permite leer localStorage/URL sin setState en efectos. */
export function useEnCliente(): boolean {
  return useSyncExternalStore(sinSuscripcion, () => true, () => false);
}
