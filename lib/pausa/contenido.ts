// Contenido del PLAN COMPLETO (oración y reflexión). Vive SOLO en el servidor: no viaja en el código del navegador;
// se entrega por /api/pausa después de verificar el acceso (61 Gate 5/8). Movido desde lib/onboarding.ts.
import "server-only";
import { PESO_EN_FRASE, type Animo, type Momento, type Peso } from "@/lib/onboarding";

export interface DatosPausa {
  animo: Animo;
  pesos: Peso[];
  momento: Momento;
}

/** Oración base por ánimo, personalizada con lo que más le pesa y el momento elegido. */
export function oracionBase(r: DatosPausa): string[] {
  const peso = PESO_EN_FRASE[r.pesos[0] ?? "otra"];
  const cierreMomento =
    r.momento === "dormir"
      ? "Esta noche me acuesto tranquila, porque tú cuidas de lo que más quiero."
      : r.momento === "despertar"
        ? "Hoy empiezo el día contigo, antes que con la prisa."
        : "En medio de este día, me detengo un momento contigo.";

  switch (r.animo) {
    case "ansiosa":
      return [
        `Señor, hoy te entrego lo que me preocupa. Tú conoces cuánto me pesa ${peso}.`,
        `No quiero cargarlo sola. Dame tu paz, esa que no depende de que todo salga bien. ${cierreMomento} Amén.`,
      ];
    case "cansada":
      return [
        `Señor, llego cansada. Tú sabes todo lo que me exige ${peso} y lo poco que queda de mí al final del día.`,
        `Tú prometiste descanso para los cargados: aquí estoy. Renueva mis fuerzas. ${cierreMomento} Amén.`,
      ];
    case "lejos":
      return [
        `Señor, siento que me alejé de ti. Entre ${peso} y la prisa, te dejé para después.`,
        `Gracias porque tú no te alejas: me esperas. Hoy doy un paso hacia ti. ${cierreMomento} Amén.`,
      ];
    case "en-paz":
      return [
        `Señor, hoy quiero darte gracias. Aun con ${peso}, me has sostenido.`,
        `Ayúdame a recordar este momento de paz cuando el día se ponga difícil. ${cierreMomento} Amén.`,
      ];
    default:
      return [
        `Señor, tú conoces lo que siento hoy, aunque no encuentre las palabras. Te entrego ${peso}.`,
        `Aquí me quedo, quieta, sabiendo que tú eres Dios. ${cierreMomento} Amén.`,
      ];
  }
}


/** Paso 3 de la pausa: una frase para llevar contigo (en español de hoy, sin reemplazar la Escritura). */
export const REFLEXIONES: Record<Animo, string> = {
  ansiosa: "Hoy no tienes que resolverlo todo. Solo entregar lo que te preocupa, una vez más.",
  cansada: "Descansar en Dios también es fe. No tienes que ganarte su amor con más esfuerzo.",
  lejos: "Un paso pequeño hacia Dios cuenta. Él ya venía caminando hacia ti.",
  "en-paz": "Guarda esta paz: mañana, cuando el día se complique, vuelve a este momento.",
  otra: "Dios conoce lo que sientes aunque no encuentres las palabras.",
};

