'use client';

// KIT DE LANDING — testimonios dentro de §5 (blueprint: 55 "TESTIMONIOS", regla dura de 19).
// Solo opiniones REALES con permiso por escrito (docs/lanzamiento/TESTIMONIOS.md), palabras tal
// cual (solo se corrigen tildes y tipeo). Sin estrellas: nadie dio una calificación numérica, y
// pintarlas sería inventarla. Sin foto real → iniciales sobre acento suave (jamás stock).
// Composición: la opinión más específica DESTACADA + el resto en carrusel scroll-snap
// (1 card + peek) para no apilar ~1000px de prueba. Cards PLANAS: no se tocan, no tienen relieve.

import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Quote } from 'lucide-react';
import { Accent, Hairline, useReveal, VIEWPORT_ONCE } from './ui';

export interface Testimonio {
  /** Texto tal cual; el tramo entre [b]…[/b] va en semibold (la frase que conecta con el avatar). */
  texto: string;
  nombre: string;
}

function Resaltado({ texto }: { texto: string }) {
  const partes = texto.split(/\[b\]|\[\/b\]/);
  return (
    <>
      {partes.map((p, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-[var(--text-primary)]">
            {p}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function Firma({ nombre }: { nombre: string }) {
  return (
    <div className="mt-4 flex items-center gap-3">
      <span
        aria-hidden="true"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))] text-[13px] font-semibold text-[var(--accent)]"
      >
        {iniciales(nombre)}
      </span>
      <span className="text-[14px] font-semibold text-[var(--text-primary)]">{nombre}</span>
    </div>
  );
}

export function Testimonios({
  tituloAntes,
  tituloAcento,
  contexto,
  items,
}: {
  tituloAntes: string;
  tituloAcento: string;
  /** Contexto verificable, UNA sola vez bajo el título (nunca inventar rol/ciudad). */
  contexto: string;
  items: Testimonio[];
}) {
  const { contenedor, item } = useReveal(0.07);
  const carril = useRef<HTMLUListElement | null>(null);
  const [activo, setActivo] = useState(0);
  const reduce = useReducedMotion();
  if (items.length < 3) return null; // regla dura de 19: menos de 3 reales → no se monta
  const [destacado, ...resto] = items;

  return (
    <motion.div
      variants={contenedor}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className="mt-14"
      role="region"
      aria-label="Opiniones de quienes ya la probaron"
    >
      <motion.h3
        variants={item}
        className="mx-auto max-w-[22ch] text-balance text-center text-[24px] font-semibold leading-tight [font-family:var(--font-display)]"
      >
        {tituloAntes} <Accent>{tituloAcento}</Accent>
      </motion.h3>
      <motion.p variants={item} className="mt-2 text-center text-[13px] text-[var(--text-tertiary)]">
        {contexto}
      </motion.p>

      <div className="mx-auto mt-6 max-w-[720px]">
        <motion.figure variants={item}>
          <Hairline surface="bg" className="shadow-[var(--shadow-1)]">
            <div className="p-6">
              <Quote size={22} strokeWidth={2.2} color="var(--accent)" aria-hidden="true" className="mb-3" />
              <blockquote className="text-[17px] leading-[1.55] text-[var(--text-secondary)]">
                «<Resaltado texto={destacado.texto} />»
              </blockquote>
              <Firma nombre={destacado.nombre} />
            </div>
          </Hairline>
        </motion.figure>

        <motion.ul
          ref={carril}
          onScroll={(e) => {
            const el = e.currentTarget;
            const card = el.firstElementChild as HTMLElement | null;
            if (!card) return;
            setActivo(Math.min(resto.length - 1, Math.round(el.scrollLeft / (card.offsetWidth + 16))));
          }}
          variants={item}
          tabIndex={0}
          aria-label="Más opiniones (desliza para ver)"
          className="-mx-5 mt-4 flex items-start snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0"
        >
          {resto.map((t) => (
            <li
              key={t.nombre}
              className="w-[82%] shrink-0 snap-start rounded-[var(--radius-card)] bg-[var(--bg)] p-5 shadow-[var(--shadow-1)] md:w-auto"
            >
              <blockquote className="text-[16px] leading-[1.5] text-[var(--text-secondary)]">
                «<Resaltado texto={t.texto} />»
              </blockquote>
              <Firma nombre={t.nombre} />
            </li>
          ))}
        </motion.ul>
        <div className="mt-1 flex items-center justify-center md:hidden">
          {resto.map((t, i) => (
            <button
              key={t.nombre}
              type="button"
              onClick={() => {
                const card = carril.current?.children[i] as HTMLElement | undefined;
                card?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
              }}
              aria-label={`Opinión ${i + 1} de ${resto.length}`}
              aria-current={activo === i ? 'true' : undefined}
              className="flex size-11 items-center justify-center rounded-full [touch-action:manipulation] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <span
                className={`size-2 rounded-full transition-colors duration-200 ${
                  activo === i ? 'bg-[var(--accent)]' : 'bg-[color-mix(in_oklab,var(--text-tertiary)_30%,transparent)]'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
