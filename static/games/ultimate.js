// Ultimate Tic-Tac-Toe: nine small boards; the boards you may play in glow, and won boards show a big mark.
UI.ultimate = (() => {
  let S, ctx, big, prevCells = null, prevOpen = '', struck = '';
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  // small boards that would win the big board for `seat` if `seat` took them
  const threats = (boards, seat) => new Set(boards.map((v, b) => b).filter((b) => boards[b] == null
    && LINES.some((l) => l.includes(b) && l.every((x) => x === b || boards[x] === seat))));
  const MARK = ['✕', '◯'];
  const $ = (id) => document.getElementById(id);  // app.js's $ takes a CSS selector; this file looks things up by id
  // 🧭 where would playing this square send my rival? (hover or focus a legal square; touch players get it as a hint line)
  function route(u, i) {
    const b = Math.floor(i / 9), k = i % 9;
    const cells = u.cells.slice(k * 9, k * 9 + 9);
    if (k === b) cells[i % 9] = u.me;  // sending them to the board I'm playing in: this move may close it
    const closed = u.boards[k] != null || cells.every((v) => v != null) || (k === b && LINES.some((l) => l.every((x) => cells[x] === u.me)));
    return { board: k, closed };
  }
  let baseHint = '';
  function showRoute(i) {
    const u = S?.ultimate, hint = $('utHint');
    if (!hint) return;
    big.querySelectorAll('.route,.route-closed').forEach((el) => el.classList.remove('route', 'route-closed'));
    // the preview is a hint (#319), so it follows the room's hint setting
    if (i == null || !u || S.phase !== 'playing' || !S.hintsOk) { hint.textContent = baseHint; return; }
    const r = route(u, i);
    big.children[r.board].classList.add(r.closed ? 'route-closed' : 'route');
    hint.textContent = r.closed ? `🧭 Board ${r.board + 1} is closed, so your rival may play in any open board.` : `🧭 Sends your rival to board ${r.board + 1}.`;
  }

  function mount(main, side) {
    main.innerHTML = '<div class="ut"><div class="ut-big" id="utBig"></div><p id="utDestination" class="ut-destination" role="status" aria-live="polite"></p><p id="utHint" class="hint"></p><div id="utUndo" class="row center"></div></div>';
    side.innerHTML = '<div class="panel"><div id="utSeats"></div><div id="utReview" class="ut-review" hidden></div><p class="hint left">Where you play in a small board sends your rival to that board on the big grid.</p></div>';
    big = $('utBig'); prevCells = null; prevOpen = ''; struck = '';
    for (let b = 0; b < 9; b++) {
      const sb = document.createElement('div'); sb.className = 'ut-small';
      for (let k = 0; k < 9; k++) {
        const cell = document.createElement('button'); cell.className = 'ut-cell';
        const idx = b * 9 + k;
        cell.setAttribute('aria-label', `board ${b + 1}, square ${k + 1}`);
        cell.onpointerenter = (e) => e.pointerType === 'mouse' && !cell.disabled && showRoute(idx);
        cell.onpointerleave = () => showRoute(null);
        cell.onfocus = () => cell.matches(':focus-visible') && !cell.disabled && showRoute(idx);
        cell.onblur = () => showRoute(null);
        cell.onclick = () => ctx.myTurn && ctx.quiet(ctx.act('mark', { cell: idx }));
        sb.append(cell);
      }
      sb.append(Object.assign(document.createElement('span'), { className: 'ut-won' }));
      big.append(sb);
    }
  }

  // #2365 after the game: step through every move, with the small board's own move list and how it ended
  let step = null, stepGame = null;
  function reviewed(u0) {
    if (S.phase === 'playing' || !u0.trail?.length) { step = null; return u0; }
    if (stepGame !== S.gameNo) { stepGame = S.gameNo; step = null; }
    if (step == null) return u0;
    const m = u0.trail[step - 1];
    return { ...u0, cells: m.cells, boards: m.boards, last: m.at, legal: [], open: [] };
  }
  function reviewBar(u0) {
    const box = $('utReview'); if (!box) return;
    box.hidden = S.phase === 'playing' || !u0.trail?.length;
    if (box.hidden) return;
    const T = u0.trail, N = T.length, at = step ?? N, m = T[at - 1], b = Math.floor(m.at / 9);
    const nm = (k) => `${MARK[k]} ${ctx.player(u0.seats[k])?.name ?? '?'}`;
    const go = (k) => { step = Math.max(1, Math.min(N, k)); if (step === N) step = null; render(S, ctx); };
    const btn = (label, title, k, off) => { const x = ctx.el('button', 'ghost-btn', label); x.title = title; x.setAttribute('aria-label', title); x.disabled = off; x.onclick = () => go(k); return x; };
    const seq = T.slice(0, at).filter((t) => Math.floor(t.at / 9) === b).map((t) => `${MARK[t.by]}${t.at % 9 + 1}`).join(' ');
    let say = `Move ${at} of ${N}: ${nm(m.by)} plays board ${b + 1}, square ${m.at % 9 + 1}.`;
    if (m.won != null) say += ` Wins board ${b + 1}.`;
    if (m.star) say += ' ⭐ It was the star board: an extra turn, anywhere.';
    say += ` Board ${b + 1} so far: ${seq}.`;
    const won = [0, 1].map((k) => m.boards.filter((v) => v === k).length);
    say += ` Small boards: ${MARK[0]} ${won[0]} – ${MARK[1]} ${won[1]}.`;
    if (at === N && u0.endNote) say += ' ' + u0.endNote;
    const line = ctx.el('p', 'hint left', say); line.setAttribute('aria-live', 'polite');
    box.replaceChildren(ctx.el('b', '', '🔁 Review'), btn('⏮', 'First move', 1, at === 1), btn('◀', 'Back a move', at - 1, at === 1), btn('▶', 'Forward a move', at + 1, at === N), btn('⏭', 'The end', N, at === N), line);
    box.onkeydown = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); go(at + k); } };
  }

  function render(s, c) {
    S = s; ctx = c;
    reviewBar(S.ultimate);
    const u = reviewed(S.ultimate), legal = new Set(u.legal), open = new Set(u.open);
    const nextName = ctx.player(S.turn)?.name ?? 'Next player';
    const next = S.turn === S.me.id ? 'You' : nextName;
    const forced = u.forced;
    $('utDestination').textContent = S.phase !== 'playing' || !u.open.length ? ''
      : forced != null && u.boards[forced] != null ? `Board ${forced + 1} is closed; ${next} may play in any outlined open board.`
      : forced != null ? `${next} ${next === 'You' ? 'play' : 'plays'} in outlined board ${forced + 1}.`
      : u.last != null ? `⭐ Star board: ${next} ${next === 'You' ? 'play' : 'plays'} again in any outlined open board.`
      : `${next} may play in any outlined open board.`;
    const tx = threats(u.boards, 0), to = threats(u.boards, 1);
    // when play is sent to a single board, it zooms up for a moment so you see where you're sent
    const openKey = u.open.join();
    const sent = prevOpen && openKey !== prevOpen && u.open.length === 1 && S.phase === 'playing';
    prevOpen = openKey;
    [...big.children].forEach((sb, b) => {
      const res = u.boards[b];
      sb.classList.toggle('star', u.star === b && res == null);
      sb.classList.toggle('open', open.has(b) && S.phase === 'playing');
      sb.classList.toggle('threat-x', tx.has(b) && S.phase === 'playing');
      sb.classList.toggle('threat-o', to.has(b) && S.phase === 'playing');
      if (sent && open.has(b) && motionOK()) { sb.classList.remove('sent'); void sb.offsetWidth; sb.classList.add('sent'); }
      const wasWon = sb.classList.contains('done');
      sb.classList.toggle('done', res != null);
      const won = sb.lastElementChild, justWon = prevCells && !wasWon && res != null;
      // a won board gets a big pen mark drawn across it, like the ones in Tic-Tac-Toe
      if (won.dataset.v !== String(res)) {
        won.dataset.v = String(res); won.innerHTML = '';
        if (res === 0 || res === 1) won.append(Kit.ink(res, !justWon));
      }
      won.className = 'ut-won' + (res === 0 ? ' x' : res === 1 ? ' o' : '') + (justWon ? ' stamp' : '');
      if (justWon && (res === 0 || res === 1)) Kit.flyText(sb, `Board ${b + 1}!`, res === u.me ? 'good' : 'bad');
      [...sb.querySelectorAll('.ut-cell')].forEach((cell, k) => {
        const i = b * 9 + k, v = u.cells[i];
        if (cell.dataset.v !== String(v)) {  // a new mark is drawn in pen; marks already there stay still
          cell.dataset.v = String(v); cell.innerHTML = '';
          if (v != null) cell.append(Kit.ink(v, !(prevCells && prevCells[i] !== v)), ctx.el('span', 'sr-only', MARK[v]));
        }
        cell.className = 'ut-cell' + (v === 0 ? ' x' : v === 1 ? ' o' : '') + (i === u.last ? ' last' : '') + (legal.has(i) && ctx.myTurn ? ' can' : '')
          + (prevCells && v != null && prevCells[i] !== v ? ' fresh' : '');
        cell.disabled = !(legal.has(i) && ctx.myTurn);
      });
    });
    if (prevCells && u.boards.some((v, b) => v != null && big.children[b].querySelector('.stamp'))) ctx.sfx('thud');
    // three boards in a row: a pen line across the big board, and the moment it deserves
    const line = LINES.find((l) => l.every((b) => u.boards[b] === u.boards[l[0]] && (u.boards[b] === 0 || u.boards[b] === 1)));
    const lk = line ? line.join() : '';
    if (lk !== struck) {
      struck = lk; big.querySelector('.ttt-strike')?.remove();
      if (line) {
        const c = (b) => [((b % 3) + 0.5) * 100 / 3, (Math.floor(b / 3) + 0.5) * 100 / 3];
        const [a, z] = [c(line[0]), c(line[2])];
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'ttt-strike');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const dx = z[0] - a[0], dy = z[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len * 9, uy = dy / len * 9;
        path.setAttribute('d', `M${a[0] - ux} ${a[1] - uy} L${z[0] + ux} ${z[1] + uy}`); path.setAttribute('pathLength', '100');
        svg.append(path); big.append(svg);
        if (prevCells) Kit.callout(u.boards[line[0]] === u.me ? '🏆 Three in a row!' : `${MARK[u.boards[line[0]]]} takes the big board`, u.boards[line[0]] === u.me ? 'gold' : 'cool', { sound: u.boards[line[0]] === u.me ? 'fanfare' : 'bad' });
      }
    }
    prevCells = [...u.cells];
    const info = $('utSeats'); info.innerHTML = '';
    u.seats.forEach((pid, i) => {
      const p = ctx.player(pid), row = ctx.el('div', 'seat-row');
      row.append(ctx.el('b', i === 0 ? 'ut-x' : 'ut-o', MARK[i]), ctx.el('span', 'grow', `${p?.name ?? 'left'}${i === u.me ? ' (you)' : ''}`),
        ctx.el('span', 'hint', `${u.boards.filter((v) => v === i).length} boards`));
      info.append(row);
    });
    const mine = u.me === 0 ? tx : u.me === 1 ? to : null, theirs = u.me === 0 ? to : u.me === 1 ? tx : null;
    baseHint = S.phase !== 'playing' || !ctx.myTurn ? '' : (u.star != null ? `⭐ Win board ${u.star + 1} to move again. ` : '') + (u.open.length > 1 ? 'Play in any glowing board.' : `Play in board ${u.open[0] + 1}.`)
      + (theirs?.size ? ` ⚠ Your rival wins the game with board ${[...theirs].map((b) => b + 1).join(' or ')}.` : mine?.size ? ` ⭐ Board ${[...mine].map((b) => b + 1).join(' or ')} wins it for you.` : '');
    $('utHint').textContent = baseHint;
    undoRow($('utUndo'), u.undo, S, ctx, u.me != null);
  }

  return { mount, render };
})();
