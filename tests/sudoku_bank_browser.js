// #2751. Start an isolated Game Night server and set BASE to its URL.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 485, height: 916 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(process.env.BASE || 'http://127.0.0.1:18971');
    await page.locator('#name').fill('Player');
    await page.evaluate(() => store('gn.icon', '🍄'));
    await page.evaluate(() => startSolo('sudoku', { settings: { daily: true } }));
    await page.locator('#sdHint').tap();
    await page.locator('#sdBoard .hinted').waitFor();
    await page.locator('#sdBank').tap();
    await page.locator('#modalOk').tap();
    await page.locator('#sdBoard .missed').first().waitFor({ timeout: 3000 });
    assert.equal(await page.evaluate(() => S.sudoku.rivals.length), 2);
    assert.match(await page.locator('#sdNote').textContent(), /this puzzle/);
    await page.locator('#rematchBtn').waitFor({ timeout: 15000 });
    for (const [width, height] of [[485, 916], [1085, 611], [916, 485]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => Promise.all(document.querySelector('#overBanner').getAnimations()
        .filter(a => a.animationName === 'overIn').map(a => a.finished)));
      const panel = page.locator('#overBanner');
      const rematch = page.locator('#rematchBtn');
      const box = await rematch.boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= height, 'rematch stays on screen');
      assert.ok(await panel.evaluate(b => b.scrollWidth <= b.clientWidth), 'no sideways scroll');
      assert.equal(await panel.locator('.avatar-emoji').textContent(), '🍄');
      if (width > height) {
        const scores = await page.locator('#overScores').boundingBox();
        assert.ok(box.y < scores.y + scores.height, 'scores and actions share a row');
      }
      // Late goal and ready messages must not move the rematch button (#11, #37).
      await page.evaluate(() => {
        document.querySelector('#overGoal').hidden = true;
        document.querySelector('#overWait').textContent = 'Ready for more: Player';
      });
      assert.deepEqual(await rematch.boundingBox(), box);
      await page.evaluate(() => renderOver());
    }
    await page.locator('#rematchBtn').tap();
    await page.locator('#sdBank:enabled').waitFor();
    assert.deepEqual(errors, []);
    console.log('Solo Sudoku gives an immediate reveal, then a playable rematch');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
