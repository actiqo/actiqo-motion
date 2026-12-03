// D05 "It's 4:47": real ACTIQO 4.0.1 takes (mobile 1080×1920 lossless x11grab, headed on Xvfb) + desktop web stills (2880×1800).
// Run via d05-record.sh. Env: D05_RUNTIME, D05_SCAN_SECRETS, D05_TZ, TAKES (comma list; default all).
// Every interaction is a real tap in the real app; nothing is drawn or composited here.
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { session, IDS, gp, log, TZ } from './d05lib.mjs';

const VP = process.env.D05_VP ?? 'mobile'; const TALL = VP === 'mobile-tall'; const VH = TALL ? 936 : 768, PH = TALL ? 2340 : 1920; // D05_VP=mobile-tall → 1080×2340
const OUT = `${process.env.D05_RUNTIME}/takes${TALL ? '_tall' : ''}`; mkdirSync(OUT, { recursive: true });
const TAKES = (process.env.TAKES ?? 'home,gameplan,checkin,insights,desktop').split(',');
const DISPLAY = process.env.DISPLAY ?? ':99';
const beats = {};

/** Eased scroll of the element's real scroll container so `text` sits near the top third (seek-free, deterministic). */
async function smoothTo(page, text, ms = 1100, top = false) {
  await page.evaluate(async ({ text, ms, top }) => {
    const el = top ? null : [...document.querySelectorAll('h1,h2,h3,h4,p,span,div,button,section')].find((e) => e.childElementCount < 4 && e.textContent.trim().startsWith(text) && e.offsetParent !== null);
    let sc = el ? el.parentElement : document.scrollingElement;
    while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    if (!sc || sc === document.body) sc = document.scrollingElement;
    const from = sc.scrollTop;
    const to = top ? 0 : Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, from + el.getBoundingClientRect().top - sc.getBoundingClientRect().top - sc.clientHeight * 0.22));
    const t0 = performance.now(); const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    await new Promise((ok) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); sc.scrollTop = from + (to - from) * ease(k); k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
  }, { text, ms, top });
}

async function mobileTake(name, prepare, act) {
  const s = await session({ viewport: VP, headed: true, out: OUT });
  const p = s.page;
  const c = await s.ctx.newCDPSession(p); const { windowId } = await c.send('Browser.getWindowForTarget');
  await c.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'fullscreen' } }); await p.waitForTimeout(800);
  const v = await p.evaluate(() => ({ ow: outerWidth, oh: outerHeight, dpr: devicePixelRatio }));
  if (v.ow !== 432 || v.oh !== VH || v.dpr !== 2.5) { log('ABORT viewport', JSON.stringify(v)); await s.browser.close(); process.exit(2); }
  await s.login('/dashboard');
  await prepare(p); await p.waitForTimeout(2500);
  const file = `${OUT}/d05_${name}_source.mkv`; rmSync(file, { force: true });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', '30', '-video_size', `1080x${PH}`, '-i', `${DISPLAY}.0+0,0`,
    '-c:v', 'libx264rgb', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'bgr0', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const T0 = Date.now() / 1000; await p.waitForTimeout(600);
  const m = (beats[name] = {}); const mark = (k) => { m[k] = +(Date.now() / 1000 - T0).toFixed(3); log(name, 'mark', k, m[k]); };
  const still = async (n) => { await p.screenshot({ path: `${OUT}/d05_${n}.png` }); log('still', n); };
  await act(p, { mark, still, hold: (ms) => p.waitForTimeout(ms) });
  mark('end'); ff.stdin.write('q'); await new Promise((ok) => ff.on('close', ok));
  await s.scan.page(p, name); await s.finish();
}

const goto = async (p, path) => { await p.goto(new URL(path, p.url()).href, { waitUntil: 'load' }); };

if (TAKES.includes('home')) await mobileTake('home', async (p) => { await goto(p, '/dashboard'); await p.getByText(/Next 7 days/).first().waitFor(); }, async (p, { mark, still, hold }) => {
  mark('home'); await hold(5000); await still('m_home');
  mark('scrollWeek'); await smoothTo(p, 'Next 7 days'); mark('week'); await hold(4000); await still('m_home_week');
  await smoothTo(p, '', 1000, true); mark('top'); await hold(1500);
});

