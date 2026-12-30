// The backpack with many things in it, by touch and by keyboard. Run against the Vite dev server (npm run dev):
//   SPD_URL=http://localhost:5173/ CHROMIUM=/usr/bin/chromium node tests/torchworn_bag_browser.js [phone|small|landscape|desktop] [shotDir]
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { lit } = require('./torchworn_title');

const PROFILES = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  small: { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true },
  landscape: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1280, height: 800 } },
};
const profile = process.argv[2] || 'phone';
const shots = process.argv[3];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  try {
    const page = await (await browser.newContext(PROFILES[profile])).newPage();
    page.setDefaultTimeout(40000); // software rendering is slow to start
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    await page.addInitScript(() => {
      localStorage.setItem('spd_tips_seen', '1');
      localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', autoQuality: false, contextTips: false }));
    });
    await page.goto(`${process.env.SPD_URL || 'http://localhost:5173/'}?seed=BAG-MANY&title=1`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 60000 });
    // pressed in the page: while the first scene builds, a slow machine never holds still long enough for a real click
    const press = async (find) => {
      await page.waitForFunction(find);
      await page.evaluate(`(${find})().click()`);
    };
    await press(() => document.querySelector('[data-testid="title-begin"]'));
    await press(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Skip introduction'));
    await press(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Descend without an offering')));
    await lit(page);
    await page.waitForSelector('.descent-skip', { timeout: 5000 }).catch(() => {}); // it comes a moment after the altar has gone
    await page.evaluate(() => document.querySelector('.descent-skip')?.click());
    await page.waitForSelector('.descent', { state: 'detached' });
    await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      e.debugClearEnemies();
      for (const id of ['dagger', 'dagger', 'dagger', 'longsword', 'greatsword', 'leather_armor', 'mail_armor', 'ring_might', 'ring_haste', 'potion_healing', 'potion_strength', 'scroll_upgrade', 'scroll_identify', 'oil_flask', 'seed_sungrass', 'iron_key']) e.debugSpawnItem(id);
      e.debugResync();
    });
    page.setDefaultTimeout(8000);
    const state = () => page.evaluate(() => {
      const e = window.__spdDebug.engine(); const h = e.state.hero;
      return { gold: h.gold, ids: h.inventory.map((i) => i.id), daggers: h.inventory.filter((i) => i.templateId === 'dagger').length, floor: e.groundItemsHere().map((i) => i.templateId), locked: h.inventory.filter((i) => i.locked).length, weapon: h.equipment.weapon?.templateId };
    });
    const shot = async (n) => {
      if (shots) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(shots, `bag-${profile}-${n}.png`) }); }
      const wide = await page.evaluate(() => {
        const box = document.querySelector('.spd-inv-modal').getBoundingClientRect();
        return [...document.querySelectorAll('.spd-inv-results button, .spd-picks button, .spd-ground-banner button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.left < box.left || r.right > box.right); }).map((b) => b.textContent);
      });
      assert.deepEqual(wide, [], `${n}: buttons past the edge`);
    };
    const card = (name) => page.locator('.spd-inv-grid .spd-item-card').filter({ hasText: name }).first();
    /** The side of the bag a phone shows; a big screen shows both and has no tabs. */
    const side = async (which) => { const t = page.locator(`[data-testid=bag-tab-${which}]`); if (await t.isVisible()) await t.click(); };
    const supply = (name) => page.locator('.spd-pouch .spd-item-card').filter({ hasText: name }).first();
    const visibleSheet = () => page.locator('.spd-inv-right.spd-sheet-open').isVisible();
    const narrow = profile === 'phone' || profile === 'small';

    await page.locator('[data-spd-bag]').click();
    await page.waitForSelector('.spd-inv-modal');
    await shot('1-open');

    // two taps clear the junk, and only the junk
    const start = await state();
    assert.equal(start.daggers, 3);
    await page.locator('[data-testid=bag-tidy]').click();
    await shot('2-tidy');
    await page.locator('[data-testid=picks-salvage]').click();
    const tidied = await state();
    assert.equal(tidied.daggers, 0, 'the daggers are gone');
    assert.ok(tidied.gold > start.gold, 'they paid');
    assert.equal(await page.locator('[data-testid=picks-bar]').count(), 0, 'picking is over');
    assert.ok(await card('Greatsword').isVisible(), 'the whole pack is back on show');

    // something worth keeping among the picks asks first; Keep them keeps them
    await page.locator('[data-testid=bag-select]').click();
    const room = await page.evaluate(() => {
      const left = document.querySelector('.spd-inv-left'); // on a phone held sideways the whole column scrolls
      const top = (left.scrollHeight > left.clientHeight + 1 ? left : document.querySelector('.spd-inv-grid-scroll')).getBoundingClientRect().top;
      return document.querySelector('.spd-picks').getBoundingClientRect().top - top;
    });
    assert.ok(room > 100, `the list keeps ${Math.round(room)}px while picking`);
    await card('Greatsword').click();
    await side('supplies');
    await supply('Healing').click();
    await side('gear');
    await page.locator('[data-testid=picks-salvage]').dblclick(); // a double tap must not answer its own question
    await page.locator('[data-testid=picks-ask]').waitFor();
    await shot('3-ask');
    assert.equal((await state()).ids.length, tidied.ids.length, 'nothing went before the answer');
    await page.getByRole('button', { name: 'Keep them' }).click();
    await page.getByRole('button', { name: 'Protect', exact: true }).click();
    assert.equal((await state()).locked, 2, 'both protected at once');
    assert.ok(await page.locator('[data-testid=picks-salvage]').isDisabled(), 'protected items cannot be salvaged');
    await page.getByRole('button', { name: 'Unprotect', exact: true }).click();
    assert.equal((await state()).locked, 0);
    await page.locator('[data-testid=picks-done]').click();

    // a drop goes back to the list, and the thing dropped can be taken again
    await card('Greatsword').click();
    if (narrow) assert.ok(await visibleSheet());
    await page.locator('.spd-inspector').getByRole('button', { name: 'Drop', exact: true }).click();
    assert.ok(!(await visibleSheet()), 'the sheet closes on what is gone');
    assert.deepEqual((await state()).floor, ['greatsword']);
    await shot('4-dropped');
    await page.locator('[data-testid=bag-take]').click();
    assert.deepEqual((await state()).floor, []);

    // holding an item down (or a right click) starts picking with it
    await card('Greatsword').click({ button: 'right' });
    assert.match(await page.locator('[data-testid=picks-bar]').innerText(), /1 picked/);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[data-testid=picks-bar]').count(), 0, 'Escape ends picking first');
    assert.ok(await page.locator('.spd-inv-modal').isVisible(), 'and leaves the bag open');

    if (profile === 'desktop') {
      const focused = () => page.evaluate(() => document.activeElement.getAttribute('aria-label'));
      await card('Longsword').click();
      const at = await focused();
      await page.keyboard.press('ArrowRight');
      assert.notEqual(await focused(), at, 'the arrows move');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await focused(), at, 'and move back');
      await page.keyboard.press('l');
      assert.equal((await state()).locked, 1);
      await page.keyboard.press('l');
      const ring = await page.evaluate(() => window.__spdDebug.engine().state.hero.inventory.find((i) => i.templateId === 'ring_haste').id);
      await page.locator(`[data-bag-id="${ring}"]`).click();
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.hero.equipment.ring?.id), ring, 'Enter puts it on');
      await card('Longsword').click();
      const n = (await state()).ids.length;
      await page.keyboard.press('x');
      assert.equal((await state()).ids.length, n, 'X asks');
      await page.keyboard.press('x');
      assert.equal((await state()).ids.length, n - 1, 'X again salvages');
      await page.keyboard.press('d');
      assert.equal((await state()).ids.length, n - 1, 'D, a walking key, drops nothing');
      await page.keyboard.press('i');
      assert.equal(await page.locator('.spd-inv-modal').count(), 0, 'I closes the bag it opened');
    }
    assert.deepEqual(errors, []);
    console.log(`bag ${profile}: ok`);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(profile, e); process.exitCode = 1; });
