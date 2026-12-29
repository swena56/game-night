// Exercises the shipped bundle on an emulated phone with a large shop sell list.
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
      window.UI.torchworn.render({ code: 'SHOP', gameNo: 1, phase: 'playing', me: { id: 'p1' }, torchworn: { seed: 'PHONE-SHOP', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: () => {} });
    });
    await page.waitForSelector('[data-spd-bag]', { timeout: 60000 });
    await passTitle(page);
    await page.evaluate(() => {
      const e = window.__spdDebug.engine();
      e.state.boonOffer = []; // skip the opening boon draft
      const ids = ['dagger', 'studded_gloves', 'rapier', 'cudgel', 'wand_lightning', 'ring_haste', 'potion_healing', 'scroll_upgrade'];
      for (let i = 0; i < 5; i++) for (const id of ids) e.debugSpawnItem(id, i);
      const f = e.getFloor();
      f.tiles[e.state.hero.y * f.width + e.state.hero.x].roomId = 0;
      f.rooms[0].kind = 'shop';
      e.events.emit({ type: 'state_updated' });
    });
    await page.getByRole('button', { name: 'Shop', exact: true }).click();
    await page.locator('.spd-shop-modal').locator('[data-tab=sell]').click();
    // the merchant asks before taking anything worth keeping
    const sellOne = async () => {
      await page.locator('.spd-shop-modal .spd-sell-one:enabled').first().click();
      const yes = page.locator('.spd-mk-confirm .spd-btn-accent');
      if (await yes.count()) await yes.click();
      await yes.waitFor({ state: 'detached' });
    };
    const gold = await page.evaluate(() => window.__spdDebug.engine().state.hero.gold);
    await sellOne();
    assert.ok(await page.evaluate((old) => window.__spdDebug.engine().state.hero.gold > old, gold), 'selling must award gold');
    // the forged shop gets its merchant, and so its stalls, when it first opens: let them be built before measuring
    await page.waitForTimeout(1500);
    const before = await page.evaluate(() => ({ ...window.__spdDebug.renderer().renderer.info.memory }));
    for (let i = 0; i < 12; i++) {
      await page.locator('.spd-shop-modal').locator('[data-tab=wares]').click();
      await page.locator('.spd-shop-modal').locator('[data-tab=sell]').click();
      await sellOne();
    }
    const after = await page.evaluate(() => ({ ...window.__spdDebug.renderer().renderer.info.memory }));
    assert.ok(after.textures <= before.textures + 4 && after.geometries <= before.geometries + 20,
      `shop interactions should not continually accumulate GPU resources: ${JSON.stringify({ before, after })}`);
    assert.equal(await page.evaluate(() => window.webglContexts.length), 1, 'phone shop must not create a second WebGL context');
    const graphics = await page.evaluate(() => {
      const renderer = window.__spdDebug.renderer();
      return { pixelRatio: renderer.renderer.getPixelRatio(), antialias: renderer.renderer.getContext().getContextAttributes().antialias,
        samples: renderer.composerTarget.samples };
    });
    // 1 on a slow machine; since 1.9.1 Automatic goes up to 1.5 where there is room, and never further on a phone
    assert.ok(graphics.pixelRatio >= 1 && graphics.pixelRatio <= 1.5, `a phone draws at most 1.5 pixels a point, not ${graphics.pixelRatio}`);
    assert.deepEqual({ ...graphics, pixelRatio: 1 }, { pixelRatio: 1, antialias: false, samples: 0 }, 'phone GPU load should stay bounded at high device pixel ratios');
    assert.deepEqual(errors, []);
    console.log('Production bundle phone shop: repeated sales, bounded GPU resources, one context, no browser errors');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
