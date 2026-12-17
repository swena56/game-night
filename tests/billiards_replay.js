// Real-browser replay and chat regression. Start a local server, then run:
// BASE=http://localhost:8767 CHROMIUM=/usr/bin/chromium node tests/billiards_replay.js
const assert = require('assert');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  try {
    await page.addInitScript((view) => localStorage.setItem('billiards.view', view), process.env.BILLIARDS_VIEW || '2d');
    await page.goto(process.env.BASE || 'http://localhost:8767/', { waitUntil: 'load' });
    await page.locator('#name').fill('Replay test');
    await page.evaluate(() => startSolo('billiards', { settings: { mode: 'practice' }, bots: 0 }));
    await page.locator('#blShoot').waitFor({ timeout: 30000 });
    if (process.env.BILLIARDS_VIEW === '3d') await page.locator('#blView').filter({ hasText: 'Flat' }).waitFor({ timeout: 60000 });
    await page.locator('#blShoot').click();
    await page.locator('#blReplay').waitFor({ state: 'visible', timeout: 30000 });
    await page.locator('#blEnd').click({ timeout: 30000 });
    await page.locator('#replayBtn').waitFor({ state: 'visible', timeout: 30000 });
    await page.locator('#replayBtn').click();
    await page.locator('#replayBar').waitFor({ state: 'visible', timeout: 30000 });
    assert.equal((await page.locator('#rpPlay').textContent()).trim(), '⏸', 'whole-game replay starts playing');
    await page.locator('#rpPlay').click();
    await page.locator('#rpLast').click();
    await page.locator('#blReplay').waitFor({ state: 'visible', timeout: 30000 });
    if (process.env.BILLIARDS_VIEW === '3d') await page.locator('#blView').filter({ hasText: 'Flat' }).waitFor({ timeout: 60000 });
    await page.locator('#blReplay').click();
    await page.locator('#blScrub').waitFor({ state: 'visible' });
    await page.locator('#rpFirst').click();
    assert(await page.locator('#blReplay').isHidden(), 'seeking before the shot hides its replay');
    assert(await page.locator('#blScrub').isHidden(), 'seeking stops the local shot playback');
    await page.locator('#rpLast').click();
    assert(await page.locator('#blReplay').isVisible(), 'seeking forward restores the shot');
    await page.locator('#rpExit').click();
    await page.locator('#chatBtn').click();
    await page.locator('#chatInput').fill('Replay test message');
    await page.locator('#chatInput').press('Enter');
    await page.getByText('Replay test message', { exact: true }).waitFor({ timeout: 15000 });
    assert.deepStrictEqual(errors, []);
    console.log('billiards whole-game replay, shot replay, and chat passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
