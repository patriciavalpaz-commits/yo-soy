"use client";

// "Mi plan" en Yo: el plan REAL de la cuenta (lo escribe el webhook de Hotmart), cuándo se cobra, la Garantía de Paz y
// el botón "Cancelar mi plan". Cancelación retentiva honesta (58): 1 pregunta → respuesta según el motivo → el camino
// real para cancelar en Hotmart (la app no controla el cobro, así que no promete pausas que no puede cumplir).

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarClock, ChevronRight, ExternalLink, Gift, HeartHandshake, ShieldCheck, TriangleAlert } from "lucide-react";
import { supabaseConfigurado, supabaseNavegador } from "@/lib/supabase/client";
import {
  MOTIVOS,
  PORTAL_HOTMART,
  PRECIO_ANUAL,
  PRECIO_MENSUAL,
  diaDelCobro,
  enGarantia,
  fechaLarga,
  finDeGarantia,
  guardarMotivo,
  leerSuscripcion,
  type MotivoCancelacion,
  type Suscripcion,
} from "@/lib/suscripcion";

type Carga = { estado: "cargando" } | { estado: "listo"; s: Suscripcion | null } | { estado: "error" };
type Paso = "cerrado" | "motivo" | "camino";

const RESPUESTA: Record<MotivoCancelacion, string> = {
  no_uso: "Te entendemos. Tu pausa dura 3 minutos: si cambias el momento del día en “Tu pausa”, quizá encaje mejor en tu rutina.",
  caro: "Gracias por decírnoslo. Recuerda que la Biblia completa, tu versículo y tu pausa diaria siguen gratis para siempre, aunque canceles.",
  falta: "Gracias por contarnos. Leemos cada respuesta para decidir qué agregar.",
  otra_app: "Nos alegra que sigas buscando a Dios cada día, sea donde sea.",
  otro: "Gracias por contarnos.",
};

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]">
      {children}
    </span>
  );
}

function Garantia({ s }: { s: Suscripcion }) {
  const fin = finDeGarantia(s);
  if (!fin || !enGarantia(s)) return null;
  return (
    <div className="mt-3 rounded-[var(--radius-card)] bg-[var(--bg)] p-3">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <HeartHandshake size={18} color="var(--accent)" aria-hidden="true" /> Estás dentro de tu Garantía de Paz
      </p>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Hasta el <strong className="font-semibold text-[var(--text-primary)]">{fechaLarga(fin)}</strong> puedes pedir el reembolso total, sin preguntas. Se pide en
        Hotmart: Mis compras › Yo Soy › Solicitar reembolso.
      </p>
      <a
        href={PORTAL_HOTMART}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--accent)]"
      >
        Pedir mi reembolso en Hotmart <ExternalLink size={16} aria-hidden="true" />
      </a>
    </div>
  );
}

