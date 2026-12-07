"use client";

// Texto de un capítulo con lectura cómoda: tamaño de letra y modo (claro · sepia · noche), y al tocar un
// versículo: guardarlo, copiarlo o compartirlo (patrón de lector bíblico — referencia Bible Path, a nuestra manera).
// Las palabras antiguas van subrayadas con puntos; al tocar el versículo, su significado aparece en la barra de abajo
// (no son botones propios: el versículo entero ya es el botón, y un botón dentro de otro confunde al lector de pantalla).

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Copy, Heart, Share2, Type, X } from "lucide-react";
import { alternarFavorito, guardarPreferencias, leerFavoritos, leerPreferencias, TAMANOS, type Modo, type Tamano } from "@/lib/lectura";
import { compartirVersiculo } from "@/lib/compartir";
import { partirConGlosario } from "@/lib/glosario";

const MODOS: Record<Modo, { etiqueta: string; caja: string; texto: string }> = {
  claro: { etiqueta: "Claro", caja: "bg-[var(--surface)]", texto: "text-[var(--text-primary)]" },
  sepia: { etiqueta: "Sepia", caja: "bg-[var(--surface-2)]", texto: "text-[var(--text-primary)]" },
  noche: { etiqueta: "Noche", caja: "bg-[var(--text-primary)]", texto: "text-[var(--on-photo)]" },
};
const ETIQUETA_TAMANO: Record<Tamano, string> = { normal: "A", grande: "A+", "muy-grande": "A++" };

