// Narra una historia con ElevenLabs y la mezcla con la música original de Yo Soy → public/audio/historias/<id>.mp3
//
// La clave va SOLO en web/.env.local (ELEVENLABS_API_KEY=…). Este script nunca la imprime.
// Gasta créditos: primero corre SIN --generar para ver cuántos caracteres costaría; con --generar narra.
// Cada fragmento se guarda en .cache-audio/ por su contenido: si se repite, no se vuelve a pagar.
//
// Uso:
//   npx tsx scripts/audio/narrar.ts --voz "<nombre de la voz>" --historia david-y-goliat            (solo cuenta)
//   npx tsx scripts/audio/narrar.ts --voz "<nombre>" --historia david-y-goliat --generar            (narra y mezcla)
//   npx tsx scripts/audio/narrar.ts --voz "<nombre>" --todas --generar
//   npx tsx scripts/audio/narrar.ts --voces                                                          (lista tus voces)

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HISTORIAS, type Historia } from "../../lib/historias";

const RAIZ = process.cwd(); // se corre desde web/
const CACHE = join(RAIZ, ".cache-audio");
const SALIDA = join(RAIZ, "public", "audio", "historias");
const MUSICA = join(RAIZ, "scripts", "audio", "musica-fondo.mp3");
const MODELO = process.env.ELEVENLABS_MODEL ?? "eleven_multilingual_v2";

