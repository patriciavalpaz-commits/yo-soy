"use client";

// Si algo falla dentro de la app, nunca pantalla en blanco: qué pasó + qué hacer.

import { useEffect } from "react";
import Link from "next/link";
import { BotonPrincipal, Resalta } from "@/components/onboarding/piezas";
import { reportarError } from "@/lib/analitica";

export default function ErrorApp({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app] error en una sección", error);
    reportarError(error.message || "Error sin mensaje", `app${error.digest ? ` · ${error.digest}` : ""}`);
  }, [error]);

  return (
    <div className="flex min-h-[70dvh] flex-col justify-center pt-8 text-center">
      <h1 className="text-3xl font-semibold leading-tight [font-family:var(--font-display)]">
        Algo se <Resalta>atoró</Resalta>
      </h1>
      <p className="mt-3 text-base text-[var(--text-secondary)]">
        No pudimos mostrar esta sección. Tu racha y tus pausas siguen guardadas en tu celular.
      </p>
      <div className="mt-8">
        <BotonPrincipal onClick={reset}>Volver a intentar</BotonPrincipal>
      </div>
      <Link href="/app" className="mt-3 flex min-h-11 items-center justify-center text-sm font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline">
        Ir a Hoy
      </Link>
    </div>
  );
}
