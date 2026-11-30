"use client";

// Logros (insignias) en Yo: celebran hitos REALES del hábito (11/24: solo hitos reales). Se calculan del historial,
// así que una vez ganados no se pierden aunque la racha se corte (anti-culpa, FICHA-AVATAR).

import { motion, useReducedMotion } from "motion/react";
import { BookmarkSimple, CalendarCheck, Crown, Flame, Medal, Sparkle } from "@phosphor-icons/react";
import { Lock } from "lucide-react";
import type { Pausa } from "@/lib/progreso";

type Icono = typeof Sparkle;
interface Logro {
  nombre: string;
  como: string;
  Icono: Icono;
  logrado: boolean;
}

/** La racha más larga de días seguidos con la pausa completada. */
function mejorRacha(pausas: Pausa[]): number {
  const dias = pausas.filter((p) => p.completada).map((p) => p.fecha).sort();
  let mejor = 0;
  let actual = 0;
  let previo: number | null = null;
  for (const f of dias) {
    const [a, m, d] = f.split("-").map(Number);
    const t = Date.UTC(a, m - 1, d) / 86_400_000;
    actual = previo !== null && t - previo === 1 ? actual + 1 : 1;
    mejor = Math.max(mejor, actual);
    previo = t;
  }
  return mejor;
}

export function Logros({ pausas, guardados }: { pausas: Pausa[]; guardados: number }) {
  const reduce = useReducedMotion();
  const total = pausas.filter((p) => p.completada).length;
  const mejor = mejorRacha(pausas);
  const logros: Logro[] = [
    { nombre: "Primera chispa", como: "Tu primera pausa", Icono: Sparkle, logrado: total >= 1 },
    { nombre: "Tres días con Dios", como: "3 días seguidos", Icono: Flame, logrado: mejor >= 3 },
    { nombre: "Semana constante", como: "7 días seguidos", Icono: CalendarCheck, logrado: mejor >= 7 },
    { nombre: "Diez pausas", como: "10 pausas hechas", Icono: Medal, logrado: total >= 10 },
    { nombre: "Un mes de fe", como: "30 pausas hechas", Icono: Crown, logrado: total >= 30 },
    { nombre: "Guardas la Palabra", como: "Guarda un versículo", Icono: BookmarkSimple, logrado: guardados >= 1 },
  ];
  const ganados = logros.filter((l) => l.logrado).length;

  return (
    <section aria-labelledby="titulo-logros" className="mt-6">
      <div className="flex items-baseline justify-between">
        <h2 id="titulo-logros" className="text-sm font-semibold">
          Tus logros
        </h2>
        <p className="text-xs font-semibold text-[var(--text-secondary)]">
          {ganados} de {logros.length}
        </p>
      </div>
      <ul className="mt-2 grid grid-cols-3 gap-2">
        {logros.map(({ nombre, como, Icono, logrado }, i) => (
          <motion.li
            key={nombre}
            initial={reduce ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.04 * i }}
            aria-label={`${nombre}: ${logrado ? "logrado" : `pendiente, ${como.toLowerCase()}`}`}
            className={`flex flex-col items-center gap-1 rounded-[var(--radius-card)] p-3 text-center ${
              logrado ? "bg-[var(--surface)] shadow-[var(--shadow-1)]" : "bg-[var(--surface-2)]"
            }`}
          >
            <span
              className="relative flex size-12 items-center justify-center rounded-full"
              style={
                logrado
                  ? { background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" }
                  : { background: "color-mix(in oklab, var(--text-primary) 8%, transparent)" }
              }
            >
              <Icono size={24} weight={logrado ? "fill" : "duotone"} color={logrado ? "var(--on-accent)" : "var(--text-secondary)"} aria-hidden="true" />
              {!logrado && (
                <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-[var(--surface)] shadow-[var(--shadow-1)]">
                  <Lock size={11} color="var(--text-secondary)" aria-hidden="true" />
                </span>
              )}
            </span>
            <span className={`text-xs font-semibold leading-tight ${logrado ? "" : "text-[var(--text-secondary)]"}`}>{nombre}</span>
            <span className="text-[11px] leading-tight text-[var(--text-secondary)]">{como}</span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
