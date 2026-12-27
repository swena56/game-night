// Torchworn builds: the backpack's property details (worn, compared, pact), a trigger going off, the merchant's rework
// and the dev gear bench, at phone and desktop size. Fails on a page error or when a check does not hold.
//   SPD_URL=http://localhost:5199/ node tests/shattered_builds_shots.js outDir
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-builds');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5199/';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const bad = [];
  const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) bad.push(what); };
  for (const [name, viewport, isMobile] of [['phone', { width: 390, height: 844 }, true], ['desktop', { width: 1280, height: 800 }, false]]) {
    const ctx = await browser.newContext({ viewport, isMobile, hasTouch: isMobile, deviceScaleFactor: isMobile ? 1.5 : 1 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => bad.push(`page error: ${e.message}`));
    await page.goto(`${BASE}?testmap=1&seed=BUILDS`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 120000 });
    await passTitle(page);
    for (const t of ['Skip introduction', 'Descend without an offering']) {
      const b = page.getByText(t, { exact: true });
      if (await b.count()) await b.first().click({ timeout: 3000 }).catch(() => {});
    }
    const quiet = async () => {
      for (const label of ['No more tips', 'Got it', 'Skip']) {
        const b = page.getByRole('button', { name: label, exact: true });
        if (await b.count()) await b.first().click({ timeout: 1000 }).catch(() => {});
      }
    };
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${name}-${n}.png`) });
    await page.waitForTimeout(1500);
    const seen = await page.evaluate(() => {
      const e = window.__spdDebug.engine(), h = e.state.hero;
      e.debugClearEnemies();
      e.debugSetTorch(450);
      e.debugWearProperties('weapon', ['honed', 'emberlit', 'dawnbrand'], 'sword');
      e.debugWearProperties('armor', ['reinforced', 'lanternbearer'], 'mail_armor');
      e.debugWearProperties('ring', ['charm_lucid'], 'ring_accuracy');
      for (const [tpl, id, affixes] of [['hand_axe', 'x_dark', ['gloamforged']], ['longsword', 'x_pact', ['pact_furnace']], ['cloth_armor', 'x_light', ['umbral']]]) {
        e.debugSpawnItem(tpl, 1);
        const got = h.inventory[h.inventory.length - 1];
        Object.assign(got, { id, affixes, rarity: 'rare', identified: true });
      }
      window.__gear = [];
      e.events.subscribe((ev) => { if (ev.type === 'gear_trigger') window.__gear.push(ev.affix); });
      e.debugSpawnEnemyAt('gnoll', h.x, h.y - 1);
      e.debugSpawnEnemyAt('gnoll', h.x + 1, h.y - 1);
      for (const f of e.getFloor().enemies) { f.hp = f.maxHp = 300; }
      e.debugGodMode = true;
      return e.getFloor().enemies.length;
    });
    check(seen === 2, `${name}: two foes beside the hero`);
    await quiet();
    const fold = () => page.locator('[data-testid="test-map-panel"] button').first().click();
    await fold();
    for (let i = 0; i < 40 && !(await page.evaluate(() => window.__gear.length)); i++) {
      await page.evaluate(() => window.__spdDebug.engine().moveOrAct(0, -1));
      await page.waitForTimeout(60);
    }
    check(await page.evaluate(() => window.__gear.includes('dawnbrand')), `${name}: Dawnbrand bursts in a real fight`);
    await page.waitForTimeout(180);
    await shot('trigger');
    await page.evaluate(() => window.__spdDebug.engine().debugClearEnemies());
    await quiet();
    await page.locator('[data-spd-bag]').first().click();
    await page.waitForTimeout(700);
    const build = page.locator('.spd-build-line');
    check((await build.count()) > 0 && /Fire & light/.test(await build.first().innerText()), `${name}: the bag names what the gear pulls towards`);
    await shot('bag');
    await page.locator('[aria-controls="spd-inv-tool-options"]').click(); // the search is behind Options
    for (const [q, n, want] of [['gloam', 'dark', /Not now|Active now/], ['furnace', 'pact', /Price:/]]) {
      await page.locator('.spd-inv-search input').fill(q);
      await page.waitForTimeout(300);
      const cell = page.locator('.spd-inv-left .spd-item-card');
      check((await cell.count()) === 1, `${name}: searching "${q}" finds one item (${await cell.count()})`);
      if (await cell.count()) await cell.first().click();
      await page.waitForTimeout(500);
      const list = page.locator('.spd-affix-list');
      check((await list.count()) > 0 && want.test(await list.first().innerText()), `${name}: ${n} item's details`);
      const wide = await page.evaluate(() => { const l = document.querySelector('.spd-affix-list'); return l ? l.scrollWidth - l.clientWidth : 0; });
      check(wide <= 1, `${name}: ${n} details fit the width`);
      await shot(n);
      const close = page.locator('.spd-sheet-close:visible');
      if (await close.count()) await close.first().click();
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await fold();
    await page.waitForTimeout(200);
    const bench = page.locator('[data-testid="dev-gear"] summary');
    if (await bench.count()) {
      await bench.scrollIntoViewIfNeeded();
      await bench.click();
      await page.waitForTimeout(400);
      check(/light: lit/.test(await page.locator('[data-testid="dev-gear"] pre').innerText()), `${name}: the gear bench reads the rules`);
      await shot('bench');
    } else check(false, `${name}: gear bench is there`);
    await ctx.close();
  }
  await browser.close();
  if (bad.length) { console.log(`\n${bad.length} problems:\n${bad.join('\n')}`); process.exit(1); }
  console.log('all good');
})().catch((e) => { console.error(e); process.exit(1); });
