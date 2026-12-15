// Domino Run screen in jsdom (ideas #818–#837): the browser's copy of the topple agrees with the server's score
// change on real tables, the popover / undo / timer bar / history / skip / speed controls, keyboard hops over
// occupied squares, and the 3D view (orbit, drop-in, stripes, gate mouths) built and disposed against three.js
// with a mock renderer. Run with: node tests/domino_dom.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

const D = JSON.parse(execFileSync('python3', [path.join(__dirname, 'domino_dom_views.py')], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').find((l) => l.startsWith('{')));
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const clone = (o) => JSON.parse(JSON.stringify(o));

(async () => {
  const dom = new JSDOM('<main id="arena"></main><aside id="side"></aside>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const ctx2d = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  w.HTMLCanvasElement.prototype.getContext = () => ctx2d;
  w.ResizeObserver = class { observe() {} disconnect() {} };
  w.standingsCard = (box) => { box.textContent = 'standings'; };
  let glMode = 'flat', renders = 0;
  w.GL3 = {
    load: () => (glMode === 'flat' ? Promise.reject(new Error('no gl')) : Promise.resolve(w.THREE)),
    revive: (stage, o) => o.build(),
    renderer: () => ({ domElement: w.document.createElement('canvas'), capabilities: { getMaxAnisotropy: () => 4 }, setSize() {}, render() { renders++; }, renderStill() { renders++; }, dispose() {} }),
    stage: () => ({ low: false, follow() {}, dispose() {} }),
    tickShake() {}, shake() {},
  };
  w.UI = {};
  w.eval(read('static/kit.js') + '\nwindow.Kit = Kit;');   // the shared Kit helpers (Kit.fit) the landscape stage uses
  w.eval(read('static/games/domino.js'));
  const ui = w.UI.domino;
  const players = new Map(D.players.map((p) => [p.id, p]));
  const acts = [], toasts = [];
  const ctx = {
    myTurn: true, player: (id) => players.get(id) || { name: '?', color: '#ccc' },
    act: (type, p) => { acts.push({ type, ...p }); return Promise.resolve(); }, sfx() {}, buzz() {}, toast: (t) => toasts.push(t),
    el: (tag, cls, text) => { const e = w.document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; },
  };
  const $ = (id) => w.document.getElementById(id);
  const key = (k) => w.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true }));
  const flush = () => new Promise((r) => setTimeout(r, 0));

  const main = w.document.querySelector('#arena');
  ui.mount(main, w.document.querySelector('#side'));
  const stage = $('dmStage');
  Object.defineProperties(stage, { clientWidth: { value: 400 }, clientHeight: { value: 460 } });
  await flush();

  // ---- #819: the browser's topple gives the server's score change, on four real tables
  let n = 0, bad = [];
  for (const { view, cases } of D.cases) {
    ui.render(clone(view), ctx);
    for (const [x, y, a, k, want] of cases) {
      const pv = ui._test.preview(x, y, a, k);
      n++;
      if (!pv || pv.delta !== want) bad.push([x, y, a, k, want, pv && pv.delta]);
    }
  }
  assert.deepEqual(bad.slice(0, 5), [], `JS preview disagrees with the server on ${bad.length}/${n}`);

  // ---- build: tip, popover, undo, timer
  const B = clone(D.build);
  ui.render(B, ctx);
  key('ArrowRight');
  assert.ok(!$('dmPv').hidden, '#826 popover shows with a square picked');
  assert.match($('dmTip').textContent, /pts/, '#819 tip names the point change');
  assert.ok($('dmUndo').disabled, '#825 nothing to undo yet');
  // #837 arrows only land on free squares
  const occupied = new Set([...B.domino.pieces, ...B.domino.targets, ...B.domino.starters].map((p) => `${p[0]},${p[1]}`));
  for (let k = 0; k < 40; k++) key(['ArrowRight', 'ArrowUp', 'ArrowRight', 'ArrowDown'][k % 4]);
  $('dmPvGo').click(); await flush();
  const placed = acts.filter((a) => a.type === 'place').at(-1);
  assert.ok(placed && !occupied.has(`${placed.x},${placed.y}`), '#837 keyboard never lands on an occupied square');
  const Ud = clone(D.undo); Ud.domino.timer = 30;
  ui.render(Ud, ctx);
  assert.ok(!$('dmUndo').disabled, '#825 undo offered after a placement');
  $('dmUndo').click(); await flush();
  assert.equal(acts.at(-1).type, 'undo');
  // #829 the turn clock bar
  await new Promise((r) => setTimeout(r, 60));
  assert.ok(!$('dmTimer').hidden, 'timer bar shows on a timed turn');
  assert.ok(parseFloat($('dmTimer').firstElementChild.style.width) < 100, 'and it has run down');

  // ---- topple: speed + skip
  const Tp = clone(D.topple);
  ui.render(Tp, ctx);
  assert.ok(!$('dmSpeed').hidden && !$('dmSkip').hidden, '#828 speed and skip in a topple');
  $('dmSpeed').click();
  assert.equal(ui._test.speed(), 2);
  const t0 = ui._test.playT(); await new Promise((r) => setTimeout(r, 120));
  assert.ok(ui._test.playT() - t0 > 150, '2× plays twice as fast');
  $('dmSpeed').click();
  $('dmSkip').click(); await flush();
  assert.equal(acts.at(-1).type, 'next');
  const Ts = clone(D.topple); Ts.domino.skip = [Ts.domino.me]; Ts.domino.skipNeed = [Ts.domino.me, 99];
  ui.render(Ts, ctx);
  assert.match($('dmSkip').textContent, /1\/2/, 'skip shows who has said so');

  // ---- between: history + next
  ui.render(clone(D.between), ctx);
  assert.ok(!$('dmDone').hidden);
  assert.ok($('dmHist').querySelector('table'), '#830 table history in the results card');
  assert.ok(!$('dmNext').hidden);
  $('dmNext').click(); await flush();
  assert.equal(acts.at(-1).type, 'next');
  ui.unmount();

  // ---- 3D (#818, #820–#824, #831) against real three.js
  w.eval(read('static/vendor/three.min.js'));
  glMode = '3d';
  ui.mount(main, w.document.querySelector('#side'));
  const st2 = $('dmStage');
  Object.defineProperties(st2, { clientWidth: { value: 400 }, clientHeight: { value: 460 } });
  await flush();
  ui.render(clone(D.build), ctx);
  await new Promise((r) => setTimeout(r, 80));
  const gl = ui._test.gl();
  assert.ok(gl && renders > 0, '3D view draws');
  // orbit: a drag turns the view and doesn't pick a square
  const before = acts.length;
  const ev = (type, x, y, id = 1) => st2.dispatchEvent(new w.MouseEvent(type, { clientX: x, clientY: y, bubbles: true, button: 0 }));
  w.PointerEvent ||= class extends w.MouseEvent { constructor(t, o = {}) { super(t, o); this.pointerId = o.pointerId ?? 1; } };
  const pe = (type, x, y) => st2.dispatchEvent(new w.PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerId: 1 }));
  pe('pointerdown', 100, 100); pe('pointermove', 160, 110); pe('pointermove', 220, 120); pe('pointerup', 220, 120); ev('click', 220, 120);
  assert.notEqual(ui._test.view().yaw, 0, '#818 a drag turns the table');
  assert.ok(!$('dmCam').hidden, 'reset button appears');
  $('dmCam').click();
  assert.equal(ui._test.view().yaw, 0, 'reset puts it back');
  assert.equal(acts.length, before);
  // a fresh piece drops in, the table changes without throwing, then everything is disposed
  const U = clone(D.undo); ui.render(U, ctx);
  await new Promise((r) => setTimeout(r, 60));
  ui.render(clone(D.topple), ctx);
  await new Promise((r) => setTimeout(r, 60));
  ui.render(clone(D.between), ctx);
  await new Promise((r) => setTimeout(r, 30));
  ui.unmount();
  assert.equal(st2.querySelector('canvas'), null, 'canvas removed on unmount');
  console.log(`domino_dom: ok (${n} placements matched the server)`);
})().catch((e) => { console.error(e); process.exit(1); });
