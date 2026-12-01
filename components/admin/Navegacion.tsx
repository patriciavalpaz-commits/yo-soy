"use client";

// Menú del panel: lateral en computadora; en el celular, rejilla de 4×2 con las 7 secciones siempre a la vista. El activo se marca con fondo de acento.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, HeartPulse, Home, Megaphone, PiggyBank, Users } from "lucide-react";

export const SECCIONES = [
  { href: "/admin", texto: "Inicio", Icono: Home },
  { href: "/admin/ventas", texto: "Ventas", Icono: BarChart3 },
  { href: "/admin/ganancia", texto: "Ganancia", Icono: PiggyBank },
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
      <ul className="grid grid-cols-4 gap-1 md:flex md:flex-col md:gap-2">
        {SECCIONES.map(({ href, texto, Icono }) => {
          const on = activa(href);
          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-[var(--radius-button)] px-1 text-xs font-semibold transition-[color,background-color,transform] duration-100 active:scale-[0.97] md:min-h-11 md:flex-row md:justify-start md:gap-2 md:px-4 md:text-sm ${
                  on ? "bg-[var(--chip-bg)] text-[var(--accent)]" : "text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icono size={18} aria-hidden="true" />
                <span className="max-w-full truncate">{texto}</span>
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
    <ul className="grid grid-cols-4 gap-1 md:flex md:flex-col" aria-hidden="true">
      {SECCIONES.map(({ href, texto }) => (
        <li key={href} className="flex min-h-14 items-center justify-center text-xs font-semibold text-[var(--text-secondary)] md:min-h-11 md:justify-start md:px-4 md:text-sm">
          {texto}
        </li>
      ))}
    </ul>
  );
}
