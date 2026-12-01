// Aviso antes del primer cobro (gate 61 + 58 "avisar aunque cueste"): una vez al día (Vercel Cron) busca las pruebas
// gratis cuyo cobro llega en ≤2 días y manda UN correo por cuenta. La fila se RECLAMA antes de enviar (update
// condicionado) para que dos corridas nunca dupliquen; si el envío falla, se libera para reintentar mañana.
// Solo lo puede llamar Vercel Cron (Authorization: Bearer CRON_SECRET, comparado en tiempo constante).

import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { CORREO_SOPORTE } from "@/lib/contacto";
import { PORTAL_HOTMART, PRECIO_ANUAL } from "@/lib/suscripcion";

const DIA_MS = 86_400_000;
const REMITENTE = "Yo Soy <hola@yosoycondios.com>";
const ZONA = "America/Bogota";

function autorizado(cabecera: string | null, secreto: string): boolean {
  const a = crypto.createHash("sha256").update(cabecera ?? "").digest();
  const b = crypto.createHash("sha256").update(`Bearer ${secreto}`).digest();
  return crypto.timingSafeEqual(a, b);
}

function escapar(t: string): string {
  return t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

function correoHtml(nombre: string | null, fecha: string, sitio: string): string {
  const saludo = nombre ? `Hola, ${escapar(nombre)}:` : "Hola:";
  return `<!doctype html><html lang="es"><body style="margin:0;background:#F8F1E6;font-family:Arial,Helvetica,sans-serif;color:#2B1D12">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
<h1 style="font-family:Georgia,serif;font-size:24px;margin:0 0 16px">Tu prueba gratis termina el ${fecha}</h1>
<p style="font-size:16px;line-height:1.5">${saludo}</p>
<p style="font-size:16px;line-height:1.5">Te escribimos como te prometimos: tu prueba gratis de Yo Soy termina el <strong>${fecha}</strong>. Ese día Hotmart cobrará <strong>${PRECIO_ANUAL}</strong> por tu plan anual (un año completo de tu pausa diaria con Dios).</p>
<p style="font-size:16px;line-height:1.5"><strong>Si quieres seguir</strong>, no tienes que hacer nada.</p>
<p style="font-size:16px;line-height:1.5"><strong>Si prefieres no continuar</strong>, cancela antes de esa fecha y no se te cobra nada: entra a Hotmart con el correo de tu compra y ve a Mis compras › Yo Soy › Cancelar suscripción.</p>
<p style="margin:24px 0"><a href="${PORTAL_HOTMART}" style="display:inline-block;background:#2B1D12;color:#F8F1E6;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:12px">Ver mi compra en Hotmart</a></p>
<p style="font-size:14px;line-height:1.5;color:#6B5444">Y si después del cobro sientes que no es para ti, tienes la Garantía de Paz: 7 días después del cobro para pedir el reembolso total, sin preguntas.</p>
<p style="font-size:14px;line-height:1.5;color:#6B5444">Tu pausa de hoy te espera en <a href="${sitio}/app" style="color:#8F5822">${sitio.replace(/^https?:\/\//, "")}</a>.</p>
<p style="font-size:14px;line-height:1.5;color:#6B5444">Con cariño,<br>Patricia · Yo Soy</p>
</div></body></html>`;
}

function correoTexto(nombre: string | null, fecha: string): string {
  return [
    nombre ? `Hola, ${nombre}:` : "Hola:",
    "",
    `Tu prueba gratis de Yo Soy termina el ${fecha}. Ese día Hotmart cobrará ${PRECIO_ANUAL} por tu plan anual.`,
    "",
    "Si quieres seguir, no tienes que hacer nada.",
    `Si prefieres no continuar, cancela antes de esa fecha y no se te cobra nada: ${PORTAL_HOTMART} (Mis compras › Yo Soy › Cancelar suscripción).`,
    "",
    "Garantía de Paz: 7 días después del cobro para pedir el reembolso total, sin preguntas.",
    "",
    "Con cariño,",
    "Patricia · Yo Soy",
  ].join("\n");
}

interface Pendiente {
  user_id: string;
  prueba_termina: string;
}

export async function GET(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secreta = process.env.SUPABASE_SECRET_KEY;
  const resend = process.env.RESEND_API_KEY;
  const cron = process.env.CRON_SECRET;
  if (!url || !secreta || !resend || !cron) {
    console.error("[aviso-prueba] falta configuración del servidor");
    return NextResponse.json({ error: "no configurado" }, { status: 503 });
  }
  if (!autorizado(request.headers.get("authorization"), cron)) {
    return NextResponse.json({ error: "no autorizado" }, { status: 401 });
  }

  const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yosoycondios.com";
  const admin = createClient(url, secreta, { auth: { persistSession: false, autoRefreshToken: false } });
  const ahora = new Date();
  // prueba_termina = día del cobro + 1 (margen del webhook). Cobro en ≤2 días ⇔ prueba_termina ≤ ahora + 3 días.
  const { data, error } = await admin
    .from("suscripciones")
    .select("user_id, prueba_termina")
    .eq("estado", "prueba")
    .is("aviso_prueba_enviado", null)
    .gt("prueba_termina", ahora.toISOString())
    .lte("prueba_termina", new Date(ahora.getTime() + 3 * DIA_MS).toISOString())
    .limit(200)
    .returns<Pendiente[]>();
  if (error) {
    console.error("[aviso-prueba] no se pudo leer", error.code);
    return NextResponse.json({ error: "lectura" }, { status: 500 });
  }

  let enviados = 0;
  let fallidos = 0;
  for (const fila of data ?? []) {
    // Reclamo atómico: solo una corrida gana la fila.
    const { data: reclamada, error: eReclamo } = await admin
      .from("suscripciones")
      .update({ aviso_prueba_enviado: new Date().toISOString() })
      .eq("user_id", fila.user_id)
      .eq("estado", "prueba")
      .is("aviso_prueba_enviado", null)
      .select("user_id");
    if (eReclamo || !reclamada?.length) continue;

    const liberar = async () => {
      await admin.from("suscripciones").update({ aviso_prueba_enviado: null }).eq("user_id", fila.user_id);
      fallidos++;
    };

    const { data: usuario, error: eUsuario } = await admin.auth.admin.getUserById(fila.user_id);
    const correo = usuario?.user?.email;
    if (eUsuario || !correo) {
      await liberar();
      continue;
    }
    const { data: perfil } = await admin.from("perfiles").select("nombre").eq("user_id", fila.user_id).maybeSingle<{ nombre: string | null }>();
    const nombre = perfil?.nombre?.trim() || null;
    const fecha = new Date(new Date(fila.prueba_termina).getTime() - DIA_MS).toLocaleDateString("es", { day: "numeric", month: "long", timeZone: ZONA });

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resend}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `aviso-prueba-${fila.user_id}-${fila.prueba_termina}`,
      },
      body: JSON.stringify({
        from: REMITENTE,
        to: [correo],
        reply_to: CORREO_SOPORTE,
        subject: `Tu prueba gratis de Yo Soy termina el ${fecha}`,
        html: correoHtml(nombre, fecha, sitio),
        text: correoTexto(nombre, fecha),
      }),
    });
    if (r.ok) enviados++;
    else {
      console.error("[aviso-prueba] Resend rechazó el envío", r.status);
      await liberar();
    }
  }

  return NextResponse.json({ revisados: data?.length ?? 0, enviados, fallidos });
}
