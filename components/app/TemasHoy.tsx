"use client";

// "Un versículo para lo que sientes hoy": cuadrícula de 12 temas con foto. Muestra 6 y abre los 12 con un toque
// (así los libros no quedan enterrados). El orden no cambia nunca; la sugerencia del día vive en la tarjeta dorada.
// Gratis para todas.

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart } from "lucide-react";
import { BotonVerMas } from "@/components/app/BotonVerMas";
import { CLASE_FOTO_TILE, FotoTile, SelloTile } from "@/components/app/FotoTile";
import { guardadosPorTema, TEMAS } from "@/lib/temas";
import { leerFavoritos } from "@/lib/lectura";
import { leerUltimaLectura } from "@/lib/biblia";
import { leerUltimoTema } from "@/lib/temas";

const EnlaceVivo = motion.create(Link);
const VISIBLES = 6;

// Memoria del celular: último tema, última lectura y versículos guardados (la tarjeta dorada y los sellos ♥N).
export function suscribirMemoria(avisar: () => void) {
  window.addEventListener("yosoy:lectura", avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener("yosoy:lectura", avisar);
    window.removeEventListener("storage", avisar);
  };
}
const instantanea = () =>
  `${leerUltimoTema()?.id ?? ""}#${leerUltimaLectura() ? "1" : ""}#${leerFavoritos().map((f) => f.id).join("|")}`;

export function TemasHoy() {
  const reduce = useReducedMotion();
  const [todos, setTodos] = useState(false);
  const memoria = useSyncExternalStore(suscribirMemoria, instantanea, () => "##");
  const ids = memoria.split("#")[2] ?? "";
  const cuenta = guardadosPorTema(new Set(ids.split("|")));
  const lista = todos ? TEMAS : TEMAS.slice(0, VISIBLES);

  return (
    <section aria-labelledby="temas-titulo" className="mt-8">
      <h2 id="temas-titulo" className="text-xl font-semibold leading-tight text-balance [font-family:var(--font-display)]">
        Un versículo para lo que sientes hoy
      </h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">Toca lo que vives y te damos 7 versículos.</p>

      <ul id="temas-lista" className="mt-4 grid grid-cols-3 gap-2">
        <AnimatePresence initial={false}>
          {lista.map((t, i) => (
            <motion.li
              key={t.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.3, delay: reduce ? 0 : 0.05 * (i % VISIBLES), ease: [0.16, 1, 0.3, 1] }}
            >
              <EnlaceVivo
                href={`/app/biblia/tema/${t.id}`}
                whileTap={{ scale: 0.97 }}
                aria-label={`${t.nombre}: ${t.frase}${cuenta[t.id] ? ` · guardaste ${cuenta[t.id]}` : ""}`}
                className={CLASE_FOTO_TILE}
              >
                <FotoTile
                  src={t.imagen}
                  posicion={t.posicion}
                  nombre={t.nombre}
                  arriba={
                    cuenta[t.id] > 0 ? (
                      <SelloTile>
                        <Heart size={10} fill="currentColor" /> {cuenta[t.id]}
                      </SelloTile>
                    ) : undefined
                  }
                />
              </EnlaceVivo>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <BotonVerMas abierto={todos} onClick={() => setTodos((v) => !v)} controla="temas-lista" className="mt-3">
        {todos ? "Ver menos" : `Ver los ${TEMAS.length} temas`}
      </BotonVerMas>
    </section>
  );
}
