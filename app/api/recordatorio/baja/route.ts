// Baja del recordatorio diario en un toque, desde el correo y sin iniciar sesión (enlace firmado). GET = enlace del
// correo; POST = "cancelar suscripción" automático del buzón (List-Unsubscribe-Post, RFC 8058).
import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { firmaValida } from "@/lib/recordatorio";

async function darDeBaja(request: NextRequest): Promise<boolean> {
  const u = request.nextUrl.searchParams.get("u") ?? "";
  const f = request.nextUrl.searchParams.get("f") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(u) || !f) return false;
  if (!firmaValida(u, f)) return false;
  const admin = supabaseAdmin();
  if (!admin) return false;
  const { error } = await admin.from("perfiles").update({ recordatorio: false }).eq("user_id", u);
  return !error;
}

function pagina(ok: boolean): NextResponse {
  const titulo = ok ? "Listo: ya no te enviaremos el recordatorio" : "Este enlace no es válido";
  const texto = ok
    ? "Puedes volver a activarlo cuando quieras en la app, en Yo › Tu pausa. Tu racha y tus pausas siguen intactas."
    : "Puede que esté incompleto. Desactiva el recordatorio desde la app, en Yo › Tu pausa, o escríbenos a hola@yosoycondios.com.";
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo} — Yo Soy</title></head>
<body style="margin:0;background:#F8F1E6;font-family:Arial,Helvetica,sans-serif;color:#2B1D12"><main style="max-width:480px;margin:0 auto;padding:48px 24px">
<h1 style="font-family:Georgia,serif;font-size:26px">${titulo}</h1><p style="font-size:16px;line-height:1.5;color:#6E5C4A">${texto}</p>
<p><a href="/app" style="display:inline-block;background:#2B1D12;color:#F8F1E6;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:12px">Ir a mi pausa</a></p></main></body></html>`;
  return new NextResponse(html, { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function GET(request: NextRequest) {
  return pagina(await darDeBaja(request));
}

export async function POST(request: NextRequest) {
  const ok = await darDeBaja(request);
  return new NextResponse(null, { status: ok ? 204 : 400 });
}
