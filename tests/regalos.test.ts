import { describe, expect, it } from "vitest";
import { AGENDA, REGALOS, TODOS_LOS_REGALOS, archivoDe, buscarRegalo, planRecibe, regalosAbiertos } from "@/lib/regalos";

describe("regalos", () => {
  it("la agenda 2027 es solo del plan anual (incluida su prueba) o de cortesía", () => {
    expect(planRecibe(AGENDA, { estado: "prueba", plan: "anual" })).toBe(true);
    expect(planRecibe(AGENDA, { estado: "activa", plan: "anual" })).toBe(true);
    expect(planRecibe(AGENDA, { estado: "cortesia", plan: null })).toBe(true);
    expect(planRecibe(AGENDA, { estado: "activa", plan: "mensual" })).toBe(false);
    expect(planRecibe(AGENDA, null)).toBe(false);
  });

  it("los otros regalos siguen siendo de cualquier plan completo", () => {
    for (const g of REGALOS) expect(planRecibe(g, { estado: "activa", plan: "mensual" })).toBe(true);
  });

  it("la agenda se entrega en Carta o A4; cualquier otro valor da Carta", () => {
    expect(archivoDe(AGENDA, "a4")).toBe("Agenda-2027-Yo-Soy-A4.pdf");
    expect(archivoDe(AGENDA, "carta")).toBe("Agenda-2027-Yo-Soy-Carta.pdf");
    expect(archivoDe(AGENDA, "../otro.pdf")).toBe("Agenda-2027-Yo-Soy-Carta.pdf");
    expect(archivoDe(REGALOS[0], "a4")).toBe(REGALOS[0].archivo);
  });

  it("los archivos de la agenda coinciden con la política del bucket (empiezan con agenda-2027-)", () => {
    expect(AGENDA.archivo.toLowerCase().startsWith("agenda-2027-")).toBe(true);
    expect(AGENDA.archivoA4?.toLowerCase().startsWith("agenda-2027-")).toBe(true);
    for (const g of REGALOS) expect(g.archivo.toLowerCase().startsWith("agenda-2027-")).toBe(false);
  });

  it("se encuentran todos por su id y no hay ids repetidos", () => {
    expect(new Set(TODOS_LOS_REGALOS.map((g) => g.id)).size).toBe(TODOS_LOS_REGALOS.length);
    expect(buscarRegalo("agenda-2027")).toBe(AGENDA);
    expect(buscarRegalo("no-existe")).toBeUndefined();
  });
});

describe("regalosAbiertos: se abren con el primer pago", () => {
  it("en la prueba gratis siguen cerrados", () => {
    expect(regalosAbiertos({ estado: "prueba", primer_cobro: null })).toBe(false);
  });
  it("si cancela durante la prueba (sin pagar) siguen cerrados", () => {
    expect(regalosAbiertos({ estado: "cancelada", primer_cobro: null })).toBe(false);
  });
  it("con el primer pago se abren, también si después cancela o se atrasa", () => {
    for (const estado of ["activa", "cancelada", "atrasada"]) expect(regalosAbiertos({ estado, primer_cobro: "2026-12-19T00:00:00Z" })).toBe(true);
  });
  it("cortesía los recibe siempre; sin plan o reembolsada, no", () => {
    expect(regalosAbiertos({ estado: "cortesia", primer_cobro: null })).toBe(true);
    expect(regalosAbiertos(null)).toBe(false);
    expect(regalosAbiertos({ estado: "reembolsada", primer_cobro: "2026-12-19T00:00:00Z" })).toBe(false);
  });
});
