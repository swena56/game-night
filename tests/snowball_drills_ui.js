// Exercise the real Snowball UI against drill state without a network server.
const { JSDOM } = require('jsdom');
const fs = require('fs');
const assert = require('assert');
const dom = new JSDOM('<!doctype html><body><main></main><aside></aside></body>', { runScripts: 'outside-only', url: 'http://localhost/' });
const w = dom.window;
w.UI = {}; w.GL3 = { load: () => new Promise(() => {}) };
w.requestAnimationFrame = () => 1; w.cancelAnimationFrame = () => {};
let now = 1000; Object.defineProperty(w.performance, "now", { value: () => now });
w.eval(fs.readFileSync('static/games/snowball.js', 'utf8'));
const sent = [];
const ctx = { input: x => sent.push(x), player: id => ({ name: id, color: '#123', eliminated: false }), el: (tag, cls, text) => { const e = w.document.createElement(tag); e.className = cls; if (text != null) e.textContent = text; return e; } };
const kid = [0, 0, 0, 0, 1, 0, 3, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0];
const v = { seats: ['a', 'b'], me: 0, k: [kid, kid.slice()], st: 'play', tl: 30, go: 0, b: [], f: [], p: [], pips: 3, ammoMax: 3, bigHold: 0.8, drill: {kind:'aim', progress:[2,0], goal:3, resultIn:0}, seq:0 };
const state = { phase: 'playing', host:'a', me:{id:'a'}, snowball:v };
w.UI.snowball.mount(w.document.querySelector('main'), w.document.querySelector('aside'));
w.UI.snowball.render(state, ctx);
assert.match(w.document.querySelector('#swDrill').textContent, /Land 3 hits.*2 \/ 3/);
assert.deepStrictEqual(JSON.parse(JSON.stringify(sent)), [{cosmetic:{scarf:0,trail:0}}]);
sent.length = 0;
w.document.querySelector('#swScarf').value = '2';
w.document.querySelector('#swScarf').dispatchEvent(new w.Event('change'));
assert.deepStrictEqual(JSON.parse(JSON.stringify(sent)), [{cosmetic:{scarf:2,trail:0}}]);
assert.strictEqual(w.localStorage.getItem('gn.snow.scarf'), '2');
sent.length = 0;
w.document.querySelector('#swSkip').click();
assert.deepStrictEqual(JSON.parse(JSON.stringify(sent)), [{ skip_drill:true }]);
sent.length = 0;
w.dispatchEvent(new w.KeyboardEvent('keydown', {code:'KeyW', bubbles:true}));
now += 50;
w.dispatchEvent(new w.KeyboardEvent('keyup', {code:'KeyW', bubbles:true}));
w.dispatchEvent(new w.KeyboardEvent('keydown', {code:'Space', bubbles:true}));
w.dispatchEvent(new w.KeyboardEvent('keyup', {code:'Space', bubbles:true}));
assert.deepStrictEqual(JSON.parse(JSON.stringify(sent)), [{sx:0, sy:-1}, {sx:0, sy:0}, {throw:'down'}, {throw:'up'}]);
// Pointer events use the same handlers for touch and mouse. Exercise both a
// virtual-stick drag and the short-tap throw used on the actual playfield.
function pointer(type, x, y, id = 1) {
  const event = new w.Event(type, {bubbles:true, cancelable:true});
  Object.assign(event, {pointerId:id, clientX:x, clientY:y});
  w.document.querySelector('#swStage').dispatchEvent(event);
}
function playfieldInputs() {
  sent.length = 0;
  now += 100;
  pointer('pointerdown', 10, 10);
  pointer('pointermove', 70, 10);
  now += 50;
  pointer('pointerup', 70, 10);
  pointer('pointerdown', 10, 10);
  pointer('pointerup', 10, 10);
  return JSON.parse(JSON.stringify(sent));
}
// A second finger must not redirect or terminate the first one's stick.
sent.length = 0; now += 100;
pointer('pointerdown', 10, 10, 1);
pointer('pointermove', 70, 10, 1);
pointer('pointerdown', 150, 150, 2);
pointer('pointermove', 150, 210, 2);
pointer('pointerup', 150, 210, 2);
assert.deepStrictEqual(JSON.parse(JSON.stringify(sent)), [{sx:1, sy:0}]);
now += 50; pointer('pointerup', 70, 10, 1);
assert.deepStrictEqual(JSON.parse(JSON.stringify(sent)), [{sx:1, sy:0}, {sx:0, sy:0}]);
// An interrupted tap should never throw.
sent.length = 0; pointer('pointerdown', 10, 10, 1); pointer('pointercancel', 10, 10, 1);
assert(!sent.some(x => x.throw));
const drillInputs = playfieldInputs();
assert.deepStrictEqual(drillInputs, [{sx:1, sy:0}, {sx:0, sy:0}, {throw:'tap'}, {sx:0, sy:0}]);

now += 250;
w.UI.snowball.fast({...v, drill: {kind:'aim', progress:[3,0], goal:3, resultIn:0}});
assert.match(w.document.querySelector('#swDrill').textContent, /3 \/ 3/);
for (const kind of ['cover', 'dodge']) {
  state.snowball = {...v, drill: {kind, progress:[2,0], goal:2, resultIn:5}, st:'result'};
  w.UI.snowball.render(state, ctx);
  assert.match(w.document.querySelector('#swDrill').textContent, /Goal reached/);
  assert(w.document.querySelector('#swSkip').hidden);
}
state.snowball = {...v, me: null, drill: {kind:'cover', progress:[0,0], goal:2, resultIn:5}, st:'result'};
w.UI.snowball.render(state, ctx);
assert.match(w.document.querySelector('#swDrill').textContent, /Practice complete/);
state.snowball = {...v, drill: {kind:'off', progress:[], goal:0}, st:'countdown'};
w.UI.snowball.render(state, ctx);
assert(w.document.querySelector('#swDrill').hidden);
state.snowball = {...v, drill: {kind:'off', progress:[], goal:0}, st:'play'};
w.UI.snowball.render(state, ctx);
assert.deepStrictEqual(playfieldInputs(), drillInputs);
w.UI.snowball.unmount();
console.log('snowball drill UI: objectives, progress, result, host skip and match transition passed');
