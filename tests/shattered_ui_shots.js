// Torchworn UI overhaul: the same screens, same seed, one viewport per process (run the three in parallel).
//   ONLY=portrait GROUP=hud node tests/shattered_ui_shots.js outDir tag
//   ONLY: portrait | landscape | desktop | small.  GROUP: menu | hud | panels | shop | deep | end (each starts its own run)
// Also measures each screen: sideways overflow, controls cut off by the frame, and small touch targets.
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-ui');
const TAG = process.argv[3] || 'shot';
const BASE = process.env.SPD_URL || 'http://localhost:5183/';
fs.mkdirSync(OUT, { recursive: true });
const PROFILES = {
  portrait: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 },
  small: { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 },
  landscape: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 },
  desktop: { viewport: { width: 1280, height: 800 } },
};
const name = process.env.ONLY || 'desktop';
const GROUP = process.env.GROUP || 'hud';

/** What a player could not reach on the screen as it stands. */
const measure = () => {
  const root = document.querySelector('.spd-root').getBoundingClientRect();
  const touch = matchMedia('(pointer: coarse)').matches;
  const cut = [], tiny = [];
  for (const el of document.querySelectorAll('.spd-root button, .spd-root input, .spd-root select, .spd-root [role="button"], .spd-root [role="tab"]')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue;
    const label = (el.getAttribute('aria-label') || el.textContent || el.className).trim().slice(0, 30);
    if (r.left < root.left - 1 || r.right > root.right + 1) cut.push(`${label} ${Math.round(r.left)}..${Math.round(r.right)}`);
    if (touch && Math.min(r.width, r.height) < 32 && r.top >= 0 && r.bottom <= root.bottom) tiny.push(`${label} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  return { sideways: document.documentElement.scrollWidth - innerWidth, cut: cut.slice(0, 8), tiny: tiny.slice(0, 12) };
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], report = {};
  const ctx = await browser.newContext(PROFILES[name]);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = async (n) => {
    await page.waitForTimeout(250);
    report[n] = await page.evaluate(measure);
    await page.screenshot({ path: path.join(OUT, `${TAG}-${name}-${n}.png`) });
  };
  const close = async () => {
    for (let i = 0; i < 3 && (await page.locator('.spd-modal-backdrop').count()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); }
  };
  const step = async (n, fn) => {
    try { await fn(); await shot(n); } catch (e) { errors.push(`${n}: ${String(e.message).split('\n')[0]}`); await page.screenshot({ path: path.join(OUT, `${TAG}-${name}-${n}-FAILED.png`) }).catch(() => {}); }
  };
  const E = (fn, arg) => page.evaluate(fn, arg);
  // the same renderer everywhere, light enough for software rendering
  await page.addInitScript(() => { if (!localStorage.getItem('spd_prefs')) localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', autoQuality: false })); });
  await page.goto(`${BASE}?seed=UISHOTS-1&title=1`);
  await page.waitForSelector('[data-testid="title-screen"]', { timeout: 60000 }).catch(() => {});
  /** Into the dungeon by the shortest way, tips dismissed. */
  const enter = async () => {
    await E(() => localStorage.setItem('spd_tips_seen', '1'));
    await passTitle(page);
    await page.getByText('Skip introduction', { exact: true }).click();
    await page.getByText('Descend without an offering', { exact: true }).click();
    await page.locator('.descent-skip').click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(1500);
    for (const n of ['Skip', 'Got it']) await page.getByRole('button', { name: n, exact: true }).click({ timeout: 600 }).catch(() => {});
  };
  const fillBag = () => E(async () => {
    const { ITEM_TEMPLATES } = await import('/src/core/content.ts');
    const e = window.__spdDebug.engine(); const h = e.state.hero;
    const by = new Map();
    for (const it of Object.values(ITEM_TEMPLATES)) { const g = by.get(it.category) || []; if (g.length < 4) g.push(it.templateId); by.set(it.category, g); }
    for (const g of by.values()) for (const id of g) e.debugSpawnItem(id);
    for (let i = 0; i < 7; i++) e.debugSpawnItem('potion_healing');
    e.debugResync();
  });
  const groups = {
    async menu() {
      await step('01-title', async () => {});
      await step('02-newrun', async () => { await page.locator('[data-testid="title-new"]').click(); });
      await close();
      await passTitle(page);
      await step('03-threshold', async () => {});
      await page.getByText('Skip introduction', { exact: true }).click();
      await step('04-altar', async () => {});
      await page.getByText('Descend without an offering', { exact: true }).click();
      await page.waitForTimeout(400);
      await step('05-descent', async () => {});
    },
    async hud() {
      await enter();
      await step('06-hud', async () => { await page.waitForTimeout(1500); });
      await step('07-combat', async () => {
        await E(() => {
          const e = window.__spdDebug.engine(); const h = e.state.hero;
          e.debugClearEnemies();
          let n = 0; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [2, 0], [0, 2], [2, 1], [1, 2]]) if (n < 2 && e.debugSpawnEnemyAt(n ? 'gnoll' : 'rat', h.x + dx, h.y + dy)) n++;
          const f = e.getFloor().enemies.find((m) => Math.abs(m.x - h.x) <= 1 && Math.abs(m.y - h.y) <= 1); if (f) e.moveOrAct(f.x - h.x, f.y - h.y);
        });
        await page.waitForTimeout(450);
      });
      // hurt, burning, bleeding, poisoned, dark and frayed, all at once
      await step('08-distress', async () => {
        await E(() => {
          const e = window.__spdDebug.engine(); e.debugClearEnemies(); const h = e.state.hero;
          h.hp = 5; h.gold = 1234; h.level = 4; h.talentPoints = 2;
          h.statuses = [{ kind: 'bleeding', duration: 4, power: 2 }, { kind: 'poison', duration: 6, power: 1 }, { kind: 'burning', duration: 3, power: 1 }, { kind: 'slow', duration: 5, power: 1 }, { kind: 'haste', duration: 8, power: 1 }];
          e.debugSetTorch(0); e.debugSetSanity(18); e.debugResync();
        });
        await page.waitForTimeout(900);
      });
    },
    async panels() {
      await enter(); await fillBag();
      await step('09-bag', async () => { await page.locator('[data-spd-bag]').click(); });
      await step('10-bag-item', async () => { await page.locator('.spd-inv-grid [data-item-cat="weapon"], .spd-inv-grid .spd-item-card').first().click({ timeout: 4000 }); });
      await close();
      await step('11-hero', async () => { await E(() => { const e = window.__spdDebug.engine(); e.state.hero.talentPoints = 2; e.debugResync(); }); await page.locator('.spd-portrait').click(); });
      await close();
      await step('12-pause', async () => { for (let i = 0; i < 5 && !(await page.locator('[data-testid="pause-menu"]').count()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(350); } await page.waitForSelector('[data-testid="pause-menu"]', { timeout: 1000 }); });
      await step('13-settings', async () => { await page.locator('[data-testid="pause-menu"]').getByRole('button', { name: 'Settings' }).click(); });
      await close();
      await step('14-journal', async () => { await page.keyboard.press('j'); await page.waitForSelector('.spd-modal', { timeout: 3000 }); });
    },
    async shop() {
      await enter(); await fillBag();
      await step('15-shop', async () => {
        const ok = await E(() => {
          const e = window.__spdDebug.engine(); e.state.hero.gold = 260;
          for (let d = 2; d <= 14; d++) { e.debugJumpFloor(d); for (const r of e.getFloor().rooms) { e.debugGoToRoom(r.id); if (e.isInShop()) return d; } }
          return 0;
        });
        if (!ok) throw new Error('no shop found');
        await page.waitForTimeout(1200);
        await page.locator('[data-spd-shop]').dispatchEvent('click', {}, { timeout: 5000 });
      });
      await step('16-shop-sell', async () => { await page.locator('.spd-modal').getByRole('tab', { name: /^sell/i }).or(page.locator('.spd-modal').getByRole('button', { name: /^sell/i })).first().click({ timeout: 4000 }); });
    },
    async deep() {
      await enter();
      await step('17-floor9', async () => { await E(() => { window.__spdDebug.engine().debugJumpFloor(9); }); await page.waitForTimeout(2500); });
      await step('18-lava', async () => { await E(() => { window.__spdDebug.engine().debugJumpFloor(22); }); await page.waitForTimeout(2500); });
      await step('19-boss', async () => { await E(() => { window.__spdDebug.engine().debugVisitBoss(10); }); await page.waitForTimeout(4500); });
    },
    async end() {
      await enter();
await step('20-levelup', async () => { await E(() => { const e = window.__spdDebug.engine(); e.state.hero.level = 2; e.state.hero.talentPoints = 1; e.state.hero.pendingLevelUpChoices = e.generateLevelUpChoices(); e.debugResync(); }); await page.waitForSelector('.spd-levelup-modal', { timeout: 4000 }); });
      await E(() => { const e = window.__spdDebug.engine(); e.state.hero.pendingLevelUpChoices = []; e.debugResync(); });
      await step('21-death', async () => { await E(() => window.__spdDebug.engine().debugDie('a rat')); await page.waitForTimeout(1500); });
      await step('22-summary', async () => { for (let i = 0; i < 8 && !(await page.locator('.spd-run-summary').count()); i++) { await page.mouse.click(200, 200); await page.waitForTimeout(700); } });
    },
  };
  await groups[GROUP]();
  await browser.close();
  fs.writeFileSync(path.join(OUT, `${TAG}-${name}-${GROUP}.json`), JSON.stringify(report, null, 1));
  for (const [k, r] of Object.entries(report)) if (r.sideways > 0 || r.cut.length || r.tiny.length) console.log(name, k, JSON.stringify(r));
  console.log(name, GROUP, 'errors:', errors.length ? '\n  ' + errors.join('\n  ') : 'none');
})().catch((e) => { console.error(e); process.exit(1); });
