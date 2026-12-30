// Torchworn staged bosses in a real browser: each region boss reaches stages II and III, wards itself, and can be freed of it.
//   SPD_URL=http://localhost:5191/ node tests/torchworn_boss_stages_browser.js [outDir]
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const { passTitle, lit } = require('./torchworn_title');

const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-bosses');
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
    page.setDefaultTimeout(15000);
    await page.goto(`${BASE}?seed=BOSSES`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 90000 });
    await passTitle(page);
    await page.getByText('Skip introduction', { exact: true }).click();
    await page.getByText('Descend without an offering', { exact: true }).click();
    await lit(page);
    await page.waitForTimeout(500);
    const skip = page.locator('.descent-skip');
    if (await skip.count()) await skip.click().catch(() => {});

    for (const depth of [5, 10, 15, 20, 25]) {
      const name = await page.evaluate((d) => {
        const e = window.__spdDebug.engine();
        e.debugJumpFloor(d);
        const f = e.getFloor();
        const h = e.state.hero;
        const boss = f.enemies.find((x) => x.isBoss);
        f.enemies = [boss];
        h.hp = h.maxHp = 99999;
        const spots = [];
        f.tiles.forEach((t, i) => { const x = i % f.width, y = Math.floor(i / f.width), r = Math.max(Math.abs(x - boss.x), Math.abs(y - boss.y)); if (t.type === 2 && t.roomId === f.tiles[boss.y * f.width + boss.x].roomId && r === 3) spots.push([x, y]); });
        [h.x, h.y] = spots[0];
        boss.aiState = 'hunting';
        boss.alerted = true;
        e.waitTurn();
        return boss.name;
      }, depth);
      for (const stage of [2, 3]) {
        const s = await page.evaluate((st) => {
          const e = window.__spdDebug.engine();
          const boss = e.getFloor().enemies.find((x) => x.isBoss);
          boss.recoveryTurns = 0;
          e.applyDamageToEnemy(boss, 999999, 'test', false);
          const atLine = boss.hp > 0;
          for (let i = 0; i < 4 && (boss.bossPhase ?? 1) < st; i++) e.waitTurn();
          const hp = boss.hp;
          e.applyDamageToEnemy(boss, 999999, 'test', false);
          return { atLine, phase: boss.bossPhase, ward: Boolean(boss.stageWard), unhurt: boss.hp === hp };
        }, stage);
        assert.deepEqual(s, { atLine: true, phase: stage, ward: true, unhurt: true }, `${name}, stage ${stage}`);
        await page.locator('.spd-boss-bar-goal').waitFor();
        const bar = (await page.locator('.spd-boss-bar-wrap').innerText()).replace(/\s+/g, ' ');
        assert.match(bar, new RegExp(`Stage ${stage === 2 ? 'II' : 'III'}\\b.*Warded.*Destroy \\d`));
        for (const label of ['Later', 'No more tips']) {
          const b = page.getByRole('button', { name: label, exact: true });
          if (await b.count()) await b.first().click();
        }
        await page.locator('.spd-boss-intro-line').waitFor({ state: 'detached' }); // the title card has gone
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(OUT, `f${depth}-s${stage}.png`) });
        // take away what holds the ward up, as a player would
        const freed = await page.evaluate(() => {
          const e = window.__spdDebug.engine();
          const f = e.getFloor();
          const boss = f.enemies.find((x) => x.isBoss);
          for (const src of f.enemies.filter((x) => x.wardFor)) e.applyDamageToEnemy(src, 999999, 'test', false);
          for (const t of f.tiles) if (t.type === 27) t.type = 26; // the Colossus: pylons out
          for (let i = 0; i < 3 && boss.stageWard; i++) e.waitTurn();
          return !boss.stageWard;
        });
        assert.ok(freed, `${name}: the ward breaks`);
        console.log(bar);
      }
      const dead = await page.evaluate(() => {
        const e = window.__spdDebug.engine();
        const boss = e.getFloor().enemies.find((x) => x.isBoss);
        e.applyDamageToEnemy(boss, 999999, 'test', false);
        return !e.getFloor().enemies.includes(boss) && !e.getFloor().enemies.some((x) => x.wardFor);
      });
      assert.ok(dead, `${name} dies in stage III and leaves nothing behind`);
      await page.evaluate(() => { const h = window.__spdDebug.engine().state.hero; h.relicOffer = undefined; h.edgeOffer = undefined; });
    }
    assert.deepEqual(errors, []);
    console.log('ALL PASSED', OUT);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
