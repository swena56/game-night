// Feedback ideas #1038–#1057 on the pinball client: multiball extras, mission arrows, tilt, cabinet view (3D stand-in),
// a touch on the plunger is a pull not a flip, a swipe nudges, finished players can watch another table from the standings,
// bests are saved in multiplayer, the plunger hint names the skill lane, and curated tables list their toys.
// Run: node tests/pinball_ideas.js (needs the jsdom test dependency and python3).
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..');
const fixture = JSON.parse(execFileSync('python3', ['-c', `
import json, sys
sys.path.insert(0, ${JSON.stringify(root)})
from games.pinball_clone import clone_specs
from games.pinball_custom import build, build_rules
from games.pinball import CustomTable
spec = clone_specs()['golden']
spec['items'] = list(spec['items']) + [['boost', 4.4, 9.5, 4.4, 8.3, '#59edd2'], ['bash', 4.4, 6.2, 0.45, '#ff78bc']]
layout, _ = build(spec)
table = CustomTable(layout_override=layout, rules_override=build_rules(spec), balls=3)
table.start_mission()
rows = {'staged': table.public()}
table.staged = False
table.others = [dict(x=3.0, y=9.0, vx=1.0, vy=2.0, height=0.0), dict(x=6.0, y=10.0, vx=-1.0, vy=1.0, height=0.0)]
rows['multi'] = table.public()
table.tilt = True
table.event, table.event_id = 'tilt', table.event_id + 1
rows['tilt'] = table.public()
table.tilt = False
table.others = []
table.balls = 0
rows['out'] = table.public()
print(json.dumps({'layout': layout.public(), 'rows': rows}))
`], { maxBuffer: 1 << 26 }).toString().split('\n').filter((l) => l.startsWith('{')).pop());

const ghost = () => new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k in t ? t[k] : (t[k] = ghost())),
  set: (t, k, v) => { t[k] = v; return true; },
  apply: () => ghost(),
  construct: () => ghost(),
});

