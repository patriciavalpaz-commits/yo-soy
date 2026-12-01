// Piezas del panel (17: un dato héroe por tarjeta + insight en lenguaje claro; "Sin datos" cuando no existe).
import Link from "next/link";
import { AlertTriangle, ArrowRight, CircleCheck, Info } from "lucide-react";
import type { Aviso } from "@/lib/admin/metricas";

export function Encabezado({ titulo, bajada }: { titulo: string; bajada: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-3xl font-semibold leading-tight [font-family:var(--font-display)] md:text-4xl">{titulo}</h1>
      <p className="mt-2 max-w-[60ch] text-base text-[var(--text-secondary)]">{bajada}</p>
    </header>
  );
}

export function SinDatos({ texto = "Sin datos todavía" }: { texto?: string }) {
  return <span className="text-2xl font-semibold text-[var(--text-secondary)] [font-family:var(--font-display)]">{texto}</span>;
}

export function Tarjeta({
  etiqueta,
  valor,
  detalle,
  tono = "normal",
  destacada = false,
  children,
}: {
  etiqueta: string;
  valor: React.ReactNode | null;
  detalle?: React.ReactNode;
  tono?: "normal" | "bueno" | "malo";
  destacada?: boolean;
  children?: React.ReactNode;
}) {
  const color = tono === "bueno" ? "text-[var(--success)]" : tono === "malo" ? "text-[var(--error)]" : "text-[var(--text-primary)]";
  return (
    <section
      className={`flex min-w-0 flex-col rounded-[var(--radius-card)] bg-[var(--surface)] p-5 ${destacada ? "shadow-[var(--shadow-2)]" : "shadow-[var(--shadow-1)]"}`}
    >
      <h2 className="text-sm font-semibold text-[var(--text-secondary)]">{etiqueta}</h2>
      <div className="mt-2">
        {valor === null ? <SinDatos /> : <p className={`text-3xl font-semibold tabular-nums leading-tight [font-family:var(--font-display)] md:text-4xl ${color}`}>{valor}</p>}
      </div>
      {detalle && <p className="mt-2 text-sm text-[var(--text-secondary)]">{detalle}</p>}
      {children}
    </section>
  );
}

export function Bloque({ titulo, bajada, children, accion }: { titulo: string; bajada?: string; children: React.ReactNode; accion?: React.ReactNode }) {
  return (
    <section className="rounded-[var(--radius-card)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold [font-family:var(--font-display)]">{titulo}</h2>
          {bajada && <p className="mt-1 text-sm text-[var(--text-secondary)]">{bajada}</p>}
        </div>
        {accion}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Insignia({ tono, children }: { tono: "bueno" | "medio" | "malo" | "neutro"; children: React.ReactNode }) {
  const estilos = {
    bueno: "bg-[color-mix(in_oklab,var(--success)_12%,transparent)] text-[var(--success)]",
    medio: "bg-[color-mix(in_oklab,var(--warning)_12%,transparent)] text-[var(--warning)]",
    malo: "bg-[color-mix(in_oklab,var(--error)_12%,transparent)] text-[var(--error)]",
    neutro: "bg-[var(--surface-2)] text-[var(--text-secondary)]",
  }[tono];
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${estilos}`}>{children}</span>;
}

export function Avisos({ avisos }: { avisos: Aviso[] }) {
  const importantes = avisos.filter((a) => a.nivel !== "info");
  if (importantes.length === 0) {
    const info = avisos.filter((a) => a.nivel === "info");
    return (
      <div role="status" className="mb-6 rounded-[var(--radius-card)] border border-[color-mix(in_oklab,var(--success)_30%,transparent)] bg-[color-mix(in_oklab,var(--success)_8%,var(--surface))] p-4">
        <p className="flex items-center gap-2 font-semibold text-[var(--success)]">
          <CircleCheck size={20} aria-hidden="true" /> Todo en orden este mes
        </p>
        {info.map((a) => (
          <p key={a.titulo} className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-[var(--text-secondary)]">
            <Info size={16} className="shrink-0" aria-hidden="true" />
            {a.titulo}: {a.porque}{" "}
            <Link href={a.enlace} className="inline-flex min-h-11 items-center gap-1 font-semibold text-[var(--accent)]">
              {a.queHacer} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        ))}
      </div>
    );
  }
  return (
    <div role="alert" className="mb-6 flex flex-col gap-3">
      {importantes.map((a) => {
        const alto = a.nivel === "alto";
        return (
          <div
            key={a.titulo}
            className={`rounded-[var(--radius-card)] border p-4 ${
              alto
                ? "border-[color-mix(in_oklab,var(--error)_35%,transparent)] bg-[color-mix(in_oklab,var(--error)_7%,var(--surface))]"
                : "border-[color-mix(in_oklab,var(--warning)_35%,transparent)] bg-[color-mix(in_oklab,var(--warning)_7%,var(--surface))]"
            }`}
          >
            <p className={`flex items-start gap-2 font-semibold ${alto ? "text-[var(--error)]" : "text-[var(--warning)]"}`}>
              <AlertTriangle size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              {a.titulo}
            </p>
            <p className="mt-1 pl-8 text-sm text-[var(--text-primary)]">{a.porque}</p>
            <Link href={a.enlace} className="mt-1 ml-8 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--accent)]">
              {a.queHacer} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

/** Barras horizontales (embudo / listas): label directo sobre el dato, sin ejes ni grilla (Tufte, 17). */
export function BarrasHorizontales({ filas, sufijo = "" }: { filas: { etiqueta: string; valor: number; nota?: string }[]; sufijo?: string }) {
  const max = Math.max(1, ...filas.map((f) => f.valor));
  return (
    <ul className="flex flex-col gap-3">
      {filas.map((f) => (
        <li key={f.etiqueta}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{f.etiqueta}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {f.valor}
              {sufijo}
              {f.nota && <span className="ml-2 font-normal text-[var(--text-secondary)]">{f.nota}</span>}
            </span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-[var(--surface-2)]">
            <div className="barra-crece h-2 rounded-full bg-[var(--accent-2)]" style={{ width: `${Math.max(f.valor > 0 ? 2 : 0, (f.valor / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