/** Lo que significan hoy las palabras antiguas del versículo elegido (sin repetir), arriba de las acciones. */
function Significados({ texto }: { texto: string }) {
  const vistos = new Set<string>();
  const lista = partirConGlosario(texto).filter((t) => {
    const clave = t.texto.toLowerCase();
    if (!t.significado || vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
  if (lista.length === 0) return null;
  return (
    <ul aria-label="Palabras antiguas de este versículo" className="mb-1 flex max-h-32 flex-col gap-1 overflow-y-auto border-b border-[color-mix(in_oklab,var(--on-photo)_18%,transparent)] px-2 pb-2 pt-1 text-sm">
      {lista.map((t) => (
        <li key={t.texto}>
          <strong className="font-semibold text-[var(--on-photo-accent)]">«{t.texto}»</strong> quiere decir {t.significado}.
        </li>
      ))}
    </ul>
  );
}

export function TextoCapitulo({ codigo, nombre, capitulo, versiculos }: { codigo: string; nombre: string; capitulo: number; versiculos: string[] }) {
  const reduce = useReducedMotion();
  const [pref, setPref] = useState(leerPreferencias);
  const [favoritos, setFavoritos] = useState(() => new Set(leerFavoritos().map((f) => f.id)));
  const [elegido, setElegido] = useState<number | null>(null);
  const [ajustes, setAjustes] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 2200);
    return () => clearTimeout(t);
  }, [aviso]);

  // La barra de acciones (con los significados) tapa el fondo de la pantalla: si el versículo elegido quedó
  // debajo, se sube lo justo para que se lea completo.
  useEffect(() => {
    if (elegido === null) return;
    const el = document.querySelector<HTMLElement>(`[data-versiculo="${elegido}"]`);
    const barra = document.querySelector<HTMLElement>("[data-barra-versiculo]");
    if (!el || !barra) return;
    const tapado = el.getBoundingClientRect().bottom - (barra.getBoundingClientRect().top - 32);
    if (tapado > 0) window.scrollBy({ top: tapado, behavior: reduce ? "auto" : "smooth" });
  }, [elegido, reduce]);

  const cambiar = (p: Partial<typeof pref>) => {
    const nueva = { ...pref, ...p };
    setPref(nueva);
    guardarPreferencias(nueva);
  };

  const idDe = (v: number) => `${codigo}-${capitulo}-${v}`;
  const citaDe = (v: number) => `${nombre} ${capitulo}:${v}`;
  const textoCompartir = (v: number) => `«${versiculos[v - 1]}» ${citaDe(v)} (Reina-Valera 1909) — desde Yo Soy`;

  const guardar = (v: number) => {
    const ahora = alternarFavorito({ id: idDe(v), codigo, capitulo, versiculo: v, cita: citaDe(v), texto: versiculos[v - 1] });
    setFavoritos(new Set(leerFavoritos().map((f) => f.id)));
    setAviso(ahora ? "Guardado en tus versículos (en Yo)" : "Quitado de tus versículos");
  };
  const copiar = async (v: number) => {
    try {
      await navigator.clipboard.writeText(textoCompartir(v));
      setAviso("Versículo copiado");
    } catch (e) {
      console.warn("[biblia] no se pudo copiar", e);
      setAviso("No pudimos copiarlo. Mantén presionado el texto para copiarlo.");
    }
  };
  const compartir = async (v: number) => {
    const r = await compartirVersiculo(citaDe(v), versiculos[v - 1]);
    if (r === "copiado") setAviso("Versículo copiado");
    else if (r === "fallo") setAviso("No pudimos compartirlo. Inténtalo otra vez.");
  };

  const modo = MODOS[pref.modo];
  return (
    <>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => setAjustes((a) => !a)}
          aria-expanded={ajustes}
          className="flex min-h-11 items-center gap-2 rounded-full bg-[var(--surface)] px-4 text-sm font-semibold shadow-[var(--shadow-1)]"
        >
          <Type size={18} aria-hidden="true" /> Letra y modo
        </button>
      </div>

      <AnimatePresence initial={false}>
        {ajustes && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
              <p className="text-sm font-semibold">Tamaño de letra</p>
              <div role="radiogroup" aria-label="Tamaño de letra" className="mt-2 grid grid-cols-3 gap-2">
                {(Object.keys(ETIQUETA_TAMANO) as Tamano[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={pref.tamano === t}
                    onClick={() => cambiar({ tamano: t })}
                    className={`min-h-11 rounded-[var(--radius-button)] font-semibold [font-family:var(--font-display)] ${
                      pref.tamano === t ? "border-2 border-[var(--accent)] text-[var(--accent)]" : "border border-[color-mix(in_oklab,var(--text-primary)_12%,transparent)]"
                    }`}
                  >
                    {ETIQUETA_TAMANO[t]}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-sm font-semibold">Modo de lectura</p>
              <div role="radiogroup" aria-label="Modo de lectura" className="mt-2 grid grid-cols-3 gap-2">
                {(Object.keys(MODOS) as Modo[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={pref.modo === m}
                    onClick={() => cambiar({ modo: m })}
                    className={`min-h-11 rounded-[var(--radius-button)] text-sm font-semibold ${MODOS[m].caja} ${MODOS[m].texto} ${
                      pref.modo === m ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface)]" : "border border-[color-mix(in_oklab,var(--text-primary)_12%,transparent)]"
                    }`}
                  >
                    {MODOS[m].etiqueta}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`mt-4 rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-1)] transition-colors duration-300 ${modo.caja} ${modo.texto}`}>
        <p className={`${TAMANOS[pref.tamano]} leading-[1.75] [font-family:var(--font-display)]`}>
          {versiculos.map((t, i) => {
            const v = i + 1;
            if (!t) return null;
            const sel = elegido === v;
            const fav = favoritos.has(idDe(v));
            return (
              <span
                key={v}
                data-versiculo={v}
                role="button"
                tabIndex={0}
                aria-pressed={sel}
                aria-label={`Versículo ${v}${fav ? ", guardado" : ""}`}
                onClick={() => setElegido(sel ? null : v)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setElegido(sel ? null : v);
                  }
                }}
                className={`cursor-pointer rounded decoration-[var(--accent)] decoration-2 underline-offset-4 ${sel ? "underline" : ""} ${
                  fav ? "bg-[color-mix(in_oklab,var(--accent-2)_22%,transparent)]" : ""
                }`}
              >
                <sup className={`mr-1 align-super text-xs font-bold [font-family:var(--font-body)] ${pref.modo === "noche" ? "text-[var(--on-photo-accent)]" : "text-[var(--accent)]"}`}>
                  {v}
                </sup>
                {partirConGlosario(t).map((tr, j) =>
                  tr.significado ? (
                    <span key={j}>
                      <span className="underline decoration-dotted decoration-2 underline-offset-[5px] [text-decoration-color:color-mix(in_oklab,currentColor_45%,transparent)]">{tr.texto}</span>
                      {tr.cola}
                    </span>
                  ) : (
                    tr.texto
                  ),
                )}{" "}
              </span>
            );
          })}
        </p>
        <p className={`mt-4 text-xs font-semibold ${pref.modo === "noche" ? "text-[var(--on-photo-accent)]" : "text-[var(--text-secondary)]"}`}>
          Reina-Valera 1909 · dominio público · toca un versículo para guardarlo o para ver qué significan las palabras subrayadas
        </p>
      </div>

      <AnimatePresence>
        {elegido !== null && (
          <motion.div
            role="toolbar"
            data-barra-versiculo
            aria-label={`Acciones para ${citaDe(elegido)}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md rounded-[var(--radius-card)] bg-[var(--text-primary)] p-2 text-[var(--on-photo)] shadow-[var(--shadow-2)]"
          >
            <Significados texto={versiculos[elegido - 1]} />
            <div className="flex items-center gap-1">
            <span className="min-w-0 flex-1 truncate px-2 text-sm font-semibold">{citaDe(elegido)}</span>
            <button type="button" onClick={() => guardar(elegido)} aria-label={favoritos.has(idDe(elegido)) ? "Quitar de guardados" : "Guardar versículo"} className="flex size-11 items-center justify-center">
              <Heart size={20} fill={favoritos.has(idDe(elegido)) ? "currentColor" : "none"} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => copiar(elegido)} aria-label="Copiar versículo" className="flex size-11 items-center justify-center">
              <Copy size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => compartir(elegido)} aria-label="Compartir versículo" className="flex size-11 items-center justify-center">
              <Share2 size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setElegido(null)} aria-label="Cerrar" className="flex size-11 items-center justify-center opacity-80">
              <X size={18} aria-hidden="true" />
            </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p role="status" aria-live="polite" className="sr-only">
        {aviso}
      </p>
      <AnimatePresence>
        {aviso && (
          <motion.p
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-x-4 top-4 z-40 mx-auto max-w-md rounded-full bg-[var(--surface)] px-4 py-2 text-center text-sm font-semibold shadow-[var(--shadow-2)]"
          >
            {aviso}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}
