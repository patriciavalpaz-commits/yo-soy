import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { GLOSARIO, partirConGlosario } from "@/lib/glosario";

// Toda la RV1909 en minúsculas, para comprobar que cada entrada del glosario existe de verdad en el texto.
const DIR = path.resolve(__dirname, "../public/biblia");
const BIBLIA = readdirSync(DIR)
  .filter((f) => /^[A-Z0-9]{3}\.json$/.test(f))
  .map((f) => (JSON.parse(readFileSync(path.join(DIR, f), "utf8")) as { capitulos: { v: string[] }[] }).capitulos.map((c) => c.v.join(" ")).join(" "))
  .join(" ")
  .toLowerCase();

describe("glosario de palabras antiguas", () => {
  it("marca la palabra y conserva el texto intacto", () => {
    const t = "Por nada estéis afanosos; sino sean notorias vuestras peticiones, con hacimiento de gracias.";
    const trozos = partirConGlosario(t);
    expect(trozos.map((x) => x.texto + (x.cola ?? "")).join("")).toBe(t);
    expect(trozos.filter((x) => x.significado).map((x) => x.texto)).toEqual(["afanosos", "hacimiento de gracias"]);
  });

  it("no marca pedazos de otras palabras ni distingue mayúsculas", () => {
    expect(partirConGlosario("Esto obliga").some((x) => x.significado)).toBe(false);
    expect(partirConGlosario("Empero sin fe")[0]).toEqual({ texto: "Empero", significado: GLOSARIO.empero });
  });

  it("cada entrada del glosario aparece como palabra completa en la Biblia", () => {
    for (const palabra of Object.keys(GLOSARIO)) {
      expect(new RegExp(String.raw`(?<!\p{L})${palabra}(?!\p{L})`, "u").test(BIBLIA), palabra).toBe(true);
    }
  });

  it("procesa un capítulo entero rápido (el lector lo hace en cada versículo)", () => {
    const inicio = performance.now();
    for (let i = 0; i < 200; i++) partirConGlosario("Y aconteció que el varón tomó la simiente, empero los impíos hicieron holocaustos con iniquidad.");
    expect(performance.now() - inicio).toBeLessThan(200);
  });
});

describe("puntuación pegada", () => {
  it("la puntuación que sigue a la palabra va con ella", () => {
    const t = "«con hacimiento de gracias.»";
    const trozos = partirConGlosario(t);
    expect(trozos.map((x) => x.texto + (x.cola ?? "")).join("")).toBe(t);
    expect(trozos.find((x) => x.significado)?.cola).toBe(".»");
  });
});
