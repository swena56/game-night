// How long the player waits, by situation (docs/ROADMAP.md, phase 4): walking, a crowded fight, stairs, a full backpack, a shop and a late autosave.
// Uses this machine's own graphics chip and the built bundle. Run it with nothing else busy, from the repo root:
//   CHROMIUM=... node tests/shattered_situations.js [walk,fight,stairs,bag,shop,save,shaders,levels,census]
// SPD_STATIC=dir (another build's static folder, to compare), SPD_QUALITY=low|medium|high, SPD_SECONDS=8, SPD_JSON=file, SPD_SOFT=1 (no graphics chip),
// SPD_COLD=1 (a first visit: no shaders kept from the last run), SPD_PROFILE=prefix (a .cpuprofile for each situation; Chrome's DevTools open it, with the maps in shattered-dungeon/sourcemaps).
// SPD_SIZE=571x1028 for a phone's page. For the census: SPD_FLOORS=1,3,6,13,21,crowd and SPD_PARTS=1 to name every part drawn.
// Idle frames are left out: the game draws 30 and then 15 a second on purpose when nothing moves.
const { chromium } = require('playwright-core');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { passTitle } = require('./shattered_title');

const STATIC = path.resolve(process.env.SPD_STATIC || path.join(__dirname, '../static'));
const QUALITY = process.env.SPD_QUALITY || 'medium';
const SECONDS = Number(process.env.SPD_SECONDS || 8);
const SIZE = (process.env.SPD_SIZE || '1280x800').split('x').map(Number);
const WANT = (process.argv[2] || 'walk,fight,stairs,bag,shop,save').split(',');
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const HTML = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/games/shattered.css">
<style>html,body{margin:0;width:100%;height:100%}#arena{width:100%;height:100%}</style><div id="arena"></div><script>window.UI={}</script><script type="module" src="/games/shattered.js"></script>`;

/** Runs in the page: small meters the situations share. */
function meters() {
  const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1) : null; };
  const e = () => window.__spdDebug.engine(), r = () => window.__spdDebug.renderer();
  const nap = (ms) => new Promise((res) => setTimeout(res, ms));
  let turns = null; // while frames are measured: what each key press took, and the page's redraw right after it
  const key = (k) => { const t = performance.now(); const at = document.activeElement ?? document.body; at.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); at.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })); if (turns) { const own = performance.now() - t; turns.push([own, 0]); const row = turns[turns.length - 1]; queueMicrotask(() => { row[1] = performance.now() - t - own; }); } };
  /** Frame intervals and the renderer's own share of each, while `drive` acts every frame. */
  const frames = async (seconds, drive) => {
    turns = [];
    const view = r(), own = view.frame, cpu = [], gaps = [];
    view.frame = function (now) { const t = performance.now(), n = view.frameStats.drawn; own.call(view, now); if (view.frameStats.drawn !== n) cpu.push(performance.now() - t); };
    const spent = await window.__threadTime(), had = view.getPerfStats().programs, start = performance.now(); let last = 0;
    try {
      await new Promise((res) => { const step = (now) => { if (last) gaps.push(now - last); last = now; view.poke(); drive(now - start); if (now - start > seconds * 1000) res(); else requestAnimationFrame(step); }; requestAnimationFrame(step); });
    } finally { delete view.frame; if (view.frame !== own) view.frame = own; }
    const st = view.getPerfStats(), used = await window.__threadTime();
    return { fps: +(1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)).toFixed(1), p50: q(gaps, 0.5), p95: q(gaps, 0.95), p99: q(gaps, 0.99), over50: gaps.filter((g) => g > 50).length, threadMs: +((used - spent) / Math.max(1, cpu.length)).toFixed(1), drawCpuP50: q(cpu, 0.5), drawCpuP95: q(cpu, 0.95), gpuMs: st.gpuMs === null ? null : +st.gpuMs.toFixed(1), calls: st.calls, newPrograms: st.programs - had, turnMs: q(turns.map((x) => x[0]), 0.5), turnP95: q(turns.map((x) => x[0]), 0.95), redrawMs: q(turns.map((x) => x[1]), 0.5), redrawP95: q(turns.map((x) => x[1]), 0.95) };
  };
  /** From `act` until `done` is true and a frame has been painted after it; and the longest single hold of the page on the way. */
  const until = async (act, done, limit = 8000) => {
    let hold = 0, tick = performance.now(), on = true;
    const ch = new MessageChannel(); ch.port1.onmessage = () => { const n = performance.now(); hold = Math.max(hold, n - tick); tick = n; if (on) ch.port2.postMessage(0); };
    ch.port2.postMessage(0);
    const t = performance.now(); act();
    while (!done() && performance.now() - t < limit) await new Promise((res) => requestAnimationFrame(res));
    const ok = Boolean(done());
    // a message sent in a frame arrives once that frame has been handed over, before the timers of whatever comes next
    await new Promise((res) => requestAnimationFrame(() => { const after = new MessageChannel(); after.port1.onmessage = res; after.port2.postMessage(0); }));
    const ms = performance.now() - t; await nap(150); on = false;
    return { ms: ok ? Math.round(ms) : null, longestHoldMs: Math.round(hold) };
  };
  /** What a player who has been at it for a few minutes has: the shaders prepared in quiet moments. */
  const warm = async () => { for (let k = 0; k < 240 && r().shaderWarmup && !r().shaderWarmup.done; k++) await nap(250); };
  window.meter = { q, e, r, nap, key, frames, until, warm };
}

