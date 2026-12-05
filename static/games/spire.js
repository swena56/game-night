// Spire Siege: the tower runs here, in the browser. The server only routes attacks
// (S.spire.events) and shows everyone's boards. Rendering uses three.js (loaded on demand
// from /vendor), with a flat 2D fallback if WebGL isn't available.
UI.spire = (() => {
  const SHAPES = {
    a: [[0, 0], [1, 0]], b: [[0, 0], [1, 0], [2, 0]], c: [[0, 0], [1, 0], [0, 1]],
    d: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], e: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
    f: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], g: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]],
    // the 4-block set
    h: [[0, 0], [1, 0], [2, 0], [3, 0]], i: [[0, 0], [1, 0], [0, 1], [1, 1]], k: [[0, 0], [1, 0], [2, 0], [1, 1]],
    l: [[0, 0], [1, 0], [1, 1], [2, 1]], m: [[1, 0], [2, 0], [0, 1], [1, 1]], n: [[0, 0], [1, 0], [2, 0], [0, 1]],
    o: [[0, 0], [1, 0], [2, 0], [2, 1]],
    w: [[0, 0]],          // #2163.3 the wildcard block
  };
  const COLORS = { a: '#ff6b6b', b: '#4dabf7', c: '#51cf66', d: '#fcc419', e: '#cc5de8', f: '#ff922b', g: '#20c997',
    h: '#4dd4f7', i: '#ffd43b', k: '#b197fc', l: '#69db7c', m: '#ff6b6b', n: '#5c7cfa', o: '#ffa94d',
    j: '#5c6170', 1: '#fff3a0', 2: '#a5f3ff', 3: '#ff5c8a', w: '#ffffff', q: '#8a7f6a' };
  // #2163.12 a colour-blind palette (Okabe–Ito) with a pattern for every piece family in the flat view
  const CB = { a: '#e69f00', b: '#56b4e9', c: '#009e73', d: '#f0e442', e: '#0072b2', f: '#d55e00', g: '#cc79a7',
    h: '#56b4e9', i: '#f0e442', k: '#cc79a7', l: '#009e73', m: '#d55e00', n: '#0072b2', o: '#e69f00' };
  const PATTERN = { a: 'dot', b: 'h', c: 'v', d: 'x', e: 'dot', f: 'd1', g: 'd2', h: 'h', i: 'dot', k: 'x', l: 'd1', m: 'd2', n: 'v', o: 'ring' };
  const pref = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v === '1'; } catch { return d; } };
  let cbOn = pref('sp.cb', false), xray = pref('sp.xray', false);
  const col = (ch) => (cbOn && CB[ch]) || COLORS[ch] || '#888';
  const GOLD_Y = 11, WILD_EVERY = 8, DELAY_MS = 6000;
  const POWER = { 1: 'surge', 2: 'shield', 3: 'blast' };
  const POWER_ICON = { surge: '⚡', shield: '🛡️', blast: '💣' };
  const $ = (id) => document.getElementById(id);
  // #2443 a glossy, bevelled block drawn once per colour and size, then stamped: rounded corners, a lit top
  // edge, a shaded base, a soft shine, and a chiselled look for junk and stone
  const tiles = new Map();
  function shade(hex, k) {
    const n = parseInt(hex.slice(1, 7), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }
  function tile(hex, z, kind) {
    z = Math.max(4, Math.round(z));
    const key = `${hex}|${z}|${kind === 'j' || kind === 'q' ? kind : ''}`;
    let t = tiles.get(key); if (t) return t;
    if (tiles.size > 400) tiles.clear();
    t = document.createElement('canvas'); t.width = t.height = z;
    const g = t.getContext('2d');
    if (g && g.createLinearGradient && /^#[0-9a-f]{6}/i.test(hex)) {
      const r = Math.max(1.5, z * 0.16), rr = (x, y, w, h, q) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, q); else g.rect(x, y, w, h); };
      const body = g.createLinearGradient(0, 0, 0, z);
      body.addColorStop(0, shade(hex, 0.32)); body.addColorStop(0.5, hex); body.addColorStop(1, shade(hex, -0.3));
      g.fillStyle = shade(hex, -0.5); rr(0, 0, z, z, r); g.fill();                     // dark rim
      g.fillStyle = body; rr(z * 0.06, z * 0.04, z * 0.88, z * 0.86, r * 0.8); g.fill();  // the face
      if (kind === 'j' || kind === 'q') {                                               // stone: chiselled cracks
        g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = Math.max(1, z / 14); g.beginPath();
        g.moveTo(z * 0.2, z * 0.35); g.lineTo(z * 0.45, z * 0.5); g.lineTo(z * 0.4, z * 0.75); g.moveTo(z * 0.45, z * 0.5); g.lineTo(z * 0.78, z * 0.42); g.stroke();
      } else {
        const sh = g.createLinearGradient(0, z * 0.08, 0, z * 0.45);                     // the shine
        sh.addColorStop(0, 'rgba(255,255,255,.55)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = sh; rr(z * 0.14, z * 0.1, z * 0.72, z * 0.34, r * 0.6); g.fill();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(z * 0.27, z * 0.24, Math.max(0.8, z * 0.06), 0, 7); g.fill();
      }
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(1, z / 18);      // lit top edge
      g.beginPath(); g.moveTo(z * 0.16, z * 0.07); g.lineTo(z * 0.84, z * 0.07); g.stroke();
    }
    tiles.set(key, t); return t;
  }
  function block(g, x, y, z, hex, kind) {
    const t = tile(hex, z, kind);
    if (t.width && g.drawImage) { try { g.drawImage(t, x, y, z, z); return; } catch {} }
    g.fillStyle = hex; g.fillRect(x, y, z, z);
  }
  const sfxCue = (kind, arg = 0) => window.Snd?.play?.((t, K) => {
    const d = K.at({ vol: 0.55 });
    if (kind === 'move') K.mode(d, t, 320, 0.015, 0.035);
    else if (kind === 'rot') K.mode(d, t, arg > 0 ? 540 : 460, 0.025, 0.05, { f1: arg > 0 ? 680 : 380 });
    else if (kind === 'hold') [440, 587].forEach((f, n) => K.mode(d, t + n * 0.04, f, 0.035, 0.07));
    else if (kind === 'warn') [660, 880].forEach((f, n) => K.mode(d, t + n * 0.07, f, 0.04, 0.08));
  });

  let S, ctx, st = null, gfx = null, raf = 0, keyHandler = null, keyUpHandler = null, blurHandler = null, heldKeys = new Map(), resizeObs = null;
  const repeats = new Map();
  const DAS_MS = 140, ARR_MS = 40;
  let W = 12, H = 18, BUF = 5;

  // ---------- rules (mirrors games/spire.py)
  const mod = (a, n) => ((a % n) + n) % n;
  function mulberry32(a) {
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const emptyRow = () => Array(W).fill(null);
  const flat = () => !!S?.spire?.flat;  // a flat well has side walls instead of wrapping around
  function fits(cells, x, y) {
    return cells.every(([dx, dy]) => {
      const yy = y + dy;
      if (flat() && (x + dx < 0 || x + dx >= W)) return false;
      return yy >= 0 && yy < H + BUF && !st.grid[yy][mod(x + dx, W)];
    });
  }
  function norm(cells) {
    const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
    return cells.map(([x, y]) => [x - mx, y - my]);
  }
  function drawKind() {
    if (!st.bag.length) {
      st.bag = [...(S.spire.pieces || 'abcdefg')];
      for (let i = st.bag.length - 1; i > 0; i--) { const j = Math.floor(st.rng() * (i + 1)); [st.bag[i], st.bag[j]] = [st.bag[j], st.bag[i]]; }
    }
    const kind = st.bag.pop();
    if (S.spire.mode === 'puzzle') st.used = (st.used || 0);
    // a comeback: once your tower is two-thirds full, power cells turn up twice as often
    const high = st.grid?.slice(Math.floor(H * 2 / 3), H).some((row) => row.some(Boolean));
    const power = S.spire.powers && st.rng() < (high ? 1 / 4 : 1 / 8)
      ? { at: Math.floor(st.rng() * SHAPES[kind].length), ch: String(1 + Math.floor(st.rng() * 3)) } : null;
    return { kind, power };
  }

  function newState(sp) {
    W = sp.W; H = sp.H; BUF = sp.buffer;
    // the flat well takes its height from its own shape, so its cells fill a phone's width (#64)
    const stage = document.getElementById('spStage');
    if (stage) { stage.classList.toggle('flat', !!sp.flat); stage.style.setProperty('--sp-ar', String(W / (H + 2.5))); }
    const grid = Array.from({ length: H + BUF }, emptyRow);
    const mine = sp.boards[S.me.id];
    if (mine) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = mine.rows[y * W + x]; grid[y][x] = ch === '.' ? null : ch;
    }
    const key = `spire.applied.${S.code}.${sp.seed}`, stateKey = `spire.state.${S.code}.${sp.seed}`;
    let applied = 0, saved = null;
    try { applied = +sessionStorage.getItem(key) || 0; saved = JSON.parse(sessionStorage.getItem(stateKey) || 'null'); } catch {}
    const baseRng = mulberry32(sp.seed);
    let draws = saved?.draws > 0 && (sp.elapsed > 1 || (mine?.rows && /[^.]/.test(mine.rows))) ? Math.min(4000, saved.draws) : 0;
    for (let k = 0; k < draws; k++) baseRng();
    const rng = () => { draws++; return baseRng(); };
    st = {
      grid, rng, getDraws: () => draws, stateKey, bag: draws && Array.isArray(saved?.bag) ? saved.bag : [], piece: null, next: null, held: draws ? (saved?.held || null) : null, canHold: true,
      x: 0, y: 0, cells: null, fallAt: 0, lockAt: null, combo: 0, shield: mine?.shield || 0, surgeUntil: 0,
      applied, appliedKey: key, dead: !sp.playing, lastPush: 0, pushed: mine?.rows ?? '', angle: 0,
      upgradePending: sp.upgrade?.tokens || 0, upgradeBusy: false, queue: [], wild: 0, wildRings: 0, swapLevel: -1, used: 0,
      surgeAt: 0, delayNext: 0, lastRot: performance.now(), best: null, warnLevel: -1,
      focusUntil: performance.now() + (sp.upgrade?.focus || 0) * 1000,
      start: performance.now() + sp.startIn * 1000 - sp.elapsed * 1000, shake: 0, dirty: true, incoming: [],
    };
    st.queue = [drawKind(), drawKind(), drawKind()];
    st.next = st.queue[0];
    if (!st.dead && !st.upgradePending) spawn();
  }

  function spawn(from = null) {
    const { kind, power } = from || st.queue.shift();
    if (!from) { st.queue.push(drawKind()); st.next = st.queue[0]; st.canHold = true; st.heldThis = false; }
    // #2163.8 a puzzle gives only so many pieces
    const pz = S.spire.puzzle;
    if (pz && !from) { if (st.used >= pz.pieces) { st.piece = null; return puzzleEnd(); } st.used++; }
    st.piece = { kind, power };
    st.lockResets = 0; st.lockAt = null;
    st.cells = SHAPES[kind].map((c) => [...c]);
    st.y = H;
    if (flat()) st.x = Math.floor((W - 1 - Math.max(...st.cells.map((c) => c[0]))) / 2);
    if (!fits(st.cells, st.x, st.y)) return die();
    st.fallAt = performance.now() + interval();
    st.lockAt = null;
    renderNext();
    try { sessionStorage.setItem(st.stateKey, JSON.stringify({ held: st.held, bag: st.bag, draws: st.getDraws() })); } catch {}
  }

  // Hold parks the falling piece (power cell and all) and brings back the held one, or the next piece.
  // Once per piece, so it can't be used to stall.
  function hold() {
    if (!active() || !st.canHold) return;
    const parked = st.piece, back = st.held;
    st.held = parked;
    if (back) spawn(back); else spawn();
    st.canHold = false; st.heldThis = true;
    sfxCue('hold');
    try { sessionStorage.setItem(st.stateKey, JSON.stringify({ held: st.held, bag: st.bag, draws: st.getDraws() })); } catch {}
  }

  // the speed-up comes from the room's setting (#65); older servers sent none: the old steady curve
  const ramp = () => S.spire.ramp || { every: 30, factor: 0.85, floor: 0.06 };
  function level() { const e = ramp().every; return e ? Math.max(0, Math.floor((performance.now() - st.start) / (e * 1000))) : 0; }
  function interval() {
    const r = ramp();
    let ms = Math.max(r.floor * 1000, S.spire.speed * 1000 * r.factor ** level());
    if (performance.now() < st.focusUntil) ms *= 1.18;
    if (performance.now() < st.surgeUntil && performance.now() >= (st.surgeAt || 0)) ms *= 0.5;  // a rival's ⚡ still bites, even at top speed
    return Math.max(60, ms);
  }

  function move(dx) {
    if (!active()) return;
    if (fits(st.cells, st.x + dx, st.y)) { st.x = mod(st.x + dx, W); groundedReset(); sfxCue('move'); }
  }
  function rotate(dir) {
    if (!active()) return;
    const turned = norm(st.cells.map(([x, y]) => (dir > 0 ? [y, -x] : [-y, x])));
    for (const [kx, ky] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [0, 1], [-2, 0], [2, 0]]) {   // #2023 down kicks too
      if (fits(turned, st.x + kx, st.y + ky)) { st.cells = turned; st.x = mod(st.x + kx, W); st.y += ky; groundedReset(); sfxCue('rot', dir); return; }
    }
  }
  function groundedReset() { if (st.lockAt && (st.lockResets || 0) < 12) { st.lockResets = (st.lockResets || 0) + 1; st.lockAt = performance.now() + 450; } }
  function soft() { if (active() && fits(st.cells, st.x, st.y - 1)) { st.y--; st.fallAt = performance.now() + interval(); } }
  function hard() {
    if (!active()) return;
    while (fits(st.cells, st.x, st.y - 1)) st.y--;
    lock();
  }
  const active = () => st && !st.dead && st.piece && performance.now() >= st.start && S.phase === 'playing';

  // #2163.3 the wildcard: the falling piece becomes one block you can drop into any gap
  function useWild() {
    if (!active() || !st.wild || st.piece.kind === 'w') return;
    st.wild--; st.piece = { kind: 'w', power: null }; st.cells = [[0, 0]];
    if (!fits(st.cells, st.x, st.y)) st.y++;
    ctx.sfx('power'); renderNext();
  }
  // #2163.9 once a level: swap the top block under the piece with its neighbour to the right
  function swapBlocks() {
    if (!active()) return;
    const lv = level();
    if (st.swapLevel === lv) return ctx.toast('One swap a level: wait for the next speed-up.');
    const x = mod(st.x, W), x2 = flat() ? x + 1 : mod(x + 1, W);
    if (x2 >= W) return;
    let y = -1; for (let yy = H - 1; yy >= 0; yy--) if (st.grid[yy][x] || st.grid[yy][x2]) { y = yy; break; }
    if (y < 0) return ctx.toast('Nothing to swap there.');
    [st.grid[y][x], st.grid[y][x2]] = [st.grid[y][x2], st.grid[y][x]];
    st.swapLevel = lv; st.dirty = true; ctx.sfx('flip'); push(true);
  }
  function puzzleEnd() {
    if (st.dead) return;
    const pz = S.spire.puzzle, me = S.spire.boards[S.me.id];
    if ((me?.rings || 0) >= pz.goal) ctx.quiet(ctx.act('solved'));
    else die();
  }
  function lock() {
    const { kind, power } = st.piece;
    const before = rowsString(), abs = st.cells.map(([dx, dy]) => [mod(st.x + dx, W), st.y + dy]);
    const high = st.grid.slice(GOLD_Y, H).some((row) => row.some(Boolean)) || abs.some(([, y]) => y >= GOLD_Y);
    const seam = !flat() && abs.some(([x]) => x === 0) && abs.some(([x]) => x === W - 1);
    st.cells.forEach(([dx, dy], i) => { st.grid[st.y + dy][mod(st.x + dx, W)] = power && power.at === i ? power.ch : kind; });
    st.piece = null;
    ctx.sfx('place');
    const full = [];
    for (let y = 0; y < H + BUF; y++) if (st.grid[y].every(Boolean)) full.push(y);
    const powers = full.flatMap((y) => st.grid[y].filter((c) => POWER[c]).map((c) => POWER[c]));
    for (const y of full.reverse()) { st.grid.splice(y, 1); st.grid.push(emptyRow()); }
    st.combo = full.length ? st.combo + 1 : 0;
    let blasts = powers.filter((p) => p === 'blast').length;   // #2037 blasted rows set off their power cells
    while (blasts-- > 0) {
      const extra = st.grid.splice(0, 2).flatMap((row) => row.filter((c) => POWER[c]).map((c) => POWER[c]));
      st.grid.push(emptyRow(), emptyRow());
      powers.push(...extra); blasts += extra.filter((p) => p === 'blast').length;
    }
    st.shield += powers.filter((p) => p === 'shield').length;   // #2022 two shields cleared → two shields
    if (full.length) {
      st.clearFx = { rows: [...full], at: performance.now() };
      flash(full.length >= 3 ? 'big' : 'small', full.length, st.combo);
      const blocked = counter(full.length + Math.max(0, st.combo - 1));
      if (blocked) ctx.toast(`🧱 Blocked ${blocked} incoming junk!`);
      if (powers.length) ctx.toast(powers.map((p) => `${POWER_ICON[p]} ${p}!`).join(' '));
      const perfect = !st.grid.some((row) => row.some(Boolean));  // ✨ nothing left standing
      if (perfect) { ctx.sfx('fanfare'); try { Kit.callout('✨ PERFECT CLEAR', 'gold'); } catch {} }
      st.upgradePending += full.length;
      renderUpgrade();
      const held = !!st.heldThis, gold = high;
      if (gold) { try { Kit.callout('🌟 GOLDEN FLOOR ×2', 'gold'); } catch {} }
      if (held) ctx.toast('⇄ Hold clear: +1 junk');
      if (seam) ctx.toast('🪡 Seam clear: +1 junk');
      st.wildRings += full.length;
      while (st.wildRings >= WILD_EVERY) { st.wildRings -= WILD_EVERY; st.wild++; ctx.toast('✳ Wildcard ready (V)'); }
      ctx.quiet(ctx.act('clear', { rings: full.length, combo: st.combo, powers, perfect, held, gold, seam, before, cells: abs, kind }));
      const pz = S.spire.puzzle; if (pz && (S.spire.boards[S.me.id]?.rings || 0) + full.length >= pz.goal) ctx.quiet(ctx.act('solved'));
    }
    st.dirty = true;
    if (st.grid.slice(H).some((row) => row.some(Boolean))) return die();
    push(true);
    if (!st.upgradePending) spawn();
  }

  function pickUpgrade(choice) {
    if (!st?.upgradePending || st.upgradeBusy || !active() && st.dead) return;
    st.upgradeBusy = true; renderUpgrade();
    ctx.act('upgrade', { choice }).then(() => {
      st.upgradePending = Math.max(0, st.upgradePending - 1);
      if (choice === 'shield') st.shield++;
      else if (choice === 'delay') { for (const q of st.incoming) q.at += DELAY_MS; st.delayNext = DELAY_MS; meter(); }
      else st.focusUntil = Math.max(performance.now(), st.focusUntil) + (S.spire.focusSecs || 20) * 1000;
      st.upgradeBusy = false;
      renderUpgrade();
      if (!st.upgradePending && !st.dead && !st.piece) { spawn(); st.fallAt = performance.now() + Math.max(500, interval()); }
    }).catch((e) => { st.upgradeBusy = false; renderUpgrade(); ctx.toast?.(e?.message || 'Could not choose that upgrade.'); });
  }

  function renderUpgrade() {
    const box = $('spUpgrade'); if (!box || !st) return;
    box.hidden = !st.upgradePending || st.dead || S.phase !== 'playing';
    box.setAttribute('aria-hidden', String(box.hidden));
    $('spUpgradeCount').textContent = st.upgradePending > 1 ? `${st.upgradePending} ring rewards to spend` : 'Spend your cleared-ring reward';
    // #2163.17 what each choice would do right now
    const inc = st.incoming.reduce((a, q) => a + q.n, 0), ms = interval();
    const pv = { shield: `🛡️ ${st.shield} → ${st.shield + 1} shield${inc ? ` · ${inc} junk on the way` : ''}`,
      focus: `⏱ a row every ${(ms / 1000).toFixed(2)} s → ${(ms * 1.18 / 1000).toFixed(2)} s`,
      delay: inc ? `🧱 ${inc} junk lands in ${Math.max(0, (st.incoming[0].at - performance.now()) / 1000).toFixed(1)} s → ${((st.incoming[0].at + DELAY_MS - performance.now()) / 1000).toFixed(1)} s` : `the next junk waits ${(JUNK_DELAY + DELAY_MS) / 1000} s, not ${JUNK_DELAY / 1000}` };
    for (const b of box.querySelectorAll('button[data-upgrade]')) { let em = b.querySelector('em'); if (!em) { em = document.createElement('em'); b.append(em); } em.textContent = pv[b.dataset.upgrade] || ''; }
    for (const b of box.querySelectorAll('button')) b.disabled = st.upgradeBusy;
  }

  const JUNK_DELAY = 3000;
  // clears knock pending junk down, oldest first; returns how much was blocked
  function counter(n) {
    let blocked = 0;
    while (n > 0 && st.incoming.length) {
      const q = st.incoming[0], k = Math.min(n, q.n);
      q.n -= k; n -= k; blocked += k;
      if (!q.n) st.incoming.shift();
    }
    if (blocked) meter();
    return blocked;
  }
  function meter(now = performance.now()) {
    const m = $('spJunk'); if (!m) return;
    const n = st.dead ? 0 : st.incoming.reduce((a, q) => a + q.n, 0);
    m.hidden = !n;
    m.style.setProperty('--n', Math.min(n, 10));
    m.dataset.n = n;
    const soon = st.incoming.length && st.incoming[0].at - now < 1000;
    m.classList.toggle('soon', !!soon);
    if (soon && !st.incoming[0].warned) { st.incoming[0].warned = true; sfxCue('warn'); }
    if (!n) { m.replaceChildren(); return; }
    const bars = st.incoming.slice(0, 4).map((q) => {
      const rem = Math.max(0, (q.at - now) / 1000), frac = Math.min(1, rem / 3);
      const row = document.createElement('span'); row.className = 'sp-jbar';
      row.style.setProperty('--p', frac.toFixed(3));
      row.textContent = `+${q.n} · ${rem.toFixed(1)}s`;
      return row;
    });
    m.replaceChildren(...bars);
  }
  function landJunk(now) {
    if (!st.incoming.length) return;
    if (st.dead) { st.incoming = []; meter(now); return; }
    while (st.incoming.length && st.incoming[0].at <= now) { const q = st.incoming.shift(); addJunk(q.n, q.gap); ctx.sfx('thud'); if (st.dead) break; }
    meter(now);
  }
  function addJunk(n, gapAt) {
    const gap = gapAt ?? Math.floor(Math.random() * W);
    for (let i = 0; i < n; i++) {
      st.grid.unshift(Array.from({ length: W }, (_, x) => (x === gap ? null : 'j')));
      st.grid.pop();
    }
    if (st.grid.slice(H).some((row) => row.some(Boolean))) { st.dirty = true; return die(); }   // #2033 the same top line as lock()
    if (st.piece) {
      st.y += n;
      while (!fits(st.cells, st.x, st.y) && st.y < H + BUF) st.y++;
      // #2020 pushed out of the top of the buffer: the spire has fallen (no out-of-range lock later)
      if (!fits(st.cells, st.x, st.y)) { st.dirty = true; return die(); }
      st.lockAt = null; st.fallAt = performance.now() + interval();   // #2021 a lock timer can't fire mid-air
    }
    if (gfx && window.GL3?.shake) GL3.shake(gfx.camera, 0.55);   // #2030
    st.junkSlide = { n, until: performance.now() + 150 };
    st.dirty = true;
    push(true);
  }

  function die() {
    if (st.dead) return;
    if (['marathon', 'practice'].includes(S.spire.mode)) { st.piece = null; ctx.quiet(ctx.act('topout')); return; }
    st.dead = true; st.piece = null;
    push(true);
    ctx.quiet(ctx.act('topout'));
  }

  function rowsString() {
    let s = '';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) s += st.grid[y][x] || '.';
    return s;
  }
  function push(force) {
    const now = performance.now();
    if (!force && now - st.lastPush < 350) return;
    const rows = rowsString();
    if (rows === st.pushed && !force) return;
    st.lastPush = now; st.pushed = rows;
    ctx.quiet(ctx.act('board', { rows, shield: st.shield }));
  }

  function applyEvents(events) {
    for (const ev of events) {
      if (ev.id <= st.applied) continue;
      st.applied = ev.id;
      if (ev.kind === 'junk') {
        if (st.dead) continue;
        if (st.shield > 0) { st.shield--; ctx.toast(`🛡️ Shield blocked ${ev.n} junk from ${ev.from}!`); push(true); }
        // 🧱 junk waits on the meter for a moment: clear rings before it lands to knock it down (#2163.6: its gap is
        // decided now and marked on the tower)
        else { st.incoming.push({ n: ev.n, at: performance.now() + JUNK_DELAY + (st.delayNext || 0), gap: Math.floor(Math.random() * W) }); st.delayNext = 0; ctx.sfx('alarm'); buzz([60, 40, 60]); ctx.toast(`🧱 ${ev.from} is sending you ${ev.n} junk — clear rings to block it!`); meter(); }
      } else if (ev.kind === 'surge') {
        // #2163.11 a visible warning first
        st.surgeAt = performance.now() + 1500; st.surgeUntil = st.surgeAt + ev.secs * 1000;
        ctx.sfx('whoosh');
        ctx.toast(`⚠️ ${ev.from}'s surge hits in 1.5 s: you'll fall faster!`);
      } else if (ev.kind === 'reset') {
        // 🏃 marathon / practice: a fallen spire rebuilds
        st.grid = Array.from({ length: H + BUF }, emptyRow); st.dead = false; st.incoming = []; st.dirty = true; meter();
        if (!st.piece && !st.upgradePending) spawn();
      }
    }
    try { sessionStorage.setItem(st.appliedKey, st.applied); } catch {}
  }

  // ---------- loop
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!st) return;
    const dt = Math.min(250, now - (st.lastTick || now)); st.lastTick = now; st.dt = dt;
    if (st.upgradePending && !st.dead && S.phase === 'playing') for (const q of st.incoming) q.at += dt;   // #2019 paused with you
    landJunk(now);
    obstacle(now);
    if (active()) levelWarn(now);
    renderStatus(now);
    const count = $('spCount');
    const left = st.start - now;
    count.textContent = S.phase === 'playing' && left > 0 ? Math.ceil(left / 1000) : left > -700 && S.phase === 'playing' ? 'GO!' : '';
    if (active()) {
      for (const [k, info] of heldKeys) {   // #1305: custom DAS/ARR key-repeat timers
        if (now >= info.next) { input(k); info.next = now + ARR_MS; }
      }
      if (now >= st.fallAt) {
        if (fits(st.cells, st.x, st.y - 1)) { st.y--; st.lockAt = null; }
        else if (!st.lockAt) st.lockAt = now + 450;
        st.fallAt = now + interval();
      }
      if (st.lockAt && now >= st.lockAt) {
        if (fits(st.cells, st.x, st.y - 1)) st.lockAt = null; else lock();
      }
      push(false);
    }
    if (st.dirty) st.gridVer = (st.gridVer || 0) + 1;
    if (gfx) draw3d(now); else { draw2d(); st.dirty = false; }
  }

  // #2163.13 the obstacle ring turns one column every 5 s (unless the falling piece is in the way)
  function obstacle(now) {
    if (!S.spire.obstacle || !st || st.dead || now - st.lastRot < 5000) return;
    st.lastRot = now;
    for (let y = 0; y < H; y++) {
      const row = st.grid[y]; if (!row.includes('q')) continue;
      const moved = row.map((c, x) => (c === 'q' ? null : c));
      row.forEach((c, x) => { if (c === 'q') { const nx = mod(x + 1, W); if (!moved[nx]) moved[nx] = 'q'; else moved[x] = 'q'; } });
      if (st.piece && st.cells.some(([dx, dy]) => st.y + dy === y && moved[mod(st.x + dx, W)])) continue;
      st.grid[y] = moved;
    }
    st.dirty = true;
  }
  // #2163.11 a warning before each speed-up
  function levelWarn(now) {
    const e = ramp().every; if (!e) return;
    const t = (now - st.start) / 1000, toNext = e - (t % e), lv = Math.floor(t / e) + 1;
    if (toNext < 3 && st.warnLevel !== lv) { st.warnLevel = lv; ctx.toast(`⏫ Speed-up in ${Math.ceil(toNext)} s`); ctx.sfx('tick'); }
  }

  // ---------- three.js scene
  function initThree() {
    const T = window.THREE;
    const stage = $('spStage');
    const renderer = GL3.renderer({ alpha: true }, { onLost: () => {
      if (!gfx || gfx.renderer !== renderer) return;
      disposeThree();
      if (stage.isConnected) { initThree(); resize(); }
    } });
    if (!renderer) return;
    stage.prepend(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(42, 1, 0.1, 200);
    const stg = GL3.stage(renderer, scene, { exposure: 1.1, hemi: [0xd8ccff, 0x1a1030, 0.7], key: { i: 0.85, pos: [6, 30, 20], shadow: false } });
    const rim = new T.PointLight(0x8e7dff, 0.8, 80); rim.position.set(-12, 10, -10); scene.add(rim);
    const R = W / (2 * Math.PI) + 0.45, arc = (2 * Math.PI * R) / W;
    const tower = new T.Group(); scene.add(tower);
    const coreCanvas = document.createElement('canvas');
    coreCanvas.width = 512; coreCanvas.height = 512;
    const ink = coreCanvas.getContext('2d');
    if (ink) {
      ink.fillStyle = '#14283b'; ink.fillRect(0, 0, 512, 512);
      // Subtle grid lines behind the blocks make columns and heights easier to track.
      for (let x = 0; x < W; x++) {
        const u = x * 512 / W;
        ink.fillStyle = '#223c4d'; ink.fillRect(u, 0, 2, 512);
        ink.fillStyle = '#10202f'; ink.fillRect(u + 2, 0, 3, 512);
      }
      for (let y = 1; y < H; y++) {
        ink.fillStyle = y % 4 === 0 ? '#365365' : '#1e3346';
        ink.fillRect(0, 512 - (y + 0.1) * 512 / (H + 0.2), 512, y % 4 === 0 ? 3 : 1);
      }
    }
    const coreMap = ink ? new T.CanvasTexture(coreCanvas) : null;
    if (coreMap) coreMap.colorSpace = T.SRGBColorSpace;
    const coreGeo = new T.CylinderGeometry(R - 0.5, R - 0.5, H + 0.2, 48, 1, true);
    // Blocks sit at the center of a column. Align the texture seams between columns.
    const uv = coreGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + 0.5 / W);
    if (coreMap) coreMap.wrapS = T.RepeatWrapping;
    const core = new T.Mesh(coreGeo, new T.MeshStandardMaterial({
      color: coreMap ? 0xffffff : 0x14283b, map: coreMap, emissive: 0x0b1420, side: T.DoubleSide, roughness: 0.9,
    }));
    core.position.y = H / 2; tower.add(core);
    const base = new T.Mesh(new T.CylinderGeometry(R + 0.8, R + 1.2, 0.5, 48),
      new T.MeshStandardMaterial({ color: 0x293e56, metalness: 0.4, roughness: 0.35 }));
    base.position.y = -0.25; tower.add(base);
    const trim = new T.Mesh(new T.TorusGeometry(R + 0.82, 0.037, 8, 64),
      new T.MeshBasicMaterial({ color: 0x75c8e0, toneMapped: false }));
    trim.rotation.x = Math.PI / 2; trim.position.y = -0.035; tower.add(trim);
    const danger = new T.Mesh(new T.TorusGeometry(R + 0.55, 0.05, 8, 64),
      new T.MeshBasicMaterial({ color: 0xef476f, transparent: true, opacity: 0.65, toneMapped: false }));
    danger.rotation.x = Math.PI / 2; danger.position.y = H; tower.add(danger);
    const gold = new T.Mesh(new T.TorusGeometry(R + 0.55, 0.04, 8, 64), new T.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false, transparent: true, opacity: 0.7 }));
    gold.rotation.x = Math.PI / 2; gold.position.y = GOLD_Y; tower.add(gold);
    const shieldRing = new T.Mesh(new T.TorusGeometry(R + 0.8, 0.09, 8, 64), new T.MeshBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
    shieldRing.rotation.x = Math.PI / 2; shieldRing.position.y = 0.18; shieldRing.visible = false; tower.add(shieldRing);
    const gapMark = new T.Mesh(new T.ConeGeometry(0.35, 0.8, 12), new T.MeshBasicMaterial({ color: 0xff4a5a, toneMapped: false }));
    gapMark.rotation.x = Math.PI; gapMark.visible = false; tower.add(gapMark);
    // #2028 wedge blocks: each is as wide as its slice of the ring at every depth, so the outer face has no gaps
    const geo = new T.BoxGeometry(arc * 0.97, 0.94, 0.9);
    { const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) * (R + pos.getZ(i)) / R); pos.needsUpdate = true; geo.computeVertexNormals(); }
    // a bevel on every block face: a lit edge and a shaded rim, drawn once and tinted by the block's colour
    const bevel = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'); if (!g) return null;
      g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
      const gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.22)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      g.strokeStyle = 'rgba(0,0,0,0.38)'; g.lineWidth = 6; g.strokeRect(3, 3, 58, 58);
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 2; g.strokeRect(7, 7, 50, 50);
      return new T.CanvasTexture(c);
    })();
    const make = (n, mat) => { const m = new T.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); tower.add(m); return m; };
    const settled = make(W * (H + BUF), new T.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, map: bevel }));
    const piece = make(5, new T.MeshStandardMaterial({ roughness: 0.25, emissive: 0x222222, map: bevel }));
    const ghost = make(5, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false }));
    // Create the per-instance colour buffers before the first frame so the shaders include them.
    for (const m of [settled, piece, ghost]) { m.setColorAt(0, new T.Color(0xffffff)); m.count = 0; }
    const edgeGeo = new T.EdgesGeometry(geo);
    const ghostEdges = Array.from({ length: 5 }, () => {
      const l = new T.LineSegments(edgeGeo, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }));
      l.visible = false; tower.add(l); return l;
    });
    const powerGeo = new T.PlaneGeometry(arc * 0.72, 0.72);
    const powerMarks = {};
    for (const [ch, name] of Object.entries(POWER)) {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g2 = c.getContext('2d');
      if (g2) {
        g2.strokeStyle = '#ffffffcc'; g2.lineWidth = 4; g2.strokeRect(4, 4, 56, 56);
        g2.font = '36px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
        g2.fillText(POWER_ICON[name], 32, 34);
      }
      const tex = new T.CanvasTexture(c);
      const pm = new T.InstancedMesh(powerGeo, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), 64);
      pm.instanceMatrix.setUsage(T.DynamicDrawUsage); pm.count = 0; tower.add(pm);
      powerMarks[ch] = pm;
    }
    const stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(
      Array.from({ length: 900 }, () => (Math.random() - 0.5) * 160), 3)), new T.PointsMaterial({ color: 0x9a8fd8, size: 0.25 }));
    scene.add(stars);
    const clearRings = Array.from({ length: 4 }, () => {
      const m = new T.Mesh(new T.TorusGeometry(R + 0.3, 0.14, 8, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      m.rotation.x = Math.PI / 2; m.visible = false; tower.add(m); return m;
    });
    gfx = { T, renderer, scene, camera, tower, settled, piece, ghost, ghostEdges, powerMarks, clearRings, shieldRing, danger, R, dummy: new T.Object3D(), color: new T.Color(), stars, stg, core, gapMark };
    setXray();
    resize();
    if (st) st.dirty = true;   // 2D frames drawn while three.js loaded have already cleared the flag
  }

  function disposeThree() {
    const { scene, stg, renderer } = gfx;
    const resources = new Set();
    scene.traverse((object) => {
      if (object.isInstancedMesh) resources.add(object);
      if (object.geometry) resources.add(object.geometry);
      if (object.material) resources.add(object.material);
      if (object.material?.map) resources.add(object.material.map);
    });
    stg.dispose();
    for (const resource of resources) resource.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    gfx = null;
  }

  // #2163.19 a see-through core shows the blocks on the far side of the tower
  function setXray() { const m = gfx?.core?.material; if (!m) return; m.transparent = xray; m.opacity = xray ? 0.45 : 1; m.depthWrite = !xray; m.needsUpdate = true; }
  function place(mesh, i, x, y, colorHex) {
    const { dummy, R, color } = gfx;
    const a = (x / W) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * R, y + 0.5, Math.cos(a) * R);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (colorHex) mesh.setColorAt(i, color.set(colorHex));
  }

  function draw3d(now) {
    const g = gfx;
    if (st.dirty) {
      let i = 0;
      const pc = { 1: 0, 2: 0, 3: 0 };
      for (let y = 0; y < H + BUF; y++) for (let x = 0; x < W; x++) {
        const c = st.grid[y][x];
        if (c) {
          place(g.settled, i++, x, y, col(c));
          if (POWER[c] && g.powerMarks[c] && pc[c] < 60) {
            const a = (x / W) * Math.PI * 2;
            g.dummy.position.set(Math.sin(a) * (g.R + 0.47), y + 0.5, Math.cos(a) * (g.R + 0.47));
            g.dummy.rotation.set(0, a, 0); g.dummy.updateMatrix();
            g.powerMarks[c].setMatrixAt(pc[c]++, g.dummy.matrix);
          }
        }
      }
      g.settled.count = i;
      g.settled.instanceMatrix.needsUpdate = true;
      if (g.settled.instanceColor) g.settled.instanceColor.needsUpdate = true;
      g.settledPower = pc;
      st.dirty = false;
    }
    const pmPulse = 0.78 + 0.22 * Math.sin(now / 150);
    for (const [ch, pm] of Object.entries(g.powerMarks)) {
      pm.material.opacity = pmPulse;
      let count = g.settledPower?.[ch] ?? 0;
      if (st.piece?.power && st.piece.power.ch === ch && count < 64) {
        const [dx, dy] = st.cells[st.piece.power.at] || [0, 0], x = st.x + dx, y = st.y + dy, a = (x / W) * Math.PI * 2;
        g.dummy.position.set(Math.sin(a) * (g.R + 0.47), y + 0.5, Math.cos(a) * (g.R + 0.47));
        g.dummy.rotation.set(0, a, 0); g.dummy.updateMatrix();
        pm.setMatrixAt(count++, g.dummy.matrix);
      }
      pm.count = count; pm.instanceMatrix.needsUpdate = true;
    }
    if (st.piece) {
      const gy = landing();
      const pulse = 0.5 + 0.5 * Math.sin(now / 120);
      const pcHex = col(st.piece.kind);
      st.cells.forEach(([dx, dy], i) => {
        const power = st.piece.power && st.piece.power.at === i;
        place(g.piece, i, st.x + dx, st.y + dy, power ? (pulse > 0.5 ? '#ffffff' : COLORS[st.piece.power.ch]) : pcHex);
        place(g.ghost, i, st.x + dx, gy + dy, pcHex);
        const ge = g.ghostEdges?.[i];
        if (ge) {
          const a = ((st.x + dx) / W) * Math.PI * 2;
          ge.position.set(Math.sin(a) * g.R, gy + dy + 0.5, Math.cos(a) * g.R);
          ge.rotation.y = a; ge.material.color.set(pcHex); ge.visible = true;
        }
      });
      if (g.ghostEdges) for (let i = st.cells.length; i < g.ghostEdges.length; i++) g.ghostEdges[i].visible = false;
      g.piece.count = g.ghost.count = st.cells.length;
      g.piece.instanceMatrix.needsUpdate = g.ghost.instanceMatrix.needsUpdate = true;
      if (g.piece.instanceColor) g.piece.instanceColor.needsUpdate = true;
      if (g.ghost.instanceColor) g.ghost.instanceColor.needsUpdate = true;
      const cx = st.x + (Math.max(...st.cells.map((c) => c[0])) / 2);
      const target = -(cx / W) * Math.PI * 2;
      let diff = mod(target - g.tower.rotation.y + Math.PI, Math.PI * 2) - Math.PI;
      g.tower.rotation.y += diff * (1 - Math.pow(0.8, (st.dt || 16.7) / 16.7));   // #2029 the same speed at any refresh rate
    } else {
      g.piece.count = g.ghost.count = 0;
      if (g.ghostEdges) g.ghostEdges.forEach((ge) => { ge.visible = false; });
      if (st.dead) g.tower.rotation.y += 0.00024 * (st.dt || 16.7);
    }
    const q0 = st.incoming[0];
    g.gapMark.visible = !!q0 && !st.dead;
    if (q0) { const a = (q0.gap / W) * Math.PI * 2; g.gapMark.position.set(Math.sin(a) * (g.R + 0.9), 0.6 + 0.2 * Math.sin(now / 120), Math.cos(a) * (g.R + 0.9)); }
    if (st.junkSlide) {   // #1300: smoothly slide tower blocks upward over 150ms on addJunk
      const left = Math.max(0, (st.junkSlide.until - now) / 150);
      const slideY = -st.junkSlide.n * left;
      g.settled.position.y = slideY;
      for (const pm of Object.values(g.powerMarks)) pm.position.y = slideY;
      if (left <= 0) st.junkSlide = null;
    } else if (g.settled.position.y) {
      g.settled.position.y = 0;
      for (const pm of Object.values(g.powerMarks)) pm.position.y = 0;
    }
    if (st.clearFx) {   // #1299: brief white flash & expanding shockwave torus on ring clears
      const t = (now - st.clearFx.at) / 360;
      if (t < 1) {
        g.settled.material.emissive.setHex(0xffffff);
        g.settled.material.emissiveIntensity = t < 0.35 ? (1 - t / 0.35) * 0.45 : 0;
        g.clearRings.forEach((m, idx) => {
          const y = st.clearFx.rows[idx];
          m.visible = y != null;
          if (m.visible) { m.position.y = y + 0.5; m.scale.set(1 + t * 0.45, 1 + t * 0.45, 1); m.material.opacity = (1 - t) * 0.9; }
        });
      } else {
        st.clearFx = null;
        g.settled.material.emissive.setHex(0x000000); g.settled.material.emissiveIntensity = 0;
        g.clearRings.forEach((m) => { m.visible = false; });
      }
    }
    // #2027 tall phones: back the camera off until the whole ring fits across
    const fitZ = (g.R + 1.7) / (Math.tan((g.camera.fov / 2) * Math.PI / 180) * Math.max(0.3, g.camera.aspect || 1));
    g.camera.position.set(0, H * 0.72, Math.max(g.R + 19.5, fitZ));
    GL3.tickShake?.(g.camera, (st.dt || 16.7) / 1000);   // #2030
    g.camera.lookAt(0, H * 0.46, 0);
    if (g.shieldRing) {
      g.shieldRing.visible = st.shield > 0 && !st.dead;
      if (g.shieldRing.visible) g.shieldRing.material.opacity = 0.42 + 0.25 * Math.sin(now / 180);
    }
    if (g.danger) {   // #1303: pulse red danger torus when blocks enter the top 4 rows
      const topDanger = !st.dead && st.grid.slice(Math.max(0, H - 4), H).some((row) => row.some(Boolean));
      g.danger.material.opacity = topDanger ? 0.5 + 0.5 * Math.abs(Math.sin(now / 120)) : 0.65;
      g.danger.scale.setScalar(topDanger ? 1 + 0.03 * Math.sin(now / 120) : 1);
    }
    const surging = now < st.surgeUntil && now >= (st.surgeAt || 0);
    g.stars.rotation.y += (surging ? 0.00027 : 0.000024) * (st.dt || 16.7);
    g.renderer.render(g.scene, g.camera);
  }

  function resize() {
    const stage = $('spStage');
    if (!stage) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    if (gfx && (gfx.w !== w || gfx.h !== h)) {
      gfx.w = w; gfx.h = h;
      gfx.renderer.setSize(w, h); gfx.camera.aspect = w / h; gfx.camera.updateProjectionMatrix();
    }
    const dpr = Math.min(devicePixelRatio || 1, 2), cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    const c = $('spFallback'); if (c && (c.width !== cw || c.height !== ch)) { c.width = cw; c.height = ch; }
  }

  // ---------- 2D fallback (and the flat well): the ring unrolled around the active piece. Two rows of
  // the spawn zone show above the top line, and an outline marks where the piece will land.
  function landing() {   // #2031 worked out again only when the piece or the tower changed
    const L = st.land;
    if (L && L.x === st.x && L.y === st.y && L.cells === st.cells && L.grid === st.gridVer) return L.gy;
    let gy = st.y;
    while (fits(st.cells, st.x, gy - 1)) gy--;
    st.land = { x: st.x, y: st.y, cells: st.cells, grid: st.gridVer, gy };
    return gy;
  }
  function draw2d() {
    const c = $('spFallback');
    const g = c?.getContext('2d');
    if (!g) return;
    const rows = H + 2, dpr = c.width / Math.max(1, c.clientWidth || c.width);
    const size = Math.floor(Math.min((c.width - 16 * dpr) / W, (c.height - 14 * dpr) / rows));
    const ox = Math.round((c.width - size * W) / 2), floor = c.height - 8 * dpr;
    const centre = st.piece && !flat() ? st.x + Math.round(Math.max(...st.cells.map((c) => c[0])) / 2) : Math.floor(W / 2);  // #2024 the piece's middle
    const sx = (x) => ox + mod(x - centre + Math.floor(W / 2), W) * size, sy = (y) => floor - (y + 1) * size;
    const cellAt = (x, y, c, kind) => {
      if (kind) block(g, sx(x) + 1, sy(y) + 1, size - 2, c, kind);
      else { g.fillStyle = c; g.fillRect(sx(x) + 1, sy(y) + 1, size - 2, size - 2); }
      if (POWER[kind]) {   // a settled power cell keeps its symbol
        g.font = `${Math.round(size * 0.6)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(POWER_ICON[POWER[kind]], sx(x) + size / 2, sy(y) + size / 2 + 1);
      }
      const pt = cbOn && PATTERN[kind]; if (!pt) return;
      const X0 = sx(x) + 1, Y0 = sy(y) + 1, z = size - 2; g.strokeStyle = 'rgba(0,0,0,.55)'; g.fillStyle = 'rgba(0,0,0,.55)'; g.lineWidth = Math.max(1, size / 12);
      g.beginPath();
      if (pt === 'dot') g.arc(X0 + z / 2, Y0 + z / 2, z / 6, 0, 7);
      else if (pt === 'ring') { g.arc(X0 + z / 2, Y0 + z / 2, z / 4, 0, 7); g.stroke(); return; }
      else if (pt === 'h') { g.moveTo(X0, Y0 + z / 2); g.lineTo(X0 + z, Y0 + z / 2); }
      else if (pt === 'v') { g.moveTo(X0 + z / 2, Y0); g.lineTo(X0 + z / 2, Y0 + z); }
      else if (pt === 'd1') { g.moveTo(X0, Y0 + z); g.lineTo(X0 + z, Y0); }
      else if (pt === 'd2') { g.moveTo(X0, Y0); g.lineTo(X0 + z, Y0 + z); }
      else if (pt === 'x') { g.moveTo(X0, Y0); g.lineTo(X0 + z, Y0 + z); g.moveTo(X0 + z, Y0); g.lineTo(X0, Y0 + z); }
      if (pt === 'dot') g.fill(); else g.stroke();
    };
    g.clearRect(0, 0, c.width, c.height);
    const well = g.createLinearGradient ? g.createLinearGradient(0, sy(H - 1), 0, floor) : null;
    if (well?.addColorStop) { well.addColorStop(0, '#1a1438cc'); well.addColorStop(1, '#0d1a2ccc'); }
    g.fillStyle = well || '#ffffff08'; g.fillRect(ox, sy(H - 1), W * size, H * size);  // the well
    g.fillStyle = '#ffffff07'; for (let x = 0; x < W; x += 2) g.fillRect(sx(x), sy(H - 1), size, H * size);  // faint column lanes
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (st.grid[y][x]) cellAt(x, y, col(st.grid[y][x]), st.grid[y][x]);
    if (st.clearFx && performance.now() - st.clearFx.at < 320) {   // cleared rings flash white for a moment
      const a = 1 - (performance.now() - st.clearFx.at) / 320;
      g.fillStyle = `rgba(255,255,255,${(0.75 * a).toFixed(3)})`;
      for (const y of st.clearFx.rows) if (y < H) g.fillRect(ox, sy(y), W * size, size);
    }
    g.strokeStyle = '#ffd23faa'; g.lineWidth = Math.max(1, dpr); g.beginPath(); g.moveTo(ox, sy(GOLD_Y) + size); g.lineTo(ox + W * size, sy(GOLD_Y) + size); g.stroke();
    if (!flat()) { g.strokeStyle = '#ffffff44'; g.setLineDash([3 * dpr, 4 * dpr]); const sxs = sx(0); g.beginPath(); g.moveTo(sxs, sy(H - 1)); g.lineTo(sxs, floor); g.stroke(); g.setLineDash([]); }
    if (st.incoming[0] && !st.dead) { const gx = sx(st.incoming[0].gap) + size / 2; g.fillStyle = '#ff4a5a'; g.beginPath(); g.moveTo(gx, floor + 7 * dpr); g.lineTo(gx - 6 * dpr, floor + 1); g.lineTo(gx + 6 * dpr, floor + 1); g.fill(); }
    g.fillStyle = '#8ecae677';  // the floor, and walls on a flat well
    g.fillRect(ox - 3 * dpr, floor, W * size + 6 * dpr, 3 * dpr);
    if (flat()) { g.fillRect(ox - 3 * dpr, sy(H - 1), 3 * dpr, H * size); g.fillRect(ox + W * size, sy(H - 1), 3 * dpr, H * size); }
    g.strokeStyle = '#ff6b6b88'; g.lineWidth = Math.max(1, dpr); g.setLineDash([6 * dpr, 5 * dpr]);  // the top: lock above it and you topple
    g.beginPath(); g.moveTo(ox, sy(H - 1)); g.lineTo(ox + W * size, sy(H - 1)); g.stroke(); g.setLineDash([]);
    if (!st.piece) return;
    const pc = col(st.piece.kind), gy = landing();
    if (gy !== st.y) {
      g.strokeStyle = pc; g.fillStyle = pc; g.lineWidth = Math.max(2, 2 * dpr);
      st.cells.forEach(([dx, dy]) => {
        if (gy + dy >= rows) return;
        g.globalAlpha = 0.18; g.fillRect(sx(st.x + dx) + 2, sy(gy + dy) + 2, size - 4, size - 4);
        g.globalAlpha = 0.85; g.strokeRect(sx(st.x + dx) + 2.5, sy(gy + dy) + 2.5, size - 5, size - 5);
      });
      g.globalAlpha = 1;
    }
    st.cells.forEach(([dx, dy], i) => {
      if (st.y + dy >= rows) return;
      const power = st.piece.power && st.piece.power.at === i;
      cellAt(st.x + dx, st.y + dy, power ? COLORS[st.piece.power.ch] : pc, power ? '*' : st.piece.kind);
      if (power) {
        g.font = `${Math.round(size * 0.6)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(POWER_ICON[POWER[st.piece.power.ch]], sx(st.x + dx) + size / 2, sy(st.y + dy) + size / 2 + 1);
      }
    });
  }

  // ---------- side panel: next and held pieces + rivals' mini towers
  function drawMini(c, p, dim) {
    const g = c?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, c.width, c.height);
    if (!p) return;
    const cells = SHAPES[p.kind], s = Math.min(14, (c.width - 12) / (1 + Math.max(...cells.flat())));
    g.globalAlpha = dim ? 0.35 : 1;
    cells.forEach(([x, y], i) => {
      const rx = 6 + x * s, ry = c.height - 6 - (y + 1) * s, isPow = p.power && p.power.at === i;
      block(g, rx, ry, s - 2, isPow ? COLORS[p.power.ch] : col(p.kind), p.kind);
      if (isPow) {
        g.font = `${Math.max(8, Math.round((s - 2) * 0.72))}px sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(POWER_ICON[POWER[p.power.ch]], rx + (s - 2) / 2, ry + (s - 2) / 2 + 0.5);
      }
    });
    g.globalAlpha = 1;
  }
  function renderNext() {
    if (!st) return;
    drawMini($('spNext'), st.queue[0] || st.next);
    drawMini($('spNext1'), st.queue[1], true); drawMini($('spNext2'), st.queue[2], true);
    const wb = $('spWild'); if (wb) { wb.hidden = !st.wild; wb.textContent = `✳ Wild${st.wild > 1 ? ` ×${st.wild}` : ''}`; }
    drawMini($('spHold'), st.held, !st.canHold);
  }
  // rival towers: one card per player, redrawn in place only when its board changed (boards arrive
  // several times a second late in a game, on the fast channel: #78)
  function renderRivals() {
    const box = $('spRivals'); if (!box) return;
    const ids = Object.keys(S.spire.boards);
    if (box.dataset.ids !== ids.join()) { box.innerHTML = ''; box.dataset.ids = ids.join(); }
    for (const pid of ids) {
      const b = S.spire.boards[pid], p = ctx.player(pid);
      let card = box.querySelector(`[data-pid="${CSS.escape(pid)}"]`);
      if (!card) {
        card = ctx.el('div', 'rival'); card.dataset.pid = pid;
        const cv = document.createElement('canvas'); cv.width = W * 5; cv.height = H * 5;
        card.append(cv, ctx.el('div'), ctx.el('small'));
        box.append(card);
      }
      const danger = b.alive && pid !== S.me.id && (/[^.]/.test(b.rows.slice(Math.max(0, H - 4) * W)) || (b.junk || 0) > 0);
      card.className = 'rival' + (b.alive ? '' : ' down') + (pid === S.me.id ? ' me' : '') + (danger ? ' danger' : '');
      const [cv, label, small] = card.children;
      const drawKey = b.rows + (b.alive ? '' : '|down');
      if (cv.dataset.rows !== drawKey) {
        cv.dataset.rows = drawKey;
        const g = cv.getContext('2d');
        if (g) {
          g.clearRect(0, 0, cv.width, cv.height);
          for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const ch = b.rows[y * W + x];
            if (ch !== '.') { g.fillStyle = b.alive ? col(ch) : '#4a4a55'; g.fillRect(x * 5, (H - 1 - y) * 5, 4, 4); }
          }
          if (!b.alive) {   // #2035 a fallen spire is greyed and struck through
            g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, cv.width, cv.height);
            g.strokeStyle = '#ef476f'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, 4); g.lineTo(cv.width - 4, cv.height - 4); g.moveTo(cv.width - 4, 4); g.lineTo(4, cv.height - 4); g.stroke();
          }
        }
      }
      // #2036 with 👑 leader aim, the crown marks whoever junk is heading for (most rings among the living)
      const live = Object.values(S.spire.boards).filter((o) => o.alive), top = live.length ? Math.max(...live.map((o) => o.rings)) : -1;
      const leader = S.spire.aim === 'leader' && b.alive && b.rings === top && live.length > 1;
      card.classList.toggle('leader', leader);
      label.textContent = `${leader ? '👑 ' : ''}${S.spire.target === pid ? '🎯 ' : ''}${p?.name ?? '?'}${b.alive ? (danger ? ' ⚠️' : '') : ' 💥 out'}`;
      // #2163.5 pick who your junk goes to
      if (S.spire.aim === 'choose' && pid !== S.me.id && b.alive && S.spire.playing) { card.classList.add('pick'); card.onclick = () => ctx.quiet(ctx.act('target', { pid })); }
      card.classList.toggle('target', S.spire.target === pid);
      label.style.color = p?.color ?? '';
      small.textContent = `${b.rings} rings · ${b.sent} sent${b.shield ? ' · 🛡️' + b.shield : ''}`;
    }
  }
  // the fast channel: rivals' boards between full updates
  function fast(data) {
    if (!S?.spire || !data.boards) return;
    S.spire.boards = { ...S.spire.boards, ...data.boards };
    renderRivals();
    duel();
  }

  // #2163.20 out (or watching): the closest duel, big
  function duel() {
    const box = $('spDuel'); if (!box || !S?.spire) return;
    const alive = Object.entries(S.spire.boards).filter(([, b]) => b.alive);
    const show = (!S.spire.playing || st?.dead) && alive.length >= 2 && S.phase === 'playing';
    box.hidden = !show; if (!show) return;
    alive.sort((a, b) => a[1].rings - b[1].rings);
    let pair = [alive[0], alive[1]], gap = 1e9;
    for (let i = 1; i < alive.length; i++) { const d = alive[i][1].rings - alive[i - 1][1].rings; if (d < gap) { gap = d; pair = [alive[i - 1], alive[i]]; } }
    const key = pair.map(([pid, b]) => pid + b.rows).join('|'); if (box.dataset.k === key) return; box.dataset.k = key;
    box.innerHTML = '<h3>⚔️ Closest duel</h3>';
    for (const [pid, b] of pair) {
      const w = ctx.el('div', 'sp-dcard'), cv = document.createElement('canvas'); cv.width = W * 9; cv.height = H * 9;
      const g = cv.getContext('2d');
      if (g) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ch = b.rows[y * W + x]; if (ch !== '.') block(g, x * 9, (H - 1 - y) * 9, 8, col(ch), ch); }
      const p = ctx.player(pid); const nm = ctx.el('b', '', `${p?.name ?? '?'} · ${b.rings}`); nm.style.color = p?.color ?? '';
      w.append(cv, nm); box.append(w);
    }
  }
  // #2163.14 the match's biggest clear, replayed: the tower before, the piece dropping in, the rings going
  function bestReplay() {
    const box = $('spBest'), B = S?.spire?.best; if (!box) return;
    if (!B || S.phase === 'playing') { box.hidden = true; return; }
    if (box.dataset.k === B.before + B.pid) return; box.dataset.k = B.before + B.pid; box.hidden = false;
    box.innerHTML = `<h3>🎬 Biggest clear: ${B.name} · ${B.rings} ring${B.rings > 1 ? 's' : ''}${B.combo > 1 ? ` ×${B.combo}` : ''}</h3>`;
    const cv = document.createElement('canvas'); cv.width = W * 12; cv.height = H * 12; box.append(cv);
    const btn = ctx.el('button', 'btn small', '▶ Replay'); box.append(btn);
    const play = () => {
      const g = cv.getContext('2d'); if (!g) return;
      const grid = []; for (let y = 0; y < H; y++) grid.push([...B.before.slice(y * W, y * W + W)].map((c) => (c === '.' ? null : c)));
      const t0 = performance.now();
      const frame = () => {
        if (!cv.isConnected) return;
        const t = (performance.now() - t0) / 1000;
        g.clearRect(0, 0, cv.width, cv.height);
        const drop = Math.max(0, 1 - t / 0.8), off = Math.round(drop * 6);
        const full = new Set(); const gg = grid.map((r) => r.slice());
        if (t > 0.8) for (const [x, y] of B.cells) if (gg[y]) gg[y][x] = B.kind;
        for (let y = 0; y < H; y++) if (gg[y].every(Boolean)) full.add(y);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const c = gg[y][x]; if (!c) continue;
          g.fillStyle = full.has(y) && t > 1.0 ? (Math.floor(t * 8) % 2 ? '#fff' : col(c)) : col(c);
          g.fillRect(x * 12, (H - 1 - y) * 12, 11, 11);
        }
        if (t <= 0.8) for (const [x, y] of B.cells) { g.fillStyle = col(B.kind); g.fillRect(x * 12, (H - 1 - y - off) * 12, 11, 11); }
        if (t < 2.4) requestAnimationFrame(frame);
      };
      frame();
    };
    btn.onclick = play; play();
  }

  // a ring clear: a flash, a named callout (bigger for more rings and for combos), a buzz, and a
  // shake of the stage for three rings or more
  function flash(kind, rings = 1, combo = 1) {
    const f = $('spFlash'); if (!f) return;
    f.className = 'sp-flash ' + kind;
    void f.offsetWidth; f.classList.add('on');
    const call = $('spCall');
    if (call) {
      call.textContent = (['', 'RING!', 'DOUBLE!', 'TRIPLE!', 'SPIRE!'][Math.min(rings, 4)] || 'SPIRE!') + (combo > 1 ? ` ×${combo}` : '');
      call.className = 'sp-call r' + Math.min(rings, 4);
      void call.offsetWidth; call.classList.add('on');
    }
    if (rings >= 3) { const stage = f.parentElement; stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }
    buzz(rings >= 3 ? [40, 30, 80] : 25);
    // the clear sound climbs with the size of the clear and the combo
    ctx.sfx('rise', rings * 2 + (combo - 1) * 2);
    if (rings >= 3) ctx.sfx('boom');
  }

  // ---------- input
  function input(k) {
    ({ left: () => move(-1), right: () => move(1), rot: () => rotate(1), rotl: () => rotate(-1), soft, drop: hard, hold, wild: useWild, swap: swapBlocks })[k]?.();
  }

  function mount(main, side) {
    S = null;
    main.innerHTML = `<div class="spire-wrap">
      <div id="spStage" class="spire-stage"><canvas id="spFallback"></canvas>
        <div id="spCount" class="sp-count"></div><div id="spFlash" class="sp-flash"></div><div id="spCall" class="sp-call"></div><div id="spBanner" class="sp-banner" hidden></div>
        <section id="spUpgrade" class="sp-upgrade" aria-label="Choose a tower upgrade" aria-hidden="true" hidden>
          <h3>✨ Between-wave upgrade</h3><p id="spUpgradeCount"></p>
          <button type="button" data-upgrade="shield"><b>1 🛡️ Reinforce</b><small>Block one incoming junk attack.</small></button>
          <button type="button" data-upgrade="focus"><b>2 ⚡ Focus</b><small>Your pieces fall 18% more slowly for 20 seconds.</small></button>
          <button type="button" data-upgrade="delay"><b>3 ⏳ Delay</b><small>Junk on its way waits 6 s longer (and so does the next one).</small></button>
        </section>
        <div id="spJunk" class="sp-junk" hidden title="Incoming junk: clear rings to block it"></div></div>
      <div class="sp-pad"><button data-k="rotl">⟲</button><button data-k="left">◀</button><button data-k="drop">⤓</button>
        <button data-k="right">▶</button><button data-k="rot">⟳</button><button data-k="soft">▼</button><button data-k="hold" title="Hold">⇄</button><button data-k="swap" title="Swap two blocks (once a level)">⇆</button><button data-k="wild" id="spWild" hidden>✳</button></div></div>`;
    side.innerHTML = `<div class="panel">
      <div id="spStatus" class="seat-row"></div>
      <div id="spMode" class="hint left"></div>
      <div class="sp-nextbox"><span class="hint">Next</span><canvas id="spNext" width="64" height="64"></canvas><canvas id="spNext1" width="44" height="44"></canvas><canvas id="spNext2" width="44" height="44"></canvas>
        <span class="hint">Hold</span><canvas id="spHold" width="64" height="64"></canvas></div>
      <div id="spRivals" class="sp-rivals"></div><div id="spDuel" class="sp-duel" hidden></div><div id="spBest" class="sp-best" hidden></div>
      <div class="sp-opts"><button id="spCb" class="btn small">🎨 Colour-blind</button><button id="spXray" class="btn small">👻 See-through tower</button></div>
      <p class="hint left" id="spHint">⌨️ ← → move around the tower · ↑/X rotate · Z rotate back · ↓ soft drop · Space drop.<br>
      C / Shift hold.<br>📱 Swipe sideways to move, tap to rotate, swipe down to drop, swipe up to hold.</p></div>`;
    $('spCb').classList.toggle('on', cbOn); $('spXray').classList.toggle('on', xray);
    $('spCb').onclick = () => { cbOn = !cbOn; try { localStorage.setItem('sp.cb', cbOn ? '1' : '0'); } catch {} $('spCb').classList.toggle('on', cbOn); if (st) st.dirty = true; renderNext(); const r = $('spRivals'); if (r) r.querySelectorAll('canvas').forEach((c) => delete c.dataset.rows); renderRivals(); };
    $('spXray').onclick = () => { xray = !xray; try { localStorage.setItem('sp.xray', xray ? '1' : '0'); } catch {} $('spXray').classList.toggle('on', xray); setXray(); };
    $('spUpgrade').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-upgrade]'); if (b && !b.disabled) pickUpgrade(b.dataset.upgrade);
    });
    // #2026 each button keeps its own repeat, so tapping ⟳ doesn't stop a held ◀
    for (const b of main.querySelectorAll('.sp-pad button')) {
      const k = b.dataset.k;
      b.onpointerdown = (e) => {
        e.preventDefault(); input(k);
        try { b.setPointerCapture?.(e.pointerId); } catch {}
        clearInterval(repeats.get(b));
        if (['left', 'right', 'soft'].includes(k)) repeats.set(b, setInterval(() => input(k), 110));
      };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => { clearInterval(repeats.get(b)); repeats.delete(b); };
    }
    const stage = $('spStage');
    Kit.fit(stage, { cols: false });  // landscape: the tower takes the window's height; it's narrow, so the pad stays under it
    let start = null;
    stage.onpointerdown = (e) => {
      if (e.target.closest('#spUpgrade')) return;
      if (start) return;   // #2025 one finger steers; a second touch doesn't restart the swipe
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, dropped: 0, at: performance.now() };
      try { stage.setPointerCapture?.(e.pointerId); } catch {}
    };
    stage.onpointermove = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const stepPx = Math.max(20, Math.min(44, (stage.clientWidth || 320) / W));
      const steps = Math.trunc((e.clientX - start.x) / stepPx) - start.moved;
      if (steps) { for (let i = 0; i < Math.abs(steps); i++) move(Math.sign(steps)); start.moved += steps; }
      const downSteps = Math.trunc(Math.max(0, e.clientY - start.y - 24) / stepPx) - start.dropped;
      if (downSteps > 0) { for (let i = 0; i < downSteps; i++) soft(); start.dropped += downSteps; }
    };
    stage.onpointerup = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dy = e.clientY - start.y, fast = performance.now() - start.at < 260;
      if (dy > 60 && fast && !start.moved) hard();
      else if (dy < -60 && !start.moved) hold();
      else if (!start.moved && !start.dropped && Math.abs(dy) < 15) rotate(1);
      start = null;
    };
    stage.onpointercancel = stage.onlostpointercapture = (e) => { if (start && e.pointerId === start.id) start = null; };
    const KEY_MAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'rot', x: 'rot', X: 'rot', z: 'rotl', Z: 'rotl', ArrowDown: 'soft', ' ': 'drop', c: 'hold', C: 'hold', Shift: 'hold', v: 'wild', V: 'wild', s: 'swap', S: 'swap' };
    const REPEAT_KEYS = new Set(['left', 'right', 'soft']);
    heldKeys.clear();
    keyHandler = (e) => {
      if (e.target?.closest?.('input, textarea, select')) return;
      if (st?.upgradePending && !st.dead && S.phase === 'playing') {
        const up = { 1: 'shield', 2: 'focus', 3: 'delay' }[e.key];
        if (up) { e.preventDefault(); if (!e.repeat) pickUpgrade(up); return; }
      }
      const k = KEY_MAP[e.key];
      if (!k) return;
      e.preventDefault();
      if (e.repeat) return;
      if (REPEAT_KEYS.has(k)) {
        if (k === 'left') heldKeys.delete('right');
        else if (k === 'right') heldKeys.delete('left');
        heldKeys.set(k, { next: performance.now() + DAS_MS });
      }
      input(k);
    };
    keyUpHandler = (e) => { const k = KEY_MAP[e.key]; if (k) heldKeys.delete(k); };
    blurHandler = () => heldKeys.clear();
    addEventListener('keydown', keyHandler);
    addEventListener('keyup', keyUpHandler);
    addEventListener('blur', blurHandler);
    resizeObs = new ResizeObserver(resize); resizeObs.observe(stage);
    const load = GL3.load();
    // render() runs before this promise settles, so S is current here; a flat well stays 2D
    load.then(() => { if (S?.spire?.flat) return resize(); initThree(); if (gfx) $('spFallback').hidden = true; resize(); })
      .catch(() => ctx?.toast('3D engine unavailable — using the flat view.'));
    raf = requestAnimationFrame(tick);
  }

  function unmount() {
    cancelAnimationFrame(raf);
    for (const t of repeats.values()) clearInterval(t);
    repeats.clear();
    if (keyHandler) removeEventListener('keydown', keyHandler);
    if (keyUpHandler) removeEventListener('keyup', keyUpHandler);
    if (blurHandler) removeEventListener('blur', blurHandler);
    heldKeys.clear();
    resizeObs?.disconnect();
    if (gfx) disposeThree();
    st = null;
  }

  function renderStatus(now = performance.now()) {
    const el = $('spStatus'); if (!el || !S?.spire || !st) return;
    const me = S.spire.boards[S.me.id];
    if (!me) { if (el.textContent !== '👁 Watching the battle') el.textContent = '👁 Watching the battle'; return; }
    const foc = Math.max(0, Math.ceil((st.focusUntil - now) / 1000));
    const surg = now >= (st.surgeAt || 0) ? Math.max(0, Math.ceil((st.surgeUntil - now) / 1000)) : 0;
    const txt = `Level ${level() + 1} · ${me.rings} rings · 🛡️ ${st.shield}${foc ? ` · ⚡ focused ${foc}s` : ''}${surg ? ` · ⚡ surge ${surg}s!` : ''}`;
    if (el.textContent !== txt) el.textContent = txt;
  }

  function render(s, c) {
    S = s; ctx = c;
    const sp = S.spire;
    if (sp.flat) $('spHint').textContent = '⌨️ ← → move · ↑/X rotate · Z rotate back · ↓ soft drop · Space drop · C/Shift hold. 📱 Swipe sideways to move, tap to rotate, swipe down to drop, swipe up to hold.';
    if (!st || st.seed !== sp.seed) { newState(sp); st.seed = sp.seed; st.dirty = true; }
    if (sp.playing && !st.dead) applyEvents(sp.events);
    // #2018 an upgrade token the server awarded (🎯 bounty) shows without a reload
    const tok = sp.upgrade?.tokens || 0;
    if (sp.playing && !st.dead && !st.upgradeBusy && tok > st.upgradePending) st.upgradePending = tok;
    if (!sp.playing && !st.dead) st.dead = true;
    const me = sp.boards[S.me.id];
    renderStatus();
    const md = $('spMode'), m = sp.mode;
    const solo = Object.keys(sp.boards).length === 1 && me;
    let soloBest = 0;
    if (solo) {
      try {
        const prev = +localStorage.getItem('sp.soloBest') || 0;
        soloBest = Math.max(me.rings, prev);
        if (me.rings > prev) localStorage.setItem('sp.soloBest', String(me.rings));
      } catch {}
    }
    md.textContent = m === 'coop' && sp.coop ? `🤝 Co-op: ${sp.coop.rings} / ${sp.coop.target} rings` : m === 'marathon' && sp.goals ? `🏃 Marathon · next goal ${sp.goals[sp.goalI] ?? '✓'} rings${sp.left != null ? ` · ${Math.floor(sp.left / 60)}:${String(Math.floor(sp.left % 60)).padStart(2, '0')} left` : ''}`
      : m === 'puzzle' && sp.puzzle ? `🧩 ${sp.puzzle.name}: clear ${sp.puzzle.goal} rings · pieces ${st.used}/${sp.puzzle.pieces}` : m === 'practice' ? '🧪 Practice: no speed-up, no junk' : solo ? `🗼 Solo${sp.soloNext ? ` · next goal ${sp.soloNext} rings` : ''} · 🏆 Best ${soloBest}` : sp.aim === 'choose' ? '🎯 Tap a rival to aim your junk' : '';
    bestReplay(); duel();
    const banner = $('spBanner');
    banner.hidden = !(st.dead && me) && S.phase === 'playing';
    banner.textContent = S.phase === 'over' ? (S.winner === S.me.id ? '🏆 Last spire standing!' : '🏁 Battle over') : '💥 Your spire fell';
    renderRivals();
    renderNext();
    renderUpgrade();
  }

  const turnText = (s) => s.phase !== 'playing' ? null
    : !s.spire.playing ? '🗼 Watching the battle'
    : s.spire.startIn > 0 ? '🗼 Get ready…' : '🗼 Build fast, clear rings!';

  // (test hook: junk arriving from a rival, as if a clear had sent it)
  const testJunk = (n) => st && applyEvents([{ id: st.applied + 1, kind: 'junk', n, from: 'Test' }]);
  return { mount, render, unmount, fast, turnText, focus: true, testJunk, testState: () => ({ inc: st?.incoming, now: performance.now(), dead: st?.dead }), _st: () => st, _fn: { addJunk, rotate, lock, landing } };
})();
