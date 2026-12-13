// Correos transaccionales de Yo Soy por Resend (18/58). Solo servidor. Idempotency-Key por evento: un reintento del
// webhook o de una tarea nunca manda el mismo correo dos veces. Si el envío falla, se registra y NO rompe el flujo
// que lo llamó (el acceso y el pago ya quedaron bien).
import "server-only";
import { CORREO_SOPORTE } from "@/lib/contacto";
import { PORTAL_HOTMART, PRECIO_ANUAL, PRECIO_MENSUAL } from "@/lib/suscripcion";
import { REGALOS } from "@/lib/regalos";

const REMITENTE = "Yo Soy <hola@yosoycondios.com>";
const sitio = () => process.env.NEXT_PUBLIC_SITE_URL ?? "https://yosoycondios.com";

export function escaparHtml(t: string): string {
  return t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

/** Plantilla común con la paleta Amanecer (en un correo no hay variables CSS: los colores van escritos). */
function plantilla(titulo: string, parrafos: string[], boton: { texto: string; url: string } | null, pie: string): string {
  return `<!doctype html><html lang="es"><body style="margin:0;background:#F8F1E6;font-family:Arial,Helvetica,sans-serif;color:#2B1D12">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
<h1 style="font-family:Georgia,serif;font-size:24px;margin:0 0 16px">${titulo}</h1>
${parrafos.map((p) => `<p style="font-size:16px;line-height:1.5">${p}</p>`).join("\n")}
${boton ? `<p style="margin:24px 0"><a href="${boton.url}" style="display:inline-block;background:#2B1D12;color:#F8F1E6;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:12px">${boton.texto}</a></p>` : ""}
<p style="font-size:14px;line-height:1.5;color:#6B5444">${pie}</p>
<p style="font-size:14px;line-height:1.5;color:#6B5444">Con cariño,<br>Patricia · Yo Soy</p>
</div></body></html>`;
}

async function enviar(para: string, asunto: string, html: string, texto: string, claveUnica: string, cabeceras?: Record<string, string>): Promise<boolean> {
  const clave = process.env.RESEND_API_KEY;
  if (!clave) {
    console.error("[correo] falta RESEND_API_KEY");
    return false;
  }
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json", "Idempotency-Key": claveUnica },
      body: JSON.stringify({ from: REMITENTE, to: [para], reply_to: CORREO_SOPORTE, subject: asunto, html, text: texto, ...(cabeceras ? { headers: cabeceras } : {}) }),
    });
    if (!r.ok) console.error("[correo] Resend rechazó el envío", r.status);
    return r.ok;
  } catch (e) {
    console.error("[correo] no se pudo enviar", e instanceof Error ? e.message : e);
    return false;
  }
}

/** Bienvenida al empezar la prueba gratis o al comprar el plan mensual: cómo entrar y qué sigue. */
export function correoBienvenida(para: string, plan: "anual" | "mensual" | null, enPrueba: boolean, eventoId: string): Promise<boolean> {
  const entrar = `${sitio()}/entrar`;
  const queSigue = enPrueba
    ? `Tienes 7 días gratis. Te escribiremos antes de que termine, y si decides seguir se cobrarán ${PRECIO_ANUAL} por un año. Si no, cancelas antes y no pagas nada.`
    : `Tu plan ${plan === "anual" ? `anual (${PRECIO_ANUAL} al año)` : `mensual (${PRECIO_MENSUAL} al mes)`} ya está activo. Puedes cancelar cuando quieras desde Yo › Mi plan.`;
  // La Agenda 2027 es regalo solo del plan anual (la prueba gratis siempre es del anual).
  const conAgenda = plan === "anual" || enPrueba;
  const html = plantilla(
    "Tu pausa con Dios ya te espera",
    [
      "¡Qué alegría tenerte en Yo Soy!",
      `${escaparHtml(queSigue)}`,
      "Para entrar, toca el botón y escribe <strong>este mismo correo</strong>: te llegará un enlace y un código. No necesitas contraseña.",
      `<strong>${enPrueba ? "Tus regalos se abren con tu primer pago" : "Tus regalos te esperan dentro de la app"}:</strong> ${conAgenda ? "tu Agenda 2027 Yo Soy, " : ""}tu cuaderno «30 noches en paz» y 3 PDF (${REGALOS.slice(1)
        .map((g) => `«${g.titulo}»`)
        .join(", ")}). ${enPrueba ? "Ese día los descargas en Yo › Mis regalos." : "Los descargas en Yo › Mis regalos."}`,
    ],
    { texto: "Entrar a mi pausa", url: entrar },
    "Tienes la Garantía de Paz: 7 días después de tu primer pago para pedir el reembolso total, sin preguntas. Si algo no funciona, responde a este correo.",
  );
  const texto = [
    "¡Qué alegría tenerte en Yo Soy!",
    "",
    queSigue,
    "",
    `Entra con este mismo correo en: ${entrar}`,
    "",
    `Tus regalos (${conAgenda ? "tu Agenda 2027 Yo Soy, " : ""}tu cuaderno «30 noches en paz» y 3 PDF) ${enPrueba ? "se abren con tu primer pago" : "te esperan"} en Yo › Mis regalos: ${sitio()}/app/yo#regalos`,
    "",
    "Con cariño,",
    "Patricia · Yo Soy",
  ].join("\n");
  return enviar(para, "Bienvenida a Yo Soy: así entras a tu pausa", html, texto, `bienvenida-${eventoId}`);
}

