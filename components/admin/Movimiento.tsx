"use client";

// Movimiento del panel (baseline del SO): entrada escalonada (60ms) y números héroe que cuentan desde 0.
// Con "reducir movimiento" todo aparece directo, sin animar.
import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";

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

export type Formato = "entero" | "usd" | "pct";

const formatear = (v: number, f: Formato) =>
  f === "usd"
    ? (v / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : f === "pct"
      ? `${Math.round(v * 100)}%`
      : Math.round(v).toLocaleString("es");

/** Cifra que sube de 0 a su valor al aparecer (600ms, sin rebote). El texto final es siempre el valor exacto. */
export function Cifra({ valor, formato = "entero" }: { valor: number; formato?: Formato }) {
  const reduce = useReducedMotion();
  const [mostrado, setMostrado] = useState<number | null>(null);
  const desde = useRef(0);
  useEffect(() => {
    if (reduce) return;
    const control = animate(desde.current, valor, {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        desde.current = v;
        setMostrado(v);
      },
    });
    return () => control.stop();
  }, [valor, reduce]);
  const actual = reduce ? valor : (mostrado ?? 0);
  return (
    <span className="tabular-nums" aria-label={formatear(valor, formato)}>
      <span aria-hidden="true">{formatear(actual, formato)}</span>
    </span>
  );
}
