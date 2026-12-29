// Torchworn QoL update (2026-12-20) in a real browser, phone and desktop. Run against the Vite dev server:
//   node tests/torchworn_qol_browser.js [outDir]
// Checks: a reload resumes straight into the saved run (no Sanctuary flash, same tile, camera kept, no turn taken),
// leaving the tab opens no pause, the swap sheet opens on a find with a full pack and swaps atomically, seeds and keys
// sit in the pouch outside the slot grid, and a fire dies down through its stages. Screenshots go to outDir.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle } = require('./torchworn_title');

const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-qol');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5173/';

const PROFILES = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1280, height: 800 } },
};

async function run(name, opts) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const errors = [];
  const shot = (page, n) => page.screenshot({ path: path.join(OUT, `${name}-${n}.png`) });
  try {
    const ctx = await browser.newContext(opts);
    // watch for the Sanctuary (start-of-run modal) and the veil from the very first paint
    await ctx.addInitScript(() => {
      window.__qol = { sanctuarySeen: false, veilSeen: false };
      new MutationObserver(() => {
        if (document.querySelector('[data-testid="resume-veil"]')) window.__qol.veilSeen = true;
        if (document.querySelector('[data-testid="boon-draft"]') && !window.__qol.sanctuarySeen) {
          window.__qol.sanctuarySeen = true;
          window.__qol.at = { t: performance.now(), ready: document.querySelector('.spd-root')?.getAttribute('data-session-ready'), roots: document.querySelectorAll('.spd-root').length, veil: Boolean(document.querySelector('[data-testid="resume-veil"]')), turn: window.__spdDebug?.engine()?.state.turn };
        }
      }).observe(document, { childList: true, subtree: true, characterData: true });
    });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text());
    });
    const seed = `QOL-${name.toUpperCase()}`;
    await page.goto(`${BASE}?seed=${seed}`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
    await passTitle(page);
    await page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, 'Skip introduction', { timeout: 60000 }); // pressed in the page: a slow machine never holds still for a real click
    await page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, 'Descend without an offering', { timeout: 60000 }); // pressed in the page: a slow machine never holds still for a real click
    await page.waitForTimeout(400);
    const skip = page.locator('.descent-skip');
    if (await skip.count()) await skip.click().catch(() => {});

    // the view is built after the engine, and later still on a slow machine
    await page.waitForFunction(() => window.__spdDebug?.engine() && window.__spdDebug.renderer(), null, { timeout: 60000 });

    // --- 1. take a few turns, turn the camera, leave the tab: no pause, checkpoint written
    const before = await page.evaluate(async () => {
      const e = window.__spdDebug.engine();
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1]]) e.moveOrAct(dx, dy);
      e.waitTurn();
      window.__spdDebug.renderer().rig.rotateBy(Math.PI / 2);
      window.__spdDebug.renderer().rig.setZoom(9);
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      await new Promise((r) => setTimeout(r, 400));
      Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      const h = e.state.hero;
      return { x: h.x, y: h.y, turn: e.state.turn, hp: h.hp, inv: h.inventory.length, cam: window.__spdDebug.renderer().rig.snapshot() };
    });
    assert.equal(await page.locator('[data-testid="pause-menu"]').count(), 0, 'leaving the tab opened the pause menu');
    await page.waitForTimeout(800);

    // --- 2. reload: straight back into the run, no Sanctuary flash, same tile, same camera, no turn taken
    await page.reload();
    await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
    await page.waitForFunction(() => document.querySelector('.spd-root')?.getAttribute('data-session-ready') === 'true', null, { timeout: 15000 });
    await page.waitForFunction(() => window.__spdDebug.renderer(), null, { timeout: 30000 }); // the view comes a moment after the run
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      const h = e.state.hero;
      return { x: h.x, y: h.y, turn: e.state.turn, hp: h.hp, inv: h.inventory.length, cam: window.__spdDebug.renderer().rig.snapshot(), qol: window.__qol, offerNow: e.state.boonOffer, draftNow: Boolean(document.querySelector('[data-testid="boon-draft"]')) };
    });
    console.log(name, 'before', JSON.stringify(before), 'after', JSON.stringify(after));
    assert.equal(after.qol.sanctuarySeen, false, 'the Sanctuary flashed up while the saved run loaded');
    assert.deepEqual([after.x, after.y, after.turn, after.hp, after.inv], [before.x, before.y, before.turn, before.hp, before.inv], 'restored state differs');
    assert.ok(Math.abs(after.cam.zoom - before.cam.zoom) < 0.01, `zoom not restored ${after.cam.zoom} vs ${before.cam.zoom}`);
    assert.ok(Math.abs(Math.sin(after.cam.yaw - before.cam.yaw)) < 0.01, 'camera turn not restored');
    await shot(page, '1-resumed');

    // --- 3. pouch: seeds and keys outside the slot grid
    await page.evaluate(async () => {
      const { createItemFromTemplate } = await import('/src/core/content.ts');
      const e = window.__spdDebug.engine();
      const h = e.state.hero;
      const mk = (t, id, o = {}) => createItemFromTemplate(t, id, { identified: true, ...o });
      h.inventory.push(mk('seed_sungrass', 'qs1'), mk('seed_firebloom', 'qs2'), { ...mk('iron_key', 'qk1', { keyDepth: e.state.currentDepth }), quantity: 2 }, mk('iron_key', 'qk2', { keyDepth: e.state.currentDepth + 3 }));
      e.events.emit({ type: 'state_updated' });
    });
    await page.locator('[data-spd-bag]').first().click();
    await page.waitForSelector('.spd-pouch', { state: 'attached', timeout: 20000 });
    { await page.waitForSelector('.spd-inv-modal'); const t = page.locator('[data-testid=bag-tab-supplies]'); if (await t.isVisible()) await t.click(); } // a phone shows gear or supplies
    assert.equal(await page.locator('.spd-pouch [data-bag-id^="qs"], .spd-pouch [data-bag-id^="qk"]').count(), 4);
    assert.equal(await page.locator('.spd-inv-grid .spd-item-card, .spd-inv-list .spd-inv-row').filter({ hasText: /Iron Key|Sungrass/ }).count(), 0, 'pouch items also in the grid');
    await shot(page, '2-pouch');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    // --- 4. full pack + a find underfoot: the swap sheet opens; Cancel changes nothing; Swap is atomic
    const setup = await page.evaluate(async () => {
      const { createItemFromTemplate } = await import('/src/core/content.ts');
      const { freeSlots } = await import('/src/core/inventoryRules.ts');
      const e = window.__spdDebug.engine();
      const h = e.state.hero;
      const f = e.getFloor();
      for (const en of f.enemies) en.aiState = 'sleeping';
      const filler = ['dagger', 'sword', 'mace'];
      let i = 0;
      while (freeSlots(h) > 0) {
        h.inventory.push(createItemFromTemplate(filler[i % 3], `qf${i}`, { identified: true }));
        i++;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        if (f.enemies.some((en) => en.x === h.x + dx && en.y === h.y + dy)) continue;
        const tx = h.x + dx, ty = h.y + dy;
        f.groundItems.push({ x: tx, y: ty, item: createItemFromTemplate('greatsword', 'qfound', { identified: true }) });
        e.moveOrAct(dx, dy);
        if (h.x === tx && h.y === ty) break;
        f.groundItems = f.groundItems.filter((g) => g.item.id !== 'qfound');
      }
      e.events.emit({ type: 'state_updated' });
      const ids = () => [...h.inventory.map((it) => it.id), ...f.groundItems.map((g) => g.item.id)].sort().join(',');
      window.__qolIds = ids;
      return { onFloor: f.groundItems.some((g) => g.item.id === 'qfound' && g.x === h.x && g.y === h.y), ids: ids(), turn: e.state.turn, free: freeSlots(h), where: f.groundItems.filter((g) => g.item.id === 'qfound').map((g) => [g.x, g.y]), hero: [h.x, h.y] };
    });
    assert.ok(setup.onFloor, `the find did not stay on the floor with a full pack ${JSON.stringify(setup)}`);
    await page.waitForSelector('[data-testid="swap-modal"]', { timeout: 5000 });
    await shot(page, '3-swap-open');
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await page.waitForTimeout(200);
    const afterCancel = await page.evaluate(() => ({ ids: window.__qolIds(), turn: window.__spdDebug.engine().state.turn }));
    assert.deepEqual(afterCancel, { ids: setup.ids, turn: setup.turn }, 'Cancel changed something');
    assert.equal(await page.locator('[data-testid="swap-modal"]').count(), 0);
    await page.locator('[data-testid="swap-chip"]').click();
    await page.waitForSelector('[data-testid="swap-modal"]');
    await page.locator('.spd-swap-row:not([disabled])').first().click();
    await shot(page, '4-swap-picked');
    await page.locator('[data-testid="swap-confirm"]').click();
    await page.waitForTimeout(300);
    const afterSwap = await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      return { ids: window.__qolIds(), turn: e.state.turn, has: e.state.hero.inventory.some((i) => i.id === 'qfound') };
    });
    assert.equal(afterSwap.ids, setup.ids, 'swap duplicated or lost an item');
    assert.equal(afterSwap.has, true);
    assert.equal(afterSwap.turn, setup.turn, 'the swap took a turn');
    assert.equal(await page.locator('[data-testid="swap-modal"]').count(), 0);

    // --- 5. fire dies down through its stages
    await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      const h = e.state.hero;
      const f = e.getFloor();
      let lit = 0;
      for (let dy = -2; dy <= 2 && lit < 3; dy++) for (let dx = 2; dx <= 3 && lit < 3; dx++) {
        const t = f.tiles[(h.y + dy) * f.width + h.x + dx];
        if (t && t.type === 2 && t.visible) { t.fire = 3; lit++; }
      }
      e.events.emit({ type: 'state_updated' });
      window.__spdDebug.renderer().setEngine(e);
    });
    await page.waitForTimeout(700);
    await shot(page, '5-fire-burning');
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => { const e = window.__spdDebug.engine(); e.waitTurn(); });
      await page.waitForTimeout(600);
    }
    await shot(page, '6-fire-diminishing');
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.waitTurn(); });
    await page.waitForTimeout(500);
    await shot(page, '7-fire-embers');
    await page.waitForTimeout(3600);
    await shot(page, '8-fire-out');

    assert.deepEqual(errors, [], `page errors:\n${errors.join('\n')}`);
    console.log(`ok ${name}`);
  } finally {
    await browser.close();
  }
}

(async () => {
  for (const [name, opts] of Object.entries(PROFILES)) await run(name, opts);
  console.log(`screenshots in ${OUT}`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
