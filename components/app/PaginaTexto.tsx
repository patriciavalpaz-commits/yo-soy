import Link from "next/link";
import type { ReactNode } from "react";

interface PaginaTextoProps {
  titulo: string;
  aviso?: string;
  /** Fecha visible de última actualización (47: versionado visible). */
  actualizado?: string;
  children: ReactNode;
}

// Página de texto simple (legales, próximamente) con el estilo de la ficha.
export function PaginaTexto({ titulo, aviso, actualizado, children }: PaginaTextoProps) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[680px] flex-col px-5 py-10">
      <Link href="/" className="text-[14px] font-semibold text-[var(--accent)] underline-offset-4 hover:underline">
        ← Volver a Yo Soy
      </Link>
      <h1 className="mt-6 text-[32px] font-bold leading-tight [font-family:var(--font-display)]">{titulo}</h1>
      {actualizado && <p className="mt-2 text-[14px] text-[var(--text-secondary)]">Última actualización: {actualizado}</p>}
      {aviso && (
        <p className="mt-4 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 py-3 text-[14px] text-[var(--text-secondary)]">
          {aviso}
        </p>
      )}
      <div className="mt-6 flex flex-col gap-4 text-[16px] leading-relaxed text-[var(--text-primary)] [&_h2]:mt-4 [&_h2]:text-[20px] [&_h2]:font-bold [&_h2]:[font-family:var(--font-display)] [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5 [&_a]:font-semibold [&_a]:text-[var(--accent)] [&_a]:underline">
        {children}
      </div>
    </main>
  );
}