function FlujoCancelar({ s, onCerrar }: { s: Suscripcion; onCerrar: () => void }) {
  const reduce = useReducedMotion();
  const [paso, setPaso] = useState<Exclude<Paso, "cerrado">>("motivo");
  const [motivo, setMotivo] = useState<MotivoCancelacion | null>(null);
  const [detalle, setDetalle] = useState("");
  const [guardando, setGuardando] = useState(false);
  const cobro = diaDelCobro(s);

  const continuar = async () => {
    if (guardando) return;
    setGuardando(true);
    const supabase = supabaseNavegador();
    // El motivo es para aprender; si no se guarda, igual mostramos el camino para cancelar (nunca se bloquea la salida).
    if (supabase && motivo) await guardarMotivo(supabase, motivo, detalle);
    setGuardando(false);
    setPaso("camino");
  };

  const anim = reduce ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.25 } };

  return (
    <div role="region" aria-label="Cancelar mi plan" className="mt-3 rounded-[var(--radius-card)] bg-[var(--bg)] p-4">
      <AnimatePresence mode="wait" initial={false}>
        {paso === "motivo" ? (
          <motion.div key="motivo" {...anim}>
            <p className="text-base font-semibold">
              Antes de irte, ¿qué pasó?
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Opcional: si nos cuentas, nos ayuda a mejorar. Puedes seguir sin responder.</p>
            <fieldset className="mt-3">
              <legend className="sr-only">Motivo para cancelar</legend>
              <div className="flex flex-col gap-2">
                {MOTIVOS.map((m) => {
                  const activo = motivo === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => setMotivo(m.id)}
                      className={`flex min-h-11 items-center rounded-[var(--radius-button)] border px-4 text-left text-sm font-medium transition-colors ${
                        activo
                          ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] text-[var(--text-primary)]"
                          : "border-[color-mix(in_oklab,var(--text-primary)_12%,transparent)] bg-[var(--surface)]"
                      }`}
                    >
                      {m.texto}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            {(motivo === "falta" || motivo === "otro") && (
              <label className="mt-3 block text-sm font-semibold">
                Cuéntanos un poco más (opcional)
                <textarea
                  value={detalle}
                  onChange={(e) => setDetalle(e.target.value)}
                  maxLength={500}
                  rows={3}
                  className="mt-1 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_12%,transparent)] bg-[var(--surface)] p-3 text-base font-normal"
                />
              </label>
            )}
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={onCerrar} className="min-h-11 flex-1 rounded-[var(--radius-button)] bg-[var(--surface)] text-sm font-semibold">
                Mejor me quedo
              </button>
              <button
                type="button"
                onClick={continuar}
                disabled={guardando}
                aria-busy={guardando}
                className="min-h-11 flex-1 rounded-[var(--radius-button)] bg-[var(--text-primary)] text-sm font-semibold text-[var(--bg)] disabled:opacity-50"
              >
                {guardando ? "Un momento…" : "Continuar"}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="camino" {...anim}>
            <p className="text-base font-semibold">
              Cómo cancelar
            </p>
            {motivo && <p className="mt-1 text-sm text-[var(--text-secondary)]">{RESPUESTA[motivo]}</p>}
            <ol className="mt-3 flex flex-col gap-2 text-sm">
              <li>1. Toca el botón de abajo para abrir Hotmart, donde pagaste.</li>
              <li>2. Entra con el mismo correo de tu compra.</li>
              <li>3. Ve a Mis compras › Yo Soy › Cancelar suscripción.</li>
            </ol>
            <p className="mt-3 text-sm font-semibold">
              {s.estado === "prueba" && cobro
                ? `Si cancelas antes del ${fechaLarga(cobro)}, no se te cobra nada.`
                : s.vence
                  ? `Conservas todo hasta el ${fechaLarga(new Date(s.vence))}. Después no se te vuelve a cobrar.`
                  : "Después de cancelar no se te vuelve a cobrar."}
            </p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={onCerrar} className="min-h-11 flex-1 rounded-[var(--radius-button)] bg-[var(--surface)] text-sm font-semibold">
                Mejor me quedo
              </button>
              <a
                href={PORTAL_HOTMART}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-[var(--radius-button)] bg-[var(--text-primary)] text-sm font-semibold text-[var(--bg)]"
              >
                Ir a Hotmart <ExternalLink size={16} aria-hidden="true" />
              </a>
            </div>
            <p className="mt-3 text-xs text-[var(--text-secondary)]">Cuando canceles, aquí verás tu plan como cancelado.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MiPlan({ completoLocal }: { completoLocal: boolean }) {
  // Se monta solo en el navegador (Yo espera a useEnCliente): sin Supabase configurado no hay cuenta que leer.
  const [carga, setCarga] = useState<Carga>(() => (supabaseConfigurado() ? { estado: "cargando" } : { estado: "listo", s: null }));
  const [cancelando, setCancelando] = useState(false);

  useEffect(() => {
    let activo = true;
    const supabase = supabaseNavegador();
    if (!supabase) return;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        if (activo) setCarga({ estado: "listo", s: null });
        return;
      }
      try {
        const s = await leerSuscripcion(supabase);
        if (activo) setCarga({ estado: "listo", s });
      } catch (e) {
        console.warn("[mi-plan] no se pudo leer el plan", e);
        if (activo) setCarga({ estado: "error" });
      }
    });
    return () => {
      activo = false;
    };
  }, []);

  if (carga.estado === "cargando") {
    return <div aria-busy="true" aria-label="Cargando tu plan" className="mt-6 h-24 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />;
  }

  const s = carga.estado === "listo" ? carga.s : null;
  const estado = s?.estado ?? "gratis";
  const precio = s?.plan === "mensual" ? PRECIO_MENSUAL : PRECIO_ANUAL;
  const nombrePlan = s?.plan === "mensual" ? "mensual" : "anual";
  const cobro = s ? diaDelCobro(s) : null;
  const puedeCancelar = s !== null && (estado === "prueba" || estado === "activa" || estado === "atrasada");
  const terminado = estado === "vencida" || estado === "reembolsada" || estado === "contracargo";

  let titulo: string;
  let detalle: string;
  let icono = <ShieldCheck size={20} color="var(--accent)" aria-hidden="true" />;
  if (carga.estado === "error") {
    titulo = completoLocal ? "Plan completo" : "Tu plan";
    detalle = "No pudimos revisar tu plan ahora. Revisa tu conexión y vuelve a abrir esta pantalla.";
    icono = <TriangleAlert size={20} color="var(--accent)" aria-hidden="true" />;
  } else if (estado === "prueba") {
    titulo = "Prueba gratis del plan anual";
    detalle = cobro
      ? `Termina el ${fechaLarga(cobro)}. Ese día se cobra ${PRECIO_ANUAL} por un año. Te avisamos por correo antes del cobro.`
      : `Al terminar tu prueba se cobra ${PRECIO_ANUAL} por un año. Te avisamos por correo antes del cobro.`;
    icono = <CalendarClock size={20} color="var(--accent)" aria-hidden="true" />;
  } else if (estado === "cortesia") {
    titulo = "Plan completo de regalo";
    detalle = s?.vence ? `Tienes todo incluido hasta el ${fechaLarga(new Date(s.vence))}. No se te cobra nada.` : "Tienes todo incluido. No se te cobra nada.";
    icono = <Gift size={20} color="var(--accent)" aria-hidden="true" />;
  } else if (estado === "activa") {
    titulo = `Plan ${nombrePlan} activo`;
    detalle = `${precio} ${s?.plan === "mensual" ? "al mes" : "al año"}. Cancelas cuando quieras.`;
  } else if (estado === "atrasada") {
    titulo = "Tu pago no se pudo cobrar";
    detalle = "Actualiza tu tarjeta en Hotmart para no perder tu pausa diaria.";
    icono = <TriangleAlert size={20} color="var(--accent)" aria-hidden="true" />;
  } else if (estado === "cancelada") {
    titulo = "Cancelaste tu plan";
    detalle = s?.vence ? `Sigues con todo hasta el ${fechaLarga(new Date(s.vence))}. No se te vuelve a cobrar.` : "No se te vuelve a cobrar.";
  } else if (terminado) {
    titulo = "Tu plan terminó";
    detalle = "La Biblia completa, tu versículo y tu pausa diaria siguen gratis para siempre.";
  } else {
    titulo = "Plan gratis";
    detalle = "La Biblia completa, tu versículo y tu pausa diaria con tu racha, gratis siempre.";
  }

  return (
    <section aria-labelledby="titulo-plan" className="relieve-crema mt-6 rounded-[var(--radius-card)] p-4">
      <div className="flex items-start gap-3">
        <Chip>{icono}</Chip>
        <div className="min-w-0">
          <h2 id="titulo-plan" className="text-base font-semibold">
            {titulo}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">{detalle}</p>
        </div>
      </div>

      {estado === "atrasada" && (
        <a
          href={PORTAL_HOTMART}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-11 items-center justify-between rounded-[var(--radius-button)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--accent)]"
        >
          Actualizar mi tarjeta en Hotmart <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}

      {s && <Garantia s={s} />}

      {(estado === "gratis" || terminado) && carga.estado !== "error" && (
        <Link href="/planes" className="mt-3 flex min-h-11 items-center justify-between rounded-[var(--radius-button)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--accent)]">
          Ver qué incluye el plan completo <ChevronRight size={18} aria-hidden="true" />
        </Link>
      )}

      {puedeCancelar && s && (cancelando ? (
        <FlujoCancelar s={s} onCerrar={() => setCancelando(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setCancelando(true)}
          className="mt-3 flex min-h-11 w-full items-center justify-between border-t border-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] pt-3 text-sm font-semibold"
        >
          Cancelar mi plan <ChevronRight size={18} className="text-[var(--text-secondary)]" aria-hidden="true" />
        </button>
      ))}
    </section>
  );
}
