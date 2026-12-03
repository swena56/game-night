// Doodle Dash ideas #838–#857 in jsdom: ↩ Oops after a chime (and Esc), the chime cooldown label, "team already
// moved" on the die, the misses feed, the article-folding dupe guard, and the 3D board (orbit drag that doesn't
// close it, stacked name tags + tap highlight, raised special signs, colour-order signs, crisp labels, rebuild
// after a lost context) built and disposed against three.js with a mock renderer. Run: node tests/doodle_ideas_dom.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

const D = JSON.parse(execFileSync('python3', [path.join(__dirname, 'doodle_ideas_views.py')], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').find((l) => l.startsWith('{')));
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const clone = (o) => JSON.parse(JSON.stringify(o));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const dom = new JSDOM('<main id="arena"></main><aside id="side"></aside>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const ctx2d = new Proxy({}, { get: (o, k) => (k in o ? o[k] : /^create(Linear|Radial)Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  w.HTMLCanvasElement.prototype.getContext = () => ctx2d;
  w.ResizeObserver = class { observe() {} disconnect() {} };
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.SVGElement.prototype.getTotalLength = () => 10;
  w.SVGElement.prototype.getPointAtLength = () => ({ x: 0, y: 0 });
  w.Element.prototype.animate = function () { return { cancel() {}, play() {}, pause() {}, playState: 'finished', effect: null }; };
  w.Element.prototype.getAnimations = () => [];
  w.standingsCard = (box) => { box.textContent = 'standings'; };
  w.visualViewport = null;
  w.Kit = { flyText() {} }; const deep = () => new Proxy(function () {}, { get: (o, k) => (k === 'then' ? undefined : deep()), apply: () => deep() }); w.Fx2D = deep();
  w.motionOK = () => true; w.isCoarsePointer = () => false; w.isFinePointer = () => true;
  w.eval(read('static/vendor/three.min.js'));
  let lostHook = null, renderers = 0;
  w.GL3 = {
    load: () => Promise.resolve(w.THREE),
    renderer: (o, hooks) => { renderers++; lostHook = hooks?.onLost; return { domElement: w.document.createElement('canvas'), capabilities: { getMaxAnisotropy: () => 4 }, getPixelRatio: () => 1, setSize() {}, render() {}, compile() {}, dispose() {}, shadowMap: {} }; },
    stage: () => ({ low: false, follow() {}, dispose() {} }),
  };
  w.UI = {};
  w.eval(read('static/games/doodle.js'));
  const ui = w.UI.doodle;
  const all = new Map([...D.players, ...D.players2].map((p) => [p.id, p]));
  const acts = [], sounds = [];
  const ctx = {
    player: (id) => all.get(id), act: (type, p) => { acts.push({ type, ...p }); return Promise.resolve(); }, quiet: (p) => p,
    sfx: (n) => sounds.push(n), buzz() {}, toast() {},
    el: (tag, cls, text) => { const e = w.document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; },
  };
  const $ = (id) => w.document.getElementById(id);
  ui.mount(w.document.querySelector('#arena'), w.document.querySelector('#side'));

  // ---- #843 oops right after my chime, Esc takes it back
  ui.render(clone(D.draw), ctx);
  ui.render(clone(D.chimed), ctx);
  await sleep(250);
  assert.ok(!$('ddOops').hidden, 'Oops shows right after chiming');
  w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(acts.at(-1).type, 'unchime', 'Esc takes the chime back');
  // ---- #844 cooldown label
  ui.render(clone(D.cool), ctx);
  await sleep(250);
  assert.match($('ddChime').textContent, /Ready in/, 'chime shows its cooldown');
  assert.ok($('ddChime').disabled);
  // ---- #854 team moved
  ui.render(clone(D.team), ctx);
  await sleep(250);
  assert.match($('ddMoveN').textContent, /Team moved/);
  assert.match($('ddPrize').textContent, /Team already moved/);
  // ---- #857 feed
  ui.render(clone(D.feed), ctx);
  await sleep(250);
  assert.ok(!$('ddFeed').hidden && $('ddFeed').querySelectorAll('.dd-feed-pill').length === 2, 'out of guesses: the feed shows the misses');
  // ---- #851 dupe guard folds articles
  ui.render(clone(D.team), ctx);
  const before = acts.length;
  $('ddGuess').value = 'cat'; $('ddForm').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await sleep(400);
  $('ddGuess').value = 'The Cat!'; $('ddForm').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await sleep(50);
  const sent = acts.slice(before).filter((a) => a.type === 'guess').map((a) => a.text);
  assert.deepEqual(sent, ['cat'], '"The Cat!" after "cat" is a dupe');

  // ---- 3D board
  ui.render(clone(D.reveal), ctx);
  await sleep(2200);
  const b = ui.board3d();
  assert.ok(b, '3D board built');
  const box = $('dd3d');
  assert.ok(!box.hidden, 'board up on the reveal');
  assert.ok(b.signs() >= 6, '#840 raised signs on the special spaces');
  assert.ok(b.orders() >= 1, '#840 colour order floats in the scene');
  const cv = box.querySelector('canvas');
  w.PointerEvent ||= class extends w.MouseEvent { constructor(t, o = {}) { super(t, o); this.pointerId = o.pointerId ?? 1; } };
  const pe = (type, x, y) => cv.dispatchEvent(new w.PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerId: 1 }));
  pe('pointerdown', 50, 50); pe('pointermove', 120, 60); pe('pointermove', 180, 70); pe('pointerup', 180, 70);
  cv.dispatchEvent(new w.MouseEvent('click', { clientX: 180, clientY: 70, bubbles: true }));
  assert.notEqual(b.view().az, 0, '#838 a drag turns the board');
  assert.ok(!box.hidden, 'and does not close it');
  // #841 a lost context builds a fresh board
  const n0 = renderers;
  lostHook();
  assert.ok(renderers > n0 && ui.board3d() && ui.board3d() !== b, 'a lost context rebuilds the board');
  ui.unmount();
  console.log('doodle_ideas_dom: ok');
})().catch((e) => { console.error(e); process.exit(1); });