const situations = {
  walk: (secs) => async (page) => page.evaluate(async (secs) => {
    const { e, r, nap, key, frames, warm } = window.meter, eng = e();
    eng.debugJumpFloor(6); eng.debugGodMode = true; eng.getFloor().enemies.length = 0; r().rig.recenter(true); await nap(2500); await warm();
    let at = 0;
    const from = eng.state.turn;
    const out = await frames(secs, (t) => { if (t - at > 160) { at = t; const go = eng.findAutoExploreTarget(), h = eng.state.hero, p = go && eng.planPathTo(go.x, go.y)[0]; eng.state.hero.hp = eng.state.hero.maxHp; if (p) { const k = { '0,-1': '8', '0,1': '2', '-1,0': '4', '1,0': '6', '-1,-1': '7', '1,-1': '9', '-1,1': '1', '1,1': '3' }[`${Math.sign(p.x - h.x)},${Math.sign(p.y - h.y)}`]; key(k); } } });
    return { ...out, steps: eng.state.turn - from };
  }, secs),
  fight: (secs) => async (page) => page.evaluate(async (secs) => {
    const { e, r, nap, key, frames, warm } = window.meter, eng = e();
    eng.debugJumpFloor(13); eng.debugGodMode = true; r().rig.recenter(true); await nap(2000);
    eng.state.hero.level = 30; // no experience, so no level-up window stops the fight
    const h = eng.state.hero, kinds = ['brute', 'skeleton', 'gaol_bulwark', 'prison_guard', 'spark_automaton', 'thief'];
    const fill = () => { const f = eng.getFloor(); let n = f.enemies.filter((x) => x.hp > 0 && Math.max(Math.abs(x.x - h.x), Math.abs(x.y - h.y)) <= 4).length; for (let ring = 1; ring <= 4 && n < 9; ring++) for (let dy = -ring; dy <= ring && n < 9; dy++) for (let dx = -ring; dx <= ring && n < 9; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === ring && eng.debugSpawnEnemyAt(kinds[n % kinds.length], h.x + dx, h.y + dy)) n++; for (const x of f.enemies) { x.aiState = 'hunting'; x.alerted = true; } return n; };
    await warm(); const foes = fill(); await nap(1500);
    let at = 0; const from = eng.state.turn;
    const out = await frames(secs, (t) => { if (t - at > 260) { at = t; eng.state.hero.hp = eng.state.hero.maxHp; const f = eng.getFloor(), near = f.enemies.find((x) => x.hp > 0 && !x.isAlly && Math.max(Math.abs(x.x - h.x), Math.abs(x.y - h.y)) === 1); if (f.enemies.length < 6) fill(); if (near) key({ '0,-1': '8', '0,1': '2', '-1,0': '4', '1,0': '6', '-1,-1': '7', '1,-1': '9', '-1,1': '1', '1,1': '3' }[`${near.x - h.x},${near.y - h.y}`]); else key('.'); } });
    return { ...out, foes, turns: eng.state.turn - from };
  }, secs),
  stairs: () => async (page) => page.evaluate(async () => {
    const { e, r, nap, key, until } = window.meter, eng = e(), out = [];
    for (const from of [1, 2, 3, 6, 7, 8, 5, 10]) { // the last two open a new region
      eng.debugJumpFloor(from); const f = eng.getFloor(); f.enemies.length = 0; f.bossDefeated = true;
      const i = f.tiles.findIndex((t) => t.type === 12 /* StairsDown */), at = { x: i % f.width, y: (i / f.width) | 0 };
      eng.state.hero.x = at.x; eng.state.hero.y = at.y; eng.state.hero.hp = eng.state.hero.maxHp; eng.debugResync(); r().rig.recenter(true); await nap(1300);
      document.querySelector('.descent-skip')?.click(); await nap(300);
      let drawn = -1;
      // there once the new floor has been drawn; behind a new region's choice window the renderer stops, so then once that shows
      const arrived = () => eng.state.currentDepth !== from && r().builtFloorSeed === eng.getFloor().seed;
      // the key press builds the new floor at once, so the next picture drawn is the first one of it
      const got = await until(() => { key('Enter'); if (arrived()) drawn = r().frameStats.drawn; }, () => { if (!arrived()) return false; if (drawn < 0) drawn = r().frameStats.drawn; return r().frameStats.drawn > drawn || Boolean(document.querySelector('.spd-modal-backdrop')); });
      out.push({ to: eng.state.currentDepth /* over 1000: a side path */, newRegion: from % 5 === 0, ...got });
      await nap(900);
      for (let k = 0; k < 6 && (document.querySelector('.descent-skip') || document.querySelector('.spd-modal-backdrop')); k++) { (document.querySelector('.descent-skip') ?? document.querySelector('.spd-boon-tile:not(:disabled)'))?.click() ?? key('Escape'); await nap(350); }
    }
    return out;
  }),
  // not a time: which kinds of surface still wait for their shader when they are first drawn (src/render/shaderWarmup.ts)
  shaders: () => async (page) => page.evaluate(async () => {
    const { e, r, nap, key, warm } = window.meter, eng = e(), gl = r().renderer, users = new Map(), late = [];
    const maps = ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap', 'envMap'], flags = ['transparent', 'vertexColors', 'flatShading'];
    const look = (o, m) => [o.type, o.isInstancedMesh && 'instanced', o.instanceColor && 'tinted', o.receiveShadow && 'shadowed', m.type, ...flags.filter((k) => m[k]), m.side && `side ${m.side}`, ...maps.filter((k) => m[k]), String(m.customProgramCacheKey()).replace(/\s+/g, ' ').slice(0, 40)].filter(Boolean).join(' ');
    const draw = gl.renderBufferDirect;
    gl.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
      draw.call(this, camera, scene, geometry, material, object, group);
      for (const p of gl.properties.get(material).programs?.values() ?? []) if (!users.has(p)) users.set(p, look(object, material));
    };
    const seen = new Set();
    const note = (where) => { for (const p of gl.info.programs) if (!seen.has(p)) { seen.add(p); if (where) late.push(`${where}: ${users.get(p) ?? p.type}`); } };
    await nap(6500); await warm(); note(''); // a slow computer needs longer for its preparations
    for (let d = 2; d <= 25; d++) { eng.debugJumpFloor(d); eng.debugGodMode = true; const f = eng.getFloor(); f.bossDefeated = true; for (const t of f.tiles) t.explored = t.visible = true; eng.events.emit({ type: 'state_updated' }); r().rig.recenter(true); await nap(650); note(`floor ${d}`); }
    eng.debugJumpFloor(13); eng.debugGodMode = true; const h = eng.state.hero; h.level = 30; await nap(800);
    const sides = [[1, 0, '6'], [0, 1, '2'], [-1, 0, '4'], [0, -1, '8'], [1, 1, '3'], [-1, -1, '7'], [1, -1, '9'], [-1, 1, '1']];
    for (const kind of ['brute', 'skeleton', 'necromancer', 'gnoll_shaman', 'spark_automaton', 'thief']) for (const [dx, dy] of sides) { try { if (!eng.getEnemyAt(h.x + dx, h.y + dy)) { eng.debugSpawnEnemy(kind, h.x + dx, h.y + dy); break; } } catch { /* another name in this build */ } }
    for (let k = 0; k < 24; k++) { h.hp = h.maxHp; const side = sides.find(([dx, dy]) => (eng.getEnemyAt(h.x + dx, h.y + dy)?.hp ?? 0) > 0); if (side) key(side[2]); await nap(250); note('fight'); }
    return { shaders: gl.info.programs.length, late };
  }),
  // Auto graphics changing its mind in play (REL-20): the longest hold of the page, and shaders first asked for by a picture
  levels: () => async (page) => page.evaluate(async () => {
    const { e, r, nap } = window.meter, eng = e(), view = r(), gl = view.renderer, out = [];
    // shaders that a picture had to ask for itself; those made ready in quiet moments don't count
    let first = 0; const draw = gl.renderBufferDirect;
    gl.renderBufferDirect = function (c, s, g, m, o, gr) { const was = gl.info.programs.length; draw.call(this, c, s, g, m, o, gr); first += Math.max(0, gl.info.programs.length - was); };
    eng.debugJumpFloor(6); eng.debugGodMode = true; view.rig.recenter(true); await nap(4000);
    for (const [from, quality, direction] of [['high', 'medium', 'down'], ['medium', 'low', 'down'], ['low', 'medium', 'up']]) {
      view.setGraphicsQuality(from, {}); view.setAutoQuality(true); await nap(6000);
      let hold = 0, tick = performance.now(), on = true; first = 0;
      const ch = new MessageChannel(); ch.port1.onmessage = () => { const n = performance.now(); hold = Math.max(hold, n - tick); tick = n; if (on) ch.port2.postMessage(0); }; ch.port2.postMessage(0);
      const t = performance.now(), change = { quality, from, fps: 30, direction };
      if (view.rehearse) view.rehearse(change, t); else view.setGraphicsQuality(quality, {});
      while (performance.now() - t < 25000 && view.gfxQuality !== quality) { view.poke(); await nap(30); }
      const changedAfter = Math.round(performance.now() - t);
      for (let k = 0; k < 40; k++) { view.poke(); await nap(50); }
      on = false;
      out.push({ to: quality, changedAfterMs: changedAfter, longestHoldMs: Math.round(hold), lateShaders: first });
    }
    return out;
  }),
  // not a time: what is drawn for one picture, by kind, how many objects have their place worked out for it, and the processor time it takes
  census: () => async (page) => page.evaluate(async ({ floors, parts }) => {
    const { e, r, nap, warm } = window.meter, eng = e(), view = r(), gl = view.renderer, out = [];
    eng.debugGodMode = true; await warm();
    const count = async () => {
      const kinds = {}, add = (k) => { kinds[k] = (kinds[k] ?? 0) + 1; }, props = new Map(), actors = new Map(), torches = new Set();
      for (const [key, p] of view.propMap) props.set(p.obj, `prop ${key.split(':')[0]}`);
      for (const [id, v] of view.enemyVisuals) actors.set(v.root, `foe ${eng.getFloor().enemies.find((x) => x.id === id)?.kind ?? '?'}`);
      actors.set(view.heroVisual.root, 'hero');
      for (const t of view.torchLights) for (const o of [t.stick, t.flame]) if (o) torches.add(o);
      const kindOf = (object) => {
        for (let o = object; o; o = o.parent) {
          if (torches.has(o) || o.userData.wallTorch) return 'wall torch';
          if (props.has(o)) return props.get(o);
          if (actors.has(o)) return actors.get(o);
          if (o.parent === view.scene) return `${Object.keys(view).find((k) => view[k] === o) ?? o.type}${object.isInstancedMesh ? ' instanced' : ''}`;
        }
        return 'other';
      };
      const draw = gl.renderBufferDirect, base = Object.getPrototypeOf(Object.getPrototypeOf(view.scene)), place = base.updateMatrix;
      let placed = 0, objects = 0;
      gl.renderBufferDirect = function (c, s, g, m, o, gr) { const kind = kindOf(o); add(kind); if (parts) add(`${kind}: ${o.parent?.name || o.parent?.type} > ${o.name || g.type} ${m.type.replace('Mesh', '').replace('Material', '')}${m.transparent ? ' clear' : ''} ${m.color?.getHexString() ?? ''} ${m.name}${m.map ? ' map' : ''}${m.normalMap ? ' relief' : ''}${o.isInstancedMesh ? ` x${o.count}` : ''}`); draw.call(this, c, s, g, m, o, gr); };
      base.updateMatrix = function () { placed++; place.call(this); };
      const own = performance.now();
      try { view.pacer.drawOnce(); view.frame(performance.now()); } finally { gl.renderBufferDirect = draw; base.updateMatrix = place; }
      const ms = +(performance.now() - own).toFixed(1);
      view.scene.traverse(() => objects++);
      const t = performance.now();
      for (let i = 0; i < 200; i++) view.scene.updateMatrixWorld();
      const placingMs = +((performance.now() - t) / 200).toFixed(3);
      // the processor's part alone: the same picture again and again, with nothing painted, so a slow or missing graphics chip has no say
      const ctx = gl.getContext(), paints = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'], times = [];
      for (const k of paints) ctx[k] = () => {};
      try {
        for (let i = 0, now = performance.now(); i < 400; i++) {
          view.pacer.drawOnce();
          const from = performance.now();
          view.frame(now += 17);
          if (i >= 100) times.push(performance.now() - from);
          if (i % 50 === 49) await nap(20);
        }
      } finally { for (const k of paints) delete ctx[k]; }
      times.sort((a, b) => a - b);
      const cpuMs = +times[150].toFixed(2);
      return { draws: Object.entries(kinds).reduce((a, [k, b]) => a + (k.includes(': ') ? 0 : b), 0), cpuMs, placed, placingMs, objects, ms, kinds: Object.fromEntries(Object.entries(kinds).sort((a, b) => b[1] - a[1])) };
    };
    for (const d of floors.filter(Number).map(Number)) {
      eng.debugJumpFloor(d); view.rig.recenter(true); await nap(1200);
      // as after a look round: every tile has been seen, and what is in view stays what the hero can see
      for (const t of eng.getFloor().tiles) t.explored = true;
      eng.events.emit({ type: 'state_updated' }); await nap(1200);
      out.push({ floor: d, ...(await count()) });
    }
    if (!floors.includes('crowd')) return out;
    // and a company of six round the hero
    eng.debugJumpFloor(6); await nap(1500);
    const h = eng.state.hero, kinds = ['skeleton', 'brute', 'thief', 'gaol_bulwark', 'prison_guard', 'spark_automaton'];
    let n = 0;
    for (let ring = 1; ring <= 4 && n < 6; ring++) for (let dy = -ring; dy <= ring && n < 6; dy++) for (let dx = -ring; dx <= ring && n < 6; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === ring && eng.debugSpawnEnemyAt(kinds[n], h.x + dx, h.y + dy)) n++;
    eng.events.emit({ type: 'state_updated' }); await nap(1500);
    out.push({ floor: 6, foes: n, ...(await count()) });
    return out;
  }, { floors: (process.env.SPD_FLOORS || '1,3,6,13,21,crowd').split(','), parts: Boolean(process.env.SPD_PARTS) }),
  bag: () => async (page) => page.evaluate(async () => {
    const { e, nap, key, until } = window.meter, eng = e(), h = eng.state.hero;
    const ids = ['mace', 'longsword', 'dagger', 'spear', 'greataxe', 'leather_armor', 'chain_mail', 'plate_armor', 'ring_might', 'ring_wealth', 'ring_haste', 'wand_frost', 'wand_fireblast', 'wand_lightning', 'cloak_of_shadows', 'holy_tome', 'potion_healing', 'potion_strength', 'potion_haste', 'scroll_upgrade', 'scroll_identify', 'scroll_teleport', 'smoke_bomb', 'throwing_knife', 'bomb', 'ration', 'mystery_meat'];
    for (const id of ids) try { eng.debugSpawnItem(id); } catch { /* another name in this build */ }
    eng.debugResync(); await nap(1200);
    const open = () => until(() => key('i'), () => { const m = document.querySelector('.spd-inv-modal'); return m && m.querySelectorAll('button').length > 5; });
    const shut = async () => { key('Escape'); await nap(700); };
    const first = await open(); await shut(); const second = await open(); await shut(); const third = await open(); await shut();
    return { items: h.inventory.length, first, second, third };
  }),
  shop: () => async (page) => page.evaluate(async () => {
    const { e, r, nap, key, until } = window.meter, eng = e();
    for (let d = 1; d <= 24; d++) {
      eng.debugJumpFloor(d); const f = eng.getFloor(), shop = f.rooms.find((x) => x.kind === 'shop'); if (!shop) continue;
      f.enemies.length = 0;
      const spot = f.tiles.findIndex((t, i) => t.type === 2 /* Floor */ && t.roomId === shop.id && !eng.getEnemyAt(i % f.width, (i / f.width) | 0));
      if (spot < 0) continue;
      eng.state.hero.x = spot % f.width; eng.state.hero.y = (spot / f.width) | 0; eng.debugResync(); r().rig.recenter(true); await nap(3000);
      if (!document.querySelector('[data-spd-shop]')) continue;
      const open = () => until(() => document.querySelector('[data-spd-shop]').click(), () => document.querySelector('.spd-shop-modal'));
      const shut = async () => { key('Escape'); await nap(700); };
      const first = await open(); await shut(); const second = await open(); await shut(); const third = await open(); await shut();
      return { floor: d, wares: f.shopItems.length, first, second, third };
    }
    return 'no merchant could be reached';
  }),
  save: () => async (page) => page.evaluate(async () => {
    const { e, r, q, nap, key } = window.meter, eng = e();
    eng.debugGodMode = true;
    for (let d = 1; d <= 25; d++) { eng.debugJumpFloor(d); for (const t of eng.getFloor().tiles) if (t.type !== 0) t.explored = true; eng.getFloor().enemies.length = Math.min(6, eng.getFloor().enemies.length); }
    eng.debugJumpFloor(24); eng.getFloor().enemies.length = 0; eng.debugResync(); await nap(6000);
    // every hold of the page after a step, split into what happens with a save in it and without
    const own = eng.exportSaveState, copies = []; let saves = 0;
    eng.exportSaveState = function (...a) { const t = performance.now(); const s = own.apply(eng, a); copies.push(performance.now() - t); saves++; return s; };
    const holds = [];
    for (let k = 0; k < 5; k++) {
      let hold = 0, tick = performance.now(), on = true; const before = saves;
      const ch = new MessageChannel(); ch.port1.onmessage = () => { const n = performance.now(); hold = Math.max(hold, n - tick); tick = n; if (on) ch.port2.postMessage(0); };
      key('.'); await nap(420); hold = 0; tick = performance.now(); ch.port2.postMessage(0);
      const t = performance.now(); while (saves === before && performance.now() - t < 6000) await nap(20);
      await nap(400); on = false; holds.push(hold); await nap(200);
    }
    delete eng.exportSaveState;
    return { floors: Object.keys(eng.state.floors).length, saves, copyP50: q(copies, 0.5), copyMax: q(copies, 1), holdP50: q(holds, 0.5), holdMax: q(holds, 1) };
  }),
};

