// Exercise Pull & Stack rendering and a collapse in both WebGL and the flat fallback.
// Run from the repository root: node tests/wobble_browser.js
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { join } = require('node:path');
const { chromium } = require('playwright-core');

const fixture = JSON.parse(execFileSync('python3', ['-c', `
import json, server
r = server.Room('TEST')
for n in ('Ann', 'Bo'): r.add_player(n)
r.switch_game('wobble'); r.settings['mode'] = 'pull'; r.start()
p = r.players[r.turn]
print(json.dumps({'phase': 'playing', 'turn': p.id, **r.game.view(p)}))
`], { encoding: 'utf8' }).split('\n')[0]);

async function check(browser, flat) {
  const page = await browser.newPage({ viewport: { width: 420, height: 860 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const staticDir = join(__dirname, '../static');
  await page.route('http://wobble.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/wobble.css"><main></main><aside></aside><script>window.UI={}; window.Kit={fit(){}}; window.motionOK=()=>true; window.gfxLevel=()=>"high";</script><script src="/gl3.js"></script><script src="/games/wobble.js"></script>' });
    return route.fulfill({ path: join(staticDir, path) });
  });
  await page.goto('http://wobble.test/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(({ state, flat }) => {
    if (flat) GL3.load = () => Promise.reject(new Error('flat test'));
    window.state = state;
    window.ctx = { myTurn: true, player(id) { return { name: id, color: '#7daacc' }; },
      el(tag, cls, text) { const e = document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; },
      sfx() {}, buzz() {}, toast() {}, quiet() {}, act() {} };
    UI.wobble.mount(document.querySelector('main'), document.querySelector('aside'));
    UI.wobble.render(state, ctx);
  }, { state: fixture, flat });
  await page.waitForSelector('#wbStage canvas', { timeout: 20000 });
  await page.waitForTimeout(800);
  assert.equal(await page.locator('#wbView').isVisible(), !flat);
  assert.match(await page.locator('#wbHint').innerText(), /Tap a plank/);
  await page.locator('#wbNextP').click();
  assert.match(await page.locator('#wbFeel').innerText(), /layer/i);
  await page.evaluate(() => {
    const w = state.wobble;
    w.last = { id: 1, by: 0, fall: { i: 0, falls: w.tower.map((_, i) => i), tower: w.tower,
      dir: [1, 0], pivot: [[2, -2], [2, 2]] } };
    UI.wobble.render(state, ctx);
  });
  await page.waitForTimeout(2200);
  assert.deepEqual(errors, []);
  await page.evaluate(() => UI.wobble.unmount());
  assert.equal(await page.locator('#wbStage canvas').count(), 0);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try { await check(browser, false); await check(browser, true); console.log('Wobble Tower browser checks passed'); }
  finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
