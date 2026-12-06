// Reversi: an 8×8 board; your legal squares glow, the last disc is ringed and flipped discs spin over.
UI.reversi = (() => {
  let seenPass = null;
  let S, ctx, board, seen = '', counted = false;
  const $ = (id) => document.getElementById(id);

  function mount(main, side) {
    seen = ''; counted = false;
    main.innerHTML = '<div class="rv"><div id="rvBar" class="rv-bar"><i></i><b></b><b></b></div><div class="rv-board" id="rvBoard"></div><p id="rvHint" class="hint"></p><div id="rvLegal" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div><div id="rvUndo" class="row center"></div></div>';
    side.innerHTML = '<div class="panel"><div id="rvSeats"></div><div id="rvReview" class="rv-review" hidden></div><p class="hint left">Dark discs have stripes; light discs have a ring.</p><div class="row"><button id="rvResign" class="danger">🏳️ Resign</button></div></div><div class="panel rv-end-panel" id="rvEndPanel" hidden><h3>♟ Endgame comparison</h3><p id="rvEndNote"></p><ol id="rvEndList"></ol></div>';
    board = $('rvBoard');
    for (let c = 0; c < 64; c++) {
      const b = ctx?.el ? ctx.el('button', 'rv-cell') : Object.assign(document.createElement('button'), { className: 'rv-cell' });
      b.setAttribute('aria-label', `${'abcdefgh'[c % 8]}${Math.floor(c / 8) + 1}`);
      b.onclick = () => ctx.myTurn && ctx.quiet(ctx.act('place', { cell: c }));
      // a preview with a mouse or keyboard: a ghost disc, and (with hints on) the discs it would turn
      b.onpointerenter = (e) => e.pointerType === 'mouse' && preview(c);
      b.onpointerleave = () => preview(null);
      b.onfocus = () => preview(c); b.onblur = () => preview(null);
      board.append(b);
    }
    gridKeys(board, 8);
    $('rvResign').onclick = async () => (await ctx.ask('Resign this game?', { ok: '🏳️ Resign', danger: true })) && ctx.quiet(ctx.act('resign'));
  }

  const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function flipsFor(bd, me, c) {
    const out = [], r0 = Math.floor(c / 8), c0 = c % 8;
    for (const [dr, dc] of DIRS) {
      const run = [];
      let r = r0 + dr, cc = c0 + dc;
      while (r >= 0 && r < 8 && cc >= 0 && cc < 8 && bd[r * 8 + cc] === 1 - me) { run.push(r * 8 + cc); r += dr; cc += dc; }
      if (run.length && r >= 0 && r < 8 && cc >= 0 && cc < 8 && bd[r * 8 + cc] === me) out.push(...run);
    }
    return out;
  }
  function preview(c) {
    board?.querySelectorAll('.rv-ghost').forEach((g) => g.remove());
    board?.querySelectorAll('.rv-disc.would').forEach((d) => d.classList.remove('would'));
    const r = S?.reversi;
    if (c == null || !r || !ctx?.myTurn || !r.legal.includes(c)) return;
    board.children[c].append(ctx.el('span', 'rv-disc rv-ghost ' + (r.me === 0 ? 'dark' : 'light')));
    if (Object.keys(r.flipCounts || {}).length) flipsFor(r.board, r.me, c).forEach((i) => board.children[i].querySelector('.rv-disc')?.classList.add('would'));
  }

  // #2392 after the game: step through every move: its flips, a pass that followed, a 🌊 extra turn, the disc count
  let step = null, stepGame = null;
  function reviewed(r0) {
    if (S.phase === 'playing' || !r0.trail?.length) { step = null; return r0; }
    if (stepGame !== S.gameNo) { stepGame = S.gameNo; step = null; }
    if (step == null) return r0;
    const m = r0.trail[step - 1];
    return { ...r0, board: m.board, last: m.at, flipped: m.flipped, legal: [], endHints: {}, flipCounts: {} };
  }
  function reviewBar(r0) {
    const box = $('rvReview'); if (!box) return;
    box.hidden = S.phase === 'playing' || !r0.trail?.length;
    if (box.hidden) return;
    const N = r0.trail.length, at = step ?? N, m = r0.trail[at - 1];
    const go = (k) => { step = Math.max(1, Math.min(N, k)); if (step === N) step = null; render(S, ctx); };
    const btn = (label, title, k, off) => { const b = ctx.el('button', 'ghost-btn', label); b.title = b.ariaLabel = title; b.disabled = off; b.onclick = () => go(k); return b; };
    const who = (i) => `${'⚫⚪'[i]} ${ctx.player(r0.seats[i])?.name ?? '?'}`;
    const say = `Move ${at} of ${N}: ${who(m.by)} plays ${'abcdefgh'[m.at % 8]}${Math.floor(m.at / 8) + 1}, flipping ${m.flipped.length}`
      + (m.again ? ' · 🌊 tidal wave: moves again' : '') + (m.pass != null ? ` · ${who(m.pass)} has no move and passes` : '') + ` · ⚫ ${m.count[0]} – ⚪ ${m.count[1]}`;
    const line = ctx.el('p', 'hint left', say); line.setAttribute('aria-live', 'polite');
    box.replaceChildren(ctx.el('b', '', '🔁 Review'), btn('⏮', 'First move', 1, at === 1), btn('◀', 'Back a move', at - 1, at === 1), btn('▶', 'Forward a move', at + 1, at === N), btn('⏭', 'The end', N, at === N), line);
    box.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(at + d); } };
  }

  function render(s, c) {
    S = s; ctx = c;
    preview(null);
    reviewBar(S.reversi);
    const r = reviewed(S.reversi), legal = new Set(r.legal), flipped = new Set(r.flipped);
    const first = !seen, fresh = `${r.last}:${r.counts}` !== seen;  // animate flips once per move
    seen = `${r.last}:${r.counts}`;
    [...board.children].forEach((b, i) => {
      const v = r.board[i];
      b.classList.toggle('can', legal.has(i) && ctx.myTurn);
      b.classList.toggle('last', i === r.last);
      b.disabled = !(legal.has(i) && ctx.myTurn);
      const n = ctx.myTurn ? r.flipCounts?.[i] : null;  // flip hint: how many discs this square flips
      const coord = `${'abcdefgh'[i % 8]}${Math.floor(i / 8) + 1}`;
      const status = v === 'x' ? 'blocked' : v === 0 ? 'dark disc' : v === 1 ? 'light disc' : legal.has(i) && ctx.myTurn ? 'legal move' : 'empty';
      b.setAttribute('aria-label', `${coord}, ${status}${n != null ? `, flips ${n} disc${n === 1 ? '' : 's'}` : ''}`);
      if (n) b.dataset.flips = n; else delete b.dataset.flips;
      // corners can't be flipped back; the squares diagonally next to them hand the corner to your rival
      b.classList.toggle('corner', [0, 7, 56, 63].includes(i));
      b.classList.toggle('xsq', [9, 14, 49, 54].includes(i));
      b.classList.toggle('hole', v === 'x');
      let disc = b.querySelector('.rv-disc');
      if (v == null || v === 'x') { disc?.remove(); return; }
      if (!disc) { disc = ctx.el('span', 'rv-disc'); b.append(disc); }
      disc.className = 'rv-disc ' + (v === 0 ? 'dark' : 'light') + (fresh && flipped.has(i) ? ' flip' : '') + (fresh && i === r.last ? ' drop' : '');
    });
    const counts = ctx.myTurn ? r.flipCounts || {} : {};
    const moves = Object.entries(counts).map(([cell, n]) => `${'abcdefgh'[Number(cell) % 8]}${Math.floor(Number(cell) / 8) + 1}: ${n} flip${n === 1 ? '' : 's'}`);
    $('rvLegal').textContent = moves.length ? `Legal moves: ${moves.join(', ')}.` : '';
    // flips ripple outwards from the disc just placed, each one ticking
    if (fresh && r.last != null) {
      const lr = Math.floor(r.last / 8), lc = r.last % 8;
      [...flipped].forEach((i) => board.children[i]?.querySelector('.rv-disc')?.style.setProperty('--fd', Math.max(Math.abs(Math.floor(i / 8) - lr), Math.abs(i % 8 - lc)) * 0.07 + 's'));
      if (!first && flipped.size) { ctx.sfx('place'); for (let k = 1; k <= Math.min(flipped.size, 8); k++) setTimeout(() => ctx.sfx('flip'), 80 + k * 70); }
      if (flipped.size >= 6) Kit.callout(`${flipped.size} flips!`, 'gold', { ms: 1100 });
      // a corner taken: it flashes gold
      if (!first && [0, 7, 56, 63].includes(r.last)) {
        const cb = board.children[r.last]; cb.classList.remove('cornered'); void cb.offsetWidth; cb.classList.add('cornered');
        if (r.board[r.last] === r.me) Kit.flyText(cb, '🏰 Corner!', 'gold');
      }
    }
    // a pass: the same player moves twice in a row
    const passKey = S.log.at(-1)?.text?.startsWith('🚫') ? S.log.at(-1).id : null;
    if (passKey && passKey !== seenPass && !first) Kit.callout(S.log.at(-1).text.replace(' and passes.', ': pass'), 'cool', { ms: 1300 });
    seenPass = passKey ?? seenPass;
    // the tug of war: dark's share of the discs on the board
    const total = r.counts[0] + r.counts[1], bar = $('rvBar');
    bar.firstChild.style.width = (total ? (r.counts[0] / total) * 100 : 50) + '%';
    bar.children[1].textContent = String(r.counts[0]); bar.children[2].textContent = String(r.counts[1]);
    // at the end the discs are counted out one by one, dark then light
    if (S.phase !== 'playing' && !counted && !first) {
      counted = true;
      const order = [0, 1].flatMap((v) => [...board.children].map((b, i) => [b, i]).filter(([, i]) => r.board[i] === v));
      order.forEach(([b], k) => b.querySelector('.rv-disc')?.style.setProperty('--cd', Math.min(k * 0.035, 2.4) + 's'));
      board.classList.add('counting');
      setTimeout(() => board.classList.remove('counting'), 3200);
    }
    if (S.phase === 'playing') counted = false;
    const info = $('rvSeats'); info.innerHTML = '';
    r.seats.forEach((pid, i) => {
      const p = ctx.player(pid), row = ctx.el('div', 'seat-row');
      row.append(ctx.el('span', 'rv-disc mini ' + (i === 0 ? 'dark' : 'light')), ctx.el('span', 'grow', `${p?.name ?? 'left'}${i === r.me ? ' (you)' : ''}`), ctx.el('b', '', String(r.counts[i])));
      info.append(row);
    });
    renderEndHints(r);
    $('rvHint').textContent = S.phase === 'playing' && ctx.myTurn ? 'Tap a glowing square.' : '';
    $('rvResign').hidden = r.me == null;
    $('rvResign').disabled = S.phase !== 'playing';
    undoRow($('rvUndo'), r.undo, S, ctx, r.me != null);
  }

  function renderEndHints(r) {
    const panel = $('rvEndPanel'), note = $('rvEndNote'), list = $('rvEndList'), hints = r.endHints || {};
    const moves = Object.entries(hints).map(([cell, info]) => [+cell, info]);
    panel.hidden = !moves.length || !ctx.myTurn;
    list.replaceChildren();
    if (panel.hidden) return;
    note.textContent = `${r.board.filter((x) => x == null).length} empty squares remain. Lower corner exposure is ranked first; flips are shown for comparison.`;
    moves.sort((a, b) => a[1].corners.length - b[1].corners.length || b[1].flips - a[1].flips || a[0] - b[0]);
    for (const [cell, info] of moves) {
      const where = `${'abcdefgh'[cell % 8]}${Math.floor(cell / 8) + 1}`;
      const corners = info.corners.map((c) => `${'abcdefgh'[c % 8]}${Math.floor(c / 8) + 1}`).join(', ');
      const risk = info.again ? (corners ? `you move again; ${corners} would be exposed if the board stayed as it is` : 'you move again; no corner exposed on this board')
        : (corners ? `immediately gives ${corners} to your rival` : 'no immediate corner reply');
      list.append(ctx.el('li', '', `${where}: ${info.flips} flip${info.flips === 1 ? '' : 's'} · ${risk}`));
    }
  }

  return { mount, render, ownSounds: true };
})();
