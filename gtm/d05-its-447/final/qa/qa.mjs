// D05 final technical QA: every MP4 in final/video → duration, picture, fps, loudness, true peak, A/V length match, + a frame sheet.
// Targets: −14 LUFS ±1 (social/YouTube normalisation), true peak ≤ −1.0 dBTP, exact cut length, 30 fps, 1920×1080 or 1080×1920.
// Usage: node final/qa/qa.mjs  → final/qa/QA_TECH.md + final/qa/sheets/*.jpg
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const Q = dirname(fileURLToPath(import.meta.url)); const V = process.argv[2] ? join(Q, '..', process.argv[2]) : join(Q, '../video'); const TAG = process.argv[3] ?? ''; const SH = join(Q, 'sheets' + (TAG ? '_' + TAG : '')); mkdirSync(SH, { recursive: true });
const run = (c) => execFileSync('bash', ['-c', c]).toString();
const EXPECT = { '46s': 45.66, '30s': 30.0, '15s': 15.0, '6s': 6.0 };
const rows = [];
for (const f of readdirSync(V).filter((x) => x.endsWith('.mp4')).sort()) {
  const p = join(V, f); const j = JSON.parse(run(`ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,duration:format=duration -of json "${p}"`));
  const v = j.streams.find((s) => s.codec_type === 'video'), a = j.streams.find((s) => s.codec_type === 'audio');
  const r = run(`ffmpeg -nostdin -hide_banner -i "${p}" -af ebur128=peak=true -f null - 2>&1 | tail -20`); const I = +r.match(/I:\s+(-?[\d.]+) LUFS/)[1], TP = +r.match(/Peak:\s+(-?[\d.]+) dBFS/)[1];
  const len = f.match(/_(46s|30s|15s|6s)_/)[1]; const dur = +(+j.format.duration).toFixed(3); const av = Math.abs(+v.duration - +a.duration);
  const ok = Math.abs(dur - EXPECT[len]) < 0.05 && v.r_frame_rate === '30/1' && Math.abs(I + 14) <= 1 && TP <= -1.0 && av < 0.05;
  const n = Math.min(12, Math.max(6, Math.round(dur / 4))); const vert = v.height > v.width;
  run(`ffmpeg -nostdin -v error -y -i "${p}" -vf "fps=${(n / dur).toFixed(4)},scale=${vert ? '-1:480' : '480:-1'},tile=${n}x1" -frames:v 1 "${join(SH, f.replace('.mp4', '.jpg'))}"`);
  rows.push(`| \`${f}\` | ${v.width}×${v.height} @${v.r_frame_rate} | ${dur} (exp ${EXPECT[len]}) | ${I} | ${TP} | ${av.toFixed(3)} | ${ok ? '✅' : '❌'} |`);
}
const md = [`# D05 · technical QA${TAG ? ' · ' + TAG : ' · V1'} (generated) — ${process.argv[2] ?? 'video'}`, '', 'Targets: exact cut length ±0.05 s · 30 fps · −14 ±1 LUFS · true peak ≤ −1.0 dBTP · audio/video length match < 0.05 s.', '',
  '| File | Picture | Duration s | LUFS | True peak dBTP | A/V Δ s | Pass |', '|---|---|---|---|---|---|---|', ...rows, '', `Frame sheets: \`final/qa/sheets/\`.`].join('\n');
writeFileSync(join(Q, `QA_TECH${TAG ? '_' + TAG : ''}.md`), md + '\n'); console.log(md);
