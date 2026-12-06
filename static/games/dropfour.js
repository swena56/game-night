UI.dropfour = (() => {
  let S, ctx, board, dims = '', bombArmed = false, pullArmed = false, seenMoves = -1, prevGrid = null;

  function mount(main, side) {
    dims = ''; bombArmed = false; pullArmed = false; seenMoves = -1; prevGrid = null;
    main.innerHTML = '<div class="d4"></div>';
    side.innerHTML = `<div class="panel"><div id="d4Info"></div>
      <div id="d4Moves" class="d4-moves"></div>
      <div id="d4Review" class="d4-review" hidden></div>
      <p id="d4Say" class="sr-only" aria-live="polite"></p>
      <button id="bombBtn" class="danger" hidden>💣 Arm bomb</button>
      <button id="pullBtn" hidden>⬇️ Pull a disc</button>
      <label class="check d4-warn"><input type="checkbox" id="d4Warn"> ⚠ Analyze each column: wins and rival replies</label></div>`;
    try { document.getElementById('d4Warn').checked = !!localStorage.getItem('dropfour.warn'); } catch {}
    document.getElementById('d4Warn').onchange = (e) => { try { localStorage.setItem('dropfour.warn', e.target.checked ? '1' : ''); } catch {} ctx.rerender(); };
    board = main.querySelector('.d4');
    document.getElementById('bombBtn').onclick = () => { bombArmed = !bombArmed; pullArmed = false; ctx.rerender(); };
    document.getElementById('pullBtn').onclick = () => { pullArmed = !pullArmed; bombArmed = false; ctx.rerender(); };
  }

  // #2362 after the game: replay the moves from an empty board, one at a time
  let step = null, stepGame = null, pullAsk = null;
  function replay(d0, n) {
    let g = d0.grid.map((row) => row.map(() => null)), at = null;
    for (const [seat, col, how] of d0.moves.slice(0, n)) {
      if (how === 'pull') { g = applyPull(g, col); at = null; } else { at = [dropRow(g, col), col]; g = applyDrop(g, col, seat, how === true) || g; if (how === true) at = null; }
    }
    return { g, at };
  }
  function lineOf(g, seat) {
    const R = g.length, C = g[0].length;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === seat)
      for (const [dy, dx] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const cells = Array.from({ length: 4 }, (_, k) => [r + dy * k, c + dx * k]);
        if (cells.every(([y, x]) => y >= 0 && x >= 0 && y < R && x < C && g[y][x] === seat)) return cells;
      }
    return null;
  }
  function reviewed(d0) {
    if (S.phase === 'playing' || !d0.moves?.length) { step = null; return d0; }
    if (stepGame !== S.gameNo) { stepGame = S.gameNo; step = null; }
    if (step == null) return d0;
    const { g, at } = replay(d0, step), [seat] = d0.moves[step - 1];
    return { ...d0, grid: g, last: at, line: lineOf(g, seat) || d0.seats.map((_, k) => lineOf(g, k)).find(Boolean) || null, pulls: null };
  }
  function reviewBar(d0) {
    const box = document.getElementById('d4Review'); if (!box) return;
    box.hidden = S.phase === 'playing' || !d0.moves?.length;
    if (box.hidden) return;
    const N = d0.moves.length, at = step ?? N, [seat, col, how] = d0.moves[at - 1];
    const go = (k) => { step = Math.max(1, Math.min(N, k)); if (step === N) step = null; render(S, ctx); };
    const btn = (label, title, k, off) => { const b = ctx.el('button', 'ghost-btn', label); b.title = title; b.setAttribute('aria-label', title); b.disabled = off; b.onclick = () => go(k); return b; };
    const nm = (k) => ctx.player(d0.seats[k])?.name ?? '?';
    const { g } = replay(d0, at), lined = d0.seats.map((_, k) => k).filter((k) => lineOf(g, k));
    let say = `Move ${at} of ${N}: ${nm(seat)} ${how === 'pull' ? `pulls their bottom disc out of column ${col + 1}; the column slides down` : how === true ? `drops a 💣 bomb in column ${col + 1}, clearing the squares around it; everything falls` : `drops in column ${col + 1}`}.`;
    if (lined.length > 1) say += ` This made four for ${lined.map(nm).join(' and ')} at once: the mover's line counts first, so ${nm(lined.includes(seat) ? seat : lined[0])} wins.`;
    else if (lined.length) say += lined[0] === seat ? ` ${nm(seat)} connects four.` : ` It completed ${nm(lined[0])}'s four: a backfire.`;
    const line = ctx.el('p', 'hint left', say); line.setAttribute('aria-live', 'polite');
    box.replaceChildren(ctx.el('b', '', '🔁 Review'), btn('⏮', 'First move', 1, at === 1), btn('◀', 'Back a move', at - 1, at === 1), btn('▶', 'Forward a move', at + 1, at === N), btn('⏭', 'The end', N, at === N), line);
    box.onkeydown = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); go(at + k); } };
  }

  function render(s, c) {
    S = s; ctx = c;
    reviewBar(S.d4);
    const d = reviewed(S.d4), rows = d.grid.length, cols = d.grid[0].length;
    if (dims !== `${rows}x${cols}`) {
      dims = `${rows}x${cols}`;
      board.innerHTML = '';
      board.style.setProperty('--cols', cols);
      for (let r = 0; r < rows; r++)
        for (let col = 0; col < cols; col++) {
          const cell = ctx.el('button', 'd4-cell');
          cell.onclick = (e) => drop(col, e);
          cell.onpointerenter = () => hover(col);
          cell.onfocus = () => announce(col);   // #2363 say the column, and whether it's full
          board.append(cell);
        }
      gridKeys(board, cols);
      board.onpointerleave = () => hover(-1);
    }
    const win = new Set((d.line || []).map(([r, c]) => r * cols + c));
    const last = d.last ? d.last[0] * cols + d.last[1] : -1;
    [...board.children].forEach((cell, i) => {
      const v = d.grid[Math.floor(i / cols)][i % cols];
      cell.style.setProperty('--disc', v == null ? 'transparent' : ctx.player(d.seats[v])?.color ?? '#777');
      cell.classList.toggle('filled', v != null);
      cell.setAttribute('aria-label', `column ${i % cols + 1}, row ${rows - Math.floor(i / cols)}: ${v == null ? 'empty' : `${ctx.player(d.seats[v])?.name ?? '?'}'s disc`}`);
      cell.classList.toggle('win', win.has(i));
      cell.classList.toggle('last', i === last);
      cell.style.setProperty('--fall', Math.floor(i / cols) + 1);
      const pullable = pullArmed && Math.floor(i / cols) === rows - 1 && (d.pulls || []).includes(i % cols);
      cell.classList.toggle('pullable', pullable);
      cell.disabled = !ctx.myTurn || (pullArmed && !pullable);
    });
    // the win line lights up disc by disc
    (d.line || []).forEach(([r, c], k) => board.children[r * cols + c]?.style.setProperty('--k', k));
    // ⚠ (on this device, if asked for) the columns where a rival's next disc makes four
    const warn = document.getElementById('d4Warn')?.checked && S.phase === 'playing' && d.me != null;
    const forecast = warn ? analyze(d) : { wins: new Set(), danger: new Set() };
    [...board.children].forEach((cell, i) => {
      const col = i % cols, top = Math.floor(i / cols) === 0;
      cell.classList.toggle('danger', top && forecast.danger.has(col) && !forecast.wins.has(col));
      cell.classList.toggle('win-choice', top && forecast.wins.has(col));
    });
    juice(d, rows, cols);
    board.classList.toggle('armed', bombArmed);
    board.classList.toggle('pulling', pullArmed);

    const info = document.getElementById('d4Info'); info.innerHTML = '';
    for (const pid of d.seats) {
      const p = ctx.player(pid);
      const row = ctx.el('div', 'seat-row');
      const disc = ctx.el('span', 'mini-disc'); disc.style.background = p?.color ?? '#777';
      row.append(disc, `${p?.name ?? 'left'}${pid === S.me.id ? ' (you)' : ''}`);
      info.append(row);
    }
    const hist = document.getElementById('d4Moves'), moves = d.moves || [];
    hist.innerHTML = '';
    hist.hidden = !moves.length;
    moves.forEach(([seat, col, bomb], i) => {
      const m = ctx.el('span', 'd4-move' + (i === moves.length - 1 ? ' now' : ''), bomb === 'pull' ? `⬇${col + 1}` : bomb ? `💣${col + 1}` : String(col + 1));
      m.style.setProperty('--disc', ctx.player(d.seats[seat])?.color ?? '#777');
      m.title = `Move ${i + 1}: column ${col + 1}`;
      hist.append(m);
    });
    hist.scrollTop = hist.scrollHeight;
    const bb = document.getElementById('bombBtn');
    bb.hidden = !d.bombs || S.phase !== 'playing';
    bb.disabled = !ctx.myTurn;
    bb.classList.toggle('on', bombArmed);
    bb.textContent = bombArmed ? '💣 Armed — pick a column' : '💣 Arm bomb';
    const pb = document.getElementById('pullBtn');
    pb.hidden = !(d.pulls && S.phase === 'playing' && (d.pulls.length || pullArmed) && ctx.myTurn);
    if (pb.hidden) pullArmed = false;
    pb.classList.toggle('on', pullArmed);
    pb.textContent = pullArmed ? '⬇️ Tap one of your bottom discs (tap here to cancel)' : '⬇️ Pull a disc';
  }

  const dropRow = (g, c) => { for (let r = g.length - 1; r >= 0; r--) if (g[r][c] == null) return r; return -1; };
  function applyDrop(g, c, seat, bomb = false) {
    const r = dropRow(g, c); if (r < 0) return null;
    const out = g.map((row) => [...row]); out[r][c] = seat;
    if (bomb) {
      for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++)
        if ((y !== r || x !== c) && y >= 0 && x >= 0 && y < out.length && x < out[0].length) out[y][x] = null;
      for (let x = 0; x < out[0].length; x++) {
        const stack = out.map((row) => row[x]).filter((v) => v != null);
        for (let y = 0; y < out.length; y++) out[y][x] = null;
        stack.reverse().forEach((v, i) => { out[out.length - 1 - i][x] = v; });
      }
    }
    return out;
  }
  function applyPull(g, c) {
    const out = g.map((row) => [...row]);
    for (let y = out.length - 1; y > 0; y--) out[y][c] = out[y - 1][c];
    out[0][c] = null; return out;
  }
  function hasLine(g, seat) {
    const R = g.length, C = g[0].length;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === seat)
      for (const [dy, dx] of [[0, 1], [1, 0], [1, 1], [1, -1]])
        if (Array.from({ length: 4 }, (_, k) => [r + dy * k, c + dx * k]).every(([y, x]) => y >= 0 && x >= 0 && y < R && x < C && g[y][x] === seat)) return true;
    return false;
  }
  function bombLeft(d, seat) { return d.bombsOn && !(d.moves || []).some((m) => m[0] === seat && m[2] === true); }
  function winsNext(g, d, seat) {
    const cols = g[0].length;
    for (let c = 0; c < cols; c++) {
      if (dropRow(g, c) < 0) continue;
      const normal = applyDrop(g, c, seat);
      if (hasLine(normal, seat)) return true;
      if (bombLeft(d, seat) && hasLine(applyDrop(g, c, seat, true), seat)) return true;
    }
    if (d.pullOn) for (let c = 0; c < cols; c++) if (g[g.length - 1][c] === seat && hasLine(applyPull(g, c), seat)) return true;
    return false;
  }
  // Analyze the selected action type in every column; then check whether the next living seat can win immediately.
  function analyze(d) {
    const wins = new Set(), danger = new Set(), me = d.me, cols = d.grid[0].length;
    const active = d.seats.map((pid, i) => ({ pid, i })).filter(({ pid }) => !ctx.player(pid)?.eliminated).map((x) => x.i);
    const next = active.length > 1 ? active[(active.indexOf(me) + 1) % active.length] : null;
    for (let c = 0; c < cols; c++) {
      let nextGrid = null;
      if (pullArmed) {
        if (d.pullOn && d.grid[d.grid.length - 1][c] === me) nextGrid = applyPull(d.grid, c);
      } else if (bombArmed) {
        if (d.bombs > 0) nextGrid = applyDrop(d.grid, c, me, true);
      } else nextGrid = applyDrop(d.grid, c, me);
      if (!nextGrid) continue;
      if (hasLine(nextGrid, me)) { wins.add(c); continue; }
      const givesWin = active.some((s) => s !== me && hasLine(nextGrid, s));
      if (givesWin) { danger.add(c); continue; }
      if (next != null && winsNext(nextGrid, d, next)) danger.add(c);
    }
    return { wins, danger };
  }

  // the column under the pointer glows, with a ghost of my disc at the top of it
  function hover(col) {
    const cols = +board.style.getPropertyValue('--cols') || 7;
    const mine = ctx?.player(S.me.id)?.color;
    [...board.children].forEach((cell, i) => cell.classList.toggle('col-hot', ctx?.myTurn && i % cols === col));
    if (mine) board.style.setProperty('--mine', mine);
  }

  // sounds and shakes for what just happened: a disc landing (after its fall), a bomb, a pull, a win
  function juice(d, rows, cols) {
    const moves = d.moves || [], n = moves.length;
    const grid = JSON.stringify(d.grid);
    if (seenMoves >= 0 && n > seenMoves) {
      const [, , how] = moves[n - 1];
      if (how === 'pull' || how === true) {
        ctx.sfx(how === true ? 'boom' : 'whoosh');
        if (how === true) Kit.callout('💣 BOOM', 'bad', { ms: 1000 });
        if (how === true) { ctx.buzz(60); if (motionOK()) { board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake'); } }
        // discs that changed after a bomb or pull slide down into place
        const before = prevGrid ? JSON.parse(prevGrid) : null;
        if (before) [...board.children].forEach((cell, i) => {
          const r = Math.floor(i / cols), c = i % cols;
          const moved = d.grid[r][c] != null && before[r][c] !== d.grid[r][c];
          cell.classList.remove('settle'); if (moved && motionOK()) { void cell.offsetWidth; cell.classList.add('settle'); }
        });
      } else if (d.last) {
        setTimeout(() => ctx.sfx('place'), (250 + (d.last[0] + 1) * 60));
      }
      if (d.line) {
        setTimeout(() => ctx.sfx('good'), 500);
        const wonBy = d.grid[d.line[0][0]][d.line[0][1]];
        setTimeout(() => Kit.callout(wonBy === d.me ? '🔴 Four!' : 'Four in a row', wonBy === d.me ? 'gold' : 'cool', { ms: 1400 }), 650);
      }
    }
    seenMoves = n; prevGrid = grid;
  }

  function announce(col) {
    const d = S?.d4, say = document.getElementById('d4Say'); if (!d || !say) return;
    const free = d.grid.filter((row) => row[col] == null).length;
    say.textContent = `Column ${col + 1}: ${free ? `${free} space${free > 1 ? 's' : ''} free` : 'full'}` + (pullArmed && (d.pulls || []).includes(col) ? '. Your bottom disc can be pulled here.' : '');
  }
  function drop(col, e) {
    if (!ctx.myTurn || step != null) return;
    const d = S.d4, say = document.getElementById('d4Say');
    if (pullArmed) {
      // #2363 a pull-out from the keyboard asks once more before it happens
      if (e?.detail === 0 && pullAsk !== col) { pullAsk = col; say.textContent = `Pull your disc out of column ${col + 1}? Press again to confirm.`; ctx.toast?.(`Press again to pull column ${col + 1}`); return; }
      pullAsk = null; pullArmed = false; return ctx.quiet(ctx.act('pull', { col }));
    }
    if (d && dropRow(d.grid, col) < 0) { say.textContent = `Column ${col + 1} is full. Pick another column.`; return ctx.toast?.(`Column ${col + 1} is full`); }
    const bomb = bombArmed;
    bombArmed = false;
    ctx.quiet(ctx.act('drop', { col, bomb }));
  }

  return { mount, render, ownSounds: true };
})();
