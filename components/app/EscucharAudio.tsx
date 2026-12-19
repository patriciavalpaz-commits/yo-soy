"use client";

// "Escuchar": la historia (o la pausa guiada) narrada con música suave, para oírla mientras haces otras cosas
// (lo pidieron 6 clientas de la beta). Un solo <audio>, se carga recién al tocar Escuchar (no gasta datos antes),
// sigue sonando con la pantalla bloqueada y muestra título e imagen en los controles del celular (Media Session).

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Headphones, Pause, Play, RotateCcw, WifiOff } from "lucide-react";

const reloj = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/** Título, imagen y botones en la pantalla bloqueada / notificación del celular. */
function conectarControles(a: HTMLAudioElement, d: { titulo: string; artista: string; imagen?: string }, saltar: (s: number) => void) {
  if (!("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  ms.metadata = new MediaMetadata({
    title: d.titulo,
    artist: d.artista,
    artwork: d.imagen ? [{ src: d.imagen, sizes: "512x512", type: "image/jpeg" }] : [{ src: "/iconos/icon-512.png", sizes: "512x512", type: "image/png" }],
  });
  ms.setActionHandler("play", () => void a.play());
  ms.setActionHandler("pause", () => a.pause());
  ms.setActionHandler("seekbackward", () => saltar(-15));
  ms.setActionHandler("seekforward", () => saltar(15));
}

export function EscucharAudio({
  src,
  duracion,
  titulo,
  artista = "Yo Soy",
  imagen,
  etiqueta = "Escuchar la historia",
}: {
  src: string;
  /** Segundos, para mostrar cuánto dura antes de cargar nada. */
  duracion: number;
  titulo: string;
  artista?: string;
  imagen?: string;
  etiqueta?: string;
}) {
  const reduce = useReducedMotion();
  const audio = useRef<HTMLAudioElement>(null);
  const [estado, setEstado] = useState<"quieto" | "cargando" | "sonando" | "pausa" | "error">("quieto");
  const [t, setT] = useState(0);
  const [total, setTotal] = useState(duracion);

  useEffect(() => {
    const a = audio.current;
    return () => a?.pause();
  }, []);

  const alternar = async () => {
    const a = audio.current;
    if (!a) return;
    if (estado === "sonando") {
      a.pause();
      return;
    }
    if (estado === "quieto" || estado === "error") setEstado("cargando");
    try {
      await a.play();
      conectarControles(a, { titulo, artista, imagen }, saltar);
    } catch (e) {
      console.warn("[escuchar] no se pudo reproducir", e);
      setEstado("error");
    }
  };

  const saltar = (seg: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = Math.min(Math.max(0, a.currentTime + seg), a.duration || total);
    setT(a.currentTime);
  };

  const activo = estado !== "quieto";
  const pct = total ? (t / total) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="relieve-crema mt-5 rounded-[var(--radius-card)] p-3"
    >
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlaying={() => setEstado("sonando")}
        onPause={() => setEstado((e) => (e === "error" ? e : "pausa"))}
        onWaiting={() => setEstado("cargando")}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setTotal(e.currentTarget.duration)}
        onEnded={() => {
          setEstado("quieto");
          setT(0);
        }}
        onError={() => setEstado("error")}
      />
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={alternar}
          aria-label={estado === "sonando" ? "Pausar" : activo ? "Seguir escuchando" : etiqueta}
          className="relieve-choc flex size-14 shrink-0 items-center justify-center rounded-full text-[var(--oro-luz)]"
        >
          {estado === "cargando" ? (
            <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          ) : estado === "sonando" ? (
            <Pause size={22} fill="currentColor" aria-hidden="true" />
          ) : (
            <Play size={22} fill="currentColor" className="translate-x-px" aria-hidden="true" />
          )}
        </motion.button>

        <div className="min-w-0 flex-1">
          {!activo ? (
            <button type="button" onClick={alternar} className="flex min-h-11 w-full flex-col items-start justify-center text-left">
              <span className="text-base font-semibold leading-tight">{etiqueta}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                <Headphones size={14} aria-hidden="true" /> {reloj(duracion)} · con música suave
              </span>
            </button>
          ) : estado === "error" ? (
            <p role="alert" className="flex min-h-11 items-center gap-2 text-sm leading-snug text-[var(--text-secondary)]">
              <WifiOff size={16} className="shrink-0" aria-hidden="true" />
              No se pudo cargar el audio. Revisa tu conexión y toca para reintentar.
            </p>
          ) : (
            <div className="flex flex-col gap-1">
              <label className="sr-only" htmlFor={`avance-${src}`}>
                Avance del audio
              </label>
              <input
                id={`avance-${src}`}
                type="range"
                min={0}
                max={Math.round(total)}
                step={1}
                value={Math.round(t)}
                aria-valuetext={`${reloj(t)} de ${reloj(total)}`}
                onChange={(e) => {
                  const a = audio.current;
                  if (!a) return;
                  a.currentTime = Number(e.target.value);
                  setT(a.currentTime);
                }}
                className="h-6 w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--accent)_var(--pct),color-mix(in_oklab,var(--accent)_18%,transparent)_var(--pct))] [&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--accent)] [&::-moz-range-progress]:h-1.5 [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-[var(--accent)] [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[color-mix(in_oklab,var(--accent)_18%,transparent)] [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[var(--accent)]"
                style={{ ["--pct" as string]: `${pct}%` }}
              />
              <div className="flex items-center justify-between text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                <span>{reloj(t)}</span>
                <span>{reloj(total)}</span>
              </div>
            </div>
          )}
        </div>

        {activo && estado !== "error" && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => saltar(-15)}
            aria-label="Volver 15 segundos"
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--accent)] active:bg-[var(--surface-2)]"
          >
            <span className="relative flex items-center justify-center">
              <RotateCcw size={22} aria-hidden="true" />
              <span className="absolute text-[8px] font-bold">15</span>
            </span>
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
