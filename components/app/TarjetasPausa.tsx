"use client";

// "Tu pausa de hoy": los 3 pasos como tarjetas con foto que se deslizan de lado (evolución Noche y oro, 2026-12-02) (patrón de plan diario visual — referencia Bible Path, con la
// identidad Amanecer). Sin ánimo elegido son el PLAN (no se tocan: la acción es "¿Cómo llegas hoy?"); con ánimo,
// cada tarjeta lleva a SU paso dentro de la pausa. Al terminar la pausa, las 3 muestran check.

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Check, Clock, Play } from "lucide-react";

const PASOS = [
  { titulo: "Tu versículo", detalle: "Elegido para cómo llegas", foto: "/imagenes/biblia-amanecer.png", posicion: "38% 60%", ancla: "versiculo" },
  { titulo: "Tu oración", detalle: "Escrita para lo que te pesa", foto: "/imagenes/cruz-amanecer.png", posicion: "72% 55%", ancla: "oracion" },
  { titulo: "Tu reflexión", detalle: "Para llevar en tu día", foto: "/imagenes/jesus-puerta.png", posicion: "60% 35%", ancla: "reflexion" },
] as const;

const EnlaceVivo = motion.create(Link);

/** La navegación interna lleva arriba al cambiar de pantalla; cuando el paso ya está pintado, bajamos a él. */
function bajarAlPaso(ancla: string, reduce: boolean) {
  let intentos = 0;
  const buscar = () => {
    const el = document.getElementById(ancla);
    if (el && el.getBoundingClientRect().height > 0) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    else if (intentos++ < 20) setTimeout(buscar, 100);
  };
  setTimeout(buscar, 300);
}

/** onElegir: sin ánimo elegido, tocar una tarjeta empieza la pausa EN ESE PASO con el ánimo de ayer (o lleva a elegir cómo llega) — nada se ve tocable sin responder. */
export function TarjetasPausa({ hecha, animoElegido, onElegir }: { hecha: boolean; animoElegido: boolean; onElegir: (ancla: string) => void }) {
  const reduce = useReducedMotion();
  const tocables = hecha || animoElegido;
  return (
    <section aria-labelledby="titulo-tarjetas" className="mt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="titulo-tarjetas" className="text-[17px] font-semibold [font-family:var(--font-display)]">
          Tu pausa de hoy
        </h2>
        <p className="text-xs font-semibold text-[var(--text-secondary)]">{hecha ? "Hecha hoy" : "3 minutos"}</p>
      </div>
      <ol className="-mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {PASOS.map((p, i) => {
          const contenido = (
            <>
              <Image src={p.foto} alt="" fill sizes="200px" className="object-cover" style={{ objectPosition: p.posicion, filter: "sepia(0.08)" }} />
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: "linear-gradient(180deg, rgb(30 18 10 / 0) 30%, rgb(30 18 10 / 0.85) 100%)" }}
              />
              <span className="relative flex h-full w-full flex-col justify-between p-3">
                <span className="flex justify-end">
                  {hecha ? (
                    <span className="relieve-oro flex size-11 items-center justify-center rounded-full">
                      <Check size={18} strokeWidth={3} aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="relieve-oro flex size-11 items-center justify-center rounded-full">
                      <Play size={18} fill="currentColor" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--oro-luz)]">
                    <Clock size={12} aria-hidden="true" /> {i + 1} · 1 min
                  </span>
                  <span className="block text-xl font-semibold leading-tight text-[var(--on-photo)] [font-family:var(--font-display)]">{p.titulo}</span>
                  <span className="block text-xs font-medium text-[var(--on-photo)]">{p.detalle}</span>
                </span>
              </span>
            </>
          );
          const clases = "relative flex h-56 w-48 overflow-hidden rounded-[var(--radius-card)] shadow-[0_16px_28px_-16px_rgb(60_35_15/0.7)]";
          return (
            <motion.li
              key={p.titulo}
              className="shrink-0 snap-start"
              initial={reduce ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.25 + 0.07 * i, ease: [0.16, 1, 0.3, 1] }}
            >
              {tocables ? (
                <EnlaceVivo
                  href={`/app/orar#${p.ancla}`}
                  onClick={() => bajarAlPaso(p.ancla, Boolean(reduce))}
                  whileTap={{ scale: 0.98 }} aria-label={`${p.titulo}, 1 minuto${hecha ? ", hecho" : ""}`} className={clases}>
                  {contenido}
                </EnlaceVivo>
              ) : (
                <motion.button type="button" onClick={() => onElegir(p.ancla)} whileTap={{ scale: 0.98 }} aria-label={`${p.titulo}, 1 minuto: empezar mi pausa`} className={`${clases} text-left`}>
                  {contenido}
                </motion.button>
              )}
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}
