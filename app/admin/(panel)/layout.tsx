// Marco del panel. La guardia corre en el servidor ANTES de pintar nada del panel (y cada página la repite).
import { Suspense } from "react";
import { Logo } from "@/components/app/Logo";
import { Navegacion, NavegacionBase } from "@/components/admin/Navegacion";
import { requerirAdmin } from "@/lib/admin/acceso";

export const metadata = { title: "Panel · Yo Soy", robots: { index: false, follow: false } };

async function Guardia({ children }: { children: React.ReactNode }) {
  const yo = await requerirAdmin();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row md:gap-8 md:px-8 md:py-8">
      <aside className="md:sticky md:top-8 md:h-fit md:w-56 md:shrink-0">
        <div className="mb-4 flex items-center gap-2">
          <Logo size={28} />
          <div className="min-w-0">
            <p className="text-base font-semibold leading-tight [font-family:var(--font-display)]">Panel de Yo Soy</p>
            <p className="truncate text-xs text-[var(--text-secondary)]">{yo.email}</p>
          </div>
        </div>
        <Suspense fallback={<NavegacionBase />}>
          <Navegacion />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

function Esqueleto() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col gap-4 px-4 py-6 md:px-8 md:py-8" aria-busy="true" aria-label="Cargando el panel">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-[var(--surface-2)]" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
    </div>
  );
}

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-dvh bg-[var(--bg)] text-[var(--text-primary)] [font-family:var(--font-body)]"
      style={{ backgroundImage: "radial-gradient(ellipse 90% 40% at 50% 0%, color-mix(in oklab, var(--accent-2) 8%, transparent), transparent 70%)" }}
    >
      <Suspense fallback={<Esqueleto />}>
        <Guardia>{children}</Guardia>
      </Suspense>
    </div>
  );
}
