// Reproducible renderer baseline. Run from repo root: node tests/torchworn_profile.js (PROFILE_QUALITY=low|medium|high fixes the graphics level)
const { chromium } = require('playwright-core');
const { passTitle } = require('./torchworn_title');
const { existsSync, readFileSync } = require('node:fs');
const http = require('node:http');
const path = require('node:path');

(async () => {
  const files = { '/games/torchworn.js': ['text/javascript', 'static/games/torchworn.js'], '/games/torchworn-three.js': ['text/javascript', 'static/games/torchworn-three.js'], '/games/torchworn.css': ['text/css', 'static/games/torchworn.css'] };
  const html = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/torchworn.css"><style>html,body{margin:0;width:100%;height:100%}</style><div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script type="module" src="/games/torchworn.js"></script>';
  const server = http.createServer((req, res) => {
    const u = (req.url || '').split('?')[0];
    const asset = files[u];
    const chunk = /^\/games\/(torchworn-chunk-[\w.-]+\.js)$/.exec(u);
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(html); }
    else if (asset) { res.writeHead(200, { 'Content-Type': asset[0] }); res.end(readFileSync(path.resolve(asset[1]))); }
    else if (chunk && existsSync(path.resolve('static/games', chunk[1]))) { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(readFileSync(path.resolve('static/games', chunk[1]))); }
    else { res.writeHead(404); res.end(); }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const quality = process.env.PROFILE_QUALITY;
    if (quality) await page.addInitScript((q) => localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: q, gfxAuto: false, contextTips: false })), quality);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render({ code: 'PROFILE', gameNo: 1, phase: 'playing', me: { id: 'p1' }, torchworn: { seed: 'PROFILE-1', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
    });
    await page.waitForFunction(() => window.__spdDebug?.renderer() && document.querySelector('.spd-viewport canvas'), null, { timeout: 30000 });
    await passTitle(page);
    const samples = [];
    for (const depth of [1, 6, 11, 16, 21]) {
      const sample = await page.evaluate(async (d) => {
        const engine = window.__spdDebug.engine(), renderer = window.__spdDebug.renderer();
        engine.debugJumpFloor(d);
        renderer.rig.recenter(true);
        renderer.poke();
        await new Promise((resolve) => setTimeout(resolve, 1200));
        // a software renderer can take seconds to build the floor: wait until two readings in a row agree
        for (let i = 0, last = -1; i < 20; i++) {
          renderer.poke();
          await new Promise((resolve) => setTimeout(resolve, 1000));
          const now = renderer.getPerfStats().triangles;
          if (now === last && now > 1000) break;
          last = now;
        }
        const frames = [];
        let previous = performance.now(), start = previous;
        await new Promise((resolve) => {
          const frame = (now) => {
            frames.push(now - previous);
            previous = now;
            renderer.poke();
            if (now - start >= 3000) resolve(); else requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        });
        frames.sort((a, b) => a - b);
        return { depth: d, region: engine.getFloor().region, camera: 'default, centered on entrance', stats: renderer.getPerfStats(), frames: frames.length, frameP95Ms: +(frames[Math.floor(frames.length * 0.95)] || 0).toFixed(2), slowOver50Ms: frames.filter((ms) => ms > 50).length, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null };
      }, depth);
      samples.push(sample);
    }
    const grassFixture = await page.evaluate(async () => {
      const engine = window.__spdDebug.engine(), renderer = window.__spdDebug.renderer();
      engine.debugJumpFloor(1);
      renderer.rig.recenter(true);
      const floor = engine.getFloor(), hero = engine.state.hero;
      const cells = [];
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = hero.x + dx, y = hero.y + dy;
        if (x < 0 || y < 0 || x >= floor.width || y >= floor.height || (!dx && !dy)) continue;
        const cell = floor.tiles[y * floor.width + x];
        if (cell.type === 2 && cell.visible) cells.push(cell); // ordinary visible floor only
      }
      const sample = async () => {
        renderer.rebuildProps(floor);
        renderer.poke();
        await new Promise((resolve) => setTimeout(resolve, 1800));
        return renderer.getPerfStats();
      };
      const before = await sample();
      for (const cell of cells) cell.type = 5; // HighGrass
      const after = await sample();
      return { tiles: cells.length, before, after };
    });
    if (process.env.PROFILE_SHOT) await page.screenshot({ path: process.env.PROFILE_SHOT, animations: 'disabled', timeout: 60000 });
    if (errors.length) throw new Error(`Browser errors: ${errors.join('; ')}`);
    console.log(JSON.stringify({ viewport: '1280x800', renderer: 'headless Chromium / SwiftShader', seed: 'PROFILE-1', sampleSeconds: 3, samples, grassFixture }, null, 2));
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
