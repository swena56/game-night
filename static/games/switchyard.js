UI.switchyard = (() => {
  const DEPOTS = [
    ['●', 'Circle', '#ffae74'],
    ['◆', 'Diamond', '#72e6c2'],
    ['▲', 'Triangle', '#f7dc71'],
    ['■', 'Square', '#c6adff'],
  ];
  const DIRS = ['N', 'E', 'S', 'W'];
  const DELTA = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const ARROW = { N: '↑', E: '→', S: '↓', W: '←' };
  const ANGLE = { N: -90, E: 0, S: 90, W: 180 };
  const OPPOSITE = { N: 'S', E: 'W', S: 'N', W: 'E' };
  const DEAD = '#ff5d5d';   // #1361: a broken rail end is red, never the Circle depot's orange
  const TOOL_META = [
    { id: 'select', icon: '👆', label: 'Inspect', desc: 'Tap any placed tile to edit its direction/filters, or flip a Switch.' },
    { id: 'track', icon: '🛤️', label: 'Track', desc: 'Tap a cell to lay a rail, tap again to rotate, or drag across cells to paint a line.' },
    { id: 'sorter', icon: '🔀', label: 'Sorter', desc: 'Reads the shape: the shapes you pick (●◆▲■) take the Branch, all others go Main.' },
    { id: 'splitter', icon: '⚖️', label: 'Splitter', desc: 'Ignores shape: sends trains Main, Branch, Main, Branch… in turn.' },
    { id: 'switch', icon: '🎛️', label: 'Switch', desc: 'Manual junction. Tap it anytime (even mid-wave!) to flip.' },
    { id: 'bridge', icon: '🌉', label: 'Bridge', desc: 'Lets N/S and E/W tracks cross over each other without crashing.' },
    { id: 'signal', icon: '🚦', label: 'Signal', desc: 'Holds a train 1 beat if the next tile is busy to prevent crashes.' },
    { id: 'erase', icon: '🧹', label: 'Erase', desc: 'Tap (or drag across) tiles to remove them and refund their parts.' },
  ];
  const BRANCHED = new Set(['sorter', 'splitter', 'switch']);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  let root, header, clock, beatBar, beatWrap, queueEl, dispatchBtn, resetBtn, speedBtn, undoBtn, testBtn, resetMenu;
  let routeCheckEl, helpToggleBtn, helpBoxEl, viewBtn, skinBtn, recapEl, testEl, popEl, dailyEl;
  let entryRow, gridEl, boardEl, canvas, depotRow, paletteEl, toolDescEl, inspectorEl, feedbackEl, attrEl, layer3d, ghostLayer;
  let cells = [], trainLayer, trainEls = new Map(), ghostEls = new Map();
  let state, context, timer, deadline = 0, resizeObs, keyFn;
  let activeTool = 'track';
  let selected = null; // { x, y }
  let drawKey = '', inspKey = '', entriesKey = '', recapKey = '', depotsBuilt = false;
  let lastSeq = 0, seenTrains = new Set(), heldSeen = new Set(), lastWaveNo = 0, lastRockfall = '';
  let flashes = new Map();       // "x,y" -> { cls, until } (#1375: timed, not left to the next render)
  let drag = null;               // #1363 drag painting
  let ghost = null;              // #1377 test-run replay { test, frame, timer, playing }
  let routes = { status: [], loops: new Set() };
  let warnCells = new Set();
  let view3d = null, want3d = store.get('sy.view', '2d') === '3d', gl3Failed = false;
  let skin = store.get('sy.skin', 'tokens');

  function token(target, el = document.createElement('span')) {
    const [symbol, name, color] = DEPOTS[target];
    el.className = 'sy-token';
    el.style.setProperty('--depot', color);
    el.textContent = symbol;
    el.title = name;
    el.setAttribute('aria-label', name);
    return el;
  }

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function cellMap(board) {
    const map = new Map();
    for (const c of board.cells) map.set(`${c.x},${c.y}`, c);
    return map;
  }

  function act(type, payload = {}) {
    if (!context || !state) return;
    context.quiet(context.act(type, { ...payload, gameNo: state.gameNo }));
  }

  const sfx = (name, arg) => context?.sfx?.(name, arg);
  const nextDir = (d) => DIRS[(DIRS.indexOf(d) + 1) % 4];

  function nextBranchDir(dir, current) {
    const options = DIRS.filter((d) => d !== dir);
    const idx = options.indexOf(current);
    return options[(idx + 1) % options.length];
  }

  const inBounds = (board, x, y) => x >= 0 && x < board.cols && y >= 0 && y < board.rows;
  const isDepotExit = (board, x, y, d) => y === board.rows && d === 'S' && board.depots.some((dp) => dp.col === x);
  const isEntry = (board, x, y) => board.entries.some(([ex, ey]) => ex === x && ey === y);

  function exitsOf(tile) {
    if (!tile || tile.kind === 'rock') return [];
    if (tile.kind === 'bridge') return ['N', 'E', 'S', 'W'];
    return tile.branch ? [tile.dir, tile.branch] : [tile.dir];
  }

  function exitDir(tile, train) {
    if (tile.kind === 'bridge') return OPPOSITE[train.from];
    if (tile.kind === 'sorter') return (tile.shapes || []).includes(train.target) ? tile.branch : tile.dir;
    if (tile.kind === 'splitter' || tile.kind === 'switch') return tile.state === 1 ? tile.branch : tile.dir;
    return tile.dir;
  }

  // Does the cell at (x,y)+d lead somewhere a train can go? (a tile, or a depot below row 5)
  function opensTo(board, map, x, y, d) {
    const [dx, dy] = DELTA[d];
    const nx = x + dx, ny = y + dy;
    if (isDepotExit(board, nx, ny, d)) return true;
    if (!inBounds(board, nx, ny)) return false;
    const t = map.get(`${nx},${ny}`);
    return !t || t.kind !== 'rock';
  }

  // #1366/#2084: point a new tile the way the line is going: carry on from a rail that feeds this cell, head into a
  // depot from row 5, else point at a neighbouring tile that nothing feeds yet; S as the last resort
  function smartDir(board, map, x, y) {
    const feeds = [];
    for (const d of DIRS) {
      const [dx, dy] = DELTA[d];
      const nx = x + dx, ny = y + dy;
      const t = map.get(`${nx},${ny}`);
      if (t && exitsOf(t).includes(OPPOSITE[d]) && t.kind !== 'bridge') feeds.push(d);
    }
    if (isEntry(board, x, y)) feeds.push('N');
    const valid = (d) => opensTo(board, map, x, y, d) && !feeds.includes(d);
    if (y === board.rows - 1 && board.depots.some((dp) => dp.col === x) && !feeds.includes('S')) return 'S';
    for (const from of feeds) {
      const straight = OPPOSITE[from];
      if (valid(straight)) return straight;
      if (valid('S')) return 'S';
      const turn = DIRS.find((d) => d !== from && valid(d));
      if (turn) return turn;
    }
    for (const d of ['S', 'E', 'W', 'N']) {
      const [dx, dy] = DELTA[d];
      const t = map.get(`${x + dx},${y + dy}`);
      if (t && t.kind !== 'rock' && valid(d)) return d;
    }
    return 'S';
  }

  function placeAt(x, y, tool, dir) {
    const board = state.switchyard;
    const map = cellMap(board);
    const tile = map.get(`${x},${y}`);
    act('place_tile', { x, y, kind: tool, dir: dir || tile?.dir || smartDir(board, map, x, y) });
    sfx('place');
  }

  function canPlace(board, tool) {
    return (board.inventory[tool] ?? 0) > 0;
  }

  // #2093: say so when a tool is out of parts instead of doing nothing
  function outOfParts(tool) {
    const meta = TOOL_META.find((t) => t.id === tool);
    const btn = paletteEl.querySelector(`[data-tool="${tool}"]`);
    if (btn) { btn.classList.remove('sy-out'); void btn.offsetWidth; btn.classList.add('sy-out'); }
    toolDescEl.textContent = `${meta.icon} No ${meta.label}s left this wave: erase one to get its part back.`;
    toolDescEl.classList.add('sy-desc-warn');
    sfx('wrong');
  }

  function onCellClick(x, y) {
    if (!state) return;
    const board = state.switchyard;
    if (!board.canEdit) return;
    const map = cellMap(board);
    const tile = map.get(`${x},${y}`);

    // #2085: mid-wave a tap on a switch flips it, whatever tool is in hand
    if (tile && tile.kind === 'switch' && board.stage === 'running' && activeTool !== 'erase') {
      act('toggle_switch', { x, y });
      sfx('flip');
      select(x, y);
      return;
    }

    if (activeTool === 'erase') {
      if (tile && tile.kind !== 'rock') {
        act('remove_tile', { x, y });
        sfx('drop');
        if (selected && selected.x === x && selected.y === y) selected = null;
      }
      return;
    }

    if (activeTool === 'select') {
      select(tile && tile.kind !== 'rock' ? x : null, y);
      return;
    }

    if (tile && tile.kind === 'rock') return;

    if (tile && tile.kind === activeTool) {
      if (selected && selected.x === x && selected.y === y) {
        act('place_tile', { x, y, kind: activeTool });   // tap again: rotate
        sfx('tick');
      }
      select(x, y);
      return;
    }

    if (!canPlace(board, activeTool)) {
      if (tile && tile.kind !== 'rock') select(x, y);
      else outOfParts(activeTool);
      return;
    }
    placeAt(x, y, activeTool);
    select(x, y);
  }

  function select(x, y) {
    selected = x == null ? null : { x, y };
    renderInspector();
    renderPopover();
    highlightSelected();
    view3d && state && render3d(false);
  }

  function highlightSelected() {
    for (const btn of cells) {
      const x = Number(btn.dataset.x), y = Number(btn.dataset.y);
      btn.classList.toggle('sy-selected', !!selected && selected.x === x && selected.y === y);
    }
  }

  // ---------- #1363 drag painting (and tap) on the board, in 2D and 3D alike
  function cellFromEvent(e) {
    if (view3d) return view3d.cellAt(e.clientX, e.clientY);
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.sy-cell');
    return el && gridEl.contains(el) ? [Number(el.dataset.x), Number(el.dataset.y)] : null;
  }

  function dirBetween(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    return dx === 1 ? 'E' : dx === -1 ? 'W' : dy === 1 ? 'S' : 'N';
  }

  function paintStep(from, to) {
    const board = state.switchyard;
    const map = cellMap(board);
    const d = dirBetween(from, to);
    const a = map.get(`${from[0]},${from[1]}`), b = map.get(`${to[0]},${to[1]}`);
    if (activeTool === 'erase') {
      if (b && b.kind !== 'rock') { act('remove_tile', { x: to[0], y: to[1] }); sfx('drop'); }
      return;
    }
    // the cell we left now points at the one we entered
    if (!drag.moved) {
      if (!a && canPlace(board, 'track')) { act('place_tile', { x: from[0], y: from[1], kind: 'track', dir: d }); }
      else if (a && a.kind === 'track' && a.dir !== d) act('configure_tile', { x: from[0], y: from[1], dir: d });
    } else if (a && a.kind === 'track' && a.dir !== d) act('configure_tile', { x: from[0], y: from[1], dir: d });
    drag.moved = true;
    if (b && b.kind === 'rock') { drag.stop = true; return; }
    if (!b) {
      if (!canPlace(board, 'track')) { outOfParts('track'); drag.stop = true; return; }
      act('place_tile', { x: to[0], y: to[1], kind: 'track', dir: d });
      sfx('place');
      // the server's view arrives later: count the part now so a long stroke stops at the budget
      board.inventory.track--;
      board.cells.push({ x: to[0], y: to[1], kind: 'track', dir: d });
    }
  }

  function onPointerDown(e) {
    if (!state?.switchyard.canEdit || e.button > 0) return;
    const at = cellFromEvent(e);
    if (!at) return;
    drag = { start: at, last: at, moved: false, stop: false, id: e.pointerId };
    if (activeTool === 'track' || activeTool === 'erase') boardEl.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (!drag || drag.stop || e.pointerId !== drag.id || (activeTool !== 'track' && activeTool !== 'erase')) return;
    const at = cellFromEvent(e);
    if (!at || (at[0] === drag.last[0] && at[1] === drag.last[1])) return;
    if (activeTool === 'erase' && !drag.moved) {
      drag.moved = true;
      paintStep([-9, -9], drag.last);
    }
    // walk one cell at a time (x first, then y) so a quick swipe doesn't skip cells
    while (!drag.stop && (at[0] !== drag.last[0] || at[1] !== drag.last[1])) {
      const next = at[0] !== drag.last[0] ? [drag.last[0] + Math.sign(at[0] - drag.last[0]), drag.last[1]]
        : [drag.last[0], drag.last[1] + Math.sign(at[1] - drag.last[1])];
      paintStep(drag.last, next);
      drag.last = next;
    }
    if (activeTool === 'track') select(drag.last[0], drag.last[1]);
  }

  function onPointerUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    boardEl.releasePointerCapture?.(e.pointerId);
    if (e.type === 'pointercancel' || d.moved) return;
    const at = cellFromEvent(e) || d.start;
    if (at[0] === d.start[0] && at[1] === d.start[1]) onCellClick(at[0], at[1]);
  }

  // ---------- #1364 keyboard
  function onKey(e) {
    if (!root?.isConnected || !state || e.altKey || e.metaKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const board = state.switchyard;
    const k = e.key;
    if ((k === 'z' || k === 'Z') && (e.ctrlKey || !e.shiftKey)) {
      if (board.undo && board.canEdit) { act('undo'); sfx('flip'); e.preventDefault(); }
      return;
    }
    if (e.ctrlKey) return;
    if (/^[1-8]$/.test(k)) { pickTool(TOOL_META[Number(k) - 1].id); e.preventDefault(); return; }
    if (k === ' ') {
      if (!board.canEdit || state.phase === 'over') return;
      if (board.stage === 'build') act('dispatch');
      else act('set_speed', { fast: !board.fast });
      e.preventDefault();
      return;
    }
    if (k === 't' || k === 'T') { if (board.stage === 'build' && board.canEdit) runTest(); return; }
    if (k === 'Escape') { select(null); closeResetMenu(); return; }
    if (k.startsWith('Arrow')) {
      const d = { ArrowUp: 'N', ArrowDown: 'S', ArrowLeft: 'W', ArrowRight: 'E' }[k];
      const at = selected || { x: 2, y: 2 };
      const nx = Math.max(0, Math.min(board.cols - 1, at.x + DELTA[d][0])), ny = Math.max(0, Math.min(board.rows - 1, at.y + DELTA[d][1]));
      select(nx, ny);
      cells.find((c) => Number(c.dataset.x) === nx && Number(c.dataset.y) === ny)?.focus({ preventScroll: true });
      e.preventDefault();
      return;
    }
    if (!selected) return;
    const tile = cellMap(board).get(`${selected.x},${selected.y}`);
    if (k === 'Enter') { onCellClick(selected.x, selected.y); e.preventDefault(); return; }
    if (!tile || tile.kind === 'rock' || !board.canEdit) return;
    if (k === 'r' || k === 'R') {
      if (tile.kind !== 'bridge') { act('place_tile', { x: selected.x, y: selected.y, kind: tile.kind }); sfx('tick'); }
    } else if ((k === 'b' || k === 'B') && BRANCHED.has(tile.kind)) {
      act('configure_tile', { x: selected.x, y: selected.y, branch: nextBranchDir(tile.dir, tile.branch) });
      sfx('tick');
    } else if (k === 'Delete' || k === 'Backspace') {
      act('remove_tile', { x: selected.x, y: selected.y });
      sfx('drop');
      e.preventDefault();
    }
  }

  function pickTool(id) {
    activeTool = id;
    toolDescEl.classList.remove('sy-desc-warn');
    if (state) renderPalette(state.switchyard);
  }

  // ---------- clock + beat bar
  function tick() {
    if (!state) return;
    const board = state.switchyard;
    if (state.phase === 'over') {
      clock.textContent = board.rush || board.sandbox ? `${board.daily ? 'Daily rush' : board.sandbox ? 'Practice' : 'Rush hour'} over · ${board.delivered} trains`
        : board.won ? 'Yard complete' : 'Yard shut down';
      beatWrap.classList.add('sy-beat-idle');
      beatBar.style.transform = 'scaleX(0)';
      return;
    }
    if (board.stage === 'build') {
      clock.textContent = board.rush && board.rushWave ? `Rush wave ${board.wave} · build, then dispatch` : 'Build phase · no clock: take your time';
      // #2092: no full bar while building: it read as a countdown
      beatWrap.classList.add('sy-beat-idle');
      beatBar.style.transform = 'scaleX(0)';
      return;
    }
    beatWrap.classList.remove('sy-beat-idle');
    const left = state.paused ? board.timeLeft : Math.max(0, (deadline - performance.now()) / 1000);
    const label = state.paused ? `Paused · ${Math.ceil(left)}s` : `Running${board.fast ? ' 2×' : ''} · beat ${board.beat}`;
    if (clock.textContent !== label) clock.textContent = label;
    beatBar.style.transform = `scaleX(${Math.min(1, left / Math.max(0.1, board.beatLength))})`;
  }

  // ---------- route check (#1373 splitter branches, #2090 per entry, #2097 loops)
  function traceRoutes(board, map) {
    const status = [];
    const loops = new Set();
    let budget = 4000;
    for (let target = 0; target < 4; target++) {
      const perEntry = board.entries.map(([ex, ey]) => {
        let good = 0, bad = 0;
        const walk = (x, y, from, path) => {
          if (--budget < 0) { bad++; return; }
          const key = `${x},${y},${from}`;
          if (path.has(key)) {
            bad++;
            for (const k of path) { const [px, py] = k.split(','); loops.add(`${px},${py}`); }
            return;
          }
          const tile = map.get(`${x},${y}`);
          if (!tile || tile.kind === 'rock') { bad++; return; }
          const outs = tile.kind === 'splitter' ? [tile.dir, tile.branch] : [exitDir(tile, { from, target })];
          path.add(key);
          for (const out of outs) {
            const [dx, dy] = DELTA[out];
            const nx = x + dx, ny = y + dy;
            if (ny === board.rows && out === 'S') {
              const dp = board.depots.find((d) => d.col === nx);
              if (dp && dp.depot === target) good++; else bad++;
            } else if (!inBounds(board, nx, ny)) bad++;
            else walk(nx, ny, OPPOSITE[out], path);
          }
          path.delete(key);
        };
        walk(ex, ey, 'N', new Set());
        return good && !bad ? 'ok' : good ? 'some' : 'no';
      });
      status.push(perEntry);
    }
    return { status, loops };
  }

  function renderRouteCheck(board) {
    if (!routeCheckEl) return;
    routes = traceRoutes(board, cellMap(board));
    const multi = board.entries.length > 1;
    const mark = { ok: '✓', some: '½', no: '✗' };
    const word = { ok: 'every train gets there', some: 'only some trains get there (a splitter or loop)', no: 'not connected' };
    routeCheckEl.innerHTML = '<span class="sy-rc-label">Auto-routes:</span>' +
      DEPOTS.map(([sym, name, color], i) => {
        const per = routes.status[i];
        const all = per.every((s) => s === 'ok') ? 'ok' : per.some((s) => s !== 'no') ? 'some' : 'no';
        const detail = multi ? per.map((s, e) => `<small>${'ABCD'[e]}${mark[s]}</small>`).join('') : mark[all];
        const title = multi ? per.map((s, e) => `Entry ${'ABCD'[e]}: ${word[s]}`).join(' · ') : word[all];
        return `<span class="sy-rc-pill sy-rc-${all}" style="--depot:${color}" title="${name}: ${title}">${sym} ${detail}</span>`;
      }).join('') +
      (routes.loops.size ? '<span class="sy-rc-loop" title="Some track turns back on itself: trains would go round for ever">↻ loop</span>' : '');
  }

  // #2194.5: which cells will two trains meet on next beat (or a train run off the rails)?
  function predictTrouble(board, map) {
    const out = new Set();
    if (board.stage !== 'running') return out;
    const moves = [];
    for (const t of board.trains) {
      const tile = map.get(`${t.x},${t.y}`);
      if (!tile || tile.kind === 'rock') continue;
      const d = exitDir(tile, t);
      const nx = t.x + DELTA[d][0], ny = t.y + DELTA[d][1];
      if (isDepotExit(board, nx, ny, d)) {
        const dp = board.depots.find((p) => p.col === nx);
        if (dp && dp.depot !== t.target) out.add(`${t.x},${t.y}`);
        continue;
      }
      const dest = inBounds(board, nx, ny) ? map.get(`${nx},${ny}`) : null;
      if (!dest || dest.kind === 'rock') { out.add(`${t.x},${t.y}`); continue; }
      if (tile.kind !== 'signal') moves.push({ t, d, key: `${nx},${ny}`, src: `${t.x},${t.y}`, bridge: dest.kind === 'bridge' });
    }
    for (const m of moves) {
      const axis = (d) => (d === 'N' || d === 'S' ? 'ns' : 'ew');
      if (moves.some((o) => o !== m && o.key === m.key && (!m.bridge || axis(o.d) === axis(m.d)))) out.add(m.key);
      if (moves.some((o) => o !== m && o.key === m.src && o.src === m.key)) out.add(m.key);
    }
    return out;
  }

  // ---------- 2D tracks
  function drawTracks() {
    if (!state || !canvas || view3d) return;
    const board = state.switchyard;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const key = JSON.stringify([w, h, devicePixelRatio, board.cells, board.entries, board.stage, [...routes.loops]]);
    if (key === drawKey) return;
    drawKey = key;

    canvas.width = Math.round(w * devicePixelRatio);
    canvas.height = Math.round(h * devicePixelRatio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    const cw = w / board.cols, ch = h / board.rows;
    const center = (x, y) => [(x + 0.5) * cw, (y + 0.5) * ch];
    const map = cellMap(board);

    function drawSegment(x1, y1, x2, y2, color, width, dashed = false) {
      ctx.beginPath();
      ctx.setLineDash(dashed ? [5, 5] : []);
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // #2087: arrowheads sit out towards the cell edge, clear of the tile's emoji
    function drawArrowHead(x1, y1, x2, y2, color) {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const mx = x1 + (x2 - x1) * 0.72, my = y1 + (y2 - y1) * 0.72;
      const sz = 5.5;
      ctx.beginPath();
      ctx.moveTo(mx + Math.cos(ang) * sz, my + Math.sin(ang) * sz);
      ctx.lineTo(mx + Math.cos(ang + 2.4) * sz, my + Math.sin(ang + 2.4) * sz);
      ctx.lineTo(mx + Math.cos(ang - 2.4) * sz, my + Math.sin(ang - 2.4) * sz);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    const deadEndAt = (x, y, d) => {
      const nx = x + DELTA[d][0], ny = y + DELTA[d][1];
      if (isDepotExit(board, nx, ny, d)) return false;
      if (!inBounds(board, nx, ny)) return true;
      const t = map.get(`${nx},${ny}`);
      return !t || t.kind === 'rock';
    };

    for (const [ex, ey] of board.entries) {
      const [cx, cy] = center(ex, ey);
      drawSegment(cx, 0, cx, cy, '#97f9df', 4, false);
    }

    // #2088: a depot stub only under a tile that actually exits south
    for (const d of board.depots) {
      const tile = map.get(`${d.col},${board.rows - 1}`);
      if (tile && exitsOf(tile).includes('S')) {
        const [cx, cy] = center(d.col, board.rows - 1);
        drawSegment(cx, cy, cx, h, DEPOTS[d.depot][2], 3, true);
      }
    }

    for (const tile of board.cells) {
      if (tile.kind === 'rock') continue;
      const [cx, cy] = center(tile.x, tile.y);

      if (tile.kind === 'bridge') {
        // #1368: light the axes that carry a train in, and mark an axis that runs into nothing
        for (const [a, b, under] of [['N', 'S', true], ['W', 'E', false]]) {
          const fedFrom = [a, b].filter((d) => {
            const nx = tile.x + DELTA[d][0], ny = tile.y + DELTA[d][1];
            const t = map.get(`${nx},${ny}`);
            return (t && t.kind !== 'bridge' && exitsOf(t).includes(OPPOSITE[d])) || (d === 'N' && isEntry(board, tile.x, tile.y));
          });
          const live = fedFrom.length > 0;
          const [x1, y1, x2, y2] = a === 'N' ? [cx, cy - ch * 0.48, cx, cy + ch * 0.48] : [cx - cw * 0.48, cy, cx + cw * 0.48, cy];
          drawSegment(x1, y1, x2, y2, under ? '#55737d' : '#3a525b', 10);
          drawSegment(x1, y1, x2, y2, live ? (under ? '#d6f1f7' : '#eef6f8') : '#5f7a82', live ? 3.5 : 2);
          for (const from of fedFrom) {
            const outD = OPPOSITE[from];
            const ex = cx + DELTA[outD][0] * cw * 0.48, ey = cy + DELTA[outD][1] * ch * 0.48;
            if (deadEndAt(tile.x, tile.y, outD)) drawSegment(cx + DELTA[outD][0] * cw * 0.3, cy + DELTA[outD][1] * ch * 0.3, ex, ey, DEAD, 4);
            drawArrowHead(cx, cy, ex, ey, deadEndAt(tile.x, tile.y, outD) ? DEAD : '#eef6f8');
          }
        }
        continue;
      }

      const dirs = [];
      if (tile.dir) dirs.push({ d: tile.dir, active: tile.state !== 1, branch: false });
      if (tile.branch) dirs.push({ d: tile.branch, active: tile.state === 1 || tile.kind === 'sorter' || tile.kind === 'splitter', branch: true });

      for (const { d, active, branch } of dirs) {
        const [dx, dy] = DELTA[d];
        const ex = cx + dx * cw * 0.48, ey = cy + dy * ch * 0.48;
        const deadEnd = deadEndAt(tile.x, tile.y, d);
        drawSegment(cx, cy, ex, ey, '#354e57', 10);
        const railColor = deadEnd ? DEAD : active ? '#eef6f8' : '#738e96';
        drawSegment(cx, cy, ex, ey, railColor, active ? 3.5 : 2, branch && tile.kind === 'sorter');
        drawArrowHead(cx, cy, ex, ey, railColor);
      }
    }

    // #2097: cells on a loop get an orange ring
    for (const k of routes.loops) {
      const [x, y] = k.split(',').map(Number);
      const [cx, cy] = center(x, y);
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.arc(cx, cy, Math.min(cw, ch) * 0.42, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffb347';
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function flash(x, y, cls, ms = 900) {
    flashes.set(`${x},${y}`, { cls, until: performance.now() + ms });
    const btn = cells.find((c) => Number(c.dataset.x) === x && Number(c.dataset.y) === y);
    if (btn) { btn.classList.remove(cls); void btn.offsetWidth; btn.classList.add(cls); }
    setTimeout(() => {
      const f = flashes.get(`${x},${y}`);
      if (f && f.until <= performance.now() + 20) { flashes.delete(`${x},${y}`); btn?.classList.remove(cls); }
    }, ms + 30);
  }

  function pulse(el, cls, ms = 700) {
    if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  }

  function renderCells(board) {
    const map = cellMap(board);
    const next = new Set((board.nextRocks || []).map(([x, y]) => `${x},${y}`));
    const myId = state.me?.id;
    const pings = new Map((board.pings || []).filter((p) => p.id !== myId).map((p) => [`${p.x},${p.y}`, p]));
    const now = performance.now();
    for (const btn of cells) {
      const x = Number(btn.dataset.x), y = Number(btn.dataset.y);
      const key = `${x},${y}`;
      const tile = map.get(key);
      btn.className = 'sy-cell';
      if (selected && selected.x === x && selected.y === y) btn.classList.add('sy-selected');
      const f = flashes.get(key);
      if (f && f.until > now) btn.classList.add(f.cls);
      if (warnCells.has(key)) btn.classList.add('sy-warn');
      const work = board.work && board.work.x === x && board.work.y === y ? board.work : null;
      if (work) btn.classList.add(work.active ? 'sy-work' : 'sy-work-soon');
      if (next.has(key)) btn.classList.add('sy-next-rock');
      const ping = pings.get(key);
      btn.style.setProperty('--ping', ping ? ping.color : 'transparent');
      btn.classList.toggle('sy-pinged', !!ping);
      const pingTag = ping ? `<i class="sy-ping-tag" style="background:${ping.color}">${ping.name.slice(0, 1).toUpperCase()}</i>` : '';
      const nextTag = next.has(key) ? `<i class="sy-next-tag" title="A rock lands here next wave">🪨${tile && tile.kind !== 'rock' ? '⚠' : ''}</i>` : '';
      const workTag = work ? `<i class="sy-work-tag" title="${work.active ? `Work crew: closed until beat ${work.until + 1}` : 'A work crew closes this tile next beat'}">🚧${work.active ? work.until - board.beat : ''}</i>` : '';
      const extra = pingTag + nextTag + workTag;
      if (!tile) {
        btn.innerHTML = extra;
        btn.setAttribute('aria-label', `Empty tile ${x + 1}, ${y + 1}${next.has(key) ? ', rock next wave' : ''}`);
        continue;
      }
      btn.classList.add(`sy-tile-${tile.kind}`);
      if (tile.kind === 'rock') {
        btn.innerHTML = '<span class="sy-rock-icon">🪨</span>';
        btn.setAttribute('aria-label', `Obstacle at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'track') {
        btn.innerHTML = `<span class="sy-dir">${ARROW[tile.dir]}</span>${extra}`;
        btn.setAttribute('aria-label', `Track pointing ${tile.dir} at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'bridge') {
        btn.innerHTML = `<span class="sy-badge">🌉</span>${extra}`;
        btn.setAttribute('aria-label', `Overpass bridge at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'signal') {
        const holding = board.trains.some((t) => t.held && t.x === x && t.y === y);
        btn.innerHTML = `<span class="sy-badge">🚦</span><small>${ARROW[tile.dir]}</small>${extra}`;
        btn.classList.toggle('sy-signal-red', holding);
        btn.setAttribute('aria-label', `Signal pointing ${tile.dir} at ${x + 1}, ${y + 1}${holding ? ', holding a train' : ''}`);
      } else if (tile.kind === 'splitter') {
        const activeDir = tile.state === 1 ? tile.branch : tile.dir;
        btn.innerHTML = `<span class="sy-badge">⚖️</span><small>${ARROW[tile.dir]}/${ARROW[tile.branch]} (${ARROW[activeDir]})</small>${extra}`;
        btn.setAttribute('aria-label', `Splitter ${tile.dir}/${tile.branch} at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'switch') {
        const activeDir = tile.state === 1 ? tile.branch : tile.dir;
        btn.innerHTML = `<span class="sy-badge">🎛️</span><small class="sy-sw-dir">${ARROW[activeDir]}</small>${extra}`;
        btn.setAttribute('aria-label', `Manual switch set to ${activeDir} at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'sorter') {
        const badges = (tile.shapes || []).map((s) => `<span style="color:${DEPOTS[s][2]}">${DEPOTS[s][0]}</span>`).join('') || '∅';
        btn.innerHTML = `<span class="sy-sorter-shapes">${badges}</span><small>${ARROW[tile.branch]} · ${ARROW[tile.dir]}</small>${extra}`;
        btn.setAttribute('aria-label', `Sorter at ${x + 1}, ${y + 1}`);
      }
    }
  }

  // #1362: a nose chevron for the heading and a HOLD badge at a signal
  function dressTrain(el, t, board, map) {
    let nose = el.querySelector('.sy-nose');
    if (!nose) {
      el.textContent = DEPOTS[t.target][0];
      nose = document.createElement('i');
      nose.className = 'sy-nose';
      el.append(nose);
    }
    const tile = map.get(`${t.x},${t.y}`);
    const heading = tile && tile.kind !== 'rock' ? exitDir(tile, t) : 'S';
    nose.style.setProperty('--rot', `${ANGLE[heading]}deg`);
    let badge = el.querySelector('.sy-hold');
    if (t.held) {
      if (!badge) { badge = document.createElement('b'); badge.className = 'sy-hold'; el.append(badge); }
      badge.textContent = (t.wait || 0) >= (board.stall?.[0] ?? 3) ? `⏸${t.wait}` : 'HOLD';
      badge.classList.toggle('sy-stuck', (t.wait || 0) >= (board.stall?.[0] ?? 3));
    } else badge?.remove();
    let ex = el.querySelector('.sy-express');
    if (t.express) {
      if (!ex) { ex = document.createElement('b'); ex.className = 'sy-express'; el.append(ex); }
      const left = (t.due ?? 0) - board.beat + 1;
      ex.textContent = left > 0 ? `⚡${left}` : '⚡';
      ex.classList.toggle('sy-late', left <= 0);
    } else ex?.remove();
  }

  function renderTrains(board, animate) {
    const active = new Set();
    const map = cellMap(board);
    // #2086: glide for most of a beat, whatever the beat length (2×, rush waves)
    const glide = `${Math.max(0.12, Math.min(0.9, board.beatLength * 0.7)).toFixed(2)}s`;
    for (const t of board.trains) {
      active.add(t.id);
      let el = trainEls.get(t.id);
      if (!el) {
        el = token(t.target);
        el.classList.add('sy-train');
        trainEls.set(t.id, el);
        trainLayer.append(el);
      }
      el.classList.toggle('sy-moving', animate);
      el.classList.toggle('sy-held', !!t.held);
      el.style.transitionDuration = glide;
      el.style.left = `${((t.x + 0.5) / board.cols) * 100}%`;
      el.style.top = `${((t.y + 0.5) / board.rows) * 100}%`;
      dressTrain(el, t, board, map);
    }
    for (const [id, el] of trainEls) {
      if (!active.has(id)) {
        el.remove();
        trainEls.delete(id);
      }
    }
  }

  function renderPalette(board) {
    for (const btn of paletteEl.children) {
      const tool = btn.dataset.tool;
      btn.setAttribute('aria-pressed', String(activeTool === tool));
      const countEl = btn.querySelector('small');
      if (countEl) {
        const left = board.inventory[tool] ?? 0;
        countEl.textContent = board.sandbox ? '∞' : String(left);
        btn.classList.toggle('sy-empty-tool', left <= 0);
      }
    }
    root.classList.toggle('sy-paint', (activeTool === 'track' || activeTool === 'erase') && board.canEdit);
    const meta = TOOL_META.find((t) => t.id === activeTool);
    if (toolDescEl && meta && !toolDescEl.classList.contains('sy-desc-warn')) toolDescEl.textContent = `${meta.icon} ${meta.label}: ${meta.desc}`;
  }

  function button(text, onclick, cls = '', disabled = false) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (cls) b.className = cls;
    b.disabled = disabled;
    b.onclick = onclick;
    return b;
  }

  function shapeChips(tile, x, y, canEdit) {
    const chips = document.createElement('span');
    chips.className = 'sy-shape-chips';
    DEPOTS.forEach(([sym, name, color], idx) => {
      const chip = button(sym, () => {
        const cur = new Set(tile.shapes || []);
        if (cur.has(idx)) cur.delete(idx); else cur.add(idx);
        act('configure_tile', { x, y, shapes: [...cur] });
        sfx('tick');
      }, 'sy-chip', !canEdit);
      chip.title = `Branch ${name}`;
      chip.style.setProperty('--depot', color);
      chip.setAttribute('aria-pressed', String((tile.shapes || []).includes(idx)));
      chips.append(chip);
    });
    return chips;
  }

  const HINT = '<span class="sy-hint">Tap a cell to place the selected tool, drag to paint track, or tap a tile to rotate/configure it. Keys: 1–8 tools · R rotate · B branch · Del · Z undo · T test · Space go.</span>';

  // #2089: rebuild only when the selected tile or the permissions change, so focus survives the beat ticks
  function renderInspector() {
    if (!state) return;
    const board = state.switchyard;
    const tile = selected && cellMap(board).get(`${selected.x},${selected.y}`);
    if (selected && (!tile || tile.kind === 'rock')) selected = null;
    const key = JSON.stringify([selected, selected && tile, board.canEdit]);
    if (key === inspKey) return;
    inspKey = key;
    if (!selected) {
      inspectorEl.innerHTML = HINT;
      return;
    }
    const { x, y } = selected;
    const wrap = document.createElement('div');
    wrap.className = 'sy-insp-row';
    const title = document.createElement('strong');
    title.textContent = `${tile.kind[0].toUpperCase() + tile.kind.slice(1)} (${x + 1},${y + 1})`;
    wrap.append(title);
    const ce = board.canEdit;
    if (tile.kind !== 'bridge') wrap.append(button(`↻ Main ${ARROW[tile.dir]}`, () => act('configure_tile', { x, y, dir: nextDir(tile.dir) }), '', !ce));
    if (BRANCHED.has(tile.kind)) wrap.append(button(`↱ Branch ${ARROW[tile.branch]}`, () => act('configure_tile', { x, y, branch: nextBranchDir(tile.dir, tile.branch) }), '', !ce));
    if (tile.kind === 'switch') wrap.append(button(`⚡ Flip (${ARROW[tile.state === 1 ? tile.branch : tile.dir]})`, () => { act('toggle_switch', { x, y }); sfx('flip'); }, '', !ce));
    if (tile.kind === 'sorter') wrap.append(shapeChips(tile, x, y, ce));
    wrap.append(button('🗑 Remove', () => { act('remove_tile', { x, y }); sfx('drop'); select(null); }, 'sy-del-btn', !ce));
    inspectorEl.replaceChildren(wrap);
  }

  // #1365: a sorter's shape filter right next to it on the board
  let popKey = '';
  function renderPopover() {
    if (!state || !popEl) return;
    const board = state.switchyard;
    const tile = selected && cellMap(board).get(`${selected.x},${selected.y}`);
    if (!tile || tile.kind !== 'sorter' || !board.canEdit) { popEl.hidden = true; popKey = ''; return; }
    const key = JSON.stringify([selected, tile.shapes, tile.dir, tile.branch, !!view3d]);
    if (key === popKey && !popEl.hidden) return;
    popKey = key;
    const { x, y } = selected;
    popEl.replaceChildren(shapeChips(tile, x, y, true),
      button(`↱${ARROW[tile.branch]}`, () => act('configure_tile', { x, y, branch: nextBranchDir(tile.dir, tile.branch) }), 'sy-pop-br'),
      button('✕', () => { popEl.hidden = true; }, 'sy-pop-x'));
    popEl.querySelector('.sy-pop-br').title = 'Change the branch direction';
    popEl.hidden = false;
    const pt = view3d ? view3d.cellPoint(x, y) : { left: ((x + 0.5) / board.cols) * boardEl.clientWidth, top: ((y + 0.5) / board.rows) * boardEl.clientHeight };
    const below = pt.top < boardEl.clientHeight * 0.45;
    popEl.style.left = `${Math.max(4, Math.min(boardEl.clientWidth - popEl.offsetWidth - 4, pt.left - popEl.offsetWidth / 2))}px`;
    popEl.style.top = `${below ? pt.top + boardEl.clientHeight / board.rows * 0.45 : pt.top - boardEl.clientHeight / board.rows * 0.45 - popEl.offsetHeight}px`;
  }

  // #1374/#2091: trains grouped by the beat they spawn on, with the gap before each group
  function renderQueue(board) {
    queueEl.innerHTML = '';
    if (!board.upcoming.length) {
      const empty = document.createElement('span');
      empty.className = 'sy-hint';
      empty.textContent = board.stage === 'running' ? 'All trains launched' : 'Queue clear';
      queueEl.append(empty);
      return;
    }
    const multiEntry = board.entries.length > 1;
    const groups = [];
    for (const item of board.upcoming) {
      const g = groups[groups.length - 1];
      if (g && g.beat === item.beat) g.items.push(item); else groups.push({ beat: item.beat, items: [item] });
    }
    groups.forEach((g, i) => {
      const wrap = document.createElement('span');
      wrap.className = 'sy-q-group' + (i === 0 ? ' sy-q-next' : '') + (g.items.length > 1 ? ' sy-q-pair' : '');
      const gap = g.beat - (board.stage === 'running' ? board.beat : 0);
      const when = document.createElement('small');
      when.className = 'sy-q-when';
      when.textContent = gap <= 0 ? 'now' : board.stage === 'running' ? `in ${gap}` : `+${gap}`;
      when.title = gap <= 0 ? 'Spawns on the next beat' : `${gap} beat${gap > 1 ? 's' : ''} ${board.stage === 'running' ? 'from now' : 'after dispatch'}`;
      wrap.append(when);
      for (const item of g.items) {
        const it = document.createElement('span');
        it.className = 'sy-q-item';
        if (multiEntry) {
          const tag = document.createElement('small');
          tag.textContent = 'ABCD'[item.entry];
          it.append(tag);
        }
        const tok = token(item.target);
        if (item.express) { tok.classList.add('sy-q-express'); tok.title += ' · ⚡ express: double if on time'; }
        it.append(tok);
        wrap.append(it);
      }
      queueEl.append(wrap);
    });
    if (board.upcomingCount > board.upcoming.length) {
      const more = document.createElement('small');
      more.className = 'sy-q-more';
      more.textContent = `+${board.upcomingCount - board.upcoming.length}`;
      queueEl.append(more);
    }
    // the entry that spawns next glows
    const nextEntries = new Set(groups[0].items.map((i) => i.entry));
    [...entryRow.children].forEach((slot) => slot.firstChild?.classList?.toggle('sy-entry-next', nextEntries.has(Number(slot.dataset.entry))));
  }

  // ---------- #1377 test run: a ghost replay of the dry run
  function runTest() {
    act('test_run');
    sfx('whoosh');
  }

  function showTest(test) {
    stopGhost();
    ghost = { test, frame: -1, timer: 0, playing: true, kind: 'test', speed: 320 };
    const first = test.misses[0];
    const reasons = { work: 'work crew', collision: 'collision', derailed: 'derailed', rock: 'hit a rock', wrong_depot: 'wrong depot', stalled: 'stuck at a signal', lost: 'went round a loop' };
    testEl.hidden = false;
    testEl.innerHTML = '';
    const text = document.createElement('span');
    text.innerHTML = `🧪 <strong>Test${test.by ? ` by ${test.by}` : ''}:</strong> ${test.delivered}/${test.sent} delivered` +
      (first ? ` · first problem: ${reasons[first.reason] || first.reason} at (${first.x + 1},${Math.min(first.y, 4) + 1}), beat ${first.beat + 1}` : test.done ? ' · clean run!' : '') +
      (!test.done ? ' · trains still running after the test ran out of time' : '');
    const beatEl = document.createElement('small');
    beatEl.className = 'sy-test-beat';
    testEl.append(text, beatEl,
      button('▶ Replay', () => { ghost.frame = -1; ghost.playing = true; playGhost(); }),
      button('⏭ Step', () => { ghost.playing = false; clearTimeout(ghost.timer); stepGhost(); }),
      button('✕', () => { stopGhost(); testEl.hidden = true; }));
    playGhost();
  }

  function stepGhost() {
    if (!ghost) return;
    const frames = ghost.test.frames;
    ghost.frame = ghost.frame + 1 >= frames.length ? 0 : ghost.frame + 1;
    const f = frames[ghost.frame];
    const beatEl = testEl.querySelector('.sy-test-beat');
    if (beatEl) beatEl.textContent = `beat ${ghost.frame + 1}/${frames.length}`;
    drawGhost(f.t);
    for (const [x, y, ok] of f.e) {
      if (ok) pulse(depotRow.querySelector(`[data-depot-col="${x}"] .sy-token`), 'sy-depot-hit', 700);
      else if (y < state.switchyard.rows) flash(x, y, 'sy-ghost-crash', 700);
      view3d?.burst(x, y, ok);
    }
  }

  function playGhost() {
    clearTimeout(ghost.timer);
    if (!ghost.playing) return;
    stepGhost();
    if (ghost.frame >= ghost.test.frames.length - 1) {
      ghost.playing = false;
      ghost.timer = setTimeout(() => drawGhost(null), 900);
      return;
    }
    ghost.timer = setTimeout(playGhost, ghost.speed || 320);
  }

  function drawGhost(list) {
    view3d?.ghosts(list);
    const live = new Set();
    for (const [id, target, x, y, held] of view3d ? [] : list || []) {
      live.add(id);
      let el = ghostEls.get(id);
      if (!el) {
        el = token(target);
        el.classList.add('sy-train', 'sy-ghost', 'sy-moving');
        ghostEls.set(id, el);
        ghostLayer.append(el);
      }
      el.classList.toggle('sy-held', !!held);
      el.style.left = `${((x + 0.5) / 5) * 100}%`;
      el.style.top = `${((y + 0.5) / 5) * 100}%`;
    }
    for (const [id, el] of ghostEls) if (!live.has(id)) { el.remove(); ghostEls.delete(id); }
  }

  function stopGhost() {
    if (ghost) clearTimeout(ghost.timer);
    ghost = null;
    drawGhost(null);
  }

  // ---------- #2194.9 slow-motion replay of the last crash (the beats before it, then the wreck)
  let crashBtn = null, crashSeq = 0;
  function renderCrashButton(board) {
    const c = board.crash;
    if (!c) { crashBtn?.remove(); crashBtn = null; return; }
    if (!crashBtn || crashSeq !== c.seq) {
      crashSeq = c.seq;
      crashBtn?.remove();
      crashBtn = button('🎬 Slow-mo', () => replayCrash(state.switchyard.crash), 'sy-crash-btn');
      crashBtn.title = 'Replay the last crash in slow motion';
    }
    if (crashBtn.parentNode !== feedbackEl) feedbackEl.append(' ', crashBtn);
  }

  function replayCrash(c) {
    if (!c) return;
    stopGhost();
    const frames = c.frames.map((t, i) => ({ t, e: i === c.frames.length - 1 ? [[c.at[0], c.at[1], 0]] : [] }));
    ghost = { test: { frames }, frame: -1, timer: 0, playing: true, kind: 'crash', speed: 700 };
    testEl.hidden = false;
    testEl.innerHTML = '';
    const text = document.createElement('span');
    text.innerHTML = `🎬 <strong>Slow motion:</strong> the last ${frames.length - 1} beat${frames.length === 2 ? '' : 's'} before the crash at (${c.at[0] + 1},${c.at[1] + 1})`;
    const beatEl = document.createElement('small');
    beatEl.className = 'sy-test-beat';
    testEl.append(text, beatEl,
      button('▶ Again', () => { ghost.frame = -1; ghost.playing = true; playGhost(); }),
      button('✕', () => { stopGhost(); testEl.hidden = true; }));
    sfx('whoosh');
    playGhost();
  }

  // ---------- reset menu (#2083 starter or empty on wave 1, #2094 a second tap before wiping the crew's yard)
  function openResetMenu() {
    const board = state?.switchyard;
    if (!board?.canEdit) return;
    resetMenu.innerHTML = '';
    resetMenu.append(button('🧹 Empty yard', () => { act('reset_yard', { starter: false }); sfx('sweep'); closeResetMenu(); }));
    if (board.wave === 1) resetMenu.append(button('⭐ Starter line', () => { act('reset_yard', { starter: true }); sfx('sweep'); closeResetMenu(); }));
    resetMenu.append(button('✕', closeResetMenu));
    resetMenu.hidden = false;
    resetBtn.hidden = true;
    clearTimeout(resetMenu.timer);
    resetMenu.timer = setTimeout(closeResetMenu, 5000);
  }
  function closeResetMenu() {
    if (!resetMenu) return;
    resetMenu.hidden = true;
    clearTimeout(resetMenu.timer);
    if (state) resetBtn.hidden = state.switchyard.stage !== 'build' || state.phase === 'over';
  }

  // ---------- #2194.17 wave recap, #2194.14 daily history
  function renderRecap(board) {
    const lw = board.lastWave;
    const key = lw && board.stage === 'build' ? `${state.gameNo}:${lw.wave}` : '';
    if (key === recapKey) return;
    recapKey = key;
    if (!key) { recapEl.hidden = true; return; }
    const bits = [`${lw.got}/${lw.sent} delivered`];
    if (lw.collision) bits.push(`💥 ${lw.collision} collision${lw.collision > 1 ? 's' : ''}`);
    if (lw.wrong) bits.push(`↪️ ${lw.wrong} wrong depot`);
    if (lw.derailed) bits.push(`🚧 ${lw.derailed} derailed`);
    if (lw.stalled) bits.push(`⏸ ${lw.stalled} stuck`);
    if (lw.express) bits.push(`⚡ ${lw.express} express on time`);
    if (lw.work) bits.push(`🚧 ${lw.work} hit the work crew`);
    bits.push(`🚦 ${lw.holds} signal hold${lw.holds === 1 ? '' : 's'}`);
    if (lw.budget) bits.push(`🧰 ${lw.parts}/${lw.budget} parts`);
    // #282/#288: who did what this wave (live switch flips are the clutch saves)
    const crew = (lw.crew || []).filter((c) => c.edits || c.flips);
    const crewLine = crew.length > 1 ? `<span class="sy-recap-crew">👷 ${crew.map((c, i) => `${i ? '' : '🏅 '}${esc(c.name)} ${c.edits}🔧${c.flips ? ` ${c.flips}🎛️` : ''}`).join(' · ')}</span>` : '';
    recapEl.innerHTML = `<strong>${lw.perfect ? '🌟' : '📋'} Wave ${lw.wave} recap</strong> <span>${bits.join(' · ')}</span>${crewLine}`;
    recapEl.append(button('✕', () => { recapEl.hidden = true; }, 'sy-recap-x'));
    recapEl.hidden = false;
  }

  function renderDaily(board) {
    if (!board.daily) { dailyEl.hidden = true; return; }
    const hist = store.get('sy.daily', {});
    if (state.phase === 'over' && !state.me?.spectator && (hist[board.daily] ?? -1) < board.delivered) {
      hist[board.daily] = board.delivered;
      const keep = Object.keys(hist).sort().slice(-14);
      store.set('sy.daily', Object.fromEntries(keep.map((k) => [k, hist[k]])));
    }
    const days = Object.entries(store.get('sy.daily', {})).sort(([a], [b]) => b.localeCompare(a)).slice(0, 7);
    const best = Math.max(0, ...days.map(([, v]) => v));
    dailyEl.hidden = false;
    dailyEl.innerHTML = `📅 <strong>Daily ${board.daily}</strong>` +
      (hist[board.daily] != null ? ` · your best today ${hist[board.daily]}` : ' · first try today') +
      (days.length > 1 ? ` · last ${days.length} days: ${days.map(([d, v]) => `<span title="${d}">${v}</span>`).join(' ')} (best ${best})` : '');
  }

  // ---------- sound cues (#1376, #2095)
  function sounds(board, prev) {
    if (!prev) return;
    if (board.wave !== prev.wave && board.wave > lastWaveNo) {
      lastWaveNo = board.wave;
      sfx(board.lastWave?.perfect ? 'fanfare' : 'pbank');
    }
    const rf = board.rockfall ? `${board.wave}:${board.rockfall}` : '';
    if (rf && rf !== lastRockfall) { lastRockfall = rf; setTimeout(() => sfx('thud'), 350); }
    let spawned = false, held = false;
    for (const t of board.trains) {
      if (!seenTrains.has(t.id)) { seenTrains.add(t.id); spawned = true; }
      if (t.held && !heldSeen.has(t.id)) { heldSeen.add(t.id); held = true; }
      if (!t.held) heldSeen.delete(t.id);
    }
    if (spawned) sfx('tick');
    if (held) sfx('lock');
  }

  // ---------- events (#2080: every arrival and strike of a beat)
  function handleEvents(board, fresh) {
    const evs = (board.events || []).filter((e) => e.seq > lastSeq);
    if (!evs.length) return;
    lastSeq = Math.max(...evs.map((e) => e.seq));
    if (!fresh) return;
    const texts = [];
    let good = 0, bad = 0;
    for (const fb of evs) {
      if (fb.correct) {
        good++;
        pulse(depotRow.querySelector(`[data-depot="${fb.depot}"]`), 'sy-depot-hit', 700);
        texts.push(`${DEPOTS[fb.target][0]} ${DEPOTS[fb.target][1]} delivered${fb.bonus ? ' ⚡ ×2' : ''}!`);
      } else {
        bad++;
        if (fb.x != null && fb.y != null && fb.y < board.rows) flash(fb.x, fb.y, 'sy-crash', 900);
        else if (fb.depot != null) pulse(depotRow.querySelector(`[data-depot="${fb.depot}"]`), 'sy-depot-wrong', 700);
        const at = fb.x != null ? `(${fb.x + 1},${Math.min(fb.y, board.rows - 1) + 1})` : '';
        texts.push(fb.reason === 'wrong_depot' ? `${DEPOTS[fb.target][0]} ${DEPOTS[fb.target][1]} entered ${DEPOTS[fb.depot][0]} ${DEPOTS[fb.depot][1]}!`
          : fb.reason === 'collision' ? `Collision at ${at}!`
            : fb.reason === 'rock' ? `Train hit an obstacle at ${at}!`
              : fb.reason === 'stalled' ? `A train stuck at the signal ${at} was pulled off!`
                : fb.reason === 'lost' ? `A train going round a loop at ${at} was pulled off!`
                  : fb.reason === 'work' ? `A train ran into the work crew at ${at}!`
                  : `Train derailed near ${at}!`);
      }
      view3d?.burst(fb.x, fb.y, fb.correct);
    }
    feedbackEl.className = 'sy-feedback ' + (bad ? 'sy-wrong' : 'sy-correct');
    feedbackEl.textContent = texts.slice(-3).join(' ');
    if (bad) sfx(evs.some((e) => e.reason === 'collision') ? 'crack' : 'bad');
    if (good) sfx(board.streak > 1 ? 'rise' : 'good', board.streak);
  }

  // ---------- 3D (#1358 wired to the grid, #1359 tilted with shadows, #1360 glide = beat, #2096 full dispose)
  function render3d(animate) {
    if (!view3d || !state) return;
    const board = state.switchyard;
    view3d.render(board, {
      animate, selected, warn: warnCells, loops: routes.loops, skin, work: board.work,
      next: board.nextRocks || [], pings: (board.pings || []).filter((p) => p.id !== state.me?.id),
    });
  }

  function build3d() {
    if (!window.Switchyard3D || !window.GL3) return false;
    return GL3.load().then((T) => {
      if (!root?.isConnected || !want3d || view3d) return;
      // a lost GPU context (phones, app switching): flat for now, then try 3D again
      view3d = Switchyard3D.create(T, layer3d, { onLost: () => { drop3d(); applyViewMode(); setTimeout(() => want3d && build3d(), 2000); } });
      if (!view3d) { gl3Failed = true; want3d = false; applyViewMode(); return; }
      applyViewMode();
      render3d(false);
    }).catch(() => { gl3Failed = true; want3d = false; applyViewMode(); });
  }
  function drop3d() {
    view3d?.dispose();
    view3d = null;
  }

  function applyViewMode() {
    const on = !!view3d;
    root.classList.toggle('sy-is3d', on);
    viewBtn.textContent = want3d ? '🗺️ 2D' : '🧊 3D';
    viewBtn.title = want3d ? 'Back to the flat map' : 'Tilted 3D yard';
    viewBtn.hidden = gl3Failed;
    drawKey = '';
    if (ghost) drawGhost(ghost.test.frames[Math.max(0, ghost.frame)]?.t || null);
    if (state) {
      drawTracks();
      renderTrains(state.switchyard, false);
      renderPopover();
    }
  }

  function setSkin(next) {
    skin = next;
    store.set('sy.skin', skin);
    root.classList.toggle('sy-skin-loco', skin === 'locos');
    skinBtn.textContent = skin === 'locos' ? '🚂 Locos' : '🔷 Tokens';
    view3d && render3d(false);
  }

  function mount(main) {
    main.innerHTML = `<section class="sy">
      <div class="sy-header"><strong class="sy-score"></strong><span class="sy-clock"></span></div>
      <div class="sy-beat" aria-hidden="true"><span></span></div>
      <div class="sy-guide">
        <span class="sy-guide-goal">🎯 Connect <strong>▼ Entry</strong> to matching <strong>● ◆ ▲ ■</strong> depots below, then press <strong>▶ Dispatch</strong>.</span>
        <span class="sy-guide-btns">
          <button type="button" class="sy-view-btn"></button>
          <button type="button" class="sy-skin-btn" title="Train look (the colour and shape stay)"></button>
          <button type="button" class="sy-help-btn" aria-expanded="false">? Guide</button>
        </span>
      </div>
      <div class="sy-help-box" hidden>
        <p><strong>How to play:</strong></p>
        <ul>
          <li><strong>1. Build:</strong> Pick a tool and tap cells, or <strong>drag</strong> across empty cells to paint a track line. Tap a tile again to rotate it; new tiles point the way the line runs.</li>
          <li><strong>🔀 Sorter vs ⚖️ Splitter:</strong> a Sorter <em>reads the shape</em>: only the shapes you tick take its Branch. A Splitter <em>ignores the shape</em> and deals trains Main, Branch, Main, Branch… so both of its lines must lead somewhere good.</li>
          <li><strong>2. Check:</strong> <code>Auto-routes</code> shows ✓ when every train of a shape reaches its depot, ½ when only some do (a splitter or loop), ✗ when none. A red rail end goes nowhere; an orange ring is a loop.</li>
          <li><strong>3. Test, then Dispatch:</strong> <strong>🧪 Test run</strong> plays the wave as ghosts on a copy of your yard: nothing counts. <strong>↶ Undo</strong> steps back. Then <strong>▶ Dispatch</strong>. Mid-wave, tap a <strong>🎛️ Switch</strong> to flip it; ⚠ marks cells where trains will meet next beat.</li>
          <li><strong>Keys:</strong> 1–8 tools · arrows move · Enter tap · R rotate · B branch · Del remove · Z undo · T test · Space dispatch / 2×.</li>
        </ul>
      </div>
      <p class="sy-daily" hidden></p>
      <div class="sy-top-bar">
        <div class="sy-queue" aria-label="Upcoming trains"></div>
        <div class="sy-run-controls">
          <button type="button" class="sy-dispatch">▶ Dispatch</button>
          <button type="button" class="sy-test" title="Play this wave on a copy of the yard (T)">🧪 Test</button>
          <button type="button" class="sy-undo" title="Undo (Z)">↶ Undo</button>
          <button type="button" class="sy-reset">↺ Reset</button>
          <span class="sy-reset-menu" hidden></span>
          <button type="button" class="sy-speed" aria-pressed="false">2× Speed</button>
        </div>
      </div>
      <div class="sy-recap" hidden></div>
      <div class="sy-test-bar" hidden></div>
      <div class="sy-route-check" aria-live="polite"></div>
      <div class="sy-yard-wrap">
        <div class="sy-entries" aria-hidden="true"></div>
        <div class="sy-board" role="group" aria-label="5 by 5 rail yard">
          <div class="sy-3d" aria-hidden="true"></div>
          <canvas class="sy-canvas" aria-hidden="true"></canvas>
          <div class="sy-grid"></div>
          <div class="sy-trains" aria-hidden="true"></div>
          <div class="sy-ghosts" aria-hidden="true"></div>
          <div class="sy-pop" hidden></div>
        </div>
        <div class="sy-depots" aria-label="Depots"></div>
      </div>
      <div class="sy-palette" role="toolbar" aria-label="Yard tools"></div>
      <p class="sy-tool-desc"></p>
      <div class="sy-inspector" aria-live="polite"></div>
      <p class="sy-feedback" role="status"></p>
      <p class="sy-attribution"></p>
    </section>`;

    root = main.querySelector('.sy');
    const q = (s) => root.querySelector(s);
    header = q('.sy-score');
    clock = q('.sy-clock');
    beatWrap = q('.sy-beat');
    beatBar = q('.sy-beat span');
    helpToggleBtn = q('.sy-help-btn');
    helpBoxEl = q('.sy-help-box');
    viewBtn = q('.sy-view-btn');
    skinBtn = q('.sy-skin-btn');
    dailyEl = q('.sy-daily');
    routeCheckEl = q('.sy-route-check');
    queueEl = q('.sy-queue');
    dispatchBtn = q('.sy-dispatch');
    testBtn = q('.sy-test');
    undoBtn = q('.sy-undo');
    resetBtn = q('.sy-reset');
    resetMenu = q('.sy-reset-menu');
    speedBtn = q('.sy-speed');
    recapEl = q('.sy-recap');
    testEl = q('.sy-test-bar');
    entryRow = q('.sy-entries');
    boardEl = q('.sy-board');
    layer3d = q('.sy-3d');
    canvas = q('.sy-canvas');
    gridEl = q('.sy-grid');
    trainLayer = q('.sy-trains');
    ghostLayer = q('.sy-ghosts');
    popEl = q('.sy-pop');
    depotRow = q('.sy-depots');
    paletteEl = q('.sy-palette');
    toolDescEl = q('.sy-tool-desc');
    inspectorEl = q('.sy-inspector');
    feedbackEl = q('.sy-feedback');
    attrEl = q('.sy-attribution');

    helpToggleBtn.onclick = () => {
      const open = helpBoxEl.hidden;
      helpBoxEl.hidden = !open;
      helpToggleBtn.setAttribute('aria-expanded', String(open));
    };
    viewBtn.onclick = () => {
      want3d = !want3d;
      store.set('sy.view', want3d ? '3d' : '2d');
      if (want3d) build3d(); else drop3d();
      applyViewMode();
    };
    skinBtn.onclick = () => setSkin(skin === 'locos' ? 'tokens' : 'locos');

    dispatchBtn.onclick = () => { stopGhost(); testEl.hidden = true; act('dispatch'); sfx('whoosh'); };
    testBtn.onclick = runTest;
    undoBtn.onclick = () => { act('undo'); sfx('flip'); };
    resetBtn.onclick = openResetMenu;
    speedBtn.onclick = () => act('set_speed', { fast: !state?.switchyard?.fast });

    cells = [];
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sy-cell';
        btn.dataset.x = x;
        btn.dataset.y = y;
        // pointer taps are handled on the board (so a drag can paint); this is the keyboard / assistive path
        btn.onclick = (e) => { if (e.detail === 0) onCellClick(x, y); };
        gridEl.append(btn);
        cells.push(btn);
      }
    }
    boardEl.addEventListener('pointerdown', onPointerDown);
    boardEl.addEventListener('pointermove', onPointerMove);
    boardEl.addEventListener('pointerup', onPointerUp);
    boardEl.addEventListener('pointercancel', onPointerUp);

    TOOL_META.forEach((meta, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sy-tool';
      btn.dataset.tool = meta.id;
      btn.title = `${meta.label} (${i + 1})`;
      btn.innerHTML = `<span>${meta.icon}</span><strong>${meta.label}</strong>` +
        (meta.id !== 'select' && meta.id !== 'erase' ? '<small>0</small>' : '');
      btn.onclick = () => pickTool(meta.id);
      paletteEl.append(btn);
    });

    lastSeq = 0;
    drawKey = inspKey = entriesKey = recapKey = popKey = '';
    depotsBuilt = false;
    selected = null;
    trainEls.clear();
    ghostEls.clear();
    flashes.clear();
    seenTrains = new Set();
    heldSeen = new Set();
    lastWaveNo = 0;
    gl3Failed = !window.Switchyard3D;
    setSkin(skin);
    applyViewMode();
    if (want3d) build3d();
    resizeObs = new ResizeObserver(() => {
      drawKey = '';
      drawTracks();
      render3d(false);
      renderPopover();
    });
    resizeObs.observe(gridEl);
    keyFn = onKey;
    document.addEventListener('keydown', keyFn);
    timer = setInterval(tick, 50);
  }

  function render(view, ctx) {
    const board = view.switchyard;
    if (!board.cells || !('events' in board)) {
      if (feedbackEl) {
        feedbackEl.className = 'sy-feedback sy-wrong';
        feedbackEl.textContent = 'Restart the dev server to load the updated Switchyard rules.';
      }
      return;
    }
    const prev = state?.switchyard;
    const sameBeat = prev?.wave === board.wave && prev?.beat === board.beat && prev?.stage === board.stage;
    if (view !== state && (!sameBeat || view.paused !== state?.paused || prev?.fast !== board.fast)) {
      deadline = performance.now() + board.timeLeft * 1000;
    }
    const motion = typeof motionOK === 'function' ? motionOK() : !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = motion && state?.phase === 'playing' && !view.paused && !state.paused && board.stage === 'running';

    if (!prev) lastSeq = Math.max(0, ...(board.events || []).map((e) => e.seq));
    state = view;
    context = ctx;
    if (!prev) lastWaveNo = board.wave;

    const pips = [0, 1, 2].map((i) => `<i class="sy-pip${i < board.strikes ? ' on' : ''}"></i>`).join('');
    const strikesEl = `<span class="sy-strikes" title="${board.strikes} of 3 strikes" aria-label="${board.strikes} of 3 strikes">${pips}</span>`;
    const pace = board.relaxed ? '<span class="sy-pace" title="Relaxed pace">🐢</span>' : '';
    if (board.sandbox) {
      header.innerHTML = `<span class="sy-rush-tag sy-practice-tag">🧪 Practice</span> Wave ${board.wave} · ${board.delivered} delivered · ${board.strikes} misses ${pace}`;
    } else if (board.rush) {
      header.innerHTML = `<span class="sy-rush-tag">${board.daily ? '📅 Daily' : '🚦'} ${board.rushWave ? 'Rush' : 'Warm-up'}</span> Wave ${board.wave} · ${board.delivered} delivered ${strikesEl}${pace}` +
        (board.record ? `<small class="sy-record">🏆 Record ${board.record}</small>` : '');
    } else {
      header.innerHTML = `Wave ${board.wave}/${board.waves} · ${board.delivered}/${board.total} delivered ` +
        (board.goal ? `· Goal ${board.goal} · Streak ${board.streak}` : strikesEl) + pace;
    }

    const building = board.stage === 'build' && view.phase !== 'over';
    dispatchBtn.hidden = testBtn.hidden = !building;
    // always there while building (disabled when empty): appearing mid-stroke shifted the board under a drag
    undoBtn.hidden = !building;
    undoBtn.title = board.undo ? `Undo: ${board.undo} (Z)` : 'Nothing to undo';
    if (resetMenu.hidden) resetBtn.hidden = !building;
    if (!building) closeResetMenu();
    speedBtn.hidden = board.stage !== 'running' || view.phase === 'over';
    for (const b of [dispatchBtn, testBtn, undoBtn, resetBtn, speedBtn]) b.disabled = !board.canEdit;
    if (!board.undo) undoBtn.disabled = true;
    speedBtn.setAttribute('aria-pressed', String(!!board.fast));

    // Entry row: rebuilt only when the entries change
    const ek = JSON.stringify(board.entries);
    if (ek !== entriesKey) {
      entriesKey = ek;
      entryRow.innerHTML = '';
      for (let x = 0; x < board.cols; x++) {
        const slot = document.createElement('span');
        const idx = board.entries.findIndex(([ex]) => ex === x);
        if (idx !== -1) {
          slot.dataset.entry = idx;
          const tag = document.createElement('span');
          tag.className = 'sy-entry-tag';
          tag.textContent = board.entries.length > 1 ? `▼ ${'ABCD'[idx]}` : '▼ Entry';
          slot.append(tag);
        }
        entryRow.append(slot);
      }
    }

    // Depot row: built once, so a hit pulse isn't wiped by the next beat (#1375)
    if (!depotsBuilt) {
      depotsBuilt = true;
      depotRow.innerHTML = '';
      for (let x = 0; x < board.cols; x++) {
        const slot = document.createElement('span');
        slot.dataset.depotCol = x;
        const dp = board.depots.find((d) => d.col === x);
        if (dp) {
          const tok = token(dp.depot);
          tok.classList.add('sy-depot-tag');
          tok.dataset.depot = dp.depot;
          slot.append(tok);
        }
        depotRow.append(slot);
      }
    }

    const map = cellMap(board);
    warnCells = predictTrouble(board, map);
    tick();
    renderQueue(board);
    renderRouteCheck(board);
    renderCells(board);
    drawTracks();
    if (!view3d) renderTrains(board, animate);
    render3d(animate);
    renderPalette(board);
    renderInspector();
    renderPopover();
    renderRecap(board);
    renderDaily(board);

    const edit = board.lastEdit ? `${board.lastEdit.name} ${board.lastEdit.text}.` : '';
    attrEl.textContent = edit;

    if (board.rockfall && board.stage === 'build') {
      cells.find((c) => Number(c.dataset.x) === board.rockfall[0] && Number(c.dataset.y) === board.rockfall[1])?.classList.add('sy-rockfall');
    }

    // test run: a new one plays; an edit (test gone) or dispatch hides it
    if (board.test && board.test.seq !== ghost?.test?.seq) showTest(board.test);
    else if (!board.test && ghost?.kind === 'test') { stopGhost(); testEl.hidden = true; }
    else if (!board.test && !ghost) testEl.hidden = true;

    sounds(board, prev);
    handleEvents(board, !!prev);
    renderCrashButton(board);
  }

  return {
    mount,
    render,
    unmount() {
      clearInterval(timer);
      resizeObs?.disconnect();
      if (keyFn) document.removeEventListener('keydown', keyFn);
      keyFn = null;
      stopGhost();
      drop3d();
      trainEls.clear();
      state = null;
    },
    turnText: (s) => s.phase === 'over'
      ? (s.switchyard.rush || s.switchyard.sandbox ? `Rush over · ${s.switchyard.delivered} trains` : s.switchyard.won ? 'Crew wins!' : 'Yard closed')
      : s.me.spectator ? 'Watching the yard'
        : s.switchyard.stage === 'build' ? 'Build your yard' : 'Yard running',
  };
})();
