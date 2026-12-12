"use client";

// Pide al servidor la oración y la reflexión (el texto del plan completo ya no viaja en el código del navegador).
import { useCallback, useEffect, useState } from "react";
import type { Animo, Momento, Peso } from "./onboarding";

export type ContenidoPausa =
  | { estado: "cargando" }
  | { estado: "completo"; oracion: string[]; reflexion: string; /** cuenta gratis: pausa de siempre, sin la oración única */ gratis?: boolean }
  | { estado: "gratis"; vistaPrevia: string }
  | { estado: "error" };

export function usePausaDelDia(datos: { animo: Animo; peso: Peso; momento: Momento } | null, modo: "app" | "muestra"): { contenido: ContenidoPausa; reintentar: () => void } {
  // La respuesta se guarda junto a su clave: si cambia el ánimo, nunca se muestra la oración del ánimo anterior.
  const [respuesta, setRespuesta] = useState<{ clave: string; contenido: ContenidoPausa } | null>(null);
  const [intento, setIntento] = useState(0);
  const clave = datos ? `${datos.animo}|${datos.peso}|${datos.momento}|${modo}` : null;

  useEffect(() => {
    if (!clave) return;
    const [animo, peso, momento] = clave.split("|");
    let activo = true;
    const q = new URLSearchParams({ animo, peso, momento, modo });
    fetch(`/api/pausa?${q}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const d = (await r.json()) as { acceso: string; oracion?: string[]; reflexion?: string; vistaPrevia?: string };
        if ((d.acceso === "completo" || d.acceso === "muestra" || d.acceso === "gratis") && d.oracion && d.reflexion)
          return { estado: "completo" as const, oracion: d.oracion, reflexion: d.reflexion, gratis: d.acceso === "gratis" };
        return { estado: "gratis" as const, vistaPrevia: d.vistaPrevia ?? "" };
      })
      .catch((e: unknown) => {
        console.warn("[pausa] no se pudo traer la oración", e);
        return { estado: "error" as const };
      })
      .then((c) => {
        if (activo) setRespuesta({ clave: `${clave}#${intento}`, contenido: c });
      });
    return () => {
      activo = false;
    };
  }, [clave, modo, intento]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  const vigente = respuesta && clave && respuesta.clave === `${clave}#${intento}` ? respuesta.contenido : ({ estado: "cargando" } as const);
  return { contenido: vigente, reintentar };
}
