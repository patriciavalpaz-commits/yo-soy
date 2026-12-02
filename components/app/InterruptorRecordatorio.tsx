"use client";

// "Recordatorio por correo" en Yo › Tu pausa: se lee y se cambia en SU perfil (RLS: solo el propio). Respuesta
// optimista con vuelta atrás si falla, y el estado se anuncia a lectores de pantalla.
import { useEffect, useState } from "react";
import { supabaseNavegador } from "@/lib/supabase/client";

const HORA: Record<string, string> = { despertar: "7:00 a. m.", descanso: "1:00 p. m.", dormir: "9:00 p. m." };

export function InterruptorRecordatorio({ momento }: { momento?: string }) {
  const [activo, setActivo] = useState<boolean | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let vivo = true;
    const supabase = supabaseNavegador();
    supabase
      ?.from("perfiles")
      .select("recordatorio")
      .maybeSingle<{ recordatorio: boolean }>()
      .then(({ data }) => {
        if (vivo && data) setActivo(data.recordatorio);
      });
    return () => {
      vivo = false;
    };
  }, []);

  if (activo === null) return null; // sin cuenta o sin perfil todavía: no hay a quién recordarle

  const cambiar = async () => {
    const supabase = supabaseNavegador();
    if (!supabase) return;
    const nuevo = !activo;
    setActivo(nuevo);
    setError(false);
    const { data: u } = await supabase.auth.getUser();
    const { error: e } = await supabase.from("perfiles").update({ recordatorio: nuevo }).eq("user_id", u.user?.id ?? "");
    if (e) {
      setActivo(!nuevo);
      setError(true);
    }
  };

  return (
    <li className="px-4 py-3 text-sm">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span>
          <span className="block">Recordatorio por correo</span>
          <span className="block text-xs text-[var(--text-secondary)]">
            {activo ? `Cada día a las ${HORA[momento ?? ""] ?? "la hora de tu momento"}, si aún no hiciste tu pausa` : "Apagado"}
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={activo}
          aria-label="Recordatorio diario por correo"
          onClick={cambiar}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${activo ? "bg-[var(--accent)]" : "bg-[var(--surface-2)]"}`}
        >
          <span className={`absolute top-1 size-5 rounded-full bg-[var(--surface)] shadow-[var(--shadow-1)] transition-transform ${activo ? "translate-x-6" : "translate-x-1"}`} />
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-[var(--error)]">
          No pudimos guardar el cambio. Revisa tu conexión e inténtalo otra vez.
        </p>
      )}
    </li>
  );
}
