// Torchworn sealed ways and meetings: each meeting on a phone, with its window open and one answer given, and every seal
// found on a run's floors, shut and then open. Fails on a page error, a window that will not open or an answer that does
// not take.
//   SPD_URL=http://localhost:5199/ node tests/shattered_secret_shots.js outDir [filter]
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-secrets');
const ONLY = new RegExp(process.argv[3] || '.');
const WIDE = process.env.WIDE === '1';
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5199/';
const MEET = [['chained_man', 7], ['cold_camp', 4], ['procession', 17], ['counting_engine', 12], ['unpaid_table', 18], ['blind_whelp', 3], ['still_place', 22], ['freed_man', 9], ['collector', 13], ['whelp_grown', 14], ['seventh_guest', 19], ['lender', 8], ['thirsty_lamp', 6], ['cage', 12], ['lender_back', 16]];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const bad = [];
  const ctx = await browser.newContext(WIDE ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => bad.push(`page error: ${e.message}`));
  await page.goto(`${BASE}?seed=SECRET-SHOTS-1`);
  await page.waitForSelector('[data-spd-bag]', { timeout: 120000 });
  await passTitle(page);
  await page.getByText('Skip introduction', { exact: true }).click();
  await page.getByText('Descend without an offering', { exact: true }).click();
  await page.waitForTimeout(1500);
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });
  const quiet = async () => {
    for (const label of ['No more tips', 'Got it', 'Skip']) {
      const b = page.getByRole('button', { name: label, exact: true });
      if (await b.count()) await b.first().click({ timeout: 1000 }).catch(() => {});
    }
  };
  for (const [id, depth] of MEET.filter(([k]) => ONLY.test(k))) {
    const ok = await page.evaluate(([w, d]) => {
      const e = window.__spdDebug.engine();
      e.state.floors = { [e.state.currentDepth]: e.getFloor() };
      let f = null;
      for (const at of [d, d + 1, d - 1, d + 2]) {
        if (at % 5 === 0) continue;
        delete e.state.floors[at];
        e.state.threads = { met: [], marks: ['buried'], due: [{ id: w, from: 1 }] };
        e.debugJumpFloor(at);
        f = e.getFloor();
        if (f.meeting) break;
      }
      const m = f.meeting;
      if (!m || m.id !== w) return false;
      e.debugClearEnemies(); e.debugFullHeal(); e.debugSetTorch(450); e.debugSetSanity(80); e.state.hero.gold = 900;
      e.debugGoToRoom(m.roomId);
      const h = e.state.hero, floorType = 1;
      const spot = [[0, 1], [1, 0], [-1, 0], [1, 1], [0, -1]].map(([x, y]) => [m.x + x, m.y + y]).find(([x, y]) => f.tiles[y * f.width + x].type === f.tiles[h.y * f.width + h.x].type) || [m.x, m.y + floorType];
      h.x = spot[0]; h.y = spot[1];
      e.waitTurn();
      window.__spdDebug.renderer()?.recenter(true);
      return true;
    }, [id, depth]);
    if (!ok) { bad.push(`${id}: not placed`); continue; }
    await quiet();
    await page.waitForTimeout(2200);
    await quiet();
    await shot(id);
    const open = page.getByTestId('meeting-open');
    if (!(await open.count())) { bad.push(`${id}: no button for it`); continue; }
    await open.click({ timeout: 4000 }).catch((e) => bad.push(`${id}: button ${e.message.split('\n')[0]}`));
    await page.waitForTimeout(300);
    const box = page.getByTestId('meeting');
    if (!(await box.count())) { bad.push(`${id}: window did not open`); continue; }
    await shot(`${id}-window`);
    const over = await box.evaluate((el) => { const m = el.querySelector('.spd-modal'); return m.scrollWidth - m.clientWidth; });
    if (over > 1) bad.push(`${id}: window is ${over}px too wide`);
    const answers = box.locator('button[aria-expanded]');
    for (let i = 0; i < (await answers.count()); i++) {
      await answers.nth(i).click();
      const go = box.locator('.spd-btn-accent');
      if (await go.isEnabled()) { await go.scrollIntoViewIfNeeded(); await go.click(); break; }
    }
    await page.waitForTimeout(600);
    const done = await page.evaluate(() => window.__spdDebug.engine().getFloor().meeting.done);
    if (!done) bad.push(`${id}: the answer did not take`);
  }
  const kinds = new Set();
  for (let d = 2; d <= 24 && ONLY.test('way'); d++) {
    if (d % 5 === 0) continue;
    const id = await page.evaluate(([depth, had]) => {
      const e = window.__spdDebug.engine();
      e.debugJumpFloor(depth);
      const f = e.getFloor(), w = f.ways && f.ways[0];
      if (!w || had.includes(w.id)) return null;
      e.debugClearEnemies(); e.debugFullHeal(); e.debugSetTorch(450); e.debugSetSanity(90);
      e.debugGoToRoom(w.roomId);
      e.state.hero.x = w.fx; e.state.hero.y = w.fy;
      e.waitTurn();
      window.__spdDebug.renderer()?.recenter(true);
      return w.seen ? w.id : `${w.id}!`;
    }, [d, [...kinds]]);
    if (!id) continue;
    if (id.endsWith('!')) bad.push(`${id} on ${d}: not noticed from in front of it`);
    kinds.add(id.replace('!', ''));
    await quiet();
    await page.waitForTimeout(2200);
    await shot(`way-${id.replace('!', '')}`);
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.getFloor().ways[0].answered = true; e.waitTurn(); });
    await page.waitForTimeout(1500);
    await shot(`way-${id.replace('!', '')}-open`);
  }
  await browser.close();
  console.log(`seals seen: ${[...kinds].join(', ') || 'none'}`);
  console.log(bad.length ? `FAILED\n${bad.join('\n')}` : 'ok');
  process.exit(bad.length ? 1 : 0);
})();
