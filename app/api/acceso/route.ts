// ¿Esta cuenta tiene el plan completo? Lo responde el servidor con la sesión verificada (nunca el celular).
import { connection, NextResponse } from "next/server";
import { accesoActual } from "@/lib/pausa/acceso";

export async function GET() {
  await connection(); // siempre por pedido (depende de la sesión): nunca se prerenderiza
  try {
    const acceso = await accesoActual();
    return NextResponse.json({ acceso }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    console.error("[acceso] no se pudo revisar el plan", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "no se pudo revisar" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
