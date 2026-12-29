// The rules of 1.3 as a player sees them, in the built bundle on a phone: how far rest and torchlight go, and what it says about it.
// Screenshots: SPD_SHOTS=<dir>
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./torchworn_title');

(async () => {
  const root = path.join(__dirname, '../static/games');
  const server = http.createServer((req, res) => {
    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<div id="arena" style="width:100vw;height:100vh"></div><script>window.UI={}</script><script type="module" src="/torchworn.js"></script>');
    }
    const name = path.basename(req.url || '');
    if (name.endsWith('.woff2')) { res.writeHead(200, { 'Content-Type': 'font/woff2' }); return fs.createReadStream(path.join(root, '..', 'fonts', name)).pipe(res); }
    if (!/^torchworn(-three|-chunk-[\w.-]+)?\.js$|^torchworn\.css$/.test(name) || !fs.existsSync(path.join(root, name))) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': name.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8' });
    fs.createReadStream(path.join(root, name)).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.endsWith('/favicon.ico')) errors.push(m.text()); });
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      window.webglContexts = [];
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        const context = getContext.call(this, type, ...args);
        if (type === 'webgl2' && context && !window.webglContexts.includes(context)) window.webglContexts.push(context);
        return context;
      };
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.addStyleTag({ url: '/torchworn.css' });
    await page.evaluate(() => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render({ code: 'DESC', gameNo: 1, phase: 'playing', me: { id: 'p1' }, torchworn: { seed: 'DESCENT-13', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
    });
    const shot = async (name) => {
      if (!process.env.SPD_SHOTS) return;
      fs.mkdirSync(process.env.SPD_SHOTS, { recursive: true });
      const cdp = await page.context().newCDPSession(page);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(process.env.SPD_SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
      await cdp.detach();
    };
    await page.waitForSelector('[data-spd-bag]', { timeout: 60000 });
    await passTitle(page);
    const setUp = (depth) => page.evaluate((d) => {
      const e = window.__spdDebug.engine();
      e.state.boonOffer = [];
      e.debugJumpFloor(d);
      e.state.boonOffer = [];
      const f = e.getFloor();
      Object.assign(f, { enemies: [], sconces: [], torches: [], campfires: [] });
      for (const t of f.tiles) if (t.type === 39) t.type = 2; // a brazier is a fire too, and a fire mends past the mark
      Object.assign(e.state.hero, { hp: Math.round(e.state.hero.maxHp * 0.3), sanity: 40, inventory: e.state.hero.inventory.filter((i) => i.templateId !== 'artifact_chalice') });
      e.debugSetTorch(900);
      e.events.emit({ type: 'state_updated' });
    }, depth);
    const ticks = () => page.locator('.tw-gauge-tick').count();
    const read = () => page.evaluate(() => { const h = window.__spdDebug.engine().state.hero; return { hp: h.hp, max: h.maxHp, sanity: h.sanity, line: window.__spdDebug.engine().restsTo() }; });

    // floors 1 and 2 mend everything, so there is no line to draw
    await setUp(2);
    await page.waitForTimeout(800);
    assert.equal(await ticks(), 0, 'no marks on floor 2');
    assert.equal((await read()).line, (await read()).max);

    // floor 12: both gauges carry their mark, and resting stops at it
    await setUp(12);
    await page.waitForTimeout(800);
    assert.equal(await ticks(), 2, 'a mark on health and one on sanity');
    await shot('floor12-before-rest');
    for (let i = 0; i < 12; i++) await page.evaluate(() => { const e = window.__spdDebug.engine(); e.debugSetTorch(900); e.restUntilHealed(); });
    await page.evaluate(() => { const e = window.__spdDebug.engine(); e.debugSetTorch(900); e.debugPassTurns(50); });
    const rested = await read();
    assert.ok(rested.line < rested.max, 'rest has a limit here');
    assert.equal(rested.hp, rested.line, 'rest ends at the mark');
    assert.ok(rested.sanity >= 85 && rested.sanity < 88, `a torch steadies to its mark: ${rested.sanity}`);
    await page.waitForTimeout(1200);
    await shot('floor12-rested');
    const title = await page.locator('[data-testid="sanity-chip"]').getAttribute('title');
    assert.match(title, /a fire would do more/, `the gauge says why it stopped: ${title}`);
    assert.deepEqual(errors, []);
    console.log('Built bundle: rest and torchlight stop at their marks on floor 12, floor 2 has none, no browser errors');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
