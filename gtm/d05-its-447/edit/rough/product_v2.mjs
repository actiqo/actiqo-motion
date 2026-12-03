// D05 product-section treatment v2 (owner-approved Option B, 2026-12-03). Used by build.mjs when TREAT=v2.
// Real ACTIQO 4.0.1 capture only — composited, scaled and cropped, never redrawn or re-laid-out:
//  · HAND PLATE (reveal + "when to leave"): Alex's hands holding a thin-bezel phone in her kitchen (approved keyframe); the real
//    take is perspective-mapped (homography) into the phone's screen; slow push from context into the screen.
//  · DEVICE: generic thin-bezel phone (screen 9:18) over the warm, softly blurred kitchen; composition varies per beat.
//  · CROP CARDS: tight crops of the real Costs & Time and Insights takes for numbers/insights.
// The real UI keeps its true 9:16 proportions inside taller phone screens (bottom-aligned like the real app, app-canvas headroom).
const f = (x) => +(+x).toFixed(3);
const CANVAS = '#F4F1EC';
function solve(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]]; for (let r = i + 1; r < n; r++) { const k = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= k * A[i][c]; b[r] -= k * b[i]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; }
function matrix3d(W, H, q) { const src = [[0, 0], [W, 0], [W, H], [0, H]]; const A = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); } const h = solve(A, b); return [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].map((x) => +x.toPrecision(10)).join(','); }

