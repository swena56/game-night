// Player reports on the shell, checked in a real browser (#445 #446 #447 #458), plus large-view screenshots (#337–#344).
// node tests/platform_reports_browser.js [shots-dir]   (isolated local server and temporary data)
// With a shots dir it saves home, room, help and settings at 1440×900 and 1920×1080 in both themes.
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'game-night-reports-'));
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
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, bypassCSP: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base);

    // #445 Tab and Shift+Tab stay inside Utilities
    await page.locator('#utilsBtn').click();
    await page.waitForFunction(() => !document.querySelector('#utils').hidden);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      assert(await page.evaluate(() => document.querySelector('#utils').contains(document.activeElement)), `Tab ${i + 1} stays in Utilities`);
    }
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Shift+Tab');
      assert(await page.evaluate(() => document.querySelector('#utils').contains(document.activeElement)), 'Shift+Tab stays in Utilities');
    }
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#utils').hidden);

    // into a room, so the report knows the game
    await page.locator('#name').fill('Host');
    await page.locator('#createBtn').click();
    await page.waitForFunction(() => S?.phase === 'lobby' && S.gameId);
    const gameId = await page.evaluate(() => S.gameId);

    // #446 a 429 keeps the draft and says when to retry; #447 no technical details still names the game
    const sent = [];
    await page.route('**/api/feedback', async (route) => {
      sent.push(JSON.parse(route.request().postData()));
      if (sent.length === 1) await route.fulfill({ status: 429, headers: { 'Retry-After': '1', 'Content-Type': 'application/json' }, body: '{"error":"Too many requests."}' });
      else await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"id":1}' });
    });
    const draft = 'The ball went through the wall on hole three';
    await page.keyboard.press('F2');
    await page.waitForSelector('#reportText');
    await page.locator('#reportText').fill(draft);
    await page.locator('#reportDetails').uncheck();
    await page.locator('#modalOk').click();
    await page.waitForFunction(() => document.querySelector('#reportText')?.value && document.querySelector('.report [role=status]'));
    assert.equal(await page.locator('#reportText').inputValue(), draft, '#446 the draft survives a 429');
    assert.equal(await page.locator('#reportDetails').isChecked(), false, '#446 the details choice survives too');
    assert.match(await page.locator('.report [role=status]').textContent(), /Too many reports/);
    assert.deepEqual(sent[0].context, { game: gameId }, '#447 without details the report still names the game');
    await page.waitForTimeout(1200);
    await page.locator('#modalOk').click();
    await page.waitForFunction(() => document.querySelector('#modal').hidden);
    assert.equal(sent.length, 2, 'the retry is sent');
    assert.equal(sent[1].request_id, sent[0].request_id, 'the retry reuses the request id');
    await page.unroute('**/api/feedback');

    // #458 an empty library offers Clear filters, which brings the games back
    const lobbyFind = page.locator('#lobby input[type=search]').first();
    await lobbyFind.fill('zzzz no such game');
    const clear = page.locator('#lobby .empty-filter button', { hasText: 'Clear filters' });
    await clear.waitFor();
    await clear.click();
    await page.waitForFunction(() => document.querySelectorAll('#lobby .game-tile').length > 10);
    assert.equal(await lobbyFind.inputValue(), '', '#458 the search is cleared');

    if (shots) {
      const snap = async (name) => { await page.waitForTimeout(400); await page.screenshot({ path: path.join(shots, `${name}.png`) }); };
      for (const [w, h] of [[1440, 900], [1920, 1080]]) {
        await page.setViewportSize({ width: w, height: h });
        for (const light of [false, true]) {
          const tag = `${w}-${light ? 'light' : 'dark'}`;
          await page.evaluate((on) => document.body.classList.toggle('light', on), light);
          await snap(`lobby-${tag}`);
          await page.evaluate(() => { for (const c of document.querySelectorAll('#lobby .lobby-side, #lobby .lobby-pick')) c.scrollTop = 600; scrollTo(0, 900); });
          await snap(`lobby-scrolled-${tag}`);
          await page.evaluate(() => scrollTo(0, 0));
          await page.evaluate(() => showHelp());
          await snap(`help-${tag}`);
          await page.keyboard.press('Escape');
          await page.locator('#prefsBtn').click();
          await snap(`settings-${tag}`);
          await page.keyboard.press('Escape');
        }
      }
      await page.evaluate(() => document.body.classList.remove('light'));
      await page.evaluate(() => { $('#prefsPanel').hidden = true; leaveLocal(); });
      await page.waitForFunction(() => !document.querySelector('#home').hidden);
      for (const [w, h] of [[1440, 900], [1920, 1080]]) {
        await page.setViewportSize({ width: w, height: h });
        for (const light of [false, true]) {
          await page.evaluate((on) => document.body.classList.toggle('light', on), light);
          await page.evaluate(() => typeof renderHomeShelf === 'function' && renderHomeShelf());
          await snap(`home-${w}-${light ? 'light' : 'dark'}`);
        }
      }
    }
    assert.deepEqual(errors, [], 'no page errors');
    console.log('Platform report checks passed (#445 #446 #447 #458)');
  } finally {
    await browser?.close();
    server.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((error) => { console.error(error); process.exit(1); });
