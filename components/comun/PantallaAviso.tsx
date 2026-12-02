// Pantalla de aviso compartida (error, página que no existe, sin internet): qué pasó + qué hacer, nunca en blanco.
import type { ReactNode } from "react";

export function PantallaAviso({ icono, titulo, texto, children }: { icono: ReactNode; titulo: ReactNode; texto: ReactNode; children: ReactNode }) {
  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-12 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 35% at 50% 0%, color-mix(in oklab, var(--accent-2) 20%, transparent), transparent 70%), radial-gradient(60% 30% at 0% 100%, color-mix(in oklab, var(--sunset-1) 8%, transparent), transparent 70%), var(--bg)",
        }}
      />
      <div className="mx-auto flex size-16 items-center justify-center rounded-[var(--radius-card)] bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] text-[var(--accent)]">
        {icono}
      </div>
      <h1 className="mt-6 text-3xl font-bold leading-tight [font-family:var(--font-display)]">{titulo}</h1>
      <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">{texto}</p>
      <div className="mt-8 flex flex-col gap-3">{children}</div>
    </main>
  );
}
