"use client";

// ORAR — la Pausa Yo Soy diaria (3 pasos): versículo por ánimo · oración hecha para ella · reflexión → Amén.
// El ánimo elegido hoy (en Hoy o aquí) cambia el versículo y la oración (loop de 24: la inversión cambia la recompensa).

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import {
  BatteryLow,
  CloudRain,
  Compass,
  Sun,
} from "@phosphor-icons/react";
import { BotonPrincipal, Resalta } from "@/components/onboarding/piezas";
import { ANIMO_CORTO, AUDIO_PAUSA } from "@/lib/contenido";
import { EscucharAudio } from "@/components/app/EscucharAudio";
import {
  VERSICULOS,
  leerRespuestas,
  type Animo,
  type RespuestasOnboarding,
} from "@/lib/onboarding";
import { usePausaDelDia } from "@/lib/usePausaDelDia";
import {
  calcularRacha,
  completarPausa,
  deshacerPausa,
  hoyISO,
  pausaDe,
  registrarAnimo,
} from "@/lib/progreso";
import { useEnCliente } from "@/lib/useEnCliente";
import { BloqueoPlan } from "@/components/app/BloqueoPlan";
import { CifraAnimada } from "@/components/landing/CifraAnimada";
import { InvitacionOracionUnica } from "@/components/app/InvitacionOracionUnica";
import { Felicitacion } from "@/components/app/Felicitacion";
import { BotonCompartir } from "@/components/app/BotonCompartir";
import { useProgreso } from "@/lib/useProgreso";

const OPCIONES: { id: Animo; Icono: typeof Sun }[] = [
  { id: "ansiosa", Icono: CloudRain },
  { id: "cansada", Icono: BatteryLow },
  { id: "lejos", Icono: Compass },
  { id: "en-paz", Icono: Sun },
];

const POR_DEFECTO: RespuestasOnboarding = {
  nombre: "",
  animo: "en-paz",
  pesos: [],
  momento: "despertar",
  dias: 7,
  fondo: false,
};

