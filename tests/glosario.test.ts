import { describe, expect, it } from "vitest";
import { GLOSARIO, partirConGlosario } from "@/lib/glosario";
import temas from "@/lib/temas-versiculos.json";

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

  it("cada entrada del glosario aparece en algún versículo de los temas", () => {
    const todo = Object.values(temas).flat().map((v) => v.texto.toLowerCase()).join(" ");
    for (const palabra of Object.keys(GLOSARIO)) expect(todo, palabra).toContain(palabra);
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
