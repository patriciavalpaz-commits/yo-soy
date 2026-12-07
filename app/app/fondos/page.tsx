"use client";

// FONDOS DEL DÍA — en lugar de widgets nativos (web), la usuaria descarga su versículo de hoy como fondo
// para la pantalla de bloqueo. El fondo elegido se recuerda y aparece en Hoy.

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, ChevronLeft, Download, RotateCcw } from "lucide-react";
import { PantallaBloqueo } from "@/components/app/PantallaBloqueo";
import { Resalta } from "@/components/onboarding/piezas";
import { FONDOS, versiculoDelDia, type Versiculo } from "@/lib/contenido";
import { fondoPorId, guardarFondo, leerFondo, type IdFondo } from "@/lib/preferencias";
import { hoyISO } from "@/lib/progreso";
import { useEnCliente } from "@/lib/useEnCliente";
import { useAcceso } from "@/lib/useAcceso";
import { buscarTema, versiculoPorId } from "@/lib/temas";
import { FondoRegalo, useFondoPrueba } from "@/components/app/FondoRegalo";

type Estado = "listo" | "creando" | "hecho" | "error";

/** Dibuja el fondo a 1080×1920 (tamaño de pantalla de celular) con el versículo. Con marca: yosoycondios.com abajo
 * (el fondo de regalo de quien no tiene plan). */
async function crearFondo(src: string, posicionX: number, v: Versiculo, marca: boolean): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const img = new window.Image();
  img.src = src;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible");

  // Recorte tipo "cover" respetando el encuadre horizontal elegido.
  const escala = Math.max(W / img.width, H / img.height);
  const anchoFuente = W / escala;
  const altoFuente = H / escala;
  const sx = (img.width - anchoFuente) * posicionX;
  const sy = (img.height - altoFuente) / 2;
  ctx.drawImage(img, sx, sy, anchoFuente, altoFuente, 0, 0, W, H);

  const velo = ctx.createLinearGradient(0, H * 0.45, 0, H);
  velo.addColorStop(0, "rgba(30,18,10,0)");
  velo.addColorStop(1, "rgba(30,18,10,0.78)");
  ctx.fillStyle = velo;
  ctx.fillRect(0, 0, W, H);

  const estilos = getComputedStyle(document.body);
  const display = estilos.getPropertyValue("--font-fraunces").trim() || "Georgia, serif";
  const cuerpo = estilos.getPropertyValue("--font-figtree").trim() || "sans-serif";
  const tinta = estilos.getPropertyValue("--on-photo").trim() || "white";
  const acento = estilos.getPropertyValue("--on-photo-accent").trim() || "white";

  // Texto envuelto por palabras.
  ctx.font = `500 64px ${display}`;
  const lineas: string[] = [];
  let actual = "";
  for (const palabra of `«${v.texto}»`.split(" ")) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (ctx.measureText(prueba).width > W - 180 && actual) {
      lineas.push(actual);
      actual = palabra;
    } else actual = prueba;
  }
  lineas.push(actual);

  const alto = 84;
  let y = H - 300 - lineas.length * alto;
  ctx.fillStyle = tinta;
  ctx.textAlign = "center";
  for (const l of lineas) {
    ctx.fillText(l, W / 2, y);
    y += alto;
  }
  ctx.font = `700 34px ${cuerpo}`;
  ctx.fillStyle = acento;
  ctx.fillText(`${v.cita.toUpperCase()} · REINA-VALERA 1909`, W / 2, y + 24);

  if (marca) {
    ctx.font = `600 30px ${cuerpo}`;
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = tinta;
    ctx.fillText("yosoycondios.com", W / 2, H - 110);
    ctx.globalAlpha = 1;
  }

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("No se pudo crear la imagen");
  return blob;
}

export type ResultadoGuardar = "guardado" | "cancelado";

/** Guarda la imagen. En el celular abre el menú de compartir (en iPhone trae "Guardar imagen", que la deja en Fotos;
 * una descarga normal se iría a Archivos). Si no se pueden compartir archivos, la descarga. */
async function guardarImagen(blob: Blob, v: Versiculo): Promise<ResultadoGuardar> {
  const nombre = `yo-soy-${v.cita.replace(/[\s:]+/g, "-").toLowerCase()}.png`;
  const archivo = new File([blob], nombre, { type: "image/png" });
  if (navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo] });
      return "guardado";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelado";
      console.warn("[fondos] no se pudo compartir; se descarga", e);
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000); // Safari necesita el enlace vivo un momento
  return "guardado";
}

