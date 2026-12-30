// Feedback #2388: carrier, shield and dash cues remain readable without color or sound.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<div id="main"></div><div id="side"></div>');
const document = dom.window.document;
const labels = [], dashes = [];
const drawing = new Proxy({}, { get: (_t, k) => k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'fillText' ? text => labels.push(text) : k === 'setLineDash' ? a => dashes.push([...a]) : () => {}, set: () => true });
dom.window.HTMLCanvasElement.prototype.getContext = () => drawing;
let frame;
const context = { UI: {}, document, window: dom.window, performance: { now: () => 0 }, matchMedia: () => ({ matches: false }), requestAnimationFrame: fn => { frame = fn; return 1; }, cancelAnimationFrame() {}, setTimeout, clearTimeout, Fx2D: { create: () => new Proxy({}, { get: () => () => {} }), fit: (canvas, w, h) => { canvas.width = w; canvas.height = h; } } };
vm.createContext(context); vm.runInContext(fs.readFileSync('static/games/fuse.js', 'utf8'), context);
const game = context.UI.fuse;
const ctx = { el: (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' }), player: id => ({ name: id, color: '#888888' }), sfx() {}, input() {} };
game.mount(document.getElementById('main'), document.getElementById('side'));
const f = { W: 1, H: 1, R: .04, me: 0, seats: ['Alice', 'Bob'], p: [[.25, .25], [.75, .75]], a: [1, 1], c: 1, rd: 1, dc: [1.5, 0], sh: [1, 0], f: 20, len: 20, pause: 0, it: [], boom: null };
const state = { phase: 'playing', paused: false, fuse: f };
game.render(state, ctx); frame(0);
assert.equal(document.getElementById('fzCarrier').textContent, 'Bomb carrier: Bob');
assert.match(document.getElementById('fzStatus').textContent, /Dash: ready in 1.5 seconds · Shield: active/);
assert.ok(labels.includes('BOMB'));
assert.ok(dashes.some(a => a.length === 2), 'carrier outline is dashed');
f.c = 0; f.dc[0] = 0; f.sh[0] = 0;
game.render(state, ctx); frame(0);
assert.equal(document.getElementById('fzCarrier').textContent, 'Bomb carrier: Alice');
assert.match(document.getElementById('fzStatus').textContent, /Dash: ready · Shield: none/);
f.recap = { seat: 1, order: [{ seat: 1, name: 'Bob', reason: 'explosion' }], previousFuse: 11, nextFuse: 9.25, arena: 'closing' };
f.boom = 1;
game.render(state, ctx); frame(0);
const recap = document.getElementById('fzRecap');
assert.equal(recap.hidden, false);
assert.match(recap.textContent, /Bob held the bomb.*1\. Bob.*Next fuse: 9.25s \(was 11s\).*Walls reset/);
f.recap = null; f.boom = null;
game.render(state, ctx); frame(0);
assert.equal(recap.hidden, true);

// #284. Input can be coalesced while the previous request is in flight. A dash
// must carry the latest target, even during the 50 ms between position updates.
const inputs = [];
ctx.input = (data, keep) => inputs.push({ ...data, keep });
const canvas = document.getElementById('fzCanvas');
canvas.getBoundingClientRect = () => ({ left: 10, top: 20, width: 400, height: 400 });
function touch(type, pointerId, x, y) {
  const e = new dom.window.MouseEvent(type, { clientX: x + 10, clientY: y + 20 });
  Object.assign(e, { pointerType: 'touch', pointerId });
  canvas.dispatchEvent(e);
}
touch('pointerdown', 1, 200, 100);
touch('pointermove', 1, 100, 200);
touch('pointerdown', 2, 300, 300);
assert.deepEqual(inputs.at(-1), { x: .25, y: .5, dash: true, keep: true });
touch('pointerup', 2, 300, 300);
touch('pointerup', 1, 100, 200);
touch('pointerdown', 3, 300, 100);
touch('pointerup', 3, 300, 100);
touch('pointerdown', 4, 304, 104);
assert.deepEqual(inputs.at(-1), { x: .76, y: .26, dash: true, keep: true });
touch('pointercancel', 4, 304, 104);
assert.deepEqual(inputs.at(-1), { dx: 0, dy: 0, keep: undefined });
game.unmount();
console.log('Fuse carrier and local status checks passed');
