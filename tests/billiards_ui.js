// Focused interaction checks for called pockets and accessible aiming.
// Run with: node tests/billiards_ui.js (after installing tests/ dependencies).
const assert = require('assert');
const fs = require('fs');
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><body><main id="main"></main><aside id="side"></aside></body>', { url: 'http://localhost/', runScripts: 'outside-only' });
const w = dom.window, d = w.document;
w.UI = {}; w.Fx2D = { dpr: () => 1 }; w.requestAnimationFrame = () => 1; w.cancelAnimationFrame = () => {};
w.localStorage.setItem('billiards.view', '2d');
w.eval(fs.readFileSync(require('path').join(__dirname, '../static/games/billiards.js'), 'utf8'));
const players = [{ id: 'a', name: 'Ann', color: 'red' }, { id: 'b', name: 'Bo', color: 'blue' }];
const state = { phase: 'playing', turn: 'a', me: players[0], players, billiards: {
  W: 200, H: 100, R: 2.85, headX: 50, pockets: [[0, 0, 4], [100, 0, 4], [200, 0, 4], [0, 100, 4], [100, 100, 4], [200, 100, 4]],
  balls: [[0, 50, 50], [8, 100, 50]], groups: { a: 'solids', b: 'stripes' }, targets: [8], rules: '8', calling: true,
  breaking: false, guide: 'off', inHand: null, race: 1,
} };
let action, current = state;
const ctx = { myTurn: true, player: (id) => players.find((p) => p.id === id),
  el: (tag, cls, text) => { const e = d.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; },
  act: (type, data) => { action = { type, ...data }; return Promise.resolve(); }, quiet: () => {}, toast: () => {},
  rerender: () => w.UI.billiards.render(current, ctx),
};
w.UI.billiards.mount(d.querySelector('#main'), d.querySelector('#side'));
ctx.rerender();
const select = d.querySelector('#blCall');
assert.equal(d.querySelector('#blCallLabel').hidden, false);
select.value = '4'; select.dispatchEvent(new w.Event('change', { bubbles: true }));
assert.match(d.querySelector('#blStatus').textContent, /called pocket/);
d.querySelector('#blShoot').click();
assert.equal(action.pocket, 4, 'selected pocket is sent with the shot');
const originalAngle = action.angle;
d.querySelector('#blRight').click();
d.querySelector('#blShoot').click();
assert(action.angle > originalAngle, 'keyboard activation of aim button turns the cue');
state.billiards.calling = false; ctx.rerender();
assert.equal(d.querySelector('#blCallLabel').hidden, true);
state.billiards.calling = true; ctx.myTurn = false; ctx.rerender();
assert.equal(d.querySelector('#blCallLabel').hidden, true);
ctx.myTurn = true;
current = { ...state, billiards: { ...state.billiards, calling: false, inHand: 'anywhere',
  lastFoul: { by: 'b', reason: 'ran out of time' },
  shot: { id: 9, age: 999, order: [0, 8], frames: [[500, 500, 1000, 500]], by: 'a', foul: 'the cue ball went in' } } };
ctx.rerender();
assert.match(d.querySelector('#blStatus').textContent, /Bo's foul: ran out of time/, 'a timeout is not attributed to the previous shot');
// Whole-game replay frames are snapshots. Seeking must discard a shot from a later frame,
// even when that shot's local slow-motion replay is active.
ctx.myTurn = false; ctx.readOnly = true;
const before = { ...state, billiards: { ...state.billiards, shot: null } };
const after = { ...state, billiards: { ...state.billiards, shot: { id: 1, age: 0, order: [0, 8], frames: [[500, 500, 1000, 500], [510, 500, 1000, 500]] } } };
current = after; ctx.rerender();
assert.equal(d.querySelector('#blReplay').hidden, false, 'the current snapshot exposes its shot replay');
// The shell may skip a rerender when the current snapshot has not changed.
ctx.rerender = () => {};
d.querySelector('#blReplay').click();
assert.equal(d.querySelector('#blScrub').hidden, false, 'shot replay starts in a whole-game replay');
assert.match(d.querySelector('#blReplay').textContent, /Stop/, 'replay button updates without a shell rerender');
d.querySelector('#blReplay').click();
assert.equal(d.querySelector('#blScrub').hidden, true, 'stopping hides replay controls without a shell rerender');
assert.match(d.querySelector('#blReplay').textContent, /Replay/);
d.querySelector('#blReplay').click();
ctx.rerender = () => w.UI.billiards.render(current, ctx);
current = before; ctx.rerender();
assert.equal(d.querySelector('#blReplay').hidden, true, 'seeking before a shot removes its replay');
assert.equal(d.querySelector('#blScrub').hidden, true, 'seeking stops the previous shot animation');
current = after; ctx.rerender();
assert.equal(d.querySelector('#blReplay').hidden, false, 'seeking forward restores the snapshot shot');

// A client mounting while a shot is already paused must not run its playback timer.
(async () => {
  ctx.readOnly = false;
  current = { ...state, paused: true, billiards: { ...state.billiards,
    shot: { id: 10, age: 0, order: [0, 8], frames: Array.from({ length: 6 }, () => [500, 500, 1000, 500]) } } };
  ctx.rerender();
  await new Promise(resolve => setTimeout(resolve, 350));
  assert.equal(d.querySelector('#blReplay').hidden, true, 'a freshly mounted paused shot stays in progress');
  current = { ...current, paused: false }; ctx.rerender();
  await new Promise(resolve => setTimeout(resolve, 350));
  assert.equal(d.querySelector('#blReplay').hidden, false, 'the shot finishes after the room resumes');
  ctx.myTurn = true; current = { ...current, paused: true }; ctx.rerender();
  assert.equal(d.querySelector('#blShoot').disabled, true, 'shooting stays disabled while the room is paused');
  current = { ...state, paused: false, billiards: { ...state.billiards,
    shot: { id: 11, age: 999, order: [0, 8], frames: [[500, 500, 1000, 500]] } } };
  ctx.rerender();
  assert.equal(d.querySelector('#blReplay').hidden, false, 'a completed shot can be replayed');
  current = { ...current, billiards: { ...current.billiards, shot: null } }; ctx.rerender();
  assert.equal(d.querySelector('#blReplay').hidden, true, 'a fresh rack removes the previous shot replay');
  current = { ...state, paused: false, billiards: { ...state.billiards, calling: false, inHand: 'anywhere',
    drill: { mode: 'practice', canUndo: true }, shot: { id: 12, age: 999, order: [0, 8], frames: [[500, 500, 1000, 500]] } } };
  ctx.rerender();
  current = { ...current, billiards: { ...current.billiards, balls: [[0, 28, 28], [8, 100, 50]], drill: { mode: 'practice', canUndo: false } } };
  ctx.rerender(); d.querySelector('#blShoot').click();
  assert.deepStrictEqual(Array.from(action.cue), [28, 28], 'undo restores the cue-ball placement even when the turn and shot id are unchanged');
  console.log('billiards UI interactions passed');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => { w.UI.billiards.unmount(); dom.window.close(); });
