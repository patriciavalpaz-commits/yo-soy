// Puente entre el celular (localStorage) y la cuenta (Supabase con RLS).
// Al entrar: el perfil de la CUENTA manda (26 §c: nunca pisar en silencio lo que ya existe); si la cuenta es nueva,
// se sube lo que respondió en el recorrido. Las pausas se FUSIONAN (una pausa completada en cualquier lado cuenta).
// Después, cada cambio local se sube al momento. El user_id lo pone RLS: la política solo acepta el propio.

import type { SupabaseClient } from "@supabase/supabase-js";
import { guardarRespuestas, leerRespuestas, type Animo, type Experiencia, type Momento, type Peso } from "./onboarding";
import { leerPausas, reemplazarPausas, type Pausa } from "./progreso";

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

const CLAVE_ACCESO = "yosoy:acceso";

async function sincronizarPerfil(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data, error } = await supabase.from("perfiles").select("nombre, animo, animo_otro, pesos, experiencia, momento, dias, fondo").maybeSingle<FilaPerfil>();
  if (error) throw error;
  if (data) {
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
  const r = leerRespuestas();
  const { error: e2 } = await supabase.from("perfiles").insert({
    user_id: userId,
    nombre: (r?.nombre ?? "").slice(0, 40),
    animo: r?.animo ?? null,
    animo_otro: r?.animoOtro?.slice(0, 80) ?? null,
    pesos: r?.pesos ?? [],
    experiencia: r?.experiencia ?? null,
    momento: r?.momento ?? null,
    dias: r?.dias ?? 7,
    fondo: r?.fondo ?? false,
  });
  if (e2) throw e2;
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

async function sincronizarAcceso(supabase: SupabaseClient): Promise<void> {
  const { data, error } = await supabase.from("suscripciones").select("estado, vence").maybeSingle<{ estado: string; vence: string | null }>();
  if (error) throw error;
  // prueba/activa: acceso completo; atrasada (gracia) y cancelada: acceso hasta que vence lo ya pagado.
  // cortesia: acceso regalado a mano por la dueña desde el panel (no es venta), hasta su vencimiento.
  const conAcceso = ["prueba", "activa", "atrasada", "cancelada", "cortesia"];
  const vigente = data && conAcceso.includes(data.estado) && (!data.vence || new Date(data.vence) > new Date());
  // Solo presentación: el contenido de pago real se valida en el servidor (09/25).
  if (vigente) localStorage.setItem(CLAVE_ACCESO, "completo");
  else localStorage.removeItem(CLAVE_ACCESO);
}

/** Primera sincronización al abrir la app con sesión. */
export async function sincronizarTodo(supabase: SupabaseClient, userId: string): Promise<void> {
  await sincronizarPerfil(supabase, userId);
  await sincronizarPausas(supabase, userId);
  await sincronizarAcceso(supabase);
  window.dispatchEvent(new Event("yosoy:progreso"));
}

/** Sube una pausa recién guardada en el celular. */
export async function subirPausa(supabase: SupabaseClient, userId: string, p: Pausa): Promise<void> {
  const { error } = await supabase.from("pausas").upsert({ user_id: userId, fecha: p.fecha, animo: p.animo, completada: p.completada });
  if (error) throw error;
}
