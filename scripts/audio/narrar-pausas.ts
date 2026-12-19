// Narra las 5 pausas guiadas (una por ánimo) desde docs/producto/PAUSAS-GUIADAS.md → public/audio/pausas/<animo>.mp3
// Misma voz, caché y mezcla que las historias (narrar.ts). Sin --generar solo cuenta caracteres.
//   npx tsx scripts/audio/narrar-pausas.ts --voz "Jenny" --generar

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { idDeVoz, mezclar, narrarTrozo } from "./narrar";

const ORDEN = ["ansiosa", "cansada", "lejos", "en-paz", "otra"] as const;
const args = process.argv.slice(2);
const arg = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);

/** Párrafos del guion → fragmentos ≤ 900 caracteres; [pausa] = silencio de respiración. */
function fragmentos(texto: string): string[] {
  const parrafos = texto
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\[pausa\]/g, '<break time="2.5s" />').replace(/[«»]/g, "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const out: string[] = [];
  let actual = "";
  for (const p of parrafos) {
    if (actual && actual.length + p.length > 900) {
      out.push(actual);
      actual = "";
    }
    actual += (actual ? ' <break time="1.2s" /> ' : "") + p;
  }
  if (actual) out.push(actual);
  return out;
}

async function main() {
  const md = readFileSync(join(process.cwd(), "..", "docs", "producto", "PAUSAS-GUIADAS.md"), "utf8").replace(/\r\n/g, "\n");
  const bloques = md.split(/^## \d · .*$/m).slice(1).map((b) => b.replace(/\n---\s*$/, "").trim());
  if (bloques.length !== ORDEN.length) throw new Error(`Esperaba 5 pausas y encontré ${bloques.length}.`);
  const guiones = bloques.map(fragmentos);
  const chars = guiones.flat().join("").replace(/<break[^>]*>/g, "").length;
  console.log(`5 pausas · ~${chars.toLocaleString("es")} caracteres.`);
  if (!args.includes("--generar")) return console.log("Solo conteo. Agrega --generar para narrar.");
  const nombre = arg("--voz");
  if (!nombre) throw new Error('Indica --voz "<nombre>".');
  const voz = await idDeVoz(nombre);
  const salida = join(process.cwd(), "public", "audio", "pausas");
  mkdirSync(salida, { recursive: true });
  for (let k = 0; k < ORDEN.length; k++) {
    const g = guiones[k];
    const archivos: string[] = [];
    for (let i = 0; i < g.length; i++) archivos.push(await narrarTrozo(voz, g[i], g[i - 1] ?? "", g[i + 1] ?? ""));
    const seg = mezclar(archivos, join(salida, `${ORDEN[k]}.mp3`));
    console.log(`✓ ${ORDEN[k]}: ${seg}`);
  }
  if (!existsSync(salida)) throw new Error("No se creó la carpeta de salida.");
}

main().catch((e) => {
  console.error(String(e instanceof Error ? e.message : e));
  process.exit(1);
});
