"use client";

// BIBLIA — Reina-Valera 1909 completa, gratis para siempre. Un solo protagonista arriba: la tarjeta dorada con lo
// que conviene ahora (seguir leyendo / volver al tema / sugerencia del día). Debajo, dos partes: temas y libros.

import Link from "next/link";
import { Suspense, use, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Heart, Search, Sparkles } from "lucide-react";
import { BookOpenText } from "@phosphor-icons/react";
import { TemasHoy, suscribirMemoria } from "@/components/app/TemasHoy";
import { HistoriasBiblia } from "@/components/app/HistoriasBiblia";
import { LimiteError } from "@/components/app/LimiteError";
import { CifraAnimada } from "@/components/landing/CifraAnimada";
import { guardadosPorTema, leerUltimoTema, TEMAS, temaSugerido } from "@/lib/temas";
import { cargarIndice, leerUltimaLectura } from "@/lib/biblia";
import { leerFavoritos } from "@/lib/lectura";
import { useEnCliente } from "@/lib/useEnCliente";

const EnlaceVivo = motion.create(Link);

export default function Biblia() {
  const enCliente = useEnCliente();
  return (
    <div>
      <header className="bloque-noche -mx-5 rounded-b-[var(--radius-noche)] px-5 pb-24 pt-8 [--accent:var(--oro-luz)] [--text-primary:var(--on-noche)] [--text-secondary:color-mix(in_oklab,var(--on-noche)_78%,transparent)]">
        <h1 className="text-2xl font-semibold leading-tight [font-family:var(--font-display)]">Biblia</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Reina-Valera 1909 · los 66 libros, gratis siempre</p>
      </header>
      {enCliente ? <TarjetaContinuar /> : <div className="relative z-10 -mt-16 h-44 animate-pulse rounded-[var(--radius-bloque)] bg-[var(--surface-2)]" aria-busy="true" />}
      <HistoriasBiblia />
      <TemasHoy />
      <section aria-labelledby="libros-titulo" className="mt-10">
        <h2 id="libros-titulo" className="text-xl font-semibold leading-tight [font-family:var(--font-display)]">
          Leer por libro
        </h2>
        <LimiteError titulo="No pudimos abrir la lista de libros">
          {enCliente ? (
            <Suspense fallback={<Esqueleto />}>
              <Indice />
            </Suspense>
          ) : (
            <Esqueleto />
          )}
        </LimiteError>
      </section>
    </div>
  );
}

// ── La tarjeta dorada: UNA sola acción de "continuar" según la memoria del celular ──
const instantanea = () => JSON.stringify({ l: leerUltimaLectura(), t: leerUltimoTema()?.id ?? null, f: leerFavoritos().map((f) => f.id) });

function TarjetaContinuar() {
  const reduce = useReducedMotion();
  const crudo = useSyncExternalStore(suscribirMemoria, instantanea, () => "{}");
  const { l: lectura, t: idTema, f: favs = [] } = JSON.parse(crudo) as { l?: { codigo: string; nombre: string; capitulo: number } | null; t?: string | null; f?: string[] };
  const tema = TEMAS.find((x) => x.id === idTema);
  const sugerido = temaSugerido(new Date().getHours());
  const guardados = tema ? guardadosPorTema(new Set(favs))[tema.id] : 0;

  const caso = lectura
    ? {
        etiqueta: "Seguir leyendo",
        icono: <BookOpenText size={16} weight="fill" aria-hidden="true" />,
        titulo: `${lectura.nombre} ${lectura.capitulo}`,
        detalle: <>Vuelve justo donde lo dejaste.</>,
        href: `/app/biblia/${lectura.codigo}/${lectura.capitulo}`,
        boton: "Seguir leyendo",
      }
    : tema
      ? {
          etiqueta: "Volver a",
          icono: <Heart size={14} fill="currentColor" aria-hidden="true" />,
          titulo: tema.nombre,
          detalle: guardados ? (
            <>
              Guardaste <strong className="font-bold"><CifraAnimada valor={String(guardados)} duracion={0.7} /> de 7</strong> versículos.
            </>
          ) : (
            <>{tema.frase}: 7 versículos para ti.</>
          ),
          href: `/app/biblia/tema/${tema.id}`,
          boton: "Ver mis versículos",
        }
      : {
          etiqueta: "Para hoy",
          icono: <Sparkles size={14} aria-hidden="true" />,
          titulo: sugerido.nombre,
          detalle: <>{sugerido.frase} · 7 versículos, 2 minutos.</>,
          href: `/app/biblia/tema/${sugerido.id}`,
          boton: "Empezar",
        };

  return (
    <motion.section
      aria-label={caso.etiqueta}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 170, damping: 24 }}
      className="bloque-oro relative z-10 -mt-16 overflow-hidden rounded-[var(--radius-bloque)] p-5 [--text-secondary:var(--text-primary)]"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--on-noche)_45%,transparent),transparent_70%)]" />
      <p className="relative flex items-center gap-1 text-xs font-bold uppercase tracking-widest">
        {caso.icono} {caso.etiqueta}
      </p>
      <p className="relative mt-1 text-xl font-semibold leading-tight [font-family:var(--font-display)]">{caso.titulo}</p>
      <p className="relative mt-1 text-sm text-balance">{caso.detalle}</p>
      <EnlaceVivo
        href={caso.href}
        whileTap={{ scale: 0.97 }}
        className="relieve-choc relative mt-4 flex h-12 items-center justify-center rounded-[var(--radius-button)] text-base font-semibold"
      >
        {caso.boton}
      </EnlaceVivo>
    </motion.section>
  );
}

