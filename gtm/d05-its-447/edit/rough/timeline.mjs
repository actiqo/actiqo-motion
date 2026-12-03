// D05 rough cut timeline — single source of truth for picture (build.mjs) and sound (../sound/mix.mjs).
// Voice timings come from the TTS character timestamps (audio/vo/*.json); product cut points from the recorded beats.
// Real UI is cut only at the edges of real states (dead "Saving…"/loading time removed with straight cuts); nothing re-animated.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)); const D = join(HERE, '../..');
const r3 = (x) => +x.toFixed(3);

// ---- voice files + word timing helpers ----
const VOF = {
  L1: 'audio/vo/d05_alex_L1_matilda.wav', L2: 'audio/vo/d05_alex_L2_matilda.wav', J: 'audio/vo/jordan_audition/d05_jordan_Liam.wav',
  N1: 'audio/vo/d05_narr_N1_sarah.wav', N2: 'audio/vo/d05_narr_N2_sarah.wav', N3: 'audio/vo/d05_narr_N3_sarah.wav', N4: 'audio/vo/d05_narr_N4_sarah.wav', N5: 'audio/vo/d05_narr_N5_cta_sarah.wav',
};
const chars = (k) => { const ts = JSON.parse(readFileSync(join(D, VOF[k].replace(/\.wav$/, '.json')), 'utf8')).timestamps; return ts.flatMap((t) => t.characters.map((c, i) => ({ c, s: t.character_start_times_seconds[i], e: t.character_end_times_seconds[i] }))); };
const W = Object.fromEntries(Object.keys(VOF).map((k) => [k, chars(k)]));
const text = (k) => W[k].map((x) => x.c).join('');
const span = (k, from, to) => { const t = text(k); const a = t.indexOf(from); const b = to ? t.indexOf(to, a) + to.length - 1 : t.trimEnd().length - 1; if (a < 0 || b < a) throw new Error(`span ${k} ${from}…${to}`); return { s: W[k][a].s, e: W[k][b].e }; };
const speech = (k) => { const ch = W[k].filter((x) => x.c.trim()); return { s: ch[0].s, e: ch.at(-1).e }; };

// Voice clips: each { id, file, src:[s,e] in file, at: timeline start, cap: caption text }. Phrases are cut at word boundaries with 40 ms pads.
const clip = (id, k, sp, at, cap) => ({ id, file: VOF[k], src: [r3(Math.max(0, sp.s - 0.04)), r3(sp.e + 0.06)], at: r3(at), end: r3(at + sp.e - sp.s + 0.10), cap });

// ---- the cut (16:9 and 9:16 share every time) ----
const T = {}; const V = []; const SH = []; const CAP = []; const HEAD = []; const SFX = [];
let t = 0;
// HOOK · kitchen, 4:47 PM. Alex L1, Jordan on speaker, the frozen beat.
const l1 = speech('L1'); T.l1 = 0.30; V.push(clip('L1', 'L1', l1, T.l1, 'Wait. You’re picking her up, right?'));
const j = speech('J'); T.j = r3(V[0].end + 0.32); V.push(clip('J', 'J', j, T.j, '“I thought you were.”'));
T.beatEnd = r3(V[1].end + 0.85); // the silent realisation beat on her face
SH.push({ id: 's1', kind: 'still', key: 'S1', t0: 0, t1: T.beatEnd, push: [1.0, 1.07] });
SFX.push({ id: 'roomtone', t0: 0, t1: null }, { id: 'phone_tick', at: r3(T.j - 0.08) });
// INSERTS · L2 over hands (split at sentence ends)
const p1 = span('L2', 'Practice', 'five.'), p2 = span('L2', 'Dance', 'fifteen.'), p3 = span('L2', 'And', 'snacks.');
T.i1 = T.beatEnd; V.push(clip('L2a', 'L2', p1, T.i1 + 0.10, 'Practice starts at five.'));
T.i2 = r3(V.at(-1).end + 0.06); V.push(clip('L2b', 'L2', p2, T.i2 + 0.05, 'Dance at five-fifteen.'));
T.i3 = r3(V.at(-1).end + 0.06); V.push(clip('L2c', 'L2', p3, T.i3 + 0.05, 'And apparently… we’re bringing snacks.'));
SH.push({ id: 's2', kind: 'still', key: 'S2', t0: T.i1, t1: T.i2, push: [1.04, 1.10], focus: 'keys' },
        { id: 's3a', kind: 'still', key: 'S3', t0: T.i2, t1: T.i3, push: [1.05, 1.11], focus: 'left' },
        { id: 's3b', kind: 'still', key: 'S3', t0: T.i3, t1: r3(V.at(-1).end + 0.25 + 0.60), push: [1.10, 1.17], focus: 'right' }); // runs under the canvas fade (dissolve, no flash)
