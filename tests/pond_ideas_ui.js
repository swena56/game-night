// Frozen Pond feedback ideas #1078–#1097 on the page, in the 3D park (a three.js stand-in runs every line) and the flat one:
// countdown pings, a frozen hole, the depth switch, tap-vs-drag on the ice, a fight with a lunge creak, a missed strike
// called out locally, the char arriving, a landed fish, and a spectator following an angler.
// Run: node tests/pond_ideas_ui.js (needs the jsdom test dependency and python3).
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..');
const fx = JSON.parse(execFileSync('python3', ['-c', `
import json, sys
sys.path.insert(0, ${JSON.stringify(root)})
import server
r = server.Room("TEST")
ps = [r.add_player(n) for n in ("Ann", "Bo")]
r.switch_game("pond"); r.start(); g = r.game
out = {"count": g.view(ps[0])}
g.skew += 1.0 - g.T()
fish, g.schools = g.schools, []       # no bites while the scene is set up
for x, y in [(-6, 0), (0, -6), (6, 0)]:
    g.act(ps[0], {"type": "drill", "x": x, "y": y}); g.skew += 2.2
g.act(ps[0], {"type": "drill", "x": 0, "y": 6}); g.skew += 2.2
g.act(ps[0], {"type": "drop", "hole": 3}); g.act(ps[0], {"type": "depth", "depth": "deep"})
g.act(ps[1], {"type": "drill", "x": 0.5, "y": -2}); g.skew += 2.2
out["wait"] = g.view(ps[0])
ln = ps[0].g.line
ps[0].g.line = {"st": "bite", "h": ln["h"], "kind": "perch", "school": 0, "weight": 1.0, "at": round(g.T(), 3), "until": round(g.T() + 1, 3)}
out["bite"] = g.view(ps[0])
g.hook(ps[0], g.T())
out["fight"] = g.view(ps[0])
before = g.skew
g.skew += g.t_end + 0.5 - g.T()
ps[0].g.line["t0"] = g.t_end - 0.1
g.advance(g.T())
out["overtime"] = g.view(ps[0])
out["waiting"] = g.view(ps[1])
g.skew = before
ps[0].g.line = {"st": "retie", "h": 3, "until": g.T() + 1}
ps[0].g.last = {"what": "land", "kind": "perch", "id": 99}
out["landed"] = g.view(ps[0])
g.schools = fish
g.skew += next(s["t0"] for s in fish if s["kind"] == "char") - g.T() + 0.5
out["char"] = g.view(ps[0])
spec = r.add_player("Cy")
out["spec"] = g.view(spec)
print(json.dumps({"views": out, "ids": [p.id for p in ps]}))
`], { maxBuffer: 1 << 26 }).toString().split('\n').filter((l) => l.startsWith('{')).pop());

