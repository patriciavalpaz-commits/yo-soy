'use client';

// Conteo animado de cifras héroe (animación base #2 del SO): "$2.08" cuenta desde 0 al entrar en vista.
// Respeta prefers-reduced-motion (muestra la cifra final sin animar).

import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

export function CifraAnimada({ valor, duracion = 0.9 }: { valor: string; duracion?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const enVista = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [texto, setTexto] = useState(valor);

  useEffect(() => {
    const m = valor.match(/^(\D*)([\d.,]+)(.*)$/);
    if (!enVista || reduce || !m) return;
    const [, prefijo, numero, sufijo] = m;
    const final = parseFloat(numero.replace(',', '.'));
    const decimales = numero.includes('.') ? numero.split('.')[1].length : 0;
    const control = animate(0, final, {
      duration: duracion,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setTexto(`${prefijo}${v.toFixed(decimales)}${sufijo}`),
    });
    return () => control.stop();
  }, [enVista, reduce, valor, duracion]);

  return (
    <span ref={ref} aria-label={valor}>
      {texto}
    </span>
  );
}
