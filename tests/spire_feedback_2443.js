// Spire Siege client fixes in jsdom: #2018 bounty tokens, #2019 junk waits during the upgrade choice,
// #2022 stacked power cells, #2023 down kicks, #2020/#2033 junk top-outs, #2443 flat default draws.
//   NODE_PATH=tests/node_modules node tests/spire_feedback_2443.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');
const Z = JSON.parse(execFileSync('python3', ['-c', `
import sys, json, random
sys.path.insert(0, '.')
import server
r = server.Room('SPK'); a = r.add_player('Ann'); b = r.add_player('Bo')
r.switch_game('spire'); r.start()
print(json.dumps({"view": r.view(a), "me": a.id}))
`], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').find((l) => l.startsWith('{')));
const dom = new JSDOM('<main></main><aside></aside>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, errs = [], acts = [];
w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) });
w.UI = {}; w.GL3 = { load: () => Promise.reject(new Error('flat')) }; w.ResizeObserver = class { observe() {} disconnect() {} };
w.Kit = { callout() {} }; w.buzz = () => {}; w.CSS = { escape: (s) => s };
w.addEventListener('error', (e) => errs.push(String(e.error || e.message)));
w.eval(fs.readFileSync(path.join(__dirname, '../static/games/spire.js'), 'utf8'));
const ui = w.UI.spire;
const ctx = { el(tag, cls, text) { const e = w.document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; }, sfx() {}, toast() {}, player: () => ({ name: 'P' }), act: (t, d) => { acts.push({ t, ...d }); return Promise.resolve(); }, quiet: (p) => p };
const v = Z.view; v.me = { id: Z.me }; v.spire.startIn = 0; v.code = 'K';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  assert.ok(v.spire.flat && !v.spire.powers, '#2443 a new room is a flat well without power cells');
  ui.mount(w.document.querySelector('main'), w.document.querySelector('aside'));
  ui.render(v, ctx);
  await wait(120);
  const st = ui._st(), F = ui._fn, H = v.spire.H, W = v.spire.W, BUF = v.spire.buffer;
  const clearGrid = () => { for (const row of st.grid) row.fill(null); st.dirty = true; };

  // #2023 a rotation that only fits one row down
  clearGrid();
  for (let x = 2; x <= 9; x++) if (x !== 5) st.grid[1][x] = 'j';
  st.piece = { kind: 'h', power: null }; st.cells = [[0, 0], [0, 1], [0, 2], [0, 3]]; st.x = 5; st.y = 1;
  F.rotate(1);
  assert.ok(st.cells.every(([, dy]) => dy === 0) && st.y === 0, '#2023 kicks down into the gap');

  // #2022 two shield cells in one ring give two shields
  clearGrid();
  for (let x = 4; x < W; x++) st.grid[0][x] = x === 5 || x === 8 ? '2' : 'h';
  st.piece = { kind: 'h', power: null }; st.cells = [[0, 0], [1, 0], [2, 0], [3, 0]]; st.x = 0; st.y = 0;
  const sh = st.shield;
  F.lock();
  assert.strictEqual(st.shield, sh + 2, '#2022 two shields');
  const clr = acts.filter((a) => a.t === 'clear').pop();
  assert.deepStrictEqual([...clr.powers], ['shield', 'shield'], '#2022 both reported to the server');
  assert.ok(st.upgradePending >= 1, 'the ring earns an upgrade');

  // #2019 junk waits while the upgrade choice is open
  st.shield = 0; ui.testJunk(1);
  const at0 = st.incoming[0].at;
  await wait(300);
  assert.ok(st.incoming.length === 1 && st.incoming[0].at > at0 + 150, '#2019 the junk timer paused');

  // #2018 a token awarded by the server shows up without a reload
  st.upgradePending = 0;
  v.spire.upgrade = { tokens: 2, focus: 0 };
  ui.render(v, ctx);
  assert.strictEqual(st.upgradePending, 2, '#2018 upgrade tokens sync from the server');
  st.upgradePending = 0;

  // #2033 junk pushing a block past row H tops out (not only past the buffer)
  clearGrid(); st.incoming = [];
  st.grid[H - 1][0] = 'h';
  st.piece = { kind: 'h', power: null }; st.cells = [[0, 0], [1, 0], [2, 0], [3, 0]]; st.x = 0; st.y = H + 2;
  F.addJunk(1, 3);
  assert.ok(st.dead, '#2033 junk over the top line knocks you out');
  assert.ok(acts.some((a) => a.t === 'topout'));

  // #2020 an active piece shoved out of the buffer: a top-out, not a TypeError later
  st.dead = false; clearGrid();
  st.piece = { kind: 'h', power: null }; st.cells = [[0, 0], [0, 1], [0, 2], [0, 3]]; st.x = 6; st.y = H + BUF - 4;
  st.lockAt = performance.now() + 5;
  F.addJunk(2, 3);
  assert.ok(st.dead, '#2020 piece pushed past the buffer tops out');
  await wait(60);
  assert.deepStrictEqual(errs, []);
  ui.unmount();
  console.log('spire_feedback_2443: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
