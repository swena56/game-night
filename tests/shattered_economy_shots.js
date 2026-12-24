// Torchworn economy: every merchant's figure and screen, the filters, the confirmations and the sale tools, at phone
// and desktop size. Fails on a page error or when a check does not hold.
//   SPD_URL=http://localhost:5201/ node tests/shattered_economy_shots.js outDir [phone|desktop] [keepers|trade]
// Needs the dev server (vite), because it opens other merchants through the game's own modules.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-economy');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5201/';
const SIZES = [['phone', { width: 390, height: 844 }, true], ['desktop', { width: 1280, height: 800 }, false]].filter(([n]) => !process.argv[3] || n === process.argv[3]);
process.on('unhandledRejection', (e) => { console.error(String(e.message).replace(/\u001b\[\d+m/g, '').slice(0, 900), e.stack.split('\n').filter((l) => l.includes('economy_shots')).join('')); process.exit(1); });
if (!SIZES.length) { console.error(`unknown size: ${process.argv[3]}`); process.exit(2); }
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const bad = [];
  const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) bad.push(what); };
  for (const [name, viewport, isMobile] of SIZES) {
    const ctx = await browser.newContext({ viewport, isMobile, hasTouch: isMobile, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    page.on('pageerror', (e) => bad.push(`page error: ${e.message}`));
    await page.goto(`${BASE}?testmap=1&seed=ECONOMY`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 120000 });
    await passTitle(page);
    const quiet = async () => {
      for (const label of ['Skip introduction', 'Descend without an offering', 'No more tips', 'Got it', 'Skip']) {
        const b = page.getByText(label, { exact: true });
        if (await b.count()) await b.first().click({ timeout: 1000 }).catch(() => {});
      }
    };
    await page.waitForTimeout(1500);
    await quiet();
    await quiet();
    await page.locator('[data-testid="test-map-panel"] button').first().click(); // fold the dev panel: it lies over the Shop button
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${name}-${n}.png`) });
    const fits = async (what) => {
      const over = await page.evaluate(() => { const w = document.querySelector('.spd-mk'); return Math.max(w.scrollWidth - w.clientWidth, w.getBoundingClientRect().right - innerWidth); });
      check(over <= 1, `${name}: ${what} fits the width (${over})`);
    };
    const keep = (kind) => page.evaluate(async (k) => {
      const { openShop } = await import('/src/core/merchantStock.ts');
      const e = window.__spdDebug.engine(), h = e.state.hero, f = e.getFloor();
      const room = f.rooms.find((r) => r.kind === 'shop');
      openShop(f, room, 77, k, false);
      f.depth = 12;
      const free = [];
      for (let y = room.y + 1; y < room.y + room.h - 1; y++) for (let x = room.x + 1; x < room.x + room.w - 1; x++) if (!f.shopItems.some((s) => s.x === x && s.y === y)) free.push([x, y]);
      [h.x, h.y] = free[0];
      h.gold = 900;
      h.hp = Math.ceil(h.maxHp / 2);
      e.debugClearEnemies();
      e.setTorchStance(k === 'lampless' ? 'low' : 'bright');
      e.waitTurn();
      return e.isInShop();
    }, kind);
    const openTab = (t) => page.locator(`[data-tab="${t}"]`).click();
    const part = process.argv[4];
    if (part !== 'trade') for (const kind of ['quartermaster', 'armorer', 'alchemist', 'arcanist', 'curio', 'peddler', 'archivist', 'lampless']) {
      check(await keep(kind), `${name}: in the ${kind}'s shop`);
      await page.waitForTimeout(700);
      await quiet();
      await shot(`${kind}-room`);
      await page.locator('[data-spd-shop]').click();
      await page.waitForSelector('.spd-mk');
      await openTab('services');
      await fits(`${kind} services`);
      const n = await page.locator('.spd-mk-service').count();
      check(n >= 3, `${name}: ${kind} shows ${n} services`);
      await shot(`${kind}-services`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
    }
    if (part === 'keepers') { await ctx.close(); continue; }
    await keep('lampless');
    await page.waitForTimeout(500);
    await quiet();
    // the Lampless: a price in sanity is asked about, can be refused, and is what the button said
    await page.locator('[data-spd-shop]').click();
    await openTab('services');
    const mind = () => page.evaluate(() => window.__spdDebug.engine().state.hero.sanity ?? 100);
    const before = await mind();
    await page.getByRole('button', { name: /What it has seen for 25 sanity/ }).click();
    await page.waitForSelector('.spd-mk-confirm-card');
    await shot('confirm-sanity');
    await page.keyboard.press('Escape');
    check((await page.locator('.spd-mk-confirm-card').count()) === 0 && (await page.locator('.spd-mk').count()) === 1, `${name}: Escape closes the question and not the shop`);
    check((await mind()) === before, `${name}: refusing costs nothing`);
    await page.getByRole('button', { name: /What it has seen for 25 sanity/ }).click();
    await page.locator('.spd-mk-confirm-row .spd-btn-accent').click();
    check((await mind()) === before - 25, `${name}: agreeing costs exactly 25`);
    await page.keyboard.press('Escape');
    // wares and selling
    await keep('armorer');
    await page.evaluate(() => {
      const e = window.__spdDebug.engine(), h = e.state.hero;
      for (const [tpl, id, rarity] of [['dagger', 'e_d1', 'common'], ['dagger', 'e_d2', 'common'], ['cloth_armor', 'e_c', 'common'], ['longsword', 'e_l', 'legendary'], ['mace', 'e_m', 'uncommon']]) {
        e.debugSpawnItem(tpl, 1);
        const it = h.inventory[h.inventory.length - 1];
        Object.assign(it, { id, rarity, identified: true, level: 0, affixes: undefined });
      }
    });
    await page.waitForTimeout(300);
    await page.addStyleTag({ content: '[data-testid="test-map-panel"] { display: none; }' }); // the dev panel floats over windows
    await page.locator('[data-spd-shop]').click();
    await fits('wares');
    await shot('wares');
    const all = await page.locator('.spd-mk-ware').count();
    await page.locator('.spd-mk-chips .spd-chip-btn', { hasText: 'Gear' }).click();
    const gear = await page.locator('.spd-mk-ware').count();
    check(gear > 0 && gear < all, `${name}: the Gear filter narrows ${all} wares to ${gear}`);
    await openTab('sell');
    await fits('sell');
    await shot('sell');
    const clash = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('.spd-sell-row')], out = [], list = document.querySelector('.spd-sell-list');
      if (list.scrollWidth > list.clientWidth + 1) out.push('rows are wider than the list');
      rows.forEach((r, i) => {
        const b = r.getBoundingClientRect(), next = rows[i + 1]?.getBoundingClientRect();
        if (next && next.top < b.bottom - 1) out.push(`row ${i} runs into the next`);
        for (const k of r.querySelectorAll('span, button')) {
          const c = k.getBoundingClientRect();
          if (c.height && (c.bottom > b.bottom + 1 || c.top < b.top - 1 || c.right > b.right + 1)) out.push(`row ${i}: ${k.className} sticks out`);
        }
      });
      return out;
    });
    check(!clash.length, `${name}: sell rows stay apart (${clash.slice(0, 3).join('; ')})`);
    const row = (id) => page.evaluate((i) => window.__spdDebug.engine().state.hero.inventory.find((x) => x.id === i), id);
    await page.getByRole('button', { name: /^Mark .*Mace.* for sale later$/i }).first().click();
    check((await row('e_m'))?.junk === true, `${name}: a piece is marked for later`);
    await page.getByRole('button', { name: /^Sell .*(Longsword).* for \d+ gold$/i }).first().click();
    await page.waitForSelector('.spd-mk-confirm-card');
    await shot('confirm-sale');
    check(Boolean(await row('e_l')), `${name}: a Legendary is asked about first`);
    await page.locator('.spd-mk-confirm-row .spd-btn').first().click();
    check(Boolean(await row('e_l')), `${name}: Cancel keeps it`);
    const gold = () => page.evaluate(() => window.__spdDebug.engine().state.hero.gold);
    const had = await gold();
    await page.locator('.spd-sell-tools .spd-btn-accent').click();
    // the marked mace might be better than the sword in hand: the sale names it and asks once
    await page.waitForSelector('.spd-mk-confirm-card');
    check(/Mace.* may be better/.test(await page.locator('.spd-mk-confirm-card').innerText()), `${name}: a bulk sale names the piece that may be better`);
    check(Boolean(await row('e_m')), `${name}: nothing is sold before the answer`);
    await page.locator('.spd-mk-confirm-row .spd-btn-accent').click();
    await page.waitForTimeout(300);
    check((await gold()) > had && !(await row('e_m')) && Boolean(await row('e_l')), `${name}: Sell all junk takes the junk only`);
    await page.getByRole('button', { name: /Undo/ }).click();
    await page.waitForTimeout(300);
    check((await gold()) === had && Boolean(await row('e_m')), `${name}: Undo gives it all back`);
    const small = await page.evaluate(() => [...document.querySelectorAll('.spd-mk button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 32).map((b) => b.textContent));
    check(!small.length, `${name}: no tiny buttons (${small.join('|')})`);
    await ctx.close();
  }
  await browser.close();
  if (bad.length) { console.error(`\n${bad.length} failed:\n${bad.join('\n')}`); process.exit(1); }
})();
