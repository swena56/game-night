// A locked door from five tiles off, in the built game: one tap with its key in hand walks up and opens it, alone and in a party.
// Without the key the tap only says what is missing. A Petition Seal breaks on the lock, so there the hero walks up and asks.
//   node tests/torchworn_locked_door_browser.js      ONLY=solo or ONLY=party runs one half
//   STATIC=<dir> looks at another build's static/games; CHROMIUM=<path> picks the browser; SPD_SHOTS=<dir> keeps pictures.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle, passAltar } = require('./torchworn_title');
const { beforeTheDoor } = require('./torchworn_locked_door_stage');

const GAMES = path.resolve(process.env.STATIC || path.join(__dirname, '../static/games'));
const TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
// drawn in software, as on GitHub; SPD_ANGLE=gl-egl (or gl) draws on this machine's graphics chip
const GL = process.env.SPD_ANGLE ? [`--use-angle=${process.env.SPD_ANGLE}`, '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const OFF = 5, LOCKED = 9, OPEN = 8;
const NO_KEY = 'This door is locked. Find an Iron Key on this floor.';

function serve(coopPort) {
  const page = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/torchworn.css">
    <style>html,body{margin:0;height:100%;background:#111;overflow:hidden}</style><div id="arena" style="width:100vw;height:100vh"></div>
    <script>window.UI={};window.__SPD_COOP_URL__=location.origin</script><script type="module" src="/games/torchworn.js"></script>`;
  const srv = http.createServer((req, res) => {
    if (req.url.startsWith('/coop-io')) {
      const up = http.request({ hostname: '127.0.0.1', port: coopPort, path: '/socket.io' + (req.url.slice(8) || '/'), method: req.method, headers: { ...req.headers, host: `127.0.0.1:${coopPort}` } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
      up.on('error', () => { res.writeHead(502); res.end(); });
      return req.pipe(up);
    }
    if (req.url === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(page); }
    const name = path.basename(new URL(req.url, 'http://x').pathname), file = path.join(GAMES, name.endsWith('.woff2') ? '../fonts' : '', name);
    if (!TYPES[path.extname(name)] || !fs.existsSync(file)) { res.writeHead(name === 'favicon.ico' ? 204 : 404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(name)] });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

async function shot(page, name) {
  if (!process.env.SPD_SHOTS) return;
  fs.mkdirSync(process.env.SPD_SHOTS, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(process.env.SPD_SHOTS, `door-${name}.png`), Buffer.from(data, 'base64'));
  await cdp.detach();
}

/** Taps the door where it is drawn. The view follows the hero for a moment after a step, so it has to stand still first. */
async function tap(page, door, touch) {
  const spot = await page.evaluate(async ({ x, y }) => {
    const r = window.__spdDebug.renderer(), box = r.renderer.domElement.getBoundingClientRect();
    for (let i = 0, still = 0, was = ''; i < 400 && still < 8; i++) {
      await new Promise((q) => requestAnimationFrame(q));
      const now = r.rig.view.matrixWorld.elements.slice(12, 15).map((n) => n.toFixed(3)).join();
      still = now === was ? still + 1 : 0;
      was = now;
    }
    const met = [];
    for (const h of [0.6, 0.35, 0.9, 0.1]) {
      const v = r.groundPlane.normal.clone().set(x, h, y).project(r.rig.view);
      const at = { x: box.left + ((v.x + 1) / 2) * box.width, y: box.top + ((1 - v.y) / 2) * box.height };
      const tile = r.pickTile(at.x, at.y), top = document.elementFromPoint(at.x, at.y);
      if (tile?.x === x && tile.y === y && top === r.renderer.domElement) return at;
      met.push(`${Math.round(at.x)},${Math.round(at.y)}: tile ${tile?.x},${tile?.y} under ${top?.tagName}.${top?.className}`);
    }
    return met.join('; ');
  }, door);
  assert.notEqual(typeof spot, 'string', `no way to tap the door at ${door.x},${door.y}: ${spot}`);
  if (touch) await page.touchscreen.tap(spot.x, spot.y);
  else await page.mouse.click(spot.x, spot.y);
}

/** Two fingers drawn together: a phone held upright shows only four tiles to each side until then. */
async function pinchOut(page) {
  const cdp = await page.context().newCDPSession(page);
  const fingers = (d) => [{ x: 195 - d, y: 380, id: 1 }, { x: 195 + d, y: 380, id: 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(130) });
  for (const d of [115, 100, 88, 78, 70]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(d) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

const now = (page, door) => page.evaluate(({ x, y }) => {
  const e = window.__spdDebug.engine(), h = e.state.hero, f = e.getFloor(), held = (id) => h.inventory.filter((i) => i.templateId === id).length;
  return { x: h.x, y: h.y, turn: e.state.turn, door: f.tiles[y * f.width + x].type, keys: held('iron_key'), seals: held('artifact_petition_seal') };
}, door);
const until = (page, door, type) => page.waitForFunction(({ x, y, type }) => { const f = window.__spdDebug.engine().getFloor(); return f.tiles[y * f.width + x].type === type; }, { ...door, type }, { timeout: 20000, polling: 100 });
const says = (page, text) => page.locator('.spd-toast', { hasText: text }).waitFor({ timeout: 5000 }).catch(async () => {
  assert.fail(`expected the notice "${text}", saw "${await page.locator('.spd-toast').allTextContents()}"`);
});
const enter = (page, url, room) => page.goto(url).then(() => page.evaluate((r) => {
  window.UI.torchworn.mount(document.getElementById('arena'));
  window.UI.torchworn.render(r, { act: async () => ({}), quiet: () => {} });
}, room));

async function solo(browser, url, watch) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', gfxAuto: false, contextTips: false })); localStorage.setItem('spd_tips_seen', '1'); });
  const page = watch(await ctx.newPage(), 'solo');
  await enter(page, url, { code: 'DOOR', gameNo: 1, phase: 'playing', me: { id: 'p1' }, torchworn: { seed: 'INPUT-1', difficulty: 'normal', progress: {} } });
  await page.waitForSelector('[data-testid="title-screen"]', { timeout: 90000 });
  await passTitle(page);
  await page.waitForFunction(() => window.__spdDebug?.renderer() && window.__spdDebug.engine().state.status === 'playing', undefined, { timeout: 60000, polling: 200 });
  /** Back to five tiles off, the door shut, with only this in the pack to open it. */
  const stage = (with_) => page.evaluate(([src, off, locked, id]) => {
    const e = window.__spdDebug.engine(), f = e.getFloor(), h = e.state.hero;
    if (e.state.boonOffer?.length) e.skipStartBoon();
    e.debugClearEnemies();
    if (window.__door) f.tiles[window.__door.y * f.width + window.__door.x].type = locked;
    const home = (window.__home ??= { x: h.x, y: h.y }); // the way to the door is measured from where the run began
    h.x = home.x;
    h.y = home.y;
    h.inventory = h.inventory.filter((i) => i.templateId !== 'iron_key' && i.templateId !== 'artifact_petition_seal');
    window.__door = (0, eval)(`(${src})`)(f, h, (x, y) => e.planPathTo(x, y), off);
    e.recomputeFOV();
    if (id === 'iron_key') {
      const at = f.groundItems.findIndex((g) => g.item.templateId === id);
      h.inventory.push(...(at < 0 ? [] : f.groundItems.splice(at, 1).map((g) => g.item)));
    } else if (id) e.debugSpawnItem(id);
    e.events.emit({ type: 'state_updated' });
    return window.__door;
  }, [beforeTheDoor.toString(), OFF, LOCKED, with_]);

  // --- without the key: a reason, and no step
  let door = await stage(null);
  await pinchOut(page);
  assert.ok(door, 'floor 1 of INPUT-1 has no locked door any more: pick another seed');
  let was = await now(page, door);
  assert.equal(Math.max(Math.abs(was.x - door.x), Math.abs(was.y - door.y)) >= 3, true, 'the hero must stand well away from the door');
  await tap(page, door, true);
  await says(page, NO_KEY);
  await shot(page, 'solo-1-no-key');
  assert.deepEqual(await now(page, door), was, 'without the key nothing may move');

  // --- with the floor's own key: one tap does it all
  door = await stage('iron_key');
  was = await now(page, door);
  assert.equal(was.keys, 1, "the floor's own key is in the pack");
  await shot(page, 'solo-2-key');
  await tap(page, door, true);
  await until(page, door, OPEN).catch(async () => assert.fail(`one tap with the key did not open the door: ${JSON.stringify(await now(page, door))}, notice "${await page.locator('.spd-toast').allTextContents()}"`));
  let is = await now(page, door);
  assert.deepEqual([is.x, is.y, is.keys], [door.front.x, door.front.y, 0], 'the hero stands before the open door, the key is used up');
  await page.waitForTimeout(700);
  await shot(page, 'solo-3-open');
  console.log(`ok solo: ${OFF} tiles off, one tap, the door is open after ${is.turn - was.turn} turns`);

  // --- with a Petition Seal: up to the door, a word of warning, and the second tap spends it
  door = await stage('artifact_petition_seal');
  await tap(page, door, true);
  await says(page, 'Your Petition Seal will open this door, and break.');
  is = await now(page, door);
  assert.deepEqual([is.x, is.y, is.door, is.seals], [door.front.x, door.front.y, LOCKED, 1], 'the seal is not spent by a tap from afar');
  await shot(page, 'solo-4-seal');
  await tap(page, door, true);
  await until(page, door, OPEN);
  assert.equal((await now(page, door)).seals, 0);
  console.log('ok solo: a Petition Seal waits for a second tap');
  await ctx.close();
}

async function party(browser, url, watch) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } });
  await ctx.addInitScript(() => localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', gfxAuto: false, contextTips: false })));
  const page = watch(await ctx.newPage(), 'party');
  await enter(page, url, { code: 'DOORP', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'h1', name: 'Alice' }, players: [{ id: 'h1', name: 'Alice', bot: false }, { id: 'b1', name: 'Lyra', bot: true }],
    torchworn: { seed: 'INPUT-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 10, progress: {} } });
  await page.waitForSelector('.spd-party-card[data-ally-id="b1"]', { timeout: 90000 });
  await passAltar(page);
  await page.evaluate(() => document.querySelector('.descent-skip')?.click());
  const send = () => page.evaluate(() => window.__spdCoop.send({ type: 'wait' }));
  const party = () => page.evaluate(() => { const s = window.__spdCoop.state; return { keys: s.sharedKeys[s.currentDepth] ?? 0, mode: s.turnMode }; });

  assert.equal((await send()).ok, true);
  // the page works the door out again from the same floor: the one that comes into view a few steps from the hero
  const door = await page.waitForFunction(([locked, off]) => {
    const e = window.__spdDebug.engine(), f = e.getFloor(), h = e.state.hero;
    const i = f.tiles.findIndex((t, n) => t.type === locked && t.explored && Math.max(Math.abs((n % f.width) - h.x), Math.abs(Math.floor(n / f.width) - h.y)) <= off);
    return i < 0 ? null : { x: i % f.width, y: Math.floor(i / f.width) };
  }, [LOCKED, OFF], { timeout: 20000, polling: 100 }).then((h) => h.jsonValue(), () => null);
  assert.ok(door, 'floor 1 of INPUT-1 has no locked door for a party of two any more: pick another seed');
  let was = await now(page, door);
  await tap(page, door, false);
  await says(page, NO_KEY);
  await page.waitForTimeout(500);
  assert.deepEqual(await now(page, door), was, 'without the shared key nothing may move');

  assert.equal((await send()).ok, true);
  await page.waitForFunction(() => { const s = window.__spdCoop.state; return s.sharedKeys[s.currentDepth] === 1; }, undefined, { timeout: 20000, polling: 100 });
  was = await now(page, door);
  await shot(page, 'party-1-key');
  await tap(page, door, false);
  await until(page, door, OPEN).catch(async () => assert.fail(`one tap with the shared key did not open the door: ${JSON.stringify([await now(page, door), await party()])}, notice "${await page.locator('.spd-toast').allTextContents()}"`));
  const is = await now(page, door);
  assert.equal(Math.abs(is.x - door.x) + Math.abs(is.y - door.y), 1, 'the hero stands before the open door');
  assert.equal((await party()).keys, 0, "the party's key is used up");
  await page.waitForTimeout(700);
  await shot(page, 'party-2-open');
  console.log(`ok party: from ${was.x},${was.y} to the door at ${door.x},${door.y} in one tap, the shared key is used up`);
  await ctx.close();
}

(async () => {
  const only = process.env.ONLY;
  const coopPort = 19001 + Math.floor(Math.random() * 900);
  const saves = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-doors-'));
  const coop = only === 'solo' ? null : spawn('node', ['--import', 'tsx', '../tests/torchworn_locked_door_server.ts'], { cwd: path.join(__dirname, '../torchworn'), env: { ...process.env, COOP_PORT: String(coopPort), COOP_SAVE_DIR: saves }, stdio: ['ignore', 'pipe', 'inherit'] });
  const srv = await serve(coopPort);
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const errors = [];
  const watch = (page, who) => {
    page.on('pageerror', (e) => errors.push(`${who}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${who}: ${m.text()}`); });
    return page;
  };
  let browser;
  try {
    if (coop) await new Promise((r, no) => { coop.stdout.on('data', (d) => /ready/.test(String(d)) && r()); coop.on('exit', () => no(new Error('the co-op server did not start'))); });
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--no-proxy-server', ...GL] });
    if (only !== 'party') await solo(browser, url, watch);
    if (only !== 'solo') await party(browser, url, watch);
    assert.deepEqual(errors, []);
    console.log('Torchworn locked doors: passed');
  } finally {
    if (browser) await browser.close();
    srv.closeAllConnections?.();
    srv.close();
    coop?.kill('SIGTERM');
    fs.rmSync(saves, { recursive: true, force: true });
  }
})().catch((e) => { console.error(e); process.exit(1); });
