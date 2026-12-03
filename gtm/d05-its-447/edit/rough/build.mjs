// D05 "It's 4:47" rough cut composition generator (HyperFrames 0.9.72). Times from timeline.mjs (shared with ../sound/mix.mjs).
// Usage: ASPECT=16x9|9x16 HOOK=A|B|C CLEAN=0|1 node build.mjs  → writes comp_<aspect>_<hook>[_clean].html
// Picture rules: live action = approved keyframe stills (rough: gentle push-ins; motion comes later), product = REAL 4.0.1 capture selects
// shown whole in one rounded window (no element re-animation, punch ≤ 1.0), brand = official wordmark + Inter/Fraunces + tokens.
import { writeFileSync, existsSync } from 'node:fs';
import { DUR, TIMES as T, SHOTS, CAPS, HEADS, HOOKS } from './timeline.mjs';
import { productV2 } from './product_v2.mjs';
import { productV3 } from './product_v3.mjs';
import { productV4 } from './product_v4.mjs';
const ASPECT = process.env.ASPECT ?? '16x9', HOOK = process.env.HOOK ?? 'A', CLEAN = process.env.CLEAN === '1', CUT = process.env.CUT ?? 'full', TREAT = process.env.TREAT ?? 'v1'; // v1 = approved V1 masters; v2 = phone-in-hand / device / crop treatment
const V = ASPECT === '9x16'; const Wd = V ? 1080 : 1920, Ht = V ? 1920 : 1080;
const f = (x) => +(+x).toFixed(3);
const KEY = { S1: V ? 's1v_kitchen_9x16_v01.jpg' : 's1_kitchen_16x9_v03.jpg', S2: 's2_keys_16x9_v01.jpg', S3: 's3_counter_16x9_v01.jpg', S4: V ? 's4v_sideline_9x16_v01.jpg' : 's4_sideline_16x9_v01.jpg' };
const FOCUS = { keys: V ? '40% 50%' : '50% 45%', left: V ? '30% 50%' : '35% 50%', right: V ? '72% 55%' : '62% 55%', undefined: '50% 45%' };
// Product window geometry (9:16 capture 1080×1920 scaled into a rounded window)
const WIN = V ? { x: 228, y: 590, h: 1100 } : { x: 1170, y: 60, h: 950 }; WIN.w = Math.round((WIN.h * 1080) / 1920);
const C = { canvas: '#FCFAF7', ink: '#0B1F3B', ink2: '#3F4C63', teal: '#14B8A6' };
let tr = 0; const track = () => ++tr;

const els = []; const anim = [];
// 1) live action: approved Veo clips (lip-synced S1) when present, else the approved keyframe stills with gentle push-ins
const LIVE = { s1: { f: V ? 'live_s1v.mp4' : 'live_s1.mp4', ms: 0 } /* S1v asset already starts at raw 0.5 s */, s2: { f: 'live_s2.mp4', ms: +(process.env.MS_S2 ?? 1.9) }, s3a: { f: 'live_s3a.mp4', ms: +(process.env.MS_S3A ?? 0.7) },
  s3b: { f: 'live_s3b.mp4', ms: +(process.env.MS_S3B ?? 0.4) }, s4: { f: V ? 'live_s4v.mp4' : 'live_s4.mp4', ms: +(process.env.MS_S4 ?? (V ? 0.0 : 0.3)) } };
