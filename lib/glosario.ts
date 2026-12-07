// Palabras antiguas de la Reina-Valera 1909 que hoy cuesta entender, con lo que significan en español actual.
// Se tocan en el texto del versículo y se explica debajo; el versículo nunca se cambia. Cada significado debe valer
// en TODA la Biblia (no solo en el versículo donde la vimos primero), porque el lector de capítulos también lo usa.

export const GLOSARIO: Record<string, string> = {
  afanosos: "preocupados, ansiosos",
  "hacimiento de gracias": "dando gracias",
  solicitud: "preocupación, cuidado",
  "os congojéis": "os angustiéis, os preocupéis",
  afán: "preocupación",
  sustentará: "sostendrá",
  sustentaré: "sostendré",
  consolaciones: "consuelos",
  sobrepuja: "supera",
  trabajados: "cansados, agotados",
  "por demás": "es inútil",
  yacer: "recostarse, descansar",
  desmayes: "te desanimes, pierdas el ánimo",
  "te esfuerzo": "te doy fuerzas",
  diestra: "mano derecha (símbolo de poder)",
  templanza: "dominio propio",
  cayado: "bastón del pastor",
  "infundirán aliento": "me darán ánimo",
  criador: "Creador",
  redimí: "rescaté",
  contritos: "arrepentidos, con el alma herida",
  bienaventurados: "dichosos, felices",
  liga: "ata, venda",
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
  heredad: "herencia, tierra propia",
  empero: "pero",
  menester: "necesario",
  allega: "acerca",
  galardonador: "quien recompensa",
  estribes: "te apoyes",
  prudencia: "entendimiento, sensatez",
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

  // Frecuentes en toda la Biblia (cuántas veces aparecen en la RV1909 entre paréntesis, para priorizar).
  harto: "mucho, bastante",
  vituperio: "deshonra, insulto",
  oprobio: "vergüenza, deshonra", // 38
  escarnio: "burla",
  holocausto: "ofrenda que se quemaba entera en el altar", // 213
  holocaustos: "ofrendas que se quemaban enteras en el altar",
  primicias: "los primeros frutos de la cosecha, ofrecidos a Dios",
  simiente: "descendencia (también semilla)", // 222
  mancebo: "joven",
  mancebos: "jóvenes",
  doncella: "muchacha soltera",
  varón: "hombre", // 410
  varones: "hombres",
  postrero: "último",
  postreros: "últimos",
  postrera: "última",
  galardón: "recompensa",
  presto: "pronto, listo",
  loor: "alabanza",
  loores: "alabanzas",
  lomos: "la cintura",
  aposento: "habitación",
  mesón: "posada",
  atalaya: "vigía, torre de vigilancia",
  endechas: "cantos de luto",
  ungido: "consagrado con aceite, elegido por Dios",
  propiciación: "sacrificio que nos reconcilia con Dios",
  concupiscencia: "deseo desordenado",
  concupiscencias: "deseos desordenados",
  longanimidad: "paciencia",
  benignidad: "bondad",
  iniquidad: "maldad", // 180
  iniquidades: "maldades",
  inicuo: "malvado",
  impío: "el que vive sin Dios", // 111
  impíos: "los que viven sin Dios",
  prevaricación: "desobediencia, pecado",
  cerviz: "cuello («dura cerviz»: terquedad)",
  denario: "moneda: la paga de un día de trabajo",
  talento: "gran cantidad de dinero o de plata",
  talentos: "grandes cantidades de dinero o de plata",
  codos: "medida de unos 45 centímetros cada uno", // 208
  yugo: "madero que une a los bueyes; una carga",
  saetas: "flechas",
  aguijón: "punta afilada que hiere",
  parentela: "los parientes",
  linaje: "familia, descendencia",
  mayordomo: "administrador de la casa",
  acaeció: "sucedió",
  vianda: "comida",
  viandas: "comidas",
  sobremanera: "muchísimo",
  apercibido: "preparado, advertido",
  aborrece: "odia",
  aborrecido: "odiado",
  grosura: "grasa (la mejor parte)",
  lumbre: "fuego, luz",
  mozo: "joven, muchacho",
  mozos: "jóvenes, muchachos",
  holganza: "descanso",
  mies: "cosecha",
  lagar: "lugar donde se pisa la uva para hacer vino",
  vendimia: "cosecha de la uva",
  estatuto: "ley",
  estatutos: "leyes",
  libación: "ofrenda de vino derramado",
  expiación: "sacrificio para borrar el pecado", // 167
  oblación: "ofrenda",
  tetrarca: "gobernante de una región",
  centurión: "jefe de cien soldados romanos",
  publicano: "cobrador de impuestos para Roma",
  publicanos: "cobradores de impuestos para Roma",
  escriba: "maestro de la ley",
  escribas: "maestros de la ley",
  cizaña: "mala hierba",
  alfarero: "el que hace vasijas de barro",
  querubines: "ángeles",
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
