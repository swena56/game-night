// Run against a local server: BASE=http://localhost:8767 node tests/whisker_browser.js
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 485, height: 973 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, bypassCSP: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.addInitScript(() => {
      localStorage.setItem('unmask.soloGame', JSON.stringify('whisker'));
      // Capture the first image drawn each frame: this is the complete maze layer.
      const fill = CanvasRenderingContext2D.prototype.fillRect;
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.fillRect = function (...args) {
        if (this.canvas.id === 'wkCanvas') this.firstMazeLayer = true;
        return fill.apply(this, args);
      };
      CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
        if (this.canvas.id === 'wkCanvas' && this.firstMazeLayer) {
          this.firstMazeLayer = false;
          window.mazeBounds = { x: args[0], y: args[1], width: image.width, height: image.height,
            canvasWidth: this.canvas.width, canvasHeight: this.canvas.height };
        }
        return draw.call(this, image, ...args);
      };
    });
    await page.goto(process.env.BASE || 'http://localhost:8767');
    await page.locator('#name').fill('Whisker tester');
    await page.locator('#soloBtn').click();
    await page.locator('#wkCanvas').waitFor();
    await page.waitForFunction(() => {
      const s = S;
      return s?.whisker?.stage === 'play' && s.whisker.h > s.whisker.w;
    }, null, { timeout: 15000 });
    const counts = await page.evaluate(() => {
      const k = S.whisker;
      return [k.left, k.food.filter(([, kind]) => kind === 'c').length];
    });
    assert.equal(counts[0], counts[1], 'full view excludes bonus pickups from the goal');
    const box = await page.locator('#wkCanvas').boundingBox();
    const pad = await page.locator('#wkPad').boundingBox();
    assert(box.width > 400 && box.height > 400, `maze should use the phone screen: ${JSON.stringify(box)}`);
    assert(box.x >= 0 && box.x + box.width <= 485, 'maze fits horizontally');
    assert(pad && pad.y >= box.y + box.height - 1, 'controls follow the maze');
    const packets = [];
    await page.route('**/api/input', async route => { packets.push(route.request().postDataJSON()); await route.continue(); });
    await page.locator('#wkPad button[data-d="1"]').tap();
    await page.waitForTimeout(600);
    assert(packets.some(p => p.dir === 1), 'arrow pad sends a direction');
    await page.evaluate(() => {
      const k = S.whisker;
      UI.whisker.fast({ k: k.tick + 1000000, st: 'play', left: 1, e: [], ev: [],
        p: k.ents.map(e => [e.cell, e.dir, e.st, e.v, e.lives, 0, 0]) });
    });
    assert.match(await page.locator('.wk-time').textContent(), /🧀 1 left/, 'HUD uses the authoritative remaining count');
    // A guest may be much narrower than the host-shaped maze; its edges must not be clipped.
    await page.setViewportSize({ width: 150, height: 800 });
    await page.waitForTimeout(500);
    const maze = await page.evaluate(() => window.mazeBounds);
    assert(maze && maze.x >= 0 && maze.y >= 0 && maze.x + maze.width <= maze.canvasWidth &&
      maze.y + maze.height <= maze.canvasHeight, `whole maze fits on a narrow screen: ${JSON.stringify(maze)}`);
    assert.deepEqual(errors, []);
    console.log('Whisker portrait layout, host-fitted maze and touch control passed', { box, pad });
  } finally { await page.close(); await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
