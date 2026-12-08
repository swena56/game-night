// Run against an isolated Game Night server using HOLDEM_URL=https://localhost:8164.
const assert = require('node:assert/strict');
const { chromium, request } = require('playwright-core');

async function run() {
  const baseURL = process.env.HOLDEM_URL || 'https://localhost:8164';
  const api = await request.newContext({ baseURL, ignoreHTTPSErrors: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const post = async (route, data) => {
    const response = await api.post('/api/' + route, { data });
    const body = await response.json();
    assert.ok(response.ok(), JSON.stringify(body));
    return body;
  };
  try {
    const sessions = [await post('create', { name: 'Alex', game: 'holdem' })];
    for (const name of ['Jordan', 'Morgan', 'Casey', 'Riley', 'Taylor']) {
      sessions.push(await post('join', { code: sessions[0].code, name }));
    }
    await post('action', { ...sessions[0], type: 'start' });
    const errors = [];
    const clients = [];
    for (const [i, session] of sessions.entries()) {
      const page = await browser.newPage({
        ignoreHTTPSErrors: true, viewport: i ? { width: 1100, height: 760 } : { width: 320, height: 568 },
        reducedMotion: 'reduce',
      });
      page.on('pageerror', (error) => errors.push(error));
      await page.addInitScript((session) => localStorage.setItem('unmask.session', JSON.stringify(session)), session);
      await page.goto(baseURL);
      await page.locator('.he-seat.local .he-name').waitFor();
      clients.push(page);
    }
    const mobile = clients[0];
    const countCards = (page) => page.locator('.he-seat:not(.local) .pc:not(.back)').count();
    assert.equal(await countCards(mobile), 0);
    assert.equal(await mobile.locator('.he-seat').count(), 6);
    assert.equal(await mobile.locator('#players').isVisible(), false);
    const fits = (page) => page.evaluate(() => {
      const dock = document.querySelector('.he-dock').getBoundingClientRect();
      return dock.bottom <= innerHeight && dock.left >= 0 && dock.right <= innerWidth &&
        document.documentElement.scrollHeight <= innerHeight + 1 &&
        document.documentElement.scrollWidth <= innerWidth + 1;
    });
    assert.ok(await fits(mobile), 'Portrait table and controls fit');
    await mobile.locator('#sideBtn').click();
    await mobile.locator('#heHist summary').click();
    assert.ok(await mobile.getByText('No completed hands yet.').isVisible());
    await mobile.locator('#sideBtn').click();
    await mobile.setViewportSize({ width: 667, height: 375 });
    assert.ok(await fits(mobile), 'Landscape table and controls fit');
    await mobile.setViewportSize({ width: 320, height: 568 });
    const state = (p) => p.evaluate(() => ({ turn: S.turn, key: S.holdem.actionKey, board: S.holdem.board, me: S.me.id }));
    const start = await state(mobile);
    const acting = clients[sessions.findIndex((session) => session.pid === start.turn)];
    await acting.locator('#heRaise').click();
    assert.ok(await fits(acting), 'The open raise panel fits');
    await acting.locator('[data-p="all"]').click();
    await acting.locator('#heRaise').click();
    await acting.locator('#modalCancel').click();
    assert.equal((await state(acting)).key, start.key);
    await acting.locator('#heCall').click();
    await mobile.waitForFunction((key) => S.holdem.actionKey !== key, start.key);
    const next = await state(mobile);
    assert.notEqual(next.turn, start.turn);
    await mobile.reload();
    await mobile.locator('.he-seat.local .he-name').waitFor();
    assert.deepEqual(await state(mobile), next);
    assert.equal(await countCards(mobile), 0);
    assert.deepEqual(errors, []);
    if (process.env.HOLDEM_SCREENSHOT) await mobile.screenshot({ path: process.env.HOLDEM_SCREENSHOT });
    console.log('Hold’em browser multiplayer, reconnect, and viewport checks passed');
  } finally {
    await browser.close();
    await api.dispose();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
