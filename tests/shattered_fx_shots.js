// Torchworn presentation pass: screenshots of the level-up circle and spell projectiles (synthetic render events,
// no gameplay change). node tests/shattered_fx_shots.js outDir [tag]
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || '/tmp/torchworn-fx';
const TAG = process.argv[3] || 'fx';
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5173/';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}?seed=SHOTS-1`);
  await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
  await passTitle(page);
  await page.getByText('Skip introduction', { exact: true }).click();
  await page.getByText('Descend without an offering', { exact: true }).click();
  await page.waitForTimeout(400);
  const skip = page.locator('.descent-skip');
  if (await skip.count()) await skip.click().catch(() => {});
  await page.getByText('Skip', { exact: true }).click().catch(() => {});
  await page.waitForTimeout(2000);
  await page.evaluate(() => { const e = window.__spdDebug.engine(); const h = e.state.hero; e.events.emit({ type: 'level_up', level: 2, x: h.x, y: h.y, statsText: '+3 HP' }); });
  await page.waitForTimeout(250); await page.screenshot({ path: path.join(OUT, `${TAG}-levelup-a.png`) });
  await page.waitForTimeout(450); await page.screenshot({ path: path.join(OUT, `${TAG}-levelup-b.png`) });
  await page.waitForTimeout(2200);
  const styles = ['fire', 'frost', 'magic', 'lightning', 'corruption'];
  const colors = { fire: '#f97316', frost: '#7dd3fc', magic: '#a78bfa', lightning: '#e0f2fe', corruption: '#a21caf' };
  for (const st of styles) {
    // slow the shot down so a headless screenshot can catch it mid-flight
    await page.evaluate(([st, col]) => {
      const r = window.__spdDebug.renderer(); r.__animSave = r.animSpeed; r.animSpeed = 0.06;
      const e = window.__spdDebug.engine(); const h = e.state.hero;
      e.events.emit({ type: 'projectile', fromX: h.x, fromY: h.y, toX: h.x + 3, toY: h.y - 2, color: col, style: st });
    }, [st, colors[st]]);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, `${TAG}-proj-${st}.png`), clip: { x: 60, y: 300, width: 300, height: 400 } });
    await page.evaluate(() => { const r = window.__spdDebug.renderer(); r.animSpeed = r.__animSave; });
    await page.waitForTimeout(3600);
  }
  await browser.close();
  console.log(errors.length ? 'ERRORS ' + errors.join('\n') : 'ok');
})().catch((e) => { console.error(e); process.exit(1); });
