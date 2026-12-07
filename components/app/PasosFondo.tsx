"use client";

// Cómo poner la imagen de fondo, SOLO para el celular que tiene (iPhone o Android); el otro queda a un toque.
// Con la imagen recién hecha, la muestra en pequeño: si no la encuentra, mantiene el dedo encima y la guarda.

import { useMemo, useState } from "react";

type Celular = "iphone" | "android";

const PASOS: Record<Celular, { nombre: string; guardar: string; pasos: string[] }> = {
  iphone: { nombre: "iPhone", guardar: "«Guardar en Fotos»", pasos: ["Abre Fotos y toca tu fondo.", "Toca compartir y elige «Usar como fondo».", "Ajusta y toca «Añadir»."] },
  android: { nombre: "Android", guardar: "«Descargar imagen»", pasos: ["Abre Galería y toca tu fondo.", "Toca el menú (⋮) y elige «Establecer como fondo».", "Elige «Pantalla de bloqueo»."] },
};

export function detectarCelular(): Celular {
  if (typeof navigator === "undefined") return "android";
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "iphone" : "android";
}

export function PasosFondo({ imagen, className = "" }: { imagen?: Blob | null; className?: string }) {
  const [celular, setCelular] = useState<Celular>(detectarCelular);
  const otro: Celular = celular === "iphone" ? "android" : "iphone";
  // Una sola imagen por sesión: el enlace temporal se libera al cerrar la pestaña.
  const url = useMemo(() => (imagen ? URL.createObjectURL(imagen) : null), [imagen]);
  const { nombre, guardar, pasos } = PASOS[celular];

  return (
    <section aria-labelledby="como-poner-fondo" className={`rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)] ${className}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="como-poner-fondo" className="text-sm font-semibold">
            Cómo ponerlo de fondo en tu {nombre}
          </h2>
          <ol className="mt-2 flex flex-col gap-2 text-sm text-[var(--text-secondary)]">
            {pasos.map((p, i) => (
              <li key={p} className="flex gap-2">
                <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-xs font-bold text-[var(--accent)]">
                  {i + 1}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </div>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element -- imagen local recién dibujada (blob), no pasa por el optimizador
          <img src={url} alt="Tu fondo recién hecho" className="w-16 shrink-0 rounded-lg shadow-[var(--shadow-1)]" />
        )}
      </div>
      {url && <p className="mt-3 text-xs text-[var(--text-secondary)]">¿No lo encuentras? Mantén el dedo sobre la imagen y elige {guardar}.</p>}
      <button type="button" onClick={() => setCelular(otro)} className="-ml-2 mt-1 min-h-11 px-2 text-sm font-semibold text-[var(--accent)] underline underline-offset-4">
        ¿Tienes {PASOS[otro].nombre}?
      </button>
    </section>
  );
}
