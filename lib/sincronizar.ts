// Puente entre el celular (localStorage) y la cuenta (Supabase con RLS).
// Al entrar: el perfil de la CUENTA manda (26 §c: nunca pisar en silencio lo que ya existe); si la cuenta es nueva,
// se sube lo que respondió en el recorrido. Las pausas se FUSIONAN (una pausa completada en cualquier lado cuenta).
// Después, cada cambio local se sube al momento. El user_id lo pone RLS: la política solo acepta el propio.

import type { SupabaseClient } from "@supabase/supabase-js";
import { guardarRespuestas, leerRespuestas, respuestasPorSubir, respuestasSubidas, type Animo, type Experiencia, type Momento, type Peso } from "./onboarding";
import { leerPausas, reemplazarPausas, type Pausa } from "./progreso";
import { aplicarPreferencias, leerFavoritos, leerPreferencias, preferenciasElegidas, reemplazarFavoritos, type Favorito, type Modo, type PreferenciasLectura, type Tamano } from "./lectura";

interface FilaPerfil {
  nombre: string;
  animo: Animo | null;
  animo_otro: string | null;
  pesos: Peso[];
  experiencia: Experiencia | null;
  momento: Momento | null;
  dias: number;
  fondo: boolean;
}

interface FilaPausa {
  fecha: string;
  animo: Animo;
  completada: boolean;
}

const CLAVE_ACCESO_VIEJA = "yosoy:acceso";

async function sincronizarPerfil(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data, error } = await supabase.from("perfiles").select("nombre, animo, animo_otro, pesos, experiencia, momento, dias, fondo").maybeSingle<FilaPerfil>();
  if (error) throw error;
  const r = leerRespuestas();
  const fila = {
    nombre: (r?.nombre ?? "").slice(0, 40),
    animo: r?.animo ?? null,
    animo_otro: r?.animoOtro?.slice(0, 80) ?? null,
    pesos: r?.pesos ?? [],
    experiencia: r?.experiencia ?? null,
    momento: r?.momento ?? null,
    dias: r?.dias ?? 7,
    fondo: r?.fondo ?? false,
  };
  if (data) {
    // Lo que acaba de responder en ESTE celular (o una cuenta que aún no tenía respuestas) se sube; si no, manda la cuenta.
    if (r?.animo && r.momento && (respuestasPorSubir() || !data.animo || !data.momento)) {
      const { error: e1 } = await supabase.from("perfiles").update(fila).eq("user_id", userId);
      if (e1) throw e1;
      respuestasSubidas();
      return;
    }
    if (data.animo && data.momento) {
      guardarRespuestas({
        nombre: data.nombre,
        animo: data.animo,
        animoOtro: data.animo_otro ?? undefined,
        pesos: data.pesos,
        experiencia: data.experiencia ?? undefined,
        momento: data.momento,
        dias: data.dias,
        fondo: data.fondo,
      });
    }
    return;
  }
  const { error: e2 } = await supabase.from("perfiles").insert({ user_id: userId, ...fila });
  if (e2) throw e2;
  respuestasSubidas();
}

async function sincronizarPausas(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data, error } = await supabase.from("pausas").select("fecha, animo, completada").order("fecha", { ascending: false }).limit(400);
  if (error) throw error;
  const servidor = new Map((data as FilaPausa[]).map((p) => [p.fecha, p]));
  const fusion = new Map<string, Pausa>();
  const aSubir: Pausa[] = [];
  for (const p of servidor.values()) fusion.set(p.fecha, { fecha: p.fecha, animo: p.animo, completada: p.completada });
  for (const local of leerPausas()) {
    const s = servidor.get(local.fecha);
    if (!s) {
      fusion.set(local.fecha, local);
      aSubir.push(local);
    } else if (local.completada && !s.completada) {
      fusion.set(local.fecha, { ...s, completada: true });
      aSubir.push({ ...s, completada: true });
    }
  }
  if (aSubir.length) {
    const { error: e2 } = await supabase.from("pausas").upsert(aSubir.map((p) => ({ user_id: userId, ...p })));
    if (e2) throw e2;
  }
  reemplazarPausas([...fusion.values()]);
}

/** Versículos guardados: se FUSIONAN (uno guardado en cualquier celular queda). Preferencias: si las eligió en este
 *  celular, se suben; si no, se usan las de la cuenta. */
async function sincronizarLectura(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data, error } = await supabase.from("favoritos").select("id, codigo, capitulo, versiculo, cita, texto, guardado").limit(1000);
  if (error) throw error;
  const servidor = new Map((data as Favorito[]).map((f) => [f.id, f]));
  const locales = leerFavoritos();
  const aSubir = locales.filter((f) => !servidor.has(f.id));
  if (aSubir.length) {
    const { error: e1 } = await supabase.from("favoritos").upsert(aSubir.map((f) => ({ user_id: userId, ...f })));
    if (e1) throw e1;
  }
  reemplazarFavoritos([...servidor.values(), ...aSubir]);

  const { data: perfil, error: e2 } = await supabase
    .from("perfiles")
    .select("lectura_tamano, lectura_modo")
    .maybeSingle<{ lectura_tamano: Tamano | null; lectura_modo: Modo | null }>();
  if (e2) throw e2;
  if (!perfil) return;
  if (preferenciasElegidas()) await subirPreferencias(supabase, userId, leerPreferencias());
  else if (perfil.lectura_tamano && perfil.lectura_modo) aplicarPreferencias({ tamano: perfil.lectura_tamano, modo: perfil.lectura_modo });
}

export async function subirFavorito(supabase: SupabaseClient, userId: string, f: Favorito, guardado: boolean): Promise<void> {
  const { error } = guardado
    ? await supabase.from("favoritos").upsert({ user_id: userId, ...f })
    : await supabase.from("favoritos").delete().eq("user_id", userId).eq("id", f.id);
  if (error) throw error;
}

export async function subirPreferencias(supabase: SupabaseClient, userId: string, p: PreferenciasLectura): Promise<void> {
  const { error } = await supabase.from("perfiles").update({ lectura_tamano: p.tamano, lectura_modo: p.modo }).eq("user_id", userId);
  if (error) throw error;
}

/** Primera sincronización al abrir la app con sesión. */
export async function sincronizarTodo(supabase: SupabaseClient, userId: string): Promise<void> {
  await sincronizarPerfil(supabase, userId);
  await sincronizarPausas(supabase, userId);
  await sincronizarLectura(supabase, userId);
  // Zona horaria del celular: el recordatorio diario llega a SU hora, no a la del servidor.
  const zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (zona) await supabase.from("perfiles").update({ zona }).eq("user_id", userId);
  localStorage.removeItem(CLAVE_ACCESO_VIEJA); // restos de la versión anterior: ya no da acceso a nada
  window.dispatchEvent(new Event("yosoy:progreso"));
}

/** Sube una pausa recién guardada en el celular. */
export async function subirPausa(supabase: SupabaseClient, userId: string, p: Pausa): Promise<void> {
  const { error } = await supabase.from("pausas").upsert({ user_id: userId, fecha: p.fecha, animo: p.animo, completada: p.completada });
  if (error) throw error;
}
