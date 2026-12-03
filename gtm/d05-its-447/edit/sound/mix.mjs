// D05 rough-cut sound: voices (final TTS reads) + original synthesized sound design + original synthesized bed (D01 language:
// D major, 104 BPM, same instruments, no samples, no licensed music). Deterministic (fixed seed). Times from ../rough/timeline.mjs.
// Writes out/d05_full.wav + out/d05_musicfree.wav (48 kHz stereo), then finishes each to ≈ −14 LUFS with a −2.0 dBFS limiter.
// Usage: node mix.mjs   (then rough/render.sh muxes with picture)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DUR, TIMES as T, VOICE, CUES } from '../rough/timeline.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)); const D = join(HERE, '../..'); const OUT = join(HERE, 'out'); mkdirSync(OUT, { recursive: true });
const SR = 48000, TAU = Math.PI * 2, N = Math.ceil(DUR * SR);
let seed = 0x0d05c0de; const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = () => rnd() * 2 - 1; const hz = (m) => 440 * 2 ** ((m - 69) / 12); const db = (x) => 10 ** (x / 20);
const buf = () => [new Float32Array(N), new Float32Array(N)];
const add = (b, i, l, r = l) => { if (i >= 0 && i < N) { b[0][i] += l; b[1][i] += r; } };
const lp1 = (x, fc) => { const a = 1 - Math.exp(-TAU * fc / SR); let y = 0; for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); x[i] = y; } return x; };
const hp1 = (x, fc) => { const y = Float32Array.from(x); lp1(y, fc); for (let i = 0; i < x.length; i++) x[i] -= y[i]; return x; };
const S = (t) => Math.round(t * SR);

// ---------- read WAVs (16/24-bit PCM, mono/stereo) ----------
function readWav(f) {
  const b = readFileSync(f); let o = 12, fmt, data;
  while (o < b.length) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === 'data') data = b.subarray(o + 8, o + 8 + n); o += 8 + n + (n & 1); }
  const bps = fmt.bits / 8, n = data.length / bps / fmt.ch, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) for (let c = 0; c < fmt.ch; c++) { const off = (i * fmt.ch + c) * bps; const v = bps === 2 ? data.readInt16LE(off) / 32768 : data.readIntLE(off, 3) / 8388608; if (c === 0) { L[i] = v; if (fmt.ch === 1) R[i] = v; } else R[i] = v; }
  if (fmt.sr !== SR) throw new Error(`${f}: ${fmt.sr} Hz`); return [L, R];
}
const rms = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length);

// ---------- voices ----------
const vox = buf(); const voIv = [];
for (const v of VOICE) {
  const [L] = readWav(join(D, v.file)); const a = S(v.src[0]), e = Math.min(L.length, S(v.src[1])); let x = L.slice(a, e);
  hp1(x, 80); hp1(x, 80);
  const kind = v.id === 'J' ? 'phone' : v.id[0] === 'L' ? 'alex' : 'narr';
  if (kind === 'phone') { hp1(x, 320); hp1(x, 320); lp1(x, 3300); lp1(x, 3300); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 2.2) / 2.2; } // small speaker on a counter
  const voiced = x.filter((s) => Math.abs(s) > 0.01); const target = { alex: -19.5, narr: -19.0, phone: -23.5 }[kind];
  const g = db(target) / (rms(voiced.length ? Float32Array.from(voiced) : x) || 1e-6); for (let i = 0; i < x.length; i++) x[i] *= g;
  const fi = S(0.015), fo = S(0.04); for (let i = 0; i < fi && i < x.length; i++) x[i] *= i / fi; for (let i = 0; i < fo && i < x.length; i++) x[x.length - 1 - i] *= i / fo;
  const at = S(v.at);
  for (let i = 0; i < x.length; i++) {
    let s = x[i];
    if (kind === 'alex') { const r1 = i >= S(0.021) ? x[i - S(0.021)] : 0, r2 = i >= S(0.037) ? x[i - S(0.037)] : 0; s += 0.10 * r1 + 0.06 * r2; } // small kitchen: two early reflections
    add(vox, at + i, s * (kind === 'phone' ? 0.92 : 1), s * (kind === 'phone' ? 1.0 : 1));
  }
  voIv.push([v.at, v.at + x.length / SR]);
}

