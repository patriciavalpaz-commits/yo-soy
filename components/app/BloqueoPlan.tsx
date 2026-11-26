"use client";

// Lo que es del plan completo, mostrado con valor (nunca un error ni un candado mudo): una vista previa velada de lo
// que gana + qué sigue gratis + el botón a la pantalla de planes (regla UX 16).

import Link from "next/link";
import { motion } from "motion/react";
import { Lock } from "lucide-react";

const EnlaceVivo = motion.create(Link);

export function BloqueoPlan({ titulo, vistaPrevia, children }: { titulo: string; vistaPrevia?: string; children?: React.ReactNode }) {
  return (
    <div
      className="relative overflow-hidden rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-2)]"
      style={{
        border: "1.5px solid transparent",
        background:
          "linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 10%, var(--surface)), var(--surface)) padding-box, linear-gradient(160deg, var(--accent-soft), color-mix(in oklab, var(--accent-soft) 15%, transparent) 70%) border-box",
      }}
    >
      {vistaPrevia && (
        <p aria-hidden="true" className="select-none text-lg leading-relaxed blur-xs [font-family:var(--font-display)]">
          {vistaPrevia}
        </p>
      )}
      <div className={vistaPrevia ? "mt-4" : ""}>
        <p className="flex items-center gap-2 text-base font-semibold">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]">
            <Lock size={16} color="var(--accent)" aria-hidden="true" />
          </span>
          {titulo}
        </p>
        {children}
        <EnlaceVivo
          href="/planes"
          whileTap={{ scale: 0.97 }}
          className="mt-4 flex h-14 items-center justify-center rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-accent)] shadow-[0_10px_24px_-8px_color-mix(in_oklab,var(--accent)_60%,transparent)] [background:var(--cta-bg)]"
        >
          Empezar mis 7 días gratis
        </EnlaceVivo>
        <p className="mt-2 text-center text-xs text-[var(--text-secondary)]">La Biblia y tu versículo del día siguen gratis siempre.</p>
      </div>
    </div>
  );
}
