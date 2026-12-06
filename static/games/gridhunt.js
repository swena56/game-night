// Grid Hunt: trace words by dragging across tiles (or tapping them one by one; tap the last tile again to
// send), or type them on a keyboard. The server checks every word against the grid and the dictionary.
UI.gridhunt = (() => {
  let turns = 0, frenzyOn = false;  // quarter turns of the grid on this screen; whether the frenzy has been called
  let S, ctx, path = [], typed = '', dragging = false, dragMoved = false, skipClick = false;
  let receivedAt = 0, tickTimer = 0, gridKey = '', note = '', lastTick = 0, seenResults = '';
  const $ = (id) => document.getElementById(id);

  const adjacent = (a, b, n) => a !== b && Math.abs((a / n | 0) - (b / n | 0)) <= 1 && Math.abs((a % n) - (b % n)) <= 1;
  const word = () => typed || path.map((i) => S.gridhunt.tiles[i]).join('');
  const live = () => S?.phase === 'playing' && S.gridhunt.stage === 'hunt' && !S.me.spectator && !!ctx.act;

  function mount(main, side) {
    path = []; typed = ''; gridKey = ''; note = ''; seenResults = '';
    main.innerHTML = `<div class="gh">
      <div class="gh-head"><span id="ghRound"></span><span id="ghLeft" class="gh-left"></span></div>
      <div class="dd-bar"><span id="ghBar"></span></div>
      <div class="gh-wrap"><div id="ghGrid" class="gh-grid"></div><svg id="ghTrail" class="gh-trail" aria-hidden="true"><polyline/></svg>
        <button id="ghTurn" class="gh-turn" title="Turn the grid (on your screen only)" aria-label="Turn the grid">⟳</button></div>
      <div class="gh-entry"><button id="ghClear" title="Clear">✕</button><span id="ghWord" class="gh-word"></span><button id="ghSend" class="primary">Send</button></div>
      <div id="ghNote" class="gh-note"></div>
      <p id="ghSay" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p>
      <label class="check gh-contrast-toggle"><input type="checkbox" id="ghContrast"> High-contrast grid with numbered path</label>
      <div id="ghMine" class="gh-mine"></div>
      <div id="ghStand" hidden></div><div id="ghResults" class="gh-results" hidden></div></div>`;
    side.innerHTML = '<div class="panel"><h3>Words found</h3><div id="ghCounts"></div><p class="hint left">Only the count shows until time is up. Words someone else also found score nothing.</p></div>';
    $('ghClear').onclick = () => { clear(); paint(); };
    // a quarter turn of the grid, on this screen only: the letters stay upright, and drags still work
    turns = 0;
    $('ghTurn').onclick = () => { turns = (turns + 1) % 4; $('ghGrid').style.setProperty('--turn', `${turns * 90}deg`); ctx.sfx('whoosh'); paint(); };
    $('ghSend').onclick = send;
    // #2287 a high-contrast grid with the traced path numbered step by step (kept on this device)
    let hc = false; try { hc = localStorage.getItem('gridhunt.contrast') === '1'; } catch {}
    $('ghContrast').checked = hc; $('ghGrid').classList.toggle('gh-hc', hc);
    $('ghContrast').onchange = (e) => {
      $('ghGrid').classList.toggle('gh-hc', e.target.checked);
      try { localStorage.setItem('gridhunt.contrast', e.target.checked ? '1' : '0'); } catch {}
    };
    const grid = $('ghGrid');
    grid.addEventListener('pointerdown', (e) => {
      const i = cellOf(e.target);
      if (i == null || !live()) return;
      dragging = true; dragMoved = false;
      grid.setPointerCapture?.(e.pointerId);
      grid.dataset.start = i;
    });
    grid.addEventListener('pointermove', (e) => {
      if (!dragging || !document.elementFromPoint) return;
      const i = cellOf(document.elementFromPoint(e.clientX, e.clientY));
      if (i == null) return;
      const start = +grid.dataset.start;
      if (!dragMoved) {
        if (i === start) return;
        dragMoved = true; typed = ''; path = [start];
      }
      const n = S.gridhunt.n, last = path[path.length - 1];
      if (path.length > 1 && i === path[path.length - 2]) path.pop();  // slide back to undo a tile
      else if (!path.includes(i) && adjacent(last, i, n)) path.push(i);
      paint();
    });
    const up = () => {
      if (!dragging) return;
      dragging = false;
      if (dragMoved) { skipClick = true; send(); }
    };
    grid.addEventListener('pointerup', up);
    grid.addEventListener('pointercancel', up);
    grid.addEventListener('click', (e) => {
      if (skipClick) { skipClick = false; return; }
      const i = cellOf(e.target);
      if (i != null && live()) tap(i);
    });
    window.addEventListener('keydown', onKey);
    tickTimer = setInterval(tick, 250);
  }

  function unmount() { clearInterval(tickTimer); window.removeEventListener('keydown', onKey); }

  function cellOf(node) {
    const t = node?.closest?.('.gh-tile');
    return t && t.parentElement?.id === 'ghGrid' ? +t.dataset.i : null;
  }

  function clear() { path = []; typed = ''; }

  function tap(i) {
    const n = S.gridhunt.n, last = path[path.length - 1];
    typed = '';
    if (i === last) return send();                      // tap the last tile again to send
    if (path.includes(i)) path = path.slice(0, path.indexOf(i) + 1);   // back up to that tile
    else if (path.length && adjacent(last, i, n)) path.push(i);
    else path = [i];
    paint();
  }

  function onKey(e) {
    if (!S?.gridhunt || !live() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable) return;
    if (/^[a-z]$/i.test(e.key)) { path = []; typed = (typed + e.key.toUpperCase()).slice(0, 25); }
    else if (e.key === 'Backspace') { if (typed) typed = typed.slice(0, -1); else path.pop(); }
    else if (e.key === 'Enter') return send();
    else if (e.key === 'Escape') clear();
    else return;
    e.preventDefault();
    paint();
  }

  function send() {
    const w = word(), traced = [...path];
    clear(); paint();
    if (!w || !live()) return;
    ctx.act('word', { word: w, ...(traced.length ? { path: traced } : {}) }).then(() => {
      const got = S.gridhunt.mine.find(([x]) => x === w.toUpperCase());
      note = `✅ ${w.toUpperCase()}${got ? ` +${got[1]}` : ''}`;
      // found: a rising chime (higher for longer words) and a ripple along the tiles it used
      ctx.sfx('rise', w.length * 1.5);
      const tiles = $('ghGrid').children;
      traced.forEach((i, k) => { const t = tiles[i]; if (!t) return; t.style.animationDelay = k * 0.05 + 's'; t.classList.remove('found'); void t.offsetWidth; t.classList.add('found'); });
      if (w.length >= 7) Kit.callout(`${w.toUpperCase()}!`, 'gold', { ms: 1200 });
      paint();
    }).catch((err) => { note = `❌ ${err?.message || 'Not a word here.'}`; ctx.sfx('wrong'); const ww = $('ghWord'); ww.classList.remove('shake'); void ww.offsetWidth; ww.classList.add('shake'); paint(); });
  }

  function tick() {
    if (!S?.gridhunt || !$('ghBar')) return;
    const g = S.gridhunt, left = Math.max(0, g.left - (performance.now() - receivedAt) / 1000);
    const hunting = g.stage === 'hunt' && S.phase === 'playing';
    $('ghBar').style.width = `${hunting ? (left / g.secs) * 100 : 0}%`;
    $('ghBar').parentElement.classList.toggle('last', hunting && left < 10);
    $('ghGrid').classList.toggle('hurry', hunting && left < 10);
    if (hunting && left < 10 && left > 0 && Math.ceil(left) !== lastTick) { lastTick = Math.ceil(left); ctx.sfx('tickfast'); }
    $('ghLeft').textContent = !hunting ? '' : `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    // ⚡ the frenzy: the last seconds count double
    const fr = hunting && g.frenzy && left <= g.frenzy && left > 0;
    if (fr && !frenzyOn) Kit.callout('⚡ Frenzy! Double points', 'gold', { ms: 1400, sound: 'rise' });
    frenzyOn = fr;
    $('ghGrid').classList.toggle('frenzy', fr);
  }

  // the grid highlight and the word being built (local only)
  function paint() {
    if (!S?.gridhunt) return;
    const tiles = $('ghGrid').children;
    for (let i = 0; i < tiles.length; i++) {
      const k = path.indexOf(i);
      tiles[i].classList.toggle('on', k >= 0);
      tiles[i].classList.toggle('head', k >= 0 && k === path.length - 1);
      if (k >= 0) tiles[i].dataset.step = k + 1; else delete tiles[i].dataset.step;
    }
    const w = word();
    // #2287 the current word for screen readers, and whether the star tile is on the traced path
    const star = S.gridhunt.star, say = !w ? '' : `${w}, ${w.length} letters` + (star == null ? '' : path.length ? (path.includes(star) ? ', star tile on the path' : ', star tile not on the path') : '');
    if ($('ghSay').textContent !== say) $('ghSay').textContent = say;
    trail();
    $('ghWord').textContent = w || (live() ? 'drag, tap or type' : '');
    $('ghWord').classList.toggle('empty', !w);
    $('ghSend').disabled = !live() || w.length < S.gridhunt.minLen;
    $('ghClear').disabled = !w;
    $('ghNote').textContent = note;
  }

  // a line through the centres of the traced tiles, so a diagonal path reads at a glance
  function trail(ids = path) {
    const svg = $('ghTrail'), grid = $('ghGrid'), line = svg?.firstElementChild;
    if (!line) return;
    const box = grid.parentElement.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    line.setAttribute('points', ids.map((i) => { const r = grid.children[i]?.getBoundingClientRect(); return r ? `${r.left - box.left + r.width / 2},${r.top - box.top + r.height / 2}` : ''; }).join(' '));
  }

  function render(s, c) {
    S = s; ctx = c; receivedAt = performance.now();
    const g = S.gridhunt;
    const key = `${g.round}:${g.tiles.join('')}`;
    const grid = $('ghGrid');
    if (key !== gridKey) {  // a new grid: rebuild the tiles
      gridKey = key; clear(); note = '';
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = `repeat(${g.n}, 1fr)`;
      grid.classList.toggle('five', g.n === 5);
      grid.classList.toggle('six', g.n === 6);
      g.tiles.forEach((t, i) => {
        const b = ctx.el('button', 'gh-tile' + (i === g.star ? ' star' : ''), t === 'QU' ? 'Qu' : t);
        b.dataset.i = i;
        b.setAttribute('aria-label', `${t}${i === g.star ? ', star tile' : ''}, row ${(i / g.n | 0) + 1}, column ${i % g.n + 1}`);
        grid.append(b);
      });
    }
    for (const b of grid.children) b.disabled = !live();
    // 🔥 your hunt map (once time is up): each tile glows by how many of your words ran through it. The
    // heat sits on the tiles themselves, so it turns with the grid (⟳).
    const heat = g.review?.heat, top = heat ? Math.max(1, ...heat) : 1;
    [...grid.children].forEach((b, i) => {
      const h = heat?.[i] || 0;
      b.classList.toggle('heat', !!heat);
      if (heat) b.style.setProperty('--heat', h ? (0.3 + 0.7 * Math.sqrt(h / top)).toFixed(2) : 0); else b.style.removeProperty('--heat');
      b.dataset.heat = heat ? h : '';
    });
    $('ghRound').textContent = `🔎 Round ${g.round} of ${g.rounds} · ${g.total} words hidden · ${g.minLen}+ letters` + (g.target ? ` · target ${g.target}` : '');

    const mine = $('ghMine'); mine.innerHTML = '';
    const total = g.mine.reduce((t, [, pts]) => t + pts, 0);
    if (g.stage === 'hunt') {
      mine.append(ctx.el('div', 'hint left', g.mine.length ? `Your words: ${g.mine.length} (up to ${total} pts if nobody else has them)` : 'Your words will appear here.'));
      for (const [w, pts] of g.mine.slice().reverse()) mine.append(ctx.el('span', 'gh-chip', `${w} ${pts}`));
      if (g.lengths?.length) mine.append(ctx.el('div', 'hint left', 'Still to find: ' + g.lengths.map(([n, k]) => `${k}× ${n}${n === 7 ? '+' : ''}-letter`).join(' · ')));
    }

    const counts = $('ghCounts'); counts.innerHTML = '';
    for (const [pid, n] of Object.entries(g.counts)) {
      const p = ctx.player(pid);
      const row = ctx.el('div', 'seat-row');
      const dot = ctx.el('span', 'dot'); dot.style.background = p?.color ?? '#777';
      row.append(dot, ctx.el('span', '', `${p?.name ?? '?'}: ${n} word${n === 1 ? '' : 's'}`));
      counts.append(row);
    }

    standingsCard($('ghStand'), g.standings, { title: `After round ${g.round} of ${g.rounds}` });
    const res = $('ghResults');
    res.hidden = !g.results;
    if (g.results) {
      res.innerHTML = '';
      res.append(ctx.el('h3', '', S.phase === 'over' ? `Round ${g.round} results` : `Round ${g.round} results — next grid soon…`));
      if (g.review) {
        const box = ctx.el('div', 'gh-list gh-review');
        box.append(ctx.el('b', '', '🔥 Your hunt map'));
        const used = g.review.heat.filter((h) => h > 0).length;
        box.append(ctx.el('div', 'hint left', used ? `Glowing tiles carried your words (brighter = more of them). You used ${used} of ${g.review.heat.length} tiles.` : 'No words this round, so the grid stays cold.'));
        if (g.review.missed.length) {
          box.append(ctx.el('div', 'hint left', 'Your best misses (tap one to trace it):'));
          for (const [w, pts] of g.review.missed) { const chip = ctx.el('span', 'gh-chip miss', `${w} ${pts}`); traceable(chip, w); box.append(chip); }
        }
        res.append(box);
      }
      const ids = Object.keys(g.results.lists).sort((a, b) => g.results.pts[b] - g.results.pts[a]);
      const rk = `${g.round}`, freshResults = seenResults !== rk && motionOK();
      seenResults = rk;
      let strikeK = 0;
      if (freshResults) setTimeout(() => { for (let k = 0; k < Math.min(strikeK, 10); k++) setTimeout(() => ctx.sfx('crack'), k * 180); }, 300);
      for (const pid of ids) {
        const p = ctx.player(pid);
        const box = ctx.el('div', 'gh-list');
        const head = ctx.el('b', '', `${p?.name ?? '?'} +${g.results.pts[pid]}`);
        head.style.color = p?.color ?? 'inherit';
        box.append(head);
        for (const [w, pts, shared, star, late, route] of g.results.lists[pid]) {
          // #2259 the doubles named apart (⭐ star tile, ⚡ frenzy), and a shared word says it scored 0 because of that
          const why = `${star ? ' ⭐×2' : ''}${late ? ' ⚡×2' : ''}`;
          const chip = ctx.el('span', 'gh-chip' + (shared ? ' shared' : ''), shared ? `${w} 0` : `${w} ${pts}${why}`);
          // words a rival also found are struck out one after another
          if (shared && freshResults) { chip.style.setProperty('--sd', strikeK++ * 0.18 + 's'); chip.classList.add('strike'); }
          chip.title = shared ? 'Shared: someone else found it too, so it scores 0' : `${pts} points${star ? ', doubled by the ⭐ star tile' : ''}${late ? ', doubled in the ⚡ frenzy' : ''}`;
          traceable(chip, w, route);
          box.append(chip);
        }
        if (!g.results.lists[pid].length) box.append(ctx.el('span', 'hint', ' no words'));
        else if (pid === S.me.id) box.append(ctx.el('div', 'hint left', 'Struck-out words were shared (0). Words the dictionary turned away never made your list.'));
        res.append(box);
      }
      if (g.results.missed.length) {
        const box = ctx.el('div', 'gh-list missed');
        box.append(ctx.el('b', '', 'Nobody found'));
        for (const [w, pts] of g.results.missed) { const chip = ctx.el('span', 'gh-chip', `${w} ${pts}`); traceable(chip, w); box.append(chip); }
        res.append(box);
      }
    }
    paint();
    tick();
  }

  // results: tap a word to see it traced across the grid, tile by tile
  function pathOf(word) {
    const g = S.gridhunt, n = g.n, tiles = g.tiles;
    const walk = (i, at, used) => {
      const t = tiles[i];
      if (!word.startsWith(t, at) || used.includes(i)) return null;
      const next = at + t.length, path = [...used, i];
      if (next === word.length) return path;
      for (let j = 0; j < tiles.length; j++) if (adjacent(i, j, n)) { const p = walk(j, next, path); if (p) return p; }
      return null;
    };
    for (let i = 0; i < tiles.length; i++) { const p = walk(i, 0, []); if (p) return p; }
    return null;
  }
  let traceTimer = 0;
  function traceable(chip, word, route) {
    chip.classList.add('traceable');
    chip.setAttribute('role', 'button'); chip.tabIndex = 0;
    const go = () => {
      const path = route || pathOf(word.toUpperCase()), tiles = [...$('ghGrid').children];   // the route you actually traced
      if (!path) return;
      tiles.forEach((t) => { t.classList.remove('trace'); t.style.removeProperty('--t'); });
      void $('ghGrid').offsetWidth;
      path.forEach((i, k) => { tiles[i].style.setProperty('--t', `${k * 0.18}s`); tiles[i].classList.add('trace'); });
      trail(path);
      clearTimeout(traceTimer);
      traceTimer = setTimeout(() => { tiles.forEach((t) => t.classList.remove('trace')); trail([]); }, path.length * 180 + 1600);
      $('ghGrid').scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    };
    chip.onclick = go;
    chip.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
  }

  const turnText = (s) => s.phase !== 'playing' ? null
    : s.gridhunt.stage === 'reveal' ? '⏱️ Time! Comparing lists…' : s.me.spectator ? '🔎 Watching the hunt' : '🔎 Find words!';
  const myMove = (s) => s.phase === 'playing' && s.gridhunt.stage === 'hunt' && !s.me.spectator;

  return { mount, render, unmount, turnText, myMove };
})();
