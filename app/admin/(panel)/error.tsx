"use client";

// Si un número no se puede cargar, el panel lo dice en simple y deja reintentar (nunca pantalla en blanco).
import { useEffect } from "react";
import { reportarError } from "@/lib/analitica";

export default function ErrorPanel({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[admin] error en el panel", error);
    reportarError(error.message || "Error sin mensaje", `admin${error.digest ? ` · ${error.digest}` : ""}`);
  }, [error]);
  return (
    <div className="rounded-[var(--radius-card)] bg-[var(--surface)] p-6 shadow-[var(--shadow-1)]">
      <h1 className="text-2xl font-semibold [font-family:var(--font-display)]">No pudimos cargar tus números</h1>
      <p className="mt-2 text-[var(--text-secondary)]">Puede ser la conexión o una falla momentánea del servidor. Tus datos están a salvo.</p>
      <button type="button" onClick={reset} className="mt-4 min-h-11 rounded-[var(--radius-button)] px-5 font-semibold text-[var(--on-accent)] [background:var(--cta-cobre)]">
        Volver a intentar
      </button>
    </div>
  );
}
