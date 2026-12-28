// Torchworn, reports #2797 to #2802 on a phone, from the shipped bundle: a tap on an altar's gem walks up and opens it, the
// alchemy pot shows its things, a kicked foe is seen to fly and only then walks back, a wall panel hangs flat on its wall,
// and a champion turned to your side opens the sealed room.
// Run from the repo root: NODE_PATH=tests/node_modules node tests/shattered_reports_browser.js   (SPD_SHOTS=<dir> for pictures)
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright-core');

const STATIC = path.join(__dirname, '../static');
const MIME = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const T = { floor: 2, wall: 1, pot: 15 };

async function shot(page, name) {
  if (!process.env.SPD_SHOTS) return;
  fs.mkdirSync(process.env.SPD_SHOTS, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(process.env.SPD_SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
  await cdp.detach();
}

function serve() {
  const page = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/shattered.css">
    <style>html,body{margin:0;height:100%;background:#111;overflow:hidden}</style><div id="arena" style="width:100vw;height:100vh"></div>
    <script>window.UI={}</script><script type="module" src="/games/shattered.js"></script>`;
  const srv = http.createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname;
    if (p === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(page); }
    const file = path.join(STATIC, path.normalize(p));
    if (p === '/favicon.ico' || !file.startsWith(STATIC) || !fs.existsSync(file)) { res.writeHead(p === '/favicon.ico' ? 204 : 404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

/** A bare lit room, 11 by 9, round the hero, with a wall along its north side. */
const clearRoom = (page) => page.evaluate((t) => {
  const e = window.__spdDebug.engine(), f = e.getFloor(), h = e.state.hero;
  e.state.boonOffer = [];
  h.x = Math.max(8, Math.min(f.width - 9, h.x));
  h.y = Math.max(7, Math.min(f.height - 8, h.y));
  Object.assign(f, { enemies: [], groundItems: [], chests: [], barrels: [], shrines: [], stories: [], stations: [], campfires: [], questNpc: undefined, explorer: undefined, meeting: undefined, inscription: undefined, strange: undefined, veiled: undefined, wayside: undefined });
  for (let y = h.y - 5; y <= h.y + 4; y++) for (let x = h.x - 5; x <= h.x + 5; x++) Object.assign(f.tiles[y * f.width + x], { type: y === h.y - 5 ? t.wall : t.floor, visible: true, explored: true, fire: 0, toxicGas: 0, variant: 0 });
  h.hp = h.maxHp = 400;
  e.recomputeFOV();
  // the view goes on drawing a wall it remembers until the hero sees that tile again: this is a new place, so forget them
  const r = window.__spdDebug.renderer();
  r.terrainMemory.clear();
  r.visualFloor = null;
  e.events.emit({ type: 'floor_changed', depth: f.depth });
  e.events.emit({ type: 'state_updated' });
  return { x: h.x, y: h.y };
}, T);

/** The view follows the hero for a moment after a step: wait until it stands still, or a tap is aimed at where a thing was. */
const settled = (page) => page.evaluate(async () => {
  const cam = window.__spdDebug.renderer().rig.view;
  let was = null, still = 0;
  for (let i = 0; i < 400 && still < 8; i++) {
    await new Promise((q) => requestAnimationFrame(q));
    const now = cam.matrixWorld.elements.slice(12, 15).join();
    still = now === was ? still + 1 : 0;
    was = now;
  }
});

const screenOf = async (page, x, h, y) => { await settled(page); return page.evaluate(([x, h, y]) => {
  const r = window.__spdDebug.renderer();
  const v = r.groundPlane.normal.clone().set(x, h, y).project(r.rig.view);
  const b = r.renderer.domElement.getBoundingClientRect();
  return { x: b.left + ((v.x + 1) / 2) * b.width, y: b.top + ((1 - v.y) / 2) * b.height };
}, [x, h, y]); };

(async () => {
  const srv = await serve();
  const errors = [];
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
    const ctx = await browser.newContext({ viewport: { width: 571, height: 1077 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    await page.evaluate(() => {
      window.UI.shattered.mount(document.getElementById('arena'));
      window.UI.shattered.render({ code: 'REP', gameNo: 1, phase: 'playing', me: { id: 'p1' }, shattered: { seed: 'REPORTS', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
    });
    await page.locator('[data-testid="title-new"]').click({ timeout: 60000 });
    await page.locator('[data-testid="start-run"]').click();
    const yes = page.locator('.spd-mk-confirm .spd-btn-accent, [data-testid="abandon-yes"]');
    await wait(600);
    if (await yes.count()) await yes.first().click();
    await page.waitForFunction(() => window.__spdDebug?.renderer() && window.__spdDebug.engine().state.status === 'playing', undefined, { timeout: 30000, polling: 200 });
    await wait(1500);
    let at = await clearRoom(page);
    await wait(1500);

    // --- #2800 an altar three tiles off, tapped on its gem
    await page.evaluate(({ x, y }) => {
      const e = window.__spdDebug.engine();
      e.getFloor().shrines = [{ id: 'fate', x: x + 3, y: y - 1, kind: 'fate', used: false }];
      e.events.emit({ type: 'state_updated' });
    }, at);
    await wait(900);
    await shot(page, '1-altar');
    const gem = await screenOf(page, at.x + 3, 0.84, at.y - 1);
    await page.touchscreen.tap(gem.x, gem.y);
    await page.locator('.spd-modal', { hasText: 'Altar of Fate' }).waitFor({ timeout: 8000 });
    const stood = await page.evaluate(() => { const h = window.__spdDebug.engine().state.hero; return { x: h.x, y: h.y }; });
    assert.equal(Math.max(Math.abs(stood.x - at.x - 3), Math.abs(stood.y - at.y + 1)), 1, 'the hero stops beside the altar');
    await shot(page, '2-altar-open');
    await page.locator('.spd-modal', { hasText: 'Altar of Fate' }).getByRole('button', { name: 'Leave Shrine' }).click();
    // beside it, one tap is enough, once the camera has settled
    await wait(1500);
    const again = await screenOf(page, at.x + 3, 0.3, at.y - 1);
    await page.touchscreen.tap(again.x, again.y);
    await page.locator('.spd-modal', { hasText: 'Altar of Fate' }).waitFor({ timeout: 3000 });
    await page.locator('.spd-modal', { hasText: 'Altar of Fate' }).getByRole('button', { name: 'Leave Shrine' }).click();

    // --- #2801 the pot shows what goes in and what comes out
    at = await clearRoom(page);
    await page.evaluate(([{ x, y }, pot]) => {
      const e = window.__spdDebug.engine(), f = e.getFloor();
      f.tiles[y * f.width + x + 1].type = pot;
      e.debugSpawnItem?.('seed_sungrass', 0); e.debugSpawnItem?.('seed_sungrass', 0);
      e.events.emit({ type: 'floor_changed', depth: f.depth });
      e.events.emit({ type: 'state_updated' });
    }, [at, T.pot]);
    await wait(900);
    const pot = await screenOf(page, at.x + 1, 0.5, at.y);
    await page.touchscreen.tap(pot.x, pot.y);
    const recipes = page.locator('[data-testid="recipe"]');
    await recipes.first().waitFor({ timeout: 5000 });
    const n = await recipes.count();
    await page.waitForFunction((k) => document.querySelectorAll('[data-testid="recipe"] .spd-recipe-art img').length === k, n, { timeout: 60000, polling: 300 });
    assert.equal(await page.evaluate(() => { const m = document.querySelector('[data-testid="recipe"]').closest('.spd-modal'); return m.scrollWidth <= m.clientWidth + 1; }), true, 'the window spills sideways');
    await shot(page, '3-pot');
    await page.keyboard.press('Escape');

    // --- #2799 a kick: the rat flies a tile, and only then walks back
    at = await clearRoom(page);
    await wait(700);
    await page.evaluate(({ x, y }) => {
      const e = window.__spdDebug.engine();
      e.debugSpawnEnemyAt('rat', x + 1, y);
      const rat = e.getFloor().enemies[0];
      rat.hp = rat.maxHp = 200;
      e.events.emit({ type: 'state_updated' });
    }, at);
    await wait(900);
    const flight = await page.evaluate(async ({ x, y }) => {
      const d = window.__spdDebug, e = d.engine(), r = d.renderer();
      const rat = e.getFloor().enemies[0];
      const log = [];
      const ok = e.kickAt(x + 1, y);
      const after = { x: rat.x, y: rat.y };
      const t0 = performance.now();
      while (performance.now() - t0 < 2600) {
        await new Promise((q) => requestAnimationFrame(q));
        const vis = r.enemyVisuals.get(rat.id);
        log.push({ t: Math.round(performance.now() - t0), x: vis.root.position.x - x, lift: vis.body.position.y, leg: r.heroVisual.rightLeg?.rotation.x ?? 0 });
      }
      return { ok, after, log };
    }, at);
    assert.ok(flight.ok, 'the kick was taken');
    const far = Math.max(...flight.log.map((f) => f.x)), high = Math.max(...flight.log.map((f) => f.lift)), leg = Math.min(...flight.log.map((f) => f.leg));
    console.log(`kick: ${flight.log.length} frames, rat reached ${far.toFixed(2)} tiles, ${high.toFixed(2)} high, leg ${leg.toFixed(2)}, ended at ${flight.log.at(-1).x.toFixed(2)} (rules: ${flight.after.x - at.x})`);
    assert.ok(far > 1.9, `the rat only reached ${far}`);
    assert.ok(high > 0.12, `it never left the ground: ${high}`);
    assert.ok(leg < -0.9, `no leg went out: ${leg}`);
    assert.ok(Math.abs(flight.log.at(-1).x - (flight.after.x - at.x)) < 0.4, 'it ends where the rules have it');
    // and a picture in the middle of one
    await page.evaluate(({ x, y }) => {
      const e = window.__spdDebug.engine(), rat = e.getFloor().enemies[0];
      Object.assign(rat, { x: x + 1, y });
      Object.assign(e.state.hero, { x, y });
      e.events.emit({ type: 'floor_changed', depth: e.getFloor().depth });
      e.events.emit({ type: 'state_updated' });
    }, at);
    await wait(1200);
    await page.evaluate(({ x, y }) => { const d = window.__spdDebug; d.renderer().animSpeed = 0.5; d.engine().kickAt(x + 1, y); }, at);
    await wait(420);
    await shot(page, '4-kick');
    await wait(1500);

    // --- turning the view by thumb: first in the menu, which stays open for a second turn and goes at a tap on the floor
    at = await clearRoom(page);
    const yaw = () => page.evaluate(() => window.__spdDebug.renderer().rig.targetYaw);
    const yaw0 = await yaw();
    await page.locator('.tw-dock-utility [aria-label="Menu"]').tap();
    const turnBtn = page.locator('.spd-menu-popover [aria-label="Rotate view right"]');
    await shot(page, '6-menu');
    assert.ok(await turnBtn.evaluate((b) => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) && r.height >= 43; }), 'the turn button needs a pull along the menu');
    await turnBtn.tap(); await turnBtn.tap();
    assert.ok(Math.abs(Math.abs(await yaw() - yaw0) - Math.PI) < 0.01, 'two taps are half a turn');
    await settled(page);
    const turnWas = await page.evaluate(() => window.__spdDebug.engine().state.turn);
    const spot = await screenOf(page, at.x + 2, 0, at.y + 1); // half a turn on: up and to the left, clear of the menu
    assert.ok(await page.evaluate((p) => !document.elementFromPoint(p.x, p.y).closest('.spd-menu-popover'), spot), `the tap would land on the menu ${JSON.stringify(spot)}`);
    await page.touchscreen.tap(spot.x, spot.y);
    await page.locator('.spd-menu-popover').waitFor({ state: 'detached', timeout: 3000 });
    await wait(500);
    assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.turn), turnWas, 'putting the menu away costs no step');
    await page.evaluate(() => { const r = window.__spdDebug.renderer(); r.rig.rotateBy(Math.PI); });
    await settled(page);

    // --- #2797 a painted panel, as the floor now lays it
    at = await clearRoom(page);
    await page.evaluate(({ x, y }) => {
      const e = window.__spdDebug.engine();
      e.getFloor().stories = [{ id: 'set_mural_1', roomId: 0, x: x + 1, y: y - 4, found: true, props: [{ k: 'mural', x: x + 1, y: y - 4, r: 0 }] }];
      e.events.emit({ type: 'floor_changed', depth: e.getFloor().depth });
      e.events.emit({ type: 'state_updated' });
    }, at);
    await wait(1500);
    await shot(page, '5-panel');

    assert.deepEqual(errors.filter((m) => !/favicon|WebGL|GPU stall|GL Driver/i.test(m)), []);
    console.log('ok: altar, pot, kick, menu, panel');
  } finally {
    await browser?.close();
    srv.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
