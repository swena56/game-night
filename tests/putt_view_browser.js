// Regression for Putt Party renderer switches and aiming (feedback #2206).
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), net = require('node:net');
const { chromium } = require('playwright-core');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gn-putt-view-'));
  const sock = net.createServer(); await new Promise(r => sock.listen(0, '127.0.0.1', r)); const port = sock.address().port; await new Promise(r => sock.close(r));
  const base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port), ROOMS_FILE: path.join(dir, 'rooms'), WORLD_FILE: path.join(dir, 'world'), FEEDBACK_FILE: path.join(dir, 'feedback'), PROFILE_DIR: path.join(dir, 'profiles') };
  const server = spawn('python3', ['-u', 'server.py'], { cwd: path.resolve(__dirname, '..'), env, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; ; i++) { try { if ((await fetch(base)).ok) break; } catch {} if (i > 100) throw Error('no server'); await new Promise(r => setTimeout(r, 200)); }
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync), args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => typeof playDaily === 'function');
    await page.evaluate(() => playDaily('putt'));
    await page.waitForFunction(() => S?.phase === 'playing' && S.gameId === 'putt');
    await page.waitForSelector('#ppViewBtn:not([hidden])', { timeout: 30000 });
    await page.waitForTimeout(1500);
    const before = await page.evaluate(() => ({ hole: S.putt.hole, strokes: S.putt.strokes[S.putt.me], ball: S.putt.balls[S.putt.me] }));
    await page.locator('#ppViewBtn').click();
    await page.waitForTimeout(300);
    await page.locator('#ppViewBtn').click();
    await page.waitForTimeout(1000);
    await page.locator('#ppAimBtn').click();
    const stage = page.locator('#ppStage'); const rect = await stage.boundingBox();
    await page.mouse.click(rect.x + rect.width * .6, rect.y + rect.height * .5);
    await page.waitForTimeout(1000);
    console.log('errors', errors, 'canvases', await stage.locator('canvas').count());
    assert.deepEqual(errors, []);
    assert.equal(await stage.locator('canvas').count(), 1);
    assert.deepEqual(await page.evaluate(() => ({ hole: S.putt.hole, strokes: S.putt.strokes[S.putt.me], ball: S.putt.balls[S.putt.me] })), before);
    await page.locator('#ppAim button[data-a="go"]').click();
    await page.waitForFunction(n => S.putt.strokes[S.putt.me] > n, before.strokes, { timeout: 15000 });
    assert.deepEqual(errors, []);
    console.log('Putt renderer switch and shot OK');
  } finally { await browser?.close(); server.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
})().catch(e => { console.error(e); process.exit(1); });
