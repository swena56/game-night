// Planet Bloom. The server owns the planet (games/bloom.py): 15 times a second it sends where every robot is, plus numbered
// events for whatever changed on the ground. This module keeps its own copy of the ground from those events (and asks for
// all of it again when one goes missing), steers your robot before the server has heard of it, then eases it onto the
// server's path, and draws the lot: in 3D with three.js, or as a flat globe on a 2D canvas when there is no WebGL.
//
// Controls: drag anywhere to steer (a quick tap dashes), or the mouse (click dashes, right click uses the item), or
// WASD / arrows with Space and E. The robot never stops, so letting go just keeps the heading.
//
// "Up" on the screen is a direction carried along the ground as the camera moves (cam.u), never a compass direction, so
// a held stick drives a great circle here and on the server alike. Tiles are numbered as in bloom.py (tests/bloom_rules.py).
UI.bloom = (() => {
  const $ = (id) => document.getElementById(id);
  const ITEMS = [['🌼', 'Seed bomb', 'blooms a patch round you'], ['🛡️', 'Thorns', 'nobody can cut your ribbon'], ['🍃', 'Tailwind', 'faster for 5 seconds'], ['🌧️', 'Rain', 'your land grows']];
  const WONDERS = { mill: ['🌬️', 'Windmill', 'you drive faster'], hive: ['🐝', 'Beehive', 'your land grows by itself'],
    spring: ['⛲', 'Spring', 'dashes come back sooner'], volcano: ['🌋', 'Volcano', "it burns the leading rival's land"] };
  const KEYS = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const COLORS = ['#4dabf7', '#ff922b', '#ff6b6b', '#20c997', '#fcc419', '#cc5de8', '#f06595', '#51cf66'];   // server.py PLAYER_COLORS
  const TEAMS = [['#ff6b6b', '🔴 Red'], ['#4dabf7', '🔵 Blue']];
  const STICK = 50;                 // px from the middle of the stick to its edge
  const LEAD = 0.06;                // s: about how old the server's positions are when they get here
  const [OK, OUT, KNOCKED, DASHING, GONE] = [0, 1, 2, 3, 4];   // a robot's state (row() in bloom.py)

  // ------------------------------------------------------------ the globe (as in bloom.py)
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix = (a, ka, b, kb) => [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
  const unit = (a) => { const m = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / m, a[1] / m, a[2] / m]; };
  const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const rnd = (k) => { const x = Math.sin(k * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };   // the same every time
  const tangent = (p, v) => unit(mix(v, 1, p, -dot(p, v)));                                              // v laid flat on the ground at p
  const toward = (p, q) => { const v = mix(q, 1, p, -dot(p, q)); return dot(v, v) > 1e-10 ? unit(v) : null; };
  const spun = (p, v, a) => mix(v, Math.cos(a), cross(p, v), Math.sin(a));                               // v turned about p
  const along = (p, h, a) => unit(mix(p, Math.cos(a), h, Math.sin(a)));
  // a direction at a, carried along the straight way to b without turning
  const carry = (v, a, b) => tangent(b, mix(v, 1, mix(a, 1, b, 1), -dot(v, b) / Math.max(1e-6, 1 + dot(a, b))));

  const PHI = (1 + Math.sqrt(5)) / 2, EDGE = Math.acos(1 / Math.sqrt(5));
  const CORNERS = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map(unit);
  const FACES = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const globes = {};
  function globe(f) {
    if (globes[f]) return globes[f];
    const ids = new Map(), pts = [], nb = [];
    const tile = (face, ...w) => {
      const key = face.map((c, k) => [c, w[k]]).filter((x) => x[1]).sort((a, b) => a[0] - b[0]).join('|');
      if (!ids.has(key)) {
        ids.set(key, pts.length); nb.push(new Set());
        pts.push(unit(face.reduce((p, c, k) => mix(p, 1, CORNERS[c], Math.sin(w[k] / f * EDGE)), [0, 0, 0])));
      }
      return ids.get(key);
    };
    const join = (...ts) => ts.forEach((a, k) => { const b = ts[(k + 1) % ts.length]; nb[a].add(b); nb[b].add(a); });
    for (const face of FACES) for (let i = 0; i < f; i++) for (let j = 0; j < f - i; j++) {
      const k = f - i - j, a = tile(face, i, j, k), b = tile(face, i + 1, j, k - 1), c = tile(face, i, j + 1, k - 1);
      join(a, b, c);
      if (k >= 2) join(b, c, tile(face, i + 1, j + 1, k - 2));
    }
    // each tile's neighbours in order round it (counter-clockwise from outside), and its corners between them
    let sum = 0, links = 0;
    const ring = nb.map((s, t) => {
      const p = pts[t], list = [...s], e = toward(p, pts[list[0]]), e2 = cross(p, e);
      for (const m of list) { sum += angle(p, pts[m]); links++; }
      return list.map((m) => [Math.atan2(dot(pts[m], e2), dot(pts[m], e)), m]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    });
    const corners = ring.map((r, t) => r.map((m, k) => unit(mix(mix(pts[t], 1, pts[m], 1), 1, pts[r[(k + 1) % r.length]], 1))));
    return (globes[f] = { f, n: pts.length, pts, ring, corners, w: sum / links });
  }
  const undelta = (steps) => { let x = 0; return steps.map((d) => (x += d)); };

  // ------------------------------------------------------------ state
  let S = null, ctx = null, raf = 0, t0 = 0, last = 0, gl = null, flat = null, ro = null;
  let net = null, netAt = 0, seq = -1, askedAt = 0, adopted = 0;             // the newest update, when it came, the last event we have
  let G = null, land, was, born, rib, order, seeded, burnt, ribbons = [], count = [], fresh = false;   // the ground, tile by tile
  let bots = [], mine = null, cam = null, falling = [], wonders = [], bugs = new Map(), rush = false;
  let steer = null, held = false, drag = null, dragEnd = 0, mouse = null, sentAt = 0, sentD = null, keys = new Set();
  let hudAt = 0, radarAt = 0, bannerOff = 0, lastCount = 0, labels = [], coach = null, finale = null, watch = null, note = 0;
  let onKeyDown = null, onKeyUp = null, onBlur = null;

  const V = () => S?.bloom;
  const T = () => (performance.now() - t0) / 1000;              // the module's clock, in seconds
  const me = () => V()?.me ?? null;
  const live = () => S?.phase === 'playing' && !S.paused && net?.st === 'play';
  const player = (i) => ctx.player(V().seats[i]);
  const nameOf = (i) => player(i)?.name ?? '?';
  const colorOf = (i) => player(i)?.color ?? '#a79fbd';
  const landColor = (i) => (V().mode === 'teams' ? TEAMS[V().side[i]][0] : colorOf(i));
  const kindOf = (i) => Math.max(0, COLORS.indexOf(landColor(i)));   // which flowers seat i grows: one silhouette per colour
  const sideTotal = (s) => (net?.c ?? count).reduce((n, c, i) => n + (V().side[i] === s ? c : 0), 0);
  const share = (s) => sideTotal(s) / G.n;
  const sides = () => [...new Set(V().side.filter((_, i) => net.k[i]?.[6] !== GONE))];
  const sideName = (s) => (V().mode === 'teams' ? TEAMS[s][1] : nameOf(V().side.indexOf(s)));
  const sideColor = (s) => landColor(V().side.indexOf(s));
  const foe = (i, j) => V().side[i] !== V().side[j];
  const ours = (t, i) => land[t] && V().side[land[t] - 1] === V().side[i];
  const perk = (kind, s) => wonders.some((w) => w[0] === kind && w[2] === s);
  const tilesText = (n) => `${n} tile${n === 1 ? '' : 's'}`;
  const pct = (x) => `${Math.round(x * 100)}%`;
  const calm = () => !motionOK();
  const leader = () => { const all = sides().map((s) => [sideTotal(s), s]).sort((a, b) => b[0] - a[0]); return all.length > 1 && all[0][0] > all[1][0] ? all[0][1] : null; };

  // ------------------------------------------------------------ the ground
  function ground(f, n) {
    G = globe(f);
    land = new Uint8Array(G.n); was = new Uint8Array(G.n); rib = new Uint8Array(G.n); order = new Uint16Array(G.n);
    born = new Float32Array(G.n).fill(-99); seeded = new Float32Array(G.n).fill(-99); burnt = new Float32Array(G.n).fill(-99);
    ribbons = Array.from({ length: n }, () => []); count = new Array(n).fill(0);
    fresh = true;
  }
  function paint(t, m, at) {
    if (land[t] === m) return false;
    if (land[t]) count[land[t] - 1]--;
    if (m) count[m - 1]++;
    was[t] = land[t]; land[t] = m; born[t] = at; fresh = true;
    return true;
  }
  function seed(i, t, at) {
    order[t] = ribbons[i].push(t) % 1000; rib[t] = i + 1; seeded[t] = at; fresh = true;
  }
  function unseed(i, tiles) {
    if (!tiles.length) return;
    const gone = new Set(tiles);
    for (const t of tiles) if (rib[t] === i + 1) rib[t] = ribbons.findIndex((r, j) => j !== i && r.includes(t)) + 1;
    ribbons[i] = ribbons[i].filter((t) => !gone.has(t)); fresh = true;
  }
  // the whole ground from a full view: at the start, and whenever we lost track of it
  function adopt(v) {
    const at = T(); adopted++;
    if (!G || G.f !== v.f || ribbons.length !== v.seats.length) ground(v.f, v.seats.length);
    for (let t = 0; t < G.n; t++) paint(t, v.land.charCodeAt(t) - 48, at);
    v.rib.forEach((list, i) => { unseed(i, ribbons[i]); for (const t of list) seed(i, t, at - 9); });
    wonders = v.won.map((w) => [...w]); rush = v.rush;
    falling = v.fall.map(([id, t, radius, secs, by]) => ({ id, t, radius, by, at: at + secs, secs: Math.max(secs, 0.01), from: -1 }));
    seq = v.seq;
    gl?.wonders();
  }
  const matches = (v) => {
    for (let t = 0; t < G.n; t++) if (land[t] !== v.land.charCodeAt(t) - 48) return false;
    return v.rib.every((list, i) => list.length === ribbons[i].length);
  };
  // plays the events we haven't had yet; false when one is missing
  function catchUp(list, end = null) {
    let whole = true;
    for (const e of list) {
      if (e[0] <= seq) continue;
      if (e[0] !== seq + 1) whole = false;
      seq = e[0];
      try { play(e); } catch (err) { console.warn('bloom event', e[1], err); }
    }
    return whole && (end == null || seq >= end);
  }

  // ------------------------------------------------------------ what happens
  function play([, kind, a, b, c, d, e, from]) {
    const now = T(), m = me(), mineToo = m != null && a === m;
    if (kind === 'r') {
      seed(a, b, now);
      if (mineToo) { if (ribbons[a].length % 2) pluck(); if (ribbons[a].length === 15 && !net.k[a][9]) coach?.long(); }
    } else if (kind === 'g') bloomed(a, b, c, d, undelta(e), now, from);
    else if (kind === 'z') unseed(a, undelta(b));
    else if (kind === 'x') cut(a, b, c, now, d);
    else if (kind === 'd') {
      if (bots[a]) bots[a].dashAt = now;
      if (!mineToo) snd.dash(bots[a]?.p, 0.5);
      gl?.ring(bots[a]?.p, landColor(a), 0.4, 1.5, 0.4);
    } else if (kind === 'b') {
      for (const i of [a, b]) if (bots[i]) { bots[i].bonkAt = now; gl?.puff(bots[i].p, '#ffffff', 5, 1.6); }
      snd.bonk(bots[a]?.p);
      if (a === m || b === m) { buzz(40); gl?.shake(0.35); }
    } else if (kind === 't') {
      snd.bonk(bots[a]?.p); gl?.ring(bots[a]?.p, '#b7f26b', 0.3, 1.3, 0.35);
      if (mineToo) pop('🛡️ Thorns!', bots[a]?.p, 'bad');
    } else if (kind === 's') {
      const r = bots[a]; if (r) { r.p = null; r.landAt = now; }
      if (mineToo) { mine = null; snd.back(); }
    } else if (kind === 'p') {
      const [icon, name, what] = ITEMS[b];
      gl?.puff(G.pts[c], '#fff3bf', 10, 2);
      if (mineToo) { pop(`${icon} ${name}`, bots[a]?.p, 'gold'); snd.pod(); coach?.item(icon, name, what); } else snd.pod(0.35, G.pts[c]);
    } else if (kind === 'u') {
      const at = bots[a]?.p;
      if (b === 0) { gl?.ring(at, landColor(a), 0.4, 3, 0.6); snd.bomb(at); } else if (b === 3) { gl?.rain(at); snd.rain(at); } else snd.pod(0.5, at);
      if (b === 1) gl?.ring(at, '#b7f26b', 0.4, 1.8, 0.5);
    } else if (kind === 'w') {
      const w = wonders[a];
      if (!w) return;
      w[2] = b; gl?.wonders();
      gl?.ring(G.pts[w[1]], b < 0 ? '#cfc8da' : sideColor(b), 0.6, 3, 0.8);
      const [icon, name, what] = WONDERS[w[0]];
      if (m != null && b === V().side[m]) { say(`${icon} ${name}: ${what}!`); snd.wonder(); }
    } else if (kind === 'm') {
      falling.push({ id: a, t: b, radius: c, secs: d, at: now + d, by: e, from });
      if (from >= 0) snd.lava(G.pts[from]);
    } else if (kind === 'i') {
      falling = falling.filter((f) => f.id !== a);
      for (const t of undelta(d)) paint(t, 0, now);
      for (const t of [b, ...G.ring[b]].slice(0, c ? 7 : 1)) burnt[t] = now;
      fresh = true;
      gl?.blast(G.pts[b]); snd.crash(G.pts[b]);
    } else if (kind === 'c') {
      const bug = bugs.get(b); bugs.delete(b);
      if (bug) { gl?.puff(bug.p, '#ff8787', 16, 2.4); pop(`🐞 +${V().bonus} s`, bug.p, 'gold'); }
      snd.pod(0.9);
    } else if (kind === 'go') { banner('🌱 Bloom!', 900); snd.go(); buzz(60); if (cam) cam.intro = false; }
    else if (kind === 'rush') { rush = true; banner('🌼 Spring rush!', 1500); snd.rush(); }
    else if (kind === 'end') { for (let i = 0; i < ribbons.length; i++) unseed(i, ribbons[i]); falling = []; }
  }

  // kind: 0 a loop, 1 a knot, 2 seed bomb, 3 rain, 4 bees, 5 a new home, 6 a cut ribbon
  function bloomed(i, from, kind, stolen, tiles, now, loop) {
    if (kind <= 1) unseed(i, ribbons[i]);
    if (!tiles.length) return;
    // the bloom runs outward from the robot as a wave; a big one a little faster per tile
    const o = G.pts[kind === 4 ? tiles[0] : from], far = Math.max(...tiles.map((t) => angle(o, G.pts[t]))) / G.w;
    const step = calm() ? 0 : Math.min(0.05, 1.1 / Math.max(1, far));
    for (const t of tiles) paint(t, i + 1, now + 0.05 + angle(o, G.pts[t]) / G.w * step);
    if (kind === 4) return;
    const n = tiles.length, big = n / G.n, mineToo = i === me();
    gl?.petals(tiles, landColor(i));
    const mid = unit(tiles.reduce((p, t) => mix(p, 1, G.pts[t], 1), [0, 0, 0]));
    if (kind <= 3) snd.bloom(n, mineToo, mid);
    const [streak, record] = loop || [0, false];
    const great = kind <= 1 && big >= 0.08;
    if (kind <= 1 && (great || streak >= 2)) {
      // Follow the same tile times as the expanding bloom, even across the horizon.
      const stride = Math.max(1, Math.ceil(n / (great ? 90 : 24)));
      for (let j = 0; j < n; j += stride) {
        const t = tiles[j];
        flowers.push({ t, at: born[t], gold: great || streak >= 3, size: great ? 1 : Math.min(0.85, streak * 0.26) });
      }
      if (mineToo) snd.flourish(streak, great);
    }
    if (mineToo && kind <= 1) {
      const gains = '+' + tilesText(n) + (stolen ? ` · ${stolen} stolen` : '');
      const praise = [great ? '🌍 Giant bloom' : '', record ? 'Personal best' : '', streak >= 3 ? `🌸 ×${streak} combo` : ''].filter(Boolean);
      pop(gains, bots[i]?.p ?? mid, stolen || great ? 'gold' : 'good');
      if (praise.length) say(praise.join(' · '), 1900);
      if (big > 0.05) { buzz(30); if (!calm()) gl?.shake(Math.min(0.5, big * 3)); }
      coach?.looped();
    } else if (mineToo && kind <= 3 && n >= 3) {
      pop(`+${big * 100 < 9.95 ? (big * 100).toFixed(1) : Math.round(big * 100)}%`, bots[i]?.p ?? mid, stolen > n / 3 ? 'gold' : 'good', big);
      if (stolen) say(`${tilesText(stolen)} stolen`, 1600);
    }
  }

  const HOW = [(who) => `✂️ ${who} cut your ribbon`, (who) => `🌺 ${who}'s bloom overgrew you`, () => '☄️ Struck from above', () => '🐞 A beetle chewed your ribbon'];
  function cut(j, by, how, now, lost) {
    const tiles = ribbons[j], m = me(), at = bots[j]?.p;
    gl?.shreds(tiles, landColor(j)); gl?.puff(at, landColor(j), 14, 2.6);
    unseed(j, tiles);
    if (bots[j]) bots[j].cutAt = now;
    if (j === m) {
      const n = lost ?? tiles.length;
      banner(HOW[how](by >= 0 ? nameOf(by) : '') + (n ? ` · ${tilesText(n)} lost` : ''), 2000, 'bad'); snd.lost(); buzz([60, 40, 90]); gl?.shake(0.6);
    } else if (by === m) { pop('✂️ Snip!', bots[m]?.p ?? at, 'gold'); snd.snip(); buzz(40); coach?.snip(); } else if (tiles.length > 4) snd.snip(at);
  }

  // ------------------------------------------------------------ sounds: soft plucks and chimes, nothing that drones
  const SCALE = [0, 2, 4, 7, 9], hz = (n) => 293.66 * 2 ** ((12 * Math.floor(n / 5) + SCALE[((n % 5) + 5) % 5]) / 12);   // D major pentatonic
  const snd = (() => {
    const put = (fn, vol = 1, p = null) => {
      let pan = 0;
      if (p && cam) {      // where it is on the screen, and quieter round the back of the planet
        const a = angle(p, cam.p); vol *= clamp(1.25 - a * 0.75, 0.08);
        pan = clamp(dot(p, cross(cam.u, cam.p)) * 1.4, -0.7, 0.7);
      }
      window.Snd?.play((t, K) => fn(t, K, K.at({ pan, room: 'hall', send: 0.22, vol })));
    };
    const bell = (K, dst, t, f, vol, tau) => { K.mode(dst, t, f, vol, tau, { detune: 0.004 }); K.mode(dst, t, f * 2, vol * 0.22, tau * 0.5, { detune: 0.004 }); K.mode(dst, t, f * 3.98, vol * 0.05, tau * 0.18); };
    return {
      note: (n) => put((t, K, d) => bell(K, d, t, hz(n), 0.045, 0.09)),
      bloom: (n, own, p) => put((t, K, d) => {
        const notes = Math.min(6, 2 + Math.floor(Math.log2(Math.max(2, n)) * 0.7)), root = 5 * Math.floor(note / 5);
        for (let k = 0; k < notes; k++) bell(K, d, t + k * 0.055, hz(root + [0, 2, 4, 5, 7, 9][k]), 0.09 - k * 0.006, 0.22 + k * 0.03);
        K.burst(d, t, { type: 'lowpass', f: 900, f1: 380, q: 0.4, vol: Math.min(0.09, 0.03 + n * 0.0005), tau: 0.09 + Math.min(0.12, n * 0.0006), attack: 0.02 });
      }, own ? 1 : 0.32, own ? null : p),
      flourish: (streak, great) => put((t, K, d) => {
        const notes = great ? [5, 7, 9, 10, 12, 14] : [7, 9, 10, 12].slice(0, Math.min(4, streak));
        notes.forEach((n, i) => bell(K, d, t + 0.32 + i * 0.07, hz(n), 0.065, 0.38));
      }),
      beat: (s) => put((t, K, d) => {
        const beats = s > 12 ? 1 : s > 5 ? 2 : 4;
        for (let i = 0; i < beats; i++) bell(K, d, t + i / beats, hz([0, 2, 4, 2][(20 - s + i) % 4]) / 2, 0.055, 0.16);
        if (s <= 5) bell(K, d, t, hz(10 - s), 0.10, 0.23);
      }),
      snip: (p) => put((t, K, d) => { for (const w of [0, 0.06]) K.burst(d, t + w, { type: 'highpass', f: 3200, q: 0.5, vol: 0.08, tau: 0.008 }); bell(K, d, t + 0.07, hz(9), 0.07, 0.12); }, p ? 0.4 : 1, p),
      lost: () => put((t, K, d) => { bell(K, d, t, hz(5), 0.1, 0.16); bell(K, d, t + 0.13, hz(3), 0.1, 0.18); bell(K, d, t + 0.28, hz(0), 0.11, 0.3); K.burst(d, t, { type: 'lowpass', f: 420, q: 0.5, vol: 0.16, tau: 0.06 }); }),
      back: () => put((t, K, d) => { bell(K, d, t, hz(2), 0.06, 0.12); bell(K, d, t + 0.09, hz(5), 0.07, 0.18); }),
      dash: (p, vol = 1) => put((t, K, d) => K.burst(d, t, { type: 'bandpass', f: 520, f1: 260, q: 0.5, vol: 0.13, tau: 0.09, attack: 0.02 }), vol, p),
      bonk: (p) => put((t, K, d) => { K.mode(d, t, 240, 0.16, 0.035); K.mode(d, t, 415, 0.08, 0.025); K.burst(d, t, { type: 'lowpass', f: 700, vol: 0.08, tau: 0.015 }); }, 1, p),
      pod: (vol = 1, p = null) => put((t, K, d) => { bell(K, d, t, hz(7), 0.07, 0.12); bell(K, d, t + 0.08, hz(9), 0.07, 0.2); }, vol, p),
      bomb: (p) => put((t, K, d) => { K.mode(d, t, 110, 0.22, 0.09, { f1: 62 }); K.burst(d, t, { type: 'lowpass', f: 600, vol: 0.12, tau: 0.08 }); }, 1, p),
      rain: (p) => put((t, K, d) => { for (let k = 0; k < 9; k++) K.mode(d, t + k * 0.06 + Math.random() * 0.03, 900 + Math.random() * 900, 0.022, 0.025); }, 1, p),
      wonder: () => put((t, K, d) => [0, 2, 4, 7].forEach((n, k) => bell(K, d, t + k * 0.09, hz(n), 0.07, 0.3))),
      lava: (p) => put((t, K, d) => K.burst(d, t, { type: 'lowpass', f: 260, f1: 120, vol: 0.2, tau: 0.12, buf: 'brown', attack: 0.03 }), 1, p),
      crash: (p) => put((t, K, d) => { K.mode(d, t, 78, 0.24, 0.14, { f1: 40 }); K.burst(d, t, { type: 'lowpass', f: 520, f1: 130, vol: 0.18, tau: 0.13, buf: 'brown' }); }, 1, p),
      tick: () => put((t, K, d) => bell(K, d, t, hz(0), 0.09, 0.1)),
      go: () => put((t, K, d) => [5, 7, 9].forEach((n) => bell(K, d, t, hz(n), 0.08, 0.35))),
      rush: () => put((t, K, d) => [5, 7, 9, 10].forEach((n, k) => bell(K, d, t + k * 0.1, hz(n), 0.08, 0.2))),
      win: () => put((t, K, d) => [0, 2, 4, 5, 7, 9, 10].forEach((n, k) => bell(K, d, t + k * 0.11, hz(n), 0.08, 0.45))),
    };
  })();
  // every second tile of your ribbon plucks a note; the tune wanders up as the loop gets longer, and the bloom resolves it
  function pluck() {
    const n = ribbons[me()].length;
    note = clamp(note + [1, 1, -1, 2, -2, 1][Math.floor(Math.random() * 6)], Math.min(6, Math.floor(n / 6)), 4 + Math.min(8, Math.floor(n / 4)));
    snd.note(note);
  }

  // ------------------------------------------------------------ updates from the server
  function take(d) {
    net = d; netAt = performance.now();
    d.at = d.k.map((k) => ({ p: unit([k[0], k[1], k[2]]), h: null }));
    d.at.forEach((r, i) => { r.h = tangent(r.p, d.k[i].slice(3, 6)); });
    const m = me(), k = d.k[m];
    if (m == null || !k || k[6] === OUT || k[6] === GONE) mine = null;
    else {
      const r = d.at[m], p = d.st === 'play' && !S.paused ? along(r.p, r.h, pace(m) * G.w * LEAD) : r.p;
      if (!mine) mine = { p, h: r.h, d: r.h, dashTo: 0 };
      const off = angle(mine.p, p) / G.w;
      if (off > 3) Object.assign(mine, { p, h: r.h, d: carry(mine.d, mine.p, p) });
      else if (k[6] === KNOCKED) { mine.p = unit(mix(mine.p, 0.5, p, 0.5)); mine.h = mine.d = tangent(mine.p, r.h); }
      else {               // we steer ahead of the server: lean toward where it has us, a little at a time
        const c = clamp(0.1 + off * 0.12, 0, 0.4), q = unit(mix(mine.p, 1 - c, p, c));
        mine.h = carry(mine.h, mine.p, q); mine.d = carry(mine.d, mine.p, q); mine.p = q;
        if (!held) { mine.h = tangent(q, mix(mine.h, 0.75, r.h, 0.25)); mine.d = tangent(q, mix(mine.d, 0.75, r.h, 0.25)); }
      }
    }
    const seen = new Set();
    for (const [id, ...b] of d.bugs || []) {
      const p = unit(b.slice(0, 3)); seen.add(id);
      const o = bugs.get(id); if (o) { o.to = p; o.h = tangent(p, b.slice(3)); } else bugs.set(id, { p, to: p, h: tangent(p, b.slice(3)) });
    }
    for (const id of bugs.keys()) if (!seen.has(id)) bugs.delete(id);
  }

  function fast(d) {
    if (!G || !V() || S.phase !== 'playing') return;
    const whole = catchUp(d.e);
    take(d);
    if ((!whole || d.c.some((c, i) => c !== count[i])) && performance.now() - askedAt > 1500) { askedAt = performance.now(); ctx.input({ sync: true }, true); }
  }

  function render(s, c) {
    const first = !S;
    S = s; ctx = c;
    const v = V();
    if (!v) return;
    if (first || !G || G.f !== v.f || ribbons.length !== v.seats.length) adopt(v);
    else { catchUp(v.e, v.seq); if (v.seq >= seq && !matches(v)) adopt(v); }
    rush = v.rush;
    take(v);
    if (first) {
      const m = me(), home = net.at[m ?? 0].p;
      cam = { p: home, u: tangent(home, G.pts[G.ring[0][0]]), dist: 1, back: 0, intro: false };
      if (m != null && v.st === 'count' && !calm()) {       // fly in from the side of the planet while the clock counts down
        cam.p = along(home, cam.u, -1.3); cam.u = carry(cam.u, home, cam.p); cam.intro = true; cam.dist = 2.4;
      }
      if (m != null && S.phase === 'playing') coach = makeCoach();
      if (v.st === 'count' && m != null) lastCount = 9;
    }
    renderSide();
    $('bmStage').classList.toggle('wild', !!v.goal); $('bmStage').style.setProperty('--goal', pct(v.goal));
    for (const id of ['bmDash', 'bmItem']) $(id).classList.toggle('off', me() == null);
    hud(performance.now(), true);
  }

  // ------------------------------------------------------------ steering
  const pace = (i) => {     // tiles a second, as in bloom.py
    const k = net.k[i], [speed, , dash, , wind, mill, quick, knock] = V().v;
    if (k[6] === KNOCKED) return speed * knock;
    return speed * (rush ? quick : 1) * (perk('mill', V().side[i]) ? mill : 1) * (k[10] > 0 ? wind : 1) * (k[6] === DASHING ? dash : 1);
  };
  const right = () => cross(cam.u, cam.p);
  function stepMine(dt, now) {
    const [, turn, dash] = V().v, m = me();
    if (net.k[m][6] !== KNOCKED) {
      if (held && steer) mine.d = tangent(mine.p, carry(mix(right(), steer[0], cam.u, steer[1]), cam.p, mine.p));
      const a = Math.atan2(dot(mine.p, cross(mine.h, mine.d)), dot(mine.h, mine.d));
      mine.h = spun(mine.p, mine.h, clamp(a, -turn * dt, turn * dt));
    }
    if (!live()) return;
    let v = pace(m);
    if (now < mine.dashTo && net.k[m][6] === OK) v *= dash;     // our own dash starts before the server's word of it
    const q = along(mine.p, mine.h, v * G.w * dt);
    mine.h = carry(mine.h, mine.p, q); mine.d = carry(mine.d, mine.p, q); mine.p = q;
  }
  // a changed heading goes out within 40 ms; a steady one is repeated now and then, in case one got lost
  function send(now) {
    if (!held || !steer || S.phase !== 'playing' || net.st === 'final' || me() == null) return;
    const moved = !sentD || dot(sentD, steer) < 0.9995;
    if (now - sentAt < (moved ? 40 : 260)) return;
    sentAt = now; sentD = steer;
    const at = mine?.p ?? net.at[me()].p;
    ctx.input({ d: tangent(at, carry(mix(right(), steer[0], cam.u, steer[1]), cam.p, at)).map((x) => Math.round(x * 1000) / 1000) });
  }
  const point = (x, y) => { const m = Math.hypot(x, y); if (m > 1e-3) { steer = [x / m, y / m, 0]; held = true; } };

  function dash() {
    const m = me();
    if (m == null || !live() || !mine || net.k[m][8] > 0 || net.k[m][6] !== OK || performance.now() < mine.dashTo) return;
    mine.dashTo = performance.now() + V().v[3] * 1000;
    ctx.input({ dash: 1 }, true); snd.dash(); buzz(20); coach?.dashed();
  }
  function useItem() {
    const m = me();
    if (m == null || !live() || !net.k[m][7]) return;
    ctx.input({ use: 1 }, true);
  }

  function controls(stage) {
    const stick = $('bmStick'), knob = stick.firstElementChild;
    const show = () => {
      const box = stage.getBoundingClientRect(), dx = drag.x - drag.cx, dy = drag.y - drag.cy, m = Math.max(1, Math.hypot(dx, dy) / STICK);
      stick.hidden = false; stick.style.transform = `translate(${drag.cx - box.left}px, ${drag.cy - box.top}px)`;
      knob.style.transform = `translate(${dx / m}px, ${dy / m}px)`;
    };
    stage.addEventListener('contextmenu', (e) => e.preventDefault());
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, .bm-final') || !G) return;
      if (me() == null) { watch = { i: nextWatch(1), at: performance.now() }; return; }
      if (e.pointerType === 'mouse') { e.preventDefault(); if (e.button === 2) useItem(); else dash(); return; }
      if (drag) return;
      drag = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x: e.clientX, y: e.clientY, at: e.timeStamp, far: 0 };
      try { stage.setPointerCapture(e.pointerId); } catch {}
      show();
    });
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') { mouse = e.target.closest('button') ? null : [e.clientX, e.clientY]; return; }
      if (!drag || e.pointerId !== drag.id) return;
      drag.x = e.clientX; drag.y = e.clientY;
      const dx = drag.x - drag.cx, dy = drag.y - drag.cy, m = Math.hypot(dx, dy);
      drag.far = Math.max(drag.far, m);
      if (m > STICK * 1.25) { const k = 1 - STICK * 1.25 / m; drag.cx += dx * k; drag.cy += dy * k; }   // the stick trails the thumb
      if (m > 9) { point(dx, -dy); coach?.steered(); }
      show();
    });
    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      // (the events' own clock: on a slow phone they can be handled well after the finger moved)
      if (e.type === 'pointerup' && drag.far < 10 && e.timeStamp - drag.at < 230 && drag.at - dragEnd > 300) dash();
      if (drag.far >= 10) dragEnd = e.timeStamp;
      drag = null; held = keys.size > 0; stick.hidden = true;
    };
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(ev, up);
    stage.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { mouse = null; held = keys.size > 0; } });
    const keyed = () => {
      let x = 0, y = 0;
      for (const k of keys) { x += KEYS[k][0]; y += KEYS[k][1]; }
      if (x || y) { point(x, y); mouse = null; coach?.steered(); } else held = false;
    };
    onKeyDown = (e) => {
      if (e.target?.closest?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey || S?.phase !== 'playing') return;
      if (KEYS[e.code]) { e.preventDefault(); if (!e.repeat) { keys.add(e.code); keyed(); } }
      else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) dash(); }
      else if (e.code === 'KeyE' || e.code === 'Enter') { if (e.code === 'Enter' && e.target?.closest?.('button')) return; e.preventDefault(); if (!e.repeat) useItem(); }
    };
    onKeyUp = (e) => { if (keys.delete(e.code)) keyed(); };
    onBlur = () => { keys.clear(); held = false; drag = null; mouse = null; stick.hidden = true; };
    addEventListener('keydown', onKeyDown); addEventListener('keyup', onKeyUp); addEventListener('blur', onBlur);
    for (const [id, fn] of [['bmDash', dash], ['bmItem', useItem]]) {
      let tapped = 0;       // a press counts at once; the click is for keyboards and screen readers
      $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tapped = performance.now(); fn(); });
      $(id).addEventListener('click', () => { if (performance.now() - tapped > 600) fn(); });
    }
  }
  function mouseSteer() {
    if (!mouse || me() == null || !mine) return;
    const box = $('bmStage').getBoundingClientRect(), at = (gl || flat)?.screen(mine.p);
    if (!at) return;
    const dx = mouse[0] - box.left - at[0], dy = at[1] - (mouse[1] - box.top);
    if (Math.hypot(dx, dy) > 16) { point(dx, dy * 1.12); coach?.steered(); }
  }

  // ------------------------------------------------------------ every frame
  const nextWatch = (step) => {
    const n = V().seats.length, from = watch?.i ?? 0;
    for (let k = 1; k <= n; k++) { const i = (from + k * step + n) % n; if (net.k[i][6] !== GONE) return i; }
    return from;
  };
  function focus(now) {
    const m = me();
    if (m != null) return mine?.p ?? (net.k[m][6] === GONE ? cam.p : bots[m]?.p ?? net.at[m].p);
    if (!watch || net.k[watch.i][6] === GONE || (now - watch.at > 9000 && net.k[watch.i][6] !== DASHING)) {      // watching: whoever is on the longest ribbon
      let i = 0; ribbons.forEach((r, j) => { if (net.k[j][6] !== GONE && (net.k[i][6] === GONE || r.length > ribbons[i].length)) i = j; });
      watch = { i, at: now };
    }
    return bots[watch.i]?.p ?? net.at[watch.i].p;
  }

  function stepBots(dt, now) {
    const age = live() ? Math.min(0.3, (now - netAt) / 1000 + LEAD) : 0;
    net.k.forEach((k, i) => {
      const b = bots[i] ||= { p: null, h: null, lean: 0, roll: 0, dashAt: -9, bonkAt: -9, cutAt: -9, landAt: -9 };
      b.state = k[6]; b.item = k[7]; b.thorn = k[9]; b.wind = k[10];
      if (k[6] === OUT || k[6] === GONE) return;
      const at = net.at[i], own = i === me() && mine, v = live() ? pace(i) : 0;
      const p = own ? mine.p : along(at.p, at.h, v * G.w * age), h = own ? mine.h : carry(at.h, at.p, p);
      const from = b.h;
      if (!b.p || own || angle(b.p, p) > 4 * G.w) { b.h = h; b.p = p; } else {
        const c = 1 - Math.exp(-dt * 13), q = unit(mix(b.p, 1 - c, p, c));
        b.h = tangent(q, mix(b.h, 1 - c, h, c)); b.p = q;
      }
      const turn = from && dt > 0 ? dot(b.p, cross(from, b.h)) / dt : 0;
      b.lean += (clamp(turn * 0.09, -0.42, 0.42) - b.lean) * (1 - Math.exp(-dt * 9));
      b.speed = v; b.roll += v * dt / 0.36;
    });
    for (const g of bugs.values()) { const c = 1 - Math.exp(-dt * 9); g.p = unit(mix(g.p, 1 - c, g.to, c)); }
  }

  function stepCamera(dt, now) {
    if (net.st === 'final' || S.phase === 'over') {      // step back and let the planet turn
      cam.back = Math.min(1, cam.back + dt / (calm() ? 0.01 : 1.6));
      const q = along(cam.p, right(), 0.24 * dt * (calm() ? 0.4 : 1));
      cam.u = carry(cam.u, cam.p, q); cam.p = q;
      return;
    }
    cam.back = 0;
    let to = focus(now);
    const m = me() ?? watch?.i, b = bots[m];
    if (b?.h && live()) {      // look a little ahead of where it's going
      cam.ahead = tangent(to, mix(cam.ahead ? tangent(to, cam.ahead) : b.h, Math.exp(-dt * 2.2), b.h, 1 - Math.exp(-dt * 2.2)));
      to = along(to, cam.ahead, 0.8 * G.w);
    }
    const a = angle(cam.p, to), h = toward(cam.p, to);
    if (h && a > 1e-6) {
      const q = along(cam.p, h, Math.min(a * (1 - Math.exp(-dt * (cam.intro ? 1.7 : a > 4 * G.w ? 4.5 : 10))), 2.8 * dt));
      cam.u = carry(cam.u, cam.p, q); cam.p = q;
    }
    const want = cam.intro ? 1 + 1.4 * smooth((net.l - (now - netAt) / 1000 - 0.8) / 3) : 1 + (calm() ? 0 : Math.min(0.2, (ribbons[m]?.length || 0) * 0.005));
    cam.dist += (want - cam.dist) * (1 - Math.exp(-dt * (cam.intro ? 5 : 1.2)));
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = clamp((now - last) / 1000, 0, 0.25);
    last = now;
    if (!S || !G || !net || !cam) return;
    if (!S.paused) {
      mouseSteer();
      if (mine) for (let left = dt; left > 1e-6; left -= 0.034) stepMine(Math.min(left, 0.034), now);
      send(now);
    }
    stepBots(dt, now); stepCamera(dt, now);
    (gl || flat)?.draw(dt, now);
    hud(now); drawHints();
  }

  // ------------------------------------------------------------ on top of the picture
  function banner(text, ms = 1200, cls = '') {
    const b = $('bmBanner');
    if (!b) return;
    b.textContent = text; b.className = `bm-banner ${cls}`; b.hidden = false;
    void b.offsetWidth; b.classList.add('show');
    bannerOff = performance.now() + ms;
  }
  let sayOff = 0;
  function say(text, ms = 2600) { const b = $('bmSay'); if (b) { b.textContent = text; b.hidden = false; sayOff = performance.now() + ms; } }
  // a word that rises from a spot on the ground
  function pop(text, p, cls = 'good', size = 0) {
    const at = p && (gl || flat)?.screen(p, 1.1), layer = $('bmPops');
    if (!at || !layer || layer.childElementCount > 8) return;
    const e = ctx.el('b', `bm-pop ${cls}${calm() ? ' still' : ''}`, text);
    e.style.left = `${at[0]}px`; e.style.top = `${at[1]}px`; e.style.fontSize = `${Math.round(20 + Math.min(20, size * 130))}px`;
    layer.append(e);
    const half = e.offsetWidth / 2 + 6;
    e.style.left = clamp(at[0], half, layer.clientWidth - half) + 'px';
    setTimeout(() => e.remove(), 1300);
  }

  // a few words for a first game: one thing at a time, and never again once you've done it
  function makeCoach() {
    let done = {}, on = null, off = 0;
    try { done = JSON.parse(localStorage.getItem('bm.coach') || '{}'); } catch {}
    const save = () => { try { localStorage.setItem('bm.coach', JSON.stringify(done)); } catch {} };
    const tick = (k) => { if (!done[k]) { done[k] = 1; save(); } if (on === k) { on = null; $('bmCoach').hidden = true; } };
    const show = (k, text, ms = 0) => {
      if (done[k] || on === k) return;
      on = k; off = ms ? performance.now() + ms : 0; const c = $('bmCoach'); c.textContent = text; c.hidden = false;
    };
    let steering = 0;       // when they first steered; the hint stays a moment longer
    const touch = window.matchMedia?.('(pointer: coarse)').matches;
    return {
      steered() { steering ||= performance.now(); },
      looped() { tick('loop'); if (V().mode !== 'wild') show('snip', "✂️ Now drive across a rival's ribbon to cut it", 7000); else show('bug', '🐞 Close a loop round a beetle for extra time', 7000); },
      snip() { tick('snip'); }, dashed() { tick('dash'); },
      long() { show('long', '⚠️ Long ribbon! Close the loop before someone crosses it', 5000); },
      item(icon, name, what) { show(`item${icon}`, `${icon} ${name}: ${what}. ${touch ? 'Tap its button' : 'Press E'}`, 5000); },
      tick(now) {
        if (steering && !done.steer && now - steering > 1500) tick('steer');
        if (on && off && now > off) { tick(on); return; }
        if (on || net.st !== 'play' && net.st !== 'count') return;
        const n = ribbons[me()].length;
        if (!done.steer) show('steer', touch ? '👆 Drag anywhere to steer' : '🖱️ Steer with the mouse, or WASD');
        else if (!done.loop && live()) show('loop', n ? '🌸 Now get back to your land to close the loop' : '🌱 Drive off your land, round, and back again');
        else if (!done.dash && done.loop && live() && n > 4) show('dash', touch ? '💨 Tap the button (or anywhere) to dash' : '💨 Click or press Space to dash', 6000);
      },
      swap() { if (on === 'loop') { const n = ribbons[me()].length; $('bmCoach').textContent = n ? '🌸 Now get back to your land to close the loop' : '🌱 Drive off your land, round, and back again'; } },
    };
  }

  function hud(now, force = false) {
    if (!G || !net) return;
    if (me() == null || !live()) danger = homeTile = null;
    nameTags(now);
    if (now > bannerOff) { const b = $('bmBanner'); if (!b.hidden) b.hidden = true; }
    if (now > sayOff && !$('bmSay').hidden) $('bmSay').hidden = true;
    const left = Math.max(0, net.l - (S.paused || S.phase !== 'playing' || net.st === 'final' ? 0 : (now - netAt) / 1000)), m = me();
    if (net.st === 'count' && S.phase === 'playing') {
      const n = Math.ceil(left);
      if (n !== lastCount) { lastCount = n; if (n <= 3 && n > 0) { banner(String(n), 1000, 'count'); snd.tick(); } else if (n > 3) banner('Get ready…', 1000); }
    }
    if (net.st === 'final' || S.phase === 'over') showFinale(now); else if (finale) { finale = null; $('bmFinal').hidden = true; $('bmStage').classList.remove('done'); }
    if (!force && now - hudAt < 100) return;
    hudAt = now;
    const v = V();
    const clock = $('bmClock'), secs = Math.ceil(net.st === 'count' ? v.secs : left);
    clock.textContent = rush && net.st === 'play' && secs <= 5 ? `⏱ ${secs}`
      : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    clock.classList.toggle('low', net.st === 'play' && left < 20);
    updateRush(now, left);
    const lead = leader(), my = m == null ? null : v.side[m];
    const pie = $('bmMine'), s = my ?? lead ?? 0;
    pie.textContent = `${v.mode === 'wild' ? '🌍 ' : lead === s ? '👑 ' : ''}${pct(share(s))}${v.goal ? ` of ${pct(v.goal)}` : ''}`;
    pie.style.setProperty('--c', v.mode === 'wild' ? '#8ce99a' : sideColor(s));
    // the bar: everyone's share of the planet, side by side
    const bar = $('bmBar'), key = count.join();
    if (bar.dataset.key !== key) {
      bar.dataset.key = key;
      const parts = v.mode === 'teams' ? [0, 1].map((x) => [x, sideTotal(x)]) : count.map((c, i) => [i, c]);
      parts.forEach(([i, c], k) => {
        const seg = bar.children[k] || bar.insertBefore(document.createElement('i'), null);
        seg.style.width = `${c / G.n * 100}%`; seg.style.background = v.mode === 'teams' ? TEAMS[i][0] : colorOf(i);
      });
    }
    const won = $('bmWon'), wk = wonders.map((w) => `${w[0]}${w[2]}`).join();
    if (won.dataset.key !== wk) {
      won.dataset.key = wk; won.textContent = '';
      for (const [kind, , side] of wonders) {
        const e = ctx.el('span', side < 0 ? '' : 'on', WONDERS[kind][0]);
        e.style.setProperty('--c', side < 0 ? '#ffffff30' : v.mode === 'wild' ? '#8ce99a' : sideColor(side));
        e.title = `${WONDERS[kind][1]}: ${WONDERS[kind][2]}${side < 0 ? '' : ` (${v.mode === 'wild' ? 'ours' : sideName(side)})`}`; won.append(e);
      }
    }
    if (m != null) {
      const k = net.k[m], wait = Math.max(0, k[8] / 10 - (now - netAt) / 1000), full = v.v[8] * (perk('spring', my) ? 0.5 : 1);
      const d = $('bmDash'), ready = net.st === 'play' && !wait && k[6] !== OUT;
      d.classList.toggle('ready', ready); d.style.setProperty('--k', ready ? 1 : clamp(1 - wait / full));
      const it = $('bmItem'), item = k[7] ? ITEMS[k[7] - 1] : null;
      if (it.dataset.item !== String(k[7])) { it.dataset.item = k[7]; it.hidden = !item; if (item) { it.firstElementChild.textContent = item[0]; it.title = `${item[1]}: ${item[2]} (E)`; it.setAttribute('aria-label', `Use ${item[1]}`); } }
      const buff = [k[9] > 0 ? `🛡️ ${Math.ceil(k[9] / 10)}` : '', k[10] > 0 ? `🍃 ${Math.ceil(k[10] / 10)}` : '', k[6] === OUT ? `🌱 Back in ${Math.max(1, Math.ceil(k[11] / 10))}` : ''].filter(Boolean).join('  ');
      const bf = $('bmBuff'); if (bf.textContent !== buff) { bf.textContent = buff; bf.hidden = !buff; }
      if (S.phase === 'playing') { coach?.tick(now); coach?.swap(); }
      threat();
    } else if (watch) { const e = $('bmSay'); const text = `👁 Watching ${nameOf(watch.i)}`; if (sayOff < now) { e.textContent = text; e.hidden = false; sayOff = now + 400; } }
    if (now - radarAt > (window.gfxLevel?.() === 'low' ? 260 : 160)) { radarAt = now; radar(); }
    sideScores();
  }

  let sunset = 0, lastBeat = 21, lastLead = null, nextLead = 0;
  function updateRush(now, left) {
    const gap = $('bmGap'), clock = $('bmClock'), active = rush && net.st === 'play';
    gap.hidden = !active;
    clock.classList.toggle('last', active && left <= 5);
    if (!active) return;
    sunset = smooth(1 - left / 20);
    const rank = sides().sort((a, b) => sideTotal(b) - sideTotal(a));
    const [first, second] = rank, my = V().side[me()];
    if (second == null) { gap.hidden = true; return; }
    const ahead = sideTotal(first) - sideTotal(second);
    const behind = my == null ? 0 : sideTotal(first) - sideTotal(my);
    const lead = ahead > 0 ? first : null;
    gap.textContent = behind ? `${tilesText(behind)} behind ${sideName(first)}` : !ahead ? 'Tied for first'
      : `${my == null ? sideName(first) + ' leads' : 'Leading'} by ${tilesText(ahead)}`;
    if (!live()) return;
    const secs = Math.ceil(left);
    if (secs > 0 && secs < lastBeat) { lastBeat = secs; snd.beat(secs); }
    if (lead != null && lead !== lastLead) {
      if (lastLead != null && now >= nextLead && now >= bannerOff && left > 5) {
        banner(`${sideName(lead)} takes the lead!`, 1100, 'lead');
        nextLead = now + 3500;
      }
      lastLead = lead;
    }
  }

  // names ride above the robots; a rival who is after your ribbon turns red, and gets an arrow when they're off the screen
  let danger = null;
  function threat() {
    const m = me(), mineR = ribbons[m]; danger = null;
    homeTile = null;
    if (!mineR.length || !mine || !live()) return;
    let nearest = -Infinity;
    for (let t = 0; t < G.n; t++) if (ours(t, m)) {
      const score = dot(mine.p, G.pts[t]);
      if (score > nearest) { nearest = score; homeTile = t; }
    }
    if (net.k[m][9] > 0) return;
    let best = 7 * G.w;
    const near = (p, h, who) => {
      for (const t of mineR) {
        const a = angle(p, G.pts[t]); if (a >= best) continue;
        const to = toward(p, G.pts[t]); if (to && h && dot(to, h) < 0.3 && a > 2 * G.w) continue;
        best = a; danger = { ...who, tile: t };
      }
    };
    bots.forEach((b, i) => { if (b?.p && foe(i, m) && b.state !== OUT && b.state !== GONE) near(b.p, b.h, { i, p: b.p }); });
    for (const g of bugs.values()) near(g.p, g.h, { bug: true, p: g.p });
  }
  // Project the same guidance and flower wave onto both views.
  let flowers = [], homeTile = null;
  function drawHints() {
    const view = gl || flat, canvas = $('bmHints'), g = canvas.getContext('2d');
    if (!view || !g) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, px = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * px) || canvas.height !== Math.round(h * px)) {
      canvas.width = Math.round(w * px); canvas.height = Math.round(h * px);
      g.setTransform(px, 0, 0, px, 0, 0);
    }
    g.clearRect(0, 0, w, h);
    if (net.st !== 'play' || S.phase !== 'playing') return;
    const now = T(), still = calm();
    flowers = flowers.filter((f) => {
      const age = (now - f.at) / 0.78;
      if (age >= 1) return false;
      if (age < 0) return true;
      const [x, y, visible] = view.screen(G.pts[f.t], 0.48);
      if (!visible) return true;
      const size = f.size * (still ? 6 : 10 * smooth(age * 4));
      g.save(); g.translate(x, y); g.globalAlpha = 1 - smooth((age - 0.4) / 0.6);
      g.fillStyle = f.gold ? '#fff2ac' : '#fff7fb';
      for (let j = 0; j < 5; j++) {
        g.rotate(Math.PI * 0.4); g.beginPath(); g.ellipse(0, size * 0.6, size * 0.32, size * 0.55, 0, 0, 7); g.fill();
      }
      g.fillStyle = '#ff922b'; g.beginPath(); g.arc(0, 0, size * 0.4, 0, 7); g.fill(); g.restore();
      return true;
    });
    for (const [i, ribbon] of ribbons.entries()) {
      const thorn = net.k[i][9] > 0;
      if (!thorn && (!danger || i !== me())) continue;
      for (const t of ribbon) {
        if (!thorn && t !== danger.tile && !G.ring[danger.tile].includes(t)) continue;
        const [x, y, visible] = view.screen(G.pts[t], 0.23);
        if (!visible || x < -60 || y < -60 || x > w + 60 || y > h + 60) continue;
        const points = G.corners[t].map((c) => view.screen(c, 0.23));
        g.beginPath();
        for (const [a, b] of points) g.lineTo(a, b);
        g.closePath();
        g.lineWidth = 4; g.strokeStyle = thorn ? '#164725' : '#92143a'; g.stroke();
        g.lineWidth = 2; g.strokeStyle = thorn ? '#bbf76a' : '#fff4dc'; g.stroke();
        if (thorn) {
          g.fillStyle = '#bdff68';
          for (let j = 0; j < points.length; j += 2) {
            const [a, b] = points[j];
            g.beginPath(); g.ellipse(a, b, 5, 2.6, Math.atan2(b - y, a - x) + 0.8, 0, 7); g.fill();
          }
        } else {
          g.fillStyle = '#ff184b88'; g.fill();
          if (t === danger.tile) {
            g.fillStyle = '#a30c32'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill();
            g.fillStyle = '#fff'; g.font = 'bold 16px system-ui'; g.textAlign = 'center'; g.fillText('!', x, y + 6);
          }
        }
      }
    }
    if (mine && homeTile != null && ribbons[me()]?.length) {
      const dir = toward(mine.p, G.pts[homeTile]);
      if (!dir) return;
      const [x, y, visible] = view.screen(mine.p, 0.45);
      if (!visible) return;
      const [tx, ty] = view.screen(along(mine.p, dir, G.w), 0.45);
      const a = Math.atan2(ty - y, tx - x), dist = clamp(Math.hypot(tx - x, ty - y) * 1.35, 40, 70);
      g.save(); g.translate(x + dist * Math.cos(a), y + dist * Math.sin(a));
      g.fillStyle = '#102634df'; g.strokeStyle = '#c5ffaf'; g.lineWidth = 1.6;
      g.rotate(a); g.beginPath(); g.arc(0, 0, 11, 0.65, Math.PI * 2 - 0.65); g.lineTo(18, 0); g.closePath(); g.fill(); g.stroke();
      g.rotate(-a); g.fillStyle = '#c5ffaf'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(0, -6); g.lineTo(6, 0); g.lineTo(4, 0); g.lineTo(4, 5); g.lineTo(-4, 5); g.lineTo(-4, 0); g.fill(); g.restore();
    }
  }

  function nameTags(now) {
    const layer = $('bmNames'), view = gl || flat;
    if (!layer || !view) return;
    const lead = V().mode === 'wild' ? null : leader(), w = layer.clientWidth, h = layer.clientHeight, show = S.phase === 'playing' && net.st !== 'final';
    V().seats.forEach((_, i) => {
      let e = labels[i];
      if (!e) {
        e = labels[i] = ctx.el('span', `bm-name${i === me() ? ' me' : ''}`);
        const mk = ctx.mark(V().seats[i]); mk.style.color = landColor(i);
        e.append(mk, i === me() ? 'You' : nameOf(i)); layer.append(e);
      }
      const b = bots[i], on = show && b?.p && b.state !== OUT && b.state !== GONE && (i !== me() || net.st === 'count');
      const at = on ? view.screen(b.p, 1.55) : null;
      if (!at || !at[2]) { if (!e.hidden) e.hidden = true; return; }
      e.hidden = false; e.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -100%)`;
      e.classList.toggle('after', danger?.i === i); e.classList.toggle('lead', V().side[i] === lead);
    });
    const arrow = $('bmArrow');
    let at = danger && show ? view.screen(danger.p, 0.5) : null;
    const inside = at && at[2] && at[0] > 14 && at[0] < w - 14 && at[1] > 14 && at[1] < h - 14;
    if (!at || inside) { if (!arrow.hidden) arrow.hidden = true; return; }
    const to = toward(cam.p, danger.p) || cam.u, x = dot(to, right()), y = -dot(to, cam.u), k = Math.min((w / 2 - 30) / Math.max(0.01, Math.abs(x)), (h / 2 - 44) / Math.max(0.01, Math.abs(y)));
    arrow.hidden = false; arrow.style.color = danger.bug ? '#ff8787' : landColor(danger.i);
    arrow.style.transform = `translate(${w / 2 + x * k}px, ${h / 2 + y * k}px) translate(-50%, -50%) rotate(${Math.atan2(y, x)}rad)`;
  }

  // the whole planet on one disc (equal areas: a patch looks as big as it is, wherever it is), you in the middle
  function radar() {
    const cv = $('bmRadar'), g = cv?.getContext?.('2d');
    if (!g) return;
    const size = cv.clientWidth || 88, px = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(size * px)) cv.width = cv.height = Math.round(size * px);
    const R = cv.width / 2, r = R - 2 * px, c = mine?.p ?? cam.p, up = carry(cam.u, cam.p, c), rt = cross(up, c), d = Math.max(1.6, r * 2 / Math.sqrt(G.n) * 1.12);
    const at = (p) => {
      const x = dot(rt, p), y = dot(up, p), k = Math.sqrt(Math.max(0, (1 - dot(c, p)) / 2)) * r / Math.max(1e-6, Math.hypot(x, y));
      return [R + x * k, R - y * k];
    };
    const tint = V().seats.map((_, i) => landColor(i));
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#0d0b1cd8'; g.beginPath(); g.arc(R, R, R, 0, 7); g.fill();
    for (let t = 0; t < G.n; t++) {
      const o = rib[t] || land[t];
      if (!o) continue;
      const [x, y] = at(G.pts[t]);
      g.globalAlpha = rib[t] ? 1 : 0.72; g.fillStyle = tint[o - 1]; g.fillRect(x - d / 2, y - d / 2, d, d);
      if (rib[t]) { g.fillStyle = '#ffffff90'; g.fillRect(x - d / 4, y - d / 4, d / 2, d / 2); }
    }
    g.globalAlpha = 1;
    const dotAt = (p, color, s, edge) => { const [x, y] = at(p); g.beginPath(); g.arc(x, y, s * px, 0, 7); g.fillStyle = color; g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = 1.2 * px; g.stroke(); } };
    if (danger) dotAt(G.pts[danger.tile], '#ff385d', 3, '#fff');
    for (const [, t] of net.pods || []) dotAt(G.pts[t], '#fff', 1.8);
    for (const [, t, side] of wonders) dotAt(G.pts[t], side < 0 ? '#cfc8da' : V().mode === 'wild' ? '#8ce99a' : sideColor(side), 2.8, '#fff');
    for (const f of falling) dotAt(G.pts[f.t], '#ff5a3c', 3 + Math.sin(performance.now() / 90));
    for (const b of bugs.values()) dotAt(b.p, '#ff6b6b', 2.4, '#1b1020');
    bots.forEach((b, i) => { if (b?.p && b.state !== OUT && b.state !== GONE && i !== me()) dotAt(b.p, landColor(i), 2.8, danger?.i === i ? '#ff3b3b' : '#1b1020'); });
    if (mine) {
      const a = Math.atan2(dot(mine.h, rt), dot(mine.h, up));
      g.save(); g.translate(R, R); g.rotate(a); g.scale(px, px); g.beginPath(); g.moveTo(0, -6); g.lineTo(4.4, 4.4); g.lineTo(0, 2); g.lineTo(-4.4, 4.4); g.closePath();
      g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#1b1020'; g.lineWidth = 1; g.stroke(); g.restore();
    }
  }

  // the last word: the shares count up while the planet turns
  const AWARDS = {
    best: ['🌍 World Gardener', 'tile'], cuts: ['✂️ Ribbon Reaper', 'cut'],
    stolen: ['🦝 Garden Thief', 'tile'], best_streak: ['🛡️ Untouchable', 'loop'],
    bugs: ['🐞 Bug Catcher', 'beetle'],
  };

  // Shared by the turning planet and the room's results card, beside Rematch.
  function gardenResults(stats = true) {
    const v = V(), box = ctx.el('section', 'bm-awards');
    if (Object.keys(v.awards || {}).length) {
      box.append(ctx.el('h3', '', 'Garden Awards'));
      for (const [key, [label, unit]] of Object.entries(AWARDS)) {
        if (!v.awards[key]) continue;
        const [n, seats] = v.awards[key], row = ctx.el('div', 'bm-prize');
        row.append(ctx.el('b', '', label), ctx.el('span', '', `${seats.map(nameOf).join(', ')} · ${n} ${unit}${n === 1 ? '' : 's'}`));
        box.append(row);
      }
    }
    if (stats) {
      const details = ctx.el('details');
      details.append(ctx.el('summary', '', 'Player stats'));
      v.stats.forEach(([cuts, lost, best, stolen, longest, loops, bugs, , streak], i) => {
        if (v.k[i][6] === GONE) return;
        const line = ctx.el('div', 'bm-stat');
        const score = v.mode === 'wild' ? `${bugs} beetles` : `${cuts} cuts · ${stolen} stolen`;
        line.append(ctx.el('b', '', `${nameOf(i)} · ${tilesText(v.c[i])}`),
          `${loops} loops · best ${tilesText(best)} · streak ${streak || 0} · ${score} · ${lost} lost · longest ribbon ${longest}`);
        details.append(line);
      });
      box.append(details);
    }
    return box;
  }

  function showFinale(now) {
    const box = $('bmFinal'), v = V();
    if (!finale) {
      const wild = v.mode === 'wild', list = wild ? v.seats.map((_, i) => [net.c[i], i]) : sides().map((s) => [sideTotal(s), s]);
      list.sort((a, b) => b[0] - a[0]);
      box.textContent = ''; box.hidden = false; $('bmStage').classList.add('done');
      if (wild) box.append(ctx.el('b', 'bm-goal', `🌍 ${pct(share(0))} in bloom`));
      const rows = list.map(([n, s]) => {
        const row = ctx.el('div', 'bm-row'), fill = ctx.el('i'), track = ctx.el('span', 'bm-track'), num = ctx.el('b', '', '0%'), name = ctx.el('span', 'bm-who');
        const seat = wild ? s : v.side.indexOf(s);
        name.append(...(v.mode === 'teams' ? [] : [ctx.mark(v.seats[seat])]), wild ? nameOf(s) : sideName(s));
        fill.style.background = wild ? colorOf(s) : sideColor(s); track.append(fill); row.append(name, track, num); box.append(row);
        return { row, fill, num, share: n / G.n, s };
      });
      const reveal = ctx.el('div', 'bm-reveal');
      if (!wild && list.length > 1) {
        const gap = list[0][0] - list[1][0];
        reveal.append(ctx.el('div', 'bm-margin', gap ? `Won by ${tilesText(gap)}` : 'Tied for first'));
      }
      reveal.hidden = true; box.append(reveal);
      finale = { at: now, rows, reveal, done: S.phase === 'over' || calm(), wild };
    }
    const k = finale.done ? 1 : smooth((now - finale.at - 700) / 2600), top = Math.max(0.01, ...finale.rows.map((r) => r.share));
    if (k === 1 && v.awards && !finale.awards) {
      finale.awards = gardenResults(false);
      finale.reveal.append(finale.awards);
      finale.reveal.hidden = false;
    }
    if (finale.k === k) return;
    finale.k = k;
    for (const r of finale.rows) { r.num.textContent = `${(r.share * k * 100).toFixed(k === 1 ? 0 : 1)}%`; r.fill.style.width = `${r.share * k / top * 100}%`; }
    if (k === 1 && !finale.rung) {
      finale.rung = true;
      const lead = leader();
      if (!finale.wild && lead != null) finale.rows.find((r) => r.s === lead)?.row.classList.add('won');
      if (S.phase !== 'over') { snd.win(); if (me() != null && (finale.wild ? V().ok : lead === v.side[me()])) ctx.confetti(); }
    }
  }

  // ------------------------------------------------------------ beside the board
  let rows = [];
  function renderSide() {
    const box = $('bmSeats'), v = V();
    if (!box) return;
    box.textContent = ''; rows = [];
    for (const [i, id] of v.seats.entries()) {
      const row = ctx.el('div', 'lr-row bm-seat'), num = ctx.el('b'), small = ctx.el('small', 'hint');
      row.append(ctx.mark(id), ctx.el('span', 'grow', nameOf(i)), small, num);
      if (v.mode === 'teams') row.style.boxShadow = `inset 3px 0 ${TEAMS[v.side[i]][0]}`;
      const st = v.stats[i];
      small.textContent = [st[0] ? `✂️ ${st[0]}` : '', st[6] ? `🐞 ${st[6]}` : '', st[2] ? `best ${(st[2] / G.n * 100).toFixed(0)}%` : ''].filter(Boolean).join(' · ');
      box.append(row); rows[i] = { row, num };
    }
    sideScores();
  }
  function sideScores() {
    rows.forEach((r, i) => {
      const text = pct(count[i] / G.n);
      if (r.num.textContent !== text) r.num.textContent = text;
      r.row.classList.toggle('out', net.k[i]?.[6] === GONE);
    });
  }

  function mount(main, side) {
    S = ctx = net = G = gl = flat = mine = cam = steer = sentD = mouse = drag = coach = finale = watch = danger = null;
    seq = -1; bots = []; labels = []; falling = []; wonders = []; ribbons = []; rows = []; bugs = new Map(); keys = new Set();
    held = rush = false; hudAt = radarAt = bannerOff = sayOff = askedAt = lastCount = dragEnd = adopted = 0; note = 2;
    lastBeat = 21; sunset = nextLead = 0; lastLead = homeTile = null; flowers = [];
    t0 = last = performance.now();
    main.innerHTML = `<div class="bm"><div class="bm-stage" id="bmStage">
      <canvas id="bmHints" aria-hidden="true"></canvas>
      <div class="bm-names" id="bmNames"></div><div class="bm-names" id="bmPops"></div>
      <div class="bm-top"><canvas class="bm-radar" id="bmRadar" aria-label="The whole planet"></canvas>
        <div class="bm-info"><div class="bm-bar" id="bmBar"></div><div class="bm-line"><b id="bmMine"></b><b id="bmClock"></b><span class="bm-won" id="bmWon"></span></div>
          <div class="bm-buff" id="bmGap" hidden></div>
          <div class="bm-buff" id="bmBuff" hidden></div></div></div>
      <svg class="bm-arrow" id="bmArrow" viewBox="-16 -16 32 32" hidden aria-hidden="true"><path d="M13 0 L-7 -11 L-3 0 L-7 11 Z" fill="currentColor" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>
      <div class="bm-banner" id="bmBanner" hidden></div>
      <div class="bm-final" id="bmFinal" hidden></div>
      <div class="bm-notes"><div class="bm-say" id="bmSay" hidden></div><div class="bm-coach" id="bmCoach" role="status" hidden></div></div>
      <div class="bm-stick" id="bmStick" hidden><i></i></div>
      <div class="bm-btns"><button id="bmItem" type="button" hidden><span></span><kbd>E</kbd></button><button id="bmDash" type="button" aria-label="Dash"><span>💨</span><kbd>Space</kbd></button></div>
    </div></div>`;
    side.innerHTML = `<div class="panel"><h3>🌍 Planet Bloom</h3><div id="bmSeats"></div>
      <p class="hint left">Leave your land, drive a loop and come back: everything inside blooms for you. Drag, use the mouse, or WASD to steer; 💨 dashes (tap, click or Space); E uses your item.</p></div>`;
    const stage = $('bmStage');
    Kit.fit(stage, { fill: true, min: 260, maxAspect: 2.4 });
    controls(stage);
    ro = window.ResizeObserver ? new ResizeObserver(() => (gl || flat)?.resize()) : null;
    ro?.observe(stage);
    const revive = () => GL3.revive(stage, {
      build: () => { gl?.dispose(); gl = null; return (gl = make3d(stage, revive)); },
      flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose(); flat = null; },
    });
    // (the 3D view is built from the planet, so it waits for the first full view)
    const ready = () => new Promise((ok) => { const look = () => (G || !stage.isConnected ? ok() : setTimeout(look, 15)); look(); });
    GL3.load().then(ready).then(() => { if (stage.isConnected && !gl) revive(); })
      .catch(() => ready().then(() => { if (stage.isConnected && !gl && !flat) flat = make2d(stage); }));
    raf = requestAnimationFrame(loop);
  }

  function unmount() {
    cancelAnimationFrame(raf); ro?.disconnect();
    removeEventListener('keydown', onKeyDown); removeEventListener('keyup', onKeyUp); removeEventListener('blur', onBlur);
    gl?.dispose(); flat?.dispose(); gl = flat = S = net = G = null;
    window.Snd?.stopAll();
  }

  // ------------------------------------------------------------ the 3D view
  // One tile is one unit wide, so the planet's radius is R = 1 / G.w. The ground is a single mesh: what each tile looks
  // like is worked out in the vertex shader from two small textures (a texel per tile), so a bloom of 300 tiles costs one
  // 30 KB upload and its wave, bounce and flash run on the GPU. The plants read the same texels to grow, wilt and duck.
  //   uA: whose land it is, whose it was, when the bloom reached it, the ribbon on it (1024 × seat + its place in line)
  //   uB: when the ribbon was laid, when it last burned
  const TEXELS = `
    uniform highp sampler2D uA, uB; uniform vec2 uSize; uniform float uT; uniform vec3 uPal[7];
    vec4 texel(highp sampler2D s, float id) { return texture2D(s, (vec2(floor(mod(id + 0.5, uSize.x)), floor((id + 0.5) / uSize.x)) + 0.5) / uSize); }
    vec3 tint(float k) { return uPal[int(k + 0.5)]; }\n`;

  function make3d(stage, revive) {
    const r = GL3.renderer({}, { onLost: revive });
    if (!r) return null;
    if (!r.capabilities.vertexTextures) { r.dispose(); return null; }
    const low = GL3.level() === 'low', R = 1 / G.w, V3 = THREE.Vector3, C = (c) => (c?.isColor ? c : new THREE.Color(c)), WHITE = C('#ffffff');
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.5, 900), canvas = r.domElement;
    scene.background = C('#0a0819');
    canvas.className = 'bm-canvas'; stage.prepend(canvas);
    const st = GL3.stage(r, scene, {
      exposure: 1.12, hemi: [0xe4ecff, 0x4a3a6e, 0.72], fog: false, sky: null,
      key: { color: 0xfff0d8, i: 1.02, pos: [0, 40, 0], area: 10.5, near: 4, far: 52, map: 1024 },
      env: { walls: 0x6d6788, lamp: 0xffffff, glow: 1.5, accent: 0x9aa4ff, floor: 0x4b4468 },
    });
    const daylight = st.key.color.clone(), gold = C('#ffba75'), dayAir = C('#8fb4ff'), duskAir = C('#ff9954');
    const N = V().seats.length, tints = Array.from({ length: N }, (_, i) => C(landColor(i)));

    // ---- pieces
    const parts = [];      // geometries and materials nobody else frees
    const v = new V3(), v1 = new V3(), v2 = new V3(), v3 = new V3(), M = new THREE.Matrix4(), Z = new THREE.Color(), O3 = new THREE.Object3D();
    const vec = (o, a, k = 1) => o.set(a[0] * k, a[1] * k, a[2] * k);
    // many geometries as one, each part in its own colour (or shaded by a function of its points)
    function merge(list) {
      const pos = [], nor = [], col = [], idx = [];
      for (const [g, color, ...moves] of list) {
        for (const [how, ...a] of moves) g[how](...a);
        const P = g.attributes.position, Q = g.attributes.normal, base = pos.length / 3, fixed = typeof color === 'function' ? null : C(color);
        for (let i = 0; i < P.count; i++) {
          pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(Q.getX(i), Q.getY(i), Q.getZ(i));
          const c = fixed || color(P.getX(i), P.getY(i), P.getZ(i)); col.push(c.r, c.g, c.b);
        }
        if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(base + i);
        g.dispose();
      }
      const out = new THREE.BufferGeometry();
      for (const [name, a] of [['position', pos], ['normal', nor], ['color', col]]) out.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
      out.setIndex(idx); parts.push(out);
      return out;
    }
    const box = (...a) => new THREE.BoxGeometry(...a), ball = (rad, w = 14, h = 10, ...a) => new THREE.SphereGeometry(rad, w, h, ...a);
    const tube = (a, b, h, n = 12, ...x) => new THREE.CylinderGeometry(a, b, h, n, 1, ...x), chunk = (rad, d = 0) => new THREE.IcosahedronGeometry(rad, d);
    const keep = (m) => { parts.push(m); return m; };
    const solid = keep(low ? new THREE.MeshLambertMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.04, envMapIntensity: 0.55 }));
    // Every shader is compiled while the page waits, so the materials share them: all that glows uses one, all that is matte
    // another. For that their shapes always carry colours (plain() makes them white), and nothing new turns up mid-game.
    const lit = (color, o = {}) => keep(new THREE.MeshBasicMaterial({ color, vertexColors: true, toneMapped: false, ...o }));
    const matte = (color, o = {}) => keep(new THREE.MeshLambertMaterial({ color, vertexColors: true, ...o }));
    const plain = (g) => merge([[g, WHITE]]);
    const mesh = (g, m, shadow = true) => { const o = new THREE.Mesh(g, m); o.castShadow = shadow && !low; return o; };
    // stands o on the ground at p, facing h, `up` units above it
    const stand = (o, p, h, up = 0, size = 1) => {
      const x = cross(p, h);
      o.matrixAutoUpdate = false; o.matrix.makeBasis(vec(v1, x, size), vec(v2, p, size), vec(v3, h, size)).setPosition(p[0] * (R + up), p[1] * (R + up), p[2] * (R + up));
      o.matrixWorldNeedsUpdate = true;
    };
    const facing = (t) => tangent(G.pts[t], G.pts[G.ring[t][0]]);

    // ---- the ground
    const TW = 64, TH = Math.ceil(G.n / TW), A = new Float32Array(TW * TH * 4), B = new Float32Array(TW * TH * 4);
    const tex = [A, B].map((a) => { const t = keep(new THREE.DataTexture(a, TW, TH, THREE.RGBAFormat, THREE.FloatType)); t.minFilter = t.magFilter = THREE.NearestFilter; return t; });
    const ROCK = C('#867b92'), vivid = (c, k = 1.45) => { const top = Math.max(c.r, c.g, c.b) || 1; return new THREE.Color((c.r / top) ** k * top, (c.g / top) ** k * top, (c.b / top) ** k * top); };   // the same hue, less white in it
    const U = {
      uA: { value: tex[0] }, uB: { value: tex[1] }, uSize: { value: new THREE.Vector2(TW, TH) }, uT: { value: 0 }, uFlash: { value: calm() ? 0.15 : 1 },
      uPal: { value: [ROCK, ...Array.from({ length: 6 }, (_, i) => (tints[i] ? tints[i].clone().multiplyScalar(0.62).lerp(C('#1d6b3a'), 0.1) : ROCK))] },
      uSilk: { value: [ROCK, ...Array.from({ length: 6 }, (_, i) => vivid(tints[i] || ROCK))] },
      uFeet: { value: Array.from({ length: 6 }, () => new V3(0, 0, 0)) }, uAir: { value: C('#8fb4ff').multiplyScalar(0.2) },
    };
    // adds code to a stock material: after each named shader chunk, sharing the uniforms above
    function patch(mat, key, head, vertex, fragment = [], own = {}) {
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U, own);
        for (const [where, list] of [['vertexShader', vertex], ['fragmentShader', fragment]]) {
          if (list.length) sh[where] = (where === 'vertexShader' ? head : 'varying vec3 vGlow;\n') + list.reduce((s, [c, code]) => s.replace(`#include <${c}>`, `#include <${c}>\n${code}`), sh[where]);
        }
      };
      mat.customProgramCacheKey = () => `bloom:${key}`;
      return keep(mat);
    }
    (function layTiles() {
      const pos = [], nor = [], col = [], at = [], top = [], idx = [];
      for (let t = 0; t < G.n; t++) {
        const p = G.pts[t], m = G.corners[t].length, base = pos.length / 3, jitter = 0.9 + 0.2 * rnd(t), h = (rnd(t + 0.37) - 0.5) * 0.07;
        const put = (dir, rad, n, shade, lift) => {
          pos.push(dir[0] * rad, dir[1] * rad, dir[2] * rad); nor.push(n[0], n[1], n[2]); at.push(p[0], p[1], p[2], t); top.push(lift);
          const s = shade * jitter; col.push(s, s, s);
        };
        put(p, R + h + 0.03, p, 1.08, 1);
        for (const [k, down, slope, shade, lift] of [[0.84, 0, 0.12, 0.98, 1], [0.95, 0.07, 0.9, 0.66, 1], [0.95, 0.5, 2, 0.25, 0]]) {
          for (const c of G.corners[t]) { const dir = unit(mix(p, 1 - k, c, k)), out = toward(p, c); put(dir, R + h - down, unit(mix(p, 1, out, slope)), shade, lift); }
        }
        for (let k = 0; k < m; k++) {
          const q = (k + 1) % m; idx.push(base, base + 1 + k, base + 1 + q);
          for (let ringNo = 0; ringNo < 2; ringNo++) {
            const a = base + 1 + ringNo * m + k, b = base + 1 + ringNo * m + q, c = a + m, d = b + m;
            idx.push(a, c, d, a, d, b);
          }
        }
      }
      const g = keep(new THREE.BufferGeometry());
      for (const [name, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aTile', at, 4], ['aTop', top, 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
      g.setIndex(idx);
      const mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'ground', `
        attribute vec4 aTile; attribute float aTop; varying vec3 vGlow; uniform vec3 uAir, uSilk[7]; uniform float uFlash; ${TEXELS}`, [
        ['color_vertex', `
          vec4 sa = texel(uA, aTile.w), sb = texel(uB, aTile.w);
          float age = uT - sa.b, on = smoothstep(0.0, 0.12, age), green = mix(step(0.5, sa.g), step(0.5, sa.r), on);
          float seat = floor(sa.a / 1024.0), nth = mod(sa.a, 1024.0), silk = step(0.5, seat);
          float hot = uT > sb.g ? exp((sb.g - uT) * 0.55) : 0.0;
          vec3 soil = mix(tint(sa.g), tint(sa.r), on) * mix(1.0, 0.42, hot);
          vec3 thread = uSilk[int(seat + 0.5)];
          float beat = 0.5 + 0.5 * sin(uT * 7.0 - nth * 0.6);
          vColor = mix(soil, thread * 0.55, silk) * color;
          float flash = age > 0.0 ? exp(-age * 4.2) * step(0.5, sa.r) * uFlash : 0.0;
          vGlow = (thread * silk * (0.2 + 0.42 * beat * uFlash) + (tint(sa.r) + 0.14) * flash * 0.95 + vec3(1.0, 0.22, 0.03) * hot * 0.8) * color;`],
        ['begin_vertex', `
          float hop = clamp(age / 0.5, 0.0, 1.0), laid = clamp((uT - sb.r) / 0.32, 0.0, 1.0);
          transformed += aTile.xyz * aTop * (0.11 * green + 0.34 * sin(hop * 3.1416) * (1.0 - hop * 0.5) * step(0.5, sa.r) * uFlash
            + silk * (0.08 + 0.2 * sin(laid * 3.1416)) - 0.14 * hot);`],
        ['project_vertex', `
          float rim = 1.0 - clamp(dot(normalize(normalMatrix * aTile.xyz), normalize(-mvPosition.xyz)), 0.0, 1.0);
          vGlow += uAir * rim * rim * rim;`],
      ], [['emissivemap_fragment', 'totalEmissiveRadiance += vGlow;']]);
      const o = mesh(g, mat, false); o.receiveShadow = !low; o.frustumCulled = false; scene.add(o);
      scene.add(mesh(plain(ball(R - 0.14, 48, 32)), matte('#2a2140'), false));
    })();
    function upload() {
      for (let t = 0, k = 0; t < G.n; t++, k += 4) {
        A[k] = land[t]; A[k + 1] = was[t]; A[k + 2] = born[t]; A[k + 3] = rib[t] ? rib[t] * 1024 + order[t] : 0;
        B[k] = seeded[t]; B[k + 1] = burnt[t];
      }
      tex[0].needsUpdate = tex[1].needsUpdate = true;
    }

    // ---- what grows on it. Every tile has its own fixed spots; each seat has one mesh of flowers and one of trees, filled
    // with the spots of its tiles on this side of the planet (plantOut)
    const SPOTS = low ? 2 : 4, spots = new Float32Array(G.n * (SPOTS + 1) * 16), hasTree = new Uint8Array(G.n), hasRock = [];
    for (let t = 0; t < G.n; t++) {
      const p = G.pts[t], e = facing(t), e2 = cross(p, e), turn = rnd(t * 1.7) * 6.28;
      hasTree[t] = rnd(t * 3.1 + 5) < 0.15 ? 1 : 0;
      if (rnd(t * 5.3 + 2) < 0.3) hasRock.push(t);
      for (let s = 0; s <= SPOTS; s++) {
        const k = t * 9 + s, a = turn + s * 6.283 / SPOTS + (rnd(k + 0.1) - 0.5) * 0.7, away = s === SPOTS ? 0.1 : 0.22 + rnd(k + 0.2) * 0.13;
        const root = unit(mix(p, R, mix(e, Math.cos(a), e2, Math.sin(a)), away)), tilt = s === SPOTS ? 0.1 : 0.34;
        const up = unit(mix(root, 1, mix(e, rnd(k + 0.3) - 0.5, e2, rnd(k + 0.4) - 0.5), tilt)), f = spun(up, toward(up, G.pts[G.ring[t][0]]), rnd(k + 0.5) * 6.28);
        const size = s === SPOTS ? 0.72 + rnd(k + 0.6) * 0.4 : 0.36 + rnd(k + 0.6) * 0.16;
        M.makeBasis(vec(v1, cross(up, f), size), vec(v2, up, size), vec(v3, f, size)).setPosition(root[0] * (R + 0.08), root[1] * (R + 0.08), root[2] * (R + 0.08));
        M.toArray(spots, (t * (SPOTS + 1) + s) * 16);
      }
    }
    const GROW = `
      vec4 sa = texel(uA, aSpot.x);
      float g = clamp((uT - sa.b - aSpot.y * 0.25) / 0.6, 0.0, 1.0);
      g = (g * g * (3.0 - 2.0 * g)) * (1.0 + 0.45 * sin(g * 3.1416)) * step(abs(sa.r - uSeat), 0.5) * (sa.a > 0.5 ? 0.3 : 1.0);
      vec3 root = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      float near = 9.0;
      for (int k = 0; k < 6; k++) near = min(near, distance(root, uFeet[k]));
      transformed *= g; transformed.y *= 0.28 + 0.72 * smoothstep(0.4, 1.15, near);
      transformed.x += sin(uT * 1.6 + aSpot.y * 40.0) * 0.07 * transformed.y;
      vColor *= 0.86 + 0.3 * fract(aSpot.y * 13.0);`;
    // a flower head or a tree top: triangles from the middle out to a rim of [angle, radius]. From above, where the camera
    // is, each colour has its own outline, matching the shape beside the player's name.
    const poly = (n, a, b, turn = 0) => Array.from({ length: n * 2 }, (_, k) => [turn + k * Math.PI / n, k % 2 ? b : a]);
    const plus = [0, 1, 2, 3].flatMap((k) => { const a = k * Math.PI / 2; return [[a - 0.3, 0.66], [a + 0.3, 0.66], [a + Math.PI / 4, 0.27]]; });
    const OUTLINE = [poly(6, 0.52, 0.52), poly(3, 0.72, 0.36), poly(4, 0.68, 0.49, Math.PI / 4), poly(2, 0.76, 0.4), poly(5, 0.72, 0.3), plus, poly(5, 0.62, 0.52), poly(3, 0.62, 0.62)];
    function fan(rim, y, mid, size = 1) {
      const a = [];
      rim.forEach(([ang, rad], k) => {
        const [ang2, rad2] = rim[(k + 1) % rim.length];
        a.push(0, y + mid, 0, Math.cos(ang2) * rad2 * size, y, Math.sin(ang2) * rad2 * size, Math.cos(ang) * rad * size, y, Math.sin(ang) * rad * size);
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals();
      return g;
    }
    const LEAF = C('#3f9a4d'), WOOD = C('#6b4a36');
    const petal = (c, y0, y1) => (x, y, z) => Z.copy(vivid(c, 1.25)).lerp(WHITE, clamp(Math.hypot(x, z) * 0.16 + (y - y0) / Math.max(0.01, y1 - y0) * 0.08)).multiplyScalar(0.42 + Math.hypot(x, z) * 0.62);
    function flower(kind, c) {
      const leaf = LEAF.clone().lerp(c, 0.2), rim = OUTLINE[kind], dome = kind === 0 ? 0.26 : -0.1;
      return merge([[tube(0.035, 0.05, 0.75, 3, true), leaf, ['translate', 0, 0.375, 0]], [fan([[0, 0.5], [0.5, 0.14], [1.57, 0.1], [2.6, 0.14], [3.14, 0.5], [3.7, 0.14], [4.71, 0.1], [5.8, 0.14]], 0.12, 0.06), leaf],
        [fan(rim, 0.82, dome), petal(c, 0.7, 1.1)], ...(kind === 0 ? [] : [[fan(poly(3, 0.17, 0.17), 0.8, 0.06), '#fff1b0']])]);
    }
    function tree(kind, c) {
      const rim = OUTLINE[kind], deep = vivid(c, 1.3), crown = (y0, y1) => (x, y) => Z.copy(deep).lerp(WHITE, clamp((y - y0) / (y1 - y0)) * 0.07).multiplyScalar(0.4 + 0.55 * clamp((y - y0) / (y1 - y0)));
      const top = kind === 0 ? [[chunk(0.36, 1), crown(0.3, 1.2), ['scale', 1, 0.95, 1], ['translate', 0, 0.72, 0]]]
        : [[fan(rim, 0.34, 0.62, 0.86), crown(0.3, 1.25)], [fan(rim, 0.72, 0.56, 0.58), crown(0.3, 1.25)]];
      return merge([[tube(0.07, 0.1, 0.45, 5), WOOD, ['translate', 0, 0.2, 0]], ...top]);
    }
    const shade = (seat) => patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'plant', `attribute vec2 aSpot; uniform float uSeat; uniform vec3 uFeet[6]; ${TEXELS}`,
      [['begin_vertex', GROW]], [], { uSeat: { value: seat } });
    function crowd(g, mat, max) {      // an InstancedMesh whose instances also know their tile
      const o = new THREE.InstancedMesh(g, mat, max);
      o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.count = 0; o.frustumCulled = false;
      g.setAttribute('aSpot', new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2).setUsage(THREE.DynamicDrawUsage));
      scene.add(o);
      return o;
    }
    const half = Math.ceil(G.n * 0.62);
    const plants = tints.map((c, i) => [crowd(flower(kindOf(i), c), shade(i + 1), half * SPOTS), crowd(tree(kindOf(i), c), shade(i + 1), Math.ceil(half * 0.3))]);
    let planted = null, plantedAt = 0, plantAgain = true;
    function put(o, t, s) {
      const n = o.count++, k = (t * (SPOTS + 1) + s) * 16, m = o.instanceMatrix.array, a = o.geometry.attributes.aSpot.array;
      if (n >= a.length / 2) { o.count--; return; }
      for (let j = 0; j < 16; j++) m[n * 16 + j] = spots[k + j];
      a[n * 2] = t; a[n * 2 + 1] = rnd(t * 7 + s);
    }
    const done = (o) => { const a = o.geometry.attributes.aSpot; o.instanceMatrix.updateRange.count = o.count * 16; a.updateRange.count = o.count * 2; if (o.count) o.instanceMatrix.needsUpdate = a.needsUpdate = true; o.visible = o.count > 0; };
    function plantOut(now) {
      if (now - plantedAt < (low ? 0.24 : 0.1) || (!plantAgain && planted && dot(planted, eyeDir) > 0.997)) return;
      plantedAt = now; plantAgain = false; planted = eyeDir;
      for (const [a, b] of plants) a.count = b.count = 0;
      const from = horizon - 0.12;
      for (let t = 0; t < G.n; t++) {
        const m = land[t], p = G.pts[t];
        if (!m || p[0] * eyeDir[0] + p[1] * eyeDir[1] + p[2] * eyeDir[2] < from) continue;
        const [a, b] = plants[m - 1], tall = hasTree[t] && !wonders.some((w) => w[1] === t);
        if (tall) put(b, t, SPOTS);
        for (let s = tall ? 1 : 0; s < SPOTS; s++) put(a, t, s);
      }
      for (const [a, b] of plants) { done(a); done(b); }
    }
    // loose rocks on bare ground: they sink as it blooms, and roll off the ribbons
    (function rocks() {
      const g = merge([[chunk(0.2), '#9a8fa6', ['scale', 1, 0.7, 1], ['translate', 0, 0.06, 0]], [chunk(0.11), '#7d728c', ['scale', 1.2, 0.8, 1], ['translate', 0.22, 0.03, 0.08]]]);
      const mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'rock', `attribute vec2 aSpot; ${TEXELS}`, [['begin_vertex', `
        vec4 sa = texel(uA, aSpot.x); float on = smoothstep(0.0, 0.3, uT - sa.b);
        transformed *= (1.0 - mix(step(0.5, sa.g), step(0.5, sa.r), on)) * (sa.a > 0.5 ? 0.0 : 1.0);`]]);
      const o = crowd(g, mat, hasRock.length);
      for (const t of hasRock) put(o, t, 0);
      const s = new V3(1.9, 1.9, 1.9);
      for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); M.scale(v.copy(s).multiplyScalar(0.6 + rnd(k * 2.3) * 0.9)); o.setMatrixAt(k, M); }
      done(o);
    })();

    // ---- ribbons: a seedling on every tile, over the glowing ground
    const sprouts = (() => {
      const g = merge([[tube(0.03, 0.045, 0.34, 4, true), '#ffffff', ['translate', 0, 0.17, 0]], [ball(0.17, 9, 7), '#ffffff', ['scale', 1, 1.15, 1], ['translate', 0, 0.42, 0]],
        [ball(0.13, 6, 4), '#d8ffd8', ['scale', 1.25, 0.25, 0.6], ['rotateZ', 0.5], ['translate', 0.15, 0.25, 0]], [ball(0.13, 6, 4), '#d8ffd8', ['scale', 1.25, 0.25, 0.6], ['rotateZ', -0.5], ['translate', -0.15, 0.25, 0]]]);
      const mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'sprout', `attribute vec2 aSpot; varying vec3 vGlow; ${TEXELS}`, [['begin_vertex', `
        vec4 sb = texel(uB, aSpot.x); float g = clamp((uT - sb.r - 0.12) / 0.4, 0.0, 1.0);
        g = g * g * (3.0 - 2.0 * g) * (1.0 + 0.5 * sin(g * 3.1416)); transformed *= g * 1.25;
        transformed.x += sin(uT * 3.0 + aSpot.y * 30.0) * 0.12 * transformed.y;`],
      ['project_vertex', 'vGlow = vColor * (0.3 + 0.2 * sin(uT * 7.0 + aSpot.y * 6.0));']], [['emissivemap_fragment', 'totalEmissiveRadiance += vGlow;']]);
      const o = crowd(g, mat, 420);
      o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(420 * 3), 3).setUsage(THREE.DynamicDrawUsage);
      return () => {
        o.count = 0;
        ribbons.forEach((list, i) => { for (const t of list) if (o.count < 420) {
          const p = G.pts[t], a = o.geometry.attributes.aSpot.array, n = o.count++;
          stand(O3, p, spun(p, facing(t), rnd(t) * 6), 0.16); O3.matrix.toArray(o.instanceMatrix.array, n * 16); a[n * 2] = t; a[n * 2 + 1] = rnd(t);
          U.uSilk.value[i + 1].toArray(o.instanceColor.array, n * 3);
        } });
        o.instanceColor.needsUpdate = true; done(o);
      };
    })();

    // ---- the robots
    const eyeMat = lit('#dffbff'), leafGeo = merge([[ball(0.16, 8, 6), '#6fd36f', ['scale', 1, 0.22, 0.55], ['translate', 0.15, 0, 0], ['rotateZ', 0.5]], [ball(0.13, 8, 6), '#57bf62', ['scale', 1, 0.22, 0.55], ['translate', -0.12, 0, 0], ['rotateZ', -0.65]]]);
    const crownGeo = merge([[tube(0.2, 0.18, 0.09, 12), '#ffd43b'], ...[0, 1, 2, 3, 4].map((k) => [new THREE.ConeGeometry(0.06, 0.16, 5), '#ffe066', ['translate', Math.cos(k * 1.2566) * 0.17, 0.1, Math.sin(k * 1.2566) * 0.17]])]);
    const thornGeo = merge(Array.from({ length: 11 }, (_, k) => [new THREE.ConeGeometry(0.07, 0.34, 5), k % 2 ? '#a9e34b' : '#74b816', ['rotateZ', -Math.PI / 2], ['translate', 0.68, 0.28 + (k % 2) * 0.14, 0], ['rotateY', k * 0.5712]])
      .concat([[new THREE.TorusGeometry(0.58, 0.035, 5, 28), '#5c940d', ['rotateX', Math.PI / 2], ['translate', 0, 0.33, 0]]]));
    const wheelGeo = merge([[tube(0.36, 0.36, 0.3, 20), '#2d3142', ['rotateZ', Math.PI / 2]], ...Array.from({ length: 9 }, (_, k) => [box(0.32, 0.05, 0.1), '#565c78', ['translate', 0, 0.355, 0], ['rotateX', k * 0.698]])]);
    const spark = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, '#fff'); a.addColorStop(0.35, '#ffffff80'); a.addColorStop(1, '#ffffff00'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return keep(new THREE.CanvasTexture(cv)); })();
    const blobMat = lit('#000000', { transparent: true, opacity: 0.32, depthWrite: false }), blobGeo = plain(new THREE.CircleGeometry(0.46, 18).rotateX(-Math.PI / 2));
    function makeBot(i) {
      const c = C(landColor(i)), own = C(colorOf(i)), dark = c.clone().multiplyScalar(0.6), cream = C('#fbf5e6');      // (a team's robots wear its colour, with their own on the ears)
      const g = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
      const shell = merge([
        [ball(0.43, 22, 16), cream, ['scale', 1, 0.9, 0.96], ['translate', 0, 0.8, 0]],
        [ball(0.446, 22, 9, 0, 6.2832, 0, 1.02), c, ['scale', 1, 0.92, 0.97], ['translate', 0, 0.8, 0]],
        [new THREE.TorusGeometry(0.432, 0.034, 6, 28), dark, ['rotateX', Math.PI / 2], ['scale', 1, 1, 0.96], ['translate', 0, 0.68, 0]],
        [ball(0.32, 18, 12), '#1b2036', ['scale', 1, 0.64, 0.56], ['translate', 0, 0.8, 0.265]],
        [tube(0.1, 0.1, 0.96, 12), own, ['rotateZ', Math.PI / 2], ['translate', 0, 0.78, -0.02]],
        [box(0.12, 0.34, 0.16), '#c9c3d6', ['translate', 0.24, 0.42, 0]], [box(0.12, 0.34, 0.16), '#c9c3d6', ['translate', -0.24, 0.42, 0]],
        [tube(0.2, 0.09, 0.26, 10), dark, ['rotateX', -0.7], ['translate', 0, 0.66, -0.48]], [tube(0.17, 0.17, 0.03, 10), '#2a2340', ['rotateX', -0.7], ['translate', 0, 0.765, -0.565]], [ball(0.1, 8, 6), vivid(c), ['translate', 0, 0.79, -0.585]],
        [tube(0.018, 0.026, 0.26, 5), '#8b84a0', ['translate', 0, 1.3, -0.02]],
      ]);
      const eyes = mesh(merge([[ball(0.068, 10, 8), WHITE, ['scale', 1, 1.42, 0.5], ['translate', 0.115, 0, 0]], [ball(0.068, 10, 8), WHITE, ['scale', 1, 1.42, 0.5], ['translate', -0.115, 0, 0]]]), eyeMat, false);
      eyes.position.set(0, 0.82, 0.432);
      const leaf = mesh(leafGeo, solid), wheel = mesh(wheelGeo, solid), crown = mesh(crownGeo, solid), thorns = mesh(thornGeo, solid, false);
      leaf.position.set(0, 1.43, -0.02); wheel.position.y = 0.38; crown.position.y = 1.24; crown.visible = thorns.visible = false;
      head.add(mesh(shell, solid), eyes, leaf, crown); body.add(head, wheel); g.add(body, thorns);
      if (low) { const s = new THREE.Mesh(blobGeo, blobMat); s.position.y = 0.05; g.add(s); }
      scene.add(g);
      return { g, body, head, eyes, leaf, wheel, crown, thorns, color: c, blink: 2 + rnd(i) * 3, tile: 0, y: 0, trail: 0 };
    }
    const models = tints.map((_, i) => makeBot(i));
    const tileNear = (p, t) => { for (let d = dot(G.pts[t], p); ;) { let best = t; for (const m of G.ring[t]) { const e = dot(G.pts[m], p); if (e > d) { d = e; best = m; } } if (best === t) return t; t = best; } };
    function moveBot(i, dt, lead) {
      const b = bots[i], m = models[i], now = U.uT.value;
      m.g.visible = !!(b?.p && b.state !== OUT && b.state !== GONE);
      U.uFeet.value[i].set(0, 0, 0);
      if (!m.g.visible) return;
      const drop = clamp((now - b.landAt) / 0.45), squash = clamp((now - b.landAt - 0.45) / 0.35), bonk = now - b.bonkAt, dashing = b.state === DASHING || (b.speed > V().v[0] * 1.6);
      m.tile = tileNear(b.p, m.tile);
      m.y += ((land[m.tile] || rib[m.tile] ? 0.12 : 0.02) - m.y) * (1 - Math.exp(-dt * 14));
      stand(m.g, b.p, b.h, m.y + (1 - drop) * (1 - drop) * 5, 1.12);
      if (drop === 1) vec(U.uFeet.value[i], b.p, R + 0.1);
      const puffed = Math.sin(squash * Math.PI) * 0.28;
      m.body.scale.set(1 + puffed, 1 - puffed, 1 + puffed);
      m.body.rotation.z = -b.lean; m.body.rotation.y = bonk < 0.7 ? (1 - bonk / 0.7) ** 2 * 9 : 0;
      m.head.rotation.x += ((dashing ? 0.34 : 0.06 * (b.speed > 0 ? 1 : 0)) - m.head.rotation.x) * (1 - Math.exp(-dt * 10));
      m.head.position.y = Math.sin(b.roll * 1.9 + i) * 0.018 * (b.speed > 0 ? 1 : 0.4) + Math.sin(now * 2.2 + i) * 0.01;
      m.wheel.rotation.x = b.roll;
      m.leaf.rotation.x = -b.speed * 0.06 + Math.sin(now * 5 + i * 2) * 0.08; m.leaf.rotation.z = -b.lean * 0.8;
      m.blink -= dt; if (m.blink < -0.12) m.blink = 2 + Math.random() * 3.5;
      m.eyes.scale.y = m.blink < 0 ? 0.12 : bonk < 0.6 ? 0.35 : 1;
      m.crown.visible = lead === V().side[i]; if (m.crown.visible) m.crown.rotation.y = now;
      m.thorns.visible = b.thorn > 0; if (b.thorn > 0) { m.thorns.rotation.y = now * 2.4; m.thorns.scale.setScalar(b.thorn < 12 && now % 0.3 < 0.12 ? 0.8 : 1 + Math.sin(now * 7) * 0.04); }
      if ((dashing || b.wind > 0) && (m.trail -= dt) < 0) { m.trail = dashing ? 0.035 : 0.09; puff(along(b.p, b.h, -0.5 * G.w), dashing ? m.color : '#c0ffb0', 1, 0.7, 0.55); }
    }

    // ---- wonders
    const water = lit('#7fe3ff', { transparent: true, opacity: 0.85 }), lava = lit('#ff7a2e'), smoke = matte('#b9b0c6', { transparent: true, opacity: 0.55 });
    const stone = [[tube(1.02, 1.12, 0.2, 6), '#b9b2c8', ['translate', 0, 0.1, 0]], [tube(0.92, 0.98, 0.06, 6), '#dcd6e8', ['translate', 0, 0.22, 0]]];
    const BUILD = {
      mill(g) {
        g.add(mesh(merge([...stone, [tube(0.3, 0.5, 1.5, 12), '#fdf3dd', ['translate', 0, 0.98, 0]], [tube(0.33, 0.35, 0.09, 12), '#c97b4a', ['translate', 0, 1.74, 0]], [new THREE.ConeGeometry(0.42, 0.55, 12), '#d9543f', ['translate', 0, 2.05, 0]],
          [box(0.24, 0.42, 0.1), '#7a4c30', ['translate', 0, 0.46, 0.44]], [box(0.16, 0.18, 0.1), '#7cc4ee', ['translate', 0, 1.2, 0.35]], [tube(0.06, 0.06, 0.3, 8), '#6b4a36', ['rotateX', Math.PI / 2], ['translate', 0, 1.62, 0.42]]]), solid));
        const sails = mesh(merge([0, 1, 2, 3].flatMap((k) => [[box(0.06, 1.1, 0.04), '#7a5238', ['translate', 0, 0.55, 0], ['rotateZ', k * Math.PI / 2]], [box(0.27, 0.82, 0.02), '#fffaf0', ['translate', 0.15, 0.66, 0.01], ['rotateZ', k * Math.PI / 2]]])), solid);
        sails.position.set(0, 1.62, 0.6); g.add(sails);
        return (t) => { sails.rotation.z = t * 1.5; };
      },
      hive(g) {
        g.add(mesh(merge([...stone, ...[[0.56, 0.46], [0.64, 0.76], [0.57, 1.06], [0.42, 1.33], [0.22, 1.54]].map(([rad, y], k) => [ball(rad, 16, 10), k % 2 ? '#ffc53d' : '#f7a91e', ['scale', 1, 0.42, 1], ['translate', 0, y, 0]]),
          [ball(0.15, 10, 8), '#4a2b12', ['scale', 1, 1, 0.5], ['translate', 0, 0.62, 0.6]]]), solid));
        const bee = merge([[ball(0.085, 8, 6), '#ffd43b', ['scale', 1, 0.9, 1.35]], [ball(0.088, 8, 6), '#33261a', ['scale', 1.02, 0.92, 0.35]], [ball(0.08, 6, 4), '#ffffff', ['scale', 1.5, 0.12, 0.7], ['translate', 0, 0.08, 0]]]);
        const bees = Array.from({ length: low ? 3 : 5 }, () => { const o = mesh(bee, solid, false); g.add(o); return o; });
        return (t) => bees.forEach((o, k) => { const a = t * (1.3 + k * 0.17) + k * 1.7, rad = 0.95 + 0.25 * Math.sin(t * 1.1 + k * 2); o.position.set(Math.cos(a) * rad, 1 + 0.45 * Math.sin(t * 1.9 + k), Math.sin(a) * rad); o.rotation.y = -a; });
      },
      spring(g) {
        g.add(mesh(merge([...stone, [tube(0.8, 0.7, 0.34, 18, true), '#e6e0f0', ['translate', 0, 0.38, 0]], [new THREE.TorusGeometry(0.79, 0.07, 6, 22), '#f6f2fb', ['rotateX', Math.PI / 2], ['translate', 0, 0.55, 0]],
          [tube(0.1, 0.16, 0.8, 10), '#e6e0f0', ['translate', 0, 0.7, 0]], [ball(0.36, 16, 8, 0, 6.2832, Math.PI / 2, Math.PI / 2), '#f6f2fb', ['translate', 0, 1.24, 0]]]), solid));
        const pool = mesh(plain(new THREE.CircleGeometry(0.76, 20).rotateX(-Math.PI / 2)), water, false), cup = mesh(plain(new THREE.CircleGeometry(0.33, 16).rotateX(-Math.PI / 2)), water, false);
        pool.position.y = 0.5; cup.position.y = 1.2; g.add(pool, cup);
        const dropGeo = plain(ball(0.055, 6, 5)), drops = Array.from({ length: low ? 8 : 16 }, (_, k) => { const o = mesh(dropGeo, water, false); o.userData.a = k * 2.399; o.userData.o = rnd(k); g.add(o); return o; });
        return (t) => { for (const o of drops) { const k = (t * 0.9 + o.userData.o) % 1, rad = 0.08 + k * 0.6; o.position.set(Math.cos(o.userData.a) * rad, 1.25 + 1.7 * k - 2.5 * k * k, Math.sin(o.userData.a) * rad); } };
      },
      volcano(g) {
        g.add(mesh(merge([[tube(0.36, 1.12, 1.2, 9), (x, y) => Z.set('#5b4a5e').lerp(C('#8a5a52'), clamp(y + 0.6)), ['translate', 0, 0.6, 0]], ...[0.3, 2.2, 4.1].map((a) => [tube(0.05, 0.1, 0.95, 5), '#ff6b2b', ['rotateX', -0.565], ['translate', 0, 0.72, 0.72], ['rotateY', a]])]), solid));
        const pit = mesh(plain(new THREE.CircleGeometry(0.34, 12).rotateX(-Math.PI / 2)), lava, false); pit.position.y = 1.215; g.add(pit);
        const cloud = plain(chunk(0.26, 1)), puffs = [0, 1, 2].map(() => { const o = mesh(cloud, smoke, false); g.add(o); return o; });
        return (t) => { puffs.forEach((o, k) => { const q = (t * 0.32 + k / 3) % 1; o.position.set(Math.sin(k * 2 + t * 0.4) * 0.2 * q, 1.3 + q * 1.5, Math.cos(k * 3) * 0.2 * q); o.scale.setScalar(Math.sin(q * Math.PI) * (0.7 + q)); }); pit.scale.setScalar(1 + Math.sin(t * 3) * 0.05); };
      },
    };
    let sites = [];
    const ringGeo = plain(new THREE.TorusGeometry(1.22, 0.075, 6, 36).rotateX(Math.PI / 2));
    function layWonders() {
      if (!sites.length) sites = wonders.map(([kind, t]) => {
        const g = new THREE.Group(), ring = mesh(ringGeo, matte('#cfc8da'), false), run = BUILD[kind](g);
        ring.position.y = 0.2; g.add(ring); stand(g, G.pts[t], spun(G.pts[t], facing(t), rnd(t) * 6.28), 0, 1.1); scene.add(g);
        return { ring, run };
      });
      wonders.forEach(([, , side], k) => {
        const m = sites[k]?.ring.material; if (!m) return;
        m.color.copy(side < 0 ? C('#cfc8da') : V().mode === 'wild' ? C('#8ce99a') : tints[V().side.indexOf(side)]); m.emissive.copy(m.color).multiplyScalar(side < 0 ? 0 : 0.45);
      });
    }

    // ---- pods, meteors, beetles: one model for each id the server names
    const pool = (make) => {
      const all = new Map();
      return (list, id, each) => {
        const seen = new Set();
        for (const x of list) { const k = id(x); seen.add(k); if (!all.has(k)) { const o = make(x); scene.add(o.g); all.set(k, o); } each(all.get(k), x); }
        for (const [k, o] of all) if (!seen.has(k)) { scene.remove(o.g); all.delete(k); }
      };
    };
    const emoji = {};
    const sign = (text) => (emoji[text] ||= (() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
      g.font = '92px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 70);
      return keep(new THREE.SpriteMaterial({ map: keep(new THREE.CanvasTexture(cv)), toneMapped: false }));
    })());
    const glass = low ? matte('#ffffff', { transparent: true, opacity: 0.2, depthWrite: false }) : keep(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0.1, depthWrite: false }));
    const bubbleGeo = plain(ball(0.52, 18, 12)), cupGeo = merge(Array.from({ length: 5 }, (_, k) => [ball(0.2, 8, 5), '#58c46a', ['scale', 1.5, 0.25, 0.8], ['rotateZ', 0.55], ['translate', 0.34, 0.12, 0], ['rotateY', k * 1.2566]]));
    const beamGeo = (() => { const g = keep(new THREE.CylinderGeometry(0.2, 0.3, 5, 14, 4, true).translate(0, 2.5, 0)), y = g.attributes.position, c = []; for (let k = 0; k < y.count; k++) { const a = (1 - y.getY(k) / 5) ** 1.8 * 0.05; c.push(a, a * 0.9, a * 0.5); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; })();
    const beamMat = lit('#ffffff', { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const pods = pool(([, t, item]) => {
      const g = new THREE.Group(), bob = new THREE.Group(), icon = new THREE.Sprite(sign(ITEMS[item][0])); icon.scale.setScalar(0.72);
      bob.add(new THREE.Mesh(bubbleGeo, glass), icon); g.add(bob, mesh(cupGeo, solid), new THREE.Mesh(beamGeo, beamMat)); stand(g, G.pts[t], facing(t), 0.06);
      return { g, bob, at: U.uT.value };
    });
    const rockGeo = merge([[chunk(0.5, 1), (x, y, z) => Z.set('#6b4a44').lerp(C('#ff8a3c'), rnd(x * 3 + y * 5 + z) > 0.62 ? 0.9 : 0)]]), glowMat = keep(new THREE.SpriteMaterial({ map: spark, color: 0xff8a3c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
    const tailGeo = (() => { const g = keep(new THREE.ConeGeometry(0.46, 5, 12, 1, true).translate(0, 2.6, 0)), y = g.attributes.position, c = []; for (let k = 0; k < y.count; k++) { const a = (1 - y.getY(k) / 5.2) ** 1.4 * 0.7; c.push(a, a * 0.4, a * 0.08); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; })();
    const markGeo = plain(new THREE.RingGeometry(0.86, 1, 36).rotateX(-Math.PI / 2));
    const meteors = pool((f) => {
      const g = new THREE.Group(), rock = mesh(rockGeo, solid), glow = new THREE.Sprite(glowMat), tail = new THREE.Mesh(tailGeo, beamMat), mark = new THREE.Mesh(markGeo, lit('#ff3b2e', { transparent: true, depthWrite: false }));
      glow.scale.setScalar(2.4); rock.add(glow); g.add(rock, tail, mark); mark.position.y = 0.32; stand(g, G.pts[f.t], facing(f.t), 0);
      return { g, rock, tail, mark };
    });
    const bugGeo = merge([[ball(0.42, 16, 9, 0, 6.2832, 0, 1.6), '#e8413c', ['scale', 1, 0.86, 1.12], ['translate', 0, 0.1, 0]], [box(0.03, 0.03, 0.95), '#2b1a22', ['translate', 0, 0.46, 0]], [ball(0.22, 12, 8), '#2b1a22', ['translate', 0, 0.2, 0.46]],
      ...[[0.2, 0.36, 0.1], [-0.2, 0.36, 0.1], [0.24, 0.3, -0.2], [-0.24, 0.3, -0.2]].map((p) => [ball(0.075, 8, 6), '#2b1a22', ['translate', ...p]]), ...[[0.1, 0.27, 0.64], [-0.1, 0.27, 0.64]].map((p) => [ball(0.055, 8, 6), '#ffffff', ['translate', ...p]]),
      ...[-1, 1].flatMap((s) => [-0.25, 0.02, 0.28].map((z) => [box(0.24, 0.05, 0.05), '#2b1a22', ['rotateZ', -s * 0.4], ['translate', s * 0.46, 0.06, z]]))]);
    const beetles = pool(() => { const g = new THREE.Group(), body = mesh(bugGeo, solid); g.add(body); return { g, body }; });

    // ---- petals, rings
    const MAX = low ? 160 : 460, dust = { at: 0, dirty: false };
    const dustGeo = keep(new THREE.BufferGeometry());
    for (const [name, n] of [['position', 3], ['aVel', 3], ['aCol', 3], ['aLife', 4]]) { const a = new THREE.BufferAttribute(new Float32Array(MAX * n), n).setUsage(THREE.DynamicDrawUsage); if (name === 'aLife') a.array.fill(-99); dustGeo.setAttribute(name, a); dust[name] = a; }
    const dustMat = keep(new THREE.ShaderMaterial({
      uniforms: { uT: U.uT, uPx: { value: 500 }, uR: { value: R } }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec3 aVel, aCol; attribute vec4 aLife; uniform float uT, uPx, uR; varying vec3 vC; varying float vA, vS;
        void main() {
          float t = uT - aLife.x, k = t / aLife.y;
          if (t < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
          vec3 p = position + aVel * (1.0 - exp(-t * 2.4)) / 2.4 - normalize(position) * 1.5 * t * t;
          float d = length(p); if (d < uR + 0.1) p *= (uR + 0.1) / d;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          gl_PointSize = aLife.z * uPx / -mv.z; vC = aCol; vA = 1.0 - smoothstep(0.65, 1.0, k); vS = aLife.w + t * (aLife.w - 3.0) * 1.6;
        }`,
      fragmentShader: `varying vec3 vC; varying float vA, vS;
        void main() {
          vec2 q = gl_PointCoord - 0.5; q = vec2(q.x * cos(vS) - q.y * sin(vS), q.x * sin(vS) + q.y * cos(vS));
          float d = length(q * vec2(1.0, 1.75)); if (d > 0.47) discard;
          gl_FragColor = vec4(vC * (0.78 + 0.6 * (q.x + 0.3)), vA);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` }));
    { const o = new THREE.Points(dustGeo, dustMat); o.frustumCulled = false; o.renderOrder = 3; scene.add(o); }
    function mote(p, up, vel, c, at, span, size) {
      const k = dust.at; dust.at = (k + 1) % MAX; dust.dirty = true;
      dust.position.setXYZ(k, p[0] * (R + up), p[1] * (R + up), p[2] * (R + up)); dust.aVel.setXYZ(k, ...vel); dust.aCol.setXYZ(k, c.r, c.g, c.b); dust.aLife.setXYZW(k, at, span, size, Math.random() * 6.28);
    }
    function puff(p, color, n, speed = 2, span = 0.9, at = U.uT.value, size = 0.2) {
      if (!p) return;
      if (calm()) n = Math.ceil(n / 4);
      const c = C(color), e = unit(Math.abs(p[0]) < 0.9 ? cross(p, [1, 0, 0]) : cross(p, [0, 1, 0])), e2 = cross(p, e);
      for (let k = 0; k < n; k++) {
        const a = Math.random() * 6.28, out = speed * (0.35 + Math.random() * 0.65), up = speed * (0.7 + Math.random() * 0.8);
        mote(p, 0.3, mix(mix(e, Math.cos(a) * out, e2, Math.sin(a) * out), 1, p, up), Math.random() < 0.25 ? WHITE : c, at, span * (0.7 + Math.random() * 0.6), size * (0.7 + Math.random() * 0.7));
      }
    }
    const petals = (tiles, color) => { const n = Math.min(low ? 24 : 80, tiles.length * 2); for (let k = 0; k < n; k++) { const t = tiles[Math.floor(Math.random() * tiles.length)]; puff(G.pts[t], color, 1, 1.9, 1.2, born[t] + 0.05, 0.24); } };
    const shreds = (tiles, color) => { for (const t of tiles.slice(-60)) puff(G.pts[t], color, low ? 1 : 2, 1.7, 0.9, U.uT.value + Math.random() * 0.12, 0.2); };
    const rings = Array.from({ length: 8 }, () => { const o = new THREE.Mesh(markGeo, lit('#ffffff', { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); o.visible = false; scene.add(o); return { o, at: -9, span: 1 }; });
    let ringNo = 0;
    function ring(p, color, from, to, span) {
      if (!p) return;
      const g = rings[ringNo++ % rings.length]; Object.assign(g, { p, from, to, span, at: U.uT.value }); g.o.material.color.copy(C(color)); g.o.visible = true;
    }
    function blast(p) { puff(p, '#ff9a4a', 26, 4, 1.1, U.uT.value, 0.3); puff(p, '#5b4a5e', 14, 3, 1.3, U.uT.value, 0.36); ring(p, '#ffb36b', 0.4, 3.4, 0.7); if (cam && angle(p, cam.p) < 9 * G.w) shake(0.5); }
    function rain(p) { if (p) for (let k = 0; k < (low ? 20 : 60); k++) { const a = Math.random() * 6.28, q = along(p, spun(p, toward(p, G.pts[0]) || cam.u, a), Math.sqrt(Math.random()) * 8 * G.w); mote(q, 2.6 + Math.random(), mix(q, -4, q, 0), C('#9ad7ff'), U.uT.value + Math.random() * 0.6, 0.8, 0.14); } }
    const shake = (k) => GL3.shake(camera, k);

    // ---- the sky: stars all round, soft clouds of colour, a moon; and the air along the planet's edge
    const sky = new THREE.Group(); scene.add(sky);
    (function heavens() {
      const g = keep(ball(420, 32, 20).scale(-1, 1, 1)), P = g.attributes.position, c = [], a = C('#0a0819'), b = C('#33175e'), d = C('#0f3a5c');
      for (let k = 0; k < P.count; k++) {
        const x = P.getX(k) / 420, y = P.getY(k) / 420, z = P.getZ(k) / 420, n = Math.sin(x * 3.1 + y * 2.3 + 1) * Math.sin(z * 2.7 - y * 1.9) , m = Math.sin(y * 2.9 - x * 2.1 + 4) * Math.sin(z * 1.8 + x * 3.3 + 2);
        Z.copy(a).lerp(b, clamp(n * 0.9)).lerp(d, clamp(m * 0.8)); c.push(Z.r, Z.g, Z.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      sky.add(new THREE.Mesh(g, lit('#ffffff', { depthWrite: false })));
      for (const [n, size, op] of [[low ? 300 : 620, 2.6, 0.8], [90, 5, 1]]) {
        const s = []; for (let k = 0; k < n; k++) { const p = unit([rnd(k * 1.1 + size) - 0.5, rnd(k * 2.7 + size) - 0.5, rnd(k * 3.9 + size) - 0.5]); s.push(p[0] * 400, p[1] * 400, p[2] * 400); }
        const q = keep(new THREE.BufferGeometry()); q.setAttribute('position', new THREE.Float32BufferAttribute(s, 3));
        sky.add(new THREE.Points(q, keep(new THREE.PointsMaterial({ map: spark, size: size * Math.min(2, devicePixelRatio || 1), sizeAttenuation: false, color: 0xdfe6ff, transparent: true, opacity: op, depthWrite: false }))));
      }
      const moon = mesh(merge([[ball(22, 24, 16), (x, y, z) => Z.set('#cfc6e8').multiplyScalar(0.75 + 0.25 * Math.sin(x * 0.3) * Math.sin(y * 0.4 + z * 0.25))]]), keep(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2b2844 })), false);
      moon.position.set(180, 150, -230); sky.add(moon);
      const halo = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: spark, color: 0x8f86d8, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }))); halo.position.copy(moon.position); halo.scale.setScalar(120); sky.add(halo);
      sky.traverse((o) => { o.frustumCulled = false; o.renderOrder = -2; });
      const far = R * 1.17, air = new THREE.Mesh(keep(ball(far, 48, 32)), keep(new THREE.ShaderMaterial({
        uniforms: { uTint: { value: C('#9cc2ff') }, uMax: { value: Math.sqrt(1 - (R / far) ** 2) * 1.1 } }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec3 vN, vP; void main() { vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vP = normalize(mv.xyz); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform vec3 uTint; uniform float uMax; varying vec3 vN, vP; void main() { float k = clamp(dot(normalize(vN), normalize(vP)) / uMax, 0.0, 1.0); gl_FragColor = vec4(uTint * pow(k, 3.0) * 0.5, 1.0); }' })));
      scene.add(air);
    })();
    // little clouds that keep to the edge of the view, so they never hide the ground you're on
    const clouds = (() => {
      const g = merge([[chunk(0.6, 1), WHITE], [chunk(0.45, 1), WHITE, ['translate', 0.6, -0.08, 0.1]], [chunk(0.42, 1), WHITE, ['translate', -0.62, -0.1, 0]], [chunk(0.36, 1), WHITE, ['translate', 0.1, -0.1, 0.5]]]);
      const n = Math.round((low ? 7 : 13) * G.n / 1442), o = new THREE.InstancedMesh(g, keep(new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a3f66 })), n);
      o.frustumCulled = false; scene.add(o);
      const all = Array.from({ length: n }, (_, k) => { const p = unit([rnd(k + 0.1) - 0.5, rnd(k + 0.2) - 0.5, rnd(k + 0.3) - 0.5]); return { p, h: tangent(p, [rnd(k) - 0.5, 0.3, rnd(k + 0.6) - 0.5]), up: 1.7 + rnd(k + 0.4) * 1.3, s: 0.7 + rnd(k + 0.5) * 0.6 }; });
      return (dt) => all.forEach((c, k) => {
        const q = along(c.p, c.h, dt * 0.012); c.h = carry(c.h, c.p, q); c.p = q;
        stand(O3, c.p, c.h, c.up, Math.max(0.001, c.s * smooth((horizon + 0.3 - dot(c.p, eyeDir)) / 0.16))); o.setMatrixAt(k, O3.matrix); if (k === n - 1) o.instanceMatrix.needsUpdate = true;
      });
    })();

    // ---- the camera
    let w = 1, h = 1, eyeDir = cam.p, horizon = 0.5;
    function resize() {
      const nw = stage.clientWidth || 1, nh = stage.clientHeight || 1;
      if (nw === w && nh === h) return;
      w = nw; h = nh; r.setSize(w, h, false); camera.aspect = w / h;
    }
    function place(dt) {
      const tall = w / h < 0.9, fov = tall ? 56 : 46, t = Math.tan(fov * Math.PI / 360), k = smooth(cam.back), rt = right();
      const near = Math.max((tall ? 5.2 : 6) / (t * w / h), (h < 420 ? 5.3 : 5.9) / t) * cam.dist, all = R * 1.1 / Math.sin(Math.atan(t * Math.min(1, w / h)) * 0.86) - R;
      const dist = near + (all - near) * k, tilt = (tall ? 0.31 : 0.43) * (1 - k) + 0.1 * k, ahead = (tall ? 0.9 : 0.5) * (1 - k);
      camera.fov = fov;
      // (the results sit over the bottom, or the right: slide the planet out from under them)
      if (k > 0) camera.setViewOffset(w, h, tall ? 0 : w * 0.17 * k, tall ? h * 0.15 * k : 0, w, h); else if (camera.view) camera.clearViewOffset();
      camera.position.set(...[0, 1, 2].map((n) => cam.p[n] * (R + Math.cos(tilt) * dist) - cam.u[n] * Math.sin(tilt) * dist));
      camera.up.set(...cam.u);
      camera.lookAt(...[0, 1, 2].map((n) => cam.p[n] * (R + 0.3) * (1 - k) + cam.u[n] * ahead));
      eyeDir = unit(camera.position.toArray()); horizon = R / camera.position.length();
      camera.updateProjectionMatrix();
      dustMat.uniforms.uPx.value = h * r.getPixelRatio() / (2 * t);
      // the sun rides with the view, over your left shoulder, so the ground you're on is always lit
      const [x, y, z] = [0, 1, 2].map((n) => cam.p[n] * 0.78 + cam.u[n] * 0.3 - rt[n] * 0.55);
      st.key.target.position.set(cam.p[0] * R, cam.p[1] * R, cam.p[2] * R);
      st.key.position.set(x * 26, y * 26, z * 26).add(st.key.target.position);
      st.key.color.copy(daylight).lerp(gold, sunset);
      U.uAir.value.copy(dayAir).lerp(duskAir, sunset).multiplyScalar(0.2);
      st.hemi.position.set(...cam.p);
      GL3.tickShake(camera, dt);
      camera.updateMatrixWorld();
      sky.position.copy(camera.position);
    }
    function screen(p, up = 0) {
      v.set(p[0], p[1], p[2]).multiplyScalar(R + up).project(camera);
      return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, v.z < 1 && dot(p, eyeDir) > horizon - 0.04];
    }

    function draw(dt) {
      const now = (U.uT.value = T());
      if (fresh) { fresh = false; plantAgain = true; upload(); sprouts(); }
      place(dt); plantOut(now); clouds(dt);
      const lead = V().mode === 'wild' ? null : leader();
      for (let i = 0; i < N; i++) moveBot(i, dt, lead);
      for (const s of sites) s.run(now);
      pods(net.pods || [], (p) => p[0], (o) => { const k = clamp((now - o.at) / 0.5); o.bob.position.y = 0.72 + Math.sin(now * 2.2 + o.at) * 0.08; o.bob.scale.setScalar(Math.max(0.01, smooth(k))); });
      meteors(falling, (f) => f.id, (o, f) => {
        const k = clamp((f.at - now) / Math.max(0.4, f.secs)), arc = f.from >= 0 ? Math.sin(k * Math.PI) * 4 + k * 0.5 : k * 22;     // (lava lobs over from the volcano)
        o.rock.position.set(0, arc, 0);
        if (f.from >= 0) { const q = unit(mix(G.pts[f.t], 1 - k, G.pts[f.from], k)); o.rock.position.set(0, 0, 0); v.set(q[0], q[1], q[2]).multiplyScalar(R + arc); o.g.matrixWorld.copy(o.g.matrix); o.g.worldToLocal(v); o.rock.position.copy(v); }
        o.rock.rotation.set(now * 3, now * 2, 0); o.rock.scale.setScalar(f.from >= 0 ? 0.7 : 1.1);
        o.tail.visible = f.from < 0; o.tail.position.copy(o.rock.position); o.tail.scale.setScalar(1.1);
        const s = (f.radius + 0.62) * (1 + 0.06 * Math.sin(now * 9)); o.mark.scale.set(s, 1, s); o.mark.material.opacity = 0.45 + 0.4 * Math.sin(now * 9);
      });
      beetles([...bugs.entries()], (b) => b[0], (o, [id, b]) => { stand(o.g, b.p, b.h, 0.04, 1.05); o.body.rotation.z = Math.sin(now * 13 + id) * 0.05; o.body.position.y = Math.abs(Math.sin(now * 9 + id)) * 0.04; });
      for (const g of rings) {
        if (!g.o.visible) continue;
        const k = (now - g.at) / g.span;
        if (k >= 1) { g.o.visible = false; continue; }
        stand(g.o, g.p, tangent(g.p, G.pts[G.ring[0][0]]), 0.35, g.from + (g.to - g.from) * (1 - (1 - k) ** 2)); g.o.material.opacity = (1 - k) * 0.8;
      }
      if (dust.dirty) { dust.dirty = false; for (const name of ['position', 'aVel', 'aCol', 'aLife']) dust[name].needsUpdate = true; }
      r.render(scene, camera);
    }

    layWonders(); resize(); fresh = true;
    r.compile(scene, camera);      // (also what isn't on show yet, such as the first ribbon's seedlings)
    return {
      draw, resize, screen, wonders: layWonders, puff, petals, shreds, ring, rain, blast, shake, info: () => ({ ...r.info.render, programs: r.info.programs.map((p) => p.cacheKey) }),
      dispose() { for (const p of parts) p.dispose(); st.dispose(); r.dispose(); canvas.remove(); },
    };
  }

  // ------------------------------------------------------------ the flat view: the same globe, drawn straight on
  function make2d(stage) {
    const cv = document.createElement('canvas'), g = cv.getContext?.('2d');
    cv.className = 'bm-canvas'; stage.prepend(cv);
    let w = 1, h = 1, R = 1, cx = 0, cy = 0;
    const tint = V().seats.map((_, i) => landColor(i)), rockCol = Array.from({ length: 5 }, (_, k) => `hsl(${262 + k * 4} ${9 + k}% ${36 + k * 2}%)`);
    const place = (p, up = 0) => { const k = R * (1 + up * G.w); return [cx + dot(p, right()) * k, cy - dot(p, cam.u) * k]; };
    const screen = (p, up = 0) => [...place(p, up), dot(p, cam.p) > 0.05];
    function resize() {
      const px = Math.min(2, devicePixelRatio || 1); w = stage.clientWidth || 1; h = stage.clientHeight || 1;
      cv.width = Math.round(w * px); cv.height = Math.round(h * px); g?.setTransform(px, 0, 0, px, 0, 0);
    }
    function draw() {
      if (!g) return;
      const now = T(), k = smooth(cam.back), tall = w < h * 0.9, near = Math.max(w, h) * 0.5 / cam.dist, all = Math.min(w, h) * 0.42;
      R = near + (all - near) * k; cx = w / 2 - (tall ? 0 : w * 0.17 * k); cy = h / 2 - (tall ? h * 0.15 * k : 0);
      if (fresh) fresh = false;
      g.fillStyle = '#0a0819'; g.fillRect(0, 0, w, h);
      const glow = g.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.13); glow.addColorStop(0, '#6f9bff70'); glow.addColorStop(1, '#6f9bff00');
      g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, R * 1.13, 0, 7); g.fill();
      g.fillStyle = '#221a36'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
      const rt = right(), up = cam.u;
      for (let t = 0; t < G.n; t++) {
        const p = G.pts[t], front = dot(p, cam.p);
        if (front < 0.03) continue;
        const o = now > born[t] ? land[t] : was[t], c = G.corners[t], x0 = cx + dot(p, rt) * R, y0 = cy - dot(p, up) * R;
        if (x0 < -30 || x0 > w + 30 || y0 < -30 || y0 > h + 30) continue;
        g.beginPath();
        for (let j = 0; j < c.length; j++) { const x = cx + dot(c[j], rt) * R, y = cy - dot(c[j], up) * R, px = x0 + (x - x0) * 0.93, py = y0 + (y - y0) * 0.93; if (j) g.lineTo(px, py); else g.moveTo(px, py); }
        g.closePath();
        g.globalAlpha = 0.45 + 0.55 * front; g.fillStyle = rib[t] ? tint[rib[t] - 1] : o ? tint[o - 1] : rockCol[Math.floor(rnd(t) * 5)]; g.fill();
        if (o && !rib[t]) { g.globalAlpha *= 0.34; g.fillStyle = '#10240f'; g.fill(); }
        if (rib[t]) { g.globalAlpha = 0.9; g.fillStyle = '#fff'; g.beginPath(); g.arc(x0, y0, R * G.w * 0.16, 0, 7); g.fill(); }
        const flash = now - born[t]; if (o && flash > 0 && flash < 0.35) { g.globalAlpha = 0.7 * (1 - flash / 0.35); g.fillStyle = '#fff'; g.fill(); }
      }
      if (sunset) {
        g.globalAlpha = sunset * 0.23; g.fillStyle = '#ffae52';
        g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
      }
      g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle';
      const size = R * G.w, icon = (text, p, s) => { if (dot(p, cam.p) < 0.08) return; const [x, y] = place(p); g.font = `${Math.round(size * s)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`; g.fillText(text, x, y); };
      for (const [kind, t, side] of wonders) {
        const [x, y] = place(G.pts[t]); if (dot(G.pts[t], cam.p) < 0.08) continue;
        g.fillStyle = side < 0 ? '#cfc8da' : V().mode === 'wild' ? '#8ce99a' : sideColor(side); g.beginPath(); g.arc(x, y, size * 0.95, 0, 7); g.fill(); g.fillStyle = '#1b1530'; g.beginPath(); g.arc(x, y, size * 0.8, 0, 7); g.fill(); icon(WONDERS[kind][0], G.pts[t], 1.1);
      }
      for (const [, t, item] of net.pods || []) icon(ITEMS[item][0], G.pts[t], 0.95 + 0.08 * Math.sin(now * 4));
      for (const f of falling) { const [x, y] = place(G.pts[f.t]); if (dot(G.pts[f.t], cam.p) < 0) continue; g.strokeStyle = '#ff4a36'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, size * (f.radius + 0.6) * (1 + clamp((f.at - now) / 3)), 0, 7); g.stroke(); icon('☄️', G.pts[f.t], 0.9); }
      for (const b of bugs.values()) icon('🐞', b.p, 1);
      bots.forEach((b, i) => {
        if (!b?.p || b.state === OUT || b.state === GONE || dot(b.p, cam.p) < 0.05) return;
        const [x, y] = place(b.p), a = Math.atan2(-dot(b.h, up), dot(b.h, rt)), s = size * 0.62;
        g.save(); g.translate(x, y); g.rotate(a);
        if (b.thorn > 0) { g.strokeStyle = '#a9e34b'; g.lineWidth = 3; g.setLineDash([5, 4]); g.beginPath(); g.arc(0, 0, s * 1.45, 0, 7); g.stroke(); g.setLineDash([]); }
        g.fillStyle = '#fbf5e6'; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = tint[i]; g.stroke();
        g.fillStyle = '#1b2036'; g.beginPath(); g.arc(s * 0.35, 0, s * 0.52, 0, 7); g.fill(); g.fillStyle = '#dffbff'; for (const q of [-0.22, 0.22]) { g.beginPath(); g.arc(s * 0.5, s * q, s * 0.12, 0, 7); g.fill(); }
        g.restore();
      });
    }
    resize();
    const no = () => {};
    return { draw, resize, screen, wonders: no, puff: no, petals: no, shreds: no, ring: no, rain: no, blast: no, shake: no, dispose() { cv.remove(); } };
  }

  const turnText = (s) => (s.phase !== 'playing' || !s.bloom ? null : s.bloom.mode === 'wild' ? `🐞 Bloom ${pct(s.bloom.goal)}` : '🌍 Bloom!');
  const myMove = (s) => s.phase === 'playing' && s.bloom?.me != null;
  return { mount, unmount, render, fast, gardenResults, turnText, myMove, focus: true, keepTip: true, ownTimer: () => true, globe,
    _test: { hints: () => ({ danger, homeTile, flowers: flowers.length }), gl: () => gl, flat: () => flat, cam: () => cam, mine: () => mine, net: () => net, bots: () => bots, seq: () => seq, adopted: () => adopted,
      ground: () => ({ land, rib, ribbons, count, G }), matches: () => matches(V()), steer: point, snd } };
})();
