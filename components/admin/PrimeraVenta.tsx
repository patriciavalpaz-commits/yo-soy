"use client";

// Celebración de un hito REAL (11/56): la primera vez que la dueña ve una venta cobrada en su panel, un amanecer dorado
// sube detrás del número y aparece el mensaje. Una sola vez por navegador; sin movimiento si se pide reducirlo.
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";

const CLAVE = "yosoy:admin-primera-venta-celebrada";

export function PrimeraVenta({ hayVentas }: { hayVentas: boolean }) {
  const reduce = useReducedMotion();
  const [mostrar, setMostrar] = useState(false);
  useEffect(() => {
    if (!hayVentas) return;
    let ya = true;
    try {
      ya = localStorage.getItem(CLAVE) === "1";
      if (!ya) localStorage.setItem(CLAVE, "1");
    } catch {
      ya = true; // sin almacenamiento no podemos recordar que ya se celebró: mejor no repetirlo en cada visita
    }
    if (ya) return;
    const t = setTimeout(() => setMostrar(true), 0);
    return () => clearTimeout(t);
  }, [hayVentas]);

  return (
    <AnimatePresence>
      {mostrar && (
        <motion.div
          role="status"
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ type: "spring", stiffness: 170, damping: 24 }}
          className="relative mb-4 overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface)] p-5 shadow-[var(--shadow-2)]"
        >
          <motion.span
            aria-hidden="true"
            className="absolute -bottom-24 left-1/2 size-56 -translate-x-1/2 rounded-full"
            style={{ background: "radial-gradient(circle, var(--sun-glow), color-mix(in oklab, var(--accent-soft) 40%, transparent) 45%, transparent 70%)" }}
            initial={reduce ? false : { y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
          <p className="relative flex items-center gap-2 text-lg font-semibold [font-family:var(--font-display)]">
            <Sparkles size={20} color="var(--accent)" aria-hidden="true" /> ¡Tu primera venta llegó!
          </p>
          <p className="relative mt-1 text-sm text-[var(--text-secondary)]">Alguien eligió orar contigo cada día. Este es el comienzo.</p>
          <button type="button" onClick={() => setMostrar(false)} className="relative mt-3 min-h-11 text-sm font-semibold text-[var(--accent)] active:scale-[0.97]">
            Gracias, Dios
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
