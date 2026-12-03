// Switchyard Scramble screen in jsdom (feedback #1358–#1377, #2083–#2097, #2194): views from a real room
// (tests/switchyard_dom_views.py), taps, a drag stroke, keys, the test-run ghost, and the 3D view built and
// disposed against three.js with a mock renderer. Run with: node tests/switchyard_dom.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

// the server module can print '[slow] gc …' lines to stdout: take the JSON line
const views = JSON.parse(execFileSync('python3', [path.join(__dirname, 'switchyard_dom_views.py')], { encoding: 'utf8' }).split('\n').find((l) => l.startsWith('{')));
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

(async () => {
  const dom = new JSDOM('<main id="arena"></main>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const ctx2d = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  w.HTMLCanvasElement.prototype.getContext = () => ctx2d;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.ResizeObserver = class { observe() {} disconnect() {} };
  w.UI = {};
  w.eval(read('static/games/switchyard.js'));
  const ui = w.UI.switchyard;
  const main = w.document.querySelector('#arena');
  ui.mount(main);
  const board = main.querySelector('.sy-board');
  for (const el of [board, main.querySelector('.sy-3d')]) Object.defineProperties(el, { clientWidth: { value: 400 }, clientHeight: { value: 400 } });

  const acts = [], sounds = [], toasts = [];
  const ctx = { act: (type, p) => { acts.push({ type, ...p }); return Promise.resolve(); }, quiet: () => {}, sfx: (n) => sounds.push(n), toast: (t) => toasts.push(t) };
  const view = (k) => ({ ...JSON.parse(JSON.stringify(views[k])), gameNo: views[k].gameNo });
  const cell = (x, y) => main.querySelector(`.sy-cell[data-x="${x}"][data-y="${y}"]`);
  const key = (k, o = {}) => w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, ...o }));

  // ---- build phase
  ui.render(view('build'), ctx);
  assert.ok(main.querySelector('.sy-q-next'), 'queue marks the next spawn group');
  assert.ok(main.querySelector('.sy-q-when').textContent.length, 'queue shows the beat gap');
  assert.equal(main.querySelectorAll('.sy-rc-pill').length, 4);
  assert.ok(main.querySelector('.sy-beat').classList.contains('sy-beat-idle'), '#2092 no full beat bar while building');
  assert.ok(cell(4, 3).classList.contains('sy-pinged'), '#1371 a teammate edit is outlined');
  assert.ok(main.querySelectorAll('.sy-next-rock').length >= 2, '#1372 next wave rocks shown');
  assert.ok(!main.querySelector('.sy-test').hidden && !main.querySelector('.sy-undo').hidden);
  assert.match(main.querySelector('.sy-undo').title, /placed a track/, 'undo names the edit it reverts');
  const nothing = view('build'); nothing.switchyard.undo = null; ui.render(nothing, ctx);
  assert.ok(!main.querySelector('.sy-undo').hidden && main.querySelector('.sy-undo').disabled, 'undo keeps its place, disabled');
  ui.render(view('build'), ctx);

  // keyboard tap on an empty cell under a rail that points into it: the new track carries on (#1366)
  key('2');                                  // track tool
  cell(2, 3).click();                        // (3,3) is fed by the starter switch above it
  let last = acts.at(-1);
  assert.deepEqual([last.type, last.kind, last.dir], ['place_tile', 'track', 'E'], 'straight on is a rock: the rail turns');
  cell(4, 4).click();                        // under the teammate's rail at (5,4), above the Square depot
  assert.equal(acts.at(-1).dir, 'S');

  // #1363 a drag paints a line: each cell points at the next
  acts.length = 0;
  const grid = [...main.querySelectorAll('.sy-cell')];
  w.document.elementFromPoint = (x, y) => grid.find((c) => Number(c.dataset.x) === Math.floor(x / 80) && Number(c.dataset.y) === Math.floor(y / 80));
  const ptr = (type, x, y) => { const e = new w.MouseEvent(type, { bubbles: true, button: 0, clientX: x, clientY: y }); Object.defineProperty(e, 'pointerId', { value: 7 }); board.dispatchEvent(e); };
  ptr('pointerdown', 40, 120); ptr('pointermove', 120, 120); ptr('pointermove', 280, 120); ptr('pointerup', 280, 120);
  assert.ok(acts.some((a) => a.type === 'configure_tile' && a.x === 0 && a.y === 1 && a.dir === 'E')
    || acts.some((a) => a.type === 'place_tile' && a.x === 0 && a.y === 1 && a.dir === 'E'), 'start cell turned towards the stroke');
  assert.ok(acts.some((a) => a.type === 'place_tile' && a.x === 3 && a.dir === 'E'), 'swipe walks every cell');
  // a plain tap (no movement) is a tap
  acts.length = 0;
  ptr('pointerdown', 360, 40); ptr('pointerup', 360, 40);
  assert.equal(acts.length, 1);

  // #2093 an exhausted tool says so
  const v = view('build');
  v.switchyard.inventory.bridge = 0;
  ui.render(v, ctx);
  key('6');
  acts.length = 0;
  cell(4, 0).click();
  assert.equal(acts.length, 0);
  assert.match(main.querySelector('.sy-tool-desc').textContent, /No Bridges left/);

  // #2083/#2094 reset asks first, and wave 1 offers the starter line
  main.querySelector('.sy-reset').click();
  const menu = [...main.querySelectorAll('.sy-reset-menu button')].map((b) => b.textContent);
  assert.deepEqual(menu, ['🧹 Empty yard', '⭐ Starter line', '✕']);
  main.querySelector('.sy-reset-menu button:nth-child(2)').click();
  assert.deepEqual(acts.at(-1), { type: 'reset_yard', starter: true, gameNo: v.gameNo });

  // #1364 keys
  key('t');
  assert.equal(acts.at(-1).type, 'test_run');
  key(' ');
  assert.equal(acts.at(-1).type, 'dispatch');

  // #1365 a sorter tap opens its shape filter on the board
  key('1');
  cell(2, 1).click();
  assert.ok(!main.querySelector('.sy-pop').hidden, 'sorter popover');
  assert.equal(main.querySelectorAll('.sy-pop .sy-chip').length, 4);
  // #2089 the inspector keeps its nodes across a same-tile render
  const insp = main.querySelector('.sy-insp-row');
  ui.render(view('build'), ctx);
  assert.equal(main.querySelector('.sy-insp-row'), insp);

  // #1377 the test run replays as ghosts with a summary
  ui.render(view('test'), ctx);
  const bar = main.querySelector('.sy-test-bar');
  assert.ok(!bar.hidden);
  assert.match(bar.textContent, /delivered/);
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(main.querySelectorAll('.sy-ghost').length > 0, 'ghost trains');
  [...bar.querySelectorAll('button')].find((b) => b.textContent.includes('Step')).click();
  assert.match(bar.querySelector('.sy-test-beat').textContent, /beat 2\//);

  // ---- running: trains with a nose, events, switch flip whatever the tool (#2085)
  ui.render(view('running'), ctx);
  assert.ok(main.querySelector('.sy-train .sy-nose'), '#1362 nose chevron');
  const dur = main.querySelector('.sy-train').style.transitionDuration;
  assert.equal(dur, `${Math.max(0.12, Math.min(0.9, views.running.switchyard.beatLength * 0.7)).toFixed(2)}s`, '#2086 glide follows the beat');
  key('2');
  acts.length = 0;
  cell(2, 2).click();
  assert.equal(acts.at(-1).type, 'toggle_switch');
  const ev = view('events');
  ev.switchyard.events = [{ ...ev.switchyard.events[0], seq: 998, correct: false, reason: 'collision', x: 1, y: 1 },
    { ...ev.switchyard.events[0], seq: 999, correct: true, reason: 'delivered', depot: 0, x: 0, y: 5, target: 0 }];
  sounds.length = 0;
  ui.render(ev, ctx);
  assert.ok(sounds.includes('good') || sounds.includes('rise'), '#2080 every event of a beat lands');
  assert.ok(main.querySelector('.sy-feedback').textContent.split('!').length >= 3, 'two messages for two events');

  // #2194.7 work crew on its tile, #2194.9 slow-mo replay of the last crash
  const wc = view('events');
  wc.switchyard.work = { x: 3, y: 3, from: wc.switchyard.beat, until: wc.switchyard.beat + 4, active: true };
  wc.switchyard.crash = { seq: 4242, frames: [[[1, 0, 1, 1, 0]], [[1, 0, 2, 1, 0], [2, 1, 2, 1, 0]]], at: [2, 1] };
  ui.render(wc, ctx);
  assert.ok(cell(3, 3).classList.contains('sy-work'));
  const slow = main.querySelector('.sy-crash-btn');
  assert.ok(slow, 'slow-mo button after a crash');
  slow.click();
  assert.match(main.querySelector('.sy-test-bar').textContent, /Slow motion/);
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(main.querySelectorAll('.sy-ghost').length > 0, 'crash replays as ghosts');
  ui.render(wc, ctx);
  assert.ok(main.querySelectorAll('.sy-ghost').length > 0, 'a beat render does not cut the replay');

  // ---- 3D (#1358): built against real three.js with a mock renderer, then fully disposed
  w.eval(read('static/vendor/three.min.js'));
  let renders = 0;
  w.GL3 = {
    load: () => Promise.resolve(w.THREE),
    renderer: () => ({ domElement: w.document.createElement('canvas'), setSize() {}, render() { renders++; }, renderStill() { renders++; }, dispose() {} }),
    stage: () => ({ dispose() {} }),
  };
  w.eval(read('static/games/switchyard3d.js'));
  const layer = w.document.createElement('div');
  Object.defineProperties(layer, { clientWidth: { value: 400 }, clientHeight: { value: 460 } });
  const v3 = w.Switchyard3D.create(w.THREE, layer, {});
  v3.render(views.running.switchyard, { work: { x: 3, y: 3, active: true }, animate: false, selected: { x: 2, y: 2 }, warn: new Set(['1,1']), loops: new Set(), next: [[0, 2]], pings: [], skin: 'locos' });
  assert.ok(renders > 0);
  layer.querySelector('canvas').getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 460 });
  const p = v3.cellPoint(3, 1);
  assert.deepEqual(v3.cellAt(p.left, p.top), [3, 1], 'a tap on the tilted board finds its cell');
  v3.ghosts([[1, 0, 2, 0, 0]]);
  v3.burst(2, 2, false);
  v3.dispose();
  assert.equal(layer.querySelector('canvas'), null);

  ui.unmount();
  console.log('switchyard_dom: ok');
})().catch((e) => { console.error(e); process.exit(1); });