function clave(): string {
  const env = join(RAIZ, ".env.local");
  const linea = existsSync(env) ? readFileSync(env, "utf8").split(/\r?\n/).find((l) => l.startsWith("ELEVENLABS_API_KEY=")) : undefined;
  const v = (process.env.ELEVENLABS_API_KEY ?? linea?.slice("ELEVENLABS_API_KEY=".length) ?? "").trim().replace(/^["']|["']$/g, "");
  if (!v) throw new Error("Falta ELEVENLABS_API_KEY en web/.env.local (no la pegues en el chat).");
  return v;
}

const args = process.argv.slice(2);
const arg = (n: string) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};

// ── Texto hablado ────────────────────────────────────────────────────────────
const ORDINAL: Record<string, string> = { "1": "Primero de", "2": "Segundo de", "3": "Tercero de" };
/** "1 Samuel 17:4" → "Primero de Samuel, capítulo 17, versículo 4". */
export function refHablada(ref: string): string {
  const m = ref.match(/^([123])?\s*([^\d]+?)\s+(\d+):(\d+)(?:-(\d+))?$/);
  if (!m) return ref;
  const [, n, libro, cap, v1, v2] = m;
  const nombre = (n ? `${ORDINAL[n]} ` : "") + libro.trim();
  return v2 ? `${nombre}, capítulo ${cap}, versículos ${v1} al ${v2}` : `${nombre}, capítulo ${cap}, versículo ${v1}`;
}
const limpiar = (t: string) =>
  t
    .replace(/\[b\]|\[\/b\]/g, "")
    .replace(/\s*\[…\]\s*/g, "… ")
    .replace(/[«»]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Fragmentos de ≤ ~900 caracteres, cortados en límites naturales (título, párrafo, cita). */
export function guion(h: Historia): string[] {
  const partes: string[] = [];
  partes.push(`${h.titulo}. ${h.para}.`);
  for (const s of h.secciones) {
    partes.push(`§${s.titulo}.`);
    for (const b of s.bloques) {
      if (b.tipo === "parrafo") partes.push(limpiar(b.texto));
      if (b.tipo === "cita") partes.push(`${limpiar(b.texto)} ${refHablada(b.ref)}.`);
    }
  }
  partes.push("§Lo que esta historia te dice hoy.");
  for (const p of h.hoy) partes.push(limpiar(p));
  partes.push(`${limpiar(h.versiculoHoy.texto)} ${refHablada(h.versiculoHoy.ref)}.`);
  partes.push("§Oremos.");
  partes.push(limpiar(h.oracion));

  const trozos: string[] = [];
  let actual = "";
  for (const bruto of partes) {
    const titulo = bruto.startsWith("§");
    const p = titulo ? bruto.slice(1) : bruto;
    if (actual && actual.length + p.length > 900) {
      trozos.push(actual);
      actual = "";
    }
    // Pausa breve entre bloques (la entiende el modelo multilingüe).
    actual += (actual ? (titulo ? ' <break time="1.5s" /> ' : ' <break time="0.8s" /> ') : "") + p;
  }
  if (actual) trozos.push(actual);
  return trozos;
}

// ── ElevenLabs ───────────────────────────────────────────────────────────────
async function api(ruta: string, init?: RequestInit) {
  const r = await fetch(`https://api.elevenlabs.io${ruta}`, { ...init, headers: { "xi-api-key": clave(), ...(init?.headers ?? {}) } });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r;
}

export async function idDeVoz(nombre: string): Promise<string> {
  const r = await api("/v1/voices");
  const { voices } = (await r.json()) as { voices: { voice_id: string; name: string }[] };
  const v = voices.find((x) => x.name.toLowerCase().includes(nombre.toLowerCase()));
  if (!v) throw new Error(`No encontré la voz "${nombre}" en "Mis voces". Disponibles: ${voices.map((x) => x.name).join(", ")}`);
  return v.voice_id;
}

export async function narrarTrozo(voz: string, texto: string, antes: string, despues: string): Promise<string> {
  mkdirSync(CACHE, { recursive: true });
  const hash = createHash("sha1").update([MODELO, voz, texto].join("|")).digest("hex").slice(0, 16);
  const f = join(CACHE, `${hash}.mp3`);
  if (existsSync(f)) return f;
  const r = await api(`/v1/text-to-speech/${voz}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text: texto,
      model_id: MODELO,
      previous_text: antes.slice(-300) || undefined,
      next_text: despues.slice(0, 300) || undefined,
      voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0.1, use_speaker_boost: true, speed: 0.92 },
    }),
  });
  writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  return f;
}

/** Voz + 1,5 s de silencio entre trozos, música en loop debajo (se agacha cuando hay voz), fundido al final. */
export function mezclar(trozos: string[], salida: string) {
  const lista = join(CACHE, "lista.txt");
  const silencio = join(CACHE, "silencio-1.5.mp3");
  if (!existsSync(silencio))
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "1.5", "-b:a", "128k", silencio]);
  writeFileSync(lista, trozos.flatMap((t, i) => [...(i ? [`file '${silencio.replace(/\\/g, "/")}'`] : []), `file '${t.replace(/\\/g, "/")}'`]).join("\n"));
  const voz = join(CACHE, "voz-tmp.wav");
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista, "-ar", "44100", "-ac", "2", voz]);
  const durVoz = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voz]).toString());
  const total = durVoz + 5; // 2 s de música antes, 3 s después
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y",
    "-i", voz,
    "-stream_loop", "-1", "-i", MUSICA,
    "-filter_complex",
    [
      `[0:a]adelay=2000|2000,apad=whole_dur=${total},loudnorm=I=-17:TP=-1.5,asplit=2[voz1][voz2]`,
      `[1:a]atrim=0:${total},volume=0.32,afade=t=in:d=2,afade=t=out:st=${total - 4}:d=4[mus]`,
      `[mus][voz1]sidechaincompress=threshold=0.03:ratio=6:attack=60:release=900[musb]`,
      `[voz2][musb]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5[out]`,
    ].join(";"),
    "-map", "[out]", "-ac", "1", "-b:a", "64k", salida, // mono 64k: ~2,4 MB por historia (datos móviles LATAM)
  ]);
  // Duración real del archivo final (piso), la misma que muestra el reproductor.
  return Math.floor(Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", salida]).toString()));
}

async function main() {
  if (args.includes("--voces")) {
    const r = await api("/v1/voices");
    const { voices } = (await r.json()) as { voices: { name: string; labels?: Record<string, string> }[] };
    for (const v of voices) console.log(`· ${v.name}  ${Object.values(v.labels ?? {}).join(" · ")}`);
    return;
  }
  const ids = args.includes("--todas") ? HISTORIAS.map((h) => h.id) : [arg("--historia")].filter(Boolean);
  const lote = HISTORIAS.filter((h) => ids.includes(h.id));
  if (!lote.length) throw new Error("Indica --historia <id> o --todas.");

  const caracteres = lote.reduce((n, h) => n + guion(h).join("").replace(/<break[^>]*>/g, "").length, 0);
  console.log(`${lote.length} historia(s) · ~${caracteres.toLocaleString("es")} caracteres (≈ créditos con ${MODELO}).`);
  if (!args.includes("--generar")) {
    console.log("Solo conteo. Agrega --generar para narrar.");
    return;
  }
  const nombre = arg("--voz");
  if (!nombre) throw new Error('Indica --voz "<nombre>".');
  if (!existsSync(MUSICA)) throw new Error("Falta scripts/audio/musica-fondo.mp3 (genera la música primero).");
  const voz = await idDeVoz(nombre);
  mkdirSync(SALIDA, { recursive: true });
  for (const h of lote) {
    const g = guion(h);
    const archivos: string[] = [];
    for (let i = 0; i < g.length; i++) {
      process.stdout.write(`\r${h.id}: fragmento ${i + 1}/${g.length}   `);
      archivos.push(await narrarTrozo(voz, g[i], g[i - 1] ?? "", g[i + 1] ?? ""));
    }
    const seg = mezclar(archivos, join(SALIDA, `${h.id}.mp3`));
    console.log(`\n✓ ${h.id}.mp3 · ${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, "0")}  → audio: { src: "/audio/historias/${h.id}.mp3", duracion: ${seg} }`);
  }
}

if (/narrar\.ts$/.test(process.argv[1] ?? ""))
  main().catch((e) => {
    console.error(String(e instanceof Error ? e.message : e));
    process.exit(1);
  });
