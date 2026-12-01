// Correo entrante de hola@yosoycondios.com → Gmail de la dueña (soporte, 59). Resend recibe el correo y avisa aquí
// (evento email.received, solo metadatos). Verificamos la firma (esquema Svix: HMAC-SHA256 sobre "id.timestamp.cuerpo"
// con el secreto whsec_ decodificado, ventana de 5 min), pedimos el contenido a la API y lo reenviamos con
// "responder a" = la clienta. Idempotency-Key por correo: un reintento de Resend nunca duplica el reenvío.

import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

const REMITENTE = "Yo Soy <hola@yosoycondios.com>";
const TOLERANCIA_S = 300;

function firmaValida(cuerpo: string, id: string | null, ts: string | null, firmas: string | null, secreto: string): boolean {
  if (!id || !ts || !firmas) return false;
  const segundos = Number(ts);
  if (!Number.isFinite(segundos) || Math.abs(Date.now() / 1000 - segundos) > TOLERANCIA_S) return false;
  const clave = Buffer.from(secreto.replace(/^whsec_/, ""), "base64");
  const esperada = crypto.createHmac("sha256", clave).update(`${id}.${ts}.${cuerpo}`).digest();
  return firmas.split(" ").some((f) => {
    const [version, valor] = f.split(",");
    if (version !== "v1" || !valor) return false;
    const recibida = Buffer.from(valor, "base64");
    return recibida.length === esperada.length && crypto.timingSafeEqual(recibida, esperada);
  });
}

interface Evento {
  type?: string;
  data?: { email_id?: string; attachments?: unknown[] };
}

interface Recibido {
  from?: string;
  subject?: string | null;
  html?: string | null;
  text?: string | null;
  reply_to?: string[] | string | null;
}

function escapar(t: string): string {
  return t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

export async function POST(request: NextRequest) {
  const clave = process.env.RESEND_API_KEY;
  const secreto = process.env.RESEND_WEBHOOK_SECRET;
  const destino = process.env.CORREO_REENVIO;
  if (!clave || !secreto || !destino) {
    console.error("[correo-entrante] falta configuración del servidor");
    return NextResponse.json({ error: "no configurado" }, { status: 503 });
  }

  const cuerpo = await request.text();
  if (!firmaValida(cuerpo, request.headers.get("svix-id"), request.headers.get("svix-timestamp"), request.headers.get("svix-signature"), secreto)) {
    return NextResponse.json({ error: "no autorizado" }, { status: 401 });
  }

  let evento: Evento;
  try {
    evento = JSON.parse(cuerpo) as Evento;
  } catch {
    return NextResponse.json({ error: "cuerpo inválido" }, { status: 400 });
  }
  const emailId = evento.data?.email_id;
  if (evento.type !== "email.received" || !emailId || !/^[\w-]+$/.test(emailId)) {
    return NextResponse.json({ recibido: true, ignorado: evento.type ?? "desconocido" });
  }

  const r = await fetch(`https://api.resend.com/emails/receiving/${emailId}`, { headers: { Authorization: `Bearer ${clave}` } });
  if (!r.ok) {
    console.error("[correo-entrante] no se pudo leer el correo", r.status);
    return NextResponse.json({ error: "lectura" }, { status: 502 }); // 5xx → Resend reintenta
  }
  const correo = (await r.json()) as Recibido;
  const de = correo.from ?? "remitente desconocido";
  const responderA = (Array.isArray(correo.reply_to) ? correo.reply_to[0] : correo.reply_to) || correo.from;
  const adjuntos = evento.data?.attachments?.length ?? 0;
  const nota = `Mensaje recibido en hola@yosoycondios.com de ${de}.${adjuntos ? ` Traía ${adjuntos} archivo(s) adjunto(s): ábrelos desde Resend › Emails › Receiving.` : ""} Para contestarle, solo responde a este correo.`;

  const envio = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json", "Idempotency-Key": `reenvio-${emailId}` },
    body: JSON.stringify({
      from: REMITENTE,
      to: [destino],
      ...(responderA ? { reply_to: responderA } : {}),
      subject: `[Yo Soy] ${correo.subject?.trim() || "(sin asunto)"}`,
      html: `<p style="font-family:Arial,sans-serif;font-size:13px;color:#6B5444;border-bottom:1px solid #E8DFD3;padding-bottom:8px">${escapar(nota)}</p>${
        correo.html ?? `<pre style="font-family:Arial,sans-serif;white-space:pre-wrap">${escapar(correo.text ?? "")}</pre>`
      }`,
      text: `${nota}\n\n${correo.text ?? ""}`,
    }),
  });
  if (!envio.ok) {
    console.error("[correo-entrante] Resend rechazó el reenvío", envio.status);
    return NextResponse.json({ error: "reenvío" }, { status: 502 });
  }
  return NextResponse.json({ recibido: true, reenviado: true });
}