// (its properties live in their own store, so a function's built-in `length` or `name` never leaks through)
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
  const dom = new JSDOM('<main></main><aside></aside>', { runScripts: 'outside-only', url: 'http://pond.test/', pretendToBeVisual: true });
  const { window } = dom;
  const c2d = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => (k.startsWith('create') ? { addColorStop() {} } : k === 'measureText' ? { width: 10 } : undefined)), set: (t, k, v) => { t[k] = v; return true; } });
  window.HTMLCanvasElement.prototype.getContext = () => c2d;
  window.HTMLElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 500, right: 400, bottom: 500 });
  window.PointerEvent = class extends window.MouseEvent { constructor(type, init = {}) { super(type, init); this.pointerId = init.pointerId; } };
  Object.defineProperties(window.HTMLElement.prototype, { clientWidth: { get: () => 400 }, clientHeight: { get: () => 500 } });
  let frameCb = null;
  window.requestAnimationFrame = (f) => { frameCb = f; return 1; };
  window.cancelAnimationFrame = () => {};
  const errors = [];
  window.addEventListener('error', (e) => errors.push(e.message));
  window.THREE = ghost();
  window.Kit = { fit() {} };
  window.GL3 = three
    ? { load: () => Promise.resolve(), revive: (st, o) => { try { return o.build(); } catch (err) { console.error('BUILD', err.stack.split('\n').slice(0, 3).join(' / ')); throw err; } }, renderer: () => ghost(), stage: () => ghost(), tickShake() {}, shake() {} }
    : { load: () => Promise.reject(new Error('no gl')) };
  const played = [];
  window.Snd = { bed: () => ({ set() {} }), play: (fn) => { played.push(1); fn(0, { at: () => ({}), burst() {}, mode() {}, sweep() {}, R: () => 0 }); } };
  window.UI = {};
  let now = 1000;
  window.performance.now = () => now;
  window.eval(readFileSync(join(root, 'static/games/pond.js'), 'utf8'));
  const ui = window.UI.pond, doc = window.document;
  ui.mount(doc.querySelector('main'), doc.querySelector('aside'));
  const $ = (id) => doc.getElementById(id);
  const acts = [];
  const [me] = fx.ids;
  const ctx = { player: (pid) => ({ name: pid === me ? 'Ann' : 'Bo', color: pid === me ? '#ff5a8a' : '#5ac8ff' }),
    el: (t, c, x) => { const e = doc.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; },
    act: (type, d) => { acts.push({ type, ...d }); return Promise.resolve(); }, quiet: () => {}, sfx() {}, buzz() {}, toast() {} };
  const frames = (n, step = 50) => { for (let i = 0; i < n; i++) { now += step; if (frameCb) { const f = frameCb; frameCb = null; f(now); } } };
  const show = (v) => ui.render({ phase: 'playing', paused: false, ...v }, ctx);

  show(fx.views.count);
  await new Promise((r) => setTimeout(r, 5));          // the 3D park builds once the first state is in
  frames(25);
  show(fx.views.wait); frames(10);
  assert.equal($('fpDepth').textContent, '⬇ Deep', 'the depth switch shows the server depth');
  $('fpDepth').click();
  assert.ok(acts.some((a) => a.type === 'depth' && a.depth === 'shallow'), 'the depth switch cycles: ' + JSON.stringify(acts));
  // a drag on the ice turns the camera, it doesn't drill
  acts.length = 0;
  const st = $('fpStage');
  st.dispatchEvent(new window.PointerEvent('pointerdown', { pointerId: 3, clientX: 100, clientY: 200, bubbles: true }));
  st.dispatchEvent(new window.PointerEvent('pointermove', { pointerId: 3, clientX: 180, clientY: 205, bubbles: true }));
  st.dispatchEvent(new window.PointerEvent('pointerup', { pointerId: 3, clientX: 180, clientY: 205, bubbles: true }));
  if (three) assert.ok(!acts.some((a) => a.type === 'drill' || a.type === 'drop'), 'a drag must not drill: ' + JSON.stringify(acts));
  show(fx.views.bite); frames(3);
  now += 1500; frames(3);
  assert.match($('fpPop').textContent, /Too slow/, 'a missed strike is called out locally');
  show(fx.views.fight); frames(2);
  $('fpGo').dispatchEvent(new window.PointerEvent('pointerdown', { pointerId: 4, bubbles: true }));
  frames(60, 60);
  $('fpGo').dispatchEvent(new window.PointerEvent('pointerup', { pointerId: 4, bubbles: true }));
  show(fx.views.landed); frames(50, 50);
  show(fx.views.char); frames(5);
  assert.match($('fpPop').textContent, /GOLDEN CHAR/, 'the char arriving is called out');
  // a spectator follows an angler from the board
  show(fx.views.spec); frames(2);
  const rows = doc.querySelectorAll('button.fp-row');
  assert.ok(rows.length >= 2, 'spectators get buttons for the anglers');
  rows[0].click(); frames(5);
  assert.ok(doc.querySelector('.fp-row.focus'), 'the followed angler is marked');
  show(fx.views.overtime); frames(2);
  assert.match($('fpClock').textContent, /Overtime 8s/);
  assert.equal($('fpGo').disabled, false);
  assert.match($('fpGo').textContent, /reel/i);
  show(fx.views.waiting); frames(2);
  assert.match($('fpGo').textContent, /Lines up/);
  assert.ok($('fpGo').disabled && $('fpDepth').disabled && $('fpLure').disabled && $('fpDrill').hidden);
  acts.length = 0;
  for (const key of ['d', 'l', 'n', ' ']) window.dispatchEvent(new window.KeyboardEvent('keydown', { key }));
  assert.deepEqual(acts, [], 'finished anglers cannot send new actions');
  ui.unmount();
  assert.deepEqual(errors, []);
}

(async () => {
  await session(true);
  await session(false);
  console.log('pond ideas ui ok');
})().catch((e) => { console.error(e); process.exit(1); });
