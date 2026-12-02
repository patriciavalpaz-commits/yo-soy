// Límite de pedidos por hora para rutas públicas (27). Cuenta en la base (sirve en serverless) con la IP convertida
// en un hash firmado: nunca se guarda la IP real.
import "server-only";
import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

function claveDe(request: NextRequest, ruta: string): string {
  // En Vercel x-real-ip la pone la propia plataforma (la persona no puede inventarla).
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconocida";
  const sal = process.env.SUPABASE_SECRET_KEY ?? "";
  return `${ruta}:${crypto.createHmac("sha256", sal).update(ip).digest("base64url").slice(0, 32)}`;
}

/**
 * true = puede seguir. Si la base no responde se deja pasar (y se registra): esta ruta es la muestra GRATIS del
 * recorrido, y cortar a una clienta nueva por una falla nuestra cuesta más que una descarga de más.
 */
export async function dentroDelLimite(request: NextRequest, ruta: string, porHora: number): Promise<boolean> {
  const admin = supabaseAdmin();
  if (!admin) return true;
  const { data, error } = await admin.rpc("contar_pedido", { p_clave: claveDe(request, ruta), p_limite: porHora });
  if (error) {
    console.error("[limite] no se pudo contar el pedido", error.code);
    return true;
  }
  return data === true;
}
