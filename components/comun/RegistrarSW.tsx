"use client";

// Activa el modo sin internet (public/sw.js). Solo en producción: en desarrollo las copias guardadas confunden.
import { useEffect } from "react";
import { escucharInstalacion } from "@/lib/instalar";

export function RegistrarSW() {
  // El aviso de "instalar" de Chrome llega una sola vez al cargar: se escucha aquí, en todas las páginas.
  useEffect(() => escucharInstalacion(), []);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((e: unknown) => console.warn("[sin-conexion] no se pudo activar", e));
  }, []);
  return null;
}

/** Al cerrar sesión o borrar la cuenta: las páginas guardadas de esa cuenta no quedan en el celular. */
export function borrarCopiasSinConexion(): void {
  navigator.serviceWorker?.controller?.postMessage("borrar-copias");
}
