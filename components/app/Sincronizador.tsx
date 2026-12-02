"use client";

// Mantiene la cuenta al día: al abrir la app fusiona el celular con la cuenta y luego sube cada pausa nueva.
// Si algo falla, la pausa sigue en el celular y se reintenta en la próxima apertura (nada se pierde).

import { useEffect } from "react";
import { rastrearVisitaApp } from "@/lib/analitica";
import { supabaseNavegador } from "@/lib/supabase/client";
import { sincronizarTodo, subirFavorito, subirPausa, subirPreferencias } from "@/lib/sincronizar";
import type { CambioFavorito, PreferenciasLectura } from "@/lib/lectura";
import type { Pausa } from "@/lib/progreso";

export function Sincronizador() {
  useEffect(() => {
    rastrearVisitaApp();
    const supabase = supabaseNavegador();
    if (!supabase) return;
    let userId: string | null = null;
    let activo = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!activo || !data.user) return;
      userId = data.user.id;
      sincronizarTodo(supabase, data.user.id).catch((e: unknown) => console.warn("[sincronizar] no se pudo sincronizar", e));
    });

    const alCambiar = (e: Event) => {
      const p = (e as CustomEvent<Pausa>).detail;
      if (!userId || !p) return;
      subirPausa(supabase, userId, p).catch((err: unknown) => console.warn("[sincronizar] la pausa quedó en el celular; se reintenta al volver", err));
    };
    const alFavorito = (e: Event) => {
      const c = (e as CustomEvent<CambioFavorito>).detail;
      if (!userId || !c) return;
      subirFavorito(supabase, userId, c.favorito, c.guardado).catch((err: unknown) => console.warn("[sincronizar] el versículo quedó en el celular; se sube al volver", err));
    };
    const alLectura = (e: Event) => {
      const p = (e as CustomEvent<PreferenciasLectura>).detail;
      if (!userId || !p) return;
      subirPreferencias(supabase, userId, p).catch((err: unknown) => console.warn("[sincronizar] la preferencia quedó en el celular", err));
    };
    window.addEventListener("yosoy:pausa-cambiada", alCambiar);
    window.addEventListener("yosoy:favorito-cambiado", alFavorito);
    window.addEventListener("yosoy:lectura-cambiada", alLectura);
    return () => {
      activo = false;
      window.removeEventListener("yosoy:pausa-cambiada", alCambiar);
      window.removeEventListener("yosoy:favorito-cambiado", alFavorito);
      window.removeEventListener("yosoy:lectura-cambiada", alLectura);
    };
  }, []);

  return null;
}
