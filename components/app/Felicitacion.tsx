"use client";

// Felicitación al terminar la pausa (el "Amén"): un hito REAL del hábito (11/24/56). Nivel medio de la FICHA-ARTE:
// medalla dorada con relieve, anillo que se llena, check que se dibuja y destellos dorados — sin confeti ruidoso.
// Con "reducir movimiento" aparece quieta. Se cierra con el botón, con Escape o tocando fuera.
import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Flame } from "lucide-react";

const DESTELLOS = Array.from({ length: 10 }, (_, i) => (i * 360) / 10);
const SUAVE = [0.16, 1, 0.3, 1] as const;

export function Felicitacion({ abierta, nombre, dias, onCerrar }: { abierta: boolean; nombre: string; dias: number; onCerrar: () => void }) {
  const reduce = useReducedMotion();
  const boton = useRef<HTMLButtonElement>(null);
  // La función de cierre cambia en cada render de la pantalla: se guarda aparte para no repetir foco ni vibración.
  const cerrar = useRef(onCerrar);
  useEffect(() => {
    cerrar.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    if (!abierta) return;
    boton.current?.focus();
    // Vibración suave de "completado" donde el celular lo permite (Android); en iPhone no hace nada.
    if (!reduce && "vibrate" in navigator) navigator.vibrate(30);
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar.current();
    };
    window.addEventListener("keydown", alTeclado);
    return () => window.removeEventListener("keydown", alTeclado);
  }, [abierta, reduce]);

  const semana = dias > 0 && dias % 7 === 0;

  return (
    <AnimatePresence>
      {abierta && (
        <motion.div
          key="felicitacion"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-felicitacion"
        >
          <button type="button" aria-label="Cerrar la felicitación" onClick={onCerrar} className="absolute inset-0 bg-[color-mix(in_oklab,var(--noche-2)_72%,transparent)] backdrop-blur-sm" />
          <motion.div
            initial={reduce ? false : { scale: 0.9, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={reduce ? undefined : { scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 170, damping: 22 }}
            className="bloque-noche relative w-full max-w-sm overflow-hidden rounded-[var(--radius-bloque)] px-6 pb-6 pt-12 text-center shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)]"
          >
            {/* La medalla: brillo, destellos, anillo que se llena y check que se dibuja */}
            <div className="relative mx-auto size-36" aria-hidden="true">
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--oro-luz) 55%, transparent), transparent 68%)" }}
                initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                animate={reduce ? undefined : { scale: [0.4, 1.25, 1], opacity: [0, 1, 0.85] }}
                transition={{ duration: 0.9, ease: SUAVE }}
              />
              {!reduce &&
                DESTELLOS.map((angulo, i) => (
                  // Cada destello vive en un "rayo" girado; adentro solo sube hacia afuera y se apaga.
                  <span key={angulo} className="absolute inset-0 flex justify-center" style={{ transform: `rotate(${angulo}deg)` }}>
                    <motion.span
                      className="mt-16 h-3 w-1 rounded-full bg-[var(--oro-luz)]"
                      initial={{ y: 0, opacity: 0 }}
                      animate={{ y: -72, opacity: [0, 1, 0] }}
                      transition={{ duration: 0.9, delay: 0.35 + (i % 2) * 0.08, ease: "easeOut" }}
                    />
                  </span>
                ))}
              <svg viewBox="0 0 120 120" className="absolute inset-3 -rotate-90">
                <circle cx="60" cy="60" r="54" fill="none" stroke="color-mix(in oklab, var(--on-noche) 14%, transparent)" strokeWidth="6" />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="var(--oro-luz)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.1, ease: SUAVE }}
                />
              </svg>
              <motion.span
                className="relieve-oro absolute inset-7 flex items-center justify-center rounded-full"
                initial={reduce ? false : { scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}
              >
                <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.55, ease: "easeOut" }} />
                </svg>
              </motion.span>
            </div>

            <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.6, ease: SUAVE }}>
              <h2 id="titulo-felicitacion" className="mt-4 text-3xl font-bold leading-tight [font-family:var(--font-display)]">
                ¡Felicidades{nombre ? "," : ""} <span className="font-medium italic text-[var(--oro-luz)]">{nombre || "lo lograste"}</span>
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[color-mix(in_oklab,var(--on-noche)_85%,transparent)]">
                {semana ? "Una semana más sin soltar la mano de Dios." : "Hoy le diste a Dios tus 3 minutos. Él ya estaba esperándote."}
              </p>
              <p className="relieve-tile mx-auto mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold">
                <Flame size={16} aria-hidden="true" /> {dias} {dias === 1 ? "día" : "días"} seguidos
              </p>
            </motion.div>

            <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.85 }} className="mt-6 flex flex-col gap-2">
              <button ref={boton} type="button" onClick={onCerrar} className="relieve-oro flex h-14 w-full items-center justify-center rounded-[var(--radius-button)] text-base font-bold">
                Amén, gracias
              </button>
              <Link href="/app" className="flex min-h-11 items-center justify-center text-sm font-semibold text-[color-mix(in_oklab,var(--on-noche)_80%,transparent)] underline-offset-4 hover:underline">
                Volver a Hoy
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
