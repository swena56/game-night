// Start a local server, then run BASE=http://localhost:8767 node tests/billiards_practice_browser.js.
const assert = require('assert');
const { chromium } = require('playwright-core');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn, timeout = 15000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { if (await fn()) return; await sleep(150); }
  throw new Error('Timed out waiting for practice-table state');
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const contexts = await Promise.all([browser.newContext(), browser.newContext()]);
    const [host, guest] = await Promise.all(contexts.map(c => c.newPage()));
    for (const page of [host, guest]) {
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => { localStorage.setItem('billiards.view', '2d'); localStorage.setItem('billiards.paths', '1'); });
      await page.goto(process.env.BASE || 'http://localhost:8767/', { waitUntil: 'load' });
    }
    await host.locator('#name').fill('Ann');
    await host.evaluate(() => startSolo('billiards', { startNow: false, settings: { mode: 'practice' }, bots: 0 }));
    const code = await host.evaluate(() => session.code);
    await guest.locator('#name').fill('Bo');
    await guest.evaluate(async code => enter(await api('/api/join', { name: 'Bo', code })), code);
    await until(async () => (await host.evaluate(() => S?.players?.length)) === 2);
    await host.evaluate(() => act('start'));
    await Promise.all([host.locator('#blShoot').waitFor(), guest.locator('#blShoot').waitFor()]);
    await host.evaluate(() => act('place', { n: 0, x: 28, y: 28 }));
    await host.evaluate(() => act('shoot', { angle: -3 * Math.PI / 4, power: 0.4 }));
    await until(async () => await guest.evaluate(() => S.turn === S.me.id && S.billiards.inHand === 'anywhere' && !S.billiards.balls.some(b => b[0] === 0)), 30000);
    await guest.locator('#blUndo').click({ timeout: 30000 });
    await until(async () => await guest.evaluate(() => S.billiards.inHand === null && S.billiards.balls.some(b => b[0] === 0 && b[1] === 28 && b[2] === 28)));
    await until(async () => await host.evaluate(() => S.billiards.inHand === null && S.billiards.balls.some(b => b[0] === 0 && b[1] === 28 && b[2] === 28)));
    assert(await guest.locator('#blReplay').isVisible(), 'the undone shot can still be reviewed');
    await guest.locator('#blRack').selectOption('nine');
    await until(async () => await guest.evaluate(() => S.billiards.shot === null && S.billiards.balls.length === 10));
    await until(async () => await host.evaluate(() => S.billiards.shot === null && S.billiards.balls.length === 10));
    for (const page of [host, guest]) {
      assert.equal(await page.evaluate(() => S.billiards.inHand), null);
      assert(await page.locator('#blReplay').isHidden(), 'a fresh rack does not display the old shot');
    }
    // Scratch twice: the second shot starts with ball in hand. Undo must restore the
    // chosen cue position even though the next player already had ball in hand too.
    await guest.evaluate(() => act('place', { n: 0, x: 28, y: 28 }));
    await guest.evaluate(() => act('shoot', { angle: -3 * Math.PI / 4, power: 0.4 }));
    await until(async () => await host.evaluate(() => S.turn === S.me.id && S.billiards.inHand === 'anywhere' && S.billiards.shot?.id === 2), 30000);
    await until(() => host.locator('#blShoot').isEnabled(), 30000);
    await sleep(500);
    await host.evaluate(() => act('shoot', { angle: -3 * Math.PI / 4, power: 0.4, cue: [28, 28] }));
    await until(async () => await guest.evaluate(() => S.turn === S.me.id && S.billiards.inHand === 'anywhere' && S.billiards.shot?.id === 3), 30000);
    await guest.locator('#blUndo').click({ timeout: 30000 });
    await until(async () => await guest.evaluate(() => !S.billiards.drill.canUndo && S.billiards.inHand === 'anywhere' && S.billiards.balls.some(b => b[0] === 0 && b[1] === 28 && b[2] === 28)));
    await guest.locator('#blShoot').click();
    await until(async () => await guest.evaluate(() => S.billiards.shot?.id === 4), 30000);
    const cue = await guest.evaluate(() => S.billiards.shot.stroke.slice(4, 6));
    assert.deepStrictEqual(cue, [28, 28], 'the next shot uses the cue position restored by undo');
    assert.deepStrictEqual(errors, []);
    console.log('two-player practice scratch, undo, and rerack passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
