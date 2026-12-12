"use client";

// PANTALLA DE PLANES (paywall) — blueprint 50 §C + timeline del trial §C4 + verdad del puente §C4bis.
// Precios y plazos de FICHA-MERCADO.md (anual $34.99 con 7 días gratis · mensual $6.99 · garantía 7 días desde el primer pago).
// Hotmart aún no está conectado (Sesión 6): el botón lleva al registro con el plan elegido — nunca un
// checkout falso (50 §C3ter). Cuando exista el producto en Hotmart, el destino cambia a su checkout.

import { useEffect, useState } from "react";
import { rastrear } from "@/lib/analitica";
import { guardarIntencion, urlCheckout } from "@/lib/checkout";
import { supabaseNavegador } from "@/lib/supabase/client";
import { useEnCliente } from "@/lib/useEnCliente";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CifraAnimada } from "@/components/landing/CifraAnimada";
import { Bell, Check, LoaderCircle, Lock, Repeat, ShieldCheck, X } from "lucide-react";
import { Resalta } from "@/components/onboarding/piezas";
import { Logo } from "@/components/app/Logo";
import Image from "next/image";
import { TOTAL_PREGUNTAS, leerRespuestas, type Momento } from "@/lib/onboarding";
import { AGENDA, REGALOS } from "@/lib/regalos";

type Plan = "anual" | "mensual";

