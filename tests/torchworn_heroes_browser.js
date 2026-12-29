// Torchworn: each of the six heroes on the real page. Stands, walks and strikes, and not one frame may fail to draw.
//   node tests/torchworn_heroes_browser.js            the shipped bundle (npm run build:bundle first); STATIC=<dir of static/games> for another
// From 1.6.1 to 1.8.2 the view broke for every Thornstalker, and no script saw it, because they all played a Vanguard.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./torchworn_title');

const STATIC = path.resolve(process.env.STATIC || path.join(__dirname, '../static/games'));
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const HTML = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/torchworn.css"><style>html,body{margin:0;width:100%;height:100%}</style><div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script type="module" src="/games/torchworn.js"></script>';
const HEROES = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];

(async () => {
  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0], file = path.join(STATIC, '..', path.normalize(url));
    if (url === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(HTML); return; }
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const bad = [];
  try {
    for (const heroClass of HEROES) {
      const ctx = await browser.newContext({ viewport: { width: 480, height: 640 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && /torchworn/.test(m.text())) errors.push(m.text().split('\n')[0]); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
      await page.evaluate((hero) => {
        window.UI.torchworn.mount(document.getElementById('arena'));
        window.UI.torchworn.render({ code: `HERO-${hero}`, gameNo: 1, phase: 'playing', me: { id: 'p1' }, torchworn: { seed: 'HEROES-1', difficulty: 'normal', heroClass: hero, progress: {} } }, { act: async () => ({}), quiet: () => {} });
      }, heroClass);
      await page.waitForFunction(() => window.__spdDebug?.engine() && window.__spdDebug.renderer() && document.querySelector('.spd-viewport canvas'), null, { timeout: 60000 });
      // without a graphics card the title can take longer than the usual 15 s to come up
      assert.notEqual(await passTitle(page, 90000), 'neither', 'neither the title nor the first offering came up');
      const drawn = () => page.evaluate(() => window.__spdDebug.renderer()?.frameStats.drawn ?? 0);
      const played = await page.evaluate(() => {
        const e = window.__spdDebug.engine();
        if (e.state.boonOffer) e.skipStartBoon();
        e.debugClearEnemies();
        e.debugResync();
        return e.state.hero.heroClass;
      });
      assert.equal(played, heroClass, 'the page began another hero');
      for (let i = 0; i < 4; i++) {
        await page.evaluate((n) => {
          const e = window.__spdDebug.engine(), h = e.state.hero, f = e.getFloor();
          const free = [[1, 0], [0, 1], [-1, 0], [0, -1]].filter(([x, y]) => f.tiles[(h.y + y) * f.width + h.x + x]?.type === 1 || f.tiles[(h.y + y) * f.width + h.x + x]?.visible);
          const [x, y] = free[n % free.length];
          if (n % 2) e.debugSpawnEnemyAt('rat', h.x + x, h.y + y);
          e.moveOrAct(x, y);
        }, i);
        await page.waitForTimeout(700);
      }
      const from = await drawn();
      // a slow machine without a graphics card can take seconds for one frame; a broken view never draws another
      let more = 0;
      for (let waited = 0; waited < 20000 && more < 1; waited += 500) { await page.waitForTimeout(500); more = (await drawn()) - from; }
      if (more < 1) errors.push('the view stands still');
      console.log(`${errors.length ? 'FAILED' : 'ok    '} ${heroClass}${errors.length ? `: ${errors[0].slice(0, 160)}` : ''}`);
      if (errors.length) bad.push(heroClass);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  if (bad.length) { console.error(`the view broke for: ${bad.join(', ')}`); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
