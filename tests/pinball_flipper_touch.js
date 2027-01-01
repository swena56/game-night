// Losing one finger to the system lets go of that flipper only: the other thumb keeps its flipper up.
// Start a Game Night server, then run BASE=http://localhost:8794 node tests/pinball_flipper_touch.js.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-webgl'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, bypassCSP: true });
    const errors = [], packets = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => { if (r.url().endsWith('/api/input')) packets.push(r.postDataJSON()); });
    await page.goto(process.env.BASE || 'http://localhost:8794');
    await page.locator('#name').fill('Flipper test');
    await page.evaluate(() => startSolo('pinball', {}));
    await page.waitForFunction(() => document.querySelector('.pb-controls [data-control="4"]')?.disabled === false, null, { timeout: 30000 });
    const stage = page.locator('.pb-stage');
    await stage.scrollIntoViewIfNeeded();
    const box = await stage.boundingBox();
    const ids = await page.evaluateHandle(() => {
      const list = [];
      document.querySelector('.pb-stage').addEventListener('pointerdown', (e) => list.push(e.pointerId), true);
      return list;
    });
    const held = () => packets.filter((p) => 'held' in p).at(-1)?.held;
    const until = async (want, what) => {
      for (let i = 0; i < 40 && held() !== want; i++) await page.waitForTimeout(50);
      assert.equal(held(), want, what);
    };
    const y = box.y + box.height * 0.4;
    const left = { x: box.x + box.width * 0.25, y, id: 1 }, right = { x: box.x + box.width * 0.7, y, id: 2 };
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await touch('touchStart', [left]);
    await touch('touchStart', [left, right]);
    await until(3, 'both flippers are up');
    await ids.evaluate((list) => document.querySelector('.pb-stage').dispatchEvent(
      new PointerEvent('pointercancel', { pointerId: list[1], pointerType: 'touch', bubbles: true })));
    await until(1, 'losing the right finger keeps the left flipper up');
    await page.waitForTimeout(300);
    assert.equal(held(), 1, 'and it stays up');
    await touch('touchEnd', []);
    await until(0, 'letting go drops it');
    assert.deepEqual(errors, []);
    console.log('Pinball: a lost finger drops only its own flipper');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
