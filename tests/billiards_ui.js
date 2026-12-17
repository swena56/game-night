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
let action;
const ctx = { myTurn: true, player: (id) => players.find((p) => p.id === id),
  el: (tag, cls, text) => { const e = d.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; },
  act: (type, data) => { action = { type, ...data }; return Promise.resolve(); }, quiet: () => {}, toast: () => {},
  rerender: () => w.UI.billiards.render(state, ctx),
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
w.UI.billiards.unmount();
dom.window.close();
console.log('billiards UI interactions passed');
