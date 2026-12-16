// HISTORIAS DE LA BIBLIA — una por semana, ~5 minutos cada una. Texto aprobado por la dueña
// (docs/producto/HISTORIAS-BIBLICAS.md); las citas son de la RV1909 TAL CUAL (public/biblia).
// Ilustraciones: las crea la dueña (docs/insumos/historias/) → public/imagenes/historias/.
// La primera es gratis para todas; las demás, del plan (se valida con /api/acceso, igual que el resto).

export type Bloque =
  | { tipo: "parrafo"; texto: string }
  | { tipo: "cita"; texto: string; ref: string; /** Las 2-3 frases que hay que recordar: van grandes. */ clave?: boolean }
  | { tipo: "imagen"; src: string; alt: string; posicion?: string };

export interface Seccion {
  titulo: string;
  bloques: Bloque[];
}

export interface Historia {
  id: string;
  titulo: string;
  /** "Para cuando…": la situación de vida a la que le habla. */
  para: string;
  minutos: number;
  /** Dónde está en la Biblia (texto) y a qué capítulo lleva el botón final. */
  pasaje: string;
  capitulo: { codigo: string; numero: number };
  portada: string;
  posicionPortada: string;
  /** Fecha (AAAA-MM-DD) desde la que se puede leer. Antes, "Próximamente". */
  publica: string;
  gratis: boolean;
  secciones: Seccion[];
  /** "Lo que esta historia te dice hoy". El tramo entre [b]…[/b] va en semibold. */
  hoy: string[];
  versiculoHoy: { texto: string; ref: string };
  oracion: string;
}

const IMG = "/imagenes/historias";

export const HISTORIAS: Historia[] = [
  {
    id: "david-y-goliat",
    titulo: "David y Goliat",
    para: "Para cuando algo te parece demasiado grande",
    minutos: 5,
    pasaje: "1 Samuel 17",
    capitulo: { codigo: "1SA", numero: 17 },
    portada: `${IMG}/david-portada.jpg`,
    posicionPortada: "50% 12%",
    publica: "2026-12-15",
    gratis: true,
    secciones: [
      {
        titulo: "Un gigante en el valle",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "Dos ejércitos estaban frente a frente en un valle: de un lado Israel, del otro los filisteos. Y cada mañana y cada tarde, durante cuarenta días, salía un hombre enorme a gritarles.",
          },
          {
            tipo: "cita",
            texto:
              "Salió entonces un varón del campo de los Filisteos que se puso entre los dos campos, el cual se llamaba Goliath, de Gath, y tenía de altura seis codos y un palmo.",
            ref: "1 Samuel 17:4",
          },
          {
            tipo: "parrafo",
            texto:
              "Casi tres metros de alto, con armadura de bronce y una lanza pesadísima. Desafiaba a que alguien peleara con él. Y nadie se atrevía.",
          },
          {
            tipo: "cita",
            texto: "Y oyendo Saúl y todo Israel estas palabras del Filisteo, conturbáronse, y tuvieron gran miedo.",
            ref: "1 Samuel 17:11",
          },
        ],
      },
      {
        titulo: "Un muchacho con una canasta de pan",
        bloques: [
          { tipo: "imagen", src: `${IMG}/david-ovejas.jpg`, alt: "El joven pastor David cuida a sus ovejas con un cordero en brazos" },
          {
            tipo: "parrafo",
            texto:
              "David no era soldado. Era el hermano menor, el que cuidaba las ovejas de su papá. Ese día solo había ido a llevarles comida a sus hermanos. Pero cuando oyó al gigante burlarse de Dios, algo se encendió en él.",
          },
          {
            tipo: "cita",
            texto: "Y dijo David a Saúl: No desmaye ninguno a causa de él; tu siervo irá y peleará con este Filisteo.",
            ref: "1 Samuel 17:32",
          },
          {
            tipo: "parrafo",
            texto: "El rey Saúl lo miró y le dijo lo que cualquiera hubiera pensado: «Eres muy joven. Él es un guerrero desde siempre».",
          },
        ],
      },
      {
        titulo: "Lo que David ya había vivido con Dios",
        bloques: [
          {
            tipo: "parrafo",
            texto:
              "David no respondió hablando de su fuerza. Habló de su historia con Dios. Contó que, cuidando las ovejas, un león y un oso habían venido a llevarse un cordero, y que Dios lo había librado.",
          },
          {
            tipo: "cita",
            texto:
              "Jehová que me ha librado de las garras del león y de las garras del oso, él también me librará de la mano de este Filisteo.",
            ref: "1 Samuel 17:37",
            clave: true,
          },
          {
            tipo: "parrafo",
            texto: "Saúl le ofreció su armadura, pero a David le quedaba grande y no podía ni caminar. Se la quitó. Fue como era.",
          },
        ],
      },
      {
        titulo: "Cinco piedras del arroyo",
        bloques: [
          { tipo: "imagen", src: `${IMG}/david-piedras.jpg`, alt: "Las manos de David recogen cinco piedras lisas de un arroyo" },
          {
            tipo: "cita",
            texto:
              "Tomó su cayado en su mano, y escogióse cinco piedras lisas del arroyo, y púsolas en el saco pastoril […] y con su honda en su mano vase hacia el Filisteo.",
            ref: "1 Samuel 17:40",
          },
          { tipo: "parrafo", texto: "Goliat se rió de él. Y David le respondió con la frase que hace famosa esta historia:" },
          {
            tipo: "cita",
            texto: "Tú vienes a mí con espada y lanza y escudo; mas yo vengo a ti en el nombre de Jehová de los ejércitos.",
            ref: "1 Samuel 17:45",
            clave: true,
          },
          { tipo: "imagen", src: `${IMG}/david-gigante.jpg`, alt: "David, pequeño y de espaldas, camina hacia la silueta lejana del gigante" },
          {
            tipo: "parrafo",
            texto:
              "David corrió hacia el gigante, puso una piedra en su honda y la lanzó. La piedra dio en la frente de Goliat, y el gigante cayó con el rostro en tierra.",
          },
          {
            tipo: "cita",
            texto: "Así venció David al Filisteo con honda y piedra […] sin tener David espada en su mano.",
            ref: "1 Samuel 17:50",
          },
        ],
      },
    ],
    hoy: [
      "Tu gigante quizá no mide tres metros. Puede ser una deuda, un diagnóstico, un hijo que te preocupa o el cansancio de llevarlo todo sola. Y como Israel en el valle, a veces lo único que sientes es miedo.",
      "David no ganó por ser el más fuerte, ni por tener la mejor armadura. Ganó porque [b]se acordó de lo que Dios ya había hecho[/b] por él, y fue con lo que tenía en la mano: una honda y cinco piedras.",
      "Hoy no necesitas tener todo resuelto. Recuerda una vez en que Dios te sostuvo. Él es el mismo de entonces.",
    ],
    versiculoHoy: { texto: "Porque de Jehová es la guerra.", ref: "1 Samuel 17:47" },
    oracion:
      "Señor, hoy tengo un gigante delante y a veces me da miedo. Recuérdame todo lo que ya hiciste por mí. No voy con mis fuerzas, voy en tu nombre. Pelea tú por mí. Amén.",
  },
];

