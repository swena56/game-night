// What the scripts that play the built Torchworn by hand share: a page of its own served from static/games, taps on a tile as it is
// drawn, and the pinch that shows more of the floor on a phone. STATIC=<dir> looks at another build's static/games.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const GAMES = path.resolve(process.env.STATIC || path.join(__dirname, '../static/games'));
const TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
// drawn in software, as on GitHub; SPD_ANGLE=gl-egl (or gl) draws on this machine's graphics chip
const GL = process.env.SPD_ANGLE ? [`--use-angle=${process.env.SPD_ANGLE}`, '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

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

/** Taps a tile where it is drawn. The view follows the hero for a moment after a step, so it has to stand still first. */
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
  assert.notEqual(typeof spot, 'string', `no way to tap the tile at ${door.x},${door.y}: ${spot}`);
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

const enter = (page, url, room) => page.goto(url).then(() => page.evaluate((r) => {
  window.UI.torchworn.mount(document.getElementById('arena'));
  window.UI.torchworn.render(r, { act: async () => ({}), quiet: () => {} });
}, room));

module.exports = { GL, serve, tap, pinchOut, enter };
