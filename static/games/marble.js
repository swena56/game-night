// 🌀 Marble Rush: your marble rolls here, in the browser (fixed 120 Hz physics on the course the server
// sent); the server keeps everyone's position for the ghosts and checks finish times. three.js board
// that tilts with your input (GL3), with a flat top-down canvas when WebGL isn't there.
UI.marble = (() => {
  const $ = (id) => document.getElementById(id);
  const R = 0.22, WALL = 0.06, WALL_H = 0.34, TILT = 0.24;  // marble radius, wall half-thickness/height, max tilt (rad)
  const ACC = 7.5, DRAG = 0.85, BOOST = 10, BOUNCE = 0.3, DT = 1 / 120;
  let S, ctx, gfx = null, raf = 0, last = 0, keys = new Set(), keyDown = null, keyUp = null, resizeObs = null;
  let st = null;            // this board's local race: course, marble, timers
  let input = { x: 0, z: 0 }, drag = null, tilt = null, view = { x: 0, z: 0 };
  let ghosts = {}, ghostPos = {}, pbGhost = null, ghostOn = true, splitRows = [], spotId = null;
  // ideas #938–#957: the follow camera, when the results countdown ends, when the tab went away
  let follow = false, nextAt = 0, hiddenAt = 0;
  try { follow = localStorage.getItem('marble.follow') === '1'; } catch { follow = false; }

  // ---------- course + physics
  function newRace(m) {
    const c = m.course;
    const rects = [], grid = Array.from({ length: c.w * c.h }, () => []);
    const seen = new Set();
    const add = (x0, z0, x1, z1) => {
      const k = `${x0},${z0},${x1},${z1}`; if (seen.has(k)) return; seen.add(k);
      const rc = { x0, z0, x1, z1 }; rects.push(rc);
      for (let r = Math.max(0, Math.floor(z0) - 1); r <= Math.min(c.h - 1, Math.floor(z1) + 1); r++)
        for (let q = Math.max(0, Math.floor(x0) - 1); q <= Math.min(c.w - 1, Math.floor(x1) + 1); q++) grid[r * c.w + q].push(rc);
    };
    for (let r = 0; r < c.h; r++) for (let q = 0; q < c.w; q++) {
      const b = c.walls[r * c.w + q];
      if (b & 1) add(q - WALL, r - WALL, q + 1 + WALL, r + WALL);
      if (b & 4) add(q - WALL, r + 1 - WALL, q + 1 + WALL, r + 1 + WALL);
      if (b & 8) add(q - WALL, r - WALL, q + WALL, r + 1 + WALL);
      if (b & 2) add(q + 1 - WALL, r - WALL, q + 1 + WALL, r + 1 + WALL);
    }
    for (const rl of c.rails || []) add(rl.x0, rl.z0, rl.x1, rl.z1);      // #2165.13 the bridge's safety rails
    const gates = (c.gates || []).map((gt) => { const horiz = gt.z0 === gt.z1; return { ...gt, rc: horiz ? { x0: gt.x0, z0: gt.z0 - WALL, x1: gt.x1, z1: gt.z1 + WALL } : { x0: gt.x0 - WALL, z0: gt.z0, x1: gt.x1 + WALL, z1: gt.z1 } }; });
    const sx = c.start[0] + 0.5, sz = c.start[1] + 0.5;
    // #97: gems you carry (carry) only count once banked at a flag or the goal (gems); perks from the last break
    const perks = m.perks || [];
    st = { key: raceKey(m), courseKey: courseKey(m), round: m.round, c, rects, grid, x: sx, z: sz, vx: 0, vz: 0, cp: 0, gems: new Set(), carry: new Set(), falls: 0,
      // #1694: a late joiner's clock starts from the race's own elapsed time, not from zero
      t0: performance.now() + (m.startIn || 0) * 1000 - (m.stage === 'race' ? Math.max(0, m.elapsed || 0) : 0) * 1000, done: m.done != null, fall: 0, acc: 0, sent: { at: 0, x: sx, z: sz },
      finishing: false, goSeen: false, trail: [], safe: { x: sx, z: sz },
      turbo: perks.includes('turbo') ? 1 : 0, shield: perks.includes('shield'), magnet: perks.includes('magnet'),
      samples: [], splits: [], sampleAt: 0, splitAt: 0, gates, secHit: false, clean: 0, greedBonus: 0, fast: 0 };
    pbGhost = loadGhost(st.courseKey); splitRows = [];
    if (st.done) { st.x = c.goal[0] + 0.5; st.z = c.goal[1] + 0.5; }
    ghostPos = {};
  }
  // All course features matter: e.g. bridge rails and moving obstacles change a run even when
  // the wall grid and checkpoints are identical. The version avoids matching older partial keys.
  const courseKey = (m) => `v2:${JSON.stringify(m.course)}`;
  const raceKey = (m) => `${m.round}:${courseKey(m)}`;
  const ghostStorageKey = (key) => `marble.ghost:${key}`;
  function loadGhost(key) {
    try { const g = JSON.parse(localStorage.getItem(ghostStorageKey(key))); return g?.ms > 0 && Array.isArray(g.pts) ? g : null; } catch { return null; }
  }
  // #952: keep the dozen most recently raced boards' ghosts; older ones are dropped
  const GHOST_MAX = 12, GHOST_INDEX = 'marble.ghostIndex';
  function touchGhost(key) {
    let idx = [];
    try { idx = JSON.parse(localStorage.getItem(GHOST_INDEX)) || []; } catch { idx = []; }
    idx = [key, ...idx.filter((k) => k !== key)];
    for (const k of idx.slice(GHOST_MAX)) try { localStorage.removeItem(ghostStorageKey(k)); } catch { /* gone */ }
    try { localStorage.setItem(GHOST_INDEX, JSON.stringify(idx.slice(0, GHOST_MAX))); } catch { /* full */ }
  }
  function saveGhost(run) {
    const old = loadGhost(run.courseKey);
    touchGhost(run.courseKey);
    if (old && (old.score ?? old.ms) <= run.myMs) return;
    try { localStorage.setItem(ghostStorageKey(run.courseKey), JSON.stringify({ ms: run.rawMs, score: run.myMs, splits: run.splits, pts: run.samples })); } catch {}
  }
  function ghostPosition(ms) {
    const pts = pbGhost?.pts;
    if (!ghostOn || !pts?.length || ms > pts[pts.length - 1][0]) return null;
    let lo = 0, hi = pts.length - 1;
    while (lo < hi - 1) { const mid = (lo + hi) >> 1; if (pts[mid][0] <= ms) lo = mid; else hi = mid; }
    const a = pts[lo], b = pts[hi], f = b[0] > a[0] ? clamp((ms - a[0]) / (b[0] - a[0]), 0, 1) : 0;
    return { x: a[1] + (b[1] - a[1]) * f, z: a[2] + (b[2] - a[2]) * f };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function respawn() {
    const c = st.c, f = st.cp ? c.flags[st.cp - 1] : c.start;
    st.x = f[0] + 0.5; st.z = f[1] + 0.5; st.vx = st.vz = 0; st.fall = 0;
    st.dropT = performance.now();   // #1681: the marble drops back in on the flag (see draw3d)
    if (st.done !== true) sendPos(true);   // #1693: rivals see the marble back on its flag straight away, not after a stall
  }

  // #2165.4 a timed gate is shut for the first half of each period (race time)
  const gateShut = (gt) => (((performance.now() - st.t0) / 1000 + gt.phase) % gt.period) < gt.period / 2;
  const inCell = (o, x, z) => Math.abs(x - o.x) < 0.5 && Math.abs(z - o.z) < 0.5;
  function step() {
    const c = st.c;
    // gravity along the tilt, a shove from any pad under the marble, rolling drag, a top speed
    let ax = input.x * ACC, az = input.z * ACC, drag = DRAG;
    for (const b of c.boosts) if (Math.abs(st.x - b.x) < 0.42 && Math.abs(st.z - b.z) < 0.42) {
      ax += b.dx * BOOST; az += b.dz * BOOST;
      // #1684: entering a boost pad gives a whoosh and a flash on the pad (at most one cue every 0.6 s)
      if (!b.on) { b.on = true; if (!st.boostAt || performance.now() - st.boostAt > 600) { sfx('whoosh'); st.boostAt = performance.now(); } b.flashAt = performance.now(); }
    } else if (b.on) b.on = false;
    // #2165: 🎢 the seesaw tips you off its edge (stay on the middle), 🌀 the turntable swings you round,
    // 🍯 sticky ground slows you, 🧲 the magnet strip pulls you toward one wall
    for (const o of c.seesaws || []) if (inCell(o, st.x, st.z)) { if (o.axis === 'x') ax += (st.x - o.x) * 16; else az += (st.z - o.z) * 16; }
    for (const o of c.spinners || []) { const dx = st.x - o.x, dz = st.z - o.z, d = Math.hypot(dx, dz); if (d < 0.48 && d > 0.02) { ax += -dz / d * 6 * o.spin; az += dx / d * 6 * o.spin; } }
    for (const o of c.sticky || []) if (inCell(o, st.x, st.z)) drag = DRAG * 4.5;
    for (const o of c.magnets || []) if (inCell(o, st.x, st.z)) { ax += o.dx * 9; az += o.dz * 9; }
    st.vx += ax * DT; st.vz += az * DT;
    const k = 1 - drag * DT; st.vx *= k; st.vz *= k;
    const sp = Math.hypot(st.vx, st.vz), max = (S.marble.maxSpeed || 7) - 0.3;
    if (sp > max) { st.vx *= max / sp; st.vz *= max / sp; }
    st.x += st.vx * DT; st.z += st.vz * DT;
    // walls: circle against the boxes in the 3×3 cells round the marble. #944: twice, so pushing out of one
    // wall into another (a corner) is settled within the same step instead of wedging
    let hit = 0;
    for (let pass = 0; pass < 2; pass++) {
    const cell = clamp(Math.floor(st.z), 0, c.h - 1) * c.w + clamp(Math.floor(st.x), 0, c.w - 1);
    for (const w of st.grid[cell]) {
      const qx = clamp(st.x, w.x0, w.x1), qz = clamp(st.z, w.z0, w.z1);
      let dx = st.x - qx, dz = st.z - qz, d = Math.hypot(dx, dz);
      if (d >= R) continue;
      if (d < 1e-6) {  // centre inside the box: push out the short way
        const o = [[w.x0 - st.x, 0], [w.x1 - st.x, 0], [0, w.z0 - st.z], [0, w.z1 - st.z]].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0];
        dx = -Math.sign(o[0]); dz = -Math.sign(o[1]); d = 0;
        st.x += o[0] - dx * R; st.z += o[1] - dz * R;
      } else { dx /= d; dz /= d; st.x = qx + dx * R; st.z = qz + dz * R; }
      const vn = st.vx * dx + st.vz * dz;
      if (vn < 0) { st.vx -= (1 + BOUNCE) * vn * dx; st.vz -= (1 + BOUNCE) * vn * dz; hit = Math.max(hit, -vn); }
    }
    }
    // the timed gate (when shut) and the 🟠 bumpers
    for (const gt of st.gates) {
      if (!gateShut(gt)) continue;
      const w = gt.rc, qx = clamp(st.x, w.x0, w.x1), qz = clamp(st.z, w.z0, w.z1), dx = st.x - qx, dz = st.z - qz, d = Math.hypot(dx, dz);
      if (d < R && d > 1e-6) { const nx = dx / d, nz = dz / d; st.x = qx + nx * R; st.z = qz + nz * R; const vn = st.vx * nx + st.vz * nz; if (vn < 0) { st.vx -= 2 * vn * nx; st.vz -= 2 * vn * nz; hit = Math.max(hit, -vn); } }
    }
    for (const b of c.bumpers || []) {
      const dx = st.x - b.x, dz = st.z - b.z, d = Math.hypot(dx, dz);
      if (d < R + b.r && d > 1e-6) { const nx = dx / d, nz = dz / d; st.x = b.x + nx * (R + b.r); st.z = b.z + nz * (R + b.r); const vn = st.vx * nx + st.vz * nz, out = Math.max(3.5, -vn * 1.6); st.vx += (out - vn) * nx; st.vz += (out - vn) * nz; sfx('pop'); buzz(20); }
    }
    st.x = clamp(st.x, R, c.w - R); st.z = clamp(st.z, R, c.h - R);
    // #1682: a gentle scrape gives a soft knock, scaled by speed; a hard hit also buzzes the pad
    if (hit > 0.6) sfx('rail', Math.min(1, hit / 3));
    if (hit > 2.2) buzz(15);
    if (hit > 0.4) st.secHit = true;          // #2165.15 a wall touched in this section
    // #2165.18 braking: coming fast at a guarded corner
    const spd = Math.hypot(st.vx, st.vz);
    if (spd > 3.3 && c.holes.some((h) => h.r < 0.2 && Math.hypot(st.x - h.x, st.z - h.z) < 1.1 && (h.x - st.x) * st.vx + (h.z - st.z) * st.vz > 0) && performance.now() - (st.brakeTip || 0) > 4000) { st.brakeTip = performance.now(); toast('🛑 Brake! Tilt back before the corner'); }
    // holes, flags, gems, goal
    let near = false;
    const graced = st.grace && performance.now() < st.grace;
    for (const h of c.holes) {
      const d = Math.hypot(st.x - h.x, st.z - h.z);
      if (d < h.r && !graced) return fallIn(h);
      if (d < h.r + 0.45) near = true;
    }
    if (!near) { st.safe.x = st.x; st.safe.z = st.z; }  // where a 🛡️ shield puts you back
    c.flags.forEach((f, i) => {
      if (st.cp <= i && Math.floor(st.x) === f[0] && Math.floor(st.z) === f[1]) {
        st.cp = i + 1;
        if (!st.secHit) { st.clean++; toast('✨ Clean section: −0.5 s'); }
        st.secHit = false;
        st.splits[i] = Math.max(0, Math.round(performance.now() - st.t0));
        splitRows = [...st.splits]; renderSplits(); sfx('tag');
        const n = bank();
        if (n) queuePulse(f, n);   // #1680
        toast(n ? `🚩 Flag ${i + 1} · 💎×${n} safe!` : `🚩 Flag ${i + 1}`);
      }
    });
    const reach = st.magnet ? 1.05 : 0.36;
    c.gems.forEach((g, i) => {
      const d = Math.hypot(st.x - g.x, st.z - g.z);
      // #945: the magnet's longer reach doesn't pull a gem through a wall
      if (!st.gems.has(i) && !st.carry.has(i) && d < reach && (d < 0.36 || clearLine(st.x, st.z, g.x, g.z))) {
        st.carry.add(i); sfx('pickup'); buzz(20); toast(`💎 Carrying ${st.carry.size}: reach a 🚩 or the goal to keep it`);
        updateHud();
      }
    });
    if (Math.hypot(st.x - (c.goal[0] + 0.5), st.z - (c.goal[1] + 0.5)) < 0.3) finish();
  }

  function clearLine(x0, z0, x1, z1) {
    const c = st.c;
    for (let k = 1; k < 8; k++) {
      const x = x0 + (x1 - x0) * k / 8, z = z0 + (z1 - z0) * k / 8;
      const cell = clamp(Math.floor(z), 0, c.h - 1) * c.w + clamp(Math.floor(x), 0, c.w - 1);
      if (st.grid[cell].some((w) => x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1)) return false;
    }
    return true;
  }

  // #1680: banking gems at a flag: a pink ring spreads over the flag and sparks fly out (≈0.7 s, drawn in draw3d)
  function queuePulse(f, n) {
    if (!gfx || !st) return;
    const { T, board } = gfx, grp = new T.Group();
    grp.position.set(f[0] + 0.5 - st.c.w / 2, 0, f[1] + 0.5 - st.c.h / 2);
    const ring = new T.Mesh(new T.TorusGeometry(R * 0.6, 0.06, 6, 32), new T.MeshBasicMaterial({ color: 0xff5fb8, transparent: true, opacity: 0.9, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; grp.add(ring);
    const sparkMat = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 1, depthWrite: false });
    const sparks = Array.from({ length: Math.min(12, 4 + n * 2) }, (_, i) => { const sp = new T.Mesh(new T.SphereGeometry(R * 0.12, 8, 6), sparkMat); grp.add(sp); return { sp, a: (i / 12) * Math.PI * 2 + (i % 3) * 0.2 }; });
    board.add(grp); (gfx.pulses ||= []).push({ grp, ring, sparks, sparkMat, t0: performance.now() });
  }

  // carried gems become yours at a flag or the goal
  function bank() {
    const n = st.carry.size; for (const i of st.carry) st.gems.add(i); st.carry.clear();
    // #2165.11 greedy gems: n banked together are worth n(n+1)/2 seconds
    if (S?.marble?.greed && n > 1) { const extra = (n * (n + 1) / 2 - n) * (S.marble.gemBonus || 1000); st.greedBonus += extra; toast(`💎×${n} banked together: −${(n * (n + 1) / 2)} s!`); }
    updateHud(); return n;
  }

  function fallIn(h) {
    if (st.shield) {  // 🛡️ the first fall: back to the last safe spot, gems and all
      st.shield = false; st.x = st.safe.x; st.z = st.safe.z; st.vx = st.vz = 0;
      // #946: a second of grace (no hole can take you), and the bubble bursts
      st.grace = performance.now() + 1000; st.shieldBroke = performance.now();
      sfx('rail'); buzz(30); toast('🛡️ Shield! Saved from the hole'); updateHud();
      return;
    }
    st.fall = performance.now(); st.holeX = h.x; st.holeZ = h.z; st.falls++;
    const lim = S?.marble?.falls || 0;
    if (lim && st.falls > lim) { st.done = true; toast('🎯 Out of falls: this board is over for you'); }
    st.vx = st.vz = 0;
    sfx('drop'); buzz([30, 40, 30]);
    if (gfx) GL3.shake(gfx.camera, 0.25);
    const lost = st.carry.size; st.carry.clear();  // carried gems roll back to their spots
    toast((st.cp ? `🕳️ Back to flag ${st.cp}` : '🕳️ Back to the start') + (lost ? ` · 💎×${lost} dropped` : ''));
    updateHud();
    if (S.marble.playing) ctx.quiet(ctx.act('fall', { r: st.round }));
  }

  // ⚡ turbo: one big shove the way you're tilting (or rolling)
  // #1686: Turbo throws a cyan arc out ahead of the marble along the way it's pushed (≈0.5 s, drawn in draw3d)
  function shockwave(ux, uz) {
    if (!gfx || !st) return;
    const { T, board } = gfx;
    const arc = new T.Mesh(new T.TorusGeometry(R * 1.4, 0.05, 6, 28, Math.PI), new T.MeshBasicMaterial({ color: 0x5ff4ff, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }));
    arc.rotation.x = -Math.PI / 2;               // lie flat; the arc now faces -z
    const grp = new T.Group(); grp.rotation.order = 'YXZ';
    grp.rotation.y = Math.atan2(-ux, -uz);        // turn the arc to face the push
    grp.position.set(st.x - st.c.w / 2, 0.06, st.z - st.c.h / 2); grp.add(arc);
    board.add(grp); (gfx.shocks ||= []).push({ grp, arc, t0: performance.now() });
  }

  function useTurbo() {
    if (!st || !st.turbo || st.done || st.fall || !S?.marble?.playing || performance.now() < st.t0) return;
    let dx = input.x, dz = input.z, n = Math.hypot(dx, dz);
    if (n < 0.2) { dx = st.vx; dz = st.vz; n = Math.hypot(dx, dz); }
    if (n < 1e-3) return ctx.toast('Tilt a way first, then ⚡');
    st.turbo--; st.vx += (dx / n) * 5; st.vz += (dz / n) * 5;
    shockwave(dx / n, dz / n);   // #1686
    sfx('whoosh'); buzz(40); toast('⚡ Turbo!'); updateHud();
  }

  function finish() {
    if (st.finishing || st.done) return;
    st.finishing = true; st.done = true;
    bank();
    if (!st.secHit) st.clean++;
    const ms = Math.round(performance.now() - st.t0), gems = st.gems.size;
    st.rawMs = ms;
    st.myMs = Math.max(0, ms - gems * (S.marble.gemBonus || 1000) - st.clean * (S.marble.cleanBonus || 500) - st.greedBonus);
    dailyLog(st.myMs);
    st.samples.push([ms, +st.x.toFixed(3), +st.z.toFixed(3)]);
    splitRows = [...st.splits]; renderSplits();
    sfx('fanfare'); buzz([40, 30, 80]);
    if (!st.falls) try { localStorage.setItem('marble.clean', String((+localStorage.getItem('marble.clean') || 0) + 1)); } catch {}
    sendPos(true);
    const run = st;
    ctx.act('finish', { r: run.round, ms, gems, clean: run.clean, bonus: Math.round(run.greedBonus) }).then(() => {
      saveGhost(run);
      if (st?.courseKey === run.courseKey) {
        pbGhost = loadGhost(run.courseKey);
        renderSplits();
      }
    }).catch((e) => ctx.toast(e?.message || 'Finish not counted.'));
    updateHud();
  }

  function sendPos(force) {
    const now = performance.now();
    if (!S.marble.playing || (!force && now - st.sent.at < 200)) return;
    if (!force && Math.abs(st.x - st.sent.x) + Math.abs(st.z - st.sent.z) < 0.04) return;
    st.sent = { at: now, x: st.x, z: st.z };
    ctx.quiet(ctx.act('pos', { r: st.round, x: +st.x.toFixed(3), z: +st.z.toFixed(3), cp: st.cp }));
  }

  // ---------- input: drag (a virtual stick anywhere on the board), keys, or the phone's own tilt
  function readInput(dt) {
    let tx = 0, tz = 0;
    if (tilt?.on && tilt.have) { tx = tilt.x; tz = tilt.z; }
    if (drag) { tx = drag.x; tz = drag.z; }
    const kx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0), kz = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0);
    if (kx || kz) { tx = kx; tz = kz; }
    const n = Math.hypot(tx, tz); if (n > 1) { tx /= n; tz /= n; }
    // a quick ease so keys don't snap the board
    const a = 1 - Math.exp(-dt * 14);
    input.x += (tx - input.x) * a; input.z += (tz - input.z) * a;
  }

  function onOrient(e) {
    if (!tilt?.on || e.beta == null || e.gamma == null) return;
    let b = e.beta, g = e.gamma;
    const ang = (screen.orientation?.angle ?? window.orientation ?? 0) | 0;
    if (ang === 90) [b, g] = [-g, b]; else if (ang === -90 || ang === 270) [b, g] = [g, -b]; else if (ang === 180) [b, g] = [-b, -g];
    if (!tilt.base) tilt.base = { b, g };
    const dz = (v) => (Math.abs(v) < 2 ? 0 : v - Math.sign(v) * 2);
    tilt.x = clamp(dz(g - tilt.base.g) / 18, -1, 1); tilt.z = clamp(dz(b - tilt.base.b) / 18, -1, 1); tilt.have = true;
  }
  async function toggleTilt() {
    if (tilt?.on) { tilt.on = false; removeEventListener('deviceorientation', onOrient); setTiltBtn(); return; }
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
        if (await DeviceOrientationEvent.requestPermission() !== 'granted') return ctx.toast('Tilt needs motion access — drag instead.');
      }
    } catch { return ctx.toast('Tilt isn\'t available here — drag instead.'); }
    tilt = { on: true, base: null, x: 0, z: 0, have: false };
    addEventListener('deviceorientation', onOrient);
    setTimeout(() => { if (tilt?.on && !tilt.have) ctx?.toast('No tilt sensor found — drag instead.'); }, 1500);
    ctx.toast('📱 Tilt on: hold your phone how it feels level, then tip it.');
    setTiltBtn();
  }
  function setTiltBtn() {
    const b = $('mbTilt'); if (!b) return;
    b.textContent = tilt?.on ? '📱 Tilt on · tap to re-level' : '📱 Use tilt';
    b.classList.toggle('on', !!tilt?.on);
  }

  // ---------- three.js scene
  function initThree() {
    const T = window.THREE, stage = $('mbStage');
    const renderer = GL3.renderer({ antialias: true }, { onLost: () => {
      if (!gfx || gfx.renderer !== renderer) return;
      gfx.stg?.dispose(); renderer.dispose(); renderer.domElement.remove(); gfx = null;
      if (stage.isConnected) { initThree(); build(); resize(); }
    } });
    if (!renderer) return;
    stage.prepend(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(42, 1, 0.1, 400);
    const stg = GL3.stage(renderer, scene, { exposure: 1.05, hemi: [0xdfe8ff, 0x3a2a1a, 0.7],
      key: { i: 0.95, pos: [-5, 14, 7], area: 9, far: 40, map: 1024 },
      sky: { top: 0x1b2a5c, horizon: 0x6a8fd6, bottom: 0x2c3f78 } });
    const board = new T.Group(); scene.add(board);
    const marbleMat = new T.MeshStandardMaterial({ color: 0xe8eef8, metalness: stg.low ? 0.25 : 0.85, roughness: stg.low ? 0.35 : 0.12 });
    const marble = new T.Mesh(new T.SphereGeometry(R, 32, 24), marbleMat); marble.castShadow = true;
    // a swirl band so you can see it roll
    const band = new T.Mesh(new T.TorusGeometry(R * 0.995, 0.03, 8, 40), new T.MeshStandardMaterial({ color: 0x7c5cff, emissive: 0x2a1477, roughness: 0.3 }));
    marble.add(band);
    board.add(marble);
    // #941: what the marble carries: a 🛡️ bubble, a 🧲 ring round it, a ⚡ glow beneath while turbo is ready
    const bubble = new T.Mesh(new T.SphereGeometry(R * 1.45, 24, 16), new T.MeshStandardMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.2, depthWrite: false }));
    const ring = new T.Mesh(new T.TorusGeometry(R * 1.7, 0.018, 6, 40), new T.MeshBasicMaterial({ color: 0xff5fb8, transparent: true, opacity: 0.8 }));
    ring.rotation.x = Math.PI / 2;
    const glow = new T.Mesh(new T.RingGeometry(R * 0.6, R * 1.25, 28), new T.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide }));
    glow.rotation.x = -Math.PI / 2;
    board.add(bubble, ring, glow);
    gfx = { T, renderer, scene, camera, board, marble, stg, parts: null, ghosts: {}, built: null, fx: { bubble, ring, glow } };
    if (st) build();
    resize();
  }

  function disposeGroup(g) {
    g.traverse((m) => { m.geometry?.dispose(); if (m.material) [].concat(m.material).forEach((x) => { x.map?.dispose(); x.dispose(); }); });
  }

  // the board for the current course: plank, floor, walls, holes, pads, flags, gems, start and goal
  function build() {
    if (!gfx || !st || gfx.built === st.key) return;
    const { T, board } = gfx, c = st.c;
    if (gfx.parts) { board.remove(gfx.parts); disposeGroup(gfx.parts); }
    for (const id in gfx.ghosts) { board.remove(gfx.ghosts[id]); disposeGroup(gfx.ghosts[id]); }
    gfx.ghosts = {};
    const parts = new T.Group(); parts.position.set(-c.w / 2, 0, -c.h / 2); board.add(parts);
    gfx.marble.position.set(st.x - c.w / 2, R, st.z - c.h / 2);
    const wood = woodTexture(T);
    const plank = new T.Mesh(new T.BoxGeometry(c.w + 0.7, 0.5, c.h + 0.7), new T.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.8, map: wood }));
    plank.position.set(c.w / 2, -0.28, c.h / 2); plank.receiveShadow = true; parts.add(plank);
    // #938: the floor is a slab with real openings: holes and the goal cup are wells you can see into
    const SLAB = 0.4, shape = new T.Shape();
    shape.moveTo(0, 0); shape.lineTo(c.w, 0); shape.lineTo(c.w, -c.h); shape.lineTo(0, -c.h); shape.closePath();
    const wells = [...c.holes.map((h) => [h.x, h.z, h.r + 0.02]), [c.goal[0] + 0.5, c.goal[1] + 0.5, 0.3]];
    for (const [x, z, r] of wells) { const hp = new T.Path(); hp.absarc(x, -z, r, 0, Math.PI * 2, true); shape.holes.push(hp); }
    const slabGeo = new T.ExtrudeGeometry(shape, { depth: SLAB, bevelEnabled: false, curveSegments: 20 });
    const uv = slabGeo.attributes.uv, pos = slabGeo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / c.w, 1 + pos.getY(i) / c.h);
    const wellMat = new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.9 });
    const floor = new T.Mesh(slabGeo, [new T.MeshStandardMaterial({ color: 0xf0dcb4, roughness: 0.9, map: floorTexture(T, c) }), wellMat]);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.02 - SLAB, 0); floor.receiveShadow = true; parts.add(floor);
    plank.position.y = -0.02 - SLAB - 0.25;
    const wallGeo = new T.BoxGeometry(1, WALL_H, 1);
    const walls = new T.InstancedMesh(wallGeo, new T.MeshStandardMaterial({ color: 0x9b6a3f, roughness: 0.6, map: wood }), st.rects.length);
    const d = new T.Object3D();
    st.rects.forEach((w, i) => {
      d.position.set((w.x0 + w.x1) / 2, WALL_H / 2 - 0.02, (w.z0 + w.z1) / 2); d.scale.set(w.x1 - w.x0, 1, w.z1 - w.z0); d.updateMatrix();
      walls.setMatrixAt(i, d.matrix);
    });
    walls.castShadow = true; walls.receiveShadow = true; parts.add(walls);
    // #1687: raised caps where wall runs meet (no sharp seams), and a dark rim around the outside of the plank
    const capMat = new T.MeshStandardMaterial({ color: 0x9b6a3f, roughness: 0.6, map: wood });
    const capGeo = new T.CylinderGeometry(WALL, WALL, WALL_H, 10);
    const corners = new Set();
    for (const w of st.rects) for (const [x, z] of [[w.x0, w.z0], [w.x1, w.z0], [w.x0, w.z1], [w.x1, w.z1]]) corners.add(`${x},${z}`);
    for (const k of corners) { const [x, z] = k.split(',').map(Number); const cap = new T.Mesh(capGeo, capMat); cap.position.set(x, WALL_H / 2 - 0.02, z); cap.castShadow = true; parts.add(cap); }
    const rimMatOut = new T.MeshStandardMaterial({ color: 0x4a2f19, roughness: 0.5, map: wood });
    const RW = 0.1, PW = c.w + 0.7, PH = c.h + 0.7, pcx = c.w / 2, pcz = c.h / 2, ry = -0.42 + 0.03;
    for (const [w, h, x, z] of [[PW, RW, pcx, pcz - PH / 2 + RW / 2], [PW, RW, pcx, pcz + PH / 2 - RW / 2], [RW, PH, pcx - PW / 2 + RW / 2, pcz], [RW, PH, pcx + PW / 2 - RW / 2, pcz]]) {
      const rail = new T.Mesh(new T.BoxGeometry(w, 0.06, h), rimMatOut); rail.position.set(x, ry, z); rail.receiveShadow = true; parts.add(rail);
    }
    const flat = (geo, mat, x, z, y = 0) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); parts.add(m); return m; };
    const holeMat = new T.MeshBasicMaterial({ color: 0x050308 }), rimMat = new T.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.5 });
    for (const h of c.holes) {
      flat(new T.CircleGeometry(h.r + 0.02, 28), holeMat, h.x, h.z, -0.41);       // the bottom of the well
      flat(new T.RingGeometry(h.r + 0.02, h.r + 0.06, 28), rimMat, h.x, h.z, 0.006);
    }
    const start = flat(new T.CircleGeometry(0.36, 32), new T.MeshStandardMaterial({ color: 0x3ad17a, emissive: 0x0f5c2c, roughness: 0.5 }), c.start[0] + 0.5, c.start[1] + 0.5, 0.004);
    start.receiveShadow = true;
    flat(new T.CircleGeometry(0.3, 32), new T.MeshStandardMaterial({ color: 0x8a6a1a, emissive: 0x3a2800, roughness: 0.4 }), c.goal[0] + 0.5, c.goal[1] + 0.5, -0.3);   // the cup's floor
    const goalRing = new T.Mesh(new T.TorusGeometry(0.34, 0.05, 10, 40), new T.MeshStandardMaterial({ color: 0xffc94a, emissive: 0x7a4a00, metalness: 0.6, roughness: 0.25 }));
    goalRing.rotation.x = -Math.PI / 2; goalRing.position.set(c.goal[0] + 0.5, 0.05, c.goal[1] + 0.5); parts.add(goalRing);
    const beam = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 2.2, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }));
    beam.position.set(c.goal[0] + 0.5, 1.1, c.goal[1] + 0.5); parts.add(beam);
    const arrowShape = new T.Shape(); arrowShape.moveTo(-0.16, -0.3); arrowShape.lineTo(0.16, -0.3); arrowShape.lineTo(0.16, 0.02); arrowShape.lineTo(0.32, 0.02);
    arrowShape.lineTo(0, 0.34); arrowShape.lineTo(-0.32, 0.02); arrowShape.lineTo(-0.16, 0.02); arrowShape.lineTo(-0.16, -0.3);
    const boostMats = [];
    for (const b of c.boosts) {
      const pad = flat(new T.PlaneGeometry(0.82, 0.82), new T.MeshStandardMaterial({ color: 0x0f6f8f, emissive: 0x0a3f55, roughness: 0.4 }), b.x, b.z, 0.003);
      const mat = new T.MeshBasicMaterial({ color: 0x8ff3ff, transparent: true, opacity: 0.9 }); boostMats.push(mat);
      const arrow = new T.Mesh(new T.ShapeGeometry(arrowShape), mat);
      arrow.rotation.x = -Math.PI / 2; arrow.rotation.z = Math.atan2(-b.dx, -b.dz);  // the arrow points the way the pad shoves
      arrow.position.set(b.x, 0.008, b.z); parts.add(arrow); void pad;
    }
    const flags = c.flags.map((f) => {
      const g = new T.Group(); g.position.set(f[0] + 0.78, 0, f[1] + 0.22);
      const pole = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.7, 6), new T.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.5 }));
      pole.position.y = 0.35; pole.castShadow = true; g.add(pole);
      const cloth = new T.Mesh(new T.PlaneGeometry(0.3, 0.2), new T.MeshStandardMaterial({ color: 0xe5484d, side: T.DoubleSide, emissive: 0x3a0505 }));
      cloth.position.set(0.15, 0.58, 0); g.add(cloth); parts.add(g);
      return cloth;
    });
    const gemGeo = new T.OctahedronGeometry(0.17);
    const gems = c.gems.map((gm) => {
      const m = new T.Mesh(gemGeo, new T.MeshStandardMaterial({ color: 0xff5fb8, emissive: 0x8a1458, metalness: 0.3, roughness: 0.15 }));
      m.position.set(gm.x, 0.3, gm.z); m.castShadow = true; parts.add(m); return m;
    });
    // #2165 the set pieces in 3D
    const zone = (o, col, y = 0.004) => { const m = flat(new T.PlaneGeometry(0.96, 0.96), new T.MeshStandardMaterial({ color: col, roughness: 0.6, transparent: true, opacity: 0.75 }), o.x, o.z, y); return m; };
    const seesaws = (c.seesaws || []).map((o) => { const m = new T.Mesh(new T.BoxGeometry(0.96, 0.04, 0.96), new T.MeshStandardMaterial({ color: 0xf0a04b, roughness: 0.5 })); m.position.set(o.x, 0.01, o.z); parts.add(m); m.userData = o; return m; });
    const spinners = (c.spinners || []).map((o) => { const m = new T.Mesh(new T.CylinderGeometry(0.47, 0.47, 0.03, 32), new T.MeshStandardMaterial({ color: 0x7c5cff, roughness: 0.4, map: null })); m.position.set(o.x, 0.012, o.z); parts.add(m); const bar = new T.Mesh(new T.BoxGeometry(0.8, 0.02, 0.06), new T.MeshBasicMaterial({ color: 0xffffff })); bar.position.y = 0.02; m.add(bar); m.userData = o; return m; });
    for (const o of c.sticky || []) zone(o, 0x9acd32);
    for (const o of c.magnets || []) { zone(o, 0xff7a7a); const a = new T.Mesh(new T.ConeGeometry(0.12, 0.3, 10), new T.MeshBasicMaterial({ color: 0xff3a3a })); a.rotation.set(Math.PI / 2, 0, Math.atan2(-o.dx, o.dz)); a.position.set(o.x + o.dx * 0.2, 0.06, o.z + o.dz * 0.2); parts.add(a); }
    for (const o of c.bridges || []) zone(o, 0xc8a06a, 0.006);
    for (const b of c.bumpers || []) { const m = new T.Mesh(new T.CylinderGeometry(b.r, b.r, 0.28, 20), new T.MeshStandardMaterial({ color: 0xff8a2a, emissive: 0x7a2a00, roughness: 0.3 })); m.position.set(b.x, 0.14, b.z); m.castShadow = true; parts.add(m); }
    for (const rl of c.rails || []) { const m = new T.Mesh(new T.BoxGeometry(rl.x1 - rl.x0, 0.12, rl.z1 - rl.z0), new T.MeshStandardMaterial({ color: 0xd8d8e0, metalness: 0.6, roughness: 0.3 })); m.position.set((rl.x0 + rl.x1) / 2, 0.08, (rl.z0 + rl.z1) / 2); parts.add(m); }
    const gates = st.gates.map((gt) => { const w = gt.rc, m = new T.Mesh(new T.BoxGeometry(w.x1 - w.x0, WALL_H, w.z1 - w.z0), new T.MeshStandardMaterial({ color: 0xdd2233, emissive: 0x440008, roughness: 0.4 })); m.position.set((w.x0 + w.x1) / 2, WALL_H / 2, (w.z0 + w.z1) / 2); parts.add(m); return m; });
    const vArrow = new T.Mesh(new T.ConeGeometry(0.07, 0.3, 10), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.85 })); vArrow.visible = false; board.add(vArrow);
    gfx.extra = { seesaws, spinners, gates, vArrow };
    gfx.parts = parts; gfx.flags = flags; gfx.gems = gems; gfx.boostMats = boostMats; gfx.beam = beam; gfx.goalRing = goalRing;
    // #939: the key light's shadow box covers the whole board, however big
    const sc = gfx.stg.key?.shadow?.camera;
    if (sc) { const half = Math.max(c.w, c.h) / 2 + 1.2; sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.far = Math.max(sc.far, 30 + half * 2); sc.updateProjectionMatrix(); }
    gfx.built = st.key;
    gfx.stg.relight?.();
    resize();
  }

  function woodTexture(T) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d'); if (!g) return null;
    g.fillStyle = '#c99a66'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(${90 + (i * 37) % 40},${50 + (i * 13) % 30},20,${0.08 + ((i * 7) % 10) / 80})`;
      g.lineWidth = 1 + (i % 3); g.beginPath(); const y = (i * 53) % 128;
      g.moveTo(0, y); g.bezierCurveTo(40, y + 6, 80, y - 6, 128, y + 2); g.stroke();
    }
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
  }
  function floorTexture(T, c) {
    const px = 48, cv = document.createElement('canvas'); cv.width = c.w * px; cv.height = c.h * px;
    const g = cv.getContext('2d'); if (!g) return null;
    for (let r = 0; r < c.h; r++) for (let q = 0; q < c.w; q++) {
      g.fillStyle = (q + r) % 2 ? '#f3e2bf' : '#ead4a8'; g.fillRect(q * px, r * px, px, px);
    }
    // the dotted line of the quick route, faint: a hint, not a map
    g.strokeStyle = 'rgba(160,110,60,0.18)'; g.lineWidth = 3; g.setLineDash([4, 8]); g.beginPath();
    c.path.forEach((p, i) => { const x = (p[0] + 0.5) * px, y = (p[1] + 0.5) * px; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.stroke();
    forkMarks(g, c, px);
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
  }
  // #97: the 🔥 shortcut tinted warm, the 🌿 way round tinted green, a sign on each where they split
  function forkMarks(g, c, px, ox = 0, oz = 0) {
    const f = c.fork; if (!f) return;
    g.setLineDash([]);
    const tint = (cells, col) => { g.fillStyle = col; for (const [q, r] of cells.slice(1, -1)) g.fillRect(ox + q * px, oz + r * px, px, px); };
    tint(f.short, 'rgba(255,90,40,0.16)'); tint(f.long, 'rgba(60,200,110,0.14)');
    // #942: drawn signs (a flame, a leaf): crisp on any texture size and the same on every device
    const flame = (x, y, s) => {
      g.fillStyle = '#ff6a2a'; g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.9, y - s * 0.2, x + s * 0.7, y + s * 0.8, x, y + s * 0.8);
      g.bezierCurveTo(x - s * 0.7, y + s * 0.8, x - s * 0.9, y - s * 0.1, x - s * 0.2, y - s * 0.4); g.quadraticCurveTo(x - s * 0.1, y - s * 0.75, x, y - s); g.fill();
      g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(x, y + s * 0.35, s * 0.32, s * 0.42, 0, 0, Math.PI * 2); g.fill();
    };
    const leaf = (x, y, s) => {
      g.fillStyle = '#3aa35a'; g.beginPath(); g.moveTo(x - s * 0.8, y + s * 0.6); g.quadraticCurveTo(x - s * 0.8, y - s * 0.9, x + s * 0.8, y - s * 0.7);
      g.quadraticCurveTo(x + s * 0.7, y + s * 0.8, x - s * 0.8, y + s * 0.6); g.fill();
      g.strokeStyle = '#1f6b37'; g.lineWidth = Math.max(1, s * 0.12); g.beginPath(); g.moveTo(x - s * 0.7, y + s * 0.5); g.lineTo(x + s * 0.5, y - s * 0.5); g.stroke();
    };
    const sign = (cell, fn) => { if (cell) fn(ox + (cell[0] + 0.5) * px, oz + (cell[1] + 0.5) * px, px * 0.28); };
    sign(f.short[1], flame); sign(f.long[1], leaf);
  }

  // #1678: a rival's ghost is a group: the marble rolls (its child turns with its travel) and a nameplate floats above
  function ghostMesh(id) {
    const { T, board } = gfx;
    const col = ctx.player(id)?.color ?? '#fff';
    const m = new T.Group();
    const ball = new T.Mesh(new T.SphereGeometry(R * 0.92, 20, 14), new T.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.45, roughness: 0.3, emissive: col, emissiveIntensity: 0.25, depthWrite: false }));
    ball.userData.ball = true; m.add(ball);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    const g = cv.getContext('2d');
    if (g) { g.font = 'bold 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.75)'; const nm = String(ctx.player(id)?.name ?? '?').slice(0, 12); g.strokeText(nm, 128, 34); g.fillStyle = col; g.fillText(nm, 128, 34); }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const tag = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    tag.scale.set(R * 7, R * 1.75, 1); tag.position.y = R * 2.6; m.add(tag);
    board.add(m); gfx.ghosts[id] = m; return m;
  }

  function draw3d(now, dt) {
    const { T, renderer, scene, camera, board, marble } = gfx, c = st.c;
    build();
    // the board leans with your input (on top of a gentle settle when it's idle)
    const lean = motionOK() ? 1 : 0.4;
    view.x += (input.x - view.x) * Math.min(1, dt * 10); view.z += (input.z - view.z) * Math.min(1, dt * 10);
    board.rotation.z = -view.x * TILT * lean; board.rotation.x = view.z * TILT * lean;
    let y = R;
    if (st.fall) {  // sinking into the hole
      const k = Math.min(1, (now - st.fall) / 600);
      y = R - k * 0.6; marble.position.x += (st.holeX - c.w / 2 - marble.position.x) * 0.2; marble.position.z += (st.holeZ - c.h / 2 - marble.position.z) * 0.2;
    } else {
      // #1681: back on the flag it drops in from a little above and settles with a small bounce
      const since = st.dropT ? (now - st.dropT) / 1000 : 9;
      if (since < 0.5) { const k = since / 0.5; y = R + 0.58 * (1 - k) * (1 - k) + 0.05 * Math.sin(k * Math.PI * 2) * (1 - k); }
      const px = st.x - c.w / 2, pz = st.z - c.h / 2;
      const ddx = px - marble.position.x, ddz = pz - marble.position.z;
      marble.position.set(px, y, pz);
      // roll: rotate about the axis across the direction of travel
      const dist = Math.hypot(ddx, ddz);
      if (dist > 1e-5 && dist < 1) {
        const axis = new T.Vector3(ddz, 0, -ddx).normalize();
        marble.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis, dist / R));
      }
    }
    if (st.fall) marble.position.y = y;
    marble.visible = !spectating();
    {
      const { bubble, ring, glow } = gfx.fx, mp = marble.position, broke = st.shieldBroke ? (now - st.shieldBroke) / 400 : 9;
      bubble.visible = marble.visible && (st.shield || broke < 1);
      bubble.position.copy(mp);
      bubble.scale.setScalar(broke < 1 ? 1 + broke * 0.8 : 1 + 0.04 * Math.sin(now / 250));
      bubble.material.opacity = broke < 1 ? 0.35 * (1 - broke) : 0.22;
      ring.visible = marble.visible && st.magnet && !st.fall; ring.position.set(mp.x, R * 0.6, mp.z); ring.rotation.z = now / 300;
      glow.visible = marble.visible && st.turbo > 0 && !st.fall; glow.position.set(mp.x, 0.01, mp.z); glow.material.opacity = 0.35 + 0.25 * Math.sin(now / 180);
      if (st.grace && now < st.grace) marble.visible = Math.floor(now / 90) % 2 === 0;   // #946 the grace blinks
    }
    const local = ghostPosition(Math.max(0, now - st.t0));
    if (local) {
      let m = gfx.ghosts.pb;
      if (!m) {
        m = new T.Mesh(new T.SphereGeometry(R * 0.88, 18, 12), new T.MeshBasicMaterial({ color: 0x8ff3ff, transparent: true, opacity: 0.62, depthWrite: false }));
        board.add(m); gfx.ghosts.pb = m;
      }
      m.position.set(local.x - c.w / 2, R * 0.9, local.z - c.h / 2); m.visible = !spectating();
    } else if (gfx.ghosts.pb) gfx.ghosts.pb.visible = false;
    // ghosts: ease toward their last reported spot
    for (const [id, gh] of Object.entries(ghosts)) {
      if (id === S.me.id && !spectating()) continue;
      const m = gfx.ghosts[id] || ghostMesh(id);
      const p = ghostPos[id] || (ghostPos[id] = { x: gh.x, z: gh.z });
      const a = 1 - Math.exp(-dt * 6);
      const dx = (gh.x - p.x) * a, dz = (gh.z - p.z) * a;
      p.x += dx; p.z += dz;
      m.position.set(p.x - c.w / 2, R * 0.92, p.z - c.h / 2); m.visible = !gh.out;
      m.scale.setScalar(spotId === id ? 1.35 + 0.1 * Math.sin(now / 150) : 1);   // #1697: the spotlighted rival swells
      // rolling: turn the ball about the axis across its travel (a step of d is d / R of a turn)
      const ball = m.children[0]; if (ball) { ball.rotation.x += dz / R; ball.rotation.z -= dx / R; }
    }
    // little life: spinning gems, waving flags, pulsing pads and the goal beam
    const t = now / 1000;
    // #1685: the hole nearest the marble gets an amber rim that pulses and ticks as you get close (brake!)
    {
      let near = null, gap = 9;
      for (const h of c.holes) { const d = Math.hypot(st.x - h.x, st.z - h.z) - h.r; if (d < gap) { gap = d; near = h; } }
      if (!gfx.warnRing) { gfx.warnRing = new T.Mesh(new T.TorusGeometry(1, 0.05, 6, 40), new T.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0, depthWrite: false })); gfx.warnRing.rotation.x = -Math.PI / 2; board.add(gfx.warnRing); }
      const k = near && !st.fall && gap < 0.45 ? 1 - gap / 0.45 : 0;
      gfx.warnRing.visible = k > 0;
      if (k > 0) {
        gfx.warnRing.position.set(near.x - c.w / 2, 0.07, near.z - c.h / 2);
        gfx.warnRing.scale.setScalar(near.r + 0.03);
        gfx.warnRing.material.opacity = Math.min(0.95, k * (0.55 + 0.4 * Math.sin(now / 90)));
        if (k > 0.35 && (!st.warnAt || now - st.warnAt > 420)) { st.warnAt = now; sfx('tick'); }
      }
    }
    // #1686: Turbo shockwaves expand and fade
    if (gfx.shocks?.length) gfx.shocks = gfx.shocks.filter((sk) => {
      const k = (now - sk.t0) / 500;
      if (k >= 1) { board.remove(sk.grp); disposeGroup(sk.grp); return false; }
      sk.arc.scale.setScalar(1 + k * 2.4); sk.arc.material.opacity = 0.9 * (1 - k);
      return true;
    });
    // #1680: the flag pulses (ring + sparks) for a short while after gems are banked
    if (gfx.pulses?.length) gfx.pulses = gfx.pulses.filter((pu) => {
      const k = (now - pu.t0) / 700;
      if (k >= 1) { board.remove(pu.grp); disposeGroup(pu.grp); pu.ring.material.dispose(); pu.sparkMat.dispose(); return false; }
      pu.ring.scale.setScalar(1 + k * 2.2); pu.ring.material.opacity = 0.9 * (1 - k);
      pu.sparks.forEach(({ sp, a }) => { const d = 0.2 + k * 1.6; sp.position.set(Math.cos(a) * d, R * 0.6 + Math.sin(k * Math.PI) * 0.6, Math.sin(a) * d); });
      pu.sparkMat.opacity = 1 - k;
      return true;
    });
    // #1679: gems you're carrying orbit your marble in 3D until a flag or the goal banks them (a fall drops them)
    if (!gfx.orbit) { gfx.orbit = Array.from({ length: 6 }, () => { const o = new T.Mesh(new T.OctahedronGeometry(R * 0.28), new T.MeshStandardMaterial({ color: 0xff5fb8, emissive: 0x66104a, roughness: 0.3 })); o.visible = false; board.add(o); return o; }); }
    const carried = st.carry.size && !st.fall ? Math.min(6, st.carry.size) : 0;
    gfx.orbit.forEach((o, i) => { o.visible = i < carried; if (o.visible) { const ang = t * 2.2 + (i / carried) * Math.PI * 2; o.position.set(marble.position.x + Math.cos(ang) * R * 1.7, R * 1.6 + Math.sin(t * 3 + i) * R * 0.2, marble.position.z + Math.sin(ang) * R * 1.7); o.rotation.y = t * 3 + i; } });
    gfx.gems?.forEach((m, i) => { m.visible = !st.gems.has(i) && !st.carry.has(i); m.rotation.y = t * 2 + i; m.position.y = 0.3 + Math.sin(t * 3 + i) * 0.05; });
    gfx.flags?.forEach((f, i) => { f.rotation.y = Math.sin(t * 4 + i) * 0.35; f.material.color.setHex(st.cp > i ? 0x3ad17a : 0xe5484d); });
    // #1684: a pad flashes bright for a moment as the marble enters it
    gfx.boostMats?.forEach((m, i) => { const fa = c.boosts[i]?.flashAt, fl = fa ? Math.max(0, 1 - (now - fa) / 400) : 0; m.opacity = Math.min(1, 0.55 + 0.4 * Math.abs(Math.sin(t * 5)) + 0.45 * fl); });
    if (gfx.extra) {
      for (const m of gfx.extra.seesaws) { const o = m.userData, on = inCell(o, st.x, st.z); const off = on ? (o.axis === 'x' ? st.x - o.x : st.z - o.z) : 0; if (o.axis === 'x') m.rotation.z = -off * 0.3; else m.rotation.x = off * 0.3; }
      for (const m of gfx.extra.spinners) m.rotation.y -= dt * 2.5 * m.userData.spin;
      gfx.extra.gates.forEach((m, i) => { const shut = gateShut(st.gates[i]); m.scale.y += ((shut ? 1 : 0.05) - m.scale.y) * Math.min(1, dt * 12); m.position.y = WALL_H / 2 * m.scale.y; });
      const va = gfx.extra.vArrow, spd = Math.hypot(st.vx, st.vz);
      va.visible = spd > 3.5 && !st.fall && !spectating();
      if (va.visible) { va.position.set(st.x - c.w / 2 + st.vx * 0.09, R * 2.2, st.z - c.h / 2 + st.vz * 0.09); va.rotation.set(Math.PI / 2, 0, Math.atan2(-st.vx, st.vz)); va.material.color.setHex(spd > 5 ? 0xff5a3a : 0xffd23f); }
    }
    if (gfx.beam) gfx.beam.material.opacity = 0.1 + 0.08 * Math.sin(t * 3);
    if (gfx.goalRing) gfx.goalRing.rotation.z = t;
    if (follow && !spectating()) {
      // #940: close in over my marble (the board's tilt included), easing along behind it
      const span = 6, vf = (camera.fov * Math.PI) / 180, dist = Math.max(span / 2 / Math.tan(vf / 2), span / 2 / (Math.tan(vf / 2) * camera.aspect));
      const wp = marble.getWorldPosition(new T.Vector3());
      const want = new T.Vector3(wp.x, dist * 0.95, wp.z + dist * 0.34), k = 1 - Math.exp(-dt * 4);
      camera.position.lerp(want, k);
      gfx.look = gfx.look ? gfx.look.lerp(wp, k) : wp.clone();
      camera.lookAt(gfx.look);
    }
    GL3.tickShake(camera, dt);
    gfx.stg.follow(camera);
    renderer.render(scene, camera);
    if (camera.userData.shake && !follow) placeCamera();
  }

  function placeCamera() {
    if (!gfx || !st) return;
    const { camera, renderer } = gfx, c = st.c;
    const el = renderer.domElement, w = el.clientWidth || 1, h = el.clientHeight || 1, asp = w / h;
    camera.aspect = asp;
    // fit the board: far enough back that its width fits the view on a narrow phone
    const span = Math.max(c.w, c.h) + 1.4, vf = (camera.fov * Math.PI) / 180;
    const fitH = span / 2 / Math.tan(vf / 2), fitW = span / 2 / (Math.tan(vf / 2) * asp);
    const dist = Math.max(fitH, fitW) * 1.05;
    camera.position.set(0, dist * 0.95, dist * 0.34);
    camera.lookAt(0, 0, 0.15 * span / 2);
    camera.updateProjectionMatrix();
  }

  function resize() {
    const stage = $('mbStage'); if (!stage) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (gfx && w && h) { gfx.renderer.setSize(w, h, false); placeCamera(); }
    const cv = $('mbFallback');
    if (cv && w && h) { const dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; }
  }

  // ---------- flat top-down fallback
  function draw2d() {
    const cv = $('mbFallback'); const g = cv?.getContext?.('2d'); if (!g || !st) return;
    const c = st.c, W = cv.width, H = cv.height, s = Math.min(W / (c.w + 0.6), H / (c.h + 0.6));
    const ox = (W - c.w * s) / 2, oz = (H - c.h * s) / 2, X = (x) => ox + x * s, Z = (z) => oz + z * s;
    g.fillStyle = '#5a3a20'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f0dcb4'; g.fillRect(X(0), Z(0), c.w * s, c.h * s);
    forkMarks(g, c, s, ox, oz);
    const disc = (x, z, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Z(z), r * s, 0, 7); g.fill(); };
    disc(c.start[0] + 0.5, c.start[1] + 0.5, 0.36, '#3ad17a');
    disc(c.goal[0] + 0.5, c.goal[1] + 0.5, 0.34, '#ffc94a'); disc(c.goal[0] + 0.5, c.goal[1] + 0.5, 0.26, '#111');
    for (const b of c.boosts) { g.fillStyle = '#0f6f8f'; g.fillRect(X(b.x - 0.4), Z(b.z - 0.4), 0.8 * s, 0.8 * s); g.fillStyle = '#8ff3ff'; g.font = `${0.6 * s}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.dx > 0 ? '▶' : b.dx < 0 ? '◀' : b.dz > 0 ? '▼' : '▲', X(b.x), Z(b.z)); }
    // #2165 the set pieces, flat
    const tile = (o, col) => { g.fillStyle = col; g.fillRect(X(o.x - 0.5), Z(o.z - 0.5), s, s); };
    for (const o of c.seesaws || []) { tile(o, '#f0a04b88'); g.strokeStyle = '#a05a10'; g.lineWidth = 2; g.beginPath(); if (o.axis === 'x') { g.moveTo(X(o.x), Z(o.z - 0.45)); g.lineTo(X(o.x), Z(o.z + 0.45)); } else { g.moveTo(X(o.x - 0.45), Z(o.z)); g.lineTo(X(o.x + 0.45), Z(o.z)); } g.stroke(); }
    for (const o of c.spinners || []) { g.save(); g.translate(X(o.x), Z(o.z)); g.rotate(performance.now() / 400 * o.spin); g.fillStyle = '#7c5cff55'; g.beginPath(); g.arc(0, 0, 0.47 * s, 0, 7); g.fill(); g.strokeStyle = '#7c5cff'; g.beginPath(); g.moveTo(-0.4 * s, 0); g.lineTo(0.4 * s, 0); g.stroke(); g.restore(); }
    for (const o of c.sticky || []) tile(o, '#9acd3288');
    for (const o of c.magnets || []) { tile(o, '#ff5a5a44'); g.fillStyle = '#ff5a5a'; g.font = `${0.45 * s}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🧲', X(o.x), Z(o.z)); }
    for (const o of c.bridges || []) tile(o, '#c8a06a');
    for (const b of c.bumpers || []) disc(b.x, b.z, b.r, '#ff8a2a');
    for (const gt of st.gates) { if (!gateShut(gt)) continue; g.fillStyle = '#d23'; const w = gt.rc; g.fillRect(X(w.x0), Z(w.z0), (w.x1 - w.x0) * s, (w.z1 - w.z0) * s); }
    // #1688: holes read as holes: a brown rim round a dark well (the goal stays a gold cup)
    for (const h of c.holes) { disc(h.x, h.z, h.r + 0.06, '#3b2a1c'); disc(h.x, h.z, h.r + 0.02, '#050308'); }
    // #1688: each flag is numbered so the route reads at a glance
    c.flags.forEach((f, i) => { g.font = `${0.5 * s}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = st.cp > i ? 0.5 : 1; g.fillText('🚩', X(f[0] + 0.75), Z(f[1] + 0.3)); g.font = `bold ${0.22 * s}px sans-serif`; g.fillStyle = '#111'; g.fillText(String(i + 1), X(f[0] + 0.75), Z(f[1] + 0.62)); g.globalAlpha = 1; });
    c.gems.forEach((gm, i) => { if (!st.gems.has(i) && !st.carry.has(i)) disc(gm.x, gm.z, 0.15, '#ff5fb8'); });
    g.fillStyle = '#7a4a26';
    for (const w of st.rects) g.fillRect(X(w.x0), Z(w.z0), (w.x1 - w.x0) * s, (w.z1 - w.z0) * s);
    const local = ghostPosition(Math.max(0, performance.now() - st.t0));
    if (local && !spectating()) { g.globalAlpha = 0.7; disc(local.x, local.z, R * 0.88, '#8ff3ff'); g.globalAlpha = 1; }
    for (const [id, gh] of Object.entries(ghosts)) {
      if (id === S.me.id && !spectating()) continue;
      const p = ghostPos[id] || (ghostPos[id] = { x: gh.x, z: gh.z }); p.x += (gh.x - p.x) * 0.15; p.z += (gh.z - p.z) * 0.15;
      g.globalAlpha = 0.5; disc(p.x, p.z, R * 0.92, ctx.player(id)?.color ?? '#fff'); g.globalAlpha = 1;
      // #949: whose ghost it is
      const nm = (ctx.player(id)?.name || '?').replace(/^🤖\s*/, '').slice(0, 8);
      g.font = `bold ${Math.max(10, 0.28 * s)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom';
      g.lineWidth = 3; g.strokeStyle = '#000a'; g.strokeText(nm, X(p.x), Z(p.z) - R * s); g.fillStyle = '#fff'; g.fillText(nm, X(p.x), Z(p.z) - R * s);
    }
    if (!spectating()) {
      const k = st.fall ? Math.max(0.2, 1 - (performance.now() - st.fall) / 600) : 1;
      // #2165.16 my trail, #2165.12 a speed arrow when it's fast
      const tc = TRAILS[trailPick]?.[0];
      if (tc && !st.fall) { st.trail.push([st.x, st.z]); if (st.trail.length > 18) st.trail.shift(); st.trail.forEach(([tx, tz], i) => { g.globalAlpha = i / st.trail.length * 0.6; disc(tx, tz, R * (0.3 + 0.6 * i / st.trail.length), tc === 'rainbow' ? `hsl(${(i * 20 + performance.now() / 5) % 360} 90% 60%)` : tc); }); g.globalAlpha = 1; }
      disc(st.fall ? st.holeX : st.x, st.fall ? st.holeZ : st.z, R * k, '#dfe6f2');
      const spd = Math.hypot(st.vx, st.vz);
      if (spd > 3.5 && !st.fall) { g.strokeStyle = spd > 5 ? '#ff5a3a' : '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(st.x), Z(st.z)); g.lineTo(X(st.x + st.vx * 0.12), Z(st.z + st.vz * 0.12)); g.stroke(); }
      g.strokeStyle = '#7c5cff'; g.lineWidth = 2; g.beginPath(); g.arc(X(st.x), Z(st.z), R * k * s * 0.7, 0, 7); g.stroke();
      // #949: the gems I'm carrying circle my marble until they're banked
      [...st.carry].forEach((_, i, a) => { const t = performance.now() / 400 + (i / a.length) * Math.PI * 2; disc(st.x + Math.cos(t) * R * 1.6, st.z + Math.sin(t) * R * 1.6, 0.08, '#ff5fb8'); });
    }
  }

  // ---------- loop
  const spectating = () => !S?.marble || !(S.me.id in (S.marble.totals || {})) || S.me.spectator;
  // #950: a solo board pauses while the tab is away (the clock moves on by the time you were gone); with rivals the
  // clock is shared, so it keeps running and you're told
  function onVis() {
    if (document.hidden) { hiddenAt = performance.now(); clearKeys(); return; }
    if (!hiddenAt || !st || !S?.marble) return;
    const away = performance.now() - hiddenAt; hiddenAt = 0;
    const racing = S.marble.stage === 'race' && S.marble.playing && !st.done && performance.now() > st.t0;
    if (!racing || away < 500) return;
    if (S.marble.solo) { st.t0 += away; st.samples = st.samples.filter((q) => q[0] <= performance.now() - st.t0); toast(`⏸ Paused while you were away (${(away / 1000).toFixed(1)} s)`); }
    else toast(`⏱️ The race clock kept running while you were away (${(away / 1000).toFixed(1)} s)`);
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!st || !S?.marble) return;
    const m = S.marble;
    readInput(dt);
    const racing = m.stage === 'race' && m.playing && !st.done && now >= st.t0;
    if (racing && !st.goSeen) {
      st.goSeen = true; sfx('whoosh');
      ctx?.rerender?.();  // the top bar's "Get ready…" becomes "Tilt to the goal!"
      if (tilt?.on) tilt.base = null;  // re-level on the phone's angle right now
    }
    if (st.fall && now - st.fall > 900) { respawn(); }
    if (racing && !st.fall) {
      st.acc += dt;
      while (st.acc >= DT && !st.fall && !st.done) { step(); st.acc -= DT; }
      const elapsed = Math.max(0, Math.round(now - st.t0));
      if (!st.sampleAt || now - st.sampleAt >= 80) { st.samples.push([elapsed, +st.x.toFixed(3), +st.z.toFixed(3)]); st.sampleAt = now; }
      sendPos(false);
    } else st.acc = 0;
    updateClock(now);
    // #951: the next-board countdown ticks down smoothly
    const nx = $('mbNext');
    if (nx && m.stage === 'results') { const t = `📊 Board ${m.round + 1} done · next in ${Math.max(0, Math.ceil((nextAt - now) / 1000))} s`; if (nx.textContent !== t) nx.textContent = t; }
    tiltReticle();
    rollHum(racing && !st.fall && !st.done ? Math.hypot(st.vx, st.vz) : 0);   // #1683
    if (gfx) draw3d(now, dt); else draw2d();
  }
  // #1683: a low rolling hum that swells with the marble's speed (a bed, so it fades in and out smoothly)
  const rollBed = (K, dst) => {
    const A = K.ctx, src = K.loopSrc('brown'), lp = A.createBiquadFilter(), g = A.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 180; g.gain.value = 0;
    src.connect(lp).connect(g).connect(dst);
    return { set(l) { lp.frequency.setTargetAtTime(160 + 260 * l, A.currentTime, 0.2); g.gain.setTargetAtTime(0.09 * l, A.currentTime, 0.25); }, stop() { try { src.stop(); } catch {} } };
  };
  function rollHum(speed) {
    const level = Math.max(0, Math.min(1, (speed - 0.5) / 5));   // 0 at rest, full at a fast roll
    window.Snd?.bed('mb.roll', rollBed)?.set(level);
  }
  // #948: with phone tilt on, a little reticle shows how it reads the phone (and "levelling…" until it has)
  function tiltReticle() {
    const el = $('mbRet'); if (!el) return;
    const on = !!tilt?.on && !spectating();
    if (el.hidden === on) el.hidden = !on;
    if (!on) return;
    el.classList.toggle('wait', !tilt.have);
    el.firstElementChild.style.transform = `translate(${(tilt.x || 0) * 18}px, ${(tilt.z || 0) * 18}px)`;
    el.title = tilt.have ? 'Tilt: tap 📱 to re-level' : 'Levelling…';
  }

  function updateClock(now) {
    const m = S.marble, cd = $('mbCount'), clock = $('mbClock');
    if (!cd || !clock) return;
    const left = (st.t0 - now) / 1000;
    if (m.stage === 'race' && left > 0) { cd.hidden = false; cd.textContent = left > 3 ? 'Ready…' : String(Math.ceil(left)); }
    else if (m.stage === 'race' && left > -0.7) { cd.hidden = false; cd.textContent = 'GO!'; }
    else cd.hidden = true;
    const ms = st.done && st.myMs != null ? st.myMs : st.done ? m.done : Math.max(0, now - st.t0);
    const lim = m.limit * 1000;
    clock.textContent = m.stage !== 'race' ? '' : st.done && ms != null ? `🏁 ${(ms / 1000).toFixed(2)} s` : `⏱️ ${(Math.min(ms, lim) / 1000).toFixed(1)} s`;
    clock.classList.toggle('late', !st.done && lim - ms < 10000 && m.stage === 'race');
  }

  let toastT = 0;
  function toast(text) {
    const t = $('mbToast'); if (!t) return;
    t.textContent = text; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1300);
  }

  // ---------- DOM
  function mount(main, side) {
    S = null; st = null; ghosts = {}; ghostPos = {}; input = { x: 0, z: 0 }; view = { x: 0, z: 0 }; drag = null; last = 0;
    main.innerHTML = `<div class="mb-wrap">
      <div id="mbStage" class="mb-stage"><canvas id="mbFallback"></canvas>
        <div class="mb-hud"><span id="mbBoard"></span><span id="mbClock" class="mb-clock"></span><span id="mbBits"></span></div>
        <div id="mbCount" class="mb-count" hidden></div><div id="mbToast" class="mb-toast"></div>
        <div id="mbStick" class="mb-stick" hidden><i></i></div>
        <div id="mbRet" class="mb-ret" hidden><i></i></div>
        <div id="mbBanner" class="mb-banner" hidden></div></div>
      <div class="mb-bar"><button id="mbTurbo" class="mb-turbo primary" type="button" hidden>⚡ Turbo</button><button id="mbTilt" class="mb-tiltbtn" type="button">📱 Use tilt</button><button id="mbFollow" class="mb-tiltbtn" type="button" title="Follow your marble up close (good on big mazes)">🎥 Follow</button><button id="mbRetry" class="mb-tiltbtn" type="button" hidden title="Start this board over (solo)">🔁 Retry</button>
        <span class="hint mb-hint">Drag anywhere on the board to tilt it · ⌨️ arrows / WASD</span></div></div>`;
    side.innerHTML = `<div class="panel"><h3>🌀 The race</h3><div id="mbRivals" class="mb-rivals"></div>
      <div id="mbStand" class="mb-stand" hidden></div><p id="mbPB" class="hint"></p>
      <button id="mbGhostToggle" class="mb-ghost-toggle" type="button">👻 PB ghost on</button><div id="mbSplits" class="mb-splits"></div><div id="mbExtras" class="mb-extras"></div></div>`;
    try { ghostOn = localStorage.getItem('marble.ghostOn') !== '0'; } catch { ghostOn = true; }
    $('mbGhostToggle').onclick = () => { ghostOn = !ghostOn; try { localStorage.setItem('marble.ghostOn', ghostOn ? '1' : '0'); } catch {} renderSplits(); };
    const stage = $('mbStage');
    Kit.fit(stage);  // landscape: the course takes the window's height
    $('mbTilt').onclick = () => { if (tilt?.on && tilt.have) { tilt.base = null; ctx.toast('📱 Re-levelled.'); } else toggleTilt(); };
    $('mbTilt').ondblclick = () => { if (tilt?.on) toggleTilt(); };
    $('mbTurbo').onclick = useTurbo;
    $('mbFollow').onclick = () => { follow = !follow; try { localStorage.setItem('marble.follow', follow ? '1' : '0'); } catch { /* private */ } setFollowBtn(); if (!follow) placeCamera(); };
    setFollowBtn();
    $('mbRetry').onclick = () => ctx.quiet(ctx.act('retry'));
    document.addEventListener('visibilitychange', onVis);
    const stick = $('mbStick');
    stage.onpointerdown = (e) => {
      if (e.target.closest('button')) return;
      // #1695: only the main button starts the stick, and one finger at a time (a second finger doesn't steal it)
      if (e.button !== 0 || drag) return;
      // #947: the stick's reach follows the board's size, and a press near an edge puts the stick a reach in from it
      const r = stage.getBoundingClientRect(), reach = clamp(Math.min(r.width, r.height) * 0.14, 40, 90);
      const ax = clamp(e.clientX, r.left + reach * 0.6, r.right - reach * 0.6), ay = clamp(e.clientY, r.top + reach * 0.6, r.bottom - reach * 0.6);
      drag = { id: e.pointerId, ax, ay, x: 0, z: 0, reach };
      try { stage.setPointerCapture(e.pointerId); } catch {}
      stick.hidden = false; stick.style.left = `${ax - r.left}px`; stick.style.top = `${ay - r.top}px`;
      stick.firstElementChild.style.transform = '';
      e.preventDefault();
    };
    stage.onpointermove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.ax, dy = e.clientY - drag.ay, reach = drag.reach || 60;
      drag.x = clamp(dx / reach, -1, 1); drag.z = clamp(dy / reach, -1, 1);
      stick.firstElementChild.style.transform = `translate(${drag.x * 26}px, ${drag.z * 26}px)`;
    };
    stage.onpointerup = stage.onpointercancel = (e) => { if (drag && e.pointerId === drag.id) { drag = null; stick.hidden = true; } };
    const KEY = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', A: 'left', D: 'right', W: 'up', S: 'down' };
    keyDown = (e) => {
      if (e.target?.closest?.('input, textarea, select')) return;
      const k = KEY[e.key]; if (k) { keys.add(k); e.preventDefault(); }
      if (e.key === ' ' && st?.turbo) { useTurbo(); e.preventDefault(); }
    };
    keyUp = (e) => { const k = KEY[e.key]; if (k) keys.delete(k); };
    addEventListener('keydown', keyDown); addEventListener('keyup', keyUp);
    addEventListener('blur', clearKeys);
    resizeObs = new ResizeObserver(resize); resizeObs.observe(stage);
    GL3.load().then(() => { initThree(); if (gfx) $('mbFallback').hidden = true; resize(); })
      .catch(() => ctx?.toast('3D engine unavailable — using the flat view.'));
    raf = requestAnimationFrame(tick);
  }
  const clearKeys = () => keys.clear();

  function unmount() {
    cancelAnimationFrame(raf);
    removeEventListener('keydown', keyDown); removeEventListener('keyup', keyUp); removeEventListener('blur', clearKeys);
    removeEventListener('deviceorientation', onOrient);
    resizeObs?.disconnect();
    clearTimeout(toastT);
    document.removeEventListener('visibilitychange', onVis);
    // #943: the marble, its perk effects and every ghost go too, not just the board
    if (gfx) { if (gfx.parts) disposeGroup(gfx.parts); disposeGroup(gfx.marble); for (const fx of [gfx.fx?.bubble, gfx.fx?.ring, gfx.fx?.glow]) if (fx) disposeGroup(fx); for (const id in gfx.ghosts) disposeGroup(gfx.ghosts[id]); gfx.stg?.dispose(); gfx.renderer.dispose(); gfx.renderer.domElement?.remove(); gfx = null; }
    st = null; tilt = null; keys.clear();
  }

  function render(s, c) {
    S = s; ctx = c;
    const m = S.marble;
    if (!st || st.key !== raceKey(m)) { newRace(m); st.view = m; }
    else if (m !== st.view) {
      // a fresh view from the server: keep the countdown in step (never once this board has started here,
      // and never from a re-render of the same old view, whose startIn is stale)
      st.view = m;
      const now = performance.now();
      if (m.stage === 'race' && m.startIn > 0 && now < st.t0) st.t0 = now + m.startIn * 1000;
    }
    if (m.done != null) st.done = true;
    ghosts = m.ghosts || {};
    $('mbBoard').textContent = `Board ${m.round + 1}/${m.rounds}${m.seed != null ? ` · #${m.seed}` : ''}`;   // #957
    $('mbRetry').hidden = !(m.solo && m.stage === 'race' && S.phase === 'playing');
    if (m.stage === 'results') nextAt = performance.now() + (m.nextIn || 0) * 1000;
    updateHud();
    renderSide();
    const ban = $('mbBanner');
    const finishedText = () => `🏁 ${((m.done ?? st.myMs ?? 0) / 1000).toFixed(2)} s — ${Object.values(m.ghosts).some((g) => g.done == null && !g.out) ? 'waiting for the others…' : 'board done!'}`;
    ban.hidden = !(S.phase === 'playing' && (m.stage === 'results' || (st.done && !spectating())));
    ban.textContent = '';
    ban.append(Object.assign(ctx.el('span', 'mb-next', m.stage === 'results' ? `📊 Board ${m.round + 1} done · next in ${Math.ceil(m.nextIn)} s` : finishedText()), { id: m.stage === 'results' ? 'mbNext' : '' }));
    if (m.stage === 'results' && m.picks) perkPicker(ban, m);
    $('mbTilt').hidden = spectating() || !('DeviceOrientationEvent' in window) || !matchMedia('(pointer: coarse)').matches;
  }

  // between boards: pick a perk (two for whoever is last) for the next board
  function perkPicker(ban, m) {
    const box = ctx.el('div', 'mb-perks');
    box.append(ctx.el('div', 'mb-perks-head', m.picks > 1 ? '🎁 Pick 2 perks (you are last: catch up!)' : '🎁 Pick a perk for the next board'));
    const row = ctx.el('div', 'mb-perk-row');
    for (const [k, [icon, name, how]] of Object.entries(m.perkInfo || {})) {
      const b = ctx.el('button', 'mb-perk' + (m.pick.includes(k) ? ' on' : ''));
      b.type = 'button'; b.setAttribute('aria-pressed', m.pick.includes(k));
      b.append(ctx.el('span', 'mb-perk-icon', icon), ctx.el('b', '', name), ctx.el('small', '', how));
      b.onclick = () => ctx.quiet(ctx.act('perk', { r: m.round, perk: k }));
      row.append(b);
    }
    box.append(row);
    ban.append(box);
  }

  function setFollowBtn() { const b = $('mbFollow'); if (b) { b.classList.toggle('on', follow); b.textContent = follow ? '🎥 Follow: on' : '🎥 Follow'; } }

  function updateHud() {
    const m = S?.marble, b = $('mbBits'); if (!m || !b || !st) return;
    b.textContent = `💎 ${st.gems.size}${st.carry.size ? `+${st.carry.size}` : ''}/${st.c.gems.length}` + (st.c.flags.length ? ` · 🚩 ${st.cp}/${st.c.flags.length}` : '')
      + (st.shield ? ' · 🛡️' : '') + (st.magnet ? ' · 🧲' : '');
    const tb = $('mbTurbo'); if (tb) tb.hidden = !st.turbo || st.done || !m.playing;
  }

  function renderSide() {
    const m = S.marble, box = $('mbRivals'); if (!box) return;
    box.innerHTML = '';
    const ids = Object.keys(m.totals || {}).sort((a, b) => (m.totals[a] - m.totals[b]) || ((m.ghosts[b]?.p ?? 0) - (m.ghosts[a]?.p ?? 0)));
    for (const id of ids) {
      const p = ctx.player(id), g = m.ghosts[id] || {};
      const row = ctx.el('div', 'mb-row' + (id === S.me.id ? ' me' : ''));
      const name = ctx.el('span', 'mb-name', p?.name ?? 'left');
      const dot = ctx.el('span', 'mb-dot'); dot.style.background = p?.color ?? '#888'; name.prepend(dot);
      const bar = ctx.el('div', 'mb-prog'); const fill = ctx.el('i'); fill.style.width = `${Math.round((g.p ?? 0) * 100)}%`;
      fill.style.background = p?.color ?? '#888'; bar.append(fill);
      const time = ctx.el('span', 'mb-time', g.done != null ? `🏁 ${(g.done / 1000).toFixed(2)}` : g.out ? 'left' : m.totals[id] ? `Σ ${(m.totals[id] / 1000).toFixed(1)}` : '');
      // #1697: falls so far (and gems once they're banked at the finish); a finished player can tap a rival to spotlight them
      const tally = ctx.el('span', 'mb-tally', [g.falls ? `💥${g.falls}` : '', g.done != null && g.gems ? `💎${g.gems}` : ''].filter(Boolean).join(' '));
      row.append(name, bar, time, tally); row.dataset.id = id; if (spotId === id) row.classList.add('spot');
      if (id !== S.me.id && (m.done != null || spectating())) { row.classList.add('tap'); row.onclick = () => { spotId = spotId === id ? null : id; renderSide(); }; }
      box.append(row);
    }
    const stand = $('mbStand');
    if (m.standings) standingsCard(stand, m.standings, { title: `After board ${m.round + 1}`, note: 'Lowest total time wins.', lower: true, fmt: (v) => `${(v / 1000).toFixed(2)} s` });
    else stand.hidden = true;
    const pb = typeof Profile !== 'undefined' ? Profile.best?.('marble') : null;
    $('mbPB').textContent = pb ? `⭐ Your best total: ${(pb / 1000).toFixed(2)} s` : '';
    $('mbGhostToggle').hidden = !pbGhost;
    $('mbGhostToggle').textContent = `👻 PB ghost ${ghostOn ? 'on' : 'off'}`;
    renderSplits();
    extrasPanel();
  }

  // #2165.16 trails unlocked by clean boards, #2165.5 restart at a flag, #2165.17 daily history, #2165.19 quickest section
  const TRAILS = { none: [null, 0, 'No trail'], mint: ['#5dffc3', 1, '🌿 Mint'], gold: ['#ffd23f', 3, '✨ Gold'], rainbow: ['rainbow', 6, '🌈 Rainbow'] };
  const lsj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  let trailPick = lsj('marble.trail', 'none');
  function dailyLog(ms) {
    const day = S?.marble?.day; if (!day) return;
    const book = lsj('marble.daily', {}); (book[day] ||= []).push(ms); book[day].sort((a, b) => a - b);
    const keep = Object.keys(book).sort().slice(-7); const out = {}; for (const k of keep) out[k] = book[k].slice(0, 5);
    try { localStorage.setItem('marble.daily', JSON.stringify(out)); } catch {}
  }
  function extrasPanel() {
    const box = $('mbExtras'); if (!box || !st) return;
    const m = S.marble, key = JSON.stringify([st.cp, st.done, m.stage, trailPick, m.round, m.sitting]);
    if (box.dataset.k === key) return; box.dataset.k = key; box.innerHTML = '';
    if (m.sitting) box.append(ctx.el('p', 'hint left', '🤝 Your partner rolls this board: cheer them on! You take the next one.'));
    if (m.playing && st.cp && !st.done) {
      const row = ctx.el('div', 'mb-cps'); row.append(ctx.el('small', '', '↩ Back to:'));
      for (let k = 1; k <= st.cp; k++) { const b = ctx.el('button', 'btn small', `🚩${k}`); b.onclick = () => { const f = st.c.flags[k - 1]; st.carry.clear(); st.x = f[0] + 0.5; st.z = f[1] + 0.5; st.vx = st.vz = 0; toast(`↩ Back at flag ${k}`); updateHud(); }; row.append(b); }
      box.append(row);
    }
    if (st.done && st.splits.length) {
      const segs = []; let prev = 0; st.splits.forEach((t, i) => { if (t != null) { segs.push([i, t - prev, prev, t]); prev = t; } }); if (st.rawMs) segs.push([st.splits.length, st.rawMs - prev, prev, st.rawMs]);
      const best = segs.sort((a, b) => a[1] - b[1])[0];
      if (best) {
        const cv = document.createElement('canvas'); cv.width = 150; cv.height = 150;
        box.append(ctx.el('b', '', `🎬 Your quickest section: ${best[0] ? `flag ${best[0]}` : 'start'} → ${best[0] < st.splits.length ? `flag ${best[0] + 1}` : 'goal'} in ${(best[1] / 1000).toFixed(2)} s`), cv);
        const pts = st.samples.filter((q) => q[0] >= best[2] && q[0] <= best[3]), c = st.c, sc = 150 / Math.max(c.w, c.h), t0 = performance.now();
        const fr = () => { const g = cv.getContext('2d'); if (!g || !cv.isConnected) return; g.fillStyle = '#f0dcb4'; g.fillRect(0, 0, 150, 150); g.fillStyle = '#7a4a26'; for (const w of st.rects) g.fillRect(w.x0 * sc, w.z0 * sc, Math.max(1, (w.x1 - w.x0) * sc), Math.max(1, (w.z1 - w.z0) * sc)); const el = best[2] + (performance.now() - t0); const upto = pts.filter((q) => q[0] <= el); g.strokeStyle = '#7c5cff'; g.lineWidth = 2; g.beginPath(); upto.forEach((q, i) => (i ? g.lineTo(q[1] * sc, q[2] * sc) : g.moveTo(q[1] * sc, q[2] * sc))); g.stroke(); const q = upto.at(-1); if (q) { g.fillStyle = '#dfe6f2'; g.beginPath(); g.arc(q[1] * sc, q[2] * sc, 4, 0, 7); g.fill(); } if (el < best[3] + 400) requestAnimationFrame(fr); };
        fr(); const rb = ctx.el('button', 'btn small', '▶ Again'); rb.onclick = () => { box.dataset.k = ''; extrasPanel(); }; box.append(rb);
      }
    }
    if (m.day) { const hist = lsj('marble.daily', {})[m.day] || []; box.append(ctx.el('p', 'hint left', `📅 Daily ${m.day}${hist.length ? ` · your best ${(hist[0] / 1000).toFixed(2)} s (${hist.length} run${hist.length > 1 ? 's' : ''})` : ''}`)); }
    const clean = lsj('marble.clean', 0), tr = ctx.el('div', 'mb-trails'); tr.append(ctx.el('small', '', 'Trail:'));
    for (const [id, [, need, lab]] of Object.entries(TRAILS)) { const b = ctx.el('button', 'btn small' + (trailPick === id ? ' on' : ''), clean >= need ? lab : `🔒 ${need}`); b.title = clean >= need ? lab : `${lab}: finish ${need} board${need > 1 ? 's' : ''} without falling`; b.disabled = clean < need; b.onclick = () => { trailPick = id; try { localStorage.setItem('marble.trail', JSON.stringify(id)); } catch {} box.dataset.k = ''; extrasPanel(); }; tr.append(b); }
    box.append(tr);
  }
  function renderSplits() {
    const box = $('mbSplits'); if (!box || !st) return;
    box.innerHTML = '';
    const title = ctx.el('div', 'hint left', `🚩 Checkpoint splits${pbGhost ? ` · PB ${(pbGhost.ms / 1000).toFixed(2)} s` : ''}`); box.append(title);
    let prev = 0, pbPrev = 0;
    const add = (label, curTotal, pbTotal) => {
      const cur = curTotal == null ? null : curTotal - prev, pb = pbTotal == null ? null : pbTotal - pbPrev;
      const row = ctx.el('div', 'mb-split');
      row.append(ctx.el('span', '', label), ctx.el('b', '', cur == null ? '—' : `${(cur / 1000).toFixed(2)} s`),
        ctx.el('small', cur == null || pb == null ? '' : cur <= pb ? 'best' : 'slower', pb == null ? '' : `PB ${(pb / 1000).toFixed(2)} s`));
      box.append(row);
      if (curTotal != null) prev = curTotal;
      if (pbTotal != null) pbPrev = pbTotal;
    };
    st.c.flags.forEach((_, i) => add(`Flag ${i + 1}`, splitRows[i] ?? null, pbGhost?.splits?.[i] ?? null));
    // #1696: the PB is kept on the raw clock; the net time (after gem and clean bonuses) is shown beside it, so the two don't get mixed up
    add('Finish (raw clock)', st.done ? st.rawMs : null, pbGhost?.ms ?? null);
    if (st.done && st.myMs != null) box.append(ctx.el('small', 'hint left', `Net time ${(st.myMs / 1000).toFixed(2)} s after bonuses${pbGhost?.score != null ? ` · best net ${(pbGhost.score / 1000).toFixed(2)} s` : ''}`));
  }

  function fast(data) {
    if (!S?.marble || !data.ghosts || data.r !== S.marble.round) return;
    S.marble.ghosts = { ...S.marble.ghosts, ...data.ghosts };
    ghosts = S.marble.ghosts;
    // just move the bars: no full re-render
    for (const row of document.querySelectorAll('#mbRivals .mb-row')) {
      const g = ghosts[row.dataset.id]; const fill = row.querySelector('.mb-prog i');
      if (g && fill) fill.style.width = `${Math.round(g.p * 100)}%`;
    }
  }

  const turnText = (s) => s.phase !== 'playing' ? null
    : s.marble.stage === 'results' ? '📊 Next board soon…'
    : !s.marble.playing ? (s.marble.done != null ? '🏁 Finished — watch the others' : '🌀 Watching the race')
    : st && performance.now() < st.t0 ? '🌀 Get ready…' : '🌀 Tilt to the goal!';
  const myMove = (s) => s.phase === 'playing' && !!s.marble?.playing;

  // (test hooks: where the marble is, and drop it straight on the goal)
  const testState = () => st && { t: performance.now() - st.t0, x: st.x, z: st.z, done: st.done, cp: st.cp, gems: st.gems.size, racing: performance.now() >= st.t0 };
  const testWarp = (x, z) => { if (st) { st.x = x; st.z = z; st.vx = st.vz = 0; } };
  return { mount, render, unmount, fast, turnText, myMove, focus: true, testState, testWarp, _test: { gfx: () => gfx, st: () => st, courseKey, clearLine: (...a) => clearLine(...a) } };
})();
