"use client";

// Menú del panel: lateral en computadora, fila deslizable arriba en el celular. El activo se marca con fondo de acento.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, HeartPulse, Home, Megaphone, PiggyBank, Users } from "lucide-react";

export const SECCIONES = [
  { href: "/admin", texto: "Inicio", Icono: Home },
  { href: "/admin/ventas", texto: "Ventas", Icono: BarChart3 },
  { href: "/admin/ganancia", texto: "Ganancia real", Icono: PiggyBank },
  { href: "/admin/clientas", texto: "Clientas", Icono: Users },
  { href: "/admin/uso", texto: "Uso", Icono: Activity },
  { href: "/admin/canales", texto: "Canales", Icono: Megaphone },
  { href: "/admin/salud", texto: "Salud", Icono: HeartPulse },
] as const;

export function Navegacion() {
  const ruta = usePathname();
  const activa = (href: string) => (href === "/admin" ? ruta === "/admin" : ruta.startsWith(href));
  return (
    <nav aria-label="Secciones del panel">
      <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-col md:overflow-visible">
        {SECCIONES.map(({ href, texto, Icono }) => {
          const on = activa(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] px-4 text-sm font-semibold transition-colors ${
                  on ? "bg-[var(--chip-bg)] text-[var(--accent)]" : "text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icono size={18} aria-hidden="true" />
                {texto}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function NavegacionBase() {
  return (
    <ul className="flex gap-2 md:flex-col" aria-hidden="true">
      {SECCIONES.map(({ href, texto }) => (
        <li key={href} className="flex min-h-11 items-center px-4 text-sm font-semibold text-[var(--text-secondary)]">
          {texto}
        </li>
      ))}
    </ul>
  );
}
