UI.monopoly = (() => {
  let S, ctx, selected = 0, lastRoll = null, lastCardId = null, tokenPos = {}, prevMoney = {}, prevBuildings = {}, prevOwners = {}, timers = [], generations = {};
  let mode2d = false, overhead = false, orthographic = false, follow = true, gl = null, glLoading = false, glFailed = false, glSyncedOnce = false, cardTimer = 0, shortcutPending = false;
  const $ = (id) => document.getElementById(id);
  const special = { 0: '→', 2: '✉', 4: '$200', 7: '?', 10: '♜', 17: '✉', 20: '★', 22: '?', 30: '↘', 33: '✉', 36: '?', 38: '$100' };
  const colors = ['#e85b58', '#42a4d8', '#e5b544', '#8d69c9', '#4caf82', '#e67fa6'];
  const tokenIcons = ['🎩', '🏎', '⚓', '🐕', '🏆', '👑'];
  const tokenLabels = ['Top Hat', 'Roadster', 'Battleship', 'Scottie', 'Thimble', 'Crown'];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Synthesized tabletop acoustics via shared Snd engine (gracefully no-ops when muted)
  function playSfx(kind, pitchStep = 0) {
    if (!window.Snd?.play) return;
    if (kind === 'dice') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.45, vol: 0.85 });
        K.burst(d, t, { f: 1400, f1: 700, q: 1.4, vol: 0.2, tau: 0.025 });
        K.burst(d, t + 0.09, { f: 1900, f1: 950, q: 1.8, vol: 0.24, tau: 0.022 });
        K.mode(d, t + 0.16, 460, 0.12, 0.045);
        K.burst(d, t + 0.28, { f: 2200, f1: 1100, q: 2.0, vol: 0.18, tau: 0.018 });
        K.mode(d, t + 0.3, 520, 0.09, 0.04);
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
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.55, vol: 0.75 });
        K.mode(d, t, 880, 0.14, 0.14);
        K.mode(d, t + 0.07, 1174.6, 0.16, 0.18);
        K.mode(d, t + 0.14, 1567.9, 0.14, 0.24);
      });
    } else if (kind === 'cash_out') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.35, vol: 0.65 });
        K.mode(d, t, 310, 0.14, 0.08, { f1: 210 });
        K.mode(d, t + 0.06, 220, 0.12, 0.1, { f1: 165 });
      });
    } else if (kind === 'card') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.5, vol: 0.78 });
        K.burst(d, t, { type: 'bandpass', f: 900, f1: 2800, q: 1.0, vol: 0.18, dur: 0.14, tau: 0.03 });
        K.mode(d, t + 0.12, 659.25, 0.13, 0.14);
        K.mode(d, t + 0.2, 987.77, 0.14, 0.22);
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

  function xy(i) {
    if (i <= 10) return [10 - i, 10];
    if (i <= 20) return [0, 20 - i];
    if (i <= 30) return [i - 20, 0];
    return [10, i - 30];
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
    const [gx, gy] = xy(pos);
    spawnFloat(text, kind, (gx + 0.5) * 100 / 11, (gy + 0.5) * 100 / 11);
  }

  function floatAtTile(tileIdx, text, kind) {
    if (gl && !mode2d) {
      const p = gl.projectTile(tileIdx);
      spawnFloat(text, kind, p.x * 100, p.y * 100 - 5);
      return;
    }
    const [gx, gy] = xy(tileIdx);
    spawnFloat(text, kind, (gx + 0.5) * 100 / 11, (gy + 0.5) * 100 / 11);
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
    timers.forEach(clearTimeout); timers = [];
    clearTimeout(cardTimer); cardTimer = 0;
    lastRoll = null; lastCardId = null; tokenPos = {}; prevMoney = {}; prevBuildings = {}; prevOwners = {}; generations = {}; selected = 0;
    glFailed = false; glSyncedOnce = false; overhead = false; orthographic = false; follow = true; shortcutPending = false;
    try { mode2d = localStorage.getItem('monopoly.view') === '2d'; } catch { mode2d = false; }

    main.innerHTML = `<div class="mp">
      <div class="mp-toolbar">
        <span id="mpTurnBadge" class="mp-turn-badge"></span>
        <div class="mp-heading-tools">
          <div id="mpDice" class="mp-dice" aria-label="Dice"></div>
          <button id="mpFocus" class="mp-view" type="button" title="Zoom camera onto your token" hidden>🎯 Focus</button>
          <button id="mpFollow" class="mp-view is-on" type="button" aria-pressed="true" title="Automatically rotate and follow board moves" hidden>🎥 Smart Cam</button>
          <button id="mpProjection" class="mp-view" type="button" aria-pressed="false" title="Switch to a distortion-free board inspection view" hidden>Inspect 3D</button>
          <button id="mpTilt" class="mp-view" type="button" title="Toggle angled or overhead 3D camera" hidden>Overhead</button>
          <button id="mpResetCam" class="mp-view" type="button" title="Reset to full 3D board view" hidden>↺ Reset</button>
          <button id="mpView" class="mp-view" type="button" aria-pressed="false">2D view</button>
        </div>
      </div>
      <div class="mp-stage-wrap">
        <div id="mp3d" class="mp-3d" ${mode2d ? 'hidden' : ''}>
          <div id="mp3dHint" class="mp-3d-hint" aria-hidden="true">Drag to orbit · Scroll to zoom · Click a space</div>
        </div>
        <div class="mp-scene" id="mpScene" ${mode2d ? '' : 'hidden'}>
          <div class="mp-board" id="mpBoard">
            <div class="mp-center">
              <div class="mp-deck mp-deck-chance" aria-hidden="true"><span>?</span><small>CHANCE</small></div>
              <div class="mp-deck mp-deck-chest" aria-hidden="true"><span>✉</span><small>COMMUNITY<br>CHEST</small></div>
              <div class="mp-center-inner"><small>THE CLASSIC GAME OF</small><strong>MONOPOLY</strong><span>BUY · BUILD · WIN</span><div class="mp-center-art">♜ &nbsp; ◆ &nbsp; ♜</div></div>
            </div>
            <div id="mpTiles"></div>
            <div id="mpTokens"></div>
          </div>
        </div>
        <div id="mpSpacePreview" class="mp-space-preview" aria-hidden="true" hidden></div>
        <div id="mpFloatLayer" class="mp-float-layer" aria-hidden="true"></div>
        <div id="mpCardPopup" class="mp-card-popup" role="status" aria-live="polite" hidden></div>
      </div>
      <div class="mp-controls"><p id="mpMessage" role="status" aria-live="polite"></p><div id="mpActions"></div></div>
    </div>`;

    window.removeEventListener('keydown', onKey);
    window.addEventListener('keydown', onKey);

    $('mpView').onclick = () => {
      mode2d = !mode2d;
      try { localStorage.setItem('monopoly.view', mode2d ? '2d' : '3d'); } catch {}
      applyViewMode(true);
    };
    $('mpFocus').onclick = () => {
      if (!gl || !S?.monopoly) return;
      pauseFollow();
      overhead = false;
      $('mpTilt').textContent = 'Overhead';
      const targetId = S.monopoly.players[S.me?.id] ? S.me.id : S.turn;
      if (targetId) gl.focusPlayer(targetId);
    };
    $('mpFollow').onclick = () => {
      if (!gl) return;
      follow = !follow;
      if (follow && orthographic) { orthographic = false; gl.setOrthographic(false); updateProjectionButton(); }
      overhead = false;
      $('mpTilt').textContent = 'Overhead';
      gl.setFollow(follow);
      $('mpFollow').classList.toggle('is-on', follow);
      $('mpFollow').setAttribute('aria-pressed', String(follow));
    };
    function updateProjectionButton() {
      $('mpProjection').setAttribute('aria-pressed', String(orthographic));
      $('mpProjection').textContent = orthographic ? 'Perspective' : 'Inspect 3D';
    }
    $('mpProjection').onclick = () => {
      if (!gl) return;
      pauseFollow();
      orthographic = !orthographic;
      overhead = orthographic;
      gl.setOrthographic(orthographic);
      $('mpTilt').textContent = overhead ? 'Angled' : 'Overhead';
      updateProjectionButton();
    };
    $('mpTilt').onclick = () => {
      if (!gl) return;
      pauseFollow();
      overhead = !overhead;
      gl.setOverhead(overhead);
      $('mpTilt').textContent = overhead ? 'Angled' : 'Overhead';
    };
    $('mpResetCam').onclick = () => {
      if (!gl) return;
      pauseFollow();
      overhead = false;
      $('mpTilt').textContent = 'Overhead';
      gl.resetCamera();
    };

    side.innerHTML = `<div class="panel mp-panel">
      <div class="mp-panel-title">THE TABLE <span>✦</span></div>
      <div id="mpPlayers"></div>
      <div class="mp-panel-title">PROPERTY DETAILS <span>↗</span></div>
      <label class="mp-space-picker">Inspect a board space <select id="mpSpaceSelect"></select></label>
      <div id="mpProperty"></div>
      <div id="mpTrade"></div>
      <details class="mp-stats"><summary>📈 Game statistics</summary><div id="mpStats"></div></details>
      <p class="mp-note">Tap any board space or player card to inspect & focus the 3D view. Build evenly across a complete colour group. Buildings sell for half price.</p>
    </div>`;
    $('mpSpaceSelect').onchange = (e) => {
      selected = Number(e.target.value);
      pauseFollow();
      if (gl && !mode2d) {
        gl.setSelected(selected);
        gl.focusTile(selected);
        overhead = false;
        $('mpTilt').textContent = 'Overhead';
      }
      render(S, ctx);
    };
  }

  function playerNamesMap(m) {
    const out = {};
    for (const id of m.seats) out[id] = player(id);
    return out;
  }

  function applyViewMode(syncNow = false) {
    const show3d = !mode2d && !!gl;
    const waiting3d = !mode2d && !glFailed && !gl;
    const el3d = $('mp3d'), el2d = $('mpScene');
    const was3dHidden = el3d ? el3d.hidden : true;
    if (el3d) el3d.hidden = !(show3d || waiting3d);
    if (el2d) {
      el2d.hidden = show3d || waiting3d;
      el2d.classList.toggle('mp-flat', !show3d && !waiting3d && mode2d);
    }
    for (const id of ['mpFocus', 'mpFollow', 'mpProjection', 'mpTilt', 'mpResetCam']) {
      const btn = $(id);
      if (btn) btn.hidden = !show3d;
    }
    const viewBtn = $('mpView');
    if (viewBtn) {
      viewBtn.hidden = glFailed;
      viewBtn.textContent = show3d ? 'Top 2D' : '3D view';
      viewBtn.setAttribute('aria-pressed', String(!show3d));
    }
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

  function previewSpace(index) {
    const preview = $('mpSpacePreview');
    const space = S?.monopoly?.spaces[index];
    if (!preview) return;
    if (!space) { preview.hidden = true; return; }
    const ownerIdx = space.owner ? S.monopoly.seats.indexOf(space.owner) : -1;
    const ownerDot = ownerIdx >= 0 ? `<i class="mp-prev-dot" style="background:${colors[ownerIdx % colors.length]}"></i>` : '';
    const details = [space.price ? `$${space.price}` : 'Board space'];
    if (space.owner) details.push(`${player(space.owner)}`);
    else if (space.price) details.push('Available');
    if (space.buildings) details.push(space.buildings === 5 ? '🏨 Hotel' : `${space.buildings} 🏠`);
    if (space.mortgaged) details.push('Mortgaged');
    const rentLine = space.rents && space.owner ? ` · Rent $${space.rents[space.buildings || 0]}` : '';
    preview.className = `mp-space-preview ${space.group || ''}`;
    preview.innerHTML = `${space.group && space.group !== 'rail' && space.group !== 'utility' ? '<span class="mp-prev-band"></span>' : ''}<strong>${ownerDot}${esc(space.name)}</strong><span>${esc(details.join(' · ') + rentLine)}</span>`;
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
          overhead = false; $('mpTilt').textContent = 'Overhead';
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
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
        e.target?.closest?.('input, textarea, select, button, a, [contenteditable]:not([contenteditable="false"])') ||
        ['modal', 'chatPanel', 'prefsPanel', 'gameMenu'].some((id) => $(id)?.hidden === false)) return;
    if (S?.phase !== 'playing' || S.paused || !ctx?.myTurn || ctx.readOnly || S.me?.spectator || S.me?.eliminated || shortcutPending) return;
    const stage = S.monopoly.stage, key = e.key.toLowerCase();
    const type = key === 'enter' && ['roll', 'end'].includes(stage) ? stage : key === 'r' && stage === 'roll' ? 'roll' : key === 'b' && stage === 'buy' ? 'buy' : null;
    const button = type && $('mpActions')?.querySelector(`[data-action="${type}"]:not(:disabled)`);
    if (!button) return;
    e.preventDefault();
    shortcutPending = true;
    button.click();
    timers.push(setTimeout(() => { shortcutPending = false; }, 1200));
  }

  function unmount() {
    window.removeEventListener('keydown', onKey);
    timers.forEach(clearTimeout); timers = [];
    clearTimeout(cardTimer); cardTimer = 0;
    cleanup3d();
    S = null; ctx = null;
  }

  function player(id) { return ctx.player(id)?.name || 'Player'; }
  function placeToken(el, pos, seat) {
    const [x, y] = xy(pos), dx = (seat % 3 - 1) * 1.45, dy = (Math.floor(seat / 3) - .5) * 2;
    el.style.left = `${(x + .5) * 100 / 11 + dx}%`;
    el.style.top = `${(y + .5) * 100 / 11 + dy}%`;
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

    if (!mode2d && !gl && !glLoading && !glFailed) init3d(m.spaces);
    else applyViewMode();

    // Update turn pill & active-turn controls glow (#513)
    const turnSeat = m.seats.indexOf(s.turn);
    const turnBadge = $('mpTurnBadge');
    if (turnBadge) {
      if (s.phase === 'playing' && turnSeat >= 0) {
        const dotCol = colors[turnSeat % colors.length];
        turnBadge.classList.toggle('is-mine', active);
        turnBadge.innerHTML = `<i style="background:${dotCol}"></i><b>${esc(player(s.turn))}</b>${active ? ' · YOUR TURN' : '’s turn'}`;
        turnBadge.hidden = false;
      } else {
        turnBadge.hidden = true;
      }
    }
    const ctrlBar = $('mpMessage')?.closest('.mp-controls');
    if (ctrlBar) ctrlBar.classList.toggle('is-my-turn', active && !s.paused && !ctx.readOnly && !s.me?.spectator);

    if (lastRoll === null || newRoll) {
      const total = (m.dice[0] || 0) + (m.dice[1] || 0);
      $('mpDice').innerHTML = m.dice.map((n) => `<span class="mp-die-face ${newRoll ? 'mp-die-rolling' : ''}">${['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][n - 1]}</span>`).join('')
        + `<span class="mp-dice-sum">${total}</span>`;
      if (newRoll) playSfx('dice');
    }
    $('mpDice').setAttribute('aria-label', `Dice: ${m.dice.join(' and ')}`);
    const diceAction = active && !s.paused && !ctx.readOnly && !s.me?.spectator && (m.stage === 'roll' ? 'Click dice to roll' : m.stage === 'end' ? 'Click dice to end turn' : '');
    $('mp3dHint').textContent = `Drag to orbit · Scroll to zoom · ${diceAction || 'Click a space to inspect'}`;
    $('mpMessage').textContent = active ? m.message : `${player(s.turn)}'s turn · ${m.message}`;

    let actions = '';
    if (active && m.stage === 'roll') {
      const me = m.players[s.me.id];
      actions = `<button class="primary mp-roll-btn" data-action="roll">🎲 ${me.jail ? 'Try doubles' : 'Roll dice'} <small>(Enter / R)</small></button>`;
      if (me.jail) actions += `<button data-action="pay_jail" ${me.money < 50 ? 'disabled' : ''}>Pay $50</button>${me.jailCards ? '<button data-action="use_jail_card">Use jail card</button>' : ''}`;
    }
    if (active && m.stage === 'buy') actions = `<button class="primary" data-action="buy" ${m.players[s.me.id].money < m.spaces[m.players[s.me.id].position].price ? 'disabled' : ''}>Buy for $${m.spaces[m.players[s.me.id].position].price} <small>(B)</small></button><button data-action="decline">Auction / Pass</button>`;
    if (active && m.stage === 'end') actions = '<button class="primary" data-action="end">End turn → <small>(Enter)</small></button>';
    if (active && m.stage === 'auction') actions = `<label class="mp-bid-wrap">Bid $ <input id="mpBid" type="number" min="${m.auction.bid + 1}" max="${m.players[s.me.id].money}" value="${m.auction.bid + 10}"></label><button class="primary" data-action="bid">Bid</button><button data-action="pass">Pass</button>`;
    if (active && m.stage === 'trade') actions = '<button class="primary" data-action="accept_trade">Accept trade</button><button data-action="reject_trade">Decline</button>';
    if ($('mpActions').dataset.markup !== actions) {
      $('mpActions').innerHTML = actions;
      $('mpActions').dataset.markup = actions;
    }
    $('mpActions').querySelectorAll('button').forEach((b) => {
      b.onclick = () => (b.dataset.action === 'bid'
        ? ctx.quiet(ctx.act('bid', { amount: Number($('mpBid').value) }))
        : action(b.dataset.action));
    });
    if (m.auction) $('mpMessage').textContent = `Auction: ${m.spaces[m.auction.property].name} · ${m.auction.high ? player(m.auction.high) + ' bid $' + m.auction.bid : 'No bids yet'} · ${player(s.turn)} to bid`;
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

    // Detect cash deltas, rent coin transfers, purchases & builds for rich 3D animations + SFX (#497, #517)
    const isInitial = lastRoll === null;
    let playedCashSfx = false;
    const payers = [], payees = [];
    m.seats.forEach((id) => {
      const p = m.players[id];
      if (!p) return;
      if (!isInitial && prevMoney[id] !== undefined && p.money !== prevMoney[id]) {
        const diff = p.money - prevMoney[id];
        if (diff < 0) payers.push(id);
        else if (diff > 0) payees.push(id);
        const delay = newRoll ? 850 : 40;
        timers.push(setTimeout(() => {
          if (!S) return;
          floatAtPlayer(id, `${diff > 0 ? '+' : '-'}$${Math.abs(diff)}`, diff > 0 ? 'gain' : 'loss');
          if (!playedCashSfx) {
            playedCashSfx = true;
            playSfx(diff > 0 ? 'cash_in' : 'cash_out');
          }
        }, delay));
      }
      prevMoney[id] = p.money;
    });
    if (!isInitial && (payers.length || payees.length) && gl && !mode2d) {
      const delay = newRoll ? 820 : 40;
      const fromId = payers[0] || null;
      const toId = payees[0] || null;
      timers.push(setTimeout(() => {
        if (!S || !gl || mode2d) return;
        gl.triggerCoinStream?.(fromId, toId, fromId && toId ? 8 : 5);
      }, delay));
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

    // Keep 2D board synchronized for fallback / Top 2D toggle
    const focusedTile = document.activeElement?.closest('#mpTiles button')?.dataset.index;
    const tileMarkup = m.spaces.map((sp, i) => {
      const [x, y] = xy(i), owner = m.seats.indexOf(sp.owner), b = sp.buildings, landed = m.move && m.move.to === i;
      return `<button class="mp-tile ${i % 10 === 0 ? 'corner' : ''} ${selected === i ? 'selected' : ''} ${landed ? 'landed' : ''} ${sp.group} ${i > 0 && i < 10 ? 'mp-bottom' : i > 10 && i < 20 ? 'mp-left' : i > 20 && i < 30 ? 'mp-top' : i > 30 ? 'mp-right' : ''}" style="left:${x * 100 / 11}%;top:${y * 100 / 11}%;${owner >= 0 ? `--owner-color:${colors[owner % colors.length]};` : ''}" data-index="${i}" aria-pressed="${selected === i}" aria-label="${esc([sp.name, sp.price ? 'Price $' + sp.price : '', sp.owner ? 'Owned by ' + player(sp.owner) : sp.price ? 'Available for purchase' : '', b ? (b === 5 ? 'Hotel' : b + (b === 1 ? ' house' : ' houses')) : '', sp.mortgaged ? 'Mortgaged' : ''].filter(Boolean).join(', '))}" title="${esc(sp.name)}${sp.price ? ' · $' + sp.price : ''}${sp.owner ? ' · ' + esc(player(sp.owner)) : ''}${b ? ' · ' + (b === 5 ? 'Hotel' : b + ' houses') : ''}"><span class="mp-band"></span><span class="mp-tile-name">${esc(sp.name)}</span><span class="mp-price">${sp.price ? '$' + sp.price : special[i] || '✦'}</span>${owner >= 0 ? `<i class="mp-owner" style="background:${colors[owner]}"></i>` : ''}${b ? `<span class="mp-buildings">${b === 5 ? '<i class="hotel"></i>' : '<i></i>'.repeat(b)}</span>` : ''}${sp.mortgaged ? '<span class="mp-mortgage">M</span>' : ''}</button>`;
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
    $('mpTiles').querySelectorAll('button').forEach((b) => {
      b.onfocus = () => previewSpace(Number(b.dataset.index));
      b.onblur = () => previewSpace(-1);
      b.onmouseenter = () => previewSpace(Number(b.dataset.index));
      b.onmouseleave = () => { if (document.activeElement !== b) previewSpace(-1); };
      b.onclick = () => {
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
      const summary = `${loc} · ${estate.length}p${houses ? ` · ${houses}🏠` : ''}${hotels ? ` · ${hotels}🏨` : ''}`;
      return `<button type="button" class="mp-player ${s.turn === id ? 'current' : ''} ${p.out ? 'bankrupt' : ''}" data-player="${esc(id)}" style="--seat-color:${col}" title="${esc(player(id))} (${tokenLabels[i % tokenLabels.length]}) — click to focus 3D camera">
        <span class="mp-player-badge" style="background:${col}">${tokenIcons[i % tokenIcons.length]}</span>
        <span class="mp-player-info"><b>${esc(player(id))}</b><small>${esc(summary)}</small></span>
        <strong class="mp-cash">$${p.money}</strong>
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
          overhead = false;
          $('mpTilt').textContent = 'Overhead';
        }
        render(S, ctx);
      };
    });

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
      ${sp.owner ? `<p>Owned by <strong>${esc(player(sp.owner))}</strong>${sp.mortgaged ? ' · <span class="mp-mort-tag">Mortgaged</span>' : ''}</p>` : (sp.price ? '<p>Available for purchase</p>' : '')}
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
    const opponents = m.seats.filter((id) => id !== s.me.id && m.players[id] && !m.players[id].out);
    const choices = (items) => (items.length ? items.map((x) => `<label class="mp-choice"><input type="checkbox" value="${x.i}"> <span>${esc(x.sp.name)}${x.sp.mortgaged ? ' · mortgaged' : ''}</span></label>`).join('') : '<p class="mp-empty">No properties</p>');
    const tradeKey = JSON.stringify([active, m.stage, s.me.id, own.map((x) => [x.i, x.sp.mortgaged]), opponents, m.spaces.map((x) => [x.owner, x.mortgaged])]);
    if ($('mpTrade').dataset.key !== tradeKey) {
      $('mpTrade').dataset.key = tradeKey;
      $('mpTrade').innerHTML = active && ['roll', 'end'].includes(m.stage) && opponents.length ? `<details class="mp-trade"><summary>🤝 Offer a trade</summary><label>Player<select id="mpTarget">${opponents.map((id) => `<option value="${esc(id)}">${esc(player(id))}</option>`).join('')}</select></label><div class="mp-trade-label">Your properties</div><div id="mpGive" class="mp-choices">${choices(own)}</div><div class="mp-trade-label">Their properties</div><div id="mpReceive" class="mp-choices"></div><label>You add $<input id="mpCash" type="number" min="0" value="0"></label><label>They add $<input id="mpRequest" type="number" min="0" value="0"></label><button id="mpOffer">Send offer</button></details>` : '';
      if ($('mpOffer')) {
        const refresh = () => { $('mpReceive').innerHTML = choices(m.spaces.map((sp, i) => ({ sp, i })).filter((x) => x.sp.owner === $('mpTarget').value)); };
        $('mpTarget').onchange = refresh; refresh();
        $('mpOffer').onclick = () => { const values = (id) => [...$(id).querySelectorAll('input:checked')].map((o) => Number(o.value)); ctx.quiet(ctx.act('trade', { give: values('mpGive'), receive: values('mpReceive'), target: $('mpTarget').value, cash: Number($('mpCash').value), request: Number($('mpRequest').value) })); };
      }
    }

    // 2D token stepping + stepping glow
    const layer = $('mpTokens');
    m.seats.forEach((id, seat) => {
      const p = m.players[id]; if (!p) return;
      let el = document.getElementById('mpToken' + seat);
      const created = !el;
      if (!el) {
        el = document.createElement('div');
        el.id = 'mpToken' + seat;
        el.className = 'mp-token';
        el.style.setProperty('--token', colors[seat % colors.length]);
        el.innerHTML = `<span>${tokenIcons[seat % tokenIcons.length]}</span>`;
        layer.append(el);
        placeToken(el, p.position, seat);
        tokenPos[id] = p.position;
      }
      el.style.opacity = p.out ? '.3' : '1';
      if (!created && m.move && m.move.player === id && m.rollId !== lastRoll && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        placeToken(el, m.move.from, seat);
        const to = p.position, generation = generations[id] = (generations[id] || 0) + 1;
        const path = m.move.path || [{ from: tokenPos[id], to, jump: false }], steps = [];
        for (const segment of path) {
          const distance = (segment.to - segment.from + 40) % 40;
          if (segment.jump || distance > 12) steps.push(segment.to);
          else for (let k = 1; k <= distance; k++) steps.push((segment.from + k) % 40);
        }
        steps.forEach((dest, k) => timers.push(setTimeout(() => {
          if (generations[id] !== generation || !el.isConnected) return;
          placeToken(el, dest, seat);
          el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
          flashTile2d(dest, colors[seat % colors.length]);
          if (mode2d || !gl) {
            playSfx(k === steps.length - 1 ? 'land' : 'step', k);
            if (k === steps.length - 1 && S?.monopoly?.spaces[dest]?.owner === S?.me?.id && id !== S.me.id) floatAtTile(dest, 'Your property', 'gold');
          }
        }, (k + 1) * 125)));
        tokenPos[id] = to;
      } else if (tokenPos[id] !== p.position) {
        generations[id] = (generations[id] || 0) + 1;
        placeToken(el, p.position, seat);
        tokenPos[id] = p.position;
      }
    });
    lastRoll = m.rollId;
  }

  return { mount, render, unmount };
})();
