"use client";

// "Tenla en tu celular": ícono en la pantalla de inicio, sin buscar el enlace cada vez (pedido de las clientas de la beta).
// Chrome/Android: 1 toque con su propio cartel. iPhone, Facebook/Instagram por dentro y otros navegadores: pasos cortos aquí mismo.
// Si ya está instalada, no se ofrece. En Hoy se puede cerrar ("Ahora no", con Deshacer); en Yo queda siempre disponible.

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronUp,
  Compass,
  EllipsisVertical,
  Share,
  SquarePlus,
  X,
} from "lucide-react";
import {
  instaladaAntes,
  instalarOculto,
  mostrarInstalar,
  ocultarInstalar,
  pedirInstalacion,
  plataformaInstalar,
  suscribirInstalacion,
  type Plataforma,
} from "@/lib/instalar";

type Paso = { icono: React.ReactNode; texto: React.ReactNode };
const B = ({ children }: { children: React.ReactNode }) => (
  <strong className="font-semibold">{children}</strong>
);
const VOLVER = (
  <>
    vuelve a <B>Yo</B>, busca <B>Tenla en tu celular</B> y toca{" "}
    <B>Ver cómo instalarla</B>.
  </>
);

const PASOS: Partial<Record<Plataforma, { titulo: string; pasos: Paso[] }>> = {
  iphone: {
    titulo: "En tu iPhone, desde Safari:",
    pasos: [
      {
        icono: <Share size={18} aria-hidden="true" />,
        texto: (
          <>
            Toca <B>Compartir</B> (el cuadrito con la flecha hacia arriba).
          </>
        ),
      },
      {
        icono: <SquarePlus size={18} aria-hidden="true" />,
        texto: (
          <>
            Elige <B>Agregar a inicio</B> y toca <B>Agregar</B>.
          </>
        ),
      },
    ],
  },
  "iphone-otro": {
    titulo: "En tu iPhone, desde este navegador:",
    pasos: [
      {
        icono: <Share size={18} aria-hidden="true" />,
        texto: (
          <>
            Toca <B>Compartir</B> (el cuadrito con la flecha, junto a la
            dirección).
          </>
        ),
      },
      {
        icono: <SquarePlus size={18} aria-hidden="true" />,
        texto: (
          <>
            Elige <B>Agregar a inicio</B> y toca <B>Agregar</B>.
          </>
        ),
      },
      {
        icono: <Compass size={18} aria-hidden="true" />,
        texto: (
          <>
            ¿No aparece? Abre <B>yosoycondios.com</B> en <B>Safari</B> y repite
            los pasos.
          </>
        ),
      },
    ],
  },
  android: {
    titulo: "En tu Android, desde Chrome:",
    pasos: [
      {
        icono: <EllipsisVertical size={18} aria-hidden="true" />,
        texto: (
          <>
            Toca los <B>3 puntitos</B> de arriba a la derecha.
          </>
        ),
      },
      {
        icono: <SquarePlus size={18} aria-hidden="true" />,
        texto: (
          <>
            Elige <B>Instalar app</B> o <B>Agregar a la pantalla principal</B>.
          </>
        ),
      },
    ],
  },
  "dentro-de-red": {
    titulo: "Estás dentro de Facebook o Instagram. Primero:",
    pasos: [
      {
        icono: <EllipsisVertical size={18} aria-hidden="true" />,
        texto: (
          <>
            Toca los <B>3 puntitos</B> de arriba y elige{" "}
            <B>Abrir en el navegador</B>.
          </>
        ),
      },
      {
        icono: <SquarePlus size={18} aria-hidden="true" />,
        texto: <>Al abrirse, busca esta misma tarjeta y toca su botón otra vez.</>,
      },
    ],
  },
  computadora: {
    titulo: "Está pensada para tu celular:",
    pasos: [
      {
        icono: <SquarePlus size={18} aria-hidden="true" />,
        texto: (
          <>
            Abre <B>yosoycondios.com</B> en tu celular, entra con tu correo,{" "}
            {VOLVER}
          </>
        ),
      },
    ],
  },
};

