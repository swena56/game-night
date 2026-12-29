// Real Multiplayer E2E Browser & WebGL Test for Torchworn.
// Spins up the real authoritative Node Co-op server + HTTP proxy (/coop-io) + separate Chromium browser contexts
// (Desktop + Mobile) to verify live synchronization, autonomous bot movement, combat, UI feedback, and camera controls.
// Run from repo root: node tests/torchworn_coop_browser.js
const assert = require('node:assert/strict');
const { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const { extname, join } = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright-core');
const { passAltar } = require('./torchworn_title');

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


// Drawn in software by default, as in the CI. SPD_ANGLE=gl draws on this machine's graphics card: up to three pages at once hold
// each other up for 20 s and more without one, and a wait that runs out then says nothing about the game.
const BROWSER_ARGS = ['--headless=new', '--no-sandbox', '--no-proxy-server',
  ...(process.env.SPD_ANGLE ? [`--use-angle=${process.env.SPD_ANGLE}`, '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

// This checks playing together, not pictures, and up to three views are drawn at once without a graphics card.
const lowGraphics = (ctx) => ctx.addInitScript(() => {
  if (!localStorage.getItem('spd_prefs')) localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: 'low', autoQuality: false }));
});

// How long a page may take until its party is on screen. Two or three pages start here without a graphics card, and each is held up
// for 20 s and more by its 3D view: a tight limit only measures the machine. The time it really took is printed.
const START_MS = 90000;
async function partyOnScreen(pg, who) {
  const t = Date.now();
  await pg.waitForFunction(() => document.querySelector('.spd-party-card[data-ally-id="b1"]') !== null, undefined, { polling: 200, timeout: START_MS });
  console.log(`[e2e] ${who}: the party is on screen after ${Math.round((Date.now() - t) / 1000)} s`);
}

// The run opens at the Sanctuary (starting offering): step through it as a player does, then close any tip.
async function enterDungeon(pg) {
  await passAltar(pg).catch(async (e) => { await spdShot(pg, 'altar_stays'); throw e; });
  await pg.waitForTimeout(300); // a hint, if one is due, is up by then
  const skip = pg.locator('.descent-skip');
  if (await skip.count()) await skip.click().catch(() => {});
  // its own button, in the page: a hint that has just closed by itself would let Escape through, and that opens the pause
  await pg.evaluate(() => [...document.querySelectorAll('.spd-tip-card .spd-btn')].pop()?.click());
}

function waitForHealth(port, timeoutMs = 45000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const poll = () => {
      const req = http.get(`http://127.0.0.1:${port}/health`, (res) => {
        if (res.statusCode === 200) return resolve();
        res.resume();
        retry();
      });
      req.on('error', retry);
    };
    const retry = () => {
      if (Date.now() - start > timeoutMs) return reject(new Error(`Co-op server on port ${port} did not become healthy`));
      setTimeout(poll, 200);
    };
    poll();
  });
}

