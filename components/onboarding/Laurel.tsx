"use client";

// Rama de laurel dorada (dibujo propio, SVG) que enmarca los datos de la bienvenida. Al aparecer, el tallo se dibuja y
// las hojas brotan de abajo hacia arriba (sin movimiento si se pide reducirlo). `espejo` cierra el marco por la derecha.
import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

const HOJAS = [
  { cx: 15, cy: 44, r: -35 },
  { cx: 10, cy: 35, r: -20 },
  { cx: 8, cy: 25, r: -5 },
  { cx: 9, cy: 15, r: 12 },
  { cx: 13, cy: 6, r: 30 },
];

export function Laurel({ espejo = false, className = "", retraso = 0 }: { espejo?: boolean; className?: string; retraso?: number }) {
  const id = useId(); // id único por dibujo: varias ramas en la misma pantalla no comparten degradé
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 28 56" aria-hidden="true" className={className} style={espejo ? { transform: "scaleX(-1)" } : undefined}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-soft)" />
          <stop offset="100%" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <motion.path
        d="M22 54 C 12 46, 8 32, 14 4"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: retraso, ease: [0.16, 1, 0.3, 1] }}
      />
      {HOJAS.map((h, i) => (
        <motion.g
          key={h.cy}
          initial={reduce ? false : { opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: retraso + 0.15 + 0.06 * i, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: `${h.cx}px ${h.cy}px` }}
        >
          <ellipse cx={h.cx} cy={h.cy} rx="3.2" ry="6.2" transform={`rotate(${h.r} ${h.cx} ${h.cy})`} fill={`url(#${id})`} />
          <ellipse cx={h.cx + 8} cy={h.cy + 3} rx="2.6" ry="5.2" transform={`rotate(${h.r + 55} ${h.cx + 8} ${h.cy + 3})`} fill={`url(#${id})`} opacity="0.85" />
        </motion.g>
      ))}
    </svg>
  );
}
