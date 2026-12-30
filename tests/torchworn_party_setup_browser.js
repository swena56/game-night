// Torchworn 1.8: the first-launch offer and the aids, in a real party of two (a phone and a laptop) on a real party server.
//   node tests/torchworn_party_setup_browser.js [outDir]     (after `npm run build` in torchworn; GRAPHICS_GPU=1 to draw on the graphics chip)
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { lit } = require('./torchworn_title');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(os.tmpdir(), 'torchworn-party-setup');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const PAGE = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/torchworn.css">
<style>html,body{margin:0;width:100%;height:100%;background:#111;overflow:hidden}#arena{width:100vw;height:100vh}</style><div id="arena"></div>
<script>window.UI={};window.__SPD_COOP_URL__=location.origin</script><script type="module" src="/games/torchworn.js"></script>`;

function pages(coopPort) {
  const srv = http.createServer((req, res) => {
    const p = req.url.split('?')[0];
    if (p.startsWith('/coop-io')) {
      const to = http.request({ hostname: '127.0.0.1', port: coopPort, path: '/socket.io' + (req.url.slice(8) || '/'), method: req.method, headers: { ...req.headers, host: `127.0.0.1:${coopPort}` } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
      to.on('error', () => { res.writeHead(502); res.end(); });
      return req.pipe(to);
    }
    if (p === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(PAGE); }
    const f = path.join(ROOT, 'static', p);
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, url: `http://127.0.0.1:${srv.address().port}/` })));
}

const enter = (page, id) => page.evaluate((id) => {
  const players = [{ id: 'h1', name: 'Alice', bot: false }, { id: 'h2', name: 'Bo', bot: false }];
  window.UI.torchworn.mount(document.getElementById('arena'));
  window.UI.torchworn.render({ code: 'SETUP', gameNo: 1, phase: 'playing', host: 'h1', me: players.find((p) => p.id === id), players,
    torchworn: { seed: 'SETUP-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5, progress: {} } }, { act: async () => ({}), quiet: () => {} });
}, id);
/** The starting offering, as a player steps through it. */
async function descend(page) {
  const draft = page.locator('[data-testid="boon-draft"]');
  if (!(await draft.waitFor({ timeout: 60000 }).then(() => true, () => false))) return;
  await page.getByText('Skip introduction', { exact: true }).click();
  await page.getByText('Descend without an offering', { exact: true }).click();
  await lit(page);
  await page.evaluate(() => document.querySelector('.descent-skip')?.click());
}

(async () => {
  const coopPort = 18001 + Math.floor(Math.random() * 1000), saves = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-setup-'));
  const coop = spawn('npx', ['tsx', 'server/index.ts'], { cwd: path.join(ROOT, 'torchworn'), env: { ...process.env, COOP_PORT: String(coopPort), COOP_SAVE_DIR: saves }, stdio: 'ignore', detached: true });
  const { srv, url } = await pages(coopPort);
  const t0 = Date.now(), passed = (what) => console.log(`${((Date.now() - t0) / 1000).toFixed(0).padStart(4)} s  ${what}`);
  const errors = [];
  let browser;
  try {
    for (let i = 0; ; i++) {
      if (await fetch(`http://127.0.0.1:${coopPort}/health`).then((r) => r.ok, () => false)) break;
      if (i > 150) throw new Error('the party server did not start');
      await new Promise((r) => setTimeout(r, 200));
    }
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', '--no-proxy-server',
      ...(process.env.GRAPHICS_GPU ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] });
    const open = async (id, viewport, phone) => {
      const page = await (await browser.newContext({ viewport, hasTouch: phone, isMobile: phone })).newPage();
      page.setDefaultTimeout(90000); // a browser that has never drawn the game stands still while its shaders are made
      page.on('pageerror', (e) => errors.push(`${id}: ${e.message}`));
      await page.goto(url);
      await page.waitForFunction(() => window.UI.torchworn);
      await enter(page, id);
      return page;
    };
    const me = (page, id) => page.evaluate((id) => { const h = window.__spdCoop.state.heroes[id]; return { aids: h.aids, aid: h.aid }; }, id);
    const phone = await open('h1', { width: 390, height: 844 }, true), laptop = await open('h2', { width: 1280, height: 720 }, false);
    await phone.waitForSelector('.spd-party-card[data-ally-id="h2"]', { state: 'attached' }); // there, though the altar still hides it
    await descend(phone);
    await descend(laptop);
    passed('two people are in one dungeon');

    const card = phone.locator('[data-testid="easy-card"]');
    await card.waitFor();
    await phone.waitForTimeout(700);
    await phone.screenshot({ path: path.join(OUT, 'phone-card.png') });
    await phone.locator('[data-testid="easy-open"]').click();
    await phone.locator('[data-testid="aid-thick_skin"]').check();
    await phone.locator('[data-testid="easy-size-115"]').click();
    await phone.waitForTimeout(400);
    await phone.screenshot({ path: path.join(OUT, 'phone-open.png') });
    await laptop.waitForFunction(() => window.__spdCoop.state.heroes.h1.aids?.[0] === 'thick_skin');
    assert.deepEqual(await me(laptop, 'h1'), { aids: ['thick_skin'], aid: { hurt: 0.75 } });
    assert.equal((await me(phone, 'h2')).aid, undefined);
    passed('an aid reaches its own hero through the server, and no other');

    await phone.locator('[data-testid="easy-skip"]').click();
    await card.waitFor({ state: 'detached' });
    await laptop.waitForTimeout(300);
    await laptop.screenshot({ path: path.join(OUT, 'laptop-card.png') });
    await laptop.locator('[data-testid="easy-skip"]').click();
    await laptop.locator('[data-testid="easy-card"]').waitFor({ state: 'detached' });
    const kept = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('spd_prefs')));
    assert.equal((await kept(laptop)).easyOffered, true);
    assert.equal((await kept(phone)).uiScale, 115);
    passed('skipping puts the card away');

    await laptop.reload();
    await laptop.waitForFunction(() => window.UI.torchworn);
    await enter(laptop, 'h2');
    await laptop.waitForSelector('.spd-party-card[data-ally-id="h1"]', { state: 'attached' });
    await laptop.waitForTimeout(1500);
    assert.equal(await laptop.locator('[data-testid="easy-card"]').count(), 0);
    assert.deepEqual((await me(laptop, 'h1')).aids, ['thick_skin']);
    passed('it is not offered twice, and the aid is still there after coming back');
    const modes = JSON.parse(fs.readFileSync(path.join(saves, 'mode-counts.json'), 'utf-8'));
    assert.deepEqual(Object.values(modes), [{ coop: { matches: 1, together: 1 } }]);
    passed('the start was counted once');
    assert.deepEqual(errors, []);
    console.log(`ok; screenshots in ${OUT}`);
  } catch (e) {
    // what each player was looking at
    for (const [i, page] of (browser?.contexts() ?? []).flatMap((c) => c.pages()).entries()) {
      await page.screenshot({ path: path.join(OUT, `failed-${i}.png`), timeout: 15000 }).catch(() => {});
      console.log(`page ${i}:`, await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 300)).catch(() => 'no answer'));
    }
    if (errors.length) console.log('page errors', errors);
    throw e;
  } finally {
    await browser?.close();
    srv.close();
    try { process.kill(-coop.pid); } catch { /* already gone */ }
    fs.rmSync(saves, { recursive: true, force: true });
  }
})().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