// ---------- sound design ----------
const sfx = buf();
const D01 = join(D, '../d01-pickup/edit/sound/out'); const SAVED = readWav(join(HERE, 'sfx_saved_v01_d01.wav'));
const UI = { tap: readWav(join(D01, 'sfx_tap.wav')), tap_select: readWav(join(D01, 'sfx_tap_select.wav')), tap_save: readWav(join(D01, 'sfx_tap_save.wav')) };
const place = (b, [L, R], t, g, pan = 0) => { const s = S(t); for (let i = 0; i < L.length; i++) add(b, s + i, L[i] * g * (1 - pan), R[i] * g * (1 + pan)); };
function roomTone(t0, t1, level, fadeOut = 0.45, lpHz = 900, hum = true) {
  const n = S(t1 - t0), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = noise(); lp1(x, lpHz); lp1(x, lpHz); hp1(x, 60);
  const g = db(level) / (rms(x) || 1e-6);
  for (let i = 0; i < n; i++) { const t = i / SR, env = Math.min(1, t / 0.3) * Math.min(1, (n - i) / S(fadeOut)); const h = hum ? 0.0009 * Math.sin(TAU * 120 * t) + 0.0004 * Math.sin(TAU * 240 * t) : 0; add(sfx, S(t0) + i, (x[i] * g + h) * env, (x[i] * g * 0.96 + h) * env); }
}
function keys(t0) { // small key ring: inharmonic metal tines + ticks, 6 hits over ~0.45 s
  for (let k = 0; k < 6; k++) { const t = t0 + k * 0.07 + rnd() * 0.03, f0 = 3000 + rnd() * 2600, pan = (rnd() - 0.5) * 0.5, amp = 0.05 * (1 - k * 0.1);
    for (let i = 0; i < S(0.12); i++) { const tt = i / SR; const v = (Math.sin(TAU * f0 * tt) + 0.6 * Math.sin(TAU * f0 * 2.76 * tt) * Math.exp(-tt / 0.03) + 0.3 * Math.sin(TAU * f0 * 5.4 * tt) * Math.exp(-tt / 0.015)) * Math.exp(-tt / (0.04 + rnd() * 0.0003)) * amp + (i < S(0.002) ? noise() * amp * 0.8 : 0); add(sfx, S(t) + i, v * (1 - pan), v * (1 + pan)); } }
}
function zip(t0, dur = 0.42) { const n = S(dur), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = noise(); hp1(x, 1400); lp1(x, 5200);
  let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, rate = 45 + 30 * (t / dur); ph += rate / SR; const teeth = 0.55 + 0.45 * Math.sign(Math.sin(TAU * ph)); const env = Math.min(1, t / 0.02) * Math.min(1, (n - i) / S(0.05)); const v = x[i] * teeth * env * 0.11; add(sfx, S(t0) + i, v * 0.9, v); } }
function click(t0, amp, body = 900) { for (let i = 0; i < S(0.03); i++) { const t = i / SR; const v = (i < S(0.006) ? noise() * (1 - i / S(0.006)) : 0) * amp + Math.sin(TAU * body * t) * Math.exp(-t / 0.008) * amp * 0.5; add(sfx, S(t0) + i, v, v); } }
function bag(t0) { // nylon duffel grabbed + lifted: soft fabric swish (band-limited noise) and a low handle thump
  const n = S(0.45), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = noise(); hp1(x, 400); lp1(x, 2600); lp1(x, 2600);
  for (let i = 0; i < n; i++) { const t = i / SR, env = Math.min(1, t / 0.06) * Math.exp(-t / 0.16); const v = x[i] * env * 0.09 + Math.sin(TAU * 95 * t) * Math.exp(-t / 0.05) * 0.05 * (t < 0.12 ? 1 : 0); add(sfx, S(t0) + i, v, v * 0.95); } }
const lid = (t0) => { click(t0, 0.09, 1100); click(t0 + 0.07, 0.07, 950); };
roomTone(0, T.settle + 0.45, -50);
for (const c of CUES) {
  if (c.id === 'keys') keys(c.at); if (c.id === 'bag') bag(c.at); if (c.id === 'zip') zip(c.at); if (c.id === 'lid') lid(c.at);
  if (c.id === 'phone_tick') click(c.at, 0.035, 2400);
  if (UI[c.id]) place(sfx, UI[c.id], c.at, 0.55);
  if (c.id === 'saved_soft') place(sfx, SAVED, c.at, 0.22);
  if (c.id === 'saved_cue') place(sfx, SAVED, c.at, 0.55);
  if (c.id === 'field') roomTone(c.t0, c.t1 + 0.4, -47, 0.8, 520, false);
}

