// Logo de Yo Soy (diseño de la dueña, 2026-11-30): paloma sobre la Biblia abierta con el amanecer, en la paleta
// Amanecer. La versión oscura es la oficial: se lee bien desde 24px. Originales en docs/referencias/imagenes/.

import Image from "next/image";

export function Logo({ size = 28 }: { size?: number }) {
  return <Image src="/imagenes/logo.png" alt="" aria-hidden="true" width={size} height={size} className="shrink-0" />;
}
