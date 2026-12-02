// Preferencias de lectura de la Biblia (tamaño y modo) y versículos guardados. El celular es la copia rápida; con
// cuenta, cada cambio avisa al Sincronizador (eventos yosoy:favorito-cambiado / yosoy:lectura-cambiada) y sube a Supabase.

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
export function guardarPreferencias(p: PreferenciasLectura): void {
  escribir(CLAVE_PREF, p);
  window.dispatchEvent(new CustomEvent<PreferenciasLectura>("yosoy:lectura-cambiada", { detail: p }));
}

/** ¿Eligió tamaño o modo en este celular alguna vez? (si no, manda lo que tenga la cuenta). */
export function preferenciasElegidas(): boolean {
  try {
    return localStorage.getItem(CLAVE_PREF) !== null;
  } catch {
    return false; // sin almacenamiento no hay nada elegido aquí
  }
}

/** Aplica lo que vino de la cuenta (no vuelve a subirlo). */
export const aplicarPreferencias = (p: PreferenciasLectura) => escribir(CLAVE_PREF, p);

export const leerFavoritos = () => leer<Favorito[]>(CLAVE_FAV, []);

export interface CambioFavorito {
  favorito: Favorito;
  guardado: boolean;
}

/** Reemplaza la lista local por la ya fusionada con la cuenta (lo usa el Sincronizador). */
export function reemplazarFavoritos(lista: Favorito[]): void {
  escribir(CLAVE_FAV, [...lista].sort((a, b) => b.guardado.localeCompare(a.guardado)));
}

export function alternarFavorito(f: Omit<Favorito, "guardado">): boolean {
  const lista = leerFavoritos();
  const existe = lista.some((x) => x.id === f.id);
  const nuevo: Favorito = { ...f, guardado: new Date().toISOString() };
  escribir(CLAVE_FAV, existe ? lista.filter((x) => x.id !== f.id) : [nuevo, ...lista]);
  window.dispatchEvent(new CustomEvent<CambioFavorito>("yosoy:favorito-cambiado", { detail: { favorito: nuevo, guardado: !existe } }));
  return !existe;
}

export const TAMANOS: Record<Tamano, string> = { normal: "text-lg", grande: "text-xl", "muy-grande": "text-2xl" };
