"use client";

// Lector de un capítulo: texto grande y cómodo, navegación ← → entre capítulos y "seguir leyendo" recordado.

import Link from "next/link";
import { Suspense, use, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cargarIndice, cargarLibro, guardarUltimaLectura } from "@/lib/biblia";
import { useEnCliente } from "@/lib/useEnCliente";

export function Lector({ libro, capitulo }: { libro: string; capitulo: string }) {
  const enCliente = useEnCliente();
  return (
    <div className="pt-6">
      {enCliente ? (
        <Suspense fallback={<Esqueleto />}>
          <Texto codigo={libro} n={Number(capitulo)} />
        </Suspense>
      ) : (
        <Esqueleto />
      )}
    </div>
  );
}

function Esqueleto() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <div className="h-8 w-1/2 animate-pulse rounded-lg bg-[var(--surface-2)]" />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="h-5 animate-pulse rounded bg-[var(--surface-2)]" />
      ))}
    </div>
  );
}

function Texto({ codigo, n }: { codigo: string; n: number }) {
  const indice = use(cargarIndice());
  const pos = indice.findIndex((l) => l.codigo === codigo);
  const info = indice[pos];
  if (!info || !Number.isInteger(n) || n < 1 || n > info.capitulos) {
    return (
      <p role="alert" className="text-base">
        Ese capítulo no existe.{" "}
        <Link href="/app/biblia" className="font-semibold text-[var(--accent)] underline underline-offset-4">
          Ver todos los libros
        </Link>
      </p>
    );
  }
  return <Capitulo codigo={codigo} n={n} pos={pos} />;
}

function Capitulo({ codigo, n, pos }: { codigo: string; n: number; pos: number }) {
  const indice = use(cargarIndice());
  const libro = use(cargarLibro(codigo));
  const cap = libro.capitulos[n - 1];

  useEffect(() => {
    guardarUltimaLectura({ codigo, nombre: libro.nombre, capitulo: n });
    window.scrollTo({ top: 0 });
  }, [codigo, n, libro.nombre]);

  const anterior =
    n > 1 ? { codigo, n: n - 1, nombre: libro.nombre } : pos > 0 ? { codigo: indice[pos - 1].codigo, n: indice[pos - 1].capitulos, nombre: indice[pos - 1].nombre } : null;
  const siguiente =
    n < libro.capitulos.length ? { codigo, n: n + 1, nombre: libro.nombre } : pos < indice.length - 1 ? { codigo: indice[pos + 1].codigo, n: 1, nombre: indice[pos + 1].nombre } : null;

  return (
    <article>
      <Link href={`/app/biblia/${codigo}`} className="-ml-2 inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-[var(--text-secondary)]">
        <ChevronLeft size={18} aria-hidden="true" /> {libro.nombre}
      </Link>
      <h1 className="mt-1 text-3xl font-semibold [font-family:var(--font-display)]">
        {libro.nombre} {n}
      </h1>
      {cap.titulo && <p className="mt-2 text-sm italic text-[var(--text-secondary)]">{cap.titulo}</p>}

      <div className="mt-6 rounded-[var(--radius-card)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
        <p className="text-lg leading-[1.75] [font-family:var(--font-display)]">
          {cap.v.map((t, i) =>
            t ? (
              <span key={i}>
                <sup className="mr-1 align-super text-xs font-bold text-[var(--accent)] [font-family:var(--font-body)]">{i + 1}</sup>
                {t}{" "}
              </span>
            ) : null,
          )}
        </p>
        <p className="mt-4 text-xs font-semibold text-[var(--text-secondary)]">Reina-Valera 1909 · dominio público</p>
      </div>

      <nav aria-label="Capítulos" className="mt-6 grid grid-cols-2 gap-3 pb-4">
        {anterior ? (
          <Link href={`/app/biblia/${anterior.codigo}/${anterior.n}`} className="flex min-h-14 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--surface)] px-3 text-sm font-semibold shadow-[var(--shadow-1)]">
            <ChevronLeft size={18} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{anterior.nombre} {anterior.n}</span>
          </Link>
        ) : (
          <span />
        )}
        {siguiente && (
          <Link
            href={`/app/biblia/${siguiente.codigo}/${siguiente.n}`}
            className="flex min-h-14 items-center justify-end gap-2 rounded-[var(--radius-button)] px-3 text-sm font-semibold text-[var(--on-accent)] [background:var(--cta-bg)]"
          >
            <span className="truncate">{siguiente.nombre} {siguiente.n}</span>
            <ChevronRight size={18} className="shrink-0" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  );
}
