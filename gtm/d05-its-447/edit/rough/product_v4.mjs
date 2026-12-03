// D05 product-section treatment v4 (owner refinement of V3, 2026-12-03). Used by build.mjs when TREAT=v4. v2/v3 kept unchanged.
// One mode: watching Alex actually use ACTIQO. Her hands + phone in the kitchen (approved keyframe); the real ACTIQO 4.0.1 recording is
// perspective-mapped (homography) into the phone screen. Every product beat — reveal, when to leave, who's driving, what to bring,
// costs & time, check-in, insights — plays on that phone, in its real app context (header, tabs, tab bar, the app's own scrolling).
// Camera: much closer than V3 (phone ≈ the band between headline and captions), eased reframes per beat (scale / position / tilt),
// a closer push for the read-heavy beats (costs, insights), and a slight handheld drift. No floating cards, no blur plates, no fades.
// Screen fill: tall takes (1080×2340, 432×936 CSS @2.5 ≈ iPhone Pro Max) cover the screen at uniform scale (no stretch; ≤ ~1–2 % of
// side margin or bottom padding trimmed). Old 1080×1920 takes (prototype only) stay bottom-aligned on the app background.
const f = (x) => +(+x).toFixed(3);
const APPBG = '#F4F0EA';
function solve(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]]; for (let r = i + 1; r < n; r++) { const k = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= k * A[i][c]; b[r] -= k * b[i]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; }
function matrix3d(W, H, q) { const src = [[0, 0], [W, 0], [W, H], [0, H]]; const A = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); } const h = solve(A, b); return [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].map((x) => +x.toPrecision(10)).join(','); }

