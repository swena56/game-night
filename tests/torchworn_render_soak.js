// Prolonged-session resource soak (graphics overhaul §13/§16). Run from repo root after building the client:
//   node tests/torchworn_render_soak.js            (SOAK_CYCLES=6 by default)
// Repeatedly visits floors in every region, fires effect bursts and switches quality presets, then samples
// geometry/texture counts, the estimated GPU footprint and the collected JS heap after each cycle. Fails if the
// counts keep growing. SwiftShader frame rates are meaningless; this checks leaks, not speed.
const { chromium } = require('playwright-core');
const { passTitle } = require('./torchworn_title');
const { existsSync, readFileSync } = require('node:fs');
const http = require('node:http');
const path = require('node:path');

(async () => {
  const cycles = Number(process.env.SOAK_CYCLES || 6);
  const files = { '/games/torchworn.js': ['text/javascript', 'static/games/torchworn.js'], '/games/torchworn-three.js': ['text/javascript', 'static/games/torchworn-three.js'], '/games/torchworn.css': ['text/css', 'static/games/torchworn.css'] };
  const html = '<!doctype html><link rel="stylesheet" href="/games/torchworn.css"><style>html,body{margin:0;width:100%;height:100%}</style><div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script type="module" src="/games/torchworn.js"></script>';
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
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server', '--js-flags=--expose-gc'] });
    const page = await browser.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (msg) => { if (msg.type() === 'error' && !/status of 404/.test(msg.text())) errors.push(msg.text()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render({ code: 'SOAK', gameNo: 1, phase: 'playing', me: { id: 'p1' }, torchworn: { seed: 'SOAK-1', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
    });
    await page.waitForFunction(() => window.__spdDebug?.renderer() && document.querySelector('.spd-viewport canvas'), null, { timeout: 30000 });
    await passTitle(page);
    const samples = [];
    const started = Date.now();
    for (let c = 0; c < cycles; c++) {
      const sample = await page.evaluate(async ([cycle, mode]) => {
        const engine = window.__spdDebug.engine(), r = window.__spdDebug.renderer();
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        const presets = ['low', 'medium', 'high', 'ultra'];
        for (const [i, depth] of [1, 6, 11, 16, 21, 3].entries()) {
          if (mode !== 'presets') { engine.debugJumpFloor(depth); r.rig.recenter(true); }
          if (mode !== 'floors') r.setGraphicsQuality(presets[(cycle + i) % 4], {});
          const hero = engine.state.hero;
          for (let k = 0; k < 300; k++) r.pool.emit(hero.x, 0.5, hero.y, Math.random() - 0.5, 1 + Math.random(), Math.random() - 0.5, 0xff8a30, 0.06, 0.6, 2);
          r.poke();
          await wait(350);
          r.renderer.render(r.scene, r.rig.view);
        }
        // same end state every cycle so the counts are comparable
        engine.debugJumpFloor(1); r.rig.recenter(true); r.setGraphicsQuality('high', {}); r.poke();
        await wait(600);
        r.renderer.render(r.scene, r.rig.view);
        if (window.gc) { window.gc(); window.gc(); }
        r.memoryEstimate = null;
        const s = r.getPerfStats();
        return { cycle, geometries: r.renderer.info.memory.geometries, textures: r.renderer.info.memory.textures, programs: s.programs,
          estMiB: +((s.memory.textureBytes + s.memory.geometryBytes + s.memory.targetBytes) / 1048576).toFixed(2),
          heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null };
      }, [c, process.env.SOAK_MODE || 'all']);
      samples.push(sample);
      console.error(JSON.stringify(sample));
    }
    if (errors.length) throw new Error(`Browser errors: ${errors.slice(0, 5).join('; ')}`);
    // Compare the last cycle to the highest reading in the first half after warm-up (cycle 0): a sample can land
    // mid staggered prop build and read low, so a single early cycle is not a reliable baseline.
    const early = samples.slice(1, Math.max(2, Math.ceil(samples.length / 2)));
    const peak = (k) => early.reduce((m, x) => x[k] === null ? m : Math.max(m, x[k]), -Infinity);
    const a = { geometries: peak('geometries'), textures: peak('textures'), programs: peak('programs'), estMiB: peak('estMiB'), heapMB: samples[1].heapMB === null ? null : peak('heapMB') };
    const b = samples[samples.length - 1];
    const growth = { geometries: b.geometries - a.geometries, textures: b.textures - a.textures, programs: b.programs - a.programs, estMiB: +(b.estMiB - a.estMiB).toFixed(2), heapMB: a.heapMB === null ? null : +(b.heapMB - a.heapMB).toFixed(1) };
    const result = { renderer: 'headless Chromium / SwiftShader', seed: 'SOAK-1', cycles, floorVisits: cycles * 7, minutes: +((Date.now() - started) / 60000).toFixed(1), samples, growth };
    console.log(JSON.stringify(result, null, 2));
    if (growth.geometries > 8 || growth.textures > 4 || growth.programs > 2 || growth.estMiB > 1 || (growth.heapMB !== null && growth.heapMB > 12)) throw new Error(`Resources grew over the soak: ${JSON.stringify(growth)}`);
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
