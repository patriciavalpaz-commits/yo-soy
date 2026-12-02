import { describe, expect, it } from "vitest";
import { correoDe, detalleEconomico, hottokValido, idDeEvento, traducirEvento, venceSegun } from "@/lib/hotmart";

const DIA = 86_400_000;

describe("hottok", () => {
  it("acepta solo la clave exacta", () => {
    expect(hottokValido("abc", "abc")).toBe(true);
    expect(hottokValido("abd", "abc")).toBe(false);
    expect(hottokValido("", "abc")).toBe(false);
    expect(hottokValido(null, "abc")).toBe(false);
  });
});

describe("traducirEvento", () => {
  it("compra con precio 0 = prueba gratis; con precio = activa con venta", () => {
    expect(traducirEvento({ event: "PURCHASE_APPROVED", data: { purchase: { price: { value: 0 } } } })).toEqual({ estado: "prueba", economico: null });
    expect(traducirEvento({ event: "PURCHASE_APPROVED", data: { purchase: { price: { value: 24.99 } } } })).toEqual({ estado: "activa", economico: "venta" });
  });
  it("pagos fallidos, cancelaciones, reembolsos y contracargos", () => {
    expect(traducirEvento({ event: "PURCHASE_DELAYED" })?.estado).toBe("atrasada");
    expect(traducirEvento({ event: "SUBSCRIPTION_CANCELLATION" })?.estado).toBe("cancelada");
    expect(traducirEvento({ event: "PURCHASE_CANCELED" })?.estado).toBe("vencida");
    expect(traducirEvento({ event: "PURCHASE_REFUNDED" })).toEqual({ estado: "reembolsada", economico: "reembolso" });
    expect(traducirEvento({ event: "PURCHASE_CHARGEBACK" })).toEqual({ estado: "contracargo", economico: "contracargo" });
  });
  it("un evento desconocido nunca da acceso", () => {
    expect(traducirEvento({ event: "ALGO_RARO" })).toBeNull();
    expect(traducirEvento({})).toBeNull();
  });
});

describe("venceSegun", () => {
  const ahora = Date.UTC(2026, 11, 1);
  it("prueba 8 días, anual 368, mensual 34, atrasada 5 de gracia", () => {
    expect(venceSegun("prueba", "anual", ahora).getTime()).toBe(ahora + 8 * DIA);
    expect(venceSegun("activa", "anual", ahora).getTime()).toBe(ahora + 368 * DIA);
    expect(venceSegun("activa", "mensual", ahora).getTime()).toBe(ahora + 34 * DIA);
    expect(venceSegun("atrasada", "mensual", ahora).getTime()).toBe(ahora + 5 * DIA);
  });
  it("reembolso y contracargo cortan el acceso ya", () => {
    expect(venceSegun("reembolsada", "anual", ahora).getTime()).toBe(ahora);
    expect(venceSegun("contracargo", "anual", ahora).getTime()).toBe(ahora);
  });
});

describe("correoDe e idDeEvento", () => {
  it("normaliza el correo y rechaza basura", () => {
    expect(correoDe({ data: { buyer: { email: "  Ana@Correo.COM " } } })).toBe("ana@correo.com");
    expect(correoDe({ data: { subscription: { user: { email: "b@c.io" } } } })).toBe("b@c.io");
    expect(correoDe({ data: { buyer: { email: "no-es-correo" } } })).toBeNull();
  });
  it("id estable: el de Hotmart, o evento+transacción", () => {
    expect(idDeEvento({ id: "x1" })).toBe("x1");
    expect(idDeEvento({ event: "PURCHASE_APPROVED", data: { purchase: { transaction: "HP1" } } })).toBe("PURCHASE_APPROVED:HP1");
    expect(idDeEvento({ event: "PURCHASE_APPROVED" })).toBeNull();
  });
});

describe("detalleEconomico", () => {
  it("separa comisiones reales en centavos y limpia el origen", () => {
    const d = detalleEconomico({
      data: {
        purchase: { price: { value: 24.99 }, origin: { src: "ig<script>" } },
        commissions: [
          { source: "MARKETPLACE", value: 2.5 },
          { source: "PRODUCER", value: 22.49 },
        ],
      },
    });
    expect(d).toMatchObject({ montoMinor: 2499, comisionHotmartMinor: 250, netoMinor: 2249, comisionAfiliadoMinor: null, origen: "igscript" });
  });
  it("sin comisiones quedan en null (el panel las marca estimadas)", () => {
    expect(detalleEconomico({}).netoMinor).toBeNull();
  });
});
