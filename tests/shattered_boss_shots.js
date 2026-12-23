// Look at every Torchworn guardian in the real game: enters each arena through the dev laboratory, forces an attack,
// and saves a picture of the wind-up, a later stage and the aftermath. Usage (own Vite on PORT, see docs/boss-encounters.md):
//   NODE_PATH=tests/node_modules node tests/shattered_boss_shots.js <out dir> [port=5199] [width=485] [height=900]
const { chromium } = require('playwright-core');
const [out, port = '5199', w = '485', h = '900'] = process.argv.slice(2);
const BOSSES = [
  ['mire_sovereign', 'tidal_slam'], ['razor_phantom', 'shuriken_fan'], ['ironclad_colossus', 'overdrive_slam'],
  ['sovereign_auric', 'royal_decree'], ['vaelor', 'open_gaze'],
];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto(`http://localhost:${port}/?testmap=1`);
  await page.waitForFunction(() => window.__spdDebug?.engine(), null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  const quiet = async () => {
    for (const label of ['No more tips', 'Got it', 'Skip']) {
      const b = page.getByRole('button', { name: label, exact: true });
      if (await b.count()) await b.first().click({ timeout: 800 }).catch(() => {});
    }
  };
  // the laboratory itself, once, then out of the way
  await page.locator('[data-testid=boss-lab-razor_phantom]').evaluate((b) => { b.closest('details').open = true; b.click(); });
  await page.waitForTimeout(1200);
  await page.locator('[data-testid=dev-boss-lab]').screenshot({ path: `${out}/${w}-lab.png` }).catch((e) => errors.push(String(e)));
  await page.evaluate(() => { let n = document.querySelector('[data-testid=dev-boss-lab]'); while (n && getComputedStyle(n).position === 'static') n = n.parentElement; n.style.display = 'none'; });
  const shot = (n) => page.screenshot({ path: `${out}/${w}-${n}.png` });
  for (const [i, [kind, move]] of BOSSES.entries()) {
    await page.evaluate(([depth]) => {
      const e = window.__spdDebug.engine();
      e.debugGodMode = true;
      e.debugVisitBoss(depth);
    }, [(i + 1) * 5, move]);
    // stand them both mid-arena and let the view catch up before asking for the attack
    await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      const b = e.getFloor().enemies.find((x) => x.isBoss);
      Object.assign(b, { x: 13, y: 12, recoveryTurns: 2 });
      Object.assign(e.state.hero, { x: 14, y: 15 });
      e.debugResync();
      e.waitTurn();
    });
    await page.waitForTimeout(3800);
    await quiet();
    const why = await page.evaluate(([, id]) => {
      const e = window.__spdDebug.engine();
      const f = e.getFloor();
      const b = f.enemies.find((x) => x.isBoss);
      const h = e.state.hero;
      b.windup = undefined; b.recoveryTurns = 0;
      for (const [dx, dy] of [[0, 2], [2, 0], [0, 1], [1, 1], [-2, 0]]) {
        h.x = b.x + dx; h.y = b.y + dy;
        e.debugResync();
        const r = e.debugBossAttack(id);
        if (r === null) return null;
      }
      return e.debugBossAttack(id);
    }, [(i + 1) * 5, move]);
    await page.waitForTimeout(1800);
    await shot(`${kind}-windup`);
    if (i % 2) { await page.evaluate(() => { const e = window.__spdDebug.engine(); while ((e.getFloor().enemies.find((x) => x.isBoss).windup?.turns ?? 1) > 1) e.waitTurn(); }); await page.waitForTimeout(700); await shot(`${kind}-last`); }
    const hud = await page.evaluate(() => document.querySelector('[data-testid=boss-hud]')?.innerText.replace(/\n/g, ' | '));
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.debugBossStage(3); e.waitTurn(); e.waitTurn(); });
    await page.waitForTimeout(3200);
    await shot(`${kind}-stage3`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(kind, 'attack:', why ?? 'ok', '| hud:', hud, '| overflow', over);
  }
  await page.evaluate(() => {
    const e = window.__spdDebug.engine();
    const b = e.getFloor().enemies.find((x) => x.isBoss);
    e.getFloor().enemies = [b];
    b.stageWard = undefined; b.bossPhase = 3; b.hp = 1;
    e.state.hero.x = b.x; e.state.hero.y = b.y + 1;
    e.debugResync();
    for (let i = 0; i < 20 && b.hp > 0; i++) e.moveOrAct(b.x - e.state.hero.x, b.y - e.state.hero.y);
  });
  await page.waitForTimeout(1500);
  await shot('aftermath');
  console.log('errors', errors.length, [...new Set(errors)].slice(0, 6));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
