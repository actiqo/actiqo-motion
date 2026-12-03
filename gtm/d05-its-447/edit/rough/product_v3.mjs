// D05 product-section treatment v3 (owner refinement, 2026-12-03). Used by build.mjs when TREAT=v3. v2 (product_v2.mjs) is kept unchanged.
// Two presentation modes only, real ACTIQO 4.0.1 capture throughout (scaled / cropped / perspective-mapped, never redrawn):
//  1. PHONE IN HAND: Alex's hands holding the phone in her kitchen (approved keyframe). The real take is mapped into the screen
//     (homography). Reveal → when to leave → who's driving → what to bring is one continuous handheld shot; check-in returns to it.
//     Camera: slow, eased reframes per beat + subtle handheld drift (no jump cuts on the same still).
//  2. CLEAN FULL-SCREEN UI: costs/time and insights. Full frame = the app's own background (#F4F0EA, sampled from the capture), the
//     real screen region at near-native scale, edge-to-edge, no card, no shadow, no blur. Content outside the region dissolves into the
//     same background (reads as the screen continuing, not a clipped panel). Costs: a slow pan from Money to Time.
// Text on the light beats switches to brand ink (build.mjs applies PV.tones).
const f = (x) => +(+x).toFixed(3);
const APPBG = '#F4F0EA';
const XF = 0.3; // crossfade between modes (s)
function solve(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]]; for (let r = i + 1; r < n; r++) { const k = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= k * A[i][c]; b[r] -= k * b[i]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; }
function matrix3d(W, H, q) { const src = [[0, 0], [W, 0], [W, H], [0, H]]; const A = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); } const h = solve(A, b); return [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].map((x) => +x.toPrecision(10)).join(','); }

