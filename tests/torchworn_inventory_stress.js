// Run against the Vite dev server: node tests/torchworn_inventory_stress.js
// Use a varied full inventory: a pile of copies of one item misses item-specific rendering errors.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { passTitle, lit } = require('./torchworn_title');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
    });
    await page.addInitScript(() => {
      localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', autoQuality: false, contextTips: false })); // software rendering
      const getContext = HTMLCanvasElement.prototype.getContext;
      window.testWebglContexts = [];
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        const context = getContext.call(this, type, ...args);
        if (type === 'webgl2' && context && !window.testWebglContexts.includes(context)) window.testWebglContexts.push(context);
        return context;
      };
    });
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !m.location().url.endsWith('/favicon.ico')) errors.push(m.text());
    });
    await page.goto(`${process.env.SPD_URL || 'http://localhost:5173/'}?seed=INVENTORY-STRESS`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 60000 });
    await passTitle(page);
    await page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, 'Skip introduction', { timeout: 60000 }); // pressed in the page: a slow machine never holds still for a real click
    await page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, 'Descend without an offering', { timeout: 60000 }); // pressed in the page: a slow machine never holds still for a real click
    await lit(page);
    await page.evaluate(() => document.querySelector('.descent-skip')?.click());
    await page.waitForSelector('.descent', { state: 'detached', timeout: 60000 });
    const spawned = await page.evaluate(async () => {
      const { ITEM_TEMPLATES } = await import('/src/core/content.ts');
      const engine = window.__spdDebug.engine();
      const byCategory = new Map();
      for (const item of Object.values(ITEM_TEMPLATES)) {
        const group = byCategory.get(item.category) || [];
        if (group.length < 4) group.push(item.templateId);
        byCategory.set(item.category, group);
      }
      for (const group of byCategory.values()) for (const id of group) engine.debugSpawnItem(id);
      return { count: engine.state.hero.inventory.length, categories: [...new Set(engine.state.hero.inventory.map((i) => i.category))] };
    });
    assert.ok(spawned.count >= 20, `expected a full varied bag, got ${spawned.count}`);
    assert.ok(spawned.categories.length >= 5, `expected diverse categories, got ${spawned.categories}`);
    await page.locator('[data-spd-bag]').click();
    let count = 0;
    for (const [side, area] of [['gear', '.spd-inv-grid'], ['supplies', '.spd-pouch']]) {
      await page.locator(`[data-testid=bag-tab-${side}]`).click();
      const cards = page.locator(`${area} .spd-item-card`);
      const n = await cards.count();
      for (let i = 0; i < n; i++) {
        await cards.nth(i).click({ timeout: 15000 });
        assert.equal(await page.locator('.spd-crash').count(), 0, `crash after selecting ${side} ${i}`);
        const back = page.locator('.spd-sheet-close:visible');
        if (await back.count()) await back.click();
      }
      count += n;
    }
    assert.ok(count >= 20, `expected at least 20 items on show, got ${count}`);
    const choices = await page.evaluate(() => {
      const engine = window.__spdDebug.engine();
      const ring = engine.state.hero.inventory.find((item) => item.category === 'ring');
      const scroll = engine.state.hero.inventory.find((item) => item.templateId === 'scroll_upgrade');
      const wand = engine.state.hero.inventory.find((item) => item.templateId.startsWith('wand_'));
      return { ring: { id: ring.id, name: engine.getDisplayName(ring) }, scroll: engine.getDisplayName(scroll), wand: { id: wand.id, name: engine.getDisplayName(wand) } };
    });
    const selectItem = async (name, side = 'gear') => {
      const back = page.locator('.spd-sheet-close:visible');
      if (await back.count()) await back.click();
      await page.locator(`[data-testid=bag-tab-${side}]`).click();
      await page.locator(`${side === 'gear' ? '.spd-inv-grid' : '.spd-pouch'} .spd-item-card`).filter({ hasText: name }).first().click();
    };
    await selectItem(choices.ring.name);
    await page.getByRole('button', { name: 'Equip Ring', exact: true }).click();
    assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.hero.equipment.ring?.id), choices.ring.id);
    await selectItem(choices.wand.name);
    await page.getByRole('button', { name: 'Pin to quickslot 4', exact: true }).click();
    assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.hero.quickslots[3]), choices.wand.id);
    await selectItem(choices.scroll, 'supplies');
    await page.getByRole('button', { name: 'Read Scroll', exact: true }).click();
    await page.locator('.spd-equip-card').filter({ hasText: 'Notched Shortsword' }).click();
    await page.waitForSelector('.spd-inv-modal', { state: 'detached' });
    assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.hero.equipment.weapon.level), 1);
    // Reopen a full bag and repeat the scroll flow on equipped armor.
    await page.evaluate(() => window.__spdDebug.engine().debugSpawnItem('scroll_upgrade'));
    await page.locator('[data-spd-bag]').click();
    await selectItem(choices.scroll, 'supplies');
    await page.getByRole('button', { name: 'Read Scroll', exact: true }).click();
    await page.locator('.spd-equip-card').filter({ hasText: 'Cloth Armor' }).click();
    await page.waitForSelector('.spd-inv-modal', { state: 'detached' });
    assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.hero.equipment.armor.level), 1);
    // Exercise the shop's large sell list on a phone, where a second WebGL context previously raised GPU pressure.
    await page.evaluate(() => {
      const engine = window.__spdDebug.engine();
      const floor = engine.getFloor();
      floor.tiles[engine.state.hero.y * floor.width + engine.state.hero.x].roomId = 0;
      floor.rooms[0].kind = 'shop';
      engine.events.emit({ type: 'state_updated' });
    });
    await page.waitForSelector('[data-spd-shop]');
    await page.evaluate(() => document.querySelector('[data-spd-shop]').scrollIntoView({ inline: 'center', block: 'nearest' })); // the row scrolls sideways
    if (process.argv[2]) await page.screenshot({ path: require('node:path').join(process.argv[2], 'stress-shop.png') });
    const reach = await page.evaluate(() => { const b = document.querySelector('[data-spd-shop]'); const r = b.getBoundingClientRect(); const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return b.contains(at) ? '' : `${at?.className} over ${JSON.stringify(r)}`; });
    assert.equal(reach, '', 'something lies over the Shop button');
    await page.evaluate(() => document.querySelector('[data-spd-shop]').click()); // a slow machine never holds still for a real click
    await page.waitForSelector('.spd-shop-modal');
    await page.locator('.spd-shop-modal').locator('[data-tab=sell]').click();
    const beforeSale = await page.evaluate(() => window.__spdDebug.engine().state.hero.inventory.length);
    await page.locator('.spd-shop-modal .spd-sell-one:enabled').first().click();
    const afterSale = await page.evaluate(() => window.__spdDebug.engine().state.hero.inventory.length);
    assert.ok(afterSale <= beforeSale, 'selling should not increase inventory size');
    assert.equal(await page.evaluate(() => window.testWebglContexts.length), 1, 'phone inventory and shop should share the game context without creating another');
    assert.deepEqual(errors, [], 'inventory selection emitted a browser error');
    console.log(`Mobile inventory: selected ${count} items across ${spawned.categories.length} categories, equipped, pinned and upgraded weapon and armor without errors`);
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
