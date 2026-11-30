"use client";

// Versículos guardados desde la Biblia (corazón del lector). Estado vacío que invita a guardar el primero.

import Link from "next/link";
import { ChevronRight, Heart } from "lucide-react";
import type { Favorito } from "@/lib/lectura";

export function VersiculosGuardados({ favoritos }: { favoritos: Favorito[] }) {
  return (
    <section aria-labelledby="titulo-guardados" className="mt-6">
      <h2 id="titulo-guardados" className="text-sm font-semibold">
        Tus versículos guardados
      </h2>
      {favoritos.length === 0 ? (
        <Link
          href="/app/biblia"
          className="mt-2 flex items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-[color-mix(in_oklab,var(--accent)_35%,transparent)] p-4 text-sm"
        >
          <Heart size={20} color="var(--accent)" className="shrink-0" aria-hidden="true" />
          <span className="flex-1 text-[var(--text-secondary)]">
            Mientras lees la Biblia, toca un versículo y guárdalo con el corazón. Aparecerá aquí.
          </span>
          <ChevronRight size={18} className="shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
        </Link>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {favoritos.slice(0, 5).map((f) => (
            <li key={f.id}>
              <Link href={`/app/biblia/${f.codigo}/${f.capitulo}`} className="block rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
                <span className="line-clamp-2 text-base leading-relaxed [font-family:var(--font-display)]">«{f.texto}»</span>
                <span className="mt-1 block text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{f.cita}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
