UI.monopoly = (() => {
  let S, ctx, selected = 0, lastRoll = null, lastCardId = null, lastAuctionKey = null, hoverIdx = -1, celebratedOver = false, tokenPos = {}, prevMoney = {}, prevBuildings = {}, prevOwners = {}, timers = [], generations = {}, shownPos = {}, shownJail = {};
  let mode2d = false, orthographic = false, follow = true, gl = null, glLoading = false, glFailed = false, glSyncedOnce = false, cardTimer = 0, diceTimers = [], shortcutPending = false;
  let turnClock = 0;
  let previousEvents = null;
  const $ = (id) => document.getElementById(id);
  const special = { 0: '→', 2: '✉', 4: '$200', 7: '?', 10: '♜', 17: '✉', 20: '★', 22: '?', 30: '↘', 33: '✉', 36: '?', 38: '$100' };
  const colors = ['#eb2f2f', '#1592eb', '#eba60a', '#933ce6', '#12b568', '#eb3b8c'];
  const tokenIcons = ['🎩', '🏎', '⚓', '🐕', '🏆', '👑'];
  const tokenLabels = ['Top Hat', 'Roadster', 'Battleship', 'Scottie', 'Thimble', 'Crown'];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Synthesized tabletop acoustics via shared Snd engine (gracefully no-ops when muted)
  function playSfx(kind, pitchStep = 0) {
    if (!window.Snd?.play) return;
    if (kind === 'dice') {
      // Multi-bounce wooden tabletop clatter synced to the 3D throw, bounce & felt roll-over (#526)
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.45, vol: 0.85 });
        // Toss shake + first bounce
        K.burst(d, t, { f: 1450, f1: 760, q: 1.5, vol: 0.16, tau: 0.022 });
        K.burst(d, t + 0.36, { f: 1950, f1: 980, q: 1.8, vol: 0.26, tau: 0.024 });
        K.mode(d, t + 0.36, 440, 0.13, 0.048);
        K.burst(d, t + 0.41, { f: 2150, f1: 1050, q: 1.9, vol: 0.20, tau: 0.02 });
        // Second bounce & edge roll-over clicks on the felt
        K.burst(d, t + 0.60, { f: 2250, f1: 1120, q: 2.0, vol: 0.19, tau: 0.018 });
        K.mode(d, t + 0.60, 520, 0.1, 0.04);
        K.burst(d, t + 0.72, { f: 2400, f1: 1200, q: 2.2, vol: 0.13, tau: 0.014 });
        K.burst(d, t + 0.82, { f: 2000, f1: 1000, q: 2.0, vol: 0.09, tau: 0.012 });
      });
    } else if (kind === 'step') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.3, vol: 0.65 });
        const f = 360 + Math.min(10, pitchStep) * 32;
        K.mode(d, t, f, 0.13, 0.035);
        K.burst(d, t, { f: 1500, q: 2.2, vol: 0.08, tau: 0.012 });
      });
    } else if (kind === 'land') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.5, vol: 0.75 });
        K.mode(d, t, 523.25, 0.15, 0.12);
        K.mode(d, t + 0.04, 659.25, 0.12, 0.14);
      });
    } else if (kind === 'cash_in') {
      // Classic cash register "ka-ching!" + bright metallic coin chime (#521)
      Snd.play((t, K) => {
        const vol = pitchStep ? 0.62 : 0.92;
        const d = K.at({ room: 'room', send: 0.55, vol });
        // Crisp drawer latch click + mechanical slide ("ka-")
        K.burst(d, t, { type: 'bandpass', f: 1600, f1: 3200, q: 1.3, vol: 0.22, tau: 0.022 });
        K.mode(d, t, 260, 0.14, 0.032, { f1: 190 });
        K.burst(d, t + 0.045, { type: 'highpass', f: 2800, q: 0.9, vol: 0.14, tau: 0.02 });
        // Sparkling brass register bell + coin shimmer ("-ching!")
        const b = t + 0.085;
        K.mode(d, b, 2093.0, 0.19, 0.26);
        K.mode(d, b, 2637.0, 0.15, 0.24);
        K.mode(d, b + 0.005, 4186.0, 0.12, 0.2);
        K.mode(d, b + 0.01, 5274.0, 0.08, 0.16);
        // Trailing coin clinks
        K.mode(d, b + 0.075, 3520.0, 0.09, 0.075);
        K.mode(d, b + 0.075, 4980.0, 0.06, 0.06);
        K.mode(d, b + 0.135, 3951.0, 0.08, 0.09);
      });
    } else if (kind === 'cash_out') {
      // Crisp paper bill snap + metallic coins dropping onto the table (#521)
      Snd.play((t, K) => {
        const vol = pitchStep ? 0.56 : 0.84;
        const d = K.at({ room: 'room', send: 0.42, vol });
        // Crisp bank-note rustle / snap
        K.burst(d, t, { type: 'bandpass', f: 2400, f1: 4200, q: 1.1, vol: 0.2, dur: 0.065, tau: 0.018 });
        K.burst(d, t + 0.06, { type: 'bandpass', f: 2100, f1: 3600, q: 1.2, vol: 0.15, dur: 0.05, tau: 0.016 });
        // Descending metallic coin clinks
        K.mode(d, t + 0.095, 2240, 0.13, 0.065);
        K.mode(d, t + 0.095, 3360, 0.08, 0.05);
        K.mode(d, t + 0.155, 1780, 0.12, 0.075);
        K.mode(d, t + 0.155, 2670, 0.07, 0.055);
        K.mode(d, t + 0.215, 1480, 0.1, 0.09);
      });
    } else if (kind === 'card') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.5, vol: 0.78 });
        K.burst(d, t, { type: 'bandpass', f: 900, f1: 2800, q: 1.0, vol: 0.18, dur: 0.14, tau: 0.03 });
        K.mode(d, t + 0.12, 659.25, 0.13, 0.14);
        K.mode(d, t + 0.2, 987.77, 0.14, 0.22);
      });
    } else if (['jail', 'gavel', 'mortgage', 'doubles'].includes(kind)) {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.38, vol: 0.75 });
        if (kind === 'jail') { K.mode(d, t, 180, 0.2, 0.17); K.mode(d, t + 0.09, 135, 0.2, 0.2); }
        if (kind === 'gavel') { K.burst(d, t, { f: 950, q: 1.2, vol: 0.22, tau: 0.02 }); K.mode(d, t, 240, 0.2, 0.07); }
        if (kind === 'mortgage') { K.burst(d, t, { f: 1800, f1: 700, q: 1.2, vol: 0.15, tau: 0.04 }); K.mode(d, t + 0.04, 310, 0.12, 0.1); }
        if (kind === 'doubles') { K.mode(d, t, 660, 0.15, 0.12); K.mode(d, t + 0.1, 990, 0.15, 0.17); }
      });
    } else if (kind === 'build') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.45, vol: 0.8 });
        K.mode(d, t, 210, 0.18, 0.06);
        K.burst(d, t, { f: 1100, q: 1.5, vol: 0.18, tau: 0.02 });
        K.mode(d, t + 0.08, 440, 0.14, 0.14);
        K.mode(d, t + 0.14, 659.25, 0.14, 0.2);
      });
    }
  }

  // Authentic Monopoly proportions matching the 3D 12.2x12.2 board (corners 1.6, streets 1.0x1.6) (#527)
  const CORNER_PCT = (1.6 / 12.2) * 100;
  const STREET_PCT = (1.0 / 12.2) * 100;

  function tileRect2d(i) {
    let left, top, width, height, side;
    if (i === 0) {
      left = 100 - CORNER_PCT; top = 100 - CORNER_PCT; width = CORNER_PCT; height = CORNER_PCT; side = 'corner';
    } else if (i < 10) {
      left = CORNER_PCT + (9 - i) * STREET_PCT; top = 100 - CORNER_PCT; width = STREET_PCT; height = CORNER_PCT; side = 'bottom';
    } else if (i === 10) {
      left = 0; top = 100 - CORNER_PCT; width = CORNER_PCT; height = CORNER_PCT; side = 'corner';
    } else if (i < 20) {
      left = 0; top = CORNER_PCT + (19 - i) * STREET_PCT; width = CORNER_PCT; height = STREET_PCT; side = 'left';
    } else if (i === 20) {
      left = 0; top = 0; width = CORNER_PCT; height = CORNER_PCT; side = 'corner';
    } else if (i < 30) {
      left = CORNER_PCT + (i - 21) * STREET_PCT; top = 0; width = STREET_PCT; height = CORNER_PCT; side = 'top';
    } else if (i === 30) {
      left = 100 - CORNER_PCT; top = 0; width = CORNER_PCT; height = CORNER_PCT; side = 'corner';
    } else {
      left = 100 - CORNER_PCT; top = CORNER_PCT + (i - 31) * STREET_PCT; width = CORNER_PCT; height = STREET_PCT; side = 'right';
    }
    return { left, top, width, height, cx: left + width / 2, cy: top + height / 2, side };
  }

  // Board-print abbreviations so every Top 2D name fits whole words, never "TENNESS-EE" or "ST. CHARL…" (#542)
  const SHORT_NAMES = {
    'Mediterranean Avenue': 'Medit. Ave', 'Connecticut Avenue': 'Conn. Ave', 'North Carolina Avenue': 'N. Carolina',
    'Pennsylvania Avenue': 'Penn. Ave', 'Pennsylvania Railroad': 'Penn. R.R.', 'Community Chest': 'Comm. Chest',
    'Electric Company': 'Electric Co.', 'Marvin Gardens': 'Marvin Gdns', 'St. Charles Place': 'St. Charles',
    'St. James Place': 'St. James', 'Tennessee Avenue': 'Tenn. Ave', 'B. & O. Railroad': 'B.&O. R.R.',
  };
  function tileLabel(sp, i) {
    if (i === 0) return 'GO';
    if (i === 10) return 'JAIL';
    if (i === 20) return 'FREE PARKING';
    if (i === 30) return 'GO TO JAIL';
    return SHORT_NAMES[sp.name] || sp.name.replace(/\bAvenue\b/g, 'Ave').replace(/\bRailroad\b/g, 'R.R.').replace(/\bCompany\b/g, 'Co.').replace(/\bPlace\b/g, 'Pl.');
  }

  function spawnFloat(text, kind, xPct, yPct) {
    const layer = $('mpFloatLayer');
    if (!layer) return;
    const tag = document.createElement('div');
    tag.className = `mp-float ${kind || ''}`;
    tag.textContent = text;
    const clampedX = Math.max(10, Math.min(90, xPct));
    const clampedY = Math.max(12, Math.min(86, yPct));
    tag.style.left = `${clampedX}%`;
    tag.style.top = `${clampedY}%`;
    layer.append(tag);
    setTimeout(() => tag.remove(), 1750);
  }

  function floatAtPlayer(playerId, text, kind) {
    if (gl && !mode2d) {
      const p = gl.projectPlayer(playerId);
      spawnFloat(text, kind, p.x * 100, p.y * 100 - 4);
      return;
    }
    const pos = S?.monopoly?.players?.[playerId]?.position ?? 0;
    const r = tileRect2d(pos);
    spawnFloat(text, kind, r.cx, r.cy);
  }

  function floatAtTile(tileIdx, text, kind) {
    if (gl && !mode2d) {
      const p = gl.projectTile(tileIdx);
      spawnFloat(text, kind, p.x * 100, p.y * 100 - 5);
      return;
    }
    const r = tileRect2d(tileIdx);
    spawnFloat(text, kind, r.cx, r.cy);
  }

  function showCardBanner(card) {
    const el = $('mpCardPopup');
    if (!el || !card) return;
    clearTimeout(cardTimer);
    const isChance = card.deck === 'chance';
    el.className = `mp-card-popup ${isChance ? 'chance' : 'chest'} show`;
    el.innerHTML = `<div class="mp-card-kicker">${isChance ? '?  CHANCE' : '✉  COMMUNITY CHEST'}</div><div class="mp-card-text">${esc(card.text)}</div><small>Tap to dismiss</small>`;
    el.hidden = false;
    el.onclick = () => { el.classList.remove('show'); el.hidden = true; };
    cardTimer = setTimeout(() => { el.classList.remove('show'); setTimeout(() => { if (!el.classList.contains('show')) el.hidden = true; }, 260); }, 4200);
  }

  function mount(main, side) {
    cleanup3d();
    clearInterval(turnClock); turnClock = 0;
    previousEvents = null;
    timers.forEach(clearTimeout); timers = [];
    diceTimers.forEach(clearTimeout); diceTimers = [];
    clearTimeout(cardTimer); cardTimer = 0;
    lastRoll = null; lastCardId = null; lastAuctionKey = null; hoverIdx = -1; celebratedOver = false; tokenPos = {}; prevMoney = {}; prevBuildings = {}; prevOwners = {}; generations = {}; shownPos = {}; shownJail = {}; selected = 0;
    glFailed = false; glSyncedOnce = false; orthographic = false; follow = true; shortcutPending = false;
    // A saved choice wins; otherwise default to the readable Top 2D board (#540)
    let savedView = null;
    try { savedView = localStorage.getItem('monopoly.view'); } catch {}
    mode2d = savedView ? savedView === '2d' : true;

    main.innerHTML = `<div class="mp ${mode2d ? 'is-2d' : 'is-3d'}">
      <div class="mp-toolbar">
        <span id="mpTurnBadge" class="mp-turn-badge"></span>
        <div class="mp-heading-tools">
          <div id="mpDice" class="mp-dice" aria-label="Dice"></div>
          <button id="mpFocus" class="mp-view" type="button" title="Zoom close onto your token and current property" hidden>🎯 My Piece</button>
          <button id="mpFollow" class="mp-view is-on" type="button" aria-pressed="true" title="Automatically frame moves, buys, and auctions" hidden>🎥 Auto Cam</button>
          <button id="mpProjection" class="mp-view" type="button" aria-pressed="false" title="Distortion-free top-down 3D map (drag to pan)" hidden>⬇ Top-Down</button>
          <button id="mpResetCam" class="mp-view" type="button" title="Pull back to the full 3D board (Esc / 0)" hidden>🗺 Full Board</button>
          <button id="mpView" class="mp-view" type="button" aria-pressed="false">Top 2D</button>
        </div>
      </div>
      <div class="mp-stage-wrap">
        <div id="mp3d" class="mp-3d" ${mode2d ? 'hidden' : ''}>
          <div id="mpCamDock" class="mp-cam-dock" role="group" aria-label="Board camera controls">
            <button id="mpTurnLeft" type="button" title="Turn board 90° left (← / Q)" aria-label="Turn board 90 degrees left">↶</button>
            <button id="mpTurnRight" type="button" title="Turn board 90° right (→ / E)" aria-label="Turn board 90 degrees right">↷</button>
            <button id="mpZoomIn" type="button" title="Zoom in (+)" aria-label="Zoom in">＋</button>
            <button id="mpZoomOut" type="button" title="Zoom out (-)" aria-label="Zoom out">－</button>
          </div>
          <div id="mp3dHint" class="mp-3d-hint" aria-hidden="true">Drag to orbit · Scroll on space to zoom · Esc: Full Board</div>
        </div>
        <div class="mp-scene" id="mpScene" ${mode2d ? '' : 'hidden'}>
          <div class="mp-board" id="mpBoard">
            <div class="mp-center">
              <div class="mp-deck mp-deck-chance" aria-hidden="true"><span>?</span><small>CHANCE</small></div>
              <div class="mp-deck mp-deck-chest" aria-hidden="true"><span>✉</span><small>COMMUNITY<br>CHEST</small></div>
              <div class="mp-center-inner"><small>THE CLASSIC GAME OF</small><strong>MONOPOLY</strong><span>BUY · BUILD · WIN</span></div>
              <div id="mpFeltStatus" class="mp-felt-status" aria-hidden="true"></div>
              <button id="mpBoardDice" class="mp-board-dice" type="button" aria-label="Dice" disabled></button>
            </div>
            <div id="mpTiles"></div>
            <div id="mpTokens"></div>
          </div>
        </div>
        <div id="mpSpacePreview" class="mp-space-preview" aria-hidden="true" hidden></div>
        <div id="mpFloatLayer" class="mp-float-layer" aria-hidden="true"></div>
        <div id="mpCardPopup" class="mp-card-popup" role="status" aria-live="polite" hidden></div>
        <div id="mpHoldModal" class="mp-hold-modal" role="dialog" aria-label="Manage property" hidden></div>
        <div id="mpVictoryBanner" class="mp-victory-banner" role="status" aria-live="polite" hidden></div>
      </div>
      <div class="mp-controls"><p id="mpMessage" role="status" aria-live="polite"></p><div id="mpActions"></div></div>
    </div>`;

    window.removeEventListener('keydown', onKey);
    window.addEventListener('keydown', onKey);

    $('mpView').onclick = () => {
      mode2d = !mode2d;
      try { localStorage.setItem('monopoly.view', mode2d ? '2d' : '3d'); } catch {}
      previewSpace(-1);
      applyViewMode(true);
    };
    $('mpFocus').onclick = () => {
      if (!gl || !S?.monopoly) return;
      pauseFollow();
      orthographic = false;
      syncViewButtons();
      const targetId = S.monopoly.players[S.me?.id] ? S.me.id : S.turn;
      if (targetId) {
        const pos = S.monopoly.players[targetId]?.position;
        if (pos !== undefined) selected = pos;
        gl.setSelected(selected);
        gl.focusPlayer(targetId);
        if (S && ctx) render(S, ctx);
      }
    };
    $('mpFollow').onclick = () => {
      if (!gl) return;
      follow = !follow;
      if (follow && orthographic) { orthographic = false; gl.setOrthographic(false); }
      gl.setFollow(follow);
      syncViewButtons();
    };
    $('mpProjection').onclick = () => {
      if (!gl) return;
      pauseFollow();
      orthographic = !orthographic;
      gl.setOrthographic(orthographic);
      syncViewButtons();
      updateHintText();
    };
    $('mpResetCam').onclick = () => {
      if (!gl) return;
      pauseFollow();
      orthographic = false;
      gl.resetCamera();
      syncViewButtons();
      updateHintText();
    };
    $('mpTurnLeft').onclick = () => { gl?.rotateSide(-1); };
    $('mpTurnRight').onclick = () => { gl?.rotateSide(1); };
    $('mpZoomIn').onclick = () => { gl?.zoomBy(0.8); };
    $('mpZoomOut').onclick = () => { gl?.zoomBy(1.25); };
    $('mpBoardDice').onclick = () => {
      const stage = S?.monopoly?.stage;
      if (S?.phase !== 'playing' || S.paused || !ctx?.myTurn || ctx.readOnly || S.me?.spectator || shortcutPending) return;
      if (stage === 'roll' || stage === 'end') $('mpActions')?.querySelector(`[data-action="${stage}"]:not(:disabled)`)?.click();
    };

    side.innerHTML = `<div class="panel mp-panel">
      <div class="mp-panel-title">THE TABLE <span>✦</span></div>
      <div id="mpPlayers"></div>
      <div class="mp-panel-title">PROPERTY DETAILS <span>↗</span></div>
      <div id="mpGroupQuick" class="mp-group-quick" aria-label="Your complete colour sets"></div>
      <label class="mp-space-picker">Inspect a board space <select id="mpSpaceSelect"></select></label>
      <div id="mpProperty"></div>
      <div id="mpTrade"></div>
      <details class="mp-stats"><summary>📈 Game statistics</summary><div id="mpStats"></div></details>
      <p class="mp-note">Click any property or player card to zoom right in. Use ↶/↷ or ←/→ to turn any board side upright, scroll over a street to zoom in, or press Esc for the full board.</p>
    </div>`;
    $('mpSpaceSelect').onchange = (e) => {
      selected = Number(e.target.value);
      pauseFollow();
      if (gl && !mode2d) {
        gl.setSelected(selected);
        gl.focusTile(selected);
        orthographic = false;
        syncViewButtons();
        updateHintText();
      }
      render(S, ctx);
    };
  }

  function syncViewButtons() {
    const show3d = !mode2d && !!gl;
    const followBtn = $('mpFollow');
    if (followBtn) {
      followBtn.classList.toggle('is-on', follow);
      followBtn.setAttribute('aria-pressed', String(follow));
    }
    const projBtn = $('mpProjection');
    if (projBtn) {
      projBtn.classList.toggle('is-on', orthographic);
      projBtn.setAttribute('aria-pressed', String(orthographic));
      projBtn.textContent = orthographic ? 'Angled 3D' : '⬇ Top-Down';
    }
    const viewBtn = $('mpView');
    if (viewBtn) {
      viewBtn.hidden = glFailed;
      viewBtn.textContent = show3d ? 'Top 2D' : '3D view';
      viewBtn.setAttribute('aria-pressed', String(!show3d));
      viewBtn.classList.toggle('is-on', !show3d && mode2d);
    }
  }

  function updateHintText() {
    const el = $('mp3dHint');
    if (!el || !S?.monopoly) return;
    if (orthographic) {
      el.textContent = 'Drag to pan · ↶/↷ to turn 90° · Scroll to zoom · Esc: Full Board';
      return;
    }
    const active = ctx?.myTurn && S.phase === 'playing';
    const stage = S.monopoly.stage;
    const diceAction = active && !S.paused && !ctx?.readOnly && !S.me?.spectator && (stage === 'roll' ? 'Click dice to roll' : stage === 'end' ? 'Click dice to end turn' : '');
    el.textContent = `Drag to orbit · Scroll on space to zoom · ${diceAction || 'Esc: Full Board'}`;
  }

  function playerNamesMap(m) {
    const out = {};
    for (const id of m.seats) out[id] = player(id);
    return out;
  }

  function applyViewMode(syncNow = false) {
    const show3d = !mode2d && !!gl;
    const waiting3d = !mode2d && !glFailed && !gl;
    const root = $('mp3d')?.closest('.mp');
    if (root) {
      root.classList.toggle('is-3d', show3d || waiting3d);
      root.classList.toggle('is-2d', !(show3d || waiting3d));
    }
    const el3d = $('mp3d'), el2d = $('mpScene');
    const was3dHidden = el3d ? el3d.hidden : true;
    if (el3d) el3d.hidden = !(show3d || waiting3d);
    if (el2d) {
      el2d.hidden = show3d || waiting3d;
      el2d.classList.toggle('mp-flat', !show3d && !waiting3d && mode2d);
    }
    for (const id of ['mpFocus', 'mpFollow', 'mpProjection', 'mpResetCam']) {
      const btn = $(id);
      if (btn) btn.hidden = !show3d;
    }
    const dock = $('mpCamDock');
    if (dock) dock.hidden = !show3d;
    syncViewButtons();
    updateHintText();
    if (show3d && gl) {
      if (was3dHidden || syncNow) {
        gl.resize();
        requestAnimationFrame(() => gl?.resize());
      }
      if ((syncNow || !glSyncedOnce) && S?.monopoly) {
        gl.sync(S.monopoly, { initial: !glSyncedOnce, newRoll: false, selected, turnId: S.turn, names: playerNamesMap(S.monopoly) });
        glSyncedOnce = true;
      }
    } else if (!mode2d && !gl && !glLoading && !glFailed && S?.monopoly) {
      init3d(S.monopoly.spaces);
    }
  }

  function groupIndicesFor(index) {
    const m = S?.monopoly;
    if (!m) return [];
    const sp = m.spaces[index];
    if (!sp?.group) return [];
    return m.spaces.reduce((acc, s, i) => {
      if (s.group === sp.group && i !== index) acc.push(i);
      return acc;
    }, []);
  }

  function syncGroupHighlight() {
    const m = S?.monopoly;
    if (!m) return;
    let indices = [];
    if (hoverIdx >= 0) {
      indices = groupIndicesFor(hoverIdx);
    } else if (m.stage === 'trade' && m.trade) {
      indices = [...(m.trade.give || []), ...(m.trade.receive || [])];
    } else if (m.stage === 'buy' || m.stage === 'auction') {
      const focusIdx = m.stage === 'auction' && m.auction ? m.auction.property : selected;
      indices = groupIndicesFor(focusIdx);
    } else if (selected >= 0) {
      indices = groupIndicesFor(selected);
    }
    gl?.setGroupHighlight?.(indices);
    const set = new Set(indices);
    $('mpTiles')?.querySelectorAll('button.mp-tile').forEach((btn) => {
      btn.classList.toggle('group-mate', set.has(Number(btn.dataset.index)));
    });
  }

  function previewSpace(index) {
    hoverIdx = index;
    syncGroupHighlight();
    const preview = $('mpSpacePreview');
    const m = S?.monopoly;
    const space = m?.spaces[index];
    if (!preview) return;
    if (!space) { preview.hidden = true; return; }
    const ownerIdx = space.owner ? m.seats.indexOf(space.owner) : -1;
    const ownerDot = ownerIdx >= 0 ? `<i class="mp-prev-dot" style="background:${colors[ownerIdx % colors.length]}"></i>` : '';
    const grp = space.group ? m.spaces.filter((s) => s.group === space.group) : [];
    const ownedInGrp = space.owner && grp.length ? grp.filter((s) => s.owner === space.owner).length : 0;
    const isComplete = space.owner && grp.length > 0 && ownedInGrp === grp.length;
    const details = [];
    if (space.owner) {
      details.push(`${player(space.owner)}`);
      if (grp.length) details.push(isComplete ? `★ Full set (${grp.length}/${grp.length})` : `${ownedInGrp}/${grp.length} in set`);
    } else if (space.price) {
      details.push('Available');
      if (grp.length) details.push(`${grp.length} in set`);
    } else {
      details.push('Board space');
    }
    if (space.buildings) details.push(space.buildings === 5 ? '🏨 Hotel' : `${space.buildings} 🏠`);
    if (space.mortgaged) details.push('Mortgaged');
    let rentText = '';
    if (space.rents && !space.mortgaged) {
      const baseRent = space.rents[space.buildings || 0];
      const effRent = space.owner && isComplete && !space.buildings ? baseRent * 2 : baseRent;
      rentText = `Rent $${effRent}${space.owner && isComplete && !space.buildings ? ' (2×)' : ''}`;
    } else if (space.group === 'rail' && !space.mortgaged) {
      rentText = space.owner ? `Rent $${25 * (2 ** Math.max(0, ownedInGrp - 1))}` : 'Rent $25–$200';
    } else if (space.group === 'utility' && !space.mortgaged) {
      rentText = space.owner ? `Rent ${ownedInGrp >= 2 ? '10×' : '4×'} dice` : 'Rent 4× / 10× dice';
    }
    if (rentText) details.push(rentText);
    const pricePill = space.price ? `<em class="mp-prev-price">$${space.price}</em>` : '';
    preview.className = `mp-space-preview ${space.group || ''}`;
    preview.innerHTML = `${space.group && space.group !== 'rail' && space.group !== 'utility' ? '<span class="mp-prev-band"></span>' : ''}<div class="mp-prev-head"><strong>${ownerDot}${esc(space.name)}</strong>${pricePill}</div><span>${esc(details.join(' · '))}</span>`;
    preview.hidden = false;
  }

  function init3d(spaces) {
    if (gl || glLoading || glFailed || !window.Monopoly3D || !window.GL3) return;
    const stage = $('mp3d');
    if (!stage || !stage.isConnected) return;
    glLoading = true;
    GL3.load().then(() => {
      glLoading = false;
      const curStage = $('mp3d');
      if (!curStage || !curStage.isConnected || gl) return;
      const wasHidden = curStage.hidden;
      if (!mode2d) curStage.hidden = false;
      gl = Monopoly3D.create(curStage, spaces, {
        onSelect: (idx) => {
          selected = idx;
          pauseFollow();
          gl?.focusTile(idx);
          orthographic = false;
          syncViewButtons();
          updateHintText();
          if (S && ctx) render(S, ctx);
        },
        onHold: (idx) => { selected = idx; pauseFollow(); openHoldModal(idx); },
        onPlayerSelect: (id) => {
          const pos = S?.monopoly?.players[id]?.position;
          if (pos === undefined) return;
          selected = pos; pauseFollow(); gl?.setSelected(pos); gl?.focusPlayer(id);
          orthographic = false; syncViewButtons(); updateHintText();
          if (S && ctx) render(S, ctx);
        },
        onHover: previewSpace,
        onManualCamera: pauseFollow,
        onRollClick: () => {
          if (S?.phase !== 'playing' || S.paused || !ctx?.myTurn || ctx.readOnly || S.me?.spectator) return;
          const stage = S.monopoly?.stage;
          if (stage === 'roll' || stage === 'end') {
            $('mpActions')?.querySelector(`[data-action="${stage}"]`)?.click();
          }
        },
        onStep: (tileIdx, stepIdx, isLast) => {
          playSfx(isLast ? 'land' : 'step', stepIdx);
          if (isLast && S?.monopoly) {
            const sp = S.monopoly.spaces[tileIdx];
            const mover = S.monopoly.move?.player;
            if (sp?.owner && sp.owner === S.me?.id && mover && mover !== S.me.id) {
              const seatIdx = S.monopoly.seats.indexOf(sp.owner);
              const col = colors[(seatIdx >= 0 ? seatIdx : 0) % colors.length];
              gl?.triggerRentBurst?.(tileIdx, col);
              floatAtTile(tileIdx, '💰 YOUR PROPERTY!', 'gold');
            }
          }
          if (tileIdx === 0 && !isLast) {
            playSfx('cash_in');
            floatAtTile(0, 'PASS GO! +$200', 'gold');
          }
        },
        onLost: () => {
          cleanup3d();
          if (!mode2d && S?.monopoly) setTimeout(() => init3d(S.monopoly.spaces), 120);
        },
      });
      if (gl) {
        if (!follow) gl.setFollow(false);
        if (orthographic) gl.setOrthographic(true);
      }
      if (!gl) {
        glFailed = true;
        curStage.hidden = wasHidden;
      }
      applyViewMode(true);
    }).catch(() => {
      glLoading = false;
      glFailed = true;
      applyViewMode(true);
    });
  }

  function cleanup3d() {
    if (gl) { gl.dispose(); gl = null; }
    glLoading = false;
    glSyncedOnce = false;
  }

  function pauseFollow() {
    if (!follow) return;
    follow = false;
    gl?.setFollow(false);
    $('mpFollow')?.classList.remove('is-on');
    $('mpFollow')?.setAttribute('aria-pressed', 'false');
  }

  function onKey(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey ||
        ['modal', 'chatPanel', 'prefsPanel', 'gameMenu'].some((id) => $(id)?.hidden === false)) return;

    const holdModal = $('mpHoldModal');
    if (e.key === 'Escape' && holdModal && !holdModal.hidden) {
      e.preventDefault();
      holdModal.hidden = true;
      return;
    }

    const inTextControl = !!e.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
    const k = e.key.toLowerCase();
    // 3D board view & navigation shortcuts work even after clicking a toolbar button (still yield to text/select inputs)
    if (gl && !mode2d && !inTextControl) {
      if (e.key === 'ArrowLeft' || (!e.shiftKey && k === 'q')) {
        e.preventDefault();
        gl.rotateSide(-1);
        return;
      }
      if (e.key === 'ArrowRight' || (!e.shiftKey && k === 'e')) {
        e.preventDefault();
        gl.rotateSide(1);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        gl.rotateBy(0, 0.12);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        gl.rotateBy(0, -0.12);
        return;
      }
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        gl.zoomBy(0.84);
        return;
      }
      if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        gl.zoomBy(1.19);
        return;
      }
      if (e.key === 'Escape' || (!e.shiftKey && e.key === '0')) {
        e.preventDefault();
        orthographic = false;
        gl.resetCamera();
        syncViewButtons();
        updateHintText();
        return;
      }
    }

    if (inTextControl || e.target?.closest?.('button, a')) return;
    if (e.shiftKey || e.repeat || S?.phase !== 'playing' || S.paused || !ctx?.myTurn || ctx.readOnly || S.me?.spectator || S.me?.eliminated || shortcutPending) return;
    const stage = S.monopoly.stage;
    const type = k === 'enter' && ['roll', 'end'].includes(stage) ? stage : k === 'r' && stage === 'roll' ? 'roll' : k === 'b' && stage === 'buy' ? 'buy' : stage === 'auction' && k === 'b' ? 'bid' : stage === 'auction' && k === 'p' ? 'pass' : null;
    const button = type && $('mpActions')?.querySelector(`[data-action="${type}"]:not(:disabled)`);
    if (!button) return;
    e.preventDefault();
    shortcutPending = true;
    button.click();
    timers.push(setTimeout(() => { shortcutPending = false; }, 1200));
  }

  function unmount() {
    window.removeEventListener('keydown', onKey);
    clearInterval(turnClock); turnClock = 0;
    timers.forEach(clearTimeout); timers = [];
    diceTimers.forEach(clearTimeout); diceTimers = [];
    clearTimeout(cardTimer); cardTimer = 0;
    cleanup3d();
    S = null; ctx = null;
  }

  function player(id) { return ctx.player(id)?.name || 'Player'; }
  // Top 2D pieces park on the open felt just inside their space, so names, prices and houses stay readable (#539, #542).
  // Pieces sharing a space line up side by side, then in rows further in; corners keep them in the corner square.
  const TOKEN_PCT = 3.5, TOKEN_GAP = 3.8;
  function tokenSpot(pos, slot, count, inJail) {
    const r = tileRect2d(pos);
    if (pos === 10) {
      // Jailed players sit inside the upper-right Jail cell, visitors along the outer edge
      if (inJail) return { x: r.left + r.width * (0.58 + (slot % 2) * 0.24), y: r.top + r.height * (0.24 + Math.floor(slot / 2) * 0.2), side: 'corner' };
      return { x: r.left + r.width * (0.14 + (slot % 3) * 0.2), y: r.top + r.height * (0.86 - Math.floor(slot / 3) * 0.2), side: 'corner' };
    }
    if (r.side === 'corner') {
      const perRow = Math.min(3, count), row = Math.floor(slot / 3), col = slot % 3;
      const span = (perRow - 1) * TOKEN_GAP;
      const x = r.cx - span / 2 + col * TOKEN_GAP;
      const innerTop = pos === 0 || pos === 10; // bottom corners: inner edge is their top
      const y = innerTop ? r.top + TOKEN_PCT * 0.75 + row * TOKEN_GAP : r.top + r.height - TOKEN_PCT * 0.75 - row * TOKEN_GAP;
      return { x, y, side: innerTop ? 'corner' : 'top' };
    }
    const perRow = Math.min(2, count), row = Math.floor(slot / 2), col = slot % 2;
    const along = (col - (perRow - 1) / 2) * TOKEN_GAP;
    const inward = TOKEN_PCT * 0.62 + row * TOKEN_GAP;
    if (r.side === 'bottom') return { x: r.cx + along, y: r.top - inward, side: 'bottom' };
    if (r.side === 'top') return { x: r.cx + along, y: r.top + r.height + inward, side: 'top' };
    if (r.side === 'left') return { x: r.left + r.width + inward, y: r.cy + along, side: 'left' };
    return { x: r.left - inward, y: r.cy + along, side: 'right' };
  }
  function layoutTokens2d() {
    const m = S?.monopoly;
    if (!m) return;
    const groups = {};
    m.seats.forEach((id, seat) => {
      if (shownPos[seat] === undefined) return;
      const key = `${shownPos[seat]}:${shownPos[seat] === 10 && shownJail[seat] ? 'j' : ''}`;
      (groups[key] = groups[key] || []).push(seat);
    });
    for (const seats of Object.values(groups)) {
      seats.forEach((seat, slot) => {
        const el = document.getElementById('mpToken' + seat);
        if (!el) return;
        const spot = tokenSpot(shownPos[seat], slot, seats.length, shownJail[seat]);
        el.style.left = `${spot.x}%`;
        el.style.top = `${spot.y}%`;
        el.dataset.side = spot.side;
      });
    }
  }
  function placeToken(el, pos, seat, inJail = false) {
    shownPos[seat] = pos;
    shownJail[seat] = !!inJail;
    layoutTokens2d();
  }
  // Pip dice printed on the Top 2D board's centre; they tumble on each roll and double as the roll / end-turn button (#542)
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function paintBoardDice(vals, rolling) {
    const box = $('mpBoardDice');
    if (!box) return;
    const dice = vals.map((n, k) => {
      const v = Math.max(1, Math.min(6, n || 1));
      const pips = Array.from({ length: 9 }, (_, c) => `<i class="${PIPS[v].includes(c) ? 'on' : ''}"></i>`).join('');
      return `<span class="mp-pipdie ${rolling ? 'tumble' : ''}" style="--k:${k}">${pips}</span>`;
    }).join('');
    box.querySelector('.mp-pipdice')?.remove();
    box.insertAdjacentHTML('afterbegin', `<span class="mp-pipdice">${dice}</span>`);
  }
  function syncBoardDiceState(active, stage) {
    const box = $('mpBoardDice');
    if (!box) return;
    const live = active && !S.paused && !ctx.readOnly && !S.me?.spectator && (stage === 'roll' || stage === 'end');
    box.disabled = !live;
    box.classList.toggle('is-live', live);
    const label = live ? (stage === 'roll' ? 'Tap to roll' : 'End turn') : '';
    let tag = box.querySelector('.mp-dice-cta');
    if (!tag) { tag = document.createElement('b'); tag.className = 'mp-dice-cta'; box.append(tag); }
    if (tag.textContent !== label) tag.textContent = label;
    box.setAttribute('aria-label', `Dice: ${S.monopoly.dice.join(' and ')}${live ? ` · ${label}` : ''}`);
  }
  function flashTile2d(tileIdx, colorHex) {
    const btn = $('mpTiles')?.querySelector(`[data-index="${tileIdx}"]`);
    if (!btn) return;
    btn.style.setProperty('--step-glow', colorHex);
    btn.classList.remove('step-glow');
    void btn.offsetWidth;
    btn.classList.add('step-glow');
  }
  function action(type, property) { ctx.quiet(ctx.act(type, property === undefined ? {} : { property })); }

  function renderStats(m) {
    const root = $('mpStats'), history = m.history || [];
    if (!root) return;
    const key = JSON.stringify([history, m.seats.map(player)]);
    if (root.dataset.key === key) return;
    root.dataset.key = key;
    if (!history.length) { root.innerHTML = '<p>Statistics will appear after the next action.</p>'; return; }
    const max = Math.max(1, ...history.flatMap((h) => Object.values(h.players).flatMap((p) => [p.cash, p.worth])));
    const width = 600, height = 170;
    const lines = m.seats.map((id, seat) => {
      const points = history.map((h, i) => h.players[id] ? `${history.length === 1 ? 0 : i * width / (history.length - 1)},${height - h.players[id].worth / max * height}` : '').filter(Boolean).join(' ');
      const cashPoints = history.map((h, i) => h.players[id] ? `${history.length === 1 ? 0 : i * width / (history.length - 1)},${height - h.players[id].cash / max * height}` : '').filter(Boolean).join(' ');
      return `<polyline points="${points}" fill="none" stroke="${colors[seat % colors.length]}" stroke-width="3"/><polyline points="${cashPoints}" fill="none" stroke="${colors[seat % colors.length]}" stroke-width="2" stroke-dasharray="6 4"/>`;
    }).join('');
    const latest = history[history.length - 1];
    root.innerHTML = `<p>Net worth: solid · Cash: dashed · Scale $0–$${max}</p><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Cash and net worth over time">${lines}</svg><div class="mp-stats-legend">${m.seats.map((id, i) => `<span><i style="background:${colors[i % colors.length]}"></i>${esc(player(id))}: $${latest.players[id]?.cash ?? 0} cash / $${latest.players[id]?.worth ?? 0} worth</span>`).join('')}</div><h4>Recent events</h4><ol class="mp-stats-events">${history.slice(-30).reverse().map((h) => `<li>Turn ${h.turn}: ${esc(h.event)}</li>`).join('')}</ol>`;
  }

  function render(s, c) {
    if (S && (S.monopoly.stage !== s.monopoly.stage || S.monopoly.rollId !== s.monopoly.rollId || S.turn !== s.turn)) shortcutPending = false;
    S = s; ctx = c; const m = s.monopoly, active = ctx.myTurn && s.phase === 'playing';
    const newRoll = lastRoll !== null && m.rollId !== lastRoll;
    if (newRoll && m.move && follow) selected = m.move.to;
    const auctionKey = m.stage === 'auction' && m.auction ? `${m.rollId}:${m.auction.property}` : null;
    if (auctionKey && auctionKey !== lastAuctionKey) {
      selected = m.auction.property;
    }
    lastAuctionKey = auctionKey;

    if (!mode2d && !gl && !glLoading && !glFailed) init3d(m.spaces);
    else applyViewMode();

    // Update turn pill, game-over banner & active-turn controls glow (#513)
    const turnSeat = m.seats.indexOf(s.turn);
    const turnBadge = $('mpTurnBadge');
    if (turnBadge) {
      clearInterval(turnClock); turnClock = 0;
      if (s.phase === 'over') {
        const winId = s.winner || m.seats.find((id) => m.players[id] && !m.players[id].out);
        turnBadge.classList.remove('is-mine');
        turnBadge.classList.add('is-over');
        turnBadge.innerHTML = `🏆 <b>${winId ? esc(player(winId)) + ' wins!' : 'Game Over'}</b>`;
        turnBadge.hidden = false;
      } else if (s.phase === 'playing' && turnSeat >= 0) {
        const dotCol = colors[turnSeat % colors.length];
        turnBadge.classList.remove('is-over');
        turnBadge.classList.toggle('is-mine', active);
        const doubles = m.doubles || 0;
        const doublesHint = doubles && m.stage !== 'auction' && m.stage !== 'trade' ? ` · ${doubles} double${doubles === 1 ? '' : 's'}${doubles >= 2 ? ' — next double sends you to jail' : ''}` : '';
        turnBadge.innerHTML = `<i style="background:${dotCol}"></i><b>${esc(player(s.turn))}</b>${s.paused ? ' · Paused' : active ? ' · YOUR TURN' : '’s turn'}${doublesHint}`;
        if (typeof s.timeLeft === 'number' && s.settings?.timer > 0) {
          const clock = document.createElement('span');
          clock.className = 'mp-turn-clock';
          clock.innerHTML = '<span></span>';
          turnBadge.append(clock);
          const started = performance.now(), initial = s.timeLeft, limit = s.settings.timer;
          const paintClock = () => {
            const left = Math.max(0, initial - (s.paused ? 0 : (performance.now() - started) / 1000));
            clock.firstElementChild.style.width = `${Math.min(100, left / limit * 100)}%`;
            clock.title = `${Math.ceil(left)} seconds left${s.paused ? ' (paused)' : ''}`;
          };
          paintClock();
          if (!s.paused) turnClock = setInterval(paintClock, 250);
        }
        turnBadge.hidden = false;
      } else {
        turnBadge.hidden = true;
      }
    }
    const ctrlBar = $('mpMessage')?.closest('.mp-controls');
    if (ctrlBar) ctrlBar.classList.toggle('is-my-turn', active && !s.paused && !ctx.readOnly && !s.me?.spectator);

    if (lastRoll === null || newRoll) {
      diceTimers.forEach(clearTimeout); diceTimers = [];
      const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
      const finalDice = m.dice.slice(0, 2);
      const total = (finalDice[0] || 0) + (finalDice[1] || 0);
      const paintHudDice = (vals, rolling, sumText) => {
        const box = $('mpDice');
        if (!box) return;
        box.innerHTML = vals.map((n) => `<span class="mp-die-face ${rolling ? 'mp-die-rolling' : ''}">${faces[Math.max(0, Math.min(5, (n || 1) - 1))]}</span>`).join('')
          + `<span class="mp-dice-sum">${sumText}</span>`;
        paintBoardDice(vals, rolling);
      };
      const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm');
      if (newRoll && !reduced) {
        playSfx('dice');
        // Cycle tumbling faces in the HUD dice pill before snapping to the landed roll (#526)
        const frames = [80, 170, 270, 380];
        paintHudDice([(finalDice[0] % 6) + 1, ((finalDice[1] + 2) % 6) + 1], true, '…');
        frames.forEach((ms, idx) => {
          diceTimers.push(setTimeout(() => {
            if (!S) return;
            if (idx === frames.length - 1) paintHudDice(finalDice, false, total);
            else paintHudDice([((finalDice[0] + idx + 1) % 6) + 1, ((finalDice[1] + idx + 3) % 6) + 1], true, '…');
          }, ms));
        });
      } else {
        paintHudDice(finalDice, false, total);
        if (newRoll) playSfx('dice');
      }
    }
    $('mpDice').setAttribute('aria-label', `Dice: ${m.dice.join(' and ')}`);
    syncBoardDiceState(active, m.stage);
    updateHintText();
    const vicBanner = $('mpVictoryBanner');
    if (s.phase === 'over') {
      const winId = s.winner || m.seats.find((id) => m.players[id] && !m.players[id].out);
      const winName = winId ? player(winId) : '';
      const winOwned = winId ? m.spaces.reduce((acc, sp, i) => { if (sp.owner === winId) acc.push(i); return acc; }, []) : [];
      $('mpMessage').textContent = winId ? `🏆 ${winName} wins Monopoly!` : 'Game over.';
      if (vicBanner) {
        vicBanner.innerHTML = `<div class="mp-vic-kicker">👑 MONOPOLY CHAMPION</div><strong>${winId ? esc(winName) : 'Game Over'}</strong><span>${winId ? `${winOwned.length} properties · $${m.players[winId]?.money ?? 0} cash` : ''}</span>${ctx.showOver ? '<button type="button" class="mp-vic-btn" id="mpShowResults">View results →</button>' : ''}`;
        vicBanner.hidden = false;
        const btn = $('mpShowResults');
        if (btn) btn.onclick = () => ctx.showOver?.();
      }
      if (!celebratedOver) {
        celebratedOver = true;
        if (lastRoll !== null) {
          playSfx('cash_in');
          if (gl && !mode2d && winId) gl.triggerWinCelebration?.(winId, winOwned);
        }
      }
    } else {
      if (vicBanner) vicBanner.hidden = true;
      $('mpMessage').textContent = active ? m.message : `${player(s.turn)}'s turn · ${m.message}`;
    }

    let actions = '';
    if (active && m.stage === 'roll') {
      const me = m.players[s.me.id];
      actions = `<button class="primary mp-roll-btn" data-action="roll">🎲 ${me.jail ? 'Try doubles' : 'Roll dice'} <small>(Enter / R)</small></button>`;
      if (me.jail) actions += `<button data-action="pay_jail" ${me.money < 50 ? 'disabled' : ''}>Pay $50</button>${me.jailCards ? '<button data-action="use_jail_card">Use jail card</button>' : ''}`;
    }
    if (active && m.stage === 'buy') actions = `<button class="primary" data-action="buy" ${m.players[s.me.id].money < m.spaces[m.players[s.me.id].position].price ? 'disabled' : ''}>Buy for $${m.spaces[m.players[s.me.id].position].price} <small>(B)</small></button><button data-action="decline">Auction / Pass</button>`;
    if (active && m.stage === 'end') actions = '<button class="primary" data-action="end">End turn → <small>(Enter)</small></button>';
    if (active && m.stage === 'auction') actions = `<label class="mp-bid-wrap">Bid $ <input id="mpBid" type="number" min="${m.auction.bid + 1}" max="${m.players[s.me.id].money}" value="${Math.min(m.players[s.me.id].money, m.auction.bid + 10)}"></label><button type="button" class="mp-bid-step" data-step="10">+$10</button><button type="button" class="mp-bid-step" data-step="50">+$50</button><button type="button" class="mp-bid-step" data-step="100">+$100</button><button type="button" class="mp-bid-max">Max</button><button class="primary" data-action="bid" ${m.players[s.me.id].money <= m.auction.bid ? 'disabled' : ''}>Bid <small>(B)</small></button><button data-action="pass">Pass <small>(P)</small></button>`;
    if (active && m.stage === 'trade') actions = '<button class="primary" data-action="accept_trade">Accept trade</button><button data-action="reject_trade">Decline</button><button type="button" class="mp-counter">Counter</button>';
    if ($('mpActions').dataset.markup !== actions) {
      $('mpActions').innerHTML = actions;
      $('mpActions').dataset.markup = actions;
    }
    $('mpActions').querySelectorAll('button').forEach((b) => {
      if (b.classList.contains('mp-counter')) {
        b.onclick = () => { const form = $('mpTrade')?.querySelector('details'); if (form) { form.open = true; form.scrollIntoView({ block: 'nearest' }); } };
        return;
      }
      if (b.classList.contains('mp-bid-max')) {
        b.onclick = () => { const inp = $('mpBid'); if (inp) inp.value = inp.max; };
        return;
      }
      if (b.dataset.step) {
        b.onclick = () => {
          const inp = $('mpBid');
          if (!inp) return;
          const max = Number(inp.max) || 0;
          const min = Number(inp.min) || 1;
          const cur = Number(inp.value) || (min - 1);
          inp.value = String(Math.min(max, Math.max(min, cur + Number(b.dataset.step))));
        };
        return;
      }
      b.onclick = () => (b.dataset.action === 'bid'
        ? ctx.quiet(ctx.act('bid', { amount: Number($('mpBid').value) }))
        : action(b.dataset.action));
    });
    if (m.auction) $('mpMessage').textContent = `Auction: ${m.spaces[m.auction.property].name} · ${m.auction.high ? player(m.auction.high) + ' bid $' + m.auction.bid : 'No bids yet'} · ${player(s.turn)} to bid · ${m.seats.filter((id) => m.players[id] && !m.players[id].out).map((id) => `${player(id)}: ${(m.auction.bidders || []).includes(id) ? 'in' : 'passed'}`).join(' · ')}`;
    $('mpFeltStatus').textContent = m.auction ? `🔨 ${m.spaces[m.auction.property].name} · ${m.auction.high ? '$' + m.auction.bid : 'No bids yet'}` : m.rollId ? `🎲 ${m.dice[0]} + ${m.dice[1]} = ${m.dice[0] + m.dice[1]}` : 'Roll to begin';
    if (m.trade) {
      const names = (ids) => ids.map((i) => m.spaces[i].name).join(', ') || 'no property';
      $('mpMessage').textContent = `${player(m.trade.from)} offers ${names(m.trade.give)} + $${m.trade.cash} for ${names(m.trade.receive)} + $${m.trade.request}.`;
    }

    // Sync 3D tabletop scene
    if (gl && !mode2d) {
      gl.sync(m, { initial: !glSyncedOnce, newRoll, selected, turnId: s.turn, names: playerNamesMap(m) });
      glSyncedOnce = true;
    }

    // Animated 3D Chance / Community Chest card draw
    const card = m.lastCard;
    if (card && card.id === m.rollId && card.id !== lastCardId && lastRoll !== null) {
      lastCardId = card.id;
      const delay = newRoll ? 700 : 80;
      timers.push(setTimeout(() => {
        if (!S) return;
        playSfx('card');
        if (gl && !mode2d) gl.drawCard3D(card.deck, card.text);
        showCardBanner(card);
      }, delay));
    } else if (lastRoll === null && card) {
      lastCardId = card.id;
    }

    // Detect cash deltas, rent coin transfers, purchases & builds for rich 3D animations + SFX (#497, #517, #521)
    const isInitial = lastRoll === null;
    if (previousEvents && !isInitial) {
      if (m.seats.some((id) => m.players[id]?.jail && !previousEvents.jail[id])) playSfx('jail');
      if (m.spaces.some((sp, i) => !!sp.mortgaged !== previousEvents.mortgaged[i])) playSfx('mortgage');
      if (previousEvents.auction && !m.auction && previousEvents.auction.high && m.spaces[previousEvents.auction.property]?.owner === previousEvents.auction.high) playSfx('gavel');
      if (newRoll && m.dice[0] === m.dice[1] && !m.players[m.move?.player]?.jail) playSfx('doubles');
    }
    previousEvents = { jail: Object.fromEntries(m.seats.map((id) => [id, !!m.players[id]?.jail])), mortgaged: m.spaces.map((sp) => !!sp.mortgaged), auction: m.auction ? { ...m.auction } : null };
    const payers = [], payees = [];
    let meDelta = 0;
    const cashDelay = newRoll ? 700 : 40;
    m.seats.forEach((id) => {
      const p = m.players[id];
      if (!p) return;
      if (!isInitial && prevMoney[id] !== undefined && p.money !== prevMoney[id]) {
        const diff = p.money - prevMoney[id];
        if (diff < 0) payers.push(id);
        else if (diff > 0) payees.push(id);
        if (id === s.me?.id) meDelta = diff;
        timers.push(setTimeout(() => {
          if (!S) return;
          floatAtPlayer(id, `${diff > 0 ? '+' : '-'}$${Math.abs(diff)}`, diff > 0 ? 'gain' : 'loss');
        }, cashDelay));
      }
      prevMoney[id] = p.money;
    });
    if (!isInitial && (payers.length || payees.length)) {
      const cashKind = meDelta > 0 ? 'cash_in' : meDelta < 0 ? 'cash_out' : payees.length ? 'cash_in' : 'cash_out';
      const isTableOnly = meDelta === 0 ? 1 : 0;
      timers.push(setTimeout(() => {
        if (!S) return;
        playSfx(cashKind, isTableOnly);
      }, cashDelay));
      if (gl && !mode2d) {
        const fromId = payers[0] || null;
        const toId = payees[0] || null;
        timers.push(setTimeout(() => {
          if (!S || !gl || mode2d) return;
          gl.triggerCoinStream?.(fromId, toId, fromId && toId ? 8 : 5);
        }, Math.max(30, cashDelay - 30)));
      }
    }
    m.spaces.forEach((sp, idx) => {
      const b = sp.buildings || 0;
      if (!isInitial && prevBuildings[idx] !== undefined && b > prevBuildings[idx]) {
        floatAtTile(idx, b === 5 ? '🏨 HOTEL!' : '🏠 BUILT!', b === 5 ? 'gold' : 'gain');
        playSfx('build');
      }
      if (!isInitial && prevOwners[idx] !== undefined && !prevOwners[idx] && sp.owner) {
        const seatIdx = m.seats.indexOf(sp.owner);
        const col = colors[(seatIdx >= 0 ? seatIdx : 0) % colors.length];
        if (gl && !mode2d) gl.triggerPurchaseCelebration?.(idx, col);
        floatAtTile(idx, '🏷 SOLD!', 'gain');
      }
      prevBuildings[idx] = b;
      prevOwners[idx] = sp.owner || null;
    });

    // Keep 2D board synchronized for fallback / Top 2D toggle (#527)
    const focusedTile = document.activeElement?.closest('#mpTiles button')?.dataset.index;
    const tileMarkup = m.spaces.map((sp, i) => {
      const r = tileRect2d(i), owner = m.seats.indexOf(sp.owner), b = sp.buildings, landed = m.move && m.move.to === i;
      const sideCls = r.side !== 'corner' ? `mp-${r.side}` : `corner mp-corner-${i}`;
      const hasBand = !!(sp.group && sp.group !== 'rail' && sp.group !== 'utility');
      const tileIcon = sp.group === 'rail' ? '🚂' : sp.group === 'utility' ? (i === 12 ? '💡' : '🚰') : '';
      const shortName = tileLabel(sp, i);
      const footer = sp.price ? '$' + sp.price : i === 0 ? '→ $200' : special[i] || '✦';
      return `<button class="mp-tile ${sideCls} ${hasBand ? 'has-band' : ''} ${selected === i ? 'selected' : ''} ${landed ? 'landed' : ''} ${sp.group}" style="left:${r.left.toFixed(4)}%;top:${r.top.toFixed(4)}%;width:${r.width.toFixed(4)}%;height:${r.height.toFixed(4)}%;${owner >= 0 ? `--owner-color:${colors[owner % colors.length]};` : ''}" data-index="${i}" aria-pressed="${selected === i}" aria-label="${esc([sp.name, sp.price ? 'Price $' + sp.price : '', sp.owner ? 'Owned by ' + player(sp.owner) : sp.price ? 'Available for purchase' : '', b ? (b === 5 ? 'Hotel' : b + (b === 1 ? ' house' : ' houses')) : '', sp.mortgaged ? 'Mortgaged' : ''].filter(Boolean).join(', '))}" title="${esc(sp.name)}${sp.price ? ' · $' + sp.price : ''}${sp.owner ? ' · ' + esc(player(sp.owner)) : ''}${b ? ' · ' + (b === 5 ? 'Hotel' : b + ' houses') : ''}">${hasBand ? '<span class="mp-band"></span>' : ''}<span class="mp-tile-body">${tileIcon ? `<span class="mp-tile-icon" aria-hidden="true">${tileIcon}</span>` : ''}<span class="mp-tile-name">${esc(shortName)}</span><span class="mp-price">${footer}</span></span>${owner >= 0 ? `<i class="mp-owner" style="background:${colors[owner % colors.length]}"></i>` : ''}${b ? `<span class="mp-buildings">${b === 5 ? '<i class="hotel"></i>' : '<i></i>'.repeat(b)}</span>` : ''}${sp.mortgaged ? '<span class="mp-mortgage">M</span>' : ''}</button>`;
    }).join('');
    if ($('mpTiles').dataset.markup !== tileMarkup) {
      $('mpTiles').innerHTML = tileMarkup;
      $('mpTiles').dataset.markup = tileMarkup;
      if (focusedTile !== undefined) $('mpTiles').querySelector(`[data-index="${focusedTile}"]`)?.focus();
    }
    const picker = $('mpSpaceSelect');
    const options = m.spaces.map((space, i) => `<option value="${i}">${esc(space.name)}</option>`).join('');
    if (picker.innerHTML !== options) picker.innerHTML = options;
    picker.value = String(selected);
    const ownGroups = [...new Set(m.spaces.filter((sp) => sp.houseCost && sp.group).map((sp) => sp.group))].filter((group) => {
      const members = m.spaces.filter((sp) => sp.group === group);
      return members.length && members.every((sp) => sp.owner === s.me.id);
    });
    $('mpGroupQuick').innerHTML = ownGroups.map((group) => `<button type="button" class="mp-group-pill ${esc(group)}" data-group="${esc(group)}" title="Cycle through your ${esc(group)} properties">${esc(group === 'lightblue' ? 'light blue' : group)}</button>`).join('');
    $('mpGroupQuick').querySelectorAll('button').forEach((button) => {
      button.onclick = () => {
        const indices = m.spaces.map((sp, i) => sp.group === button.dataset.group ? i : -1).filter((i) => i >= 0);
        selected = indices[(indices.indexOf(selected) + 1) % indices.length];
        pauseFollow();
        if (gl && !mode2d) { gl.setSelected(selected); gl.focusTile(selected); orthographic = false; syncViewButtons(); updateHintText(); }
        render(S, ctx);
      };
    });
    $('mpTiles').querySelectorAll('button').forEach((b) => {
      b.onfocus = () => previewSpace(Number(b.dataset.index));
      b.onblur = () => previewSpace(-1);
      b.onmouseenter = () => previewSpace(Number(b.dataset.index));
      b.onmouseleave = () => { if (document.activeElement !== b) previewSpace(-1); };
      let holdTimer = 0, heldLong = false, startX = 0, startY = 0;
      b.onpointerdown = (e) => {
        heldLong = false;
        startX = e.clientX;
        startY = e.clientY;
        clearTimeout(holdTimer);
        holdTimer = setTimeout(() => {
          heldLong = true;
          const idx = +b.dataset.index;
          selected = idx;
          if (gl) gl.setSelected(selected);
          openHoldModal(idx);
        }, 450);
      };
      b.onpointermove = (e) => {
        if (holdTimer && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) {
          clearTimeout(holdTimer);
          holdTimer = 0;
        }
      };
      b.onpointerup = b.onpointercancel = b.onpointerleave = () => { clearTimeout(holdTimer); holdTimer = 0; };
      b.onclick = () => {
        if (heldLong) { heldLong = false; return; }
        selected = +b.dataset.index;
        pauseFollow();
        if (gl) gl.setSelected(selected);
        render(S, ctx);
      };
    });

    // Compact, high-contrast Player Roster (#494, #516) — click any player to focus 3D camera
    $('mpPlayers').innerHTML = m.seats.map((id, i) => {
      const p = m.players[id]; if (!p) return '';
      const estate = m.spaces.filter((x) => x.owner === id);
      const houses = estate.reduce((sum, x) => sum + (x.buildings < 5 ? x.buildings : 0), 0);
      const hotels = estate.filter((x) => x.buildings === 5).length;
      const col = colors[i % colors.length];
      const loc = p.out ? 'Bankrupt' : p.jail ? '🔒 Jail' : m.spaces[p.position].name;
      const summary = `${loc} · ${estate.length}p${houses ? ` · ${houses}🏠` : ''}${hotels ? ` · ${hotels}🏨` : ''}${p.jailCards ? ` · ${p.jailCards} jail card${p.jailCards === 1 ? '' : 's'}` : ''}`;
      return `<button type="button" class="mp-player ${s.turn === id ? 'current' : ''} ${p.out ? 'bankrupt' : ''}" data-player="${esc(id)}" style="--seat-color:${col}" title="${esc(player(id))} (${tokenLabels[i % tokenLabels.length]}) — click to focus 3D camera">
        <span class="mp-player-badge" style="background:${col}">${tokenIcons[i % tokenIcons.length]}</span>
        <span class="mp-player-info"><b>${esc(player(id))}</b><small>${esc(summary)}</small></span>
        <strong class="mp-cash">$${p.money}<small>Worth $${p.worth ?? p.money}</small></strong>
      </button>`;
    }).join('');
    $('mpPlayers').querySelectorAll('.mp-player[data-player]').forEach((card) => {
      card.onclick = () => {
        const pid = card.dataset.player;
        pauseFollow();
        const pos = m.players[pid]?.position;
        if (pos !== undefined) selected = pos;
        if (gl && !mode2d) {
          gl.setSelected(selected);
          gl.focusPlayer(pid);
          orthographic = false;
          syncViewButtons();
          updateHintText();
        }
        render(S, ctx);
      };
    });
    syncGroupHighlight();

    // Property Deed Card
    const sp = m.spaces[selected], mine = sp.owner === s.me.id;
    const group = m.spaces.filter((x) => x.group && x.group === sp.group), money = m.players[s.me.id]?.money || 0;
    const complete = group.length && group.every((x) => x.owner === s.me.id), clear = group.every((x) => !x.mortgaged);
    const min = group.length ? Math.min(...group.map((x) => x.buildings)) : 0;
    const max = group.length ? Math.max(...group.map((x) => x.buildings)) : 0;
    const canBuild = !!(sp.houseCost && complete && clear && sp.buildings < 5 && sp.buildings <= min && money >= sp.houseCost);
    const canSell = !!(sp.buildings && sp.buildings >= max);
    const canMortgage = sp.mortgaged ? money >= Math.ceil(sp.price / 2 * 1.1) : group.every((x) => !x.buildings);
    const setInfo = sp.houseCost ? `${group.filter((x) => x.owner === sp.owner && sp.owner).length} / ${group.length} in colour set` : '';
    const hint = sp.houseCost && !complete ? 'Own every property in this colour group to build.' : sp.houseCost && !clear ? 'Lift mortgages in this group before building.' : sp.houseCost && sp.buildings > min ? 'Build evenly across the colour group.' : sp.houseCost && sp.buildings < 5 && money < sp.houseCost ? 'Not enough cash to build.' : '';

    const propertyMarkup = `<div class="mp-deed ${sp.group}">
      <span class="mp-deed-band"></span>
      <b>${esc(sp.name)}</b>
      <small>${sp.price ? 'Purchase price $' + sp.price : 'Board space'}</small>
      ${sp.owner ? `<p>Owned by <strong>${esc(player(sp.owner))}</strong>${sp.mortgaged ? ' · <span class="mp-mort-tag">Mortgaged</span>' : ''}${sp.houseCost && complete ? ' · <span class="mp-set-badge">★ Complete set</span>' : ''}</p>` : (sp.price ? '<p>Available for purchase</p>' : '')}
      ${sp.houseCost ? `<small>House / hotel: $${sp.houseCost} each<br>${sp.buildings === 5 ? '🏨 Hotel' : sp.buildings + ' house' + (sp.buildings === 1 ? '' : 's')} · ${setInfo}</small>` : ''}
      ${sp.rents ? `<div class="mp-rents"><span>Title Deed Rent</span>${sp.rents.map((rent, n) => `<span class="${sp.buildings === n && sp.owner ? 'active-rent' : ''}">${n === 0 ? 'Base' : n === 5 ? 'Hotel' : n + ' house' + (n === 1 ? '' : 's')} <b>$${rent}</b></span>`).join('')}</div>` : sp.group === 'rail' ? '<small>Rent: $25 / $50 / $100 / $200 for 1–4 railroads.</small>' : sp.group === 'utility' ? '<small>Rent: 4× the dice, or 10× with both utilities.</small>' : ''}
    </div>${active && mine && !s.paused && !ctx.readOnly && ['roll', 'end', 'buy', 'auction'].includes(m.stage) ? `<div class="mp-property-actions">${sp.houseCost && m.stage !== 'auction' ? `<button class="mp-build-btn" data-action="build" ${canBuild ? '' : 'disabled'}>🏠 Build · $${sp.houseCost}</button><button data-action="sell" ${canSell ? '' : 'disabled'}>Sell building</button>` : ''}<button data-action="${sp.mortgaged ? 'unmortgage' : 'mortgage'}" ${canMortgage && (m.stage !== 'auction' || !sp.mortgaged) ? '' : 'disabled'}>${sp.mortgaged ? 'Lift mortgage' : 'Mortgage'}</button></div>${hint ? `<p class="mp-build-hint">${hint}</p>` : ''}` : ''}`;
    if ($('mpProperty').dataset.markup !== propertyMarkup) {
      $('mpProperty').innerHTML = propertyMarkup;
      $('mpProperty').dataset.markup = propertyMarkup;
    }
    $('mpProperty').querySelectorAll('button').forEach((b) => { b.onclick = () => action(b.dataset.action, selected); });

    renderStats(m);

    const own = m.spaces.map((sp, i) => ({ sp, i })).filter((x) => x.sp.owner === s.me.id);
    const counter = active && m.stage === 'trade' && m.trade?.to === s.me.id;
    const opponents = m.seats.filter((id) => id !== s.me.id && m.players[id] && !m.players[id].out && (!counter || id === m.trade.from));
    const choices = (items) => (items.length ? items.map((x) => `<label class="mp-choice"><input type="checkbox" value="${x.i}"> <span>${esc(x.sp.name)}${x.sp.mortgaged ? ' · mortgaged' : ''}</span></label>`).join('') : '<p class="mp-empty">No properties</p>');
    const tradeKey = JSON.stringify([active, m.stage, m.trade, s.me.id, own.map((x) => [x.i, x.sp.mortgaged]), opponents, m.spaces.map((x) => [x.owner, x.mortgaged])]);
    if ($('mpTrade').dataset.key !== tradeKey) {
      $('mpTrade').dataset.key = tradeKey;
      const comparison = counter ? `<div class="mp-trade-compare">${[['You receive',m.trade.give],['You give',m.trade.receive]].map(([label, ids]) => `<div><b>${label}</b>${ids.map((i) => `<div class="mp-deed ${esc(m.spaces[i].group)}"><span class="mp-deed-band"></span><strong>${esc(m.spaces[i].name)}</strong><small>List $${m.spaces[i].price}${m.spaces[i].mortgaged ? ' · Mortgaged' : ''}${m.spaces[i].rents ? ' · Base rent $' + m.spaces[i].rents[0] : ''}</small></div>`).join('') || '<small>No properties</small>'}</div>`).join('')}</div>` : '';
      $('mpTrade').innerHTML = active && (['roll', 'end'].includes(m.stage) || counter) && opponents.length ? `${comparison}<details class="mp-trade"><summary>🤝 ${counter ? 'Counter offer' : 'Offer a trade'}</summary><label>Player<select id="mpTarget">${opponents.map((id) => `<option value="${esc(id)}">${esc(player(id))}</option>`).join('')}</select></label><div class="mp-trade-label">Your properties</div><div id="mpGive" class="mp-choices">${choices(own)}</div><div class="mp-trade-label">Their properties</div><div id="mpReceive" class="mp-choices"></div><label>You add $<input id="mpCash" type="number" min="0" step="1" value="${counter ? m.trade.request : 0}"></label><label>They add $<input id="mpRequest" type="number" min="0" step="1" value="${counter ? m.trade.cash : 0}"></label><p id="mpTradeValue" aria-live="polite"></p><button id="mpOffer">${counter ? 'Send counter' : 'Send offer'}</button></details>` : '';
      if ($('mpOffer')) {
        const updateValue = () => {
          const model = S.monopoly;
          const value = (id, cashId) => [...$(id).querySelectorAll('input:checked')].reduce((sum, input) => {
            const deed = model.spaces[Number(input.value)];
            return sum + (deed.mortgaged ? Math.floor(deed.price / 2) : deed.price);
          }, Math.max(0, Number($(cashId).value) || 0));
          $('mpCash').max = model.players[S.me.id].money;
          $('mpRequest').max = model.players[$('mpTarget').value]?.money ?? 0;
          $('mpTradeValue').textContent = `Estimated value (list price; mortgaged deeds at half): You offer $${value('mpGive', 'mpCash')} · They offer $${value('mpReceive', 'mpRequest')}`;
        };
        const refresh = () => { $('mpReceive').innerHTML = choices(S.monopoly.spaces.map((sp, i) => ({ sp, i })).filter((x) => x.sp.owner === $('mpTarget').value)); updateValue(); };
        $('mpTarget').onchange = refresh; refresh();
        if (counter) {
          $('mpGive').querySelectorAll('input').forEach((el) => { el.checked = m.trade.receive.includes(Number(el.value)); });
          $('mpReceive').querySelectorAll('input').forEach((el) => { el.checked = m.trade.give.includes(Number(el.value)); });
          updateValue();
        }
        $('mpTrade').oninput = updateValue;
        $('mpTrade').onchange = updateValue;
        $('mpOffer').onclick = () => { if (!$('mpCash').reportValidity() || !$('mpRequest').reportValidity()) return; const values = (id) => [...$(id).querySelectorAll('input:checked')].map((o) => Number(o.value)); ctx.quiet(ctx.act(counter ? 'counter_trade' : 'trade', { give: values('mpGive'), receive: values('mpReceive'), target: $('mpTarget').value, cash: Number($('mpCash').value), request: Number($('mpRequest').value) })); };
      }
    }
    if ($('mpCash')) { $('mpCash').max = m.players[s.me.id].money; $('mpRequest').max = m.players[$('mpTarget').value]?.money ?? 0; }

    // 2D token stepping, visual player clues (#538) + stepping glow
    const layer = $('mpTokens');
    const winId2d = s.phase === 'over' ? (s.winner || m.seats.find((id) => m.players[id] && !m.players[id].out)) : null;
    m.seats.forEach((id, seat) => {
      const p = m.players[id]; if (!p) return;
      let el = document.getElementById('mpToken' + seat);
      const created = !el;
      const isMe = id === s.me?.id;
      const isTurn = s.phase === 'playing' && id === s.turn;
      const isWinner = s.phase === 'over' && id === winId2d;
      const tagText = isWinner ? '👑' : isMe ? 'YOU' : player(id).slice(0, 4);
      if (!el) {
        el = document.createElement('div');
        el.id = 'mpToken' + seat;
        el.className = 'mp-token';
        el.style.setProperty('--token', colors[seat % colors.length]);
        el.innerHTML = `<span>${tokenIcons[seat % tokenIcons.length]}</span><b class="mp-tok-tag"></b>`;
        layer.append(el);
        placeToken(el, p.position, seat, !!p.jail);
        tokenPos[id] = p.position;
      }
      el.classList.toggle('is-me', isMe);
      el.classList.toggle('is-turn', isTurn);
      el.classList.toggle('is-winner', isWinner);
      const tagEl = el.querySelector('.mp-tok-tag');
      if (tagEl && tagEl.textContent !== tagText) tagEl.textContent = tagText;
      el.style.opacity = p.out ? '.3' : '1';
      if (!created && m.move && m.move.player === id && m.rollId !== lastRoll && (m.move.id == null || m.move.id === m.rollId)) {
        placeToken(el, m.move.from, seat, false);
        const to = p.position, generation = generations[id] = (generations[id] || 0) + 1;
        const path = m.move.path || [{ from: tokenPos[id], to, jump: false }], steps = [];
        for (const segment of path) {
          const distance = (segment.to - segment.from + 40) % 40;
          const back = (segment.from - segment.to + 40) % 40;
          if (segment.jump && back > 0 && back <= 4) {
            for (let k = 1; k <= back; k++) steps.push((segment.from - k + 40) % 40);
          } else if (segment.jump || distance > 12) {
            steps.push(segment.to);
          } else {
            for (let k = 1; k <= distance; k++) steps.push((segment.from + k) % 40);
          }
        }
        steps.forEach((dest, k) => timers.push(setTimeout(() => {
          if (generations[id] !== generation || !el.isConnected) return;
          placeToken(el, dest, seat, k === steps.length - 1 && !!p.jail);
          el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
          flashTile2d(dest, colors[seat % colors.length]);
          if (mode2d || !gl) {
            playSfx(k === steps.length - 1 ? 'land' : 'step', k);
            if (k === steps.length - 1 && S?.monopoly?.spaces[dest]?.owner === S?.me?.id && id !== S.me.id) floatAtTile(dest, 'Your property', 'gold');
          }
        }, (k + 1) * 165)));
        tokenPos[id] = to;
      } else if (tokenPos[id] !== p.position) {
        generations[id] = (generations[id] || 0) + 1;
        placeToken(el, p.position, seat, !!p.jail);
        tokenPos[id] = p.position;
      }
    });
    lastRoll = m.rollId;
  }

  function openHoldModal(idx) {
    const modal = $('mpHoldModal'), m = S?.monopoly;
    if (!modal || !m) return;
    const sp = m.spaces[idx];
    if (!sp || !sp.price) return;
    const mine = sp.owner === S.me?.id, active = S.turn === S.me?.id && S.phase === 'playing' && !S.paused && !ctx?.readOnly && !S.me?.spectator;
    const group = m.spaces.filter((x) => x.group && x.group === sp.group);
    const ownedInGrp = sp.owner && group.length ? group.filter((x) => x.owner === sp.owner).length : 0;
    const complete = !!(sp.group && group.length && group.every((x) => x.owner === sp.owner));
    const clear = group.every((x) => !x.mortgaged);
    const money = m.players?.[S.me?.id]?.money || 0;
    const min = group.length ? Math.min(...group.map((x) => x.buildings)) : 0;
    const max = group.length ? Math.max(...group.map((x) => x.buildings)) : 0;
    const canBuild = !!(active && mine && sp.houseCost && complete && clear && sp.buildings < 5 && sp.buildings <= min && money >= sp.houseCost && m.stage !== 'auction');
    const canSell = !!(active && mine && sp.buildings && sp.buildings >= max && m.stage !== 'auction');
    const canMortgage = !!(active && mine && (sp.mortgaged ? money >= Math.ceil(sp.price / 2 * 1.1) : group.every((x) => !x.buildings)) && (m.stage !== 'auction' || !sp.mortgaged));
    const hasBand = !!(sp.group && sp.group !== 'rail' && sp.group !== 'utility');
    const hint = !mine ? (sp.owner ? `Owned by ${player(sp.owner)}` : 'Unowned property')
      : !active ? 'Manage properties on your turn.'
      : sp.houseCost && !complete ? `Own all ${group.length} in this colour set to build (${ownedInGrp}/${group.length}).`
      : sp.houseCost && !clear ? 'Lift mortgages in this group before building.'
      : sp.houseCost && sp.buildings > min ? 'Build evenly across the colour group.'
      : sp.houseCost && sp.buildings < 5 && money < sp.houseCost ? `Need $${sp.houseCost} to build.`
      : '';
    modal.innerHTML = `<div class="mp-hold-card ${esc(sp.group || '')}">
      ${hasBand ? '<span class="mp-hold-band"></span>' : ''}
      <div class="mp-hold-head"><strong>${esc(sp.name)}</strong><button type="button" class="mp-hold-close" aria-label="Close">✕</button></div>
      <p class="mp-hold-meta">${sp.owner ? `Owner: ${esc(player(sp.owner))}` : `Unowned · $${sp.price}`}${sp.houseCost ? ` · House $${sp.houseCost}` : ''}${sp.buildings ? ` · ${sp.buildings === 5 ? '🏨 Hotel' : sp.buildings + ' 🏠'}` : ''}${sp.mortgaged ? ' · Mortgaged' : ''}</p>
      ${mine ? `<div class="mp-hold-btns">
        ${sp.houseCost ? `<button type="button" class="primary" data-act="build" ${canBuild ? '' : 'disabled'}>🏠 Build ($${sp.houseCost})</button><button type="button" data-act="sell" ${canSell ? '' : 'disabled'}>Sell</button>` : ''}
        <button type="button" data-act="${sp.mortgaged ? 'unmortgage' : 'mortgage'}" ${canMortgage ? '' : 'disabled'}>${sp.mortgaged ? `Lift ($${Math.ceil(sp.price / 2 * 1.1)})` : `Mortgage (+$${Math.floor(sp.price / 2)})`}</button>
      </div>` : ''}
      ${hint ? `<p class="mp-hold-hint">${esc(hint)}</p>` : ''}
    </div>`;
    modal.hidden = false;
    modal.querySelector('.mp-hold-close').onclick = () => { modal.hidden = true; };
    modal.onclick = (e) => { if (e.target === modal) modal.hidden = true; };
    modal.querySelectorAll('[data-act]').forEach((btn) => {
      btn.onclick = () => {
        ctx.act(btn.dataset.act, { property: idx });
        modal.hidden = true;
      };
    });
  }

  return { mount, render, unmount, overDelay: 3400 };
})();
