"use client";

// "Escuchar": la historia (o la pausa guiada) narrada con música suave, para oírla mientras haces otras cosas
// (lo pidieron 6 clientas de la beta). Un solo <audio>, se carga recién al tocar Escuchar (no gasta datos antes),
// sigue sonando con la pantalla bloqueada y muestra título e imagen en los controles del celular (Media Session).

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEnCliente } from "@/lib/useEnCliente";
import {
  Check,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Repeat,
  RotateCw,
  SkipBack,
  WifiOff,
} from "lucide-react";

const reloj = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/** Título, imagen y botones en la pantalla bloqueada / notificación del celular. */
function conectarControles(
  a: HTMLAudioElement,
  d: { titulo: string; artista: string; imagen?: string },
  saltar: (s: number) => void,
) {
  if (!("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  ms.metadata = new MediaMetadata({
    title: d.titulo,
    artist: d.artista,
    artwork: d.imagen
      ? [{ src: d.imagen, sizes: "512x512", type: "image/jpeg" }]
      : [{ src: "/iconos/icon-512.png", sizes: "512x512", type: "image/png" }],
  });
  ms.setActionHandler("play", () => void a.play());
  ms.setActionHandler("pause", () => a.pause());
  ms.setActionHandler("seekbackward", () => saltar(-15));
  ms.setActionHandler("seekto", (d) => {
    if (d.seekTime != null) a.currentTime = d.seekTime;
  });
}

