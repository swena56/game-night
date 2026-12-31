// Run with node tests/starguard_controls.js. Exercise controls against the mounted UI.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
let now = 1000, frame;
const listeners = {};
const el = (id) => ({ id, style: {}, hidden: false, disabled: false, children: [],
  addEventListener(name, fn) { (this.events ||= {})[name] = fn; },
  append(...items) { this.children.push(...items); }, setPointerCapture() {},
  getBoundingClientRect() { return { left: 0, width: 500 }; }, clientWidth: 500,
});
const ids = Object.fromEntries(['sgStage', 'sgCanvas', 'sgHud', 'sgCrew', 'sgBomb', 'sgHint', 'sgPower', 'sgStatus', 'sgIncoming', 'sgSummary', 'sgLives', 'sgNote', 'sgDraft', 'sgDraftTime',
  ...['shield', 'rapid', 'spread', 'combo'].flatMap(k => [`sgChip_${k}`, `sgChipText_${k}`, `sgChipBar_${k}`])].map(id => [id, el(id)]));
ids.sgDraft.replaceChildren = (...items) => { ids.sgDraft.children = items; };
ids.sgDraft.querySelectorAll = () => ids.sgDraft.children.filter(c => c.type === 'button').map(c => ({ click: c.onclick }));
const gradient = () => ({ addColorStop() {} });
let flashes = 0, motion = true, drawnText = [], drawnShipX = null;
const drawing = new Proxy({ createLinearGradient: gradient, createRadialGradient: gradient,
  fillText(text) { drawnText.push(text); },
  translate(x, y) { if (Math.abs(y - ids.sgCanvas.width * 1.5) < 0.01) drawnShipX = x / ids.sgCanvas.width; },
  fillRect() { if (typeof this.fillStyle === 'string' && this.fillStyle.startsWith('rgba(239,71,111,')) flashes++; } }, { get: (o, k) => o[k] || (() => {}) });
ids.sgCanvas.getContext = () => drawing;
let bursts = 0, effectText = [], effectPoints = [];
const fx = { clear() {}, step() {}, begin() {}, end() {}, draw() {}, burst() { bursts++; }, ring() {}, spark() {}, smoke() {}, text(x, y, text) { effectText.push(text); effectPoints.push([x, text]); }, shake() {}, flash() {} };
const sandbox = { UI: {}, Fx2D: { create: () => fx, fit: (c, w, h) => { c.width = w; c.height = h; } },
  document: { getElementById: id => ids[id], createElement: () => ({ getContext: () => drawing }), body: { classList: { contains: () => false } } },
  window: { innerHeight: 900 }, performance: { now: () => now },
  requestAnimationFrame: fn => { frame = fn; return 1; }, cancelAnimationFrame() {},
  addEventListener: (name, fn) => { listeners[name] = fn; }, removeEventListener: name => { delete listeners[name]; },
  motionOK: () => motion, Math, JSON };
vm.runInNewContext(fs.readFileSync('static/games/starguard.js', 'utf8'), sandbox);
const ui = sandbox.UI.starguard, sent = [], actions = [], sounds = [];
const ctx = { input: data => sent.push(data.x), act: (name, extra) => { actions.push(extra ? `${name}${extra.k}` : name); }, quiet() {},
  sfx: name => sounds.push(name),
  player: () => ({ name: 'Pilot', color: '#fff' }), el: (_, cls, text) => ({ className: cls, textContent: text, style: {}, append() {} }) };
const h = { W: 1, H: 1.6, me: 0, seats: ['p'], waves: 5, shipY: 1.5,
  sh: [[0.5, 1, 0, 0, 0, 0, 0, 1, 0]], al: [], pu: [], pb: [], eb: [], lv: 5, wv: 1, st: 'fight' };
