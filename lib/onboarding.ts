// Recorrido de bienvenida de Yo Soy: preguntas, versículos (RV1909) y oraciones base por ánimo.
// El copy se deriva de FICHA-AVATAR.md (dolores, deseos, lenguaje de Camila).
// Las oraciones de esta biblioteca son la primera victoria SIN depender de la IA: más adelante la IA
// las personaliza, y esta biblioteca queda como respaldo si la IA falla (circuit breaker, 30).

export type Animo = "ansiosa" | "cansada" | "lejos" | "en-paz" | "otra";
export type Momento = "despertar" | "descanso" | "dormir";
export type Peso = "trabajo" | "familia" | "dinero" | "salud" | "fe" | "otra";
export type Experiencia = "cobro" | "abandono" | "primera";

export interface RespuestasOnboarding {
  nombre: string;
  animo: Animo;
  animoOtro?: string;
  pesos: Peso[];
  experiencia?: Experiencia;
  momento: Momento;
  dias: number;
  fondo: boolean;
}

export const ANIMOS: { id: Animo; titulo: string; detalle: string }[] = [
  { id: "ansiosa", titulo: "Ansiosa o preocupada", detalle: "Me cuesta soltar lo que pasa" },
  { id: "cansada", titulo: "Cansada, sin energía", detalle: "El día me pasó por encima" },
  { id: "lejos", titulo: "Lejos de Dios", detalle: "Quiero volver a conectar" },
  { id: "en-paz", titulo: "En paz y agradecida", detalle: "Quiero dar gracias" },
  { id: "otra", titulo: "Otra cosa", detalle: "La escribo con mis palabras" },
];

export const PESOS: { id: Peso; titulo: string }[] = [
  { id: "trabajo", titulo: "El trabajo" },
  { id: "familia", titulo: "Mi familia y mi casa" },
  { id: "dinero", titulo: "El dinero" },
  { id: "fe", titulo: "Sentir que me alejé de Dios" },
  { id: "otra", titulo: "Otra cosa" },
];

export const MOMENTOS: { id: Momento; titulo: string; detalle: string }[] = [
  { id: "despertar", titulo: "Al despertar", detalle: "Antes de que empiece la prisa" },
  { id: "descanso", titulo: "En un respiro del día", detalle: "Entre el trabajo y la casa" },
  { id: "dormir", titulo: "Antes de dormir", detalle: "Para acostarme en paz" },
];

/** Cómo se nombra cada peso dentro de una frase ("cuando el trabajo te absorbe"). */
export const PESO_EN_FRASE: Record<Peso, string> = {
  trabajo: "el trabajo",
  familia: "la vida en casa",
  dinero: "el dinero",
  salud: "la salud",
  fe: "la distancia con Dios",
  otra: "lo que cargas",
};

export const MOMENTO_EN_FRASE: Record<Momento, string> = {
  despertar: "al despertar",
  descanso: "en un respiro del día",
  dormir: "antes de dormir",
};

export const ANIMO_EN_FRASE: Record<Animo, string> = {
  ansiosa: "ansiosa",
  cansada: "cansada",
  lejos: "lejos de Dios",
  "en-paz": "en paz",
  otra: "como hoy te sientes",
};

/** Versículos verificados de la Reina-Valera 1909 (dominio público), con acentuación moderna. */
export const VERSICULOS: Record<Animo, { cita: string; texto: string }> = {
  ansiosa: {
    cita: "Filipenses 4:6",
    texto:
      "Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios en toda oración y ruego, con hacimiento de gracias.",
  },
  cansada: {
    cita: "Mateo 11:28",
    texto: "Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar.",
  },
  lejos: { cita: "Santiago 4:8", texto: "Allegaos a Dios, y él se allegará a vosotros." },
  "en-paz": { cita: "Salmos 118:24", texto: "Este es el día que hizo Jehová: nos gozaremos y alegraremos en él." },
  otra: { cita: "Salmos 46:10", texto: "Estad quietos, y conoced que yo soy Dios." },
};

const CLAVE = "yosoy:onboarding";
/** Respaldo en memoria si el navegador bloquea el almacenamiento (p. ej. modo incógnito estricto). */
let enMemoria: RespuestasOnboarding | null = null;

const CLAVE_SUBIR = "yosoy:onboarding-subir";

/** Guarda las respuestas. Con porElla=true (las acaba de responder) quedan marcadas para subirse a la cuenta:
 *  así un recorrido repetido no lo pisa la copia vieja de la cuenta en la próxima sincronización. */
export function guardarRespuestas(r: RespuestasOnboarding, porElla = false): void {
  enMemoria = r;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(r));
    if (porElla) localStorage.setItem(CLAVE_SUBIR, "1");
  } catch (e) {
    console.warn("[onboarding] sin almacenamiento local; se usa la memoria de la pestaña", e);
  }
}

export function respuestasPorSubir(): boolean {
  try {
    return localStorage.getItem(CLAVE_SUBIR) === "1";
  } catch {
    return false; // sin almacenamiento no hay nada pendiente que subir
  }
}

export function respuestasSubidas(): void {
  try {
    localStorage.removeItem(CLAVE_SUBIR);
  } catch (e) {
    console.warn("[onboarding] no se pudo limpiar la marca de subida", e);
  }
}

export function leerRespuestas(): RespuestasOnboarding | null {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as RespuestasOnboarding) : enMemoria;
  } catch (e) {
    console.warn("[onboarding] no se pudieron leer las respuestas guardadas", e);
    return enMemoria;
  }
}

/** Número de respuestas que dio (para "Hecha con tus N respuestas" — costo hundido visible, 02B). */
export const TOTAL_PREGUNTAS = 7;

/** La objeción dominante de FICHA-AVATAR como pregunta (02B): habilita la respuesta de Luz que la desarma. */
export const EXPERIENCIAS: { id: Experiencia; titulo: string; detalle: string }[] = [
  { id: "cobro", titulo: "Sí, y me cobraron o me bloquearon la Biblia", detalle: "Me sentí engañada" },
  { id: "abandono", titulo: "Sí, pero las dejé de usar", detalle: "No logré ser constante" },
  { id: "primera", titulo: "No, es mi primera vez", detalle: "Quiero empezar bien" },
];

/** Respuesta de Luz (fórmula 50 §A5: nombrar el patrón → quitar la culpa con la causa real → el mecanismo). */
export const RESPUESTA_EXPERIENCIA: Record<Experiencia, { titulo: string; resalta: string; texto: string }> = {
  cobro: {
    titulo: "Aquí la Biblia es gratis siempre",
    resalta: "gratis siempre",
    texto:
      "No fuiste ingenua: esas apps esconden la Palabra tras un pago y cobran sin avisar. Aquí la Biblia nunca cuesta, y si eliges la prueba, te avisamos el día 5, antes de cobrar.",
  },
  abandono: {
    titulo: "No fue falta de voluntad",
    resalta: "voluntad",
    texto:
      "Te pedían tiempo que no tenías y te hacían sentir mal el día que fallabas. Tu pausa dura 3 minutos y, si un día no puedes, retomas sin culpa.",
  },
  primera: {
    titulo: "Empiezas por el mejor lugar",
    resalta: "mejor lugar",
    texto:
      "Sin capítulos que elegir ni planes de un año: cada día, un versículo, una oración y una reflexión en 3 minutos.",
  },
};
