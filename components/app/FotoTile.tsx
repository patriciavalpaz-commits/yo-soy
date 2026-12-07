// Foto con nombre (temas de la Biblia y fotos de Fondos): radio de tarjeta, velo café y nombre en la letra de títulos,
// abajo a la izquierda con 12px de aire. El contenedor (enlace o botón) lo pone quien lo usa, con CLASE_FOTO_TILE.
import Image from "next/image";

export const CLASE_FOTO_TILE = "relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-1)]";

export function FotoTile({
  src,
  posicion,
  nombre,
  sizes = "(max-width: 448px) 33vw, 140px",
  arriba,
}: {
  src: string;
  posicion: string;
  nombre: string;
  sizes?: string;
  /** Sello o marca en la esquina superior (♥N, PARA HOY, elegida). */
  arriba?: React.ReactNode;
}) {
  return (
    <>
      <Image src={src} alt="" fill sizes={sizes} className="object-cover" style={{ objectPosition: posicion }} />
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_38%,var(--glass-ink)_100%)]" />
      {arriba}
      <span className="absolute inset-x-3 bottom-3 text-left text-sm font-semibold leading-tight text-[var(--on-photo)] [font-family:var(--font-display)] [text-shadow:0_1px_6px_rgb(0_0_0/0.35)]">
        {nombre}
      </span>
    </>
  );
}

/** Sello redondeado de la esquina (mismo lenguaje que el sello de la pantalla de bloqueo). */
export function SelloTile({ children, rotado = false }: { children: React.ReactNode; rotado?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em] ${
        rotado ? "-rotate-[4deg] bg-[var(--surface)] text-[var(--accent)] shadow-[var(--shadow-1)]" : "bg-[var(--glass-ink)] text-[var(--on-photo)]"
      }`}
    >
      {children}
    </span>
  );
}
