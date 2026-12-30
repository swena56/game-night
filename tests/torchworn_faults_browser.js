// Torchworn 1.6.1 in a real browser: faults that only show on the page.
//   SPD_URL=http://localhost:5191/ node tests/torchworn_faults_browser.js [outDir]
// Checks: a refused action shows its line at once; a tip leaves the arrow keys to the hero (inbox #2); a window that loads on
// first use takes the focus; a scroll is read off the floor with a full bag (#1); what it can take keeps its rarity colour (#3);
// and a page whose files were replaced by a new build offers a reload.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle, lit } = require('./torchworn_title');

const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-faults');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5173/';
const press = (page, label) => page.waitForFunction((t) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === t); b?.click(); return Boolean(b); }, label, { timeout: 60000 });

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', ...(process.env.GRAPHICS_GPU ? ['--headless=new', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] });
  const errors = [];
  const t0 = Date.now();
  const passed = (what) => console.log(`${((Date.now() - t0) / 1000).toFixed(0).padStart(4)} s  ${what}`);
  try {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    page.setDefaultTimeout(30000);
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });
    await page.addInitScript(() => localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', autoQuality: false, contextTips: true })));
    if (process.env.SPD_NO_OBSERVER) await page.addInitScript(() => { window.MutationObserver = class { observe() {} disconnect() {} takeRecords() { return []; } }; }); // to see that the check can fail
    await page.goto(`${BASE}?seed=FAULTS`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
    await passTitle(page);
    await press(page, 'Skip introduction');
    await press(page, 'Descend without an offering');
    await lit(page);
    await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelector('.descent-skip')?.click());
    await page.waitForSelector('.spd-tip-card');
    const engine = (f, arg) => page.evaluate(`(${f})(window.__spdDebug.engine(), ${JSON.stringify(arg ?? null)})`);

    // --- a tip is up: the arrow keys walk and focus stays out of the card
    await engine((e) => {
      const f = e.getFloor(), h = e.state.hero;
      f.enemies.length = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) f.tiles[(h.y + dy) * f.width + h.x + dx].type = 2;
      e.recomputeFOV();
      e.events.emit({ type: 'state_updated' });
    });
    await page.keyboard.press('Escape'); // the first-floor card; the next one is a tip that comes up in play
    await page.waitForSelector('[data-testid="context-tip"]', { timeout: 8000 }).catch(() => {});
    const tips = await page.locator('.spd-tip-card').count();
    const at = () => engine((e) => `${e.state.hero.x},${e.state.hero.y}`);
    const before = await at();
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    assert.notEqual(await at(), before, 'the hero walks while a tip is up');
    assert.equal(await page.evaluate(() => Boolean(document.activeElement?.closest('.spd-tip-card'))), false, 'the tip took the focus');
    assert.ok(tips > 0, 'no tip was up to test with');
    await shot('1-tip');
    if (await page.locator('.spd-tip-card').count()) await page.keyboard.press('Escape');

    passed('a tip leaves the keyboard alone');

    // --- a refused action shows its line without anything else happening
    await engine((e) => { e.getFloor().enemies.length = 0; });
    await page.waitForTimeout(600);
    for (let i = 0; i < 3; i++) { // 1.6.0 showed it after about three seconds, or not at all
      await engine((e) => { e.state.log.length = 0; e.waitTurn(); });
      await page.waitForTimeout(700);
      await page.keyboard.press('y'); // Brace
      await page.waitForFunction(() => /Nothing in sight to brace against/.test(document.querySelector('.spd-log')?.textContent ?? ''), null, { timeout: 1500, polling: 50 });
    }

    passed('a refused action shows its line');

    // --- a full bag, a mace and two scrolls on the floor: the scroll is read where it lies
    const ring = await engine((e) => {
      const h = e.state.hero, f = e.getFloor();
      f.groundItems = f.groundItems.filter((g) => g.x !== h.x || g.y !== h.y);
      h.inventory = [];
      const take = (id) => { e.debugSpawnItem(id); return h.inventory.pop(); };
      const r = take('ring_might'), daggers = Array.from({ length: h.packSlots ?? 16 }, () => take('dagger')), lying = ['mace', 'scroll_upgrade'].map(take);
      r.rarity = 'epic';
      h.inventory = [r, ...daggers.slice(1)];
      for (const item of lying) f.groundItems.push({ x: h.x, y: h.y, item });
      e.events.emit({ type: 'state_updated' });
      return { id: r.id, level: r.level };
    });
    // the window loads on first use, after the page last drew: it still takes the focus
    await page.waitForSelector('[data-testid="swap-modal"]');
    await page.waitForFunction(() => Boolean(document.activeElement?.closest('[data-testid="swap-modal"]')), null, { timeout: 6000 });
    await page.locator('.spd-swap-finds [role="tab"]', { hasText: /Tempering/ }).click();
    await page.locator('[data-testid="swap-use-ground"]').click();
    await shot('2-read-off-floor');
    await page.locator(`[data-testid="swap-read-${ring.id}"]`).click();
    await page.waitForTimeout(300);
    const after = await engine((e, id) => ({ level: e.state.hero.inventory.find((i) => i.id === id).level, left: e.groundItemsHere().map((i) => i.templateId) }), ring.id);
    assert.deepEqual(after, { level: ring.level + 1, left: ['mace'] });

    passed('a scroll is read off the floor, and the window had the focus');

    // --- applying a scroll from the bag: the frame leaves the rarity colour on the slot
    await engine((e) => { e.state.hero.edgeOffer = undefined; e.getFloor().groundItems.length = 0; e.debugSpawnItem('scroll_upgrade'); e.events.emit({ type: 'state_updated' }); });
    await page.keyboard.press('i');
    await page.waitForSelector('.spd-inv-modal');
    const slot = page.locator(`[data-bag-id="${ring.id}"] .spd-card-visual`);
    const colour = () => slot.evaluate((n) => { const s = getComputedStyle(n); return { border: s.borderTopColor, foot: s.boxShadow, frame: s.outlineStyle }; });
    const plain = await colour();
    await engine((e) => { window.__scroll = e.state.hero.inventory.find((i) => i.templateId === 'scroll_upgrade').id; });
    await page.evaluate(() => document.querySelector(`[data-bag-id="${window.__scroll}"]`).dispatchEvent(new MouseEvent('dblclick', { bubbles: true })));
    await page.waitForSelector('.spd-upgrading');
    await shot('3-upgrade-colours');
    const aimed = await colour();
    assert.equal(aimed.frame, 'solid', 'what the scroll can take is framed');
    assert.deepEqual([aimed.border, aimed.foot], [plain.border, plain.foot], 'the frame hides the rarity colour');
    await page.keyboard.press('Escape');
    assert.deepEqual(errors, [], `page errors:\n${errors.join('\n')}`);

    passed('the frame leaves the rarity colour');

    // --- a new build replaced the files: the first window that needs one offers a reload
    if (process.env.SPD_BUNDLE) {
      const old = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
      await page.close(); // two dungeons at once are too much for a software renderer
      await old.addInitScript(() => localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', autoQuality: false })));
      await old.route(/torchworn-chunk-PromptHost/, (r) => r.fulfill({ status: 404, body: 'gone' }));
      await old.goto(process.env.SPD_BUNDLE);
      // the file is fetched early and quietly; the offer comes once a window needs it
      await passTitle(old, 60000);
      await old.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Skip introduction')?.click());
      await press(old, 'Descend without an offering');
      await old.waitForSelector('.spd-crash, [data-testid="fault-bar"]', { timeout: 60000 });
      const said = await old.locator('.spd-crash, [data-testid="fault-bar"]').first().textContent();
      assert.match(said, /updated while this page was open/);
      assert.ok(await old.getByRole('button', { name: 'Reload' }).count(), 'no way to reload');
      await old.screenshot({ path: path.join(OUT, '4-updated.png') });
      passed('a missing file offers a reload');
    }
    console.log(`ok; screenshots in ${OUT}`);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
