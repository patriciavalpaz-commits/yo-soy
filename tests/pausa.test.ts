import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const acceso = vi.fn<() => Promise<"completo" | "gratis" | "sin_sesion">>();
const limite = vi.fn<() => Promise<boolean>>();
vi.mock("@/lib/pausa/acceso", () => ({ accesoActual: () => acceso() }));
vi.mock("@/lib/limite", () => ({ dentroDelLimite: () => limite() }));
const unica = vi.fn<() => Promise<{ oracion: string[]; reflexion: string } | null>>();
vi.mock("@/lib/pausa/ia", () => ({ oracionDelDia: () => unica() }));
vi.mock("@/lib/supabase/server", () => ({ supabaseServidor: async () => ({ auth: { getUser: async () => ({ data: { user: { id: "u-1" } } }) } }) }));

const { GET } = await import("@/app/api/pausa/route");
const pedir = (q: string) => GET(new NextRequest(`https://yosoycondios.com/api/pausa?${q}`));
const VALIDO = "animo=cansada&peso=trabajo&momento=dormir";

beforeEach(() => {
  acceso.mockReset();
  limite.mockReset().mockResolvedValue(true);
  unica.mockReset().mockResolvedValue(null);
});

describe("/api/pausa — el plan se decide en el servidor", () => {
  it("rechaza datos inventados", async () => {
    expect((await pedir("animo=hackeo&peso=trabajo&momento=dormir")).status).toBe(400);
  });
  it("cuenta gratis: la pausa de siempre (oración base + reflexión), nunca la oración única con IA", async () => {
    acceso.mockResolvedValue("gratis");
    const d = await (await pedir(`${VALIDO}&modo=app`)).json();
    expect(d.acceso).toBe("gratis");
    expect(Array.isArray(d.oracion)).toBe(true);
    expect(typeof d.reflexion).toBe("string");
    expect(d.unica).toBe(false);
  });
  it("sin sesión: solo la primera frase, nunca la oración completa ni la reflexión", async () => {
    acceso.mockResolvedValue("sin_sesion");
    const d = await (await pedir(`${VALIDO}&modo=app`)).json();
    expect(typeof d.vistaPrevia).toBe("string");
    expect(d.oracion).toBeUndefined();
    expect(d.reflexion).toBeUndefined();
  });
  it("un 'modo' inventado se trata como app (no regala nada)", async () => {
    acceso.mockResolvedValue("sin_sesion");
    const d = await (await pedir(`${VALIDO}&modo=completo`)).json();
    expect(d.oracion).toBeUndefined();
  });
  it("con plan: oración y reflexión completas", async () => {
    acceso.mockResolvedValue("completo");
    const d = await (await pedir(`${VALIDO}&modo=app`)).json();
    expect(d.oracion.length).toBeGreaterThan(1);
    expect(d.reflexion).toBeTruthy();
  });
  it("con plan y oración única de la IA: se entrega la única", async () => {
    acceso.mockResolvedValue("completo");
    unica.mockResolvedValue({ oracion: ["Señor, hoy...", "Gracias. Amén."], reflexion: "Respira." });
    const d = await (await pedir(`${VALIDO}&modo=app`)).json();
    expect(d.unica).toBe(true);
    expect(d.oracion[1]).toBe("Gracias. Amén.");
  });
  it("sin plan nunca se pide una oración a la IA", async () => {
    acceso.mockResolvedValue("gratis");
    await pedir(`${VALIDO}&modo=app`);
    expect(unica).not.toHaveBeenCalled();
  });
  it("si no se puede revisar el plan responde 503 (nunca 'no pagaste')", async () => {
    acceso.mockRejectedValue(new Error("caída"));
    expect((await pedir(`${VALIDO}&modo=app`)).status).toBe(503);
  });
  it("la muestra gratis tiene límite por hora", async () => {
    expect((await pedir(`${VALIDO}&modo=muestra`)).status).toBe(200);
    limite.mockResolvedValue(false);
    expect((await pedir(`${VALIDO}&modo=muestra`)).status).toBe(429);
  });
});