/** Las que vienen (aún sin texto): se muestran como "Próximamente" con su fecha. */
export const PROXIMAS: { titulo: string; para: string; publica: string; motivo?: "suenos" | "mar" }[] = [
  { titulo: "José", para: "Para cuando la vida no tiene sentido", publica: "2026-12-22", motivo: "suenos" },
  { titulo: "Moisés y el mar", para: "Para cuando no ves salida", publica: "2026-12-29", motivo: "mar" },
];

/** La siguiente que llega (para el cierre de cada historia). */
export const proximaHistoria = () => PROXIMAS[0];

export const buscarHistoria = (id: string) => HISTORIAS.find((h) => h.id === id);

/** Fecha corta en español: "22 dic". */
export function fechaCorta(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d).toLocaleDateString("es", { day: "numeric", month: "short" }).replace(".", "");
}

// Dónde quedó leyendo (0-1): para la tarjeta "Seguir leyendo" y el botón del lector.
const CLAVE_POS = "yosoy:historia-pos";
export function leerAvances(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_POS) ?? "{}");
    return v && typeof v === "object" ? (v as Record<string, number>) : {};
  } catch {
    return {};
  }
}
export function guardarAvance(id: string, fraccion: number) {
  try {
    localStorage.setItem(CLAVE_POS, JSON.stringify({ ...leerAvances(), [id]: Math.round(fraccion * 100) / 100 }));
  } catch {
    // Sin espacio: solo se pierde el "seguir leyendo".
  }
}

// Historias terminadas: viven en el celular (como la última lectura).
const CLAVE = "yosoy:historias";
export function leerHistoriasLeidas(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
export function marcarHistoriaLeida(id: string) {
  const actuales = leerHistoriasLeidas();
  if (actuales.includes(id)) return;
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...actuales, id]));
    window.dispatchEvent(new Event("yosoy:lectura"));
  } catch {
    // Sin espacio o en modo privado: la historia se leyó igual, solo no queda la marca.
  }
}
