"use client";

// PRIMERA VICTORIA (02B / UX regla 2): Camila VIVE la Pausa Yo Soy con sus respuestas — versículo,
// oración hecha para ella y reflexión — ANTES de ver precios o crear cuenta.

import { useEffect, useRef, useState } from "react";
import { rastrear } from "@/lib/analitica";
import { useEnCliente } from "@/lib/useEnCliente";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { BotonPrincipal, Resalta } from "@/components/onboarding/piezas";
import { completarPausa } from "@/lib/progreso";
import { TOTAL_PREGUNTAS, VERSICULOS, leerRespuestas, type RespuestasOnboarding } from "@/lib/onboarding";
import { usePausaDelDia } from "@/lib/usePausaDelDia";

const EnlaceVivo = motion.create(Link);

export function PrimeraPausa() {
  const reduce = useReducedMotion();
  const enCliente = useEnCliente();
  const r: RespuestasOnboarding | null | undefined = enCliente ? leerRespuestas() : undefined;
  const [amen, setAmen] = useState(false);
  const celebracionRef = useRef<HTMLDivElement>(null);
  const hayResultado = Boolean(r);
  // La primera pausa es la MUESTRA gratis del recorrido (02B): el texto llega del servidor, no viaja en el código.
  const { contenido, reintentar } = usePausaDelDia(r ? { animo: r.animo, peso: r.pesos[0] ?? "otra", momento: r.momento } : null, "muestra");
  useEffect(() => {
    if (hayResultado) rastrear("resultado_visto");
  }, [hayResultado]);
  useEffect(() => {
    if (amen) celebracionRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }, [amen, reduce]);

  // Cargando (lectura local, instantánea): esqueleto con la forma del contenido, nunca spinner.
  if (r === undefined) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-6 pt-12" aria-busy="true">
        <div className="h-8 w-3/4 animate-pulse rounded-lg bg-[var(--surface-2)]" />
        <div className="h-48 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        <div className="h-40 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      </main>
    );
  }

  // Llegó sin pasar por las preguntas (o el navegador borró los datos): se le invita a empezar.
  if (r === null) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 text-center">
        <h1 className="text-3xl font-semibold [font-family:var(--font-display)]">
          Tu pausa todavía <Resalta>no está lista</Resalta>
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Para prepararla necesito tus {TOTAL_PREGUNTAS} respuestas. Toma menos de un minuto.
        </p>
        <Link
          href="/onboarding"
          className="mt-8 flex h-14 items-center justify-center rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)]"
        >
          Preparar mi primera pausa
        </Link>
      </main>
    );
  }

  const v = VERSICULOS[r.animo];
  const entrar = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay: 0.08 * i, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-8">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 35% at 100% 0%, color-mix(in oklab, var(--accent-2) 20%, transparent), transparent 70%), var(--bg)",
        }}
      />

      <motion.header {...entrar(0)} className="flex items-center gap-3 pt-6">
        <div className="relative h-24 w-20 shrink-0">
          <Image src="/imagenes/luz.png" alt="Luz" fill sizes="80px" className="object-cover object-top" />
        </div>
        <div className="mb-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">Luz · tu pausa de hoy</p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight [font-family:var(--font-display)]">
            {r.nombre ? `${r.nombre}, ` : ""}esta pausa es <Resalta>para ti</Resalta>
          </h1>
          <Link href="/onboarding" className="-ml-1 mt-1 inline-flex min-h-11 items-center px-1 text-sm font-semibold text-[var(--accent)] underline underline-offset-4">
            Cambiar mis respuestas
          </Link>
        </div>
      </motion.header>

      {/* Paso 1 — el versículo, sobre la foto del fondo del día */}
      <motion.section {...entrar(1)} aria-label="Tu versículo" className="mt-6">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)]">
          <NumeroPaso n={1} hecho /> Tu versículo · 1 min
        </p>
        <div className="relative overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-2)]">
          <div className="relative aspect-[4/3]">
            <Image src="/imagenes/olivar-mediodia.jpg" alt="" fill sizes="(max-width: 448px) 100vw, 400px" className="object-cover" style={{ objectPosition: "50% 60%" }} />
            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(30 18 10 / 0.15) 0%, rgb(30 18 10 / 0.6) 38%, rgb(30 18 10 / 0.82) 100%)" }} />
            <blockquote className="absolute inset-x-0 bottom-0 p-5 text-[var(--on-photo)]">
              <p className="text-xl leading-snug [font-family:var(--font-display)]">«{v.texto}»</p>
              <cite className="mt-2 block text-xs font-bold uppercase not-italic tracking-wider text-[var(--on-photo-accent)]">
                {v.cita} · Reina-Valera 1909
              </cite>
            </blockquote>
          </div>
        </div>
      </motion.section>

      {/* Paso 2 — la oración hecha para ella */}
      <motion.section {...entrar(2)} aria-label="Tu oración" className="mt-6">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)]">
          <NumeroPaso n={2} hecho={amen} /> Tu oración · 1 min
        </p>
        <div
          className="rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-2)]"
          style={{
            border: "1.5px solid transparent",
            background:
              "linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 8%, var(--surface)), var(--surface)) padding-box, linear-gradient(160deg, var(--accent-soft), color-mix(in oklab, var(--accent-soft) 15%, transparent) 70%) border-box",
          }}
        >
          {contenido.estado === "completo" ? (
            contenido.oracion.map((parrafo) => (
              <p key={parrafo} className="text-lg leading-relaxed [font-family:var(--font-display)] [&+p]:mt-3">
                {parrafo}
              </p>
            ))
          ) : contenido.estado === "error" ? (
            <div role="alert">
              <p className="font-semibold">No pudimos traer tu oración</p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Revisa tu conexión a internet e inténtalo otra vez.</p>
              <button type="button" onClick={reintentar} className="mt-3 min-h-11 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 text-sm font-semibold active:scale-[0.97]">
                Volver a intentar
              </button>
            </div>
          ) : (
            <div aria-busy="true" aria-label="Preparando tu oración" className="flex flex-col gap-2">
              <span className="h-5 w-full animate-pulse rounded bg-[var(--surface-2)]" />
              <span className="h-5 w-11/12 animate-pulse rounded bg-[var(--surface-2)]" />
              <span className="h-5 w-4/5 animate-pulse rounded bg-[var(--surface-2)]" />
              <span className="h-5 w-2/3 animate-pulse rounded bg-[var(--surface-2)]" />
            </div>
          )}
          <p className="mt-4 text-sm font-semibold text-[var(--text-secondary)]">Escrita para cómo te sientes hoy</p>
        </div>
      </motion.section>

      {/* Paso 3 — la reflexión */}
      <motion.section {...entrar(3)} aria-label="Tu reflexión" className="mt-6">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)]">
          <NumeroPaso n={3} hecho={amen} /> Tu reflexión · 1 min
        </p>
        <p className="rounded-[var(--radius-card)] bg-[var(--surface)] p-5 text-base font-medium leading-relaxed shadow-[var(--shadow-1)]">
          {contenido.estado === "completo" ? contenido.reflexion : <span className="block h-5 w-4/5 animate-pulse rounded bg-[var(--surface-2)]" aria-hidden="true" />}
        </p>
      </motion.section>

      {r.fondo && (
        <motion.section {...entrar(4)} aria-label="Tu fondo del día" className="mt-6 flex items-center gap-4 rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
          <div className="aspect-[9/17] w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[var(--text-primary)]">
            <div className="relative h-full w-full">
              <Image src="/imagenes/olivar-mediodia.jpg" alt="Vista previa de tu fondo del día" fill sizes="80px" className="object-cover" style={{ objectPosition: "50% 50%" }} />
              <span className="absolute inset-x-1 top-1/2 rounded-md bg-[var(--glass-ink)] px-1 py-0.5 text-center text-[8px] font-bold leading-tight text-[var(--on-photo)]">{v.cita}</span>
            </div>
          </div>
          <div>
            <p className="text-balance text-base font-semibold">Tu fondo de hoy está listo</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Tu primer fondo es de regalo: lo descargas gratis al crear tu cuenta. Con el plan, tienes uno nuevo cada día.</p>
          </div>
        </motion.section>
      )}

      <div className="mt-8" ref={celebracionRef}>
        {amen ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3">
            {/* Celebración del pico (02B regla c, peak-end): anillo del primer día que se llena + brillo dorado */}
            <div className="relative mx-auto flex size-28 items-center justify-center" role="status" aria-label="Tu primer día de racha">
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--accent-2) 45%, transparent), transparent 70%)" }}
                initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1.15, opacity: 1 }}
                transition={{ type: "spring", stiffness: 170, damping: 24 }}
              />
              <svg viewBox="0 0 100 100" className="absolute size-24 -rotate-90" aria-hidden="true">
                <circle cx="50" cy="50" r="42" fill="none" stroke="var(--surface-2)" strokeWidth="8" />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="var(--accent-2)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="relative flex flex-col items-center leading-none">
                <motion.span
                  className="text-3xl font-semibold tabular-nums [font-family:var(--font-display)]"
                  initial={reduce ? false : { scale: 0.3, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.45 }}
                >
                  1
                </motion.span>
                <span className="mt-1 text-xs font-bold tracking-widest text-[var(--text-secondary)]">DÍA</span>
              </span>
            </div>
            <p className="text-center text-lg font-semibold [font-family:var(--font-display)]">
              {r.nombre ? `${r.nombre}, hiciste` : "Hiciste"} tu primera pausa con&nbsp;Dios
            </p>
            <p className="-mt-2 text-center text-sm text-[var(--text-secondary)]">Mañana te espera un versículo nuevo.</p>
            <EnlaceVivo
              href="/planes"
              whileTap={{ scale: 0.97 }}
              className="flex h-14 items-center justify-center rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)]"
            >
              Seguir con mi pausa cada día
            </EnlaceVivo>
          </motion.div>
        ) : (
          <BotonPrincipal
            onClick={() => {
              completarPausa(r.animo);
              setAmen(true);
            }}
          >
            Amén
          </BotonPrincipal>
        )}
      </div>
    </main>
  );
}

function NumeroPaso({ n, hecho = false }: { n: number; hecho?: boolean }) {
  return hecho ? (
    <span className="flex size-6 items-center justify-center rounded-full" style={{ background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" }}>
      <Check size={13} strokeWidth={3.4} color="var(--on-accent)" aria-label={`Paso ${n} hecho`} />
    </span>
  ) : (
    <span className="flex size-6 items-center justify-center rounded-full border-2 border-[var(--accent)] text-xs font-bold text-[var(--accent)]">{n}</span>
  );
}
