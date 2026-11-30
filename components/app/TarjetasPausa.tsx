"use client";

// "Tu pausa de hoy": los 3 pasos como tarjetas con foto (patrón de plan diario visual — referencia Bible Path, con la
// identidad Amanecer). Sin ánimo elegido son el PLAN (no se tocan: la acción es "¿Cómo llegas hoy?"); con ánimo,
// cada tarjeta lleva a SU paso dentro de la pausa. Al terminar la pausa, las 3 muestran check.

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronRight, Clock } from "lucide-react";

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

export function TarjetasPausa({ hecha, animoElegido }: { hecha: boolean; animoElegido: boolean }) {
  const reduce = useReducedMotion();
  const tocables = hecha || animoElegido;
  return (
    <section aria-labelledby="titulo-tarjetas" className="mt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="titulo-tarjetas" className="text-lg font-semibold [font-family:var(--font-display)]">
          Tu pausa de hoy
        </h2>
        <p className="text-xs font-semibold text-[var(--text-secondary)]">{hecha ? "Hecha hoy" : "3 minutos"}</p>
      </div>
      <ol className="mt-3 flex flex-col gap-3">
        {PASOS.map((p, i) => {
          const contenido = (
            <>
              <Image src={p.foto} alt="" fill sizes="(max-width: 448px) 100vw, 400px" className="object-cover" style={{ objectPosition: p.posicion, filter: "sepia(0.08)" }} />
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: "linear-gradient(90deg, rgb(30 18 10 / 0.55) 0%, rgb(30 18 10 / 0.25) 60%, rgb(30 18 10 / 0.05) 100%)" }}
              />
              <span className="relative flex w-full items-center justify-between gap-3 px-4">
                <span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--on-photo-accent)] [text-shadow:0_1px_6px_rgb(0_0_0/0.5)]">
                    <Clock size={12} aria-hidden="true" /> 1 min
                  </span>
                  <span className="block text-lg font-semibold leading-tight text-[var(--on-photo)] [font-family:var(--font-display)] [text-shadow:0_1px_8px_rgb(0_0_0/0.35)]">
                    {p.titulo}
                  </span>
                  <span className="block text-xs font-medium text-[var(--on-photo)] [text-shadow:0_1px_6px_rgb(0_0_0/0.4)]">{p.detalle}</span>
                </span>
                {hecha ? (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full" style={{ background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" }}>
                    <Check size={16} strokeWidth={3} color="var(--on-accent)" aria-hidden="true" />
                  </span>
                ) : tocables ? (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--glass-ink)] text-[var(--on-photo)]">
                    <ChevronRight size={18} aria-hidden="true" />
                  </span>
                ) : null}
              </span>
            </>
          );
          const clases = "relative flex h-20 items-center overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-1)]";
          return (
            <motion.li
              key={p.titulo}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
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
                <div className={clases}>{contenido}</div>
              )}
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}
