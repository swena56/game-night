// Torchworn discoveries: every strange room, veiled thing and new scene, one sign and one echo of each kind, and the
// journal, on fixed seeds (phone portrait). Fails on a page error or when something is not where the seed puts it.
//   SPD_URL=http://localhost:5199/ node tests/shattered_discovery_shots.js outDir [filter]
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-discovery');
const ONLY = new RegExp(process.argv[3] || '.');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5199/';
// [what, depth] by run seed
const PLAN = {
  'DISC-SHOTS-1': [['strange:wick_shrine', 4], ['veiled:door', 4], ['strange:sealed_grave', 6], ['veiled:peddler', 6], ['strange:black_hearth', 11], ['strange:singing_stone', 14], ['strange:peddlers_rest', 17], ['strange:unlit_library', 22]],
  'DISC-SHOTS-2': [['veiled:shrine', 12], ['strange:glass_flame', 17], ['story:vigil_of_lamps', 17], ['story:wax_hoard', 23]],
  'DISC-SHOTS-3': [['story:opened_graves', 7], ['strange:tenth_camp', 19], ['story:cold_ring', 24]],
  'DISC-SHOTS-8': [['story:shield_wall', 17]],
  'DISC-SHOTS-10': [['strange:choir_circle', 14], ['story:scraped_faces', 16]],
  'DISC-SHOTS-13': [['story:last_light', 23]],
  'DISC-SHOTS-14': [['story:sluice_engine', 3]],
  'DISC-SHOTS-15': [['story:drowned_watch', 2]],
  'DISC-SHOTS-29': [['strange:eternal_flame', 7]],
};
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], missing = [];
  for (const [seed, list] of Object.entries(PLAN)) {
    const todo = list.filter(([k]) => ONLY.test(k));
    if (!todo.length) continue;
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${BASE}?seed=${seed}`);
    await page.waitForSelector('[data-spd-bag]', { timeout: 120000 });
    await passTitle(page);
    await page.getByText('Skip introduction', { exact: true }).click();
    await page.getByText('Descend without an offering', { exact: true }).click();
    await page.waitForTimeout(1500);
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${n.replace(':', '-')}.png`) });
    const quiet = async () => {
      for (const label of ['No more tips', 'Got it', 'Skip']) {
        const b = page.getByRole('button', { name: label, exact: true });
        if (await b.count()) await b.first().click({ timeout: 1000 }).catch(() => {});
      }
    };
    for (const [what, depth] of todo) {
      const ok = await page.evaluate(([w, d]) => {
        const e = window.__spdDebug.engine();
        if (e.state.currentDepth !== d) e.debugJumpFloor(d);
        e.debugClearEnemies();
        e.debugFullHeal();
        e.debugSetTorch(450);
        const f = e.getFloor(), [kind, id] = w.split(':');
        const at = kind === 'strange' ? f.strange : kind === 'veiled' ? f.veiled : (f.stories || []).find((s) => s.id === id);
        if (!at || (at.id || at.kind) !== id) return false;
        e.debugGoToRoom(at.roomId);
        if (kind !== 'story') {
          const h = e.state.hero, spots = kind === 'veiled' ? [[at.fx, at.fy]] : [[at.x + 1, at.y + 1], [at.x + 1, at.y], [at.x, at.y + 1], [at.x - 1, at.y], [at.x, at.y - 1]];
          const free = spots.find(([x, y]) => f.tiles[y * f.width + x].type === f.tiles[h.y * f.width + h.x].type) || spots[0];
          h.x = free[0]; h.y = free[1];
          e.debugSetSanity(kind === 'veiled' ? 45 : 90);
        }
        e.waitTurn();
        window.__spdDebug.renderer()?.recenter(true);
        return true;
      }, [what, depth]);
      if (!ok) { missing.push(what); continue; }
      await quiet();
      await page.waitForTimeout(2200);
      await shot(what);
      if (!what.startsWith('story')) {
        await page.evaluate((w) => {
          const e = window.__spdDebug.engine(), f = e.getFloor(), h = e.state.hero, at = w.startsWith('strange') ? f.strange : f.veiled;
          e.state.hero.gold = 900;
          e.moveOrAct(Math.sign(at.x - h.x), Math.sign(at.y - h.y));
        }, what);
        await page.waitForTimeout(500);
        await quiet();
        await shot(`${what}-offer`);
        // nobody should be asked to accept a price they can't see
        if (await page.evaluate(() => { const l = [...document.querySelectorAll('.spd-log-line')].find((x) => /Bump again/.test(x.textContent)); return !l || l.scrollWidth > l.clientWidth + 1; })) missing.push(`${what}: offer cut off`);
        await page.evaluate((w) => {
          const e = window.__spdDebug.engine(), f = e.getFloor(), h = e.state.hero, at = w.startsWith('strange') ? f.strange : f.veiled;
          e.moveOrAct(Math.sign(at.x - h.x), Math.sign(at.y - h.y));
        }, what);
        await page.waitForTimeout(1500);
        await shot(`${what}-after`);
      }
      console.log(seed, depth, what);
    }
    // on the first seed: one sign of every kind (a stain, then read), and an echo caught in the act
    if (seed === 'DISC-SHOTS-1' && ONLY.test('extras')) {
      await page.evaluate(() => {
        const e = window.__spdDebug.engine(), f = e.getFloor(), h = e.state.hero;
        e.debugGoToRoom(f.rooms.filter((r) => r.kind === 'standard').sort((a, b) => b.w * b.h - a.w * a.h)[0].id);
        e.debugClearEnemies();
        const ids = ['sign_choir_rest', 'sign_ash_names', 'sign_tenth', 'sign_physician_plea', 'sign_gilt_face'];
        f.signs = ids.map((id, i) => ({ id, x: h.x - 2 + i, y: h.y - 1, gift: 'calm', read: i % 2 === 1 }));
        f.echoes = [{ id: 'echo_coronation', roomId: f.tiles[h.y * f.width + h.x].roomId, x: h.x, y: h.y }];
        e.debugSetSanity(45);
        e.waitTurn();
        window.__spdDebug.renderer()?.recenter(true);
      });
      await quiet();
      await page.waitForTimeout(1300);
      await shot('extras-echo');
      await page.waitForTimeout(5000);
      await shot('extras-signs');
      await page.keyboard.press('j');
      await page.waitForTimeout(700);
      const tab = page.getByRole('button', { name: /^World/ });
      if (await tab.count()) await tab.first().click();
      await page.waitForTimeout(300);
      await shot('extras-journal-mysteries');
      const h = page.getByRole('tab', { name: /^Rituals/ });
      if (await h.count()) { await h.click(); await page.waitForTimeout(300); await shot('extras-journal-topic'); } else missing.push('journal topics');
    }
    await ctx.close();
  }
  await browser.close();
  console.log('missing', missing.length ? missing : 'none', '| page errors', errors.length ? errors : 'none');
  if (missing.length || errors.length) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
