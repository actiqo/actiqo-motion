// D05 "It's 4:47" rough cut composition generator (HyperFrames 0.9.72). Times from timeline.mjs (shared with ../sound/mix.mjs).
// Usage: ASPECT=16x9|9x16 HOOK=A|B|C CLEAN=0|1 node build.mjs  → writes comp_<aspect>_<hook>[_clean].html
// Picture rules: live action = approved keyframe stills (rough: gentle push-ins; motion comes later), product = REAL 4.0.1 capture selects
// shown whole in one rounded window (no element re-animation, punch ≤ 1.0), brand = official wordmark + Inter/Fraunces + tokens.
import { writeFileSync } from 'node:fs';
import { DUR, TIMES as T, SHOTS, CAPS, HEADS, HOOKS } from './timeline.mjs';
const ASPECT = process.env.ASPECT ?? '16x9', HOOK = process.env.HOOK ?? 'A', CLEAN = process.env.CLEAN === '1';
const V = ASPECT === '9x16'; const Wd = V ? 1080 : 1920, Ht = V ? 1920 : 1080;
const f = (x) => +(+x).toFixed(3);
const KEY = { S1: V ? 's1v_kitchen_9x16_v01.jpg' : 's1_kitchen_16x9_v03.jpg', S2: 's2_keys_16x9_v01.jpg', S3: 's3_counter_16x9_v01.jpg', S4: V ? 's4v_sideline_9x16_v01.jpg' : 's4_sideline_16x9_v01.jpg' };
const FOCUS = { keys: V ? '40% 50%' : '50% 45%', left: V ? '30% 50%' : '35% 50%', right: V ? '72% 55%' : '62% 55%', undefined: '50% 45%' };
// Product window geometry (9:16 capture 1080×1920 scaled into a rounded window)
const WIN = V ? { x: 205, y: 500, h: 1190 } : { x: 1170, y: 60, h: 950 }; WIN.w = Math.round((WIN.h * 1080) / 1920);
const C = { canvas: '#FCFAF7', ink: '#0B1F3B', ink2: '#3F4C63', teal: '#14B8A6' };
let tr = 0; const track = () => ++tr;

