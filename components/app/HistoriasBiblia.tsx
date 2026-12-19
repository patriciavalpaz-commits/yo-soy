"use client";

// "Historias de la Biblia" en la pantalla Biblia: carril horizontal de portadas 4:5 (mismo lenguaje que los temas).
// Las publicadas se abren; las que vienen se ven atenuadas con su fecha ("Llega el 22 dic") y NO son tocables
// (regla 11: nada parece interactivo sin serlo). La leída lleva el sello "Leída".

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Amphora, BookOpen, CalendarClock, Check, Crown, Fish, Flame, FlameKindling, HandHeart, Lock, MoonStar, Rainbow, ShieldCheck, Waves, Wheat } from "lucide-react";
import { useAcceso } from "@/lib/useAcceso";
import { MoonStars } from "@phosphor-icons/react";
import { CLASE_FOTO_TILE, FotoTile, SelloTile } from "@/components/app/FotoTile";
import { suscribirMemoria } from "@/components/app/TemasHoy";
import { fechaCorta, HISTORIAS, leerAvances, leerHistoriasLeidas, PROXIMAS } from "@/lib/historias";

const EnlaceVivo = motion.create(Link);
const hoyISO = () => new Date().toLocaleDateString("en-CA");

export function HistoriasBiblia() {
  const reduce = useReducedMotion();
  const leidas = useSyncExternalStore(suscribirMemoria, () => leerHistoriasLeidas().join("|"), () => "");
  const hoy = useSyncExternalStore(suscribirMemoria, hoyISO, () => "");
  const empezadas = useSyncExternalStore(
    suscribirMemoria,
    () => Object.entries(leerAvances()).filter(([, v]) => v > 0.08).map(([k]) => k).join("|"),
    () => "",
  );
  const { acceso } = useAcceso();
  // La más reciente primero: es la que la clienta viene a buscar esta semana.
  const publicadas = HISTORIAS.filter((h) => !hoy || h.publica <= hoy).sort((a, b) => b.publica.localeCompare(a.publica));
  // "Nueva" solo en la más reciente; "Plan" en las que no son gratis para quien no tiene plan.
  const masReciente = publicadas.reduce<string | undefined>((a, h) => (!a || h.publica > (HISTORIAS.find((x) => x.id === a)?.publica ?? "") ? h.id : a), undefined);
  const proximas = [
    ...HISTORIAS.filter((h) => hoy && h.publica > hoy).map((h) => ({ titulo: h.titulo, para: h.para, publica: h.publica, motivo: h.motivo })),
    ...PROXIMAS,
  ];
  const entrar = (i: number) =>
    ({ initial: { opacity: 0, y: reduce ? 0 : 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: reduce ? 0.2 : 0.3, delay: reduce ? 0 : 0.06 * i, ease: [0.16, 1, 0.3, 1] as const } });

  return (
    <section aria-labelledby="historias-titulo" className="mt-8">
      <h2 id="historias-titulo" className="text-xl font-semibold leading-tight [font-family:var(--font-display)]">
        Historias de la Biblia
      </h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        {proximas.length > 0 ? "Una historia nueva cada semana" : `${publicadas.length} historias para tu corazón`} · 5 minutos
      </p>

      <ul className="-mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none]">
        {publicadas.map((h, i) => {
          const leida = leidas.split("|").includes(h.id);
          const empezada = !leida && empezadas.split("|").includes(h.id);
          return (
            <motion.li key={h.id} {...entrar(i)} className="w-[46%] shrink-0 snap-start">
              <EnlaceVivo
                href={`/app/biblia/historias/${h.id}`}
                whileTap={{ scale: 0.97 }}
                aria-label={`${h.titulo}: ${h.para} · ${h.minutos} minutos${leida ? " · ya la leíste" : empezada ? " · seguir leyendo" : ""}`}
                className={CLASE_FOTO_TILE}
              >
                <FotoTile
                  src={h.portada}
                  posicion={h.posicionPortada}
                  nombre={h.titulo}
                  sizes="(max-width: 448px) 46vw, 200px"
                  arriba={
                    leida ? (
                      <SelloTile>
                        <Check size={10} strokeWidth={3} /> Leída
                      </SelloTile>
                    ) : empezada ? (
                      <SelloTile rotado>
                        <BookOpen size={10} strokeWidth={3} /> Seguir
                      </SelloTile>
                    ) : !h.gratis && acceso === "gratis" ? (
                      <SelloTile>
                        <Lock size={10} strokeWidth={3} /> Plan
                      </SelloTile>
                    ) : h.id === masReciente ? (
                      <SelloTile rotado>Nueva</SelloTile>
                    ) : undefined
                  }
                />
              </EnlaceVivo>
              <p className="mt-2 text-[13px] leading-snug text-[var(--text-secondary)]">{h.para}</p>
            </motion.li>
          );
        })}
        {proximas.map((p, i) => (
          <motion.li key={p.titulo} {...entrar(publicadas.length + i)} className="w-[46%] shrink-0 snap-start" aria-label={`${p.titulo}: llega el ${fechaCorta(p.publica)}`}>
            <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-2)] p-3 shadow-[inset_0_1px_4px_rgb(60_35_15/0.14)]">
              {p.motivo && (
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-[var(--accent)] opacity-[0.16]">
                  {p.motivo === "suenos" ? (
                    <MoonStars size={88} weight="light" />
                  ) : p.motivo === "trigo" ? (
                    <Wheat size={88} strokeWidth={1.25} />
                  ) : p.motivo === "corona" ? (
                    <Crown size={88} strokeWidth={1.25} />
                  ) : p.motivo === "escudo" ? (
                    <ShieldCheck size={88} strokeWidth={1.25} />
                  ) : p.motivo === "pez" ? (
                    <Fish size={88} strokeWidth={1.25} />
                  ) : p.motivo === "manos" ? (
                    <HandHeart size={88} strokeWidth={1.25} />
                  ) : p.motivo === "llama" ? (
                    <Flame size={88} strokeWidth={1.25} />
                  ) : p.motivo === "arcoiris" ? (
                    <Rainbow size={88} strokeWidth={1.25} />
                  ) : p.motivo === "antorcha" ? (
                    <FlameKindling size={88} strokeWidth={1.25} />
                  ) : p.motivo === "cantaro" ? (
                    <Amphora size={88} strokeWidth={1.25} />
                  ) : p.motivo === "estrellas" ? (
                    <MoonStar size={88} strokeWidth={1.25} />
                  ) : (
                    <Waves size={88} strokeWidth={1.25} />
                  )}
                </span>
              )}
              <span className="relative inline-flex w-fit items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <CalendarClock size={12} aria-hidden="true" /> Llega el {fechaCorta(p.publica)}
              </span>
              <span className="relative text-base font-semibold leading-tight text-[var(--text-secondary)] [font-family:var(--font-display)]">{p.titulo}</span>
            </div>
            <p className="mt-2 text-[13px] leading-snug text-[var(--text-secondary)]">{p.para}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
