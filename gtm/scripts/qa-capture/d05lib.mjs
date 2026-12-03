// D05 "It's 4:47": shared capture session for the real ACTIQO 4.0.1 (actiqo@8b4a7a4f0) running locally against QA.
// Safeguards (same as D01–D04): only the app host + QA Supabase are reachable (everything else aborted), client exposure
// scan for server secrets / production ref, every non-GET API call logged, synthetic fixture user only.
// Env: D05_BASE (default http://127.0.0.1:3000), D05_RUNTIME (holds creds.env; never committed), D05_SCAN_SECRETS, D05_TZ.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { attach } from './exposure.mjs';
const require = createRequire('/workspaces/actiqo-motion/film02/production/package.json');
export const { chromium } = require('playwright-core');

export const RT = process.env.D05_RUNTIME ?? '/tmp/d05-runtime';
export const BASE = (process.env.D05_BASE ?? 'http://127.0.0.1:3000').replace(/\/$/, '');
export const QA_HOST = 'oqoqmzjldpefchegfqry.supabase.co';
export const TZ = process.env.D05_TZ ?? 'America/New_York';
export const IDS = { family: 'd05de000-0000-4000-8000-0000000000f1', soccer: 'd05de000-0000-4000-8000-0000000000a1', dance: 'd05de000-0000-4000-8000-0000000000a2' };
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
export const gp = (activity, date = today()) => `/dashboard/game-plan?activity=${activity}&date=${date}`;
const creds = () => readFileSync(`${RT}/creds.env`, 'utf8');
export const log = (...a) => console.log(new Date().toISOString().slice(11, 23), ...a);

/** viewport: 'mobile' (432×768 @2.5 → 1080×1920), 'mobile-tall' (432×936 @2.5 → 1080×2340, ≈ iPhone Pro Max 430×932 proportions; D05 recapture 2)
 *  or 'desktop' (1440×900 @2 → 2880×1800). */
export async function session({ viewport = 'mobile', headed = false, out = `${RT}/out`, recordVideo = false } = {}) {
  mkdirSync(out, { recursive: true });
  process.env.D01_SCAN_SECRETS = process.env.D05_SCAN_SECRETS ?? '';
  const mobile = viewport === 'mobile' || viewport === 'mobile-tall';
  const vp = viewport === 'mobile-tall' ? { width: 432, height: 936 } : mobile ? { width: 432, height: 768 } : { width: 1440, height: 900 }; const dsf = mobile ? 2.5 : 2;
  const DISPLAY = process.env.DISPLAY ?? ':99';
  const browser = await chromium.launch({ headless: !headed, executablePath: '/usr/bin/google-chrome', ...(headed ? { env: { ...process.env, DISPLAY } } : {}),
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--hide-scrollbars',
      ...(headed ? ['--kiosk', `--force-device-scale-factor=${dsf}`, '--window-position=0,0', `--window-size=${vp.width},${vp.height}`, '--disable-infobars', '--no-first-run',
        '--no-default-browser-check', '--disable-features=Translate,MediaRouter,OptimizationHints', '--password-store=basic'] : [])] });
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile, timezoneId: TZ, locale: 'en-US',
    ...(recordVideo ? { recordVideo: { dir: out, size: { width: vp.width * dsf, height: vp.height * dsf } } } : {}),
    // neutral desktop-Chrome identity, so the web-only "get the app" sheet does not appear (as D01–D04)
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36' });
  ctx.setDefaultTimeout(60000); ctx.setDefaultNavigationTimeout(90000);
  const baseHost = new URL(BASE).host; const blocked = [];
  await ctx.route((u) => u.host !== baseHost && u.host !== QA_HOST && !u.protocol.startsWith('data') && !u.protocol.startsWith('blob'), (r) => { blocked.push(new URL(r.request().url()).host); return r.abort(); });
  await ctx.addInitScript(() => { const add = () => { const st = document.createElement('style'); st.textContent = 'nextjs-portal{display:none!important}'; document.head.appendChild(st); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); });
  const scan = attach(ctx, { qaHost: QA_HOST });
  const page = await ctx.newPage();
  const writes = [];
  page.on('response', (r) => { const u = new URL(r.url()); const m = r.request().method(); if (m !== 'GET' && m !== 'OPTIONS' && u.host === baseHost && u.pathname.startsWith('/api/')) writes.push(`${m} ${u.pathname} ${r.status()}`); });

  const dump = async (label) => {
    const names = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],[role=checkbox],[role=radio],[role=tab],a,input,select,textarea')].filter((e) => e.offsetParent !== null)
      .map((e) => `${e.tagName.toLowerCase()}${e.getAttribute('role') ? '[' + e.getAttribute('role') + ']' : ''}${e.dataset.testid ? '#' + e.dataset.testid : ''}: ${(e.getAttribute('aria-label') || e.innerText || e.getAttribute('placeholder') || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 90)}`));
    writeFileSync(`${out}/${label}.txt`, page.url() + '\n' + (await page.evaluate(() => document.body.innerText)) + '\n---\n' + names.join('\n'));
    await page.screenshot({ path: `${out}/${label}.png` }); log('dumped', label);
  };
  const login = async (next = '/dashboard', who = 'parent') => {
    const pw = creds().match(who === 'parent' ? /D05_PW=(.*)/ : /D05_PW_JORDAN=(.*)/)[1].trim();
    await page.goto(BASE + '/login?next=' + encodeURIComponent(next), { waitUntil: 'load' });
    await page.fill('input[type=email]', who === 'parent' ? 'd05-demo-parent@example.com' : 'd05-demo-partner@example.com');
    await page.fill('input[type=password]', pw); await page.keyboard.press('Enter');
    await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 90000 }); await page.waitForTimeout(3000);
    if (await page.getByText('Review and accept to continue').count()) { // real consent gate (synthetic user, once)
      log('consent gate → accepting through the real UI');
      const boxes = page.locator('input[type=checkbox], [role=checkbox]'); const n = await boxes.count();
      for (let i = 0; i < n; i++) await boxes.nth(i).check({ force: true }).catch(() => boxes.nth(i).click());
      await page.getByRole('button', { name: 'Accept and continue' }).click(); await page.waitForTimeout(4000);
    }
  };
  const finish = async () => {
    writeFileSync(`${out}/writes-${Date.now()}.json`, JSON.stringify(writes, null, 1));
    log('API writes:', writes.length ? writes.join(' | ') : 'none');
    console.log('EXPOSURE', JSON.stringify(await scan.report()));
    console.log('blocked third-party hosts:', [...new Set(blocked)].join(', ') || 'none');
    await browser.close();
  };
  return { browser, ctx, page, dump, login, finish, scan, writes, out };
}
