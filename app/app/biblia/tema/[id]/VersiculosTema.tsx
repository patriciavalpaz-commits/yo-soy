"use client";

// Un tema ("Ansiedad", "Paz"…): 7 versículos de la RV1909 para lo que la clienta siente hoy. Cada uno se guarda con el
// corazón (sube a su cuenta como los de la Biblia), se comparte como imagen o se vuelve fondo de pantalla: el primero
// es de regalo para quien no tiene plan; después, es del plan. El botón dice cuál de los tres casos aplica.

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, Gift, Heart, Lock, Share2, Smartphone } from "lucide-react";
import { BotonVerMas } from "@/components/app/BotonVerMas";
import { useFondoPrueba } from "@/components/app/FondoRegalo";
import { alternarFavorito, leerFavoritos } from "@/lib/lectura";
import { compartirVersiculo } from "@/lib/compartir";
import { useAcceso } from "@/lib/useAcceso";
import { partirConGlosario } from "@/lib/glosario";
import { buscarTema, guardadosPorTema, guardarUltimoTema, TEMAS, versiculosDeTema, type VersiculoTema } from "@/lib/temas";

const EnlaceVivo = motion.create(Link);

function suscribirGuardados(avisar: () => void) {
  window.addEventListener("yosoy:lectura", avisar);
  return () => window.removeEventListener("yosoy:lectura", avisar);
}
const idsGuardados = () => leerFavoritos().map((f) => f.id).join("|");
function suscribirHash(avisar: () => void) {
  window.addEventListener("hashchange", avisar);
  return () => window.removeEventListener("hashchange", avisar);
}

type ModoFondo = "regalo" | "plan" | "bloqueado";

