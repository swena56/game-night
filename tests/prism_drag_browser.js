// Run with: node tests/prism_drag_browser.js
// Verifies #327: dragging gems in Prism Pop large view glides smoothly with weight rather than snapping instantly.
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { chromium } = require('playwright-core');

const staticDir = join(__dirname, '../static');

async function testViewport(browser, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err));
  try {
    await page.route('http://prism.test/**', async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/') {
        await route.fulfill({
          contentType: 'text/html',
          body: `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
            <link rel="stylesheet" href="/style.css">
            <link rel="stylesheet" href="/games/prism.css">
            <main></main><aside></aside>
            <script>
              window.UI = {};
              window.motionOK = () => true;
              window.gfxLevel = () => 'high';
              window.Kit = { callout() {}, clock() { return { set() {}, stop() {} }; } };
            </script>
            <script src="/fx2d.js"></script>
            <script src="/games/prism.js"></script>`,
        });
      } else {
        await route.fulfill({ path: join(staticDir, path) });
      }
    });

    await page.goto('http://prism.test/');
    const setup = await page.evaluate(() => {
      const main = document.querySelector('main');
      const side = document.querySelector('aside');
      const acts = [];
      const ctx = {
        act: (type, payload) => { acts.push({ type, payload }); return Promise.resolve(); },
        sfx() {}, buzz() {}, shake() {}, confetti() {},
        el(tag, cls, text) {
          const e = document.createElement(tag);
          if (cls) e.className = cls;
          if (text != null) e.textContent = text;
          return e;
        },
        icon(p) { return p?.icon || '💎'; },
        player(id) { return state.players.find((p) => p.id === id); },
      };
      window.__acts = acts;
      // 8x8 settled board with an obvious horizontal match when swapping (0,0) and (1,0):
      // row 0: b a a c d e f a
      // row 1: a c d e f a b c  -> swapping (0,0)='b' with (0,1)='a' doesn't match,
      // Wait: make (0,0)='a', (1,0)='b', (2,0)='a', (3,0)='a' -> swapping (1,0) and (2,0) or (0,0) and (1,0)
      const board = [
        'abaadefa',
        'bcdefabc',
        'cdefabcd',
        'defabcde',
        'efabcdef',
        'fabcdefa',
        'abcdefab',
        'bcdefabc',
      ].join('');
      const state = {
        code: 'TEST',
        phase: 'playing',
        me: { id: 'p1', name: 'Tester', icon: '💎' },
        players: [{ id: 'p1', name: 'Tester', icon: '💎' }],
        settings: { assist: 'on' },
        prism: {
          mode: 'race',
          seed: 42,
          kinds: 6,
          playing: true,
          startIn: 0,
          timeLeft: 90,
          events: [],
          boards: { p1: { rows: board, score: 0 } },
          scores: { p1: 0 },
          combo: { p1: 0 },
          attacks: [],
          standing: [],
        },
      };
      UI.prism.mount(main, side);
      UI.prism.render(state, ctx);
      const ts = UI.prism.testState();
      const cv = document.getElementById('pzCanvas');
      const rect = cv.getBoundingClientRect();
      return { move: ts.move, pace: ts.pace, rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height } };
    });

    assert.ok(setup.move, 'found a legal swap on the board');
    const [a, b] = setup.move;
    const ax = a % 8, ay = Math.floor(a / 8);
    const bx = b % 8, by = Math.floor(b / 8);
    const cell = setup.rect.width / 8;
    const startX = setup.rect.left + (ax + 0.5) * cell;
    const startY = setup.rect.top + (ay + 0.5) * cell;
    // Drag 0.65 cells toward neighbor b (past SWAP_AT=0.4, short of 1.0)
    const midX = startX + (bx - ax) * cell * 0.65;
    const midY = startY + (by - ay) * cell * 0.65;

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(midX, midY);

    // Wait 1 animation frame and inspect drag easing progress
    const dragSample = await page.evaluate(() => new Promise((resolve) => {
      requestAnimationFrame(() => resolve(UI.prism.testState().drag));
    }));
    assert.ok(dragSample, 'drag state is active while holding pointer');
    const targetDist = Math.hypot(dragSample.tx, dragSample.ty);
    const visualDist = Math.hypot(dragSample.lx, dragSample.ly);
    assert.ok(targetDist > 0.5, `target offset reflects drag (${targetDist})`);
    const ratio = visualDist / targetDist;

    // A second contact must not steal the gem or finish the mouse drag.
    await page.evaluate(({ midX, midY }) => {
      const cv = document.getElementById('pzCanvas');
      for (const type of ['pointerdown', 'pointermove', 'pointerup']) {
        cv.dispatchEvent(new PointerEvent(type, {
          pointerId: 99, pointerType: 'touch', clientX: midX, clientY: midY,
        }));
      }
    }, { midX, midY });
    assert.deepEqual(await page.evaluate(() => UI.prism.testState().drag?.a), a,
      'second pointer does not interrupt the drag');

    // Complete the swap by releasing mouse
    await page.mouse.up();
    await page.waitForFunction(() => !UI.prism.testState().busy && UI.prism.testState().score > 0, undefined, { timeout: 5000 });
    assert.deepEqual(errors, [], 'no page errors during drag and swap');
    return { pace: setup.pace, ratio };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--headless=new', '--no-sandbox'],
  });
  try {
    const mobile = await testViewport(browser, { width: 390, height: 844 });
    const large = await testViewport(browser, { width: 1085, height: 611 });
    assert.equal(mobile.pace, 1, 'mobile uses 1x pace');
    assert.equal(large.pace, 1.5, 'large view uses 1.5x pace');
    assert.ok(
      large.ratio < mobile.ratio - 0.12,
      `#327 large view drag glides slower than mobile on initial frame (large=${large.ratio.toFixed(3)}, mobile=${mobile.ratio.toFixed(3)})`,
    );
    console.log(`Prism drag browser check passed (mobile ratio=${mobile.ratio.toFixed(3)}, large ratio=${large.ratio.toFixed(3)})`);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
