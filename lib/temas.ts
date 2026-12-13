// "UN VERSÍCULO PARA LO QUE SIENTES HOY" — 12 temas con 7 versículos cada uno. Los textos NO se escriben a mano:
// salen de public/biblia (RV1909) con `node scripts/temas.mjs`, que genera temas-versiculos.json.

import datos from "./temas-versiculos.json";

export type IdTema =
  | "ansiedad" | "paz" | "descanso" | "miedo" | "tristeza" | "esperanza"
  | "familia" | "perdon" | "fe" | "fortaleza" | "gratitud" | "amor";

export interface VersiculoTema {
  /** Clave estable, la misma de los guardados: CODIGO-capitulo-versiculo */
  id: string;
  codigo: string;
  capitulo: number;
  versiculo: number;
  cita: string;
  texto: string;
}

export interface Tema {
  id: IdTema;
  nombre: string;
  /** Frase corta de la tarjeta, en las palabras de la clienta. */
  frase: string;
  imagen: string;
  posicion: string;
}

export const TEMAS: Tema[] = [
  { id: "ansiedad", nombre: "Ansiedad", frase: "Cuando la mente no para", imagen: "/imagenes/madrugada-lago.jpg", posicion: "50% 70%" },
  { id: "paz", nombre: "Paz", frase: "Para calmar el corazón", imagen: "/imagenes/lavanda-alba.jpg", posicion: "50% 60%" },
  { id: "descanso", nombre: "Descanso", frase: "Para dormir tranquila", imagen: "/imagenes/casa-estrellas.jpg", posicion: "50% 70%" },
  { id: "miedo", nombre: "Miedo", frase: "Cuando algo te asusta", imagen: "/imagenes/tormenta-calma.jpg", posicion: "50% 55%" },
  { id: "tristeza", nombre: "Tristeza", frase: "Cuando duele por dentro", imagen: "/imagenes/banco-farol.jpg", posicion: "50% 70%" },
  { id: "esperanza", nombre: "Esperanza", frase: "Para seguir creyendo", imagen: "/imagenes/brote-lluvia.jpg", posicion: "50% 65%" },
  { id: "familia", nombre: "Por mi familia", frase: "Por los que amas", imagen: "/imagenes/mesa-familia.jpg", posicion: "50% 45%" },
  { id: "perdon", nombre: "Necesito perdonar", frase: "Para soltar la culpa", imagen: "/imagenes/manos-soltar.jpg", posicion: "60% 50%" },
  { id: "fe", nombre: "Dudas de fe", frase: "Para cuando cuesta confiar", imagen: "/imagenes/niebla-sendero.jpg", posicion: "50% 55%" },
  { id: "fortaleza", nombre: "Fortaleza", frase: "Cuando ya no puedes más", imagen: "/imagenes/roca-mar.jpg", posicion: "55% 70%" },
  { id: "gratitud", nombre: "Agradecida", frase: "Para dar gracias", imagen: "/imagenes/olivar-mediodia.jpg", posicion: "40% 65%" },
  { id: "amor", nombre: "Sentirme amada", frase: "Él te amó primero", imagen: "/imagenes/arbol-prado.jpg", posicion: "50% 60%" },
];

const VERSICULOS = datos as Record<IdTema, VersiculoTema[]>;

export const buscarTema = (id: string): Tema | undefined => TEMAS.find((t) => t.id === id);
export const versiculosDeTema = (id: IdTema): VersiculoTema[] => VERSICULOS[id];

/** Busca un versículo de cualquier tema por su clave (lo usa Fondos con ?versiculo=). */
export function versiculoPorId(id: string): VersiculoTema | undefined {
  for (const lista of Object.values(VERSICULOS)) {
    const v = lista.find((x) => x.id === id);
    if (v) return v;
  }
  return undefined;
}

const CLAVE_ULTIMO = "yosoy:tema";

/** Recuerda el último tema abierto para ofrecer "Volver a…" en la Biblia. */
export function guardarUltimoTema(id: IdTema): void {
  try {
    localStorage.setItem(CLAVE_ULTIMO, id);
  } catch (e) {
    console.warn("[temas] no se pudo recordar el tema", e);
  }
}

export function leerUltimoTema(): Tema | undefined {
  try {
    return buscarTema(localStorage.getItem(CLAVE_ULTIMO) ?? "");
  } catch {
    return undefined; // sin almacenamiento no hay último tema
  }
}

/** Cuántos versículos de cada tema tiene guardados (con la lista de ids guardados). */
export function guardadosPorTema(ids: Set<string>): Record<IdTema, number> {
  const r = {} as Record<IdTema, number>;
  for (const t of TEMAS) r[t.id] = VERSICULOS[t.id].filter((v) => ids.has(v.id)).length;
  return r;
}

/** Sin historial: qué tema sugerir según la hora (mañana Esperanza, tarde Paz, noche Descanso). */
export function temaSugerido(hora: number): Tema {
  const id: IdTema = hora >= 6 && hora < 12 ? "esperanza" : hora >= 12 && hora < 19 ? "paz" : "descanso";
  return TEMAS.find((t) => t.id === id) as Tema;
}
