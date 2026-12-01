"use client";

// PANTALLA DE PLANES (paywall) — blueprint 50 §C + timeline del trial §C4 + verdad del puente §C4bis.
// Precios y plazos de FICHA-MERCADO.md (anual $24.99 con 7 días gratis · mensual $3.99 · garantía 7 días desde el primer pago).
// Hotmart aún no está conectado (Sesión 6): el botón lleva al registro con el plan elegido — nunca un
// checkout falso (50 §C3ter). Cuando exista el producto en Hotmart, el destino cambia a su checkout.

import { useEffect, useState } from "react";
import { rastrear } from "@/lib/analitica";
import { useEnCliente } from "@/lib/useEnCliente";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { CifraAnimada } from "@/components/landing/CifraAnimada";
import { Bell, Check, LoaderCircle, Lock, Repeat, ShieldCheck, X } from "lucide-react";
import { Resalta } from "@/components/onboarding/piezas";
import { Logo } from "@/components/app/Logo";
import Image from "next/image";
import { TOTAL_PREGUNTAS, VERSICULOS, leerRespuestas, type Momento } from "@/lib/onboarding";

type Plan = "anual" | "mensual";

const PLANES = {
  anual: { mes: "$2.08", total: "$24.99", cta: "Empezar mis 7 días gratis" },
  mensual: { mes: "$3.99", total: "$3.99", cta: "Empezar con el mensual" },
} as const;

function planGuardado(): Plan | null {
  try {
    const p = localStorage.getItem("yosoy:plan");
    return p === "anual" || p === "mensual" ? p : null;
  } catch (e) {
    console.warn("[planes] no se pudo leer el plan elegido", e);
    return null;
  }
}


const TITULO_POR_MOMENTO: Record<Momento, { antes: string; resalta: string }> = {
  dormir: { antes: "acuéstate en paz", resalta: "cada noche" },
  despertar: { antes: "empieza en paz", resalta: "cada mañana" },
  descanso: { antes: "encuentra paz", resalta: "en medio del día" },
};