SFX.push({ id: 'keys', at: r3(T.i1 + 0.05) }, { id: 'zip', at: r3(T.i2 + 0.55) }, { id: 'lid', at: r3(T.i3 + 1.35) });
// THE SETTLE · room tone falls away, brand canvas breathes, the bed resolves (relief)
T.settle = r3(V.at(-1).end + 0.25); T.reveal = r3(T.settle + 0.55);
SFX.push({ id: 'roomtone_out', at: T.settle });
// HOME · "This is why we built ACTIQO." + differentiation headline
const at = (want) => r3(Math.max(want, (V.at(-1)?.end ?? 0) + 0.10)); // never overlap the previous line
const n1 = speech('N1'); V.push(clip('N1', 'N1', n1, T.reveal + 0.30, 'This is why we built ACTIQO.'));
T.homeEnd = r3(Math.max(V.at(-1).end + 0.75, T.reveal + 3.3));
SH.push({ id: 'home', kind: 'ui', src: 'sel01_home_reveal.mp4', ms: 0.0, t0: T.reveal, t1: T.homeEnd, desktop: 'd05_d_home.png' });
HEAD.push({ t0: T.reveal, t1: r3(T.reveal + 1.7), txt: 'Your calendar knows when.' }, { t0: r3(T.reveal + 1.7), t1: T.homeEnd, txt: 'ACTIQO handles everything around it.' });
// GAME PLAN · leave → driving → bring (N2 split on its commas, each phrase on its visual)
const n2a = span('N2', 'Everyone', 'leave,'), n2b = span('N2', 'who', 'driving,'), n2c = span('N2', 'and', 'along.');
T.gp0 = T.homeEnd; SH.push({ id: 'gpBefore', kind: 'ui', src: 'sel03_gp_before.mp4', ms: 2.45, t0: T.gp0, t1: r3(T.gp0 + 1.55) });
V.push(clip('N2a', 'N2', n2a, at(T.gp0 + 0.10), 'Everyone knows when to leave,')); HEAD.push({ t0: T.gp0, t1: r3(T.gp0 + 1.55), txt: 'When to leave.' });
T.pick = r3(T.gp0 + 1.55); SH.push({ id: 'picker', kind: 'ui', src: 'sel04_gp_assign_jordan.mp4', ms: 0.75, t0: T.pick, t1: r3(T.pick + 2.80) }); // Jordan 1.99 · save tap 3.34 · "Saving…" 3.5
V.push(clip('N2b', 'N2', n2b, at(T.pick + 0.45), 'who’s driving,')); HEAD.push({ t0: T.pick, t1: r3(T.pick + 2.80), txt: 'Who’s driving.' });
SFX.push({ id: 'tap_select', at: r3(T.pick + (1.99 - 0.75)) }, { id: 'tap_save', at: r3(T.pick + (3.34 - 0.75)) });
T.assigned = r3(T.pick + 2.80); SH.push({ id: 'assigned', kind: 'ui', src: 'sel04_gp_assign_jordan.mp4', ms: 9.60, t0: T.assigned, t1: r3(T.assigned + 1.95) }); // straight cut past the save latency to the real "Pickup assigned"
SFX.push({ id: 'saved_soft', at: r3(T.assigned + 0.05) });
V.push(clip('N2c', 'N2', n2c, at(T.assigned + 0.20), 'and what needs to come along.'));
T.prep = r3(T.assigned + 1.95); SH.push({ id: 'prep', kind: 'ui', src: 'sel05_prep_packed.mp4', ms: 1.95, t0: T.prep, t1: r3(T.prep + 2.75) }); // packs at 2.34/3.32/4.31
HEAD.push({ t0: T.assigned, t1: r3(T.prep + 2.75), txt: 'What to bring.' });
for (const pk of [2.34, 3.32, 4.31]) SFX.push({ id: 'tap', at: r3(T.prep + pk - 1.95) });
// COSTS → CHECK-IN → INSIGHTS: "And over time, see where your family's time, money" (Costs & Time) "and energy go," (Check-In energy rating) "so you can decide what's worth it." (real read)
const n3ab = span('N3', 'And', 'go,'), n3c = span('N3', 'so', 'it.');
T.costs = r3(T.prep + 2.75); SH.push({ id: 'costs', kind: 'ui', src: 'sel09_costs_time.mp4', ms: 0.30, t0: T.costs, t1: r3(T.costs + 2.70) });
V.push(clip('N3ab', 'N3', n3ab, at(T.costs + 0.20), 'And over time, see where your family’s time, money and energy go,')); HEAD.push({ t0: T.costs, t1: r3(T.costs + 2.70), txt: 'Where the time and money go.' });
T.ci = r3(T.costs + 2.70); SH.push({ id: 'checkin', kind: 'ui', src: 'sel07_checkin.mp4', ms: 2.00, t0: T.ci, t1: r3(T.ci + 3.75) }); // Attended 2.04 · Loved it 3.18 · High 4.12 · save 5.70
for (const k of [2.04, 3.18, 4.12, 5.70]) SFX.push({ id: k === 5.70 ? 'tap_save' : 'tap_select', at: r3(T.ci + k - 2.00) });
T.ciSaved = r3(T.ci + 3.75); SH.push({ id: 'ciSaved', kind: 'uistill', src: 'd05_m_checkin_saved.png', t0: T.ciSaved, t1: r3(T.ciSaved + 0.85) }); // real captured confirmation, held
HEAD.push({ t0: T.ci, t1: r3(T.ciSaved + 0.85), txt: 'How it went.' });
SFX.push({ id: 'saved_soft', at: r3(T.ciSaved + 0.03) });
T.ins = r3(T.ciSaved + 0.85); SH.push({ id: 'insights', kind: 'ui', src: 'sel08_insights_read.mp4', ms: 0.0, t0: T.ins, t1: r3(T.ins + 3.10) });
V.push(clip('N3c', 'N3', n3c, at(T.ins + 0.25), 'so you can decide what’s worth it.')); HEAD.push({ t0: T.ins, t1: r3(T.ins + 3.10), txt: 'You decide what’s worth it.' });
// SIDELINE · same Alex, present
T.side = r3(Math.max(T.ins + 3.10, V.at(-1).end + 0.35)); const n4 = speech('N4'); V.push(clip('N4', 'N4', n4, T.side + 0.55, 'Less coordinating. More being there.'));
T.end = r3(Math.max(V.at(-1).end + 0.7, T.side + 4.0));
SH.push({ id: 's4', kind: 'still', key: 'S4', t0: T.side, t1: T.end, push: [1.0, 1.06] });
SFX.push({ id: 'field', t0: T.side, t1: T.end });
// END CARD · unmistakable free CTA, spoken + shown
const n5 = speech('N5'); V.push(clip('N5', 'N5', n5, T.end + 0.30, 'Get started free at getactiqo.com'));
T.dur = r3(Math.max(V.at(-1).end + 0.9, T.end + 3.8));
SFX.push({ id: 'saved_cue', at: r3(T.end + 0.05) });
for (const v of V) CAP.push({ t0: v.at, t1: v.end, txt: v.cap, speaker: v.id[0] === 'L' ? 'alex' : v.id === 'J' ? 'jordan' : 'narr' });

export const DUR = T.dur; export const TIMES = T; export const VOICE = V; export const SHOTS = SH; export const CAPS = CAP; export const HEADS = HEAD; export const CUES = SFX;
// Alternative 9:16 hooks ($0: text over the same S1 frame; dialogue unchanged). A = dialogue cold open (no extra text).
export const HOOKS = {
  A: [],
  B: [{ t0: 0.0, t1: 2.9, txt: 'Practice starts in 13 minutes.' }],
  C: [{ t0: 0.0, t1: 1.55, txt: 'Your calendar tells you when.' }, { t0: 1.55, t1: 3.3, txt: 'Who’s handling everything else?' }],
};
if (process.argv[1] === fileURLToPath(import.meta.url)) { console.log(JSON.stringify({ DUR, T }, null, 1)); console.table(V.map((v) => ({ id: v.id, at: v.at, end: v.end, src: v.src.join('–'), cap: v.cap }))); }