ui.mount({}, {}); ui.render({ phase: 'playing', starguard: h }, ctx); ui.fast(h);
now += 16; frame(now);
assert.equal(ids.sgBomb.disabled, false, 'bomb available during combat');
assert.equal(ids.sgStatus.textContent, '5 shared lives · 1 bomb');
assert.equal(ids.sgHud.textContent, 'Wave 1/5');
assert.equal(ids.sgLives.textContent, '❤️'.repeat(5), 'shared lives are shown as hearts');
assert.match(ids.sgNote.textContent, /Drag to steer/);
assert.equal(ids.sgChip_rapid.hidden, true, 'no chip without the power-up');
ui.fast({ ...h, pu: [[0.5, 0.7, 'shield']] }); now += 16; frame(now);
assert.equal(ids.sgIncoming.textContent, 'Incoming: Shield');
assert(drawnText.includes('Shield'), 'falling power-up has a text label');
assert(drawnText.includes('BREACH LINE'), 'the loss boundary is labeled on the playfield');
const powered = { ...h, sh: [[0.5, 1, 0, 1, 1, 1, 0, 1, 0, 3.2, 2.1]] };
ui.fast(powered); now += 16; frame(now);
assert.match(ids.sgPower.textContent, /Shield.*Rapid 4s.*Spread 3s/, 'active powers and time are available as text');
assert.deepEqual([ids.sgChip_shield.hidden, ids.sgChip_rapid.hidden, ids.sgChipBar_rapid.style.width], [false, false, '36%'], 'a chip per power-up, its bar as long as the time left');
assert.equal(ids.sgNote.textContent, '', 'the hint makes room for the chips');
const blocked = { ...powered, sh: [[0.5, 1, 0.8, 0, 1, 1, 0, 1, 0, 3.1, 2]] };
ui.fast(blocked); now += 16; frame(now); now += 16; frame(now);
assert.equal(effectText.filter(t => t === 'BLOCKED').length, 1, 'a shield save is shown once');
assert.equal(sounds.filter(s => s === 'lock').length, 1, 'a shield save plays one cue');
ui.fast({ ...powered, st: 'intro' }); now += 16; frame(now);
assert.equal(ids.sgBomb.disabled, true, 'bomb is unavailable during wave introductions');
drawnText = [];
ui.fast({ ...h, sh: [h.sh[0], [0.5, 1, 0, 0, 0, 0, 0, 1, 0]] }); now += 16; frame(now);
assert(drawnText.includes('YOU 1') && drawnText.includes('2'), 'overlapping ships have numbered labels');
const closeShips = [[0.45, 1, 0, 0, 0, 0, 0, 1, 0], [0.51, 1, 0, 0, 0, 0, 0, 1, 0]];
ui.fast({ ...h, sh: closeShips, pu: [[0.5, 1.48, 'shield']] }); now += 16; frame(now);
ui.fast({ ...h, sh: closeShips, pu: [] }); now += 16; frame(now);
assert(Math.abs(effectPoints.at(-1)[0] / ids.sgCanvas.width - 0.51) < 0.001, 'pickup effect follows the closest ship');
ui.fast({ ...h, sh: closeShips, ev: [] }); now += 16; frame(now);
const movedShips = [closeShips[0], [0.8, 1, 0, 0, 0, 0, 0, 1, 0]];
const eventCount = effectPoints.length;
ui.fast({ ...h, sh: movedShips, ev: [[7, 1, 'shield', 0.51]] }); now += 16; frame(now);
ui.fast({ ...h, sh: movedShips, ev: [[7, 1, 'shield', 0.51]] }); now += 16; frame(now);
assert.equal(effectPoints.length, eventCount + 1, 'a pickup event is displayed only once');
assert(Math.abs(effectPoints.at(-1)[0] / ids.sgCanvas.width - 0.51) < 0.001, 'pickup effect uses the server position, not a later ship position');
ui.fast({ ...h, sh: movedShips, pu: [[0.5, 1.48, 'shield']], ev: [[7, 1, 'shield', 0.51]] }); now += 16; frame(now);
ui.fast({ ...h, sh: movedShips, pu: [], ev: [[7, 1, 'shield', 0.51]] }); now += 16; frame(now);
assert.equal(effectPoints.length, eventCount + 1, 'a disappearing uncollected drop does not show a pickup');
ui.fast({ ...h, al: [[0.4, 0.2, 1, 0, 1], [0.5, 0.2, 1, 0, 2]] }); now += 16; frame(now);
ui.fast({ ...h, al: [[0.5, 0.2, 1, 0, 2]] }); now += 16; frame(now);
assert.equal(bursts, 1, 'an alien explodes even next to another alien');
assert.equal(sounds.filter(s => s === 'sgimpact').length, 1, 'destruction has an impact cue');
const withShots = count => ({ ...h, al: [[0.5, 0.2, 1, 0, 2]], sh: [[0.5, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, count]] });
ui.fast(withShots(5)); now += 16; frame(now);
ui.fast(withShots(6)); now += 16; frame(now); now += 16; frame(now);
assert.equal(sounds.filter(s => s === 'sglaser').length, 1, 'a volley produces one sound even across animation frames');
ui.fast({ ...h, wv: 2, al: [[0.5, 0.2, 1, 0, 2]] }); now += 16; frame(now);
assert.equal(bursts, 2, 'the last alien of a wave bursts, although the next wave reuses its number');
ui.fast({ ...h, wv: 1, al: [] }); now += 16; frame(now);
assert.equal(bursts, 2, 'a rematch does not create false explosions');
drawnText = [];
ui.fast({ ...h, wv: 5, bo: [0.5, 0.28, 37, 100, 1] }); now += 16; frame(now);
assert(drawnText.includes('ENRAGED BOSS · 37%'), 'boss bar identifies its health and phase');
assert.match(ids.sgStatus.textContent, /Enraged boss 37%/, 'boss status is also available as text');
ui.fast({ ...h, wv: 5, bo: [0.5, 0.28, 25, 100, 1] }); now += 16; frame(now);
assert.match(ids.sgStatus.textContent, /Enraged boss 25%/, 'boss status updates as health changes');
motion = false;
ui.fast({ ...h, lv: 4 }); now += 16; frame(now);
assert.equal(flashes, 0, 'reduced motion suppresses the damage flash');
motion = true;
ui.fast(h);
const event = (extra = {}) => ({ pointerId: 1, pointerType: 'mouse', button: 0, clientX: 250, preventDefault() {}, ...extra });
ids.sgCanvas.events.pointermove(event({ clientX: 400 }));
assert.equal(sent.length, 0, 'hover must not steer');
ids.sgCanvas.events.pointerdown(event());
ids.sgCanvas.events.pointermove(event({ clientX: 300 }));
ids.sgCanvas.events.pointerup(event({ clientX: 450 }));
assert.equal(sent.at(-1), 0.9, 'release sends the final target even inside the throttle interval');
// #674: a finger steers relative to where it lands: sliding 50px of a 500px canvas moves the ship W/10 × gain
ids.sgCanvas.events.pointerdown(event({ pointerType: 'touch', pointerId: 2, clientX: 100 }));
ids.sgCanvas.events.pointerup(event({ pointerType: 'touch', pointerId: 2, clientX: 50 }));
assert(Math.abs(sent.at(-1) - (0.9 - (50 / 500) * h.W * 1.25)) < 1e-3, `touch drag is relative (${sent.at(-1)})`);
ids.sgCanvas.events.pointerdown(event({ pointerId: 3, clientX: 450 })); ids.sgCanvas.events.pointerup(event({ pointerId: 3, clientX: 450 }));   // back to 0.9
const key = (key, repeat = false) => ({ key, repeat, target: { closest: () => false }, preventDefault() {} });
listeners.keydown(key(' ')); listeners.keydown(key(' ', true));
assert.equal(actions.length, 1, 'holding space spends only one bomb');
listeners.keydown(key('D')); now += 16; frame(now); now += 50; frame(now);
assert(sent.at(-1) > 0.9, 'uppercase D steers');
listeners.blur(); const count = sent.length; now += 50; frame(now);
assert.equal(sent.length, count, 'blur releases held controls');
const focusedBomb = (k) => ({ key: k, target: { closest: () => ids.sgBomb }, preventDefault() {} });
listeners.keydown(focusedBomb('ArrowLeft')); now += 50; frame(now);
assert(sent.length > count && sent.at(-1) < 0.965, 'arrow keys steer while the bomb button has focus');
listeners.keyup(focusedBomb('ArrowLeft'));
const actionsBeforeSpace = actions.length;
listeners.keydown(focusedBomb(' '));
assert.equal(actions.length, actionsBeforeSpace, 'focused bomb keeps native Space activation without a second action');
ui.render({ phase: 'playing', paused: true, starguard: h }, ctx);
ui.fast({ ...h, lv: 1 }); // A late fast event must not replace the paused authoritative view.
now += 50; frame(now);
assert.match(ids.sgNote.textContent, /paused/i);
assert.match(ids.sgStatus.textContent, /5 shared lives/, 'paused HUD uses the full state');
assert.equal(ids.sgBomb.disabled, true);
const pausedInputs = sent.length, pausedActions = actions.length;
ids.sgCanvas.events.pointerdown(event({ clientX: 100 })); listeners.keydown(key(' ')); listeners.keydown(key('D'));
now += 50; frame(now);
assert.equal(sent.length, pausedInputs, 'paused steering does not send input');
assert.equal(actions.length, pausedActions, 'paused bomb does not send an action');
ui.render({ phase: 'over', starguard: { ...h, lv: 0 } }, ctx);
ui.fast({ ...h, lv: 5 }); now += 50; frame(now);
assert.match(ids.sgStatus.textContent, /0 shared lives/, 'final HUD ignores stale fast events');
ui.render({ phase: 'playing', starguard: h }, ctx);
// 🔧 the upgrade picker: hidden in a fight, three cards between waves, deaf for a moment, then a click or a number key
ui.fast(h); now += 16; frame(now);
assert.equal(ids.sgDraft.hidden, true, 'no picker during a fight');
const upgrades = { guns: ['⚡', 'Faster guns', ''], side: ['🔱', 'Side guns', ''], bay: ['💣', 'Bomb bay', ''] };
const drafting = (mine) => ({ ...h, st: 'draft', style: 'arcade', upgrades, ups: [mine ? [mine] : []], dr: [6, [['guns', 'side', 'bay']], [mine]] });
ui.render({ phase: 'playing', starguard: drafting(null) }, ctx); ui.fast(drafting(null)); now += 16; frame(now);
const cards = () => ids.sgDraft.children.filter(c => c.type === 'button');
assert.deepEqual([ids.sgDraft.hidden, cards().length], [false, 3]);
const before = actions.length;
cards()[0].onclick();
assert.equal(actions.length, before, 'a tap in the first moment is a thumb still steering');
now += 500; frame(now); cards()[1].onclick(); listeners.keydown(key('3'));
assert.deepEqual(actions.slice(before), ['pick1', 'pick2'], 'a click and a number key both pick');
ui.render({ phase: 'playing', starguard: drafting('side') }, ctx); ui.fast(drafting('side')); now += 16; frame(now);
assert(cards().every(c => c.disabled) && cards()[1].className.includes('on'), 'after the pick the cards rest and mine is marked');
// a lane, a pod and every new alien and boss draw without a hitch
const busy = { ...h, style: 'arcade', al: [3, 4, 5, 6].map((k, i) => [0.2 + i * 0.1, 0.3, 2, k, 50 + i, i % 2]), la: [[0.5, 0.3, 0.4, 0, 0.6], [0.6, 0.3, 0.7, 1, 0.1]], po: [[0.4, 1, 0, 0.1, 0.2]], dr: null };
for (const bo of [null, [0.5, 0.28, 50, 100, 0, 0.3, 'hive', [], 0], [0.5, 0.28, 50, 100, 1, 9, 'hive', [], 2], [0.5, 0.34, 50, 100, 0, 0.3, 'twins', [[0.26, 0.34, 50, 50, 0], [0.74, 0.34, 0, 50, 5]], 0, 0], null]) { ui.fast({ ...busy, bo }); for (let i = 0; i < 80; i++) { now += 16; frame(now); } }
ui.unmount(); assert(!listeners.blur, 'unmount removes listeners');
const beforeReconnect = effectPoints.length;
ui.mount({}, {});
ui.render({ phase: 'playing', starguard: { ...h, ev: [[8, 0, 'shield', 0.5]] } }, ctx);
ui.fast({ ...h, ev: [[8, 0, 'shield', 0.5]] }); now += 16; frame(now);
assert.equal(effectPoints.length, beforeReconnect, 'reconnecting does not replay an old pickup');
ui.fast({ ...h, ev: [[8, 0, 'shield', 0.5], [9, 0, 'rapid', 0.5]] }); now += 16; frame(now);
assert.equal(effectPoints.length, beforeReconnect + 1, 'new pickups still display after reconnecting');
ui.unmount();

function predictedAfterOneSecond(fps) {
  now = 1000; drawnShipX = null;
  ui.mount({}, {}); ui.render({ phase: 'playing', starguard: h }, ctx); ui.fast(h);
  frame(now);
  ids.sgCanvas.events.pointerdown(event({ clientX: 400 }));
  for (let i = 1; i <= fps; i++) { now = 1000 + i * 1000 / fps; frame(now); }
  ui.unmount();
  return drawnShipX;
}
const at30 = predictedAfterOneSecond(30), at120 = predictedAfterOneSecond(120);
assert(Math.abs(at30 - at120) < 0.015, `prediction should be consistent across frame rates: ${at30} vs ${at120}`);
console.log('Star Guard controls OK');
