import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { asuntoRecordatorio, ASUNTOS_RECORDATORIO } from "@/lib/correo";

describe("asunto del recordatorio", () => {
  it("cambia de un día al siguiente", () => {
    const dias = ["2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"];
    const asuntos = new Set(dias.map((d) => asuntoRecordatorio("Ana", d, 0)));
    expect(asuntos.size).toBe(ASUNTOS_RECORDATORIO.length);
  });
  it("nombra la racha cuando ya lleva 2 días o más", () => {
    expect(asuntoRecordatorio("Ana", "2026-12-12", 4)).toBe("Ana, llevas 4 días seguidos: no la sueltes hoy");
    expect(asuntoRecordatorio(null, "2026-12-12", 3)).toBe("Llevas 3 días seguidos: no la sueltes hoy");
  });
  it("sin nombre empieza con mayúscula", () => {
    expect(asuntoRecordatorio(null, "2026-12-13", 0)).not.toMatch(/^¿?[a-záéíóú]/);
  });
});