export default function Orar() {
  const reduce = useReducedMotion();
  const enCliente = useEnCliente();
  const pausas = useProgreso();
  const [recienHecha, setRecienHecha] = useState(false);
  const [festejo, setFestejo] = useState(false);
  // "Deshacer" del Amén: aviso flotante que dura 6 s (toque por error)
  const [puedeDeshacer, setPuedeDeshacer] = useState(false);
  // El reloj corre recién cuando se cierra la felicitación (si no, el aviso podría vencer sin haberse visto).
  useEffect(() => {
    if (!puedeDeshacer || festejo) return;
    const t = setTimeout(() => setPuedeDeshacer(false), 6000);
    return () => clearTimeout(t);
  }, [puedeDeshacer, festejo]);
  const [cambiando, setCambiando] = useState(false);
  const celebracionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (recienHecha)
      celebracionRef.current?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "center",
      });
  }, [recienHecha, reduce]);

  // Si llega desde una tarjeta de Hoy (#versiculo, #oracion, #reflexion), baja a ese paso cuando ya se pintó.
  const listo = enCliente && pausas !== null;
  useEffect(() => {
    if (!listo) return;
    const ancla = window.location.hash.slice(1);
    if (!ancla) return;
    // Tras el reposicionamiento de la navegación (que lleva arriba), bajamos al paso pedido.
    const t = setTimeout(() => document.getElementById(ancla)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 350);
    return () => clearTimeout(t);
  }, [listo, reduce]);

  // La oración y la reflexión las entrega el servidor solo si el plan completo está verificado (61 Gate 5/8).
  const pausaHoy = enCliente && pausas ? pausaDe(hoyISO(), pausas) : undefined;
  const respuestas = enCliente ? (leerRespuestas() ?? POR_DEFECTO) : POR_DEFECTO;
  const { contenido, reintentar } = usePausaDelDia(
    pausaHoy ? { animo: pausaHoy.animo, peso: respuestas.pesos[0] ?? "otra", momento: respuestas.momento } : null,
    "app",
  );

  if (!enCliente || pausas === null) {
    return (
      <div className="flex flex-col gap-4 pt-8" aria-busy="true">
        <div className="h-10 w-2/3 animate-pulse rounded-lg bg-[var(--surface-2)]" />
        <div className="h-40 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        <div className="h-48 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      </div>
    );
  }

  const hoy = hoyISO();
  const pausa = pausaDe(hoy, pausas);
  const base = leerRespuestas() ?? POR_DEFECTO;
  const racha = calcularRacha(pausas, hoy);

  const entrar = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.4,
            delay: 0.07 * i,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  // Sin ánimo de hoy: primero 1 tap (la pausa se arma con eso).
  if (!pausa || (cambiando && !pausa.completada)) {
    return (
      <div>
        <div className="bloque-noche -mx-5 rounded-b-[var(--radius-noche)] px-5 pb-8 pt-8 [--accent:var(--oro-luz)] [--text-primary:var(--on-noche)] [--text-secondary:color-mix(in_oklab,var(--on-noche)_78%,transparent)]">
        <motion.p
          {...entrar(0)}
          className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]"
        >
          Tu pausa de hoy · 3 minutos
        </motion.p>
        <motion.h1
          {...entrar(1)}
          className="mt-2 text-3xl font-semibold leading-tight [font-family:var(--font-display)]"
        >
          ¿Cómo <Resalta>llegas</Resalta> hoy?
        </motion.h1>
        <motion.p
          {...entrar(2)}
          className="mt-2 text-base text-[var(--text-secondary)]"
        >
          Con eso elijo tu versículo y tu oración.
        </motion.p>
        </div>
        <motion.div
          {...entrar(3)}
          role="group"
          aria-label="Cómo llegas hoy"
          className="mt-6 flex flex-col gap-3"
        >
          {OPCIONES.map(({ id, Icono }) => (
            <motion.button
              key={id}
              type="button"
              aria-pressed={pausa?.animo === id}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                registrarAnimo(id, hoy);
                setCambiando(false);
              }}
              className="relieve-crema flex min-h-16 items-center gap-3 rounded-[var(--radius-button)] px-4 text-left text-base font-semibold"
            >
              <span className="relieve-tile flex size-10 items-center justify-center rounded-xl">
                <Icono
                  size={22}
                  weight="duotone"
                  color="var(--accent)"
                  aria-hidden="true"
                />
              </span>
              {ANIMO_CORTO[id]}
            </motion.button>
          ))}
        </motion.div>

        {/* Lo que trae la pausa: los 3 pasos numerados (dispositivo propio de la FICHA-ARTE) */}
        <motion.section
          {...entrar(4)}
          aria-label="Lo que trae tu pausa"
          className="relieve-tile mt-8 rounded-[var(--radius-card)] p-4"
        >
          <h2 className="text-sm font-semibold">Lo que trae tu pausa</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {[
              ["Un versículo", "elegido para cómo llegas"],
              ["Una oración", "para lo que hoy te pesa"],
              ["Una reflexión", "corta, para llevar en el día"],
            ].map(([t, d], i) => (
              <li key={t} className="flex items-center gap-3">
                <span className="relieve-choc flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-[var(--oro-luz)]">
                  {i + 1}
                </span>
                <p className="text-sm">
                  <strong className="font-semibold">{t}</strong>{" "}
                  <span className="text-[var(--text-secondary)]">{d}</span>
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs font-semibold text-[var(--text-secondary)]">
            1 minuto cada paso · {racha.dias}{" "}
            {racha.dias === 1 ? "día seguido" : "días seguidos"}
          </p>
        </motion.section>
      </div>
    );
  }

  const v = VERSICULOS[pausa.animo];
  const hecha = pausa.completada;
  // Gratis: versículo sí; oración y reflexión son del plan completo y solo llegan si el servidor lo confirma.
  const bloqueada = contenido.estado !== "completo";

  return (
    <div>
      <div className="bloque-noche -mx-5 rounded-b-[var(--radius-noche)] px-5 pb-8 pt-8 [--accent:var(--oro-luz)] [--text-primary:var(--on-noche)] [--text-secondary:color-mix(in_oklab,var(--on-noche)_78%,transparent)]">
      <motion.header {...entrar(0)}>
        <div className="flex items-center gap-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
            Hoy llegas {ANIMO_CORTO[pausa.animo].toLowerCase()}
          </p>
          {!hecha && (
            <button
              type="button"
              onClick={() => setCambiando(true)}
              className="min-h-11 px-2 text-xs font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline"
            >
              Cambiar
            </button>
          )}
        </div>
        <h1 className="mt-2 text-3xl font-semibold leading-tight [font-family:var(--font-display)]">
          {base.nombre ? `${base.nombre}, esta` : "Esta"} pausa es{" "}
          <Resalta>para ti</Resalta>
        </h1>
      </motion.header>

      <motion.section {...entrar(1)} aria-label="Tu versículo" id="versiculo" className="mt-6 scroll-mt-6">
        <Encabezado n={1} hecho texto="Tu versículo · 1 min" />
        <blockquote
          className="bloque-oro rounded-[var(--radius-card)] p-5 text-[var(--noche-2)]"
        >
          <p className="text-xl leading-snug [font-family:var(--font-display)]">
            «{v.texto}»
          </p>
          <cite className="mt-2 block text-xs font-bold uppercase not-italic tracking-wider text-[var(--noche-2)]">
            {v.cita} · Reina-Valera 1909
          </cite>
        </blockquote>
        <BotonCompartir cita={v.cita} texto={v.texto} />
      </motion.section>
      </div>

      {contenido.estado === "cargando" ? (
        <div className="mt-6 flex flex-col gap-4" aria-busy="true" aria-label="Preparando tu oración">
          <div className="h-44 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
          <div className="h-24 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        </div>
      ) : contenido.estado === "error" ? (
        <section role="alert" className="mt-6 rounded-[var(--radius-card)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
          <p className="font-semibold">No pudimos traer tu oración</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Revisa tu conexión a internet. Tu racha y tu versículo siguen aquí.</p>
          <button type="button" onClick={reintentar} className="mt-3 min-h-11 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 text-sm font-semibold active:scale-[0.97]">
            Volver a intentar
          </button>
        </section>
      ) : contenido.estado === "gratis" ? (
        <motion.section
          {...entrar(2)}
          aria-label="Tu oración y tu reflexión"
          id="oracion"
          className="mt-6 scroll-mt-6"
        >
          {/* La tarjeta "Tu reflexión" de Hoy también llega aquí cuando el plan está bloqueado */}
          <span id="reflexion" className="block scroll-mt-6" aria-hidden="true" />
          <BloqueoPlan
            titulo="Tu oración y tu reflexión de hoy"
            vistaPrevia={contenido.vistaPrevia}
          >
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Escritas para cómo llegas hoy, cada día, con tu racha y tu fondo
              del día.
            </p>
          </BloqueoPlan>
        </motion.section>
      ) : (
        <>
          {/* Pausa guiada en audio: solo plan completo (la cuenta gratis no la recibe). */}
          {!contenido.gratis && (
          <motion.div {...entrar(2)} className="mt-6">
            <p className="text-sm font-semibold text-[var(--text-secondary)]">¿Prefieres escucharla? Cierra los ojos y déjate guiar</p>
            <EscucharAudio
              className="mt-2"
              onTerminar={() => celebracionRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" })}
              src={AUDIO_PAUSA[pausa.animo].src}
              duracion={AUDIO_PAUSA[pausa.animo].duracion}
              titulo={`Tu pausa guiada · ${ANIMO_CORTO[pausa.animo]}`}
              etiqueta="Escuchar tu pausa guiada"
            />
          </motion.div>
          )}
          <motion.section
            {...entrar(2)}
            aria-label="Tu oración"
            id="oracion"
            className="mt-6 scroll-mt-6"
          >
            <Encabezado n={2} hecho={hecha} texto="Tu oración · 1 min" />
            <div
              className="rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-2)]"
              style={{
                border: "1.5px solid transparent",
                background:
                  "linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 8%, var(--surface)), var(--surface)) padding-box, linear-gradient(160deg, var(--accent-soft), color-mix(in oklab, var(--accent-soft) 15%, transparent) 70%) border-box",
              }}
            >
              {contenido.oracion.map((p) => (
                <p
                  key={p}
                  className="text-lg leading-relaxed [font-family:var(--font-display)] [&+p]:mt-3"
                >
                  {p}
                </p>
              ))}
            </div>
          </motion.section>

          <motion.section
            {...entrar(3)}
            aria-label="Tu reflexión"
            id="reflexion"
            className="mt-6 scroll-mt-6"
          >
            <Encabezado n={3} hecho={hecha} texto="Tu reflexión · 1 min" />
            <p className="rounded-[var(--radius-card)] bg-[var(--surface)] p-5 text-base font-medium leading-relaxed shadow-[var(--shadow-1)]">
              {contenido.reflexion}
            </p>
          </motion.section>
        </>
      )}

      <div className="mt-8" ref={celebracionRef}>
        {bloqueada ? null : hecha ? (
          <motion.div
            initial={recienHecha && !reduce ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="flex flex-col items-center gap-2 text-center"
          >
            <motion.span
              initial={recienHecha && !reduce ? { scale: 0.5 } : false}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="relieve-oro flex size-16 items-center justify-center rounded-full"
            >
              <Check
                size={30}
                strokeWidth={3}
                aria-hidden="true"
              />
            </motion.span>
            <p className="mt-2 flex flex-col items-center leading-none">
              <span className="text-[30px] font-bold tabular-nums [font-family:var(--font-display)]">
                {recienHecha ? <CifraAnimada valor={String(racha.dias)} duracion={0.7} /> : racha.dias}
              </span>
              <span className="mt-2 text-sm font-semibold">{racha.dias === 1 ? "día seguido" : "días seguidos"} con Dios</span>
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Mañana te espera un versículo nuevo.
            </p>
            {/* Cuenta gratis: con la pausa hecha (el pico), la invitación a la oración escrita solo para ella */}
            {contenido.estado === "completo" && contenido.gratis && (
              <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-4 w-full text-left">
                <InvitacionOracionUnica nombre={respuestas.nombre} animo={pausa.animo} />
              </motion.div>
            )}
            <Link
              href="/app"
              className="mt-2 flex min-h-11 items-center px-4 text-sm font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
            >
              Volver a Hoy
            </Link>
          </motion.div>
        ) : (
          <BotonPrincipal
            onClick={() => {
              completarPausa(pausa.animo, hoy);
              try {
                sessionStorage.setItem("yosoy:pausa-recien", "1");
              } catch (e) {
                console.warn("[orar] no se pudo marcar la celebración", e);
              }
              setRecienHecha(true);
              setPuedeDeshacer(true);
              setFestejo(true);
            }}
          >
            Amén
          </BotonPrincipal>
        )}
      </div>
      {puedeDeshacer && hecha && !festejo && (
        <motion.div
          role="status"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-x-4 bottom-24 z-30 mx-auto flex max-w-[400px] items-center justify-between gap-3 rounded-[var(--radius-button)] bg-[var(--text-primary)] px-4 py-2 text-sm text-[var(--bg)] shadow-[var(--shadow-2)]">
          Pausa marcada como hecha
          <button
            type="button"
            onClick={() => {
              deshacerPausa(pausa.animo, hoy);
              setRecienHecha(false);
              setPuedeDeshacer(false);
            }}
            className="flex min-h-11 items-center px-2 font-semibold text-[var(--oro-luz)]"
          >
            Deshacer
          </button>
        </motion.div>
      )}
      <Felicitacion abierta={festejo} nombre={respuestas.nombre} dias={racha.dias} onCerrar={() => setFestejo(false)} />
    </div>
  );
}

function Encabezado({
  n,
  hecho = false,
  texto,
}: {
  n: number;
  hecho?: boolean;
  texto: string;
}) {
  return (
    <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)]">
      {hecho ? (
        <span
          className="flex size-6 items-center justify-center rounded-full"
          style={{
            background:
              "linear-gradient(180deg, var(--accent-soft), var(--accent))",
          }}
        >
          <Check
            size={13}
            strokeWidth={3.4}
            color="var(--on-accent)"
            aria-label={`Paso ${n} hecho`}
          />
        </span>
      ) : (
        <span className="relieve-tile flex size-6 items-center justify-center rounded-md text-xs font-bold">
          {n}
        </span>
      )}
      {texto}
    </p>
  );
}
