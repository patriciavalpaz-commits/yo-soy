"use client";

// Visual del hero de la página de ventas: el teléfono con el versículo en la pantalla de bloqueo
// (el deseo #3 de FICHA-AVATAR) + la tarjeta de la pausa de 3 minutos (el mecanismo).

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import { PantallaBloqueo } from "./PantallaBloqueo";

const PASOS = [
  { titulo: "Tu versículo", estado: "hecho" },
  { titulo: "Tu oración", estado: "ahora" },
  { titulo: "Tu reflexión", estado: "luego" },
] as const;

export function HeroVisual() {
  const reduce = useReducedMotion();

  return (
    <div
      className="relative flex w-full flex-col items-center justify-center gap-4 overflow-hidden px-4 py-8 sm:aspect-[5/4] sm:flex-row sm:gap-0 sm:py-0"
    >
      {/* Foto de fondo: la mañana en paz (Biblia y luz de ventana) — imagen propia de la usuaria (ChatGPT, 2026-12-12) */}
      <Image
        src="/imagenes/ventana-cocina.jpg"
        alt="Biblia abierta sobre una mesa de madera junto a una ventana con plantas y luz de mañana"
        fill
        priority
        sizes="(max-width: 768px) 100vw, 720px"
        className="object-cover"
        style={{ objectPosition: "30% 80%" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgb(43 29 18 / 0.45), rgb(43 29 18 / 0.35) 45%, rgb(43 29 18 / 0.55))" }}
      />
      {/* Teléfono */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 aspect-[9/17] w-52 rounded-4xl border-4 border-[var(--text-primary)] shadow-[var(--shadow-2)] sm:mt-0 sm:w-60"
      >
        <PantallaBloqueo
          aparecer
          className="h-full w-full rounded-3xl"
          fecha="sábado, 12 de diciembre"
          hora="6:30"
          cita="Salmos 46:10"
          versiculo="Estad quietos, y conoced que yo soy Dios."
          posicionWidget="centro"
          sello
          fondoSrc="/imagenes/olivar-mediodia.jpg"
          fondoPosicion="50% 50%"
        />
      </motion.div>

      {/* Anillo de racha (se dibuja al cargar — animación base #3) */}
      <div className="absolute left-8 top-8 z-20 hidden size-16 items-center justify-center rounded-full sm:flex bg-[var(--surface)] shadow-[var(--shadow-2)] sm:left-8 sm:top-8">
        <svg width="54" height="54" viewBox="0 0 54 54" className="absolute" aria-hidden="true">
          <circle cx="27" cy="27" r="22" fill="none" stroke="var(--surface-2)" strokeWidth="5" />
          <motion.circle
            cx="27"
            cy="27"
            r="22"
            fill="none"
            stroke="var(--accent-2)"
            strokeWidth="5"
            strokeLinecap="round"
            transform="rotate(-90 27 27)"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 6 / 7 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <span className="relative flex flex-col items-center leading-none" aria-label="Racha de 6 días">
          <span className="text-base font-extrabold tabular-nums text-[var(--text-primary)]">6</span>
          <span className="text-[11px] font-bold tracking-tight text-[var(--text-secondary)]">DÍAS</span>
        </span>
      </div>

      {/* Tarjeta de la pausa de 3 minutos */}
      <motion.div
        initial={reduce ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-60 rounded-[var(--radius-button)] p-3 shadow-[var(--shadow-2)] sm:static sm:-ml-8 sm:mb-12 sm:w-56 sm:self-end"
        style={{
          border: "1.5px solid transparent",
          background:
            "linear-gradient(var(--surface), var(--surface)) padding-box, linear-gradient(160deg, var(--accent-soft), color-mix(in oklab, var(--accent-soft) 15%, transparent) 70%) border-box",
        }}
      >
        <p className="text-[15px] font-bold text-[var(--text-primary)] [font-family:var(--font-display)]">
          Tu pausa de 3 minutos
        </p>
        <ul className="mt-2 flex flex-col gap-1.5">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              {p.estado === "hecho" ? (
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                  style={{ background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" }}
                >
                  {/* El check del paso hecho se dibuja después del fundido del versículo (trazos que se dibujan, FICHA-ARTE). */}
                  <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="var(--surface)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.8, ease: "easeOut" }} />
                  </svg>
                </span>
              ) : (
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    p.estado === "ahora"
                      ? "border-2 border-[var(--accent)] text-[var(--accent)]"
                      : "bg-[var(--surface-2)] text-[var(--text-secondary)]"
                  }`}
                >
                  {i + 1}
                </span>
              )}
              <span className={p.estado === "hecho" ? "text-[var(--text-secondary)]" : ""}>{p.titulo}</span>
              <span className="ml-auto text-[11px] font-semibold text-[var(--text-secondary)]">1 min</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