function soltarControles() {
  if (!("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  ms.metadata = null;
  for (const accion of ["play", "pause", "seekbackward", "seekto"] as const)
    ms.setActionHandler(accion, null);
}

/** Dónde quedó cada audio, para seguir desde ahí si sale y vuelve. */
const CLAVE_POS = "yosoy:audio-pos";
const leerPos = (src: string): number => {
  try {
    return Number(
      (
        JSON.parse(localStorage.getItem(CLAVE_POS) ?? "{}") as Record<
          string,
          number
        >
      )[src] ?? 0,
    );
  } catch {
    return 0;
  }
};
const guardarPos = (src: string, seg: number) => {
  try {
    const m = JSON.parse(localStorage.getItem(CLAVE_POS) ?? "{}") as Record<
      string,
      number
    >;
    if (seg > 0) m[src] = Math.floor(seg);
    else delete m[src];
    localStorage.setItem(CLAVE_POS, JSON.stringify(m));
  } catch {
    /* sin almacenamiento (incógnito estricto): solo no se recuerda la posición */
  }
};

export function EscucharAudio({
  src,
  duracion,
  titulo,
  artista = "Yo Soy",
  imagen,
  etiqueta = "Escuchar la historia",
  onTerminar,
  className = "mt-5",
}: {
  src: string;
  /** Segundos, para mostrar cuánto dura antes de cargar nada. */
  duracion: number;
  titulo: string;
  artista?: string;
  imagen?: string;
  etiqueta?: string;
  /** Al terminar de escuchar (p. ej., bajar al Amén). */
  onTerminar?: () => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const audio = useRef<HTMLAudioElement>(null);
  const [estado, setEstado] = useState<
    "quieto" | "cargando" | "sonando" | "pausa" | "error" | "terminado"
  >("quieto");
  const [bloqueado, setBloqueado] = useState(false);
  const [t, setT] = useState(0);
  const ultimoGuardado = useRef(0);
  // Posición guardada en este celular (solo existe en el cliente; en el servidor, 0).
  const enCliente = useEnCliente();
  const pos = enCliente ? leerPos(src) : 0;
  const guardada = pos > 5 && pos < duracion - 5 ? pos : 0;

  useEffect(() => {
    const a = audio.current;
    return () => {
      if (a && a.currentTime > 5 && !a.ended) guardarPos(src, a.currentTime);
      a?.pause();
      soltarControles();
    };
  }, [src, duracion]);

  const alternar = async (desdeInicio = false) => {
    const a = audio.current;
    if (!a) return;
    if (estado === "sonando") {
      a.pause();
      return;
    }
    if (estado === "cargando") {
      // Tocar mientras carga = cancelar y volver al reposo.
      setEstado("quieto");
      a.pause();
      return;
    }
    if (estado === "quieto" || estado === "error" || estado === "terminado")
      setEstado("cargando");
    setBloqueado(false);
    try {
      if (desdeInicio) {
        guardarPos(src, 0);
        a.currentTime = 0;
      } else if (estado === "quieto" && guardada) a.currentTime = guardada;
      await a.play();
      conectarControles(a, { titulo, artista, imagen }, saltar);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // la cancelaron mientras cargaba
      // NotAllowedError = el navegador frenó la reproducción (no es la conexión).
      setBloqueado(e instanceof DOMException && e.name === "NotAllowedError");
      setEstado("error");
    }
  };

  const saltar = (seg: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = Math.min(
      Math.max(0, a.currentTime + seg),
      a.duration || duracion,
    );
    setT(a.currentTime);
  };

  const activo = estado !== "quieto" && estado !== "terminado";
  const vista =
    estado === "terminado"
      ? "fin"
      : !activo
        ? "reposo"
        : estado === "error"
          ? "error"
          : "barra";
  // El relleno termina en el centro del círculo (radio 8px), no en el borde del riel.
  const avance = duracion ? Math.min(1, t / duracion) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      onKeyDown={(e) => {
        if (
          e.key === "ArrowLeft" &&
          (estado === "sonando" || estado === "pausa") &&
          !(e.target instanceof HTMLInputElement)
        ) {
          e.preventDefault();
          saltar(-15);
        }
      }}
      className={`${className} rounded-[var(--radius-card)] bg-[var(--surface)] p-3 shadow-[var(--shadow-1)]`}
    >
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlaying={() => setEstado("sonando")}
        onPause={() =>
          setEstado((e) => (e === "error" || e === "quieto" ? e : "pausa"))
        }
        onWaiting={() => setEstado((e) => (e === "sonando" ? e : "cargando"))}
        onTimeUpdate={(e) => {
          const ahora = e.currentTarget.currentTime;
          setT(ahora);
          if (Math.abs(ahora - ultimoGuardado.current) >= 5) {
            ultimoGuardado.current = ahora;
            guardarPos(src, ahora);
          }
        }}
        onEnded={() => {
          setEstado("terminado");
          setT(0);
          guardarPos(src, 0);
          onTerminar?.();
        }}
        onError={() => setEstado("error")}
      />
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => void alternar()}
          aria-label={
            estado === "sonando"
              ? "Pausar"
              : estado === "cargando"
                ? "Cancelar"
                : estado === "error"
                  ? "Reintentar"
                  : estado === "terminado"
                    ? "Volver a escuchar"
                    : activo || guardada
                      ? "Seguir escuchando"
                      : etiqueta
          }
          className="relieve-choc flex size-14 shrink-0 items-center justify-center rounded-full text-[var(--oro-luz)]"
        >
          {estado === "cargando" ? (
            <span
              className="size-5 motion-safe:animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
          ) : estado === "terminado" ? (
            <Repeat size={22} aria-hidden="true" />
          ) : estado === "error" ? (
            <RotateCw size={22} aria-hidden="true" />
          ) : estado === "sonando" ? (
            <Pause size={22} fill="currentColor" aria-hidden="true" />
          ) : (
            <Play
              size={22}
              fill="currentColor"
              className="translate-x-px"
              aria-hidden="true"
            />
          )}
        </motion.button>

        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={vista}
              initial={{ opacity: 0, y: reduce ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {estado === "terminado" ? (
                <button
                  type="button"
                  onClick={() => void alternar()}
                  className="flex min-h-11 w-full flex-col items-start justify-center text-left"
                >
                  <span className="flex items-center gap-1.5 text-base font-semibold leading-tight">
                    <Check
                      size={16}
                      className="text-[var(--accent)]"
                      aria-hidden="true"
                    />{" "}
                    Escuchada
                  </span>
                  <span className="mt-0.5 text-sm text-[var(--text-secondary)]">
                    Tócala para volver a escuchar
                  </span>
                </button>
              ) : !activo ? (
                <button
                  type="button"
                  onClick={() => void alternar()}
                  className="flex min-h-11 w-full flex-col items-start justify-center text-left"
                >
                  <span className="text-base font-semibold leading-tight">
                    {guardada ? "Seguir escuchando" : etiqueta}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                    <Headphones size={14} aria-hidden="true" />{" "}
                    {guardada
                      ? `Desde ${reloj(guardada)} de ${reloj(duracion)}`
                      : `${reloj(duracion)} · con música suave`}
                  </span>
                </button>
              ) : estado === "error" ? (
                <button
                  type="button"
                  onClick={() => void alternar()}
                  role="alert"
                  className="flex min-h-11 w-full items-center gap-2 text-left text-sm leading-snug text-[var(--text-secondary)]"
                >
                  {bloqueado ? (
                    <>
                      <Play size={16} className="shrink-0" aria-hidden="true" />
                      Tu celular pausó el audio. Toca aquí para empezar.
                    </>
                  ) : (
                    <>
                      <WifiOff
                        size={16}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                      No se pudo cargar el audio. Revisa tu conexión y toca aquí
                      para reintentar.
                    </>
                  )}
                </button>
              ) : (
                <div className="flex flex-col gap-1">
                  <label className="sr-only" htmlFor={`avance-${src}`}>
                    Avance del audio
                  </label>
                  <input
                    id={`avance-${src}`}
                    type="range"
                    min={0}
                    max={duracion}
                    step={1}
                    value={Math.round(t)}
                    aria-valuetext={`${reloj(t)} de ${reloj(duracion)}`}
                    onChange={(e) => {
                      const a = audio.current;
                      if (!a) return;
                      a.currentTime = Number(e.target.value);
                      setT(a.currentTime);
                    }}
                    className="h-6 w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--accent)_var(--relleno),color-mix(in_oklab,var(--accent)_18%,transparent)_var(--relleno))] [&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--accent)] [&::-moz-range-progress]:h-1.5 [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-[var(--accent)] [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[color-mix(in_oklab,var(--accent)_18%,transparent)] [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[var(--accent)]"
                    style={{
                      ["--relleno" as string]: `calc(8px + (100% - 16px) * ${avance})`,
                    }}
                  />
                  <div className="flex items-center justify-between text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                    <span>{reloj(t)}</span>
                    <span>{reloj(duracion)}</span>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {estado === "quieto" && guardada > 0 && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => void alternar(true)}
            aria-label="Escuchar desde el principio"
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--accent)] active:bg-[var(--surface-2)]"
          >
            <span className="flex flex-col items-center leading-none">
              <SkipBack size={18} aria-hidden="true" />
              <span className="mt-0.5 text-[11px] font-bold">Desde 0</span>
            </span>
          </motion.button>
        )}

        {activo && estado !== "error" && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => saltar(-15)}
            aria-label="Volver 15 segundos"
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--accent)] active:bg-[var(--surface-2)]"
          >
            <span className="flex flex-col items-center leading-none">
              <RotateCcw size={18} aria-hidden="true" />
              <span className="mt-0.5 text-[11px] font-bold">15 s</span>
            </span>
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
