// Preferencias de lectura de la Biblia (tamaño y modo) y versículos guardados. Viven en el celular;
// sincronizarlos con la cuenta queda anotado en ESTADO.md.

export type Tamano = "normal" | "grande" | "muy-grande";
export type Modo = "claro" | "sepia" | "noche";

export interface PreferenciasLectura {
  tamano: Tamano;
  modo: Modo;
}

export interface Favorito {
  /** Clave estable: CODIGO-capitulo-versiculo */
  id: string;
  codigo: string;
  capitulo: number;
  versiculo: number;
  cita: string;
  texto: string;
  guardado: string;
}

const CLAVE_PREF = "yosoy:lectura";
const CLAVE_FAV = "yosoy:favoritos";
const POR_DEFECTO: PreferenciasLectura = { tamano: "normal", modo: "claro" };

function leer<T>(clave: string, defecto: T): T {
  try {
    const crudo = localStorage.getItem(clave);
    return crudo ? (JSON.parse(crudo) as T) : defecto;
  } catch (e) {
    console.warn(`[lectura] no se pudo leer ${clave}`, e);
    return defecto;
  }
}

function escribir(clave: string, valor: unknown): void {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    window.dispatchEvent(new Event("yosoy:lectura"));
  } catch (e) {
    console.warn(`[lectura] no se pudo guardar ${clave}`, e);
    window.dispatchEvent(new Event("yosoy:no-guardado"));
  }
}

export const leerPreferencias = () => ({ ...POR_DEFECTO, ...leer<Partial<PreferenciasLectura>>(CLAVE_PREF, {}) });
export const guardarPreferencias = (p: PreferenciasLectura) => escribir(CLAVE_PREF, p);

export const leerFavoritos = () => leer<Favorito[]>(CLAVE_FAV, []);

export function alternarFavorito(f: Omit<Favorito, "guardado">): boolean {
  const lista = leerFavoritos();
  const existe = lista.some((x) => x.id === f.id);
  escribir(CLAVE_FAV, existe ? lista.filter((x) => x.id !== f.id) : [{ ...f, guardado: new Date().toISOString() }, ...lista]);
  return !existe;
}

export const TAMANOS: Record<Tamano, string> = { normal: "text-lg", grande: "text-xl", "muy-grande": "text-2xl" };
