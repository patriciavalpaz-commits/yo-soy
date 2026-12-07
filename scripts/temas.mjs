// Genera lib/temas-versiculos.json: los versículos de cada tema con su texto EXACTO de la RV1909 del proyecto
// (public/biblia). Así ningún texto se escribe a mano. Uso: node scripts/temas.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const B = path.join(__dirname, "..", "public", "biblia");
const indice = JSON.parse(fs.readFileSync(path.join(B, "indice.json"), "utf8"));
const nombre = Object.fromEntries(indice.map((l) => [l.codigo, l.nombre]));
const TEMAS = {
  ansiedad: ["PHP 4:6", "1PE 5:7", "MAT 6:34", "PSA 55:22", "JHN 14:27", "PSA 94:19", "ISA 26:3"],
  paz: ["PHP 4:7", "NUM 6:26", "PSA 29:11", "JHN 16:33", "2TH 3:16", "COL 3:15", "PSA 4:8"],
  descanso: ["MAT 11:28", "PSA 127:2", "PSA 23:2", "PSA 3:5", "PRO 3:24", "EXO 33:14", "PSA 116:7"],
  miedo: ["ISA 41:10", "PSA 34:4", "PSA 56:3", "2TI 1:7", "JOS 1:9", "PSA 23:4", "ISA 43:1"],
  tristeza: ["PSA 34:18", "MAT 5:4", "PSA 147:3", "PSA 30:5", "REV 21:4", "PSA 42:11", "2CO 1:4"],
  esperanza: ["JER 29:11", "ROM 15:13", "LAM 3:22", "ISA 40:31", "ROM 8:28", "PSA 39:7", "PSA 71:5"],
  familia: ["ROM 12:10", "PSA 103:17", "ACT 16:31", "PRO 22:6", "ISA 54:13", "EPH 4:2", "PSA 121:8"],
  perdon: ["1JN 1:9", "EPH 4:32", "PSA 103:12", "ISA 1:18", "COL 3:13", "MIC 7:18", "MAT 6:14"],
  fe: ["HEB 11:1", "HEB 11:6", "MRK 9:23", "ROM 10:17", "PRO 3:5", "2CO 5:7", "MAT 17:20"],
  fortaleza: ["PHP 4:13", "ISA 40:29", "2CO 12:9", "PSA 28:7", "NEH 8:10", "PSA 18:2", "PSA 73:26"],
  gratitud: ["1TH 5:18", "PSA 118:24", "PSA 100:4", "PSA 107:1", "COL 3:17", "PSA 103:2", "JAS 1:17"],
  amor: ["JHN 3:16", "ROM 8:39", "1JN 4:19", "JER 31:3", "ZEP 3:17", "1JN 4:16", "ROM 5:8"],
};
const salida = {};
for (const [tema, refs] of Object.entries(TEMAS)) {
  salida[tema] = refs.map((r) => {
    const [codigo, cv] = r.split(" ");
    const [cap, ver] = cv.split(":").map(Number);
    const libro = JSON.parse(fs.readFileSync(path.join(B, `${codigo}.json`), "utf8"));
    const texto = libro.capitulos[cap - 1]?.v[ver - 1];
    if (!texto) throw new Error(`Sin texto: ${r}`);
    return { id: `${codigo}-${cap}-${ver}`, codigo, capitulo: cap, versiculo: ver, cita: `${nombre[codigo]} ${cap}:${ver}`, texto };
  });
}
fs.writeFileSync(path.join(__dirname, "..", "lib", "temas-versiculos.json"), JSON.stringify(salida, null, 1) + "\n");
console.log(Object.values(salida).flat().map((v) => `${v.cita}: ${v.texto}`).join("\n"));
