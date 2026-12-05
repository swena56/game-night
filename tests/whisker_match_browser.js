// Run against a local server: BASE=http://localhost:8767 node tests/whisker_match_browser.js
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 485, height: 973 }, isMobile: true, hasTouch: true, bypassCSP: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(process.env.BASE || 'http://localhost:8767');
    await page.locator('#name').fill('Whisker match tester');
    await page.selectOption('#soloGame', 'whisker', { force: true });
    await page.locator('#soloSetupBtn').tap();
    await page.waitForFunction(() => S?.phase === 'lobby' && S.players.filter(p => p.bot).length === 2);
    await page.evaluate(() => act('remove_bot', { bot: S.players.filter(p => p.bot)[0].id }));
    await page.waitForFunction(() => S.players.filter(p => p.bot).length === 1);
    await page.evaluate(() => act('settings', { settings: { length: 50 } }));
    await page.waitForFunction(() => S.settings.length === 50);
    await page.locator('#startBtn').tap();
    await page.waitForFunction(() => S?.whisker?.stage === 'play');
    await page.waitForFunction(() => S?.phase === 'over', null, { timeout: 180000 });
    assert.equal(await page.evaluate(() => S.whisker.round), 2, 'both players get a round hunting');
    assert(await page.locator('#rematchBtn').isVisible(), 'finished match offers a rematch');
    await page.locator('#rematchBtn').tap();
    await page.waitForFunction(() => S?.phase === 'playing' && S.whisker?.round === 1);
    assert.deepEqual(errors, []);
    console.log('Whisker two-player match finished and rematched');
  } finally { await page.close(); await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
