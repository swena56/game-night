// BASE=http://127.0.0.1:8767 node tests/midway_finish_browser.js
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-webgl'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, bypassCSP: true });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto(process.env.BASE || 'http://127.0.0.1:8767');
    await page.locator('#name').fill('Midway test');
    await page.evaluate(() => startSolo('midway', { bots: 1, settings: { booth_type: 'hoops', clock: 0, booths: 3 } }));
    await page.waitForFunction(() => S?.midway?.stage === 'play');
    if (await page.locator('#mwDemoSkip').isVisible()) await page.locator('#mwDemoSkip').tap();
    const finish = page.locator('#mwFinish');
    await finish.waitFor();
    await page.evaluate(() => act('throw', { aim: 0, power: 0.6, mode: 'floater' }));
    await finish.tap();
    await page.waitForFunction(() => S.midway.stage === 'settle');
    assert.ok(await finish.isHidden());
    assert.ok(await page.locator('#mwDone').isHidden());
    await page.locator('#mwReady').tap();
    await page.waitForFunction(() => S.midway.round === 2 && S.midway.stage === 'play');
    assert.equal(await finish.getAttribute('aria-pressed'), 'false');
    assert.ok(await finish.isVisible());
    assert.deepEqual(errors, []);
    console.log('Midway free play, last shot, standings and fresh second booth passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
