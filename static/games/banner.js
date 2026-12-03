// Hidden Banner (#544): a hidden-rank battle on an 8×10 (or 8×8) field, or an 11×11 cross for 3–4 players. The board is drawn flat (buttons) and,
// where WebGL works, in 3D (static/games/banner3d.js); the flat board stays the source of truth for highlights.
// Setup: tap two of your pieces to swap them, then Deploy. Battle: tap a piece, then a glowing square.
UI.banner = (() => {
  let S, ctx, boardEl, sel = null, lay = null, layFrom = null, peekMode = false, shownKey = null, clashT = 0;
  let view3d = null, gl = null, slide = null, offered = false;
  const $ = (id) => document.getElementById(id);
  const want3d = () => { try { return localStorage.getItem('banner.view') !== '2d'; } catch { return true; } };
  const B = () => S.banner;
  const K = (k) => B().kinds[k];          // [rank, name, emoji]

  function mount(main, side) {
    sel = null; lay = null; layFrom = null; peekMode = false; shownKey = null; slide = null; view3d = null; offered = false;
    main.innerHTML = `<div class="hb-wrap"><div class="hb-board" id="hbBoard" role="grid" aria-label="Hidden Banner field"></div>
      <div class="hb-3d" id="hb3d" hidden></div><div class="hb-clash" id="hbClash" hidden></div>
      <div class="hb-hud" id="hbHud" hidden><div class="hb-hudtop"><div id="hbHudSeats" class="hb-hudseats"></div><button id="hbHudTrain" type="button" class="hb-hudtrain" aria-label="Training and strategy">🎓</button><p id="hbHudHint"></p></div>
        <div class="hb-hudbtns" id="hbHudBtns"></div></div></div>`;
    side.innerHTML = `<div class="panel">
      <div id="hbSeats" class="hb-seats"></div>
      <p id="hbHint" class="hint left"></p>
      <div id="hbSetup" class="row hb-btns" hidden>
        <button id="hbShuffle" type="button">🎲 Shuffle</button>
        <button id="hbFort" type="button">🏰 Fortress</button>
        <button id="hbDeploy" type="button" class="primary">🚩 Deploy</button></div>
      <div id="hbBattle" class="row hb-btns" hidden><button id="hbSpy" type="button">🔭 Spyglass</button></div>
      <div id="hbLegend" class="hb-legend"></div>
      <div class="row"><button id="hbTrainBtn" type="button">🎓 Training &amp; strategy</button><button id="hbView" type="button" hidden></button></div>
      <p class="hint left" id="hbViewHint" hidden>3D: tap a piece, then a square. Drag to turn and tilt the field, pinch (or scroll) to zoom, move two fingers to slide it; double-tap or ⌂ resets. To scroll the page, drag outside the field.</p></div>`;
    boardEl = $('hbBoard');
    boardEl.addEventListener('click', (e) => {
      const b = e.target.closest('.hb-sq');
      if (b) onSquare(+b.dataset.i);
    });
    $('hbShuffle').onclick = () => { lay = arrange('shuffle'); layFrom = null; draw(); };
    $('hbFort').onclick = () => { lay = arrange('fort'); layFrom = null; draw(); };
    $('hbDeploy').onclick = () => { layFrom = null; ctx.quiet(ctx.act('deploy', { layout: lay })); };
    $('hbSpy').onclick = () => { peekMode = !peekMode; sel = null; draw(); };
    $('hbView').onclick = () => {
      try { localStorage.setItem('banner.view', view3d ? '2d' : '3d'); } catch {}
      setView(!view3d);
    };
    if (want3d()) load3d();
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

  function unmount() { gl?.dispose?.(); gl = null; view3d = null; clearTimeout(clashT); document.body.classList.remove('hb-full'); document.getElementById('hbTrain')?.remove(); }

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
  const colorOf = (seat) => ctx.player(B().seats[seat])?.color || (seat ? '#4dabf7' : '#ef476f');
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
    if (style === 'fort') kinds.sort((x, y) => (x === 'S') - (y === 'S'));   // spare snares go deep, not up front
    for (let i = n - 1; i >= 0; i--) if (!grid[i]) grid[i] = style === 'fort' ? kinds.shift() : kinds.pop();
    return grid;
  }

  // ----- render
  function render(state, context) {
    S = state; ctx = context;
    const b = B();
    if (!b) return;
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
    if (b.stage !== 'setup' || b.me == null) { lay = null; layFrom = null; }
    else if (!lay || lay.length !== b.depth * b.zw) lay = [...b.layout];
    if (!ctx.myTurn) { sel = null; peekMode = false; }
    if (!b.spy) peekMode = false;
    const key = b.last ? `${b.ply}:${b.last.id}` : null;
    if (key && shownKey !== null && key !== shownKey) onNewMove(b.last);
    shownKey = key || '';
    draw();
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
      const kk = k || (scoutGuess ? 'C' : null);
      tok.append(ctx.el('span', 'hb-em', kk ? K(kk)[2] : '❔'));
      if (kk && K(kk)[0]) tok.append(ctx.el('span', 'hb-rk', String(K(kk)[0])));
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
      const row = ctx.el('div', 'hb-seat' + (S.turn === pid && S.phase === 'playing' ? ' turn' : '') + (seat === b.me ? ' me' : ''));
      const dot = ctx.el('span', 'hb-dot'); dot.style.background = colorOf(seat);
      const status = b.stage === 'setup' ? (b.ready[pid] ? '🚩 deployed' : 'arranging…') : `${b.cells.filter((c) => c.s === seat).length} on the field`;
      row.append(dot, ctx.el('span', 'hb-name', (p?.name || 'Player') + (seat === b.me ? ' (you)' : '')), ctx.el('span', 'hb-stat', status));
      const lost = ctx.el('div', 'hb-lost');
      lost.title = 'Fallen';
      for (const k of b.lost[seat]) lost.append(ctx.el('span', '', K(k)[2]));
      row.append(lost);
      box.append(row);
    });
    const setup = b.stage === 'setup' && b.me != null;
    $('hbSetup').hidden = !setup || S.phase !== 'playing';
    $('hbDeploy').textContent = b.ready[b.seats[b.me]] ? '🚩 Deploy again' : '🚩 Deploy';
    $('hbBattle').hidden = b.stage !== 'battle' || b.me == null || !b.spy;
    $('hbSpy').textContent = peekMode ? '✖ Cancel spyglass' : `🔭 Spyglass (${b.spy})`;
    $('hbSpy').disabled = !ctx.myTurn;
    const mine = ctx.myTurn && b.stage === 'battle';
    $('hbHint').textContent = b.me == null ? 'Watching. Each side sees only its own pieces until they fight.'
      : setup ? (b.ready[b.seats[b.me]] ? 'Deployed. You can still swap pieces and deploy again until the rival is ready.'
        : layFrom != null ? 'Now tap the piece to swap it with.' : 'Your army is at the bottom. Tap two pieces to swap them, then Deploy. Keep the 🚩 banner safe!')
        : S.phase !== 'playing' ? 'Every piece is shown now.'
          : peekMode ? 'Tap a hidden enemy piece to look at it (only you will see it).'
            : !mine ? 'The rival is thinking…'
              : sel == null ? 'Your move: tap a piece that can move (it glows), then a square.' : 'Tap a glowing square. Moving onto an enemy starts a fight.';
    // the 3D view's overlay: the same hint, a one-line score, and the action buttons moved onto the field
    $('hbHudHint').textContent = $('hbHint').textContent;
    const hs = $('hbHudSeats');
    hs.innerHTML = '';
    b.seats.forEach((pid, seat) => {
      const chip = ctx.el('span', 'hb-hudseat' + (S.turn === pid && S.phase === 'playing' ? ' turn' : ''));
      chip.style.setProperty('--c', colorOf(seat));
      chip.append(ctx.el('i'), ctx.el('b', '', seat === b.me ? 'You' : (ctx.player(pid)?.name || 'Rival')),
        ctx.el('span', '', b.stage === 'setup' ? (b.ready[pid] ? '🚩' : '…') : String(b.cells.filter((c) => c.s === seat).length)));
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
  }

  function onNewMove(last) {
    slide = { from: idxOf(...last.from), to: idxOf(...last.to), id: last.id, fight: last.fight, a: last.a, d: last.d,
      aColor: colorOf(last.seat), dColor: colorOf(last.dseat ?? 1 - last.seat), aOwn: last.seat === B().me, dOwn: (last.dseat ?? 1 - last.seat) === B().me };
    if (!last.fight) return ctx.sfx('place');
    const b = B(), mineAtt = last.seat === b.me;
    const mineDef = (last.dseat ?? 1 - last.seat) === b.me;
    const good = last.fight === 'tie' || (!mineAtt && !mineDef) ? null : (last.fight === 'win') === mineAtt;
    ctx.sfx(last.d === 'S' && last.fight === 'lose' ? 'boom' : last.fight === 'tie' ? 'thud' : good === null ? 'capture' : good ? 'good' : 'bad');
    const box = $('hbClash');
    box.innerHTML = '';
    const side = (k, seat, won) => {
      const d = ctx.el('div', 'hb-cside' + (won ? ' won' : ' fell'));
      d.style.setProperty('--c', colorOf(seat));
      d.append(ctx.el('span', 'hb-em', K(k)[2]), ctx.el('b', '', K(k)[0] ? String(K(k)[0]) : ''), ctx.el('small', '', K(k)[1]));
      return d;
    };
    box.append(side(last.a, last.seat, last.fight === 'win'), ctx.el('span', 'hb-vs', '⚔️'), side(last.d, last.dseat ?? 1 - last.seat, last.fight === 'lose'));
    box.append(ctx.el('div', 'hb-res', last.fight === 'tie' ? 'Equal ranks: both fall' : last.d === 'S' ? (last.fight === 'win' ? 'Snare cleared' : 'Caught in the snare') : last.d === 'B' ? 'The banner falls!' : `${K(last.fight === 'win' ? last.a : last.d)[1]} wins`));
    clearTimeout(clashT);
    box.hidden = true;
    const show = () => {   // in 3D the card waits for the charge to land
      box.hidden = false;
      box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
      clashT = setTimeout(() => { box.hidden = true; }, 2200);
    };
    if (view3d) clashT = setTimeout(show, 650); else show();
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
      else { [lay[layFrom], lay[j]] = [lay[j], lay[layFrom]]; layFrom = null; ctx.sfx('place'); }
      return draw();
    }
    if (!ctx.myTurn) return;
    const [r, c] = sqOf(i), pc = cellAt().get(i);
    const cl = boardEl.children[i]?.classList;
    if (cl?.contains('ruin') || cl?.contains('void')) return ctx.toast(cl.contains('ruin') ? '🏚️ Ruins: no piece can stand or pass here.' : 'Off the field.');   // #719
    if (peekMode) {
      if (pc && pc.s !== b.me && !pc.k) { peekMode = false; ctx.quiet(ctx.act('peek', { r, c })); }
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
      list.push({ i, color: t.style.getPropertyValue('--c'), kind: t.dataset.k || null, own, peek: t.classList.contains('peeked'), moved: t.classList.contains('moved'), id: t.dataset.id != null ? +t.dataset.id : null });
    });
    gl.sync(list, [...boardEl.children], B().h, s, B().w);
  }

  return { mount, render, unmount, turnText, myMove };
})();
