"use client";

// Transición suave entre secciones de la app (animación base #5): el template se vuelve a montar en cada navegación.

import { motion, useReducedMotion } from "motion/react";

export default function TransicionApp({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