const PLANES = {
  anual: { mes: "US$2.92", total: "US$34.99", cta: "Empezar mis 7 días gratis" },
  mensual: { mes: "US$6.99", total: "US$6.99", cta: "Empezar mi mes por US$6.99" },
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
  // Si ya tiene cuenta (entró gratis antes), Hotmart abre con SU correo: así el pago activa esa misma cuenta.
  const [correoCuenta, setCorreoCuenta] = useState<string | null>(null);
  useEffect(() => {
    let activo = true;
    supabaseNavegador()
      ?.auth.getUser()
      .then(({ data }) => activo && setCorreoCuenta(data.user?.email ?? null))
      .catch(() => undefined);
    return () => {
      activo = false;
    };
  }, []);
  const dia = enCliente ? new Date().getDate() : 0;
  // Altas del 29 al 31: esos días no existen todos los meses.
  const renovacion = dia === 0 ? "Cada mes" : dia > 28 ? "El último día de cada mes" : `El ${dia} de cada mes`;
  const plan: Plan = planElegido ?? (enCliente ? planGuardado() : null) ?? "anual";
  const respuestas = enCliente ? leerRespuestas() : null;
  // La hora de la miniatura coincide con SU momento (dormir: noche; despertar: mañana; descanso: mediodía).
  const horaMomento = { dormir: "10:30", despertar: "6:30", descanso: "1:00" }[respuestas?.momento ?? "dormir"];
  const nombre = respuestas?.nombre ?? "";
  const titulo = TITULO_POR_MOMENTO[respuestas?.momento ?? "dormir"];
  const fechas = enCliente ? { aviso: fechaCorta(5), cobro: fechaCorta(7) } : { aviso: "", cobro: "" };

  // Directo a la página de pago de Hotmart (crítica 2026-12-12): el aviso de Hotmart crea la cuenta con el correo de la
  // compra y el correo de bienvenida la lleva a entrar. Sin enlaces de pago configurados, se vuelve al camino anterior.
  const pago = enCliente ? urlCheckout(plan, correoCuenta) : null;
  const destino = pago ?? `/entrar?plan=${plan}`;
  const entrar = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.07 * i, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-4">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "var(--bg)",
        }}
      />

      {/* BLOQUE NOCHE (evolución Noche y oro, FICHA-ARTE 2026-12-02): cierre, titular y su fondo del día */}
      <div className="-mx-6 rounded-b-[var(--radius-noche)] px-6 pb-16 text-[var(--on-noche)] bloque-noche [--accent:var(--oro-luz)] [--text-secondary:color-mix(in_oklab,var(--on-noche)_78%,transparent)] [--text-primary:var(--on-noche)]">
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
        <p className="mt-1 text-balance text-sm text-[var(--text-secondary)]">
          Tu pausa de 3 minutos, <strong className="font-semibold text-[var(--text-primary)]">hecha con tus {TOTAL_PREGUNTAS} respuestas</strong>
        </p>
      </motion.header>

      {/* Dispositivo propio: su fondo del día + qué es gratis siempre y qué deja atrás si sigue gratis */}
      <motion.div {...entrar(1)} className="mt-3 flex items-center gap-3 rounded-[var(--radius-card)] border border-[color-mix(in_oklab,var(--oro-luz)_30%,transparent)] bg-[color-mix(in_oklab,var(--on-noche)_8%,transparent)] p-2 pr-4">
        <div className="relative h-20 w-12 shrink-0 -rotate-[4deg] overflow-hidden rounded-xl border-2 border-[var(--oro-luz)] shadow-[0_8px_16px_-8px_rgb(0_0_0/0.6)]">
          <Image src="/imagenes/cruz-amanecer.png" alt="Tu fondo del día" fill sizes="56px" className="object-cover" style={{ objectPosition: "71% 50%" }} />
          {/* La hora grande hace que se lea como pantalla de bloqueo sin texto extra. */}
          <span aria-hidden="true" className="absolute inset-x-0 top-2 text-center text-sm font-semibold tabular-nums text-[var(--on-photo)] [text-shadow:0_1px_4px_rgb(0_0_0/0.5)]">{horaMomento}</span>
        </div>
        <p className="text-pretty text-sm leading-snug text-[var(--text-secondary)]">
          <strong className="font-semibold text-[var(--text-primary)]">Gratis siempre:</strong> la Biblia, tu versículo y tu pausa diaria. Con tu plan, tu oración la escribe Luz solo para ti.
        </p>
      </motion.div>

      </div>


      {/* (4)(5) Planes: anual recomendado y pre-seleccionado */}
      <motion.div {...entrar(2)} role="radiogroup" aria-label="Elige tu plan" className="relative z-10 -mt-12 flex flex-col gap-3"
        onKeyDown={(e) => {
          // Grupo de opciones accesible: las flechas cambian de plan (patrón de radio del teclado).
          if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            const otro = plan === "anual" ? "mensual" : "anual";
            setPlan(otro);
            e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[otro === "anual" ? 0 : 1]?.focus();
          }
        }}>
        <TarjetaPlan
          seleccionado={plan === "anual"}
          onClick={() => setPlan("anual")}
          nombre="Anual"
          precio={PLANES.anual.mes}
          total="US$34.99 al año + Agenda 2027"
          insignia="RECOMENDADO • AHORRA 58%"
          destacada
        />
        <TarjetaPlan seleccionado={plan === "mensual"} onClick={() => setPlan("mensual")} nombre="Mensual" precio={PLANES.mensual.mes} total="Se renueva cada mes" />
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
            style={{ height: "calc(100% - 28px)", background: "linear-gradient(180deg, var(--oliva) 60%, color-mix(in oklab, var(--text-primary) 15%, transparent) 60%)" }}
            initial={reduce ? false : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          />
          <NodoTimeline icono={<Check size={12} strokeWidth={3.4} color="var(--on-accent)" />} lleno titulo="Hoy · tu oración escrita solo para ti" detalle="Hotmart te pide tu tarjeta, pero hoy no se cobra nada" />
          <NodoTimeline icono={<Bell size={12} strokeWidth={2.6} color="var(--on-accent)" />} lleno titulo={`${fechas.aviso || "Día 5"} · te avisamos`} detalle="Por correo, antes del primer cobro" />
          <NodoTimeline titulo={`${fechas.cobro || "Día 7"} · primer cobro de US$34.99`} detalle="Cancelas antes de ese día y no pagas nada" />
        </motion.ol>
        <motion.ol
          aria-hidden={plan !== "mensual"}
          animate={{ opacity: plan === "mensual" ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          className={`relative flex flex-col gap-2 [grid-area:1/1] ${plan === "mensual" ? "" : "pointer-events-none invisible"}`}
        >
          <span aria-hidden="true" className="absolute left-[11px] top-3 w-0.5 rounded-full" style={{ height: "calc(100% - 28px)", background: "linear-gradient(180deg, var(--oliva) 50%, color-mix(in oklab, var(--text-primary) 15%, transparent) 50%)" }} />
          <NodoTimeline icono={<Check size={12} strokeWidth={3.4} color="var(--on-accent)" />} lleno titulo="Hoy · pagas US$6.99 y entras completo" detalle="Tu oración escrita solo para ti, cada día" />
          <NodoTimeline icono={<Repeat size={12} strokeWidth={2.6} color="var(--on-accent)" />} lleno titulo={`${renovacion} · US$6.99`} detalle="Se renueva solo cada mes" />
          <NodoTimeline titulo="Cancela cuando quieras" detalle="Te guiamos desde Yo › Mi plan, sin preguntas" />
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
                guardarIntencion(plan);
                rastrear("paywall_plan_elegido", { plan_elegido: plan });
                if (pago) rastrear("checkout_iniciado", { plan_elegido: plan });
              }
            }}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-bold text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)] active:translate-y-0.5"
          >
            {abriendo ? (
              <>
                <LoaderCircle size={20} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                Abriendo tu acceso…
              </>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={plan}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  {PLANES[plan].cta}
                </motion.span>
              </AnimatePresence>
            )}
          </Link>
        </motion.span>
        {fallo && (
          <p role="alert" className="mt-2 text-center text-sm font-semibold text-[var(--error)]">
            No pudimos abrir tu acceso. Revisa tu conexión y toca de nuevo.
          </p>
        )}
        <p className="mt-2 text-center text-sm text-[var(--text-secondary)]">
          {plan === "anual" ? "Sin cobros hoy · Cancela cuando quieras" : "Sin permanencia · pagas US$6.99 hoy"}
        </p>
        <p className="mt-1 text-balance text-center text-sm font-semibold text-[var(--text-secondary)]">
          <ShieldCheck size={16} color="var(--oliva)" className="mr-1 inline align-[-3px]" aria-hidden="true" />
          Garantía de Paz: reembolso total hasta 7 días tras tu primer pago
        </p>
        <p className="mt-1 text-center text-xs text-[var(--text-secondary)]">
          <Lock size={12} className="mr-1 inline align-[-1px]" aria-hidden="true" />
          Pagas seguro en Hotmart, en tu moneda. Después entras con el correo de tu compra.
        </p>
      </motion.div>

      {/* Regalos: portadas reales en abanico + qué son, en una línea. Con el anual se suma la Agenda 2027 (va primero). */}
      <motion.div {...entrar(3)} className="relieve-crema mt-3 flex items-center gap-3 rounded-[var(--radius-card)] p-3">
        <div className="flex shrink-0 pl-1" aria-hidden="true">
          {(plan === "anual" ? [AGENDA, ...REGALOS] : REGALOS).map((g, i, lista) => (
            <Image
              key={g.id}
              src={g.portada}
              alt=""
              width={30}
              height={39}
              className={`-ml-3 rounded-[4px] object-cover shadow-[0_2px_6px_rgba(60,35,15,.35)] ring-1 ring-[var(--surface)] first:ml-0 ${g.soloAnual ? "h-[57px] w-11 -rotate-3" : "h-[39px] w-[30px]"}`}
              style={{ zIndex: lista.length - i }}
            />
          ))}
        </div>
        <p className="min-w-0 text-sm leading-snug">
          {plan === "anual" ? (
            <>
              <strong className="font-semibold">De regalo con el anual:</strong> tu Agenda 2027 Yo Soy, tu cuaderno y 3 PDF para orar. Se abren con tu primer pago.
            </>
          ) : (
            <>
              <strong className="font-semibold">De regalo:</strong> tu cuaderno «30 noches en paz» y 3 PDF para orar
            </>
          )}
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
        className={`z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${lleno ? "bg-[var(--oliva)]" : "border-2 border-[var(--oliva)] bg-[var(--surface)]"}`}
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
  destacada = false,
}: {
  seleccionado: boolean;
  onClick: () => void;
  nombre: string;
  precio: string;
  total: string;
  insignia?: string;
  /** Plan recomendado: marfil con borde dorado brillante, siempre (la elección se marca con el círculo). */
  destacada?: boolean;
}) {
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={seleccionado}
      tabIndex={seleccionado ? 0 : -1}
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className={`relative flex w-full items-center gap-3 rounded-[var(--radius-card)] px-4 py-3 text-left transition-colors duration-200 ${
        seleccionado
          ? `border-2 bg-[var(--surface)] shadow-[0_8px_20px_-8px_rgb(245_158_11/0.35)] ${destacada ? "border-[var(--dorado-brillo)]" : "border-[var(--ambar)]"}`
          : `border-2 bg-[var(--crema-secundaria)] ${destacada ? "border-[color-mix(in_oklab,var(--dorado-brillo)_35%,transparent)]" : "border-[var(--borde-crema)]"}`
      } ${insignia ? "mt-3" : ""}`}
    >
      {insignia && (
        <span className="absolute -top-3 right-4 rounded-full bg-[var(--dorado-brillo)] px-3 py-1 text-xs font-bold tracking-wide text-[var(--on-cta)]">
          {insignia}
        </span>
      )}
      <span
        aria-hidden="true"
        className={`flex size-6 shrink-0 items-center justify-center rounded-full ${seleccionado ? "" : "border-2 border-[color-mix(in_oklab,var(--text-primary)_20%,transparent)]"}`}
        style={seleccionado ? { background: "var(--ambar)" } : undefined}
      >
        {seleccionado && (
          <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }} className="flex">
            <Check size={13} strokeWidth={3.4} color="var(--on-cta)" />
          </motion.span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{nombre}</span>
        <span className="block text-balance text-sm text-[var(--text-secondary)]">{total}</span>
      </span>
      <span className="text-right">
        <span className="block text-2xl font-semibold tabular-nums [font-family:var(--font-display)]">
          <CifraAnimada valor={precio} duracion={0.7} />
        </span>
        <span className="block text-sm text-[var(--text-secondary)]">al mes</span>
      </span>
    </motion.button>
  );
}
