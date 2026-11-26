"use client";

// Barra inferior de la app (5 destinos — regla de densidad: 3-5). Activo = chip con fondo acento sutil
// + ícono Phosphor "fill" (22: fill para estados activos); nunca del mismo color que su contenedor.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { BookOpenText, DeviceMobile, HandsPraying, SunHorizon, UserCircle } from "@phosphor-icons/react";

const DESTINOS = [
  { href: "/app", etiqueta: "Hoy", Icono: SunHorizon },
  { href: "/app/biblia", etiqueta: "Biblia", Icono: BookOpenText },
  { href: "/app/orar", etiqueta: "Orar", Icono: HandsPraying },
  { href: "/app/fondos", etiqueta: "Fondos", Icono: DeviceMobile },
  { href: "/app/yo", etiqueta: "Yo", Icono: UserCircle },
] as const;

/** Lee la ruta actual (dato de tiempo de ejecución: va dentro de <Suspense> en el layout). */
export function BarraNav() {
  return <BarraNavBase ruta={usePathname()} />;
}

/** Versión sin ruta activa: se muestra mientras carga (fallback del Suspense). */
export function BarraNavBase({ ruta }: { ruta: string }) {
  return (
    <nav
      aria-label="Secciones de la app"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[color-mix(in_oklab,var(--text-primary)_10%,transparent)] bg-[color-mix(in_oklab,var(--surface)_92%,transparent)] pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur-md"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2 pt-2">
        {DESTINOS.map(({ href, etiqueta, Icono }) => {
          const activo = href === "/app" ? ruta === "/app" : ruta.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={activo ? "page" : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                  activo ? "text-[var(--accent)]" : "text-[var(--text-secondary)]"
                }`}
              >
                <span className="relative flex h-8 w-12 items-center justify-center">
                  {activo && (
                    <motion.span
                      layoutId="nav-activo"
                      className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--accent-2)_22%,transparent)]"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Icono size={22} weight={activo ? "fill" : "regular"} className="relative" aria-hidden="true" />
                </span>
                {etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