export function productV3({ V, T, SHOTS, Wd, Ht }) {
  const els = [], anim = [], css = [], tones = [], plateSpans = [];
  const P = V ? { img: 'phonehand_9x16.jpg', w: 1536, h: 2752, q: [[532, 1050], [800, 1040], [858, 1612], [588, 1632]] }
              : { img: 'phonehand_16x9.jpg', w: 2752, h: 1536, q: [[1110, 362], [1390, 358], [1440, 972], [1166, 990]] };
  const k = Math.max(Wd / P.w, Ht / P.h), pw = P.w * k, ph = P.h * k, ox = (Wd - pw) / 2, oy = (Ht - ph) / 2;
  const q = P.q.map(([x, y]) => [x * k + ox, y * k + oy]);
  const qw = (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2;
  const qh = (Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) + Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])) / 2;
  const SW = 1080, SH = Math.round(SW * qh / qw); const uiTop = SH - 1920 - Math.round(SH * 0.012);
  const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
  css.push(`.plate{position:absolute;inset:0;overflow:hidden}.plate .pw,.plate .ph{position:absolute;inset:0;transform-origin:${f(cx)}px ${f(cy)}px}
.plate .pscrim{position:absolute;inset:0;pointer-events:none;background:${V ? 'linear-gradient(180deg,rgba(8,12,18,.55) 0%,rgba(8,12,18,.30) 22%,rgba(8,12,18,0) 38%)' : 'linear-gradient(270deg,rgba(8,12,18,.50) 0%,rgba(8,12,18,.22) 30%,rgba(8,12,18,0) 48%)'}}
.plate .pimg{position:absolute;left:${f(ox)}px;top:${f(oy)}px;width:${f(pw)}px;height:${f(ph)}px}
.plate .scr{position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;transform-origin:0 0;transform:matrix3d(${matrix3d(SW, SH, q)});background:${APPBG};border-radius:${f(SW * 0.11)}px;overflow:hidden}
.plate .scr .ui{position:absolute;left:0;top:${uiTop}px;width:1080px;height:1920px}
.glass{position:absolute;inset:0;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.14) 0%,rgba(255,255,255,.04) 30%,rgba(255,255,255,0) 46%);mix-blend-mode:screen}
.fsui{position:absolute;inset:0;background:${APPBG};overflow:hidden}
.fsui .win{position:absolute;overflow:hidden}
.fsui .pan,.fsui .rgn{position:absolute;left:0;top:0}
.fsui .rgn{overflow:hidden}
.fsui .ui{position:absolute;left:0}`);

  const isPlate = (id) => !['costs', 'insights'].includes(id);
  const prodShots = SHOTS.filter((s) => s.kind === 'ui' || s.kind === 'uistill');
  // consecutive runs of the same mode
  const runs = []; for (const s of prodShots) { const m = isPlate(s.id) ? 'plate' : 'fs'; const r = runs.at(-1); if (r && r.m === m && (m === 'plate') && Math.abs(r.t1 - s.t0) < 0.01) { r.shots.push(s); r.t1 = s.t1; } else runs.push({ m, t0: s.t0, t1: s.t1, shots: [s] }); }

  // camera framing at the END of each beat: [scale, x, y, rotation]. V: phone held between headline and caption band.
  const dy = V ? f(Ht * 0.425 - cy) : 0;
  const FR = V ? { start1: [1.12, 0, dy, 0], home: [1.22, 0, dy, 0], gpBefore: [1.28, -6, dy, -0.3], picker: [1.27, 10, dy, 0.3], assigned: [1.29, 4, dy, 0.1], prep: [1.30, -4, dy, -0.2],
                   start2: [1.30, 14, dy, 0.4], checkin: [1.26, 4, dy, 0.2], ciSaved: [1.25, 0, dy, 0] }
               : { start1: [1.12, -80, 0, 0], home: [1.24, -115, 18, 0], gpBefore: [1.38, -155, 30, 0], picker: [1.36, -148, 28, 0.3], assigned: [1.39, -158, 30, 0.1], prep: [1.40, -162, 30, -0.1],
                   start2: [1.40, -172, 30, 0.3], checkin: [1.34, -152, 26, 0.1], ciSaved: [1.33, -150, 25, 0] };
  const media = (id, s, cls, style, pre) => { const t0 = f(s.t0 - pre); return s.kind === 'uistill'
    ? `<img id="${id}" class="clip ${cls}" style="${style}" src="assets/${s.src}" data-start="${t0}" data-duration="${f(s.t1 - t0)}" data-track-index="5">`
    : `<video id="${id}" class="clip ${cls}" style="${style}" src="assets/${s.src}" data-start="${t0}" data-duration="${f(s.t1 - t0)}" data-media-start="${f(Math.max(0, s.ms - pre))}" data-track-index="5" muted playsinline></video>`; };

  let plateN = 0, fsN = 0;
  runs.forEach((r, ri) => {
    const pre = ri === 0 ? 0.55 : XF; // first run dissolves from live action; later runs crossfade from the other mode
    if (r.m === 'plate') {
      const n = plateN++; const id = `pl${n}`;
      els.push(`<div id="${id}" class="plate" style="opacity:0"><div class="pw" id="${id}w"><div class="ph" id="${id}h"><img class="pimg" src="assets/${P.img}">
  <div class="scr">${r.shots.map((s, i) => media(`${id}_${s.id}`, s, 'ui', '', i === 0 ? pre : 0)).join('')}<div class="glass"></div></div></div></div><div class="pscrim"></div></div>`);
      anim.push(`tl.fromTo('#${id}', { opacity: 0 }, { opacity: 1, duration: ${pre}, ease: 'cubic-bezier(0.4,0,0.2,1)' }, ${f(r.t0 - pre)});`, `tl.set('#${id}', { opacity: 0 }, ${r.t1});`);
      const st = FR[n === 0 ? 'start1' : 'start2'] ?? FR.start2; const tr = (a) => `scale: ${a[0]}, x: ${a[1]}, y: ${a[2]}, rotation: ${a[3]}`;
      anim.push(`tl.set('#${id}w', { ${tr(st)} }, ${f(r.t0 - pre)});`);
      r.shots.forEach((s, i) => { const a = FR[s.id] ?? st; const t0 = i === 0 ? r.t0 - pre : s.t0; anim.push(`tl.to('#${id}w', { ${tr(a)}, duration: ${f(s.t1 - t0)}, ease: 'sine.inOut' }, ${f(t0)});`); });
      // handheld: tiny, slow, out-of-phase drift (deterministic, finite repeats)
      const D = r.t1 - (r.t0 - pre); const ny = Math.max(1, Math.floor(D / 1.45)), nx = Math.max(1, Math.floor(D / 2.1));
      anim.push(`tl.fromTo('#${id}h', { y: -1.6, rotation: -0.12 }, { y: 1.6, rotation: 0.12, duration: 1.45, ease: 'sine.inOut', yoyo: true, repeat: ${ny - 1} }, ${f(r.t0 - pre)});`,
        `tl.fromTo('#${id}h', { x: -1.2 }, { x: 1.2, duration: 2.1, ease: 'sine.inOut', yoyo: true, repeat: ${nx - 1} }, ${f(r.t0 - pre)});`);
      plateSpans.push([f(r.t0 - pre), r.t1]);
    } else {
      for (const s of r.shots) {
        const n = fsN++; const id = `fs${n}`;
        // source region (capture px): clip = visible band of the real screen; views = what the window shows (pan from views[0] to views[1])
        const R = s.id === 'costs' ? { clip: [455, 1700], v: V ? [430, 1700 - 605 / 0.87] : [430, 1700 - 780 / 0.82] } : { clip: [412, 1180], v: V ? [412, 412] : [412, 412] };
        const sc = V ? (s.id === 'costs' ? 0.87 : 0.80) : (s.id === 'costs' ? 0.82 : 0.80);
        const W = V ? { left: f((1080 - 1080 * sc) / 2), top: 500, h: 605 } : { left: 930, top: s.id === 'costs' ? 70 : f(460 - (R.clip[1] - R.clip[0]) * sc / 2), h: s.id === 'costs' ? 780 : f((R.clip[1] - R.clip[0]) * sc) };
        const fe = s.id === 'costs' ? (V ? 80 : 100) : 34; // feather (px) top/bottom where the screen continues
        const mask = fe ? `-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 ${fe * 0.6}px,#000 calc(100% - ${fe}px),transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 ${fe * 0.6}px,#000 calc(100% - ${fe}px),transparent 100%);` : '';
        const pan0 = f(-(R.v[0] - R.clip[0]) * sc), pan1 = f(-(R.v[1] - R.clip[0]) * sc);
        els.push(`<div id="${id}" class="fsui" style="opacity:0"><div class="win" style="left:${W.left}px;top:${W.top}px;width:${f(1080 * sc)}px;height:${W.h}px;${mask}"><div class="pan" id="${id}p" style="transform:translateY(${pan0}px)"><div class="rgn" style="width:${f(1080 * sc)}px;height:${f((R.clip[1] - R.clip[0]) * sc)}px">${media(`${id}_${s.id}`, s, 'ui', `top:${f(-R.clip[0] * sc)}px;width:${f(1080 * sc)}px;height:${f(1920 * sc)}px`, XF)}</div></div></div></div>`);
        anim.push(`tl.fromTo('#${id}', { opacity: 0 }, { opacity: 1, duration: ${XF}, ease: 'cubic-bezier(0.4,0,0.2,1)' }, ${f(s.t0 - XF)});`, `tl.set('#${id}', { opacity: 0 }, ${s.t1});`);
        if (pan1 !== pan0) { const d = s.t1 - s.t0; anim.push(`tl.fromTo('#${id}p', { y: ${pan0} }, { y: ${pan1}, duration: ${f(d * 0.34)}, ease: 'power2.inOut' }, ${f(s.t0 + d * 0.40)});`); }
        else anim.push(`tl.fromTo('#${id}p', { y: ${pan0}, scale: 1 }, { y: ${pan0}, scale: 1.015, duration: ${f(s.t1 - s.t0 + XF)}, ease: 'none' }, ${f(s.t0 - XF)});`);
        tones.push({ t: f(s.t0 - XF), dark: true, d: XF }, { t: s.t1, dark: false, d: 0 });
      }
    }
  });
  // merge back-to-back tone flips (fs → fs with no plate between: none in current cuts, kept safe)
  const sideAt = (t) => plateSpans.some(([a, b]) => t >= a - 0.05 && t < b) ? 'right' : 'left';
  return { els, anim, css: css.join('\n'), sideAt, tones, plateStart: plateSpans.length ? plateSpans[0][0] : null };
}
