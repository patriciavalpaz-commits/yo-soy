import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

// Base simulada: registra cada llamada para comprobar QUÉ haría el webhook, sin tocar la base real.
const llamadas: { rpc: { fn: string; args: Record<string, unknown> }[]; log: unknown[] } = { rpc: [], log: [] };
let estadoPrevio: string | null = null;
let resultadoRpc = "aplicado";

function cadena(final: unknown) {
  const c: Record<string, unknown> = {};
  for (const m of ["select", "eq", "is", "update", "order", "limit"]) c[m] = () => c;
  c.maybeSingle = async () => final;
  c.then = (ok: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(ok);
  return c;
}
const admin = {
  from: (tabla: string) => {
    if (tabla === "webhook_log") return { insert: async (fila: unknown) => (llamadas.log.push(fila), { error: null }) };
    return cadena({ data: estadoPrevio ? { estado: estadoPrevio } : null, error: null });
  },
  rpc: async (fn: string, args: Record<string, unknown>) => {
    llamadas.rpc.push({ fn, args });
    if (fn === "usuario_por_correo") return { data: "u-1", error: null };
    return { data: { status: resultadoRpc }, error: null };
  },
  auth: { admin: { createUser: async () => ({ data: { user: { id: "u-nueva" } }, error: null }) } },
};
vi.mock("@supabase/supabase-js", () => ({ createClient: () => admin }));
const bienvenida = vi.fn(async () => true);
const pagoFallido = vi.fn(async () => true);
vi.mock("@/lib/correo", () => ({ correoBienvenida: bienvenida, correoPagoFallido: pagoFallido }));

const { POST } = await import("@/app/api/webhooks/hotmart/route");

const evento = (event: string, precio: number, extra: Record<string, unknown> = {}) => ({
  id: `ev-${event}-${precio}`,
  event,
  data: { product: { id: 123 }, buyer: { email: "ana@correo.com" }, purchase: { transaction: "HP1", offer: { code: "ANUAL" }, price: { value: precio, currency_value: "USD" } }, ...extra },
});
const enviar = (cuerpo: unknown, hottok = "secreto") =>
  POST(new NextRequest("https://yosoycondios.com/api/webhooks/hotmart", { method: "POST", body: JSON.stringify(cuerpo), headers: { "x-hotmart-hottok": hottok } }));

beforeEach(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
    SUPABASE_SECRET_KEY: "s",
    HOTMART_HOTTOK: "secreto",
    HOTMART_PRODUCTO_ID: "123",
    HOTMART_OFERTA_ANUAL: "ANUAL",
    HOTMART_OFERTA_MENSUAL: "MENSUAL",
  });
  llamadas.rpc = [];
  llamadas.log = [];
  estadoPrevio = null;
  resultadoRpc = "aplicado";
  bienvenida.mockClear();
  pagoFallido.mockClear();
});

const aplicar = () => llamadas.rpc.find((r) => r.fn === "aplicar_evento_hotmart")?.args;

describe("webhook de Hotmart", () => {
  it("sin configuración no procesa nada (503)", async () => {
    delete process.env.HOTMART_HOTTOK;
    expect((await enviar(evento("PURCHASE_APPROVED", 0))).status).toBe(503);
  });
  it("clave falsa → 401 y no toca suscripciones", async () => {
    const r = await enviar(evento("PURCHASE_APPROVED", 24.99), "falsa");
    expect(r.status).toBe(401);
    expect(aplicar()).toBeUndefined();
  });
  it("producto ajeno → se ignora sin dar acceso", async () => {
    const e = evento("PURCHASE_APPROVED", 24.99);
    e.data.product.id = 999;
    await enviar(e);
    expect(aplicar()).toBeUndefined();
  });
  it("oferta ajena del mismo producto → se ignora", async () => {
    const e = evento("PURCHASE_APPROVED", 24.99);
    e.data.purchase.offer.code = "OTRA";
    await enviar(e);
    expect(aplicar()).toBeUndefined();
  });
  it("inicio de prueba: estado prueba, plan anual y correo de bienvenida", async () => {
    await enviar(evento("PURCHASE_APPROVED", 0));
    expect(aplicar()).toMatchObject({ p_estado: "prueba", p_plan: "anual", p_economico: null });
    expect(bienvenida).toHaveBeenCalledWith("ana@correo.com", "anual", true, "ev-PURCHASE_APPROVED-0");
  });
  it("cobro del día 7 tras la prueba: activa con venta, sin repetir la bienvenida", async () => {
    estadoPrevio = "prueba";
    await enviar(evento("PURCHASE_APPROVED", 24.99));
    expect(aplicar()).toMatchObject({ p_estado: "activa", p_economico: "venta", p_monto: 24.99, p_moneda: "USD" });
    expect(bienvenida).not.toHaveBeenCalled();
  });
  it("pago rechazado: estado atrasada y correo para actualizar la tarjeta (una sola vez)", async () => {
    estadoPrevio = "activa";
    await enviar(evento("PURCHASE_DELAYED", 24.99));
    expect(aplicar()).toMatchObject({ p_estado: "atrasada" });
    expect(pagoFallido).toHaveBeenCalledTimes(1);
    estadoPrevio = "atrasada";
    await enviar(evento("PURCHASE_DELAYED", 24.99));
    expect(pagoFallido).toHaveBeenCalledTimes(1);
  });
  it("evento repetido (duplicado): no manda correos otra vez", async () => {
    resultadoRpc = "duplicado";
    await enviar(evento("PURCHASE_APPROVED", 0));
    expect(bienvenida).not.toHaveBeenCalled();
  });
  it("COMPLETE de una prueba ya cancelada o ya pagada: no toca la suscripción ni manda correo", async () => {
    for (const antes of ["cancelada", "vencida", "prueba", "activa", "reembolsada"]) {
      estadoPrevio = antes;
      expect((await enviar(evento("PURCHASE_COMPLETE", 0))).status).toBe(200);
    }
    expect(aplicar()).toBeUndefined();
    expect(bienvenida).not.toHaveBeenCalled();
  });
  it("COMPLETE sin APPROVED previo: sí da acceso", async () => {
    await enviar(evento("PURCHASE_COMPLETE", 0));
    expect(aplicar()).toMatchObject({ p_estado: "prueba" });
  });
  it("COMPLETE de un cobro tras cancelar: anota la venta y sigue cancelada", async () => {
    estadoPrevio = "cancelada";
    await enviar(evento("PURCHASE_COMPLETE", 24.99));
    expect(aplicar()).toMatchObject({ p_estado: "cancelada", p_economico: "venta" });
    expect(bienvenida).not.toHaveBeenCalled();
  });
  it("COMPLETE de un cobro en curso: sigue activa", async () => {
    estadoPrevio = "activa";
    await enviar(evento("PURCHASE_COMPLETE", 24.99));
    expect(aplicar()).toMatchObject({ p_estado: "activa" });
  });
  it("reembolso corta el acceso", async () => {
    await enviar(evento("PURCHASE_REFUNDED", 24.99));
    const a = aplicar();
    expect(a).toMatchObject({ p_estado: "reembolsada", p_economico: "reembolso" });
    expect(new Date(String(a?.p_vence)).getTime()).toBeLessThanOrEqual(Date.now());
  });
  it("cuerpo que no es JSON → 400", async () => {
    const r = await POST(new NextRequest("https://yosoycondios.com/api/webhooks/hotmart", { method: "POST", body: "{roto", headers: { "x-hotmart-hottok": "secreto" } }));
    expect(r.status).toBe(400);
  });
});
