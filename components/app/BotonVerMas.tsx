"use client";

// "Ver más" único de la app (temas, versículos, fotos): mismo tamaño, borde y giro del chevron en todas partes.
import { ChevronDown } from "lucide-react";

export function BotonVerMas({
  abierto = false,
  onClick,
  controla,
  children,
  className = "",
}: {
  abierto?: boolean;
  onClick: () => void;
  controla?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={abierto}
      aria-controls={controla}
      className={`flex min-h-12 w-full items-center justify-center gap-1 rounded-[var(--radius-button)] border border-[var(--borde-suave)] bg-[var(--surface)] text-sm font-semibold text-[var(--accent)] transition-transform duration-100 active:scale-[0.97] ${className}`}
    >
      {children}
      <ChevronDown size={18} aria-hidden="true" className={`transition-transform duration-200 ${abierto ? "rotate-180" : ""}`} />
    </button>
  );
}