if (TAKES.includes('gameplan')) await mobileTake('gameplan', async (p) => { await goto(p, gp(IDS.soccer)); await p.getByTestId('gp-leave-card').first().waitFor(); }, async (p, { mark, still, hold }) => {
  mark('gpBefore'); await hold(4000); await still('m_gp_before');
  mark('assignTap'); await p.getByRole('button', { name: /^Assign pickup$/ }).first().tap();
  const d = p.getByRole('dialog', { name: 'Assign pickup' }); await d.waitFor(); mark('picker'); await hold(1800); await still('m_picker');
  await d.getByRole('radio', { name: /Jordan/ }).tap(); mark('jordan'); await hold(1200); await still('m_picker_jordan');
  await d.getByRole('button', { name: /^Assign pickup$/ }).tap(); mark('saveTap');
  await p.getByText(/Pickup · Jordan/).first().waitFor({ timeout: 20000 }); mark('gpAfter'); await hold(4000); await still('m_gp_after');
  await p.getByRole('button', { name: /^What to bring/ }).first().tap(); await p.getByText(/items? to pack/).first().waitFor(); mark('prep'); await hold(2200); await still('m_prep_before');
  for (const it of ['Water bottle', 'Shin guards', 'Orange slices']) { await p.getByRole('button', { name: new RegExp('^' + it + ' — ') }).first().tap(); mark('packed:' + it); await hold(950); }
  await hold(2200); await still('m_prep_done');
  await p.getByRole('tab', { name: 'Assignments' }).tap(); mark('assignments'); await hold(3200); await still('m_assignments');
  await p.getByRole('button', { name: 'Back to Game Plan' }).first().tap(); await p.getByTestId('gp-leave-card').first().waitFor(); mark('gpFinal'); await hold(3500); await still('m_gp_final');
});

if (TAKES.includes('checkin')) await mobileTake('checkin', async (p) => { await goto(p, `/activities/detail?id=${IDS.soccer}`); await p.getByRole('button', { name: 'Check in after the session' }).waitFor({ timeout: 90000 }); }, async (p, { mark, still, hold }) => {
  // NOTE: Home "Check-Ins to log" fails on an unmaterialized session in 4.0.1 (event_id "recurring-…" → 22P02). Activity detail path used.
  mark('activity'); await hold(2500); await still('m_activity_soccer');
  await p.getByRole('button', { name: 'Check in after the session' }).tap(); mark('ciTap');
  const att = p.getByRole('radio', { name: 'Attended' }); await att.waitFor(); mark('sheet'); await hold(1800); await still('m_checkin_sheet');
  await att.tap(); mark('attended'); await hold(1100);
  await p.getByRole('radio', { name: 'Loved it' }).first().tap(); mark('lovedIt'); await hold(900);
  await p.getByRole('radio', { name: 'High' }).first().tap(); mark('high'); await hold(1400); await still('m_checkin_filled');
  await p.getByRole('button', { name: 'Save Check-In' }).tap(); mark('saveTap'); await hold(4000); await still('m_checkin_saved');
});

if (TAKES.includes('insights')) await mobileTake('insights', async (p) => { await goto(p, '/insights'); await p.getByText(/What we’re noticing/).first().waitFor({ timeout: 90000 }); await p.waitForTimeout(4000); }, async (p, { mark, still, hold }) => {
  mark('read'); await hold(5000); await still('m_insights');
  await smoothTo(p, 'More things we’re noticing'); mark('more'); await hold(3500); await still('m_insights_more');
  await goto(p, '/costs'); await p.getByText(/Money · recorded so far/).first().waitFor(); await hold(800); mark('costs'); await hold(TALL ? 4000 : 4500); await still('m_costs');
  if (TALL) { await smoothTo(p, 'Time · '); mark('costsTime'); await hold(3500); await still('m_costs_time'); } // recapture 2: Time card fully on screen
  await smoothTo(p, 'By activity'); mark('byActivity'); await hold(3500); await still('m_costs_by_activity');
});

if (TAKES.includes('desktop') || TAKES.includes('desktop-gp')) {
  const only = TAKES.includes('desktop-gp');
  const s = await session({ viewport: 'desktop', out: OUT }); const p = s.page; await s.login('/dashboard');
  const shot = async (path, n, waitText, extra) => { await goto(p, path); if (waitText) await p.getByText(waitText).first().waitFor(); else await p.getByTestId('gp-leave-card').first().waitFor().catch(() => {}); await p.waitForTimeout(6000); if (extra) await extra(); await p.screenshot({ path: `${OUT}/d05_d_${n}.png` }); log('desktop still', n); };
  if (!only) { await shot('/dashboard', 'home', /Next 7 days/);
  await shot('/dashboard', 'home_week', /Next 7 days/, () => smoothTo(p, 'Next 7 days', 300)); }
  await shot(gp(IDS.soccer), 'gameplan', null);
  await shot(gp(IDS.dance), 'gameplan_dance', null);
  await shot(gp(IDS.soccer) + '&screen=sync&tab=prep&source=home', 'prep', /items? to pack|packed/);
  await shot(gp(IDS.soccer) + '&screen=sync&tab=assignments&source=home', 'assignments', /Who’s doing what|Assignments|Pickup/);
  if (!only) { await shot('/insights', 'insights', /What we’re noticing/);
  await shot('/costs', 'costs', /Money · recorded so far/); }
  await s.scan.page(p, 'desktop'); await s.finish();
}

writeFileSync(`${OUT}/beats.json`, JSON.stringify({ tz: TZ, date: new Date().toISOString(), beats }, null, 1));
log('done', Object.keys(beats).join(','));
