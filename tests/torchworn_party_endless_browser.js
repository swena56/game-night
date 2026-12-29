// Torchworn: a party that has won a full descent goes on below floor 25 from the summary, in the shipped bundle.
// Run from the repo root: NODE_PATH=tests/node_modules node tests/torchworn_party_endless_browser.js   (SPD_SHOTS=<dir> for pictures)
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');

const STATIC = path.join(__dirname, '../static');
const MIME = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function shot(page, name) {
  if (!process.env.SPD_SHOTS) return;
  fs.mkdirSync(process.env.SPD_SHOTS, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(process.env.SPD_SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
  await cdp.detach();
}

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
    const p = new URL(req.url, 'http://x').pathname;
    if (p === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(page); }
    const file = path.join(STATIC, path.normalize(p));
    if (p === '/favicon.ico' || !file.startsWith(STATIC) || !fs.existsSync(file)) { res.writeHead(p === '/favicon.ico' ? 204 : 404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

async function mount(page, url, room) {
  await page.goto(url);
  await page.evaluate((r) => {
    window.UI.torchworn.mount(document.getElementById('arena'));
    window.UI.torchworn.render(r, { act: async () => ({}), quiet: () => {} });
  }, room);
}

(async () => {
  const coopPort = 19001 + Math.floor(Math.random() * 900);
  const saves = fs.mkdtempSync(path.join(os.tmpdir(), 'spd-party-'));
  const coop = spawn('node', ['--import', 'tsx', '../tests/torchworn_party_win_server.ts'], { cwd: path.join(__dirname, '../torchworn'), env: { ...process.env, COOP_PORT: String(coopPort), COOP_SAVE_DIR: saves }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((r) => coop.stdout.on('data', (d) => /ready/.test(String(d)) && r()));
  const srv = await serve(coopPort);
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const errors = [];
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
    const page = await (await browser.newContext({ viewport: { width: 485, height: 900 } })).newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await mount(page, url, { code: 'ENDL', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'h1', name: 'Alice' }, players: [{ id: 'h1', name: 'Alice', bot: false }, { id: 'b1', name: 'Lyra', bot: true }], torchworn: { seed: 'PARTY-END', difficulty: 'normal', maxDepth: 25, progress: {} } });
    await page.waitForSelector('.spd-party-card[data-ally-id="b1"]', { timeout: 120000 });
    const party = () => page.evaluate(() => { const s = window.__spdCoop.state; return { status: s.status, depth: s.currentDepth, endless: Boolean(s.settings.endless), contract: Boolean(s.abyssalContract) }; });
    for (const t of ['Skip introduction', 'Descend without an offering']) {
      const b = page.getByText(t, { exact: true });
      if (await b.count()) { await b.first().click(); await wait(800); }
    }
    if (await page.locator('.spd-tip-card:not(.spd-easy-card)').count()) await page.keyboard.press('Escape'); // with no tip to close it opens the menu
    for (let i = 0; i < 6 && (await party()).status !== 'victory'; i++) { await page.locator('button[aria-label=Wait]').click(); await wait(2500); }
    assert.equal((await party()).status, 'victory');
    const on = page.locator('button', { hasText: 'Continue Party into Endless' });
    await on.waitFor({ timeout: 30000 });
    await shot(page, 'party-win');
    await on.click();
    await page.waitForFunction(() => window.__spdCoop.state.currentDepth === 26, undefined, { timeout: 30000, polling: 200 });
    assert.deepEqual(await party(), { status: 'playing', depth: 26, endless: true, contract: true });
    await page.locator('[data-testid="play-again"]').waitFor({ state: 'detached', timeout: 10000 });
    await shot(page, 'party-26');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 485, 'the page spills sideways');
    assert.deepEqual(errors, []);
    console.log('party endless: ok');
  } finally {
    if (browser) await browser.close();
    srv.close();
    coop.kill('SIGTERM');
    fs.rmSync(saves, { recursive: true, force: true });
  }
})().catch((e) => { console.error(e); process.exit(1); });
