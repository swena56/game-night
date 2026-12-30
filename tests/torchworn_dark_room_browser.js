// The torch and the room as things to plan with, in the built game on a phone, by real taps: round a guard post in the dark to its
// find and out again; a bright torch in the same room is noticed; a keg set off by a throw kills what stands by it; a door shut on a rat.
//   node tests/torchworn_dark_room_browser.js
//   STATIC=<dir> looks at another build's static/games; CHROMIUM=<path> picks the browser; SPD_SHOTS=<dir> keeps pictures.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./torchworn_title');
const { GL, serve, tap, pinchOut, enter } = require('./torchworn_page');

/** A run whose third floor has three guards in a hall. A change to the floors moves it: scripts print others with `guardPost`. */
const SEED = 'POST-28', FLOOR = 3;
const DOOR_CLOSED = 7;

async function shot(page, name) {
  if (!process.env.SPD_SHOTS) return;
  fs.mkdirSync(process.env.SPD_SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(process.env.SPD_SHOTS, `dark-${name}.png`) });
}
const look = (page) => page.evaluate(() => {
  const e = window.__spdDebug.engine(), f = e.getFloor(), p = f.guardPost, h = e.state.hero;
  return { x: h.x, y: h.y, hp: h.hp, turn: e.state.turn, stance: h.torchStance, pack: h.inventory.length, clued: p.clued, foes: f.enemies.map((o) => ({ id: o.id, kind: o.kind, state: o.aiState, hp: o.hp, x: o.x, y: o.y })) };
});
/** One step onto the next tile, by a tap on it. */
async function step(page, p) {
  await tap(page, p, true);
  await page.waitForFunction(({ x, y }) => { const h = window.__spdDebug.engine().state.hero; return h.x === x && h.y === y; }, p, { timeout: 8000, polling: 50 });
}
async function stance(page, want) {
  for (let i = 0; i < 3 && (await look(page)).stance !== want; i++) await page.keyboard.press('t');
  assert.equal((await look(page)).stance, want);
}

