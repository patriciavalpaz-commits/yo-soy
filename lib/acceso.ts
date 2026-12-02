// Acceso sin contraseña (26, decisión Hotmart-first): el correo trae ENLACE + CÓDIGO (6-8 dígitos según Supabase; hoy llegan 8).
// El código se escribe en el mismo navegador donde empezó (el fallo #1 del enlace solo es abrirlo en otro).
// Errores genéricos: nunca se revela si un correo existe (anti-enumeración).

import { supabaseNavegador } from "./supabase/client";
import { borrarCopiasSinConexion } from "@/components/comun/RegistrarSW";

export type ResultadoEnvio = { ok: true } | { ok: false; motivo: "no-configurado" | "fallo" | "espera" };
export type ResultadoCodigo = { ok: true } | { ok: false; motivo: "invalido" | "fallo" };

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function correoValido(correo: string): boolean {
  return CORREO_VALIDO.test(correo.trim());
}

export async function enviarEnlaceDeAcceso(correo: string, volver: "/admin" | null = null, versionAceptada: string | null = null): Promise<ResultadoEnvio> {
  if (!correoValido(correo)) return { ok: false, motivo: "fallo" };
  const supabase = supabaseNavegador();
  if (!supabase) return { ok: false, motivo: "no-configurado" };
  const { error } = await supabase.auth.signInWithOtp({
    email: correo.trim().toLowerCase(),
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback?${new URLSearchParams({ ...(volver ? { next: volver } : {}), ...(versionAceptada ? { consiente: versionAceptada } : {}) })}`,
      shouldCreateUser: !volver,
    },
  });
  if (!error) return { ok: true };
  console.warn("[acceso] no se pudo enviar el correo", error.status);
  return { ok: false, motivo: error.status === 429 ? "espera" : "fallo" };
}

export async function verificarCodigo(correo: string, codigo: string): Promise<ResultadoCodigo> {
  const supabase = supabaseNavegador();
  if (!supabase) return { ok: false, motivo: "fallo" };
  const limpio = codigo.replace(/\D/g, "");
  if (limpio.length < 6) return { ok: false, motivo: "invalido" };
  const { error } = await supabase.auth.verifyOtp({ email: correo.trim().toLowerCase(), token: limpio, type: "email" });
  if (!error) return { ok: true };
  console.warn("[acceso] código no válido", error.status);
  return { ok: false, motivo: error.status && error.status < 500 ? "invalido" : "fallo" };
}

export async function cerrarSesion(): Promise<void> {
  const supabase = supabaseNavegador();
  if (supabase) await supabase.auth.signOut();
  borrarCopiasSinConexion();
}
