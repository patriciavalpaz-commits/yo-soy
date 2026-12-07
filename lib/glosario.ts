// Palabras antiguas de la Reina-Valera 1909 que hoy cuesta entender, con lo que significan en español actual.
// Se tocan en el texto del versículo y se explica debajo; el versículo nunca se cambia.

export const GLOSARIO: Record<string, string> = {
  afanosos: "preocupados, ansiosos",
  "hacimiento de gracias": "dando gracias",
  solicitud: "preocupación, lo que te inquieta",
  "os congojéis": "os angustiéis, os preocupéis",
  afán: "preocupación",
  sustentará: "sostendrá",
  sustentaré: "sostendré",
  consolaciones: "consuelos",
  sobrepuja: "supera",
  trabajados: "cansados, agotados",
  "por demás": "es inútil",
  yacer: "recostarme, descansar",
  desmayes: "te desanimes, pierdas el ánimo",
  "te esfuerzo": "te doy fuerzas",
  diestra: "mano derecha (su poder)",
  templanza: "dominio propio",
  cayado: "bastón del pastor",
  "infundirán aliento": "me darán ánimo",
  criador: "Creador",
  redimí: "rescaté",
  contritos: "arrepentidos, con el alma herida",
  bienaventurados: "dichosos, felices",
  liga: "venda",
  furor: "enojo",
  abates: "desanimas",
  conturbas: "angustias",
  salvamento: "salvación",
  tribulaciones: "dificultades, sufrimientos",
  consumidos: "destruidos",
  decayeron: "se acabaron",
  "es a saber": "es decir",
  caridad: "amor",
  "previniéndoos con honra": "adelantándose a honrar al otro",
  "desde el siglo y hasta el siglo": "desde siempre y para siempre",
  mansedumbre: "humildad y dulzura",
  benignos: "bondadosos",
  "estemos a cuenta": "hablemos y arreglemos cuentas",
  grana: "rojo intenso",
  heredad: "herencia, su pueblo",
  empero: "pero",
  menester: "necesario",
  allega: "acerca",
  galardonador: "quien recompensa",
  estribes: "te apoyes",
  prudencia: "propio entendimiento",
  flaqueza: "debilidad",
  flaquezas: "debilidades",
  potencia: "poder",
  bástate: "te basta",
  grosuras: "comida sabrosa",
  prevenido: "preparado",
  "cuerno de mi salud": "mi fuerza que me salva",
  atrios: "patios del templo",
  dádiva: "regalo",
  mudanza: "cambio",
  unigénito: "único",
  encarece: "demuestra",
  "tiempo há": "hace mucho tiempo",
  libróme: "me libró",
};

/** `cola`: la puntuación pegada a la palabra ("afanosos;"), para que nunca quede sola en otra línea. */
export type Trozo = { texto: string; significado?: string; cola?: string };

const ORDEN = Object.keys(GLOSARIO).sort((a, b) => b.length - a.length);
// Las entradas son solo letras y espacios: no hace falta escapar nada.
// Solo palabras completas (no "liga" dentro de "obliga"), sin importar mayúsculas.
const PATRON = new RegExp(String.raw`(?<!\p{L})(${ORDEN.join("|")})(?!\p{L})`, "giu");

/** Parte el versículo en trozos; los que son palabra antigua llevan su significado. */
export function partirConGlosario(texto: string): Trozo[] {
  const trozos: Trozo[] = [];
  let desde = 0;
  for (const m of texto.matchAll(PATRON)) {
    const i = m.index ?? 0;
    if (i > desde) trozos.push({ texto: texto.slice(desde, i) });
    trozos.push({ texto: m[0], significado: GLOSARIO[m[0].toLowerCase()] });
    desde = i + m[0].length;
  }
  if (desde < texto.length) trozos.push({ texto: texto.slice(desde) });
  // La puntuación que sigue a una palabra marcada viaja con ella.
  for (let i = 0; i < trozos.length - 1; i++) {
    if (!trozos[i].significado || trozos[i + 1].significado) continue;
    const pegada = trozos[i + 1].texto.match(/^[^\s\p{L}]+/u)?.[0];
    if (!pegada) continue;
    trozos[i].cola = pegada;
    trozos[i + 1].texto = trozos[i + 1].texto.slice(pegada.length);
  }
  return trozos.filter((t) => t.texto);
}
