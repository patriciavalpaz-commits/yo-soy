"use client";

// Piezas del recorrido de bienvenida (blueprint: 50 §A). Solo tokens de la FICHA-ARTE.

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronLeft } from "lucide-react";

export function BarraProgreso({ porcentaje, onAtras }: { porcentaje: number; onAtras?: () => void }) {
  return (
    <div className="flex items-center gap-3 pt-4">
      {onAtras ? (
        <button
          type="button"
          onClick={onAtras}
          aria-label="Volver a la pregunta anterior"
          className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-2)]"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
      ) : (
        <span className="size-11 shrink-0" aria-hidden="true" />
      )}
      <div
        className="h-1 flex-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--text-primary)_10%,transparent)]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(porcentaje)}
        aria-label="Progreso del recorrido"
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: "linear-gradient(90deg, var(--accent-soft), var(--accent))" }}
          initial={false}
          animate={{ width: `${porcentaje}%` }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <span className="w-10 text-right text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
        {Math.round(porcentaje)}%
      </span>
    </div>
  );
}

export function TituloPaso({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mt-6">
      <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight outline-none [font-family:var(--font-display)]">
        {children}
      </h1>
      {sub && <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">{sub}</p>}
    </div>
  );
}

/** Palabra que vende, en acento e itálica (misma gramática de la página de ventas). */
export function Resalta({ children }: { children: ReactNode }) {
  return <span className="font-medium italic text-[var(--accent)]">{children}</span>;
}

export function ChipOpcion({
  icono,
  titulo,
  detalle,
  seleccionado,
  onClick,
  multiple = false,
  deshabilitado = false,
}: {
  icono?: ReactNode;
  titulo: string;
  detalle?: string;
  seleccionado: boolean;
  onClick: () => void;
  multiple?: boolean;
  deshabilitado?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={seleccionado}
      disabled={deshabilitado}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`flex min-h-16 w-full items-center gap-3 rounded-[var(--radius-button)] px-4 py-3 text-left transition-colors duration-150 [touch-action:manipulation] ${
        seleccionado
          ? "border-2 border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))]"
          : "border border-[color-mix(in_oklab,var(--text-primary)_12%,transparent)] bg-[var(--surface)] shadow-[var(--shadow-1)]"
      }`}
    >
      {icono && (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--chip-bg)] text-[var(--accent)]">
          {icono}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-balance text-base font-semibold text-[var(--text-primary)]">{titulo}</span>
        {detalle && <span className="block text-sm text-[var(--text-secondary)]">{detalle}</span>}
      </span>
      <span
        aria-hidden="true"
        className={`flex size-6 shrink-0 items-center justify-center ${multiple ? "rounded-md" : "rounded-full"} ${
          seleccionado ? "" : "border-2 border-[color-mix(in_oklab,var(--text-primary)_18%,transparent)]"
        }`}
        style={seleccionado ? { background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" } : undefined}
      >
        {seleccionado && (
          <motion.span initial={reduce ? false : { scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 25 }}>
            <Check size={14} strokeWidth={3.4} color="var(--on-accent)" />
          </motion.span>
        )}
      </span>
    </motion.button>
  );
}

export function BotonPrincipal({
  children,
  onClick,
  deshabilitado = false,
  tipo = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  deshabilitado?: boolean;
  tipo?: "button" | "submit";
}) {
  return (
    <motion.button
      type={tipo}
      onClick={onClick}
      disabled={deshabilitado}
      whileTap={deshabilitado ? undefined : { scale: 0.97 }}
      className="flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-accent)] shadow-[0_10px_24px_-8px_color-mix(in_oklab,var(--accent)_60%,transparent)] transition-opacity duration-200 [background:var(--cta-bg)] [touch-action:manipulation] disabled:opacity-60 disabled:shadow-none"
    >
      {children}
    </motion.button>
  );
}

/** Contenedor de cada paso: entra desde la derecha, sale a la izquierda (50 §A4). */
export function Paso({ children, direccion, id }: { children: ReactNode; direccion: 1 | -1; id: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const seccion = ref.current;
    if (!seccion || seccion.contains(document.activeElement)) return;
    const campo = seccion.querySelector<HTMLInputElement>("input:not([type=range])");
    if (campo) {
      campo.focus();
      return;
    }
    const titulo = seccion.querySelector("h1");
    if (titulo) {
      titulo.setAttribute("tabindex", "-1");
      titulo.focus({ preventScroll: true });
    }
  }, []);
  return (
    <motion.section
      ref={ref}
      key={id}
      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 * direccion }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 * direccion, transition: { duration: 0.2, ease: "easeIn" } }}
      className="flex flex-1 flex-col"
    >
      {children}
    </motion.section>
  );
}
