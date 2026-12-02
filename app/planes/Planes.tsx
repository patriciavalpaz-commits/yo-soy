"use client";

// PANTALLA DE PLANES (paywall) — blueprint 50 §C + timeline del trial §C4 + verdad del puente §C4bis.
// Precios y plazos de FICHA-MERCADO.md (anual $24.99 con 7 días gratis · mensual $3.99 · garantía 7 días desde el primer pago).
// Hotmart aún no está conectado (Sesión 6): el botón lleva al registro con el plan elegido — nunca un
// checkout falso (50 §C3ter). Cuando exista el producto en Hotmart, el destino cambia a su checkout.

import { useEffect, useState } from "react";
import { rastrear } from "@/lib/analitica";
import { useEnCliente } from "@/lib/useEnCliente";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const [fallo, setFallo] = useState(false);
  const router = useRouter();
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
    // Si en 8 s no se abrió el acceso, se libera el botón y se dice qué pasó y qué hacer (nunca en silencio).
    const t = setTimeout(() => {
      setAbriendo(false);
      setFallo(true);
    }, 8000);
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

      {/* BLOQUE NOCHE (evolución Noche y oro, FICHA-ARTE 2026-12-02): cierre, titular y su fondo del día */}
      <div className="bloque-noche -mx-6 rounded-b-[var(--radius-noche)] px-6 pb-20 [--accent:var(--oro-luz)] [--text-secondary:color-mix(in_oklab,var(--on-noche)_78%,transparent)] [--text-primary:var(--on-noche)]">
      {/* (1) Cierre visible + marca con regreso a la página de ventas */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={() => (document.referrer.startsWith(window.location.origin) ? router.back() : router.push("/"))}
          aria-label="Cerrar y volver"
          className="-ml-2 flex size-11 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[color-mix(in_oklab,var(--on-noche)_12%,transparent)]"
        >
          <X size={22} aria-hidden="true" />
        </button>
        <Link href="/" className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <Logo size={24} /> Yo Soy
        </Link>
        <span className="size-11" aria-hidden="true" />
      </div>

      {/* (2) Headline: el deseo #1 en SU momento del día + la inversión visible */}
      <motion.header {...entrar(0)} className="mt-1 text-center">
        <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight [font-family:var(--font-display)]">
          {nombre ? `${nombre}, ` : ""}
          {titulo.antes} <Resalta>{titulo.resalta}</Resalta>
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Tu Pausa Yo Soy, <strong className="font-semibold text-[var(--text-primary)]">hecha con tus {TOTAL_PREGUNTAS} respuestas</strong>
        </p>
      </motion.header>

      {/* Dispositivo propio: su fondo del día + qué es gratis siempre y qué deja atrás si sigue gratis */}
      <motion.div {...entrar(1)} className="mt-3 flex items-center gap-3 rounded-[var(--radius-card)] border border-[color-mix(in_oklab,var(--oro-luz)_30%,transparent)] bg-[color-mix(in_oklab,var(--on-noche)_8%,transparent)] p-2 pr-4">
        <div className="relative h-20 w-11 shrink-0 overflow-hidden rounded-lg border-2 border-[var(--oro-luz)]">
          <Image src="/imagenes/cruz-amanecer.png" alt="Tu fondo del día" fill sizes="56px" className="object-cover" style={{ objectPosition: "71% 50%" }} />
        </div>
        <p className="text-pretty text-sm leading-snug text-[var(--text-secondary)]">
          La Biblia y tu versículo del día siguen gratis. Sin plan <strong className="font-semibold text-[var(--text-primary)]">dejas atrás tu oración, tu fondo de {cita} y tu racha.</strong>
        </p>
      </motion.div>

      </div>


      {/* (4)(5) Planes: anual recomendado y pre-seleccionado */}
      <motion.div {...entrar(2)} role="radiogroup" aria-label="Elige tu plan" className="relative z-10 -mt-16 flex flex-col gap-3">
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

      {/* (3) Timeline del trial (C4) — títulos cortos con fechas reales */}
      <motion.section {...entrar(3)} aria-label="Cómo funciona tu plan" className="relieve-crema mt-3 grid rounded-[var(--radius-card)] p-3">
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
          <NodoTimeline icono={<Bell size={12} strokeWidth={2.6} color="var(--on-accent)" />} lleno titulo={`${fechas.aviso || "Día 5"} · te avisamos`} detalle="Por correo, antes del primer cobro" />
          <NodoTimeline titulo={`${fechas.cobro || "Día 7"} · primer cobro de $24.99`} detalle="Cancelas desde la app y no pagas" />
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

      {/* (6)(7)(9) CTA + verdad del puente + garantía junto al botón */}
      <motion.div {...entrar(4)} className="mt-3">
        <motion.span whileTap={{ scale: 0.97 }} className="block">
          <Link
            href={destino}
            aria-busy={abriendo}
            onClick={(e) => {
              if (abriendo) e.preventDefault();
              else {
                if (!navigator.onLine) {
                  e.preventDefault();
                  setFallo(true); // sin internet se avisa al instante
                  return;
                }
                setAbriendo(true);
                setFallo(false);
                rastrear("paywall_plan_elegido", { plan_elegido: plan });
              }
            }}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-bold text-[var(--on-accent)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)] active:translate-y-0.5"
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
        {fallo && (
          <p role="alert" className="mt-2 text-center text-sm font-semibold text-[var(--error)]">
            No pudimos abrir tu acceso. Revisa tu conexión y toca de nuevo.
          </p>
        )}
        <p className="mt-2 text-center text-sm text-[var(--text-secondary)]">
          {plan === "anual"
            ? `Hoy no pagas nada${fechas.cobro ? ` · sin cargo hasta el ${fechas.cobro}` : ""}`
            : "Sin permanencia · pagas $3.99 hoy"}
        </p>
        <p className="mt-2 flex flex-col items-center gap-1 text-sm font-semibold text-[var(--text-secondary)]">
          <span className="text-center text-balance">
            <ShieldCheck size={16} color="var(--accent)" className="mr-1 inline align-[-3px]" aria-hidden="true" />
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
      className={`relative flex w-full items-center gap-3 rounded-[var(--radius-bloque)] px-4 py-4 text-left transition-colors duration-200 ${
        seleccionado
          ? "border-2 border-transparent text-[var(--text-primary)] shadow-[inset_0_1px_0_rgb(255_244_222/0.7),0_12px_20px_-14px_rgb(150_90_30/0.7)] [background:linear-gradient(150deg,var(--oro-1),var(--oro-2)_55%,var(--oro-3))_padding-box,linear-gradient(135deg,var(--noche-2),var(--oro-luz)_55%,var(--noche-2))_border-box] [--text-secondary:var(--text-primary)]"
          : "relieve-crema border-2 border-transparent"
      } ${insignia ? "mt-3" : ""}`}
    >
      {insignia && (
        <span className="absolute -top-3 right-4 rounded-full bg-[var(--noche-2)] px-3 py-1 text-xs font-bold tracking-wide text-[var(--oro-luz)]">
          {insignia}
        </span>
      )}
      <span
        aria-hidden="true"
        className={`flex size-6 shrink-0 items-center justify-center rounded-full ${seleccionado ? "" : "border-2 border-[color-mix(in_oklab,var(--text-primary)_20%,transparent)]"}`}
        style={seleccionado ? { background: "var(--noche-2)" } : undefined}
      >
        {seleccionado && (
          <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }} className="flex">
            <Check size={13} strokeWidth={3.4} color="var(--oro-luz)" />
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
