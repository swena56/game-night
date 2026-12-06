// E2E browser & WebGL tests for the 3D Rubik's Cube game (both WebGL 3D and 2D flat fallback).
// Run from repository root: node tests/rubiks_browser.js
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { existsSync, mkdirSync, readFileSync } = require('node:fs');
const http = require('node:http');
const { extname, join } = require('node:path');
const { chromium } = require('playwright-core');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  const staticDir = join(__dirname, '../static');
  const html = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="stylesheet" href="/games/rubiks.css">
    <style>
      html, body { margin:0; padding:0; height:100%; background:#0f1220; color:#eef2ff; font-family:system-ui,sans-serif; }
      .shell { display:flex; gap:14px; height:100vh; padding:12px; box-sizing:border-box; }
      main { flex:1; min-width:0; display:flex; }
      aside { width:260px; flex-shrink:0; }
      .panel { background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); border-radius:14px; padding:12px; }
      .panel h3 { margin:0 0 8px; font-size:1rem; }
      .hint { font-size:0.8rem; opacity:0.75; line-height:1.4; }
      .dd-bar { height:6px; border-radius:99px; background:rgba(255,255,255,0.1); overflow:hidden; margin:4px 0 8px; }
      .dd-bar > span { display:block; height:100%; background:linear-gradient(90deg,#5b8cff,#4ee2a1); }
      .pt-racer { display:flex; justify-content:space-between; font-size:0.85rem; }
      @media (max-width: 720px) { .shell { flex-direction:column; height:auto; min-height:100vh; } aside { width:100%; } main { min-height:540px; } }
    </style>
    <div class="shell"><main id="arena"></main><aside id="sideGame"></aside></div>
    <script>
      window.UI = {};
      window.motionOK = () => true;
      window.gfxLevel = () => 'low'; // keep software SwiftShader crisp and fast in automated tests
    </script>
    <script src="/kit.js"></script>
    <script src="/gl3.js"></script>
    <script src="/games/rubiks-tutorial.js"></script>
    <script src="/games/rubiks.js"></script>`;
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = new URL(req.url, 'http://127.0.0.1').pathname;
      if (p === '/') {
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        return res.end(html);
      }
      if (p === '/favicon.ico') {
        res.writeHead(204);
        return res.end();
      }
      const fp = join(staticDir, p);
      if (!existsSync(fp)) {
        res.writeHead(404);
        return res.end();
      }
      res.writeHead(200, { 'Content-Type': MIME[extname(fp)] || 'application/octet-stream' });
      res.end(readFileSync(fp));
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

function quatAngle(q1, q2) {
  const dot = Math.abs(q1[0] * q2[0] + q1[1] * q2[1] + q1[2] * q2[2] + q1[3] * q2[3]);
  return 2 * Math.acos(Math.min(1, Math.max(-1, dot)));
}

// Persistent Python bridge running a real games/rubiks.py Room so every browser action tests real backend rules.
function startRoomBridge() {
  const py = spawn('python3', ['-u', '-c', `
import json, sys, server
r = server.Room('TEST')
p = r.add_player('Alice')
r.switch_game('rubiks')
r.settings['size'] = 3
r.settings['scramble'] = 'easy'
r.settings['rounds'] = 1
r.settings['secs'] = 0
r.start()

def snap():
    return {
        'phase': r.phase,
        'gameId': r.game.id,
        'me': {'id': p.id, 'name': p.name},
        'players': [{'id': q.id, 'name': q.name} for q in r.players.values()],
        **r.game.view(p),
    }

print(json.dumps(snap()), flush=True)
for line in sys.stdin:
    line = line.strip()
    if not line:
        continue
    msg = json.loads(line)
    try:
        r.game.act(p, msg)
        print(json.dumps({'ok': True, 'state': snap()}), flush=True)
    except Exception as e:
        print(json.dumps({'ok': False, 'error': str(e), 'state': snap()}), flush=True)
`], { cwd: join(__dirname, '..'), stdio: ['pipe', 'pipe', 'inherit'] });

  let buf = '';
  const waiters = [];
  py.stdout.setEncoding('utf8');
  py.stdout.on('data', (chunk) => {
    buf += chunk;
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line.startsWith('{')) continue;
      const w = waiters.shift();
      if (w) w(JSON.parse(line));
    }
  });
  const next = () => new Promise((res) => waiters.push(res));
  const act = (payload) => {
    py.stdin.write(JSON.stringify(payload) + '\n');
    return next();
  };
  return { init: next(), act, close: () => py.kill() };
}

async function setupPage(browser, { url, viewport }) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => { console.error('[pageerror]', e.message); errors.push(`pageerror: ${e.message}`); });
  page.on('requestfailed', (r) => console.error('[requestfailed]', r.url(), r.failure()?.errorText));
  page.on('console', (m) => {
    if (m.type() === 'error') { console.error('[console.error]', m.text()); errors.push(`console.error: ${m.text()}`); }
    else if (m.type() === 'warning') console.warn('[console.warn]', m.text());
  });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  return { page, errors };
}

async function runAll(browser, shotDir, url) {
  const bridge = startRoomBridge();
  const initialState = await bridge.init;
  const { page, errors } = await setupPage(browser, { url, viewport: { width: 1280, height: 820 } });

  try {
    await page.exposeFunction('__pyAct', async (type, extra) => {
      const res = await bridge.act({ type, ...(extra || {}) });
      if (!res.ok) throw new Error(res.error);
      return res.state;
    });

    await page.evaluate((st) => {
      window.S = st;
      window.ctx = {
        esc: (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])),
        sfx() {},
        confetti() { window.__confettiCount = (window.__confettiCount || 0) + 1; },
        toast(m) { window.__lastToast = m; },
        ask: async () => true,
        act: async (type, extra) => {
          const next = await window.__pyAct(type, extra);
          window.S = next;
          UI.rubiks.render(window.S, window.ctx);
        },
      };
      UI.rubiks.mount(document.getElementById('arena'), document.getElementById('sideGame'));
      UI.rubiks.render(window.S, window.ctx);
    }, initialState);

    await page.waitForFunction(
      () => typeof window.__rubiksState === 'function' && window.__rubiksState().cubies === 26,
      null,
      { timeout: 60000 },
    );
    await page.waitForTimeout(400);

    const box = await page.locator('#rkStage canvas').boundingBox();
    assert(box && box.width > 200 && box.height > 200, `Unexpected canvas box: ${JSON.stringify(box)}`);
    if (shotDir) await page.screenshot({ path: join(shotDir, 'rubiks_initial.png') });
    console.log('ok   3D WebGL 3x3 cube mounted (26 cubies)');

    const cx = box.x + box.width * 0.5;
    const cy = box.y + box.height * 0.5;

    // 1. Direct swipe on a sticker turns a slice
    await page.mouse.move(cx - 18, cy - 26);
    await page.mouse.down();
    for (let s = 1; s <= 10; s++) {
      await page.mouse.move(cx - 18 + s * 11, cy - 26 - s * 2);
      await page.waitForTimeout(10);
    }
    await page.mouse.up();
    await page.waitForFunction(() => document.getElementById('rkMoves')?.textContent?.trim() === '1 move', null, { timeout: 15000 });
    await page.waitForTimeout(300);
    if (shotDir) await page.screenshot({ path: join(shotDir, 'rubiks_after_swipe.png') });
    console.log('ok   direct swipe on sticker turned a slice (1 move)');

    // 2. Free 360° cube rotation by dragging outside the cube
    const qBefore = await page.evaluate(() => window.__rubiksState().quat);
    const bgX = box.x + 28, bgY = box.y + 28;
    await page.mouse.move(bgX, bgY);
    await page.mouse.down();
    for (let s = 1; s <= 14; s++) {
      await page.mouse.move(bgX + s * 18, bgY + s * 20);
      await page.waitForTimeout(10);
    }
    await page.mouse.up();
    await page.waitForTimeout(350);
    const qAfter = await page.evaluate(() => window.__rubiksState().quat);
    const ang = quatAngle(qBefore, qAfter);
    assert(ang > 0.8, `Expected large free rotation angle, got ${ang.toFixed(3)} rad`);
    assert.equal((await page.locator('#rkMoves').innerText()).trim(), '1 move');
    if (shotDir) await page.screenshot({ path: join(shotDir, 'rubiks_rotated.png') });
    console.log(`ok   free 360° cube rotation via background drag (${(ang * 180 / Math.PI).toFixed(1)}°)`);

    // 3. Right-click drag directly on cube rotates whole cube without turning a slice
    const qR0 = await page.evaluate(() => window.__rubiksState().quat);
    await page.mouse.move(cx, cy);
    await page.mouse.down({ button: 'right' });
    for (let s = 1; s <= 10; s++) {
      await page.mouse.move(cx - s * 14, cy + s * 12);
      await page.waitForTimeout(10);
    }
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(260);
    const qR1 = await page.evaluate(() => window.__rubiksState().quat);
    assert(quatAngle(qR0, qR1) > 0.4, 'Right-drag on cube should rotate whole cube');
    assert.equal((await page.locator('#rkMoves').innerText()).trim(), '1 move');
    console.log('ok   right-drag on cube rotates cube freely without twisting');

    // 4. Spin mode toggle lets left-drag directly on cube rotate whole cube
    await page.click('#rkOrbit');
    const qS0 = await page.evaluate(() => window.__rubiksState().quat);
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let s = 1; s <= 10; s++) {
      await page.mouse.move(cx + s * 12, cy - s * 14);
      await page.waitForTimeout(10);
    }
    await page.mouse.up();
    await page.waitForTimeout(260);
    const qS1 = await page.evaluate(() => window.__rubiksState().quat);
    assert(quatAngle(qS0, qS1) > 0.4, 'Spin mode drag on cube should rotate whole cube');
    assert.equal((await page.locator('#rkMoves').innerText()).trim(), '1 move');
    await page.click('#rkOrbit');
    console.log('ok   Spin mode toggle rotates cube from anywhere');

    // 4b. Two-finger touch drag + twist directly on cube rotates X/Y and rolls Z without twisting a slice
    const q2f0 = await page.evaluate(() => window.__rubiksState().quat);
    await page.evaluate(({ cx, cy }) => {
      const c = document.querySelector('#rkStage canvas');
      const fire = (type, id, x, y) => {
        const target = type === 'pointerdown' ? c : window;
        target.dispatchEvent(new PointerEvent(type, {
          pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, button: 0,
        }));
      };
      // Finger 1 touches cube, then Finger 2 joins -> switches to 2-finger 3-DOF orbit
      fire('pointerdown', 11, cx - 40, cy);
      fire('pointerdown', 12, cx + 40, cy);
      // Twist both fingers 60 degrees clockwise around midpoint while panning slightly
      for (let s = 1; s <= 6; s++) {
        const a = (s / 6) * (Math.PI / 3);
        const mx = cx + s * 6, my = cy + s * 4;
        fire('pointermove', 11, mx - Math.cos(a) * 40, my - Math.sin(a) * 40);
        fire('pointermove', 12, mx + Math.cos(a) * 40, my + Math.sin(a) * 40);
      }
      fire('pointerup', 11, cx + 16, cy - 10);
      fire('pointerup', 12, cx + 56, cy + 58);
    }, { cx, cy });
    await page.waitForTimeout(200);
    const q2f1 = await page.evaluate(() => window.__rubiksState().quat);
    const ang2f = quatAngle(q2f0, q2f1);
    assert(ang2f > 0.7, `Two-finger twist+pan should rotate cube significantly, got ${ang2f.toFixed(3)} rad`);
    assert.equal((await page.locator('#rkMoves').innerText()).trim(), '1 move');
    console.log(`ok   two-finger touch pan + twist rotates cube (${(ang2f * 180 / Math.PI).toFixed(1)}°) without twisting`);

    // 4c. Two-finger trackpad scroll (wheel) rotates cube smoothly without twisting a slice
    const qW0 = await page.evaluate(() => window.__rubiksState().quat);
    await page.mouse.move(cx, cy);
    await page.mouse.wheel(140, -110);
    await page.waitForTimeout(150);
    const qW1 = await page.evaluate(() => window.__rubiksState().quat);
    const angW = quatAngle(qW0, qW1);
    assert(angW > 0.4, `Two-finger trackpad wheel should rotate cube, got ${angW.toFixed(3)} rad`);
    assert.equal((await page.locator('#rkMoves').innerText()).trim(), '1 move');
    console.log(`ok   two-finger trackpad wheel rotates cube (${(angW * 180 / Math.PI).toFixed(1)}°)`);

    // 5. Center button smoothly restores home orientation
    await page.click('#rkCenter');
    await page.waitForFunction((target) => {
      const q = window.__rubiksState().quat;
      const dot = Math.abs(q[0] * target[0] + q[1] * target[1] + q[2] * target[2] + q[3] * target[3]);
      return 2 * Math.acos(Math.min(1, Math.max(-1, dot))) < 0.08;
    }, qBefore, { timeout: 15000 });
    console.log('ok   Center view restores home orientation');

    // 6. Undo + keyboard turn + Rapid Hint-to-Solve victory (stress-tests rapid clicking without crash)
    await page.click('#rkUndo');
    await page.waitForFunction(() => document.getElementById('rkMoves')?.textContent?.trim() === '0 moves', null, { timeout: 15000 });
    await page.keyboard.press('u');
    await page.waitForFunction(() => document.getElementById('rkMoves')?.textContent?.trim() === '1 move', null, { timeout: 15000 });

    // Rapid-click burst on Hint (reproduces mashing Hint repeatedly) then finish solving cleanly
    await page.evaluate(() => {
      const btn = document.getElementById('rkHint');
      if (btn && !btn.disabled) { btn.click(); btn.click(); btn.click(); }
    });
    for (let i = 0; i < 20; i++) {
      const done = await page.evaluate(() => !!window.S?.rubiks?.done || !!document.getElementById('rkHint')?.disabled);
      if (done) break;
      await page.evaluate(() => document.getElementById('rkHint')?.click());
      await page.waitForTimeout(120);
    }
    await page.waitForFunction(() => !!window.S?.rubiks?.done, null, { timeout: 15000 });
    await page.waitForTimeout(450);
    assert.match(await page.locator('#rkSolved').innerText(), /Solved/);
    if (shotDir) await page.screenshot({ path: join(shotDir, 'rubiks_solved.png') });
    console.log('ok   undo, keyboard twist, and rapid hint-to-solve victory');

    // 7. Interactive 7-Step 3D Tutorial E2E check
    await page.click('#rkLearn');
    await page.waitForFunction(
      () => window.__rubiksState()?.tutorialMode === true && window.__rubiksState()?.hasMoveArrow === true,
      null,
      { timeout: 15000 },
    );
    await page.waitForTimeout(300);
    assert.equal(await page.locator('#rkRoadmap .rk-lesson-btn').count(), 7);
    assert.equal(await page.locator('#rkTutCard').isVisible(), true);
    assert.equal(await page.locator('#rkPlayControls').isVisible(), false);
    if (shotDir) await page.screenshot({ path: join(shotDir, 'rubiks_tutorial_lesson1.png') });
    console.log('ok   3D tutorial mode mounted with glowing 3D arrow and 7-lesson roadmap');

    // Make a wrong move (keyboard 'l') -> warning feedback -> recover with Undo
    await page.keyboard.press('l');
    await page.waitForFunction(
      () => document.getElementById('rkTutFeedback')?.classList.contains('warn'),
      null,
      { timeout: 8000 },
    );
    await page.click('#rkTutUndo');
    await page.waitForFunction(
      () => !document.getElementById('rkTutFeedback')?.classList.contains('warn'),
      null,
      { timeout: 8000 },
    );
    console.log('ok   tutorial wrong-move detection and undo recovery');

    // Step through Lesson 1 (3 steps: D' F F) -> completes Lesson 1
    for (let s = 0; s < 3; s++) {
      await page.click('#rkTutStep');
      await page.waitForTimeout(260);
    }
    await page.waitForFunction(
      () => (document.getElementById('rkSolved')?.textContent || '').includes('Complete'),
      null,
      { timeout: 10000 },
    );
    console.log('ok   completed Lesson 1 (White Cross) via interactive steps');

    // Advance to Lesson 2 (White Corners: R U R' U') and toggle Focus
    await page.click('#rkTutNext');
    await page.waitForFunction(
      () => (document.getElementById('rkTutTitle')?.textContent || '').includes('White Corners'),
      null,
      { timeout: 10000 },
    );
    await page.waitForTimeout(300);
    if (shotDir) await page.screenshot({ path: join(shotDir, 'rubiks_tutorial_lesson2.png') });
    await page.click('#rkTutFocus');
    await page.click('#rkTutFocus');
    await page.click('#rkTutExit');
    await page.waitForFunction(
      () => window.__rubiksState()?.tutorialMode === false && window.__rubiksState()?.hasMoveArrow === false,
      null,
      { timeout: 10000 },
    );
    console.log('ok   Lesson 2 navigation, focus toggle, and clean exit back to Play');

    // 7b. Verify 2x2, 4x4, 5x5, 6x6, and 7x7 3D cube rendering
    const sizeChecks = [
      [2, 8],
      [4, 56],
      [5, 98],
      [6, 152],
      [7, 218],
    ];
    for (const [n, expectedCubies] of sizeChecks) {
      await page.evaluate((size) => {
        const coords = [];
        if (size % 2 === 1) {
          const half = (size - 1) >> 1;
          for (let i = -half; i <= half; i++) coords.push(i);
        } else {
          for (let i = -(size - 1); i <= size - 1; i += 2) coords.push(i);
        }
        const mc = coords[coords.length - 1];
        const cubies = [];
        for (const x of coords) for (const y of coords) for (const z of coords) {
          if (Math.abs(x) < mc && Math.abs(y) < mc && Math.abs(z) < mc) continue;
          const s = {};
          if (y === mc) s.U = 0;
          if (y === -mc) s.D = 1;
          if (z === mc) s.F = 2;
          if (z === -mc) s.B = 3;
          if (x === mc) s.R = 4;
          if (x === -mc) s.L = 5;
          cubies.push({ p: [x, y, z], s });
        }
        const next = structuredClone(window.S);
        next.rubiks.round = (next.rubiks.round || 1) + 1;
        next.rubiks.n = size;
        next.rubiks.cubies = cubies;
        next.rubiks.done = false;
        next.rubiks.stage = 'play';
        window.S = next;
        UI.rubiks.render(window.S, window.ctx);
      }, n);
      await page.waitForFunction(
        ({ size, cnt }) => window.__rubiksState()?.n === size && window.__rubiksState()?.cubies === cnt,
        { size: n, cnt: expectedCubies },
        { timeout: 10000 },
      );
      assert.equal((await page.locator('#rkRound').innerText()).trim(), `${n}×${n} Cube`);
    }
    console.log('ok   2x2, 4x4, 5x5, 6x6, and 7x7 3D WebGL cubes render cleanly');

    // 8. Mobile viewport layout check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(350);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(overflow <= 0, `Mobile viewport horizontal overflow: ${overflow}px`);
    if (shotDir) await page.screenshot({ path: join(shotDir, 'rubiks_mobile.png') });
    console.log('ok   mobile viewport layout (390x844, 0px overflow)');

    // Clean unmount check
    await page.evaluate(() => UI.rubiks.unmount());
    assert.equal(await page.locator('#rkStage canvas').count(), 0);
    assert.deepEqual(errors, []);
    console.log('ok   clean unmount & 0 console/page errors');

    // 8. 2D flat unfolded-net fallback on the same page (avoids a second slow newPage)
    await page.evaluate(() => {
      window.THREE = undefined;
      GL3.load = () => Promise.reject(new Error('no webgl'));
      UI.rubiks.mount(document.getElementById('arena'), document.getElementById('sideGame'));
      UI.rubiks.render(window.S, window.ctx);
    });
    await page.waitForSelector('.rk-net .rk-face', { timeout: 15000 });
    assert.equal(await page.locator('.rk-net .rk-face').count(), 6);
    await page.evaluate(() => UI.rubiks.unmount());
    assert.deepEqual(errors, []);
    console.log('ok   2D flat unfolded-net fallback renders cleanly');
  } finally {
    await page.close();
    bridge.close();
  }
}

(async () => {
  const shotDir = process.env.SCREENSHOT_DIR || '';
  if (shotDir) mkdirSync(shotDir, { recursive: true });
  const { srv, url } = await startStaticServer();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'],
  });
  try {
    await runAll(browser, shotDir, url);
    console.log('\nall browser checks ok');
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