(async () => {
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || '').split('?')[0]), file = path.join(STATIC, path.normalize(u));
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(HTML); }
    if (!file.startsWith(STATIC) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPE[path.extname(file)] || 'application/octet-stream' }); res.end(fs.readFileSync(file));
  });
  await new Promise((ok, no) => { server.once('error', no); server.listen(0, '127.0.0.1', ok); });
  const gpu = process.env.SPD_SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'];
  // Chrome keeps compiled shaders with the profile. A returning player has them, a first visit (SPD_COLD=1) doesn't.
  const profile = process.env.SPD_COLD ? fs.mkdtempSync(path.join(os.tmpdir(), 'torchworn-cold-')) : path.join(os.tmpdir(), 'torchworn-situations');
  const browser = await chromium.launchPersistentContext(profile, { executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--headless=new', '--no-sandbox', ...gpu], viewport: { width: SIZE[0], height: SIZE[1] }, deviceScaleFactor: 1 });
  const report = { bundle: (fs.readFileSync(path.join(STATIC, 'games/shattered.js'), 'utf8').match(/gameNightEntry-[\w-]+/) || ['?'])[0], quality: QUALITY };
  try {
    for (const name of WANT) {
      const began = Date.now();
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (x) => errors.push(x.message));
      // the page's own thread in processor time, which other programs on the computer can't inflate
      const cdp = await browser.newCDPSession(page);
      await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
      let profiling = false; // the first reading starts the profile and the second ends it, so setting up is left out
      await page.exposeFunction('__threadTime', async () => {
        const ms = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value * 1000;
        if (!process.env.SPD_PROFILE) return ms();
        if (profiling) { profiling = false; fs.writeFileSync(`${process.env.SPD_PROFILE}-${name}.cpuprofile`, JSON.stringify((await cdp.send('Profiler.stop')).profile)); return ms(); }
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 250 }); await cdp.send('Profiler.start'); profiling = true;
        return ms();
      });
      await page.addInitScript((q) => { localStorage.setItem('spd_tips_seen', '1'); localStorage.setItem('spd_prefs', JSON.stringify({ gfxQuality: q, autoQuality: false, gfxAuto: false, contextTips: false })); }, QUALITY);
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.waitForFunction(() => window.UI?.shattered);
      await page.evaluate((code) => {
        window.UI.shattered.mount(document.getElementById('arena'));
        window.UI.shattered.render({ code, gameNo: 1, phase: 'playing', me: { id: 'p1' }, shattered: { seed: 'PERF-1', difficulty: 'normal', progress: {} } }, { act: async () => ({}), quiet: async () => ({}), say() {} });
      }, `PERF-${name}`); // a slot of its own, so no situation resumes the run of another
      await page.waitForFunction(() => window.__spdDebug?.renderer() && document.querySelector('.spd-viewport canvas'), null, { timeout: 40000 });
      await passTitle(page);
      // whatever stands before the dungeon (it differs between the dev page and Game Night), until nothing has for a second
      for (let clear = 0, k = 0; clear < 4 && k < 80; k++) {
        const hit = await page.evaluate(() => { const b = document.querySelector('.descent-skip') ?? [...document.querySelectorAll('button')].find((x) => /^(Skip introduction|Descend without an offering|Skip)$/.test(x.textContent.trim())); b?.click(); return Boolean(b) || Boolean(document.querySelector('[data-testid="title-begin"],[data-testid="boon-draft"]')); });
        clear = hit ? 0 : clear + 1;
        await page.waitForTimeout(250);
      }
      await page.evaluate(meters);
      report.gpu ??= await page.evaluate(() => { const gl = window.__spdDebug.renderer().renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'unknown'; });
      try { report[name] = await situations[name](SECONDS)(page); } catch (x) { report[name] = { failed: x.message.split('\n')[0] }; }
      if (errors.length) report[name] = { ...report[name], pageErrors: errors.slice(0, 3) };
      console.log(`${((Date.now() - began) / 1000).toFixed(0)} s`, name, JSON.stringify(report[name]));
      await page.close();
    }
  } finally { await browser.close(); server.close(); if (process.env.SPD_COLD) fs.rmSync(profile, { recursive: true, force: true }); }
  console.log(JSON.stringify({ bundle: report.bundle, quality: report.quality, gpu: report.gpu }));
  if (process.env.SPD_JSON) fs.writeFileSync(process.env.SPD_JSON, JSON.stringify(report, null, 1));
})().catch((x) => { console.error(x); process.exit(1); });
