// Torchworn reactive dungeon: every situation (situations.ts), then ice, a battered door and a firebrand, on one size of screen.
//   SPD_URL=http://localhost:5199/ node tests/shattered_reactive_shots.js outDir phone|desktop
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'torchworn-reactive');
const SIZE = process.argv[3] === 'desktop' ? 'desktop' : 'phone';
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.SPD_URL || 'http://localhost:5199/';
// one screen a run keeps it to about a minute on a machine that draws in software: SHOTS=flooded_hall,ice
const WANT = (process.env.SHOTS || '').split(',').filter(Boolean);
const IDS = ['flooded_hall', 'powder_store', 'overgrown_den', 'dead_sanctuary', 'choked_cellar'].filter((i) => !WANT.length || WANT.includes(i));
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext(SIZE === 'phone' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 } : { viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = [], bad = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // the frame guard catches a drawing error and only logs it, so the console counts too
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await page.goto(`${BASE}?seed=${process.env.SEED || 'REACT-SHOTS'}`);
  await page.waitForSelector('[data-spd-bag]', { timeout: 120000 });
  await passTitle(page);
  await page.getByText('Skip introduction', { exact: true }).click();
  await page.getByText('Descend without an offering', { exact: true }).click();
  await page.waitForTimeout(1500);
  const quiet = async () => {
    for (const label of ['No more tips', 'Got it', 'Skip']) {
      const b = page.getByRole('button', { name: label, exact: true });
      if (await b.count()) await b.first().click({ timeout: 1000 }).catch(() => {});
    }
  };
  // a new floor compiles its shaders on the first frames, which takes many seconds when drawn in software: wait for frames
  // drawn after the change, not for a time
  const frames = () => page.evaluate(() => { const r = window.__spdDebug.renderer(); return r ? r.renderer.info.render.frame : -1; });
  const drawn = async () => {
    const from = await frames(), t = Date.now();
    while (Date.now() - t < 45000 && (await frames()) < from + 40) await page.waitForTimeout(500);
    console.log('  frames', (await frames()) - from, 'in', Date.now() - t, 'ms');
  };
  const shot = async (n) => { await quiet(); await drawn(); await page.screenshot({ path: path.join(OUT, `${SIZE}-${n}.png`) }); };
  const found = {};
  if (WANT.join() !== 'ice') for (let d = 2; d < 25 && Object.keys(found).length < IDS.length; d++) {
    if (d % 5 === 0) continue;
    const id = await page.evaluate((depth) => { const e = window.__spdDebug.engine(); e.debugJumpFloor(depth); return e.getFloor().situation?.id; }, d);
    if (!id || found[id] || !IDS.includes(id)) continue;
    found[id] = d;
    const lines = await page.evaluate(() => {
      const e = window.__spdDebug.engine(), f = e.getFloor();
      e.debugFullHeal(); e.debugSetTorch(450); e.debugGoToRoom(f.situation.roomId); e.debugFullHeal();
      const spots = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => [f.situation.x + 2 * x, f.situation.y + 2 * y]);
      const s = spots.find(([x, y]) => [2, 3, 4].includes(f.tiles[y * f.width + x]?.type) && f.tiles[y * f.width + x].roomId === f.situation.roomId);
      if (s) { e.state.hero.x = s[0]; e.state.hero.y = s[1]; }
      if (f.depth > 9) f.enemies = []; // a level 1 hero lasts a turn down here
      // a still picture: everything asleep and held, so the room is what is seen
      for (const o of f.enemies) { o.aiState = 'sleeping'; o.moveCooldown = 99; o.attackCooldown = 99; }
      e.waitTurn(); e.debugFullHeal();
      window.__spdDebug.renderer()?.recenter(true);
      return e.state.log.slice(-40).map((l) => l.text);
    });
    console.log(id, 'floor', d, '|', lines.filter((l) => /water stands|Kegs|Grass has|sanctuary|yellow/.test(l)).join(' ') || 'NO LORE LINE');
    await shot(id);
  }
  console.log('found', JSON.stringify(found));
  if (WANT.length && !WANT.includes('ice')) { await browser.close(); console.log('page errors', errors.length, errors.slice(0, 3)); process.exit(errors.length ? 1 : 0); }
  const act = (fn) => page.evaluate(fn);
  // ice: a pool frozen, then about to give
  await act(() => {
    const e = window.__spdDebug.engine(); e.debugJumpFloor(2); e.debugClearEnemies(); e.debugFullHeal();
    const f = e.getFloor(), h = e.state.hero;
    for (let y = h.y - 3; y <= h.y + 3; y++) for (let x = h.x + 1; x <= h.x + 4; x++) { const c = f.tiles[y * f.width + x]; if (c && c.type === 2 && !(x === f.exit.x && y === f.exit.y)) { c.type = 43; c.ice = x > h.x + 2 ? 3 : 12; } }
    e.waitTurn(); window.__spdDebug.renderer()?.recenter(true);
  });
  await shot('ice');
  const res = await act(() => {
    const e = window.__spdDebug.engine(), f = e.getFloor();
    const i = f.tiles.findIndex((c) => c.type === 43 && c.visible);
    return i < 0 ? null : e.inspectTile(i % f.width, Math.floor(i / f.width));
  });
  if (!res || res.title !== 'Ice') bad.push(`ice tooltip: ${JSON.stringify(res)}`);
  await browser.close();
  console.log('page errors', errors.length, errors.slice(0, 3), 'bad', bad);
  process.exit(errors.length || bad.length ? 1 : 0);
})();
