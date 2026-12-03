// D05 production manifest: every deliverable in final/ with SHA-256, size, picture/audio specs and measured loudness,
// plus spend from gtm/generations-ledger.jsonl. Writes final/MANIFEST.json + final/MANIFEST.md. Usage: node final/build_manifest.mjs
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const F = dirname(fileURLToPath(import.meta.url)); const ROOT = join(F, '../../..');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'src' ? [] : walk(join(d, e.name))) : [join(d, e.name)]);
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const probe = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration', '-of', 'json', f]).toString());
const loud = (f) => { const r = execFileSync('bash', ['-c', `ffmpeg -nostdin -hide_banner -i "${f}" -af ebur128=peak=true -f null - 2>&1 | tail -20`]).toString(); const I = r.match(/I:\s+(-?[\d.]+) LUFS/), P = r.match(/Peak:\s+(-?[\d.]+) dBFS/); return I ? { lufs: +I[1], true_peak_dbtp: +P[1] } : null; };
const items = walk(F).filter((f) => !/MANIFEST\.|build_manifest|\.DS_Store/.test(f)).sort().map((f) => {
  const it = { file: relative(F, f), bytes: statSync(f).size, sha256: sha(f) };
  if (/\.(mp4|mov)$/.test(f)) { const p = probe(f); const v = p.streams.find((s) => s.codec_type === 'video'), a = p.streams.find((s) => s.codec_type === 'audio');
    Object.assign(it, { duration_s: +(+p.format.duration).toFixed(3), video: v && `${v.codec_name} ${v.width}x${v.height} @${v.r_frame_rate}`, audio: a ? `${a.codec_name} ${a.sample_rate} Hz ${a.channels}ch` : null, ...(a ? loud(f) : {}) }); }
  if (/\.(png|jpg)$/.test(f)) { const p = probe(f); const v = p.streams[0]; it.image = `${v.width}x${v.height}`; }
  return it;
});
const ledger = readFileSync(join(ROOT, 'gtm/generations-ledger.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).filter((e) => e.production === 'd05-its-447' && e.status === 'completed');
const spend = { total_usd: +ledger.reduce((a, e) => a + e.est_usd, 0).toFixed(4), cap_usd: 6.5, by_kind: {}, calls: ledger.map((e) => ({ kind: e.kind, shot: e.shot, endpoint: e.endpoint, usd: e.est_usd, request_id: e.request_id ?? null, output: e.output ?? null })) };
for (const e of ledger) spend.by_kind[e.kind] = +((spend.by_kind[e.kind] ?? 0) + e.est_usd).toFixed(4);
const commit = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD']).toString().trim();
const man = { production: 'D05 · It\'s 4:47 · ACTIQO flagship commercial', generated: new Date().toISOString(), built_on_commit: commit,
  product_source: 'actiqo/actiqo@8b4a7a4f0 (ACTIQO 4.0.1), real UI captured from an isolated QA build with a synthetic family', published: false, spend, deliverables: items };
writeFileSync(join(F, 'MANIFEST.json'), JSON.stringify(man, null, 2) + '\n');
const md = [`# D05 · production manifest (generated ${man.generated.slice(0, 16)}Z, base commit ${commit}) · NOT published`, '',
  `**Spend:** $${spend.total_usd} of $${spend.cap_usd} — ${Object.entries(spend.by_kind).map(([k, v]) => `${k} $${v}`).join(' · ')} (${ledger.length} paid calls; detail in MANIFEST.json).`, '',
  '| File | Specs | Duration | Loudness | SHA-256 (16) |', '|---|---|---|---|---|',
  ...items.map((i) => `| \`${i.file}\` | ${i.video ? i.video + (i.audio ? ' · ' + i.audio : ' · no audio') : i.image ?? `${(i.bytes / 1024).toFixed(0)} KB`} | ${i.duration_s ?? ''} | ${i.lufs != null ? `${i.lufs} LUFS / ${i.true_peak_dbtp} dBTP` : ''} | ${i.sha256.slice(0, 16)} |`)].join('\n');
writeFileSync(join(F, 'MANIFEST.md'), md + '\n');
console.log(`manifest: ${items.length} files · spend $${spend.total_usd}`);
