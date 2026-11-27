import type { Metadata } from "next";
import { AvisoGuardado } from "@/components/app/AvisoGuardado";
import { Sincronizador } from "@/components/app/Sincronizador";
import { PlanPendiente } from "@/components/app/PlanPendiente";
import { Suspense } from "react";
import { BarraNav, BarraNavBase } from "@/components/app/BarraNav";

export const metadata: Metadata = { title: "Yo Soy — tu pausa con Dios" };

export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 30% at 100% 0%, color-mix(in oklab, var(--accent-2) 18%, transparent), transparent 70%), radial-gradient(60% 30% at 0% 100%, color-mix(in oklab, var(--sunset-1) 8%, transparent), transparent 70%), var(--bg)",
        }}
      />
      <main className="mx-auto w-full max-w-md px-5 pb-28">
        <PlanPendiente />
        {children}
      </main>
      <Sincronizador />
      <AvisoGuardado />
      <Suspense fallback={<BarraNavBase ruta="" />}>
        <BarraNav />
      </Suspense>
    </div>
  );
}
