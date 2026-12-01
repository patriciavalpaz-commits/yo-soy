"use client";

// Número que sube de 0 a su valor al aparecer (600ms, sin rebote). `retraso` espera a que su contenedor termine de
// entrar para que el conteo se vea. Con "reducir movimiento" muestra el valor directo.
import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

export type Formato = "entero" | "usd" | "pct";

const formatear = (v: number, f: Formato) =>
  f === "usd"
    ? (v / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : f === "pct"
      ? `${Math.round(v * 100)}%`
      : Math.round(v).toLocaleString("es");

/** Cifra que sube de 0 a su valor al aparecer (600ms, sin rebote). El texto final es siempre el valor exacto. */
export function Cifra({ valor, formato = "entero", retraso = 0 }: { valor: number; formato?: Formato; retraso?: number }) {
  const reduce = useReducedMotion();
  const [mostrado, setMostrado] = useState<number | null>(null);
  const desde = useRef(0);
  useEffect(() => {
    if (reduce) return;
    const control = animate(desde.current, valor, {
      duration: 0.6,
      delay: retraso,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        desde.current = v;
        setMostrado(v);
      },
    });
    return () => control.stop();
  }, [valor, reduce, retraso]);
  const actual = reduce ? valor : (mostrado ?? 0);
  return (
    <span className="tabular-nums" aria-label={formatear(valor, formato)}>
      <span aria-hidden="true">{formatear(actual, formato)}</span>
    </span>
  );
}
