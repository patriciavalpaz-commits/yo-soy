// Biblia Reina-Valera 1909 (dominio público, eBible.org spaRV1909). Un JSON por libro en /public/biblia,
// generado desde el USFM oficial (ortografía de "á/ó" sueltas modernizada; mayúsculas tipográficas normalizadas).

export interface LibroIndice {
  codigo: string;
  nombre: string;
  capitulos: number;
  testamento: "AT" | "NT";
}

export interface Capitulo {
  titulo?: string;
  /** Versículos en orden; "" = número sin texto propio (la RV1909 lo une al anterior). */
  v: string[];
}

export interface Libro {
  codigo: string;
  nombre: string;
  capitulos: Capitulo[];
}

const cache = new Map<string, Promise<unknown>>();

function cargar<T>(ruta: string): Promise<T> {
  const previo = cache.get(ruta);
  if (previo) return previo as Promise<T>;
  const p = fetch(ruta).then((r) => {
    if (!r.ok) throw new Error(`No se pudo cargar ${ruta} (${r.status})`);
    return r.json() as Promise<T>;
  });
  p.catch(() => cache.delete(ruta));
  cache.set(ruta, p);
  return p;
}

export const cargarIndice = () => cargar<LibroIndice[]>("/biblia/indice.json");
export const cargarLibro = (codigo: string) => cargar<Libro>(`/biblia/${codigo}.json`);

// Última lectura (para "Seguir leyendo").
const CLAVE = "yosoy:biblia";
export interface Lectura {
  codigo: string;
  nombre: string;
  capitulo: number;
}

export function leerUltimaLectura(): Lectura | null {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as Lectura) : null;
  } catch (e) {
    console.warn("[biblia] no se pudo leer la última lectura", e);
    return null;
  }
}

export function guardarUltimaLectura(l: Lectura): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(l));
  } catch (e) {
    console.warn("[biblia] no se pudo guardar la última lectura", e);
  }
}
