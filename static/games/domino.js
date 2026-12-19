// Domino Run: a shared domino table in 3D (three.js) or flat from above. Take turns standing up three dominoes:
// tap a square (tap it again, or ⟳, to turn the domino 45°), then ✔ Place. The squares each run reaches light up in
// its colour. After the last build turn every starter is pushed and the server's topple plays out here.
// #175: ⤴ ramps, 🎆 poppers, 🏴‍☠️ pirate dominoes, 🔥 combos; the topple has a lead-in, slow motion round the tower and
// poppers (the server's `slow` windows, so callouts line up), a camera that follows your run, and score pops.
// Ideas #818–#837: drag to orbit / two fingers or right-drag to pan / pinch or wheel to zoom (⌖ resets), a live
// chain preview of the selected domino (a JS copy of the server's topple), ↶ undo, a popover by the selected square,
// clearer specials, every starter's arrow, gate/ramp mouths (green) vs blocked sides (red), striped shared tiles,
// 2× playback and ⏭ skip, a turn countdown bar, per-table history, drop-in dominoes, and leak-free table changes.
UI.domino = (() => {
  let S, ctx, V, gl = null, flat = null, raf = 0, ro = null, keyFn = null;
  let sel = null, axis = 0, kind = 'domino', toppleAt = 0, toppleKey = '', played = 0, lastDraw = 0, rung = new Set(), busy = false;
  let chain = {}, said = new Set(), tickKey = '';
  // #818 the 3D view the player set; #828 local playback speed and its virtual clock; #831 when each piece appeared
  const VIEW0 = { yaw: 0, pitch: 0, zoom: 1, px: 0, pz: 0 };
  let view3 = { ...VIEW0 }, dragged = false, speed = 1, playT = 0, lastLoop = 0, seenAt = new Map(), seenTable = null, lastDrop = 0;
  let renderedAt = 0, lastTickS = -1, lastFocus = null, watchTxt = '', pvKey = '', pvRes = null;
  try { speed = +localStorage.getItem('dm.speed') === 2 ? 2 : 1; } catch { speed = 1; }
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const nameOf = (i) => ctx?.player(V?.seats[i])?.name ?? '?';
  const colorOf = (i) => ctx?.player(V?.seats[i])?.color ?? '#ccc';
  const myTurn = () => S?.phase === 'playing' && ctx?.myTurn && V?.stage === 'build' && V.me != null && V.cur === V.me;
  const ICON = { bell: '🔔', gate: '⛩', tower: '🏯', ramp: '⤴', pop: '🎆', switch: '⤵', bridge: '🌉', gift: '🎁' };
  // #2160: trace runs, a sandbox, saved topples, a split view of every run, a self-block warning
  let traceAt = 0, traceRes = null, sandbox = null, replay = null, confirmKey = '', splitKey = '';
  const SEQ = ['①', '②', '③'];
  const savedList = () => { try { return JSON.parse(localStorage.getItem('dm.saved') || '[]'); } catch { return []; } };
  const BIG = new Set(['tower', 'pop']);

  function mount(main, side) {
    gl = null; flat = null; sel = null; axis = 0; kind = 'domino'; toppleAt = 0; toppleKey = ''; played = 0; rung = new Set(); busy = false; chain = {}; said = new Set(); tickKey = '';
    view3 = { ...VIEW0 }; dragged = false; playT = 0; lastLoop = 0; seenAt = new Map(); seenTable = null; lastDrop = 0; lastTickS = -1; lastFocus = null; watchTxt = ''; pvKey = ''; pvRes = null;
    main.innerHTML = `<div class="dm"><div class="dm-stage" id="dmStage">
        <div class="dm-timer" id="dmTimer" hidden><i></i></div>
        <div class="dm-hud"><span id="dmTable"></span><span id="dmWho"></span></div>
        <div class="dm-sub"><span id="dmReach"></span><span id="dmGoal"></span></div>
        <div class="dm-fx" id="dmFx"></div>
        <div class="dm-pop" id="dmPop" hidden></div>
        <div class="dm-tip" id="dmTip" hidden></div>
        <div class="dm-pv" id="dmPv" hidden><small id="dmPvGain"></small><button id="dmPvRot" aria-label="Turn 45°">⟳</button><button id="dmPvGo" class="dm-go" aria-label="Place">✔</button></div>
        <div class="dm-seq" id="dmSeq"></div><div class="dm-sand" id="dmSandTag" hidden>🧪 Sandbox: nothing here is real</div>
        <div class="dm-tools"><button id="dmTrace" hidden title="Trace every run on the table now (nothing is placed)">👁 Trace</button><button id="dmSand" hidden title="Try dominoes out locally before you build">🧪</button><button id="dmSandClear" hidden title="Clear the sandbox">🗑</button><button id="dmSave" hidden title="Save this topple to replay later">⭐</button><button id="dmSpeed" hidden title="Playback speed">⏩ 2×</button><button id="dmSkip" hidden title="Skip ahead when everyone agrees">⏭ Skip</button><button id="dmCam" hidden title="Reset the view (drag to turn, pinch or wheel to zoom, two fingers or right-drag to pan)">⌖</button></div>
        <div class="dm-done" id="dmDone" hidden><h3 id="dmDoneTitle"></h3><div id="dmStand"></div><div id="dmHist" class="dm-hist"></div><div id="dmExtra" class="dm-extra"></div><button id="dmNext" class="dm-go">▶ Next</button></div>
      </div>
      <div class="dm-ctl" id="dmCtl">
        <div class="dm-kinds" id="dmKinds"><button data-k="domino">🁫 Domino</button><button data-k="split" title="Once a game: forks the run both ways">✂ Split</button><button data-k="pirate" title="Once a table: put it in a rival's path, their run scores for you too from there on">🏴‍☠️ Pirate</button><button data-k="slow" title="Takes two steps to knock the next domino: a rival's run can win the race past it">🐌 Slow</button></div>
        <div class="dm-acts"><button id="dmUndo" aria-label="Take back your last domino">↶</button><button id="dmRot" aria-label="Turn 45°">⟳ Turn</button><span id="dmLeft" class="dm-left"></span><button id="dmLean" hidden title="End your turn now: each domino you keep back scores at the topple">✋ Done</button><button class="dm-go" id="dmGo">✔ Place</button></div>
      </div>
      <p id="dmHint" class="hint"></p></div>`;
    side.innerHTML = '<div class="panel"><h3>🁫 Points</h3><div id="dmRace" class="dm-race"></div><div id="dmSplit" class="dm-split"></div><div id="dmSaved" class="dm-saved"></div></div>';
    traceAt = 0; traceRes = null; sandbox = null; replay = null; confirmKey = ''; splitKey = '';
    $('dmKinds').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; kind = b.dataset.k; controls(); });
    $('dmRot').addEventListener('click', () => { axis = (axis + 1) % 4; controls(); });
    $('dmGo').addEventListener('click', place);
    $('dmPvRot').addEventListener('click', () => { axis = (axis + 1) % 4; ctx?.sfx?.('tick'); controls(); });
    $('dmPvGo').addEventListener('click', place);
    $('dmUndo').addEventListener('click', undo);
    $('dmNext').addEventListener('click', skip);
    $('dmSkip').addEventListener('click', skip);
    $('dmSpeed').addEventListener('click', () => { speed = speed === 2 ? 1 : 2; try { localStorage.setItem('dm.speed', String(speed)); } catch { /* private mode */ } tools(); });
    $('dmCam').addEventListener('click', () => { view3 = { ...VIEW0 }; tools(); });
    $('dmTrace').addEventListener('click', () => { traceAt = performance.now(); traceRes = null; ctx.sfx?.('tick'); });
    $('dmSand').addEventListener('click', () => { sandbox = sandbox ? null : { pieces: [] }; traceRes = null; sel = null; tools(); controls(); });
    $('dmSandClear').addEventListener('click', () => { if (sandbox) sandbox.pieces = []; traceRes = null; tools(); });
    $('dmSave').addEventListener('click', saveTopple);
    $('dmLean').addEventListener('click', () => { if (!myTurn() || busy) return; busy = true; ctx.act('done', {}).catch((e) => ctx.toast?.(e?.message || String(e))).finally(() => { busy = false; controls(); }); });
    savedPanel();
    const stage = $('dmStage');
    Kit.fit(stage);  // landscape: the table takes the window's height
    stage.style.touchAction = 'none';
    // #818: drag turns the 3D table round, two fingers (or right/shift-drag) pan, pinch or the wheel zooms
    const ptrs = new Map();
    let drag = null;
    const pinch = () => { const [a, b] = [...ptrs.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
    const panBy = (dx, dy) => {
      const s = (V?.size || 12) / (stage.clientHeight || 300) * view3.zoom * 1.4, sy = Math.sin(view3.yaw), cy = Math.cos(view3.yaw), lim = (V?.size || 12) / 2;
      view3.px = clamp(view3.px - (dx * cy + dy * sy) * s, -lim, lim);
      view3.pz = clamp(view3.pz - (dy * cy - dx * sy) * s, -lim, lim);
    };
    stage.addEventListener('pointerdown', (e) => {
      dragged = false;
      if (!gl || e.target.closest('button, .dm-done, .dm-pv')) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      drag = { moved: 0, pan: e.button === 2 || e.shiftKey, d0: pinch() };
    });
    stage.addEventListener('pointermove', (e) => {
      const p = ptrs.get(e.pointerId); if (!p || !drag) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      if (drag.moved < 10 && ptrs.size < 2) return;
      if (!dragged) { dragged = true; try { stage.setPointerCapture(e.pointerId); } catch { /* gone */ } }
      if (ptrs.size >= 2) { const d = pinch(); if (drag.d0 && d) view3.zoom = clamp(view3.zoom * drag.d0 / d, 0.3, 1.6); drag.d0 = d; panBy(dx / 2, dy / 2); }
      else if (drag.pan) panBy(dx, dy);
      else { view3.yaw -= dx * 0.008; view3.pitch = clamp(view3.pitch + dy * 0.005, -0.6, 0.45); }
      tools();
    });
    const up = (e) => { ptrs.delete(e.pointerId); if (!ptrs.size) drag = null; else if (drag) drag.d0 = pinch(); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', (e) => { if (!gl) return; e.preventDefault(); view3.zoom = clamp(view3.zoom * Math.exp(e.deltaY * 0.0012), 0.3, 1.6); tools(); }, { passive: false });
    stage.addEventListener('contextmenu', (e) => { if (gl) e.preventDefault(); });
    const occupiedAt = (x, y) => !!V?.pieces?.some((p) => p[0] === x && p[1] === y);   // #1561 for the 3D pick
    stage.addEventListener('click', (e) => {
      if (dragged) { dragged = false; return; }
      if (sandbox && V?.stage === 'build' && !e.target.closest('button, .dm-done, .dm-pv')) {
        // #2160.18 the sandbox: tap to stand a test domino, tap it again to turn it, a third turn takes it away
        const c = (gl || flat)?.pick?.(e.clientX, e.clientY, occupiedAt); if (!c) return;
        const [x, y] = c; if (x < 0 || y < 0 || x >= V.size || y >= V.size) return;
        const at = sandbox.pieces.findIndex((q) => q[0] === x && q[1] === y);
        if (at >= 0) { const q = sandbox.pieces[at]; if (q[2] === 3) sandbox.pieces.splice(at, 1); else q[2]++; }
        else if (freeCell(x, y)) sandbox.pieces.push([x, y, bestAxis(x, y), 'domino', V.me ?? 0]);
        traceRes = null; ctx.sfx?.('tick'); tools();
        return;
      }
      if (!myTurn() || e.target.closest('button, .dm-done, .dm-pv')) return;
      const c = (gl || flat)?.pick?.(e.clientX, e.clientY, occupiedAt); if (!c) return;
      const [x, y] = c;
      if (x < 0 || y < 0 || x >= V.size || y >= V.size) return;
      if (!freeCell(x, y)) { cellNote(x, y); return; }
      if (sel && sel[0] === x && sel[1] === y) axis = (axis + 1) % 4;
      else { sel = [x, y]; axis = bestAxis(x, y); }
      ctx.sfx?.('tick');
      controls();
    });
    keyFn = (e) => {
      if (!V || e.target.closest?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey || !myTurn()) return;
      const k = e.key;
      if (k === 'r' || k === 'R') axis = (axis + 1) % 4;
      else if (k === 'z' || k === 'Z' || k === 'Backspace') undo();
      else if (k.startsWith('Arrow')) {
        // #837: hop to the next FREE square that way (occupied ones are skipped), starting on one of my rings
        const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[k];
        if (!sel) { const t = myTaps()[0]; const c = t ? [t[0], t[1]] : nearestFree(Math.floor(V.size / 2), Math.floor(V.size / 2)); if (c) { sel = c; axis = bestAxis(c[0], c[1]); } }
        else {
          let [x, y] = sel;
          for (;;) { x += dx; y += dy; if (x < 0 || y < 0 || x >= V.size || y >= V.size) break; if (freeCell(x, y)) { sel = [x, y]; axis = bestAxis(x, y); break; } }
        }
      } else if ((k === 'Enter' || k === ' ') && !e.target.closest?.('button')) place();
      else return;
      e.preventDefault(); controls();
    };
    window.addEventListener('keydown', keyFn);
    ro = window.ResizeObserver ? new ResizeObserver(() => (gl || flat)?.resize()) : null;
    ro?.observe(stage);
    GL3.load().then(() => { if (stage.isConnected && !gl) GL3.revive(stage, { build: () => (gl = make3d(stage)), flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }); })
      .catch(() => { if (stage.isConnected && !gl && !flat) flat = make2d(stage); });
    raf = requestAnimationFrame(loop);
  }

  function unmount() {
    cancelAnimationFrame(raf); raf = 0; ro?.disconnect(); gl?.dispose(); gl = null; flat = null;
    if (keyFn) window.removeEventListener('keydown', keyFn); keyFn = null;
  }

  // ---------- sound: wood on wood in a quiet room
  const AT = { room: 'room', send: 0.2 };
  const snd = (fn, pan = 0, vol = 1) => window.Snd?.play((t, K) => fn(t, K, K.at({ ...AT, pan, vol })));
  const SND = {
    set: () => snd((t, K, d) => { K.mode(d, t, K.R(900, 1100), 0.1, 0.04); K.burst(d, t, { type: 'bandpass', f: 2600, q: 2, vol: 0.08, tau: 0.015 }); }),
    // #833: in slow motion the clacks drop in pitch and ring a little longer
    clack: (pan, n, slow) => snd((t, K, d) => { const r = slow ? 0.62 : 1; K.mode(d, t, (1200 + (n % 7) * 60 + K.R(-40, 40)) * r, 0.07, slow ? 0.07 : 0.03); K.burst(d, t, { type: 'bandpass', f: 3000 * r, q: 2.5, vol: 0.05, tau: slow ? 0.025 : 0.01 }); }, pan, 0.8),
    bell: (pan) => snd((t, K, d) => { K.mode(d, t, 1318, 0.12, 0.9); K.mode(d, t, 2637, 0.05, 0.5); K.mode(d, t, 3951, 0.02, 0.3); }, pan),
    gate: (pan) => snd((t, K, d) => { K.sweep(d, t, { f0: 300, f1: 220, dur: 0.35, vol: 0.06, type: 'triangle', attack: 0.02 }); K.mode(d, t + 0.3, 180, 0.12, 0.06); }, pan),
    push: () => snd((t, K, d) => { K.mode(d, t, 140, 0.18, 0.12); K.sweep(d, t, { f0: 500, f1: 1400, dur: 0.25, vol: 0.03, type: 'triangle', attack: 0.01 }); }),
    pop: (pan) => snd((t, K, d) => { K.burst(d, t, { type: 'lowpass', f: 900, q: 1, vol: 0.22, tau: 0.08 }); K.mode(d, t, 70, 0.25, 0.25); for (let k = 0; k < 10; k++) K.burst(d, t + 0.08 + K.R(0, 0.5), { type: 'bandpass', f: K.R(3000, 6000), q: 3, vol: 0.05, tau: 0.01 }); }, pan),
    ramp: (pan) => snd((t, K, d) => { K.sweep(d, t, { f0: 400, f1: 1300, dur: 0.22, vol: 0.05, type: 'sine', attack: 0.01 }); }, pan),
    combo: (k) => snd((t, K, d) => { const f = 660 * Math.pow(2, Math.min(k, 8) / 6); K.mode(d, t, f, 0.08, 0.35); K.mode(d, t + 0.07, f * 1.5, 0.06, 0.4); }),
    ready: () => snd((t, K, d) => { K.mode(d, t, 520, 0.06, 0.15); }),
    tower: (pan = 0) => snd((t, K, d) => { for (let k = 0; k < 14; k++) { const s = t + k * 0.05 + K.R(0, 0.05); K.mode(d, s, K.R(600, 1400), 0.08, 0.05); K.burst(d, s, { type: 'bandpass', f: K.R(2000, 3500), q: 2, vol: 0.05, tau: 0.02 }); } K.mode(d, t, 90, 0.25, 0.2); }, pan),
  };

  // ---------- acting
  function freeCell(x, y) {
    return !V.pieces.some((p) => p[0] === x && p[1] === y) && !V.targets.some((p) => p[0] === x && p[1] === y) && !V.starters.some((p) => p[0] === x && p[1] === y);
  }
  // #1574: a tap on a taken square says what is there and whose it is, instead of doing nothing
  function cellNote(x, y) {
    const pc = V.pieces.find((p) => p[0] === x && p[1] === y);
    const st = V.starters.find((p) => p[0] === x && p[1] === y);
    const tg = V.targets.some((p) => p[0] === x && p[1] === y);
    let msg = '';
    if (pc) msg = `${pc[3] === 'pirate' ? '🏴‍☠️ Pirate domino' : 'Domino'} by ${nameOf(pc[4])}`;
    else if (st) msg = `${nameOf(st[3])}'s starter tile`;
    else if (tg) msg = 'That is a points square';
    // #1577: the toast also says what to do, so a new player knows where a domino can go
    if (msg) { ctx.sfx?.('tick'); ctx.toast?.(`${msg}. Tap an empty square to stand a domino.`); }
  }
  // a fresh square starts at the angle that carries on whichever run pushes into it (mine first)
  function bestAxis(x, y) {
    const e = (V.ends || []).filter(([ex, ey]) => ex === x && ey === y).sort((a, b) => b[3].includes(V.me) - a[3].includes(V.me))[0];
    return e ? e[2] % 4 : axis;
  }
  // #152: the free squares that carry MY run on (the server sends where every run pushes next); #175: with the
  // pirate picked, the squares rivals' runs push into, in their colours
  function myTaps() {
    if (V.me == null) return [];
    const seen = new Set(), out = [];
    for (const [x, y, p, o] of V.ends || []) {
      const mine = o.includes(V.me), k = `${x},${y}`;
      if ((kind === 'pirate' ? mine : !mine) || seen.has(k) || !freeCell(x, y)) continue;
      seen.add(k); out.push([x, y, p, kind === 'pirate' ? colorOf(o[0]) : null]);
    }
    return out;
  }
  const pieceAt = (x, y) => V.pieces.find((p) => p[0] === x && p[1] === y);
  const targetAt = (x, y) => V.targets.find((p) => p[0] === x && p[1] === y);
  // #1575: how many pushes a run from end (ex, ey) heading `dir` needs to reach target (tx, ty). Straight ahead
  // (within 45°) is the Chebyshev distance; a target to the side or behind needs the run to turn, so it counts farther.
  const DIRS_D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  function reachSteps(ex, ey, dir, tx, ty) {
    const cheb = Math.max(Math.abs(tx - ex), Math.abs(ty - ey)) + 1;
    const [ux, uy] = DIRS_D[dir] || [1, 0];
    const vx = tx - ex, vy = ty - ey, len = Math.hypot(vx, vy) || 1;
    const cos = (vx * ux + vy * uy) / (len * Math.hypot(ux, uy));
    return cheb + (cos >= 0.7 ? 0 : cos >= -0.2 ? 2 : 4);
  }
  // the nearest target no run reaches yet, from where my run pushes next
  function goal() {
    const taken = new Set(Object.values(V.reach || {}).flatMap((r) => r.targets.map(([x, y]) => `${x},${y}`)));
    let best = null;
    for (const [ex, ey, dir, o] of V.ends || []) {
      if (!o.includes(V.me)) continue;
      for (const [tx, ty, kd] of V.targets) {
        if (taken.has(`${tx},${ty}`)) continue;
        const d = reachSteps(ex, ey, dir, tx, ty), v = V.values[kd] / d;
        if (!best || v > best.v) best = { v, d, kd };
      }
    }
    return best;
  }
  // playback: topple time t plays at real time LEAD + toReal(t); slow windows run at `rate`
  function toSim(r) {
    const T = V.topple, rate = T.rate || 1;
    let off = 0;
    for (const [a, b] of T.slow || []) {
      const ra = a + off; if (r <= ra) return r - off;
      const rb = ra + (b - a) / rate; if (r < rb) return a + (r - ra) * rate;
      off += (b - a) * (1 / rate - 1);
    }
    return r - off;
  }
  function simNow(now) {
    if (!V.topple) return 0;
    const r = playT / 1000 - (V.topple.lead || 0);
    return r < 0 ? r : toSim(r);
  }
  const slowAt = (tp) => (V.topple?.slow || []).some(([a, b]) => tp >= a && tp <= b);

  function place() {
    if (!myTurn() || !sel || busy) return;
    if (kind === 'split' && !V.split[V.me]) kind = 'domino';
    if (kind === 'pirate' && !V.pirate?.[V.me]) kind = 'domino';
    if (kind === 'slow' && !V.slowKit?.[V.me]) kind = 'domino';
    // #2160.9 a domino that cuts my own run asks once more
    const pv = previewSel(), ck = `${sel}|${axis}|${kind}`;
    if (pv && pv.delta < 0 && confirmKey !== ck) { confirmKey = ck; ctx.toast?.(`⚠ This blocks your own run (${pv.delta}). Tap ✔ again to place it anyway.`); ctx.buzz?.([20, 40, 20]); return; }
    confirmKey = '';
    busy = true;
    SND.set(); ctx.buzz?.(10);
    const [x, y] = sel;
    ctx.act('place', { x, y, axis, kind }).then(() => { sel = null; kind = 'domino'; }).catch((e) => ctx.toast?.(e?.message || String(e))).finally(() => { busy = false; controls(); });
  }

  function undo() {
    if (!myTurn() || !V.undo || busy) return;
    busy = true;
    ctx.act('undo', {}).then(() => ctx.sfx?.('tick')).catch((e) => ctx.toast?.(e?.message || String(e))).finally(() => { busy = false; controls(); });
  }
  // #828: everyone still in has to say so; the server moves on when they all have
  function skip() {
    if (V?.me == null || busy) return;
    busy = true;
    ctx.act('next', {}).catch((e) => ctx.toast?.(e?.message || String(e))).finally(() => { busy = false; tools(); });
  }
  function nearestFree(cx, cy) {
    let best = null, bd = 1e9;
    for (let x = 0; x < V.size; x++) for (let y = 0; y < V.size; y++) if (freeCell(x, y)) { const d = Math.abs(x - cx) + Math.abs(y - cy); if (d < bd) { bd = d; best = [x, y]; } }
    return best;
  }

  // ---------- #819: the server's topple, run here on the table with the selected domino stood up
  function fallDir(ax, push) {
    let best = null, bd = 9;
    for (const d of [ax, ax + 4]) { const diff = Math.min((d - push + 8) % 8, (push - d + 8) % 8); if (diff <= 1 && diff < bd) { best = d; bd = diff; } }
    return best;
  }
  function simTopple(N, pieces, targets, starters, STEP) {
    const falls = new Map(), rings = new Map();
    let frontier = new Map(), pops = new Map(), later = new Map(), t = 0;
    const switched = new Map(), airs = new Map();
    for (const [x, y, d, s] of starters) { const k = `${x},${y}`; if (!frontier.has(k)) frontier.set(k, [x, y, d, new Set()]); frontier.get(k)[3].add(s); }
    const ring = (k, at, owners) => {
      const prev = rings.get(k);
      if (!prev || prev.t > at + 1e-6) { rings.set(k, { t: at, o: new Set(owners) }); return true; }
      if (Math.abs(prev.t - at) < 1e-6) owners.forEach((s) => prev.o.add(s));
      return false;
    };
    const walk = (x, y, p, owners, nxt, np) => {
      let cx = x, cy = y, [dx, dy] = DIRS[p], air = false;
      for (let i = 0; i < N * 2; i++) {
        cx += dx; cy += dy;
        if (cx < 0 || cy < 0 || cx >= N || cy >= N) return;
        const k = `${cx},${cy}`, tg = targets.get(k);
        if (tg) {
          if ((tg.kind === 'gate' || tg.kind === 'ramp') && p % 4 !== tg.axis) return;
          if (tg.kind === 'bridge') { air = false; continue; }
          const first = ring(k, t + STEP, owners);
          if (air && tg.kind !== 'ramp') { if (!airs.has(k)) airs.set(k, new Set()); owners.forEach((s) => airs.get(k).add(s)); }
          air = false;
          if (tg.kind === 'switch') {
            if (!switched.has(k)) switched.set(k, t + STEP);
            if (Math.abs(switched.get(k) - (t + STEP)) < 1e-6) { p = (p + (tg.axis % 2 === 0 ? 2 : 6)) % 8; [dx, dy] = DIRS[p]; }
            continue;
          }
          if (tg.kind === 'tower') return;
          if (tg.kind === 'pop') { if (first) np.set(k, [cx, cy, p, new Set(owners)]); else if (np.has(k)) owners.forEach((s) => np.get(k)[3].add(s)); return; }
          if (tg.kind === 'ramp') { cx += dx; cy += dy; air = true; }
          continue;
        }
        const q = pieces.get(k);
        if (!q) return;
        if (q.kind === 'block' || falls.has(k)) return;
        const nd = fallDir(q.axis, p); if (nd == null) return;
        const slot = nxt.get(k);
        if (!slot) nxt.set(k, [cx, cy, nd, new Set(owners)]); else owners.forEach((s) => slot[3].add(s));
        return;
      }
    };
    for (let guard = 0; (frontier.size || pops.size || later.size) && guard < N * N * 4; guard++) {
      const nxt = new Map(), np = new Map();
      for (const [, [x, y, d, own]] of later) walk(x, y, d, own, nxt, np);
      later = new Map();
      for (const [k, [x, y, d, own]] of frontier) {
        if (falls.has(k)) continue;
        const piece = pieces.get(k);
        const owners = piece && piece.kind === 'pirate' && piece.by != null ? new Set([...own, piece.by]) : own;
        falls.set(k, { t, d, o: owners });
        if (piece && piece.kind === 'slow') { later.set(k, [x, y, d, owners]); continue; }
        for (const p of piece && piece.kind === 'split' ? [(d + 7) % 8, (d + 1) % 8] : [d]) walk(x, y, p, owners, nxt, np);
      }
      for (const [, [x, y, came, owners]] of pops) for (let p = 0; p < 8; p++) if (p !== (came + 4) % 8) walk(x, y, p, owners, nxt, np);
      frontier = nxt; pops = np; t += STEP;
    }
    return { falls, rings, airs };
  }
  function simScore(res, targets, starters) {
    const { falls, rings } = res;
    const st = new Set(starters.map(([x, y]) => `${x},${y}`)), pts = {}, count = {};
    for (const [k, f] of falls) if (!st.has(k)) for (const s of f.o) pts[s] = (pts[s] || 0) + 1;
    const order = [...rings].sort((a, b) => a[1].t - b[1].t || (+a[0].split(',')[0]) - (+b[0].split(',')[0]) || (+a[0].split(',')[1]) - (+b[0].split(',')[1]));
    for (const [k, r] of order) for (const s of [...r.o].sort((a, b) => a - b)) { count[s] = (count[s] || 0) + 1; pts[s] = (pts[s] || 0) + V.values[targets.get(k).kind] + (V.comboStep || 5) * (count[s] - 1); }
    for (const [, o] of res.airs || []) for (const s of o) pts[s] = (pts[s] || 0) + (V.rules?.air ?? 10);
    if (V.seq?.length) {
      const seen = {};
      for (const [k, r] of order) for (const s of r.o) (seen[s] ||= []).push(k);
      for (const [s, ks] of Object.entries(seen)) { let j = 0; for (const k of ks) if (j < V.seq.length && k === `${V.seq[j][0]},${V.seq[j][1]}`) j++; if (j === V.seq.length) pts[s] = (pts[s] || 0) + (V.rules?.seqBonus ?? 15); }
    }
    return pts;
  }
  // what standing the selected domino would do: my point change, the squares my run newly reaches, what it rings
  function previewSel() {
    if (!myTurn() || !sel || V.me == null) return null;
    const key = `${sel}|${axis}|${kind}|${V.pieces.length}|${V.table}`;
    if (key === pvKey) return pvRes;
    pvKey = key;
    const pieces = new Map(V.pieces.map(([x, y, a, k, b]) => [`${x},${y}`, { axis: a, kind: k, by: b }]));
    pieces.set(`${sel[0]},${sel[1]}`, { axis, kind, by: V.me });
    const targets = new Map(V.targets.map(([x, y, k, a]) => [`${x},${y}`, { kind: k, axis: a }]));
    const res = simTopple(V.size, pieces, targets, V.starters, V.step || 0.16), pts = simScore(res, targets, V.starters);
    const me = V.me, R = V.reach?.[String(me)] || { cells: [], targets: [] };
    const had = new Set(R.cells.map(([x, y]) => `${x},${y}`)), hadT = new Set(R.targets.map(([x, y]) => `${x},${y}`));
    const cells = [], hits = [];
    for (const [k, f] of res.falls) if (f.o.has(me) && !had.has(k)) cells.push(k.split(',').map(Number));
    for (const [k, r] of res.rings) if (r.o.has(me) && !hadT.has(k)) hits.push(targets.get(k).kind);
    let hurt = null;
    V.seats.forEach((_, s) => { if (s === me) return; const d = (pts[s] || 0) - (V.preview?.[String(s)] || 0); if (d < 0 && (!hurt || d < hurt.d)) hurt = { s, d }; });
    pvRes = { delta: (pts[me] || 0) - (V.preview?.[String(me)] || 0), cells, hits, hurt };
    return pvRes;
  }
  function pvText(pv) {
    if (!pv) return '';
    const sign = pv.delta > 0 ? `+${pv.delta}` : `${pv.delta}`;
    return `${pv.delta < 0 ? '⚠ blocks your run ' : ''}${sign} pts${pv.hits.length ? ' ' + pv.hits.map((k) => ICON[k]).join('') : ''}${pv.hurt ? ` · 😈 ${nameOf(pv.hurt.s)} ${pv.hurt.d}` : ''}`;
  }

  // ---------- state
  function render(s, c) {
    S = s; ctx = c; V = s.domino; renderedAt = performance.now(); traceRes = null;
    // #831: dominoes that weren't there last time drop in (not on a fresh table or a reload)
    if (seenTable !== V.table) { seenTable = V.table; seenAt = new Map(V.pieces.map(([x, y]) => [`${x},${y}`, 0])); }
    else for (const [x, y] of V.pieces) { const k = `${x},${y}`; if (!seenAt.has(k)) { seenAt.set(k, renderedAt); lastDrop = renderedAt; } }
    if (sel && !freeCell(sel[0], sel[1])) sel = null;
    if (!myTurn()) sel = null;
    const tk = V.topple ? `${V.table}` : '';
    if (tk && tk !== toppleKey) {
      toppleKey = tk; rung = new Set(); played = 0; chain = {}; said = new Set(); tickKey = '';
      // a reload mid-topple doesn't replay what's already fallen
      const ago = (V.topple.realEnd ?? V.topple.end) + (V.topple.pad ?? 3.5) - V.readyIn;
      toppleAt = performance.now() - Math.max(0, ago) * 1000;
      playT = Math.max(0, ago) * 1000;
    }
    if (!tk) toppleKey = '';
    hud(); controls(); race(); done(); hint(); tools();
  }

  // the corner buttons: 2× and ⏭ in a topple, ⌖ once the view has been moved
  function tools() {
    if (!V) return;
    const falling = V.stage === 'topple', canSkip = V.me != null && (V.skipNeed || []).includes(V.me);
    $('dmSpeed').hidden = !falling;
    $('dmSpeed').textContent = speed === 2 ? '⏩ 2×' : '▶ 1×';
    $('dmSpeed').classList.toggle('on', speed === 2);
    const sk = V.skip || [], need = (V.skipNeed || []).length;
    $('dmSkip').hidden = !falling || !canSkip;
    $('dmSkip').textContent = sk.includes(V.me) ? `⏭ ${sk.length}/${need}` : `⏭ Skip${sk.length ? ` ${sk.length}/${need}` : ''}`;
    $('dmSkip').classList.toggle('on', sk.includes(V.me));
    const build = V.stage === 'build' && S?.phase === 'playing' && !replay;
    $('dmTrace').hidden = !build; $('dmTrace').classList.toggle('on', !!traceAt);
    $('dmSand').hidden = !build; $('dmSand').classList.toggle('on', !!sandbox);
    $('dmSandClear').hidden = !build || !sandbox?.pieces.length;
    $('dmSandTag').hidden = !(build && sandbox);
    if (!build && sandbox) sandbox = null;
    $('dmSave').hidden = !(V.topple && V.stage !== 'topple' && !replay);
    $('dmCam').hidden = !gl || (view3.yaw === 0 && view3.pitch === 0 && view3.zoom === 1 && view3.px === 0 && view3.pz === 0);
    const nx = $('dmNext');
    nx.hidden = V.stage !== 'between' || !canSkip;
    nx.textContent = sk.includes(V.me) ? `⏳ Waiting ${sk.length}/${need}` : V.table < V.tables ? '▶ Next table' : '🏁 Finish';
  }

  function hud() {
    $('dmTable').textContent = `🪵 ${V.table}/${V.tables} ${V.theme || ''}` + (V.stage === 'build' ? ` · build ${V.round}/${V.turns}` : V.stage === 'topple' ? ' · TOPPLE!' : '');
    const who = $('dmWho');
    if (V.stage !== 'build' || V.cur == null) who.textContent = '';
    else {
      who.textContent = V.cur === V.me ? `🁫 Your turn: ${V.perTurn - V.placed} to place` : `${nameOf(V.cur)} is building`; who.style.color = V.cur === V.me ? '' : colorOf(V.cur);
      // #1573 a colour swatch for the builder plus your remaining ✂ split / 🏴‍☠️ pirate
      const sw = document.createElement('i'); sw.style.cssText = `display:inline-block;width:.7em;height:.7em;border-radius:50%;margin-right:.35em;background:${colorOf(V.cur)}`;
      who.prepend(sw);
      const left = V.me != null ? `${V.split?.[V.me] ? ' ✂×' + V.split[V.me] : ''}${V.pirate?.[V.me] ? ' 🏴‍☠️×' + V.pirate[V.me] : ''}` : '';
      if (left) who.append(' ·' + left);
    }
    const r = $('dmReach');
    if (V.stage === 'build' && V.me != null) {
      const first = V.firstTarget?.[String(V.me)];
      const firstText = first ? ` · first ${ICON[first.kind] || ''}` : ' · no target yet';
      const k = V.combo?.[String(V.me)] || 0;
      r.textContent = `Your run: ${V.preview[String(V.me)] || 0} likely pts${firstText}${k >= 2 ? ` · 🔥×${k}` : ''}`;
      r.style.color = colorOf(V.me);
      const gl0 = goal();
      const bits = [];
      if (gl0) bits.push(`🎯 ${ICON[gl0.kd]} ${gl0.d} away${k ? ` · next +${V.values[gl0.kd] + (V.comboStep || 5) * k}` : ''}`);
      if (V.giftIn != null) bits.push(`🎁 in ${V.giftIn} round${V.giftIn === 1 ? '' : 's'}`);
      if (V.seq?.length) bits.push(`${V.seqBy?.includes(V.me) ? '✅' : ''}①②③ +${V.rules?.seqBonus ?? 15}`);
      if (V.rules?.coop) bits.push(`🤝 team ${V.rules.teamPv ?? 0}/${V.rules.goal}`);
      $('dmGoal').textContent = bits.join(' · ');
    } else if (V.stage !== 'topple') { r.textContent = ''; $('dmGoal').textContent = ''; }
  }

  function controls() {
    if (!V) return;
    const mine = myTurn();
    $('dmCtl').classList.toggle('dm-off', !mine);
    for (const b of $('dmKinds').querySelectorAll('button')) {
      const k = b.dataset.k;
      b.disabled = !mine || (k === 'split' && !V.split[V.me]) || (k === 'pirate' && !V.pirate?.[V.me]) || (k === 'slow' && !V.slowKit?.[V.me]);
      const cnt = { split: V.split?.[V.me], pirate: V.pirate?.[V.me], slow: V.slowKit?.[V.me] }[k];
      b.dataset.n = typeof cnt === 'number' && cnt > 1 ? `×${cnt}` : '';
      b.classList.toggle('on', k === kind);
    }
    $('dmRot').disabled = !mine || !sel;
    $('dmGo').disabled = !mine || !sel || busy;
    $('dmGo').classList.toggle('dm-ready', mine && !!sel);
    $('dmLeft').textContent = mine ? '●'.repeat(V.perTurn - V.placed) + '○'.repeat(V.placed) : '';
    $('dmUndo').disabled = !mine || !V.undo || busy;
    $('dmUndo').hidden = !mine;
    $('dmLean').hidden = !(mine && V.rules?.lean);
    $('dmLean').textContent = `✋ Done +${(V.perTurn - V.placed) * (V.rules?.leanBonus ?? 2)}`;
    // #826: the turn/place buttons also float by the selected square, so a thumb needn't cross the screen
    $('dmPv').hidden = !(mine && sel);
    $('dmPvGo').disabled = busy;
    const pv = previewSel();
    $('dmPvGain').textContent = pv ? `${pv.delta > 0 ? '+' : ''}${pv.delta}` : '';
    $('dmPvGain').className = pv ? (pv.delta > 0 ? 'up' : pv.delta < 0 ? 'down' : '') : '';
    hint();
  }

  function race() {
    const box = $('dmRace'); box.innerHTML = '';
    // while it falls, show the totals from before this table (the live tally on the board counts up)
    const hide = V.stage === 'topple' && V.topple, P = V.seats.map((_, i) => V.points[i] - (hide ? V.topple.pts[String(i)] || 0 : 0));
    const rows = V.seats.map((_, i) => i).sort((a, b) => P[b] - P[a]);
    const top = Math.max(1, ...P);
    for (const i of rows) {
      const row = ctx.el('div', 'dm-row' + (i === V.me ? ' on' : '') + (i === V.cur && V.stage === 'build' ? ' turn' : ''));
      const nm = ctx.el('span', 'dm-nm', nameOf(i)); nm.style.color = colorOf(i);
      const bar = ctx.el('span', 'dm-bar'); const fill = ctx.el('i'); fill.style.width = `${(100 * P[i] / top).toFixed(1)}%`; fill.style.background = colorOf(i); bar.append(fill);
      const t = ctx.el('b', '', `${P[i]}`);
      const first = V.firstTarget?.[String(i)];
      const firstText = first ? ` · first ${ICON[first.kind] || first.kind}` : '';
      const pv = V.stage === 'build' ? `run now ${V.preview[String(i)] || 0} pts${firstText}` : hide ? 'falling…' : V.topple ? `+${V.topple.pts[String(i)] || 0} this table` : '';
      // #830: how each finished table went (hidden while this table is still falling)
      const hist = (V.history || []).slice(0, hide ? -1 : undefined), tw = (V.towerLog || []).slice(0, hist.length).filter((o) => o.includes(i)).length;
      const histText = hist.length && V.tables > 1 ? ` · ${hist.map((h, t) => `T${t + 1} +${h[i] || 0}`).join(' ')}${tw ? ` 🏯×${tw}` : ''}` : '';
      const extra = ctx.el('small', '', `${pv}${V.split[i] ? ' · ✂' : ''}${V.pirate?.[i] ? ' · 🏴‍☠️' : ''}${histText}`);
      row.append(nm, bar, t, extra);
      box.append(row);
    }
  }

  function done() {
    const show = V.stage === 'between' && !!V.standings;
    $('dmDone').hidden = !show;
    if (!show) return;
    $('dmDoneTitle').textContent = `💥 Table ${V.table} toppled`;
    standingsCard($('dmStand'), V.standings, { title: '🁫 Points', note: V.table < V.tables ? 'A fresh table in a moment…' : 'That was the last table!' });
    // #830: table by table, with who brought the tower down
    const box = $('dmHist'); box.innerHTML = '';
    const H = V.history || [];
    if (!H.length) return;
    const tbl = ctx.el('table', 'dm-htab'), head = ctx.el('tr');
    head.append(ctx.el('th', '', ''), ...H.map((_, t) => ctx.el('th', '', `T${t + 1}`)), ctx.el('th', '', '🏯'));
    tbl.append(head);
    const rows = V.seats.map((_, i) => i).sort((a, b) => V.points[b] - V.points[a]);
    for (const i of rows) {
      const tr = ctx.el('tr'), nm = ctx.el('td', 'dm-nm', nameOf(i)); nm.style.color = colorOf(i); tr.append(nm);
      H.forEach((h, t) => { const best = Math.max(...h); const td = ctx.el('td', h[i] === best && best > 0 ? 'top' : '', `+${h[i] || 0}${(V.towerLog?.[t] || []).includes(i) ? ' 🏯' : ''}`); tr.append(td); });
      tr.append(ctx.el('td', '', `${V.towerHits?.[i] || 0}`));
      tbl.append(tr);
    }
    box.append(tbl);
    const ex = $('dmExtra'); ex.innerHTML = '';
    const T = V.topple;
    if (T?.team != null) ex.append(ctx.el('p', T.team >= T.goal ? 'up' : 'down', `🤝 Team topple ${T.team} / goal ${T.goal} ${T.team >= T.goal ? '✅' : '❌'}`));
    for (const [s, list] of Object.entries(T?.extra || {})) { const p = ctx.el('p', '', `${nameOf(+s)}: ${list.join(' · ')}`); p.style.color = colorOf(+s); ex.append(p); }
  }

  // #2160.11 save a topple and replay it later (this device keeps the last five)
  function saveTopple() {
    if (!V?.topple) return;
    const snap = { at: Date.now(), table: V.table, theme: V.theme, size: V.size, pieces: V.pieces, targets: V.targets, starters: V.starters, topple: V.topple, values: V.values, step: V.step, rules: V.rules,
      names: V.seats.map((_, i) => nameOf(i)), colors: V.seats.map((_, i) => colorOf(i)), me: V.me, pts: V.topple.pts };
    const list = savedList().filter((q) => !(q.table === snap.table && JSON.stringify(q.pieces) === JSON.stringify(snap.pieces)));
    list.unshift(snap);
    try { localStorage.setItem('dm.saved', JSON.stringify(list.slice(0, 5))); ctx.toast?.('⭐ Saved: replay it from the side panel'); } catch { ctx.toast?.('No room to save it on this device.'); }
    savedPanel();
  }
  function savedPanel() {
    const box = $('dmSaved'); if (!box) return;
    const list = savedList(); box.innerHTML = '';
    if (!list.length) return;
    box.append(ctx.el('h3', '', '⭐ Saved topples'));
    list.forEach((q, i) => {
      const row = ctx.el('div', 'dm-saverow'), best = Math.max(0, ...Object.values(q.pts || {}));
      const b = ctx.el('button', 'btn small', '▶'); b.title = 'Replay it'; b.addEventListener('click', () => startReplay(q));
      const x = ctx.el('button', 'btn small', '✕'); x.title = 'Forget it'; x.addEventListener('click', () => { const l = savedList(); l.splice(i, 1); try { localStorage.setItem('dm.saved', JSON.stringify(l)); } catch {} savedPanel(); });
      row.append(b, ctx.el('span', '', `${q.theme || ''} · ${new Date(q.at).toLocaleDateString()} · best +${best}`), x);
      box.append(row);
    });
  }
  function startReplay(q) {
    if (V?.stage === 'topple') return ctx.toast?.('Wait for this topple to finish.');
    const names = q.names, colors = q.colors;
    replay = { V: { ...V, size: q.size, table: `★${q.table}`, pieces: q.pieces, targets: q.targets, starters: q.starters, topple: q.topple, values: q.values || V.values, step: q.step, stage: 'topple', seats: q.names.map((_, i) => `r${i}`), me: q.me, rules: q.rules || V.rules, readyIn: 0 },
      names, colors, t: 0, saved: { played, rung, chain, said, tickKey } };
    played = 0; rung = new Set(); chain = {}; said = new Set(); tickKey = '';
    tools();
  }

  function hint() {
    const t = S.phase !== 'playing' ? '' : V.stage === 'topple' ? 'Watch them fall!' : V.stage === 'between' ? ''
      : !myTurn() ? (V.me == null ? 'Watch the runs grow.' : 'Plan ahead: the coloured squares show where each run reaches now.')
        : kind === 'pirate' ? 'Pirate: tap a ring in a rival\'s colour (where their run reaches next). Their run scores for you too from there on.'
          : !sel ? 'Tap a pulsing ring to stand a domino where your run reaches next (or any free square to plan ahead). 🔥 Each extra target on one run is worth +5 more.'
            : 'Tap the square again (or ⟳ / R) to turn it 45°, then ✔ Place. Side-on stops a run; ⤴ ramps leap a square, 🎆 poppers burst every way.';
    if ($('dmHint').textContent !== t) $('dmHint').textContent = t;
    // the same nudge on the board itself (the hint line sits below the fold on a phone)
    const pv = previewSel(), onRun = sel && myTaps().some(([x, y]) => x === sel[0] && y === sel[1]);
    const tip = $('dmTip'), tt = !myTurn() ? '' : !sel ? (kind === 'pirate' ? '🏴‍☠️ Tap a rival\'s ring' : '👆 Tap a pulsing ring')
      : `${onRun ? '✓' : '○'} ${pvText(pv)}${onRun ? '' : ' · plans ahead'}`;
    if (tip.textContent !== tt) tip.textContent = tt;
    tip.hidden = !tt;
  }

  function pop(text, color = '#fff') {
    const el = $('dmPop'); if (!el) return;
    el.textContent = text; el.style.color = color; el.hidden = false;
    el.classList.remove('dm-pop-in'); void el.offsetWidth; el.classList.add('dm-pop-in');
  }

  // a score that floats up from a square of the table
  function floater(x, y, text, color, big = false) {
    const box = $('dmFx'), at = (gl || flat)?.toScreen?.(x, y); if (!box || !at) return;
    const el = document.createElement('div');
    el.className = 'dm-fl' + (big ? ' dm-fl-big' : ''); el.textContent = text; el.style.color = color;
    el.style.left = `${at[0]}px`; el.style.top = `${at[1]}px`;
    box.append(el); setTimeout(() => el.remove(), 1500);
    while (box.childElementCount > 14) box.firstChild.remove();
  }

  // what the table looks like now (and, in a topple, how far each domino has fallen)
  // the table as the sandbox sees it (my test dominoes stood up too)
  function sandV() {
    if (!sandbox || V.stage !== 'build') return V;
    return { ...V, pieces: V.pieces.concat(sandbox.pieces) };
  }
  // #2160.1 / .18: run the table (or the sandbox) here: who reaches which squares, and when
  function simTable(VV) {
    const pieces = new Map(VV.pieces.map(([x, y, a, k, b]) => [`${x},${y}`, { axis: a, kind: k, by: b }]));
    const targets = new Map(VV.targets.map(([x, y, k, a]) => [`${x},${y}`, { kind: k, axis: a }]));
    return simTopple(VV.size, pieces, targets, VV.starters, VV.step || 0.16);
  }
  function scene(now) {
    const owner = new Map(), VS = sandV();
    if (V.stage === 'build' && !sandbox) for (const [s, r] of Object.entries(V.reach || {})) for (const [x, y] of r.cells) { const k = `${x},${y}`; if (!owner.has(k)) owner.set(k, []); owner.get(k).push(+s); }
    if (V.stage === 'build' && (sandbox || traceAt)) {
      traceRes ||= simTable(VS);
      const el = traceAt ? (now - traceAt) / 1000 * 1.6 : 1e9, end = Math.max(0, ...[...traceRes.falls.values()].map((f) => f.t));
      if (traceAt && el > end + 1.2) traceAt = 0;
      for (const [k, f] of traceRes.falls) if (f.t <= el) owner.set(k, [...f.o]);
    }
    let fall = null, ring = null, tp = 0, focus = null, slow = false;
    if (V.topple) {
      tp = simNow(now); slow = slowAt(tp);
      fall = new Map(V.topple.falls.map(([x, y, t, d, o]) => [`${x},${y}`, { t, d, o, u: clamp((tp - t) / 0.28, 0, 1) }]));
      ring = new Map(V.topple.rings.map(([x, y, t, o]) => [`${x},${y}`, { t, o, u: clamp((tp - t) / 0.6, 0, 1) }]));
      // the camera: the lead-in looks at my starter, slow motion at the tower or popper, else my run's front
      if (tp < V.topple.end + 0.5) {
        const big = slow && V.topple.rings.filter(([x, y, t]) => BIG.has(targetAt(x, y)?.[2]) && Math.abs(t - tp) < 0.45).sort((a, b) => Math.abs(a[2] - tp) - Math.abs(b[2] - tp))[0];
        if (big) focus = { x: big[0], y: big[1], span: 6 };
        else if (tp < 0) { const st = V.starters.find((q) => q[3] === V.me); if (st) focus = { x: st[0] + DIRS[st[2]][0] * 2, y: st[1] + DIRS[st[2]][1] * 2, span: 8 }; }
        else {
          // #827: my run's front while it's going; once it stops, the busiest rival run (or a popper going off)
          const act = V.topple.falls.filter(([, , t]) => t <= tp + 0.05 && t > tp - 0.5);
          const mine = act.filter((f) => f[4].includes(V.me));
          let pick = mine;
          if (!pick.length) {
            const by = new Map();
            for (const f of act) for (const s of f[4]) { if (!by.has(s)) by.set(s, []); by.get(s).push(f); }
            const best = [...by.entries()].sort((a, b) => b[1].length - a[1].length)[0];
            pick = best ? best[1] : [];
            watchTxt = best && V.me != null ? `👀 ${nameOf(best[0])}'s run` : '';
          } else watchTxt = '';
          if (pick.length) {
            const cx = pick.reduce((a, f) => a + f[0], 0) / pick.length, cy = pick.reduce((a, f) => a + f[1], 0) / pick.length;
            const spread = Math.max(...pick.map((f) => Math.max(Math.abs(f[0] - cx), Math.abs(f[1] - cy))));
            focus = lastFocus = { x: cx, y: cy, span: clamp(spread * 2 + 6, 7, V.size + 1) };
          } else if (lastFocus && tp < V.topple.end) focus = lastFocus;     // a quiet step between bursts: hold still
        }
      } else watchTxt = '';
    }
    const ghost = myTurn() && sel ? { x: sel[0], y: sel[1], axis, kind } : null;
    const pv = ghost ? previewSel() : null;
    const taps = myTurn() ? myTaps() : [];
    const recent = V.stage === 'build' ? (V.recent || []) : [];
    const air = new Set((V.topple?.airs || []).map((q) => `${q[0]},${q[1]}`));   // #1571 the dominoes a ramp throws
    return { V: VS, owner, fall, air, ring, tp, ghost, taps, recent, focus, slow, idle: false, now, myColor: V.me != null ? colorOf(V.me) : '#fff', colorOf,
      pvCells: pv?.cells || [], view: view3, drops: seenAt };
  }

  // the live tally while it falls: dominoes down and targets reached so far, per player
  // #1568 incremental: the falls and rings are sorted once per topple and only the new ones are added each frame
  // (a rewind, or a new table, starts again from zero)
  let tallyC = null;
  function tally(tp) {
    const T = V.topple;
    if (!tallyC || tallyC.T !== T || tp < tallyC.tp) {
      tallyC = { T, tp: -Infinity, fi: 0, ri: 0, pts: {},
        st: new Set(V.starters.map(([x, y]) => `${x},${y}`)),
        falls: [...T.falls].sort((a, b) => a[2] - b[2]), rings: [...T.rings].sort((a, b) => a[2] - b[2]) };
    }
    const c = tallyC, pts = c.pts;
    while (c.fi < c.falls.length && c.falls[c.fi][2] <= tp) {
      const [x, y, , , o] = c.falls[c.fi++];
      if (!c.st.has(`${x},${y}`)) for (const s of o) pts[s] = (pts[s] || 0) + 1;
    }
    while (c.ri < c.rings.length && c.rings[c.ri][2] <= tp) {
      const [x, y, , o, cmb] = c.rings[c.ri++];
      for (const s of o) pts[s] = (pts[s] || 0) + V.values[targetAt(x, y)?.[2]] + (T.combo || 0) * ((cmb?.[s] || 1) - 1);
    }
    c.tp = tp;
    return { ...pts };
  }

  let clackAt = 0;
  function topple(now) {
    if (!V.topple) return;
    const tp = simNow(now), T = V.topple, fresh = (t) => tp - t < 0.5;
    if (tp < 0) {
      const n = Math.ceil(-tp / 0.4);
      if (!said.has(`r${n}`) && n <= 2 && -tp < (T.lead || 0) - 0.1) { said.add(`r${n}`); SND.ready(); pop(n === 2 ? 'Ready…' : 'Steady…', '#ffd23f'); }
      return;
    }
    if (!said.has('go')) { said.add('go'); if (tp < 0.4) { SND.push(); pop('PUSH!', '#ffd23f'); ctx.buzz?.(20); } }
    let n = 0;
    for (const f of T.falls) { if (f[2] <= tp) n++; }
    while (played < n) {
      const f = T.falls[played++];
      const isStart = V.starters.some((q) => q[0] === f[0] && q[1] === f[1]);
      for (const s of f[4]) {
        if (isStart) continue;
        const c = (chain[s] = (chain[s] || 0) + 1);
        if (c % 10 === 0 && fresh(f[2])) floater(f[0], f[1], `×${c}`, colorOf(s));
      }
      // #1569 one clack per 45 ms: a popper or a multi-starter drops many at once, and stacked clacks clip
      const tC = performance.now();
      if (fresh(f[2]) && tC - clackAt > 45) { clackAt = tC; const c = Math.max(0, ...f[4].map((s) => chain[s] || 0)); SND.clack(clamp((f[0] - V.size / 2) / V.size * 2, -1, 1), c, slowAt(f[2])); }
    }
    for (const [x, y, t, o, cmb] of T.rings) {
      const k = `${x},${y}`; if (t > tp || rung.has(k)) continue;
      rung.add(k);
      if (!fresh(t)) continue;
      const tg = targetAt(x, y)?.[2], pan = clamp((x - V.size / 2) / V.size * 2, -1, 1);
      if (tg === 'bell') SND.bell(pan); else if (tg === 'gate') SND.gate(pan); else if (tg === 'ramp') SND.ramp(pan);
      else if (tg === 'pop') { SND.pop(pan); (gl || flat)?.shake?.(0.06); ctx.buzz?.(25); }
      else { SND.tower(pan); (gl || flat)?.shake?.(); ctx.buzz?.([30, 40, 60]); }
      const who = o.includes(V.me) ? V.me : o[0], kk = cmb?.[String(who)] || 1, gain = V.values[tg] + (T.combo || 0) * (kk - 1);
      floater(x, y, `${ICON[tg]} +${gain}${kk >= 2 ? ` 🔥${kk}` : ''}`, colorOf(who), BIG.has(tg));
      if (tg === 'tower') pop(`${ICON[tg]} ${o.map(nameOf).join(' & ')} +${gain}`, '#ffd23f');
      else if (o.includes(V.me) && kk >= 2) { pop(`🔥 COMBO ×${kk}`, '#ff9a3c'); SND.combo(kk); }
      else if (tg === 'pop') pop('🎆 POP!', '#ff6ad5');
      else if (tg === 'gift') pop(`🎁 ${o.map(nameOf).join(' & ')} +${gain}`, '#ffd23f');
      const air = (T.airs || []).find((q) => q[0] === x && q[1] === y);
      if (air) setTimeout(() => floater(x, y + 0.6, `⤴ AIR +${V.rules?.air ?? 10}`, colorOf(air[2][0]), true), 250);
    }
    // the live tally in the HUD
    const pts = tally(tp), key = JSON.stringify(pts);
    if (key !== tickKey) {
      tickKey = key;
      const r = $('dmReach'); r.style.color = '';
      r.innerHTML = '';
      for (const i of V.seats.map((_, i) => i).sort((a, b) => (pts[b] || 0) - (pts[a] || 0))) {
        const b = ctx.el('b', '', `${nameOf(i)} ${pts[i] || 0}`); b.style.color = colorOf(i); b.style.marginRight = '8px'; r.append(b);
      }
      $('dmGoal').textContent = '';
    }
    if (tp > T.end + 0.3 && !said.has('end') && V.me != null) {
      said.add('end');
      if (tp - T.end < 1.5) pop(`💥 +${T.pts[String(V.me)] || 0}`, colorOf(V.me));
    }
  }

  function loop(now) {
    if (!$('dmStage')) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    if (!V) return;
    // #1572 a new table with another theme gets its own look: rebuild the 3D table once
    if (gl && V.themeKey && gl.themeKey && gl.themeKey !== V.themeKey) { gl.dispose(); gl = make3d($('dmStage')); }
    const dtl = lastLoop ? Math.min(250, now - lastLoop) : 16; lastLoop = now;
    if (replay) {
      // a saved topple plays through the same code with its own table swapped in
      const real = V, realPlay = playT, realName = ctx.player, R = replay;
      replay.t += dtl * speed;
      V = R.V; playT = R.t;
      ctx.player = (pid) => { const i = R.V.seats.indexOf(pid); return i >= 0 ? { name: R.names[i], color: R.colors[i] } : realName(pid); };
      try {
        topple(now);
        const sc = scene(now); (gl || flat)?.draw(now, sc);
        splitView(now);
      } finally { V = real; playT = realPlay; ctx.player = realName; }
      if (R.t / 1000 > (R.V.topple.realEnd ?? R.V.topple.end) + 2) {
        Object.assign(R.saved, {}); ({ played, rung, chain, said, tickKey } = R.saved); replay = null; tools(); splitKey = '';
      }
      return;
    }
    if (V.topple && !S?.paused) playT += dtl * (V.stage === 'topple' ? speed : 1);
    topple(now);
    splitView(now);
    badges();
    timerBar(now);
    const busyAnim = (V.topple && playT / 1000 < (V.topple.realEnd ?? V.topple.end) + 2) || now - lastDrop < 700 || !!sel;
    if (!busyAnim && now - lastDraw < 100) return;
    lastDraw = now;
    const sc = scene(now); sc.idle = !busyAnim;
    (gl || flat)?.draw(now, sc);
    if (V.stage === 'topple' && $('dmGoal').textContent !== watchTxt) $('dmGoal').textContent = watchTxt;
    // #826: keep the popover just above the selected square as the camera moves
    const pvEl = $('dmPv');
    if (!pvEl.hidden && sel) {
      const at = (gl || flat)?.toScreen?.(sel[0], sel[1]), st = $('dmStage');
      if (at) {
        const w = pvEl.offsetWidth || 120, h = pvEl.offsetHeight || 44;
        let x = at[0] - w / 2, y = at[1] - h - 34;
        if (y < 70) y = at[1] + 30;
        pvEl.style.left = `${clamp(x, 4, st.clientWidth - w - 4)}px`; pvEl.style.top = `${clamp(y, 4, st.clientHeight - h - 4)}px`;
      }
    }
  }

  // #2160.19 every run side by side while it falls: a little map per player with only their own path
  function splitView(now) {
    const box = $('dmSplit'); if (!box) return;
    const T = V.topple, on = !!T && (V.stage === 'topple' || replay) && playT / 1000 < (T.realEnd ?? T.end) + 2;
    const key = on ? `${V.table}:${V.seats.length}` : '';
    if (key !== splitKey) {
      splitKey = key; box.innerHTML = '';
      if (on) { box.append(ctx.el('h3', '', '🎞 Every run')); V.seats.forEach((_, i) => { const c = document.createElement('canvas'); c.width = 84; c.height = 84; c.title = nameOf(i); const w = ctx.el('div', 'dm-mini'); w.append(c, ctx.el('small', '', nameOf(i))); w.lastChild.style.color = colorOf(i); box.append(w); }); }
    }
    if (!on) return;
    const tp = simNow(now), N = V.size, k = 84 / N;
    [...box.querySelectorAll('canvas')].forEach((c, i) => {
      const g = c.getContext('2d'); if (!g) return;
      g.fillStyle = '#1f5a3e'; g.fillRect(0, 0, 84, 84);
      g.fillStyle = '#ffffff55'; for (const [x, y] of V.targets) g.fillRect(x * k + k * 0.3, (N - 1 - y) * k + k * 0.3, k * 0.4, k * 0.4);
      g.fillStyle = colorOf(i);
      for (const [x, y, t, , o] of T.falls) if (t <= tp && o.includes(i)) g.fillRect(x * k + 0.5, (N - 1 - y) * k + 0.5, k - 1, k - 1);
      g.fillStyle = '#ffd23f';
      for (const [x, y, t, o] of T.rings) if (t <= tp && o.includes(i)) { g.beginPath(); g.arc((x + 0.5) * k, (N - 0.5 - y) * k, k * 0.45, 0, 7); g.fill(); }
    });
  }
  // #2160.7 the ①②③ order on the targets, #2160.15 ⚔ markers where runs meet
  function badges() {
    const box = $('dmSeq'); if (!box) return;
    const R3 = gl || flat, on = V.stage === 'build' && S?.phase === 'playing' && !!R3?.toScreen;
    const want = on ? [...(V.seq || []).map(([x, y], i) => ({ x, y, t: SEQ[i], cls: 'seq' })), ...(V.contested || []).slice(0, 8).map(([x, y, o]) => ({ x, y, t: '⚔', cls: 'vs', o }))] : [];
    while (box.children.length > want.length) box.lastChild.remove();
    while (box.children.length < want.length) box.append(ctx.el('span'));
    want.forEach((b, i) => {
      const el = box.children[i], at = R3.toScreen(b.x, b.y);
      if (!at) { el.hidden = true; return; }
      el.hidden = false; el.className = `dm-badge ${b.cls}`; if (el.textContent !== b.t) el.textContent = b.t;
      if (b.o) el.style.background = `conic-gradient(${b.o.map((s, j) => `${colorOf(s)} ${(j / b.o.length * 100).toFixed(0)}% ${((j + 1) / b.o.length * 100).toFixed(0)}%`).join(', ')})`;
      el.style.transform = `translate(${at[0].toFixed(0)}px, ${(at[1] - (b.cls === 'seq' ? 26 : 0)).toFixed(0)}px) translate(-50%, -50%)`;
    });
  }

  // #829: the turn clock as a bar across the top of the table, with ticks in my last five seconds
  function timerBar(now) {
    const el = $('dmTimer');
    const on = V.stage === 'build' && S?.phase === 'playing' && S.timeLeft != null && V.timer > 0;
    if (el.hidden === on) el.hidden = !on;
    if (!on) return;
    const left = Math.max(0, S.timeLeft - (S.paused ? 0 : (now - renderedAt) / 1000)), frac = clamp(left / V.timer, 0, 1);
    const bar = el.firstElementChild;
    bar.style.width = `${(frac * 100).toFixed(1)}%`;
    bar.style.background = frac < 0.25 ? '#ff5a4a' : frac < 0.5 ? '#ffd23f' : (V.cur != null ? colorOf(V.cur) : '#fff');
    el.classList.toggle('dm-hurry', left < 5.5);
    const sec = Math.ceil(left);
    if (myTurn() && left < 5.5 && left > 0 && sec !== lastTickS) { lastTickS = sec; SND.ready(); ctx.buzz?.(8); }
  }

  // ---------- three.js: square (x, y) sits at world (x - mid, 0, mid - y); +y on the table runs away from you
  // #1572 each table theme has its own wood, sky and light (the table's theme key comes from the server)
  const THEME_LOOK = {
    classic: { wood: '#6a4024', hemi: [0xfff1dd, 0x3a2a1a, 0.6], key: 0xfff0d8, sky: { top: 0x2a1c14, horizon: 0x4a3426, bottom: 0x1a120c } },
    fireworks: { wood: '#3e2618', hemi: [0x9fb0ff, 0x1a1830, 0.5], key: 0xd8e0ff, sky: { top: 0x070a24, horizon: 0x1d2350, bottom: 0x05060f } },
    skate: { wood: '#7a6650', hemi: [0xe8f0ff, 0x2c3a44, 0.65], key: 0xf2f6ff, sky: { top: 0x1b2a36, horizon: 0x3a5260, bottom: 0x0e161d } },
    temple: { wood: '#8c5c32', hemi: [0xffe2b0, 0x4a2c14, 0.6], key: 0xffd9a0, sky: { top: 0x3b2412, horizon: 0x8a5a2e, bottom: 0x221208 } },
  };
  function make3d(stage) {
    const T = window.THREE;
    const look = THEME_LOOK[V.themeKey] || THEME_LOOK.classic;
    const renderer = GL3.renderer({}, { onLost: () => GL3.revive(stage, { build: () => { gl?.dispose(); gl = null; return (gl = make3d(stage)); }, flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }) });
    if (!renderer) return null;
    const canvas = renderer.domElement;
    stage.prepend(canvas);
    const scene3 = new T.Scene();
    const camera = new T.PerspectiveCamera(42, 1, 0.1, 200);
    const stg = GL3.stage(renderer, scene3, {
      exposure: 1.05, hemi: look.hemi, env: true,
      key: { color: look.key, i: 1.3, pos: [-5, 14, 7], area: 12, near: 2, far: 40, map: 2048 },
      sky: { ...look.sky, radius: 90, band: 0.1 },
    });
    const low = stg.low;
    const tex = (w, h, paint) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); if (g) paint(g, w, h);
      const t = new T.CanvasTexture(c); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4); return t;
    };
    const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
    let N = V.size, mid = (N - 1) / 2;
    const W = (x, y, h = 0) => new T.Vector3(x - mid, h, mid - y);
    // the table: a wooden top with a felt playing area marked in squares
    const woodTex = tex(512, 512, (g, w, h) => { g.fillStyle = look.wood; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.strokeStyle = `rgba(${Math.random() < 0.5 ? '40,20,8' : '140,90,50'},${0.15 + Math.random() * 0.2})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + Math.random() * 20 - 10, 2 * w / 3, y + Math.random() * 20 - 10, w, y + Math.random() * 10 - 5); g.stroke(); } });
    woodTex.colorSpace = T.SRGBColorSpace;
    woodTex.wrapS = woodTex.wrapT = T.RepeatWrapping; woodTex.repeat.set(3, 3);
    const top = new T.Mesh(new T.BoxGeometry(N + 4, 0.4, N + 4), std(0xffffff, { map: woodTex, roughness: 0.45 }));
    top.position.y = -0.2; top.receiveShadow = true; scene3.add(top);
    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() || 4;
    // #151: the felt was a 512 texture stretched over a ~900 device-px board: soft grid lines
    const FT = low ? 1024 : 2048;
    const feltTex = tex(FT, FT, (g, w) => {
      const baize = g.createRadialGradient(w / 2, w / 2, w * 0.08, w / 2, w / 2, w * 0.7);
      baize.addColorStop(0, '#326858');
      baize.addColorStop(1, '#193e37');
      g.fillStyle = baize;
      g.fillRect(0, 0, w, w);
      const cell = w / N;
      g.fillStyle = '#0d302529';
      for (let y = 0; y < N; y++) {
        for (let x = y % 2; x < N; x += 2) g.fillRect(x * cell, y * cell, cell, cell);
      }
      g.strokeStyle = '#d7e8c946';
      g.lineWidth = Math.max(1, w / 512);
      g.beginPath();
      for (let k = 1; k < N; k++) {
        g.moveTo(k * cell, 0); g.lineTo(k * cell, w);
        g.moveTo(0, k * cell); g.lineTo(w, k * cell);
      }
      g.stroke();
      g.fillStyle = '#e9f1c515';
      for (let k = 0; k < 3200; k++) {
        g.fillRect(((k * 97.37) % 512) * w / 512, ((k * 53.81) % 512) * w / 512, w / 512, w / 512);
      }
    });
    feltTex.anisotropy = maxAniso;
    feltTex.colorSpace = T.SRGBColorSpace;
    const felt = new T.Mesh(new T.PlaneGeometry(N, N), std(0xffffff, { map: feltTex, roughness: 0.95 }));
    felt.rotation.x = -Math.PI / 2; felt.position.y = 0.002; felt.receiveShadow = true; scene3.add(felt);
    // Brass inlay frames the playing grid without covering the outer cells.
    const frame = new T.Shape();
    const outer = N / 2 + 0.14, inner = N / 2;
    frame.moveTo(-outer, -outer); frame.lineTo(outer, -outer);
    frame.lineTo(outer, outer); frame.lineTo(-outer, outer); frame.closePath();
    const opening = new T.Path();
    opening.moveTo(-inner, -inner); opening.lineTo(-inner, inner);
    opening.lineTo(inner, inner); opening.lineTo(inner, -inner); opening.closePath();
    frame.holes.push(opening);
    const inlay = new T.Mesh(new T.ShapeGeometry(frame), std(0xcaa165, { metalness: 0.34, roughness: 0.45 }));
    inlay.rotation.x = -Math.PI / 2;
    inlay.position.y = 0.003;
    inlay.receiveShadow = true;
    scene3.add(inlay);
    // reach tiles: a soft glow on the squares each run reaches now
    const tileGeo = new T.PlaneGeometry(0.92, 0.92), tiles = [];
    const tile = (k) => { if (tiles[k]) return tiles[k]; const m = new T.Mesh(tileGeo, new T.MeshBasicMaterial({ transparent: true, opacity: 0.32, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene3.add(m); return (tiles[k] = m); };
    // #823: a square two runs share is striped in both (or all) their colours
    const stripes = new Map();
    const stripeTex = (cols) => {
      const key = cols.join('|'); if (stripes.has(key)) return stripes.get(key);
      const t = tex(64, 64, (g, w) => { const band = w / 4; for (let k = -8; k < 8; k++) { g.fillStyle = cols[((k % cols.length) + cols.length) % cols.length]; g.beginPath(); g.moveTo(k * band, 0); g.lineTo(k * band + band, 0); g.lineTo(k * band + band + w, w); g.lineTo(k * band + w, w); g.closePath(); g.fill(); } });
      t.colorSpace = T.SRGBColorSpace; stripes.set(key, t); return t;
    };
    const setTileLook = (m, cols) => {
      const map = cols.length > 1 ? stripeTex(cols) : null;
      if (m.material.map !== map) { m.material.map = map; m.material.needsUpdate = true; }
      m.material.color.set(map ? 0xffffff : cols[0]);
    };

    // dominoes: white with a band of the placer's colour; a pivot on the front bottom edge so they tip over it
    const DW = 0.62, DT = 0.15, DH = 0.98;
    const domGeo = new T.BoxGeometry(DT, DH, DW), bandGeo = new T.BoxGeometry(DT + 0.004, 0.12, DW + 0.004), pipGeo = new T.CircleGeometry(0.045, 10);
    const ivory = std(0xf4efe4, { roughness: 0.35 }), pipMat = std(0x1a1a1a, { roughness: 0.5 });
    // #824: geometry and materials every piece shares stay; anything a piece or target made for itself is freed
    // when it leaves the table (a band's colour is shared through bandMats)
    const keep = new Set([domGeo, bandGeo, pipGeo, ivory, pipMat]), bandMats = new Map();
    const bandMat = (c) => { if (!bandMats.has(c)) { const m = std(c, { roughness: 0.4 }); bandMats.set(c, m); keep.add(m); } return bandMats.get(c); };
    const yellow = std(0xffd23f, { roughness: 0.4 }), black = std(0x111111, { roughness: 0.5 });
    // #1576: one material each for the block, slow band and shell, shared by every domino (not one per domino)
    const blockMat = std(0x8a5a32, { roughness: 0.7 }), slowMat = std(0x3aa860, { roughness: 0.5 }), shellMat = std(0xb07a3a, { roughness: 0.5 });
    keep.add(blockMat); keep.add(slowMat); keep.add(shellMat);
    const splitGeo = new T.BoxGeometry(DT * 0.9, 0.34, 0.08), flagGeo = new T.PlaneGeometry(0.32, 0.2), mastGeo = new T.CylinderGeometry(0.014, 0.014, 0.44, 5);
    const flagMat = new T.MeshBasicMaterial({ color: 0x111111, side: T.DoubleSide }), skullMat = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), skullGeo = new T.CircleGeometry(0.05, 10), mastMat = std(0x3a2a1a);
    [yellow, black, splitGeo, flagGeo, mastGeo, flagMat, skullMat, skullGeo, mastMat].forEach((o) => keep.add(o));
    const drop = (g) => {
      scene3.remove(g);
      g.traverse((m) => {
        if (m.geometry && !keep.has(m.geometry)) m.geometry.dispose();
        for (const mat of [].concat(m.material || [])) if (!keep.has(mat)) { if (mat.map && !keep.has(mat.map)) mat.map.dispose(); mat.dispose(); }
      });
    };
    const doms = new Map();
    function domFor(x, y, kindD, by, isStarter) {
      const k = `${x},${y}`;
      let d = doms.get(k);
      if (d && d.kind === kindD) return d;
      if (d) drop(d.g);
      const g = new T.Group(), pivot = new T.Group(); g.add(pivot);
      let body;
      if (kindD === 'block') {
        body = new T.Mesh(new T.BoxGeometry(0.7, 0.5, 0.7), blockMat); body.position.set(0, 0.25, 0); body.castShadow = true; pivot.add(body);
      } else {
        body = new T.Mesh(domGeo, ivory); body.position.set(-DT / 2, DH / 2, 0); body.castShadow = true; body.receiveShadow = !low; pivot.add(body);
        const band = new T.Mesh(bandGeo, bandMat(colorOf(by))); band.position.set(-DT / 2, isStarter ? DH * 0.5 : DH * 0.82, 0); pivot.add(band);
        if (isStarter) { const band2 = band.clone(); band2.position.y = DH * 0.2; pivot.add(band2); const band3 = band.clone(); band3.position.y = DH * 0.8; pivot.add(band3); }
        if (!low) for (const side of [1, -1]) for (const [py, pz] of [[0.25, 0], [0.65, -0.14], [0.65, 0.14]]) { const p = new T.Mesh(pipGeo, pipMat); p.position.set(side > 0 ? 0.002 : -DT - 0.002, DH * py, pz); p.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2; pivot.add(p); }
        // #820: a split wears a wide yellow Y on top and two yellow bands; a pirate two black bands and a big flag
        if (kindD === 'split') {
          for (const sz of [1, -1]) { const arm = new T.Mesh(splitGeo, yellow); arm.position.set(-DT / 2, DH + 0.12, sz * 0.13); arm.rotation.x = sz * 0.75; arm.castShadow = true; pivot.add(arm); }
          for (const hy of [0.32, 0.6]) { const b = new T.Mesh(bandGeo, yellow); b.position.set(-DT / 2, DH * hy, 0); pivot.add(b); }
        }
        if (kindD === 'slow') {
          // 🐌 a green band and a little shell on top
          const b = new T.Mesh(bandGeo, slowMat); b.position.set(-DT / 2, DH * 0.45, 0); pivot.add(b);
          const shell = new T.Mesh(new T.SphereGeometry(0.09, 12, 8), shellMat); shell.position.set(-DT / 2, DH + 0.06, 0); shell.scale.set(0.8, 1, 1.2); pivot.add(shell);
        }
        if (kindD === 'pirate') {
          for (const hy of [0.32, 0.6]) { const sash = new T.Mesh(bandGeo, black); sash.position.set(-DT / 2, DH * hy, 0); pivot.add(sash); }
          const mast = new T.Mesh(mastGeo, mastMat); mast.position.set(-DT / 2, DH + 0.22, 0); pivot.add(mast);
          const flagP = new T.Mesh(flagGeo, flagMat); flagP.position.set(-DT / 2, DH + 0.34, 0.16); flagP.rotation.y = Math.PI / 2; pivot.add(flagP);
          for (const sx of [1, -1]) { const skull = new T.Mesh(skullGeo, skullMat); skull.position.set(-DT / 2 + sx * 0.003, DH + 0.35, 0.16); skull.rotation.y = sx * Math.PI / 2; pivot.add(skull); }
        }
      }
      scene3.add(g);
      d = { g, pivot, kind: kindD };
      doms.set(k, d);
      return d;
    }
    // targets: a brass bell on a stand, a red gate (torii-like arch, along its axis), the cup tower
    const brass = std(0xd8a838, { metalness: 0.85, roughness: 0.3 }), redBase = std(0xc0392b, { roughness: 0.5 }), cupMat = std(0xf4f4f4, { roughness: 0.4 });
    brass.side = T.DoubleSide;
    // #822: green chevrons at a gate's or ramp's two mouths (the way in), red bars along its blocked sides
    const chev = new T.Shape(); chev.moveTo(0.13, 0); chev.lineTo(-0.05, 0.13); chev.lineTo(-0.01, 0); chev.lineTo(-0.05, -0.13); chev.closePath();
    const chevGeo = new T.ShapeGeometry(chev), barGeo = new T.PlaneGeometry(0.62, 0.07);
    const okMat = new T.MeshBasicMaterial({ color: 0x6cff8a, transparent: true, opacity: 0.85, depthWrite: false }), noMat = new T.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.75, depthWrite: false });
    [brass, redBase, cupMat, chevGeo, barGeo, okMat, noMat].forEach((o) => keep.add(o));
    const telegraph = (g, ax) => {
      const tg = new T.Group(); tg.rotation.y = ax * Math.PI / 4; tg.position.y = 0.009; g.add(tg);
      for (const sx of [1, -1]) {
        const c = new T.Mesh(chevGeo, okMat); c.rotation.set(-Math.PI / 2, 0, sx > 0 ? Math.PI : 0); c.position.x = sx * 0.4; tg.add(c);
        const b = new T.Mesh(barGeo, noMat); b.rotation.x = -Math.PI / 2; b.position.z = sx * 0.43; tg.add(b);
      }
    };
    const tgs = new Map();
    function targetFor(x, y, kindT, ax) {
      const k = `${x},${y}`; if (tgs.has(k)) return tgs.get(k);
      const g = new T.Group(); g.position.copy(W(x, y)); const parts = [];
      if (kindT === 'bell') {
        const post = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.9, 6), std(0x5a3a22)); post.position.y = 0.45; g.add(post);
        const arm = new T.Mesh(new T.BoxGeometry(0.4, 0.04, 0.04), std(0x5a3a22)); arm.position.set(0.15, 0.88, 0); g.add(arm);
        const swing = new T.Group(); swing.position.set(0.3, 0.86, 0); g.add(swing);
        const bell = new T.Mesh(new T.CylinderGeometry(0.06, 0.17, 0.26, 16, 1, true), brass); bell.position.y = -0.15; bell.castShadow = true; swing.add(bell);
        const knob = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), brass); knob.position.y = -0.02; swing.add(knob);
        parts.push(swing);
      } else if (kindT === 'gate') {
        const ga = new T.Group(); ga.rotation.y = ax * Math.PI / 4 + Math.PI / 2; g.add(ga);
        const red = redBase.clone();       // each gate glows on its own when its run swings it
        for (const z of [-0.36, 0.36]) { const p = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 0.9, 8), red); p.position.set(0, 0.45, z); p.castShadow = true; ga.add(p); }
        const beam = new T.Mesh(new T.BoxGeometry(0.1, 0.08, 1.0), red); beam.position.y = 0.92; ga.add(beam);
        const beam2 = new T.Mesh(new T.BoxGeometry(0.08, 0.05, 0.8), std(0x2a1a1a)); beam2.position.y = 0.78; ga.add(beam2);
        parts.push(ga);
        // an arrow on the felt along the gate's line
        const arr = new T.Mesh(new T.PlaneGeometry(0.9, 0.12), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.45 })); arr.rotation.set(-Math.PI / 2, 0, ax * Math.PI / 4); arr.position.y = 0.006; g.add(arr);
        telegraph(g, ax);
      } else if (kindT === 'ramp') {
        // a little wooden hump along its line: the run leaps the square after it
        const ra = new T.Group(); ra.rotation.y = ax * Math.PI / 4; g.add(ra);
        const rmat = std(0xc89a5a, { roughness: 0.55 });
        for (const sx of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.5, 0.05, 0.6), rmat); b.position.set(sx * 0.2, 0.08, 0); b.rotation.z = -sx * 0.32; b.castShadow = true; ra.add(b); }
        const stripe = new T.Mesh(new T.PlaneGeometry(0.9, 0.1), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.45 })); stripe.rotation.x = -Math.PI / 2; stripe.position.y = 0.006; ra.add(stripe);
        parts.push(ra); rmat.emissive = new T.Color(0); ra.userData.mat = rmat;
        telegraph(g, ax);
      } else if (kindT === 'pop') {
        // a firework popper: a striped tube with a fuse; it bursts into sparks
        const tube = new T.Group(); g.add(tube);
        const body = new T.Mesh(new T.CylinderGeometry(0.17, 0.19, 0.42, 14), std(0xd63a6a, { roughness: 0.45 })); body.position.y = 0.21; body.castShadow = true; tube.add(body);
        const bandP = new T.Mesh(new T.CylinderGeometry(0.175, 0.175, 0.08, 14), std(0xffd23f, { roughness: 0.4 })); bandP.position.y = 0.3; tube.add(bandP);
        const capP = new T.Mesh(new T.ConeGeometry(0.18, 0.16, 14), std(0x3a6ad6, { roughness: 0.45 })); capP.position.y = 0.5; tube.add(capP);
        parts.push(tube);
        const sparkMat = [0xffd23f, 0xff6ad5, 0x6af0ff, 0xffffff].map((c) => new T.MeshBasicMaterial({ color: c }));
        for (let k = 0; k < (low ? 12 : 22); k++) {
          const sp = new T.Mesh(new T.SphereGeometry(0.04, 5, 4), sparkMat[k % 4]); sp.visible = false; g.add(sp); parts.push(sp);
          const a = Math.random() * Math.PI * 2, e = 0.4 + Math.random() * 1.0;
          sp.userData.v = new T.Vector3(Math.cos(a) * Math.cos(e) * 3, Math.sin(e) * 4, Math.sin(a) * Math.cos(e) * 3); sp.userData.spark = true;
        }
      } else if (kindT === 'switch') {
        // ⤵ a points lever on a base plate: an arrow showing where the first run is sent
        const base = new T.Mesh(new T.CylinderGeometry(0.36, 0.38, 0.06, 20), std(0x445566, { roughness: 0.5 })); base.position.y = 0.03; g.add(base);
        const arm = new T.Group(); arm.rotation.y = ax * Math.PI / 4; g.add(arm);
        const lever = new T.Mesh(new T.BoxGeometry(0.06, 0.4, 0.06), std(0xffd23f)); lever.position.set(0, 0.25, 0); lever.rotation.z = 0.4; arm.add(lever);
        const knob = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), std(0xff4a3a)); knob.position.set(-0.08, 0.44, 0); arm.add(knob);
        const turn = new T.Mesh(new T.RingGeometry(0.22, 0.3, 20, 1, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: 0x6cff8a, transparent: true, opacity: 0.7, side: T.DoubleSide, depthWrite: false }));
        turn.rotation.x = -Math.PI / 2; turn.position.y = 0.07; turn.rotation.z = (ax % 2 === 0 ? 0 : Math.PI / 2); arm.add(turn);
        parts.push(arm);
      } else if (kindT === 'bridge') {
        // 🌉 a little plank bridge: runs cross under and over it without meeting
        const wood = std(0x9a6a3a, { roughness: 0.6 });
        for (const z of [-0.18, 0, 0.18]) { const pl = new T.Mesh(new T.BoxGeometry(0.9, 0.04, 0.14), wood); pl.position.set(0, 0.22, z); pl.castShadow = true; g.add(pl); }
        for (const x of [-0.4, 0.4]) for (const z of [-0.25, 0.25]) { const leg = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.22, 6), wood); leg.position.set(x, 0.11, z); g.add(leg); }
        g.rotation.y = ax * Math.PI / 4;
      } else if (kindT === 'gift') {
        const box = new T.Mesh(new T.BoxGeometry(0.42, 0.36, 0.42), std(0xe84a8a, { roughness: 0.45 })); box.position.y = 0.18; box.castShadow = true; g.add(box);
        const rib1 = new T.Mesh(new T.BoxGeometry(0.44, 0.38, 0.08), std(0xffd23f, { roughness: 0.3 })); rib1.position.y = 0.18; g.add(rib1);
        const rib2 = rib1.clone(); rib2.rotation.y = Math.PI / 2; g.add(rib2);
        const bow = new T.Mesh(new T.TorusGeometry(0.08, 0.03, 6, 12), std(0xffd23f)); bow.position.y = 0.4; g.add(bow);
        parts.push(box, rib1, rib2, bow);
      } else {
        // a pyramid of cups
        let n = 0;
        for (let row = 0; row < 4; row++) for (let k = 0; k <= 3 - row; k++) {
          const c = new T.Mesh(new T.CylinderGeometry(0.1, 0.075, 0.2, 12), cupMat);
          c.position.set((k - (3 - row) / 2) * 0.22, 0.1 + row * 0.2, ((n++ % 2) - 0.5) * 0.04); c.castShadow = true; g.add(c); parts.push(c);
          c.userData.home = c.position.clone(); c.userData.v = new T.Vector3((Math.random() - 0.5) * 2.4, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 2.4);
        }
        const flag = new T.Mesh(new T.PlaneGeometry(0.3, 0.18), new T.MeshBasicMaterial({ color: 0xffd23f, side: T.DoubleSide })); flag.position.set(0.15, 1.15, 0); g.add(flag);
        const stick = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.4, 4), std(0x333333)); stick.position.y = 1.0; g.add(stick);
        parts.push(flag, stick);
      }
      scene3.add(g);
      const t = { g, parts, kind: kindT };
      tgs.set(k, t); return t;
    }
    // #152: pulsing rings on the squares that carry my run on, and an arrow by my own starter showing its fall
    const tapGeo = new T.RingGeometry(0.28, 0.44, 32), taps3 = [];
    const tapMesh = (k) => { if (taps3[k]) return taps3[k]; const m = new T.Mesh(tapGeo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene3.add(m); return (taps3[k] = m); };
    const arrowShape = new T.Shape(); arrowShape.moveTo(0, 0.5); arrowShape.lineTo(0.32, 0.12); arrowShape.lineTo(0.12, 0.12); arrowShape.lineTo(0.12, -0.4); arrowShape.lineTo(-0.12, -0.4); arrowShape.lineTo(-0.12, 0.12); arrowShape.lineTo(-0.32, 0.12); arrowShape.closePath();
    // #821: every starter gets its arrow in its owner's colour (mine pulses, rivals' stay steady)
    const arrowGeo = new T.ShapeGeometry(arrowShape), arrows = [];
    const arrowAt = (k) => {
      if (arrows[k]) return arrows[k];
      const m = new T.Mesh(arrowGeo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2;
      const h = new T.Group(); h.add(m); scene3.add(h); return (arrows[k] = { h, m });
    };
    // the ghost of the domino you're about to place
    const ghostMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
    const ghost = new T.Group(); const ghostBody = new T.Mesh(domGeo, ghostMat); ghostBody.position.set(0, DH / 2, 0); ghost.add(ghostBody);
    const ghostArrow = new T.Mesh(new T.ConeGeometry(0.1, 0.3, 8), ghostMat); ghostArrow.rotation.z = -Math.PI / 2; ghostArrow.position.set(0.4, 0.05, 0); ghost.add(ghostArrow);
    const ghostArrow2 = ghostArrow.clone(); ghostArrow2.rotation.z = Math.PI / 2; ghostArrow2.position.x = -0.4; ghost.add(ghostArrow2);
    // #1559 a Split domino's ghost forks 45° either side of its front (the two paths it really takes)
    const splitArrows = [-1, 1].map((sg) => { const grp = new T.Group(), c = new T.Mesh(new T.ConeGeometry(0.1, 0.3, 8), ghostMat); c.rotation.z = -Math.PI / 2; c.position.set(0.4, 0.05, 0); grp.add(c); grp.rotation.y = sg * Math.PI / 4; grp.visible = false; ghost.add(grp); return grp; });
    const selRing = new T.Mesh(new T.RingGeometry(0.42, 0.5, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })); selRing.rotation.x = -Math.PI / 2; selRing.position.y = 0.01;
    ghost.add(selRing); ghost.visible = false; scene3.add(ghost);
    // the last few dominoes stood up: a soft square outline so you see what the last player did
    const recGeo = new T.RingGeometry(0.46, 0.52, 4, 1, Math.PI / 4), recs = [];
    const recMesh = (k) => { if (recs[k]) return recs[k]; const m = new T.Mesh(recGeo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene3.add(m); return (recs[k] = m); };
    const cam = { x: 0, z: 0, span: 0 };

    function resize() {
      const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    resize();
    let lastT = 0, built = '';
    const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();

    function draw(now, sc) {
      const dt = Math.min(0.1, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
      const V2 = sc.V;
      if (V2.size !== N) { N = V2.size; mid = (N - 1) / 2; }
      // a new table: clear the old pieces and targets
      const key = `${V2.table}:${JSON.stringify(V2.targets)}`;
      if (key !== built) { built = key; for (const d of doms.values()) drop(d.g); doms.clear(); for (const t of tgs.values()) drop(t.g); tgs.clear(); }
      const live = new Set();
      const stand = (x, y, ax, kindD, by, isStarter, d0) => {
        const k = `${x},${y}`; live.add(k);
        const d = domFor(x, y, kindD, by, isStarter);
        const f = sc.fall?.get(k);
        const dir = f ? f.d : d0 ?? ax;
        d.g.position.copy(W(x, y)); d.g.rotation.y = dir * Math.PI / 4;
        // #1571 a domino a ramp throws (two squares past it) rises in a leap arc as it falls, not a flat tip
        if (f && sc.air?.has(k)) d.g.position.y = Math.sin(Math.PI * Math.min(1, f.u)) * 0.3;
        d.pivot.position.x = kindD === 'block' ? 0 : DT / 2;
        const u = f ? f.u : 0, ease = u * u * (3 - 2 * u);
        d.pivot.rotation.z = kindD === 'block' ? 0 : -ease * (dir % 2 ? 1.25 : 1.2);
        // #831: a freshly stood domino drops in with a little bounce
        const at = sc.drops?.get(k), a = at ? (now - at) / 450 : 1;
        if (a < 1) { const b = a < 0.6 ? 1 - (a / 0.6) ** 2 : Math.abs(Math.sin((a - 0.6) / 0.4 * Math.PI)) * 0.12 * (1 - a); d.g.position.y = b * 1.4; }
      };
      for (const [x, y, d, s] of V2.starters) stand(x, y, d % 4, 'domino', s, true, d);
      for (const [x, y, ax, kindD, by] of V2.pieces) stand(x, y, ax, kindD, by, false);
      for (const [k, d] of doms) if (!live.has(k)) { drop(d.g); doms.delete(k); }
      for (const [x, y, kindT, ax] of V2.targets) {
        const t = targetFor(x, y, kindT, ax), r = sc.ring?.get(`${x},${y}`), u = r ? r.u : 0;
        if (kindT === 'bell') t.parts[0].rotation.z = r && u < 1 ? Math.sin(u * 30) * 0.6 * (1 - u) : r ? 0 : 0;
        else if (kindT === 'gate') t.parts[0].children.forEach((m) => { m.material.emissive?.set(r && u > 0 ? 0x553300 : 0x000000); });
        else if (kindT === 'ramp') t.parts[0].userData.mat.emissive.set(r && u > 0 && u < 1 ? 0x664400 : 0x000000);
        else if (kindT === 'switch') t.parts[0].children[0].rotation.z = r && u > 0 ? -0.4 : 0.4;
        else if (kindT === 'bridge') { /* nothing moves */ }
        else if (kindT === 'gift') { const s = r && sc.tp >= r.t ? Math.min(1, sc.tp - r.t) : 0; t.parts[3].position.y = 0.4 + s * 1.2; t.parts[0].scale.setScalar(1 + 0.2 * Math.sin(now / 300) * (s ? 0 : 0.3)); }
        else if (kindT === 'pop') {
          const s = r && sc.tp >= r.t ? sc.tp - r.t : -1;
          t.parts[0].visible = s < 0;
          for (const sp of t.parts) if (sp.userData.spark) {
            sp.visible = s >= 0 && s < 1.4;
            if (sp.visible) { const v = sp.userData.v; sp.position.set(v.x * s, Math.max(0.04, 0.4 + v.y * s - 4.9 * s * s), v.z * s); sp.scale.setScalar(1.4 - s); }
          }
        }
        else t.parts.forEach((c) => { if (!c.userData.home) { c.visible = !r || u <= 0; return; } if (r && sc.tp >= r.t) { const s = Math.min(1.5, sc.tp - r.t); c.position.copy(c.userData.home).addScaledVector(c.userData.v, s); c.position.y = Math.max(0.05, c.userData.home.y + c.userData.v.y * s - 4.9 * s * s); c.rotation.set(s * 6, 0, s * 4);  /* #1570 the floor is the felt now (was 0.1, a hover) */ } else { c.position.copy(c.userData.home); c.rotation.set(0, 0, 0); } });
      }
      // reach tiles (build) or the toppled path tinted by owner (topple)
      let n = 0;
      if (sc.owner.size) for (const [k, owners] of sc.owner) {
        const [x, y] = k.split(',').map(Number), m = tile(n++);
        m.position.copy(W(x, y, 0.004)); setTileLook(m, owners.map(sc.colorOf)); m.material.opacity = owners.includes(V2.me) ? 0.42 : owners.length > 1 ? 0.32 : 0.2; m.visible = true;
      }
      // #819: the squares the selected domino would add to my run, pulsing
      for (const [x, y] of sc.pvCells) { const m = tile(n++); m.position.copy(W(x, y, 0.005)); setTileLook(m, [sc.myColor]); m.material.opacity = 0.3 + 0.25 * Math.sin(now / 180); m.visible = true; }
      for (let k = n; k < tiles.length; k++) tiles[k].visible = false;
      // tap targets (my turn) and my starter's arrow (whole build stage)
      sc.recent.forEach(([x, y, by], k) => { const m = recMesh(k); m.visible = true; m.position.copy(W(x, y, 0.007)); m.material.color.set(sc.colorOf(by)); m.material.opacity = 0.5 + 0.3 * Math.sin(now / 400); });
      for (let k = sc.recent.length; k < recs.length; k++) recs[k].visible = false;
      sc.taps.forEach(([x, y, , c], k) => { const m = tapMesh(k); m.visible = true; m.position.copy(W(x, y, 0.008)); m.material.color.set(c || sc.myColor); const p = 0.5 + 0.5 * Math.sin(now / 260 + k); m.material.opacity = 0.45 + 0.45 * p; m.scale.setScalar(0.9 + 0.18 * p); });
      for (let k = sc.taps.length; k < taps3.length; k++) taps3[k].visible = false;
      const showArrows = V2.stage === 'build';
      V2.starters.forEach(([sx, sy, sd, so], k) => {
        const A = arrowAt(k); A.h.visible = showArrows; if (!showArrows) return;
        const mine = so === V2.me;
        A.h.position.copy(W(sx + DIRS[sd][0] * 0.62, sy + DIRS[sd][1] * 0.62, 0.012));
        A.h.rotation.y = sd * Math.PI / 4 - Math.PI / 2;
        A.m.material.color.set(sc.colorOf(so)); A.m.material.opacity = mine ? 0.55 + 0.3 * Math.sin(now / 300) : 0.5;
        A.m.scale.setScalar(mine ? 0.9 : 0.72);
      });
      for (let k = V2.starters.length; k < arrows.length; k++) arrows[k].h.visible = false;
      // the ghost
      const gh = sc.ghost;
      ghost.visible = !!gh;
      if (gh) {
        ghost.position.copy(W(gh.x, gh.y)); ghost.rotation.y = gh.axis * Math.PI / 4;
        ghostBody.visible = gh.kind !== 'block'; const forked = gh.kind === 'split';
        ghostArrow.visible = ghostArrow2.visible = gh.kind !== 'block' && !forked; splitArrows.forEach((a) => { a.visible = forked; });
        ghostMat.color.set(gh.kind === 'pirate' ? 0x333333 : sc.myColor); ghostMat.opacity = 0.45 + 0.15 * Math.sin(now / 200);
      }
      // the camera: the whole table, tilted toward you; it fits a narrow phone. #175: in a topple it follows the
      // action (sc.focus) and eases back out to the whole table after
      const fov = 42, f = sc.focus;
      const tx = f ? clamp(f.x - mid, -mid, mid) : 0, tz = f ? clamp(mid - f.y, -mid, mid) : 0, tspan = f ? Math.min(f.span, N + 1) : N + 1;
      if (!cam.span) Object.assign(cam, { x: tx, z: tz, span: tspan });
      const kk = 1 - Math.exp(-dt * (f ? 3 : 2));
      cam.x += (tx - cam.x) * kk; cam.z += (tz - cam.z) * kk; cam.span += (tspan - cam.span) * kk;
      // #818: the player's own turn / tilt / zoom / pan on top of that
      const U = sc.view || VIEW0;
      const dist = cam.span / 2 / Math.tan(fov * Math.PI / 360) / Math.min(1, camera.aspect * 1.1) * 1.2 * 1.005 * U.zoom;
      const pitch = clamp(1.027 + U.pitch, 0.42, 1.48), sy = Math.sin(U.yaw), cy = Math.cos(U.yaw), off = 0.6 * cam.span / (N + 1);
      const lx = cam.x + U.px + sy * off, lz = cam.z + U.pz + cy * off;
      camera.position.set(lx + sy * Math.cos(pitch) * dist, Math.sin(pitch) * dist, lz + cy * Math.cos(pitch) * dist);
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
      GL3.tickShake(camera, dt);
      camera.lookAt(lx, 0, lz);
      stg.follow(camera);
      // #151: idle redraws (~10 fps on purpose) must not count as a slow phone, or GL3 drops the resolution
      if (sc.idle && renderer.renderStill) renderer.renderStill(scene3, camera); else renderer.render(scene3, camera);
    }

    return {
      draw, resize, themeKey: V.themeKey,
      shake(a = 0.12) { GL3.shake(camera, a); },
      toScreen(x, y) {
        const v = W(x, y, 0.9).project(camera), r = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        if (v.z > 1) return null;
        return [(v.x + 1) / 2 * r.width + r.left - sr.left, (1 - v.y) / 2 * r.height + r.top - sr.top];
      },
      pick(cx, cy, occupied) {
        const r = canvas.getBoundingClientRect();
        ray.setFromCamera({ x: ((cx - r.left) / r.width) * 2 - 1, y: -((cy - r.top) / r.height) * 2 + 1 }, camera);
        const cellAt = (h) => { plane.constant = -h; if (!ray.ray.intersectPlane(plane, hit)) return null; return [Math.round(hit.x + mid), Math.round(mid - hit.z)]; };
        // #1561 a tap on a standing domino's face lands on its own cell: the ray is also tried at the domino's height
        const up = cellAt(0.8);
        if (up && occupied?.(up[0], up[1])) return up;
        return cellAt(0);
      },
      dispose() {
        stg.dispose();
        scene3.traverse((m) => { m.geometry?.dispose(); for (const mat of [].concat(m.material || [])) { mat.map?.dispose(); mat.dispose(); } });
        for (const o of keep) o.dispose?.();
        for (const t of stripes.values()) t.dispose();
        renderer.dispose(); canvas.remove();
      },
    };
  }

  // ---------- flat fallback: the table from above
  function make2d(stage) {
    const canvas = document.createElement('canvas');
    stage.prepend(canvas);
    const g = canvas.getContext('2d');
    if (!g) { canvas.remove(); stage.prepend(Object.assign(document.createElement('p'), { className: 'hint', textContent: 'This browser cannot draw the table.' })); return { draw() {}, resize() {}, dispose() {} }; }
    let w = 1, h = 1, k = 1, ox = 0, oy = 0;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = stage.clientWidth || 1; h = stage.clientHeight || 1;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    const X = (x) => ox + (x + 0.5) * k, Y = (y) => oy + (V.size - y - 0.5) * k;
    function draw(now, sc) {
      const V = sc.V, N = V.size;
      k = Math.min(w - 12, h - 76) / N; ox = (w - k * N) / 2; oy = 62 + (h - 70 - k * N) / 2;
      g.fillStyle = '#4a2e1a'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1f5a3e'; g.fillRect(ox, oy, k * N, k * N);
      g.strokeStyle = '#ffffff22'; g.lineWidth = 1;
      for (let i = 0; i <= N; i++) { g.beginPath(); g.moveTo(ox + i * k, oy); g.lineTo(ox + i * k, oy + N * k); g.stroke(); g.beginPath(); g.moveTo(ox, oy + i * k); g.lineTo(ox + N * k, oy + i * k); g.stroke(); }
      for (const [key, owners] of sc.owner) {
        const [x, y] = key.split(',').map(Number), x0 = X(x) - k / 2 + 1, y0 = Y(y) - k / 2 + 1;
        g.globalAlpha = owners.includes(V.me) ? 0.4 : owners.length > 1 ? 0.32 : 0.2;
        if (owners.length < 2) { g.fillStyle = sc.colorOf(owners[0]); g.fillRect(x0, y0, k - 2, k - 2); continue; }
        // #823: shared squares in diagonal stripes of every owner's colour
        g.save(); g.beginPath(); g.rect(x0, y0, k - 2, k - 2); g.clip();
        const band = k / 4;
        for (let j = -4; j < 8; j++) { g.fillStyle = sc.colorOf(owners[((j % owners.length) + owners.length) % owners.length]); g.beginPath(); g.moveTo(x0 + j * band, y0); g.lineTo(x0 + (j + 1) * band, y0); g.lineTo(x0 + (j + 1) * band - k, y0 + k); g.lineTo(x0 + j * band - k, y0 + k); g.closePath(); g.fill(); }
        g.restore();
      }
      // #819: what the selected domino would add, pulsing
      g.globalAlpha = 0.3 + 0.25 * Math.sin(now / 180); g.fillStyle = sc.myColor;
      for (const [x, y] of sc.pvCells) g.fillRect(X(x) - k / 2 + 3, Y(y) - k / 2 + 3, k - 6, k - 6);
      g.globalAlpha = 1;
      g.font = `${Math.round(k * 0.7)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const [x, y, kindT, ax] of V.targets) {
        const r = sc.ring?.get(`${x},${y}`);
        if (kindT === 'gate' || kindT === 'ramp') {
          // #832/#822: green arrowheads at both mouths (the way through), red bars on the blocked sides; a gate has
          // two red posts across its line, a ramp a wooden wedge along it
          g.save(); g.translate(X(x), Y(y)); g.rotate(-ax * Math.PI / 4);
          if (kindT === 'ramp') { const gr = g.createLinearGradient(-k * 0.45, 0, k * 0.45, 0); gr.addColorStop(0, '#c89a5a33'); gr.addColorStop(0.5, '#e8c080cc'); gr.addColorStop(1, '#c89a5a33'); g.fillStyle = gr; g.fillRect(-k * 0.45, -k * 0.22, k * 0.9, k * 0.44); }
          else { g.fillStyle = '#c0392b'; for (const sy of [-1, 1]) { g.beginPath(); g.arc(0, sy * k * 0.3, k * 0.07, 0, Math.PI * 2); g.fill(); } }
          g.strokeStyle = '#ffd23f88'; g.lineWidth = 2; g.beginPath(); g.moveTo(-k * 0.45, 0); g.lineTo(k * 0.45, 0); g.stroke();
          g.fillStyle = '#6cff8a';
          for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * k * 0.28, 0); g.lineTo(sx * k * 0.47, -k * 0.12); g.lineTo(sx * k * 0.47, k * 0.12); g.closePath(); g.fill(); }
          g.strokeStyle = '#ff4a3acc'; g.lineWidth = 3;
          for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(-k * 0.25, sy * k * 0.45); g.lineTo(k * 0.25, sy * k * 0.45); g.stroke(); }
          g.restore();
        }
        if (kindT === 'pop' && r && sc.tp >= r.t && sc.tp - r.t < 0.8) { const s = sc.tp - r.t; g.strokeStyle = '#ff6ad5'; g.globalAlpha = 1 - s / 0.8; g.lineWidth = 3; g.beginPath(); g.arc(X(x), Y(y), k * (0.4 + s * 3), 0, Math.PI * 2); g.stroke(); }
        g.globalAlpha = r && sc.tp >= r.t ? 0.5 : 1; g.fillText(ICON[kindT], X(x), Y(y) + (r && sc.tp >= r.t && kindT === 'bell' ? Math.sin(now / 40) * 2 : 0)); g.globalAlpha = 1;
      }
      const dom = (x, y, ax, kindD, by, d0) => {
        const f = sc.fall?.get(`${x},${y}`), dir = f ? f.d : d0 ?? ax, u = f ? f.u : 0;
        const at = sc.drops?.get(`${x},${y}`), a = at ? clamp((now - at) / 380, 0, 1) : 1, sz = a < 1 ? 1.6 - 0.6 * a * a : 1;
        g.save(); g.translate(X(x) + DIRS[dir][0] * u * k * 0.45, Y(y) - DIRS[dir][1] * u * k * 0.45); g.rotate(-dir * Math.PI / 4);
        if (sz !== 1) g.scale(sz, sz);
        // #832: a soft shadow that stretches as the domino tips (and while it drops in)
        g.shadowColor = '#0009'; g.shadowBlur = 3 + u * 5 + (sz - 1) * 10; g.shadowOffsetX = 1.5 + u * 3 + (sz - 1) * 8; g.shadowOffsetY = 1.5 + u * 3 + (sz - 1) * 8;
        if (kindD === 'block') { g.fillStyle = '#8a5a32'; g.fillRect(-k * 0.35, -k * 0.35, k * 0.7, k * 0.7); }
        else { const len = k * (0.16 + u * 0.8); g.fillStyle = '#f4efe4'; g.fillRect(-len / 2, -k * 0.32, len, k * 0.64); g.shadowColor = 'transparent'; g.fillStyle = sc.colorOf(by); g.fillRect(-len / 2, -k * 0.32, Math.max(2, len * 0.35), k * 0.64); if (kindD === 'split') { g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(k * 0.22, -k * 0.4); g.moveTo(0, 0); g.lineTo(k * 0.22, k * 0.4); g.stroke(); } if (kindD === 'pirate') { g.fillStyle = '#111'; g.fillRect(-len / 2, -k * 0.2, len, k * 0.12); g.fillRect(-len / 2, k * 0.08, len, k * 0.12); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, k * 0.06, 0, Math.PI * 2); g.fill(); } }
        g.restore();
      };
      for (const [x, y, d, s] of V.starters) dom(x, y, d % 4, 'domino', s, d);
      for (const [x, y, ax, kindD, by] of V.pieces) { dom(x, y, ax, kindD, by); if (kindD === 'slow') { g.font = `${Math.round(k * 0.4)}px system-ui`; g.fillText('🐌', X(x), Y(y)); g.font = `${Math.round(k * 0.7)}px system-ui`; } }
      for (const [x, y, by] of sc.recent) { g.globalAlpha = 0.6; g.strokeStyle = sc.colorOf(by); g.setLineDash?.([4, 3]); g.lineWidth = 2; g.strokeRect(X(x) - k / 2 + 2, Y(y) - k / 2 + 2, k - 4, k - 4); g.setLineDash?.([]); }
      sc.taps.forEach(([x, y, , c], i) => { const p = 0.5 + 0.5 * Math.sin(now / 260 + i); g.globalAlpha = 0.5 + 0.45 * p; g.strokeStyle = c || sc.myColor; g.lineWidth = 3; g.beginPath(); g.arc(X(x), Y(y), k * (0.3 + 0.08 * p), 0, Math.PI * 2); g.stroke(); });
      g.globalAlpha = 1;
      // #821: every starter's arrow, in its owner's colour (mine bigger)
      if (V.stage === 'build') for (const [sx, sy, sd, so] of V.starters) { const big = so === V.me ? 1 : 0.75; g.save(); g.translate(X(sx) + DIRS[sd][0] * k * 0.62, Y(sy) - DIRS[sd][1] * k * 0.62); g.rotate(-sd * Math.PI / 4); g.fillStyle = sc.colorOf(so); g.globalAlpha = so === V.me ? 0.85 : 0.6; g.beginPath(); g.moveTo(k * 0.35 * big, 0); g.lineTo(0, k * 0.25 * big); g.lineTo(0, -k * 0.25 * big); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1; }
      if (sc.ghost) { g.globalAlpha = 0.6; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(X(sc.ghost.x) - k / 2, Y(sc.ghost.y) - k / 2, k, k); dom(sc.ghost.x, sc.ghost.y, sc.ghost.axis, sc.ghost.kind, V.me); g.globalAlpha = 1; }
    }
    return {
      draw, resize, shake() {},
      toScreen(x, y) { return [X(x), Y(y)]; },
      pick(px, py) { const r = canvas.getBoundingClientRect(); return [Math.floor((px - r.left - ox) / k), V.size - 1 - Math.floor((py - r.top - oy) / k)]; },
      dispose() { canvas.remove(); },
    };
  }

  // #152: keep the shell's "your turn" message on your turn
  const turnText = (s) => {
    const D = s.domino; if (s.phase !== 'playing' || !D) return null;
    if (D.stage !== 'build') return '🁫 Topple!';
    return `${D.cur != null && D.cur === D.me ? '✨ Your turn · ' : '🁫 '}Table ${D.table} · build ${D.round} of ${D.turns}`;
  };
  // tests: the preview for a given placement (needs my turn), and the 3D view state
  const _test = { preview: (x, y, a, k) => { sel = [x, y]; axis = a; kind = k; pvKey = ''; return previewSel(); }, view: () => ({ ...view3 }), gl: () => gl, flat: () => flat, speed: () => speed, playT: () => playT };
  return { mount, unmount, render, turnText, focus: true, _test };
})();
