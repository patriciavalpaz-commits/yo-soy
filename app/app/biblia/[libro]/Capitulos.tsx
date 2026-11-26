"use client";

// Elegir capítulo de un libro.

import Link from "next/link";
import { Suspense, use } from "react";
import { ChevronLeft } from "lucide-react";
import { cargarIndice } from "@/lib/biblia";
import { useEnCliente } from "@/lib/useEnCliente";

export function Capitulos({ libro }: { libro: string }) {
  const enCliente = useEnCliente();
  return (
    <div className="pt-6">
      <Link href="/app/biblia" className="-ml-2 inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-[var(--text-secondary)]">
        <ChevronLeft size={18} aria-hidden="true" /> Libros
      </Link>
      {enCliente ? (
        <Suspense fallback={<div className="mt-4 h-64 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" aria-busy="true" />}>
          <Grilla codigo={libro} />
        </Suspense>
      ) : (
        <div className="mt-4 h-64 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" aria-busy="true" />
      )}
    </div>
  );
}

function Grilla({ codigo }: { codigo: string }) {
  const indice = use(cargarIndice());
  const libro = indice.find((l) => l.codigo === codigo);
  if (!libro) {
    return (
      <p role="alert" className="mt-6 text-base">
        No encontré ese libro.{" "}
        <Link href="/app/biblia" className="font-semibold text-[var(--accent)] underline underline-offset-4">
          Ver todos los libros
        </Link>
      </p>
    );
  }
  return (
    <>
      <h1 className="mt-2 text-3xl font-semibold [font-family:var(--font-display)]">{libro.nombre}</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">Elige un capítulo</p>
      <ol className="mt-6 grid grid-cols-5 gap-2">
        {Array.from({ length: libro.capitulos }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <Link
              href={`/app/biblia/${libro.codigo}/${n}`}
              aria-label={`${libro.nombre} ${n}`}
              className="flex aspect-square items-center justify-center rounded-[var(--radius-button)] bg-[var(--surface)] text-base font-semibold tabular-nums shadow-[var(--shadow-1)]"
            >
              {n}
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