export default function Fondos() {
  const reduce = useReducedMotion();
  const enCliente = useEnCliente();
  const [seleccion, setSeleccion] = useState<IdFondo | null>(null);
  const [estado, setEstado] = useState<Estado>("listo");
  const [todasLasFotos, setTodasLasFotos] = useState(false);
  const { acceso, reintentar } = useAcceso(); // decidido por el servidor, nunca por el celular
  const regalo = useFondoPrueba(acceso === "gratis");

  if (!enCliente) {
    return (
      <div className="flex flex-col gap-4 pt-8" aria-busy="true">
        <div className="h-10 w-2/3 animate-pulse rounded-lg bg-[var(--surface-2)]" />
        <div className="mx-auto aspect-[9/17] w-56 animate-pulse rounded-[32px] bg-[var(--surface-2)]" />
      </div>
    );
  }

  const elegido = seleccion ?? leerFondo();
  const fondo = fondoPorId(elegido);
  const hoy = hoyISO();
  // Desde un tema de la Biblia llega ?versiculo=CODIGO-cap-vers: ese versículo reemplaza al del día.
  const parametros = new URLSearchParams(window.location.search);
  const desdeTema = versiculoPorId(parametros.get("versiculo") ?? "");
  const tema = desdeTema ? buscarTema(parametros.get("tema") ?? "") : undefined;
  // Sin plan y llegando desde un tema: lo que necesita saber (es del plan) va arriba, no debajo de la foto.
  // Sin plan, el regalo (o el aviso del plan) va arriba: abajo quedaría enterrado bajo las fotos.
  const bloqueoArriba = acceso === "gratis";
  const v = desdeTema ?? versiculoDelDia(hoy);
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  const hora = ahora.toLocaleTimeString("es", { hour: "numeric", minute: "2-digit" });

  const elegir = (id: IdFondo) => {
    guardarFondo(id);
    setSeleccion(id);
    setEstado("listo");
  };

  const descargar = async () => {
    if (estado === "creando") return;
    setEstado("creando");
    try {
      const r = await guardarImagen(await crearFondo(fondo.src, parseFloat(fondo.posicion) / 100, v, false), v);
      setEstado(r === "guardado" ? "hecho" : "listo");
    } catch (e) {
      console.warn("[fondos] no se pudo crear el fondo", e);
      setEstado("error");
    }
  };

  const bloqueRegalo = (
    <FondoRegalo
      prueba={regalo.prueba}
      versiculoId={desdeTema ? desdeTema.id : `dia-${hoy}`}
      cita={v.cita}
      crearImagen={(marca) => crearFondo(fondo.src, parseFloat(fondo.posicion) / 100, v, marca)}
      guardarImagen={(blob) => guardarImagen(blob, v)}
      reintentar={regalo.reintentar}
    />
  );

  const entrar = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.07 * i, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <div>
      <header className="bloque-noche -mx-5 rounded-b-[var(--radius-noche)] px-5 pb-8 pt-8 [--accent:var(--oro-luz)] [--text-primary:var(--on-noche)] [--text-secondary:color-mix(in_oklab,var(--on-noche)_78%,transparent)]">
      <motion.h1 {...entrar(0)} className="text-3xl font-semibold leading-tight [font-family:var(--font-display)]">
        Tu versículo, <Resalta>cada vez</Resalta> que miras el celular
      </motion.h1>
      <motion.p {...entrar(1)} className="mt-2 text-base text-[var(--text-secondary)]">
        {bloqueoArriba && regalo.prueba === "usado"
          ? "Con el plan, este versículo se vuelve el fondo de tu pantalla de bloqueo."
          : "Elige una foto, descárgala y ponla como fondo de tu pantalla de bloqueo."}
      </motion.p>
      </header>

      {desdeTema && (
        <motion.div {...entrar(2)} className="mt-4 flex flex-wrap items-center justify-between gap-x-2 text-sm">
          {tema ? (
            <a href={`/app/biblia/tema/${tema.id}`} className="-ml-2 inline-flex min-h-11 items-center gap-1 px-2 font-semibold text-[var(--text-secondary)]">
              <ChevronLeft size={18} aria-hidden="true" /> {tema.nombre}
            </a>
          ) : (
            <span className="text-[var(--text-secondary)]">
              Con <strong className="font-semibold text-[var(--text-primary)]">{desdeTema.cita}</strong>
            </span>
          )}
          {/* Recarga completa a propósito: la página lee el versículo de la dirección al abrirse. */}
          <a href="/app/fondos" className="inline-flex min-h-11 items-center gap-1 font-semibold text-[var(--accent)]">
            <RotateCcw size={14} aria-hidden="true" /> Usar el versículo de hoy
          </a>
        </motion.div>
      )}

      {bloqueoArriba && (
        <motion.div {...entrar(2)} className="mt-2">
          {bloqueRegalo}
        </motion.div>
      )}

      <motion.div {...entrar(2)} className={`${desdeTema && !bloqueoArriba ? "mt-2" : "mt-6"} flex justify-center`}>
        <div className="w-56 rounded-[36px] border-[6px] border-[var(--text-primary)] bg-[var(--text-primary)] shadow-[var(--shadow-2)]">
          <PantallaBloqueo
            className="aspect-[9/17] rounded-[30px]"
            sello
            fecha={fecha}
            hora={hora}
            cita={v.cita}
            versiculo={v.texto}
            fondoSrc={fondo.src}
            fondoPosicion={fondo.posicion}
          />
        </div>
      </motion.div>

      {desdeTema && desdeTema.texto.length > 120 && (
        <motion.p {...entrar(3)} className="mx-auto mt-3 max-w-xs text-center text-sm text-[var(--text-secondary)] [font-family:var(--font-display)]">
          <span className="mb-1 block text-xs font-bold uppercase tracking-widest text-[var(--accent)] [font-family:var(--font-body)]">{desdeTema.cita} completo</span>
          «{desdeTema.texto}»
        </motion.p>
      )}

      <motion.fieldset {...entrar(3)} className="mt-6">
        <legend className="text-sm font-semibold">Elige tu foto</legend>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {(todasLasFotos || FONDOS.findIndex((x) => x.id === elegido) >= 6 ? FONDOS : FONDOS.slice(0, 6)).map((f) => {
            const sel = f.id === elegido;
            return (
              <motion.button
                key={f.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                aria-pressed={sel}
                onClick={() => elegir(f.id)}
                className={`relative aspect-[3/4] overflow-hidden rounded-2xl ${sel ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg)]" : ""}`}
              >
                <Image src={f.src} alt={f.nombre} fill sizes="120px" className="object-cover" style={{ objectPosition: f.posicion }} />
                {sel && (
                  <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full" style={{ background: "linear-gradient(180deg, var(--accent-soft), var(--accent))" }}>
                    <Check size={14} strokeWidth={3.4} color="var(--on-accent)" aria-hidden="true" />
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-[var(--glass-ink)] px-2 py-1 text-xs font-semibold text-[var(--on-photo)]">{f.nombre}</span>
              </motion.button>
            );
          })}
        </div>
        {!todasLasFotos && FONDOS.findIndex((x) => x.id === elegido) < 6 && (
          <button
            type="button"
            onClick={() => setTodasLasFotos(true)}
            className="mt-2 flex min-h-11 w-full items-center justify-center gap-1 rounded-[var(--radius-button)] text-sm font-semibold text-[var(--accent)] active:scale-[0.97]"
          >
            Ver las {FONDOS.length} fotos <ChevronDown size={18} aria-hidden="true" />
          </button>
        )}
      </motion.fieldset>

      <motion.div {...entrar(4)} className="mt-6">
        {acceso === "cargando" ? (
          <div className="h-14 w-full animate-pulse rounded-[var(--radius-button)] bg-[var(--surface-2)]" aria-busy="true" aria-label="Revisando tu plan" />
        ) : acceso === "error" ? (
          <div role="alert" className="rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
            <p className="font-semibold">No pudimos revisar tu plan</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Revisa tu conexión a internet e inténtalo otra vez.</p>
            <button type="button" onClick={reintentar} className="mt-3 min-h-11 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 text-sm font-semibold active:scale-[0.97]">
              Volver a intentar
            </button>
          </div>
        ) : acceso === "gratis" ? (
          bloqueoArriba ? null : bloqueRegalo
        ) : (
          <>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={descargar}
          disabled={estado === "creando"}
          aria-busy={estado === "creando"}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)] disabled:opacity-70"
        >
          <Download size={20} aria-hidden="true" />
          {estado === "creando" ? "Preparando tu fondo…" : desdeTema ? "Descargar mi fondo" : "Descargar mi fondo de hoy"}
        </motion.button>
        <p role="status" className="mt-3 min-h-5 text-center text-sm text-[var(--text-secondary)]">
          {estado === "hecho" && "Listo. Ábrelo en tus fotos y elige «Usar como fondo»."}
          {estado === "error" && <span className="text-[var(--error)]">No pude crear la imagen. Revisa tu conexión e inténtalo otra vez.</span>}
        </p>
          </>
        )}
      </motion.div>

      <motion.section {...entrar(5)} aria-label="Cómo ponerlo de fondo" className="relieve-crema mt-4 rounded-[var(--radius-card)] p-4">
        <h2 className="text-sm font-semibold">Cómo ponerlo de fondo</h2>
        <ol className="mt-2 flex flex-col gap-2 text-sm text-[var(--text-secondary)]">
          <li><strong className="font-semibold text-[var(--text-primary)]">iPhone:</strong> Fotos → la imagen → compartir → Usar como fondo.</li>
          <li><strong className="font-semibold text-[var(--text-primary)]">Android:</strong> Galería → la imagen → menú → Establecer como fondo.</li>
        </ol>
        {!desdeTema && !(acceso === "gratis" && regalo.prueba === "usado") && <p className="mt-3 text-xs text-[var(--text-secondary)]">Mañana hay un versículo nuevo: vuelve por tu fondo del día.</p>}
      </motion.section>
    </div>
  );
}
