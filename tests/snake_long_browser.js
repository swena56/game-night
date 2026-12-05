// Exercise long, turning bodies in both real browser renderers.
// Run: node tests/snake_long_browser.js
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { chromium } = require('playwright-core');

async function check(browser, flat) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('http://snake.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><style>main,#lrStage { width: 800px; height: 600px }</style><main></main><aside></aside><script>window.UI={}; window.load=()=>null; window.store=()=>{}; window.prefs={sound:false}; window.Kit={callout(){}, fit(){}};</script><script src="/gl3.js"></script><script src="/games/riders.js"></script>` });
    return route.fulfill({ path: join(__dirname, '../static', path) });
  });
  await page.goto('http://snake.test/');
  await page.evaluate((useFlat) => {
    if (useFlat) GL3.load = () => Promise.reject(new Error('canvas test'));
    else {
      const original = GL3.renderer;
      GL3.renderer = (...args) => {
        const renderer = original(...args);
        if (renderer) {
          const render = renderer.render.bind(renderer);
          renderer.render = (scene, camera) => { window.snakeScene = scene; render(scene, camera); };
        }
        return renderer;
      };
    }
    const context = { readOnly: true, player: () => ({ name: 'Test', color: '#f07842' }),
      el: (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text }), input() {}, sfx() {} };
    const r = { w: 160, h: 160, mode: 'snake', stage: 'ride', round: 1, seats: ['p'], me: 0,
      alive: [true], dirs: [1], boosts: [0], lives: [3], maxLives: 3, wins: [0], target: 3,
      speed: 10, tick: 1, countdown: 0, goal: 0, boostCost: 5, boostMin: 13, orbs: [], sq: [0], size: [0], trails: [[]] };
    window.snakeState = { phase: 'playing', me: { id: 'p' }, riders: r };
    window.setLength = (length) => {
      // A winding path, including repeated cells, exercises corners and self-crossings.
      r.trails = [Array.from({ length }, (_, k) => {
        const row = Math.floor(k / 80) % 120, x = row % 2 ? 80 - k % 80 : k % 80;
        return (row + 10) * 160 + x + 10;
      })];
      r.sq = [length]; r.size = [length]; r.tick++;
      UI.riders.render(window.snakeState, context);
    };
    UI.riders.mount(document.querySelector('main'), document.querySelector('aside'));
    window.setLength(100);
  }, flat);
  await page.waitForTimeout(1500);
  if (!flat) await page.waitForFunction(() => !!window.snakeScene);
  for (const length of [100, 800, 3000, 100]) {
    await page.evaluate((n) => window.setLength(n), length);
    await page.waitForTimeout(300);
    if (!flat) {
      const body = await page.evaluate(() => {
        let data;
        snakeScene.traverse((object) => { if (object.userData?.section) data = { quality: object.userData.quality, around: object.userData.around, drawn: object.geometry.drawRange.count }; });
        return data;
      });
      assert.ok(body && body.drawn > 0, 'body geometry is drawn');
      assert.equal(body.quality, length >= 2500 ? 2 : length >= 600 ? 1 : 0);
    }
  }
  assert.deepEqual(errors, []);
  await page.evaluate(() => UI.riders.unmount());
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  try { await check(browser, false); await check(browser, true); console.log('Long snake WebGL and Canvas rendering passed'); }
  finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
