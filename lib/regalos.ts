// Los PDF de regalo que vienen con el plan completo (cuaderno + 3 regalos). Los archivos viven en un bucket PRIVADO
// de Supabase ("regalos"): solo se descargan con un enlace firmado que el servidor da a quien tiene el plan (RLS).

export type IdRegalo = "cuaderno" | "versiculos" | "que-decirle" | "respondidas";

export type Regalo = {
  id: IdRegalo;
  titulo: string;
  detalle: string;
  paginas: number;
  /** Nombre del archivo dentro del bucket privado. */
  archivo: string;
  /** Portada pequeña (pública: es la misma que se muestra en la página de ventas). */
  portada: string;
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

export function buscarRegalo(id: string): Regalo | undefined {
  return REGALOS.find((r) => r.id === id);
}