// v2: the outgoing live shot must run under the hand-plate dissolve (no dip to black when it ends before the plate is opaque)
if (['v2', 'v3', 'v4'].includes(TREAT)) { const ui0 = SHOTS.find((x) => x.kind === 'ui' && (TREAT !== 'v2' || x.id === 'home' || x.id === 'gpBefore')); if (ui0) for (const st of SHOTS.filter((x) => x.kind === 'still')) if (st.t1 <= ui0.t0 + 0.001 && st.t1 > ui0.t0 - 0.7) st.t1 = ui0.t0 + 0.05; }
SHOTS.filter((s) => s.kind === 'still').forEach((s) => {
  const id = `st_${s.id}`; const L = LIVE[s.id];
  if (L && existsSync(new URL(`./assets/${L.f}`, import.meta.url))) {
    els.push(`<video id="${id}" class="clip full vid" src="assets/${L.f}" style="object-position:${FOCUS[s.focus]}" data-start="${s.t0}" data-duration="${f(s.t1 - s.t0)}" data-media-start="${L.ms}" data-track-index="1" muted playsinline></video>`);
  } else {
    els.push(`<div id="${id}" class="clip full" data-start="${s.t0}" data-duration="${f(s.t1 - s.t0)}" data-track-index="1"><div class="kb" id="${id}_kb"><img src="assets/${KEY[s.key]}" style="object-position:${FOCUS[s.focus]}"></div></div>`);
    anim.push(`tl.fromTo('#${id}_kb', { scale: ${s.push[0]} }, { scale: ${s.push[1]}, duration: ${f(s.t1 - s.t0)}, ease: 'none' }, ${s.t0});`);
  }
});
// 9:16 caption height: flagship ≈80 % (326), platform-safe 700 (paid cuts, organic 'social' copy). In safe cuts the v4 phone beats move captions under the headline so they never cover the app.
const CAPV = +(process.env.CAPB ?? (TREAT === 'v4' && CUT === 'full' ? 326 : 700)), SAFE = V && TREAT === 'v4' && CAPV >= 600;
let PV = null;
if (['v2', 'v3', 'v4'].includes(TREAT) && T.side > T.reveal) {
  PV = ({ v2: productV2, v3: productV3, v4: productV4 })[TREAT]({ V, T, SHOTS, Wd, Ht, safe: SAFE }); els.push(...PV.els); anim.push(...PV.anim);
} else {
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
}
if (T.side > T.reveal) { els.push(`<img id="pmark" class="clip" src="assets/${PV ? 'actiqo-wordmark-white.png' : 'actiqo-wordmark.png'}" data-start="${T.reveal}" data-duration="${f(T.side - T.reveal)}" data-track-index="10">`);
  anim.push(`tl.fromTo('#pmark', { opacity: 0 }, { opacity: 1, duration: 0.5 }, ${f(T.reveal + 0.1)});`); 
  if (PV?.tones?.length) { els.push(`<img id="pmark2" class="clip" src="assets/actiqo-wordmark.png" style="opacity:0" data-start="${T.reveal}" data-duration="${f(T.side - T.reveal)}" data-track-index="11">`);
    const SH0 = '0 1px 2px rgba(0,0,0,.85),0 2px 12px rgba(0,0,0,.55),0 0 1px rgba(0,0,0,.9)', SH1 = '0 1px 2px rgba(0,0,0,0),0 2px 12px rgba(0,0,0,0),0 0 1px rgba(0,0,0,0)';
    const HS0 = '0 2px 28px rgba(0,0,0,.35)', HS1 = '0 2px 28px rgba(0,0,0,0)';
    for (const tn of PV.tones) { const d = tn.d || 0.001;
      anim.push(`tl.to('.cap2 span', { color: '${tn.dark ? C.ink : '#ffffff'}', textShadow: '${tn.dark ? SH1 : SH0}', duration: ${d}, ease: 'none' }, ${tn.t});`,
        `tl.to('.head.v2 span', { color: '${tn.dark ? C.ink : '#ffffff'}', textShadow: '${tn.dark ? HS1 : HS0}', duration: ${d}, ease: 'none' }, ${tn.t});`,
        `tl.to('#pmark', { opacity: ${tn.dark ? 0 : 1}, duration: ${d}, ease: 'none' }, ${tn.t});`, `tl.to('#pmark2', { opacity: ${tn.dark ? 1 : 0}, duration: ${d}, ease: 'none' }, ${tn.t});`); } }
}
// 5) text layers (omitted in CLEAN masters)
if (!CLEAN) {
  // clock super on the kitchen
  els.push(`<div id="clock" class="clip" data-start="0.15" data-duration="${f(T.beatEnd - 0.15)}" data-track-index="5"><span>4:47 PM</span></div>`);
  anim.push(`tl.fromTo('#clock', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.15);`);
  // feature headlines over the product section
  HEADS.forEach((h, i) => { els.push(`<div id="hd${i}" class="clip head${PV ? ' v2 ' + (V ? '' : PV.sideAt(h.t0 + 0.05)) : ''}" data-start="${h.t0}" data-duration="${f(h.t1 - h.t0)}" data-track-index="6"><span>${h.txt}</span></div>`);
    anim.push(`tl.fromTo('#hd${i}', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.32, ease: 'cubic-bezier(0.2,0.8,0.2,1)' }, ${h.t0});`); });
  // speech captions (dialogue + narration)
  CAPS.filter((c) => c.t0 < T.end).forEach((c, i) => { const prod = c.t0 >= T.reveal && c.t0 < T.side; const top = SAFE && PV?.plateStart != null && c.t0 >= PV.plateStart && c.t0 < PV.plateEnd; const hl = Math.max(1, ...HEADS.filter((h) => top && c.t0 < h.t1 && c.t1 > h.t0).map((h) => Math.ceil(h.txt.length / 27))); els.push(`<div id="cp${i}" class="clip ${PV ? 'cap2' + (top ? ' captop' : '') : 'cap' + (prod ? ' cap-prod' : '')}"${top ? ` style="top:${340 + Math.round(hl * 60.3) + 22}px"` : ''} data-start="${c.t0}" data-duration="${f(c.t1 - c.t0)}" data-track-index="7"><span>${V && !PV ? c.txt.replace('coordinating. More', 'coordinating.<br>More') : c.txt}</span></div>`);
    anim.push(`tl.fromTo('#cp${i}', { opacity: 0 }, { opacity: 1, duration: 0.10 }, ${c.t0});`); });
  // alternative hooks (text over the opening frame)
  (HOOKS[HOOK] ?? []).forEach((h, i) => { els.push(`<div id="hk${i}" class="clip hook" data-start="${h.t0}" data-duration="${f(h.t1 - h.t0)}" data-track-index="8"><span>${h.txt}</span></div>`);
    anim.push(`tl.fromTo('#hk${i}', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.22 }, ${h.t0});`); });
}
// 6) end card (kept in CLEAN: it's the CTA). 15 s / 6 s carry the tagline on the card (no sideline beat in those cuts)
const TAG = CUT === '15' || CUT === '6';
els.push(`<div id="end" class="clip full" style="background:${C.canvas}" data-start="${T.end}" data-duration="${f(DUR - T.end)}" data-track-index="9">
  <img id="ec-mark" src="assets/actiqo-wordmark.png" alt="ACTIQO">${TAG ? '<div id="ec-tag">Less coordinating. More being there.</div>' : ''}<div id="ec-pill">Get started free</div><div id="ec-url">getactiqo.com</div><div id="ec-plat">iPhone · Android · Web</div></div>`);
