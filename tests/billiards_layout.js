// Browser layout smoke test. Start a local server, then run:
// BASE=http://localhost:8767 CHROMIUM=/usr/bin/chromium node tests/billiards_layout.js
const assert = require('assert');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const [name, viewport] of [['desktop', { width: 1280, height: 800 }], ['wide', { width: 1085, height: 611 }], ['portrait', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]]) {
      const page = await browser.newPage({ viewport });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(process.env.BASE || 'http://localhost:8767/', { waitUntil: 'load' });
      await page.locator('#name').fill('Layout test');
      await page.waitForFunction(() => [...document.querySelector('#soloGame').options].some(o => o.value === 'billiards'));
      await page.evaluate(() => { document.querySelector('#soloGame').value = 'billiards'; document.querySelector('#soloBtn').click(); });
      await page.locator('#blShoot').waitFor({ timeout: 30000 });
      await page.locator('#blView').waitFor({ state: 'visible', timeout: 30000 });
      if (name === 'desktop' || name === 'wide') {
        const rack = await page.locator('#blRacks').boundingBox();
        const stage = await page.locator('#blStage').boundingBox();
        assert(rack && rack.y + rack.height <= stage.y, 'remaining balls sit above the table');
        assert(!await page.locator('#blChip').isVisible(), 'duplicate ball display stays off the table');
      }
      const stroke = await page.locator('#blStroke').boundingBox();
      assert(stroke.width >= 100, `${name}: power bar is too narrow (${stroke.width}px)`);
      const shoot = await page.locator('#blShoot').boundingBox();
      assert(shoot.y + shoot.height <= viewport.height + 1, `${name}: shoot button is below the viewport`);
      await page.locator('#blView').click({ timeout: 30000 });
      assert.deepStrictEqual(errors, [], `${name}: browser errors`);
      console.log(`${name}: power bar ${Math.round(stroke.width)}px; controls accessible`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
