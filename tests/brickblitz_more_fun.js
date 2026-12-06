// Brick Blitz #2162 (20 ideas to make it more fun) in jsdom: power-ups, switches, boss weak points, portals, the net,
// the twin paddle, the bonus target, prank countdown + deflect, the layout/upgrade card and the co-op wall HUD.
//   NODE_PATH=tests/node_modules node tests/brickblitz_more_fun.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

const Z = JSON.parse(execFileSync('python3', ['-c', `
import sys, json, random
sys.path.insert(0, '.'); sys.path.insert(0, 'tests')
import server
from testkit import seasoned_players
seasoned_players()
r = server.Room('BBJ'); a = r.add_player('Ann'); b = r.add_player('Bo')
r.switch_game('brickblitz'); r.settings.update(mode='coop', mirror=True, start=3); r.rng = random.Random(5); r.start()
print(json.dumps({"view": r.view(a), "me": a.id}))
`], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').find((l) => l.startsWith('{')));

const dom = new JSDOM('<main></main><aside></aside>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, errs = [], acts = [], banners = [];
w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) });
w.UI = {}; w.Kit = { fit() {} }; w.GL3 = { load: () => Promise.reject(new Error('flat')) }; w.ResizeObserver = class { observe() {} disconnect() {} };
w.addEventListener('error', (e) => errs.push(String(e.error || e.message)));
w.eval(fs.readFileSync(path.join(__dirname, '../static/games/brickblitz.js'), 'utf8'));
const ui = w.UI.brickblitz, $ = (id) => w.document.getElementById(id);
const ctx = { el(tag, cls, text) { const e = w.document.createElement(tag); e.className = cls || ''; if (text != null) e.textContent = text; return e; }, sfx() {}, player: () => ({ name: 'P', color: '#fff' }), act: (t, d) => { acts.push({ t, ...d }); return Promise.resolve(); }, quiet() {} };
const view = Z.view; view.me = { id: Z.me }; view.brickblitz.startIn = 0;
(async () => {
  ui.mount(w.document.querySelector('main'), w.document.querySelector('aside'));
  ui.render(view, ctx);
  await new Promise((r) => setTimeout(r, 120));
  const F = ui._test.field(), T = ui._test;
  assert.equal(F.level, 3, 'starts at level 3');
  assert.ok(F.bricks.some((b) => b.shift), '#1 level 3 has a shifting row');
  assert.ok(F.bricks.some((b) => b.target), '#9 a bonus target');
  const left0 = F.left;
  assert.ok(F.bricks.filter((b) => b.target).every((b) => b.kind === 't') && left0 === F.bricks.filter((b) => !['s', 'w', 't'].includes(b.kind)).length, 'the target is not needed to clear');
  assert.ok(F.mirror, '#17 mirror twin on');
  // power-ups
  T.power('magnet'); T.power('pierce'); T.power('net');
  assert.equal(F.magnet, 1); assert.equal(F.pierce, 5); assert.equal(F.net, true);
  // the net saves a falling ball
  F.balls = [{ x: 4.6, y: 0.38, vx: 0, vy: -8, stuck: false }]; F.px = -3;
  T.step(0.01);
  assert.ok(F.balls[0].vy > 0 && !F.net, '#11 the net bounced it once');
  // magnet catch on the paddle
  F.balls = [{ x: F.px + 0.3, y: 1.4, vx: 0, vy: -8, stuck: false }];
  T.step(0.01);
  assert.ok(F.balls[0].stuck && F.balls[0].held != null && F.magnet === 0, '#2 the magnet caught it');
  // pierce breaks without bouncing
  const br = F.bricks.find((b) => b.kind === 'n' && b.alive && b.hp0 >= 2);
  if (br) { const before = F.pierce; T.hit(br, { x: br.x }); assert.ok(!br.alive && F.pierce === before - 1, '#3 piercing ball breaks a tough brick at once'); }
  // portals on level 3
  F.balls = [{ x: -3.2, y: 6.6, vx: 1, vy: 8, stuck: false }]; F.portalCool = 0;
  T.step(0.001);
  assert.ok(Math.abs(F.balls[0].x - 3.2) < 1 && Math.abs(F.balls[0].y - 9.6) < 1, '#12 the portal sent the ball to the other one');
  // boss core weak point + switch
  F.bricks.push({ kind: 'b', x: 0, y: 12, hp: 6, hp0: 6, alive: true, r: 0, c: 0, baseX: 0 });
  const boss = F.bricks.at(-1); F.pierce = 0;
  T.hit(boss, { x: 99 }); assert.equal(boss.hp, 5, '#15 an ordinary hit takes one');
  F.bricks.push({ kind: 'w', x: 1, y: 12, hp: Infinity, hp0: 1, alive: true, r: 0, c: 0, baseX: 1 });
  T.hit(F.bricks.at(-1), { x: 1 });
  assert.ok((F.fx.ghost || 0) > performance.now() / 1000, '#4 the switch turns the steel off');
  // pranks: a countdown, and a long chain deflects
  view.brickblitz.events = [{ id: 99, kind: 'fog', secs: 7, from: 'Bo' }];
  ui.render(view, ctx);
  assert.ok(!(F.fx.fog > 0), '#13 the prank waits for its countdown');
  F.chain = 6; F.balls = []; F.respawn = performance.now() / 1000 + 100;
  await new Promise((r) => setTimeout(r, 2300));
  T.step(0.001);
  assert.ok(!(F.fx.fog > performance.now() / 1000) && acts.some((a) => a.t === 'deflect'), '#14 a 6-chain deflected it');
  // HUD: co-op wall
  assert.ok(!$('bbCoop').hidden && /Shared wall/.test($('bbCoop').textContent), '#7 the co-op wall shows');
  assert.ok(view.brickblitz.levelsB?.length === 15, '#8 a second layout for every level');
  assert.deepEqual(errs, []);
  ui.unmount();
  console.log('brickblitz_more_fun: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
