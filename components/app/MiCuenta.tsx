"use client";

// Sección "Tu cuenta" en Yo: con qué correo entró y cerrar sesión (invalida la sesión en el servidor, 26).

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { cerrarSesion } from "@/lib/acceso";
import { EliminarCuenta } from "./EliminarCuenta";
import { supabaseNavegador } from "@/lib/supabase/client";

export function MiCuenta() {
  const router = useRouter();
  const [correo, setCorreo] = useState<string | null>(null);
  const [cargada, setCargada] = useState(false);
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    let activo = true;
    supabaseNavegador()
      ?.auth.getUser()
      .then(({ data }) => {
        if (!activo) return;
        setCorreo(data.user?.email ?? null);
        setCargada(true);
      });
    return () => {
      activo = false;
    };
  }, []);

  const salir = async () => {
    if (saliendo) return;
    setSaliendo(true);
    await cerrarSesion();
    router.push("/");
  };

  return (
    <section aria-label="Tu cuenta" className="mt-6">
      <h2 className="text-sm font-semibold">Tu cuenta</h2>
      <div className="mt-2 rounded-[var(--radius-card)] bg-[var(--surface)] shadow-[var(--shadow-1)]">
        <p className="min-h-12 truncate px-4 pt-3 text-sm text-[var(--text-secondary)]">
          {correo ? (
            <>
              Entraste con <strong className="font-semibold text-[var(--text-primary)]">{correo}</strong>
            </>
          ) : cargada ? (
            "No hay una cuenta abierta en este celular."
          ) : (
            "Cargando tu cuenta…"
          )}
        </p>
        <button
          type="button"
          onClick={salir}
          disabled={saliendo}
          aria-busy={saliendo}
          className="flex min-h-12 w-full items-center gap-2 border-t border-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] px-4 text-sm font-semibold disabled:opacity-60"
        >
          <LogOut size={18} aria-hidden="true" />
          {saliendo ? "Cerrando sesión…" : "Cerrar sesión"}
        </button>
      </div>
      {correo && <EliminarCuenta />}
    </section>
  );
}
