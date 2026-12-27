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
    <script type="module" src="/games/shattered.js"></script>`;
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

    // The run opens on The Threshold (starting boon draft) since the presentation pass: descend without an offering
    await passTitle(page);
    const draft = await page.waitForSelector('[data-testid="boon-draft"]', { timeout: 8000 }).catch(() => null);
    if (draft) {
      await page.click('[data-testid="boon-draft"] .sanctuary-link'); // Skip introduction
      await page.click('[data-testid="boon-draft"] button.sanctuary-link:has-text("Descend without an offering")');
      await page.waitForSelector('[data-testid="boon-draft"]', { state: 'detached', timeout: 8000 });
      // The transition can finish on its own while Playwright waits for a click target to settle.
      await page.evaluate(() => document.querySelector('.descent-skip')?.click());
      await page.waitForSelector('.descent', { state: 'detached', timeout: 8000 });
    }
    // Dismiss the first-run tip. It comes up a moment after the descent; Escape before that would open the pause menu.
    await page.waitForSelector('.spd-tip-card', { timeout: 15000 });
    await page.keyboard.press('Escape');
    await page.waitForSelector('.spd-tip-card', { state: 'detached', timeout: 8000 });

    const floorText = await page.textContent('.spd-floor-badge');
    assert.ok(floorText && /Sunken Cisterns · Floor 1/.test(floorText), `Expected Floor 1 badge, got: ${floorText}`);
    assert.ok(!floorText.includes('/'), `The badge must not give away the last floor: ${floorText}`);

    // Wait 1 turn via Space key and verify turn counter increments
    await page.keyboard.press('Space');
    // wait on the turn counter itself rather than a fixed sleep
    await page.waitForFunction(() => /T[1-9]/.test(document.querySelector('.spd-floor-badge')?.textContent ?? ''), null, { timeout: 8000 }).catch(() => {});
    const afterTurn = await page.textContent('.spd-floor-badge');
    assert.ok(afterTurn && afterTurn.includes('T1'), `Expected turn T1 after Space, got: ${afterTurn}`);

    // Exercise actual fullscreen transitions at desktop and phone viewport sizes. The same game and canvas must survive.
    for (const [width, height] of [[1280, 800], [390, 780], [780, 390], [800, 1280]]) {
      await page.setViewportSize({ width, height });
      for (let i = 0; i < 2; i++) {
        await page.evaluate(() => document.documentElement.requestFullscreen());
        await page.waitForTimeout(150);
        const layout = await page.evaluate(() => {
          const rect = (selector) => document.querySelector(selector).getBoundingClientRect().toJSON();
          // what is drawn, not the boxes around it: held sideways, the action bar is a column beside an empty middle
          const clashes = () => {
            const drawn = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length);
            const top = drawn('.spd-hud-top .spd-card, .spd-hud-top button'), bottom = drawn('.spd-hud-bottom .spd-card, .spd-hud-bottom button');
            return top.flatMap((t) => bottom.filter((b) => {
              const p = t.getBoundingClientRect(), q = b.getBoundingClientRect();
              return p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1;
            }).map((b) => `${t.className} / ${b.className}`));
          };
          return { root: rect('.spd-root'), canvas: rect('.spd-viewport canvas'), top: rect('.spd-hud-top'), bottom: rect('.spd-hud-bottom'), hero: rect('.spd-hero-panel'), clashes: clashes(), turn: window.__spdDebug.engine().state.turn };
        });
        assert.ok(Math.abs(layout.canvas.width - layout.root.width) <= 4 && Math.abs(layout.canvas.height - layout.root.height) <= 4, `Canvas does not fill root: ${JSON.stringify(layout)}`);
        assert.ok(Math.abs(layout.root.bottom - height) < 3, `Stage does not fill viewport: ${JSON.stringify(layout)}`);
        assert.ok(layout.hero.top - layout.root.top < 25, `Top HUD is displaced: ${JSON.stringify(layout)}`);
        assert.ok(layout.root.bottom - layout.bottom.bottom < 25, `Bottom HUD is displaced: ${JSON.stringify(layout)}`);
        assert.deepEqual(layout.clashes, [], `HUDs overlap: ${JSON.stringify(layout)}`);
        assert.equal(layout.turn, 1, 'Fullscreen must preserve the run');
        await page.evaluate(() => document.exitFullscreen());
        await page.waitForTimeout(150);
      }
    }

    if (await page.getByTestId('boon-draft').isVisible()) await page.getByRole('button', { name: 'No boon' }).click();
    // Torch guidance must be available on touch as well as through the desktop hover tooltip.
    for (const [width, height] of [[1280, 800], [390, 780]]) {
      await page.setViewportSize({ width, height });
      const chip = page.locator('.spd-torch-chip');
      await chip.click(); // bright → low
      await page.waitForSelector('.spd-toast');
      assert.match(await page.locator('.spd-toast').innerText(), /notice you within/);
      await chip.click(); // low → doused
      await page.waitForFunction(() => document.querySelector('.spd-toast')?.textContent.includes('darkness alone'));
      const box = await page.locator('.spd-toast').boundingBox();
      assert.ok(box && box.x >= 0 && box.x + box.width <= width + 1 && box.y >= 0 && box.y + box.height <= height + 1,
        `Torch guidance escapes ${width}x${height}: ${JSON.stringify(box)}`);
      await spdShot(page, `torch-guidance-${width}x${height}`);
      await chip.click(); // restore bright for the rest of the test
    }

    // The urgent enemy state remains visible on the compact phone card without expanding its details.
    await page.evaluate(() => {
      const eng = window.__spdDebug.engine();
      const floor = eng.getFloor();
      const enemy = floor.enemies[0];
      if (!enemy) throw new Error('Expected an enemy for tactical card review');
      const x = eng.state.hero.x + 1, y = eng.state.hero.y;
      const cell = floor.tiles[y * floor.width + x];
      window.__tacticalFixture = { enemy, saved: structuredClone(enemy), cell, visible: cell.visible, explored: cell.explored };
      Object.assign(enemy, { x, y, aiState: 'hunting', alerted: true, recoveryTurns: 0, windup: { moveId: enemy.kind, fromX: x, fromY: y, tiles: [{ x: eng.state.hero.x, y: eng.state.hero.y }] } });
      cell.visible = cell.explored = true;
    });
    for (const [width, height] of [[1280, 800], [390, 780]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => {
        const { enemy } = window.__tacticalFixture;
        enemy.recoveryTurns = 0;
        enemy.windup = { moveId: enemy.kind, fromX: enemy.x, fromY: enemy.y, tiles: [] };
        window.__spdDebug.renderer().callbacks.onTileHover(enemy.x, enemy.y);
      });
      await page.getByText('Wind-up', { exact: true }).waitFor();
      await page.locator('.spd-torch-chip').click();
      await page.waitForFunction(() => document.querySelector('.spd-toast')?.textContent.includes('notice you within'));
      const positions = await page.evaluate(() => ({ card: document.querySelector('.spd-enemy-card').getBoundingClientRect().toJSON(), toast: document.querySelector('.spd-toast').getBoundingClientRect().toJSON() }));
      assert.ok(positions.toast.top >= positions.card.bottom || positions.toast.bottom <= positions.card.top,
        `Torch guidance overlaps enemy card: ${JSON.stringify(positions)}`);
      await spdShot(page, `enemy-windup-${width}x${height}`);
      await page.evaluate(() => {
        const { enemy } = window.__tacticalFixture;
        enemy.windup = undefined;
        enemy.recoveryTurns = 1;
        window.__spdDebug.renderer().callbacks.onTileHover(enemy.x, enemy.y);
      });
      await page.getByText('Recovering', { exact: true }).waitFor();
      const card = await page.locator('.spd-enemy-card').boundingBox();
      assert.ok(card && card.x >= 0 && card.x + card.width <= width + 1 && card.y >= 0 && card.y + card.height <= height + 1,
        `Enemy card escapes ${width}x${height}: ${JSON.stringify(card)}`);
    }
    await page.evaluate(() => {
      const { enemy, saved, cell, visible, explored } = window.__tacticalFixture;
      Object.assign(enemy, saved);
      cell.visible = visible; cell.explored = explored;
      window.__spdDebug.renderer().callbacks.onTileHover(-1, -1);
      delete window.__tacticalFixture;
    });
    // Return to bright after the two stance changes made while reviewing the cards.
    await page.locator('.spd-torch-chip').click();

    // Fill the backpack so each viewport has to expose a scrollable inventory, not just the starting items.
    await page.evaluate(() => {
      const engine = window.__spdDebug.engine();
      const original = { ...engine.state.hero.equipment.weapon, questId: undefined };
      for (let i = 0; i < 32; i++) {
        engine.state.hero.inventory.push({ ...original, id: `layout-item-${i}`, name: `Layout item ${i}`, level: i, quantity: 1, identified: true });
      }
    });
    // Open inventory modal via 'i' key
    await page.keyboard.press('i');
    await page.waitForSelector('.spd-modal', { timeout: 25000 });
    const invTitle = await page.textContent('.spd-modal-head h3');
    assert.ok(invTitle && invTitle.includes('Backpack'), `Expected Backpack modal, got: ${invTitle}`);

    for (const [width, height] of [[390, 780], [1100, 760], [1600, 1000]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(250);
      const items = page.locator('.spd-inv-grid .spd-item-card');
      const shown = await items.count();
      if (shown < 32) await spdShot(page, 'solo-bag-short');
      assert.ok(shown >= 32, `Expected the full inventory at ${width}x${height}, got ${shown}`);
      await items.last().scrollIntoViewIfNeeded();
      const layout = await page.evaluate(() => {
        const modal = document.querySelector('.spd-inv-modal').getBoundingClientRect();
        const cards = document.querySelectorAll('.spd-inv-grid .spd-item-card');
        const last = cards[cards.length - 1].getBoundingClientRect();
        return { modal: modal.toJSON(), last: last.toJSON(), width: innerWidth, height: innerHeight };
      });
      for (const [name, box] of [['modal', layout.modal], ['last item', layout.last]]) {
        assert.ok(box.left >= -1 && box.top >= -1 && box.right <= width + 1 && box.bottom <= height + 1,
          `${name} escapes ${width}x${height}: ${JSON.stringify(box)}`);
      }
      await spdShot(page, `solo-bag-${width}x${height}`);
    }

    // An inscription can be read on a phone and reopened with a movement key without spending a second turn.
    await page.keyboard.press('Escape');
    await page.locator('.spd-inv-modal').waitFor({ state: 'hidden', timeout: 5000 });
    await page.setViewportSize({ width: 320, height: 568 });
    const inscription = await page.evaluate(() => {
      const engine = window.__spdDebug.engine();
      engine.debugClearEnemies();
      const mark = engine.getFloor().inscription;
      if (!mark) throw new Error('Expected a wall inscription on E2E-SEED-1');
      Object.assign(engine.state.hero, { x: mark.fx, y: mark.fy });
      engine.recomputeFOV();
      engine.events.emit({ type: 'state_updated' });
      return { key: mark.fx === mark.x ? 'ArrowUp' : 'ArrowLeft', entry: mark.entry };
    });
    await page.getByTestId('read-inscription').click();
    const reader = page.getByTestId('inscription-reader');
    await reader.waitFor();
    const clue = await reader.locator('.spd-inscription-clue').innerText();
    assert.match(clue, /steps .*Search/);
    const turn = await page.evaluate(() => window.__spdDebug.engine().state.turn);
    await reader.getByText('Continue').click();
    await page.keyboard.press(inscription.key);
    await reader.waitFor();
    assert.equal(await page.evaluate(() => window.__spdDebug.engine().state.turn), turn);
    await reader.getByText('Open Codex').click();
    const records = page.getByTestId('codex-inscriptions');
    await records.waitFor();
    assert.equal(await records.locator(`[data-entry="${inscription.entry}"]`).count(), 1);
    assert.equal(await records.locator('.spd-inscription-clue').innerText(), clue);
    const tabs = await page.locator('.spd-journal-tabs button').evaluateAll((buttons) =>
      buttons.map((b) => ({ top: b.offsetTop, height: b.offsetHeight, overflow: b.scrollWidth > b.offsetWidth + 1 })));
    assert.ok(new Set(tabs.map((b) => b.top)).size <= 3, 'the journal tabs take at most three rows on the smallest phone');
    assert.ok(tabs.every((b) => b.height >= 44 && !b.overflow));
    await spdShot(page, 'inscription-codex-320x568');
    await page.keyboard.press('Escape');
    await records.waitFor({ state: 'hidden' });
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
