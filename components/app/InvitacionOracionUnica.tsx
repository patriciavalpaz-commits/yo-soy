"use client";

// Cuenta gratis: después de su pausa de siempre, la invitación a lo que vende el plan (crítica de expertos #8): la
// oración ÚNICA que Luz escribe cada día con lo que ella siente. El plan aparece donde hay deseo, no como un candado.
// Se puede cerrar ("Ahora no") y no vuelve en 3 días, para no desgastar.

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useEnCliente } from "@/lib/useEnCliente";
import { PRECIO_ANUAL } from "@/lib/suscripcion";
import type { Animo } from "@/lib/onboarding";

/** Cómo empieza una oración de Luz para el ánimo de HOY (ejemplo ilustrativo, marcado como tal). */
const MUESTRA: Record<Animo, string> = {
  ansiosa: "«Señor, hoy mi mente no se calla. Pongo en tus manos lo que no puedo controlar…»",
  cansada: "«Señor, hoy llego cansada de cuidar a todos. Cuídame Tú a mí esta noche…»",
  lejos: "«Señor, hace días que no te busco y aun así me esperas. Aquí estoy…»",
  "en-paz": "«Señor, gracias por esta calma. Que no se me olvide de dónde viene…»",
  otra: "«Señor, no sé bien cómo llego hoy, pero Tú sí lo sabes…»",
};
import { motion } from "motion/react";
import { ShieldCheck } from "lucide-react";

const EnlaceVivo = motion.create(Link);
const CLAVE = "yosoy:invitacion-oculta-hasta";
const TRES_DIAS = 3 * 86_400_000;

function oculta(): boolean {
  try {
    return Number(localStorage.getItem(CLAVE) ?? 0) > Date.now();
  } catch {
    return false;
  }
}

export function InvitacionOracionUnica({ nombre, animo }: { nombre?: string; animo: Animo }) {
  // Se decide en el cliente (localStorage): hasta montar no se muestra, así no parpadea.
  const enCliente = useEnCliente();
  const [cerrada, setCerrada] = useState(false);
  const visible = enCliente && !cerrada && !oculta();

  const ahoraNo = () => {
    try {
      localStorage.setItem(CLAVE, String(Date.now() + TRES_DIAS));
    } catch (e) {
      console.warn("[invitacion] no se pudo guardar", e);
    }
    setCerrada(true);
  };

  if (!visible) return null;
  return (
    <section
      aria-label="Tu oración escrita solo para ti"
      className="relative overflow-hidden rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-2)]"
      style={{
        border: "1.5px solid transparent",
        background:
          "linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 10%, var(--surface)), var(--surface)) padding-box, linear-gradient(160deg, var(--accent-soft), color-mix(in oklab, var(--accent-soft) 15%, transparent) 70%) border-box",
      }}
    >
      <div className="flex items-center gap-3">
        <span className="relative size-12 shrink-0 overflow-hidden rounded-full ring-2 ring-[var(--accent-soft)]">
          <Image src="/imagenes/luz.png" alt="Luz" fill sizes="48px" className="object-cover object-top" />
        </span>
        <p className="text-balance text-base font-semibold leading-snug">
          {nombre ? `${nombre}, ¿y si mañana Luz escribe tu oración solo para ti?` : "¿Y si mañana Luz escribe tu oración solo para ti?"}
        </p>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        Con el plan completo, cada día una oración nueva con lo que sientes y lo que te pesa. Más tu fondo del día y tu agenda de oración 2027.
      </p>
      <p className="mt-3 border-l-2 border-[var(--accent-soft)] pl-3 text-[15px] italic leading-relaxed [font-family:var(--font-display)]">
        {MUESTRA[animo]}
        <span className="mt-1 block text-xs not-italic text-[var(--text-secondary)] [font-family:var(--font-body)]">Ejemplo de Luz</span>
      </p>
      <EnlaceVivo
        href="/planes"
        whileTap={{ scale: 0.97 }}
        className="mt-4 flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-button)] px-4 py-2 text-center text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)]"
      >
        <span className="text-base font-semibold leading-tight">Quiero mi oración de mañana</span>
        <span className="text-xs font-medium leading-tight">7 días gratis · luego menos de US$3 al mes</span>
      </EnlaceVivo>
      <ul className="mt-3 flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
        <li className="flex items-center gap-1.5">
          <ShieldCheck size={14} color="var(--oliva)" className="shrink-0" aria-hidden="true" />
          Sin cobros sorpresa: te avisamos el día 5
        </li>
        <li className="flex items-center gap-1.5">
          <ShieldCheck size={14} color="var(--oliva)" className="shrink-0" aria-hidden="true" />
          {PRECIO_ANUAL} al año · Garantía de Paz de 7 días
        </li>
      </ul>
      <button type="button" onClick={ahoraNo} className="-mb-2 mx-auto mt-1 flex min-h-11 items-center px-4 text-sm font-semibold text-[var(--accent)] underline-offset-4 hover:underline">
        Ahora no
      </button>
    </section>
  );
}
