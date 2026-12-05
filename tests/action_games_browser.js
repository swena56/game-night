// Real Chromium checks for the Light Riders brake and Snowball practice paths.
// The server and all persistent data are isolated for this test.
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
  const port = await freePort();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gn-action-browser-'));
  const base = `http://127.0.0.1:${port}`;
  const server = spawn('python3', ['-u', 'server.py'], { cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: String(port), ROOMS_FILE: path.join(dir, 'rooms'), WORLD_FILE: path.join(dir, 'world'),
      FEEDBACK_FILE: path.join(dir, 'feedback'), PROFILE_DIR: path.join(dir, 'profiles') }, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '', browser;
  server.stdout.on('data', s => { output += s; });
  server.stderr.on('data', s => { output += s; });
  try {
    for (let i = 0; ; i++) {
      if (server.exitCode !== null) throw new Error(`Server exited: ${output}`);
      try { if ((await fetch(base)).ok) break; } catch {}
      if (i >= 100) throw new Error(`Server did not start: ${output}`);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    const executablePath = process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync);
    assert(executablePath, 'Set CHROME_PATH to Chromium');
    browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    async function setup(game, settings, { flat = false, mobile = false, beforeStart = null } = {}) {
      const context = await browser.newContext({ bypassCSP: true, viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 }, isMobile: mobile, hasTouch: mobile });
      await context.addInitScript(({ flat }) => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
          if (flat && /webgl/i.test(kind)) return null;
          const result = get.call(this, kind, ...args);
          if (result) this.dataset.testContext = kind;
          return result;
        };
      }, { flat });
      const page = await context.newPage(), errors = [];
      page.setDefaultNavigationTimeout(90000);
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(base);
      await page.locator('#name').fill('Browser tester');
      await page.locator('#soloGame').selectOption(game, { force: true });
      await page.locator('#soloSetupBtn').click();
      await page.waitForFunction(id => S?.phase === 'lobby' && S.gameId === id, game);
      await page.evaluate(s => act('settings', { settings: s }), settings);
      if (beforeStart) await beforeStart(page);
      await page.locator('#startBtn').click();
      await page.waitForFunction(id => S?.phase === 'playing' && S.gameId === id, game);
      return { context, page, errors };
    }

    const selected = new Set((process.env.ACTION_GAMES || 'riders,snowball,marble').split(','));
    if (selected.has('riders')) {
      const { context, page, errors } = await setup('riders', { speed: 7, arena: 60, lives: 5 }, { mobile: true, flat: true });
      await page.waitForFunction(() => S?.riders?.stage === 'ride');
      const brake = page.locator('#lrBrake');
      await brake.waitFor({ state: 'visible' });
      const bounds = await brake.boundingBox();
      assert(bounds.width >= 44 && bounds.height >= 44, 'brake has a usable touch target');
      assert.match(await brake.getAttribute('aria-label'), /2 charges remaining/);
      const boost = page.locator('#lrBoost');
      const boosts = Number((await boost.textContent()).match(/\d+/)[0]);
      await boost.focus();
      await page.keyboard.press('Space');
      await page.waitForFunction(n => document.querySelector('#lrBoost')?.textContent.includes(String(n - 1)), boosts);
      await page.keyboard.press('x');
      await page.waitForFunction(() => document.querySelector('#lrBrake')?.textContent.includes('1'));
      assert.match(await brake.getAttribute('aria-label'), /1 charge remaining/);
      await page.waitForFunction(() => !document.querySelector('#lrBrake')?.disabled);
      await brake.tap();
      await page.waitForFunction(() => document.querySelector('#lrBrake')?.textContent.includes('0'));
      assert(await brake.isDisabled(), 'brake is disabled when charges are exhausted');
      assert.deepEqual(errors, []);
      await context.close();
      console.log('Light Riders: focused keyboard boost and keyboard/touch brakes consume charges');
    }

    for (const flat of selected.has('snowball') ? [false, true] : []) {
      const { context, page, errors } = await setup('snowball', { drill: 'aim' }, { flat, mobile: true });
      await page.waitForFunction(() => S?.snowball?.drill?.kind === 'aim');
      await page.locator('#swDrill').waitFor({ state: 'visible' });
      const throwBounds = await page.locator('#swThrow').boundingBox();
      assert(throwBounds.width >= 44 && throwBounds.height >= 44, 'throw has a usable touch target');
      assert.match(await page.locator('#swDrill').textContent(), /no match points/i);
      await page.waitForFunction((flat) => {
        const canvas = document.querySelector('#swStage canvas');
        return canvas && (flat ? canvas.dataset.testContext === '2d' : /^webgl/.test(canvas.dataset.testContext || ''));
      }, flat, { timeout: 30000 });
      await page.waitForFunction(() => S?.snowball?.st === 'play');
      const ammo = await page.evaluate(() => S.snowball.k[S.snowball.me][6]);
      await page.locator('#swThrow').tap();
      await page.waitForFunction(n => S.snowball.k[S.snowball.me][6] < n, ammo);
      const before = await page.evaluate(() => S.players.map(p => [p.id, p.points]));
      await page.locator('#swSkip').tap();
      await page.waitForFunction(() => /match starts/i.test(document.querySelector('#swDrill')?.textContent || ''));
      assert.deepEqual(await page.evaluate(() => S.players.map(p => [p.id, p.points])), before);
      await page.waitForFunction(() => !S?.snowball?.drill || S.snowball.drill.kind === 'off', null, { timeout: 20000 });
      assert.deepEqual(errors, []);
      await context.close();
      console.log(`Snowball: practice, skip and match transition (${flat ? '2D fallback' : 'WebGL'})`);
    }

    if (selected.has('marble')) {
      let guestContext, guest;
      const guestErrors = [];
      const { context, page, errors } = await setup('marble', { daily: true, rounds: 1, hazards: 'off' }, {
        beforeStart: async (host) => {
          await host.waitForFunction(() => S.players.filter(p => p.bot).length === 2);
          const bots = await host.evaluate(() => S.players.filter(p => p.bot).map(p => p.id));
          for (const bot of bots) await host.evaluate(id => act('remove_bot', { bot: id }), bot);
          guestContext = await browser.newContext({ bypassCSP: true, viewport: { width: 900, height: 700 } });
          await guestContext.addInitScript(() => {
            const get = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
              return /webgl/i.test(kind) ? null : get.call(this, kind, ...args);
            };
          });
          guest = await guestContext.newPage();
          guest.setDefaultNavigationTimeout(90000);
          guest.on('pageerror', e => guestErrors.push(e.message));
          await guest.goto(base);
          await guest.locator('#name').fill('Second racer');
          await guest.locator('#code').fill(await host.evaluate(() => S.code));
          await guest.locator('#joinBtn').click();
          await guest.waitForFunction(() => S?.players.filter(p => !p.bot).length === 2);
          await host.waitForFunction(() => S?.players.length === 2);
        },
      });
      await guest.waitForFunction(() => S?.marble?.playing);
      await Promise.all([page, guest].map(p => p.waitForFunction(() => UI.marble.testState()?.racing)));
      console.log('Marble: both racers started');
      const course = await page.evaluate(() => S.marble.course);
      assert.deepEqual(await guest.evaluate(() => S.marble.course), course);
      assert(await page.evaluate(() => {
        const course = S.marble.course;
        return UI.marble._test.courseKey({ course }) !== UI.marble._test.courseKey({ course: { ...course, rails: [{ x0: 1, x1: 2, z0: 1, z1: 2 }] } });
      }), 'courses with different rail geometry must not share a ghost');
      assert(course.flags.length > 0, 'the test course must have checkpoints');
      for (const [i, flag] of course.flags.entries()) {
        for (const racer of [page, guest]) {
          await racer.evaluate(([x, z]) => UI.marble.testWarp(x + 0.5, z + 0.5), flag);
          await racer.waitForFunction(cp => UI.marble.testState()?.cp >= cp, i + 1);
        }
      }
      for (const [index, racer] of [page, guest].entries()) {
        await racer.waitForFunction(() => UI.marble.testState()?.t > (S.marble.course.path.length / S.marble.maxSpeed * 1000 + 1000));
        await racer.evaluate(([x, z]) => UI.marble.testWarp(x + 0.5, z + 0.5), course.goal);
        await racer.waitForFunction(() => UI.marble.testState()?.done);
        await racer.waitForFunction(() => [...Array(localStorage.length)].some((_, i) => localStorage.key(i).startsWith('marble.ghost:')));
        const splits = await racer.locator('#mbSplits .mb-split').allTextContents();
        assert.equal(splits.length, course.flags.length + 1);
        assert(splits.every(row => /\d+\.\d{2} s/.test(row)), `missing split: ${splits}`);
        const displayedTotal = (await racer.locator('#mbSplits .mb-split b').allTextContents())
          .reduce((sum, value) => sum + Number.parseFloat(value), 0);
        const rawTime = await racer.evaluate(() => UI.marble._test.st().rawMs / 1000);
        assert(Math.abs(displayedTotal - rawTime) <= (splits.length * 0.005 + 0.001), `displayed splits ${JSON.stringify(splits)} sum to ${displayedTotal}, raw time ${rawTime}`);
        if (index === 0) assert.equal(await guest.evaluate(() => [...Array(localStorage.length)].filter((_, i) => localStorage.key(i).startsWith('marble.ghost:')).length), 0, 'a rival cannot see the host ghost');
      }
      console.log('Marble: both racers finished and saved their own ghosts');
      await page.waitForFunction(() => S?.phase === 'over');
      await page.locator('#rematchBtn').click();
      await page.waitForFunction(() => S?.phase === 'playing' && S.marble?.playing && UI.marble.testState()?.racing);
      assert.deepEqual(await page.evaluate(() => S.marble.course), course);
      await page.waitForFunction(() => /PB \d/.test(document.querySelector('#mbSplits')?.textContent || ''));
      await page.waitForFunction(() => UI.marble._test.gfx()?.ghosts?.pb?.visible, null, { timeout: 30000 });
      if (!(await page.locator('#mbGhostToggle').isVisible())) await page.locator('#sideBtn').click();
      await page.locator('#mbGhostToggle').click();
      await page.waitForFunction(() => !UI.marble._test.gfx()?.ghosts?.pb?.visible);
      assert.deepEqual(errors, []);
      assert.deepEqual(guestErrors, []);
      await guestContext.close();
      await context.close();
      console.log('Marble: multiplayer splits and same-course personal ghost playback');
    }
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
    await new Promise(resolve => server.exitCode !== null ? resolve() : server.once('exit', resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
