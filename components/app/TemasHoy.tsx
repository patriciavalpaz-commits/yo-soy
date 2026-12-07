"use client";

// "Un versículo para lo que sientes hoy": cuadrícula de 12 temas con foto. Muestra 6 y abre los 12 con un toque
// (así la lista de libros no queda enterrada). Gratis para todas.

import Link from "next/link";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronRight, Heart } from "lucide-react";
import { Resalta } from "@/components/onboarding/piezas";
import { guardadosPorTema, leerUltimoTema, TEMAS } from "@/lib/temas";
import { leerFavoritos } from "@/lib/lectura";

const EnlaceVivo = motion.create(Link);
const VISIBLES = 6;

// Memoria del celular: último tema abierto + versículos guardados (para "Volver a…" y el sello de cada foto).
function suscribir(avisar: () => void) {
  window.addEventListener("yosoy:lectura", avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener("yosoy:lectura", avisar);
    window.removeEventListener("storage", avisar);
  };
}
const instantanea = () => `${leerUltimoTema()?.id ?? ""}#${leerFavoritos().map((f) => f.id).join("|")}`;

export function TemasHoy() {
  const reduce = useReducedMotion();
  const [todos, setTodos] = useState(false);
  const lista = todos ? TEMAS : TEMAS.slice(0, VISIBLES);
  const memoria = useSyncExternalStore(suscribir, instantanea, () => "#");
  const [idUltimo, ids] = memoria.split("#");
  const ultimo = TEMAS.find((t) => t.id === idUltimo);
  const cuenta = guardadosPorTema(new Set(ids.split("|")));

  return (
    <section aria-labelledby="temas-titulo" className="mt-6">
      <h2 id="temas-titulo" className="text-xl font-semibold leading-tight text-balance [font-family:var(--font-display)]">
        Un versículo para <Resalta>lo que sientes</Resalta> hoy
      </h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">Elige cómo estás y te damos 7 versículos para ti.</p>

      {ultimo && (
        <EnlaceVivo
          href={`/app/biblia/tema/${ultimo.id}`}
          whileTap={{ scale: 0.97 }}
          className="mt-4 flex min-h-14 items-center gap-3 rounded-[var(--radius-card)] bg-[var(--surface)] p-2 pr-4 shadow-[var(--shadow-1)]"
        >
          <span className="relative size-11 shrink-0 overflow-hidden rounded-[var(--radius-button)]">
            <Image src={ultimo.imagen} alt="" fill sizes="44px" className="object-cover" style={{ objectPosition: ultimo.posicion }} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Volver a {ultimo.nombre}</span>
            <span className="block text-xs text-[var(--text-secondary)]">
              {cuenta[ultimo.id] ? `Guardaste ${cuenta[ultimo.id]} de 7` : ultimo.frase}
            </span>
          </span>
          <ChevronRight size={18} className="text-[var(--text-secondary)]" aria-hidden="true" />
        </EnlaceVivo>
      )}

      <ul id="temas-lista" className="mt-4 grid grid-cols-3 gap-2">
        {lista.map((t, i) => (
          <motion.li
            key={t.id}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: reduce ? 0 : 0.05 * (i % VISIBLES), ease: [0.16, 1, 0.3, 1] }}
          >
            <EnlaceVivo
              href={`/app/biblia/tema/${t.id}`}
              whileTap={{ scale: 0.97 }}
              aria-label={`${t.nombre}: ${t.frase}${cuenta[t.id] ? ` · guardaste ${cuenta[t.id]}` : ""}`}
              className="relative flex aspect-[4/5] items-end overflow-hidden rounded-[var(--radius-card)] p-2 shadow-[var(--shadow-1)]"
            >
              <Image src={t.imagen} alt="" fill sizes="(max-width: 448px) 33vw, 140px" className="object-cover" style={{ objectPosition: t.posicion }} />
              <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,var(--glass-ink)_100%)]" />
              {cuenta[t.id] > 0 && (
                <span aria-hidden="true" className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[var(--glass-ink)] px-2 py-0.5 text-xs font-semibold text-[var(--on-photo)]">
                  <Heart size={10} fill="currentColor" /> {cuenta[t.id]}
                </span>
              )}
              <span className="relative text-sm font-semibold leading-tight text-[var(--on-photo)] [font-family:var(--font-display)]">{t.nombre}</span>
            </EnlaceVivo>
          </motion.li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setTodos((v) => !v)}
        aria-expanded={todos}
        aria-controls="temas-lista"
        className="mt-2 flex min-h-11 w-full items-center justify-center gap-1 rounded-[var(--radius-button)] text-sm font-semibold text-[var(--accent)] active:scale-[0.97]"
      >
        {todos ? "Ver menos" : `Ver los ${TEMAS.length} temas`}
        <ChevronDown size={18} aria-hidden="true" className={`transition-transform duration-200 ${todos ? "rotate-180" : ""}`} />
      </button>
    </section>
  );
}
