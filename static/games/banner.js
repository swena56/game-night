// Hidden Banner (#544): a hidden-rank battle on an 8×10 (or 8×8) field, or an 11×11 cross for 3–4 players. The board is drawn flat (buttons) and,
// where WebGL works, in 3D (static/games/banner3d.js); the flat board stays the source of truth for highlights.
// Setup: tap two of your pieces to swap them, then Deploy. Battle: tap a piece, then a glowing square.
UI.banner = (() => {
  let hoverOff = null, S, ctx, boardEl, sel = null, lay = null, layFrom = null, peekMode = false, flareMode = false, shownKey = null, clashT = 0, clashShowT = 0, keyFn = null, seenPeek = null, threatKey = '';
  let view3d = null, gl = null, slide = null, offered = false, dragged = false, syncT = 0, aliveWas = null;
  const $ = (id) => document.getElementById(id);
  const want3d = () => { try { return localStorage.getItem('banner.view') !== '2d'; } catch { return true; } };
  const wantFightCam = () => { try { return localStorage.getItem('banner.fightCam') !== '0'; } catch { return true; } };
  const B = () => S.banner;
  const K = (k) => B().kinds[k];          // [rank, name, emoji]
  // #2207: 'Selected: 🐎 Knight (rank 7). ' for the hint over the field
  function selLabel() {
    const b = B(); if (sel == null) return '';
    const pc = b.cells.find((c) => idxOf(c.r, c.c) === sel);
    const kind = pc?.k && b.kinds[pc.k];
    return kind ? `Selected: ${kind[2]} ${kind[1]}${kind[0] ? ` (rank ${kind[0]})` : ''}. ` : '';
  }

  function mount(main, side) {
    sel = null; lay = null; layFrom = null; peekMode = false; shownKey = null; slide = null; view3d = null; offered = false;
    main.innerHTML = `<div class="hb-wrap"><div class="hb-board" id="hbBoard" role="grid" aria-label="Hidden Banner field"></div>
      <div class="hb-3d" id="hb3d" hidden></div><div class="hb-clash" id="hbClash" hidden></div>
      <div class="hb-hud" id="hbHud" hidden><div class="hb-hudtop"><div id="hbHudSeats" class="hb-hudseats"></div><button id="hbHudTrain" type="button" class="hb-hudtrain" aria-label="Training and strategy">🎓</button><p id="hbHudHint"></p><span id="hbHudPly" class="hb-ply" hidden></span></div>
        <div class="hb-hudlow"><div class="hb-hudbtns" id="hbHudBtns"></div>
        <details class="hb-drawer" id="hbDrawer"><summary>🪦 Roster</summary><div id="hbDrawerBody"></div></details></div></div></div>`;
    side.innerHTML = `<div class="panel">
      <div id="hbSeats" class="hb-seats"></div>
      <p id="hbHint" class="hint left"></p>
      <p id="hbMatch" class="hint left hb-match" aria-live="polite" hidden></p>
      <div id="hbSetup" class="row hb-btns" hidden>
        <button id="hbShuffle" type="button">🎲 Shuffle</button>
        <button id="hbFort" type="button">🏰 Fortress</button>
        <button id="hbAggro" type="button" title="Big pieces and scouts up front">⚔️ Aggressive</button>
        <button id="hbSaveLay" type="button" title="Save this layout for this army size">💾 Save</button>
        <button id="hbLoadLay" type="button" title="Use your saved layout">📋 My layout</button>
        <button id="hbUndoLay" type="button" title="Put back the layout you had before the last preset" hidden>↶ Undo</button>
        <button id="hbDeploy" type="button" class="primary">🚩 Deploy</button></div>
      <div id="hbBattle" class="row hb-btns" hidden><button id="hbSpy" type="button">🔭 Spyglass</button></div>
      <div class="row hb-btns" id="hbFlareRow" hidden><button id="hbFlare" type="button" title="Light up a 3×3 patch of the field until your next move">🎆 Flare</button></div>
      <details class="hb-notes" id="hbNotes" hidden><summary>📓 Notebook: enemy pieces you've seen</summary><div id="hbNoteList"></div></details>
      <div id="hbRecap"></div>
      <p id="hbPly" class="hint left hb-ply" hidden></p>
      <div id="hbLegend" class="hb-legend"></div>
      <div class="row"><button id="hbTrainBtn" type="button">🎓 Training &amp; strategy</button><button id="hbView" type="button" hidden></button></div>
      <label class="hb-opt" id="hbFightCamWrap"><input type="checkbox" id="hbFightCam"> 🎥 Zoom to fights</label>
      <p class="hint left" id="hbViewHint" hidden>3D: tap a piece, then a square. Drag to turn and tilt the field, pinch (or scroll) to zoom, move two fingers to slide it; double-tap or ⌂ resets. To scroll the page, drag outside the field.</p></div>`;
    boardEl = $('hbBoard');
    boardEl.addEventListener('click', (e) => {
      if (dragged) { dragged = false; return; }
      const b = e.target.closest('.hb-sq');
      if (b) onSquare(+b.dataset.i);
    });
    dragSwap();
    // #1494 pointing at a known enemy with a piece selected says how that fight goes (2D squares; 3D sends hbhover)
    const hoverMatch = (e) => matchup(e.type === 'hbhover' ? e.detail : +e.target.closest?.('.hb-sq')?.dataset.i);
    boardEl.addEventListener('pointerover', hoverMatch);
    boardEl.addEventListener('focusin', hoverMatch);
    document.addEventListener('hbhover', hoverMatch);
    hoverOff = () => document.removeEventListener('hbhover', hoverMatch);
    const savedKey = (n) => `banner.layout.${n}`;
    const validSaved = (arr) => Array.isArray(arr) && lay && arr.length === lay.length
      && [...arr].sort().join(',') === [...lay].sort().join(',');
    const readSaved = () => {
      try { const a = JSON.parse(localStorage.getItem(savedKey(lay?.length || 0)) || 'null'); return validSaved(a) ? a : null; }
      catch { return null; }
    };
    // #1488 a preset (or loading a saved layout) can be undone once
    let layPrev = null;
    const keepPrev = () => { if (lay) { layPrev = lay.slice(); $('hbUndoLay').hidden = false; } };
    $('hbUndoLay').onclick = () => { if (!layPrev) return; const cur = lay; lay = layPrev; layPrev = cur; layFrom = null; changed(); draw(); ctx.toast('Layout restored.'); };
    const preset = (style) => { keepPrev(); lay = arrange(style); layFrom = null; changed(); draw(); };
    $('hbShuffle').onclick = () => preset('shuffle');
    $('hbFort').onclick = () => preset('fort');
    $('hbAggro').onclick = () => preset('aggro');
    $('hbSaveLay').onclick = () => {
      if (!lay) return;
      try { localStorage.setItem(savedKey(lay.length), JSON.stringify(lay)); ctx.toast(`Saved ${lay.length}-piece layout.`); }
      catch { ctx.toast('Could not save layout in this browser.'); }
      renderSide();
    };
    $('hbLoadLay').onclick = () => {
      const a = readSaved();
      if (!a) return ctx.toast('No saved layout for this army size yet.');
      keepPrev(); lay = a.slice(); layFrom = null; changed(); draw();
    };
    // #1480 the banner in the front row is one scout run from being taken: ask once before deploying it there
    let frontOk = 0;
    $('hbDeploy').onclick = () => {
      const b = B(), front = lay ? lay.slice((b.depth - 1) * b.zw, b.depth * b.zw) : [];
      if (front.includes('B') && Date.now() - frontOk > 6000) {
        frontOk = Date.now();
        return ctx.toast('⚠️ Your 🚩 Banner is in the front row, where the first enemy move can reach it. Press Deploy again to keep it there.');
      }
      layFrom = null; ctx.quiet(ctx.act('deploy', { layout: lay }));
    };
    // #1489 keys: S spyglass, Enter deploy, Escape clears the selection
    keyFn = (e) => {
      if (!boardEl?.isConnected || e.target.closest?.('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
      const b = B(); if (!b) return;
      if (e.key === 'Escape' && (sel != null || peekMode || flareMode)) { sel = null; peekMode = false; flareMode = false; draw(); e.preventDefault(); }
      else if ((e.key === 's' || e.key === 'S') && b.stage === 'battle' && !$('hbBattle').hidden) { $('hbSpy').click(); e.preventDefault(); }
      else if (e.key === 'Enter' && b.stage === 'setup' && !$('hbSetup').hidden && !e.target.closest?.('button')) { $('hbDeploy').click(); e.preventDefault(); }
    };
    document.addEventListener('keydown', keyFn);
    $('hbClash').onclick = () => { clearTimeout(clashT); $('hbClash').hidden = true; };   // #734: tap to dismiss
    $('hbSpy').onclick = () => { peekMode = !peekMode; sel = null; draw(); };
    $('hbView').onclick = () => {
      try { localStorage.setItem('banner.view', view3d ? '2d' : '3d'); } catch {}
      setView(!view3d);
    };
    if (want3d()) load3d(); else setView(false);   // flat chosen earlier: still offer the 3D switch
    const fc = $('hbFightCam');
    fc.checked = wantFightCam();
    fc.onchange = () => { try { localStorage.setItem('banner.fightCam', fc.checked ? '1' : '0'); } catch {} };
    $('hbTrainBtn').onclick = $('hbHudTrain').onclick = () => train();
  }
  function train() {
    if (typeof BannerTrain === 'undefined' || !S?.banner) return;
    BannerTrain.open(ctx, S.banner.kinds, { onClose: () => { try { localStorage.setItem('banner.trained', '1'); } catch {} } });
  }
  // the first time someone sits down to play, the training opens by itself (until they close it once)
  function offerTraining() {
    if (offered) return;
    offered = true;
    try { if (localStorage.getItem('banner.trained')) return; } catch { return; }
    setTimeout(() => { if (boardEl?.isConnected && S?.banner?.stage === 'setup' && !document.getElementById('hbTrain')) train(); else offered = false; }, 900);
  }

  // #729: once deployed, a changed layout goes to the server by itself (shortly, so a run of swaps is one send)
  function changed() {
    const b = B();
    if (!b || b.stage !== 'setup' || b.me == null || !b.ready[b.seats[b.me]]) return;
    clearTimeout(syncT);
    syncT = setTimeout(() => { if (B()?.stage === 'setup') ctx.quiet(ctx.act('deploy', { layout: lay })); }, 350);
  }
  // #728: setting up on the flat field, drag one of your pieces onto another to swap them
  function dragSwap() {
    let from = null, ghost = null;
    const sqAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('.hb-sq');
    boardEl.addEventListener('pointerdown', (e) => {
      const b = B(), q = e.target.closest('.hb-sq');
      if (!b || b.stage !== 'setup' || b.me == null || !q || layIdx(+q.dataset.i) < 0 || S.phase !== 'playing') return;
      from = { i: +q.dataset.i, x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    boardEl.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return;
      if (!ghost && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 10) return;
      if (!ghost) {
        const tok = boardEl.children[from.i]?.querySelector('.hb-tok');
        if (!tok) { from = null; return; }
        ghost = tok.cloneNode(true); ghost.classList.add('hb-ghost');
        const r = tok.getBoundingClientRect(); ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
        document.body.append(ghost);
        try { boardEl.setPointerCapture(e.pointerId); } catch {}
      }
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      e.preventDefault();
    });
    const end = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const was = from; from = null;
      if (!ghost) return;
      ghost.remove(); ghost = null; dragged = true;
      setTimeout(() => { dragged = false; }, 0);
      const q = e.type === 'pointerup' ? sqAt(e.clientX, e.clientY) : null;
      const a = layIdx(was.i), b2 = q ? layIdx(+q.dataset.i) : -1;
      if (a < 0 || b2 < 0 || a === b2) return;
      [lay[a], lay[b2]] = [lay[b2], lay[a]]; layFrom = null; ctx.sfx('place'); changed(); draw();
    };
    boardEl.addEventListener('pointerup', end);
    boardEl.addEventListener('pointercancel', end);
  }

  function unmount() { hoverOff?.(); hoverOff = null; if (keyFn) document.removeEventListener('keydown', keyFn); keyFn = null; seenPeek = null; clearTimeout(clashShowT); clearTimeout(syncT); document.querySelector('.hb-ghost')?.remove(); gl?.dispose?.(); gl = null; view3d = null; clearTimeout(clashT); document.body.classList.remove('hb-full'); document.getElementById('hbTrain')?.remove(); }

  // ----- geometry: display index ↔ board square (seat 1 sees the field turned round)
  // the field is turned so your own army is at the bottom (3–4 players: a quarter turn for the side armies)
  const side = () => (B().me != null ? B().sides[B().me] : 'S');
  const cols = () => B().w;
  function toDisp(r, c) {
    const { h, w } = B();
    switch (side()) {
      case 'N': return [h - 1 - r, w - 1 - c];
      case 'W': return [w - 1 - c, r];
      case 'E': return [c, h - 1 - r];
      default: return [r, c];
    }
  }
  function sqOf(i) {   // display index → board square
    const { h, w } = B(), dr = Math.floor(i / w), dc = i % w;
    switch (side()) {
      case 'N': return [h - 1 - dr, w - 1 - dc];
      case 'W': return [dc, w - 1 - dr];
      case 'E': return [h - 1 - dc, dr];
      default: return [dr, dc];
    }
  }
  const idxOf = (r, c) => { const [dr, dc] = toDisp(r, c); return dr * cols() + dc; };
  // #2207: armies in deeper, richer versions of the players' colours (the light seat colours looked washed out on the field)
  const deepCache = new Map();
  function deep(hex) {
    if (deepCache.has(hex)) return deepCache.get(hex);
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return hex;
    const n = parseInt(m[1], 16), rgb = [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => v / 255);
    const mx = Math.max(...rgb), mn = Math.min(...rgb), d = mx - mn;
    let h = 0, s = 0, l = (mx + mn) / 2;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      h = mx === rgb[0] ? ((rgb[1] - rgb[2]) / d) % 6 : mx === rgb[1] ? (rgb[2] - rgb[0]) / d + 2 : (rgb[0] - rgb[1]) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    s = Math.min(1, s * 1.15 + 0.08); l = Math.min(l, 0.5) * 0.86;
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), o = l - c / 2;
    const [r, g, bl] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    const out = '#' + [r, g, bl].map((v) => Math.round((v + o) * 255).toString(16).padStart(2, '0')).join('');
    deepCache.set(hex, out);
    return out;
  }
  const colorOf = (seat) => deep(ctx.player(B().seats[seat])?.color || (seat ? '#4dabf7' : '#ef476f'));
  // setup layout index (row from the back, column from the left) ↔ display index
  const layIdx = (i) => {
    const b = B(), r = Math.floor(i / b.w), c = i % b.w - b.x0, j = b.h - 1 - r;
    return j < b.depth && c >= 0 && c < b.zw ? j * b.zw + c : -1;
  };

  function arrange(style) {
    const b = B(), kinds = [];
    for (const [k, n] of Object.entries(b.roster)) for (let x = 0; x < n; x++) kinds.push(k);
    const zw = b.zw, n = b.depth * zw, grid = new Array(n).fill(null);
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const take = (k) => kinds.splice(kinds.indexOf(k), 1);
    const bc = Math.floor(Math.random() * zw);
    grid[bc] = 'B'; take('B');
    if (style === 'fort') {
      for (const i of [bc - 1, bc + 1].filter((c) => c >= 0 && c < zw).concat(b.depth > 1 ? [zw + bc] : [])) if (kinds.includes('S')) { grid[i] = 'S'; take('S'); }
    }
    shuffle(kinds);
    if (style === 'aggro') {   // #728: the dragon, giant, knights and scouts in the front row; snares stay back
      const pri = { D: 0, T: 1, K: 2, C: 3, P: 4, G: 5, M: 6, A: 7, S: 9 };
      kinds.sort((x, y) => (pri[x] ?? 8) - (pri[y] ?? 8) + (Math.random() - 0.5) * 0.5);
      for (let i = n - 1; i >= 0; i--) if (!grid[i]) grid[i] = kinds.shift();
      return grid;
    }
    if (style === 'fort') kinds.sort((x, y) => (x === 'S') - (y === 'S'));   // spare snares go deep, not up front
    for (let i = n - 1; i >= 0; i--) if (!grid[i]) grid[i] = style === 'fort' ? kinds.shift() : kinds.pop();
    return grid;
  }

  // ----- render
  function render(state, context) {
    S = state; ctx = context;
    const b = B();
    if (!b) return;
    alerts(b);
    if (boardEl.childElementCount !== b.h * b.w) {
      boardEl.innerHTML = '';
      boardEl.style.setProperty('--rows', b.h);
      boardEl.style.setProperty('--cols', b.w);
      for (let i = 0; i < b.h * b.w; i++) {
        const q = document.createElement('button');
        q.type = 'button'; q.className = 'hb-sq'; q.dataset.i = i;
        boardEl.append(q);
      }
      gridKeys(boardEl, b.w);
    }
    if (b.stage === 'setup' && b.me != null && S.phase !== 'over' && ctx.act) offerTraining();
    if (b.stage !== 'setup' || b.me == null) { lay = null; layFrom = null; clearTimeout(syncT); }
    else if (!lay || lay.length !== b.depth * b.zw) lay = [...b.layout];
    // #731: an army knocked out of a 3–4 player game gets its own banner
    const alive = (b.alive || []).join(',');
    if (aliveWas != null && alive !== aliveWas && b.stage === 'battle') {
      const out = aliveWas.split(',').filter((x) => x !== '' && !(b.alive || []).includes(+x)).map(Number);
      for (const seat of out) {
        const who = seat === b.me ? 'Your army is' : `${ctx.player(b.seats[seat])?.name || 'An army'}'s army is`;
        ctx.toast(`☠️ ${who} out of the battle`);
      }
    }
    aliveWas = alive;
    if (!ctx.myTurn) { sel = null; peekMode = false; }
    if (!b.spy) peekMode = false;
    if (!b.flare) flareMode = false;
    const key = b.last ? `${b.ply}:${b.last.id}` : null;
    if (key && shownKey !== null && key !== shownKey) onNewMove(b.last);
    shownKey = key || '';
    draw();
  }

  const fightOf = (att, dfn) => dfn === 'B' ? 'win' : dfn === 'S' ? (att === 'M' ? 'win' : 'lose') : att === 'A' && dfn === 'D' ? 'win'
    : K(att)[0] > K(dfn)[0] ? 'win' : K(att)[0] < K(dfn)[0] ? 'lose' : 'tie';
  function matchup(i) {
    const box = $('hbMatch'); if (!box) return;
    const b = B(), cells = b ? cellAt() : null, a = sel != null ? cells?.get(sel) : null, d = Number.isInteger(i) ? cells?.get(i) : null;
    if (!a?.k || !d?.k || d.s === b.me || a.s !== b.me) { box.hidden = true; return; }
    const res = fightOf(a.k, d.k), nm = (k) => `${K(k)[2]} ${K(k)[1]}${K(k)[0] ? ` (${K(k)[0]})` : ''}`;
    const why = d.k === 'B' ? 'anyone takes the banner' : d.k === 'S' ? (a.k === 'M' ? 'a sapper clears snares' : 'only a sapper survives a snare')
      : a.k === 'A' && d.k === 'D' ? 'the assassin slays a dragon it attacks' : res === 'tie' ? 'equal ranks: both fall' : 'higher rank wins';
    box.textContent = `${nm(a.k)} → ${nm(d.k)}: ${res === 'win' ? '✅ you win' : res === 'lose' ? '❌ you lose' : '🤝 both fall'} (${why}).`;
    box.hidden = false;
  }

  function cellAt() {
    const m = new Map();
    for (const c of B().cells) m.set(idxOf(c.r, c.c), c);
    return m;
  }

  function draw() {
    const b = B(), cells = cellAt(), ruins = new Set(b.ruins.map(([r, c]) => idxOf(r, c))), voids = new Set((b.voids || []).map(([r, c]) => idxOf(r, c)));
    const dests = new Set(), movable = new Set();
    for (const [fr, fc, tr, tc] of b.moves) {
      movable.add(idxOf(fr, fc));
      if (sel === idxOf(fr, fc)) dests.add(idxOf(tr, tc));
    }
    const lastFrom = b.last ? idxOf(...b.last.from) : -1, lastTo = b.last ? idxOf(...b.last.to) : -1;
    const setup = b.stage === 'setup' && b.me != null;
    [...boardEl.children].forEach((q, i) => {
      let pc = cells.get(i), k = pc?.k, seat = pc?.s;
      if (setup) {
        const j = layIdx(i);
        pc = null; k = null; seat = null;
        if (j >= 0) { k = lay[j]; seat = b.me; pc = { k, s: b.me }; }
      }
      q.className = 'hb-sq' + (ruins.has(i) ? ' ruin' : '') + (((Math.floor(i / b.w) + i % b.w) % 2) ? ' alt' : '') + (voids.has(i) ? ' void' : '')
        + (dests.has(i) ? (pc ? ' target hit' : ' target') : '') + (i === sel ? ' sel' : '')
        + (i === lastFrom || i === lastTo ? ' last' : '') + (movable.has(i) && ctx.myTurn && !peekMode ? ' can' : '')
        + (setup && layIdx(i) >= 0 ? ' mine-zone' : '') + (setup && layIdx(i) === layFrom ? ' sel' : '')
        + (peekMode && pc && seat !== b.me && !k ? ' peekable' : '');
      q.innerHTML = '';
      if (!pc) { q.setAttribute('aria-label', ruins.has(i) ? 'ruins' : 'empty'); return; }
      const tok = document.createElement('span');
      const hidden = !k, scoutGuess = hidden && pc.far;
      tok.className = 'hb-tok' + (seat === b.me ? ' own' : ' foe') + (hidden ? ' hidden' : '') + (pc.known ? ' known' : '') + (pc.peek ? ' peeked' : '') + (hidden && pc.moved ? ' moved' : '');
      tok.style.setProperty('--c', colorOf(seat));
      if (pc.id != null) tok.dataset.id = pc.id;
      if (k || pc.far) tok.dataset.k = k || 'C';
      if (scoutGuess) tok.dataset.far = '1';   // #1485 deduced from a long run, not seen
      const kk = k || (scoutGuess ? 'C' : null);
      tok.append(ctx.el('span', 'hb-em', kk ? K(kk)[2] : '❔'));
      if (kk && K(kk)[0]) tok.append(ctx.el('span', 'hb-rk', String(K(kk)[0])));
      // #2207: the selected piece says what it is
      if (kk && (i === sel || (setup && layIdx(i) === layFrom))) q.append(ctx.el('span', 'hb-tag', K(kk)[1]));
      if (pc.peek) tok.append(ctx.el('span', 'hb-badge', '🔭'));
      else if (hidden && pc.moved && !scoutGuess) tok.append(ctx.el('span', 'hb-badge', '👣'));
      q.append(tok);
      q.setAttribute('aria-label', `${seat === b.me ? 'your' : 'enemy'} ${kk ? K(kk)[1] : 'hidden piece'}${scoutGuess && hidden ? ' (it ran, so a scout)' : ''}`);
    });
    renderSide();
    sync3d();
  }

  function renderSide() {
    const b = B();
    const box = $('hbSeats');
    box.innerHTML = '';
    b.seats.forEach((pid, seat) => {
      const p = ctx.player(pid);
      const out = b.stage === 'battle' && b.alive && !b.alive.includes(seat);
      const row = ctx.el('div', 'hb-seat' + (S.turn === pid && S.phase === 'playing' ? ' turn' : '') + (seat === b.me ? ' me' : '') + (out ? ' out' : ''));
      const dot = ctx.el('span', 'hb-dot'); dot.style.background = colorOf(seat);
      const status = b.stage === 'setup' ? (b.ready[pid] ? '🚩 deployed' : 'arranging…') : out ? '☠️ out' : `${b.cells.filter((c) => c.s === seat).length} on the field`;
      row.append(dot, ctx.el('span', 'hb-name', (p?.name || 'Player') + (seat === b.me ? ' (you)' : '')), ctx.el('span', 'hb-stat', status));
      const lost = ctx.el('div', 'hb-lost');
      lost.title = 'Fallen';
      for (const k of b.lost[seat]) lost.append(ctx.el('span', '', K(k)[2]));
      row.append(lost);
      box.append(row);
    });
    const setup = b.stage === 'setup' && b.me != null;
    $('hbSetup').hidden = !setup || S.phase !== 'playing';
    if (setup && lay) {
      let hasSaved = false;
      try {
        const a = JSON.parse(localStorage.getItem(`banner.layout.${lay.length}`) || 'null');
        hasSaved = Array.isArray(a) && a.length === lay.length && [...a].sort().join(',') === [...lay].sort().join(',');
      } catch {}
      $('hbLoadLay').disabled = !hasSaved;
    }
    $('hbDeploy').textContent = b.ready[b.seats[b.me]] ? '🚩 Deploy again' : '🚩 Deploy';
    $('hbBattle').hidden = b.stage !== 'battle' || b.me == null || !b.spy;
    $('hbSpy').textContent = peekMode ? '✖ Cancel spyglass' : `🔭 Spyglass (${b.spy})`;
    $('hbSpy').disabled = !ctx.myTurn;
    $('hbFlareRow').hidden = b.stage !== 'battle' || b.me == null || !b.flare;
    $('hbFlare').textContent = flareMode ? '✖ Cancel flare' : `🎆 Flare (${b.flare})`;
    $('hbFlare').disabled = !ctx.myTurn;
    if (!$('hbFlare').dataset.wired) { $('hbFlare').dataset.wired = 1; $('hbFlare').onclick = () => { flareMode = !flareMode; peekMode = false; renderSide(); }; }
    // 📓 #2190.4 the enemy pieces you've seen (in fights, through the spyglass or under a flare), and where they are now
    const notes = $('hbNotes'), seen = b.me == null ? [] : b.cells.filter((c) => c.s !== b.me && c.k);
    notes.hidden = b.stage !== 'battle' || b.me == null;
    if (!notes.hidden) {
      const nm = (k) => `${b.kinds[k][2]} ${b.kinds[k][1]}`, sqn = (r, c) => `${'ABCDEFGHIJK'[c]}${b.h - r}`;
      $('hbNoteList').replaceChildren(...(seen.length ? seen.sort((x, y) => b.kinds[y.k][0] - b.kinds[x.k][0]).map((c) => ctx.el('div', 'hint left', `${nm(c.k)} at ${sqn(c.r, c.c)}${c.peek ? ' (only you know)' : ''}`))
        : [ctx.el('p', 'hint left', 'Nothing yet: fight, look through the spyglass or fire a flare.')]));
    }
    // #2190.19 how each army did
    const rc = $('hbRecap');
    if (b.recap) rc.replaceChildren(ctx.el('p', 'hint left', '📋 ' + b.seats.map((pid, i) => `${ctx.player(pid)?.name ?? '?'}: 🏹 ${b.recap[i].scouted} scout runs · ⛏️ ${b.recap[i].defused} snares cleared · 🚩 ${b.recap[i].banners} banners`).join(' · ')));
    else rc.replaceChildren();
    const mine = ctx.myTurn && b.stage === 'battle';
    $('hbHint').textContent = b.me == null ? 'Watching. Each side sees only its own pieces until they fight.'
      : setup ? (b.ready[b.seats[b.me]] ? 'Deployed. Swaps you make now are sent at once, until every army is ready.'
        : layFrom != null ? 'Now tap the piece to swap it with.' : 'Your army is at the bottom. Tap (or drag) two pieces to swap them, then Deploy. Keep the 🚩 banner safe!')
        : S.phase !== 'playing' ? 'Every piece is shown now.'
          : peekMode ? 'Tap a hidden enemy piece to look at it (only you will see it).'
            : !mine ? 'The rival is thinking…'
              : sel == null ? 'Your move: tap a piece that can move (it glows), then a square.' : selLabel() + 'Tap a glowing square. Moving onto an enemy starts a fight.';
    // the 3D view's overlay: the same hint, a one-line score, and the action buttons moved onto the field
    $('hbHudHint').textContent = $('hbHint').textContent;
    const hs = $('hbHudSeats');
    hs.innerHTML = '';
    b.seats.forEach((pid, seat) => {
      const out = b.stage === 'battle' && b.alive && !b.alive.includes(seat);   // #731
      const chip = ctx.el('span', 'hb-hudseat' + (S.turn === pid && S.phase === 'playing' ? ' turn' : '') + (out ? ' out' : ''));
      chip.style.setProperty('--c', colorOf(seat));
      chip.append(ctx.el('i'), ctx.el('b', '', seat === b.me ? 'You' : (ctx.player(pid)?.name || 'Rival')),
        ctx.el('span', '', b.stage === 'setup' ? (b.ready[pid] ? '🚩' : '…') : out ? '☠️' : String(b.cells.filter((c) => c.s === seat).length)));
      hs.append(chip);
    });
    // legend: every kind, its rank and how many the enemy still has
    const leg = $('hbLegend');
    leg.innerHTML = '';
    const foes = (b.alive || b.seats.map((_, i) => i)).filter((i) => i !== b.me);
    leg.append(ctx.el('div', 'hb-leghead', b.me == null ? 'Still on the field' : foes.length > 1 ? `The ${foes.length} enemy armies still have` : 'The enemy still has'));
    for (const k of ['D', 'T', 'K', 'P', 'G', 'M', 'C', 'A', 'S', 'B']) {
      const left = foes.reduce((n, f) => n + b.roster[k] - b.lost[f].filter((x) => x === k).length, 0);
      const it = ctx.el('div', 'hb-leg' + (left ? '' : ' gone'));
      it.append(ctx.el('span', 'hb-em', K(k)[2]), ctx.el('span', 'hb-lname', `${K(k)[0] || '–'} ${K(k)[1]}`), ctx.el('span', 'hb-left', `×${left}`));
      leg.append(it);
    }
    leg.title = 'The enemy pieces still on the field';
    // #1486 in a free-for-all, each rival's big pieces separately
    if (foes.length > 1) {
      for (const f of foes) {
        const row = ctx.el('div', 'hb-legfoe'); row.style.setProperty('--c', colorOf(f));
        const has = ['D', 'T', 'K', 'A', 'M', 'C'].map((k) => [k, b.roster[k] - b.lost[f].filter((x) => x === k).length]).filter(([, n]) => n > 0);
        row.append(ctx.el('b', '', ctx.player(b.seats[f])?.name || 'Rival'), ctx.el('span', '', ' ' + (has.map(([k, n]) => `${K(k)[2]}${n > 1 ? '×' + n : ''}`).join(' ') || 'only small pieces')));
        row.setAttribute('aria-label', `${ctx.player(b.seats[f])?.name || 'Rival'} still has ` + (has.map(([k, n]) => `${n} ${K(k)[1]}`).join(', ') || 'only small pieces'));
        leg.append(row);
      }
    }
    // #730: in 3D the panel is out of sight, so the same roster (and what has fallen) folds out of the HUD
    const dr = $('hbDrawerBody');
    if (dr) {
      dr.innerHTML = '';
      dr.append(leg.cloneNode(true));
      const fallen = ctx.el('div', 'hb-fallen');
      b.seats.forEach((pid, seat) => {
        if (!b.lost[seat].length) return;
        const line = ctx.el('div', 'hb-fline');
        line.style.setProperty('--c', colorOf(seat));
        line.append(ctx.el('b', '', seat === b.me ? 'You' : (ctx.player(pid)?.name || 'Rival')), ctx.el('span', '', b.lost[seat].map((k) => K(k)[2]).join('')));
        fallen.append(line);
      });
      if (fallen.childElementCount) { dr.append(ctx.el('div', 'hb-leghead', 'Fallen'), fallen); }
      $('hbDrawer').hidden = b.stage !== 'battle';
    }
    // #733: the move count, and a warning when the cap is near
    const left = (b.cap || 0) - (b.ply || 0), plyTxt = b.stage === 'battle' && b.cap ? `⏳ Move ${b.ply} of ${b.cap}` + (left <= 40 ? ` — ${left} left, then the stronger army wins` : '') : '';
    for (const id of ['hbPly', 'hbHudPly']) { const e = $(id); e.textContent = plyTxt; e.hidden = !plyTxt; e.classList.toggle('warn', !!plyTxt && left <= 40); }
  }

  // #1481 a spyglass peek says what it saw; #1492 an enemy stepping next to your banner is called out
  function alerts(b) {
    const peeked = b.cells.filter((c) => c.peek && c.k);
    if (seenPeek == null) seenPeek = new Set(peeked.map((c) => c.id));
    for (const c of peeked) if (!seenPeek.has(c.id)) {
      seenPeek.add(c.id);
      const [rank, name, em] = K(c.k);
      Kit.callout(`🔭 ${em} ${name}${rank ? ` (${rank})` : ''}`, 'cool', { ms: 1800 });
    }
    if (b.me == null || b.stage !== 'battle') return;
    const flag = b.cells.find((c) => c.s === b.me && c.k === 'B');
    const near = flag ? b.cells.filter((c) => c.s !== b.me && Math.abs(c.r - flag.r) + Math.abs(c.c - flag.c) === 1) : [];
    const key = near.map((c) => c.id).sort().join(',');
    if (key && key !== threatKey) { Kit.callout('⚠️ An enemy is next to your banner!', 'bad', { ms: 1800 }); ctx.sfx?.('alarm'); }
    threatKey = key;
    boardEl?.classList.toggle('hb-threat', !!key);
  }

  function onNewMove(last) {
    slide = { from: idxOf(...last.from), to: idxOf(...last.to), id: last.id, fight: last.fight, a: last.a, d: last.d,
      aColor: colorOf(last.seat), dColor: colorOf(last.dseat ?? 1 - last.seat), aOwn: last.seat === B().me, dOwn: (last.dseat ?? 1 - last.seat) === B().me,
      fightCam: wantFightCam() };
    const far = Math.abs(last.from[0] - last.to[0]) + Math.abs(last.from[1] - last.to[1]) > 1;
    if (!last.fight) return ctx.sfx(far ? 'hbdash' : 'place');   // #737: a scout's run whooshes
    const b = B(), mineAtt = last.seat === b.me;
    const mineDef = (last.dseat ?? 1 - last.seat) === b.me;
    const good = last.fight === 'tie' || (!mineAtt && !mineDef) ? null : (last.fight === 'win') === mineAtt;
    ctx.sfx('hbclash');   // #2207: every fight rings out: steel on steel, then how it went
    setTimeout(() => ctx.sfx(last.d === 'S' && last.fight === 'lose' ? 'boom' : last.fight === 'tie' ? 'thud' : good === null ? 'capture' : good ? 'good' : 'bad'), 170);
    // #737: the big reveals get their own cues on top
    if (last.d === 'B') setTimeout(() => ctx.sfx('hbbanner'), 250);
    else if (last.a === 'A' && last.d === 'D' && last.fight === 'win') setTimeout(() => ctx.sfx('hbslay'), 150);
    else if (far) ctx.sfx('hbdash');
    const box = $('hbClash');
    box.innerHTML = '';
    const side = (k, seat, won) => {
      const d = ctx.el('div', 'hb-cside' + (won ? ' won' : ' fell'));
      d.style.setProperty('--c', colorOf(seat));
      d.append(ctx.el('span', 'hb-em', K(k)[2]), ctx.el('b', '', K(k)[0] ? String(K(k)[0]) : ''), ctx.el('small', '', K(k)[1]));
      return d;
    };
    box.append(side(last.a, last.seat, last.fight === 'win'), ctx.el('span', 'hb-vs', '⚔️'), side(last.d, last.dseat ?? 1 - last.seat, last.fight === 'lose'));
    // #734: where it happened and who fought; a tap on the card dismisses it
    const name = (seat) => (seat === b.me ? 'You' : ctx.player(b.seats[seat])?.name || 'Rival');
    const at = (sq) => `${'ABCDEFGHIJK'[sq[1]]}${b.h - sq[0]}`;
    box.append(ctx.el('div', 'hb-cwho', `${name(last.seat)} ${at(last.from)} → ${at(last.to)} · ${name(last.dseat ?? 1 - last.seat)}`));
    box.append(ctx.el('div', 'hb-res', last.fight === 'tie' ? 'Equal ranks: both fall' : last.d === 'S' ? (last.fight === 'win' ? 'Snare cleared' : 'Caught in the snare') : last.d === 'B' ? 'The banner falls!' : `${K(last.fight === 'win' ? last.a : last.d)[1]} wins`));
    clearTimeout(clashT); clearTimeout(clashShowT);
    box.hidden = true;
    const show = () => {   // in 3D the card waits for the charge to land
      box.hidden = false;
      box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
      clashT = setTimeout(() => { box.hidden = true; }, 2200);
    };
    if (view3d) clashShowT = setTimeout(show, 650); else show();   // #1495 the show and the hide have their own timers
  }

  function onSquare(i) {
    const b = B();
    if (!b || S.phase !== 'playing') return;
    if (b.stage === 'setup') {
      if (b.me == null) return;
      const j = layIdx(i);
      if (j < 0) { layFrom = null; return draw(); }
      if (layFrom == null) layFrom = j;
      else if (layFrom === j) layFrom = null;
      else { [lay[layFrom], lay[j]] = [lay[j], lay[layFrom]]; layFrom = null; ctx.sfx('place'); changed(); }
      return draw();
    }
    if (!ctx.myTurn) return;
    const [r, c] = sqOf(i), pc = cellAt().get(i);
    const cl = boardEl.children[i]?.classList;
    if (cl?.contains('ruin') || cl?.contains('void')) return ctx.toast(cl.contains('ruin') ? '🏚️ Ruins: no piece can stand or pass here.' : 'Off the field.');   // #719
    if (flareMode) { flareMode = false; ctx.sfx('hbspy'); ctx.quiet(ctx.act('flare', { r, c })); return; }   // 🎆 #2190.11
    if (peekMode) {
      if (pc && pc.s !== b.me && !pc.k) { peekMode = false; ctx.sfx('hbspy'); ctx.quiet(ctx.act('peek', { r, c })); }   // #737
      else ctx.toast('Tap a hidden enemy piece.');
      return;
    }
    if (sel != null) {
      const [fr, fc] = sqOf(sel);
      if (b.moves.some((m) => m[0] === fr && m[1] === fc && m[2] === r && m[3] === c)) {
        sel = null;
        ctx.quiet(ctx.act('move', { fr, fc, r, c }));
        return;
      }
    }
    if (sel != null && b.shuttle) {   // #732: the one square the back-and-forth rule rules out
      const [fr, fc] = sqOf(sel);
      if (b.shuttle[0] === fr && b.shuttle[1] === fc && b.shuttle[2] === r && b.shuttle[3] === c) {
        return ctx.toast('↔ Back-and-forth rule: a piece can\'t shuttle between the same two squares a fourth time in a row.');
      }
    }
    if (pc && pc.s === b.me) {
      if (b.moves.some((m) => m[0] === r && m[1] === c)) {
        sel = sel === i ? null : i;
        const [sr, sc] = sel != null ? sqOf(sel) : [];
        if (sel != null && b.shuttle?.[0] === sr && b.shuttle?.[1] === sc) ctx.toast('↔ This piece has gone back and forth three times: it can\'t step straight back again.');
      }
      else { sel = null; ctx.toast(pc.k === 'B' || pc.k === 'S' ? `Your ${K(pc.k)[1].toLowerCase()} never moves.` : 'That piece has nowhere to go.'); }
    } else sel = null;
    draw();
  }

  function turnText(state) {
    const b = state.banner;
    if (!b || state.phase !== 'playing') return null;
    if (b.stage === 'setup') return b.me != null && !b.ready[b.seats[b.me]] ? 'Arrange your army, then Deploy' : 'Waiting for both armies to deploy';
    return null;
  }

  function myMove(state) {
    const b = state.banner;
    return !!b && b.stage === 'setup' && b.me != null && !b.ready[b.seats[b.me]];
  }

  // ----- optional 3D view
  function load3d() {
    GL3.load().then(() => {
      if (!boardEl?.isConnected || gl) return;
      gl = Banner3D.create($('hb3d'), (i) => onSquare(i), () => {
        if (!gl) return;
        gl.dispose(); gl = null;
        if (view3d) load3d();
      }) || false;
      setView(!!gl);
    }).catch((e) => { console.warn('Hidden Banner 3D off:', e); gl = false; setView(false); });
  }
  function setView(on) {
    if (on && gl === null) return load3d();
    view3d = on && !!gl;
    $('hb3d').hidden = !view3d;
    boardEl.hidden = view3d;
    const btn = $('hbView');
    btn.hidden = gl === false;
    btn.textContent = view3d ? '▦ Flat field' : '🧊 3D field';
    $('hbViewHint').hidden = !view3d;
    $('hbFightCamWrap').hidden = !view3d;
    $('hbHud').hidden = !view3d;
    boardEl.parentElement.classList.toggle('is-3d', view3d);
    document.body.classList.toggle('hb-full', view3d);
    const home = view3d ? $('hbHudBtns') : $('hbHint').parentElement;
    for (const id of ['hbSetup', 'hbBattle']) if ($(id).parentElement !== home) (view3d ? home.append($(id)) : $('hbLegend').before($(id)));
    if (S) draw();
  }
  function sync3d() {
    const s = slide; slide = null;
    if (!view3d || !gl) return;
    const list = [];
    [...boardEl.children].forEach((q, i) => {
      const t = q.querySelector('.hb-tok');
      if (!t) return;
      const own = t.classList.contains('own');
      list.push({ i, color: t.style.getPropertyValue('--c'), kind: t.dataset.k || null, own, peek: t.classList.contains('peeked'), moved: t.classList.contains('moved'), far: t.dataset.far === '1', id: t.dataset.id != null ? +t.dataset.id : null });
    });
    gl.sync(list, [...boardEl.children], B().h, s, B().w);
    if (B().me != null) gl.home?.(B().sides?.[B().me], colorOf(B().me));
  }

  return { mount, render, unmount, turnText, myMove };
})();
