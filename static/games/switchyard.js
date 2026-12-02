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
  const OPPOSITE = { N: 'S', E: 'W', S: 'N', W: 'E' };
  const TOOL_META = [
    { id: 'select', icon: '👆', label: 'Inspect', desc: 'Tap any placed tile to edit its direction/filters, or flip a Switch.' },
    { id: 'track', icon: '🛤️', label: 'Track', desc: 'Tap a cell to place a rail pointing one way. Tap again to rotate.' },
    { id: 'sorter', icon: '🔀', label: 'Sorter', desc: 'Sends chosen shapes (●◆▲■) onto Branch; all other shapes go Main.' },
    { id: 'splitter', icon: '⚖️', label: 'Splitter', desc: 'Alternates trains 1-by-1 between Main and Branch.' },
    { id: 'switch', icon: '🎛️', label: 'Switch', desc: 'Manual junction. Tap it anytime (even mid-wave!) to flip.' },
    { id: 'bridge', icon: '🌉', label: 'Bridge', desc: 'Lets N/S and E/W tracks cross over each other without crashing.' },
    { id: 'signal', icon: '🚦', label: 'Signal', desc: 'Holds a train 1 beat if the next tile is busy to prevent crashes.' },
    { id: 'erase', icon: '🧹', label: 'Erase', desc: 'Tap a tile to remove it and refund its part to your budget.' },
  ];

  let root, header, clock, beatBar, queueEl, dispatchBtn, resetBtn, speedBtn, routeCheckEl, helpToggleBtn, helpBoxEl;
  let entryRow, gridEl, canvas, depotRow, paletteEl, toolDescEl, inspectorEl, feedbackEl, attrEl;
  let cells = [], trainLayer, trainEls = new Map();
  let state, context, timer, deadline = 0, lastFeedbackId, resizeObs;
  let activeTool = 'track';
  let selected = null; // { x, y }
  let drawKey = '';

  function token(target) {
    const [symbol, name, color] = DEPOTS[target];
    const el = document.createElement('span');
    el.className = 'sy-token';
    el.style.setProperty('--depot', color);
    el.textContent = symbol;
    el.title = name;
    el.setAttribute('aria-label', name);
    return el;
  }

  function cellMap(board) {
    const map = new Map();
    for (const c of board.cells) map.set(`${c.x},${c.y}`, c);
    return map;
  }

  function act(type, payload = {}) {
    if (!context || !state) return;
    context.quiet(context.act(type, { ...payload, gameNo: state.gameNo }));
  }

  function nextDir(d) {
    return DIRS[(DIRS.indexOf(d) + 1) % 4];
  }

  function nextBranchDir(dir, current) {
    const options = DIRS.filter((d) => d !== dir);
    const idx = options.indexOf(current);
    return options[(idx + 1) % options.length];
  }

  function onCellClick(x, y) {
    if (!state) return;
    const board = state.switchyard;
    if (!board.canEdit) return;
    const map = cellMap(board);
    const tile = map.get(`${x},${y}`);

    if (activeTool === 'erase') {
      if (tile && tile.kind !== 'rock') {
        act('remove_tile', { x, y });
        if (selected && selected.x === x && selected.y === y) selected = null;
      }
      return;
    }

    if (activeTool === 'select') {
      if (tile && tile.kind === 'switch' && board.stage === 'running') {
        act('toggle_switch', { x, y });
      }
      selected = tile && tile.kind !== 'rock' ? { x, y } : null;
      renderInspector();
      highlightSelected();
      return;
    }

    if (tile && tile.kind === 'rock') return;

    if (tile && tile.kind === activeTool) {
      if (tile.kind === 'switch' && board.stage === 'running') {
        act('toggle_switch', { x, y });
      } else {
        act('place_tile', { x, y, kind: activeTool });
      }
      selected = { x, y };
      renderInspector();
      highlightSelected();
      return;
    }

    if ((board.inventory[activeTool] ?? 0) <= 0) {
      // No parts left for this tool; select existing tile instead if present.
      if (tile && tile.kind !== 'rock') {
        selected = { x, y };
        renderInspector();
        highlightSelected();
      }
      return;
    }

    const defaultDir = y === 4 && x !== 0 && x !== 1 && x !== 3 && x !== 4 ? 'E' : 'S';
    act('place_tile', { x, y, kind: activeTool, dir: tile?.dir || defaultDir });
    selected = { x, y };
    renderInspector();
    highlightSelected();
  }

  function highlightSelected() {
    for (const btn of cells) {
      const x = Number(btn.dataset.x), y = Number(btn.dataset.y);
      btn.classList.toggle('sy-selected', !!selected && selected.x === x && selected.y === y);
    }
  }

  function tick() {
    if (!state) return;
    const board = state.switchyard;
    if (state.phase === 'over') {
      clock.textContent = board.rush ? `Rush hour over · ${board.delivered} trains` : board.won ? 'Yard complete' : 'Yard shut down';
      beatBar.style.transform = 'scaleX(0)';
      return;
    }
    if (board.stage === 'build') {
      clock.textContent = board.rush && board.rushWave ? `Rush wave ${board.wave} · build, then dispatch` : 'Build phase · Program your yard';
      beatBar.style.transform = 'scaleX(1)';
      return;
    }
    const left = state.paused ? board.timeLeft : Math.max(0, (deadline - performance.now()) / 1000);
    const label = state.paused ? `Paused · ${Math.ceil(left)}s` : `Running${board.fast ? ' 2×' : ''} · ${Math.ceil(left)}s`;
    if (clock.textContent !== label) clock.textContent = label;
    beatBar.style.transform = `scaleX(${Math.min(1, left / Math.max(0.1, board.beatLength))})`;
  }

  function drawTracks() {
    if (!state || !canvas) return;
    const board = state.switchyard;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const key = JSON.stringify([w, h, devicePixelRatio, board.cells, board.entries, board.stage]);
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

    // Draw directional arrowheads on each rail segment
    function drawArrowHead(x1, y1, x2, y2, color) {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const sz = 5;
      ctx.beginPath();
      ctx.moveTo(mx + Math.cos(ang) * sz, my + Math.sin(ang) * sz);
      ctx.lineTo(mx + Math.cos(ang + 2.4) * sz, my + Math.sin(ang + 2.4) * sz);
      ctx.lineTo(mx + Math.cos(ang - 2.4) * sz, my + Math.sin(ang - 2.4) * sz);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    // Entry arrows into row 0
    for (const [ex, ey] of board.entries) {
      const [cx, cy] = center(ex, ey);
      drawSegment(cx, 0, cx, cy, '#97f9df', 4, false);
    }

    // Depot stubs from row 4
    for (const d of board.depots) {
      const tile = map.get(`${d.col},4`);
      if (tile && tile.kind !== 'rock') {
        const [cx, cy] = center(d.col, 4);
        drawSegment(cx, cy, cx, h, DEPOTS[d.depot][2], 3, true);
      }
    }

    for (const tile of board.cells) {
      if (tile.kind === 'rock') continue;
      const [cx, cy] = center(tile.x, tile.y);

      if (tile.kind === 'bridge') {
        drawSegment(cx, cy - ch * 0.48, cx, cy + ch * 0.48, '#55737d', 10);
        drawSegment(cx, cy - ch * 0.48, cx, cy + ch * 0.48, '#b9d4db', 3);
        drawSegment(cx - cw * 0.48, cy, cx + cw * 0.48, cy, '#3a525b', 10);
        drawSegment(cx - cw * 0.48, cy, cx + cw * 0.48, cy, '#eef6f8', 3);
        continue;
      }

      const dirs = [];
      if (tile.dir) dirs.push({ d: tile.dir, active: tile.state !== 1, branch: false });
      if (tile.branch) dirs.push({ d: tile.branch, active: tile.state === 1 || tile.kind === 'sorter' || tile.kind === 'splitter', branch: true });

      for (const { d, active, branch } of dirs) {
        const [dx, dy] = DELTA[d];
        const ex = cx + dx * cw * 0.48, ey = cy + dy * ch * 0.48;
        const nx = tile.x + dx, ny = tile.y + dy;
        const inBounds = nx >= 0 && nx < board.cols && ny >= 0 && ny < board.rows;
        const destTile = inBounds ? map.get(`${nx},${ny}`) : null;
        const isDepotExit = ny === board.rows && d === 'S' && board.depots.some((dp) => dp.col === nx);
        const deadEnd = (!inBounds && !isDepotExit) || (inBounds && (!destTile || destTile.kind === 'rock'));

        drawSegment(cx, cy, ex, ey, '#354e57', 10);
        const railColor = deadEnd ? '#ffae74' : active ? '#eef6f8' : '#738e96';
        drawSegment(cx, cy, ex, ey, railColor, active ? 3.5 : 2, branch && tile.kind === 'sorter');
        drawArrowHead(cx, cy, ex, ey, railColor);
      }
    }
  }

  function simulateRoutes(board, map) {
    // Trace each shape (0..3) from each entry to see if a static/auto path reaches its matching depot.
    const status = [false, false, false, false];
    for (let target = 0; target < 4; target++) {
      let allEntriesOk = true;
      for (const [ex, ey] of board.entries) {
        let x = ex, y = ey, from = 'N', steps = 0, ok = false;
        const seen = new Set();
        while (steps++ < 30) {
          const stateKey = `${x},${y},${from}`;
          if (seen.has(stateKey)) break;
          seen.add(stateKey);
          const tile = map.get(`${x},${y}`);
          if (!tile || tile.kind === 'rock') break;
          let out = tile.dir;
          if (tile.kind === 'bridge') out = OPPOSITE[from];
          else if (tile.kind === 'sorter') out = (tile.shapes || []).includes(target) ? tile.branch : tile.dir;
          else if (tile.kind === 'switch') out = tile.state === 1 ? tile.branch : tile.dir;
          else if (tile.kind === 'splitter') out = tile.dir;
          const [dx, dy] = DELTA[out];
          const nx = x + dx, ny = y + dy;
          if (ny === board.rows && out === 'S') {
            const dp = board.depots.find((d) => d.col === nx);
            ok = !!dp && dp.depot === target;
            break;
          }
          if (nx < 0 || nx >= board.cols || ny < 0 || ny >= board.rows) break;
          x = nx; y = ny; from = OPPOSITE[out];
        }
        if (!ok) { allEntriesOk = false; break; }
      }
      status[target] = allEntriesOk;
    }
    return status;
  }

  function renderRouteCheck(board) {
    if (!routeCheckEl) return;
    const map = cellMap(board);
    const status = simulateRoutes(board, map);
    routeCheckEl.innerHTML = '<span class="sy-rc-label">Auto-routes:</span>' +
      DEPOTS.map(([sym, name, color], i) => {
        const ok = status[i];
        return `<span class="sy-rc-pill ${ok ? 'sy-rc-ok' : 'sy-rc-miss'}" style="--depot:${color}" title="${name}: ${ok ? 'Connected' : 'Not connected'}">${sym} ${ok ? '✓' : '✗'}</span>`;
      }).join('');
  }

  function renderCells(board) {
    const map = cellMap(board);
    for (const btn of cells) {
      const x = Number(btn.dataset.x), y = Number(btn.dataset.y);
      const tile = map.get(`${x},${y}`);
      btn.className = 'sy-cell';
      if (selected && selected.x === x && selected.y === y) btn.classList.add('sy-selected');
      if (!tile) {
        btn.innerHTML = '';
        btn.setAttribute('aria-label', `Empty tile ${x + 1}, ${y + 1}`);
        continue;
      }
      btn.classList.add(`sy-tile-${tile.kind}`);
      if (tile.kind === 'rock') {
        btn.innerHTML = '<span class="sy-rock-icon">🪨</span>';
        btn.setAttribute('aria-label', `Obstacle at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'track') {
        btn.innerHTML = `<span class="sy-dir">${ARROW[tile.dir]}</span>`;
        btn.setAttribute('aria-label', `Track pointing ${tile.dir} at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'bridge') {
        btn.innerHTML = '<span class="sy-badge">🌉</span>';
        btn.setAttribute('aria-label', `Overpass bridge at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'signal') {
        btn.innerHTML = `<span class="sy-badge">🚦</span><small>${ARROW[tile.dir]}</small>`;
        btn.setAttribute('aria-label', `Signal pointing ${tile.dir} at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'splitter') {
        const activeDir = tile.state === 1 ? tile.branch : tile.dir;
        btn.innerHTML = `<span class="sy-badge">⚖️</span><small>${ARROW[tile.dir]}/${ARROW[tile.branch]} (${ARROW[activeDir]})</small>`;
        btn.setAttribute('aria-label', `Splitter ${tile.dir}/${tile.branch} at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'switch') {
        const activeDir = tile.state === 1 ? tile.branch : tile.dir;
        btn.innerHTML = `<span class="sy-badge">🎛️</span><small class="sy-sw-dir">${ARROW[activeDir]}</small>`;
        btn.setAttribute('aria-label', `Manual switch set to ${activeDir} at ${x + 1}, ${y + 1}`);
      } else if (tile.kind === 'sorter') {
        const badges = (tile.shapes || []).map((s) => `<span style="color:${DEPOTS[s][2]}">${DEPOTS[s][0]}</span>`).join('') || '∅';
        btn.innerHTML = `<span class="sy-sorter-shapes">${badges}</span><small>${ARROW[tile.branch]} · ${ARROW[tile.dir]}</small>`;
        btn.setAttribute('aria-label', `Sorter at ${x + 1}, ${y + 1}`);
      }
    }
  }

  function renderTrains(board, animate) {
    const active = new Set();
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
      el.style.left = `${((t.x + 0.5) / board.cols) * 100}%`;
      el.style.top = `${((t.y + 0.5) / board.rows) * 100}%`;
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
        countEl.textContent = String(left);
        btn.classList.toggle('sy-empty-tool', left <= 0);
      }
    }
    const meta = TOOL_META.find((t) => t.id === activeTool);
    if (toolDescEl && meta) toolDescEl.textContent = `${meta.icon} ${meta.label}: ${meta.desc}`;
  }

  function renderInspector() {
    if (!state) return;
    const board = state.switchyard;
    if (!selected) {
      inspectorEl.innerHTML = '<span class="sy-hint">Tap a cell to place the selected tool, or tap an existing tile to rotate/configure it.</span>';
      return;
    }
    const map = cellMap(board);
    const tile = map.get(`${selected.x},${selected.y}`);
    if (!tile || tile.kind === 'rock') {
      selected = null;
      inspectorEl.innerHTML = '<span class="sy-hint">Tap a cell to place the selected tool, or tap an existing tile to rotate/configure it.</span>';
      return;
    }

    const { x, y } = selected;
    const wrap = document.createElement('div');
    wrap.className = 'sy-insp-row';

    const title = document.createElement('strong');
    title.textContent = `${tile.kind[0].toUpperCase() + tile.kind.slice(1)} (${x + 1},${y + 1})`;
    wrap.append(title);

    if (tile.kind !== 'bridge') {
      const rotBtn = document.createElement('button');
      rotBtn.type = 'button';
      rotBtn.textContent = `↻ Main ${ARROW[tile.dir]}`;
      rotBtn.disabled = !board.canEdit;
      rotBtn.onclick = () => act('configure_tile', { x, y, dir: nextDir(tile.dir) });
      wrap.append(rotBtn);
    }

    if (tile.kind === 'sorter' || tile.kind === 'splitter' || tile.kind === 'switch') {
      const brBtn = document.createElement('button');
      brBtn.type = 'button';
      brBtn.textContent = `↱ Branch ${ARROW[tile.branch]}`;
      brBtn.disabled = !board.canEdit;
      brBtn.onclick = () => act('configure_tile', { x, y, branch: nextBranchDir(tile.dir, tile.branch) });
      wrap.append(brBtn);
    }

    if (tile.kind === 'switch') {
      const flipBtn = document.createElement('button');
      flipBtn.type = 'button';
      flipBtn.textContent = `⚡ Flip (${ARROW[tile.state === 1 ? tile.branch : tile.dir]})`;
      flipBtn.disabled = !board.canEdit;
      flipBtn.onclick = () => act('toggle_switch', { x, y });
      wrap.append(flipBtn);
    }

    if (tile.kind === 'sorter') {
      const chips = document.createElement('span');
      chips.className = 'sy-shape-chips';
      DEPOTS.forEach(([sym, name, color], idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'sy-chip';
        chip.textContent = sym;
        chip.title = `Branch ${name}`;
        chip.style.setProperty('--depot', color);
        const on = (tile.shapes || []).includes(idx);
        chip.setAttribute('aria-pressed', String(on));
        chip.disabled = !board.canEdit;
        chip.onclick = () => {
          const cur = new Set(tile.shapes || []);
          if (cur.has(idx)) cur.delete(idx);
          else cur.add(idx);
          act('configure_tile', { x, y, shapes: [...cur] });
        };
        chips.append(chip);
      });
      wrap.append(chips);
    }

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'sy-del-btn';
    delBtn.textContent = '🗑 Remove';
    delBtn.disabled = !board.canEdit;
    delBtn.onclick = () => {
      act('remove_tile', { x, y });
      selected = null;
      renderInspector();
    };
    wrap.append(delBtn);

    inspectorEl.replaceChildren(wrap);
  }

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
    for (const item of board.upcoming) {
      const wrap = document.createElement('span');
      wrap.className = 'sy-q-item';
      if (multiEntry) {
        const tag = document.createElement('small');
        tag.textContent = 'ABCD'[item.entry];
        wrap.append(tag);
      }
      wrap.append(token(item.target));
      queueEl.append(wrap);
    }
    if (board.upcomingCount > board.upcoming.length) {
      const more = document.createElement('small');
      more.className = 'sy-q-more';
      more.textContent = `+${board.upcomingCount - board.upcoming.length}`;
      queueEl.append(more);
    }
  }

  function mount(main) {
    main.innerHTML = `<section class="sy">
      <div class="sy-header"><strong class="sy-score"></strong><span class="sy-clock"></span></div>
      <div class="sy-beat" aria-hidden="true"><span></span></div>
      <div class="sy-guide">
        <span class="sy-guide-goal">🎯 Connect <strong>▼ Entry</strong> to matching <strong>● ◆ ▲ ■</strong> depots below, then press <strong>▶ Dispatch</strong>.</span>
        <button type="button" class="sy-help-btn" aria-expanded="false">? Guide</button>
      </div>
      <div class="sy-help-box" hidden>
        <p><strong>How to play:</strong></p>
        <ul>
          <li><strong>1. Build:</strong> Pick a tool below and tap grid cells to lay rails. Tap an existing tile to rotate it, or use <strong>👆 Inspect</strong> to set <strong>🔀 Sorter</strong> shape filters.</li>
          <li><strong>2. Watch Route Check:</strong> The <code>Auto-routes</code> bar turns <strong>✓</strong> when a shape has a working path from Entry to its matching Depot.</li>
          <li><strong>3. Dispatch:</strong> Press <strong>▶ Dispatch Wave</strong> to launch trains. Use <strong>🎛️ Switch</strong> for manual overrides, <strong>🌉 Bridge</strong> to cross lines, and <strong>🚦 Signal</strong> to prevent crashes.</li>
        </ul>
      </div>
      <div class="sy-top-bar">
        <div class="sy-queue" aria-label="Upcoming trains"></div>
        <div class="sy-run-controls">
          <button type="button" class="sy-dispatch">▶ Dispatch Wave</button>
          <button type="button" class="sy-reset">↺ Reset</button>
          <button type="button" class="sy-speed" aria-pressed="false">2× Speed</button>
        </div>
      </div>
      <div class="sy-route-check" aria-live="polite"></div>
      <div class="sy-yard-wrap">
        <div class="sy-entries" aria-hidden="true"></div>
        <div class="sy-board" role="group" aria-label="5 by 5 rail yard">
          <canvas class="sy-canvas" aria-hidden="true"></canvas>
          <div class="sy-grid"></div>
          <div class="sy-trains" aria-hidden="true"></div>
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
    header = root.querySelector('.sy-score');
    clock = root.querySelector('.sy-clock');
    beatBar = root.querySelector('.sy-beat span');
    helpToggleBtn = root.querySelector('.sy-help-btn');
    helpBoxEl = root.querySelector('.sy-help-box');
    routeCheckEl = root.querySelector('.sy-route-check');
    queueEl = root.querySelector('.sy-queue');
    dispatchBtn = root.querySelector('.sy-dispatch');
    resetBtn = root.querySelector('.sy-reset');
    speedBtn = root.querySelector('.sy-speed');
    entryRow = root.querySelector('.sy-entries');
    canvas = root.querySelector('.sy-canvas');
    gridEl = root.querySelector('.sy-grid');
    trainLayer = root.querySelector('.sy-trains');
    depotRow = root.querySelector('.sy-depots');
    paletteEl = root.querySelector('.sy-palette');
    toolDescEl = root.querySelector('.sy-tool-desc');
    inspectorEl = root.querySelector('.sy-inspector');
    feedbackEl = root.querySelector('.sy-feedback');
    attrEl = root.querySelector('.sy-attribution');

    helpToggleBtn.onclick = () => {
      const open = helpBoxEl.hidden;
      helpBoxEl.hidden = !open;
      helpToggleBtn.setAttribute('aria-expanded', String(open));
    };

    dispatchBtn.onclick = () => act('dispatch');
    resetBtn.onclick = () => act('reset_yard', { starter: state?.switchyard?.wave === 1 });
    speedBtn.onclick = () => act('set_speed', { fast: !state?.switchyard?.fast });

    cells = [];
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sy-cell';
        btn.dataset.x = x;
        btn.dataset.y = y;
        btn.onclick = () => onCellClick(x, y);
        gridEl.append(btn);
        cells.push(btn);
      }
    }

    for (const meta of TOOL_META) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sy-tool';
      btn.dataset.tool = meta.id;
      btn.innerHTML = `<span>${meta.icon}</span><strong>${meta.label}</strong>` +
        (meta.id !== 'select' && meta.id !== 'erase' ? '<small>0</small>' : '');
      btn.onclick = () => {
        activeTool = meta.id;
        if (state) renderPalette(state.switchyard);
      };
      paletteEl.append(btn);
    }

    lastFeedbackId = undefined;
    drawKey = '';
    selected = null;
    trainEls.clear();
    resizeObs = new ResizeObserver(() => {
      drawKey = '';
      drawTracks();
    });
    resizeObs.observe(gridEl);
    timer = setInterval(tick, 50);
  }

  function render(view, ctx) {
    const board = view.switchyard;
    if (!board.cells) {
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

    state = view;
    context = ctx;

    const pips = [0, 1, 2].map((i) => `<i class="sy-pip${i < board.strikes ? ' on' : ''}"></i>`).join('');
    const strikesEl = `<span class="sy-strikes" title="${board.strikes} of 3 strikes" aria-label="${board.strikes} of 3 strikes">${pips}</span>`;
    if (board.rush) {
      header.innerHTML = `<span class="sy-rush-tag">🚦 ${board.rushWave ? 'Rush' : 'Warm-up'}</span> Wave ${board.wave} · ${board.delivered} delivered ${strikesEl}` +
        (board.record ? `<small class="sy-record">🏆 Record ${board.record}</small>` : '');
    } else {
      header.innerHTML = `Wave ${board.wave}/${board.waves} · ${board.delivered}/${board.total} delivered ` +
        (board.goal ? `· Goal ${board.goal} · Streak ${board.streak}` : strikesEl);
    }

    dispatchBtn.hidden = board.stage !== 'build' || view.phase === 'over';
    resetBtn.hidden = board.stage !== 'build' || view.phase === 'over';
    speedBtn.hidden = board.stage !== 'running' || view.phase === 'over';
    dispatchBtn.disabled = !board.canEdit;
    resetBtn.disabled = !board.canEdit;
    speedBtn.disabled = !board.canEdit;
    speedBtn.setAttribute('aria-pressed', String(!!board.fast));

    // Entry row
    entryRow.innerHTML = '';
    for (let x = 0; x < board.cols; x++) {
      const slot = document.createElement('span');
      const idx = board.entries.findIndex(([ex]) => ex === x);
      if (idx !== -1) {
        slot.className = 'sy-entry-tag';
        slot.textContent = board.entries.length > 1 ? `▼ ${'ABCD'[idx]}` : '▼ Entry';
      }
      entryRow.append(slot);
    }

    // Depot row
    depotRow.innerHTML = '';
    for (let x = 0; x < board.cols; x++) {
      const slot = document.createElement('span');
      const dp = board.depots.find((d) => d.col === x);
      if (dp) {
        const tok = token(dp.depot);
        tok.classList.add('sy-depot-tag');
        tok.dataset.depot = dp.depot;
        slot.append(tok);
      }
      depotRow.append(slot);
    }

    tick();
    renderQueue(board);
    renderRouteCheck(board);
    renderCells(board);
    drawTracks();
    renderTrains(board, animate);
    renderPalette(board);
    renderInspector();

    attrEl.textContent = board.lastEdit ? `${board.lastEdit.name} ${board.lastEdit.text}.` : '';

    if (board.rockfall && board.stage === 'build') {
      cells.find((c) => Number(c.dataset.x) === board.rockfall[0] && Number(c.dataset.y) === board.rockfall[1])?.classList.add('sy-rockfall');
    }

    const fb = board.feedback;
    if (fb && fb.id !== lastFeedbackId) {
      const fresh = !!prev;
      lastFeedbackId = fb.id;
      if (fresh && fb.correct) {
        depotRow.querySelector(`[data-depot="${fb.depot}"]`)?.classList.add('sy-depot-hit');
      } else if (fresh && fb.x != null && fb.y != null && fb.y < board.rows) {
        cells.find((c) => Number(c.dataset.x) === fb.x && Number(c.dataset.y) === fb.y)?.classList.add('sy-crash');
      } else if (fresh && fb.depot != null) {
        depotRow.querySelector(`[data-depot="${fb.depot}"]`)?.classList.add('sy-depot-wrong');
      }
      feedbackEl.className = 'sy-feedback ' + (fb.correct ? 'sy-correct' : 'sy-wrong');
      if (fb.correct) {
        feedbackEl.textContent = `${DEPOTS[fb.target][0]} ${DEPOTS[fb.target][1]} delivered!`;
      } else if (fb.reason === 'wrong_depot') {
        feedbackEl.textContent = `${DEPOTS[fb.target][0]} ${DEPOTS[fb.target][1]} entered ${DEPOTS[fb.depot][0]} ${DEPOTS[fb.depot][1]}!`;
      } else if (fb.reason === 'collision') {
        feedbackEl.textContent = `Collision at (${fb.x + 1},${fb.y + 1})!`;
      } else if (fb.reason === 'rock') {
        feedbackEl.textContent = `Train hit an obstacle at (${fb.x + 1},${fb.y + 1})!`;
      } else {
        feedbackEl.textContent = `Train derailed near (${fb.x + 1},${fb.y + 1})!`;
      }
      if (prev) context.sfx?.(fb.correct ? 'good' : 'bad');
    }
  }

  return {
    mount,
    render,
    unmount() {
      clearInterval(timer);
      resizeObs?.disconnect();
      trainEls.clear();
      state = null;
    },
    turnText: (s) => s.phase === 'over'
      ? (s.switchyard.rush ? `Rush over · ${s.switchyard.delivered} trains` : s.switchyard.won ? 'Crew wins!' : 'Yard closed')
      : s.me.spectator ? 'Watching the yard'
        : s.switchyard.stage === 'build' ? 'Build your yard' : 'Yard running',
  };
})();
