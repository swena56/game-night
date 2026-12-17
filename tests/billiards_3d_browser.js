// Start a local server, then run BASE=http://localhost:8767 node tests/billiards_3d_browser.js.
const assert = require('assert');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const [name, viewport] of [['portrait', { width: 485, height: 916 }], ['landscape', { width: 916, height: 485 }]]) {
      if (process.env.CASE && process.env.CASE !== name) continue;
      const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => { localStorage.setItem('billiards.view', '3d'); localStorage.setItem('billiards.cam', 'cue'); });
      await page.goto(process.env.BASE || 'http://localhost:8767/', { waitUntil: 'load' });
      await page.locator('#name').fill('Phone test');
      await page.evaluate(() => startSolo('billiards', { settings: { mode: 'practice' }, bots: 0 }));
      await page.locator('#blCam').waitFor({ state: 'visible', timeout: 30000 });
      const stage = await page.locator('#blStage').boundingBox();
      const canvas = page.locator('#blStage canvas:not([hidden])');
      const table = await canvas.boundingBox();
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/billiards-${name}-cue.png` });
      assert(table && table.width >= stage.width - 2, `${name}: behind-cue view should fill the stage width (${table?.width} of ${stage.width})`);
      assert(table.height > 150, `${name}: 3D view should have usable height`);
      assert(await page.locator('#blShoot').isVisible(), `${name}: shooting controls should be visible`);
      await page.locator('#blCam').tap();
      await page.waitForFunction(() => document.querySelector('#blCam')?.textContent.includes('Behind'));
      assert(await canvas.isVisible(), `${name}: overhead 3D view should remain visible`);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/billiards-${name}-table.png` });
      await page.locator('#blShoot').tap();
      const deadline = Date.now() + 30000;
      while (!await page.evaluate(() => S?.billiards?.shot?.id)) {
        if (Date.now() >= deadline) throw new Error(`${name}: shot did not reach the server`);
        await new Promise(resolve => setTimeout(resolve, 150));
      }
      assert.deepStrictEqual(errors, [], `${name}: browser errors`);
      console.log(`${name}: 3D cue view ${Math.round(table.width)} × ${Math.round(table.height)}; camera toggle and shot work`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
