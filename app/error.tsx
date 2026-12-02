"use client";

// Error fuera de la app (página de ventas, recorrido, planes): mensaje amable con "volver a intentar", nunca en blanco.
import { useEffect } from "react";
import Link from "next/link";
import { CloudWarning } from "@phosphor-icons/react";
import { BotonPrincipal, Resalta } from "@/components/onboarding/piezas";
import { PantallaAviso } from "@/components/comun/PantallaAviso";
import { reportarError } from "@/lib/analitica";

export default function ErrorGeneral({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[sitio] error en una página", error);
    reportarError(error.message || "Error sin mensaje", `sitio${error.digest ? ` · ${error.digest}` : ""}`);
  }, [error]);

  return (
    <PantallaAviso
      icono={<CloudWarning size={32} weight="duotone" aria-hidden="true" />}
      titulo={
        <>
          Algo se <Resalta>atoró</Resalta>
        </>
      }
      texto="No pudimos mostrar esta página. Suele arreglarse al intentar otra vez; si sigue, revisa tu conexión."
    >
      <BotonPrincipal onClick={reset}>Volver a intentar</BotonPrincipal>
      <Link href="/" className="flex min-h-11 items-center justify-center text-sm font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline">
        Ir al inicio
      </Link>
    </PantallaAviso>
  );
}