(async () => {
  const S = fixture.rows;
  assert.equal(S.staged.at(-1).mission.length, 5, 'the mission stat carries the shot kind');
  assert.equal(typeof S.staged.at(-1).mission[4], 'string');

  const dom = new JSDOM('<div id="arena"></div>', { runScripts: 'outside-only', url: 'http://pinball.test/', pretendToBeVisual: true });
  const { window } = dom;
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => (k.startsWith('create') ? { addColorStop() {} } : k === 'measureText' ? { width: 10 } : undefined)), set: (t, k, v) => { t[k] = v; return true; } });
  window.HTMLCanvasElement.prototype.getContext = () => ctx;
  window.HTMLElement.prototype.setPointerCapture = () => {};
  // jsdom has no PointerEvent: a MouseEvent with the pointer fields is enough for these handlers
  window.PointerEvent = class extends window.MouseEvent {
    constructor(type, init = {}) { super(type, init); this.pointerId = init.pointerId; this.pointerType = init.pointerType || 'mouse'; }
  };
  window.matchMedia = () => ({ matches: false });
  Object.defineProperties(window.HTMLElement.prototype, { clientWidth: { get: () => 400 }, clientHeight: { get: () => 680 } });
  window.HTMLElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 680, right: 400, bottom: 680 });
  let frameCb = null;
  window.requestAnimationFrame = (f) => { frameCb = f; return 1; };
  window.cancelAnimationFrame = () => {};
  const warnings = [], errors = [];
  window.console.warn = (...a) => warnings.push(a.join(' '));
  window.addEventListener('error', (e) => errors.push(e.message));
  window.GL3 = { load: () => Promise.resolve(ghost()), level: () => 'high', revive() {}, renderer: () => ghost(), stage: () => ghost() };
  const beds = new Map();
  window.Snd = { bed: (name) => ({ set(v, x) { beds.set(name, [v, x]); } }), play() {}, tone() {} };
  window.UI = {};
  const saved = {};
  window.load = (k) => saved[k] ?? null;
  window.store = (k, v) => { saved[k] = v; };
  let now = 1000;
  window.performance.now = () => now;
  window.eval(readFileSync(join(root, 'static/games/pinballart.js'), 'utf8'));
  window.eval(readFileSync(join(root, 'static/games/pinball.js'), 'utf8'));
  const ui = window.UI.pinball, arena = window.document.getElementById('arena');
  localStorageSet(window, 'pinball.opts', { cabinet: true });
  ui.mount(arena, window.document.createElement('div'));
  const $ = (s) => arena.querySelector(s);
  const inputs = [], sounds = [];
  const ctxArg = { readOnly: false, sfx: (n) => sounds.push(n), input: (a) => inputs.push(a), el: (t) => window.document.createElement(t), player: (pid) => ({ name: pid.toUpperCase() }) };
  let tick = 1;
  const view = (mine, theirs, phase = 'playing') => ({ phase, paused: false, me: {}, pinball: { pin: 1, tick: tick++, tables: { p1: mine, p2: theirs }, layout: fixture.layout, table: 'speedway', extra: [], solo: false, me: 'p1', epoch: 'e' } });
  const frames = (n) => { for (let i = 0; i < n; i++) { now += 60; if (frameCb) { const f = frameCb; frameCb = null; f(now); } } };

  ui.render(view(S.staged, S.multi), ctxArg);
  await new Promise((r) => setTimeout(r, 5));
  frames(4);
  // #1053: a curated table lists its toys
  assert.ok(!$('.pb-features').hidden && /Bash Core/.test($('.pb-features').textContent), $('.pb-features').textContent);
  // #1056: the plunger hint names the lit skill lane
  assert.match($('.pb-pull').textContent, /middle lane/);
  // #1040: a touch in the plunger corner does not fire the right flipper
  const stage = $('.pb-stage');
  inputs.length = 0;
  stage.dispatchEvent(new window.PointerEvent('pointerdown', { button: 0, pointerId: 7, clientX: 0.88 * 400, clientY: 0.86 * 680, bubbles: true }));
  assert.ok(!inputs.some((a) => a.held & 2), 'plunger touch flipped: ' + JSON.stringify(inputs));
  stage.dispatchEvent(new window.PointerEvent('pointermove', { pointerId: 7, clientX: 0.88 * 400, clientY: 0.86 * 680 + 30, bubbles: true }));
  assert.ok(inputs.some((a) => a.held === 4), 'dragging down from the plunger pulls it');
  stage.dispatchEvent(new window.PointerEvent('pointerup', { pointerId: 7, bubbles: true }));

  // #1054: a quick swipe up on the live table nudges
  ui.render(view(S.multi, S.multi), ctxArg);
  inputs.length = 0;
  stage.dispatchEvent(new window.PointerEvent('pointerdown', { button: 0, pointerId: 8, pointerType: 'touch', clientX: 100, clientY: 400, bubbles: true }));
  now += 80;
  stage.dispatchEvent(new window.PointerEvent('pointermove', { pointerId: 8, pointerType: 'touch', clientX: 104, clientY: 330, bubbles: true }));
  stage.dispatchEvent(new window.PointerEvent('pointerup', { pointerId: 8, bubbles: true }));
  assert.ok(inputs.some((a) => a.nudge === 2), 'swipe up should nudge: ' + JSON.stringify(inputs));
  frames(6);          // multiball extras + mission arrows + cabinet camera in the 3D stand-in
  ui.render(view(S.tilt, S.multi), ctxArg);
  frames(6);

  // #1041: once my run is over I can watch p2's live table from the standings
  ui.render(view(S.out, S.multi), ctxArg);
  frames(2);
  const watch = $('.pb-standings button[data-pid="p2"]');
  assert.ok(watch, 'a finished player gets a watch button: ' + $('.pb-standings').innerHTML);
  watch.click();
  assert.ok($('.pb-standings button[data-pid="p1"]'), 'and a way back to their own table');
  assert.equal($('.pb-score').textContent, S.multi[7].toLocaleString());
  // #1051: the run's score is saved as a best in multiplayer too
  ui.render(view(S.out, S.out, 'over'), ctxArg);
  assert.ok(Object.keys(saved).some((k) => k.startsWith('pinball.best')), 'best saved: ' + JSON.stringify(saved));
  assert.ok(Object.keys(saved).some((k) => k.startsWith('pinball.top')), 'top five saved');

  ui.unmount();
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, [], 'the renderer fell back: ' + warnings.join(' | '));
  console.log('pinball ideas ok');
})().catch((e) => { console.error(e); process.exit(1); });

function localStorageSet(window, key, value) { window.localStorage.setItem(key, JSON.stringify(value)); }
