"use client";

// Aviso en línea cuando el celular no deja guardar la pausa (modo privado o sin espacio): la usuaria
// sabe qué pasó y qué hacer, en vez de perder su racha mañana sin explicación (heurística 9).

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, X } from "lucide-react";

export function AvisoGuardado() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const mostrar = () => setVisible(true);
    window.addEventListener("yosoy:no-guardado", mostrar);
    return () => window.removeEventListener("yosoy:no-guardado", mostrar);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="fixed inset-x-4 top-4 z-40 mx-auto flex max-w-md items-start gap-3 rounded-[var(--radius-card)] border border-[var(--error)] bg-[var(--surface)] p-4 shadow-[var(--shadow-2)]"
        >
          <AlertTriangle size={20} color="var(--error)" className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="text-sm leading-relaxed">
            <strong className="font-semibold">No pudimos guardar tu pausa.</strong> Sal del modo privado o libera espacio; mientras, no cierres esta pestaña.
          </p>
          <button type="button" onClick={() => setVisible(false)} aria-label="Cerrar aviso" className="-m-2 flex size-11 shrink-0 items-center justify-center">
            <X size={18} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