(async () => {
  const srv = await serve(0);
  const errors = [];
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--no-proxy-server', ...GL] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    // every tip but the one looked for has been seen
    const tips = [...fs.readFileSync(path.join(__dirname, '../torchworn/src/ui/contextTips.ts'), 'utf8').matchAll(/^ {4}id: '(\w+)'/gm)].map((m) => m[1]).filter((id) => id !== 'shut_door');
    await ctx.addInitScript((seen) => { localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', gfxAuto: false, contextTips: true })); localStorage.setItem('spd_tips_seen', '1'); localStorage.setItem('spd_ctx_tips_seen', JSON.stringify(seen)); }, tips);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await enter(page, `http://127.0.0.1:${srv.address().port}/`, { code: 'DARK', gameNo: 1, phase: 'playing', me: { id: 'p1' }, torchworn: { seed: SEED, difficulty: 'normal', progress: {} } });
    await page.waitForSelector('[data-testid="title-screen"]', { timeout: 90000 });
    await passTitle(page);
    await page.waitForFunction(() => window.__spdDebug?.renderer() && window.__spdDebug.engine().state.status === 'playing', undefined, { timeout: 60000, polling: 200 });

    // --- to the floor with the post, the guards alone on it, the hero some steps short of the find
    const stage = () => page.evaluate(([floor]) => {
      const e = window.__spdDebug.engine(), h = e.state.hero;
      if (e.state.boonOffer?.length) e.skipStartBoon();
      if (e.state.currentDepth !== floor) e.debugJumpFloor(floor);
      const f = e.getFloor(), p = f.guardPost;
      if (!p) return null;
      f.enemies = f.enemies.filter((o) => p.guards.includes(o.id));
      for (const o of f.enemies) Object.assign(o, { x: o.guardX, y: o.guardY, aiState: 'wandering', alerted: false, awareness: 0, targetX: null, targetY: null, search: undefined });
      Object.assign(h, { maxHp: 500, hp: 500 });
      // clear of the guards by three tiles and their beat of one, as guardPost.ts has it
      const W = f.width, ok = (x, y) => [2, 3, 4, 5, 6, 8].includes(f.tiles[y * W + x]?.type) && !f.enemies.some((o) => Math.max(Math.abs(o.guardX - x), Math.abs(o.guardY - y)) <= 4)
        && !f.barrels?.some((b) => b.intact && b.x === x && b.y === y) && !f.chests.some((c) => c.x === x && c.y === y);
      const from = new Map([[p.y * W + p.x, -1]]);
      for (const i of from.keys()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i % W) + dx, y = ((i / W) | 0) + dy, n = y * W + x; if (!from.has(n) && ok(x, y)) from.set(n, i); }
      const way = [];
      for (let i = [...from.keys()].find((n) => { let d = 0; for (let k = n; k >= 0; k = from.get(k)) d++; return d === 9; }); i >= 0; i = from.get(i)) way.push({ x: i % W, y: (i / W) | 0 });
      if (!way.length) return null;
      Object.assign(h, way[0]);
      e.recomputeFOV();
      e.events.emit({ type: 'state_updated' });
      return way;
    }, [FLOOR]);

    let way = await stage();
    assert.ok(way, `floor ${FLOOR} of ${SEED} has no guard post to walk round any more: pick another seed`);
    await pinchOut(page);
    await stance(page, 'doused');
    const before = await look(page);
    await shot(page, '1-dark');
    for (const p of way.slice(1)) await step(page, p);
    let is = await look(page);
    assert.equal(is.pack > before.pack, true, 'the find is in the pack');
    await shot(page, '2-find');
    await page.getByRole('button', { name: 'Keep', exact: true }).tap({ timeout: 4000 }).catch(() => {}); // the card of a find worth a look
    for (const p of way.slice(0, -1).reverse()) await step(page, p);
    is = await look(page);
    assert.deepEqual(is.foes.map((o) => o.state), is.foes.map(() => 'wandering'), 'nobody noticed a dark hero');
    assert.equal(is.clued, true, 'the room has said what it is');
    console.log(`ok dark: ${way.length - 1} steps to the find and back past ${is.foes.length} guards, unseen`);

    way = await stage();
    await stance(page, 'bright');
    for (const p of way.slice(1)) { if ((await look(page)).foes.some((o) => o.state !== 'wandering')) break; await step(page, p).catch(() => {}); }
    is = await look(page);
    assert.ok(is.foes.some((o) => o.state !== 'wandering'), 'a bright torch must be noticed');
    await shot(page, '3-bright');
    console.log('ok bright: noticed on the same way');

    // --- a cleared patch of floor: a keg beside a rat, four tiles off, and something to throw
    /** Floor all round the hero with a wall two tiles east of them and a rat beyond; `door` is an open door in that wall. */
    const patch = (door) => page.evaluate((door) => {
      const e = window.__spdDebug.engine(), f = e.getFloor(), h = e.state.hero, W = f.width;
      e.debugClearEnemies();
      Object.assign(f, { barrels: [], chests: [], groundItems: [] });
      Object.assign(h, { x: 20, y: 20, hp: 500 });
      for (let y = 15; y <= 25; y++) for (let x = 14; x <= 28; x++) Object.assign(f.tiles[y * W + x], { type: x === 14 || x === 28 || y === 15 || y === 25 || (door && x === 21) ? 1 : 2, explored: true, fire: 0, toxicGas: 0, oil: 0, roomId: 0 });
      if (door) f.tiles[20 * W + 21].type = 8;
      else f.barrels.push({ id: 'keg', x: 24, y: 20, kind: 'explosive', intact: true });
      e.debugSpawnEnemyAt('rat', door ? 25 : 25, 20);
      const rat = f.enemies[0];
      Object.assign(rat, { aiState: 'hunting', alerted: true, targetX: 20, targetY: 20, x: 25, y: 20 });
      if (!door) rat.statuses.push({ kind: 'rooted', duration: 99, power: 1 });
      e.recomputeFOV();
      e.events.emit({ type: 'state_updated' });
      return rat.id;
    }, door);
    let rat = await patch(false);
    await page.waitForTimeout(400);
    await shot(page, '4-keg');
    const threw = await page.evaluate(() => { const e = window.__spdDebug.engine(); e.debugSpawnItem('throwing_knife'); const k = e.state.hero.inventory.find((i) => i.templateId === 'throwing_knife'); return k ? e.throwItem(k.id, 24, 20) : 'no knife'; });
    assert.equal(threw, true, `the throw: ${threw}`);
    is = await look(page);
    assert.ok(!is.foes.some((o) => o.id === rat && o.hp > 0), 'the keg kills the rat beside it');
    assert.equal(is.hp, 500, 'and not a scratch on whoever threw from four tiles off');
    console.log('ok keg: set off by a throw, the rat beside it is dead');

    // --- a rat comes for the hero: the tip speaks up, one tap shuts the door, and the door holds
    rat = await patch(true);
    await page.getByText('Shut the door on it').first().waitFor({ timeout: 8000 });
    await shot(page, '5-door-tip');
    await page.getByRole('button', { name: /Close Door/ }).first().tap();
    await page.waitForFunction((shut) => { const f = window.__spdDebug.engine().getFloor(); return f.tiles[20 * f.width + 21].type === shut; }, DOOR_CLOSED, { timeout: 8000, polling: 100 });
    for (let i = 0; i < 4; i++) await page.evaluate(() => window.__spdDebug.engine().waitTurn());
    is = await look(page);
    const beast = is.foes.find((o) => o.id === rat);
    assert.ok(beast.x > 21 && is.hp === 500, `the door holds: the rat is at ${beast.x},${beast.y}`);
    await shot(page, '6-door-shut');
    console.log('ok door: the tip came, one tap shut it, and the rat is still outside');

    assert.deepEqual(errors, []);
    console.log('Torchworn, the dark and the room: passed');
  } finally {
    if (browser) await browser.close();
    srv.closeAllConnections?.();
    srv.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