function Esqueleto() {
  return (
    <div className="mt-4 flex flex-col gap-3" aria-busy="true">
      <div className="h-12 animate-pulse rounded-[var(--radius-button)] bg-[var(--surface-2)]" />
      <div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
    </div>
  );
}

const SIN_ACENTOS = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function Indice() {
  const libros = use(cargarIndice());
  const [testamento, setTestamento] = useState<"AT" | "NT">("NT");
  const [busqueda, setBusqueda] = useState("");

  const q = SIN_ACENTOS(busqueda.trim());
  const visibles = q ? libros.filter((l) => SIN_ACENTOS(l.nombre).includes(q)) : libros.filter((l) => l.testamento === testamento);
  // Buscar también por lo que siente: "ansie" ofrece el tema Ansiedad.
  const temas = q.length >= 3 ? TEMAS.filter((t) => SIN_ACENTOS(t.nombre).includes(q)) : [];

  return (
    <>
      <label className="relative mt-4 block">
        <span className="sr-only">Buscar un libro o un tema</span>
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" aria-hidden="true" />
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar un libro (ej. Juan)"
          className="h-12 w-full rounded-[var(--radius-button)] border border-transparent bg-[var(--crema-bajo)] pl-12 pr-4 text-base shadow-[inset_0_2px_4px_rgb(120_70_30/0.12)] outline-none focus-visible:border-[var(--accent)]"
        />
      </label>

      {temas.length > 0 && (
        <ul aria-label="Temas que coinciden" className="mt-3 flex flex-wrap gap-2">
          {temas.map((t) => (
            <li key={t.id}>
              <Link href={`/app/biblia/tema/${t.id}`} className="inline-flex min-h-11 items-center gap-1 rounded-full bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] px-4 text-sm font-semibold text-[var(--accent)]">
                <Heart size={14} aria-hidden="true" /> Tema: {t.nombre}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!q && (
        <div role="tablist" aria-label="Testamento" className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-2)] p-1">
          {(["AT", "NT"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={testamento === t}
              onClick={() => setTestamento(t)}
              className="relative min-h-11 rounded-full text-sm font-semibold"
            >
              {testamento === t && (
                <motion.span layoutId="testamento" className="absolute inset-0 rounded-full bg-[var(--surface)] shadow-[var(--shadow-1)]" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
              )}
              <span className="relative">{t === "AT" ? "Antiguo Testamento" : "Nuevo Testamento"}</span>
            </button>
          ))}
        </div>
      )}

      {visibles.length === 0 ? (
        <p role="status" className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          {temas.length ? "Ningún libro se llama así, pero arriba tienes el tema." : `No encontré un libro con «${busqueda}». Prueba con otra parte del nombre.`}
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {visibles.map((l) => (
            <li key={l.codigo}>
              <Link
                href={`/app/biblia/${l.codigo}`}
                className="flex min-h-14 flex-col justify-center rounded-[var(--radius-button)] bg-[var(--surface)] px-4 py-2 shadow-[var(--shadow-1)] active:scale-[0.97]"
              >
                <span className="text-sm font-semibold leading-tight">{l.nombre}</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {l.capitulos} {l.capitulos === 1 ? "capítulo" : "capítulos"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
