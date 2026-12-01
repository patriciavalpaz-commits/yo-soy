"use client";

// Transición entre secciones del panel (baseline 5): fundido corto de 200ms, sin movimiento si se pide reducirlo.
import { motion, useReducedMotion } from "motion/react";

export default function Transicion({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
