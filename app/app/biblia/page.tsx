"use client";

// BIBLIA — Reina-Valera 1909 completa, gratis para siempre. Índice: seguir leyendo + Antiguo/Nuevo + buscar libro.

import Link from "next/link";
import { Suspense, use, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronRight, Search } from "lucide-react";
import { BookOpenText } from "@phosphor-icons/react";
import { Resalta } from "@/components/onboarding/piezas";
import { TemasHoy } from "@/components/app/TemasHoy";
import { leerUltimoTema } from "@/lib/temas";
import { cargarIndice, leerUltimaLectura } from "@/lib/biblia";
import { useEnCliente } from "@/lib/useEnCliente";

export default function Biblia() {
  const enCliente = useEnCliente();
  return (
    <div>
      <header className="bloque-noche -mx-5 rounded-b-[var(--radius-noche)] px-5 pb-8 pt-8 [--accent:var(--oro-luz)] [--text-primary:var(--on-noche)] [--text-secondary:color-mix(in_oklab,var(--on-noche)_78%,transparent)]">
      <h1 className="text-3xl font-semibold leading-tight [font-family:var(--font-display)]">
        La Biblia, <Resalta>gratis</Resalta> para siempre
      </h1>
      <p className="mt-2 text-base text-[var(--text-secondary)]">Reina-Valera 1909 · los 66 libros, sin anuncios.</p>
      </header>
      <TemasHoy />
      {enCliente ? (
        <Suspense fallback={<Esqueleto />}>
          <Indice />
        </Suspense>
      ) : (
        <Esqueleto />
      )}
    </div>
  );
}

function Esqueleto() {
  return (
    <div className="mt-6 flex flex-col gap-3" aria-busy="true">
      <div className="h-20 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      <div className="h-12 animate-pulse rounded-[var(--radius-button)] bg-[var(--surface-2)]" />
      <div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
    </div>
  );
}

const SIN_ACENTOS = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function Indice() {
  const reduce = useReducedMotion();
  const libros = use(cargarIndice());
  const ultima = leerUltimaLectura();
  const [testamento, setTestamento] = useState<"AT" | "NT">("NT");
  const [busqueda, setBusqueda] = useState("");

  const q = SIN_ACENTOS(busqueda.trim());
  const visibles = q ? libros.filter((l) => SIN_ACENTOS(l.nombre).includes(q)) : libros.filter((l) => l.testamento === testamento);
  const destino = ultima ?? { codigo: "PSA", nombre: "Salmos", capitulo: 23 };

  return (
    <>
      {/* Con un tema reciente y sin lectura previa, "Volver a…" ya es el punto de continuar: no se ofrecen dos. */}
      {(ultima || !leerUltimoTema()) && (
      <motion.div initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Link
          href={`/app/biblia/${destino.codigo}/${destino.capitulo}`}
          className="mt-6 flex items-center gap-3 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-2)]"
          style={{
            border: "1px solid transparent",
            background:
              "linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 12%, var(--surface)), var(--surface)) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--accent) 45%, transparent), color-mix(in oklab, var(--accent) 15%, transparent) 60%) border-box",
          }}
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]">
            <BookOpenText size={24} weight="duotone" color="var(--accent)" aria-hidden="true" />
          </span>
          <span className="flex-1">
            <span className="block text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{ultima ? "Seguir leyendo" : "Empieza aquí"}</span>
            <span className="block text-lg font-semibold [font-family:var(--font-display)]">
              {destino.nombre} {destino.capitulo}
            </span>
          </span>
          <ChevronRight size={20} className="text-[var(--text-secondary)]" aria-hidden="true" />
        </Link>
      </motion.div>
      )}

      <label className="relative mt-6 block">
        <span className="sr-only">Buscar un libro</span>
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" aria-hidden="true" />
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar un libro (ej. Juan)"
          className="h-12 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_12%,transparent)] bg-[var(--surface)] pl-12 pr-4 text-base outline-none focus-visible:border-[var(--accent)]"
        />
      </label>

      {!q && (
        <div role="tablist" aria-label="Testamento" className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-2)] p-1">
          {(["AT", "NT"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={testamento === t}
              onClick={() => setTestamento(t)}
              className="relative min-h-11 rounded-full text-sm font-semibold"
            >
              {testamento === t && (
                <motion.span layoutId="testamento" className="absolute inset-0 rounded-full bg-[var(--surface)] shadow-[var(--shadow-1)]" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
              )}
              <span className="relative">{t === "AT" ? "Antiguo Testamento" : "Nuevo Testamento"}</span>
            </button>
          ))}
        </div>
      )}

      {visibles.length === 0 ? (
        <p role="status" className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          No encontré un libro con «{busqueda}». Prueba con otra parte del nombre.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {visibles.map((l) => (
            <li key={l.codigo}>
              <Link
                href={`/app/biblia/${l.codigo}`}
                className="relieve-crema flex min-h-14 flex-col justify-center rounded-[var(--radius-button)] px-4 py-2"
              >
                <span className="text-sm font-semibold leading-tight">{l.nombre}</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {l.capitulos} {l.capitulos === 1 ? "capítulo" : "capítulos"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
