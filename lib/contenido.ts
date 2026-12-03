// Contenido diario de Yo Soy. Solo versículos VERIFICADOS de la Reina-Valera 1909 (dominio público),
// con acentuación moderna (ESTADO.md: blueletterbible rvr09 / saintebible). La Biblia completa llega aparte.

import type { Animo } from "./onboarding";

export interface Versiculo {
  cita: string;
  texto: string;
}

/** Rotación del versículo del día (fondo de pantalla de bloqueo). */
export const VERSICULOS_DEL_DIA: Versiculo[] = [
  { cita: "Salmos 46:10", texto: "Estad quietos, y conoced que yo soy Dios." },
  { cita: "Salmos 23:1", texto: "Jehová es mi pastor; nada me faltará." },
  { cita: "Mateo 11:28", texto: "Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar." },
  { cita: "Salmos 118:24", texto: "Este es el día que hizo Jehová: nos gozaremos y alegraremos en él." },
  { cita: "Santiago 4:8", texto: "Allegaos a Dios, y él se allegará a vosotros." },
  { cita: "Salmos 4:8", texto: "En paz me acostaré, y asimismo dormiré; porque solo tú, Jehová, me harás estar confiado." },
  {
    cita: "Filipenses 4:6",
    texto: "Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios en toda oración y ruego, con hacimiento de gracias.",
  },
];

export function versiculoDelDia(fechaISO: string): Versiculo {
  const [a, m, d] = fechaISO.split("-").map(Number);
  const diaDelAno = Math.floor((Date.UTC(a, m - 1, d) - Date.UTC(a, 0, 0)) / 86400000);
  return VERSICULOS_DEL_DIA[diaDelAno % VERSICULOS_DEL_DIA.length];
}

/** Fondos del día disponibles (imágenes propias de la usuaria, generadas con ChatGPT). */
export const FONDOS = [
  { id: "cruz", src: "/imagenes/cruz-amanecer.png", nombre: "Cruz al amanecer", posicion: "71% 50%" },
  { id: "biblia", src: "/imagenes/biblia-amanecer.png", nombre: "Biblia y café", posicion: "38% 50%" },
  { id: "puerta", src: "/imagenes/jesus-puerta.png", nombre: "Jesús a la puerta", posicion: "66% 50%" },
  // Agregadas el 2026-12-01 (de la dueña). La del olivo venía con un texto mal escrito abajo: se recortó.
  { id: "olivo", src: "/imagenes/jesus-olivo.jpg", nombre: "Bajo el olivo", posicion: "40% 50%" },
  { id: "agua", src: "/imagenes/agua-viva.jpg", nombre: "Agua viva", posicion: "45% 50%" },
  { id: "consuela", src: "/imagenes/jesus-consuela.jpg", nombre: "Él te consuela", posicion: "50% 50%" },
  { id: "flores", src: "/imagenes/oracion-flores.jpg", nombre: "Oración al alba", posicion: "50% 50%" },
  { id: "nudos", src: "/imagenes/jesus-desata-nudos.jpg", nombre: "Él desata tus nudos", posicion: "55% 50%" },
  // Agregadas el 2026-12-03: hechas por la dueña con IA a partir de 12 descripciones en el estilo de la FICHA-ARTE.
  { id: "colina", src: "/imagenes/cruz-colina.jpg", nombre: "Cruz en la colina", posicion: "50% 8%" },
  { id: "camino", src: "/imagenes/camino-luz.jpg", nombre: "El camino de luz", posicion: "50% 25%" },
  { id: "ventana", src: "/imagenes/biblia-ventana.jpg", nombre: "Biblia junto a la ventana", posicion: "50% 40%" },
  { id: "contigo", src: "/imagenes/camina-contigo.jpg", nombre: "Él camina contigo", posicion: "50% 25%" },
  { id: "pastor", src: "/imagenes/buen-pastor.jpg", nombre: "El Buen Pastor", posicion: "40% 30%" },
  { id: "noche-oracion", src: "/imagenes/oracion-noche.jpg", nombre: "Oración de la noche", posicion: "50% 35%" },
  { id: "quietos", src: "/imagenes/estad-quietos.jpg", nombre: "Estad quietos", posicion: "50% 40%" },
  { id: "manos", src: "/imagenes/manos-sostienen.jpg", nombre: "Manos que sostienen", posicion: "50% 25%" },
  { id: "faro", src: "/imagenes/faro-tormenta.jpg", nombre: "Luz en la tormenta", posicion: "50% 25%" },
  { id: "paloma", src: "/imagenes/paloma-paz.jpg", nombre: "Paloma de paz", posicion: "50% 25%" },
  { id: "lirios", src: "/imagenes/lirios-campo.jpg", nombre: "Los lirios del campo", posicion: "50% 55%" },
  { id: "estrellas", src: "/imagenes/noche-manos.jpg", nombre: "Noche en sus manos", posicion: "50% 30%" },
] as const;

/** Línea de Luz que recuerda el ánimo de ayer (la inversión de ayer cambia lo que la app dice hoy). */
export const LUZ_SOBRE_AYER: Record<Animo, string> = {
  ansiosa: "Ayer llegaste ansiosa. Hoy soltamos lo que te preocupa.",
  cansada: "Ayer llegaste cansada. Hoy tu pausa es para descansar en Él.",
  lejos: "Ayer te sentías lejos, y aun así viniste. Hoy, otro paso.",
  "en-paz": "Ayer llegaste en paz. Que hoy te acompañe en todo.",
  otra: "Ayer me contaste cómo estabas. Hoy sigo aquí contigo.",
};

export const ANIMO_CORTO: Record<Animo, string> = {
  ansiosa: "Ansiosa",
  cansada: "Cansada",
  lejos: "Lejos de Dios",
  "en-paz": "En paz",
  otra: "Otra cosa",
};
