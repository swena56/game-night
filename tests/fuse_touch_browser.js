// #284. Run with BASE pointing at an isolated Game Night server.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 485, height: 916 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(process.env.BASE || 'http://127.0.0.1:18892');
    await page.locator('#name').fill('Tester');
    await page.evaluate(() => startSolo('fuse'));
    const canvas = page.locator('#fzCanvas');
    await canvas.waitFor();
    await page.locator('#fzClock:not(:empty)').waitFor();
    await page.locator('#fzDash:enabled').waitFor();
    const before = await canvas.boundingBox();
    const dash = page.waitForRequest(req => req.url().endsWith('/api/input') && req.postDataJSON().dash === true,
      { timeout: 4000 });
    const tap = x => page.touchscreen.tap(Math.round(before.x + before.width * x), Math.round(before.y + before.height * .6));
    await tap(.5);
    await tap(.51);
    const { x, y } = (await dash).postDataJSON();
    assert.deepEqual(await canvas.boundingBox(), before, 'first tap keeps the arena in place');
    assert.ok(Math.abs(x - .51) < .01 && Math.abs(y - .78) < .01, 'dash targets the second tap');
    await page.locator('#fzDash:disabled').waitFor({ timeout: 3000 });
    await page.locator('#fzMode').tap();
    assert.ok(await page.locator('#fzPad').isVisible());
    assert.deepEqual(errors, []);
    console.log('Fuse double-tap dashes toward the second tap and supports switching to joystick');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
