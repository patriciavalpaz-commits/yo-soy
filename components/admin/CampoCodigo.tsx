"use client";

// Campo de 6 números para el código de la app de seguridad, con error visible (qué pasó + qué hacer).
export function CampoCodigo({
  valor,
  onCambio,
  error,
  deshabilitado,
}: {
  valor: string;
  onCambio: (v: string) => void;
  error: string | null;
  deshabilitado?: boolean;
}) {
  return (
    <div>
      <label htmlFor="codigo-seguridad" className="text-sm font-semibold">
        Código de 6 números
      </label>
      <input
        id="codigo-seguridad"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={valor}
        disabled={deshabilitado}
        onChange={(e) => onCambio(e.target.value.replace(/\D/g, ""))}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "codigo-error" : undefined}
        className="mt-2 h-14 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_14%,transparent)] bg-[var(--bg)] px-4 text-center text-2xl font-semibold tracking-[0.4em] tabular-nums outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--accent)_30%,transparent)] aria-[invalid=true]:border-[var(--error)]"
      />
      {error && (
        <p id="codigo-error" role="alert" className="mt-2 text-sm text-[var(--error)]">
          {error}
        </p>
      )}
    </div>
  );
}