const els = []; const anim = [];
// 1) live-action stills with push-ins
SHOTS.filter((s) => s.kind === 'still').forEach((s, i) => {
  const id = `st_${s.id}`;
  els.push(`<div id="${id}" class="clip full" data-start="${s.t0}" data-duration="${f(s.t1 - s.t0)}" data-track-index="1"><div class="kb" id="${id}_kb"><img src="assets/${KEY[s.key]}" style="object-position:${FOCUS[s.focus]}"></div></div>`);
  anim.push(`tl.fromTo('#${id}_kb', { scale: ${s.push[0]} }, { scale: ${s.push[1]}, duration: ${f(s.t1 - s.t0)}, ease: 'none' }, ${s.t0});`);
});
// 2) brand canvas from the settle to the sideline, and again under the end card
els.push(`<div id="canvas" class="clip full" style="background:${C.canvas}" data-start="${T.settle}" data-duration="${f(T.side - T.settle)}" data-track-index="2"></div>`);
anim.push(`tl.fromTo('#canvas', { opacity: 0 }, { opacity: 1, duration: 0.55, ease: 'cubic-bezier(0.4,0,0.2,1)' }, ${T.settle});`);
// 3) Home reveal: real desktop web Home behind (16:9 only), real phone capture in front
if (!V) {
  const k = 640 / 1060; // crop css [318,22,1060,620] of the 1440-css desktop still, shown 640 wide
  els.push(`<div id="desk" class="clip win" data-start="${T.reveal}" data-duration="${f(T.homeEnd - T.reveal)}" data-track-index="3" style="left:${WIN.x - 400}px;top:250px;width:640px;height:${Math.round(620 * k)}px"><img src="assets/d05_d_home.png" style="position:absolute;width:${f(1440 * k)}px;left:${f(-318 * k)}px;top:${f(-22 * k)}px"></div>`);
  anim.push(`tl.fromTo('#desk', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'cubic-bezier(0.4,0,0.2,1)' }, ${f(T.reveal + 0.15)});`);
}
// 4) product window: one clip per real select / held real still
els.push(`<div id="win" class="win" style="left:${WIN.x}px;top:${WIN.y}px;width:${WIN.w}px;height:${WIN.h}px;opacity:0">`);
SHOTS.filter((s) => s.kind === 'ui' || s.kind === 'uistill').forEach((s) => {
  if (s.kind === 'ui') els.push(`  <video id="ui_${s.id}" class="clip inwin" src="assets/${s.src}" data-start="${s.t0}" data-duration="${f(s.t1 - s.t0)}" data-media-start="${s.ms}" data-track-index="4" muted playsinline></video>`);
  else els.push(`  <img id="ui_${s.id}" class="clip inwin" src="assets/${s.src}" data-start="${s.t0}" data-duration="${f(s.t1 - s.t0)}" data-track-index="4">`);
});
els.push(`</div>`);
anim.push(`tl.fromTo('#win', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.6, ease: 'cubic-bezier(0.4,0,0.2,1)' }, ${T.reveal});`, `tl.set('#win', { opacity: 0 }, ${T.side});`);
// 5) text layers (omitted in CLEAN masters)
if (!CLEAN) {
  // clock super on the kitchen
  els.push(`<div id="clock" class="clip" data-start="0.15" data-duration="${f(T.beatEnd - 0.15)}" data-track-index="5"><span>4:47 PM</span></div>`);
  anim.push(`tl.fromTo('#clock', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.15);`);
  // feature headlines over the product section
  HEADS.forEach((h, i) => { els.push(`<div id="hd${i}" class="clip head" data-start="${h.t0}" data-duration="${f(h.t1 - h.t0)}" data-track-index="6"><span>${h.txt}</span></div>`);
    anim.push(`tl.fromTo('#hd${i}', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.32, ease: 'cubic-bezier(0.2,0.8,0.2,1)' }, ${h.t0});`); });
  // speech captions (dialogue + narration)
  CAPS.filter((c) => c.t0 < T.end).forEach((c, i) => { const prod = c.t0 >= T.reveal && c.t0 < T.side; els.push(`<div id="cp${i}" class="clip cap${prod ? ' cap-prod' : ''}" data-start="${c.t0}" data-duration="${f(c.t1 - c.t0)}" data-track-index="7"><span>${c.txt}</span></div>`);
    anim.push(`tl.fromTo('#cp${i}', { opacity: 0 }, { opacity: 1, duration: 0.10 }, ${c.t0});`); });
  // alternative hooks (text over the opening frame)
  (HOOKS[HOOK] ?? []).forEach((h, i) => { els.push(`<div id="hk${i}" class="clip hook" data-start="${h.t0}" data-duration="${f(h.t1 - h.t0)}" data-track-index="8"><span>${h.txt}</span></div>`);
    anim.push(`tl.fromTo('#hk${i}', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.22 }, ${h.t0});`); });
}
// 6) end card (kept in CLEAN: it's the CTA)
els.push(`<div id="end" class="clip full" style="background:${C.canvas}" data-start="${T.end}" data-duration="${f(DUR - T.end)}" data-track-index="9">
  <img id="ec-mark" src="assets/actiqo-wordmark.png" alt="ACTIQO"><div id="ec-pill">Get started free</div><div id="ec-url">getactiqo.com</div><div id="ec-plat">iPhone · Android · Web</div></div>`);
anim.push(`tl.fromTo('#ec-mark', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'cubic-bezier(0.4,0,0.2,1)' }, ${T.end});`,
  `tl.fromTo('#ec-pill', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'cubic-bezier(0.2,0.8,0.2,1)' }, ${f(T.end + 0.30)});`,
  `tl.fromTo('#ec-url', { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${f(T.end + 0.45)});`, `tl.fromTo('#ec-plat', { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${f(T.end + 0.6)});`);

