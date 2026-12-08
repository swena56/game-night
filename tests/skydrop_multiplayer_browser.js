// Real two-device Sky Drop race, with delayed mobile input and a reconnect.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');

(async () => {
  const style = process.env.SKYDROP_STYLE === 'runner' ? 'runner' : 'dive';
  const root = path.resolve(__dirname, '..');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skydrop-multi-'));
  const socket = net.createServer();
  await new Promise((resolve) => socket.listen(0, '127.0.0.1', resolve));
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  const base = `http://127.0.0.1:${port}`;
  const server = spawn('python3', ['-u', 'server.py'], { cwd: root, env: { ...process.env, PORT: String(port),
    ROOMS_FILE: path.join(dir, 'rooms'), WORLD_FILE: path.join(dir, 'world'),
    FEEDBACK_FILE: path.join(dir, 'feedback'), PROFILE_DIR: path.join(dir, 'profiles') }, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; ; i++) {
      if (server.exitCode !== null) throw new Error('server exited');
      try { if ((await fetch(base)).ok) break; } catch {}
      if (i > 100) throw new Error('server did not start');
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    const executablePath = process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync);
    assert(executablePath, 'Chromium is required');
    browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-gpu'] });
    const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 }, bypassCSP: true });
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, bypassCSP: true });
    const host = await desktop.newPage(), guest = await mobile.newPage();
    const errors = [];
    for (const p of [host, guest]) p.on('pageerror', e => errors.push(e.message));
    await Promise.all([host.goto(base), guest.goto(base)]);
    await host.locator('#name').fill('Host'); await host.locator('#createBtn').click();
    await host.waitForFunction(() => S?.phase === 'lobby');
    const code = await host.evaluate(() => S.code);
    await guest.locator('#name').fill('Guest'); await guest.locator('#code').fill(code); await guest.locator('#joinBtn').click();
    await host.waitForFunction(() => S?.players.length === 2);
    await host.locator('#pickerFind').fill('Sky Drop');
    await host.locator('#gamePicker [data-game="skydrop"]').first().click();
    await host.waitForFunction(() => S?.gameId === 'skydrop');
    await host.evaluate(style => act('settings', { settings: { hazards: false, walls: 'straight', style } }), style);
    await host.waitForFunction(style => S.settings.hazards === false && S.settings.walls === 'straight' && S.settings.style === style, style);
    await host.locator('#startBtn').click();
    await Promise.all([host, guest].map(p => p.waitForFunction(() => S?.phase === 'playing' && S.skydrop?.stage === 'race', null, { timeout: 30000 })));
    for (const p of [host, guest]) await p.evaluate(() => {
      window.raceFast = null; window.raceSamples = new Map();
      es.addEventListener('fast', e => { const d = JSON.parse(e.data); if (d.skydrop) {
        window.raceFast = d.skydrop; window.raceSamples.set(d.skydrop.time, d.skydrop);
        if (window.raceSamples.size > 600) window.raceSamples.delete(window.raceSamples.keys().next().value);
      } });
    });
    await Promise.all([host, guest].map(p => p.waitForFunction(() => window.raceFast?.flyers)));
    const hostIndex = await host.evaluate(() => S.skydrop.me), guestIndex = await guest.evaluate(() => S.skydrop.me);
    assert.notEqual(hostIndex, guestIndex);
    const start = await host.evaluate(() => window.raceFast.flyers.map(f => f[1]));
    await host.keyboard.down('ArrowRight');
    const cdp = await mobile.newCDPSession(guest);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 50000, uploadThroughput: 50000 });
    const box = await guest.locator('#sdStage').boundingBox();
    const x = box.x + box.width * .35, y = box.y + box.height * .55;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 90, y, id: 1 }] });
    await host.waitForFunction(({ hi, gi, start }) => {
      const samples = [...window.raceSamples.values()];
      return samples.some(v => v.flyers[hi][1] > start[hi] + 1) && samples.some(v => v.flyers[gi][1] > start[gi] + 1);
    },
      { hi: hostIndex, gi: guestIndex, start }, { timeout: 12000 });
    await host.keyboard.up('ArrowRight');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    // Device-orientation events traverse the same input queue and server simulation.
    await guest.locator('#sdTilt').click();
    if (style === 'runner') {
      await guest.locator('#sdJump').click();
      await host.waitForFunction(i => [...window.raceSamples.values()].some(v => Math.hypot(v.flyers[i][1], v.flyers[i][2]) < 5),
        guestIndex, { timeout: 12000 });
    }
    await guest.waitForFunction(() => document.getElementById('sdTilt').classList.contains('primary'));
    const beforeTilt = await host.evaluate(i => window.raceFast.flyers[i].slice(1, 3), guestIndex);
    await guest.evaluate(async () => {
      const send = gamma => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { gamma, beta: 0 }));
      send(0);
      for (let i = 0; i < 12; i++) { send(-30); await new Promise(resolve => setTimeout(resolve, 35)); }
    });
    await host.waitForFunction(({ i, before, style }) => {
      const f = window.raceFast.flyers[i];
      if (style !== 'runner') return f[1] < before[0] - 1;
      const angle = Math.atan2(f[1], -f[2]), start = Math.atan2(before[0], -before[1]);
      return Math.atan2(Math.sin(angle - start), Math.cos(angle - start)) < -0.2;
    }, { i: guestIndex, before: beforeTilt, style }, { timeout: 12000 });
    await guest.locator('#sdTilt').click();
    // Both clients observe the same authoritative course and nearby positions.
    const b = await guest.evaluate(() => window.raceFast);
    await host.waitForFunction(t => window.raceSamples.has(t), b.time, { timeout: 10000 });
    const a = await host.evaluate(t => window.raceSamples.get(t), b.time);
    assert.equal(a.seed, b.seed);
    assert.deepEqual(a.flyers, b.flyers, 'same server snapshot has identical diver state on both clients');
    const lag = (await host.evaluate(() => window.raceFast.time)) - b.time;
    console.log(`Mobile snapshot delay relative to desktop: ${lag.toFixed(2)}s`);
    const guestId = await guest.evaluate(() => S.me.id);
    await mobile.setOffline(true); await guest.evaluate(() => connect());
    await guest.locator('#connBanner').waitFor({ state: 'visible', timeout: 15000 });
    await mobile.setOffline(false);
    await guest.locator('#connBanner').waitFor({ state: 'hidden', timeout: 30000 });
    await guest.waitForFunction(id => S?.me?.id === id && S.skydrop?.flyers?.length === 2, guestId, { timeout: 20000 });
    assert.deepEqual(errors, []);
    console.log(`Sky Drop ${style}: desktop keyboard, delayed mobile touch and tilt, shared race and reconnect passed`);
  } finally {
    await browser?.close();
    server.kill('SIGTERM');
    if (server.exitCode === null) await new Promise(resolve => server.once('exit', resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
