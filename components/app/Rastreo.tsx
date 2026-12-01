"use client";

// Emite UN evento de producto al montar la pantalla (36). Componente invisible para páginas de servidor.
import { useEffect } from "react";
import { origen, rastrear, type EventoProducto } from "@/lib/analitica";

export function Rastreo({ evento }: { evento: EventoProducto }) {
  useEffect(() => {
    origen(); // fija el origen del primer contacto (utm/src) antes de cualquier navegación
    rastrear(evento);
  }, [evento]);
  return null;
}