export function productV4({ V, T, SHOTS, Wd, Ht, safe = false }) {
  const els = [], anim = [], css = [];
  const P = V ? { img: 'phonehand_9x16.jpg', w: 1536, h: 2752, q: [[532, 1050], [800, 1040], [858, 1612], [588, 1632]] }
              : { img: 'phonehand_16x9.jpg', w: 2752, h: 1536, q: [[1110, 362], [1390, 358], [1440, 972], [1166, 990]] };
  const k = Math.max(Wd / P.w, Ht / P.h), pw = P.w * k, ph = P.h * k, ox = (Wd - pw) / 2, oy = (Ht - ph) / 2;
  const q = P.q.map(([x, y]) => [x * k + ox, y * k + oy]);
  const qw = (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2;
  const qh = (Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) + Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])) / 2;
  const SW = 1080, SH = Math.round(SW * qh / qw);
  const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
  // UI placement inside the SW×SH screen: tall source → uniform cover; 1920 source → width-fit, bottom-aligned (legacy)
  const place = (srcH) => { if (srcH >= 2200) { const s = Math.max(SW / 1080, SH / srcH), w = 1080 * s, h = srcH * s; return `left:${f((SW - w) / 2)}px;top:${f((SH - h) / 2)}px;width:${f(w)}px;height:${f(h)}px`; }
    return `left:0;top:${SH - 1920 - Math.round(SH * 0.012)}px;width:1080px;height:1920px`; };
  const srcH = (s) => (/_tall/.test(s.src) ? 2340 : 1920);
  css.push(`.plate{position:absolute;inset:0;overflow:hidden}.plate .pw,.plate .ph{position:absolute;inset:0;transform-origin:${f(cx)}px ${f(cy)}px}
.plate .pscrim{position:absolute;inset:0;pointer-events:none;background:${V ? 'linear-gradient(180deg,rgba(8,12,18,.55) 0%,rgba(8,12,18,.30) 20%,rgba(8,12,18,0) 30%,rgba(8,12,18,0) 72%,rgba(8,12,18,.28) 100%)' : 'linear-gradient(270deg,rgba(8,12,18,.50) 0%,rgba(8,12,18,.22) 30%,rgba(8,12,18,0) 48%),linear-gradient(0deg,rgba(8,12,18,.30) 0%,rgba(8,12,18,0) 26%)'}}
.plate .pimg{position:absolute;left:${f(ox)}px;top:${f(oy)}px;width:${f(pw)}px;height:${f(ph)}px}
.plate .scr{position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;transform-origin:0 0;transform:matrix3d(${matrix3d(SW, SH, q)});background:${APPBG};border-radius:${f(SW * 0.11)}px;overflow:hidden}
.plate .scr .ui{position:absolute}
.glass{position:absolute;inset:0;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.12) 0%,rgba(255,255,255,.03) 30%,rgba(255,255,255,0) 46%);mix-blend-mode:screen}`);

  const shots = SHOTS.filter((s) => s.kind === 'ui' || s.kind === 'uistill');
  if (!shots.length) return { els, anim, css: css.join('\n'), sideAt: () => 'left', tones: [], plateStart: null };
  const t0 = shots[0].t0, t1 = shots.at(-1).t1, pre = 0.55;
  // camera at the END of each beat: [scale, x, centre-y (frame px), tilt°]. V: phone fills the band between headline (≤ ~460) and captions (≥ ~1495).
  const FR = V ? { start: [1.55, 0, 960, 0], home: [1.95, 0, 975, 0], gpBefore: [2.12, -10, 980, -0.4], picker: [2.18, 14, 982, 0.4], assigned: [2.14, 6, 980, 0.1], prep: [2.08, -12, 978, -0.3],
                   costs: [2.34, 4, 958, 0.2], checkin: [2.16, -6, 980, -0.2], ciSaved: [2.12, 0, 980, 0], insights: [2.34, 8, 958, 0.3] }
               : { start: [1.30, -150, 440, 0], home: [1.48, -175, 425, 0], gpBefore: [1.58, -190, 418, -0.3], picker: [1.62, -182, 420, 0.3], assigned: [1.60, -188, 418, 0.1], prep: [1.56, -194, 420, -0.2],
                   costs: [1.72, -186, 412, 0.2], checkin: [1.60, -192, 420, -0.2], ciSaved: [1.58, -190, 420, 0], insights: [1.72, -184, 412, 0.3] };
  // platform-safe 9:16 cuts: captions sit under the headline during these beats, so the phone sits a little lower and smaller (still ≈1.4× V3)
  if (safe) for (const k of Object.keys(FR)) { const [s0, x0, y0, r0] = FR[k]; FR[k] = [f(s0 * +(process.env.SAFE_K ?? 0.84)), x0, y0 + +(process.env.SAFE_DY ?? 62), r0]; }
  const tr = ([s, x, y, r]) => `scale: ${s}, x: ${x}, y: ${f(y - cy)}, rotation: ${r}`;
  const media = (s, i) => { const st = place(srcH(s)); const a = i === 0 ? f(s.t0 - pre) : s.t0; return s.kind === 'uistill'
    ? `<img id="pv_${s.id}" class="clip ui" style="${st}" src="assets/${s.src}" data-start="${a}" data-duration="${f(s.t1 - a)}" data-track-index="5">`
    : `<video id="pv_${s.id}" class="clip ui" style="${st}" src="assets/${s.src}" data-start="${a}" data-duration="${f(s.t1 - a)}" data-media-start="${f(Math.max(0, s.ms - (i === 0 ? pre : 0)))}" data-track-index="5" muted playsinline></video>`; };
  els.push(`<div id="pl" class="plate" style="opacity:0"><div class="pw" id="plw"><div class="ph" id="plh"><img class="pimg" src="assets/${P.img}">
  <div class="scr">${shots.map(media).join('')}<div class="glass"></div></div></div></div><div class="pscrim"></div></div>`);
  anim.push(`tl.fromTo('#pl', { opacity: 0 }, { opacity: 1, duration: ${pre}, ease: 'cubic-bezier(0.4,0,0.2,1)' }, ${f(t0 - pre)});`, `tl.set('#pl', { opacity: 0 }, ${t1});`,
    `tl.set('#plw', { ${tr(FR.start)} }, ${f(t0 - pre)});`);
  shots.forEach((s, i) => { const a = FR[s.id] ?? FR.home; const b0 = i === 0 ? t0 - pre : s.t0; const d = s.t1 - b0;
    // reframe early in the beat (camera operator finding the read), then settle; read-heavy beats keep creeping in
    const read = s.id === 'costs' || s.id === 'insights';
    anim.push(`tl.to('#plw', { ${tr(a)}, duration: ${f(i === 0 ? d : Math.min(d, read ? d : 1.1))}, ease: '${read ? 'sine.inOut' : 'power2.inOut'}' }, ${f(b0)});`); });
  // handheld: tiny, slow, out-of-phase drift
  const D = t1 - (t0 - pre); const ny = Math.max(1, Math.floor(D / 1.45)), nx = Math.max(1, Math.floor(D / 2.1));
  anim.push(`tl.fromTo('#plh', { y: -1.8, rotation: -0.12 }, { y: 1.8, rotation: 0.12, duration: 1.45, ease: 'sine.inOut', yoyo: true, repeat: ${ny - 1} }, ${f(t0 - pre)});`,
    `tl.fromTo('#plh', { x: -1.3 }, { x: 1.3, duration: 2.1, ease: 'sine.inOut', yoyo: true, repeat: ${nx - 1} }, ${f(t0 - pre)});`);
  return { els, anim, css: css.join('\n'), sideAt: () => 'right', tones: [], plateStart: f(t0 - pre), plateEnd: t1 };
}