// ---------- bed (D01 instruments, D05 arc) ----------
const bed = buf(); const BEAT = 60 / 104, G0 = T.reveal; const beatT = (k) => G0 + k * BEAT;
const RELIEF = [38, 50, 54, 57, 64, 69]; // Dmaj9
const LOOP = [[47, 54, 57, 62, 66], [43, 50, 54, 59, 62], [40, 47, 50, 55, 62], [45, 52, 55, 57, 62]]; // Bm7 | Gmaj7 | Em7 | A7sus4
const chords = [{ t: T.settle, n: RELIEF }]; // relief: the settle resolves
for (let k = 4, i = 0; beatT(k) < T.side - 0.01; k += (i % 4 >= 2 ? 2 : 4), i++) chords.push({ t: beatT(k), n: LOOP[i % 4] });
chords.push({ t: T.side, n: RELIEF }); // sideline: released, open
const chordAt = (t) => { let c = chords[0]; for (const x of chords) if (t >= x.t) c = x; return c; };
for (let ci = 0; ci < chords.length; ci++) {
  const c = chords[ci], t1 = ci + 1 < chords.length ? chords[ci + 1].t : DUR, s = S(c.t), e = Math.min(N, S(t1 + 0.25));
  for (const m of c.n) { const f = hz(m + 12 * (m < 45 ? 1 : 0)); for (let dd = -1; dd <= 1; dd++) { const fd = f * (1 + dd * 0.0035), p0 = rnd() * TAU;
    for (let i = s; i < e; i++) { const t = (i - s) / SR, att = Math.min(1, t / (ci === 0 ? 1.1 : 0.22)), rel = Math.min(1, (e - i) / (0.25 * SR)), lfo = 1 + 0.15 * Math.sin(TAU * 0.23 * (i / SR) + dd);
      const v = (Math.sin(TAU * fd * t + p0) + 0.18 * Math.sin(TAU * 2 * fd * t + p0)) * att * rel * lfo * 0.020; add(bed, i, v * (1 - dd * 0.35), v * (1 + dd * 0.35)); } } }
}
for (const ch of bed) { hp1(ch, 200); hp1(ch, 200); lp1(ch, 2400); }
const kick = (t0, amp) => { const s = S(t0); let ph = 0; for (let i = 0; i < 0.35 * SR; i++) { const t = i / SR; ph += TAU * (52 + 40 * Math.exp(-t / 0.03)) / SR; add(bed, s + i, (Math.sin(ph) * Math.exp(-t / 0.10) + Math.sin(ph * 9.5) * Math.exp(-t / 0.014) * 0.55) * Math.min(1, t / 0.002) * amp); } };
const shaker = (t0, amp, pan) => { const s = S(t0), n = S(0.07), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = noise(); hp1(x, 2500); hp1(x, 2500); lp1(x, 7000); lp1(x, 7000); for (let i = 0; i < n; i++) { const t = i / SR, v = x[i] * Math.min(1, t / 0.008) * Math.exp(-t / 0.022) * amp; add(bed, s + i, v * (1 - pan), v * (1 + pan)); } };
const bass = (t0, m, amp, len) => { const s = S(t0), f = hz(m); for (let i = 0; i < len * SR; i++) { const t = i / SR; add(bed, s + i, (0.8 * Math.sin(TAU * f * t) + 0.32 * Math.sin(TAU * 2 * f * t) + 0.16 * Math.sin(TAU * 3 * f * t)) * Math.min(1, t / 0.01) * Math.exp(-t / (len * 0.6)) * amp); } };
const pluck = (t0, m, amp, pan) => { const s = S(t0), f = hz(m); for (let i = 0; i < 0.5 * SR; i++) { const t = i / SR, v = (Math.sin(TAU * f * t) + 0.45 * Math.sin(TAU * 2 * f * t) * Math.exp(-t / 0.06) + 0.22 * Math.sin(TAU * 3 * f * t) * Math.exp(-t / 0.035)) * Math.min(1, t / 0.003) * Math.exp(-t / 0.12) * amp; add(bed, s + i, v * (1 - pan * 0.4), v * (1 + pan * 0.4)); } };
for (let k = 4; beatT(k) < T.end - 0.05; k++) { // groove from after "This is why we built ACTIQO", simpler after the sideline release
  const t = beatT(k), c = chordAt(t + 0.01), released = t >= T.side;
  if (!released && k % 2 === 0) kick(t, 0.12);
  if (!released && (k % 4 === 0 || k % 4 === 2)) bass(t, c.n[0] - (c.n[0] > 45 ? 12 : 0), 0.08, BEAT * 1.6);
  shaker(t, released ? 0.07 : 0.10, -0.3); if (!released) shaker(t + BEAT * 0.54, 0.06, 0.3);
  const tones = c.n.slice(1); if (!released) pluck(t + BEAT * 0.5, tones[k % tones.length] + 12, 0.08, k % 2 ? 0.5 : -0.5); else if (k % 2 === 0) pluck(t + BEAT * 0.5, [74, 76, 78, 81][(k / 2) % 4], 0.085, k % 4 ? 0.5 : -0.5);
}
for (const [m, p] of [[62, -0.4], [66, 0], [69, 0.4], [76, 0.1]]) pluck(T.end, m, 0.065, p); bass(T.end, 38, 0.08, 1.4); // landing on the end card
for (const ch of bed) lp1(ch, 8500);
// duck the bed under every line (0.15 s ramps); silent before the settle; fade at the very end
const merged = []; for (const [a, b] of [...voIv].sort((x, y) => x[0] - y[0])) { const m = merged.at(-1); if (m && a - m[1] < 0.35) m[1] = Math.max(m[1], b); else merged.push([a, b]); }
const bedGain = (t) => { if (t < T.settle) return 0; let v = 0.62; for (const [a, b] of merged) { if (t >= a && t <= b) return 0.20 * Math.min(1, (t - T.settle) / 1.1 + 0.4); const d = t < a ? a - t : t - b; if (d < 0.15) v = Math.min(v, 0.20 + 0.42 * d / 0.15); } return v * Math.min(1, (DUR - t) / 0.8); };
for (let i = 0; i < N; i++) { const g = bedGain(i / SR); bed[0][i] *= g; bed[1][i] *= g; }

