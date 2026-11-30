"use client";

// YO — su camino (racha, pausas, ánimos de la semana), su plan con transparencia total y ajustes.
// El plan pagado se mostrará cuando exista el cobro real (Hotmart, Sesión 6): hoy nadie ha pagado, así que dice "gratis".

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { Resalta } from "@/components/onboarding/piezas";
import { ANIMO_CORTO } from "@/lib/contenido";
import { MOMENTOS, leerRespuestas } from "@/lib/onboarding";
import { animoFrecuente, calcularRacha, hoyISO } from "@/lib/progreso";
import { useEnCliente } from "@/lib/useEnCliente";
import { leerAcceso } from "@/lib/plan";
import { MiCuenta } from "@/components/app/MiCuenta";
import { Logros } from "@/components/app/Logros";
import { VersiculosGuardados } from "@/components/app/VersiculosGuardados";
import { leerFavoritos } from "@/lib/lectura";
import { useProgreso } from "@/lib/useProgreso";

const CLAVES_LOCALES = ["yosoy:onboarding", "yosoy:plan", "yosoy:pausas", "yosoy:fondo", "yosoy:biblia", "yosoy:acceso", "yosoy:lectura", "yosoy:favoritos"];

export default function Yo() {
  const reduce = useReducedMotion();
  const router = useRouter();
  const enCliente = useEnCliente();
  const pausas = useProgreso();
  const [confirmando, setConfirmando] = useState(false);

  if (!enCliente || pausas === null) {
    return (
      <div className="flex flex-col gap-4 pt-8" aria-busy="true">
        <div className="h-10 w-1/2 animate-pulse rounded-lg bg-[var(--surface-2)]" />
        <div className="h-28 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      </div>
    );
  }

  const hoy = hoyISO();
  const r = leerRespuestas();
  const racha = calcularRacha(pausas, hoy);
  const total = pausas.filter((p) => p.completada).length;
  const insight = animoFrecuente(pausas, hoy);
  const favoritos = leerFavoritos();
  const completo = leerAcceso() === "completo";
  const momento = MOMENTOS.find((m) => m.id === r?.momento);

  const borrar = () => {
    try {
      for (const c of CLAVES_LOCALES) localStorage.removeItem(c);
      window.dispatchEvent(new Event("yosoy:progreso"));
      router.push("/");
    } catch (e) {
      console.warn("[yo] no se pudieron borrar los datos", e);
    }
  };

  const entrar = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.07 * i, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <div className="pt-8">
      <motion.h1 {...entrar(0)} className="text-3xl font-semibold leading-tight [font-family:var(--font-display)]">
        {r?.nombre ? `${r.nombre}, tu` : "Tu"} <Resalta>camino</Resalta> con Dios
      </motion.h1>

      <motion.section {...entrar(1)} aria-label="Tus números" className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-2)]">
          <p className="text-4xl font-semibold tabular-nums [font-family:var(--font-display)]">{racha.dias}</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{racha.dias === 1 ? "día seguido" : "días seguidos"}</p>
        </div>
        <div className="rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
          <p className="text-4xl font-semibold tabular-nums [font-family:var(--font-display)]">{total}</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{total === 1 ? "pausa hecha" : "pausas hechas"}</p>
        </div>
        <p className="col-span-2 text-sm text-[var(--text-secondary)]">
          {racha.graciaUsada
            ? "Usaste tu día de gracia esta semana: un día sin pausa no rompe tu racha."
            : "Tienes 1 día de gracia por semana: si un día no puedes, tu racha sigue."}
        </p>
      </motion.section>

      {insight && (
        <motion.p {...entrar(2)} className="mt-4 rounded-[var(--radius-card)] bg-[var(--surface)] p-4 text-base leading-relaxed shadow-[var(--shadow-1)]">
          <span className="block text-xs font-bold uppercase tracking-widest text-[var(--accent)]">Tus últimos días</span>
          Llegaste <strong className="font-semibold">{ANIMO_CORTO[insight.animo].toLowerCase()}</strong> {insight.veces} de tus últimos {insight.dias} días.
        </motion.p>
      )}

      <Logros pausas={pausas} guardados={favoritos.length} />
      <VersiculosGuardados favoritos={favoritos} />

      <motion.section {...entrar(3)} aria-labelledby="titulo-plan" className="mt-6 rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]">
            <ShieldCheck size={20} color="var(--accent)" aria-hidden="true" />
          </span>
          <div>
            <h2 id="titulo-plan" className="text-base font-semibold">
              {completo ? "Plan completo" : "Plan gratis"}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {completo ? "Te avisamos por correo antes de cualquier cobro." : "La Biblia completa y tu versículo del día, gratis siempre."}
            </p>
          </div>
        </div>
        {!completo && (
          <Link href="/planes" className="mt-3 flex min-h-11 items-center justify-between rounded-[var(--radius-button)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--accent)]">
            Ver qué incluye el plan completo <ChevronRight size={18} aria-hidden="true" />
          </Link>
        )}
      </motion.section>

      <motion.section {...entrar(4)} aria-label="Ajustes" className="mt-6">
        <h2 className="text-sm font-semibold">Tu pausa</h2>
        <ul className="mt-2 divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] rounded-[var(--radius-card)] bg-[var(--surface)] shadow-[var(--shadow-1)]">
          <li className="flex min-h-12 items-center justify-between px-4 text-sm">
            <span>Momento del día</span>
            <span className="font-semibold">{momento?.titulo ?? "Sin elegir"}</span>
          </li>
          <li className="flex min-h-12 items-center justify-between px-4 text-sm">
            <span>Meta semanal</span>
            <span className="font-semibold">{r?.dias ?? 7} días</span>
          </li>
          <li>
            <Link href="/onboarding" className="flex min-h-12 items-center justify-between px-4 text-sm font-semibold text-[var(--accent)]">
              Volver a responder mis preguntas <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </motion.section>

      <MiCuenta />

      <motion.section {...entrar(5)} aria-label="Ayuda y legal" className="mt-6">
        <h2 className="text-sm font-semibold">Ayuda</h2>
        <ul className="mt-2 divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] rounded-[var(--radius-card)] bg-[var(--surface)] shadow-[var(--shadow-1)]">
          {[
            { href: "/reembolsos", t: "Garantía y reembolsos" },
            { href: "/privacidad", t: "Privacidad" },
            { href: "/terminos", t: "Términos" },
            { href: "/aviso-ia", t: "Cómo se escriben tus oraciones" },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="flex min-h-12 items-center justify-between px-4 text-sm">
                {l.t} <ChevronRight size={18} className="text-[var(--text-secondary)]" aria-hidden="true" />
              </Link>
            </li>
          ))}
          <li>
            <a href="mailto:soporte@yosoy.app" className="flex min-h-12 items-center justify-between px-4 text-sm">
              Escríbenos <ChevronRight size={18} className="text-[var(--text-secondary)]" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </motion.section>

      <motion.section {...entrar(6)} aria-label="Tus datos" className="mt-6 pb-4">
        {confirmando ? (
          <div role="alertdialog" aria-labelledby="titulo-borrar" className="rounded-[var(--radius-card)] border border-[var(--error)] bg-[var(--surface)] p-4">
            <p id="titulo-borrar" className="text-sm font-semibold">¿Borrar todo lo guardado en este celular?</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Se borran tus respuestas, tu racha y tus pausas. No se puede deshacer.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setConfirmando(false)} className="min-h-11 flex-1 rounded-[var(--radius-button)] bg-[var(--bg)] text-sm font-semibold">
                Cancelar
              </button>
              <button type="button" onClick={borrar} className="min-h-11 flex-1 rounded-[var(--radius-button)] bg-[var(--error)] text-sm font-semibold text-[var(--on-accent)]">
                Sí, borrar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmando(true)} className="min-h-11 text-sm font-semibold text-[var(--error)]">
            Borrar mis datos de este celular
          </button>
        )}
      </motion.section>
    </div>
  );
}
