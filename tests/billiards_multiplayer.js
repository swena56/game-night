// Two real browser sessions, including a shot-clock foul and a synchronized shot.
// Start a local server, then: BASE=http://localhost:8767 node tests/billiards_multiplayer.js
const assert = require('assert');
const { chromium } = require('playwright-core');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn, timeout = 15000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { if (await fn()) return; await sleep(150); }
  throw new Error('Timed out waiting for synchronized billiards state');
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const hostContext = await browser.newContext(), guestContext = await browser.newContext();
    const host = await hostContext.newPage(), guest = await guestContext.newPage();
    for (const page of [host, guest]) {
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => localStorage.setItem('billiards.view', '2d'));
      await page.goto(process.env.BASE || 'http://localhost:8767/', { waitUntil: 'load' });
    }
    await host.locator('#name').fill('Ann');
    await host.evaluate(() => startSolo('billiards', { startNow: false, settings: { rules: '9', shot_clock: 30 }, bots: 0 }));
    const code = await host.evaluate(() => session.code);
    await guest.locator('#name').fill('Bo');
    await guest.evaluate(async code => enter(await api('/api/join', { name: 'Bo', code })), code);
    await until(async () => (await host.evaluate(() => S?.players?.length)) === 2);
    await host.evaluate(() => act('start'));
    await Promise.all([host.locator('#blShoot').waitFor(), guest.locator('#blShoot').waitFor()]);
    const initial = await host.evaluate(() => ({ turn: S.turn, me: S.me.id }));
    const first = initial.turn === initial.me ? host : guest, second = first === host ? guest : host;
    const firstName = first === host ? 'Ann' : 'Bo';
    await until(async () => await second.evaluate(() => S.turn === S.me.id && S.billiards.lastFoul?.reason === 'ran out of time'), 45000);
    const status = await second.locator('#blStatus').textContent();
    assert(status.includes(`${firstName}'s foul: ran out of time`), status);
    const penalty = await second.evaluate(() => ({ fouls: S.billiards.fouls, foul: S.billiards.lastFoul, push: S.billiards.pushOk }));
    assert.equal(penalty.fouls[initial.turn], 1);
    assert.equal(penalty.push, false);
    await second.evaluate(() => act('shoot', { angle: 0, power: 0.6, cue: [40, 50] }));
    await until(async () => (await first.evaluate(() => S.billiards.shot?.id)) === 1 && (await second.evaluate(() => S.billiards.shot?.id)) === 1, 30000);
    const views = await Promise.all([host, guest].map(page => page.evaluate(() => ({ balls: S.billiards.balls, turn: S.turn, foul: S.billiards.lastFoul }))));
    assert.deepStrictEqual(views[0], views[1], 'both players receive the same shot result');
    assert.deepStrictEqual(errors, []);
    console.log('two-player timeout, foul message, and shot synchronization passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