export function productV2({ V, T, SHOTS, Wd, Ht }) {
  const els = [], anim = [], css = [];
  // --- plates (approved keyframes) and their measured screen quads (source pixels)
  const P = V ? { img: 'phonehand_9x16.jpg', w: 1536, h: 2752, q: [[532, 1050], [800, 1040], [858, 1612], [588, 1632]] }
              : { img: 'phonehand_16x9.jpg', w: 2752, h: 1536, q: [[1110, 362], [1390, 358], [1440, 972], [1166, 990]] };
  const k = Math.max(Wd / P.w, Ht / P.h), pw = P.w * k, ph = P.h * k, ox = (Wd - pw) / 2, oy = (Ht - ph) / 2;
  const q = P.q.map(([x, y]) => [x * k + ox, y * k + oy]);
  const qw = (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2;
  const qh = (Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) + Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])) / 2;
  const SW = 1080, SH = Math.round(SW * qh / qw); const uiTop = SH - 1920 - Math.round(SH * 0.012); // bottom-aligned, home-indicator margin
  const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
  css.push(`.plate{position:absolute;inset:0;overflow:hidden}.plate .pw{position:absolute;inset:0;transform-origin:${f(cx)}px ${f(cy)}px}
.plate .pscrim{position:absolute;inset:0;pointer-events:none;background:${V ? 'linear-gradient(180deg,rgba(8,12,18,.55) 0%,rgba(8,12,18,.30) 22%,rgba(8,12,18,0) 38%)' : 'linear-gradient(270deg,rgba(8,12,18,.50) 0%,rgba(8,12,18,.22) 30%,rgba(8,12,18,0) 48%)'}}
.plate .pimg{position:absolute;left:${f(ox)}px;top:${f(oy)}px;width:${f(pw)}px;height:${f(ph)}px}
.plate .scr{position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;transform-origin:0 0;transform:matrix3d(${matrix3d(SW, SH, q)});background:${CANVAS};border-radius:${f(SW * 0.11)}px;overflow:hidden}
.plate .scr .ui{position:absolute;left:0;top:${uiTop}px;width:1080px;height:1920px}
.glass{position:absolute;inset:0;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,.05) 30%,rgba(255,255,255,0) 46%);mix-blend-mode:screen}
.bgk{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover}
.vig{position:absolute;inset:0;background:${V ? 'linear-gradient(180deg,rgba(10,14,20,.50) 0%,rgba(10,14,20,.12) 32%,rgba(10,14,20,0) 50%,rgba(10,14,20,.18) 100%)' : 'radial-gradient(ellipse at 70% 50%,rgba(10,14,20,0) 30%,rgba(10,14,20,.42) 100%)'}}
.dev{position:absolute;border-radius:${V ? 92 : 74}px;background:#101215;padding:${V ? 14 : 11}px;box-shadow:0 0 0 1.5px #474b52,0 0 0 3px #17191c,0 2px 1px rgba(255,255,255,.08) inset,0 50px 110px rgba(0,0,0,.45),0 18px 40px rgba(0,0,0,.30);transform-style:preserve-3d}
.dev .ds{position:relative;width:100%;aspect-ratio:9/18;border-radius:${V ? 80 : 64}px;overflow:hidden;background:${CANVAS}}
.dev .ds .ui{position:absolute;left:0;top:3.2%;width:100%;height:auto;aspect-ratio:9/16}
.dev .cam{position:absolute;top:${V ? 34 : 27}px;left:50%;width:${V ? 22 : 18}px;height:${V ? 22 : 18}px;margin-left:-${V ? 11 : 9}px;border-radius:50%;background:#050607;box-shadow:0 0 0 2px #1d2024;z-index:3}
.dev .side{position:absolute;right:-4px;width:4px;border-radius:2px;background:#2a2d32}
.crop{position:absolute;border-radius:${V ? 40 : 32}px;overflow:hidden;background:#fff;box-shadow:0 40px 90px rgba(0,0,0,.40),0 12px 28px rgba(0,0,0,.25)}
.crop .ui{position:absolute;width:1080px;height:1920px;transform-origin:0 0}`);

  const pick = (id) => SHOTS.find((s) => s.id === id);
  const plateIds = (V ? ['home'] : ['home', 'gpBefore']).filter(pick);
  const P0 = plateIds.length ? pick(plateIds[0]).t0 : null, P1 = plateIds.length ? pick(plateIds.at(-1)).t1 : null;
  // ---- HAND PLATE (reveal → when to leave): dissolve in from the kitchen, push from context into the screen
  if (P0 != null) {
    els.push(`<div id="plate" class="plate" style="opacity:0"><div class="pw" id="pw"><img class="pimg" src="assets/${P.img}">
  <div class="scr">${plateIds.map((id, ii) => { const s = pick(id); const t0 = ii === 0 ? f(s.t0 - 0.55) : s.t0; return `<video id="pu_${id}" class="clip ui" src="assets/${s.src}" data-start="${t0}" data-duration="${f(s.t1 - t0)}" data-media-start="${ii === 0 ? Math.max(0, s.ms - 0.55) : s.ms}" data-track-index="3" muted playsinline></video>`; }).join('')}<div class="glass"></div></div></div><div class="pscrim"></div></div>`);
    const s1 = V ? 1.3 : 1.45, s2 = V ? 1.3 : 2.1; const dy = V ? f(Ht * 0.425 - cy) : 0; // vertical: phone held above the caption band
    anim.push(`tl.fromTo('#plate', { opacity: 0 }, { opacity: 1, duration: 0.55, ease: 'cubic-bezier(0.4,0,0.2,1)' }, ${f(P0 - 0.55)});`, `tl.set('#plate', { opacity: 0 }, ${P1});`,
      `tl.fromTo('#pw', { scale: ${V ? 1.12 : 1.0}, y: ${V ? dy : 0} }, { scale: ${s1}, y: ${f(V ? dy : dy * 0.6)}, duration: ${f((pick('home')?.t1 ?? P1) - P0 + 0.55)}, ease: 'sine.inOut' }, ${f(P0 - 0.55)});`);
    if (pick('gpBefore') && pick('home')) anim.push(`tl.to('#pw', { scale: ${s2}, y: ${dy}, duration: ${f(pick('gpBefore').t1 - pick('gpBefore').t0)}, ease: 'sine.inOut' }, ${pick('gpBefore').t0});`);
  }
  // ---- warm blurred kitchen background for device + crop beats (slow drift)
  const devShots = SHOTS.filter((s) => (s.kind === 'ui' || s.kind === 'uistill') && !plateIds.includes(s.id));
  if (devShots.length) {
    const B0 = devShots[0].t0, B1 = devShots.at(-1).t1;
    els.push(`<div id="bgk" class="clip full" data-start="${B0}" data-duration="${f(B1 - B0)}" data-track-index="2"><img class="bgk" id="bgki" src="assets/${V ? 'bg_kitchen_9x16.jpg' : 'bg_kitchen_16x9.jpg'}"><div class="vig"></div></div>`);
    anim.push(`tl.fromTo('#bgki', { scale: 1.0, x: 0 }, { scale: 1.06, x: ${V ? -10 : -24}, duration: ${f(B1 - B0)}, ease: 'none' }, ${B0});`);
  }
  // ---- compositions per beat (variety): A = device right, turned in · B = device left, mirrored · C = device straight, larger · crops
  const LAY = V ? {
    A: { left: 214, top: 500, width: 680, ry: -7, rx: 2 }, B: { left: 186, top: 500, width: 680, ry: 7, rx: 2 }, C: { left: 190, top: 490, width: 700, ry: 0, rx: 0 },
    costs: { left: 121, top: 520, w: 838, crop: [30, 460, 1020, 1260] }, insights: { left: 96, top: 540, w: 888, crop: [30, 420, 1020, 730] },
  } : {
    A: { left: 1180, top: 46, width: 560, ry: -9, rx: 3 }, B: { left: 420, top: 46, width: 560, ry: 8, rx: 3 }, C: { left: 1150, top: 30, width: 600, ry: 0, rx: 0 },
    costs: { left: 1000, top: 70, w: 780, crop: [30, 460, 1020, 920] }, insights: { left: 930, top: 170, w: 880, crop: [30, 420, 1020, 730] },
  };
  const VCROP = { gpBefore: [30, 400, 1020, 720], picker: [30, 540, 1020, 700], assigned: [30, 400, 1020, 820], prep: [30, 470, 1020, 600], checkin: [30, 400, 1020, 720], ciSaved: [30, 540, 1020, 650], costs: [30, 460, 1020, 900], insights: [30, 420, 1020, 730] };
  const layoutOf = (id) => V ? 'v_' + id : id === 'picker' ? 'A' : (id === 'assigned' || id === 'prep') ? 'B' : (id === 'checkin' || id === 'ciSaved') ? 'C' : id === 'costs' ? 'costs' : id === 'insights' ? 'insights' : 'A';
  if (V) Object.entries(VCROP).forEach(([id, c], i) => { LAY['v_' + id] = { left: id === 'costs' ? 200 : 160, top: 490, w: id === 'costs' ? 680 : 760, crop: c, rz: i % 2 ? 1.2 : -1.2 }; });
  const groups = []; for (const s of devShots) { const L = layoutOf(s.id); const g = groups.at(-1); if (g && g.L === L && Math.abs(g.t1 - s.t0) < 0.01) { g.shots.push(s); g.t1 = s.t1; } else groups.push({ L, t0: s.t0, t1: s.t1, shots: [s] }); }
  groups.forEach((g, gi) => {
    const id = `g${gi}`; const L = LAY[g.L];
    const media = (s, cls = 'ui', style = '') => s.kind === 'uistill' ? `<img id="${id}_${s.id}" class="clip ${cls}" style="${style}" src="assets/${s.src}" data-start="${s.t0}" data-duration="${f(s.t1 - s.t0)}" data-track-index="5">`
      : `<video id="${id}_${s.id}" class="clip ${cls}" style="${style}" src="assets/${s.src}" data-start="${s.t0}" data-duration="${f(s.t1 - s.t0)}" data-media-start="${s.ms}" data-track-index="5" muted playsinline></video>`;
    if (g.L === 'costs' || g.L === 'insights' || g.L.startsWith('v_')) {
      const [cx0, cy0, cw, ch] = L.crop, sc = L.w / cw;
      els.push(`<div id="${id}" class="crop" style="opacity:0;left:${L.left}px;top:${L.top}px;width:${L.w}px;height:${f(ch * sc)}px;transform:rotate(${L.rz ?? 0}deg)">${g.shots.map((s) => media(s, 'ui', `transform:translate(${f(-cx0 * sc)}px,${f(-cy0 * sc)}px) scale(${f(sc)})`)).join('')}</div>`);
      anim.push(`tl.fromTo('#${id}', { opacity: 0, y: 26, scale: 0.985, rotation: ${L.rz ?? 0} }, { opacity: 1, y: 0, scale: 1, rotation: ${L.rz ?? 0}, duration: 0.5, ease: 'cubic-bezier(0.2,0.8,0.2,1)' }, ${g.t0});`, `tl.set('#${id}', { opacity: 0 }, ${g.t1});`);
    } else {
      els.push(`<div id="${id}" style="opacity:0;position:absolute;inset:0;perspective:${V ? 2600 : 2200}px"><div class="dev" id="${id}d" style="left:${L.left}px;top:${L.top}px;width:${L.width}px;transform:rotateY(${L.ry}deg) rotateX(${L.rx}deg)"><div class="cam"></div><div class="side" style="top:16%;height:7%"></div><div class="side" style="top:26%;height:11%"></div><div class="ds">${g.shots.map((s) => media(s)).join('')}<div class="glass"></div></div></div></div>`);
      anim.push(`tl.set('#${id}', { opacity: 1 }, ${g.t0});`, `tl.set('#${id}', { opacity: 0 }, ${g.t1});`, `tl.fromTo('#${id}d', { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: 0.55, ease: 'cubic-bezier(0.2,0.8,0.2,1)' }, ${g.t0});`, `tl.to('#${id}d', { y: -10, duration: ${f(g.t1 - g.t0)}, ease: 'none' }, ${f(g.t0 + 0.55)});`);
    }
  });
  // headline side per beat (16:9): plate + left-device beats → right column; others → left column
  const sideAt = (t) => { if (P0 != null && t >= P0 - 0.6 && t < P1) return 'right'; const g = groups.find((x) => t >= x.t0 - 0.01 && t < x.t1); return g && g.L === 'B' ? 'right' : 'left'; };
  return { els, anim, css: css.join('\n'), sideAt, plateStart: P0 != null ? f(P0 - 0.55) : null };
}