/** Pago rechazado (dunning, 58): ella SÍ quería seguir; se le da el camino directo para actualizar la tarjeta. */
export function correoPagoFallido(para: string, eventoId: string): Promise<boolean> {
  const html = plantilla(
    "Tu pago no pudo procesarse",
    [
      "Hola, Hotmart no pudo cobrar tu plan de Yo Soy. Suele pasar cuando la tarjeta venció o el banco la bloqueó por seguridad.",
      "<strong>Tu pausa sigue disponible unos días</strong> mientras lo resuelves. Para no perderla, actualiza tu tarjeta en Hotmart: Mis compras › Yo Soy › Actualizar forma de pago.",
    ],
    { texto: "Actualizar mi tarjeta", url: PORTAL_HOTMART },
    "Si prefieres no continuar, no tienes que hacer nada. Si tienes dudas, responde a este correo y te ayudamos.",
  );
  const texto = [
    "Hola, Hotmart no pudo cobrar tu plan de Yo Soy.",
    "Tu pausa sigue disponible unos días mientras lo resuelves.",
    `Actualiza tu tarjeta aquí: ${PORTAL_HOTMART} (Mis compras › Yo Soy › Actualizar forma de pago).`,
    "",
    "Con cariño,",
    "Patricia · Yo Soy",
  ].join("\n");
  return enviar(para, "Tu pago de Yo Soy no pasó: actualiza tu tarjeta", html, texto, `pago-fallido-${eventoId}`);
}

const SALUDO_MOMENTO: Record<string, string> = {
  despertar: "Antes de que empiece la prisa del día",
  descanso: "Un respiro en medio de tu día",
  dormir: "Antes de dormir, deja todo en sus manos",
};

/** Recordatorio diario a su momento (24): versículo del día + botón a su pausa + baja en un toque (y en la cabecera). */
/** Asuntos del recordatorio: cambian cada día (el mismo asunto diario se vuelve invisible en la bandeja). */
export const ASUNTOS_RECORDATORIO = [
  (n: string) => `${n}tu pausa de hoy te espera`,
  (n: string) => `${n}3 minutos con Dios antes de seguir`,
  (n: string) => `${n}hoy tienes un versículo nuevo`,
  (n: string) => `${n}¿cómo llegas hoy?`,
  (n: string) => `${n}un respiro para tu corazón`,
  (n: string) => `${n}Dios tiene algo para tu día`,
  (n: string) => `${n}tu momento de paz está listo`,
];

/** Asunto del día (determinístico por fecha) con la racha si la hay. */
export function asuntoRecordatorio(nombre: string | null, dia: string, racha: number): string {
  if (racha >= 2) return `${nombre ? `${nombre}, l` : "L"}levas ${racha} días seguidos: no la sueltes hoy`;
  const n = nombre ? `${nombre}, ` : "";
  const indice = Math.floor(Date.parse(`${dia}T12:00:00Z`) / 86_400_000) % ASUNTOS_RECORDATORIO.length;
  const asunto = ASUNTOS_RECORDATORIO[indice](n);
  return n ? asunto : asunto.replace(/^(¿?)(.)/, (_m, signo: string, letra: string) => signo + letra.toUpperCase());
}

export function correoRecordatorio(
  para: string,
  nombre: string | null,
  momento: string,
  v: { cita: string; texto: string },
  userId: string,
  firma: string,
  dia: string,
  racha = 0,
): Promise<boolean> {
  const asunto = asuntoRecordatorio(nombre, dia, racha);
  const lineaRacha = racha >= 2 ? `Llevas ${racha} días seguidos con Dios. Hoy la sumas en 3 minutos.` : null;
  const baja = `${sitio()}/api/recordatorio/baja?u=${encodeURIComponent(userId)}&f=${encodeURIComponent(firma)}`;
  const saludo = SALUDO_MOMENTO[momento] ?? "Tu momento con Dios";
  const html = plantilla(
    `${nombre ? `${escaparHtml(nombre)}, tu` : "Tu"} pausa de hoy te espera`,
    [
      `${saludo}: 3 minutos para ti y para Dios.`,
      ...(lineaRacha ? [`<strong>${lineaRacha}</strong>`] : []),
      `<span style="display:block;border-left:3px solid #C8873F;padding-left:12px;font-family:Georgia,serif;font-size:18px">«${escaparHtml(v.texto)}»<br><span style="font-size:13px;color:#8F5822">${escaparHtml(v.cita)} · Reina-Valera 1909</span></span>`,
    ],
    { texto: "Hacer mi pausa", url: `${sitio()}/app/orar` },
    `¿Prefieres no recibir este recordatorio? <a href="${baja}" style="color:#8F5822">Desactívalo aquí</a> (también desde Yo › Tu pausa).`,
  );
  const texto = [`${saludo}: 3 minutos para ti y para Dios.`, ...(lineaRacha ? [lineaRacha] : []), "", `«${v.texto}» — ${v.cita}`, "", `Haz tu pausa: ${sitio()}/app/orar`, "", `Desactivar este recordatorio: ${baja}`].join("\n");
  return enviar(para, asunto, html, texto, `recordatorio-${userId}-${dia}`, {
    "List-Unsubscribe": `<${baja}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  });
}
