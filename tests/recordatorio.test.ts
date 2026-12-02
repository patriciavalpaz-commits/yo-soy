import { beforeAll, describe, expect, it } from "vitest";
import { escaparHtml } from "@/lib/correo";
import { firmaBaja, firmaValida } from "@/lib/recordatorio";

beforeAll(() => {
  process.env.SUPABASE_SECRET_KEY = "clave-de-prueba";
});

describe("baja del recordatorio", () => {
  it("la firma de una persona no sirve para otra", () => {
    const f = firmaBaja("usuaria-a");
    expect(firmaValida("usuaria-a", f)).toBe(true);
    expect(firmaValida("usuaria-b", f)).toBe(false);
    expect(firmaValida("usuaria-a", "inventada")).toBe(false);
    expect(firmaValida("usuaria-a", "")).toBe(false);
  });
});

describe("correos", () => {
  it("escapa el HTML de lo que escribe la clienta (su nombre)", () => {
    expect(escaparHtml(`<img src=x onerror="a">'`)).toBe("&lt;img src=x onerror=&quot;a&quot;&gt;&#39;");
  });
});
