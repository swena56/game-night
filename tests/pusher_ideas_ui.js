// Coin Cascade feedback ideas #1098–#1117 on the page, 3D (a three.js stand-in runs every line) and flat: a drop's
// motion arriving before or after its state (buffered), the bell ringing on its landing, strength keys, the camera
// toggle, relative touch aim, and the flat view's guards / chute / falling coins.
// Run: node tests/pusher_ideas_ui.js (needs the jsdom test dependency and python3).
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..');
const fx = JSON.parse(execFileSync('python3', ['-c', `
import json, sys, random
sys.path.insert(0, ${JSON.stringify(root)})
import server
random.seed(1)
r = server.Room("TEST")
fast = []
r.push_fast = lambda d: fast.append(d)
ps = [r.add_player(n) for n in ("Ann", "Bo")]
r.switch_game("pusher"); r.settings.update(drops=6); r.start(); g = r.game
out = {"start": g.view(ps[0])}
g.guard[0] = 2
g.rng.choice = lambda seq: "guard" if "guard" in seq else seq[0]
g.busy_until = 0
from games import pusher as P
aim = None
for xi in range(-20, 21):                    # find an aim whose handful lands on a bell
    for ph in (0.0, 0.25, 0.5, 0.75):
        rang = []
        P.simulate([c[:] for c in g.coins], ph, 2, frames=False, adds=g.handful(0, xi / 20, ph, ids=False),
                   on_land=lambda cid, x, y, rad, t: rang.append(1) if P.on_bell(x, y, rad) else None)
        if rang and aim is None:
            aim = (xi / 20, ph)
g.drop(0, aim[0], aim[1], 1)
out["shot"] = g.view(ps[0])
print(json.dumps({"views": out, "fast": fast, "turn0": r.turn}))
`], { maxBuffer: 1 << 26 }).toString().split('\n').filter((l) => l.startsWith('{')).pop());

const ghost = () => {
  const store = {};
  return new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k in store ? store[k] : (store[k] = ghost())),
    set: (t, k, v) => { store[k] = v; return true; },
    apply: () => ghost(),
    construct: () => ghost(),
  });
};

async function session(three) {
  const dom = new JSDOM('<main></main><aside></aside>', { runScripts: 'outside-only', url: 'http://pusher.test/', pretendToBeVisual: true });
  const { window } = dom;
  const c2d = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => (k.startsWith('create') ? { addColorStop() {} } : k === 'measureText' ? { width: 10 } : undefined)), set: (t, k, v) => { t[k] = v; return true; } });
  window.HTMLCanvasElement.prototype.getContext = () => c2d;
  window.HTMLElement.prototype.setPointerCapture = () => {};
  window.HTMLElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 500, right: 400, bottom: 500 });
  window.PointerEvent = class extends window.MouseEvent { constructor(type, init = {}) { super(type, init); this.pointerId = init.pointerId; this.pointerType = init.pointerType || 'mouse'; } };
  Object.defineProperties(window.HTMLElement.prototype, { clientWidth: { get: () => 400 }, clientHeight: { get: () => 500 } });
  let frameCb = null;
  window.requestAnimationFrame = (f) => { frameCb = f; return 1; };
  window.cancelAnimationFrame = () => {};
  const errors = [];
  window.addEventListener('error', (e) => errors.push(e.message));
  window.THREE = three ? ghost() : undefined;
  window.GL3 = three
    ? { load: () => Promise.resolve(), revive: (st, o) => o.build(), renderer: () => ghost(), stage: () => ghost() }
    : { load: () => Promise.reject(new Error('no gl')), revive() {} };
  const played = [];
  window.Snd = { bed: () => ({ set() {} }), play: (fn) => { played.push(1); fn(0, { at: () => ({}), burst() {}, mode() {}, sweep() {}, R: () => 1 }); } };
  window.UI = {};
  let now = 1000;
  window.performance.now = () => now;
  window.eval(readFileSync(join(root, 'static/games/pusher.js'), 'utf8'));
  const ui = window.UI.pusher, doc = window.document;
  ui.mount(doc.querySelector('main'), doc.querySelector('aside'));
  const $ = (id) => doc.getElementById(id);
  const acts = [];
  const ctx = { player: (pid) => ({ name: 'P', color: '#ff5a8a' }), el: (t, c, x) => { const e = doc.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; },
    act: (type, d) => { acts.push({ type, ...d }); return Promise.resolve(); }, quiet: () => {}, sfx() {}, buzz() {}, toast() {} };
  const frames = (n, step = 50) => { for (let i = 0; i < n; i++) { now += step; if (frameCb) { const f = frameCb; frameCb = null; f(now); } } };
  const seats = fx.views.start.pusher.seats;
  const show = (v, turn) => ui.render({ phase: 'playing', paused: false, turn, ...v }, ctx);

  show(fx.views.start, seats[0]);
  await new Promise((r) => setTimeout(r, 5));
  frames(5);
  // keys: 3 = deep, ↓ = standard; V toggles the camera
  const key = (code) => window.dispatchEvent(new window.KeyboardEvent('keydown', { code }));
  key('Digit3'); assert.equal($('ccStrength').querySelector('.on').dataset.strength, '2', '3 picks Deep');
  key('ArrowDown'); assert.equal($('ccStrength').querySelector('.on').dataset.strength, '1', '↓ steps down to Standard');
  key('KeyV'); assert.equal($('ccView').textContent, '🎥 Low');
  // a finger drags the aim relative to where it started
  const st = $('ccStage');
  st.dispatchEvent(new window.PointerEvent('pointerdown', { pointerId: 2, pointerType: 'touch', clientX: 50, clientY: 300, bubbles: true }));
  st.dispatchEvent(new window.PointerEvent('pointermove', { pointerId: 2, pointerType: 'touch', clientX: 160, clientY: 300, bubbles: true }));
  st.dispatchEvent(new window.PointerEvent('pointerup', { pointerId: 2, bubbles: true }));
  assert.ok(+$('ccAim').value > 30, 'relative drag moved the aim right: ' + $('ccAim').value);
  frames(3);
  // the drop's motion arrives before its state, and a stale packet after it (buffered, not overwritten)
  const pops = [];
  new window.MutationObserver(() => pops.push($('ccPop').textContent)).observe($('ccPop'), { childList: true, characterData: true, subtree: true });
  for (const d of fx.fast) ui.fast(d);
  ui.fast({ shot: 0, frames: [] });
  show(fx.views.shot, fx.turn0);
  for (let k = 0; k < 220; k++) { frames(1, 40); await Promise.resolve(); }     // the whole drop plays out
  assert.ok(fx.views.shot.pusher.shot.bonus, 'the fixture drop should ring a bell');
  assert.ok(pops.some((p) => p.includes('🔔')), 'the bell popup shows during the drop: ' + JSON.stringify(pops));
  ui.unmount();
  assert.deepEqual(errors, []);
}

(async () => {
  await session(true);
  await session(false);
  console.log('pusher ideas ui ok');
})().catch((e) => { console.error(e); process.exit(1); });
