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
  N1: ({ orig: 'audio/vo/d05_narr_N1_sarah.wav', splice: 'audio/vo/d05_narr_N1_sarah_ACTIQOfix.wav', t4: 'audio/vo/d05_narr_N1_sarah_pickup_t4.wav' })[process.env.N1_VER ?? (process.env.N1_ORIG === '1' ? 'orig' : '')] ?? 'audio/vo/d05_narr_N1_sarah_pickup_t1.wav', /* N1 = clean pickup read t1 (first-syllable stress like the CTA); N1_VER=orig|splice|t4 for earlier/alt versions */ N2: 'audio/vo/d05_narr_N2_sarah.wav', N3: 'audio/vo/d05_narr_N3_sarah.wav', N4: 'audio/vo/d05_narr_N4_sarah.wav', N5: 'audio/vo/d05_narr_N5_cta_sarah.wav',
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
const CUT = process.env.CUT ?? 'full'; // full (flagship 45.7 s) | 30 | 15 | 6
const atv = (want) => r3(Math.max(want, (V.at(-1)?.end ?? 0) + 0.10));
if (CUT === 'full') {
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
SFX.push({ id: 'bag', at: r3(T.i1 + 0.40) }, { id: 'zip', at: r3(T.i2 + 1.05) }, { id: 'lid', at: r3(T.i3 + 0.95) }); // S2 clip from 1.9 s: hand grabs + lifts the duffel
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
} else {
  // ---- cutdowns: same assets, ACTIQO earlier. Alex line 1 always at 0.30 s on S1 (matches the lip-sync).
  const l1 = speech('L1'); T.l1 = 0.30; V.push(clip('L1', 'L1', l1, T.l1, 'Wait. You’re picking her up, right?'));
  SFX.push({ id: 'roomtone', t0: 0, t1: null });
  if (CUT === '6') {
    T.beatEnd = r3(V[0].end + 0.05); SH.push({ id: 's1', kind: 'still', key: 'S1', t0: 0, t1: T.beatEnd, push: [1.0, 1.04] });
    T.settle = T.beatEnd; T.reveal = T.beatEnd; T.assigned = T.beatEnd;
    SH.push({ id: 'assigned', kind: 'ui', src: 'sel04_gp_assign_jordan.mp4', ms: 9.62, t0: T.assigned, t1: r3(T.assigned + 1.15) });
    HEAD.push({ t0: T.assigned, t1: r3(T.assigned + 1.15), txt: 'Everyone knows who’s driving.' });
    SFX.push({ id: 'roomtone_out', at: T.settle }, { id: 'saved_soft', at: r3(T.assigned + 0.05) });
    T.side = r3(T.assigned + 1.15); T.end = T.side; T.dur = 6.0; SFX.push({ id: 'saved_cue', at: r3(T.end + 0.05) });
  } else {
    const j = speech('J'); T.j = r3(V[0].end + (CUT === '15' ? 0.22 : 0.30)); V.push(clip('J', 'J', j, T.j, '“I thought you were.”'));
    SFX.push({ id: 'phone_tick', at: r3(T.j - 0.08) });
    T.beatEnd = r3(V[1].end + (CUT === '30' ? 0.35 : 0.15));
    SH.push({ id: 's1', kind: 'still', key: 'S1', t0: 0, t1: T.beatEnd, push: [1.0, 1.05] });
    if (CUT === '30') {
      const p1 = span('L2', 'Practice', 'five.');
      T.i1 = T.beatEnd; V.push(clip('L2a', 'L2', p1, T.i1 + 0.08, 'Practice starts at five.'));
      SH.push({ id: 's2', kind: 'still', key: 'S2', t0: T.i1, t1: r3(V.at(-1).end + 0.15 + 0.40), push: [1.04, 1.09], focus: 'keys' });
      SFX.push({ id: 'bag', at: r3(T.i1 + 0.40) });
      T.settle = r3(V.at(-1).end + 0.15);
    } else T.settle = r3(T.beatEnd);
    T.reveal = r3(T.settle + (CUT === '30' ? 0.40 : 0.25)); SFX.push({ id: 'roomtone_out', at: T.settle });
    // Home: no narration here (time); the wordmark + differentiation headline identify ACTIQO
    T.homeEnd = r3(T.reveal + (CUT === '30' ? 2.4 : 1.15));
    SH.push({ id: 'home', kind: 'ui', src: 'sel01_home_reveal.mp4', ms: 0.0, t0: T.reveal, t1: T.homeEnd, desktop: 'd05_d_home.png' });
    HEAD.push({ t0: T.reveal, t1: T.homeEnd, txt: CUT === '30' ? 'Your calendar knows when. ACTIQO handles everything around it.' : 'Your calendar knows when. ACTIQO handles the rest.' });
    // Game Plan with N2 (whole line)
    const n2 = speech('N2'); T.gp0 = T.homeEnd;
    V.push(clip('N2', 'N2', n2, atv(T.gp0 + 0.10), 'Everyone knows when to leave, who’s driving, and what needs to come along.'));
    const gpLen = r3(V.at(-1).end - T.gp0 + 0.15);
    const g1 = r3(gpLen * 0.24), g2 = r3(gpLen * 0.40), g3 = r3(gpLen - g1 - g2);
    SH.push({ id: 'gpBefore', kind: 'ui', src: 'sel03_gp_before.mp4', ms: 2.55, t0: T.gp0, t1: r3(T.gp0 + g1) },
            { id: 'picker', kind: 'ui', src: 'sel04_gp_assign_jordan.mp4', ms: 1.05, t0: r3(T.gp0 + g1), t1: r3(T.gp0 + g1 + g2) },
            { id: 'assigned', kind: 'ui', src: 'sel04_gp_assign_jordan.mp4', ms: 9.60, t0: r3(T.gp0 + g1 + g2), t1: r3(T.gp0 + gpLen) });
    HEAD.push({ t0: T.gp0, t1: r3(T.gp0 + g1), txt: 'When to leave.' }, { t0: r3(T.gp0 + g1), t1: r3(T.gp0 + g1 + g2), txt: 'Who’s driving.' }, { t0: r3(T.gp0 + g1 + g2), t1: r3(T.gp0 + gpLen), txt: 'What to bring.' });
    SFX.push({ id: 'tap_select', at: r3(T.gp0 + g1 + (1.99 - 1.05)) }, { id: 'saved_soft', at: r3(T.gp0 + g1 + g2 + 0.05) });
    T.prodEnd = r3(T.gp0 + gpLen);
    if (CUT === '30') {
      const n3 = speech('N3'); T.costs = T.prodEnd;
      V.push(clip('N3', 'N3', n3, atv(T.costs + 0.15), 'And over time, see where your family’s time, money and energy go, so you can decide what’s worth it.'));
      const nl = r3(V.at(-1).end - T.costs + 0.20), c1 = r3(nl * 0.34), c2 = r3(nl * 0.32), c3 = r3(nl - c1 - c2);
      SH.push({ id: 'costs', kind: 'ui', src: 'sel09_costs_time.mp4', ms: 0.30, t0: T.costs, t1: r3(T.costs + c1) },
              { id: 'checkin', kind: 'ui', src: 'sel07_checkin.mp4', ms: 2.55, t0: r3(T.costs + c1), t1: r3(T.costs + c1 + c2) },
              { id: 'insights', kind: 'ui', src: 'sel08_insights_read.mp4', ms: 0.0, t0: r3(T.costs + c1 + c2), t1: r3(T.costs + nl) });
      HEAD.push({ t0: T.costs, t1: r3(T.costs + c1), txt: 'Where the time and money go.' }, { t0: r3(T.costs + c1), t1: r3(T.costs + c1 + c2), txt: 'How it went.' }, { t0: r3(T.costs + c1 + c2), t1: r3(T.costs + nl), txt: 'You decide what’s worth it.' });
      for (const k of [3.18, 4.12]) SFX.push({ id: 'tap_select', at: r3(T.costs + c1 + k - 2.55) });
      T.prodEnd = r3(T.costs + nl);
    }
    T.side = T.prodEnd;
    if (CUT === '30') { const n4 = speech('N4'); V.push(clip('N4', 'N4', n4, atv(T.side + 0.35), 'Less coordinating. More being there.')); T.end = r3(V.at(-1).end + 0.35); SH.push({ id: 's4', kind: 'still', key: 'S4', t0: T.side, t1: T.end, push: [1.0, 1.05] }); SFX.push({ id: 'field', t0: T.side, t1: T.end }); }
    else T.end = T.side;
    const n5 = speech('N5'); V.push(clip('N5', 'N5', n5, T.end + (CUT === '15' ? 0.07 : 0.12), 'Get started free at getactiqo.com'));
    T.dur = CUT === '15' ? 15.0 : 30.0; if (V.at(-1).end + 0.2 > T.dur) T.dur = r3(V.at(-1).end + 0.2);
    SFX.push({ id: 'saved_cue', at: r3(T.end + 0.05) });
  }
}
// Captions. V2: professional subtitle chunks (≤ ~38 chars, split at punctuation) timed from the TTS character timestamps.
const KEYOF = Object.fromEntries(Object.entries(VOF).map(([k, f]) => [f, k]));
for (const v of V) {
  const who = v.id[0] === 'L' ? 'alex' : v.id === 'J' ? 'jordan' : 'narr';
  if (!['v2', 'v3', 'v4'].includes(process.env.TREAT) || v.cap.length <= 38) { CAP.push({ t0: v.at, t1: v.end, txt: v.cap, speaker: who }); continue; }
  const chs = W[KEYOF[v.file]].filter((c) => c.s >= v.src[0] - 0.001 && c.e <= v.src[1] + 0.001);
  const LIM = process.env.ASPECT === '9x16' ? 34 : 60;
  const prot = v.cap.replace(/(\w+), (\w+ and \w+)/g, '$1\u2063 $2'); // keep lists like "time, money and energy" together
  const clauses = prot.match(/[^,.?!…]+[,.?!…]*\s*/g).map((x) => x.trim().replace(/\u2063/g, ',')).filter(Boolean);
  const parts = []; for (const cl of clauses) { if (cl.length <= LIM) { parts.push(cl); continue; } const w = cl.split(' '); let best = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - cl.length / 2); if (d < bd) { bd = d; best = i; } } parts.push(w.slice(0, best).join(' '), w.slice(best).join(' ')); }
  const chunks = []; for (const p of parts) { const last = chunks.at(-1); if (last && (last + ' ' + p).length <= LIM) chunks[chunks.length - 1] = last + ' ' + p; else chunks.push(p); }
  if (chunks.length > 1 && chunks.at(-1).length < 12) { const tail = chunks.pop(); chunks[chunks.length - 1] += ' ' + tail; }
  const total = chunks.reduce((a, c) => a + c.length, 0); let acc = 0; const sp = chs.filter((c) => c.c.trim()); const out = [];
  chunks.forEach((c, i) => { const a0 = acc / total; acc += c.length;
    const ix0 = Math.min(sp.length - 1, Math.floor(a0 * sp.length));
    out.push({ t0: i === 0 ? v.at : r3(v.at + (sp[ix0].s - v.src[0])), txt: c }); });
  out.forEach((o, i) => { o.t1 = i === out.length - 1 ? v.end : r3(out[i + 1].t0 - 0.02); CAP.push({ ...o, speaker: who }); });
}

