// Torchworn world building: comparable screenshots of every region's landmarks and storytelling scenes, the region
// title card, the journal note and the journal's world pages, on fixed seeds (phone portrait).
//   node tests/shattered_world_shots.js outDir
// Floors come from the run seed, so the same seed lands on the same landmark every time.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-world');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5199/';
const DEPTHS = (process.env.DEPTHS || '1,2,3,4,6,7,8,9,11,12,13,14,16,17,18,19,21,22,23,24').split(',').map(Number);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });
  await page.goto(`${BASE}?seed=${process.env.SEED || 'WORLD-SHOTS-1'}`);
  await page.waitForSelector('[data-spd-bag]', { timeout: 120000 });
  await passTitle(page);
  await page.getByText('Skip introduction', { exact: true }).click();
  await page.getByText('Descend without an offering', { exact: true }).click();
  await page.waitForTimeout(400);
  const skip = page.locator('.descent-skip');
  if (await skip.count()) await skip.click().catch(() => {});
  await page.waitForTimeout(1500);
  const seen = { landmarks: new Set(), stories: new Set() };
  for (const depth of DEPTHS) {
    const info = await page.evaluate((d) => {
      const e = window.__spdDebug.engine();
      e.debugJumpFloor(d);
      e.debugClearEnemies();
      e.debugFullHeal();
      const f = e.getFloor();
      return { region: f.region, landmark: f.landmark ? { id: f.landmark.id, room: f.landmark.roomId } : null, stories: (f.stories || []).map((s) => ({ id: s.id, room: s.roomId })) };
    }, depth);
    await page.waitForTimeout(1200);
    const targets = [];
    if (info.landmark && !seen.landmarks.has(info.landmark.id)) targets.push({ kind: 'lm', id: info.landmark.id, room: info.landmark.room });
    for (const s of info.stories) if (!seen.stories.has(s.id)) targets.push({ kind: 'st', id: s.id, room: s.room });
    for (const t of targets) {
      const ok = await page.evaluate((room) => {
        const e = window.__spdDebug.engine();
        // light the room as a player with a torch would see it (and keep the frame comparable)
        return e.debugGoToRoom(room);
      }, t.room);
      if (!ok) continue;
      await page.evaluate(() => window.__spdDebug.renderer()?.recenter(true));
      for (const label of ['No more tips', 'Skip']) {
        const b = page.getByRole('button', { name: label, exact: true });
        if (await b.count()) await b.first().click().catch(() => {});
      }
      if (t.kind === 'lm') {
        // the journal note is up while the camera turns to the landmark
        await page.waitForTimeout(700);
        const toast = await page.locator('[data-testid="journal-toast"]').count();
        console.log('  toast', toast);
      }
      await page.waitForTimeout(3200);
      await shot(`${String(depth).padStart(2, '0')}-${info.region}-${t.kind}-${t.id}`);
      if (t.kind === 'lm') {
        seen.landmarks.add(t.id);
        console.log(depth, info.region, 'landmark', t.id);
      } else {
        seen.stories.add(t.id);
        console.log(depth, info.region, 'scene', t.id);
      }
    }
  }
  // the journal's world pages, after all that
  await page.evaluate(() => document.querySelector('[data-spd-bag]'));
  await page.keyboard.press('Escape').catch(() => {});
  const opened = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => /journal/i.test(x.getAttribute('aria-label') || '') || /Journal/.test(x.textContent || ''));
    if (b) b.click();
    return !!b;
  });
  if (opened) {
    await page.waitForTimeout(600);
    const tab = page.getByRole('button', { name: /^World/ });
    if (await tab.count()) {
      await tab.first().click();
      await page.waitForTimeout(400);
      await shot('90-journal-mysteries');
      await page.getByRole('tab', { name: /^History/ }).click();
      await page.waitForTimeout(300);
      await shot('91-journal-places');
    }
  }
  console.log('landmarks', [...seen.landmarks].join(','), '| scenes', [...seen.stories].join(','));
  console.log('errors', errors.length ? errors : 'none');
  assert.equal(errors.length, 0, 'page errors');
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
