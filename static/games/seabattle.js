// Sea Battle: two seas. The boards are drawn flat (buttons, #sbEnemy and #sbMine) and, where WebGL works, in 3D
// (seabattle3d.js). The flat boards stay the source of truth: in 3D they are still there for the keyboard and
// screen readers, and the one the camera isn't on shows as a small board to tap.
// Both views send plain squares to the same functions: tapMine/dragStart/dragTo (placing) and tapEnemy (aiming).
// Every shot, scan and flight arrives as a numbered volley (sea.volleys). Each is played once, in order; until it
// lands, its results are held back from the boards, the fleets and the fire log (see shown()).
UI.seabattle = (() => {
  const $ = (id) => document.getElementById(id);
  const ROWS = 'ABCDEFGHIJKL';
  // seconds a volley takes to land, the same numbers as PLAY in games/seabattle.py
  // (each volley brings its own `secs`, longer when it opens with a launch; these stand in for games saved before that)
  const PLAY = { shot: 0.8, broadside: 1.1, torpedo: 1.2, sonar: 1.0, scout: 1.5, rapid: 0.5 };
  const POWER = {
    scout: { icon: '✈️', name: 'Scout plane', tip: 'Counts the ship squares in a whole row or column' },
    broadside: { icon: '💣', name: 'Broadside', tip: 'Fires at a 2×2 block as one shot' },
    rapid: { icon: '⚡', name: 'Rapid fire', tip: 'Two extra shots this turn' },
    torpedo: { icon: '💥', name: 'Torpedo', tip: 'Fires at three squares in a line as one shot' },
    sonar: { icon: '📡', name: 'Sonar', tip: 'Counts the ship squares in a 3×3' },
  };
  const TURNS = new Set(['scout', 'torpedo']);   // powers that lie across or down

  let S, ctx, N = 0;
  let layout = [], pick = -1, layoutFor = '', drag = null, dragged = false;                 // placing
  let mode = null, dir = 'h', aim = -1, lastPointer = 'mouse', touchy = false;              // aiming
  let queue = [], playing = null, playT = 0, soundT = 0, playEnds = 0, seenN = null;                    // volleys
  let focusSea = 'enemy', manual = false, view3d = false, gl = null, deckKey = '', keyFn = null, sizeFn = null, gfxFn = null, retryT = 0, lossT = 0, losses = 0;

  const remembered = (key, d) => { try { const v = localStorage.getItem(key); return v == null ? d : v === '1'; } catch { return d; } };
  const remember = (key, v) => { try { localStorage.setItem(key, v ? '1' : '0'); } catch {} };
  const oneTap = () => remembered('sb.oneTap', false);
  const follow = () => remembered('sb.follow', true);
  const want3d = () => remembered('sb.3d', true);
  const moving = () => typeof motionOK !== 'function' || motionOK();
  const gl3 = () => (typeof GL3 !== 'undefined' && typeof SeaBattle3D !== 'undefined' ? GL3 : null);
  const name = (r, c) => `${ROWS[r]}${c + 1}`;
  const nameOf = (i) => name(Math.floor(i / N), i % N);
  const el = (...a) => ctx.el(...a);

  // ---------- sounds (synthesised with the shared kit, sfx.js)
  const play = (fn) => { if (typeof window !== 'undefined' && !ctx?.readOnly) window.Snd?.play(fn); };
  const panOf = (side) => (view3d && gl?.wide() ? (side === 'enemy' ? -0.4 : 0.4) : 0);
  // Built from filtered noise like the real thing, and kept soft: a game has a hundred shots, so nothing whistles, buzzes
  // or runs on in the background, and only a hit is loud. `near` 0-1 is how close it happens.
  const sound = {
    launch: (pan = 0, near = 1) => play((t, K) => {   // the motor lights with a thump, roars, and is gone over the horizon
      const d = K.at({ pan, room: 'outdoor', send: 0.45, vol: 0.45 + 0.55 * near });
      K.mode(d, t, 70, 0.13, 0.07, { f1: 42 });
      K.burst(d, t, { type: 'lowpass', f: 520, f1: 190, vol: 0.2, tau: 0.16, dur: 1, attack: 0.07 });
      K.burst(d, t + 0.03, { type: 'bandpass', f: 1500, f1: 420, q: 0.5, vol: 0.07, tau: 0.15, dur: 0.8, attack: 0.1 });
    }),
    incoming: (pan = 0, secs = 0.8) => play((t, K) => {   // air rushing past, no whistle
      const d = K.at({ pan, room: 'outdoor', send: 0.2 });
      K.burst(d, t, { type: 'bandpass', f: 380, f1: 820, q: 0.5, vol: 0.09, tau: 0.03, dur: Math.max(0.2, secs), attack: Math.max(0.1, secs * 0.8) });
    }),
    splash: (pan = 0) => play((t, K) => {   // a deep slap, the column going up, water raining back down
      const d = K.at({ pan, room: 'outdoor', send: 0.35 });
      K.mode(d, t, 95, 0.12, 0.05, { f1: 50 });
      K.burst(d, t, { type: 'lowpass', f: 900, f1: 300, vol: 0.17, tau: 0.09, attack: 0.012 });
      K.burst(d, t + 0.12, { type: 'bandpass', f: 1900, f1: 900, q: 0.4, vol: 0.06, tau: 0.24, attack: 0.16 });
      for (let k = 0; k < 6; k++) K.burst(d, t + 0.45 + K.R(0, 0.6), { type: 'bandpass', f: K.R(700, 1500), q: 2, vol: 0.022, tau: 0.02, attack: 0.004 });
    }),
    boom: (pan = 0) => play((t, K) => {   // crack, body, a push of low air, the echo off the water, wreckage dropping in
      const d = K.at({ pan, room: 'outdoor', send: 0.6 });
      K.burst(d, t, { type: 'lowpass', f: 2600, f1: 600, vol: 0.12, tau: 0.012 });
      K.burst(d, t, { type: 'lowpass', f: 900, f1: 70, vol: 0.34, tau: 0.17, attack: 0.004 });
      K.mode(d, t, 58, 0.3, 0.16, { f1: 30 });
      K.burst(d, t + 0.16, { type: 'lowpass', f: 260, f1: 60, vol: 0.16, tau: 0.4, attack: 0.12 });
      for (let k = 0; k < 5; k++) K.burst(d, t + 0.6 + K.R(0, 0.7), { type: 'bandpass', f: K.R(500, 1100), q: 1.6, vol: 0.03, tau: 0.025, attack: 0.004 });
    }),
    sink: (pan = 0) => play((t, K) => {   // a second blast below decks, then the sea closing over her
      const d = K.at({ pan, room: 'outdoor', send: 0.55 });
      K.burst(d, t + 0.3, { type: 'lowpass', f: 600, f1: 60, vol: 0.2, tau: 0.26, attack: 0.02 });
      K.mode(d, t + 0.3, 48, 0.14, 0.2, { f1: 28 });
      K.burst(d, t + 0.9, { type: 'lowpass', f: 420, f1: 240, vol: 0.11, tau: 0.3, dur: 1.5, attack: 0.5 });
      for (let k = 0; k < 7; k++) K.mode(d, t + 1 + k * 0.17 + K.R(0, 0.08), K.R(170, 330), 0.03, 0.03, { f1: K.R(360, 480) });   // bubbles
    }),
    ping: (pan = 0) => play((t, K) => { const d = K.at({ pan, room: 'hall', send: 0.4 }); K.mode(d, t, 620, 0.09, 0.16); }),
    plane: (pan = 0) => play((t, K) => { const d = K.at({ pan, room: 'outdoor', send: 0.2 }); K.burst(d, t, { type: 'lowpass', f: 260, f1: 150, vol: 0.12, tau: 0.2, dur: 1.2, attack: 0.4 }); }),
    torpedo: (pan = 0) => play((t, K) => { const d = K.at({ pan, room: 'outdoor', send: 0.2 }); K.burst(d, t, { type: 'lowpass', f: 380, f1: 620, vol: 0.1, tau: 0.1, dur: 0.9, attack: 0.15 }); }),
    rapid: () => play((t, K) => { const d = K.at({ send: 0.2 }); for (let k = 0; k < 2; k++) K.burst(d, t + k * 0.1, { type: 'lowpass', f: 900, vol: 0.09, tau: 0.015 }); }),
    place: () => play((t, K) => { const d = K.at({ send: 0.1 }); K.burst(d, t, { type: 'lowpass', f: 500, vol: 0.07, tau: 0.03 }); }),
  };

  // ---------- the screen
  function mount(main, side) {
    layout = []; pick = -1; layoutFor = ''; drag = null; dragged = false; N = 0;
    mode = null; dir = 'h'; aim = -1; queue = []; playing = null; seenN = null; focusSea = 'enemy'; view3d = false; gl = null; deckKey = ''; losses = 0;
    main.innerHTML = `<div class="sb-wrap" id="sbWrap">
      <div class="sb-3d" id="sb3d" hidden></div>
      <div class="seas" id="sbSeas">
        <div id="sbEnemySea" class="sb-sea"><h3 id="sbEnemyTitle">Enemy waters</h3><div id="sbEnemy" class="sea-grid" role="group" aria-labelledby="sbEnemyTitle"></div></div>
        <div id="sbMineSea" class="sb-sea"><h3 id="sbMineTitle">Your fleet</h3><div id="sbMine" class="sea-grid" role="group" aria-labelledby="sbMineTitle"></div></div>
      </div>
      <div class="sb-under" id="sbUnder"><div class="sb-mini" id="sbMini"></div><div class="sb-deckslot" id="sbDeckSlot"></div></div></div>`;
    side.innerHTML = `<div class="panel sb-panel" id="sbPanel">
      <div id="sbDeck" class="sb-deck">
        <div id="sbStatus" class="sb-status" aria-live="polite"></div>
        <div id="sbPlace">
          <div id="sbShips" class="ship-list"></div>
          <div class="sb-place-actions">
            <div class="row"><button id="sbRotate" type="button">↻ Turn</button><button id="sbRandom" type="button">🎲 Random</button><button id="sbClear" type="button">Clear</button></div>
            <button id="sbReady" type="button" class="primary big">⚓ Ready</button>
          </div>
        </div>
        <div id="sbFire">
          <button id="sbShoot" type="button" class="primary big" hidden></button>
          <div id="sbPowers" class="sb-powers"></div>
        </div>
      </div>
      <div id="sbReview" class="sb-review" hidden></div>
      <div id="sbInfo">
        <div id="sbFleets"></div>
        <div id="sbScanLog" class="sb-scan-log" hidden></div>
        <p class="hint left sb-key" id="sbKey"><span><i class="k-miss"></i>miss</span><span><i class="k-hit"></i>hit</span><span><i class="k-sunk"></i>sunk</span></p>
      </div>
      <div class="sb-opts">
        <label id="sbOneTapWrap"><input type="checkbox" id="sbOneTap"> Fire with one tap</label>
        <label id="sbFollowWrap" hidden><input type="checkbox" id="sbFollow"> 🎥 Follow incoming fire</label>
        <button id="sbView" type="button" hidden></button>
      </div></div>`;
    flatInput($('sbEnemy'), 'enemy'); flatInput($('sbMine'), 'mine');
    $('sbMini').addEventListener('click', (e) => { if (e.target.closest('.sea-grid')) lookAt(focusSea === 'enemy' ? 'mine' : 'enemy'); });
    $('sbRotate').onclick = () => rotate(pick);
    $('sbRandom').onclick = () => { layout = randomLayout(); pick = -1; sound.place(); paint(); };
    $('sbClear').onclick = () => { layout = []; pick = 0; paint(); };
    $('sbReady').onclick = () => ctx.quiet(ctx.act('place', { ships: layout }));
    $('sbShoot').onclick = () => { if (aim >= 0) commit(aim); };
    $('sbOneTap').checked = oneTap();
    $('sbOneTap').onchange = (e) => { remember('sb.oneTap', e.target.checked); setAim(-1); };
    $('sbFollow').checked = follow();
    $('sbFollow').onchange = (e) => remember('sb.follow', e.target.checked);
    $('sbView').onclick = () => { remember('sb.3d', !view3d); losses = 0; setView(!view3d); };
    keyFn = (e) => {
      if (!$('sbWrap')?.isConnected || !S || e.target.closest?.('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'r' || e.key === 'R') {
        if (placingNow()) rotate(pick);
        else if (TURNS.has(mode)) { dir = dir === 'h' ? 'v' : 'h'; paint(); }
        else return;
        e.preventDefault();
      } else if (e.key === 'Escape' && (mode || aim >= 0)) { mode = null; setAim(-1); e.preventDefault(); }
    };
    document.addEventListener('keydown', keyFn);
    if (typeof window !== 'undefined' && gl3()) {
      sizeFn = () => { if (S) { arrange(); gl?.resize(); } };
      window.addEventListener('resize', sizeFn);
      gfxFn = () => { if (gl) { drop3d(); load3d(); } };
      window.addEventListener('gfxchange', gfxFn);
      if (want3d()) load3d(); else setView(false);
    }
  }

  function unmount() {
    clearTimeout(playT); clearTimeout(soundT); clearTimeout(retryT); clearTimeout(lossT);
    queue = []; playing = null;
    if (keyFn) document.removeEventListener('keydown', keyFn);
    if (typeof window !== 'undefined') { if (sizeFn) window.removeEventListener('resize', sizeFn); if (gfxFn) window.removeEventListener('gfxchange', gfxFn); }
    keyFn = sizeFn = gfxFn = null;
    drop3d(); view3d = false; S = null;
  }

  function buildGrids(n) {
    N = n;
    for (const id of ['sbEnemy', 'sbMine']) {
      const grid = $(id);
      grid.innerHTML = '';
      grid.style.setProperty('--n', n);
      for (let i = 0; i < n * n; i++) {
        const cell = document.createElement('button');
        cell.type = 'button'; cell.className = 'sea-cell';
        if (i < n || i % n === 0) cell.dataset.edge = `${i % n === 0 ? ROWS[Math.floor(i / n)] : ''}${i < n ? i % n + 1 : ''}`;
        cell.setAttribute('aria-label', nameOf(i));
        grid.append(cell);
      }
      gridKeys(grid, n);
    }
  }

  // ---------- input from the flat boards
  function flatInput(grid, side) {
    const at = (node) => { const c = node?.closest?.('.sea-cell'); return c && c.parentElement === grid ? [...grid.children].indexOf(c) : -1; };
    const mini = () => !!grid.closest('.sb-mini');
    grid.addEventListener('pointerdown', (e) => {
      notePointer(e.pointerType);
      if (side !== 'mine' || mini()) return;
      if (dragStart(at(e.target))) try { grid.setPointerCapture(e.pointerId); } catch {}
    });
    grid.addEventListener('pointermove', (e) => { if (drag) dragTo(at(document.elementFromPoint?.(e.clientX, e.clientY))); });
    for (const ev of ['pointerup', 'pointercancel']) grid.addEventListener(ev, dragEnd);
    grid.addEventListener('pointerover', (e) => { if (side === 'enemy' && e.pointerType === 'mouse') hover(at(e.target)); });
    grid.addEventListener('pointerleave', (e) => { if (side === 'enemy' && e.pointerType === 'mouse') hover(-1); });
    grid.addEventListener('focusin', (e) => { if (side === 'enemy' && e.target.matches?.(':focus-visible')) hover(at(e.target)); });
    grid.addEventListener('click', (e) => {
      if (mini()) return;
      // a drag ends in a click on the board that captured the pointer, not on a square
      if (dragged) { dragged = false; return; }
      let i = at(e.target);
      if (i < 0 && e.clientX) i = at(document.elementFromPoint?.(e.clientX, e.clientY));
      if (i < 0) return;
      if (side === 'mine') tapMine(i);
      else tapEnemy(i, e.detail === 0 ? 'key' : lastPointer);
    });
  }
  function notePointer(type) {
    lastPointer = type || 'mouse';
    if (type === 'touch' || type === 'pen') touchy = true;
  }

  // ---------- placing the fleet
  const spec = () => S.sea.fleetSpec;
  const cellsOf = ([r, c, len, h]) => Array.from({ length: len }, (_, k) => (h ? [r, c + k] : [r + k, c]));
  const placingNow = () => !!S && S.sea.stage === 'placing' && S.sea.player === S.me.id && !S.sea.ready[S.me.id] && !ctx.readOnly;
  function fits(item, skip) {
    const taken = new Set(layout.filter((x, i) => x && i !== skip).flatMap(cellsOf).map((x) => x.join()));
    return cellsOf(item).every(([r, c]) => r >= 0 && c >= 0 && r < N && c < N && !taken.has(`${r},${c}`));
  }
  // the closest place to `item` (itself, if it's free) where the ship fits; null when there is none
  function nearestFit(item, skip) {
    let best = null, bestD = Infinity;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const d = Math.hypot(r - item[0], c - item[1]);
      if (d < bestD && fits([r, c, item[2], item[3]], skip)) { best = [r, c, item[2], item[3]]; bestD = d; }
    }
    return best;
  }
  function randomLayout() {
    for (;;) {
      layout = [];
      let ok = true;
      for (const [, len] of spec()) {
        let placed = false;
        for (let t = 0; t < 200 && !placed; t++) {
          const h = Math.random() < 0.5;
          const item = [Math.floor(Math.random() * (h ? N : N + 1 - len)), Math.floor(Math.random() * (h ? N + 1 - len : N)), len, h];
          if (fits(item, layout.length)) { layout.push(item); placed = true; }
        }
        if (!placed) { ok = false; break; }
      }
      if (ok) return layout;
    }
  }
  function rotate(i) {
    const it = layout[i];
    if (!it) return ctx.toast('Tap one of your ships first.');
    const mid = Math.floor((it[2] - 1) / 2), [r, c, len, h] = it;
    const to = nearestFit(h ? [r - mid, c + mid, len, false] : [r + mid, c - mid, len, true], i);   // round its middle square
    if (!to) return ctx.toast('No room to turn it.');
    layout[i] = to; sound.place(); paint();
  }
  const shipOn = (i) => layout.findIndex((x) => x && cellsOf(x).some(([y, z]) => y * N + z === i));
  function dragStart(i) {
    dragged = false;
    if (!placingNow() || i < 0) return false;
    const idx = shipOn(i);
    if (idx < 0) return false;
    const r = Math.floor(i / N), c = i % N, it = layout[idx];
    drag = { idx, dr: r - it[0], dc: c - it[1], from: i };
    return true;
  }
  function dragTo(i) {
    if (!drag || i < 0 || i === drag.from) return;
    drag.from = i; dragged = true; pick = drag.idx;
    const [, , len, h] = layout[drag.idx];
    const lim = (v, span) => Math.max(0, Math.min(N - span, v));
    const item = [lim(Math.floor(i / N) - drag.dr, h ? 1 : len), lim(i % N - drag.dc, h ? len : 1), len, h];
    if (fits(item, drag.idx)) { layout[drag.idx] = item; paint(); }
  }
  function dragEnd() { drag = null; }
  // tap a ship to choose it, tap it again to turn it, tap open water to put the chosen ship there
  function tapMine(i) {
    if (!placingNow()) return;
    const at = shipOn(i);
    if (at >= 0) { if (at === pick) return rotate(at); pick = at; return paint(); }
    if (pick < 0 || pick >= spec().length) return;
    const was = layout[pick], len = spec()[pick][1], h = was ? was[3] : true, mid = was ? Math.floor((len - 1) / 2) : 0;
    const r = Math.floor(i / N), c = i % N;
    const item = [Math.max(0, Math.min(N - (h ? 1 : len), h ? r : r - mid)), Math.max(0, Math.min(N - (h ? len : 1), h ? c - mid : c)), len, h];
    if (!fits(item, pick)) return ctx.toast("It doesn't fit there.");
    layout[pick] = item; sound.place();
    const next = spec().findIndex((_, k) => !layout[k]);
    if (next >= 0) pick = next;
    paint();
  }

  // ---------- aiming
  const shotAt = (i) => S.sea.myShots.some(([r, c]) => r * N + c === i);
  // the squares the chosen shot or power would touch, aimed at square i
  function area(i, m = mode) {
    if (i < 0) return [];
    let r = Math.floor(i / N), c = i % N, out = [[r, c]];
    if (m === 'sonar') out = [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x) => [r + y, c + x]));
    else if (m === 'torpedo') out = [-1, 0, 1].map((k) => (dir === 'v' ? [r + k, c] : [r, c + k]));
    else if (m === 'scout') out = Array.from({ length: N }, (_, k) => (dir === 'v' ? [k, c] : [r, k]));
    else if (m === 'broadside') { r = Math.min(r, N - 2); c = Math.min(c, N - 2); out = [[r, c], [r, c + 1], [r + 1, c], [r + 1, c + 1]]; }
    return out.filter(([y, x]) => y >= 0 && x >= 0 && y < N && x < N).map(([y, x]) => y * N + x);
  }
  const canAim = () => !!ctx?.myTurn && S.sea.stage !== 'placing';
  const usable = (i) => (mode === 'sonar' || mode === 'scout' ? true : area(i).some((x) => !shotAt(x)));
  function setAim(i) { aim = i; if (S) { paintAim(); paintShoot(); } }
  function hover(i) { if (!canAim() || i < 0) { if (!touchy) setAim(-1); return; } setAim(usable(i) ? i : -1); }
  function tapEnemy(i, pointer) {
    if (!canAim()) return;
    if (!usable(i)) { if (pointer !== 'key') ctx.toast('You already fired there.'); return; }
    const finger = pointer === 'touch' || pointer === 'pen';
    if (finger && !(oneTap() && !mode) && aim !== i) { setAim(i); return; }   // a finger aims first, then fires
    commit(i);
  }
  function commit(i) {
    const r = Math.floor(i / N), c = i % N, m = mode;
    mode = null; aim = -1;
    ctx.quiet(ctx.act(m || 'fire', m && TURNS.has(m) ? { r, c, dir } : { r, c }));
    paintAim(); paintShoot(); paintPowers();
  }
  function choose(key) {
    if (key === 'rapid') return ctx.quiet(ctx.act('rapid'));
    if (mode !== key) { mode = key; dir = 'h'; }
    else if (TURNS.has(key) && dir === 'h') dir = 'v';
    else mode = null;
    if (aim >= 0 && !usable(aim)) aim = -1;
    if (mode && focusSea !== 'enemy') lookAt('enemy');
    paint();
  }

  // ---------- volleys: played one at a time, each holding back its results until it lands
  const sideOf = (v) => (v.by === S.sea.player ? 'enemy' : 'mine');   // the sea it is fired at
  function takeVolleys() {
    const vs = S.sea.volleys || [], top = vs.length ? vs[vs.length - 1].n : 0;
    if (S.sea.stage === 'placing') { stopVolleys(); seenN = 0; return; }
    if (seenN == null || top < seenN) { stopVolleys(); seenN = top; return; }   // just arrived, or a replay jumped back
    const fresh = vs.filter((v) => v.n > seenN);
    seenN = top;
    if (!fresh.length) return;
    if (!moving() || (typeof document !== 'undefined' && document.hidden)) { stopVolleys(); return; }
    queue.push(...fresh);
    if (!playing) nextVolley();
  }
  // the flat board has no launch to show, so nothing to wait for
  const playFor = (v) => (view3d && v.secs) || PLAY[v.kind] || 0.8;
  function stopVolleys() { clearTimeout(playT); clearTimeout(soundT); queue = []; playing = null; }
  function nextVolley() {
    clearTimeout(playT);
    playing = queue.shift() || null;
    if (!playing) { if (S) { settleCamera(); paint(); } return; }
    manual = false;
    const v = playing, side = sideOf(v), swing = view3d && !gl.wide() && focusSea !== side && follow() ? 0.4 : 0;
    const speed = queue.length > 2 ? 2 : 1, full = playFor(v),
      secs = (speed > 1 ? PLAY[v.kind] || 0.8 : full) / speed;   // behind: catch up, without the launch
    v.lead = v.launch && view3d && speed === 1 ? full - (PLAY[v.kind] || 0.8) : 0;
    if (swing) lookAt(side, true);
    paint();   // the squares under fire
    playT = setTimeout(() => {
      if (view3d) gl?.launch(v, side, secs);
      const pan = panOf(side);
      if (v.kind === 'shot' || v.kind === 'broadside') {   // the launch sounds where it happens, the rest where it lands
        if (v.lead || !view3d) sound.launch(-pan, side === 'enemy' ? 1 : 0.4);
        soundT = setTimeout(() => sound.incoming(pan, secs - v.lead), v.lead * 1000);
      }
      else (sound[v.kind === 'sonar' ? 'ping' : v.kind === 'scout' ? 'plane' : v.kind])?.(pan);
      playT = setTimeout(() => land(v, side), secs * 1000);
    }, swing * 1000);
    playEnds = Date.now() + (swing + secs) * 1000;
  }
  function land(v, side) {
    playing = null;
    if (!S || !$('sbWrap')?.isConnected) return;
    const hits = v.cells.filter((x) => x[2] !== 'miss'), pan = panOf(side), mine = side === 'mine';
    playing = { cells: [], kind: 'gap' };   // volleys that arrive in the pause after this one wait their turn
    paint(v);
    if (view3d) gl?.impact(v, side);
    if (hits.length) sound.boom(pan); else if (v.cells.length) sound.splash(pan);
    if (v.sunk) {
      sound.sink(pan);
      Kit.callout(mine ? `🌊 You lost your ${v.sunk.join(' and ')}` : `💥 ${v.sunk.join(' and ')} sunk!`, mine ? 'bad' : 'gold');
    }
    if (mine && hits.length) {
      ctx.buzz(v.sunk ? [90, 60, 160] : 80);
      const grid = $('sbMine'), [r, c] = hits[0], s = S.sea.mine.find((x) => x.cells?.some(([y, z]) => y === r && z === c));
      grid.classList.remove('hit-pulse'); void grid.offsetWidth; grid.classList.add('hit-pulse');
      if (!v.sunk) Kit.flyText(view3d ? $('sb3d') : grid, `Hit on your ${s?.name || 'ship'}!`, 'bad');
    }
    // a beat to see what happened, then the next volley or back to aiming
    playT = setTimeout(nextVolley, queue.length > 2 ? 60 : v.sunk ? 900 : v.cells.length ? 320 : 120);
    playEnds = Date.now() + 320;
  }
  // back to the sea that matters now, once nothing is in the air
  function settleCamera() {
    if (!view3d || manual || !follow() || S.phase === 'over' || S.sea.stage === 'placing') return;
    if (canAim()) lookAt('enemy', true);
  }
  function lookAt(side, auto = false) {
    if (focusSea === side) return;
    focusSea = side; manual = !auto;   // a look you asked for lasts until the next volley
    if (!auto && view3d && gl) paint(); else arrange();
    gl?.focus(side);
  }

  // spectators, replays and a finished game show both fleets all along
  const seesAll = () => S.phase === 'over' || !!S.me.spectator || !!S.me.eliminated || !!ctx.readOnly;
  // what each board shows now: the server's results minus those of volleys still in the air
  function shown(side) {
    const sea = S.sea, shots = new Map((side === 'enemy' ? sea.myShots : sea.theirShots).map(([r, c, v]) => [r * N + c, v]));
    const ships = (side === 'enemy' ? sea.enemy : sea.mine).map((s) => ({ ...s }));
    const air = [playing, ...queue].filter((v) => v && v.cells.length && sideOf(v) === side), afloat = new Set(air.flatMap((v) => v.sunk || []));
    if (air.length) {
      const own = new Map(ships.filter((s) => s.cells).flatMap((s) => s.cells.map(([r, c]) => [r * N + c, s])));
      for (const [i, v] of shots) if (v === 'sunk' && afloat.has(own.get(i)?.name)) shots.set(i, 'hit');
      for (const v of air) for (const [r, c] of v.cells) shots.delete(r * N + c);
      for (const s of ships) if (afloat.has(s.name)) { s.sunk = false; if (side === 'enemy' && !seesAll()) s.cells = null; }
    }
    return { shots, ships };
  }

  // ---------- drawing
  function render(s, c) {
    S = s; ctx = c;
    const sea = S.sea;
    if (N !== (sea.n || 10)) buildGrids(sea.n || 10);
    const forKey = S.code + sea.seats.join() + N;
    if (layoutFor !== forKey) { layoutFor = forKey; layout = []; pick = -1; }
    if (placingNow() && !layout.length && pick < 0) layout = randomLayout();   // a fleet to start from; Clear empties the sea
    if (!canAim()) { mode = null; aim = -1; }
    else {
      if (mode && !ready(mode)) mode = null;
      if (aim >= 0 && !usable(aim)) aim = -1;
    }
    if (sea.stage === 'placing') focusSea = 'mine';
    else if (seenN === 0 && !playing && !queue.length && focusSea === 'mine') { focusSea = 'enemy'; $('sbPanel').closest('aside')?.scrollTo?.(0, 0); }   // battle stations
    takeVolleys();
    if (!playing) settleCamera();
    paint();
  }

  // hull shapes for the flat board: a rounded bow, a square stern, joined along the length
  function hulls(ships) {
    const into = new Map();
    for (const { cells } of ships) {
      if (!cells?.length) continue;
      const h = cells.length > 1 && cells[0][0] === cells[1][0];
      cells.forEach(([r, c], k) => into.set(r * N + c, `hull ${h ? 'h' : 'v'} ${k === 0 ? 'bow' : k === cells.length - 1 ? 'stern' : 'mid'}`));
    }
    return into;
  }
  // sonar and scout results on a board: which squares each covered, and where its number goes
  function findings(scans, scouts) {
    const areas = new Map(), tags = new Map();
    const note = (i, text) => { const l = areas.get(i) || []; l.push(text); areas.set(i, l); };
    for (const [r, c, n] of scans) {
      for (let y = Math.max(0, r - 1); y <= Math.min(N - 1, r + 1); y++) for (let x = Math.max(0, c - 1); x <= Math.min(N - 1, c + 1); x++)
        note(y * N + x, `sonar centered ${name(r, c)}, ${n} ship squares in scan`);
      tags.set(r * N + c, String(n));
    }
    for (const [d, i, n] of scouts) {
      for (let k = 0; k < N; k++) note(d === 'h' ? i * N + k : k * N + i, `scout flight over ${d === 'h' ? `row ${ROWS[i]}` : `column ${i + 1}`}, ${n} ship squares`);
      let at = d === 'h' ? i * N + N - 1 : (N - 1) * N + i;
      if (tags.has(at)) at -= d === 'h' ? 1 : N;
      tags.set(at, `✈${n}`);
    }
    return { areas, tags };
  }

  // landed: the volley that has just come down, for the flat boards' splashes and blasts
  function paint(landed = null) {
    if (!S || !$('sbWrap')) return;
    const sea = S.sea, placing = placingNow(), over = S.phase === 'over', watching = sea.player !== S.me.id;
    const waters = { enemy: shown('enemy'), mine: shown('mine') };
    if (placing) waters.mine.ships = layout.map((x, i) => x && { name: spec()[i][0], size: x[2], cells: cellsOf(x), picked: i === pick }).filter(Boolean);
    const rival = sea.seats.indexOf(sea.player) >= 0 ? 1 - sea.seats.indexOf(sea.player) : 1;
    const marks = {
      enemy: findings(airScan('sonar') ? sea.scans.slice(0, -1) : sea.scans, airScan('scout') ? (sea.scouts || []).slice(0, -1) : sea.scouts || []),
      mine: findings(sea.postScans?.[rival] || [], sea.postScouts?.[rival] || []),
    };
    const inAir = playing?.cells?.length ? { side: sideOf(playing), cells: new Set(playing.cells.map(([r, c]) => r * N + c)) } : null;
    const lastV = {};   // the newest landed volley against each sea keeps an outline
    for (const v of sea.volleys || []) if (v.cells.length && v !== playing && !queue.includes(v)) lastV[sideOf(v)] = new Set(v.cells.map(([r, c]) => r * N + c));

    for (const side of ['enemy', 'mine']) {
      const cells = $(side === 'enemy' ? 'sbEnemy' : 'sbMine').children, { shots, ships } = waters[side], { areas, tags } = marks[side];
      const hull = hulls(ships), at = new Map(ships.filter((s) => s.cells).flatMap((s) => s.cells.map(([r, c]) => [r * N + c, s])));
      const down = landed && sideOf(landed) === side ? new Map(landed.cells.map(([r, c, v]) => [r * N + c, v])) : null;
      for (let i = 0; i < N * N; i++) {
        const cell = cells[i], v = shots.get(i), s = at.get(i), scan = areas.get(i), tag = tags.get(i);
        cell.className = 'sea-cell' + (s ? ' ship ' + hull.get(i) : '') + (v === 'sunk' ? ' sunk' : '') + (s?.picked ? ' picked' : '')
          + (scan ? (side === 'enemy' ? ' scanned' : ' scanned-other') : '') + (lastV[side]?.has(i) ? ' last' : '')
          + (inAir?.side === side && inAir.cells.has(i) ? ' inbound' : '') + (down?.has(i) ? (down.get(i) === 'miss' ? ' plop' : ' boom') : '');
        cell.dataset.result = v || 'untried';
        cell.textContent = '';
        if (tag && !(v && !tag.startsWith('✈'))) cell.append(Object.assign(document.createElement('i'), { className: 'sb-tag', textContent: tag }));
        const what = v || (side === 'enemy' ? 'untried' : s ? s.name : 'open water'), row = ROWS[Math.floor(i / N)], col = i % N + 1;
        cell.setAttribute('aria-label', `${side === 'enemy' ? 'Target' : 'Your sea,'} row ${row}, column ${col}: ${what}${v && s ? ` (${s.name})` : ''}${scan ? `; ${scan.join('; ')}` : ''}`);
        cell.title = `${row}${col} · ${v ? { miss: 'Miss', hit: 'Hit', sunk: 'Sunk' }[v] : side === 'enemy' ? 'Untried' : s ? s.name : 'Open water'}${s && v ? ` · ${s.name}` : ''}`;
        // earlier shots stay reachable for the keyboard and screen readers
        if (side === 'enemy') cell.setAttribute('aria-disabled', String(!ctx.myTurn || (!!v && !mode)));
        else cell.setAttribute('aria-disabled', String(!placing));
      }
    }
    $('sbMine').classList.toggle('placing', placing);
    const whose = (id) => `${ctx.player(id)?.name ?? ''}'s sea`;
    $('sbEnemyTitle').textContent = watching ? whose(sea.seats[rival]) : over ? 'Enemy waters · your hunt' : 'Enemy waters';
    $('sbMineTitle').textContent = watching ? whose(sea.player) : over ? 'Your waters · rival shots' : 'Your fleet';

    paintDeck(waters);
    paintAim();
    arrange();
    if (view3d) {
      const colour = (id) => ctx.player(id)?.color || '#4dabf7', rivalId = sea.seats.find((x) => x !== sea.player);
      gl.sync({
        n: N, placing, over, colours: { mine: colour(sea.player), enemy: colour(rivalId) },
        mine: { ...waters.mine, ...marks.mine }, enemy: { ...waters.enemy, ...marks.enemy }, last: lastV,
        sank: landed?.sunk ? { side: sideOf(landed), names: landed.sunk } : null,   // these go down now; others sunk earlier are wrecks already
      });
    }
  }
  const airScan = (kind) => [playing, ...queue].some((v) => v?.kind === kind && v.by === S.sea.player);

  function paintAim() {
    const cells = $('sbEnemy').children, on = new Set(canAim() ? area(aim) : []);
    for (let i = 0; i < cells.length; i++) cells[i].classList.toggle('aim', on.has(i));
    if (view3d) gl.aim([...on], mode);
  }
  // the Fire button: for fingers, which aim before they fire
  function paintShoot() {
    const b = $('sbShoot'), show = canAim() && (touchy || matchTouch()) && !(oneTap() && !mode);
    b.hidden = !show;
    if (!show) return;
    const verb = mode ? `${POWER[mode].icon} ${POWER[mode].name}` : '🎯 Fire';
    b.disabled = aim < 0;
    b.textContent = aim < 0 ? (mode ? `${verb}: tap a square` : '🎯 Tap a square to aim')
      : mode === 'scout' ? `${verb}: ${dir === 'h' ? `row ${ROWS[Math.floor(aim / N)]}` : `column ${aim % N + 1}`}` : `${verb} at ${nameOf(aim)}`;
  }
  const matchTouch = () => typeof window !== 'undefined' && !!window.matchMedia?.('(hover: none)').matches;

  const ready = (key) => {
    const sea = S.sea;
    if (sea.opening) return false;
    return sea.powers ? (sea.minePowers || []).some((p) => p.key === key && p.state === 'ready') : key === 'sonar' ? sea.sonar > 0 : key === 'torpedo' ? sea.torpedo > 0 : false;
  };
  function paintPowers() {
    const box = $('sbPowers'), sea = S.sea;
    const list = sea.powers ? sea.minePowers || [] : ['sonar', 'torpedo'].filter((k) => sea[k] > 0).map((k) => ({ key: k, state: 'ready', ship: '' }));
    box.innerHTML = '';
    box.hidden = !list.length || sea.player !== S.me.id || S.phase !== 'playing';
    const sonarShip = list.find((p) => p.key === 'sonar' && p.state === 'ready');   // two on the big sea: only one lights up
    for (const p of list) {
      const def = POWER[p.key], on = mode === p.key && (p.key !== 'sonar' || p === sonarShip);
      const b = el('button', `sb-power ${p.state}${on ? ' on' : ''}`);
      b.type = 'button'; b.dataset.power = p.key;
      b.append(el('span', 'ic', def.icon), el('b', '', def.name + (on && TURNS.has(p.key) ? (dir === 'h' ? ' ↔' : ' ↕') : '')),
        el('small', '', p.state === 'used' ? 'used' : p.state === 'lost' ? 'lost with the ship' : p.ship || 'once'));
      b.disabled = p.state !== 'ready' || !canAim() || !!sea.opening;
      b.title = `${p.ship ? `${p.ship}: ` : ''}${def.tip}${p.state === 'ready' ? '' : ` (${p.state})`}`;
      b.setAttribute('aria-pressed', String(on));
      b.onclick = () => choose(p.key);
      box.append(b);
    }
  }

  function paintDeck(waters) {
    const sea = S.sea, placing = sea.stage === 'placing', placer = placingNow(), over = S.phase === 'over', isReady = sea.ready[S.me.id], watching = sea.player !== S.me.id;
    $('sbPlace').hidden = !placer;
    $('sbFire').hidden = placing || over;
    $('sbInfo').hidden = placing;
    const st = $('sbStatus');
    st.innerHTML = '';
    const placed = placer && layout.filter(Boolean).length === spec().length;
    const aimHint = mode && mode !== 'rapid' ? `${POWER[mode].icon} ${POWER[mode].tip}${TURNS.has(mode) ? '. Tap the button again to turn it.' : '.'}` : '';
    st.append(el('b', '', placing
      ? watching ? '⚓ Fleets are being placed…' : isReady ? '⚓ Ready. Waiting for the other fleet…'
        : pick >= 0 && !layout[pick] ? `Place your ${spec()[pick][0]} (${spec()[pick][1]} squares)` : placed ? 'Drag a ship to move it, tap it twice to turn it.' : 'Choose a ship to place.'
      : over ? 'Battle over' : ctx.myTurn ? aimHint || (sea.opening ? '🎯 You open fire: a short first turn, no powers.' : '🎯 Your turn: fire!') : watching ? `${ctx.player(S.turn)?.name ?? ''} is aiming…` : playing?.cells.length && sideOf(playing) === 'enemy' ? '🚀 On its way…' : '🌊 Incoming fire…'));
    if (!placing && ctx.myTurn && sea.shotsLeft > 1) {
      const pips = el('span', 'sb-shells'); pips.title = `${sea.shotsLeft} shots left`;
      pips.setAttribute('aria-label', `${sea.shotsLeft} shots left`); pips.setAttribute('role', 'img');
      for (let k = 0; k < sea.shotsLeft; k++) pips.append(el('i'));
      st.append(pips);
    }
    const list = $('sbShips'); list.innerHTML = '';
    if (placer) spec().forEach(([label, len], i) => {
      const b = el('button', 'ship-btn' + (i === pick ? ' on' : '') + (layout[i] ? ' done' : '')), hull = el('span', 'sb-hull');
      b.type = 'button';
      for (let k = 0; k < len; k++) hull.append(el('i'));
      b.append(el('span', 'nm', label), hull);
      if (sea.powers) { const p = POWER[POWER_OF[label]]; if (p) { b.append(el('small', '', `${p.icon} ${p.name}`)); b.lastChild.dataset.icon = p.icon; b.title = p.tip; } }
      b.onclick = () => { pick = i; paint(); };
      list.append(b);
    });
    $('sbReady').disabled = !placed;
    $('sbRotate').disabled = !layout[pick];
    paintPowers(); paintShoot();
    $('sbOneTapWrap').hidden = !(touchy || matchTouch());

    // both fleets as silhouettes: your own hits are marked, sunk ships struck through, powers beside them
    const fleet = (label, ships, own, powers) => {
      const row = el('div', 'sb-fleet'); row.append(el('small', '', label));
      for (const sh of ships) {
        const p = powers?.find((x) => x.ship === sh.name), size = sh.size || sh.cells?.length || 0;
        const hull = el('span', 'sb-hull' + (sh.sunk ? ' sunk' : ''));
        const state = p && !sh.sunk ? (p.state === 'used' ? `, ${POWER[p.key].name} used` : `, ${POWER[p.key].name} ready`) : '';
        const hits = sh.sunk ? size : own && sh.cells ? sh.cells.filter(([r, c]) => waters.mine.shots.has(r * N + c)).length : 0;
        hull.title = `${sh.name}${sh.sunk ? ' (sunk)' : own && hits ? ` (${hits} of ${size} hit)` : ''}${state}`;
        hull.setAttribute('role', 'img'); hull.setAttribute('aria-label', hull.title);
        for (let k = 0; k < size; k++) hull.append(el('i', k < hits ? 'x' : ''));
        if (p && !sh.sunk && p.state !== 'lost') hull.append(el('span', p.state === 'used' ? 'pw used' : 'pw', POWER[p.key].icon));
        row.append(hull);
      }
      return row;
    };
    const fl = $('sbFleets');
    fl.innerHTML = '';
    if (!placing) fl.append(fleet(watching ? ctx.player(sea.seats[1 - sea.seats.indexOf(sea.player)])?.name ?? 'Rival' : 'Enemy', waters.enemy.ships, false, sea.enemyPowers), fleet(watching ? ctx.player(sea.player)?.name ?? '' : 'Yours', waters.mine.ships, true, sea.minePowers));

    const log = $('sbScanLog'), scans = airScan('sonar') ? sea.scans.slice(0, -1) : sea.scans, scouts = airScan('scout') ? (sea.scouts || []).slice(0, -1) : sea.scouts || [];
    log.hidden = !scans.length && !scouts.length;
    log.innerHTML = '';
    if (!log.hidden) log.append(el('b', '', 'What you know'));
    for (const [r, c, count] of scans) {
      const lim = (v) => Math.max(0, Math.min(N - 1, v));
      log.append(el('div', '', `📡 ${name(r, c)}: ${name(lim(r - 1), lim(c - 1))}–${name(lim(r + 1), lim(c + 1))}, ${count} ship squares (scan, not a hit)`));
    }
    for (const [d, i, count] of scouts) log.append(el('div', '', `✈️ ${d === 'h' ? `Row ${ROWS[i]}` : `Column ${i + 1}`}: ${count} ship squares`));
    paintReview(over, watching);
  }
  const POWER_OF = { Carrier: 'scout', Battleship: 'broadside', Cruiser: 'rapid', Submarine: 'torpedo', Destroyer: 'sonar', Frigate: 'sonar' };

  // after the battle: how each side shot
  function paintReview(over, watching) {
    const box = $('sbReview'), sea = S.sea;
    box.hidden = !over;
    box.innerHTML = '';
    if (!over) return;
    const seat = sea.seats.indexOf(sea.player), seats = [seat, 1 - seat];
    const shots = [sea.myShots, sea.theirShots], fleets = [sea.mine, sea.enemy], powers = [sea.minePowers || [], sea.enemyPowers || []];
    const hits = shots.map((l) => l.filter((x) => x[2] !== 'miss').length);
    const afloat = fleets.map((f) => f.filter((s) => !s.sunk).map((s) => s.name));
    const used = powers.map((l) => l.filter((p) => p.state === 'used').map((p) => POWER[p.key].icon).join('') || 'none');
    const rows = [
      ['Shots', ...shots.map((l) => l.length)],
      ['Hits', ...shots.map((l, k) => `${hits[k]} (${l.length ? Math.round(100 * hits[k] / l.length) : 0}%)`)],
      ['Best run', ...seats.map((k) => sea.best?.[k] ?? 0)],
      ...(sea.powers ? [['Powers used', ...used]] : [['Sonar scans', ...seats.map((k) => sea.postScans?.[k]?.length ?? 0)]]),
      ['Still afloat', ...afloat.map((l) => l.join(', ') || 'none')],
    ];
    const t = el('table'), head = el('tr');
    head.append(el('th', '', ''), ...sea.seats.map((_, k) => { const p = ctx.player(sea.seats[seats[k]]); return el('th', '', !watching && k === 0 ? 'You' : p?.name || 'Rival'); }));
    t.append(head);
    for (const [label, ...vals] of rows) { const tr = el('tr'); tr.append(el('th', '', label), ...vals.map((v) => el('td', '', String(v)))); t.append(tr); }
    box.append(el('h3', '', 'After-action report'), t);
    if (sea.postScans?.[seats[1]]?.length || sea.postScouts?.[seats[1]]?.length) box.append(el('p', 'hint left', 'Purple squares on your sea show where your rival scanned.'));
  }

  // ---------- where things go. Landscape: both seas, controls in the side column. Upright: one sea large, the other
  // small beside the controls under it.
  function arrange() {
    const land = typeof document !== 'undefined' && document.body.classList.contains('land'), placing = S.sea.stage === 'placing', mineOnly = placingNow();
    const both = !placing && (view3d ? gl.wide() : land), watchingPlace = placing && !mineOnly;
    const small = both || placing ? null : focusSea === 'enemy' ? 'mine' : 'enemy';
    const key = [land, view3d, both, small, mineOnly, watchingPlace].join();
    if (key === deckKey) return;
    deckKey = key;
    const wrap = $('sbWrap'), seas = $('sbSeas');
    wrap.classList.toggle('is-3d', view3d); wrap.classList.toggle('one-sea', !both);
    const deck = $('sbDeck'), home = land ? $('sbPanel') : $('sbDeckSlot'), mini = $('sbMini');
    if (deck.parentElement !== home) home.prepend(deck);
    if (land) { if (mini.parentElement !== home) deck.after(mini); } else if (mini.parentElement !== $('sbUnder')) $('sbUnder').prepend(mini);
    for (const side of ['enemy', 'mine']) {
      const box = $(side === 'enemy' ? 'sbEnemySea' : 'sbMineSea'), want = small === side ? $('sbMini') : seas;
      if (box.parentElement !== want) { if (want === seas && side === 'enemy') seas.prepend(box); else want.append(box); }
      box.hidden = mineOnly && side === 'enemy';
    }
    $('sbMini').hidden = !small;
    $('sbMini').title = 'Tap to look at this sea';
    seas.classList.toggle('sr-only', view3d);   // in 3D the flat board is there for the keyboard and screen readers
    $('sbFollowWrap').hidden = !view3d || both;
    if (view3d) { gl.resize(); gl.focus(placing ? 'mine' : focusSea); }
  }

  // ---------- the 3D view
  function load3d() {
    const G = gl3();
    if (!G) return;
    G.load().then(() => {
      const box = $('sb3d');
      if (!box?.isConnected || gl) return;
      gl = SeaBattle3D.create(box, {
        down: (side, i, type) => { notePointer(type); return side === 'mine' && dragStart(i); },
        drag: (side, i) => { if (side === 'mine') dragTo(i); },
        up: dragEnd,
        hover: (side, i) => hover(side === 'enemy' ? i : -1),
        tap: (side, i, type) => {
          if (dragged) { dragged = false; return; }
          if (side === 'mine') tapMine(i); else if (side === 'enemy') tapEnemy(i, type);
        },
        lost: () => {   // the GPU took the context away: play on flat, and try 3D again shortly
          drop3d(); setView(false);
          if (++losses <= 3) lossT = setTimeout(() => { if (want3d()) load3d(); }, 1500 * losses);
        },
      });
      setView(!!gl);
    }).catch((e) => { console.warn('Sea Battle 3D off:', e); drop3d(); setView(false); });
  }
  function drop3d() { const g = gl; gl = null; view3d = false; g?.dispose(); }
  function setView(on) {
    if (on && !gl) return load3d();
    if (!$('sbWrap')) return;
    view3d = !!on && !!gl;
    if (!on && gl) drop3d();   // flat by choice: give the GPU back
    $('sb3d').hidden = !view3d;
    $('sbView').hidden = false;
    $('sbView').textContent = view3d ? '▦ Flat board' : '🧊 3D sea';
    if (!view3d && S && S.sea.stage !== 'placing') focusSea = 'enemy';
    deckKey = '';
    if (S) paint();
  }

  // both fleets are placed at once, so the top bar says what to do rather than whose turn it is
  function turnText(s) {
    const sea = s.sea;
    if (sea.stage !== 'placing' || s.phase !== 'playing') return null;
    if (sea.player !== s.me.id) return '⚓ Fleets are being placed…';
    return sea.ready[s.me.id] ? '⚓ Waiting for the other fleet…' : '⚓ Place your fleet';
  }
  // hold the result card until the last ship has gone down
  function overDelay() {
    const left = queue.reduce((a, v) => a + playFor(v) * 1000 + 400, playing ? Math.max(0, playEnds - Date.now()) : 0);
    return left ? left + 2200 : 0;
  }
  const debug = { point: (side, i) => gl?.point(side, i), get gl() { return gl; }, busy: () => !!playing || queue.length > 0, coming: () => [playing, ...queue].map((v) => v?.n).filter(Boolean) };

  return { mount, render, unmount, turnText, overDelay, ownSounds: true, debug };
})();