const css = `
@font-face { font-family: 'Inter'; src: url('assets/Inter.ttf') format('truetype'); font-weight: 100 900; }
@font-face { font-family: 'Fraunces'; src: url('assets/Fraunces.ttf') format('truetype'); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${Wd}px; height: ${Ht}px; overflow: hidden; background: #000; }
#root { position: relative; width: ${Wd}px; height: ${Ht}px; overflow: hidden; background: #000; }
.full { position: absolute; inset: 0; overflow: hidden; }
.kb { position: absolute; inset: 0; transform-origin: 50% 45%; } .kb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.win { position: absolute; overflow: hidden; border-radius: ${V ? 34 : 30}px; background: #fff; box-shadow: 0 5px 10px rgba(11,31,59,.05), 0 30px 70px rgba(11,31,59,.12); border: 1px solid rgba(11,31,59,.08); }
.inwin { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
#clock { position: absolute; left: ${V ? 64 : 72}px; top: ${V ? 270 : 64}px; } #clock span { display: inline-block; padding: 14px 24px; border-radius: 16px; background: rgba(11,31,59,.80); color: #fff; font: 650 ${V ? 58 : 54}px/1 'Inter'; letter-spacing: .01em; font-variant-numeric: tabular-nums; }
.head { position: absolute; ${V ? `left: 90px; right: 90px; top: 215px; text-align: center;` : `left: 110px; width: 600px; top: 320px;`} }
.head span { display: block; font-family: 'Fraunces'; font-weight: 500; font-size: ${V ? 62 : 84}px; line-height: 1.04; letter-spacing: -.01em; color: ${C.ink}; font-variation-settings: 'opsz' 96, 'SOFT' 0; text-wrap: balance; }
.cap { position: absolute; left: ${V ? 90 : 260}px; right: ${V ? 140 : 260}px; ${V ? 'top: 1290px;' : 'bottom: 64px;'} display: flex; justify-content: center; }
.cap-prod { ${V ? 'top: 386px; left: 90px; right: 90px;' : 'left: 110px; right: auto; width: 600px; top: 640px; bottom: auto; justify-content: flex-start;'} }
.cap span { display: inline-block; max-width: 100%; padding: 12px 22px 14px; border-radius: 14px; background: rgba(11,31,59,.84); color: #fff; font: 600 ${V ? 44 : 38}px/1.2 'Inter'; letter-spacing: -.005em; text-align: center; text-wrap: balance; }
.cap-prod span { background: none; color: ${C.ink2}; padding: 0; font-weight: 500; font-size: ${V ? 40 : 38}px; ${V ? '' : 'text-align: left;'} }
.hook { position: absolute; left: 70px; right: 70px; top: ${V ? 700 : 120}px; text-align: center; }
.hook span { display: inline-block; padding: 18px 28px 22px; border-radius: 20px; background: rgba(252,250,247,.94); color: ${C.ink}; font-family: 'Fraunces'; font-weight: 500; font-size: ${V ? 70 : 64}px; line-height: 1.08; text-wrap: balance; box-shadow: 0 20px 50px rgba(0,0,0,.25); }
#ec-mark { position: absolute; left: 50%; top: ${V ? 560 : 210}px; width: ${V ? 640 : 760}px; transform: translateX(-50%); }
#ec-pill { position: absolute; left: 50%; top: ${V ? 860 : 455}px; transform: translateX(-50%); background: ${C.teal}; color: ${C.ink}; font: 700 ${V ? 62 : 66}px/1 'Inter'; padding: ${V ? '30px 54px' : '30px 60px'}; border-radius: 80px; white-space: nowrap; }
#ec-url { position: absolute; left: 0; right: 0; top: ${V ? 1060 : 655}px; text-align: center; font: 650 ${V ? 54 : 56}px/1 'Inter'; color: ${C.ink}; }
#ec-plat { position: absolute; left: 0; right: 0; top: ${V ? 1150 : 740}px; text-align: center; font: 500 ${V ? 38 : 38}px/1 'Inter'; color: ${C.ink2}; }
`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=${Wd}, height=${Ht}">
<title>ACTIQO D05 · It's 4:47 · ROUGH v01 · ${ASPECT} · hook ${HOOK}${CLEAN ? ' · clean' : ''}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<!-- GENERATED by build.mjs. Live action = approved keyframe STILLS (motion pending approval). Product = REAL ACTIQO 4.0.1 capture (actiqo@8b4a7a4f0, QA, synthetic family). Audio muxed after render (../sound/mix.mjs). -->
<style>${css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${Wd}" data-height="${Ht}">
${els.join('\n')}
</div>
<script>
const tl = gsap.timeline({ paused: true });
${anim.join('\n')}
window.__timelines = window.__timelines || {}; window.__timelines['main'] = tl;
</script></body></html>`;
const out = 'index.html'; // one root composition at a time (render.sh builds + renders each variant in turn)
writeFileSync(new URL(`./${out}`, import.meta.url), html);
console.log(`${out}: ${DUR}s ${Wd}×${Ht}`);
