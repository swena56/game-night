// End-to-end room lifecycle in two independent browser sessions.
// node tests/multiplayer_browser.js (uses an isolated local server and temporary data)
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');

async function freePort() {
  const socket = net.createServer();
  await new Promise((resolve, reject) => socket.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  return port;
}

(async () => {
  const root = path.resolve(__dirname, '..');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'game-night-browser-'));
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port), ROOMS_FILE: path.join(dir, 'rooms'),
    WORLD_FILE: path.join(dir, 'world'), FEEDBACK_FILE: path.join(dir, 'feedback'), PROFILE_DIR: path.join(dir, 'profiles') };
  const server = spawn('python3', ['-u', 'server.py'], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  server.stdout.on('data', (s) => { output += s; });
  server.stderr.on('data', (s) => { output += s; });
  let browser;
  try {
    for (let i = 0; ; i++) {
      if (server.exitCode !== null) throw new Error(`Server exited: ${output}`);
      try { if ((await fetch(base)).ok) break; } catch {}
      if (i >= 100) throw new Error(`Server did not start: ${output}`);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    const executablePath = process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync);
    assert(executablePath, 'Set CHROME_PATH to a Chromium executable');
    browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
    const hostContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, bypassCSP: true });
    const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', bypassCSP: true });
    const host = await hostContext.newPage(), guest = await guestContext.newPage();
    const errors = [];
    for (const page of [host, guest]) page.on('pageerror', (error) => errors.push(error.message));
    await Promise.all([host.goto(base), guest.goto(base)]);
    await host.locator('#name').fill('Host');
    await host.locator('#createBtn').click();
    await host.waitForFunction(() => S?.phase === 'lobby');
    const code = await host.evaluate(() => S.code);
    await guest.locator('#name').fill('Guest');
    await guest.locator('#code').fill(code);
    await guest.locator('#joinBtn').click();
    await Promise.all([host, guest].map((page) => page.waitForFunction(() => S?.players.length === 2)));
    assert.equal(await guest.locator('#pickerFind').getAttribute('aria-label'), 'Find a game');
    assert(await guest.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'mobile lobby must not overflow horizontally');
    assert(await guest.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches));
    for (const light of [false, true]) {
      const contrast = await guest.evaluate((light) => {
        document.body.classList.toggle('light', light);
        const css = getComputedStyle(document.body);
        const luminance = (name) => {
          const hex = css.getPropertyValue(name).trim().slice(1);
          const c = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
            .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
        };
        const ratio = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        return [ratio('--text', '--panel'), ratio('--muted', '--panel2')];
      }, light);
      assert(contrast.every(value => value >= 4.5), `${light ? 'light' : 'dark'} theme text contrast is too low: ${contrast}`);
    }
    await guest.evaluate(() => document.body.classList.remove('light'));
    await guest.locator('#recommendTitle').click(); // the ideas panel starts folded
    await guest.locator('#recommendTime').selectOption('short');
    await guest.locator('#recommendStyle').selectOption('coop');
    assert.match(await guest.locator('#recommendGames').textContent(), /Co-op snow creatures.*90-second/);
    assert(await guest.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'recommendations must fit on mobile');
    await guest.locator('#recommendGames button').first().focus();
    assert(await guest.evaluate(() => {
      const focused = document.activeElement;
      renderLobby();
      return focused === document.activeElement && focused.isConnected;
    }), 'unchanged recommendations retain keyboard focus during a lobby redraw');
    const guestId = await guest.evaluate(() => S.me.id);
    await host.locator('#pickerFind').fill('Tic-Tac-Toe');
    await host.locator('#gamePicker [data-game="tictactoe"]').first().click();
    await host.waitForFunction(() => S?.gameId === 'tictactoe');
    await host.evaluate(() => act('settings', { settings: { lucky: false } }));
    await host.waitForFunction(() => S.settings.lucky === false);
    await host.locator('#startBtn').click();
    await Promise.all([host, guest].map((page) => page.waitForFunction(() => S?.phase === 'playing' && S.ttt)));
    const first = await host.evaluate(() => S.turn);
    await guestContext.setOffline(true);
    // Existing streams may remain open after Chromium switches offline; start a new one.
    await guest.evaluate(() => connect());
    await guest.locator('#connBanner').waitFor({ state: 'visible', timeout: 15000 });
    assert.match(await guest.locator('#connBanner').textContent(), /reconnect|retry/i);
    await guestContext.setOffline(false);
    await guest.locator('#connBanner').waitFor({ state: 'hidden', timeout: 30000 });
    assert.equal(await guest.evaluate(() => S.me.id), guestId);
    for (const [index, cell] of [0, 3, 1, 4, 2].entries()) {
      if (index === 2) {
        await guest.reload();
        await guest.waitForFunction((id) => S?.phase === 'playing' && S.me.id === id && S.ttt?.cells.filter((c) => c !== null).length === 2, guestId);
      }
      const turn = await host.evaluate(() => S.turn);
      const player = turn === guestId ? guest : host;
      const square = player.locator('.ttt-cell').nth(cell);
      if (index === 0) {
        assert.match(await square.getAttribute('aria-label'), /row 1, column 1, empty/);
        await square.focus();
        await player.keyboard.press('Enter');
      } else await square.click();
      await host.waitForFunction((count) => S?.ttt?.cells.filter((c) => c !== null).length === count, index + 1);
      if (index === 0) {
        const rejection = await player.evaluate(async () => {
          try { await act('move', { cell: 0 }); return false; } catch { return true; }
        });
        assert(rejection, 'a duplicate move must be rejected');
      }
    }
    await Promise.all([host, guest].map((page) => page.waitForFunction(() => S?.phase === 'over')));
    assert.equal(await host.evaluate(() => S.winner), first);
    await host.locator('#rematchBtn').click();
    await Promise.all([host, guest].map((page) => page.waitForFunction(() => S?.phase === 'playing' && S.ttt?.cells.every((c) => c === null))));
    assert.equal(await guest.evaluate(() => S.me.id), guestId);
    assert.deepEqual(errors, []);
    console.log('Multiplayer create, join, reconnect, play, reject duplicate, reload, finish and rematch passed');
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
    await new Promise((resolve) => server.exitCode !== null ? resolve() : server.once('exit', resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
