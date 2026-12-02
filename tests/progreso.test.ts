import { describe, expect, it } from "vitest";
import { animoFrecuente, calcularRacha, sumarDias, type Pausa } from "@/lib/progreso";

const hecha = (fecha: string): Pausa => ({ fecha, animo: "cansada", completada: true });
const dias = (desde: string, n: number) => Array.from({ length: n }, (_, i) => hecha(sumarDias(desde, -i)));

describe("racha amable", () => {
  it("cuenta días seguidos hasta hoy", () => {
    expect(calcularRacha(dias("2026-12-01", 5), "2026-12-01")).toEqual({ dias: 5, hoyHecha: true, graciaUsada: false });
  });
  it("si hoy aún no ora, la racha de ayer sigue viva", () => {
    expect(calcularRacha(dias("2026-11-30", 3), "2026-12-01")).toMatchObject({ dias: 3, hoyHecha: false });
  });
  it("un día sin pausa se perdona (día de gracia)", () => {
    const p = [...dias("2026-12-01", 2), ...dias("2026-11-28", 3)]; // falta el 29
    expect(calcularRacha(p, "2026-12-01")).toEqual({ dias: 5, hoyHecha: true, graciaUsada: true });
  });
  it("dos días seguidos sin pausa sí la cortan", () => {
    const p = [...dias("2026-12-01", 2), ...dias("2026-11-27", 3)]; // faltan 28 y 29
    expect(calcularRacha(p, "2026-12-01").dias).toBe(2);
  });
  it("sin pausas, racha 0", () => {
    expect(calcularRacha([], "2026-12-01")).toEqual({ dias: 0, hoyHecha: false, graciaUsada: false });
  });
  it("cambio de mes y de año", () => {
    expect(sumarDias("2026-01-01", -1)).toBe("2025-12-31");
    expect(sumarDias("2026-02-28", 1)).toBe("2026-03-01");
  });
});

describe("ánimo frecuente", () => {
  it("necesita al menos 2 días y elige el más repetido", () => {
    expect(animoFrecuente([hecha("2026-12-01")], "2026-12-01")).toBeNull();
    const p: Pausa[] = [hecha("2026-12-01"), hecha("2026-11-30"), { fecha: "2026-11-29", animo: "ansiosa", completada: true }];
    expect(animoFrecuente(p, "2026-12-01")).toEqual({ animo: "cansada", veces: 2, dias: 3 });
  });
});
