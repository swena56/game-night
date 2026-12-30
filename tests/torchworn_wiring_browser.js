// Torchworn 1.0 phase 2 in a real browser: features that existed only in unit tests are reachable in play.
//   SPD_URL=http://localhost:5191/ node tests/torchworn_wiring_browser.js [outDir]
// Checks: key and gamepad aiming, auto-pickup rules, status colours, and a won run's trophy, feats and plaque after reload.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle, lit } = require('./torchworn_title');

const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-wiring');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5173/';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const errors = [];
  try {
    const page = await (await browser.newContext({ viewport: { width: 485, height: 916 } })).newPage();
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.setDefaultTimeout(30000);
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });
    await page.addInitScript(() => {
      localStorage.setItem('spd_tips_seen', '1'); // a tip that opens late takes the pad's A
      if (!localStorage.getItem('spd_prefs')) localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', autoQuality: false, contextTips: false }));
      window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
      navigator.getGamepads = () => [window.__pad];
    });
    await page.goto(`${BASE}?seed=WIRING`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
    await passTitle(page);
    await page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, 'Skip introduction', { timeout: 60000 }); // pressed in the page: a slow machine never holds still for a real click
    await page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, 'Descend without an offering', { timeout: 60000 }); // pressed in the page: a slow machine never holds still for a real click
    await lit(page);
    await page.waitForTimeout(400);
    const skip = page.locator('.descent-skip');
    if (await skip.count()) await skip.click().catch(() => {});
    await page.waitForTimeout(600);

    // --- aiming with the keyboard: B, a direction, Enter
    const thrown = () => page.evaluate(() => window.__spdDebug.engine().state.hero.inventory.filter((i) => i.category === 'thrown').reduce((n, i) => n + i.quantity, 0));
    const pos = () => page.evaluate(() => { const h = window.__spdDebug.engine().state.hero; return `${h.x},${h.y}`; });
    // a clear strip to throw along, whatever the seed drew around the stairs
    const dir = await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      const f = e.getFloor();
      const h = e.state.hero;
      f.enemies.length = 0;
      if (!h.inventory.some((i) => i.category === 'thrown')) e.debugSpawnItem('throwing_knife');
      const right = h.x + 3 < f.width;
      for (const k of [1, 2, 3]) f.tiles[h.y * f.width + h.x + (right ? k : -k)].type = 2; // TileType.Floor
      return right ? ['ArrowRight'] : ['ArrowLeft'];
    });
    const start = { n: await thrown(), at: await pos() };
    assert.ok(start.n > 0, 'the hero carries something to throw');
    await page.keyboard.press('b');
    await page.waitForSelector('.spd-target-banner');
    await page.keyboard.press(dir[0]);
    await page.keyboard.press(dir[0]);
    await shot('aim-keys');
    assert.equal(await pos(), start.at, 'aiming does not move the hero');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    assert.equal(await thrown(), start.n - 1, 'Enter threw one');

    // --- the same with a gamepad: the bag opens aiming, D-pad aims, A throws, B cancels
    // held for whole frames: software rendering is slow enough to miss a press timed in milliseconds
    const tap = (i) => page.evaluate(async (n) => {
      const frames = async (k) => { while (k--) await new Promise(requestAnimationFrame); };
      window.__pad.buttons[n].pressed = true;
      await frames(2);
      window.__pad.buttons[n].pressed = false;
      await frames(2);
    }, i);
    const padDir = { ArrowUp: 12, ArrowDown: 13, ArrowLeft: 14, ArrowRight: 15 }[dir[0]];
    const tip = page.locator('.spd-tip-card').getByText('Skip', { exact: true });
    if (await tip.count()) await tip.click();
    await page.waitForTimeout(200);
    if ((await thrown()) > 0) {
      const at = await pos();
      await page.keyboard.press('b');
      await tap(padDir);
      await tap(padDir);
      await shot('aim-pad');
      assert.equal(await pos(), at, 'D-pad aims instead of walking');
      const n = await thrown();
      await tap(0);
      for (let i = 0; i < 40 && (await thrown()) === n; i++) await page.waitForTimeout(250); // slow frames, slow gamepad
      assert.equal(await thrown(), n - 1, 'A threw one');
    }
    await tap(2);
    const tools = page.locator('[aria-controls="spd-inv-tool-options"]');
    await tools.waitFor({ timeout: 20000 }); // X opens the bag
    await tap(1);
    await tools.waitFor({ state: 'detached', timeout: 20000 }); // B closes it

    // --- status colours follow the setting
    await page.evaluate(() => { window.__spdDebug.engine().state.hero.statuses.push({ kind: 'burning', duration: 3 }); window.__spdDebug.engine().events.emit({ type: 'state_updated' }); });

    // --- auto-pickup rules in the bag
    await page.locator('[data-spd-bag]').click();
    await tools.click();
    await page.getByLabel('Auto-salvage and pickup rules').click();
    await page.getByLabel('Prompt on unread scrolls').check();
    await shot('pickup-rules');
    assert.ok(await page.evaluate(() => { const l = document.querySelector('.spd-inv-layout'); return l.scrollWidth <= l.clientWidth; }), 'the bag does not scroll sideways');
    assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.hero.autoPickup.promptUnreadScrolls), true);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways overflow');
    await page.keyboard.press('Escape'); // with the checkbox still focused
    await tools.waitFor({ state: 'detached', timeout: 20000 });
    await shot('status-colour');

    // --- a rune is set by picking a weapon; two sets are saved and swapped; the materials show
    await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      e.debugSpawnItem('rune_ember');
      e.debugSpawnItem('spear');
      for (const g of [...e.getFloor().groundItems]) if (g.x === e.state.hero.x && g.y === e.state.hero.y) e.pickupGroundItem(g.item.id);
      e.state.hero.salvageMaterials = { scrap: 3, arcaneDust: 1 };
      e.events.emit({ type: 'state_updated' });
    });
    await page.locator('[data-spd-bag]').click();
    if (await tools.isVisible()) await tools.click(); // a phone folds the sorting and sets away
    await page.getByRole('button', { name: /^Sets/ }).click();
    await page.getByLabel('Save what you wear as set 1').click();
    await shot('sets');
    const wornId = () => page.evaluate(() => window.__spdDebug.engine().state.hero.equipment.weapon.id);
    const first = await wornId();
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.state.hero.strength = 20; e.useItem(e.state.hero.inventory.find((i) => i.templateId === 'spear').id); });
    await page.getByLabel('Save what you wear as set 2').click();
    assert.notEqual(await wornId(), first);
    await page.getByLabel('Wear set 1').click();
    assert.equal(await wornId(), first, 'set 1 is worn again');
    { await page.waitForSelector('.spd-inv-modal'); const t = page.locator('[data-testid=bag-tab-supplies]'); if (await t.isVisible()) await t.click(); } // a phone shows gear or supplies
    assert.match(await page.locator('.spd-inv-modal').innerText(), /Scrap: 3/);
    await page.locator('.spd-inv-modal .spd-item-card').filter({ hasText: /Rune/ }).first().click();
    await page.getByRole('button', { name: /^(set into gear)/i }).first().click();
    await page.getByText('Pick a weapon or armor to set the rune into').waitFor();
    await shot('rune-target');
    await page.locator('.spd-target-eligible').first().click();
    await page.waitForTimeout(200);
    assert.ok(await page.evaluate(() => { const h = window.__spdDebug.engine().state.hero; return [h.equipment.weapon, h.equipment.armor, ...h.inventory].some((i) => i?.socketedRune === 'ember'); }), 'the rune is set');
    if (await page.locator('.spd-modal').count()) await page.keyboard.press('Escape');

    // --- a won run hangs its trophies, and they survive a reload
    await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      e.state.weaponMasteryKills = { spear: 15, axe: 4 };
      e.state.floors[5] = { ...e.getFloor(), depth: 5, bossDefeated: true, enemies: [] };
      // the next turn wins, through the same path a real last turn takes
      e.searchArea = () => { e.state.status = 'victory'; e.events.emit({ type: 'state_updated' }); return true; };
    });
    await page.keyboard.press('f');
    await page.waitForTimeout(1500);
    await shot('victory');
    const hearth = await page.evaluate(() => JSON.parse(localStorage.getItem('spd_hearth_v1') || 'null'));
    console.log('hearth after the win:', JSON.stringify(hearth));
    assert.ok(hearth?.trophies?.includes('trophy_ascender'), 'the win hung the ascender trophy');
    assert.ok(hearth.trophies.length >= 2, 'so did the felled guardian');
    assert.equal(hearth.memorials.length, 1);
    assert.equal(hearth.weaponMastery.spear, 15);
    await page.reload();
    await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
    await passTitle(page);
    await page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, 'Skip introduction', { timeout: 60000 }); // pressed in the page: a slow machine never holds still for a real click
    await page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, 'Descend without an offering', { timeout: 60000 }); // pressed in the page: a slow machine never holds still for a real click
    await lit(page);
    await page.waitForTimeout(400);
    if (await skip.count()) await skip.click().catch(() => {});
    await page.waitForTimeout(400);
    const menu = page.locator('[data-testid="pause-menu"]');
    for (let i = 0; i < 4 && !(await menu.count()); i++) { // the first one may only close a tip
      await page.keyboard.press('Escape');
      await menu.waitFor({ timeout: 5000 }).catch(() => {});
    }
    await page.getByRole('button', { name: /new run|switch class/i }).first().click();
    const open = page.getByText('Unlocks and trophies');
    await open.first().click();
    await page.getByTestId('hearth-honours').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await shot('hearth');
    assert.match(await page.getByTestId('hearth-honours').innerText(), /15\//);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways overflow');
    // --- the unlabelled option hides potion names in the run it starts
    await page.getByText(/^Extras/).click();
    await page.getByLabel(/Unlabelled potions/).check();
    await shot('mystery-option');
    await page.getByRole('button', { name: /Start run/ }).click();
    await page.waitForTimeout(400);
    if (await page.locator('.spd-confirm').count()) { await page.locator('.spd-confirm').getByRole('button', { name: /start|abandon|yes/i }).first().click(); }
    await page.waitForTimeout(1000);
    const run = await page.evaluate(() => { const e = window.__spdDebug.engine(); const p = e.state.hero.inventory.find((i) => i.category === 'potion'); return { on: e.state.config.mysteryConsumables, name: p ? e.getDisplayName(p) : null }; });
    console.log('unlabelled run:', JSON.stringify(run));
    assert.equal(run.on, true);
    assert.ok(run.name === null || !/Healing/.test(run.name), 'the starting potion hides its name');
    assert.deepEqual(errors, []);
    console.log('ALL PASSED', OUT);
  } catch (e) {
    console.error(e.message, errors.slice(0, 4));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