export function InstalarApp({ lugar }: { lugar: "hoy" | "yo" }) {
  const reduce = useReducedMotion();
  const plataforma = useSyncExternalStore(
    suscribirInstalacion,
    plataformaInstalar,
    () => "instalada" as Plataforma,
  );
  const oculto = useSyncExternalStore(
    suscribirInstalacion,
    instalarOculto,
    () => true,
  );
  const yaInstalada = useSyncExternalStore(
    suscribirInstalacion,
    instaladaAntes,
    () => false,
  );
  const [abierto, setAbierto] = useState(false);
  const [listo, setListo] = useState(false);
  const [pidiendo, setPidiendo] = useState(false);
  const [cancelo, setCancelo] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [reinstalar, setReinstalar] = useState(false);

  // "Ahora no" en Hoy: se guarda al instante (aunque salga de Hoy); el aviso con Deshacer dura 6 s.
  useEffect(() => {
    if (!cerrando) return;
    const t = setTimeout(() => setCerrando(false), 6000);
    return () => clearTimeout(t);
  }, [cerrando]);

  const cerrar = () => {
    ocultarInstalar();
    setCerrando(true);
  };
  const deshacer = () => {
    mostrarInstalar();
    setCerrando(false);
  };

  const visible =
    plataforma !== "instalada" &&
    !(lugar === "hoy" && plataforma === "computadora") &&
    (lugar === "yo" || !oculto || cerrando);
  const salida = {
    initial: { opacity: 0, height: 0 },
    animate: { opacity: 1, height: "auto" },
    exit: { opacity: 0, height: 0 },
    transition: {
      duration: reduce ? 0 : 0.22,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  };

  const mostrarListo = listo || (lugar === "yo" && yaInstalada && !reinstalar);

  const instalar = async () => {
    setCancelo(false);
    if (plataforma !== "lista") {
      setAbierto((v) => !v);
      return;
    }
    setPidiendo(true);
    try {
      if (await pedirInstalacion()) setListo(true);
      else {
        setCancelo(true);
        setAbierto(true);
      }
    } catch (e) {
      console.warn("[instalar] el celular no abrió el cartel", e);
      setCancelo(true);
      setAbierto(true);
    } finally {
      setPidiendo(false);
    }
  };

  const guia = PASOS[plataforma === "lista" ? "android" : plataforma];

  return (
    <AnimatePresence initial={false} mode="wait">
      {visible && cerrando && (
        <motion.div key="aviso" {...salida} className="overflow-hidden">
          <div
            role="status"
            className="mb-4 mt-6 flex min-h-12 items-center justify-between gap-3 rounded-[var(--radius-button)] bg-[var(--surface-2)] pl-4 pr-2 text-sm"
          >
            <span>
              La tienes en <B>Yo</B> cuando quieras.
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={deshacer}
              className="min-h-11 rounded-full px-3 font-semibold text-[var(--accent)] active:bg-[var(--surface)]"
            >
              Deshacer
            </motion.button>
          </div>
        </motion.div>
      )}
      {visible && !cerrando && (
        <motion.div
          key="tarjeta"
          exit={salida.exit}
          transition={salida.transition}
          className="-mx-2 -mb-6 overflow-hidden px-2 pb-6"
        >
          <motion.section
            aria-labelledby={`instalar-${lugar}`}
            initial={{ opacity: 0, y: reduce ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={`relieve-crema relative rounded-[var(--radius-card)] p-4 ${lugar === "hoy" ? "mb-4 mt-6" : "mt-6"}`}
          >
            {lugar === "hoy" && !mostrarListo && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={cerrar}
                aria-label="Ahora no, ocultar"
                className="absolute right-1 top-1 flex size-11 items-center justify-center rounded-full text-[var(--text-secondary)] active:bg-[var(--surface-2)]"
              >
                <X size={18} aria-hidden="true" />
              </motion.button>
            )}

            <div
              className={`flex items-center gap-3 ${lugar === "hoy" ? "pr-8" : ""}`}
            >
              <Image
                src="/iconos/icon-192.png"
                alt=""
                width={48}
                height={48}
                className="size-12 shrink-0 rounded-[12px] shadow-[0_6px_14px_-6px_rgb(82_46_29/0.5)]"
              />
              <div className="min-w-0">
                <h2
                  id={`instalar-${lugar}`}
                  className="text-[17px] font-semibold leading-tight [font-family:var(--font-display)]"
                >
                  {mostrarListo
                    ? "Ya está en tu celular"
                    : "Tenla en tu celular"}
                </h2>
                <p className="mt-0.5 text-sm leading-snug text-[var(--text-secondary)]">
                  {mostrarListo
                    ? "Ábrela con el ícono de Yo Soy en tu pantalla de inicio."
                    : "Con su ícono, como una app. Sin buscar el enlace cada día."}
                </p>
              </div>
            </div>

            {mostrarListo ? (
              <motion.p
                initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 170, damping: 14 }}
                className={`mt-3 flex items-center gap-2 text-sm font-semibold ${listo ? "text-[var(--accent)]" : "text-[var(--text-primary)]"}`}
              >
                <span className="bloque-oro flex size-7 items-center justify-center rounded-full">
                  <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                </span>
                {listo
                  ? "¡Lista! Mañana tu pausa te espera a un toque."
                  : "Instalada"}
                {!listo && (
                  <button
                    type="button"
                    onClick={() => setReinstalar(true)}
                    className="-mr-3 ml-auto min-h-11 rounded-full px-3 text-sm font-semibold text-[var(--accent)] active:bg-[var(--surface-2)]"
                  >
                    ¿La borraste? Reinstalar
                  </button>
                )}
              </motion.p>
            ) : (
              <>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={instalar}
                  disabled={pidiendo}
                  aria-expanded={plataforma === "lista" ? undefined : abierto}
                  className="relieve-choc mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--oro-luz)] disabled:opacity-70"
                >
                  {abierto ? (
                    <ChevronUp size={18} aria-hidden="true" />
                  ) : (
                    <SquarePlus size={18} aria-hidden="true" />
                  )}
                  {pidiendo
                    ? "Abriendo…"
                    : plataforma === "lista"
                      ? "Instalar en mi celular"
                      : abierto
                        ? "Ocultar los pasos"
                        : "Ver cómo instalarla"}
                </motion.button>
                {cancelo && (
                  <p
                    role="status"
                    className="mt-2 text-center text-sm text-[var(--text-secondary)]"
                  >
                    No pasa nada. Si prefieres, aquí abajo tienes los pasos para
                    hacerlo tú.
                  </p>
                )}
              </>
            )}

            <AnimatePresence initial={false}>
              {abierto && guia && !mostrarListo && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{
                    duration: reduce ? 0 : 0.25,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="overflow-hidden"
                >
                  <p className="mt-4 text-sm font-semibold">{guia.titulo}</p>
                  <ol className="mt-2 flex flex-col gap-2">
                    {guia.pasos.map((p, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm leading-snug"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] text-[var(--accent)]">
                          {p.icono}
                        </span>
                        <span className="pt-1.5">
                          <span className="font-semibold text-[var(--accent)]">
                            {i + 1}.
                          </span>{" "}
                          {p.texto}
                        </span>
                      </li>
                    ))}
                  </ol>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