export function VersiculosTema({ id }: { id: string }) {
  const tema = buscarTema(id);
  const reduce = useReducedMotion();
  // Los guardados viven en el celular (y en la cuenta, vía el Sincronizador): se releen cuando cambian.
  const ids = useSyncExternalStore(suscribirGuardados, idsGuardados, () => "");
  const guardados = new Set(ids.split("|"));
  // Al volver de Fondos llega #v-<id>: si ese versículo estaba escondido, la lista se abre sola.
  const hash = useSyncExternalStore(suscribirHash, () => window.location.hash, () => "");
  const [verTodos, setVerTodos] = useState(false);
  const [masTemas, setMasTemas] = useState(false);
  const [quitado, setQuitado] = useState<VersiculoTema | null>(null);
  const reloj = useRef<number | undefined>(undefined);
  const { acceso } = useAcceso();
  const { prueba } = useFondoPrueba(acceso === "gratis");
  const modo: ModoFondo = acceso === "gratis" ? (prueba === "disponible" ? "regalo" : prueba === "usado" ? "bloqueado" : "plan") : "plan";

  useEffect(() => {
    if (tema) guardarUltimoTema(tema.id);
  }, [tema]);
  useEffect(() => {
    if (!hash.startsWith("#v-")) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, [hash, reduce]);
  useEffect(() => () => window.clearTimeout(reloj.current), []);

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
  const indiceHash = todos.findIndex((v) => `#v-${v.id}` === hash);
  const abiertos = verTodos || indiceHash >= 4;
  const versiculos = abiertos ? todos : todos.slice(0, 4);
  const guardadosAqui = todos.filter((v) => guardados.has(v.id)).length;
  const porTema = guardadosPorTema(guardados);
  const otros = TEMAS.filter((t) => t.id !== tema.id);
  const chips = masTemas ? otros : otros.slice(0, 5);
  const entrar = (i: number) =>
    reduce
      ? { initial: false as const }
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.06 * i, ease: [0.16, 1, 0.3, 1] as const } };

  const guardar = (v: VersiculoTema) => {
    const ahora = alternarFavorito(v);
    window.clearTimeout(reloj.current);
    if (ahora) {
      setQuitado(null);
      if ("vibrate" in navigator) navigator.vibrate?.(15);
    } else {
      // Quitar es reversible: 5 segundos para deshacer, sin confirmación.
      setQuitado(v);
      reloj.current = window.setTimeout(() => setQuitado(null), 5000);
    }
  };
  const deshacer = () => {
    if (!quitado) return;
    alternarFavorito(quitado);
    window.clearTimeout(reloj.current);
    setQuitado(null);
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
          <motion.p {...entrar(2)} className="mt-1 text-sm text-[var(--on-photo)] opacity-90">
            {tema.frase} · 7 versículos
          </motion.p>
          <p role="status" aria-live="polite" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[var(--on-photo)] [text-shadow:0_1px_8px_rgb(0_0_0/0.45)]">
            <Heart size={14} fill={guardadosAqui ? "currentColor" : "none"} aria-hidden="true" />
            {guardadosAqui === 0 ? "Aún no guardas ninguno" : `Guardaste ${guardadosAqui} de 7`}
          </p>
        </div>
      </header>

      <motion.p {...entrar(3)} className="mt-5 text-sm text-[var(--text-secondary)]">
        Guarda con <Heart size={13} className="inline align-[-2px]" aria-label="el corazón" /> y los encuentras en{" "}
        <Link href="/app/yo#titulo-guardados" className="whitespace-nowrap font-semibold text-[var(--accent)] underline underline-offset-4">
          Yo › Guardados
        </Link>
      </motion.p>

      <ol id="lista-versiculos" className="mt-4 flex flex-col gap-3" aria-label={`Versículos para ${tema.nombre.toLowerCase()}`}>
        {versiculos.map((v, i) => (
          <motion.li key={v.id} id={`v-${v.id}`} className="scroll-mt-6" {...entrar(4 + (i % 4))}>
            <TarjetaVersiculo v={v} destacado={i === 0} guardado={guardados.has(v.id)} onGuardar={() => guardar(v)} tema={tema.id} modo={modo} />
          </motion.li>
        ))}
      </ol>

      {!abiertos && (
        <BotonVerMas onClick={() => setVerTodos(true)} controla="lista-versiculos" className="mt-3">
          Ver los 7 versículos
        </BotonVerMas>
      )}

      <section aria-labelledby="otros-temas" className="mt-8 rounded-[var(--radius-card)] bg-[var(--crema-bajo)] p-4 shadow-[inset_0_2px_4px_rgb(120_70_30/0.12)]">
        <h2 id="otros-temas" className="text-base font-semibold">¿Hoy sientes otra cosa?</h2>
        <ul id="otros-temas-lista" className="mt-3 flex flex-wrap gap-2">
          {chips.map((t) => (
            <li key={t.id}>
              <Link
                href={`/app/biblia/tema/${t.id}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--borde-suave)] bg-[var(--surface)] py-1 pl-1 pr-4 text-sm font-semibold active:scale-[0.97]"
              >
                <span className="relative size-8 shrink-0 overflow-hidden rounded-full">
                  <Image src={t.imagen} alt="" fill sizes="32px" className="object-cover" style={{ objectPosition: t.posicion }} />
                </span>
                {t.nombre}
                {porTema[t.id] > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-xs text-[var(--accent)]" aria-label={`${porTema[t.id]} guardados`}>
                    <Heart size={11} fill="currentColor" aria-hidden="true" />
                    {porTema[t.id]}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <BotonVerMas abierto={masTemas} onClick={() => setMasTemas((m) => !m)} controla="otros-temas-lista" className="mt-3">
          {masTemas ? "Ver menos temas" : `Ver los ${otros.length} temas`}
        </BotonVerMas>
      </section>

      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-5">
        <AnimatePresence>
          {quitado && (
            <motion.div
              role="status"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex min-h-12 w-full max-w-md items-center justify-between gap-3 rounded-[var(--radius-button)] bg-[var(--text-primary)] py-1 pl-4 pr-1 text-sm text-[var(--surface)] shadow-[var(--shadow-2)]"
            >
              <span>Quitaste {quitado.cita}</span>
              <button type="button" onClick={deshacer} className="min-h-11 rounded-full px-4 font-semibold text-[var(--oro-luz)] active:scale-[0.97]">
                Deshacer
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const BOTON_FONDO: Record<ModoFondo, { icono: typeof Gift; largo: string; corto: string }> = {
  regalo: { icono: Gift, largo: "Hacer mi fondo de regalo", corto: "Fondo" },
  plan: { icono: Smartphone, largo: "Hacer mi fondo de pantalla", corto: "Fondo" },
  bloqueado: { icono: Lock, largo: "Hacer mi fondo · con el plan", corto: "Fondo" },
};

function TarjetaVersiculo({
  v,
  destacado,
  guardado,
  onGuardar,
  tema,
  modo,
}: {
  v: VersiculoTema;
  destacado: boolean;
  guardado: boolean;
  onGuardar: () => void;
  tema: string;
  modo: ModoFondo;
}) {
  const reduce = useReducedMotion();
  const destino = `/app/fondos?versiculo=${v.id}&tema=${tema}`;
  const [compartir, setCompartir] = useState<"" | "preparando" | "copiado" | "fallo">("");
  // Palabra antigua tocada: su significado aparece debajo del versículo (otra vez la misma, se cierra).
  const [palabra, setPalabra] = useState<{ texto: string; significado: string } | null>(null);
  const trozos = partirConGlosario(`«${v.texto}»`);
  const hayAntiguas = trozos.some((t) => t.significado);
  const alternarPalabra = (texto: string, significado: string) => setPalabra((p) => (p?.texto === texto ? null : { texto, significado }));
  const { icono: Icono, largo, corto } = BOTON_FONDO[modo];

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
      <p className={`text-lg leading-relaxed [font-family:var(--font-display)] ${destacado ? "verso-aparece" : ""}`}>
        {trozos.map((t, i) =>
          t.significado ? (
            // Un <span> con rol de botón (y no un <button>) para que una frase como "hacimiento de gracias" pueda
            // partirse entre líneas como el resto del texto; la puntuación pegada no se separa porque no hay espacio.
            <span key={i}>
              <span
                role="button"
                tabIndex={0}
                onClick={() => alternarPalabra(t.texto, t.significado!)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    alternarPalabra(t.texto, t.significado!);
                  }
                }}
                aria-expanded={palabra?.texto === t.texto}
                aria-label={`${t.texto}: ver qué significa`}
                className={`cursor-pointer rounded-sm underline decoration-dotted decoration-2 underline-offset-[5px] [box-decoration-break:clone] focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${palabra?.texto === t.texto ? "bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] decoration-[var(--accent)]" : "decoration-[color-mix(in_oklab,var(--accent)_55%,transparent)]"}`}
              >
                {t.texto}
              </span>
              {t.cola}
            </span>
          ) : (
            <span key={i}>{t.texto}</span>
          ),
        )}
      </p>
      <AnimatePresence initial={false}>
        {palabra && (
          <motion.p
            role="status"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <span className="mt-2 block rounded-[var(--radius-button)] bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] px-3 py-2 text-sm">
              <strong className="font-semibold">«{palabra.texto}»</strong> quiere decir <strong className="font-semibold text-[var(--accent)]">{palabra.significado}</strong>.
            </span>
          </motion.p>
        )}
      </AnimatePresence>
      {destacado && hayAntiguas && !palabra && (
        <p className="mt-2 text-xs text-[var(--text-secondary)]">Toca las palabras subrayadas y te decimos qué significan hoy.</p>
      )}
      <p className="mt-2 text-xs font-bold uppercase tracking-widest text-[var(--accent)]">{v.cita}</p>

      <div className="mt-3 flex items-center gap-1 border-t border-[var(--borde-suave)] pt-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onGuardar}
          aria-pressed={guardado}
          aria-label={guardado ? `Quitar ${v.cita} de guardados` : `Guardar ${v.cita}`}
          className={`-ml-3 flex size-11 items-center justify-center rounded-full ${guardado ? "text-[var(--accent)]" : "text-[var(--text-secondary)]"}`}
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
            aria-label={`${largo} con ${v.cita}`}
            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--accent)_45%,transparent)] px-4 text-sm font-semibold text-[var(--accent)]"
          >
            <Icono size={16} aria-hidden="true" />
            {corto}
          </EnlaceVivo>
        )}
      </div>
      {destacado && (
        <EnlaceVivo
          href={destino}
          whileTap={{ scale: 0.97 }}
          className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)]"
        >
          <Icono size={18} aria-hidden="true" />
          {largo}
        </EnlaceVivo>
      )}
      <p role="status" aria-live="polite" className="text-xs text-[var(--text-secondary)]">
        {compartir === "copiado" ? "Versículo copiado: pégalo donde quieras." : compartir === "fallo" ? "No pudimos compartirlo. Revisa tu conexión e inténtalo otra vez." : ""}
      </p>
    </article>
  );
}
