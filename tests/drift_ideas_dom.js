// Sky Drift ideas #858–#877 in jsdom: keys and swipes pick a layer, the gauge folds, streak pips, the turn-clock
// bar, playback joins late turns where they are (#877), multi-colour bursts, and the 3D view (drop-line, capture
// square, forecast dots, storm danger + heading, tethers, slipstream rings, instanced countryside) built and
// disposed against three.js with a mock renderer; the flat map draws too. Run: node tests/drift_ideas_dom.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

const D = JSON.parse(execFileSync('python3', [path.join(__dirname, 'drift_ideas_views.py')], { encoding: 'utf8' }).split('\n').find((l) => l.startsWith('{')));
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const clone = (o) => JSON.parse(JSON.stringify(o));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(mode) {
  const dom = new JSDOM('<main id="arena"></main><aside id="side"></aside>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const calls = [];
  const ctx2d = new Proxy({}, { get: (o, k) => (k in o ? o[k] : /^create(Linear|Radial)Gradient$/.test(k) ? () => ({ addColorStop() {} }) : (...a) => { calls.push(k); }), set: (o, k, v) => ((o[k] = v), true) });
  w.HTMLCanvasElement.prototype.getContext = () => ctx2d;
  w.ResizeObserver = class { observe() {} disconnect() {} };
  w.eval(read('static/vendor/three.min.js'));
  let renders = 0;
  w.GL3 = {
    load: () => (mode === '3d' ? Promise.resolve(w.THREE) : Promise.reject(new Error('flat'))),
    renderer: () => ({ domElement: w.document.createElement('canvas'), capabilities: { getMaxAnisotropy: () => 4 }, setSize() {}, render() { renders++; }, renderStill() { renders++; }, dispose() {} }),
    stage: () => ({ low: false, key: { target: { position: { set() {} } } }, follow() {}, dispose() {} }),
    tickShake() {}, shake() {},
  };
  const sounds = [];
  w.Snd = { play: (fn) => sounds.push(fn) };
  w.UI = {};
  w.eval(read('static/games/drift.js'));
  const ui = w.UI.drift;
  const players = new Map(D.players.map((p) => [p.id, p]));
  const acts = [];
  const ctx = {
    player: (id) => players.get(id), act: (type, p) => { acts.push({ type, ...p }); return Promise.resolve(); }, quiet: (p) => p, sfx() {}, buzz() {},
    el: (tag, cls, text) => { const e = w.document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; },
  };
  const $ = (id) => w.document.getElementById(id);
  ui.mount(w.document.querySelector('#arena'), w.document.querySelector('#side'));
  Object.defineProperties($('skStage'), { clientWidth: { value: 400 }, clientHeight: { value: 400 } });
  ui.render(clone(D.before), ctx);
  await sleep(80);
  if (mode === 'flat') {
    // #863 keys + #875 sounds
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowUp' }));
    assert.equal(ui._test.pick(), 'up', 'ArrowUp climbs');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b' }));
    assert.equal(ui._test.burn(), true, 'B fires the burner');
    assert.ok(sounds.length >= 2, 'climb and burner make sounds');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter' }));
    assert.deepEqual([acts.at(-1).type, acts.at(-1).choice, acts.at(-1).burn], ['fly', 'up', true]);
    // #864 gauge folds
    const rows0 = $('skGauge').querySelectorAll('.sk-layer').length;
    $('skGauge').click();
    assert.notEqual($('skGauge').querySelectorAll('.sk-layer').length, rows0, 'tapping the gauge folds or unfolds it');
    // #874 timer bar
    assert.ok(!$('skTimer').hidden, 'turn clock bar shows');
    // #868 the flat map draws arrows and names
    assert.ok(calls.includes('strokeText'), 'names drawn on the flat map');
  }
  // #877: a turn that arrives late (readyIn 0) doesn't replay; one that arrives fresh does
  const late = clone(D.after); late.drift.readyIn = 0;
  ui.render(late, ctx);
  assert.equal(ui._test.play(), null, 'a stale turn is not replayed');
  ui.render(clone(D.before), ctx);
  const fresh = clone(D.after); fresh.drift.last.id += 1; fresh.drift.readyIn = fresh.drift.play;
  ui.render(fresh, ctx);
  assert.ok(ui._test.play(), 'a fresh turn plays');
  await sleep(mode === '3d' ? 3200 : 100);
  if (mode === '3d') {
    assert.ok(renders > 5, '3D draws');
    const n = ui._test.gl();
    assert.ok(n, '3D built');
  }
  ui.unmount();
  return true;
}

(async () => {
  await run('flat');
  await run('3d');
  console.log('drift_ideas_dom: ok');
})().catch((e) => { console.error(e); process.exit(1); });