// v4: real UI from the tall recapture (432×936 @2.5 → 1080×2340, ui/film_selects_tall). Same action marks; in-points re-anchored to the
// recorded beats (ui/capture/takes_tall/beats.json): "Pickup assigned" arrived 1.05 s later (save latency); costs starts 1 s before the
// app's own scroll to the Time card (scroll 4.07–5.07 s into the select). TALL=0 = legacy 1080×1920 selects.
if (process.env.TREAT === 'v4' && process.env.TALL !== '0') for (const s of SH) if (s.kind === 'ui' || s.kind === 'uistill') {
  s.src = s.src.replace(/\.(mp4|png)$/, '_tall.$1');
  if (s.id === 'assigned') s.ms = r3(s.ms + 1.047);
  if (s.id === 'costs') s.ms = 3.07;
  if (s.id === 'checkin') s.ms = r3(Math.min(s.ms, 5.6 - (s.t1 - s.t0))); // end before the real "Saving…" state (5.65 s); the saved confirmation follows as its real still
}
export const DUR = T.dur; export const TIMES = T; export const VOICE = V; export const SHOTS = SH; export const CAPS = CAP; export const HEADS = HEAD; export const CUES = SFX;
// Alternative 9:16 hooks ($0: text over the same S1 frame; dialogue unchanged). A = dialogue cold open (no extra text).
export const HOOKS = {
  A: [],
  B: [{ t0: 0.0, t1: 2.9, txt: 'Practice starts in 13 minutes.' }],
  C: [{ t0: 0.0, t1: 1.55, txt: 'Your calendar tells you when.' }, { t0: 1.55, t1: 3.3, txt: 'Who’s handling everything else?' }],
};
if (process.argv[1] === fileURLToPath(import.meta.url)) { console.log(JSON.stringify({ DUR, T }, null, 1)); console.table(V.map((v) => ({ id: v.id, at: v.at, end: v.end, src: v.src.join('–'), cap: v.cap }))); }
