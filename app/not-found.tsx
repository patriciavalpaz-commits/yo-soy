// Enlace roto o página que ya no existe: se ofrece el camino de vuelta, no un 404 técnico.
import Link from "next/link";
import { Compass } from "@phosphor-icons/react/dist/ssr";
import { Resalta } from "@/components/onboarding/piezas";
import { PantallaAviso } from "@/components/comun/PantallaAviso";

export default function NoEncontrada() {
  return (
    <PantallaAviso
      icono={<Compass size={32} weight="duotone" aria-hidden="true" />}
      titulo={
        <>
          Esta página <Resalta>no existe</Resalta>
        </>
      }
      texto="Quizá el enlace cambió o se escribió con un error. Tu pausa con Dios sigue en el mismo lugar."
    >
      <Link
        href="/app"
        className="flex h-14 w-full items-center justify-center rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-accent)] shadow-[0_10px_24px_-8px_color-mix(in_oklab,var(--accent)_60%,transparent)] [background:var(--cta-bg)] active:scale-[0.97]"
      >
        Ir a mi pausa de hoy
      </Link>
      <Link href="/" className="flex min-h-11 items-center justify-center text-sm font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline">
        Conocer Yo Soy
      </Link>
    </PantallaAviso>
  );
}
