// A short local round covering all of Spring Rush, the flat view, reduced motion and Rematch.
// Run with node tests/bloom_finish.js
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

// Skip the first minute in this isolated room. Keep the normal server clock and scoring.
const fixture = `
import os, tempfile, threading
from games.bloom import Bloom
with tempfile.TemporaryDirectory() as tmp:
    os.environ.update(ROOMS_FILE=tmp+'/rooms', WORLD_FILE=tmp+'/world', PROFILE_DIR=tmp+'/profiles')
    import server
    start = Bloom.start
    def short_round(self, seated, rng):
        start(self, seated, rng)
        self.end_at = self.go_at + 27
    Bloom.start = short_round
    http = server.GameServer(('127.0.0.1', 0), server.Handler)
    for fn in (server.ticker, server.frame_ticker):
        threading.Thread(target=fn, daemon=True).start()
    print(http.server_port, flush=True)
    threading.Thread(target=http.serve_forever, daemon=True).start()
    import sys
    sys.stdin.read()
    server.SHUTDOWN.set()
    http.shutdown()
`;

(async () => {
  const server = spawn('python3', ['-c', fixture], { cwd: path.join(__dirname, '..'), stdio: ['pipe', 'pipe', 'inherit'] });
  let browser;
  const errors = [];
  let page;
  const shot = async (name) => {
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' });
  };
  try {
    const [output] = await once(server.stdout, 'data', { signal: AbortSignal.timeout(20000) });
    const port = Number(output.toString().trim());
    assert.ok(port > 0);
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--disable-webgl'] });
    page = await browser.newPage({ viewport: { width: 360, height: 640 }, bypassCSP: true, reducedMotion: 'reduce' });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem('unmask.prefs', JSON.stringify({ tips: false, gfx: 'low' })));
    await page.goto(`http://127.0.0.1:${port}`);
    await page.waitForFunction(() => typeof startSolo === 'function' && !document.querySelector('#home').hidden);
    await page.evaluate(() => startSolo('bloom', { bots: 3, settings: { secs: 90 } }));
    await page.waitForFunction(() => UI.bloom?._test.flat() && UI.bloom._test.net().st === 'play');
    await page.evaluate(() => {
      const start = performance.now();
      window.drive = setInterval(() => {
        const t = (performance.now() - start) / 1000;
        UI.bloom._test.steer(Math.cos(t), Math.sin(t));
      }, 60);
    });
    await page.waitForSelector('#bmGap');
    await shot('start-rush');
    assert.match(await page.textContent('#bmGap'), /behind|Leading|Tied/);
    await page.waitForSelector('#bmClock.last', { timeout: 30000 });
    await shot('rush');
    await page.waitForSelector('#bmFinal .bm-prize');
    await page.evaluate(() => clearInterval(window.drive));
    const result = await page.evaluate(() => {
      const [a, b] = [...S.bloom.c].sort((x, y) => y - x);
      return { gap: a - b, awards: S.bloom.awards, round: S.gameNo };
    });
    assert.equal(await page.textContent('.bm-margin'), result.gap ? `Won by ${result.gap} tile${result.gap === 1 ? '' : 's'}` : 'Tied for first');
    assert.equal(await page.locator('#bmFinal .bm-prize').count(), Object.keys(result.awards).length);
    await shot('finale');
    await page.waitForSelector('#overScores .bm-prize');
    assert.equal(await page.locator('#overScores .bm-stat').count(), 4);
    await shot('awards');
    assert.ok(await page.locator('#rematchBtn').evaluate((b) => b.getBoundingClientRect().bottom < innerHeight));
    await page.click('#rematchBtn');
    await page.waitForFunction((n) => S.gameNo !== n && S.phase === 'playing', result.round);
    assert.equal(await page.isVisible('#bmGap'), false);
    assert.deepEqual(errors, []);
    console.log('Spring Rush, margin, awards and rematch passed', result);
    await page.evaluate(() => act('leave'));
  } finally {
    server.stdin.end();
    await browser?.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