function startStaticWithCoopProxy(coopPort) {
  const staticDir = join(__dirname, '../static');
  const html = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="stylesheet" href="/games/torchworn.css">
    <style>html,body{margin:0;padding:0;width:100%;height:100%;background:#111;overflow:hidden;}</style>
    <div id="arena" style="width:100vw;height:100vh;"></div>
    <script>window.UI = {}; window.__SPD_COOP_URL__ = window.location.origin;</script>
    <script type="module" src="/games/torchworn.js"></script>`;

  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      if (req.url && (req.url === '/coop-io' || req.url.startsWith('/coop-io/'))) {
        const suffix = req.url.slice('/coop-io'.length) || '/';
        const targetPath = '/socket.io' + (suffix.startsWith('/') ? suffix : '/' + suffix);
        const proxyReq = http.request(
          {
            hostname: '127.0.0.1',
            port: coopPort,
            path: targetPath,
            method: req.method,
            headers: { ...req.headers, host: `127.0.0.1:${coopPort}` },
          },
          (proxyRes) => {
            res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
            proxyRes.pipe(res);
          }
        );
        proxyReq.on('error', () => {
          res.writeHead(502);
          res.end('Co-op proxy error');
        });
        req.pipe(proxyReq);
        return;
      }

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
  const coopPort = 18001 + Math.floor(Math.random() * 1000);
  const saveDir = mkdtempSync(join(os.tmpdir(), 'spd-e2e-coop-'));
  const shotDir = process.env.SHOT_DIR || '';
  if (shotDir) mkdirSync(shotDir, { recursive: true });

  // Launch real Node Co-op server: the precompiled one the image ships (npm run build:server) when built, else tsx
  const builtServer = existsSync(join(__dirname, '../torchworn/dist/server.mjs'));
  const coopProc = spawn(
    builtServer ? 'node' : 'npx',
    builtServer ? ['dist/server.mjs'] : ['tsx', 'server/index.ts'],
    {
      cwd: join(__dirname, '../torchworn'),
      env: { ...process.env, COOP_PORT: String(coopPort), COOP_SAVE_DIR: saveDir },
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true, // a group of its own: npx starts the server as a grandchild, which a plain kill leaves running
    }
  );
  let serverStderr = '';
  coopProc.stderr.on('data', (d) => { serverStderr += d.toString(); });

  const { srv, url } = await startStaticWithCoopProxy(coopPort);
  let browser;
  const errors = [];

  try {
    await waitForHealth(coopPort, 20000);

    // Note: if static server fell back to ephemeral port, defaultCoopServerUrl() targets :8001 unless overridden.
    // Let's make sure when testing against ephemeral port we point coop directly or use port 8000!
    // Check if static server bound port 8000 (which activates same-origin /coop-io proxy in CoopClient)
    const boundPort = new URL(url).port;
    console.log(`[e2e] Co-op server on :${coopPort}, Static+Proxy on :${boundPort}`);

    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: BROWSER_ARGS,
    });

    // =========================================================================
    // SCENARIO A: 1 Human + 1 Bot (Desktop) — verify bot moves autonomously while human is idle
    // =========================================================================
    const ctx1 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await lowGraphics(ctx1);
    const page1 = await ctx1.newPage();
    page1.on('pageerror', (e) => errors.push(`p1 pageerror: ${e.message}`));
    page1.on('console', (m) => { if (m.type() === 'error') errors.push(`p1 console.error: ${m.text()}`); });

    await page1.goto(url, { waitUntil: 'networkidle' });
    await page1.evaluate(() => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render(
        {
          code: 'E2EB1',
          gameNo: 1,
          phase: 'playing',
          host: 'h1',
          me: { id: 'h1', name: 'Alice' },
          players: [
            { id: 'h1', name: 'Alice', bot: false },
            { id: 'b1', name: 'Lyra (Bot)', bot: true },
          ],
          torchworn: { seed: 'E2E-BOT-LIVE-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 10, progress: {} },
        },
        { act: async () => ({}), quiet: () => {} }
      );
    });

    await page1.waitForFunction(() => document.querySelector('.spd-viewport canvas') !== null, undefined, { polling: 200, timeout: START_MS });
    try {
      await partyOnScreen(page1, 'one person and a bot');
    } catch (e) {
      console.error('[e2e] DOM text on p1 timeout:', await page1.evaluate(() => document.body.innerText.slice(0, 600)));
      throw e;
    }
    await enterDungeon(page1);

    const initialBadge = await page1.textContent('.spd-floor-badge');
    // Wait for autonomous bot heartbeat ticks while Alice does nothing
    await page1.waitForTimeout(2200);
    const afterBotTicksBadge = await page1.textContent('.spd-floor-badge');
    const botCardText = await page1.textContent('.spd-party-card[data-ally-id="b1"]');
    console.log('[e2e] Scenario A (1H+1B):', { initialBadge, afterBotTicksBadge, botCardText });
    assert.ok(botCardText && botCardText.includes('Lyra'), `Expected bot card, got: ${botCardText}`);
    // Either turn counter advanced from autonomous bot ticks, or combat began immediately
    const inCombatA = (await page1.locator('[data-testid="coop-combat-banner"]').count()) > 0;
    assert.ok(afterBotTicksBadge !== initialBadge || inCombatA, 'Bot should autonomously advance turns or initiate combat while human is idle');

    // Verify human input (Space wait, camera Q/E rotate, Inventory I without errors)
    await page1.keyboard.press('q');
    await page1.keyboard.press('e');
    await page1.keyboard.press('Space');
    await page1.waitForTimeout(400);
    await page1.keyboard.press('i');
    await page1.waitForSelector('.spd-inv-modal', { timeout: 20000 });
    // Change actual server-owned equipment while the bot is advancing the match.
    const weaponId = await page1.evaluate(() => window.__spdCoop.state.heroes.h1.equipment.weapon.id);
    await page1.locator('.spd-inv-modal .spd-equip-card').filter({ hasText: 'Notched Shortsword' }).click();
    await page1.locator('.spd-inspector-actions button').filter({ hasText: 'Unequip' }).click();
    await page1.waitForFunction(() => !window.__spdCoop.state.heroes.h1.equipment.weapon, undefined, { timeout: 20000 });
    await page1.locator('.spd-inspector-actions button').filter({ hasText: 'Equip Weapon' }).click();
    await page1.waitForFunction((id) => window.__spdCoop.state.heroes.h1.equipment.weapon?.id === id, weaponId, { timeout: 20000 });
    assert.equal(await page1.locator('.spd-crash').count(), 0, 'equipment changes should not crash the view');
    await page1.keyboard.press('Escape');

    if (shotDir) await page1.screenshot({ path: join(shotDir, 'scenario_a_1h_1b_desktop.png'), animations: 'disabled', timeout: 60000 });
    // The same seat from another device is refused: it must say so, not drop into a solo run in silence.
    await page1.setViewportSize({ width: 240, height: 160 }); // two full 3D pages on one software renderer take over a minute to start
    const ctxTaken = await browser.newContext({ viewport: { width: 390, height: 700 } });
    await lowGraphics(ctxTaken);
    const pageTaken = await ctxTaken.newPage();
    const takenLog = [];
    const takenAt = Date.now();
    pageTaken.on('console', (m) => takenLog.push(m.text().slice(0, 200)));
    pageTaken.on('pageerror', (e) => takenLog.push(`pageerror ${e.message.slice(0, 300)}`));
    await pageTaken.goto(url, { waitUntil: 'networkidle' });
    await pageTaken.evaluate(() => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render(
        {
          code: 'E2EB1', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'h1', name: 'Alice' },
          players: [{ id: 'h1', name: 'Alice', bot: false }, { id: 'b1', name: 'Lyra (Bot)', bot: true }],
          torchworn: { seed: 'E2E-BOT-LIVE-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 10, progress: {} },
        },
        { act: async () => ({}), quiet: () => {} }
      );
    });
    await pageTaken.locator(".spd-toast").getByText("Couldn't join the party: That hero is already taken by another device.").waitFor({ timeout: 90000 }).catch(async (e) => {
      console.error('[e2e] refused page:', takenLog.join(' | '), await pageTaken.evaluate(() => document.body.innerText.slice(0, 500)));
      await spdShot(pageTaken, 'seat_refused_missing');
      throw e;
    });
    const covered = await pageTaken.evaluate(() => {
      const t = document.querySelector('.spd-toast');
      const r = t.getBoundingClientRect();
      t.style.pointerEvents = 'auto';
      const over = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return t.contains(over) ? false : `${over?.tagName}.${over?.className} over ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;
    });
    assert.equal(covered, false, 'the refusal must be on top, not behind the Sanctuary');
    await spdShot(pageTaken, 'seat_refused');
    console.log(`[e2e] A refused seat says why (${Math.round((Date.now() - takenAt) / 1000)} s)`);
    await ctxTaken.close();
    await ctx1.close();

    // =========================================================================
    // SCENARIO B: Full 4-Player Party (2 Humans + 2 Bots) across Desktop + Mobile (2 independent browser processes)
    // =========================================================================
    const browserMob = await chromium.launch({
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: BROWSER_ARGS,
    });
    const ctxDesk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await lowGraphics(ctxDesk);
    const ctxMob = await browserMob.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await lowGraphics(ctxMob);
    const pDesk = await ctxDesk.newPage();
    const pMob = await ctxMob.newPage();
    pDesk.on('pageerror', (e) => errors.push(`desk pageerror: ${e.message}`));
    pMob.on('pageerror', (e) => errors.push(`mob pageerror: ${e.message}`));
    pDesk.on('console', (m) => { if (m.type() === 'error') errors.push(`desk console.error: ${m.text()}`); });
    pMob.on('console', (m) => { if (m.type() === 'error') errors.push(`mob console.error: ${m.text()}`); });
    pDesk.on('response', (response) => { if (response.status() >= 400) console.error(`[e2e] desk HTTP ${response.status()} ${new URL(response.url()).pathname}`); });

    const sharedPlayers = [
      { id: 'h1', name: 'Alice', bot: false },
      { id: 'h2', name: 'Bob', bot: false },
      { id: 'b1', name: 'Lyra (Bot)', bot: true },
      { id: 'b2', name: 'Orin (Bot)', bot: true },
    ];
    const sharedState = { seed: 'E2E-4P-LIVE-2', difficulty: 'normal', heroClass: 'warrior', maxDepth: 10, progress: {} };

    await Promise.all([
      pDesk.goto(url, { waitUntil: 'networkidle' }),
      pMob.goto(url, { waitUntil: 'networkidle' }),
    ]);

    await pDesk.evaluate(({ players, sh }) => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render(
        { code: 'MP4P', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'h1', name: 'Alice' }, players, torchworn: sh },
        { act: async () => ({}), quiet: () => {} }
      );
    }, { players: sharedPlayers, sh: sharedState });

    await partyOnScreen(pDesk, 'computer');

    await pMob.evaluate(({ players, sh }) => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render(
        { code: 'MP4P', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'h2', name: 'Bob' }, players, torchworn: sh },
        { act: async () => ({}), quiet: () => {} }
      );
    }, { players: sharedPlayers, sh: sharedState });

    try {
      await partyOnScreen(pMob, 'phone');
    } catch (e) {
      console.error('[e2e] pMob DOM text on timeout:', await pMob.evaluate(() => ({
        text: document.body.innerText.slice(0, 600),
        cards: document.querySelectorAll('.spd-party-card').length,
        cardStyles: [...document.querySelectorAll('.spd-party-card')].map((el) => ({
          id: el.getAttribute('data-ally-id'),
          rect: el.getBoundingClientRect().toJSON(),
          display: getComputedStyle(el).display,
        })),
      })));
      throw e;
    }
    for (const pg of [pDesk, pMob]) await enterDungeon(pg);

    // Both clients must see 3 ally cards each (4 total party members)
    const deskAllies = await pDesk.locator('.spd-party-card').count();
    const mobAllies = await pMob.locator('.spd-party-card').count();
    assert.equal(deskAllies, 3, `Desktop should display 3 teammates, saw ${deskAllies}`);
    assert.equal(mobAllies, 3, `Mobile should display 3 teammates, saw ${mobAllies}`);

    for (const [pg, width, height] of [[pMob, 390, 780], [pDesk, 1100, 760], [pDesk, 1600, 1000]]) {
      await pg.setViewportSize({ width, height });
      await pg.waitForTimeout(300);
      const cards = await pg.locator('.spd-party-card').evaluateAll((nodes) => nodes.map((node) => {
        const r = node.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      }));
      for (const card of cards) {
        assert.ok(card.width > 0 && card.height > 0 && card.left >= -1 && card.top >= -1 && card.right <= width + 1 && card.bottom <= height + 1,
          `Party card escapes ${width}x${height}: ${JSON.stringify(card)}`);
      }
      // the action dock and quickslots stay on screen with a 4-hero party panel up
      const dock = await pg.evaluate(() => [...document.querySelectorAll('.spd-dock, .spd-hud-bottom')].map((el) => el.getBoundingClientRect().toJSON()));
      for (const d of dock) {
        assert.ok(d.height === 0 || (d.bottom <= height + 1 && d.top >= -1), `Dock escapes ${width}x${height}: ${JSON.stringify(d)}`);
      }
      await spdShot(pg, `coop-party-${width}x${height}`);
      // phase 7 §3: the backpack opened over a full party panel stays on screen and above the cards
      await pg.keyboard.press('i');
      await pg.waitForSelector('.spd-inv-modal', { timeout: 20000 }).catch(async (e) => { await spdShot(pg, `bag_missing-${width}`); throw e; });
      // measured where it comes to rest: it opens with an 8px rise, and a busy machine can still be on its first frame here
      await pg.evaluate(() => {
        const box = document.querySelector('.spd-inv-modal');
        return Promise.all([box, box.parentElement].flatMap((el) => el.getAnimations()).map((a) => a.finished.catch(() => {})));
      });
      const inv = await pg.evaluate(() => document.querySelector('.spd-inv-modal').getBoundingClientRect().toJSON());
      assert.ok(inv.left >= -1 && inv.top >= -1 && inv.right <= width + 1 && inv.bottom <= height + 1,
        `Backpack escapes ${width}x${height} with the party panel up: ${JSON.stringify(inv)}`);
      await spdShot(pg, `coop-party-bag-${width}x${height}`);
      await pg.keyboard.press('Escape');
      await pg.waitForTimeout(150);
    }

    // Both humans take synchronized actions (handles both exploration and combat!)
    for (let i = 0; i < 4; i++) {
      await pDesk.keyboard.press('Space');
      await pMob.keyboard.press('Space');
      await pDesk.waitForTimeout(350);
    }

    // let in-flight packets land (a single-core host can lag a client a few hundred ms) before comparing
    const parseTurn = (s) => Number((s.match(/T(\d+)/) || [0, 0])[1]);
    for (let w = 0; w < 25; w++) {
      const a = parseTurn((await pDesk.textContent('.spd-floor-badge')) || '');
      const b = parseTurn((await pMob.textContent('.spd-floor-badge')) || '');
      if (Math.abs(a - b) <= 1) break;
      await pDesk.waitForTimeout(200);
    }
    const deskFloor = await pDesk.textContent('.spd-floor-badge');
    const mobFloor = await pMob.textContent('.spd-floor-badge');
    console.log('[e2e] Scenario B (2H+2B Desktop/Mobile):', { deskFloor, mobFloor });
    // Extract turn numbers and assert synchronized within 1 turn (in-flight tick)
    const parseT = (s) => Number((s.match(/T(\d+)/) || [0, 0])[1]);
    const tDesk = parseT(deskFloor || '');
    const tMob = parseT(mobFloor || '');
    assert.ok(tDesk >= 2 && tMob >= 2, `Expected both clients to advance >= 2 turns, got desk=${tDesk} mob=${tMob}`);
    assert.ok(Math.abs(tDesk - tMob) <= 1, `Desktop and Mobile fell out of sync: desk=${tDesk} vs mob=${tMob}`);

    // co-op heroes are offered a starting boon now (polish plan phase 5): skip it as a player would
    for (const pg of [pDesk, pMob]) {
      const skip = pg.locator('[data-testid="boon-draft"] button:has-text("No boon")');
      if (await skip.count()) await skip.click();
    }
    // Verify Developer Diagnostics panel opens cleanly on localhost and exposes multiplayer state
    await pDesk.click('button[aria-label="Menu"]');
    await pDesk.click('text=Debug Tools');
    await pDesk.waitForSelector('text=Multiplayer Diagnostics', { timeout: 20000 });
    await pDesk.click('text=Show Live Overlay');
    await pDesk.click('button:has-text("Close")');
    await pDesk.waitForSelector('[data-testid="coop-dev-diagnostics"]', { timeout: 20000 });
    const diagText = await pDesk.textContent('[data-testid="coop-dev-diagnostics"]');
    assert.ok(diagText && diagText.includes('DEV CO-OP DIAG'), `Expected dev diag overlay, got: ${diagText}`);

    if (shotDir) {
      await pDesk.screenshot({ path: join(shotDir, 'scenario_b_4p_desktop_diag.png'), animations: 'disabled', timeout: 60000 });
      await pMob.screenshot({ path: join(shotDir, 'scenario_b_4p_mobile.png'), animations: 'disabled', timeout: 60000 });
    }

    // #85: Bob drops out; Alice leads his hero from the party panel, acts as him, then goes back to her own.
    await ctxMob.close();
    await browserMob.close();
    const bobGone = () => { const s = window.__spdCoop?.state; return s && !s.heroes.h2.connected; };
    // this proxy passes no WebSockets, so the server learns of a closed page only from its ping timeout
    await pDesk.waitForFunction(bobGone, undefined, { polling: 500, timeout: 90000 });
    if (!(await pDesk.getByTestId('pilot-h2').count())) await pDesk.getByLabel('Inspect Bob').click();
    await pDesk.getByTestId('pilot-h2').click();
    await pDesk.waitForSelector('[data-testid="pilot-banner"]', { timeout: 15000 });
    assert.match(await pDesk.textContent('[data-testid="pilot-banner"]'), /Leading Bob/);
    assert.equal(await pDesk.evaluate(() => window.__spdCoop.state.heroes.h2.pilotedBy), 'h1');
    assert.equal(await pDesk.locator('.spd-party-card[data-ally-id="h1"]').count(), 1, 'her own hero is listed with the party meanwhile');
    await pDesk.addStyleTag({ content: '[data-testid="coop-dev-diagnostics"] { display: none !important; }' }); // the developer overlay opened above
    // the way back can be reached at phone and desktop size, and nothing lies over it
    for (const size of [{ width: 390, height: 780 }, { width: 1600, height: 1000 }]) {
      await pDesk.setViewportSize(size);
      await pDesk.waitForTimeout(600);
      await pDesk.getByTestId('pilot-stop').click({ trial: true, timeout: 15000 });
      await spdShot(pDesk, `pilot_${size.width}`);
    }
    await pDesk.getByTestId('pilot-stop').click();
    await pDesk.waitForFunction(() => !window.__spdCoop.state.heroes.h2.pilotedBy, undefined, { polling: 200, timeout: 15000 });
    assert.equal(await pDesk.locator('[data-testid="pilot-banner"]').count(), 0);

    // Close the WebGL view before opening another on software-rendered test machines.
    await ctxDesk.close();

    // A spectator can switch between the server-visible party members but cannot command them.
    const specContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await lowGraphics(specContext);
    const spectator = await specContext.newPage();
    spectator.on('pageerror', (e) => errors.push(`spectator pageerror: ${e.message}`));
    await spectator.goto(url, { waitUntil: 'networkidle' });
    await spectator.evaluate(({ players, sh }) => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render(
        { code: 'MP4P', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'watcher', name: 'Watcher', spectator: true }, players, torchworn: sh },
        { act: async () => ({}), quiet: () => {} }
      );
    }, { players: sharedPlayers, sh: sharedState });
    try {
      await spectator.waitForSelector('[data-testid="spectate-banner"]', { timeout: 30000 });
    } catch (error) {
      console.error('[e2e] spectator banner unavailable');
      throw error;
    }
    const watched = spectator.locator('.spd-spectator-target');
    await watched.waitFor({ timeout: 10000 });
    const firstName = await watched.textContent();
    await spectator.getByTestId('spectate-next').click();
    await spectator.waitForFunction((n) => document.querySelector('.spd-spectator-target')?.textContent !== n, firstName, { timeout: 10000 });
    assert.ok(await spectator.getByTestId('spectator-damage-breakdown').isVisible(), 'a co-op spectator sees the damage breakdown');
    const nextName = (await watched.textContent()).replace(/^\W+/u, '').trim();
    assert.match(await spectator.locator('[data-testid="spectate-banner"] b').first().textContent(), new RegExp(nextName));
    // the scene jumps to the new hero even while the party stands still (it used to show an empty corner of the map)
    await spectator.waitForFunction(() => {
      const d = window.__spdDebug, h = d.engine().state.hero, p = d.renderer().heroVisual.root.position;
      return Math.hypot(p.x - h.x, p.z - h.y) < 1.5;
    }, undefined, { timeout: 5000 });
    await spdShot(spectator, 'spectator-controls');
    const attempted = await spectator.evaluate(() => window.__spdCoop.send({ type: 'wait' }));
    assert.equal(attempted.ok, false, 'spectators cannot submit gameplay commands');
    await specContext.close();

    const privateContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await lowGraphics(privateContext);
    const privateSpectator = await privateContext.newPage();
    privateSpectator.on('pageerror', (e) => errors.push(`private spectator pageerror: ${e.message}`));
    await privateSpectator.goto(url, { waitUntil: 'networkidle' });
    await privateSpectator.evaluate(({ players, sh }) => {
      window.UI.torchworn.mount(document.getElementById('arena'));
      window.UI.torchworn.render(
        { code: 'PRIV5', gameNo: 1, phase: 'playing', host: 'h1', me: { id: 'observer', name: 'Observer', spectator: true }, players,
          torchworn: { ...sh, seed: 'PRIVATE-WATCH', comp: { mode: 'crucible', comp: { spectate: 'team' } } } },
        { act: async () => ({}), quiet: () => {} }
      );
    }, { players: sharedPlayers.slice(0, 2), sh: sharedState });
    await privateSpectator.waitForSelector('[data-testid="spectate-private"]', { timeout: 30000 });
    const privateState = await privateSpectator.evaluate(() => ({ heroes: window.__spdCoop.state.heroOrder, floors: window.__spdCoop.state.floors }));
    assert.deepEqual(privateState.heroes, []);
    assert.deepEqual(privateState.floors, {});
    await privateContext.close();

    assert.deepEqual(errors, [], `Browser errors encountered: ${errors.join('; ')}`);
    console.log('torchworn_coop_browser.js: ALL MULTIPLAYER E2E SCENARIOS PASSED');
  } catch (err) {
    if (serverStderr) console.error('[e2e] Co-op server stderr:', serverStderr);
    if (errors.length) console.error('[e2e] Browser errors:', errors);
    throw err;
  } finally {
    if (browser) await browser.close();
    srv.closeAllConnections?.();
    srv.close();
    try { process.kill(-coopProc.pid, 'SIGTERM'); } catch { /* gone already */ }
    rmSync(saveDir, { recursive: true, force: true });
  }
  process.exit(0);
})();
