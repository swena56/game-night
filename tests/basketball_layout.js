// BASE=http://localhost:8767 node tests/basketball_layout.js
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-webgl'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1085, height: 611 }, bypassCSP: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Count only full repaints of the fallback court. The LED clock runs independently.
    await page.addInitScript(() => {
      window.courtFrames = 0;
      const fill = CanvasRenderingContext2D.prototype.fillRect;
      CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
        if (this.canvas.parentElement?.id === 'mwStage' && x === 0 && y === 0 &&
            w === this.canvas.clientWidth && h === this.canvas.clientHeight) window.courtFrames++;
        return fill.call(this, x, y, w, h);
      };
    });
    await page.goto(process.env.BASE || 'http://localhost:8767');
    await page.locator('#name').fill('Hoops test');
    await page.evaluate(() => startSolo('basketball'));
    await page.waitForFunction(() => S?.basketball?.stage === 'play' && window.courtFrames > 0);
    if (await page.locator('#mwDemoSkip').isVisible()) await page.locator('#mwDemoSkip').click();   // the first-visit demo throw
    const box = selector => page.locator(selector).boundingBox();
    const stage = await box('#mwStage');
    const score = await box('.mw-display');
    assert(score.x + score.width < stage.x + stage.width / 3, 'backboard is clear in wide view');

    await page.setViewportSize({ width: 485, height: 973 });
    await page.waitForFunction(() => document.querySelector('#mwStage').clientWidth < 485);
    await page.waitForTimeout(300);
    const phone = await box('#mwStage'), display = await box('.mw-display'), call = await box('#mwJack');
    assert(phone.y + phone.height <= 973, 'the rack is reachable without scrolling');
    assert(call.y + call.height <= display.y || call.x >= display.x + display.width, 'call clears the score');
    const before = await page.evaluate(() => ({ frames: window.courtFrames, clock: document.querySelector('#mwClock').dataset.led }));
    await page.waitForFunction(clock => document.querySelector('#mwClock').dataset.led !== clock, before.clock);
    const idleFrames = await page.evaluate(() => window.courtFrames);
    assert(idleFrames - before.frames <= 1, 'clock can tick without repainting the resting court');

    // the demo throw wakes a resting court, and lets it rest again
    await page.locator('#mwShow').click();
    await page.waitForFunction(frames => window.courtFrames > frames + 5, idleFrames);
    await page.locator('#mwDemoSkip').click();
    await page.waitForTimeout(400);
    const rested = await page.evaluate(() => window.courtFrames);
    await page.waitForTimeout(1200);
    assert(await page.evaluate(() => window.courtFrames) - rested <= 1, 'the court rests again after the demo');

    const x = phone.x + phone.width / 2, y = phone.y + phone.height * .83;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y - phone.height * .22, { steps: 4 });
    await page.mouse.up();
    await page.waitForFunction(frames => window.courtFrames > frames && S.basketball.booths[S.basketball.me].shots.length, idleFrames);
    const after = await box('.mw-display');
    assert.deepEqual(after, display, 'scoreboard stays put through the first shot and hint change');
    assert.deepEqual(errors, []);
    console.log('Basketball wide and phone HUD, idle clock and first throw passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
