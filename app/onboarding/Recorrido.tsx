"use client";

// Recorrido de bienvenida (Sesión 4) — blueprint 50 §A/§B, estrategia 02B (bienestar: 4-8 pasos).
// Flujo: bienvenida de Luz → 6 preguntas (con 2 reconocimientos) → "preparando tu pausa" → /tu-pausa.
// Sin registro: el valor llega ANTES de pedir cuenta (regla UX 2).

import { useEffect, useMemo, useRef, useState } from "react";
import { origen, rastrear } from "@/lib/analitica";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import {
  BatteryLow,
  Briefcase,
  CloudRain,
  Coffee,
  Coins,
  Cross,
  DotsThreeCircle,
  BookOpenText,
  Compass,
  HandsPraying,
  Heartbeat,
  House,
  MoonStars,
  PencilSimple,
  Sun,
  SunHorizon,
  DeviceMobile,
  Lock,
  CreditCard,
  ArrowCounterClockwise,
  Sparkle,
} from "@phosphor-icons/react";
import { Check } from "lucide-react";
import { BarraProgreso, BotonPrincipal, ChipOpcion, Paso, Resalta, TituloPaso } from "@/components/onboarding/piezas";
import { Laurel } from "@/components/onboarding/Laurel";
import { Cifra } from "@/components/comun/Cifra";
import { Logo } from "@/components/app/Logo";
import fotoBienvenida from "../../public/imagenes/oracion-flores.jpg";
import {
  ANIMOS,
  ANIMO_EN_FRASE,
  MOMENTOS,
  MOMENTO_EN_FRASE,
  PESOS,
  PESO_EN_FRASE,
  VERSICULOS,
  TOTAL_PREGUNTAS,
  EXPERIENCIAS,
  RESPUESTA_EXPERIENCIA,
  type Experiencia,
  guardarRespuestas,
  type Animo,
  type Momento,
  type Peso,
} from "@/lib/onboarding";

type Etapa =
  | "bienvenida"
  | "nombre"
  | "animo"
  | "pesos"
  | "reconocimiento"
  | "experiencia"
  | "respuestaExperiencia"
  | "momento"
  | "dias"
  | "fondo"
  | "identidad"
  | "preparando";

const ORDEN: Etapa[] = ["bienvenida", "nombre", "animo", "pesos", "reconocimiento", "experiencia", "respuestaExperiencia", "momento", "dias", "fondo", "identidad", "preparando"];
// % de la barra por etapa: arranca en 8% (progreso otorgado, 50 §A2) y nunca retrocede.
const PROGRESO: Record<Etapa, number> = {
  bienvenida: 0,
  nombre: 8,
  animo: 17,
  pesos: 27,
  reconocimiento: 36,
  experiencia: 45,
  respuestaExperiencia: 54,
  momento: 63,
  dias: 72,
  fondo: 82,
  identidad: 92,
  preparando: 100,
};

const ICONOS_ANIMO: Record<Animo, React.ReactNode> = {
  ansiosa: <CloudRain size={24} weight="duotone" />,
  cansada: <BatteryLow size={24} weight="duotone" />,
  lejos: <Compass size={24} weight="duotone" />,
  "en-paz": <Sun size={24} weight="duotone" />,
  otra: <PencilSimple size={24} weight="duotone" />,
};
const ICONOS_PESO: Record<Peso, React.ReactNode> = {
  trabajo: <Briefcase size={24} weight="duotone" />,
  familia: <House size={24} weight="duotone" />,
  dinero: <Coins size={24} weight="duotone" />,
  salud: <Heartbeat size={24} weight="duotone" />,
  fe: <Cross size={24} weight="duotone" />,
  otra: <DotsThreeCircle size={24} weight="duotone" />,
};
const ICONOS_EXPERIENCIA: Record<Experiencia, React.ReactNode> = {
  cobro: <CreditCard size={24} weight="duotone" />,
  abandono: <ArrowCounterClockwise size={24} weight="duotone" />,
  primera: <Sparkle size={24} weight="duotone" />,
};
const ICONOS_MOMENTO: Record<Momento, React.ReactNode> = {
  despertar: <SunHorizon size={24} weight="duotone" />,
  descanso: <Coffee size={24} weight="duotone" />,
  dormir: <MoonStars size={24} weight="duotone" />,
};

