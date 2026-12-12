// Los PDF de regalo que vienen con el plan completo (cuaderno + 3 regalos; la agenda 2027 solo con el anual). Los archivos viven en un bucket PRIVADO
// de Supabase ("regalos"): solo se descargan con un enlace firmado que el servidor da a quien tiene el plan (RLS).

export type IdRegalo = "agenda-2027" | "cuaderno" | "versiculos" | "que-decirle" | "respondidas";
export type Tamano = "carta" | "a4";

export type Regalo = {
  id: IdRegalo;
  titulo: string;
  detalle: string;
  paginas: number;
  /** Nombre del archivo dentro del bucket privado. */
  archivo: string;
  /** Portada pequeña (pública: es la misma que se muestra en la página de ventas). */
  portada: string;
  /** Versión en tamaño A4 (si existe, la clienta elige Carta o A4). */
  archivoA4?: string;
  /** Solo para el plan anual (o cortesía): el servidor y la política del bucket lo exigen. */
  soloAnual?: boolean;
};

/** La agenda 2027: regalo SOLO del plan anual (decisión de la dueña, 2026-12-10). */
export const AGENDA: Regalo = {
  id: "agenda-2027",
  titulo: "Agenda 2027 Yo Soy",
  detalle: "Tu año con Dios, semana a semana, en Carta o A4",
  paginas: 182,
  archivo: "Agenda-2027-Yo-Soy-Carta.pdf",
  archivoA4: "Agenda-2027-Yo-Soy-A4.pdf",
  portada: "/imagenes/regalos/agenda-2027.webp",
  soloAnual: true,
};

export const REGALOS: readonly Regalo[] = [
  {
    id: "cuaderno",
    titulo: "30 noches en paz",
    detalle: "Tu cuaderno: una noche por página para leer, escribir y orar",
    paginas: 50,
    archivo: "30-noches-en-paz.pdf",
    portada: "/imagenes/regalos/cuaderno.webp",
  },
  {
    id: "versiculos",
    titulo: "30 versículos para tu mesa de noche",
    detalle: "Tarjetas para recortar y tener a la mano",
    paginas: 8,
    archivo: "regalo-1-30-versiculos.pdf",
    portada: "/imagenes/regalos/versiculos.webp",
  },
  {
    id: "que-decirle",
    titulo: "Cuando no sé qué decirle a Dios",
    detalle: "Oraciones listas para cada sentimiento",
    paginas: 9,
    archivo: "regalo-2-cuando-no-se-que-decirle-a-dios.pdf",
    portada: "/imagenes/regalos/que-decirle.webp",
  },
  {
    id: "respondidas",
    titulo: "Mi lista de oraciones respondidas",
    detalle: "Anota lo que pides y mira cómo Dios responde",
    paginas: 9,
    archivo: "regalo-3-oraciones-respondidas.pdf",
    portada: "/imagenes/regalos/respondidas.webp",
  },
];

/** Todos los regalos que puede ver una clienta en Yo › Mis regalos: la agenda (anual) y los 4 de ambos planes. */
export const TODOS_LOS_REGALOS: readonly Regalo[] = [AGENDA, ...REGALOS];

export function buscarRegalo(id: string): Regalo | undefined {
  return TODOS_LOS_REGALOS.find((r) => r.id === id);
}

/** Archivo a entregar según el tamaño pedido; si no hay versión A4, siempre la de siempre. */
export function archivoDe(regalo: Regalo, tamano: string | null): string {
  return tamano === "a4" && regalo.archivoA4 ? regalo.archivoA4 : regalo.archivo;
}

/** ¿Ya se abrieron los regalos? Se abren con el PRIMER PAGO (la prueba gratis los ve con candado) o con cortesía.
 *  Misma regla que la política del bucket (migración 0014). */
export function regalosAbiertos(s: { estado: string; primer_cobro?: string | null } | null): boolean {
  if (!s) return false;
  if (s.estado === "cortesia") return true;
  return ["activa", "atrasada", "cancelada"].includes(s.estado) && Boolean(s.primer_cobro);
}

/** ¿Este plan recibe este regalo? Los "soloAnual" exigen plan anual (incluida su prueba gratis) o cortesía. */
export function planRecibe(regalo: Regalo, s: { estado: string; plan: string | null } | null): boolean {
  if (!regalo.soloAnual) return true;
  return s !== null && (s.plan === "anual" || s.estado === "cortesia");
}
