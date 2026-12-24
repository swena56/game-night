// One floor and a return in another browser engine: does Torchworn start, draw, take turns, save and come back there?
//   ENGINE=firefox node tests/shattered_engines_browser.js     (firefox, webkit or chromium; default all that are installed)
// Firefox has no WebGL without a display, so it runs in a window: put xvfb-run -a in front where there is no screen.
// Get an engine with: npx playwright-core install firefox webkit. WebKit on Linux is close to Safari, but it is not an iPhone.
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const http = require('node:http');
const { extname, join } = require('node:path');
const playwright = require('playwright-core');
const { passTitle } = require('./shattered_title');

const STATIC = join(__dirname, '../static');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
const PAGE = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/shattered.css">
  <style>html,body{margin:0;width:100%;height:100%;background:#111}</style><main><div id="arena" style="width:100%"></div></main>
  <script src="/kit.js"></script><script>window.UI={}</script><script src="/games/shattered-three.js"></script><script src="/games/shattered.js"></script>`;

const serve = () => new Promise((resolve) => {
  const srv = http.createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname;
    if (p === '/') return res.writeHead(200, { 'Content-Type': TYPES['.html'] }).end(PAGE);
    const f = join(STATIC, p);
    if (!f.startsWith(STATIC) || !existsSync(f)) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
  });
  srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
});

async function play(name, url) {
  const browser = await playwright[name].launch(name === 'chromium'
    ? { executablePath: process.env.CHROMIUM || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
    : name === 'firefox' ? { headless: false, firefoxUserPrefs: { 'webgl.force-enabled': true } } : {});
  try {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 700 } });
    await ctx.addInitScript(() => localStorage.setItem('spd_prefs', JSON.stringify({ contextTips: false, reduceMotion: true, gfxQuality: 'low', gfxAuto: false })));
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.stack || e.message));
    const open = async () => {
      await page.goto(url);
      await page.evaluate(() => {
        const S = { code: 'ENGN', gameNo: 1, phase: 'playing', me: { id: 'p1' }, shattered: { seed: 'ENGINE-1', difficulty: 'normal', progress: {} } };
        window.UI.shattered.mount(document.getElementById('arena'));
        window.UI.shattered.render(S, { act: async () => ({}), quiet: () => {} });
      });
      await page.waitForFunction(() => document.querySelector('.spd-root')?.getAttribute('data-session-ready') === 'true', null, { timeout: 90000 });
      await passTitle(page);
    };
    await open();
    await page.getByText('Skip introduction', { exact: true }).click();
    await page.getByText('Descend without an offering', { exact: true }).click();
    await page.evaluate(() => document.querySelector('.descent-skip')?.click());
    await page.waitForSelector('.descent', { state: 'detached', timeout: 15000 });
    const eng = (fn) => page.evaluate(`(() => { const e = window.__spdDebug.engine(); return (${fn})(e); })()`);
    await eng((e) => { e.debugClearEnemies(); });
    assert.ok(await page.evaluate(() => { const c = document.querySelector('.spd-viewport canvas'); return c.width > 100 && !!(c.getContext('webgl2') || c.getContext('webgl')); }), 'no WebGL picture');
    // Explore by its key until the floor is done, then to the stairs, as a player would
    let presses = 0;
    for (; presses < 40; presses++) {
      if (await eng((e) => { const f = e.getFloor(); return Math.max(Math.abs(e.state.hero.x - f.exit.x), Math.abs(e.state.hero.y - f.exit.y)) <= 1; })) break;
      await page.keyboard.press('x');
      let last = -1;
      for (let same = 0; same < 10;) { await page.waitForTimeout(250); const t = await eng((e) => e.state.turn); same = t === last ? same + 1 : 0; last = t; }
      await eng((e) => { e.debugClearEnemies(); });
    }
    assert.ok(presses < 40, 'never reached the stairs');
    // Explore stops beside the stairs and never takes them: the last step is the player's
    await eng((e) => { const h = e.state.hero, x = e.getFloor().exit; if (h.x !== x.x || h.y !== x.y) e.moveOrAct(x.x - h.x, x.y - h.y); if (e.state.currentDepth === 1) e.useStairs(); });
    await page.waitForTimeout(800);
    assert.equal(await eng((e) => e.state.currentDepth), 2, 'the stairs led nowhere');
    const turn = await eng((e) => e.state.turn);
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await page.waitForTimeout(1500);
    await open();
    assert.deepEqual(await eng((e) => [e.state.currentDepth, e.state.turn]), [2, turn], 'the run did not come back');
    assert.deepEqual(errors, []);
    if (process.env.SPD_SHOTS) await page.screenshot({ path: join(process.env.SPD_SHOTS, `engine-${name}.png`) });
    console.log(`ok ${name}: floor 1 done in ${presses} presses, ${turn} turns, and the run came back`);
  } finally {
    await browser.close();
  }
}

(async () => {
  const { srv, url } = await serve();
  const names = process.env.ENGINE ? process.env.ENGINE.split(',') : ['firefox', 'webkit', 'chromium'].filter((n) => existsSync(playwright[n].executablePath()));
  assert.ok(names.length, 'no browser engine is installed');
  let failed = 0;
  for (const n of names) await play(n, url).catch((e) => { failed++; console.log(`FAILED ${n}`, String(e.stack || e).slice(0, 1500)); });
  srv.close();
  process.exit(failed ? 1 : 0);
})();
