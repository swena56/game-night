// Spire Siege #2163 in jsdom: next-3 preview, wildcard, swap, junk gap marker, delay upgrade, surge warning,
// colour-blind palette, choose-a-target cards, the duel panel and the biggest-clear replay.
//   NODE_PATH=tests/node_modules node tests/spire_more_fun.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');
const Z = JSON.parse(execFileSync('python3', ['-c', `
import sys, json, random
sys.path.insert(0, '.')
import server
r = server.Room('SPJ'); a = r.add_player('Ann'); b = r.add_player('Bo'); c = r.add_player('Cy')
r.switch_game('spire'); r.settings.update(aim='choose', board='flat'); r.rng = random.Random(5); r.start()
print(json.dumps({"view": r.view(a), "me": a.id, "ids": [a.id, b.id, c.id]}))
`], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').find((l) => l.startsWith('{')));
const dom = new JSDOM('<main></main><aside></aside>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, errs = [], acts = [], toasts = [];
w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) });
w.UI = {}; w.GL3 = { load: () => Promise.reject(new Error('flat')) }; w.ResizeObserver = class { observe() {} disconnect() {} };
w.Kit = { callout() {} }; w.buzz = () => {}; w.CSS = { escape: (s) => s };
w.addEventListener('error', (e) => errs.push(String(e.error || e.message)));
w.eval(fs.readFileSync(path.join(__dirname, '../static/games/spire.js'), 'utf8'));
const ui = w.UI.spire, $ = (id) => w.document.getElementById(id);
const players = { [Z.ids[0]]: { name: 'Ann', color: '#f00' }, [Z.ids[1]]: { name: 'Bo', color: '#0f0' }, [Z.ids[2]]: { name: 'Cy', color: '#00f' } };
const ctx = { el(tag, cls, text) { const e = w.document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; }, sfx() {}, toast: (t) => toasts.push(t), player: (id) => players[id], act: (t, d) => { acts.push({ t, ...d }); return Promise.resolve(); }, quiet: (p) => p };
const v = Z.view; v.me = { id: Z.me }; v.spire.startIn = 0; v.code = 'X';
(async () => {
  ui.mount(w.document.querySelector('main'), w.document.querySelector('aside'));
  ui.render(v, ctx);
  await new Promise((r) => setTimeout(r, 150));
  assert.ok($('spNext1') && $('spNext2'), '#1 three next pieces');
  // choose a target by tapping a rival card
  const card = w.document.querySelector(`.rival[data-pid="${Z.ids[2]}"]`);
  assert.ok(card.classList.contains('pick'), '#5 rival cards are pickable'); card.click();
  assert.ok(acts.some((a) => a.t === 'target' && a.pid === Z.ids[2]));
  // junk with a marked gap, then the delay upgrade pushes it back
  ui.testJunk(2);
  const inc = ui.testState().inc;
  assert.ok(inc.length === 1 && Number.isInteger(inc[0].gap), '#6 the junk gap is decided on arrival');
  // surge: a warning first
  v.spire.events = [...(v.spire.events || []), { id: 9999, kind: 'surge', secs: 8, from: 'Bo' }];
  ui.render(v, ctx);
  assert.ok(toasts.some((t) => /hits in 1.5 s/.test(t)), '#11 the surge warns first');
  // colour-blind toggle
  $('spCb').click(); assert.ok($('spCb').classList.contains('on'), '#12 colour-blind palette on');
  $('spCb').click();
  // the upgrade box offers a delay and shows previews
  assert.ok(w.document.querySelector('[data-upgrade="delay"]'), '#16 delay upgrade offered');
  // the biggest clear replay after the game
  v.phase = 'over'; v.spire.best = { pid: Z.ids[1], name: 'Bo', rings: 2, combo: 1, size: 2, before: 'j'.repeat(11) + '.'.repeat(12 * 18 - 11), cells: [[11, 0]], kind: 'w' };
  v.spire.playing = false; ui.render(v, ctx);
  assert.ok(!$('spBest').hidden && /Biggest clear/.test($('spBest').textContent), '#14 biggest clear replay');
  // a watcher sees the closest duel
  v.phase = 'playing'; v.spire.best = null; ui.render(v, ctx);
  assert.ok(!$('spDuel').hidden, '#20 the duel view for someone out of the game');
  assert.deepEqual(errs, []);
  ui.unmount();
  console.log('spire_more_fun: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
