// What the keyboard and the mouse must not do by accident, on the built game: node tests/shattered_input_browser.js
//   STATIC=<dir> looks at another build's static/games; CHROMIUM=<path> picks the browser; GRAPHICS_GPU=1 draws on the graphics chip.
// Checks: Ctrl+R is the browser's and not Rest; Shift+X with no gear set saved says so at once; a view turned with the right
// button stops turning when the button is let go outside the dungeon; a press that began on a button is no step.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');

const root = path.resolve(process.env.STATIC || path.join(__dirname, '../static/games'));
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<!doctype html><style>html,body{margin:0}</style><link rel="stylesheet" href="/shattered.css"><div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script type="module" src="/shattered.js"></script>');
    }
    const name = path.basename(req.url), file = name.endsWith('.woff2') ? path.join(root, '..', 'fonts', name) : path.join(root, name);
    if (!TYPES[path.extname(name)] || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(name)] });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const gl = process.env.GRAPHICS_GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', ...gl] });
  const failed = [];
  const check = (ok, what) => { console.log(`${ok ? '✓' : '✗'} ${what}`); if (!ok) failed.push(what); };
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 640 } });
    page.on('pageerror', (e) => failed.push(e.message));
    await page.addInitScript(() => { localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', gfxAuto: false, contextTips: false })); localStorage.setItem('spd_tips_seen', '1'); });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.evaluate(() => {
      window.UI.shattered.mount(document.getElementById('arena'));
      window.UI.shattered.render({ code: 'INPUT', gameNo: 1, phase: 'playing', me: { id: 'p1' }, shattered: { seed: 'INPUT-1', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
    });
    await page.waitForSelector('[data-testid="title-screen"]', { timeout: 60000 });
    await passTitle(page);
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.skipStartBoon(); e.getFloor().enemies.length = 0; e.state.hero.hp = 5; e.events.emit({ type: 'state_updated' }); });
    await page.waitForTimeout(1500);
    const now = () => page.evaluate(() => { const s = window.__spdDebug.engine().state; return { turn: s.turn, at: `${s.hero.x},${s.hero.y}`, yaw: window.__spdDebug.renderer().rig.targetYaw }; });

    // sent by hand: a real Ctrl+R would reload the page as soon as the game leaves it alone
    let was = await now();
    const kept = await page.evaluate(() => ['r', 'f', 'd', 's'].filter((key) => !document.body.dispatchEvent(new KeyboardEvent('keydown', { key, ctrlKey: true, bubbles: true, cancelable: true }))));
    check((await now()).turn === was.turn && !kept.length, `Ctrl with R, F, D and S is left to the browser (turns taken: ${(await now()).turn - was.turn}, keys kept from it: ${kept.join(' ').toUpperCase() || 'none'})`);
    await page.evaluate(() => { window.__spdDebug.engine().state.hero.hp = 5; });
    was = await now();
    await page.keyboard.press('r');
    await page.waitForTimeout(200);
    check((await now()).turn > was.turn, 'R alone still rests');

    await page.keyboard.press('Shift+X');
    const said = await page.waitForFunction(() => /not saved yet/.test(document.querySelector('.spd-log')?.textContent ?? ''), null, { timeout: 1500 }).then(() => true, () => false);
    check(said, 'Shift+X with no set saved says so at once');

    const canvas = await page.locator('.spd-viewport canvas').boundingBox(), mid = { x: canvas.x + canvas.width / 2, y: canvas.y + canvas.height / 2 };
    const bag = await page.locator('[data-spd-bag]').boundingBox(), over = { x: bag.x + bag.width / 2, y: bag.y + bag.height / 2 };
    await page.mouse.move(mid.x, mid.y);
    await page.mouse.down({ button: 'right' });
    await page.mouse.move(mid.x + 60, mid.y, { steps: 4 });
    const turned = (await now()).yaw;
    check(turned !== was.yaw, 'dragging with the right button turns the view');
    await page.mouse.move(over.x, over.y);
    await page.mouse.up({ button: 'right' });
    await page.keyboard.press('Escape'); // whatever the button's own menu did
    was = await now();
    await page.mouse.move(mid.x, mid.y);
    await page.mouse.move(mid.x - 120, mid.y, { steps: 4 });
    check(Math.abs((await now()).yaw - was.yaw) < 0.01, `let go over a button, the view stays where it is (it turned by ${((await now()).yaw - was.yaw).toFixed(2)})`);
    await page.mouse.down({ button: 'right' }); await page.mouse.up({ button: 'right' }); // back to a clean start, also where this fails
    await page.waitForTimeout(300);
    if (await page.locator('.spd-modal').count()) await page.keyboard.press('Escape');

    was = await now();
    const tile = await page.evaluate(() => {
      const r = window.__spdDebug.renderer(), e = window.__spdDebug.engine(), h = e.state.hero, c = r.rig.view, b = r.renderer.domElement.getBoundingClientRect(), v = c.position.clone();
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        if (!e.planPathTo(h.x + dx, h.y + dy).length) continue;
        v.set(h.x + dx, 0, h.y + dy).project(c);
        const x = b.left + ((v.x + 1) / 2) * b.width, y = b.top + ((1 - v.y) / 2) * b.height, t = r.pickTile(x, y);
        if (t && t.x === h.x + dx && t.y === h.y + dy) return { x, y };
      }
      return null;
    });
    assert.ok(tile, 'a tile beside the hero can be clicked');
    await page.mouse.move(over.x, over.y);
    await page.mouse.down();
    await page.mouse.move(tile.x, tile.y, { steps: 3 });
    await page.mouse.up();
    await page.waitForTimeout(500);
    check((await now()).at === was.at, 'pressing a button and letting go over the dungeon is no step');
    await page.mouse.click(tile.x, tile.y);
    const walked = await page.waitForFunction((at) => { const h = window.__spdDebug.engine().state.hero; return `${h.x},${h.y}` !== at; }, was.at, { timeout: 8000 }).then(() => true, () => false);
    check(walked, 'a click on the floor still walks there');
  } finally {
    await browser.close();
    server.close();
  }
  if (failed.length) { console.error(`\n${failed.length} failed:\n${failed.join('\n')}`); process.exit(1); }
  console.log('Torchworn input: passed');
})().catch((e) => { console.error(e); process.exit(1); });