export function Recorrido() {
  const router = useRouter();
  const [etapa, setEtapa] = useState<Etapa>("bienvenida");
  const [direccion, setDireccion] = useState<1 | -1>(1);
  const [nombre, setNombre] = useState("");
  const [animo, setAnimo] = useState<Animo | null>(null);
  const [animoOtro, setAnimoOtro] = useState("");
  const [pesos, setPesos] = useState<Peso[]>([]);
  const [experiencia, setExperiencia] = useState<Experiencia | null>(null);
  const [momento, setMomento] = useState<Momento | null>(null);
  const [dias, setDias] = useState(5);
  const [fondo, setFondo] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState("");
  const bloqueado = useRef(false);

  // Si llega desde un plan de la página de ventas (?plan=anual|mensual), se recuerda para la pantalla de planes.
  useEffect(() => {
    origen();
    rastrear("onboarding_iniciado");
    const plan = new URLSearchParams(window.location.search).get("plan");
    if (plan === "anual" || plan === "mensual") {
      try {
        localStorage.setItem("yosoy:plan", plan);
      } catch (e) {
        console.warn("[onboarding] no se pudo recordar el plan elegido", e);
      }
    }
  }, []);

  const ir = (siguiente: Etapa, dir: 1 | -1 = 1) => {
    setAviso("");
    setDireccion(dir);
    setEtapa(siguiente);
  };
  const avanzar = () => {
    rastrear("onboarding_paso_completado", { paso: etapa, numero: ORDEN.indexOf(etapa) + 1, total_pasos: ORDEN.length });
    ir(ORDEN[ORDEN.indexOf(etapa) + 1], 1);
  };
  const atras = () => ir(ORDEN[ORDEN.indexOf(etapa) - 1], -1);

  /** Selección única: marca, pausa 300ms con el chip visible y avanza (50 §A3). */
  const elegirYAvanzar = (aplicar: () => void) => {
    if (bloqueado.current) return;
    bloqueado.current = true;
    aplicar();
    window.setTimeout(() => {
      bloqueado.current = false;
      avanzar();
    }, 300);
  };

  const primerNombre = nombre.trim().split(/\s+/)[0] ?? "";
  const pesoPrincipal: Peso = pesos[0] ?? "otra";

  const terminar = () => {
    if (!animo || !momento || fondo === null) return;
    guardarRespuestas({
      nombre: primerNombre,
      animo,
      animoOtro: animo === "otra" ? animoOtro.trim() : undefined,
      pesos: pesos.length ? pesos : ["otra"],
      experiencia: experiencia ?? undefined,
      momento,
      dias,
      fondo,
    }, true);
    rastrear("onboarding_completado", { total_pasos: ORDEN.length });
    router.push("/tu-pausa");
  };

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-6">
      <FondoSuave />
      {etapa !== "bienvenida" && etapa !== "preparando" && (
        <BarraProgreso porcentaje={PROGRESO[etapa]} onAtras={etapa === "nombre" ? () => ir("bienvenida", -1) : atras} />
      )}

      <AnimatePresence mode="wait" initial={false}>
        {etapa === "bienvenida" && (
          <Paso id="bienvenida" direccion={direccion}>
            <Bienvenida onEmpezar={avanzar} />
          </Paso>
        )}

        {etapa === "nombre" && (
          <Paso id="nombre" direccion={direccion}>
            <form
              className="flex flex-1 flex-col"
              onSubmit={(e) => {
                e.preventDefault();
                if (primerNombre) avanzar();
                else setAviso("Escribe tu nombre para que Luz te hable por él.");
              }}
            >
              <GloboLuz texto="Encantada de conocerte" />
              <TituloPaso sub="Así te llamaré en tu pausa de cada día.">
                ¿Cómo te <Resalta>llamo</Resalta>?
              </TituloPaso>
              <label htmlFor="nombre" className="sr-only">
                Tu nombre
              </label>
              <input
                id="nombre"
                autoFocus
                autoComplete="given-name"
                maxLength={30}
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setAviso("");
                }}
                aria-describedby="aviso-paso"
                placeholder="Tu nombre"
                className="mt-8 h-14 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_15%,transparent)] bg-[var(--surface)] px-4 text-lg text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
              />
              <AvisoPaso texto={aviso} />
              <div className="mt-4">
                <BotonPrincipal tipo="submit">Así me llamo</BotonPrincipal>
              </div>
            </form>
          </Paso>
        )}

        {etapa === "animo" && (
          <Paso id="animo" direccion={direccion}>
            <TituloPaso sub="Con tu respuesta elijo tu versículo y tu oración de hoy.">
              {primerNombre}, ¿cómo llegas a este <Resalta>momento</Resalta>?
            </TituloPaso>
            <div role="radiogroup" aria-label="Cómo te sientes" className="mt-8 flex flex-col gap-3">
              {ANIMOS.map((a) => (
                <ChipOpcion
                  key={a.id}
                  icono={ICONOS_ANIMO[a.id]}
                  titulo={a.titulo}
                  detalle={a.detalle}
                  seleccionado={animo === a.id}
                  onClick={() => (a.id === "otra" ? setAnimo("otra") : elegirYAvanzar(() => setAnimo(a.id)))}
                />
              ))}
            </div>
            {animo === "otra" && (
              <div className="mt-4 flex flex-col gap-3">
                <label htmlFor="animo-otro" className="text-sm font-semibold text-[var(--text-secondary)]">
                  Cuéntame con tus palabras cómo te sientes
                </label>
                <input
                  id="animo-otro"
                  autoFocus
                  maxLength={60}
                  value={animoOtro}
                  onChange={(e) => setAnimoOtro(e.target.value)}
                  placeholder="Por ejemplo: triste por mi mamá"
                  className="h-14 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_15%,transparent)] bg-[var(--surface)] px-4 text-base focus:border-[var(--accent)] focus:outline-none"
                />
                <AvisoPaso texto={aviso} />
                <BotonPrincipal onClick={() => (animoOtro.trim() ? avanzar() : setAviso("Cuéntame en pocas palabras cómo te sientes."))}>
                  Continuar
                </BotonPrincipal>
              </div>
            )}
          </Paso>
        )}

        {etapa === "pesos" && (
          <Paso id="pesos" direccion={direccion}>
            <TituloPaso sub="Elige todas las que apliquen.">
              ¿Qué te <Resalta>pesa</Resalta> más estos días?
            </TituloPaso>
            <div role="group" aria-label="Lo que te pesa" className="mt-8 flex flex-col gap-3">
              {PESOS.map((p) => (
                <ChipOpcion
                  key={p.id}
                  multiple
                  icono={ICONOS_PESO[p.id]}
                  titulo={p.titulo}
                  seleccionado={pesos.includes(p.id)}
                  onClick={() => {
                    setAviso("");
                    setPesos((act) => (act.includes(p.id) ? act.filter((x) => x !== p.id) : [...act, p.id]));
                  }}
                />
              ))}
            </div>
            <div className="sticky bottom-0 mt-auto bg-gradient-to-t from-[var(--bg)] from-60% to-transparent pt-6 pb-[max(0px,env(safe-area-inset-bottom))]">
              <AvisoPaso texto={aviso} />
              <BotonPrincipal onClick={() => (pesos.length ? avanzar() : setAviso("Elige al menos una opción para continuar."))}>
                Estas son las mías
              </BotonPrincipal>
            </div>
          </Paso>
        )}

        {etapa === "reconocimiento" && (
          <Paso id="reconocimiento" direccion={direccion}>
            <Reconocimiento
              titulo={
                <>
                  No es falta de <Resalta>fe</Resalta>, {primerNombre}
                </>
              }
              burbuja="Te leo, y quiero decirte algo"
              cta="Quiero mi pausa de 3 minutos"
              texto={`Cuando ${PESO_EN_FRASE[pesoPrincipal]} te absorbe, orar se vuelve una tarea más de la lista, y la culpa crece cada noche. Por eso tu pausa dura solo 3 minutos: cabe en tu día real.`}
              onContinuar={avanzar}
            >
              <MiniPasos />
            </Reconocimiento>
          </Paso>
        )}

        {etapa === "experiencia" && (
          <Paso id="experiencia" direccion={direccion}>
            <TituloPaso sub="Te pregunto para no repetir lo que no te funcionó.">
              ¿Ya probaste otras apps para <Resalta>orar</Resalta> o leer la Biblia?
            </TituloPaso>
            <div role="radiogroup" aria-label="Tu experiencia con otras apps" className="mt-8 flex flex-col gap-3">
              {EXPERIENCIAS.map((x) => (
                <ChipOpcion
                  key={x.id}
                  icono={ICONOS_EXPERIENCIA[x.id]}
                  titulo={x.titulo}
                  detalle={x.detalle}
                  seleccionado={experiencia === x.id}
                  onClick={() => elegirYAvanzar(() => setExperiencia(x.id))}
                />
              ))}
            </div>
            <GloboLuz texto="Aquí no hay letra pequeña. Te cuento todo." />
          </Paso>
        )}

        {etapa === "respuestaExperiencia" && (
          <Paso id="respuestaExperiencia" direccion={direccion}>
            <Reconocimiento
              titulo={<TituloResaltado {...RESPUESTA_EXPERIENCIA[experiencia ?? "primera"]} />}
              burbuja="Gracias por contármelo"
              texto={RESPUESTA_EXPERIENCIA[experiencia ?? "primera"].texto}
              cta="Me quedo tranquila"
              onContinuar={avanzar}
            >
              <Promesas />
            </Reconocimiento>
          </Paso>
        )}

        {etapa === "momento" && (
          <Paso id="momento" direccion={direccion}>
            <TituloPaso sub="Te espero ahí cada día. Puedes cambiarlo cuando quieras.">
              ¿Cuándo quieres tu <Resalta>pausa</Resalta>?
            </TituloPaso>
            <div role="radiogroup" aria-label="Momento del día" className="mt-8 flex flex-col gap-3">
              {MOMENTOS.map((m) => (
                <ChipOpcion
                  key={m.id}
                  icono={ICONOS_MOMENTO[m.id]}
                  titulo={m.titulo}
                  detalle={m.detalle}
                  seleccionado={momento === m.id}
                  onClick={() => elegirYAvanzar(() => setMomento(m.id))}
                />
              ))}
            </div>
            <GloboLuz texto="A esa hora te espera tu versículo nuevo." />
          </Paso>
        )}

        {etapa === "dias" && (
          <Paso id="dias" direccion={direccion}>
            <SelectorDias dias={dias} setDias={setDias} onFijar={avanzar} onSaltar={avanzar} />
          </Paso>
        )}

        {etapa === "fondo" && (
          <Paso id="fondo" direccion={direccion}>
            <TituloPaso sub="Una imagen hermosa con tu versículo del día, lista para tu pantalla de bloqueo.">
              ¿Quieres tu versículo cada vez que <Resalta>mires tu celular</Resalta>?
            </TituloPaso>
            <div role="radiogroup" aria-label="Fondo del día" className="mt-8 flex flex-col gap-3">
              <ChipOpcion
                icono={<DeviceMobile size={24} weight="duotone" />}
                titulo="Sí, quiero mi fondo del día"
                detalle="Te lo preparo cada mañana"
                seleccionado={fondo === true}
                onClick={() => elegirYAvanzar(() => setFondo(true))}
              />
              <ChipOpcion
                icono={<Lock size={24} weight="duotone" />}
                titulo="Solo en la app, por ahora"
                detalle="Puedes activarlo después"
                seleccionado={fondo === false}
                onClick={() => elegirYAvanzar(() => setFondo(false))}
              />
            </div>
            <GloboLuz texto="Cada mañana cambia: un versículo nuevo para tu día." />
            <div className="mt-auto pt-6">
              <BotonSaltar
                onClick={() => {
                  setFondo(false);
                  avanzar();
                }}
              >
                Saltar, lo decido después
              </BotonSaltar>
            </div>
          </Paso>
        )}

        {etapa === "identidad" && (
          <Paso id="identidad" direccion={direccion}>
            <Reconocimiento
              titulo={
                <>
                  {primerNombre}, tú <Resalta>buscas a Dios</Resalta> en medio de la prisa
                </>
              }
              texto={`Elegiste ${dias} ${dias === 1 ? "día" : "días"} a la semana y tu pausa ${MOMENTO_EN_FRASE[momento ?? "dormir"]}, aun con todo lo que cargas. Eso no lo hace cualquiera. Tu Pausa Yo Soy está hecha para esa fe.`}
              burbuja="Mira todo lo que me contaste"
              onContinuar={avanzar}
              cta="Preparar mi primera pausa"
            >
              <ResumenPausa
                filas={[
                  ["Cómo llegas", animo === "otra" && animoOtro.trim() ? animoOtro.trim() : (ANIMOS.find((a) => a.id === animo)?.titulo ?? "")],
                  ["Lo que te pesa", PESOS.filter((p) => pesos.includes(p.id)).map((p, i) => (i === 0 ? p.titulo : p.titulo.charAt(0).toLowerCase() + p.titulo.slice(1))).join(" · ") || "Lo que cargas"],
                  ["Tu momento", MOMENTOS.find((m) => m.id === momento)?.titulo ?? ""],
                  ["Tu meta", `${dias} ${dias === 1 ? "día" : "días"} por semana`],
                ]}
              />
            </Reconocimiento>
          </Paso>
        )}

        {etapa === "preparando" && (
          <Paso id="preparando" direccion={direccion}>
            <Preparando
              lineas={[
                `Eligiendo tu versículo para cuando te sientes ${animo === "otra" && animoOtro.trim() ? animoOtro.trim().toLowerCase() : ANIMO_EN_FRASE[animo ?? "otra"]}`,
                `Escribiendo tu oración sobre ${PESO_EN_FRASE[pesoPrincipal]}`,
                `Ajustando tu pausa ${MOMENTO_EN_FRASE[momento ?? "dormir"]}`,
                fondo ? "Preparando tu fondo del día" : "Dejando lista tu Biblia, gratis siempre",
              ]}
              cita={VERSICULOS[animo ?? "otra"].cita}
              nocturna={momento === "dormir"}
              onListo={terminar}
            />
          </Paso>
        )}
      </AnimatePresence>
    </main>
  );
}