if (TAG) anim.push(`tl.fromTo('#ec-tag', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, ${f(T.end + 0.15)});`);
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
.vid { object-fit: cover; width: 100%; height: 100%; }
#pmark, #pmark2 { position: absolute; ${V ? 'left: 50%; transform: translateX(-50%); top: 262px; height: 50px;' : 'left: 110px; top: 92px; height: 54px;'} }
.kb { position: absolute; inset: 0; transform-origin: 50% 45%; } .kb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.win { position: absolute; overflow: hidden; border-radius: ${V ? 34 : 30}px; background: #fff; box-shadow: 0 5px 10px rgba(11,31,59,.05), 0 30px 70px rgba(11,31,59,.12); border: 1px solid rgba(11,31,59,.08); }
.inwin { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
#clock { position: absolute; left: ${V ? 100 : 72}px; top: ${V ? 330 : 64}px; } #clock span { display: inline-block; padding: 14px 24px; border-radius: 16px; background: rgba(11,31,59,.80); color: #fff; font: 650 ${V ? 58 : 54}px/1 'Inter'; letter-spacing: .01em; font-variant-numeric: tabular-nums; }
.head { position: absolute; ${V ? `left: 120px; right: 160px; top: 340px; text-align: center;` : `left: 110px; width: 600px; top: 320px;`} }
.head span { display: block; font-family: 'Fraunces'; font-weight: 500; font-size: ${V ? 58 : 84}px; line-height: 1.04; letter-spacing: -.01em; color: ${C.ink}; font-variation-settings: 'opsz' 96, 'SOFT' 0; text-wrap: balance; }
.cap { position: absolute; left: ${V ? 96 : 260}px; right: ${V ? 240 : 260}px; ${V ? 'top: 1130px;' : 'bottom: 64px;'} display: flex; justify-content: center; }
.cap-prod { ${V ? 'top: 486px; left: 120px; right: 160px;' : 'left: 110px; right: auto; width: 600px; top: 640px; bottom: auto; justify-content: flex-start;'} }
.cap span { display: inline-block; max-width: 100%; padding: 12px 22px 14px; border-radius: 14px; background: rgba(11,31,59,.84); color: #fff; font: 600 ${V ? 42 : 38}px/1.2 'Inter'; letter-spacing: -.005em; text-align: center; text-wrap: balance; }
.cap-prod span { background: none; color: ${C.ink2}; padding: 0; font-weight: 500; font-size: ${V ? 40 : 38}px; ${V ? '' : 'text-align: left;'} }
.hook { position: absolute; left: ${V ? 110 : 70}px; right: ${V ? 160 : 70}px; top: ${V ? 700 : 120}px; text-align: center; }
.hook span { display: inline-block; padding: 18px 28px 22px; border-radius: 20px; background: rgba(252,250,247,.94); color: ${C.ink}; font-family: 'Fraunces'; font-weight: 500; font-size: ${V ? 62 : 64}px; line-height: 1.08; text-wrap: balance; box-shadow: 0 20px 50px rgba(0,0,0,.25); }
#ec-mark { position: absolute; left: 50%; top: ${TAG ? (V ? 430 : 130) : (V ? 560 : 210)}px; width: ${V ? 640 : 760}px; transform: translateX(-50%); }
#ec-tag { position: absolute; left: 60px; right: 60px; top: ${V ? 640 : 330}px; text-align: center; font-family: 'Fraunces'; font-weight: 500; font-size: ${V ? 64 : 58}px; line-height: 1.08; color: ${C.ink}; text-wrap: balance; }
#ec-pill { position: absolute; left: 50%; top: ${TAG ? (V ? 900 : 480) : (V ? 860 : 455)}px; transform: translateX(-50%); background: ${C.teal}; color: ${C.ink}; font: 700 ${V ? 62 : 66}px/1 'Inter'; padding: ${V ? '30px 54px' : '30px 60px'}; border-radius: 80px; white-space: nowrap; }
#ec-url { position: absolute; left: 0; right: 0; top: ${TAG ? (V ? 1100 : 675) : (V ? 1060 : 655)}px; text-align: center; font: 650 ${V ? 54 : 56}px/1 'Inter'; color: ${C.ink}; }
#ec-plat { position: absolute; left: 0; right: 0; top: ${TAG ? (V ? 1190 : 760) : (V ? 1150 : 740)}px; text-align: center; font: 500 ${V ? 38 : 38}px/1 'Inter'; color: ${C.ink2}; }
`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=${Wd}, height=${Ht}">
<title>ACTIQO D05 · It's 4:47 · ${TREAT} · ${CUT} · ${ASPECT} · hook ${HOOK}${CLEAN ? ' · clean' : ''}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<!-- GENERATED by build.mjs. Live action = approved keyframe STILLS (motion pending approval). Product = REAL ACTIQO 4.0.1 capture (actiqo@8b4a7a4f0, QA, synthetic family). Audio muxed after render (../sound/mix.mjs). -->
<style>${css}${PV ? `\n.cap2{position:absolute;left:${V ? 300 : 280}px;right:${V ? 300 : 280}px;bottom:${V ? CAPV : (process.env.CAPB16 ?? (TREAT === 'v4' ? 184 : 112))}px;display:flex;justify-content:center;pointer-events:none}\n.cap2.captop{bottom:auto;top:${process.env.CAPTOP ?? 482}px}\n.cap2 span{display:block;max-width:100%;font:600 ${V ? 40 : 40}px/1.24 Inter;color:#fff;text-align:center;text-wrap:balance;letter-spacing:-.005em;text-shadow:0 1px 2px rgba(0,0,0,.85),0 2px 12px rgba(0,0,0,.55),0 0 1px rgba(0,0,0,.9)}\n` : ''}${PV ? PV.css + `
.head.v2 span{color:#fff;text-shadow:0 2px 28px rgba(0,0,0,.35)} .cap-prod.v2 span{color:rgba(255,255,255,.94);text-shadow:0 2px 16px rgba(0,0,0,.45)} #pmark{filter:drop-shadow(0 2px 10px rgba(0,0,0,.3))}
${V ? '' : '.head.v2.right{left:auto;right:96px;width:700px;text-align:left} .head.v2.right span{font-size:76px} .cap-prod.v2.right{left:auto;right:96px;width:700px;top:700px}'}` : ''}</style></head><body>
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
