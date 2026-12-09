// E2E browser & WebGL test for Shattered Dungeon 3D (static/games/shattered.js + shattered.css).
// Run from repo root: node tests/shattered_browser.js
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const http = require('node:http');
const { extname, join } = require('node:path');
const { chromium } = require('playwright-core');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

function startStaticServer() {
  const staticDir = join(__dirname, '../static');
  const html = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="stylesheet" href="/games/shattered.css">
    <style>html,body{margin:0;padding:0;width:100%;height:100%;background:#111;}</style>
    <div id="arena" style="width:100vw;height:100vh;"></div>
    <script>window.UI = {};</script>
    <script src="/games/shattered-three.js"></script>
    <script src="/games/shattered.js"></script>`;
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = new URL(req.url, 'http://127.0.0.1').pathname;
      if (p === '/') {
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        return res.end(html);
      }
      if (p === '/favicon.ico') {
        res.writeHead(204);
        return res.end();
      }
      const fp = join(staticDir, p);
      if (!existsSync(fp)) {
        res.writeHead(404);
        return res.end('Not found');
      }
      res.writeHead(200, { 'Content-Type': MIME[extname(fp)] || 'application/octet-stream' });
      res.end(readFileSync(fp));
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

(async () => {
  const { srv, url } = await startStaticServer();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'],
  });
  const errors = [];
  let page;
  try {
    page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console.error: ${m.text()}`);
    });

    await page.goto(url, { waitUntil: 'networkidle' });

    const mounted = await page.evaluate(() => {
      if (!window.UI || !window.UI.shattered) return false;
      const arena = document.getElementById('arena');
      window.UI.shattered.mount(arena);
      window.UI.shattered.render(
        {
          code: 'ABCD',
          gameNo: 1,
          phase: 'playing',
          me: { id: 'p1' },
          shattered: { seed: 'E2E-SEED-1', difficulty: 'normal', progress: {} },
        },
        { act: async () => ({}), quiet: () => {} }
      );
      return true;
    });
    assert.equal(mounted, true, 'window.UI.shattered should mount');

    await page.waitForSelector('.spd-viewport canvas', { timeout: 25000 });
    await page.waitForSelector('.spd-hero-panel', { timeout: 15000 });

    await page.keyboard.press('Escape'); // Dismiss the first-run tip.

    const floorText = await page.textContent('.spd-floor-badge');
    assert.ok(floorText && floorText.includes('Sunken Cisterns · Floor 1/25'), `Expected Floor 1/25 badge, got: ${floorText}`);

    // Wait 1 turn via Space key and verify turn counter increments
    await page.keyboard.press('Space');
    await page.waitForTimeout(150);
    const afterTurn = await page.textContent('.spd-floor-badge');
    assert.ok(afterTurn && afterTurn.includes('T1'), `Expected turn T1 after Space, got: ${afterTurn}`);

    // Open inventory modal via 'i' key
    await page.keyboard.press('i');
    await page.waitForSelector('.spd-modal', { timeout: 25000 });
    const invTitle = await page.textContent('.spd-modal-head h3');
    assert.ok(invTitle && invTitle.includes('Backpack'), `Expected Backpack modal, got: ${invTitle}`);

    // Close modal & unmount cleanly
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.UI.shattered.unmount());

    assert.deepEqual(errors, [], `Browser errors encountered: ${errors.join('; ')}`);
    console.log('shattered_browser.js: ALL PASSED');
  } catch (err) {
    if (errors.length) console.error('Captured browser errors:', errors);
    console.error(await page.locator('#arena').evaluate((arena) => ({ text: arena.textContent.slice(0, 400), canvases: arena.querySelectorAll('canvas').length, size: arena.getBoundingClientRect().toJSON() })));
    throw err;
  } finally {
    await browser.close();
    srv.close();
  }
})();
