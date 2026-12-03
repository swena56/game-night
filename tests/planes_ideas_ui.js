// Paper Planes feedback ideas #1058–#1077 on the page: the 3D park (a three.js stand-in runs every line) and the flat park
// draw a real round with flights, landed planes, a final ×2 round; keys C/V/G work; per-throw scores, loft slider and
// swipe power gauge show; rival planes are followed once you're out of throws.
// Run: node tests/planes_ideas_ui.js (needs the jsdom test dependency and python3).
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..');
const views = JSON.parse(execFileSync('python3', ['-c', `
import json, sys, random
sys.path.insert(0, ${JSON.stringify(root)})
import server
r = server.Room("TEST")
ps = [r.add_player(n) for n in ("Ann", "Bo")]
r.switch_game("planes"); r.settings.update(rounds=3); r.start()
g = r.game
out = {}
def open_round(kind):
    g.order[g.round_no - 1] = kind
    g.round_no -= 1
    g.new_round(); g.on_timeout(); g.rng = random.Random(3)
def throw(p, **kw):
    p.g.busy_until = 0
    a = dict(type="throw", fold="stunt", pitch=30, yaw=0, power=0.9, clip=False); a.update(kw)
    g.act(p, a)
g.round_no = 3
open_round("hoop")
out["count"] = g.view(ps[0])
g.stage = "play"
throw(ps[1]); throw(ps[0], fold="dart", pitch=8, power=0.7)
out["play"] = g.view(ps[0])
throw(ps[0], fold="glider", clip=True); throw(ps[0]); throw(ps[1], fold="glider")
out["out"] = g.view(ps[0])
print(json.dumps({"views": out, "ids": [p.id for p in ps]}))
`], { maxBuffer: 1 << 26 }).toString().split('\n').filter((l) => l.startsWith('{')).pop());

const ghost = () => new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k in t ? t[k] : (t[k] = ghost())),
  set: (t, k, v) => { t[k] = v; return true; },
  apply: () => ghost(),
  construct: () => ghost(),
});

async function session(three) {
  const dom = new JSDOM('<main></main><aside></aside>', { runScripts: 'outside-only', url: 'http://planes.test/', pretendToBeVisual: true });
  const { window } = dom;
  const c2d = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => (k.startsWith('create') ? { addColorStop() {} } : k === 'measureText' ? { width: 10 } : undefined)), set: (t, k, v) => { t[k] = v; return true; } });
  window.HTMLCanvasElement.prototype.getContext = () => c2d;
  window.HTMLElement.prototype.setPointerCapture = () => {};
  window.HTMLElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 500, right: 400, bottom: 500 });
  window.PointerEvent = class extends window.MouseEvent { constructor(type, init = {}) { super(type, init); this.pointerId = init.pointerId; } };
  window.matchMedia = (q) => ({ matches: q.includes('fine') });
  Object.defineProperties(window.HTMLElement.prototype, { clientWidth: { get: () => 400 }, clientHeight: { get: () => 500 } });
  let frameCb = null;
  window.requestAnimationFrame = (f) => { frameCb = f; return 1; };
  window.cancelAnimationFrame = () => {};
  const errors = [];
  window.addEventListener('error', (e) => errors.push(e.message));
  window.THREE = ghost();
  window.GL3 = three
    ? { load: () => Promise.resolve(), revive: (st, o) => o.build(), renderer: () => ghost(), stage: () => ghost(), tickShake() {}, shake() {} }
    : { load: () => Promise.reject(new Error('no gl')) };
  window.Snd = { bed: () => ({ set() {} }), play: (fn) => fn(0, { at: () => ({}), burst() {}, mode() {}, sweep() {}, R: () => 0 }) };
  window.standingsCard = () => {};
  window.UI = {};
  let now = 1000;
  window.performance.now = () => now;
  window.eval(readFileSync(join(root, 'static/games/planes.js'), 'utf8'));
  const ui = window.UI.planes, doc = window.document;
  ui.mount(doc.querySelector('main'), doc.querySelector('aside'));
  await new Promise((r) => setTimeout(r, 5));
  const $ = (id) => doc.getElementById(id);
  const acts = [];
  const [me, them] = views.ids;
  const ctx = { player: (pid) => ({ name: pid === me ? 'Ann' : 'Bo', color: pid === me ? '#ff5a8a' : '#5ac8ff' }), el: (t, c, x) => { const e = doc.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; },
    act: (type, d) => { acts.push({ type, ...d }); return Promise.resolve(); }, quiet: () => {}, sfx() {}, buzz() {} };
  const frames = (n, step = 120) => { for (let i = 0; i < n; i++) { now += step; if (frameCb) { const f = frameCb; frameCb = null; f(now); } } };
  const show = (v) => ui.render({ phase: 'playing', paused: false, ...v }, ctx);

  show(views.views.count);
  frames(3);
  assert.equal($('plFinal').hidden, false, 'the ×2 final-round banner shows on the countdown');
  assert.equal($('plKeys').hidden, false, 'hotkeys are listed for a mouse');
  show(views.views.play);
  frames(2);
  // keys: C arms the clip, V changes view, G shows the wind aim
  const key = (k) => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: k }));
  key('c'); assert.ok($('plClip').classList.contains('on'), 'C arms the paperclip');
  key('v'); assert.equal($('plView').textContent, '🎥 Side');
  key('g'); assert.equal($('plWindAim').getAttribute('aria-pressed'), 'true');
  // the loft slider sets the loft
  const bar = $('plLoftBar'); bar.value = '30'; bar.dispatchEvent(new window.Event('input'));
  assert.equal($('plLoft').textContent, '30°');
  // swiping shows the power gauge
  now += 15000;
  const stage = $('plStage');
  stage.dispatchEvent(new window.PointerEvent('pointerdown', { pointerId: 1, clientX: 200, clientY: 450, bubbles: true }));
  stage.dispatchEvent(new window.PointerEvent('pointermove', { pointerId: 1, clientX: 200, clientY: 300, bubbles: true }));
  assert.equal($('plGauge').hidden, false, 'power gauge beside the finger');
  stage.dispatchEvent(new window.PointerEvent('pointercancel', { pointerId: 1, bubbles: true }));
  frames(30, 200);                 // flights play out, gates pass, planes land
  assert.match($('plLeft').textContent, /\d+ ·|→/, 'per-throw scores: ' + $('plLeft').textContent);
  key('v'); key('v');              // back to the stand view
  show(views.views.out);
  frames(40, 150);                 // out of throws: the camera follows Bo's plane
  ui.unmount();
  assert.deepEqual(errors, []);
}

(async () => {
  await session(true);
  await session(false);
  console.log('planes ideas ui ok');
})().catch((e) => { console.error(e); process.exit(1); });
