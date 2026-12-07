"use client";

// Un tema ("Ansiedad", "Paz"…): 7 versículos de la RV1909 para lo que la clienta siente hoy. Cada uno se guarda con el
// corazón (sube a su cuenta como los de la Biblia), se comparte como imagen o se vuelve fondo de pantalla (del plan).

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronLeft, Heart, Lock, Share2, Smartphone } from "lucide-react";
import { alternarFavorito, leerFavoritos } from "@/lib/lectura";
import { compartirVersiculo } from "@/lib/compartir";
import { buscarTema, guardarUltimoTema, TEMAS, versiculosDeTema, type VersiculoTema } from "@/lib/temas";
import { useAcceso } from "@/lib/useAcceso";

const EnlaceVivo = motion.create(Link);

function suscribirGuardados(avisar: () => void) {
  window.addEventListener("yosoy:lectura", avisar);
  return () => window.removeEventListener("yosoy:lectura", avisar);
}
const idsGuardados = () => leerFavoritos().map((f) => f.id).join("|");

export function VersiculosTema({ id }: { id: string }) {
  const tema = buscarTema(id);
  const reduce = useReducedMotion();
  const { acceso } = useAcceso();
  // Los guardados viven en el celular (y en la cuenta, vía el Sincronizador): se releen cuando cambian.
  const ids = useSyncExternalStore(suscribirGuardados, idsGuardados, () => "");
  const guardados = new Set(ids.split("|"));
  const [verTodos, setVerTodos] = useState(false);
  const [masTemas, setMasTemas] = useState(false);
  useEffect(() => {
    if (tema) guardarUltimoTema(tema.id);
  }, [tema]);

  if (!tema) {
    return (
      <div className="pt-8">
        <h1 className="text-2xl font-semibold [font-family:var(--font-display)]">No encontramos ese tema</h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">Puede que el enlace esté incompleto. Elige uno de la lista.</p>
        <Link href="/app/biblia" className="mt-4 inline-flex min-h-11 items-center font-semibold text-[var(--accent)] underline underline-offset-4">
          Ver los temas
        </Link>
      </div>
    );
  }

  const todos = versiculosDeTema(tema.id);
  const versiculos = verTodos ? todos : todos.slice(0, 4);
  const guardadosAqui = todos.filter((v) => guardados.has(v.id)).length;
  const otros = TEMAS.filter((t) => t.id !== tema.id);
  const chips = masTemas ? otros : otros.slice(0, 5);
  const entrar = (i: number) =>
    reduce
      ? { initial: false as const }
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.06 * i, ease: [0.16, 1, 0.3, 1] as const } };

  const guardar = (v: VersiculoTema) => {
    const ahora = alternarFavorito(v);
    if (ahora && "vibrate" in navigator) navigator.vibrate?.(15);
  };

  return (
    <div>
      <header className="relative -mx-5 flex min-h-64 flex-col justify-between overflow-hidden rounded-b-[var(--radius-noche)] px-5 pb-6 pt-4">
        <Image src={tema.imagen} alt="" fill priority sizes="(max-width: 448px) 100vw, 448px" className="object-cover" style={{ objectPosition: tema.posicion }} />
        <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--glass-ink)_55%,transparent)_0%,transparent_35%,var(--glass-ink)_100%)]" />
        <Link
          href="/app/biblia"
          className="relative -ml-1 inline-flex min-h-11 w-fit items-center gap-1 rounded-full bg-[var(--glass-ink)] px-3 text-sm font-semibold text-[var(--on-photo)] backdrop-blur-sm"
        >
          <ChevronLeft size={18} aria-hidden="true" /> Biblia
        </Link>
        <div className="relative mt-16">
          <motion.p {...entrar(0)} className="text-xs font-bold uppercase tracking-widest text-[var(--on-photo)] [text-shadow:0_1px_8px_rgb(0_0_0/0.4)]">
            Para ti, hoy
          </motion.p>
          <motion.h1 {...entrar(1)} className="mt-1 text-3xl font-semibold leading-tight text-[var(--on-photo)] [font-family:var(--font-display)]">
            {tema.nombre}
          </motion.h1>
          <motion.p {...entrar(2)} className="mt-1 text-base text-[var(--on-photo)] opacity-90">
            {tema.frase} · 7 versículos
          </motion.p>
          <p role="status" aria-live="polite" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[var(--on-photo)] [text-shadow:0_1px_8px_rgb(0_0_0/0.45)]">
            <Heart size={14} fill={guardadosAqui ? "currentColor" : "none"} aria-hidden="true" />
            {guardadosAqui === 0 ? "Aún no guardas ninguno" : guardadosAqui === 1 ? "Guardaste 1 de 7" : `Guardaste ${guardadosAqui} de 7`}
          </p>
        </div>
      </header>

      <motion.p {...entrar(3)} className="mt-5 text-sm text-[var(--text-secondary)]">
        Elegidos de la Reina-Valera 1909 para este momento. Los que guardes con <Heart size={13} className="inline align-[-2px]" aria-label="el corazón" /> te esperan en <Link href="/app/yo#titulo-guardados" className="whitespace-nowrap font-semibold text-[var(--accent)] underline underline-offset-4">Yo › Guardados</Link>.
      </motion.p>

      <ol id="lista-versiculos" className="mt-4 flex flex-col gap-3" aria-label={`Versículos para ${tema.nombre.toLowerCase()}`}>
        {versiculos.map((v, i) => (
          <motion.li key={v.id} {...entrar(4 + (i % 4))}>
            <TarjetaVersiculo
              v={v}
              destacado={i === 0}
              guardado={guardados.has(v.id)}
              onGuardar={() => guardar(v)}
              conPlan={acceso === "completo"}
              tema={tema.id}
            />
          </motion.li>
        ))}
      </ol>

      {!verTodos && (
        <button
          type="button"
          onClick={() => setVerTodos(true)}
          aria-expanded={false}
          aria-controls="lista-versiculos"
          className="mt-3 flex min-h-12 w-full items-center justify-center gap-1 rounded-[var(--radius-button)] border border-[var(--borde-suave)] bg-[var(--surface)] text-sm font-semibold text-[var(--accent)] active:scale-[0.97]"
        >
          Ver los 7 versículos <ChevronDown size={18} aria-hidden="true" />
        </button>
      )}

      <p className="mt-4 text-center text-xs text-[var(--text-secondary)]">Reina-Valera 1909 · gratis para siempre</p>

      <section aria-labelledby="otros-temas" className="mt-8">
        <h2 id="otros-temas" className="text-base font-semibold">¿Hoy sientes otra cosa?</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {chips.map((t) => (
            <li key={t.id}>
              <Link
                href={`/app/biblia/tema/${t.id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--borde-suave)] bg-[var(--surface)] px-4 text-sm font-semibold active:scale-[0.97]"
              >
                {t.nombre}
              </Link>
            </li>
          ))}
          {!masTemas && (
            <li>
              <button type="button" onClick={() => setMasTemas(true)} className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-[var(--accent)] active:scale-[0.97]">
                Más temas <ChevronDown size={16} aria-hidden="true" />
              </button>
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}

function TarjetaVersiculo({
  v,
  destacado,
  guardado,
  onGuardar,
  conPlan,
  tema,
}: {
  v: VersiculoTema;
  destacado: boolean;
  guardado: boolean;
  onGuardar: () => void;
  conPlan: boolean;
  tema: string;
}) {
  const reduce = useReducedMotion();
  const destino = `/app/fondos?versiculo=${v.id}&tema=${tema}`;
  const [compartir, setCompartir] = useState<"" | "preparando" | "copiado" | "fallo">("");

  const tocarCompartir = async () => {
    if (compartir === "preparando") return;
    setCompartir("preparando");
    const r = await compartirVersiculo(v.cita, v.texto);
    setCompartir(r === "copiado" ? "copiado" : r === "fallo" ? "fallo" : "");
  };

  return (
    <article
      className={`rounded-[var(--radius-card)] p-4 ${destacado ? "shadow-[var(--shadow-2)]" : "bg-[var(--surface)] shadow-[var(--shadow-1)]"}`}
      style={
        destacado
          ? {
              border: "1.5px solid transparent",
              background:
                "linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 12%, var(--surface)), var(--surface)) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--accent) 50%, transparent), color-mix(in oklab, var(--accent) 12%, transparent) 65%) border-box",
            }
          : undefined
      }
    >
      <p className={`leading-relaxed [font-family:var(--font-display)] ${destacado ? "verso-aparece text-xl" : "text-lg"}`}>«{v.texto}»</p>
      <p className="mt-2 text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{v.cita}</p>

      <div className="mt-3 flex items-center gap-1 border-t border-[var(--borde-suave)] pt-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onGuardar}
          aria-pressed={guardado}
          aria-label={guardado ? `Quitar ${v.cita} de guardados` : `Guardar ${v.cita}`}
          className={`flex size-11 items-center justify-center rounded-full ${guardado ? "text-[var(--accent)]" : "text-[var(--text-secondary)]"}`}
        >
          {/* Al guardar, el corazón late una vez (mini hito; con movimiento reducido no se anima). */}
          <motion.span key={guardado ? "si" : "no"} initial={guardado && !reduce ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }} className="flex">
            <Heart size={20} fill={guardado ? "currentColor" : "none"} aria-hidden="true" />
          </motion.span>
        </motion.button>
        <button
          type="button"
          onClick={tocarCompartir}
          aria-busy={compartir === "preparando"}
          aria-label={`Compartir ${v.cita} como imagen`}
          className="flex size-11 items-center justify-center rounded-full text-[var(--text-secondary)] active:scale-[0.97]"
        >
          <Share2 size={20} aria-hidden="true" className={compartir === "preparando" ? "animate-pulse" : ""} />
        </button>
        {!destacado && (
          <EnlaceVivo
            href={destino}
            whileTap={{ scale: 0.97 }}
            aria-label={`Hacer mi fondo de pantalla con ${v.cita}${conPlan ? "" : " (del plan)"}`}
            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--accent)_45%,transparent)] px-4 text-sm font-semibold text-[var(--accent)]"
          >
            {conPlan ? <Smartphone size={16} aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}
            Fondo
          </EnlaceVivo>
        )}
      </div>
      {destacado && (
        <EnlaceVivo
          href={destino}
          whileTap={{ scale: 0.97 }}
          className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)]"
        >
          {conPlan ? <Smartphone size={18} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
          Hacer mi fondo de pantalla
        </EnlaceVivo>
      )}
      <p role="status" aria-live="polite" className="text-xs text-[var(--text-secondary)]">
        {compartir === "copiado" ? "Versículo copiado: pégalo donde quieras." : compartir === "fallo" ? "No pudimos compartirlo. Inténtalo otra vez." : ""}
      </p>
    </article>
  );
}
