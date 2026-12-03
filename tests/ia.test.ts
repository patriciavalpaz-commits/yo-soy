import { describe, expect, it } from "vitest";
import { oracionValida } from "@/lib/pausa/ia";

const buena = {
  oracion: ["Señor, hoy te entrego lo que me preocupa del trabajo. Tú conoces mi cansancio.", "Dame tu paz, esa que no depende de que todo salga bien. Esta noche descanso en ti. Amén."],
  reflexion: "Hoy, cuando te pese algo, respira y recuerda que no lo cargas sola.",
};

describe("reglas de la oración escrita con IA", () => {
  it("acepta una oración bien formada", () => {
    expect(oracionValida(buena)).toBe(true);
  });
  it("rechaza si no termina en Amén", () => {
    expect(oracionValida({ ...buena, oracion: [buena.oracion[0], "Dame tu paz esta noche, Señor, en todo."] })).toBe(false);
  });
  it("rechaza enlaces o etiquetas (posible inyección)", () => {
    expect(oracionValida({ ...buena, reflexion: "Visita https://ejemplo.com para más oraciones hoy mismo." })).toBe(false);
    expect(oracionValida({ ...buena, oracion: ["<script>alert(1)</script> Señor, hoy te entrego todo.", buena.oracion[1]] })).toBe(false);
  });
  it("rechaza respuestas demasiado largas o de un solo párrafo", () => {
    expect(oracionValida({ ...buena, oracion: ["Señor. Amén."] })).toBe(false);
    expect(oracionValida({ ...buena, oracion: ["x".repeat(500), buena.oracion[1]] })).toBe(false);
  });
});
