"use client";

// Acceso al plan completo, tal como lo decide el SERVIDOR (/api/acceso). Cuatro estados (61 Gate 8): nunca se traduce
// un fallo de red en "no pagaste" — eso es "error" y se ofrece reintentar.
import { useCallback, useEffect, useState } from "react";

export type EstadoAcceso = "cargando" | "completo" | "gratis" | "error";

let enCurso: Promise<EstadoAcceso> | null = null;

function consultar(forzar = false): Promise<EstadoAcceso> {
  if (!enCurso || forzar) {
    enCurso = fetch("/api/acceso", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) return "error" as const;
        const { acceso } = (await r.json()) as { acceso?: string };
        return acceso === "completo" ? ("completo" as const) : ("gratis" as const);
      })
      .catch(() => "error" as const);
    // Un error no se queda guardado: la próxima pantalla vuelve a preguntar.
    void enCurso.then((e) => {
      if (e === "error") enCurso = null;
    });
  }
  return enCurso;
}

export function useAcceso(): { acceso: EstadoAcceso; reintentar: () => void } {
  const [acceso, setAcceso] = useState<EstadoAcceso>("cargando");
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    let activo = true;
    consultar(intento > 0).then((e) => {
      if (activo) setAcceso(e);
    });
    return () => {
      activo = false;
    };
  }, [intento]);
  const reintentar = useCallback(() => {
    setAcceso("cargando");
    setIntento((n) => n + 1);
  }, []);
  return { acceso, reintentar };
}

/** Tras una compra o un cambio de plan, la próxima consulta debe ir al servidor otra vez. */
export function olvidarAcceso(): void {
  enCurso = null;
}
