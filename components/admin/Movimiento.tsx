"use client";

// Movimiento del panel (baseline del SO): entrada escalonada (60ms) y números héroe que cuentan desde 0.
// Con "reducir movimiento" todo aparece directo, sin animar.
import { motion, useReducedMotion } from "motion/react";

export function Aparece({ i = 0, className, children }: { i?: number; className?: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.06 * i, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// La cifra animada vive en components/comun/Cifra.tsx (la usan el panel y el recorrido de inicio).
export { Cifra, type Formato } from "@/components/comun/Cifra";
