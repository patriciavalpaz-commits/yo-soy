// Música de fondo ORIGINAL de Yo Soy (compuesta por código, sin samples ni obras ajenas → sin derechos de terceros).
// Piano suave + colchón cálido, 60 pulsos por minuto, progresión en Re mayor. Sale un WAV seco; la reverb y el MP3 los hace ffmpeg.
// Uso: node scripts/audio/musica.mjs <salida.wav> [variante 1|2] [vueltas]
import { writeFileSync } from "node:fs";

const [salida = "musica.wav", variante = "1", vueltasArg] = process.argv.slice(2);
const SR = 44100;
const BPM = 60;
const pulso = 60 / BPM;
const nota = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz

// Acordes (MIDI). Variante 1: D – Bm – G – A · Variante 2: G – D/F# – Em – A – D – Bm – G – Asus4/A.
const PROG = {
  1: [
    [50, 62, 66, 69],
    [47, 59, 62, 66],
    [43, 59, 62, 67],
    [45, 57, 61, 64],
  ],
  2: [
    [43, 59, 62, 67],
    [42, 57, 62, 66],
    [40, 59, 64, 67],
    [45, 57, 61, 64],
    [50, 62, 66, 69],
    [47, 59, 62, 66],
    [43, 59, 62, 67],
    [45, 57, 62, 64],
  ],
}[variante];

const PULSOS_ACORDE = 8; // 8 s por acorde: lento, de respiración
const VUELTAS = Number(vueltasArg) || (variante === "1" ? 4 : 2);
const dur = PROG.length * PULSOS_ACORDE * pulso * VUELTAS;
const N = Math.ceil(dur * SR) + SR * 4;
const L = new Float32Array(N);
const R = new Float32Array(N);

// Semilla fija: la pieza suena igual cada vez que se genera.
let s = 1234567 + Number(variante);
const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);

function piano(t0, midi, vel, pan) {
  const f = nota(midi);
  const len = 6;
  const i0 = Math.floor(t0 * SR);
  for (let i = 0; i < len * SR && i0 + i < N; i++) {
    const t = i / SR;
    const ataque = Math.min(1, t / 0.008);
    const env = ataque * Math.exp(-t * 0.9) * (0.7 + 0.3 * Math.exp(-t * 4));
    const v =
      Math.sin(2 * Math.PI * f * t) +
      0.35 * Math.exp(-t * 1.5) * Math.sin(2 * Math.PI * 2 * f * t) +
      0.12 * Math.exp(-t * 3) * Math.sin(2 * Math.PI * 3 * f * t) +
      0.05 * Math.exp(-t * 5) * Math.sin(2 * Math.PI * 4.01 * f * t);
    const x = v * env * vel * 0.16;
    L[i0 + i] += x * (1 - pan);
    R[i0 + i] += x * pan;
  }
}

function colchon(t0, durS, midis) {
  const i0 = Math.floor(t0 * SR);
  const n = Math.floor(durS * SR);
  for (const m of midis) {
    const f = nota(m);
    for (let i = 0; i < n + SR * 2 && i0 + i < N; i++) {
      const t = i / SR;
      const entra = Math.min(1, t / 2.5);
      const sale = t > durS ? Math.max(0, 1 - (t - durS) / 2) : 1;
      const lfo = 1 + 0.15 * Math.sin(2 * Math.PI * 0.11 * t + m);
      const v = Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 2.003 * t);
      const x = v * entra * sale * lfo * 0.022;
      L[i0 + i] += x * Math.sin(2 * Math.PI * f * 0.997 * t) * 0 + x * 0.55;
      R[i0 + i] += x * 0.45;
    }
  }
}

let t = 0.5;
for (let vuelta = 0; vuelta < VUELTAS; vuelta++) {
  for (const acorde of PROG) {
    const [bajo, ...arriba] = acorde;
    colchon(t, PULSOS_ACORDE * pulso, [bajo, ...arriba.slice(0, 2)]);
    piano(t, bajo, 0.8, 0.5);
    // Arpegio lento y un poco libre: 1 nota cada 2 pulsos, a veces una octava arriba.
    for (let p = 0; p < PULSOS_ACORDE; p += 2) {
      const n = arriba[(p / 2) % arriba.length] + (rnd() < 0.3 ? 12 : 0);
      const humano = (rnd() - 0.5) * 0.06;
      piano(t + (p + 1) * pulso + humano, n, 0.45 + rnd() * 0.25, 0.3 + rnd() * 0.4);
    }
    t += PULSOS_ACORDE * pulso;
  }
}

// Normaliza y escribe WAV 16-bit estéreo.
let pico = 0;
for (let i = 0; i < N; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.8 / pico;
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
}
writeFileSync(salida, buf);
console.log(`ok ${salida} · ${dur.toFixed(0)} s`);
