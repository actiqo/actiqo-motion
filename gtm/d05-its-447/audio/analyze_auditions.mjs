// Objective prosody proxies for the Alex auditions (no downloads, pure Node). Reads audio/auditions/*.wav (+ TTS timestamp sidecars).
// Metrics: pitch (autocorrelation F0) median and spread in semitones = "performed" vs "conversational" melody; frame-to-frame pitch
// jumpiness; loudness spread of voiced frames; speaking rate per line; pauses at the scripted beats ("right?" → next line, "apparently…").
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = process.argv[2] ? join(dirname(fileURLToPath(import.meta.url)), process.argv[2]) : join(dirname(fileURLToPath(import.meta.url)), 'auditions');
const SIMPLE = !!process.argv[2]; // generic mode (other folders): melody/loudness metrics only

function wav(f) {
  const b = readFileSync(f); let o = 12, fmt, data;
  while (o < b.length) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === 'data') data = b.subarray(o + 8, o + 8 + n); o += 8 + n + (n & 1); }
  const s = new Float32Array(data.length / 2 / fmt.ch); for (let i = 0; i < s.length; i++) s[i] = data.readInt16LE(i * 2 * fmt.ch) / 32768; return { s, sr: fmt.sr };
}
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * (b.length - 1)))]; };

function analyze(f) {
  const { s, sr } = wav(f); const win = Math.round(0.04 * sr), hop = Math.round(0.01 * sr);
  const f0 = [], db = []; let prev = null; const jumps = [];
  for (let st = 0; st + win < s.length; st += hop) {
    let e = 0; for (let i = 0; i < win; i++) e += s[st + i] ** 2; const rms = Math.sqrt(e / win); const d = 20 * Math.log10(rms + 1e-9);
    if (d < -38) { prev = null; continue; }
    // normalized autocorrelation over 70–400 Hz
    let best = 0, lag = 0; for (let L = Math.floor(sr / 400); L <= Math.ceil(sr / 65); L++) { let c = 0, n1 = 0, n2 = 0; for (let i = 0; i < win - L; i += 2) { c += s[st + i] * s[st + i + L]; n1 += s[st + i] ** 2; n2 += s[st + i + L] ** 2; } const r = c / Math.sqrt(n1 * n2 + 1e-12); if (r > best) { best = r; lag = L; } }
    if (best < 0.6) { prev = null; continue; }
    const hz = sr / lag; f0.push(hz); db.push(d); if (prev) jumps.push(Math.abs(12 * Math.log2(hz / prev))); prev = hz;
  }
  const med = q(f0, 0.5); const st = f0.map((h) => 12 * Math.log2(h / med));
  const sd = Math.sqrt(st.reduce((a, x) => a + x * x, 0) / st.length);
  if (SIMPLE) return { duration_s: +(s.length / sr).toFixed(2), f0_median_hz: +med.toFixed(0), pitch_spread_st_p10_p90: +(q(st, 0.9) - q(st, 0.1)).toFixed(1), pitch_sd_st: +sd.toFixed(2), pitch_jumpiness_st_per_10ms: +(jumps.reduce((a, x) => a + x, 0) / jumps.length).toFixed(3), loudness_spread_db_p10_p90: +(q(db, 0.9) - q(db, 0.1)).toFixed(1) };
  const ts = JSON.parse(readFileSync(f.replace(/\.wav$/, '.json'), 'utf8')).timestamps;
  const chars = ts.flatMap((t) => t.characters.map((c, i) => ({ c, s: t.character_start_times_seconds[i], e: t.character_end_times_seconds[i] })));
  const text = chars.map((x) => x.c).join('');
  const at = (needle, from = 0) => { const k = text.indexOf(needle, from); return k < 0 ? null : { s: chars[k].s, e: chars[k + needle.length - 1].e, k }; };
  const right = at('right?'), prac = at('Practice'), appar = at('apparently'), were = at("we're", appar?.k ?? 0), snacks = at('snacks');
  const line1 = at('Wait'), line2end = snacks;
  const words2 = 'Practice starts at five. Dance at five-fifteen. And apparently, we\'re bringing snacks.'.split(/\s+/).length;
  return {
    duration_s: +(s.length / sr).toFixed(2),
    f0_median_hz: +med.toFixed(0),
    pitch_spread_st_p10_p90: +(q(st, 0.9) - q(st, 0.1)).toFixed(1),
    pitch_sd_st: +sd.toFixed(2),
    pitch_jumpiness_st_per_10ms: +(jumps.reduce((a, x) => a + x, 0) / jumps.length).toFixed(3),
    loudness_spread_db_p10_p90: +(q(db, 0.9) - q(db, 0.1)).toFixed(1),
    line1_s: +(right.e - line1.s).toFixed(2),
    beat_after_right_s: +(prac.s - right.e).toFixed(2),
    line2_wps: +(words2 / (line2end.e - prac.s)).toFixed(2),
    pause_apparently_to_were_s: +(were.s - appar.e).toFixed(2),
  };
}
const out = {}; for (const f of readdirSync(DIR).filter((x) => x.endsWith('.wav')).sort()) out[f.replace(/^d05_(alex_audition|jordan)_|\.wav$/g, '')] = analyze(join(DIR, f));
console.table(out); writeFileSync(SIMPLE ? join(DIR, 'metrics.json') : join(DIR, '..', 'auditions_metrics.json'), JSON.stringify(out, null, 2));