export function Planes() {
  const reduce = useReducedMotion();
  const enCliente = useEnCliente();
  const [planElegido, setPlan] = useState<Plan | null>(null);
  const [abriendo, setAbriendo] = useState(false);
  // Si vuelve atrás (página restaurada) o el destino tarda, el botón se libera: nunca queda trabado.
  useEffect(() => {
    rastrear("paywall_visto");
  }, []);
  useEffect(() => {
    const liberar = () => setAbriendo(false);
    window.addEventListener("pageshow", liberar);
    return () => {
      window.removeEventListener("pageshow", liberar);
      liberar(); // al salir de la pantalla (queda oculta, no se desmonta) también se libera
    };
  }, []);
  useEffect(() => {
    if (!abriendo) return;
    const t = setTimeout(() => setAbriendo(false), 8000);
    return () => clearTimeout(t);
  }, [abriendo]);
  const dia = enCliente ? new Date().getDate() : 0;
  // Altas del 29 al 31: esos días no existen todos los meses.
  const renovacion = dia === 0 ? "Cada mes" : dia > 28 ? "El último día de cada mes" : `El ${dia} de cada mes`;
  const plan: Plan = planElegido ?? (enCliente ? planGuardado() : null) ?? "anual";
  const respuestas = enCliente ? leerRespuestas() : null;
  const nombre = respuestas?.nombre ?? "";
  const titulo = TITULO_POR_MOMENTO[respuestas?.momento ?? "dormir"];
  const cita = VERSICULOS[respuestas?.animo ?? "otra"].cita;
  const fechas = enCliente ? { aviso: fechaCorta(5), cobro: fechaCorta(7) } : { aviso: "", cobro: "" };

  const destino = `/entrar?plan=${plan}`;
  const entrar = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.07 * i, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-8">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(80% 35% at 50% 0%, color-mix(in oklab, var(--accent-2) 22%, transparent), transparent 70%), var(--bg)",
        }}
      />

      {/* (1) Cierre visible + marca con regreso a la página de ventas */}
      <div className="flex items-center justify-between pt-2">
        <Link
          href="/entrar?plan=gratis"
          aria-label="Cerrar y seguir con la versión gratis"
          className="-ml-2 flex size-11 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
        >
          <X size={22} aria-hidden="true" />
        </Link>
        <Link href="/" className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <Logo size={24} /> Yo Soy
        </Link>
        <span className="size-11" aria-hidden="true" />
      </div>

      {/* (2) Headline: el deseo #1 en SU momento del día + la inversión visible */}
      <motion.header {...entrar(0)} className="mt-1 text-center">
        <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight [font-family:var(--font-display)]">
          {nombre ? `${nombre}, ` : ""}
          {titulo.antes} <Resalta>{titulo.resalta}</Resalta>
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Tu Pausa Yo Soy, <strong className="font-semibold text-[var(--text-primary)]">hecha con tus {TOTAL_PREGUNTAS} respuestas</strong>
        </p>
      </motion.header>

      {/* Dispositivo propio: su fondo del día + qué es gratis siempre y qué deja atrás si sigue gratis */}
      <motion.div {...entrar(1)} className="mt-2 flex items-center gap-3 rounded-[var(--radius-card)] bg-[var(--surface)] p-2 pr-4 shadow-[var(--shadow-1)]">
        <div className="relative h-20 w-11 shrink-0 overflow-hidden rounded-lg border-2 border-[var(--text-primary)]">
          <Image src="/imagenes/cruz-amanecer.png" alt="Tu fondo del día" fill sizes="56px" className="object-cover" style={{ objectPosition: "71% 50%" }} />
        </div>
        <p className="text-pretty text-sm leading-snug text-[var(--text-secondary)]">
          La Biblia y tu versículo del día siguen gratis. Sin plan <strong className="font-semibold text-[var(--text-primary)]">dejas atrás tu oración, tu fondo de {cita} y tu racha.</strong>
        </p>
      </motion.div>

      {/* (3) Timeline del trial (C4) — títulos cortos con fechas reales */}
      <motion.section {...entrar(2)} aria-label="Cómo funciona tu plan" className="mt-2 grid rounded-[var(--radius-card)] bg-[var(--surface-2)] p-3">
        {/* Ambos contenidos ocupan la misma celda: la sección conserva su altura y nada salta al cambiar de plan. */}
        <motion.ol
          aria-hidden={plan !== "anual"}
          animate={{ opacity: plan === "anual" ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          className={`relative flex flex-col gap-2 [grid-area:1/1] ${plan === "anual" ? "" : "pointer-events-none invisible"}`}
        >
          <motion.span
            aria-hidden="true"
            className="absolute left-[11px] top-3 w-0.5 origin-top rounded-full"
            style={{ height: "calc(100% - 28px)", background: "linear-gradient(180deg, var(--accent) 60%, color-mix(in oklab, var(--text-primary) 15%, transparent) 60%)" }}
            initial={reduce ? false : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          />
          <NodoTimeline icono={<Check size={12} strokeWidth={3.4} color="var(--on-accent)" />} lleno titulo="Hoy · tu oración, tu fondo y tu racha" detalle="Acceso completo sin pagar nada" />
          <NodoTimeline icono={<Bell size={12} strokeWidth={2.6} color="var(--on-accent)" />} lleno titulo={`${fechas.aviso || "Día 5"} · te avisamos`} detalle="Por correo, antes de cualquier cobro" />
          <NodoTimeline titulo={`${fechas.cobro || "Día 7"} · primer cobro de $24.99`} detalle="Cancela en Yo › Mi plan y no pagas" />
        </motion.ol>
        <motion.ol
          aria-hidden={plan !== "mensual"}
          animate={{ opacity: plan === "mensual" ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          className={`relative flex flex-col gap-2 [grid-area:1/1] ${plan === "mensual" ? "" : "pointer-events-none invisible"}`}
        >
          <span aria-hidden="true" className="absolute left-[11px] top-3 w-0.5 rounded-full" style={{ height: "calc(100% - 28px)", background: "linear-gradient(180deg, var(--accent) 50%, color-mix(in oklab, var(--text-primary) 15%, transparent) 50%)" }} />
          <NodoTimeline icono={<Check size={12} strokeWidth={3.4} color="var(--on-accent)" />} lleno titulo="Hoy · pagas $3.99 y entras completo" detalle="Tu oración, tu fondo y tu racha" />
          <NodoTimeline icono={<Repeat size={12} strokeWidth={2.6} color="var(--on-accent)" />} lleno titulo={`${renovacion} · $3.99`} detalle="Se renueva solo cada mes" />
          <NodoTimeline titulo="Cancela cuando quieras" detalle="En Yo › Mi plan, sin preguntas" />
        </motion.ol>
      </motion.section>

      {/* (4)(5) Planes: anual recomendado y pre-seleccionado */}
      <motion.div {...entrar(3)} role="radiogroup" aria-label="Elige tu plan" className="mt-2 flex flex-col gap-3">
        <TarjetaPlan
          seleccionado={plan === "anual"}
          onClick={() => setPlan("anual")}
          nombre="Anual"
          precio={PLANES.anual.mes}
          total="$24.99 al año"
          insignia="AHORRAS $22.89 AL AÑO"
        />
        <TarjetaPlan seleccionado={plan === "mensual"} onClick={() => setPlan("mensual")} nombre="Mensual" precio={PLANES.mensual.mes} total="$47.88 al año" />
      </motion.div>

      {/* (6)(7)(9) CTA + verdad del puente + garantía junto al botón */}
      <motion.div {...entrar(4)} className="mt-3">
        <motion.span whileTap={{ scale: 0.97 }} className="block">
          <Link
            href={destino}
            aria-busy={abriendo}
            onClick={(e) => {
              if (abriendo) e.preventDefault();
              else {
                setAbriendo(true);
                rastrear("paywall_plan_elegido", { plan_elegido: plan });
              }
            }}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-accent)] shadow-[0_10px_24px_-8px_color-mix(in_oklab,var(--accent)_60%,transparent)] [background:var(--cta-bg)]"
          >
            {abriendo ? (
              <>
                <LoaderCircle size={20} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                Abriendo tu acceso…
              </>
            ) : (
              PLANES[plan].cta
            )}
          </Link>
        </motion.span>
        <p className="mt-2 text-center text-sm text-[var(--text-secondary)]">
          {plan === "anual"
            ? `Hoy no pagas nada${fechas.cobro ? ` · sin cargo hasta el ${fechas.cobro}` : ""}`
            : "Sin permanencia · pagas $3.99 hoy"}
        </p>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm font-semibold text-[var(--text-secondary)]">
          <span className="flex items-center gap-1">
            <ShieldCheck size={16} color="var(--accent)" aria-hidden="true" />
            Garantía de Paz: reembolso total hasta 7 días después de tu primer pago
          </span>
          <span className="flex items-center gap-1">
            <Lock size={16} color="var(--accent)" aria-hidden="true" />
            Pago seguro con Hotmart
          </span>
        </p>
      </motion.div>

      {/* (8) Salida limpia + ya compré */}
      <motion.div {...entrar(5)} className="mt-3 flex items-center justify-center gap-2 text-sm">
        <Link href="/entrar?plan=gratis" className="flex min-h-11 items-center px-2 font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline">
          Ahora no, seguir gratis
        </Link>
        <span aria-hidden="true" className="text-[var(--text-secondary)]">
          ·
        </span>
        <Link href="/entrar" className="flex min-h-11 items-center px-2 font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline">
          Ya compré
        </Link>
      </motion.div>
    </main>
  );
}

function fechaCorta(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toLocaleDateString("es", { day: "numeric", month: "short" }).replace(".", "");
}

function NodoTimeline({ icono, titulo, detalle, lleno = false }: { icono?: React.ReactNode; titulo: string; detalle: string; lleno?: boolean }) {
  return (
    <li className="relative flex gap-3">
      <span
        className={`z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${lleno ? "" : "border-2 border-[var(--accent)] bg-[var(--surface)]"}`}
        style={lleno ? { background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" } : undefined}
      >
        {icono}
      </span>
      <span>
        <span className="block text-balance text-sm font-semibold text-[var(--text-primary)]">{titulo}</span>
        <span className="block text-sm text-[var(--text-secondary)]">{detalle}</span>
      </span>
    </li>
  );
}

function TarjetaPlan({
  seleccionado,
  onClick,
  nombre,
  precio,
  total,
  insignia,
}: {
  seleccionado: boolean;
  onClick: () => void;
  nombre: string;
  precio: string;
  total: string;
  insignia?: string;
}) {
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={seleccionado}
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className={`relative flex w-full items-center gap-3 rounded-[var(--radius-card)] px-4 py-4 text-left transition-colors duration-200 ${
        seleccionado
          ? "border-2 border-transparent shadow-[0_12px_28px_-14px_color-mix(in_oklab,var(--accent)_70%,transparent)] [background:linear-gradient(color-mix(in_oklab,var(--accent)_8%,var(--surface)),color-mix(in_oklab,var(--accent)_8%,var(--surface)))_padding-box,linear-gradient(135deg,var(--accent-soft),var(--accent)_45%,color-mix(in_oklab,var(--accent)_30%,transparent))_border-box]"
          : "border border-[color-mix(in_oklab,var(--text-primary)_14%,transparent)] bg-[var(--surface)]"
      } ${insignia ? "mt-3" : ""}`}
    >
      {insignia && (
        <span className="absolute -top-3 left-4 rounded-full px-3 py-1 text-xs font-bold tracking-wide text-[var(--on-accent)] [background:var(--cta-bg)]">
          {insignia}
        </span>
      )}
      <span
        aria-hidden="true"
        className={`flex size-6 shrink-0 items-center justify-center rounded-full ${seleccionado ? "" : "border-2 border-[color-mix(in_oklab,var(--text-primary)_20%,transparent)]"}`}
        style={seleccionado ? { background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" } : undefined}
      >
        {seleccionado && (
          <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }} className="flex">
            <Check size={13} strokeWidth={3.4} color="var(--on-accent)" />
          </motion.span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{nombre}</span>
        <span className="block text-balance text-sm text-[var(--text-secondary)]">{total}</span>
      </span>
      <span className="text-right">
        <span className="block text-3xl font-semibold tabular-nums [font-family:var(--font-display)]">
          <CifraAnimada valor={precio} duracion={0.7} />
        </span>
        <span className="block text-sm text-[var(--text-secondary)]">al mes</span>
      </span>
    </motion.button>
  );
}
