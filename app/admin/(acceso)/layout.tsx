// Pantallas previas al panel (activar y pedir el código de seguridad). Sin menú: solo la tarjeta del paso.
import { Suspense } from "react";
import { Logo } from "@/components/app/Logo";

export const metadata = { title: "Panel · Yo Soy", robots: { index: false, follow: false } };

export default function LayoutAcceso({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[var(--bg)] px-4 py-12 text-[var(--text-primary)] [font-family:var(--font-body)]">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--text-secondary)]">
          <Logo size={24} /> Panel de Yo Soy
        </div>
        <Suspense fallback={<div className="h-80 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />}>{children}</Suspense>
      </div>
    </main>
  );
}
