// Dispositivo propio de Yo Soy (FICHA-ARTE): la pantalla de bloqueo con el versículo del día.
// Componente de presentación puro: se usa en la página de ventas y luego en "Hoy" y "Fondos".

import Image from "next/image";
import type { CSSProperties } from "react";

interface PantallaBloqueoProps {
  /** Sin fecha/hora → solo foto + versículo (p. ej. en Hoy, donde la fecha ya está arriba). */
  fecha?: string;
  hora?: string;
  cita: string;
  versiculo: string;
  className?: string;
  style?: CSSProperties;
  /** "abajo" (como en el celular real) o "centro" (cuando otra pieza tapa la parte baja). */
  posicionWidget?: "abajo" | "centro";
  /** Sello rotado "Tu pantalla de bloqueo" (dispositivo propio de la FICHA-ARTE). */
  sello?: boolean;
  /** Foto de fondo (fondo del día). Sin foto → atardecer pintado con los tokens. */
  fondoSrc?: string;
  /** Encuadre de la foto (object-position), p. ej. "72% 50%" para centrar la cruz. */
  fondoPosicion?: string;
  /** Versículo en recuadro chico que no tapa la foto (Hoy, FICHA-ARTE evolución 2026-12-02). */
  compacto?: boolean;
  /** Firma de movimiento de la FICHA-ARTE: el versículo aparece con un fundido cálido. */
  aparecer?: boolean;
}

export function PantallaBloqueo({
  fecha,
  hora,
  cita,
  versiculo,
  className = "",
  style,
  posicionWidget = "abajo",
  sello = false,
  fondoSrc,
  fondoPosicion = "50% 50%",
  compacto = false,
  aparecer = false,
}: PantallaBloqueoProps) {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background:
          "radial-gradient(26% 24% at 50% 64%, var(--sun-glow), color-mix(in oklab, var(--sunset-1) 60%, transparent) 50%, transparent 74%), linear-gradient(180deg, var(--sunset-1) 0%, var(--sunset-2) 45%, var(--sunset-3) 84%, var(--sunset-4) 100%)",
        ...style,
      }}
    >
      {fondoSrc ? (
        <>
          <Image src={fondoSrc} alt="" fill sizes="240px" className="object-cover" style={{ objectPosition: fondoPosicion }} priority />
          {/* velo para que la hora y el versículo se lean sobre cualquier foto */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgb(30 18 10 / 0.35), transparent 40%, rgb(30 18 10 / 0.3))" }}
          />
        </>
      ) : (
        <svg className="absolute inset-x-0 bottom-0 h-2/5 w-full" viewBox="0 0 290 80" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 48 C50 30 80 46 130 36 S210 22 290 40 V80 H0Z" fill="var(--sunset-3)" opacity="0.75" />
          <path d="M0 64 C60 52 110 62 160 56 S250 54 290 60 V80 H0Z" fill="var(--sunset-4)" />
        </svg>
      )}

      {sello && (
        <span className="absolute left-4 top-4 z-10 inline-flex -rotate-[4deg] items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface)] px-2 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[var(--accent)] shadow-[var(--shadow-1)]">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <rect x="6" y="2" width="12" height="20" rx="3" />
          </svg>
          Tu pantalla de bloqueo
        </span>
      )}

      {hora && (
        <div className={`relative ${sello ? "pt-16" : "pt-8"} text-center text-[var(--on-photo)] [text-shadow:0_1px_8px_rgb(0_0_0/0.35)]`}>
          <p className="text-xs font-semibold">{fecha}</p>
          <p className="text-5xl font-semibold leading-none tracking-tight tabular-nums">{hora}</p>
        </div>
      )}

      <div
        className={`absolute ${compacto ? "left-3 right-14 bottom-3" : `${versiculo.length > 120 ? "left-3 right-8" : "inset-x-3"} ${posicionWidget === "centro" ? "top-2/5" : "bottom-4"}`} rounded-2xl border border-[color-mix(in_oklab,var(--on-photo)_24%,transparent)] px-3 py-2 text-[var(--on-photo)] backdrop-blur-md ${aparecer ? "verso-aparece" : ""}`}
        style={{ background: "var(--glass-ink)" }}
      >
        <div className="flex items-center justify-between text-xs font-extrabold text-[var(--on-photo-accent)]">
          <span>{cita}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
            <path d="M12 3v18M6 9h12" />
          </svg>
        </div>
        {/* Un versículo largo baja un paso y se recorta en la vista previa: la foto nunca queda tapada. */}
        <p className={`mt-1 leading-snug [font-family:var(--font-display)] ${versiculo.length > 120 ? "line-clamp-3 text-xs" : "text-sm"}`}>{versiculo}</p>
      </div>
    </div>
  );
}
