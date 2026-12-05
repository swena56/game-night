// Run: node tests/whisker_danger_browser.js
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 485, height: 973 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.setContent('<main></main><aside></aside>');
    for (const file of ['static/style.css', 'static/games/whisker.css'])
      await page.addStyleTag({ path: path.join(__dirname, '..', file) });
    await page.evaluate(() => {
      window.UI = {}; window.load = () => null; window.store = () => {}; window.buzz = () => {};
      window.Kit = { callout() {} }; window.dangerStrokes = 0;
      const stroke = CanvasRenderingContext2D.prototype.stroke;
      CanvasRenderingContext2D.prototype.stroke = function () {
        if (this.canvas.id === 'wkCanvas' && String(this.strokeStyle).startsWith('rgba(255, 70, 70,')) window.dangerStrokes++;
        return stroke.call(this);
      };
    });
    for (const file of ['static/fx2d.js', 'static/games/whisker.js'])
      await page.addScriptTag({ path: path.join(__dirname, '..', file) });
    await page.evaluate(() => {
      window.ctx = { player: () => ({ name: 'Player', color: '#ff0000' }), input() {}, sfx() {},
        el(tag, cls, text) { const e = document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; } };
      UI.whisker.mount(document.querySelector('main'), document.querySelector('aside'));
      window.showScenario = (role, status, distance) => {
        const w = 21, h = 19, mouse = 9 * w + 5;
        const ent = (role, seat, cell, st) => ({ role, seat, cell, st, dir: 0, v: 70, lives: 3, spook: 0 });
        const k = { w, h, walls: '00'.repeat(w * h), tunnel: 9, den: [8, 8, 12, 10], theme: 'garden',
          seats: ['a', 'b'], me: 0, mine: 0, stage: 'play', round: Math.random(), rounds: 2,
          food: [], tick: 1, score: [0, 0], ev: [], countdown: 0, timeLeft: 60,
          ents: [ent('m', 0, mouse, 0), ent(role, role === 'a' ? null : 1, mouse + distance, status)] };
        UI.whisker.render({ phase: 'playing', host: 'b', me: { id: 'a' }, whisker: k }, ctx);
        window.dangerStrokes = 0;
      };
    });
    for (const [role, status, distance, expected] of [['c', 0, 2, true], ['a', 0, 2, true], ['a', 2, 2, false], ['a', 0, 8, false]]) {
      await page.evaluate(args => showScenario(...args), [role, status, distance]);
      await page.waitForTimeout(120);
      const strokes = await page.evaluate(() => dangerStrokes);
      assert.equal(strokes > 0, expected, `danger for ${role}, state ${status}, distance ${distance}: ${strokes}`);
    }
    assert.deepEqual(errors, []);
    console.log('Whisker danger indicator warns for active cats and clears when safe');
  } finally { await page.close(); await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
