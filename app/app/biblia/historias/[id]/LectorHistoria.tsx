"use client";

/*
pantalla: leer UNA historia de la Biblia en 5 minutos y cerrarla con una oración
objeto_principal: la portada con el título; después, el relato (citas RV1909 como protagonistas del texto)
niveles: {display: 30px título, title: 20px secciones, body: 16px relato, label: 12-13px kicker/ref}
acento_en: las referencias de las citas, "Lo que esta historia te dice hoy" y el botón "Amén" (cierre)
baseline_aplican: [stagger, tap, celebración (al terminar), barra de progreso de lectura]
dispositivo_ownable: el bloque dorado (bloque-oro) de la oración, mismo lenguaje que el versículo de la pausa
estados: loading (loading.tsx + acceso cargando), success (leída), error (acceso: reintentar), vacío (no existe),
         disabled (aún no publicada / del plan), offline (el texto viaja en el bundle: se lee sin conexión)
*/

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowDown, BookOpen, CalendarClock, Check, ChevronLeft, Clock, Lock, RotateCw } from "lucide-react";
import { useAcceso } from "@/lib/useAcceso";
import {
  buscarHistoria,
  fechaCorta,
  guardarAvance,
  HISTORIAS,
  leerAvances,
  leerHistoriasLeidas,
  marcarHistoriaLeida,
  proximaHistoria,
  type Bloque,
} from "@/lib/historias";
import { CLASE_FOTO_TILE, FotoTile } from "@/components/app/FotoTile";
import { EscucharAudio } from "@/components/app/EscucharAudio";
import { suscribirMemoria } from "@/components/app/TemasHoy";

const BotonVivo = motion.create("button");
const EnlaceVivo = motion.create(Link);

