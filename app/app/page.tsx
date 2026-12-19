"use client";

// HOY — el ritual diario (M0 de 56) · estilo "Noche y oro" con relieve (FICHA-ARTE, 2026-12-02): 1) el dato de hoy (versículo nuevo + Luz recuerda ayer) · 2) la acción de 1 tap
// (¿cómo llegas hoy?) · 3) la racha visible, no protagonista (estado M4 si falta la pausa) · 4) el insight de la semana.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Flame, LoaderCircle, Play } from "lucide-react";
import { BatteryLow, CloudRain, Compass, DeviceMobile, Sun } from "@phosphor-icons/react";
import { CifraAnimada } from "@/components/landing/CifraAnimada";
import { TarjetasPausa } from "@/components/app/TarjetasPausa";
import { PantallaBloqueo } from "@/components/app/PantallaBloqueo";
import { Resalta } from "@/components/onboarding/piezas";
import { ANIMO_CORTO, LUZ_SOBRE_AYER, versiculoDelDia } from "@/lib/contenido";
import { leerRespuestas, type Animo } from "@/lib/onboarding";
import { fondoPorId, leerFondo } from "@/lib/preferencias";
import { animoFrecuente, calcularRacha, hoyISO, pausaDe, registrarAnimo, semanaActual, sumarDias } from "@/lib/progreso";
import { useEnCliente } from "@/lib/useEnCliente";
import { useProgreso } from "@/lib/useProgreso";
import { InstalarApp } from "@/components/comun/InstalarApp";

const OPCIONES: { id: Animo; Icono: typeof Sun }[] = [
  { id: "ansiosa", Icono: CloudRain },
  { id: "cansada", Icono: BatteryLow },
  { id: "lejos", Icono: Compass },
  { id: "en-paz", Icono: Sun },
];

const EnlaceVivo = motion.create(Link);
const MARCA_RECIEN = "yosoy:pausa-recien";

function leerMarca(): boolean {
  try {
    return sessionStorage.getItem(MARCA_RECIEN) === "1";
  } catch (e) {
    console.warn("[hoy] no se pudo leer la marca", e);
    return false;
  }
}

const DIAS = ["L", "M", "M", "J", "V", "S", "D"];
const DIAS_LARGOS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