function FondoSuave() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
      style={{
        background:
          "radial-gradient(70% 40% at 90% 0%, color-mix(in oklab, var(--accent-2) 18%, transparent), transparent 70%), radial-gradient(60% 40% at 0% 100%, color-mix(in oklab, var(--sunset-1) 10%, transparent), transparent 70%), var(--bg)",
      }}
    />
  );
}

/**
 * Bienvenida (primera impresión): imagen de la dueña a sangre arriba, fundida con el crema de la app; dos datos de
 * confianza VERDADEROS enmarcados en laurel (nunca cifras inventadas); título + promesa + un solo botón.
 * Inspirada en el patrón de bienvenida de las apps líderes del nicho, con la identidad Amanecer de Yo Soy.
 */
function Bienvenida({ onEmpezar }: { onEmpezar: () => void }) {
  const reduce = useReducedMotion();
  const entra = (i: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: 0.25 + 0.06 * i, ease: [0.16, 1, 0.3, 1] as const } };
  return (
    <div className="flex flex-1 flex-col">
      {/* Respaldo cálido ESTÁTICO (se ve desde el primer instante); solo la foto entra con fundido. */}
      <div className="relative -mx-6 h-[47dvh] min-h-72 overflow-hidden bg-[var(--surface-2)] [mask-image:linear-gradient(180deg,white_62%,transparent)]">
      <motion.div
        className="absolute inset-0"
        initial={reduce ? false : { opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <Image
          src={fotoBienvenida}
          placeholder="blur"
          alt="Una mujer ora con su Biblia al amanecer mientras Jesús la acompaña"
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover"
          style={{ objectPosition: "50% 6%" }}
        />
      </motion.div>
      </div>
      {/* Quien ya compró no debe caer en el recorrido sin salida: entra directo con su correo. */}
      {/* La marca también hace algo: vuelve a la página de Yo Soy (nada que parezca tocable queda sin respuesta). */}
      <Link
        href="/"
        aria-label="Yo Soy: volver a la página principal"
        className="absolute left-6 top-6 z-20 inline-flex min-h-11 items-center gap-2 rounded-full bg-[color-mix(in_oklab,var(--surface)_85%,transparent)] pl-2 pr-3 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-1)] active:scale-[0.97]"
      >
        <Logo size={28} /> Yo Soy
      </Link>
      <Link
        href="/entrar"
        className="absolute right-6 top-6 z-20 inline-flex min-h-11 items-center rounded-full bg-[color-mix(in_oklab,var(--surface)_85%,transparent)] px-4 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-1)] active:scale-[0.97]"
      >
        Ya tengo cuenta
      </Link>

      {/* Datos VERDADEROS (nunca calificaciones o cifras inventadas) sobre una superficie hundida con borde degradé. */}
      <motion.ul
        {...entra(0)}
        className="relative z-10 -mt-8 mx-auto flex origin-top scale-95 items-center justify-center gap-4 rounded-[var(--radius-bloque)] px-4 py-2 text-[var(--text-primary)] shadow-[var(--shadow-1)] backdrop-blur-sm"
        style={{
          // Hairline degradé (ancla de conversión): ámbar → tostado de la marca → ámbar, sobre marfil al 90%.
          border: "1.5px solid transparent",
          background:
            "linear-gradient(color-mix(in oklab, var(--surface) 90%, transparent), color-mix(in oklab, var(--surface) 90%, transparent)) padding-box, linear-gradient(120deg, var(--ambar), var(--accent-2) 50%, var(--ambar)) border-box",
        }}
        aria-label="Lo que incluye Yo Soy"
      >
        {[
          { valor: <><Cifra valor={3} retraso={0.35} /> min</>, texto: "al día con Dios", retraso: 0.3 },
          { valor: "Biblia", texto: "gratis siempre", retraso: 0.4 },
        ].map((d) => (
          <li key={d.texto} className="flex items-center gap-1">
            <Laurel retraso={d.retraso} className="h-12 w-6 shrink-0" />
            <span className="flex flex-col items-center whitespace-nowrap px-1 text-center">
              <span className="text-xl font-semibold leading-none [font-family:var(--font-display)]">{d.valor}</span>
              <span className="mt-1 text-xs font-semibold text-[var(--text-secondary)]">{d.texto}</span>
            </span>
            <Laurel espejo retraso={d.retraso} className="h-12 w-6 shrink-0" />
          </li>
        ))}
      </motion.ul>

      {/* Copy derivado de FICHA-AVATAR: dolor ★1 (acostarse con culpa por no orar) → deseo ★1 (dormir en paz, Dios cuida). */}
      <motion.h1 {...entra(2)} className="mt-6 text-balance text-center text-3xl font-semibold leading-tight tracking-tight [font-family:var(--font-display)]">
        Que hoy no termine sin <Resalta>tu momento con Dios</Resalta>
      </motion.h1>
      <motion.p {...entra(3)} className="mt-3 text-center text-base leading-relaxed text-[var(--text-secondary)]">
        Si el día se te va y te acuestas con culpa por no orar, aquí tienes tu pausa para{" "}
        <strong className="font-semibold text-[var(--text-primary)]">dormir en paz</strong>, sabiendo que Dios cuida de ti.
      </motion.p>
      {/* Qué trae la pausa: los 3 pasos, con su ícono (chips SVG, nunca emojis). */}
      <motion.ul {...entra(4)} className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold" aria-label="Tu pausa de hoy trae">
        {[
          { texto: "Versículo", Icono: BookOpenText },
          { texto: "Oración", Icono: HandsPraying },
          { texto: "Reflexión", Icono: SunHorizon },
        ].map(({ texto, Icono }) => (
          <li key={texto} className="inline-flex items-center gap-1 rounded-full bg-[var(--chip-bg)] px-3 py-1">
            <Icono size={14} weight="duotone" color="var(--accent)" aria-hidden="true" /> {texto}
          </li>
        ))}
      </motion.ul>

      <motion.div {...entra(5)} className="mt-auto pt-6">
        <BotonPrincipal onClick={onEmpezar}>Empezar mi pausa</BotonPrincipal>
        <p className="mt-3 flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
          <Check size={14} strokeWidth={3} color="var(--accent)" aria-hidden="true" />
          Sin registrarte · {TOTAL_PREGUNTAS} preguntas cortas
        </p>
        <p className="mt-3 text-center text-xs text-[var(--text-secondary)]">
          Al continuar, aceptas la{" "}
          {/* Área táctil de 44px sin agrandar la línea: relleno vertical compensado con margen negativo. */}
          <a href="/privacidad" className="-my-3.5 inline-block py-3.5 font-semibold underline underline-offset-2">
            Privacidad
          </a>{" "}
          y los{" "}
          <a href="/terminos" className="-my-3.5 inline-block py-3.5 font-semibold underline underline-offset-2">
            Términos
          </a>
          .
        </p>
      </motion.div>
    </div>
  );
}

function Reconocimiento({
  titulo,
  texto,
  onContinuar,
  cta = "Continuar",
  burbuja,
  children,
}: {
  burbuja: string;
  titulo: React.ReactNode;
  texto: string;
  onContinuar: () => void;
  cta?: string;
  children?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const y0 = reduce ? 0 : 12;
  return (
    <div className="flex flex-1 flex-col">
      <motion.div
        initial={{ opacity: 0, y: y0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mt-8 flex items-end gap-3"
      >
        <div className="relative h-28 w-24 shrink-0">
          <Image src="/imagenes/luz.png" alt="" fill sizes="96px" className="object-cover object-top" />
        </div>
        <p className="mb-2 rounded-2xl rounded-bl-sm bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--accent)] shadow-[var(--shadow-1)]">
          {burbuja}
        </p>
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: y0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 text-balance text-3xl font-semibold leading-tight tracking-tight [font-family:var(--font-display)]"
      >
        {titulo}
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: y0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]"
      >
        {texto}
      </motion.p>
      {children && (
        <motion.div
          initial={{ opacity: 0, y: y0 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6"
        >
          {children}
        </motion.div>
      )}
      <div className="mt-8">
        <BotonPrincipal onClick={onContinuar}>{cta}</BotonPrincipal>
      </div>
    </div>
  );
}

/** Mini-visual del mecanismo con los colores reales de la app (50 §A5). */
function MiniPasos() {
  const pasos = ["Tu versículo", "Tu oración", "Tu reflexión"];
  return (
    <ol
      className="flex flex-col gap-2 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-2)]"
      style={{
        border: "1px solid transparent",
        background:
          "linear-gradient(var(--surface), var(--surface)) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--accent) 45%, transparent), color-mix(in oklab, var(--accent) 15%, transparent) 60%) border-box",
      }}
    >
      <li className="mb-1 text-sm font-semibold [font-family:var(--font-display)]">Tu pausa de 3 minutos</li>
      {pasos.map((p, i) => (
        <li key={p} className="flex items-center gap-3 text-sm font-semibold">
          <span
            className="flex size-7 items-center justify-center rounded-full text-xs font-bold text-[var(--on-accent)]"
            style={{ background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" }}
          >
            {i + 1}
          </span>
          {p}
          <span className="ml-auto text-xs text-[var(--text-secondary)]">1 min</span>
        </li>
      ))}
    </ol>
  );
}

function SelectorDias({
  dias,
  setDias,
  onFijar,
  onSaltar,
}: {
  dias: number;
  setDias: (n: number) => void;
  onFijar: () => void;
  onSaltar: () => void;
}) {
  const feedback = dias <= 2 ? "Un comienzo suave, y suma" : dias <= 5 ? "Una meta realista para empezar" : "Una meta valiente: te acompaño";
  return (
    <div className="flex flex-1 flex-col">
      <TituloPaso sub="Sin presión: si un día fallas, retomas sin culpa.">
        ¿Cuántos días a la semana quieres tu <Resalta>pausa</Resalta>?
      </TituloPaso>
      <div className="mt-12 text-center">
        <p className="text-6xl font-semibold tabular-nums [font-family:var(--font-display)]" aria-live="polite">
          {dias}
        </p>
        <p className="mt-1 text-sm font-semibold text-[var(--text-secondary)]">días por semana</p>
      </div>
      <label htmlFor="dias" className="sr-only">
        Días por semana
      </label>
      <input
        id="dias"
        type="range"
        min={1}
        max={7}
        step={1}
        value={dias}
        onChange={(e) => setDias(Number(e.target.value))}
        className="mt-8 w-full accent-[var(--accent)]"
      />
      <div className="mt-2 flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
        <span>1</span>
        <span>7</span>
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--accent)]">
        <Sun size={18} weight="duotone" aria-hidden="true" />
        {feedback}
      </p>
      <div className="mt-auto pt-8">
        <BotonPrincipal onClick={onFijar}>Fijar mi meta</BotonPrincipal>
        <BotonSaltar onClick={onSaltar}>Saltar, lo decido después</BotonSaltar>
      </div>
    </div>
  );
}

/** "Preparando tu pausa" — 50 §B: anillo + líneas con las respuestas reales, ~5 s, sin spinner. */
function Preparando({ lineas, cita, nocturna, onListo }: { lineas: string[]; cita: string; nocturna: boolean; onListo: () => void }) {
  const reduce = useReducedMotion();
  const [hechas, setHechas] = useState(0);
  const listoRef = useRef(onListo);
  useEffect(() => {
    listoRef.current = onListo;
  }, [onListo]);

  useEffect(() => {
    // Rápida (2.5 s): suficiente para ver el resumen de sus respuestas sin hacerla esperar.
    const tiempos = [450, 1000, 1550, 2100];
    const timers = tiempos.map((t, i) => window.setTimeout(() => setHechas(i + 1), t));
    const fin = window.setTimeout(() => listoRef.current(), 2500);
    return () => {
      timers.forEach(window.clearTimeout);
      window.clearTimeout(fin);
    };
  }, []);

  const porcentaje = useMemo(() => [8, 34, 61, 86, 100][hechas], [hechas]);
  const resorte = useSpring(8, { stiffness: 120, damping: 20 });
  const texto = useTransform(resorte, (v) => `${Math.round(v)}%`);
  useEffect(() => {
    if (reduce) resorte.jump(porcentaje);
    else resorte.set(porcentaje);
  }, [porcentaje, reduce, resorte]);
  const circ = 2 * Math.PI * 52;

  return (
    <div className="flex flex-1 flex-col items-center pt-16" aria-busy={hechas < lineas.length}>
      <div className="relative size-32">
        <svg viewBox="0 0 120 120" className="size-32 -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="none" stroke="var(--surface-2)" strokeWidth="9" />
          <motion.circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="var(--ambar)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ * (1 - porcentaje / 100) }}
            transition={{ duration: reduce ? 0 : 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tabular-nums [font-family:var(--font-display)]">
          <motion.span aria-label={`${porcentaje}%`}>{texto}</motion.span>
        </span>
      </div>
      <h1 className="mt-8 text-balance text-center text-2xl font-semibold [font-family:var(--font-display)]">
        Preparando tu pausa {nocturna ? "nocturna " : ""}personalizada según cómo te sientes hoy…
      </h1>
      <ul className="mt-8 flex w-full flex-col gap-4" aria-live="polite">
        {lineas.map((l, i) => {
          const estado = i < hechas ? "hecha" : i === hechas ? "activa" : "pendiente";
          return (
            <li key={l} className={`flex items-start gap-3 text-base ${estado === "pendiente" ? "opacity-40" : ""}`}>
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center">
                {estado === "hecha" ? (
                  <motion.span
                    initial={reduce ? false : { scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="flex size-6 items-center justify-center rounded-full"
                    style={{ background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" }}
                  >
                    <Check size={13} strokeWidth={3.4} color="var(--on-accent)" />
                  </motion.span>
                ) : estado === "activa" ? (
                  <motion.span
                    className="size-3 rounded-full bg-[var(--accent)]"
                    animate={reduce ? undefined : { opacity: [1, 0.35, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                ) : (
                  <span className="size-3 rounded-full border-2 border-[var(--text-secondary)]" />
                )}
              </span>
              {l}
            </li>
          );
        })}
      </ul>
      <p className="mt-8 text-sm text-[var(--text-secondary)]">Tu versículo de hoy viene de {cita}</p>
    </div>
  );
}

/** "Saltar" en pasos no críticos (02B regla 7, anti-reactancia): texto terciario, 44px táctil. */
function BotonSaltar({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 flex min-h-11 w-full items-center justify-center text-sm font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline"
    >
      {children}
    </button>
  );
}

function AvisoPaso({ texto }: { texto: string }) {
  return (
    <p id="aviso-paso" role="alert" className="mt-3 min-h-5 text-sm font-semibold text-[var(--error)]">
      {texto}
    </p>
  );
}

/** Las 3 promesas de transparencia (FICHA-MERCADO §4), con checks propios. */
function Promesas() {
  const items = ["La Biblia completa, gratis siempre", "Te avisamos el día 5 de tu prueba, antes de cobrar", "Cancelas cuando quieras, sin preguntas"];
  return (
    <ul className="flex flex-col gap-3 rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-3 text-base font-semibold">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full" style={{ background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" }}>
            <Check size={13} strokeWidth={3.4} color="var(--on-accent)" aria-hidden="true" />
          </span>
          <span className="text-balance">{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** Resumen de SUS respuestas antes de preparar la pausa (personalización que se ve — 02B regla 4). */
function ResumenPausa({ filas }: { filas: [string, string][] }) {
  return (
    <dl
      className="flex flex-col gap-3 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-2)]"
      style={{
        border: "1px solid transparent",
        background:
          "linear-gradient(var(--surface), var(--surface)) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--accent) 45%, transparent), color-mix(in oklab, var(--accent) 15%, transparent) 60%) border-box",
      }}
    >
      {filas.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-4">
          <dt className="shrink-0 text-sm text-[var(--text-secondary)]">{k}</dt>
          <dd className="max-w-3/5 text-balance text-right text-sm font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Título de la respuesta de Luz con su palabra clave en acento (como el resto de títulos del recorrido). */
function TituloResaltado({ titulo, resalta }: { titulo: string; resalta: string }) {
  const i = titulo.indexOf(resalta);
  if (i === -1) return <>{titulo}</>;
  return (
    <>
      {titulo.slice(0, i)}
      <Resalta>{resalta}</Resalta>
      {titulo.slice(i + resalta.length)}
    </>
  );
}

/** Luz pequeña con un globo de diálogo (misma gramática que los reconocimientos). */
function GloboLuz({ texto }: { texto: string }) {
  return (
    <div className="mt-6 flex items-end gap-3">
      <div className="relative h-20 w-16 shrink-0">
        <Image src="/imagenes/luz.png" alt="" fill sizes="64px" className="object-cover object-top" />
      </div>
      <p className="mb-2 rounded-2xl rounded-bl-sm bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--accent)] shadow-[var(--shadow-1)]">
        {texto}
      </p>
    </div>
  );
}
