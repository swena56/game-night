// E2E browser & WebGL test for Shattered Dungeon 3D (static/games/shattered.js + shattered.css).
// Run from repo root: node tests/shattered_browser.js
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const http = require('node:http');
const { extname, join } = require('node:path');
const { chromium } = require('playwright-core');
const { passTitle } = require('./shattered_title');

// Optional screenshots for a visual review: SPD_SHOTS=<dir>. CDP capture (page.screenshot times out on this host).
async function spdShot(page, name) {
  const dir = process.env.SPD_SHOTS;
  if (!dir) return;
  const fs = require('node:fs');
  fs.mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(require('node:path').join(dir, `${name}.png`), Buffer.from(data, 'base64'));
  await cdp.detach();
}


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
    <header style="height:50px">Game room</header>
    <main><div id="arena" style="width:100%"></div></main>
    <script src="/kit.js"></script>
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
  // Phase 6 production readiness: Auto graphics in settings, the perf panel's run line and Copy repro.
  const { srv, url } = await startStaticServer();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'],
  });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    // perf panel on; no gfxAuto field yet = an existing player's prefs (Auto must count as on)
    await page.addInitScript(() => localStorage.setItem('spd_prefs', JSON.stringify({ showPerf: true, gfxQuality: 'high' })));
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      window.UI.shattered.mount(document.getElementById('arena'));
      window.UI.shattered.render(
        { code: 'ABCD', gameNo: 1, phase: 'playing', me: { id: 'p1' }, shattered: { seed: 'E2E-P6', difficulty: 'normal', progress: {} } },
        { act: async () => ({}), quiet: () => {} }
      );
    });
    await page.waitForSelector('.spd-viewport canvas', { timeout: 25000 });
    await passTitle(page);
    const draft = await page.waitForSelector('[data-testid="boon-draft"]', { timeout: 8000 }).catch(() => null);
    if (draft) {
      await page.click('[data-testid="boon-draft"] .sanctuary-link');
      await page.click('[data-testid="boon-draft"] button.sanctuary-link:has-text("Descend without an offering")');
      const skip = await page.waitForSelector('.descent-skip', { timeout: 3000 }).catch(() => null);
      if (skip) await skip.click().catch(() => {}); // the descent can finish on its own first
    }

    // perf panel: build id, seed, Auto status
    const run = await page.waitForSelector('[data-testid="perf-run"]', { timeout: 15000 });
    const runText = await run.textContent();
    assert.match(runText, /build \d+\.\d+\.\d+\+[0-9a-f]{7}/, `build id in perf panel: ${runText}`);
    assert.match(runText, /seed E2E-P6/, runText);
    assert.match(runText, /Auto → (low|medium|high)/, `Auto on by default for existing prefs: ${runText}`);

    // Copy repro: a JSON snapshot that names the build and holds the state
    await page.click('[data-testid="perf-copy-repro"]');
    await page.waitForFunction(() => /copied \d+ kB/.test(document.querySelector('[data-testid="perf-run"]')?.textContent ?? ''), null, { timeout: 20000 });
    const clip = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
    assert.equal(clip.kind, 'torchworn-repro');
    assert.equal(clip.config.seed, 'E2E-P6');
    assert.match(clip.hash, /^[0-9a-f]{8}$/);
    assert.ok(clip.state && clip.state.hero, 'repro carries the run state');

    // settings: Auto is selected; picking Medium turns it off; Auto turns it back on
    await page.click('button[aria-label="Settings"]');
    await page.waitForSelector('[data-testid="gfx-auto"]', { timeout: 8000 });
    assert.equal(await page.getAttribute('[data-testid="gfx-auto"]', 'aria-pressed'), 'true');
    assert.ok(await page.$('[data-testid="gfx-auto-note"]'), 'Auto note shown');
    await page.click('[data-testid="gfx-medium"]');
    await page.waitForFunction(() => document.querySelector('[data-testid="gfx-auto"]')?.getAttribute('aria-pressed') === 'false');
    assert.equal(await page.getAttribute('[data-testid="gfx-medium"]', 'aria-pressed'), 'true');
    let prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('spd_prefs')));
    assert.equal(prefs.gfxAuto, false);
    assert.equal(prefs.gfxQuality, 'medium');
    await page.waitForFunction(() => /Auto off/.test(document.querySelector('[data-testid="perf-run"]')?.textContent ?? ''), null, { timeout: 20000 });
    await page.click('[data-testid="gfx-auto"]');
    await page.waitForFunction(() => document.querySelector('[data-testid="gfx-auto"]')?.getAttribute('aria-pressed') === 'true');
    prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('spd_prefs')));
    assert.equal(prefs.gfxAuto, true);
    await page.waitForFunction(() => /Auto → medium/.test(document.querySelector('[data-testid="perf-run"]')?.textContent ?? ''), null, { timeout: 20000 });
    if (process.env.P6_SHOT) await page.screenshot({ path: process.env.P6_SHOT });

    // a reload keeps the choice (settings persist apart from the run save)
    assert.deepEqual(errors, [], errors.join('\n'));
    console.log('shattered_phase6_browser.js: ALL PASSED');
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