function saludo(h: number): string {
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

export default function Hoy() {
  const reduce = useReducedMotion();
  const router = useRouter();
  const enCliente = useEnCliente();
  const pausas = useProgreso();
  const [yendo, setYendo] = useState<Animo | null>(null);
  const animos = useRef<HTMLDivElement>(null);
  const [atascado, setAtascado] = useState(false);
  // Al salir de Hoy (la pantalla queda oculta, no se desmonta) se libera el bloqueo de doble toque.
  useEffect(() => () => setYendo(null), []);
  useEffect(() => {
    if (!yendo) return;
    const t = setTimeout(() => {
      setYendo(null);
      setAtascado(true);
    }, 8000); // si la pausa no abrió, los botones no quedan trabados
    return () => clearTimeout(t);
  }, [yendo]);
  // La celebración (brillo + check con resorte) solo justo después del Amén, no en cada visita.
  // Se lee al renderizar (la app conserva pantallas ocultas entre navegaciones, así que no basta con leerlo al montar).
  const celebrar = enCliente && leerMarca();
  useEffect(() => {
    if (!celebrar) return;
    const t = setTimeout(() => {
      try {
        sessionStorage.removeItem(MARCA_RECIEN);
      } catch (e) {
        console.warn("[hoy] no se pudo limpiar la marca", e);
      }
    }, 1500);
    return () => clearTimeout(t);
  }, [celebrar]);

  if (!enCliente || pausas === null) {
    return (
      <div className="flex flex-col gap-4 pt-8" aria-busy="true">
        <div className="h-10 w-2/3 animate-pulse rounded-lg bg-[var(--surface-2)]" />
        <div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        <div className="h-24 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      </div>
    );
  }

  const ahora = new Date();
  const hoy = hoyISO(ahora);
  const nombre = leerRespuestas()?.nombre ?? "";
  // Su meta del recorrido de inicio (días por semana); la semana se mide contra ELLA, no contra 7.
  const meta = Math.min(7, Math.max(1, leerRespuestas()?.dias ?? 7));
  const hoyPausa = pausaDe(hoy, pausas);
  const ayer = pausaDe(sumarDias(hoy, -1), pausas);
  const racha = calcularRacha(pausas, hoy);
  const semana = semanaActual(pausas, hoy);
  // ¿Nunca hizo una pausa? (distinto de "rompió su racha" o "semana nueva": cada caso tiene su copy)
  const nunca = !pausas.some((x) => x.completada);
  const hechasSemana = semana.filter((d) => d.hecha).length;
  const insight = animoFrecuente(pausas, hoy);
  const v = versiculoDelDia(hoy);
  const fondo = fondoPorId(leerFondo());
  const fecha = ahora.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  const entrar = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.06 * i + (i >= 4 ? 0.2 : 0), ease: [0.16, 1, 0.3, 1] as const } };

  // Sin ánimo elegido, "Empezar" lleva al primer paso de la pausa: decir cómo llega (los cuadritos de abajo).
  const irAAnimos = () => {
    const el = animos.current;
    if (!el) return;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    el.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
  };

  // Con el ánimo de ayer, "Empezar" arranca la pausa de una vez (los cuadritos quedan para cambiarlo).
  const comoAyer = OPCIONES.find((o) => o.id === ayer?.animo)?.id ?? null;
  const empezar = (animo: Animo, ancla = "") => {
    if (yendo) return;
    setAtascado(false);
    setYendo(animo);
    try {
      registrarAnimo(animo, hoy); // si el celular no deja guardar, avisa solo (AvisoGuardado) y la pausa sigue en memoria
      router.push(ancla ? `/app/orar#${ancla}` : "/app/orar");
    } catch (e) {
      console.warn("[hoy] no se pudo empezar la pausa", e);
      window.dispatchEvent(new Event("yosoy:no-guardado"));
      setYendo(null);
    }
  };
  const elegirPaso = (ancla: string) => (comoAyer ? empezar(comoAyer, ancla) : irAAnimos());

  const fechaBonita = fecha.charAt(0).toUpperCase() + fecha.slice(1);

  return (
    <div>
      {/* BLOQUE NOCHE (a sangre): fecha + saludo + lo que Luz recuerda de ayer + el versículo de hoy */}
      <motion.section {...entrar(0)} aria-label="Tu versículo de hoy" className="bloque-noche -mx-5 rounded-b-[var(--radius-noche)] px-5 pb-20 pt-6">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[color-mix(in_oklab,var(--on-noche)_72%,transparent)]">{fechaBonita}</p>
            <h1 className="mt-1 text-2xl font-semibold leading-tight [font-family:var(--font-display)]">
              {saludo(ahora.getHours())}
              {nombre ? (
                <>
                  , <span className="font-medium italic text-[var(--oro-luz)]">{nombre}</span>
                </>
              ) : (
                ""
              )}
            </h1>
          </div>
          <span className="relative size-12 shrink-0 overflow-hidden rounded-full border-2 border-[var(--oro-luz)]">
            <Image src="/imagenes/luz.png" alt="Luz" fill sizes="48px" className="object-cover object-top" />
          </span>
        </header>
        {!racha.hoyHecha && (
          <p className="mt-3 text-pretty text-sm font-medium leading-relaxed text-[color-mix(in_oklab,var(--on-noche)_86%,transparent)]">
            <span className="font-bold text-[var(--oro-luz)]">Luz: </span>
            {ayer?.completada ? LUZ_SOBRE_AYER[ayer.animo] : nunca ? "Hoy empezamos juntas. Aquí estoy contigo." : "Qué bueno que volviste. Aquí estoy contigo."}
          </p>
        )}
        <div className="relative mt-4">
          <PantallaBloqueo
            className="h-44 rounded-[var(--radius-card)] shadow-[0_20px_34px_-16px_rgb(0_0_0/0.7)]"
            cita={v.cita}
            versiculo={v.texto}
            sello
            compacto
            fondoSrc={fondo.src}
            fondoPosicion={fondo.posicion}
          />
          <EnlaceVivo
            href="/app/fondos"
            whileTap={{ scale: 0.94 }}
            aria-label="Ponerlo de fondo en mi celular"
            className="relieve-oro absolute right-3 top-3 z-10 flex size-11 items-center justify-center rounded-full"
          >
            <DeviceMobile size={22} weight="duotone" aria-hidden="true" />
          </EnlaceVivo>
        </div>
      </motion.section>

      {/* BLOQUE ORO montado encima: la racha (dato héroe) + la semana + el botón para empezar */}
      <motion.section {...entrar(1)} aria-labelledby="titulo-racha" className="bloque-oro relative z-10 -mt-16 overflow-hidden rounded-[var(--radius-bloque)] px-5 py-4">
        {/* Anillo de la semana: se dibuja según las pausas hechas de 7 (dispositivo de la ficha: el anillo de la racha) */}
        <div aria-hidden="true" className={`pointer-events-none absolute right-5 flex size-[92px] ${comoAyer || yendo || racha.hoyHecha ? "top-4" : "top-1/2 -translate-y-1/2"} items-center justify-center`}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="color-mix(in oklab, var(--on-noche) 22%, transparent)" strokeWidth="9" />
            {semana.some((d) => d.hecha) && (
            <motion.circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="var(--noche-2)"
              strokeWidth="9"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: Math.min(1, semana.filter((d) => d.hecha).length / meta) }}
              transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            />
            )}
          </svg>
          <span className="relative text-center leading-none">
            <span className="block text-[30px] font-bold tabular-nums [font-family:var(--font-display)]">
              <CifraAnimada valor={String(hechasSemana)} duracion={0.7} /><span className="text-lg font-semibold">/{meta}</span>
            </span>
            <span className="mt-1 block text-[11px] font-bold uppercase tracking-wider">semana</span>
          </span>
        </div>
        {racha.hoyHecha && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-10 size-40 rounded-full"
            style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--on-noche) 55%, transparent), transparent 70%)" }}
            initial={reduce || !celebrar ? false : { scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 170, damping: 22, delay: 0.3 }}
          />
        )}
        <h2 id="titulo-racha" className="relative flex items-center gap-1 text-xs font-bold uppercase tracking-widest">
          <Flame size={14} aria-hidden="true" /> Tu racha
        </h2>
        {racha.dias === 0 ? (
          <button type="button" onClick={irAAnimos} className="relative mt-1 block text-balance pr-28 text-left text-[17px] font-semibold leading-snug [font-family:var(--font-display)]">
          {racha.dias === 0 ? <>{nunca ? "Hoy es tu día 1" : "Hoy vuelves a empezar"} <ChevronDown size={18} className="inline -mt-0.5" aria-hidden="true" /></> : racha.dias === 1 ? "1 día seguido con Dios" : `${racha.dias} días seguidos con Dios`}
          <span className="mt-0.5 block text-sm font-semibold [font-family:var(--font-body)]">
            {semana.filter((d) => d.hecha).length >= meta ? "Meta de la semana cumplida" : nunca ? "Tu primera pausa: 3 minutos" : `Tu meta: ${meta} ${meta === 1 ? "día" : "días"} por semana`}
          </span>
        </button>
        ) : (
        <Link href="/app/yo" className="relative mt-1 block text-balance pr-28 text-[17px] font-semibold leading-snug [font-family:var(--font-display)]" aria-label={`Racha de ${racha.dias} ${racha.dias === 1 ? "día" : "días"}, ${semana.filter((d) => d.hecha).length} de tu meta de ${meta} días esta semana, ver mi camino`}>
          {racha.dias === 1 ? "1 día seguido con Dios" : `${racha.dias} días seguidos con Dios`}
          <span className="mt-0.5 block text-sm font-semibold [font-family:var(--font-body)]">
            {semana.filter((d) => d.hecha).length >= meta ? "Meta de la semana cumplida" : nunca ? "Tu primera pausa: 3 minutos" : `Tu meta: ${meta} ${meta === 1 ? "día" : "días"} por semana`}
          </span>
        </Link>
        )}
        <ol aria-label="Tu semana" className="relative mt-3 flex gap-2">
          {semana.map((d, i) => (
            <motion.li
              key={d.fecha}
              initial={reduce ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.3 + 0.06 * i }}
              aria-label={`${DIAS_LARGOS[i]}${d.hecha ? ", pausa hecha" : d.esHoy ? ", hoy" : ""}`}
              className="flex w-6 flex-col items-center gap-1 text-[11px] font-bold"
            >
              <span
                aria-hidden="true"
                className={`block size-2.5 rounded-full ${
                  d.hecha
                    ? "bg-[var(--noche-2)]"
                    : d.esHoy
                      ? "ring-2 ring-[var(--noche-2)]"
                      : "bg-[color-mix(in_oklab,var(--on-noche)_40%,transparent)]"
                }`}
              />
              <span aria-hidden="true" className={d.esHoy ? "underline decoration-2 underline-offset-2" : undefined}>{DIAS[i]}</span>
            </motion.li>
          ))}
        </ol>
        {racha.hoyHecha ? (
          <div className="relieve-choc relative mt-4 flex items-center gap-3 rounded-[var(--radius-button)] px-4 py-3">
            <motion.span
              initial={reduce || !celebrar ? false : { scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.25 }}
              className="relieve-oro flex size-9 shrink-0 items-center justify-center rounded-full"
            >
              <Check size={18} strokeWidth={3} aria-hidden="true" />
            </motion.span>
            <span>
              <span className="block font-semibold">Tu pausa de hoy está hecha</span>
              <span className="block text-sm text-[color-mix(in_oklab,var(--on-noche)_78%,transparent)]">Mañana te espera un versículo nuevo.</span>
            </span>
          </div>
        ) : hoyPausa ? (
          <EnlaceVivo
            href="/app/orar"
            whileTap={{ scale: 0.98 }}
            className="relieve-choc relative mt-4 flex h-14 items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-bold"
          >
            <Play size={18} fill="currentColor" aria-hidden="true" /> Empezar mi pausa · 3 min
          </EnlaceVivo>
        ) : (
          <>
            {/* Sin "como ayer", la acción es la fila de ánimos de abajo: no se repite con un botón (crítica 2026-12-12). */}
            {(comoAyer || yendo) && (
            <motion.button
              type="button"
              onClick={() => (comoAyer ? empezar(comoAyer) : irAAnimos())}
              aria-label={!yendo && comoAyer ? `Empezar mi pausa de 3 minutos, como ayer: ${ANIMO_CORTO[comoAyer].toLowerCase()}` : undefined}
              aria-disabled={yendo !== null}
              aria-busy={yendo !== null}
              whileTap={{ scale: 0.98 }}
              className="relieve-choc relative mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-bold"
            >
              {yendo ? (
                <>
                  <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> Abriendo tu pausa…
                </>
              ) : comoAyer ? (
                <>
                  <Play size={18} fill="currentColor" aria-hidden="true" /> Empezar mi pausa · 3 min
                </>
              ) : (
                <>
                  Elegir cómo llego hoy <ChevronDown size={18} aria-hidden="true" />
                </>
              )}
            </motion.button>
            )}
            {atascado && (
              <p role="alert" className="relative mt-2 text-center text-sm font-semibold">
                No se abrió tu pausa. Tócala de nuevo.
              </p>
            )}
          </>
        )}
      </motion.section>

      {/* La acción de 1 toque: cómo llega hoy (cuadritos con relieve) */}
      {!racha.hoyHecha && (
        <motion.section {...entrar(2)} aria-labelledby="titulo-pausa" className="mt-6">
          <h2 id="titulo-pausa" className="text-[17px] font-semibold [font-family:var(--font-display)]">
            ¿Cómo <Resalta>llegas</Resalta> hoy?
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Toca uno y empieza tu pausa de 3 minutos.</p>
          <div ref={animos} role="group" aria-label="Cómo llegas hoy" className="mt-3 grid grid-cols-4 gap-2">
            {OPCIONES.map(({ id, Icono }) => {
              const sel = (yendo ?? hoyPausa?.animo ?? comoAyer) === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  aria-label={`${ANIMO_CORTO[id]}: empezar mi pausa`}
                  aria-pressed={sel}
                  disabled={yendo !== null}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => empezar(id)}
                  className="flex flex-col items-center gap-2 rounded-[var(--radius-button)] pb-1 text-center text-xs font-semibold leading-tight disabled:opacity-70"
                >
                  <span className={`${sel ? "relieve-choc text-[var(--oro-luz)]" : "relieve-tile"} flex size-16 items-center justify-center rounded-[var(--radius-button)]`}>
                    <Icono size={26} weight={sel ? "fill" : "duotone"} aria-hidden="true" />
                  </span>
                  <span>
                    {ANIMO_CORTO[id]}
                    {!hoyPausa && ayer?.animo === id && <span className="block text-xs font-bold text-[var(--accent)]">Como ayer</span>}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Los 3 pasos de la pausa: tarjetas con foto que se deslizan */}
      <TarjetasPausa hecha={racha.hoyHecha} animoElegido={Boolean(hoyPausa)} onElegir={elegirPaso} />

      {/* Pausa hecha: la siguiente mejor acción es tenerla a un toque mañana */}
      {racha.hoyHecha && <InstalarApp lugar="hoy" />}

      {/* Lo que Luz notó (la inversión hecha visible) — bloque dorado claro con relieve */}
      <motion.section {...entrar(5)} aria-label="Lo que Luz notó" className="relieve-tile mb-2 flex items-center gap-3 rounded-[var(--radius-card)] p-4">
        <span className="relative size-14 shrink-0 overflow-hidden rounded-full border-2 border-[var(--surface)]">
          <Image src="/imagenes/luz.png" alt="" fill sizes="56px" className="object-cover object-top" />
        </span>
        <p className="text-sm leading-relaxed">
          <span className="block text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{insight ? "Lo que Luz notó" : "Muy pronto"}</span>
          {insight ? (
            <>
              Llegaste <strong className="font-semibold">{ANIMO_CORTO[insight.animo].toLowerCase()}</strong> {insight.veces} de tus últimos {insight.dias} días. Está bien: para eso es esta pausa.
            </>
          ) : (
            "Con tus primeras pausas, Luz te cuenta cómo vas llegando cada semana."
          )}
        </p>
      </motion.section>
    </div>
  );
}
