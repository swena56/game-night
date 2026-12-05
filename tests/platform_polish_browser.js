// Platform polish checks in a real browser: group ideas apply their settings, a healthy stream survives the
// 'online' event, dialogs and replay controls have accessible names, drawers hand focus back, /api/ping works.
// node tests/platform_polish_browser.js [shots-dir]   (isolated local server and temporary data)
// With a shots dir it also saves screenshots of the shell screens and lists small touch targets.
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
  const shots = process.argv[2] ? path.resolve(process.argv[2]) : null;
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const root = path.resolve(__dirname, '..');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'game-night-polish-'));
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
    const ping = await (await fetch(`${base}/api/ping`)).json();
    assert.equal(ping.ok, true, '/api/ping answers ok');
    assert(!('rooms' in ping), '/api/ping carries no room data');

    const executablePath = process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync);
    assert(executablePath, 'Set CHROME_PATH to a Chromium executable');
    browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, bypassCSP: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const shot = async (name) => { if (shots) await page.waitForTimeout(400), await page.screenshot({ path: path.join(shots, `${name}.png`) }); };
    const small = async (scope) => page.evaluate((scope) => [...document.querySelectorAll(`${scope} button`)]
      .filter((b) => b.offsetParent !== null)
      .map((b) => { const r = b.getBoundingClientRect(); return [b.id || b.className || b.textContent.trim().slice(0, 20), Math.round(r.width), Math.round(r.height)]; })
      .filter(([, w, h]) => w < 44 || h < 44), scope);

    await page.goto(base);
    for (const light of [false, true]) {
      await page.evaluate((on) => document.body.classList.toggle('light', on), light);
      await shot(`home-${light ? 'light' : 'dark'}`);
    }
    await page.evaluate(() => document.body.classList.remove('light'));
    if (shots) console.log('small home targets', JSON.stringify(await small('#home')));

    await page.locator('#name').fill('Host');
    await page.locator('#createBtn').click();
    await page.waitForFunction(() => S?.phase === 'lobby');
    await shot('lobby-dark');

    // 'online' with a healthy stream must not reconnect (a reconnect remounts the game)
    await page.waitForFunction(() => es && es.readyState === EventSource.OPEN);
    assert(await page.evaluate(() => { const before = es; dispatchEvent(new Event('online')); return es === before; }),
      'a healthy stream survives the online event');

    // group ideas: the host applies an idea's settings in one tap, and the change is announced once
    await page.locator('#recommendTitle').click();  // the ideas start folded
    await page.locator('#recommendTime').selectOption('short');
    await page.locator('#recommendStyle').selectOption('competitive');
    assert.match(await page.locator('#recommendStatus').textContent(), /idea/);
    const apply = page.locator('#recommendGames [data-game="trivia"][data-role="apply"]');
    await apply.click();
    await page.waitForFunction(() => S.gameId === 'trivia' && S.settings.questions === 10 && S.settings.secs === 15);
    await page.locator('#recommendTime').selectOption('long');
    await page.locator('#recommendGames [data-game="spire"][data-role="apply"]').click();
    await page.waitForFunction(() => S.gameId === 'spire' && S.settings.mode === 'marathon');
    await shot('lobby-ideas');
    if (shots) console.log('small lobby targets', JSON.stringify(await small('#lobby')));

    // the dialog has a name even with a title and no text
    page.evaluate(() => ask('', { title: 'Title only dialog' }));
    await page.getByRole('dialog', { name: 'Title only dialog' }).waitFor();
    await shot('dialog');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => $('#modal').hidden);

    // settings drawer: opens with focus inside, Escape returns focus to the button that opened it
    await page.evaluate(() => { $('#fabs').hidden = false; });
    await page.locator('#prefsBtn').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !$('#prefsPanel').hidden && document.activeElement?.id === 'prefsClose');
    await shot('settings');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => $('#prefsPanel').hidden);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'prefsBtn', 'Escape returns focus to ⚙️');

    // replay controls are named (▶ means play; ▶| means next move)
    const unnamed = await page.evaluate(() => [...document.querySelectorAll('#replayBar button, #replayBar input')]
      .filter((b) => !(b.getAttribute('aria-label') || '').trim()).map((b) => b.id));
    assert.deepEqual(unnamed, [], 'every replay control has a label');

    assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
    console.log('Platform polish checks passed');
  } finally {
    await browser?.close();
    server.kill();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
