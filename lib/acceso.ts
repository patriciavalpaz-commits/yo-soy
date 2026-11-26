// Envío del enlace de acceso (magic link — método primario de 26-AUTH-MODERNO, decisión Hotmart-first).
// El servicio real (Supabase Auth + correo propio) se conecta en la Sesión 6. Mientras tanto la función
// responde con honestidad que el envío aún no está activo: nunca finge haber enviado un correo.

export type ResultadoEnvio = { ok: true } | { ok: false; motivo: "no-configurado" | "fallo" };

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function correoValido(correo: string): boolean {
  return CORREO_VALIDO.test(correo.trim());
}

export async function enviarEnlaceDeAcceso(correo: string): Promise<ResultadoEnvio> {
  if (!correoValido(correo)) return { ok: false, motivo: "fallo" };
  const configurado = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  return configurado ? { ok: false, motivo: "fallo" } : { ok: false, motivo: "no-configurado" };
}
