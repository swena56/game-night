// Feedback #2538: tilt steering lagged. A still-held phone (sensor noise) must not keep posting steers, the
// degree readout must not be rewritten on every sensor event, and a landscape phone steers with its long axis.
//   node tests/skydrop_tilt.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('static/games/skydrop.js', 'utf8');
const functions = source.slice(source.indexOf('  let steerTimer=0;'), source.indexOf('  function ensureView()'));
let now = 1000, nextTimer = 0, handler = null, labelWrites = 0;
const timers = new Map(), sent = [];
const btn = { classList: { add() {}, remove() {} }, dataset: {}, set textContent(v) { labelWrites++; this._t = v; }, get textContent() { return this._t; } };
const recenter = { hidden: true };
const context = {
  $: (id) => (id === 'sdRecenter' ? recenter : btn), sx: 0, sz: 0, sentAt: 0, drag: null, keys: new Set(), steerSens: 1,
  tiltOn: false, tiltZero: null, tiltHandler: null, S: { phase: 'playing', paused: false }, tubeRun: () => false,
  ctx: { input: (v) => sent.push(v), toast() {} }, performance: { now: () => now },
  setTimeout: (fn) => { const id = ++nextTimer; timers.set(id, fn); return id; }, clearTimeout: (id) => timers.delete(id),
  addEventListener: (type, fn) => { if (type === 'deviceorientation') handler = fn; }, removeEventListener() {},
  window: { DeviceOrientationEvent: function () {} }, DeviceOrientationEvent: function () {}, screen: { orientation: { angle: 0 } },
  Math, Number, String,
};
context.window.window = context.window;
vm.createContext(context);
vm.runInContext(functions.replace("'DeviceOrientationEvent' in window", 'true') + '\nthis.toggleTilt = toggleTilt; this.state = () => ({sx, sz});', context);

(async () => {
  await context.toggleTilt();
  assert.ok(handler, 'tilt listens to the sensor');
  const fire = (gamma, beta, ms = 16) => { now += ms; handler({ gamma, beta }); for (const [id, fn] of [...timers]) { timers.delete(id); fn(); } };
  fire(0, 40);   // the zero
  // a phone held still: ±1° of jitter for 3 seconds at 60 Hz
  const before = sent.length, writes = labelWrites;
  for (let k = 0; k < 180; k++) fire(Math.sin(k * 1.7) * 1.0, 40 + Math.cos(k * 2.3) * 1.0);
  assert.equal(sent.length - before, 0, `a still phone sends no steers (sent ${sent.length - before})`);
  assert.ok(labelWrites - writes <= 15, `the readout is not rewritten every event (${labelWrites - writes})`);
  // a real tilt right steers right, and full tilt reaches full stick
  for (let k = 0; k < 20; k++) fire(30, 40);
  assert.equal(context.state().sx, 1, 'a firm right tilt is full right');
  assert.equal(sent.at(-1).sx, 1, 'and it is sent');
  for (let k = 0; k < 20; k++) fire(-8, 40);
  assert.ok(context.state().sx < -0.2 && context.state().sx > -0.5, `a small left tilt is a gentle left (${context.state().sx})`);
  // turned to landscape: the zero is taken again and the long axis (beta) steers left/right
  context.screen.orientation.angle = 90;
  fire(0, 0); for (let k = 0; k < 20; k++) fire(0, 0);
  assert.equal(context.state().sx, 0, 'turning the phone re-zeroes the tilt');
  for (let k = 0; k < 20; k++) fire(0, 30);
  assert.equal(context.state().sx, 1, 'in landscape, tipping the right edge down steers right');
  console.log('Sky Drop tilt checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
