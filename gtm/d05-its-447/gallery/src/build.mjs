// D05 gallery: six 1270×760 landscape marketing images from REAL ACTIQO 4.0.1 captures (ui/capture/). Brand from brand/.
// Renders 2× masters (2540×1520) with Playwright's headless shell, then exports 1270×760 PNG + JPG (<3 MB each).
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/workspaces/actiqo-motion/film02/production/package.json')('playwright-core');
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)); const G = join(HERE, '..'); const CAP = '../../ui/capture'; const BRAND = '../../../../brand';
const SHELL = '/home/node/.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell';
const css = `
@font-face{font-family:Inter;src:url(${BRAND}/fonts/Inter[opsz,wght].ttf);font-weight:100 900}
@font-face{font-family:Fraunces;src:url(${BRAND}/fonts/Fraunces[SOFT,WONK,opsz,wght].ttf);font-weight:100 900}
:root{--canvas:#FCFAF7;--soft:#FBF9F5;--ink:#0B1F3B;--ink2:#3F4C63;--ink3:#7A869A;--hair:rgba(11,31,59,.08);--teal:#14B8A6;
 --sh:0 5px 10px rgba(11,31,59,.05),0 30px 70px rgba(11,31,59,.10)}
*{margin:0;box-sizing:border-box}html,body{width:1270px;height:760px;overflow:hidden}
body{background:var(--canvas);font-family:Inter;color:var(--ink);position:relative}
.copy{position:absolute;left:60px;top:0;bottom:0;width:458px;display:flex;flex-direction:column;justify-content:center}
.eyebrow{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--ink3);margin-bottom:22px}
.eyebrow img{width:22px;height:22px}
h1{font-family:Fraunces;font-weight:500;font-size:54px;line-height:1.05;letter-spacing:-.01em;font-variation-settings:'opsz' 96,'SOFT' 0}
p.sub{margin-top:22px;font-size:23px;line-height:1.4;color:var(--ink2);max-width:440px}
.mark{position:absolute;left:60px;bottom:40px;height:26px}
.note{position:absolute;right:28px;bottom:15px;font-size:13px;font-weight:500;color:#5B6578;letter-spacing:.01em}
.stage{position:absolute;right:0;top:0;bottom:0;width:740px}
.phone{position:absolute;border-radius:30px;overflow:hidden;box-shadow:var(--sh);background:#fff;border:1px solid var(--hair)}
.phone img{display:block;width:100%;height:auto}
.win{position:absolute;border-radius:18px;overflow:hidden;box-shadow:var(--sh);background:#fff;border:1px solid var(--hair)}
.win img{position:absolute;display:block}
.navy{background:var(--ink)}.navy h1,.navy .eyebrow{color:#fff}.navy p.sub{color:rgba(255,255,255,.78)}.navy .note{color:rgba(255,255,255,.72)}
.cta{margin-top:30px;display:flex;flex-direction:column;gap:12px}
.pill{display:inline-flex;align-self:flex-start;background:var(--teal);color:#0B1F3B;font-weight:700;font-size:22px;padding:15px 28px;border-radius:32px}
.url{font-size:26px;font-weight:600;color:#fff}.plat{font-size:19px;font-weight:500;color:rgba(255,255,255,.85)}
`;
// phone: real 1080×1920 capture at display height h (keeps aspect). win: crop of a 2880×1800 desktop capture (css 1440×900) to [x,y,w,h] css px, shown at width W.
const phone = (src, left, top, h, z = 1) => `<div class="phone" style="left:${left}px;top:${top}px;width:${(h * 1080) / 1920}px;height:${h}px;z-index:${z}"><img src="${CAP}/mobile/${src}"></div>`;
const win = (src, [x, y, w, h], left, top, W, z = 0) => { const k = W / w; return `<div class="win" style="left:${left}px;top:${top}px;width:${W}px;height:${h * k}px;z-index:${z}"><img src="${CAP}/desktop/${src}" style="width:${1440 * k}px;left:${-x * k}px;top:${-y * k}px"></div>`; };
const note = '<div class="note">Real ACTIQO screens · sample family</div>';
const Q = `<img src="${BRAND}/logo/current/actiqo-q-mark-teal.svg">`;
const slide = (name, { eyebrow, h1, sub, stage, navy = false, extra = '' }) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${navy ? 'navy' : ''}">
<div class="copy"><div class="eyebrow">${Q}${eyebrow}</div><h1>${h1}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${extra}</div>
${navy ? '' : `<img class="mark" src="${BRAND}/logo/current/actiqo-wordmark-navy-teal_trimmed.png">`}
<div class="stage">${stage}</div>${note}</body></html>`;

const S = {
  '01_hero': slide('01', { eyebrow: 'For busy families', h1: 'Your calendar knows when. ACTIQO handles everything around it.', sub: 'Leave times, pickups and what to pack, planned for every practice, lesson and game.',
    stage: win('d05_d_home.png', [318, 22, 1060, 620], 60, 64, 660) + phone('d05_m_gp_final.png', 0, 250, 480, 2) }),
  '02_game_plan': slide('02', { eyebrow: 'Game Plan', h1: 'Practice starts at five. The planning starts long before.', sub: 'When to leave, who’s driving and what needs to come along, in one Game Plan.',
    stage: phone('d05_m_gp_after.png', 70, 46, 668, 2) + phone('d05_m_prep_done.png', 420, 120, 520, 1) }),
  '03_family': slide('03', { eyebrow: 'Family coordination', h1: 'Share the workload. Not just the calendar.', sub: 'Assign pickup and drop-off to anyone in your household, and everyone sees the plan.',
    stage: phone('d05_m_picker_jordan.png', 60, 46, 668, 2) + phone('d05_m_assignments.png', 420, 120, 520, 1) }),
  '04_week': slide('04', { eyebrow: 'This week', h1: 'See the whole week. Not just the next practice.', sub: 'Every child and every session at a glance, including the overlaps.',
    stage: win('d05_d_home.png', [318, 282, 676, 560], 40, 80, 660, 1) }),
  '05_insights': slide('05', { eyebrow: 'Insights · Costs & Time', h1: 'Busy doesn’t always mean better.', sub: 'Quick Check-Ins, time and costs show where your family’s time, money and energy go, so you can decide what’s worth it.',
    stage: phone('d05_m_insights.png', 60, 46, 668, 2) + phone('d05_m_costs.png', 410, 120, 560, 1) }),
  '06_cta': slide('06', { navy: true, eyebrow: '', h1: 'Less coordinating. More being there.', sub: '',
    extra: `<div class="cta"><span class="pill">Get started free</span><span class="url">getactiqo.com</span><span class="plat">iPhone · Android · Web</span></div>`,
    stage: phone('d05_m_gp_final.png', 90, 46, 668, 2) + phone('d05_m_insights.png', 420, 130, 540, 1) }),
};
// CTA slide: white wordmark instead of the eyebrow
S['06_cta'] = S['06_cta'].replace(`<div class="eyebrow">${Q}</div>`, `<img src="${BRAND}/logo/current/actiqo-wordmark-white-teal_480w.png" style="width:240px;margin-bottom:34px">`);

mkdirSync(join(G, 'masters'), { recursive: true }); mkdirSync(join(G, 'export'), { recursive: true });
const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await (await browser.newContext({ viewport: { width: 1270, height: 760 }, deviceScaleFactor: 2 })).newPage();
for (const [n, html] of Object.entries(S)) {
  const f = join(HERE, `${n}.html`); writeFileSync(f, html);
  const master = join(G, 'masters', `actiqo_gallery_${n}_2540x1520.png`);
  await page.goto(`file://${f}`, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
  await page.screenshot({ path: master });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', master, '-vf', 'scale=1270:760:flags=lanczos', join(G, 'export', `actiqo_gallery_${n}_1270x760.png`)]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', master, '-vf', 'scale=1270:760:flags=lanczos', '-q:v', '2', join(G, 'export', `actiqo_gallery_${n}_1270x760.jpg`)]);
  console.log('built', n);
}
await browser.close();