// ---------- write + finish ----------
function writeWav(path, b) { const data = Buffer.alloc(N * 6); for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) { let v = Math.round(Math.max(-1, Math.min(1, b[c][i])) * 8388607 + (rnd() - rnd())); data.writeIntLE(Math.max(-8388608, Math.min(8388607, v)), (i * 2 + c) * 3, 3); }
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 6, 28); h.writeUInt16LE(6, 32); h.writeUInt16LE(24, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40); writeFileSync(path, Buffer.concat([h, data])); }
const sum = (...bs) => { const o = buf(); for (const b of bs) for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) o[c][i] += b[c][i]; return o; };
function writeWavStem(n, b) { writeWav(join(OUT, `stem_${process.env.CUT ?? 'full'}_${n}.wav`), b); }
writeWavStem('vox', vox); writeWavStem('sfx', sfx); writeWavStem('bed', bed);
const lufs = (f) => { const o = execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }).toString() + ''; return o; };
const meas = (f) => { const r = execFileSync('bash', ['-c', `ffmpeg -nostdin -hide_banner -i "${f}" -af ebur128=peak=true -f null - 2>&1 | tail -20`]).toString(); return { I: +r.match(/I:\s+(-?[\d.]+) LUFS/)[1], TP: +r.match(/Peak:\s+(-?[\d.]+) dBFS/)[1] }; };
const CUT = process.env.CUT ?? 'full';
for (const [name, b] of [['full', sum(vox, sfx, bed)], ['musicfree', sum(vox, sfx)]]) {
  const pre = join(OUT, `d05_${CUT}_${name}_pre.wav`), fin = join(OUT, `d05_${CUT}_${name}.wav`); writeWav(pre, b);
  let g = 0; for (let it = 0; it < 4; it++) { execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', pre, '-af', `volume=${g.toFixed(2)}dB,aresample=192000,alimiter=limit=${db(-2.0).toFixed(4)}:attack=2:release=60:level=disabled,aresample=48000`, '-c:a', 'pcm_s24le', fin]);
    const m = meas(fin); console.log(`${name} pass ${it}: gain ${g.toFixed(2)} dB → I ${m.I} LUFS, TP ${m.TP} dBTP`); if (Math.abs(m.I + 14) < 0.3) break; g += -14 - m.I; }
}
console.log(`CUT ${process.env.CUT ?? 'full'} · DUR ${DUR}s · voices ${VOICE.length} · cues ${CUES.length}`);