function Resaltado({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/\[b\]|\[\/b\]/).map((p, i) =>
        i % 2 ? (
          <strong key={i} className="font-semibold text-[var(--text-primary)]">
            {p}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function BloqueHistoria({ b }: { b: Bloque }) {
  if (b.tipo === "parrafo") return <p className="text-base leading-[1.65] text-[var(--text-secondary)]">{b.texto}</p>;
  if (b.tipo === "cita")
    return b.clave ? (
      <blockquote className="relieve-crema rounded-[var(--radius-card)] border-l-[3px] border-[var(--accent)] px-4 py-4">
        <p className="text-xl leading-snug text-[var(--text-primary)] [font-family:var(--font-display)]">«{b.texto}»</p>
        <cite className="mt-2 block text-xs font-bold uppercase not-italic tracking-wider text-[var(--accent)]">{b.ref}</cite>
      </blockquote>
    ) : (
      <blockquote className="border-l-2 border-[color-mix(in_oklab,var(--accent)_45%,transparent)] pl-4">
        <p className="text-base leading-[1.6] text-[var(--text-primary)]">«{b.texto}»</p>
        <cite className="mt-1 block text-xs font-bold uppercase not-italic tracking-wider text-[var(--accent)]">{b.ref}</cite>
      </blockquote>
    );
  return (
    <figure className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-2)] shadow-[var(--shadow-1)]">
      <Image src={b.src} alt={b.alt} fill sizes="(max-width: 448px) 100vw, 420px" className="object-cover" style={{ objectPosition: b.posicion ?? "50% 50%" }} />
    </figure>
  );
}

const hoyISO = () => new Date().toLocaleDateString("en-CA");
const BotonVolver = motion.create(Link);

export function LectorHistoria({ id }: { id: string }) {
  const h = buscarHistoria(id);
  const reduce = useReducedMotion();
  const { acceso, reintentar } = useAcceso();
  const leidas = useSyncExternalStore(suscribirMemoria, () => leerHistoriasLeidas().join("|"), () => "");
  const hoy = useSyncExternalStore(suscribirMemoria, hoyISO, () => "");
  const [recienLeida, setRecienLeida] = useState(false);
  const { scrollYProgress } = useScroll();
  const progreso = useSpring(scrollYProgress, { stiffness: 170, damping: 24 });
  // Dónde quedó la vez anterior (se lee una sola vez al abrir) y dónde va ahora (se guarda al avanzar).
  const [avanceGuardado, setAvanceGuardado] = useState(0);
  const maximo = useRef(0);
  useEffect(() => {
    const a = leerAvances()[id] ?? 0;
    maximo.current = a;
    const t = window.setTimeout(() => setAvanceGuardado(a), 0);
    return () => window.clearTimeout(t);
  }, [id]);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (v > maximo.current + 0.05) {
      maximo.current = v;
      guardarAvance(id, v);
    }
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const entrar = (i: number) =>
    ({ initial: { opacity: 0, y: reduce ? 0 : 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: reduce ? 0.2 : 0.4, delay: reduce ? 0 : 0.06 * i, ease: [0.16, 1, 0.3, 1] as const } });

  if (!h) {
    return (
      <div className="flex flex-col pt-4">
        <Link
          href="/app/biblia#historias-titulo"
          className="relieve-crema -ml-1 inline-flex min-h-11 w-fit items-center gap-1 rounded-full px-3 text-sm font-semibold"
        >
          <ChevronLeft size={18} aria-hidden="true" /> Biblia
        </Link>
        <h1 className="mt-6 text-2xl font-semibold [font-family:var(--font-display)]">No encontramos esa historia</h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">Puede que el enlace esté incompleto. Esta sí te está esperando:</p>
        <ul className="mt-6 flex flex-col gap-3">
          {HISTORIAS.map((x) => (
            <li key={x.id}>
              <BotonVolver
                href={`/app/biblia/historias/${x.id}`}
                whileTap={{ scale: 0.97 }}
                className={`${CLASE_FOTO_TILE} !aspect-[16/10]`}
                aria-label={`${x.titulo}: ${x.para}`}
              >
                <FotoTile src={x.portada} posicion="50% 18%" nombre={x.titulo} sizes="(max-width: 448px) 100vw, 420px" />
              </BotonVolver>
              <p className="mt-2 text-base leading-snug text-[var(--text-secondary)]">{x.para}</p>
            </li>
          ))}
        </ul>
        <BotonVolver
          href="/app/biblia#historias-titulo"
          whileTap={{ scale: 0.97 }}
          className="mt-4 flex min-h-12 items-center justify-center font-semibold text-[var(--accent)] underline underline-offset-4"
        >
          Ver todas las historias
        </BotonVolver>
      </div>
    );
  }

  const aunNo = hoy !== "" && h.publica > hoy;
  const delPlan = !h.gratis && acceso !== "completo";
  const leida = recienLeida || leidas.split("|").includes(h.id);
  // Lo que se muestra completo: publicada y (gratis o con plan). Si es del plan y no hay plan, solo la primera parte.
  const secciones = delPlan || aunNo ? h.secciones.slice(0, 1) : h.secciones;

  const siguiente = proximaHistoria(h.publica);
  const siguienteLista = !!siguiente?.id && hoy !== "" && siguiente.publica <= hoy;

  const terminar = () => {
    marcarHistoriaLeida(h.id);
    setRecienLeida(true);
    if ("vibrate" in navigator) navigator.vibrate?.(20);
  };

  return (
    <article>
      <motion.div aria-hidden="true" style={{ scaleX: progreso }} className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-[var(--accent)]" />

      <header className="relative -mx-5 flex min-h-80 flex-col justify-between overflow-hidden rounded-b-[var(--radius-noche)] px-5 pb-6 pt-4">
        <Image src={h.portada} alt="" fill priority sizes="(max-width: 448px) 100vw, 448px" className="object-cover" style={{ objectPosition: h.posicionPortada }} />
        <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(28_18_12/0.35)_0%,transparent_22%,rgb(28_18_12/0.55)_46%,rgb(28_18_12/0.9)_100%)]" />
        <Link
          href="/app/biblia#historias-titulo"
          className="relative -ml-1 inline-flex min-h-11 w-fit items-center gap-1 rounded-full bg-[var(--glass-ink)] px-3 text-sm font-semibold text-[var(--on-photo)] backdrop-blur-sm"
        >
          <ChevronLeft size={18} aria-hidden="true" /> Biblia
        </Link>
        <div className="relative mt-24">
          <motion.p {...entrar(0)} className="text-xs font-bold uppercase tracking-widest text-[var(--on-photo)] [text-shadow:0_1px_8px_rgb(0_0_0/0.4)]">
            Historia de la Biblia
          </motion.p>
          <motion.h1 {...entrar(1)} className="mt-1 text-[30px] font-semibold leading-tight text-[var(--on-photo)] [font-family:var(--font-display)]">
            {h.titulo}
          </motion.h1>
          <motion.p {...entrar(2)} className="mt-1 text-base text-[var(--on-photo)] [text-shadow:0_1px_10px_rgb(0_0_0/0.5)]">
            {h.para}
          </motion.p>
          <motion.p {...entrar(3)} className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[var(--on-photo)] [text-shadow:0_1px_8px_rgb(0_0_0/0.45)]">
            <span className="inline-flex items-center gap-1">
              <Clock size={14} aria-hidden="true" /> {h.minutos} min de lectura
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen size={14} aria-hidden="true" /> {h.pasaje}
            </span>
            {leida && (
              <span className="inline-flex items-center gap-1">
                <Check size={14} strokeWidth={3} aria-hidden="true" /> Leída
              </span>
            )}
          </motion.p>
        </div>
      </header>

      <div className="mx-auto max-w-[62ch]">
        {h.audio && !aunNo && !delPlan && (
          <EscucharAudio src={h.audio.src} duracion={h.audio.duracion} titulo={h.titulo} artista="Historias de la Biblia · Yo Soy" imagen={h.portada} />
        )}
        {avanceGuardado > 0.08 && !leida && !aunNo && !delPlan && (
          <button
            type="button"
            onClick={() => {
              const alto = document.documentElement.scrollHeight - window.innerHeight;
              window.scrollTo({ top: alto * avanceGuardado, behavior: reduce ? "auto" : "smooth" });
              setAvanceGuardado(0);
            }}
            className="relieve-crema mt-5 flex min-h-12 w-full items-center justify-between rounded-[var(--radius-button)] px-4 text-left text-base font-semibold"
          >
            <span>Seguir donde quedaste · {Math.round(avanceGuardado * 100)}%</span>
            <ArrowDown size={18} color="var(--accent)" aria-hidden="true" />
          </button>
        )}
        {secciones.map((s, i) => (
          <motion.section key={s.titulo} {...entrar(4 + Math.min(i, 2))} className="mt-10 flex flex-col gap-5" aria-labelledby={`s-${i}`}>
            <h2 id={`s-${i}`} className="text-xl font-semibold leading-tight [font-family:var(--font-display)]">
              {s.titulo}
            </h2>
            {s.bloques.map((b, j) => (
              <BloqueHistoria key={j} b={b} />
            ))}
          </motion.section>
        ))}

        {aunNo ? (
          <div className="relieve-crema mt-10 rounded-[var(--radius-card)] p-5 text-center">
            <p className="text-lg font-semibold [font-family:var(--font-display)]">Esta historia llega el {fechaCorta(h.publica)}</p>
            <p className="mt-1 text-base text-[var(--text-secondary)]">Te esperamos ese día con la historia completa.</p>
          </div>
        ) : delPlan ? (
          acceso === "cargando" ? (
            <div className="mt-10 h-40 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" aria-busy="true" aria-label="Revisando tu plan" />
          ) : acceso === "error" ? (
            <div className="relieve-crema mt-10 rounded-[var(--radius-card)] p-5 text-center" role="alert">
              <p className="text-base font-semibold">No pudimos revisar tu plan</p>
              <p className="mt-1 text-base text-[var(--text-secondary)]">Revisa tu conexión y vuelve a intentarlo.</p>
              <button type="button" onClick={reintentar} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--accent)]">
                <RotateCw size={16} aria-hidden="true" /> Reintentar
              </button>
            </div>
          ) : (
            <div className="relieve-crema mt-10 rounded-[var(--radius-card)] p-5 text-center">
              <span className="relieve-tile mx-auto flex size-12 items-center justify-center rounded-full">
                <Lock size={20} color="var(--accent)" aria-hidden="true" />
              </span>
              <p className="mt-3 text-lg font-semibold [font-family:var(--font-display)]">Sigue la historia con tu plan</p>
              <p className="mt-1 text-base text-[var(--text-secondary)]">Una historia nueva cada semana, para leer o escuchar, con tu oración de cada día.</p>
              <EnlaceVivo href="/planes" whileTap={{ scale: 0.97 }} className="relieve-oro mt-4 flex h-14 w-full items-center justify-center rounded-[var(--radius-button)] text-base font-bold">
                Ver mi plan
              </EnlaceVivo>
            </div>
          )
        ) : (
          <>
            <motion.section {...entrar(7)} aria-labelledby="hoy-titulo" className="relieve-crema mt-12 rounded-[var(--radius-card)] p-5">
              <h2 id="hoy-titulo" className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
                Lo que esta historia te dice hoy
              </h2>
              <div className="mt-3 flex flex-col gap-3">
                {h.hoy.map((p, i) => (
                  <p key={i} className="text-base leading-[1.65] text-[var(--text-secondary)]">
                    <Resaltado texto={p} />
                  </p>
                ))}
              </div>
              <blockquote className="mt-4 border-t border-[color-mix(in_oklab,var(--accent)_25%,transparent)] pt-4">
                <p className="text-lg leading-snug [font-family:var(--font-display)]">«{h.versiculoHoy.texto}»</p>
                <cite className="mt-1 block text-xs font-bold uppercase not-italic tracking-wider text-[var(--accent)]">{h.versiculoHoy.ref}</cite>
              </blockquote>
            </motion.section>

            <section aria-labelledby="oracion-titulo" className="bloque-oro relative mt-6 overflow-hidden rounded-[var(--radius-card)] p-5 text-[var(--noche-2)]">
              {recienLeida && !reduce && (
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.2, opacity: 0.7 }}
                  animate={{ scale: 2.6, opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute bottom-6 left-1/2 size-40 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_244_222/0.95)_0%,transparent_65%)]"
                />
              )}
              <h2 id="oracion-titulo" className="text-xs font-bold uppercase tracking-widest">
                Oremos
              </h2>
              <p className="mt-2 text-lg leading-snug [font-family:var(--font-display)]">{h.oracion}</p>
              <AnimatePresence mode="wait" initial={false}>
                {leida ? (
                  <motion.p
                    key="hecho"
                    role="status"
                    initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="mt-5 flex items-center gap-3 border-t border-[color-mix(in_oklab,var(--noche-2)_22%,transparent)] pt-4"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--noche-2)] text-[var(--on-noche)]">
                      <Check size={20} strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span className="text-lg font-semibold leading-tight [font-family:var(--font-display)]">Terminaste {h.titulo}</span>
                  </motion.p>
                ) : (
                  <BotonVivo
                    key="amen"
                    type="button"
                    onClick={terminar}
                    whileTap={{ scale: 0.97 }}
                    className="relieve-choc mt-5 flex h-14 w-full items-center justify-center rounded-[var(--radius-button)] text-base font-bold"
                  >
                    Amén
                  </BotonVivo>
                )}
              </AnimatePresence>
            </section>

            {leida && siguiente && (
              <motion.section
                aria-label="Qué sigue"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="relieve-crema mt-6 rounded-[var(--radius-card)] p-5"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">La próxima historia</p>
                <p className="mt-2 text-lg font-semibold leading-tight [font-family:var(--font-display)]">{siguiente.titulo}</p>
                <p className="mt-1 text-base text-[var(--text-secondary)]">{siguiente.para}</p>
                {siguienteLista ? (
                  <BotonVolver
                    href={`/app/biblia/historias/${siguiente.id}`}
                    whileTap={{ scale: 0.97 }}
                    className="relieve-choc mt-4 flex h-14 w-full items-center justify-center rounded-[var(--radius-button)] text-base font-bold"
                  >
                    Leer {siguiente.titulo}
                  </BotonVolver>
                ) : (
                  <>
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                      <CalendarClock size={14} aria-hidden="true" /> Llega el {fechaCorta(siguiente.publica)}
                    </p>
                    <BotonVolver
                      href="/app/biblia"
                      whileTap={{ scale: 0.97 }}
                      className="relieve-choc mt-4 flex h-14 w-full items-center justify-center rounded-[var(--radius-button)] text-base font-bold"
                    >
                      Volver a la Biblia
                    </BotonVolver>
                  </>
                )}
              </motion.section>
            )}

            <Link
              href={`/app/biblia/${h.capitulo.codigo}/${h.capitulo.numero}`}
              className="mt-6 flex min-h-12 items-center justify-center gap-2 font-semibold text-[var(--accent)] underline underline-offset-4"
            >
              <BookOpen size={18} aria-hidden="true" /> Leer {h.lectura ?? h.pasaje} completo
            </Link>
          </>
        )}
      </div>
    </article>
  );
}
