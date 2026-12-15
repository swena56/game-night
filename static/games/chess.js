UI.chess = (() => {
  let prevBoard = null;  // the board before the latest move, to tell castling and promotion apart
  // premove: picked during the rival's turn ([fromR, fromC, toR, toC]), sent the moment it's our turn if it's legal
  let pre = null, preSel = null, arrowFit = null;
  let S, ctx, boardEl, sel = null, promo = null, shownLast, view3d = null, slide = null, clockTimer = 0, clockAt = 0, shownTaken = null, shownW = 0;
  // #808: stepping through the game (the board after `viewPly` moves; null = the live board) and the move to point at
  let lastSent = 0;
  // #1556 a double tap or a repeated premove sends one move: a second send within 400 ms is dropped
  const sendMove = (move) => { const t = performance.now(); if (t - lastSent < 400) return false; lastSent = t; ctx.quiet(ctx.act('move', { move })); return true; };
  let viewPly = null, viewArrow = null, shown = null, keyFn = null, drag = null, noClick = 0, lowTick = -1;
  let prePromo = 'Q';   // #817: what a premoved pawn promotes to
  const want3d = () => { try { return localStorage.getItem('chess.view') !== '2d'; } catch { return true; } };
  const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  const NAME = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
  const TEXT = '︎'; // force text (not emoji) rendering of chess glyphs
  const $ = (id) => document.getElementById(id);

  function mount(main, side) {
    sel = null; promo = null; pre = null; preSel = null; shownLast = undefined; slide = null; shownTaken = null; shownW = 0;
    viewPly = null; viewArrow = null; drag = null; lowTick = -1;
    main.innerHTML = `<div id="chClock" class="ch-clocks" hidden></div><div id="chBal" class="ch-bal" aria-hidden="true"><i></i></div><div id="chMat" class="ch-mat"></div><div class="chess-wrap"><div class="chessboard"></div>
      <svg id="chArrow" class="ch-arrow" viewBox="0 0 8 8" aria-hidden="true"><defs><marker id="chHead" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="2.6" markerHeight="2.6" orient="auto"><path d="M0 0 L4 2 L0 4 z"/></marker></defs><line marker-end="url(#chHead)"/></svg><div class="chess3d" id="ch3d" hidden></div><div id="chPromo" class="ch-promo" hidden></div></div>`;  // #1544 the picker covers the board

    side.innerHTML = `<div class="panel">
      <div id="chStatus" class="seat-row"></div>
      <div id="chTaken" class="taken"></div>
      <div id="chNav" class="row ch-nav" hidden></div>
      <ol id="chMoves" class="ch-moves"></ol>
      <div id="chReview" class="ch-review" hidden></div>
      <div id="chDraw" class="row"></div>
      <div id="chUndo" class="row"></div>
      <div class="row" id="chConfirmRow" hidden><button id="chConfirm" class="primary">✅ Confirm move</button><button id="chCancel" class="ghost-btn">✕</button></div>
      <div id="chPuzzle" class="hint left" hidden></div>
      <div class="row"><button id="chResign" class="danger">🏳️ Resign</button></div>
      <label class="check"><input type="checkbox" id="chConfirmOpt"> ✋ Confirm each move (for touchscreens)</label>
      <div class="row"><button id="chView" hidden></button></div>
      <p class="hint left" id="chViewHint" hidden>3D: tap a piece, then its square, or drag the piece there. Drag the board to turn it (up and down tilts it), right-drag or shift-drag to pan, scroll or pinch to zoom, or use the buttons; double-tap resets.</p>
      <p class="hint left ch-keys">Keys: V flat/3D · Q E turn · W S tilt · + − zoom · 0 reset · , . step through the moves · Esc back to the game. Right-click cancels a selection or premove.</p></div>`;
    boardEl = main.querySelector('.chessboard');
    for (let i = 0; i < 64; i++) {
      const sq = document.createElement('button');
      sq.className = 'csq';
      sq.onclick = () => { if (performance.now() - noClick > 400) onSquare(i); };
      boardEl.append(sq);
    }
    gridKeys(boardEl, 8);
    // #806: drag a piece to its square (a tap-tap still works); #817: right-click cancels
    boardEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const sq = e.target.closest?.('.csq'), i = [...boardEl.children].indexOf(sq);
      if (i < 0 || !canDrag(i)) return;
      drag = { i, x: e.clientX, y: e.clientY, moved: false, ghost: null };
      boardEl.setPointerCapture?.(e.pointerId);
    });
    boardEl.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) {
        drag.moved = true;
        pick(drag.i);
        const src = boardEl.children[drag.i].querySelector('.piece'), r = boardEl.children[drag.i].getBoundingClientRect();
        if (src) {
          drag.ghost = src.cloneNode(true); drag.ghost.classList.add('ch-ghost');
          Object.assign(drag.ghost.style, { width: r.width + 'px', height: r.height + 'px' });
          document.body.append(drag.ghost);
          boardEl.children[drag.i].classList.add('dragging');
        }
      }
      if (drag.ghost) { const w = parseFloat(drag.ghost.style.width) / 2; drag.ghost.style.transform = `translate(${e.clientX - w}px, ${e.clientY - w}px)`; }
    });
    const endDrag = (e, cancel) => {
      const d = drag; drag = null;
      if (!d) return;
      d.ghost?.remove(); boardEl.children[d.i]?.classList.remove('dragging');
      if (!d.moved) return;
      noClick = performance.now();
      const j = cancel ? -1 : [...boardEl.children].indexOf(document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.csq'));
      if (j >= 0 && j !== d.i) dropOn(j); else ctx.rerender();
    };
    boardEl.addEventListener('pointerup', (e) => endDrag(e, false));
    boardEl.addEventListener('pointercancel', (e) => endDrag(e, true));
    boardEl.addEventListener('contextmenu', (e) => { e.preventDefault(); cancelPick(); });
    keyFn = (e) => onKey(e);
    addEventListener('keydown', keyFn);
    arrowFit?.disconnect(); arrowFit = new ResizeObserver(() => S && drawArrow(S.chess.last)); arrowFit.observe(boardEl);
    $('chView').onclick = () => {
      try { localStorage.setItem('chess.view', view3d ? '2d' : '3d'); } catch {}
      setView(!view3d);
    };
    if (want3d()) load3d();
    clockTimer = setInterval(tickClock, 200);
    $('chConfirmOpt').checked = confirmOn();
    $('chConfirmOpt').onchange = (e) => { try { localStorage.setItem('chess.confirm', e.target.checked ? '1' : '0'); } catch {} };
    $('chConfirm').onclick = () => { const m = pending; pending = null; if (m && ctx.myTurn) sendMove(m); ctx.rerender(); };
    $('chCancel').onclick = () => { pending = null; ctx.rerender(); };
    $('chResign').onclick = async () => (await ctx.ask('Resign this game?', { ok: '🏳️ Resign', danger: true })) && ctx.quiet(ctx.act('resign'));
  }

  // board index ↔ (row, col) with Black seeing the board from their side
  const flip = () => S.chess.me === 'b';
  const rc = (i) => { const r = Math.floor(i / 8), c = i % 8; return flip() ? [7 - r, 7 - c] : [r, c]; };

  function render(s, c) {
    S = s; ctx = c; clockAt = performance.now();
    const ch = S.chess, moves = ch.moves;
    if (!ctx.myTurn) { sel = null; promo = null; }
    if (S.phase !== 'playing' || !ch.me) pre = preSel = null;
    if (ctx.myTurn) preSel = null;
    if (ctx.myTurn && pre && ctx.act) {
      const want = pre, hits = moves.filter((m) => m[0] === want[0] && m[1] === want[1] && m[2] === want[2] && m[3] === want[3]);
      pre = null;
      if (hits.length) {  // a premoved pawn promotes to a queen
        const m = hits.find((x) => !x[4] || x[4] === prePromo) ?? hits[0];
        setTimeout(() => sendMove(m), 0);
      } else ctx.toast('Premove cancelled: it isn\'t legal now.');
    }
    // #808: back to the live board when it's your move; otherwise the chosen position, read-only
    const played = ch.played || [];
    if (viewPly != null && (viewPly >= played.length || (ctx.myTurn && S.phase === 'playing'))) { viewPly = null; viewArrow = null; }
    const browsing = viewPly != null;
    shown = browsing ? replay(played, viewPly) : { board: ch.board, last: ch.last };
    if (browsing) sel = null;
    const targets = new Set(sel ? moves.filter((m) => m[0] === sel[0] && m[1] === sel[1]).map((m) => m[2] * 8 + m[3]) : []);
    const movable = new Set(browsing ? [] : moves.map((m) => m[0] * 8 + m[1]));
    const lastKey = ch.last?.join() ?? null, animate = !browsing && shownLast !== undefined && lastKey && lastKey !== shownLast;
    if (!browsing) shownLast = lastKey;
    // a capture: the taken piece lingers on its square and fades off while the capturer slides in
    const taken = ch.captured.w.length + ch.captured.b.length;
    const victim = animate && shownTaken != null && taken > shownTaken
      ? (ch.captured.w.length > shownW ? ['w', ch.captured.w.at(-1)] : ['b', ch.captured.b.at(-1)]) : null;
    shownTaken = taken; shownW = ch.captured.w.length;
    // what the last move was, from the board before it: castling, a promotion, a king on the hill
    const moved = animate && prevBoard ? prevBoard[ch.last[0]][ch.last[1]] : null;
    const castled = moved?.[1] === 'K' && Math.abs(ch.last[1] - ch.last[3]) === 2;
    const promoted = moved?.[1] === 'P' && ch.board[ch.last[2]][ch.last[3]]?.[1] !== 'P';
    prevBoard = ch.board.map((row) => [...row]);
    [...boardEl.children].forEach((sq, i) => {
      const [r, col] = rc(i);
      const p = shown.board[r][col], lst = shown.last;
      sq.className = 'csq ' + ((r + col) % 2 ? 'dark' : 'light');
      if (lst && ((lst[0] === r && lst[1] === col) || (lst[2] === r && lst[3] === col))) sq.classList.add('last');
      if (!browsing && ch.check && ch.check[0] === r && ch.check[1] === col) sq.classList.add('check');
      if (sel && sel[0] === r && sel[1] === col) sq.classList.add('sel');
      if (preSel && preSel[0] === r && preSel[1] === col) sq.classList.add('sel');
      if (pre && ((pre[0] === r && pre[1] === col) || (pre[2] === r && pre[3] === col))) sq.classList.add('premove');
      if (targets.has(r * 8 + col)) sq.classList.add(p ? 'capture' : 'target');
      if (promoted && ch.last[2] === r && ch.last[3] === col) sq.classList.add('promoted');
      if (ch.hill && (r === 3 || r === 4) && (col === 3 || col === 4)) sq.classList.add('hill');
      if (!sel && movable.has(r * 8 + col)) sq.classList.add('movable');
      sq.innerHTML = '';
      if (p) {
        const piece = ctx.el('span', `piece ${p[0]} p${p[1]}`, GLYPH[p[1]] + TEXT);
        if (animate && ch.last[2] === r && ch.last[3] === col) {
          slideFrom(piece, ch.last[0] - r, ch.last[1] - col, flip());
          slide = { from: disp(ch.last[0], ch.last[1]), to: i };
        }
        sq.append(piece);
        if (victim && ch.last[2] === r && ch.last[3] === col) sq.append(ctx.el('span', `piece taken ${victim[0]} p${victim[1]}`, GLYPH[victim[1]] + TEXT));
      }
      sq.setAttribute('aria-label', `${'abcdefgh'[col]}${8 - r}, ${p ? `${p[0] === 'w' ? 'white' : 'black'} ${NAME[p[1]]}` : 'empty'}`);
      if (i % 8 === 0) sq.append(ctx.el('span', 'coord rank', String(8 - r)));
      if (i >= 56) sq.append(ctx.el('span', 'coord file', 'abcdefgh'[col]));
    });

    sync3d();
    drawArrow(viewArrow || shown.last);
    // big moments: check (the king's square pulses) and the end of the game
    // #1546 one callout and one sound per move: a check that also promotes or castles shows both, not the last one alone
    const moments = [];
    if (animate && ch.check && S.phase === 'playing') moments.push({ text: 'Check!', tone: ch.turnColor === ch.me ? 'bad' : 'gold', sfx: 'rise' });
    if (castled) moments.push({ text: '🏰 Castled', tone: 'cool', sfx: 'sweep' });
    if (promoted) moments.push({ text: `♛ Promoted to a ${NAME[ch.board[ch.last[2]][ch.last[3]][1]]}!`, tone: 'gold', sfx: 'tag' });
    if (moments.length) {
      const last = moments[moments.length - 1];
      Kit.callout(moments.map((m) => m.text).join(' · '), last.tone, { ms: promoted ? 1200 : 900 });
      ctx.sfx(last.sfx);
    }
    if (animate && !castled && !promoted && !(ch.check && S.phase === 'playing')) ctx.sfx(victim ? 'capture' : 'place');   // #807
    if (S.phase === 'over' && animate && ch.hill && !ch.check && S.winner) Kit.callout('👑 King of the Hill!', S.winner === S.me.id ? 'gold' : 'bad', { sound: S.winner === S.me.id ? 'fanfare' : 'thud', ms: 1800 });
    if (S.phase === 'over' && animate && ch.checks && S.winner && ch.checks.w + ch.checks.b && Math.max(ch.checks.w, ch.checks.b) >= 3) Kit.callout('3️⃣ Third check!', S.winner === S.me.id ? 'gold' : 'bad', { sound: S.winner === S.me.id ? 'fanfare' : 'thud', ms: 1800 });
    else if (S.phase === 'over' && animate && ch.check) Kit.callout('♚ Checkmate!', S.winner === S.me.id ? 'gold' : 'bad', { sound: S.winner === S.me.id ? 'fanfare' : 'thud', ms: 1800 });
    const mine = ch.me ? (ch.me === 'w' ? '♔ You play White' : '♚ You play Black') : '👁 Watching';
    $('chStatus').textContent = mine + (S.phase === 'playing' ? ` · ${ch.turnColor === 'w' ? 'White' : 'Black'} to move` : '')
      + (ch.checks ? ` · 3️⃣ checks: White ${ch.checks.w}/3, Black ${ch.checks.b}/3` : '');
    if (pre || preSel) {
      const sqName = (r, c) => 'abcdefgh'[c] + (8 - r);
      const x = ctx.el('button', 'ghost-btn', '✕');
      x.onclick = () => { pre = preSel = null; ctx.rerender(); };
      $('chStatus').append(ctx.el('span', 'ch-pre', pre ? ` · ⏩ Premove ${sqName(pre[0], pre[1])}→${sqName(pre[2], pre[3])}` : ' · ⏩ Premove: pick a square'), x);
      const pawn = pre && ch.board[pre[0]][pre[1]]?.[1] === 'P' && (pre[2] === 0 || pre[2] === 7);
      if (pawn) {   // #817: a premoved pawn on its last step: pick what it becomes
        const pb = ctx.el('button', 'ghost-btn ch-prepromo', `= ${GLYPH[prePromo]}${TEXT}`);
        pb.title = 'Promote to (tap to change)';
        pb.onclick = () => { prePromo = 'QRBN'['QRBN'.indexOf(prePromo) + 1] || 'Q'; ctx.rerender(); };
        $('chStatus').append(pb);
      }
    }
    // captured material, most valuable first, and who is ahead (+N in pawns)
    const VAL = { Q: 9, R: 5, B: 3, N: 3, P: 1, K: 0 };
    const worth = (color) => ch.captured[color].reduce((t, k) => t + VAL[k], 0);
    // #1539 the lead comes from the pieces still on the board, so a promotion (pawn to queen or rook) counts too
    const onBoard = (color) => (ch.board || []).flat().reduce((t, c) => (c && c[0] === color ? t + (VAL[c[1]] || 0) : t), 0);
    const lead = ch.board ? onBoard('w') - onBoard('b') : worth('b') - worth('w');  // white's lead, in points
    const tray = (label, color, plus) => {
      const row = ctx.el('div', 'taken-row', label + ' ');
      const ks = [...ch.captured[color]].sort((a, b) => VAL[b] - VAL[a]);
      if (!ks.length) row.append('—');
      for (const k of ks) row.append(ctx.el('span', `piece ${color} p${k}`, GLYPH[k] + TEXT));
      if (plus > 0) row.append(ctx.el('b', '', `+${plus}`));
      return row;
    };
    // the balance of material as a tug of war above the board: white's share grows from the left (from Black's side, the right)
    const bal = $('chBal');
    bal.firstChild.style.width = `${50 + Math.max(-45, Math.min(45, lead * 4))}%`;
    bal.classList.toggle('flip', flip());
    bal.title = lead ? `${lead > 0 ? 'White' : 'Black'} is ${Math.abs(lead)} ahead in material` : 'Material is level';
    $('chTaken').innerHTML = '';
    $('chTaken').append(tray('White took:', 'b', lead), tray('Black took:', 'w', -lead));
    const mat = $('chMat'), mineC = ch.me || 'w', foeC = mineC === 'w' ? 'b' : 'w', myLead = mineC === 'w' ? lead : -lead;
    const strip = (color, plus, label) => `<span class="ch-mat-side"><small>${label}</small>${[...ch.captured[color]].sort((a, b) => VAL[b] - VAL[a]).map((k) => `<i class="piece ${color} p${k}">${GLYPH[k]}${TEXT}</i>`).join('')}${plus > 0 ? `<b>+${plus}</b>` : ''}</span>`;
    const matHtml = (ch.captured.w.length + ch.captured.b.length)
      ? strip(foeC, myLead, ch.me ? 'You' : (mineC === 'w' ? 'White' : 'Black')) + strip(mineC, -myLead, ch.me ? 'Rival' : (foeC === 'w' ? 'White' : 'Black')) : '';
    if (mat.innerHTML !== matHtml) mat.innerHTML = matHtml;
    mat.hidden = !matHtml;

    const list = $('chMoves'), sans = ch.sans || [];
    list.innerHTML = '';
    const canBrowse = played.length === sans.length;
    for (let i = 0; i < sans.length; i += 2) {
      const li = ctx.el('li', '');
      li.append(ctx.el('span', 'ch-no', `${i / 2 + 1}.`));   // #1557 the move number, always shown
      for (const k of [i, i + 1]) {
        if (k >= sans.length) break;
        // #1557 the latest half-move stands out (a bright mark, not only the list's end)
        const b = ctx.el(canBrowse ? 'button' : 'span', 'ch-mv' + (viewPly === k + 1 ? ' on' : '') + (k === sans.length - 1 && viewPly == null ? ' latest' : ''), sans[k]);
        if (canBrowse) { b.type = 'button'; b.onclick = () => browse(k + 1); }
        li.append(b);
      }
      list.append(li);
    }
    list.hidden = !sans.length;
    if (!browsing) list.scrollTop = list.scrollHeight;
    const nav = $('chNav');
    nav.hidden = !canBrowse || !played.length;
    nav.innerHTML = '';
    if (!nav.hidden) {
      const btn = (t, title, ply, off) => { const b = ctx.el('button', 'ghost-btn', t); b.title = title; b.disabled = off; b.onclick = () => browse(ply); return b; };
      const at = browsing ? viewPly : played.length;
      nav.append(btn('⏮', 'The start', 0, at === 0), btn('◀', 'Back a move (,)', Math.max(0, at - 1), at === 0),
        ctx.el('span', 'ch-navat', browsing ? `Move ${at}/${played.length}` : 'Live'),
        btn('▶', 'Forward a move (.)', at + 1, !browsing), btn('⏭', 'Back to the game (Esc)', null, !browsing));
    }

    // 🔎 after the game: the biggest turning points, each with the best move the engine found instead (a quick search, not gospel)
    const rv = $('chReview'), rev = S.phase === 'over' ? ch.review : null;
    rv.hidden = !rev; rv.innerHTML = '';
    if (rev) {
      rv.append(ctx.el('h4', '', '🔎 Turning points'));
      if (!rev.done) rv.append(ctx.el('p', 'hint', 'Reviewing the game…'));
      else if (!rev.swings.length) rv.append(ctx.el('p', 'hint', 'No big swings: nobody gave much away.'));
      for (const sw of [...rev.swings].sort((a, b) => a.ply - b.ply)) {
        const n = Math.floor(sw.ply / 2) + 1, who = sw.color === 'w' ? 'White' : 'Black';
        const li = ctx.el(canBrowse ? 'button' : 'p', 'ch-turn' + (viewPly === sw.ply && viewArrow ? ' on' : ''), `${n}${sw.color === 'w' ? '.' : '…'} ${who} played ${sw.played} (−${(sw.loss / 100).toFixed(1)}). Better: ${sw.best}`);
        if (canBrowse) { li.type = 'button'; li.title = 'Show this position and the better move'; li.onclick = () => browse(sw.ply, sw.bestMove); }   // #808
        rv.append(li);
      }
    }

    const pr = $('chPromo'); pr.innerHTML = ''; pr.hidden = !promo;
    if (promo) for (const k of 'QRBN') {
      const b = ctx.el('button', 'piece-btn');
      b.append(ctx.el('span', `piece ${ch.me || 'w'} p${k}`, GLYPH[k] + TEXT));
      b.onclick = () => { const m = [...promo, k]; promo = null; sel = null; sendMove(m); };
      pr.append(b);
    }
    const dr = $('chDraw'); dr.innerHTML = '';
    const playing = S.phase === 'playing' && ch.me;
    if (playing && ch.drawOffer && ch.drawOffer !== S.me.id) {
      const yes = ctx.el('button', 'primary', '🤝 Accept draw'); yes.onclick = () => ctx.quiet(ctx.act('draw_accept'));
      const no = ctx.el('button', '', 'Decline'); no.onclick = () => ctx.quiet(ctx.act('draw_decline'));
      dr.append(yes, no);
    } else if (playing) {
      const b = ctx.el('button', '', ch.drawOffer ? 'Draw offered…' : '🤝 Offer draw');
      b.disabled = !!ch.drawOffer; b.onclick = () => ctx.quiet(ctx.act('draw_offer'));
      dr.append(b);
    }
    $('chResign').disabled = !playing;
    if (!ctx.myTurn) pending = null;
    $('chConfirmRow').hidden = !pending;
    const sq_ = (r, c) => 'abcdefgh'[c] + (8 - r);
    if (pending) $('chConfirm').textContent = `✅ Confirm ${sq_(pending[0], pending[1])}→${sq_(pending[2], pending[3])}`;
    // #2189.2 today's mate-in-one, with a streak of days solved on this device
    const pz = $('chPuzzle');
    pz.hidden = ch.variant !== 'mate1';
    if (!pz.hidden) {
      let st = {}; try { st = JSON.parse(localStorage.getItem('chess.mate1')) || {}; } catch {}
      const solved = S.phase === 'over' && S.winner === S.me?.id && ch.played?.length === 1;
      if (solved && st.last !== ch.day) {
        const y = new Date(Date.parse(ch.day) - 864e5).toISOString().slice(0, 10);
        st = { last: ch.day, streak: st.last === y ? (st.streak || 0) + 1 : 1 };
        try { localStorage.setItem('chess.mate1', JSON.stringify(st)); } catch {}
      }
      pz.textContent = `🧩 Puzzle of the day (${ch.day}): White mates in one.${st.streak ? ` 🔥 ${st.streak}-day streak` : ''}${solved ? ' ✅ Solved!' : ''}`;
    }
    if (ch.undo) undoRow($('chUndo'), ch.undo, S, ctx, !!ch.me); else $('chUndo').innerHTML = '';
  }

  // the last move as an arrow over the 2D board (squares in display order, so it turns with the board)
  function drawArrow(last) {
    const svg = $('chArrow'); if (!svg) return;
    svg.style.display = last && !view3d ? '' : 'none';
    if (!last || view3d) return;
    const a = disp(last[0], last[1]), b = disp(last[2], last[3]);
    const [x1, y1, x2, y2] = [a % 8 + 0.5, Math.floor(a / 8) + 0.5, b % 8 + 0.5, Math.floor(b / 8) + 0.5];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, cut = 0.32;  // stop short of the centre, so the head doesn't hide the piece
    const line = svg.querySelector('line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2 - ((x2 - x1) / len) * cut); line.setAttribute('y2', y2 - ((y2 - y1) / len) * cut);
    // sit exactly over the 64 squares (inside the board's padding)
    const wrap = svg.parentElement.getBoundingClientRect(), first = boardEl.firstElementChild.getBoundingClientRect(), lastSq = boardEl.lastElementChild.getBoundingClientRect();
    Object.assign(svg.style, { left: first.left - wrap.left + 'px', top: first.top - wrap.top + 'px', width: lastSq.right - first.left + 'px', height: lastSq.bottom - first.top + 'px' });
  }

  // ---------- optional 3D view (static/games/chess3d.js); the 2D board stays the source of truth
  const disp = (r, c) => (flip() ? (7 - r) * 8 + (7 - c) : r * 8 + c);
  let gl = null;  // the 3D scene once created, false if WebGL is unavailable
  function load3d() {
    const ready = GL3.load();
    ready.then(() => {
      if (!boardEl?.isConnected || gl) return;
      gl = Chess3D.create($('ch3d'), (i) => onSquare(i), () => {
        // the GPU context was lost (phone app switch): make a new 3D board
        if (!gl) return;
        gl.dispose(); gl = null;
        if (view3d) load3d();
      }, { canDrag, onDrop: (from, to) => { pick(from); dropOn(to); }, onCancel: cancelPick }) || false;
      setView(!!gl);
    }).catch(() => { gl = false; setView(false); });
  }
  function setView(on) {
    if (on && gl === null) return load3d();
    view3d = on && !!gl;
    $('ch3d').hidden = !view3d;
    boardEl.hidden = view3d;
    const btn = $('chView');
    btn.hidden = gl === false;
    btn.textContent = view3d ? '▦ Flat board' : '🧊 3D board';
    $('chViewHint').hidden = !view3d;
    if (S) { sync3d(); drawArrow(S.chess.last); }
  }
  function sync3d() {
    const s = slide; slide = null;
    if (!view3d || !gl) return;
    const list = [];
    [...boardEl.children].forEach((sq, i) => {
      const [r, c] = rc(i), p = (shown || S.chess).board[r][c];
      if (p) list.push({ i, color: p[0], kind: p[1] });
    });
    const arr = viewArrow || (shown || S.chess).last;   // #1547 the same last move the 2D arrow shows
    const arrow = arr ? { from: disp(arr[0], arr[1]), to: disp(arr[2], arr[3]) } : null;
    gl.sync(list, [...boardEl.children], flip() ? 'b' : 'w', s, arrow);
  }

  function unmount() {
    if (gl) gl.dispose(); gl = null; view3d = null; clearInterval(clockTimer); arrowFit?.disconnect(); arrowFit = null;
    if (keyFn) removeEventListener('keydown', keyFn); keyFn = null; drag?.ghost?.remove(); drag = null;
  }

  // #808: the board after the first `n` moves, replayed from the start (castling, en passant and promotion included)
  function replay(played, n) {
    const b = [['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'], Array(8).fill('bP'), ...Array.from({ length: 4 }, () => Array(8).fill(null)),
      Array(8).fill('wP'), ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR']];
    let last = null;
    for (const [fr, fc, tr, tc, pr] of played.slice(0, n)) {
      const p = b[fr][fc];
      if (!p) continue;
      if (p[1] === 'P' && fc !== tc && !b[tr][tc]) b[fr][tc] = null;   // en passant
      if (p[1] === 'K' && Math.abs(tc - fc) === 2) { const [rf, rt] = tc === 6 ? [7, 5] : [0, 3]; b[fr][rt] = b[fr][rf]; b[fr][rf] = null; }
      b[tr][tc] = pr ? p[0] + pr : p; b[fr][fc] = null;
      last = [fr, fc, tr, tc];
    }
    return { board: b, last };
  }
  function browse(ply, arrow) {
    const n = (S.chess.played || []).length;
    viewPly = ply == null || ply >= n ? null : Math.max(0, ply);
    viewArrow = viewPly != null && arrow ? arrow : null;
    sel = null; promo = null;
    ctx.rerender();
  }

  // #806: who may pick up the piece on square i
  function canDrag(i) {
    const ch = S?.chess;
    if (!ch || viewPly != null || !ch.me || S.phase !== 'playing' || promo) return false;
    const [r, c] = rc(i);
    if (ctx.myTurn) return ch.moves.some((m) => m[0] === r && m[1] === c);
    return ch.board[r][c]?.[0] === ch.me && !!ctx.act;
  }
  function pick(i) {   // select without toggling (a drag starts on the piece)
    const [r, c] = rc(i);
    if (ctx.myTurn) sel = [r, c]; else { preSel = [r, c]; pre = null; }
  }
  function dropOn(j) { if (ctx.myTurn) onSquare(j); else premove(j); }
  function cancelPick() {   // #817
    if (!(sel || pre || preSel || promo)) return;
    sel = null; pre = null; preSel = null; promo = null;
    ctx.rerender();
  }
  // #816: keys for the view and for stepping through the game
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
    if (document.querySelector('#modal:not([hidden]), #chatPanel:not([hidden])')) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, n = (S?.chess?.played || []).length;
    const at = viewPly ?? n;
    if (k === 'v') { $('chView')?.hidden || $('chView').click(); }
    else if (view3d && gl?.key?.(k)) { /* turned, tilted or zoomed */ }
    else if (k === ',' || k === 'PageUp') browse(Math.max(0, at - 1));
    else if (k === '.' || k === 'PageDown') { if (viewPly != null) browse(at + 1); else return; }
    else if (k === 'Home' && n) browse(0);
    else if (k === 'Escape' && (viewPly != null || sel || pre || preSel)) { if (viewPly != null) browse(null); else cancelPick(); }
    else return;
    e.preventDefault();
  }

  // chess clock: the server sends both clocks; the mover's counts down locally between updates
  const fmt = (t) => { t = Math.max(0, t); const m = Math.floor(t / 60), sec = t - m * 60; return t < 20 ? `${m}:${sec.toFixed(1).padStart(4, '0')}` : `${m}:${String(Math.floor(sec)).padStart(2, '0')}`; };
  function tickClock() {
    const box = $('chClock'), ch = S?.chess;
    if (!box) return;
    const times = ch?.clock || ch?.used;  // a countdown with a clock, else the time each player has used
    box.hidden = !times;
    if (!times) return;
    const since = (performance.now() - clockAt) / 1000, running = S.phase === 'playing' && !S.paused ? S.turn : null;
    // the opponent's clock first, then mine (Black, then White when watching)
    const order = ch.me === 'b' ? [...ch.seats] : [...ch.seats].reverse();
    // #1545 the two rows are updated in place each tick (text and class), not rebuilt, so nothing flickers or loses a click
    if (box.children.length !== order.length) box.innerHTML = '';
    order.forEach((pid, idx) => {
      const p = ctx.player(pid);
      const t = times[pid] + (pid === running ? (ch.clock ? -since : since) : 0);
      const cls = 'ch-clock' + (pid === running ? ' on' : '') + (ch.clock && pid === running && t < 20 ? ' low' : '');
      if (ch.clock && pid === running && pid === S.me?.id && t < 10 && t > 0) {   // #810: your last ten seconds tick
        const sec = Math.ceil(t);
        if (sec !== lowTick) { lowTick = sec; ctx.sfx(sec <= 3 ? 'tickfast' : 'tick'); }
      }
      const label = `${ch.seats[0] === pid ? '♔' : '♚'} ${p?.name ?? '?'}${ch.inc ? ` · +${ch.inc}s` : ''}`;
      const time = ch.clock ? fmt(t) : `⏱ ${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
      let row = box.children[idx];
      if (!row) { row = ctx.el('div', cls); row.append(ctx.el('span', '', label), ctx.el('b', '', time)); box.append(row); }
      if (row.className !== cls) row.className = cls;
      if (row.firstChild.textContent !== label) row.firstChild.textContent = label;
      if (row.lastChild.textContent !== time) row.lastChild.textContent = time;
    });
  }

  let pending = null;   // #2189.11 a move waiting for confirmation
  const confirmOn = () => { try { return localStorage.getItem('chess.confirm') === '1'; } catch { return false; } };
  function onSquare(i) {
    if (pending) { pending = null; ctx.rerender(); }
    if (viewPly != null) return browse(null);   // a tap on a past position goes back to the game
    if (!ctx.myTurn) return premove(i);
    if (promo) return;
    const [r, c] = rc(i);
    const moves = S.chess.moves;
    if (sel) {
      const hits = moves.filter((m) => m[0] === sel[0] && m[1] === sel[1] && m[2] === r && m[3] === c);
      if (hits.length > 1) { promo = [sel[0], sel[1], r, c]; return ctx.rerender(); }
      if (hits.length === 1) {
        // #2189.11 an optional second tap to confirm (touchscreens): the move waits on the 'Confirm' button
        if (confirmOn()) { pending = hits[0]; sel = null; return ctx.rerender(); }
        sel = null; sendMove(hits[0]); return ctx.rerender();
      }
    }
    sel = moves.some((m) => m[0] === r && m[1] === c) ? [r, c] : null;
    ctx.rerender();
  }

  // during the rival's turn: tap a piece, then a square; tap the piece again (or ✕ in the status) to cancel
  function premove(i) {
    const ch = S.chess;
    if (S.phase !== 'playing' || !ch.me || !ctx.act) return;
    const [r, c] = rc(i), mine = ch.board[r][c]?.[0] === ch.me;
    if (preSel && !(preSel[0] === r && preSel[1] === c) && !mine) { pre = [...preSel, r, c]; preSel = null; }
    else if (preSel && preSel[0] === r && preSel[1] === c) preSel = null;
    else if (mine) { preSel = [r, c]; pre = null; }
    else pre = preSel = null;
    ctx.rerender();
  }

  const ownTimer = (s) => !!s.chess?.clock;  // the board shows both clocks; skip the top-bar timer

  return { mount, render, unmount, ownTimer };
})();
