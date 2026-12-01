"use client";

// Flecha del selector de mes: mientras el mes nuevo carga, la flecha muestra un círculo girando (nunca parece rota).
import Link, { useLinkStatus } from "next/link";
import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";

function Icono({ lado }: { lado: "anterior" | "siguiente" }) {
  const { pending } = useLinkStatus();
  if (pending) return <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />;
  return lado === "anterior" ? <ChevronLeft size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />;
}

export function FlechaMes({ href, lado }: { href: string; lado: "anterior" | "siguiente" }) {
  return (
    <Link
      href={href}
      aria-label={lado === "anterior" ? "Mes anterior" : "Mes siguiente"}
      className="flex size-11 items-center justify-center rounded-full transition-transform hover:bg-[var(--surface-2)] active:scale-[0.97]"
    >
      <Icono lado={lado} />
    </Link>
  );
}
