// Torchworn presentation pass: comparable screenshots on a fixed seed, phone portrait / phone landscape / desktop.
//   node tests/shattered_presentation_shots.js outDir [tag]
// Same seed and same scripted turns every run, so before/after shots line up.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-shots');
const TAG = process.argv[3] || 'shot';
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5173/';
const PROFILES = {
  portrait: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  landscape: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1280, height: 800 } },
};
const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(PROFILES);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  for (const name of only) {
    const ctx = await browser.newContext(PROFILES[name]);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${TAG}-${name}-${n}.png`) });
    await page.goto(`${BASE}?seed=SHOTS-1`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
    if (process.env.INTRO) { await page.waitForTimeout(1500); await shot('0-intro'); }
    await passTitle(page);
    await page.getByText('Skip introduction', { exact: true }).click();
    await page.getByText('Descend without an offering', { exact: true }).click();
    await page.waitForTimeout(400);
    const skip = page.locator('.descent-skip');
    if (await skip.count()) await skip.click().catch(() => {});
    // the arrival caption follows the first descent
    if (process.env.ARRIVAL !== '0') {
      await page.waitForSelector('[data-testid="arrival-card"]', { timeout: 8000 });
      await shot('1a-arrival');
    }
    await page.waitForTimeout(2500);
    await shot('1-start');
    // HUD layout checks: whole log lines only, a fixed-height action row, one-row dock on desktop
    const layout = await page.evaluate(() => {
      const log = document.querySelector('.spd-log');
      const box = log.getBoundingClientRect();
      const lines = [...log.querySelectorAll('.spd-log-line')].filter((l) => getComputedStyle(l).display !== 'none');
      const clipped = lines.filter((l) => { const r = l.getBoundingClientRect(); return r.top < box.top - 0.5 || r.bottom > box.bottom + 0.5; }).length;
      const ctx = document.querySelector('[data-testid="ctx-row"]');
      const row1 = document.querySelector('.spd-dock .spd-action-row');
      const tops = row1 ? new Set([...row1.children].filter((c) => c.offsetParent).map((c) => { const r = c.getBoundingClientRect(); return Math.round((r.top + r.height / 2) / 24); })) : new Set();
      return { clipped, lines: lines.length, ctxH: ctx ? Math.round(ctx.getBoundingClientRect().height) : -1, dockRows: tops.size };
    });
    console.log(name, 'layout', JSON.stringify(layout));
    assert.equal(layout.clipped, 0, 'a log line is cut off');
    if (name === 'desktop') assert.equal(layout.dockRows, 1, 'desktop dock wrapped');
    // walk a little
    await page.evaluate(() => { const e = window.__spdDebug.engine(); for (const [dx, dy] of [[1,0],[1,0],[0,1],[0,1],[1,0],[1,1]]) e.moveOrAct(dx, dy); });
    await page.waitForTimeout(1800);
    await shot('2-walk');
    // combat: spawn foes next to hero, attack
    await page.evaluate(() => {
      const e = window.__spdDebug.engine(); const h = e.state.hero;
      e.debugClearEnemies();
      const spots = [[1,0],[0,1],[-1,0],[0,-1],[2,0],[0,2],[2,1],[1,2]];
      let n = 0; for (const [dx, dy] of spots) { if (n >= 2) break; if (e.debugSpawnEnemyAt(n ? 'gnoll' : 'rat', h.x + dx, h.y + dy)) n++; }
    });
    await page.waitForTimeout(800);
    await shot('3-foes');
    if (name === 'portrait') {
      const ctxH = await page.evaluate(() => Math.round(document.querySelector('[data-testid="ctx-row"]').getBoundingClientRect().height));
      assert.equal(ctxH, 40, 'context row changed height when actions appeared');
    }
    await page.evaluate(() => { const e = window.__spdDebug.engine(); const h = e.state.hero; const f = e.getFloor().enemies.find((m) => Math.abs(m.x - h.x) <= 1 && Math.abs(m.y - h.y) <= 1); if (f) e.moveOrAct(f.x - h.x, f.y - h.y); });
    await page.waitForTimeout(350);
    await shot('4-hit');
    await page.waitForTimeout(1500);
    await shot('5-after');
    // darker floor deeper down
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.debugJumpFloor(9); });
    await page.waitForTimeout(3000);
    await shot('6-floor9');
    await ctx.close();
  }
  await browser.close();
  if (errors.length) { console.log('ERRORS:\n' + errors.join('\n')); }
  console.log('done', OUT);
})().catch((e) => { console.error(e); process.exit(1); });
