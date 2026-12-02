// Enlace de baja del recordatorio, firmado (funciona sin sesión, desde el correo): HMAC del user_id con la clave del
// servidor. Nadie puede dar de baja a otra persona sin conocer la firma.
import "server-only";
import crypto from "node:crypto";

export function firmaBaja(userId: string): string {
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!clave) throw new Error("Falta SUPABASE_SECRET_KEY para firmar la baja del recordatorio.");
  return crypto.createHmac("sha256", clave).update(`baja-recordatorio:${userId}`).digest("base64url").slice(0, 32);
}

export function firmaValida(userId: string, firma: string): boolean {
  const esperada = Buffer.from(firmaBaja(userId));
  const recibida = Buffer.from(firma);
  return esperada.length === recibida.length && crypto.timingSafeEqual(esperada, recibida);
}
