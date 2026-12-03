UI.monopoly = (() => {
  let S, ctx, selected = 0, lastRoll = null, lastCardId = null, lastAuctionKey = null, hoverIdx = -1, celebratedOver = false, tokenPos = {}, prevMoney = {}, prevBuildings = {}, prevOwners = {}, timers = [], generations = {}, shownPos = {}, shownJail = {};
  let mode2d = false, orthographic = false, follow = true, showOwners = false, autoRoll = false, autoRollTimer = 0, lastAutoRollId = null, autoEnd = false, autoEndTimer = 0, lastAutoEndKey = null, animBusyUntil = 0, camIdleTimer = 0, gl = null, glLoading = false, glFailed = false, glSyncedOnce = false, cardTimer = 0, diceTimers = [], shortcutPending = false;
  let turnClock = 0, prevMyJail = false, holdIdx = -1;
  let previousEvents = null;
  function onDocPointerDown(e) {
    const m = $('mpAutoModal');
    if (m && !m.hidden && !e.target?.closest?.('#mpAutoWrap')) {
      m.hidden = true;
      $('mpAutoBtn')?.setAttribute('aria-expanded', 'false');
      scheduleAutoActions();
    }
  }
  const $ = (id) => document.getElementById(id);
  const special = { 0: '→', 2: '✉', 4: '$200', 7: '?', 10: '♜', 17: '✉', 20: '★', 22: '?', 30: '↘', 33: '✉', 36: '?', 38: '$100' };
  const colors = ['#eb2f2f', '#1592eb', '#eba60a', '#933ce6', '#12b568', '#eb3b8c'];
  const usd = (n) => Number(n || 0).toLocaleString('en-US');
  const tokenIcons = ['🎩', '🏎', '⚓', '🐕', '🏆', '👑'];
  const tokenLabels = ['Top Hat', 'Roadster', 'Battleship', 'Scottie', 'Thimble', 'Crown'];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isReducedMotion = () => !!(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || document.body.classList.contains('calm'));
  function disableAutoEnd() {
    if (!autoEnd) return;
    autoEnd = false;
    clearTimeout(autoEndTimer);
    autoEndTimer = 0;
    const box = $('mpAutoEnd');
    if (box) box.checked = false;
    scheduleAutoActions();
  }
  function openAutoModal(toggle = false) {
    const modal = $('mpAutoModal');
    const btn = $('mpAutoBtn');
    if (!modal || !S) return;
    const nextHidden = toggle ? !modal.hidden : false;
    modal.hidden = nextHidden;
    if (btn) btn.setAttribute('aria-expanded', String(!nextHidden));
    scheduleAutoActions();
  }
  function bindLongPress(el, onHold, allowContext = false) {
    if (!el) return;
    let holdTimer = 0, heldLong = false, startX = 0, startY = 0;
    el.onpointerdown = (e) => {
      if (e.button && e.button !== 0) return;
      heldLong = false;
      startX = e.clientX;
      startY = e.clientY;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        heldLong = true;
        onHold(e);
      }, 450);
    };
    el.onpointermove = (e) => {
      if (holdTimer && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) {
        clearTimeout(holdTimer);
        holdTimer = 0;
      }
    };
    el.onpointerup = el.onpointercancel = el.onpointerleave = () => { clearTimeout(holdTimer); holdTimer = 0; };
    if (allowContext) {
      el.oncontextmenu = (e) => { e.preventDefault(); onHold(e); };
    }
    return () => {
      if (!heldLong) return false;
      heldLong = false;
      return true;
    };
  }
  function setAutoPillState(wrap, armed, idleText, armedText) {
    if (!wrap) return;
    wrap.classList.toggle('is-armed', !!armed);
    const label = wrap.querySelector('span');
    if (label) label.textContent = armed ? armedText : idleText;
  }
  function scheduleAutoActions() {
    if (!S || !ctx) return;
    const s = S, m = s.monopoly;
    const active = ctx.myTurn && s.phase === 'playing';
    const meP = m.players?.[s.me?.id];
    const autoUnavailable = s.phase !== 'playing' || !meP || meP.out || s.me?.spectator || ctx.readOnly;
    const autoRollBox = $('mpAutoRoll'), autoRollWrap = $('mpAutoRollWrap');
    const autoEndBox = $('mpAutoEnd'), autoEndWrap = $('mpAutoEndWrap');
    const autoBtn = $('mpAutoBtn');
    const holdClosed = $('mpHoldModal')?.hidden !== false;
    const autoModalClosed = $('mpAutoModal')?.hidden !== false;
    const tradeOpen = !!$('mpTrade')?.querySelector('details[open]');
    const cardShowing = !!$('mpCardPopup')?.classList?.contains('show') && !$('mpCardPopup')?.hidden;
    const now = performance.now();
    const animLeft = isReducedMotion() ? 0 : Math.max(0, animBusyUntil - now);
    let rollArmed = false, endArmed = false;

    if (autoRollBox && autoRollWrap) {
      const canArmRoll = autoRoll && !autoRollBox.disabled && !autoUnavailable && !meP?.jail && active && !s.paused && m.stage === 'roll' && autoModalClosed;
      if (!canArmRoll) {
        clearTimeout(autoRollTimer); autoRollTimer = 0;
        setAutoPillState(autoRollWrap, false, 'Auto-roll', 'Auto-rolling…');
      } else {
        rollArmed = true;
        setAutoPillState(autoRollWrap, true, 'Auto-roll', 'Auto-rolling…');
        if (lastAutoRollId !== m.rollId && !autoRollTimer) {
          const targetRollId = m.rollId;
          const waitMs = Math.max(420, animLeft + 220);
          autoRollTimer = setTimeout(() => {
            autoRollTimer = 0;
            if (!S || S.phase !== 'playing' || S.paused || !autoRoll) return;
            const cur = S.monopoly;
            const curMe = cur?.players?.[S.me?.id];
            if (S.turn === S.me?.id && cur?.stage === 'roll' && cur?.rollId === targetRollId && !curMe?.jail) {
              lastAutoRollId = targetRollId;
              setAutoPillState($('mpAutoRollWrap'), false, 'Auto-roll', 'Auto-rolling…');
              action('roll');
            }
          }, waitMs);
        }
      }
    }

    if (autoEndBox && autoEndWrap) {
      const endKey = `${m.rollId}:${m.turnCount || 0}`;
      const canArmEnd = autoEnd && !autoEndBox.disabled && !autoUnavailable && active && !s.paused && m.stage === 'end' && holdClosed && autoModalClosed && !tradeOpen && !cardShowing;
      if (!canArmEnd) {
        clearTimeout(autoEndTimer); autoEndTimer = 0;
        setAutoPillState(autoEndWrap, false, 'Auto-end', 'Auto-ending…');
      } else {
        endArmed = true;
        setAutoPillState(autoEndWrap, true, 'Auto-end', 'Auto-ending…');
        if (lastAutoEndKey !== endKey && !autoEndTimer) {
          const waitMs = Math.max(520, animLeft + 360);
          autoEndTimer = setTimeout(() => {
            autoEndTimer = 0;
            if (!S || S.phase !== 'playing' || S.paused || !autoEnd) return;
            const cur = S.monopoly;
            const stillClear = $('mpHoldModal')?.hidden !== false && $('mpAutoModal')?.hidden !== false && !$('mpTrade')?.querySelector('details[open]') && !($('mpCardPopup')?.classList?.contains('show') && !$('mpCardPopup')?.hidden);
            if (S.turn === S.me?.id && cur?.stage === 'end' && `${cur?.rollId}:${cur?.turnCount || 0}` === endKey && stillClear) {
              lastAutoEndKey = endKey;
              setAutoPillState($('mpAutoEndWrap'), false, 'Auto-end', 'Auto-ending…');
              action('end');
            }
          }, waitMs);
        }
      }
    }

    if (autoBtn) {
      const activeParts = [];
      if (autoRoll) activeParts.push(rollArmed ? 'Auto-rolling…' : 'Auto-roll');
      if (autoEnd) activeParts.push(endArmed ? 'Auto-ending…' : 'Auto-end');
      autoBtn.hidden = autoUnavailable;
      autoBtn.classList.toggle('is-armed', rollArmed || endArmed);
      autoBtn.textContent = activeParts.length ? `⚡ ${activeParts.join(' · ')} ▾` : '⚡ Auto ▾';
    }
  }

  // Synthesized tabletop acoustics via shared Snd engine (gracefully no-ops when muted)
  function playSfx(kind, pitchStep = 0) {
    if (!window.Snd?.play) return;
    if (kind === 'dice') {
      // Multi-bounce wooden tabletop clatter + felt thud synced to the 3D throw, bounce & roll-over (#526, #2211)
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.48, vol: 0.88 });
        // Shake + toss
        K.burst(d, t, { f: 1450, f1: 760, q: 1.5, vol: 0.16, tau: 0.022 });
        // First bounce: felt thud + ivory clack
        K.burst(d, t + 0.36, { type: 'lowpass', buf: 'brown', f: 340, f1: 120, q: 0.7, vol: 0.24, tau: 0.04 });
        K.burst(d, t + 0.36, { f: 2050, f1: 1020, q: 1.8, vol: 0.26, tau: 0.022 });
        K.mode(d, t + 0.36, 440, 0.14, 0.045, { f1: 350 });
        K.burst(d, t + 0.41, { f: 2250, f1: 1120, q: 1.9, vol: 0.21, tau: 0.018 });
        // Second bounce & edge roll-over clicks on the felt
        K.burst(d, t + 0.60, { type: 'lowpass', buf: 'brown', f: 280, f1: 110, q: 0.7, vol: 0.16, tau: 0.03 });
        K.burst(d, t + 0.60, { f: 2350, f1: 1180, q: 2.0, vol: 0.19, tau: 0.016 });
        K.mode(d, t + 0.60, 520, 0.1, 0.038);
        K.burst(d, t + 0.72, { f: 2450, f1: 1250, q: 2.2, vol: 0.13, tau: 0.013 });
        K.burst(d, t + 0.82, { f: 2100, f1: 1050, q: 2.0, vol: 0.09, tau: 0.011 });
      });
    } else if (kind === 'step') {
      // Tactile wooden/metallic token hop along the board (#2211)
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.32, vol: 0.68 });
        const f = 340 + Math.min(10, pitchStep) * 34;
        K.mode(d, t, f, 0.14, 0.028, { f1: f * 0.82 });
        K.mode(d, t, f * 2.45, 0.06, 0.018);
        K.burst(d, t, { f: 1650, q: 2.0, vol: 0.08, tau: 0.011 });
      });
    } else if (kind === 'land') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.5, vol: 0.76 });
        K.burst(d, t, { type: 'lowpass', buf: 'brown', f: 320, f1: 110, q: 0.7, vol: 0.14, tau: 0.03 });
        K.mode(d, t, 523.25, 0.15, 0.12);
        K.mode(d, t + 0.045, 659.25, 0.13, 0.15);
      });
    } else if (kind === 'buy') {
      // Deed paper snap + warm property-acquired triad (#2211)
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.52, vol: 0.82 });
        K.burst(d, t, { type: 'bandpass', f: 2200, f1: 3600, q: 1.2, vol: 0.16, dur: 0.05, tau: 0.016 });
        K.mode(d, t + 0.03, 523.25, 0.14, 0.14);
        K.mode(d, t + 0.08, 659.25, 0.14, 0.16);
        K.mode(d, t + 0.13, 783.99, 0.15, 0.22);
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
    } else if (kind === 'jail') {
      // Metallic cell-door clang + heavy latch (#2211)
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.45, vol: 0.82 });
        K.burst(d, t, { type: 'bandpass', f: 1400, f1: 520, q: 2.2, vol: 0.22, tau: 0.045 });
        K.mode(d, t, 220, 0.2, 0.18, { f1: 155 });
        K.mode(d, t, 587, 0.11, 0.16);
        K.mode(d, t + 0.09, 146.8, 0.2, 0.22);
        K.mode(d, t + 0.09, 440, 0.08, 0.14);
      });
    } else if (kind === 'gavel') {
      // Double-tap wooden auction gavel strike (#2211)
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.44, vol: 0.84 });
        K.burst(d, t, { f: 1050, f1: 420, q: 1.4, vol: 0.22, tau: 0.018 });
        K.mode(d, t, 260, 0.2, 0.065, { f1: 180 });
        K.burst(d, t + 0.13, { f: 1150, f1: 460, q: 1.5, vol: 0.26, tau: 0.022 });
        K.mode(d, t + 0.13, 285, 0.24, 0.085, { f1: 190 });
        K.mode(d, t + 0.15, 784, 0.1, 0.18);
      });
    } else if (kind === 'mortgage') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.38, vol: 0.75 });
        K.burst(d, t, { f: 1800, f1: 700, q: 1.2, vol: 0.15, tau: 0.04 });
        K.mode(d, t + 0.04, 310, 0.12, 0.1);
      });
    } else if (kind === 'doubles') {
      // Sparkling 3-note ascending chime (#2211)
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.5, vol: 0.78 });
        K.mode(d, t, 659.25, 0.14, 0.13);
        K.mode(d, t + 0.07, 830.61, 0.14, 0.14);
        K.mode(d, t + 0.14, 987.77, 0.16, 0.22);
      });
    } else if (kind === 'trade') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.42, vol: 0.72 });
        K.burst(d, t, { type: 'bandpass', f: 1900, f1: 2800, q: 1.1, vol: 0.12, dur: 0.04, tau: 0.015 });
        K.mode(d, t + 0.03, 587.33, 0.12, 0.12);
        K.mode(d, t + 0.1, 783.99, 0.13, 0.16);
      });
    } else if (kind === 'bankrupt') {
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.55, vol: 0.8 });
        K.mode(d, t, 293.66, 0.16, 0.18, { f1: 261.63 });
        K.mode(d, t + 0.14, 246.94, 0.16, 0.2, { f1: 220.0 });
        K.mode(d, t + 0.28, 196.0, 0.18, 0.34, { f1: 164.81 });
      });
    } else if (kind === 'victory') {
      // Celebratory Monopoly fanfare arpeggio (#2211)
      Snd.play((t, K) => {
        const d = K.at({ room: 'hall', send: 0.62, vol: 0.9 });
        K.mode(d, t, 523.25, 0.15, 0.16);
        K.mode(d, t + 0.09, 659.25, 0.15, 0.16);
        K.mode(d, t + 0.18, 783.99, 0.16, 0.18);
        K.mode(d, t + 0.28, 1046.5, 0.2, 0.42);
        K.mode(d, t + 0.28, 1567.98, 0.1, 0.34);
      });
    } else if (kind === 'build') {
      // Wood-block hammer tap + rising house-placed chord (#2211)
      Snd.play((t, K) => {
        const d = K.at({ room: 'room', send: 0.45, vol: 0.82 });
        K.mode(d, t, 220, 0.18, 0.05, { f1: 160 });
        K.burst(d, t, { f: 1200, q: 1.5, vol: 0.18, tau: 0.018 });
        K.mode(d, t + 0.06, 260, 0.14, 0.04, { f1: 190 });
        K.mode(d, t + 0.1, 440, 0.14, 0.14);
        K.mode(d, t + 0.16, 659.25, 0.14, 0.2);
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
    el.onclick = () => {
      el.classList.remove('show');
      el.hidden = true;
      animBusyUntil = Math.min(animBusyUntil, performance.now());
      scheduleAutoActions();
    };
    cardTimer = setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => {
        if (!el.classList.contains('show')) el.hidden = true;
        scheduleAutoActions();
      }, 260);
    }, 4200);
  }

  function mount(main, side) {
    cleanup3d();
    clearInterval(turnClock); turnClock = 0; prevMyJail = false; holdIdx = -1;
    previousEvents = null;
    timers.forEach(clearTimeout); timers = [];
    diceTimers.forEach(clearTimeout); diceTimers = [];
    clearTimeout(cardTimer); cardTimer = 0;
    lastRoll = null; lastCardId = null; lastAuctionKey = null; hoverIdx = -1; celebratedOver = false; tokenPos = {}; prevMoney = {}; prevBuildings = {}; prevOwners = {}; generations = {}; shownPos = {}; shownJail = {}; selected = 0;
    glFailed = false; glSyncedOnce = false; orthographic = false; follow = true; showOwners = false; autoRoll = false; clearTimeout(autoRollTimer); autoRollTimer = 0; lastAutoRollId = null; autoEnd = false; clearTimeout(autoEndTimer); autoEndTimer = 0; lastAutoEndKey = null; animBusyUntil = 0; clearTimeout(camIdleTimer); camIdleTimer = 0; shortcutPending = false;
    // A saved choice wins; otherwise default to the readable Top 2D board (#540)
    let savedView = null;
    try { savedView = localStorage.getItem('monopoly.view'); } catch {}
    mode2d = savedView ? savedView === '2d' : true;

    main.innerHTML = `<div class="mp is-right-handed ${mode2d ? 'is-2d' : 'is-3d'}">
      <div class="mp-toolbar">
        <span id="mpTurnBadge" class="mp-turn-badge" hidden></span>
        <div class="mp-heading-tools">
          <div id="mpDice" class="mp-dice" aria-label="Dice"></div>
          <button id="mpOwnerColors" class="mp-view" type="button" aria-pressed="false" title="Highlight property owner colours on the board">🎨 Owners</button>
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
          <div id="mp3dHint" class="mp-3d-hint" aria-hidden="true">${isTouch() ? 'Drag to orbit · Pinch to zoom · Hold space to manage' : 'Drag to orbit · Scroll on space to zoom · Esc: Full Board'}</div>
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
        <div id="mpHelpModal" class="mp-hold-modal" role="dialog" aria-label="Keyboard shortcuts" hidden>
          <div class="mp-hold-card">
            <div class="mp-hold-head"><strong>⌨ Keyboard Shortcuts</strong><button type="button" class="mp-hold-close" id="mpHelpClose" aria-label="Close">✕</button></div>
            <div class="mp-help-grid">
              <span><b>R / Enter</b> Roll or End turn</span>
              <span><b>B / D</b> Buy or Auction</span>
              <span><b>P</b> Pass in auction</span>
              <span><b>Y / N</b> Accept or Decline trade</span>
              <span><b>H / S</b> Build or Sell on selected</span>
              <span><b>M</b> Mortgage / Unmortgage selected</span>
              <span><b>T</b> Toggle trade panel</span>
              <span><b>V</b> Toggle 2D / 3D board</span>
              <span><b>← / → / Q / E</b> Rotate 3D board</span>
              <span><b>+ / - / Esc</b> Zoom / Full board</span>
            </div>
            <div class="mp-hold-btns"><button type="button" class="primary" id="mpHelpDone">Got it</button></div>
          </div>
        </div>
        <div id="mpVictoryBanner" class="mp-victory-banner" role="status" aria-live="polite" hidden></div>
      </div>
      <div class="mp-controls">
        <div class="mp-controls-head">
          <p id="mpMessage" role="status" aria-live="polite"></p>
          <div class="mp-auto-wrap" id="mpAutoWrap">
            <button type="button" class="mp-autoroll mp-auto-trigger" id="mpAutoBtn" aria-expanded="false" aria-controls="mpAutoModal" title="Select auto-play options">⚡ Auto ▾</button>
            <div id="mpAutoModal" class="mp-auto-dropdown" role="dialog" aria-label="Auto-play options" hidden>
              <div class="mp-auto-opts">
                <label class="mp-auto-opt" id="mpAutoRollWrap" title="Automatically roll the dice on your turn"><input type="checkbox" id="mpAutoRoll"><div><span>Auto-roll</span><small>Auto roll (pauses in jail)</small></div></label>
                <label class="mp-auto-opt" id="mpAutoEndWrap" title="Automatically end your turn after animations finish"><input type="checkbox" id="mpAutoEnd"><div><span>Auto-end</span><small>Auto end (resets on jail/board tap)</small></div></label>
              </div>
            </div>
          </div>
        </div>
        <div id="mpActions"></div>
      </div>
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
    $('mpOwnerColors').onclick = () => {
      showOwners = !showOwners;
      const root = $('mpView')?.closest('.mp');
      if (root) root.classList.toggle('is-owners', showOwners);
      gl?.setShowOwners?.(showOwners);
      syncViewButtons();
    };
    const wakeCamDock = () => {
      const dock = $('mpCamDock');
      if (!dock) return;
      dock.classList.add('is-active');
      clearTimeout(camIdleTimer);
      camIdleTimer = setTimeout(() => { dock.classList.remove('is-active'); }, 2500);
    };
    $('mpAutoBtn').onclick = () => openAutoModal(true);
    document.removeEventListener('pointerdown', onDocPointerDown);
    document.addEventListener('pointerdown', onDocPointerDown);
    const closeHelpModal = () => { const m = $('mpHelpModal'); if (m) m.hidden = true; };
    $('mpHelpClose').onclick = closeHelpModal;
    $('mpHelpDone').onclick = closeHelpModal;
    $('mpHelpModal').onclick = (e) => { if (e.target === $('mpHelpModal')) closeHelpModal(); };
    const closeAutoModal = () => {
      const m = $('mpAutoModal');
      if (m) m.hidden = true;
      $('mpAutoBtn')?.setAttribute('aria-expanded', 'false');
    };
    $('mpAutoRoll').onchange = (e) => {
      autoRoll = !!e.target.checked;
      if (!autoRoll) { clearTimeout(autoRollTimer); autoRollTimer = 0; }
      closeAutoModal();
      if (S && ctx) render(S, ctx);
    };
    $('mpAutoEnd').onchange = (e) => {
      autoEnd = !!e.target.checked;
      if (!autoEnd) { clearTimeout(autoEndTimer); autoEndTimer = 0; }
      closeAutoModal();
      if (S && ctx) render(S, ctx);
    };
    $('mpTurnLeft').onclick = () => { disableAutoEnd(); wakeCamDock(); gl?.rotateSide(-1); };
    $('mpTurnRight').onclick = () => { disableAutoEnd(); wakeCamDock(); gl?.rotateSide(1); };
    $('mpZoomIn').onclick = () => { disableAutoEnd(); wakeCamDock(); gl?.zoomBy(0.8); };
    $('mpZoomOut').onclick = () => { disableAutoEnd(); wakeCamDock(); gl?.zoomBy(1.25); };
    $('mp3d').addEventListener('pointerdown', disableAutoEnd);
    $('mp3d').addEventListener('wheel', disableAutoEnd, { passive: true });
    $('mpScene').addEventListener('pointerdown', disableAutoEnd);
    main.querySelector('.mp-stage-wrap')?.addEventListener('pointerdown', disableAutoEnd);
    const wasDiceHeld = bindLongPress($('mpBoardDice'), () => openAutoModal(false), true);
    $('mpBoardDice').onclick = () => {
      if (wasDiceHeld?.()) return;
      const stage = S?.monopoly?.stage;
      if (S?.phase !== 'playing' || S.paused || !ctx?.myTurn || ctx.readOnly || S.me?.spectator || shortcutPending) return;
      if (stage === 'roll' || stage === 'end') $('mpActions')?.querySelector(`[data-action="${stage}"]:not(:disabled)`)?.click();
    };

    side.innerHTML = `<div class="panel mp-panel">
      <div class="mp-panel-title">THE TABLE <span>✦</span></div>
      <div id="mpPlayers"></div>
      <details class="mp-portfolio" id="mpPortfolioWrap"><summary>💼 My Portfolio</summary><div id="mpPortfolio"></div></details>
      <div class="mp-panel-title">PROPERTY DETAILS <span>↗</span></div>
      <div id="mpGroupQuick" class="mp-group-quick" aria-label="Your complete colour sets"></div>
      <label class="mp-space-picker">Inspect a board space <select id="mpSpaceSelect"></select></label>
      <div id="mpProperty"></div>
      <div id="mpTrade"></div>
      <details class="mp-stats"><summary>📈 Game statistics</summary><div id="mpStats"></div></details>
      <p class="mp-note">Click any property or player card to zoom right in. Press <b>?</b> for keyboard shortcuts.</p>
    </div>`;
    side.querySelector('.mp-panel')?.addEventListener('pointerdown', disableAutoEnd);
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
    const ownerBtn = $('mpOwnerColors');
    if (ownerBtn) {
      ownerBtn.classList.toggle('is-on', showOwners);
      ownerBtn.setAttribute('aria-pressed', String(showOwners));
    }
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

  function isTouch() {
    return !!(window.matchMedia?.('(pointer: coarse)')?.matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0));
  }

  function updateHintText() {
    const el = $('mp3dHint');
    if (!el || !S?.monopoly) return;
    const touch = isTouch();
    if (orthographic) {
      el.textContent = touch
        ? 'Drag to pan · ↶/↷ to turn 90° · Pinch to zoom'
        : 'Drag to pan · ↶/↷ to turn 90° · Scroll to zoom · Esc: Full Board';
      return;
    }
    const active = ctx?.myTurn && S.phase === 'playing';
    const stage = S.monopoly.stage;
    const diceAction = active && !S.paused && !ctx?.readOnly && !S.me?.spectator && (stage === 'roll' ? (touch ? 'Tap dice to roll' : 'Click dice to roll') : stage === 'end' ? (touch ? 'Tap dice to end turn' : 'Click dice to end turn') : '');
    el.textContent = touch
      ? `Drag to orbit · Pinch to zoom · ${diceAction || 'Hold space to manage'}`
      : `Drag to orbit · Scroll on space to zoom · ${diceAction || 'Esc: Full Board'}`;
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
      rentText = `Rent $${usd(effRent)}${space.owner && isComplete && !space.buildings ? ' (2×)' : ''}`;
    } else if (space.group === 'rail' && !space.mortgaged) {
      rentText = space.owner ? `Rent $${usd(25 * (2 ** Math.max(0, ownedInGrp - 1)))}` : 'Rent $25–$200';
    } else if (space.group === 'utility' && !space.mortgaged) {
      rentText = space.owner ? `Rent ${ownedInGrp >= 2 ? '10×' : '4×'} dice` : 'Rent 4× / 10× dice';
    }
    if (rentText) details.push(rentText);
    const pricePill = space.price ? `<em class="mp-prev-price">$${usd(space.price)}</em>` : '';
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
          if (tileIdx === 0) {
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
        if (showOwners) gl.setShowOwners?.(true);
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
    const helpModal = $('mpHelpModal');
    const autoModal = $('mpAutoModal');
    if (e.key === 'Escape' && ((holdModal && !holdModal.hidden) || (helpModal && !helpModal.hidden) || (autoModal && !autoModal.hidden))) {
      e.preventDefault();
      if (holdModal) { holdModal.hidden = true; holdIdx = -1; }
      if (helpModal) helpModal.hidden = true;
      if (autoModal) { autoModal.hidden = true; $('mpAutoBtn')?.setAttribute('aria-expanded', 'false'); }
      return;
    }

    const inTextControl = !!e.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
    const k = e.key.toLowerCase();
    if (!inTextControl && e.key === '?') {
      e.preventDefault();
      if (helpModal) helpModal.hidden = !helpModal.hidden;
      return;
    }
    if (!inTextControl && !e.shiftKey && k === 'v' && $('mpView')) {
      e.preventDefault();
      $('mpView').click();
      return;
    }
    if (!inTextControl && !e.shiftKey && k === 't') {
      const det = $('mpTrade')?.querySelector('details');
      if (det) { e.preventDefault(); det.open = !det.open; return; }
    }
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
    if (k === 'h' || k === 's' || k === 'm') {
      const propAction = k === 'h' ? 'build' : k === 's' ? 'sell' : (S.monopoly.spaces[selected]?.mortgaged ? 'unmortgage' : 'mortgage');
      const propBtn = $('mpProperty')?.querySelector(`button[data-action="${propAction}"]:not(:disabled)`);
      if (propBtn) {
        e.preventDefault();
        propBtn.click();
        return;
      }
    }
    const stage = S.monopoly.stage;
    const type = k === 'enter' && ['roll', 'end', 'debt'].includes(stage) ? (stage === 'debt' ? 'pay_debt' : stage) : k === 'r' && stage === 'roll' ? 'roll' : k === 'b' && stage === 'buy' ? 'buy' : k === 'd' && stage === 'buy' ? 'decline' : k === 'y' && stage === 'trade' ? 'accept_trade' : k === 'n' && stage === 'trade' ? 'reject_trade' : stage === 'auction' && k === 'b' ? 'bid' : stage === 'auction' && k === 'p' ? 'pass' : null;
    const button = type && $('mpActions')?.querySelector(`[data-action="${type}"]:not(:disabled)`);
    if (!button) return;
    e.preventDefault();
    shortcutPending = true;
    button.click();
    timers.push(setTimeout(() => { shortcutPending = false; }, 1200));
  }

  function unmount() {
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('pointerdown', onDocPointerDown);
    clearInterval(turnClock); turnClock = 0;
    clearTimeout(autoRollTimer); autoRollTimer = 0;
    clearTimeout(autoEndTimer); autoEndTimer = 0;
    animBusyUntil = 0;
    clearTimeout(camIdleTimer); camIdleTimer = 0;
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
  // Streets that build evenly together: the colour group, or only the owner's streets under the 'any street' house rule (#2202).
  function evenGroup(m, sp) {
    const g = m.spaces.map((x, i) => ({ x, i })).filter((o) => o.x.group && o.x.group === sp.group);
    return m.houses === 'any' && sp.owner ? g.filter((o) => o.x.owner === sp.owner) : g;
  }
  // One house on every street of the set that is at the lowest level (a 'round'), cheapest first.
  function roundPlan(m, sp) {
    const g = evenGroup(m, sp);
    if (!sp.houseCost || g.length < 2) return [];
    const low = Math.min(...g.map((o) => o.x.buildings));
    return low >= 5 ? [] : g.filter((o) => o.x.buildings === low).map((o) => o.i);
  }
  function buildRound(m, sp) {
    roundPlan(m, sp).forEach((i) => ctx.quiet(ctx.act('build', { property: i })));
  }
  function roundButton(m, sp, enabled, cash, attr) {
    const plan = roundPlan(m, sp);
    if (plan.length < 2) return '';
    const cost = plan.length * sp.houseCost;
    return `<button type="button" class="mp-round-btn" ${attr}="round" ${enabled && cash >= cost ? '' : 'disabled'} title="Build one house on each street of the set">🏠×${plan.length} Whole set · $${usd(cost)}</button>`;
  }

  let statsFilter = 'all';
  function liveRent(m, sp) {
    if (!sp?.owner || sp.mortgaged) return 0;
    if (sp.group === 'rail') {
      const rails = m.spaces.filter((x) => x.group === 'rail' && x.owner === sp.owner && !x.mortgaged).length;
      return rails ? 25 * (2 ** (rails - 1)) : 0;
    }
    if (sp.group === 'utility') {
      const utils = m.spaces.filter((x) => x.group === 'utility' && x.owner === sp.owner).length;
      return 7 * (utils >= 2 ? 10 : 4); // expected avg roll (7)
    }
    if (!sp.rents) return 0;
    const b = sp.buildings || 0;
    const grp = m.spaces.filter((x) => x.group === sp.group);
    const full = grp.length && grp.every((x) => x.owner === sp.owner) && !grp.some((x) => x.mortgaged);
    return sp.rents[b] * (!b && full ? 2 : 1);
  }
  function renderPortfolio(m, s, active) {
    const root = $('mpPortfolio');
    if (!root) return;
    const meId = s.me?.id;
    const owned = m.spaces.map((sp, i) => ({ sp, i })).filter((o) => o.sp.owner === meId);
    if (!owned.length) {
      root.innerHTML = '<p class="mp-empty">You do not own any properties yet.</p>';
      return;
    }
    const cash = m.players[meId]?.money || 0;
    const canAct = !!(active && !s.paused && !ctx.readOnly && ['roll', 'end', 'buy', 'auction', 'debt'].includes(m.stage));
    const mortValue = owned.filter((o) => !o.sp.mortgaged && !evenGroup(m, o.sp).some((g) => g.x.buildings)).reduce((sum, o) => sum + Math.floor(o.sp.price / 2), 0);
    const rows = owned.map(({ sp, i }) => {
      const grp = evenGroup(m, sp).map((o) => o.x);
      const fullGrp = m.spaces.filter((x) => x.group && x.group === sp.group);
      const complete = fullGrp.length && fullGrp.every((x) => x.owner === meId);
      const clear = grp.every((x) => !x.mortgaged);
      const minB = grp.length ? Math.min(...grp.map((x) => x.buildings)) : 0;
      const maxB = grp.length ? Math.max(...grp.map((x) => x.buildings)) : 0;
      const canBuild = !!(sp.houseCost && (complete || m.houses === 'any') && clear && sp.buildings < 5 && sp.buildings <= minB && cash >= sp.houseCost && m.stage !== 'auction' && m.stage !== 'debt');
      const canSell = !!(sp.buildings && sp.buildings >= maxB);
      const unmortCost = Math.ceil(sp.price / 2 * 1.1);
      const canMort = sp.mortgaged ? (cash >= unmortCost && m.stage !== 'auction' && m.stage !== 'debt') : grp.every((x) => !x.buildings);
      const badge = sp.mortgaged ? 'Mortgaged' : sp.buildings === 5 ? '🏨' : sp.buildings ? `🏠×${sp.buildings}` : `Rent $${usd(liveRent(m, sp))}`;
      return `<div class="mp-port-row ${esc(sp.group)}"><button type="button" class="mp-port-name" data-select="${i}" title="Inspect ${esc(sp.name)}"><i class="mp-choice-swatch"></i><span>${esc(sp.name)}</span><small>${badge}</small></button><span class="mp-port-btns">${sp.houseCost && m.stage !== 'auction' && m.stage !== 'debt' ? `<button type="button" data-pact="build" data-idx="${i}" ${canAct && canBuild ? '' : 'disabled'} title="Build ($${usd(sp.houseCost)})">+</button>` : ''}${sp.buildings ? `<button type="button" data-pact="sell" data-idx="${i}" ${canAct && canSell ? '' : 'disabled'} title="Sell building">−</button>` : ''}<button type="button" data-pact="${sp.mortgaged ? 'unmortgage' : 'mortgage'}" data-idx="${i}" ${canAct && canMort ? '' : 'disabled'} title="${sp.mortgaged ? `Lift mortgage ($${usd(unmortCost)})` : `Mortgage (+$${usd(Math.floor(sp.price / 2))})`}">${sp.mortgaged ? 'Unm' : 'M'}</button></span></div>`;
    }).join('');
    root.innerHTML = `<div class="mp-port-summary"><span>${owned.length} deeds</span><span>Liquid mortgage equity: <b>$${usd(mortValue)}</b></span></div><div class="mp-port-list">${rows}</div>`;
    root.querySelectorAll('[data-select]').forEach((b) => {
      b.onclick = () => { selected = Number(b.dataset.select); pauseFollow(); if (gl && !mode2d) { gl.setSelected(selected); gl.focusTile(selected); } render(S, ctx); };
    });
    root.querySelectorAll('[data-pact]').forEach((b) => {
      b.onclick = () => action(b.dataset.pact, Number(b.dataset.idx));
    });
  }

  function renderStats(m) {
    const root = $('mpStats'), history = m.history || [];
    if (!root) return;
    const key = JSON.stringify([history, statsFilter, m.seats.map(player), m.spaces.map((sp) => [sp.owner, sp.buildings, sp.mortgaged])]);
    if (root.dataset.key === key) return;
    root.dataset.key = key;
    if (!history.length) { root.innerHTML = '<p>Statistics will appear after the next action.</p>'; return; }
    const max = Math.max(1, ...history.flatMap((h) => Object.values(h.players).flatMap((p) => [p.cash, p.worth])));
    const width = 600, height = 170;
    const lines = m.seats.map((id, seat) => {
      const color = colors[seat % colors.length];
      const ptCoords = history.map((h, i) => h.players[id] ? { x: history.length === 1 ? 0 : i * width / (history.length - 1), yW: height - h.players[id].worth / max * height, yC: height - h.players[id].cash / max * height, h } : null).filter(Boolean);
      const points = ptCoords.map((p) => `${p.x},${p.yW}`).join(' ');
      const cashPoints = ptCoords.map((p) => `${p.x},${p.yC}`).join(' ');
      const step = Math.max(1, Math.floor(ptCoords.length / 40));
      const dots = ptCoords.filter((_, i) => i % step === 0 || i === ptCoords.length - 1).map((p) => `<circle cx="${p.x}" cy="${p.yW}" r="3.5" fill="${color}"><title>Turn ${p.h.turn}: ${esc(player(id))} · $${usd(p.h.players[id].worth)} worth ($${usd(p.h.players[id].cash)} cash) — ${esc(p.h.event)}</title></circle>`).join('');
      return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="3"/><polyline points="${cashPoints}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="6 4"/>${dots}`;
    }).join('');
    const latest = history[history.length - 1];
    const usedHouses = m.spaces.reduce((sum, sp) => sum + (sp.buildings > 0 && sp.buildings < 5 ? sp.buildings : 0), 0);
    const usedHotels = m.spaces.filter((sp) => sp.buildings === 5).length;
    const supply = m.bankSupply || { houses: Math.max(0, 32 - usedHouses), hotels: Math.max(0, 12 - usedHotels) };
    const bankSupply = `Bank supply: ${supply.houses} 🏠 · ${supply.hotels} 🏨`;
    const matchFilter = (ev) => {
      const t = ev.toLowerCase();
      if (statsFilter === 'rent') return t.includes('rent') || t.includes('tax');
      if (statsFilter === 'trade') return t.includes('trade') || t.includes('auction') || t.includes('bid') || t.includes('bought');
      if (statsFilter === 'build') return t.includes('build') || t.includes('sold') || t.includes('mortgage');
      if (statsFilter === 'card') return t.includes('jail') || t.includes('card') || t.includes('advance') || t.includes('collect');
      return true;
    };
    const filteredEvents = history.filter((h) => matchFilter(h.event)).slice(-30).reverse();
    root.innerHTML = `<p>Net worth: solid · Cash: dashed · Scale $0–$${usd(max)} · ${bankSupply}</p><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Cash and net worth over time">${lines}</svg><div class="mp-stats-legend">${m.seats.map((id, i) => {
      const owned = m.spaces.filter((sp) => sp.owner === id);
      const rentTotal = owned.reduce((sum, sp) => sum + liveRent(m, sp), 0);
      const pCash = Math.max(0, m.players[id]?.money ?? latest.players[id]?.cash ?? 0);
      const pDeeds = owned.reduce((sum, sp) => sum + (sp.mortgaged ? Math.floor(sp.price / 2) : sp.price), 0);
      const pBld = owned.reduce((sum, sp) => sum + sp.buildings * sp.houseCost, 0);
      const tot = Math.max(1, pCash + pDeeds + pBld);
      return `<div class="mp-nw-item"><span><i style="background:${colors[i % colors.length]}"></i>${esc(player(id))}: $${usd(pCash)} cash / $${usd(latest.players[id]?.worth ?? 0)} worth · ${owned.length} prop${owned.length === 1 ? '' : 's'} (live rents $${usd(rentTotal)})</span><div class="mp-nw-bar" title="Cash $${usd(pCash)} · Deeds $${usd(pDeeds)} · Buildings $${usd(pBld)}"><i style="width:${(pCash / tot * 100).toFixed(1)}%;background:#2ca86c"></i><i style="width:${(pDeeds / tot * 100).toFixed(1)}%;background:#2a7fd4"></i><i style="width:${(pBld / tot * 100).toFixed(1)}%;background:#e09a1a"></i></div></div>`;
    }).join('')}</div><div class="mp-log-head"><h4>Recent events</h4><div class="mp-log-filters">${[['all', 'All'], ['rent', 'Rent/Tax'], ['trade', 'Buy/Trade'], ['build', 'Build/Mort'], ['card', 'Cards/Jail']].map(([k, lbl]) => `<button type="button" class="mp-log-pill ${statsFilter === k ? 'is-on' : ''}" data-filter="${k}">${lbl}</button>`).join('')}</div></div><ol class="mp-stats-events">${filteredEvents.map((h) => `<li>Turn ${h.turn}: ${esc(h.event)}</li>`).join('') || '<li>No matching events yet.</li>'}</ol>`;
    root.querySelectorAll('.mp-log-pill').forEach((b) => {
      b.onclick = () => { statsFilter = b.dataset.filter; renderStats(S.monopoly); };
    });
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
        const hasTimer = typeof s.timeLeft === 'number' && s.settings?.timer > 0;
        const doublesHint = doubles >= 2 && m.stage !== 'auction' && m.stage !== 'trade' ? ` · ${doubles} doubles — next double sends you to jail` : '';
        if (doublesHint || hasTimer) {
          turnBadge.innerHTML = `<i style="background:${dotCol}"></i><b>${esc(player(s.turn))}</b>${s.paused ? ' · Paused' : ''}${doublesHint}`;
          if (hasTimer) {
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
          turnBadge.textContent = '';
          turnBadge.hidden = true;
        }
      } else {
        turnBadge.hidden = true;
      }
    }
    const ctrlBar = $('mpMessage')?.closest('.mp-controls');
    if (ctrlBar) ctrlBar.classList.toggle('is-my-turn', active && !s.paused && !ctx.readOnly && !s.me?.spectator);

    if (newRoll && !isReducedMotion()) {
      const hopSteps = m.move?.path?.length
        ? m.move.path.reduce((sum, seg) => sum + (seg.jump ? 1 : (seg.to - seg.from + 40) % 40), 0)
        : ((m.dice?.[0] || 0) + (m.dice?.[1] || 0));
      const hopMs = Math.min(2200, 620 + hopSteps * (mode2d ? 95 : 135));
      const cardMs = m.lastCard?.id === m.rollId ? 2300 : 0;
      animBusyUntil = Math.max(animBusyUntil, performance.now() + Math.max(hopMs, cardMs));
    }

    const autoRollBox = $('mpAutoRoll');
    const autoRollWrap = $('mpAutoRollWrap');
    const autoEndBox = $('mpAutoEnd');
    const autoEndWrap = $('mpAutoEndWrap');
    const meP = m.players?.[s.me?.id];
    const inJail = !!meP?.jail;
    if (prevMyJail && !inJail) disableAutoEnd();
    prevMyJail = inJail;
    const autoUnavailable = s.phase !== 'playing' || !meP || meP.out || s.me?.spectator || ctx.readOnly;
    if (autoRollBox && autoRollWrap) {
      if (autoUnavailable) {
        autoRoll = false;
        autoRollBox.checked = false;
        autoRollBox.disabled = true;
        autoRollWrap.classList.add('is-disabled');
        autoRollWrap.title = 'Auto-roll unavailable';
      } else if (inJail) {
        autoRollBox.checked = autoRoll;
        autoRollBox.disabled = true;
        autoRollWrap.classList.add('is-disabled');
        autoRollWrap.title = 'Auto-roll paused in jail — choose Pay $50, Use card, or Try doubles';
      } else {
        autoRollBox.disabled = false;
        autoRollBox.checked = autoRoll;
        autoRollWrap.classList.remove('is-disabled');
        autoRollWrap.title = 'Automatically roll the dice on your turn';
      }
    }
    if (autoEndBox && autoEndWrap) {
      if (autoUnavailable) {
        autoEnd = false;
        autoEndBox.checked = false;
        autoEndBox.disabled = true;
        autoEndWrap.classList.add('is-disabled');
        autoEndWrap.title = 'Auto-end unavailable';
      } else {
        autoEndBox.disabled = false;
        autoEndBox.checked = autoEnd;
        autoEndWrap.classList.remove('is-disabled');
        autoEndWrap.title = 'Automatically end your turn after animations finish';
      }
    }
    scheduleAutoActions();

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
        vicBanner.innerHTML = `<div class="mp-vic-kicker">👑 MONOPOLY CHAMPION</div><strong>${winId ? esc(winName) : 'Game Over'}</strong><span>${winId ? `${winOwned.length} properties · $${usd(m.players[winId]?.money ?? 0)} cash` : ''}</span>${ctx.showOver ? '<button type="button" class="mp-vic-btn" id="mpShowResults">View results →</button>' : ''}`;
        vicBanner.hidden = false;
        const btn = $('mpShowResults');
        if (btn) btn.onclick = () => ctx.showOver?.();
      }
      if (!celebratedOver) {
        celebratedOver = true;
        if (lastRoll !== null) {
          playSfx('victory');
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
      if (me.jail) actions += `<button data-action="pay_jail" ${me.money < 50 ? 'disabled' : ''}>Pay $50</button>${me.jailCards ? '<button data-action="use_jail_card">Use jail card</button>' : ''}`;
      actions += `<button class="primary mp-roll-btn" data-action="roll" title="Long-press or right-click for Auto-play">🎲 ${me.jail ? 'Try doubles' : 'Roll dice'} <small>(Enter / R)</small></button>`;
    }
    if (active && m.stage === 'buy') actions = `<button data-action="decline">${m.settings?.auctions === 'off' ? 'Pass' : 'Auction / Pass'} <small>(D)</small></button><button class="primary" data-action="buy" ${m.players[s.me.id].money < m.spaces[m.players[s.me.id].position].price ? 'disabled' : ''}>Buy for $${usd(m.spaces[m.players[s.me.id].position].price)} <small>(B)</small></button>`;
    if (active && m.stage === 'end') actions = '<button class="primary" data-action="end" title="Long-press or right-click for Auto-play">End turn → <small>(Enter)</small></button>';
    if (active && m.stage === 'debt') {
      const me = m.players[s.me.id];
      actions = `<button data-action="bankrupt" ${me.money >= 0 ? 'disabled' : ''}>Declare bankruptcy</button><button class="primary" data-action="pay_debt" ${me.money < 0 ? 'disabled' : ''}>Pay debt${me.money < 0 ? ` (need $${usd(-me.money)})` : ' →'} <small>(Enter)</small></button>`;
    }
    if (active && m.stage === 'auction') actions = `<label class="mp-bid-wrap">Bid $ <input id="mpBid" type="number" min="${m.auction.bid + 1}" max="${m.players[s.me.id].money}" value="${Math.min(m.players[s.me.id].money, m.auction.bid + 10)}"></label><button type="button" class="mp-bid-step" data-step="1">+$1</button><button type="button" class="mp-bid-step" data-step="5">+$5</button><button type="button" class="mp-bid-step" data-step="10">+$10</button><button type="button" class="mp-bid-step" data-step="50">+$50</button><button type="button" class="mp-bid-step" data-step="100">+$100</button><button type="button" class="mp-bid-max">Max</button><button data-action="pass">Pass <small>(P)</small></button><button class="primary" data-action="bid" ${m.players[s.me.id].money <= m.auction.bid ? 'disabled' : ''}>Bid <small>(B)</small></button>`;
    if (active && m.stage === 'trade') actions = '<button type="button" class="mp-counter">Counter</button><button data-action="reject_trade">Decline <small>(N)</small></button><button class="primary" data-action="accept_trade">Accept trade <small>(Y)</small></button>';
    else if (!active && m.stage === 'trade' && m.trade?.from === s.me?.id && !s.paused && !ctx.readOnly) actions = '<button data-action="cancel_trade">Withdraw offer</button>';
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
      const wasHeld = (b.dataset.action === 'roll' || b.dataset.action === 'end') ? bindLongPress(b, () => openAutoModal(false), true) : null;
      b.onclick = () => {
        if (wasHeld?.()) return;
        return (b.dataset.action === 'bid'
          ? ctx.quiet(ctx.act('bid', { amount: Number($('mpBid').value) }))
          : action(b.dataset.action));
      };
    });
    if (m.auction) $('mpMessage').textContent = `Auction: ${m.spaces[m.auction.property].name} · ${m.auction.high ? player(m.auction.high) + ' bid $' + usd(m.auction.bid) : 'No bids yet'} · ${player(s.turn)} to bid · ${m.seats.filter((id) => m.players[id] && !m.players[id].out).map((id) => `${player(id)}: ${(m.auction.bidders || []).includes(id) ? (m.auction.high === id ? 'high' : 'in') : 'passed'} ($${usd(m.players[id].money)})`).join(' · ')}`;
    const hasMortgaged = m.spaces.some((sp) => sp.mortgaged);
    const potText = m.settings?.free_parking === 'jackpot' ? ` · 🅿 Pot $${usd(m.pot || 0)}` : '';
    $('mpFeltStatus').textContent = (m.auction ? `🔨 ${m.spaces[m.auction.property].name} · ${m.auction.high ? '$' + usd(m.auction.bid) : 'No bids yet'}` : m.rollId ? `🎲 ${m.dice[0]} + ${m.dice[1]} = ${m.dice[0] + m.dice[1]}` : 'Roll to begin') + potText + (hasMortgaged ? ' · ▤ Mortgaged' : '');
    if (m.trade) {
      const names = (ids, jc) => {
        const list = ids.map((i) => m.spaces[i].name);
        if (jc) list.push(`${jc} jail card${jc > 1 ? 's' : ''}`);
        return list.join(', ') || 'no property';
      };
      $('mpMessage').textContent = `${player(m.trade.from)} offers ${names(m.trade.give, m.trade.give_jail)} + $${usd(m.trade.cash)} for ${names(m.trade.receive, m.trade.receive_jail)} + $${usd(m.trade.request)}.`;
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
      if (m.seats.some((id) => m.players[id]?.out && !previousEvents.out?.[id])) playSfx('bankrupt');
      if (m.spaces.some((sp, i) => !!sp.mortgaged !== previousEvents.mortgaged[i])) playSfx('mortgage');
      const auctionWon = previousEvents.auction && !m.auction && previousEvents.auction.high && m.spaces[previousEvents.auction.property]?.owner === previousEvents.auction.high;
      if (auctionWon) playSfx('gavel');
      else if (m.spaces.some((sp, i) => sp.owner && previousEvents.owners && !previousEvents.owners[i])) playSfx('buy');
      if (m.stage === 'trade' && previousEvents.stage !== 'trade') playSfx('trade');
      if (newRoll && m.dice[0] === m.dice[1] && !m.players[m.move?.player]?.jail) playSfx('doubles');
    }
    previousEvents = {
      jail: Object.fromEntries(m.seats.map((id) => [id, !!m.players[id]?.jail])),
      out: Object.fromEntries(m.seats.map((id) => [id, !!m.players[id]?.out])),
      mortgaged: m.spaces.map((sp) => !!sp.mortgaged),
      owners: m.spaces.map((sp) => sp.owner || null),
      stage: m.stage,
      auction: m.auction ? { ...m.auction } : null,
    };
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
          floatAtPlayer(id, `${diff > 0 ? '+' : '-'}$${usd(Math.abs(diff))}`, diff > 0 ? 'gain' : 'loss');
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
    const myPos = m.players[s.me?.id]?.position;
    const showRadar = !!(active && m.stage === 'roll' && typeof myPos === 'number' && !m.players[s.me?.id]?.jail);
    const tileMarkup = m.spaces.map((sp, i) => {
      const r = tileRect2d(i), owner = m.seats.indexOf(sp.owner), b = sp.buildings, landed = m.move && m.move.to === i;
      const sideCls = r.side !== 'corner' ? `mp-${r.side}` : `corner mp-corner-${i}`;
      const hasBand = !!(sp.group && sp.group !== 'rail' && sp.group !== 'utility');
      const tileIcon = sp.group === 'rail' ? '🚂' : sp.group === 'utility' ? (i === 12 ? '💡' : '🚰') : '';
      const shortName = tileLabel(sp, i);
      const footer = sp.price ? '$' + sp.price : i === 0 ? (m.settings?.double_go === 'double' ? '→ $400' : '→ $200') : i === 20 && m.settings?.free_parking === 'jackpot' ? `$${usd(m.pot || 0)}` : special[i] || '✦';
      const dist = showRadar ? (i - myPos + 40) % 40 : 0;
      const inRange = dist >= 2 && dist <= 12;
      const radarBuy = inRange && sp.price && !sp.owner ? 'radar-buy' : '';
      const oppRent = inRange && sp.owner && sp.owner !== s.me?.id ? liveRent(m, sp) : 0;
      const radarDanger = oppRent >= 100 ? 'radar-danger' : '';
      return `<button class="mp-tile ${sideCls} ${hasBand ? 'has-band' : ''} ${selected === i ? 'selected' : ''} ${landed ? 'landed' : ''} ${radarBuy} ${radarDanger} ${sp.group}" style="left:${r.left.toFixed(4)}%;top:${r.top.toFixed(4)}%;width:${r.width.toFixed(4)}%;height:${r.height.toFixed(4)}%;${owner >= 0 ? `--owner-color:${colors[owner % colors.length]};` : ''}" data-index="${i}" aria-pressed="${selected === i}" aria-label="${esc([sp.name, sp.price ? 'Price $' + sp.price : '', sp.owner ? 'Owned by ' + player(sp.owner) : sp.price ? 'Available for purchase' : '', b ? (b === 5 ? 'Hotel' : b + (b === 1 ? ' house' : ' houses')) : '', sp.mortgaged ? 'Mortgaged' : ''].filter(Boolean).join(', '))}" title="${esc(sp.name)}${sp.price ? ' · $' + sp.price : ''}${sp.owner ? ' · ' + esc(player(sp.owner)) : ''}${b ? ' · ' + (b === 5 ? 'Hotel' : b + ' houses') : ''}">${hasBand ? '<span class="mp-band"></span>' : ''}<span class="mp-tile-body">${tileIcon ? `<span class="mp-tile-icon" aria-hidden="true">${tileIcon}</span>` : ''}<span class="mp-tile-name">${esc(shortName)}</span><span class="mp-price">${footer}</span></span>${owner >= 0 ? `<i class="mp-owner" style="background:${colors[owner % colors.length]}"></i>` : ''}${b ? `<span class="mp-buildings">${b === 5 ? '<i class="hotel"></i>' : '<i></i>'.repeat(b)}</span>` : ''}${sp.mortgaged ? '<span class="mp-mortgage">M</span>' : ''}</button>`;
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
      return members.length && (members.every((sp) => sp.owner === s.me.id) || (m.houses === 'any' && members.some((sp) => sp.owner === s.me.id)));
    });
    const myCash = m.players[s.me.id]?.money || 0;
    $('mpGroupQuick').innerHTML = ownGroups.map((group) => {
      const members = m.spaces.map((sp, i) => ({ sp, i })).filter((o) => o.sp.group === group && (m.houses === 'any' ? o.sp.owner === s.me.id : true));
      const clearGrp = members.every((o) => !o.sp.mortgaged);
      const minB = Math.min(...members.map((o) => o.sp.buildings));
      const nextTarget = members.find((o) => o.sp.buildings === minB && o.sp.buildings < 5);
      const cost = nextTarget?.sp.houseCost || 0;
      const canGrpBuild = !!(active && !s.paused && !ctx.readOnly && m.stage !== 'auction' && clearGrp && nextTarget && myCash >= cost);
      const label = group === 'lightblue' ? 'light blue' : group;
      return `<span class="mp-group-item"><button type="button" class="mp-group-pill ${esc(group)}" data-group="${esc(group)}" title="Cycle through your ${esc(label)} properties">${esc(label)}</button><button type="button" class="mp-group-build" data-build-idx="${nextTarget ? nextTarget.i : ''}" ${canGrpBuild ? '' : 'disabled'} title="${nextTarget ? `Build ${minB === 4 ? 'hotel' : 'house'} on ${esc(nextTarget.sp.name)} ($${usd(cost)})` : 'All properties developed'}">+🏠</button></span>`;
    }).join('');
    $('mpGroupQuick').querySelectorAll('.mp-group-pill').forEach((button) => {
      button.onclick = () => {
        const indices = m.spaces.map((sp, i) => sp.group === button.dataset.group ? i : -1).filter((i) => i >= 0);
        selected = indices[(indices.indexOf(selected) + 1) % indices.length];
        pauseFollow();
        if (gl && !mode2d) { gl.setSelected(selected); gl.focusTile(selected); orthographic = false; syncViewButtons(); updateHintText(); }
        render(S, ctx);
      };
    });
    $('mpGroupQuick').querySelectorAll('.mp-group-build').forEach((button) => {
      button.onclick = () => {
        const idx = Number(button.dataset.buildIdx);
        if (Number.isInteger(idx)) action('build', idx);
      };
    });
    $('mpTiles').querySelectorAll('button').forEach((b) => {
      b.onfocus = () => previewSpace(Number(b.dataset.index));
      b.onblur = () => previewSpace(-1);
      b.onmouseenter = () => previewSpace(Number(b.dataset.index));
      b.onmouseleave = () => { if (document.activeElement !== b) previewSpace(-1); };
      const wasHeld = bindLongPress(b, () => {
        const idx = +b.dataset.index;
        selected = idx;
        if (gl) gl.setSelected(selected);
        disableAutoEnd();
        openHoldModal(idx);
      });
      b.onclick = () => {
        if (wasHeld?.()) return;
        disableAutoEnd();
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
        <strong class="mp-cash">$${usd(p.money)}<small>Worth $${usd(p.worth ?? p.money)}</small></strong>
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
    const fullGroup = m.spaces.filter((x) => x.group && x.group === sp.group), group = evenGroup(m, sp).map((o) => o.x), cash = m.players[s.me.id]?.money || 0;
    const complete = fullGroup.length && fullGroup.every((x) => x.owner === s.me.id), clear = group.every((x) => !x.mortgaged);
    const ownerComplete = !!(sp.owner && fullGroup.length && fullGroup.every((x) => x.owner === sp.owner) && !fullGroup.some((x) => x.mortgaged));
    const buildable = complete || (m.houses === 'any' && mine);
    const min = group.length ? Math.min(...group.map((x) => x.buildings)) : 0;
    const max = group.length ? Math.max(...group.map((x) => x.buildings)) : 0;
    const supply = m.bankSupply || { houses: 32, hotels: 12 };
    const hasSupply = sp.buildings === 4 ? supply.hotels >= 1 : supply.houses >= 1;
    const canBuild = !!(sp.houseCost && buildable && clear && sp.buildings < 5 && sp.buildings <= min && cash >= sp.houseCost && hasSupply);
    const canSell = !!(sp.buildings && sp.buildings >= max && (sp.buildings < 5 || supply.houses >= 4));
    const canMortgage = sp.mortgaged ? cash >= Math.ceil(sp.price / 2 * 1.1) : group.every((x) => !x.buildings);
    const setInfo = sp.houseCost ? `${fullGroup.filter((x) => x.owner === sp.owner && sp.owner).length} / ${fullGroup.length} in colour set` : '';
    const hint = sp.houseCost && !buildable ? 'Own every property in this colour group to build.' : sp.houseCost && !clear ? 'Lift mortgages in this group before building.' : sp.houseCost && sp.buildings > min ? 'Build evenly across the colour group.' : sp.houseCost && sp.buildings < 5 && !hasSupply ? `Bank is out of ${sp.buildings === 4 ? 'hotels' : 'houses'}.` : sp.houseCost && sp.buildings < 5 && cash < sp.houseCost ? 'Not enough cash to build.' : '';

    const lowCashWarn = canBuild && cash - sp.houseCost < 100 ? `⚠ Building leaves $${usd(cash - sp.houseCost)} cash.` : '';
    const propertyMarkup = `<div class="mp-deed ${sp.group}">
      <span class="mp-deed-band"></span>
      <b>${esc(sp.name)}</b>
      <small>${sp.price ? 'Purchase price $' + usd(sp.price) : 'Board space'}</small>
      ${sp.owner ? `<p>Owned by <strong>${esc(player(sp.owner))}</strong>${sp.mortgaged ? ' · <span class="mp-mort-tag">Mortgaged</span>' : ''}${sp.houseCost && ownerComplete ? ' · <span class="mp-set-badge">★ Complete set</span>' : ''}</p>` : (sp.price ? '<p>Available for purchase</p>' : '')}
      ${sp.houseCost ? `<small>House / hotel: $${usd(sp.houseCost)} each<br>${sp.buildings === 5 ? '🏨 Hotel' : sp.buildings + ' house' + (sp.buildings === 1 ? '' : 's')} · ${setInfo}</small>` : ''}
      ${sp.rents ? `<div class="mp-rents"><span>Title Deed Rent</span>${sp.rents.map((rent, n) => `<span class="${sp.buildings === n && sp.owner && !(n === 0 && ownerComplete) ? 'active-rent' : ''}">${n === 0 ? 'Base' : n === 5 ? 'Hotel' : n + ' house' + (n === 1 ? '' : 's')} <b>$${usd(rent)}</b></span>`).join('')}${ownerComplete ? `<span class="${sp.buildings === 0 ? 'active-rent' : ''}">Full set (0 houses) <b>$${usd(sp.rents[0] * 2)}</b></span>` : ''}</div>` : sp.group === 'rail' ? '<small>Rent: $25 / $50 / $100 / $200 for 1–4 railroads.</small>' : sp.group === 'utility' ? '<small>Rent: 4× the dice, or 10× with both utilities.</small>' : ''}
    </div>${active && mine && !s.paused && !ctx.readOnly && ['roll', 'end', 'buy', 'auction', 'debt'].includes(m.stage) ? `<div class="mp-property-actions">${sp.houseCost ? `${!['auction', 'debt'].includes(m.stage) ? `<button class="mp-build-btn" data-action="build" ${canBuild ? '' : 'disabled'}>🏠 Build · $${usd(sp.houseCost)}</button>${roundButton(m, sp, buildable && clear && hasSupply, cash, 'data-action')}` : ''}<button data-action="sell" ${canSell ? '' : 'disabled'}>Sell building</button>` : ''}<button data-action="${sp.mortgaged ? 'unmortgage' : 'mortgage'}" ${canMortgage && (!['auction', 'debt'].includes(m.stage) || !sp.mortgaged) ? '' : 'disabled'}>${sp.mortgaged ? 'Lift mortgage' : 'Mortgage'}</button></div>${hint ? `<p class="mp-build-hint">${hint}</p>` : ''}${lowCashWarn ? `<p class="mp-build-hint mp-cash-warn">${lowCashWarn}</p>` : ''}` : ''}`;
    if ($('mpProperty').dataset.markup !== propertyMarkup) {
      $('mpProperty').innerHTML = propertyMarkup;
      $('mpProperty').dataset.markup = propertyMarkup;
    }
    $('mpProperty').querySelectorAll('button').forEach((b) => { b.onclick = () => (b.dataset.action === 'round' ? buildRound(S.monopoly, S.monopoly.spaces[selected]) : action(b.dataset.action, selected)); });

    renderPortfolio(m, s, active);
    renderStats(m);

    const own = m.spaces.map((sp, i) => ({ sp, i })).filter((x) => x.sp.owner === s.me.id);
    const counter = active && m.stage === 'trade' && m.trade?.to === s.me.id;
    const opponents = m.seats.filter((id) => id !== s.me.id && m.players[id] && !m.players[id].out && (!counter || id === m.trade.from));
    const hasGrpBuildings = (sp) => m.spaces.some((x) => x.group && x.group === sp.group && x.buildings > 0 && (m.houses !== 'any' || x.owner === sp.owner));
    const completesFor = (sp, buyerId) => {
      if (!sp.houseCost) return false;
      const grp = m.spaces.filter((x) => x.group === sp.group);
      return grp.filter((x) => x.owner === buyerId).length === grp.length - 1 && sp.owner !== buyerId;
    };
    const choices = (items, buyerId) => (items.length ? items.map((x) => {
      const blocked = hasGrpBuildings(x.sp);
      const comp = buyerId && completesFor(x.sp, buyerId);
      return `<label class="mp-choice ${esc(x.sp.group || '')} ${blocked ? 'is-disabled' : ''}"><input type="checkbox" value="${x.i}" ${blocked ? 'disabled' : ''}><i class="mp-choice-swatch" aria-hidden="true"></i> <span>${esc(x.sp.name)}${x.sp.mortgaged ? ' · mortgaged' : ''}${blocked ? ' · has buildings' : ''}${comp ? ' <b class="mp-set-badge">★ Completes set!</b>' : ''}</span></label>`;
    }).join('') : '<p class="mp-empty">No properties</p>');
    const myJailCards = m.players[s.me.id]?.jailCards || 0;
    const tradeKey = JSON.stringify([active, m.stage, m.trade, s.me.id, myJailCards, own.map((x) => [x.i, x.sp.mortgaged, x.sp.buildings]), opponents.map((id) => [id, m.players[id]?.jailCards]), m.spaces.map((x) => [x.owner, x.buildings])]);
    if ($('mpTrade').dataset.key !== tradeKey) {
      $('mpTrade').dataset.key = tradeKey;
      const comparison = counter ? `<div class="mp-trade-compare">${[['You receive',m.trade.give,m.trade.give_jail],['You give',m.trade.receive,m.trade.receive_jail]].map(([label, ids, jc]) => `<div><b>${label}</b>${ids.map((i) => `<div class="mp-deed ${esc(m.spaces[i].group)}"><span class="mp-deed-band"></span><strong>${esc(m.spaces[i].name)}</strong><small>List $${usd(m.spaces[i].price)}${m.spaces[i].mortgaged ? ' · Mortgaged' : ''}${m.spaces[i].rents ? ' · Base rent $' + usd(m.spaces[i].rents[0]) : ''}</small></div>`).join('')}${jc ? `<div class="mp-deed"><span class="mp-deed-band"></span><strong>🎟 ${jc} Jail card${jc > 1 ? 's' : ''}</strong></div>` : ''}${!ids.length && !jc ? '<small>No properties</small>' : ''}</div>`).join('')}</div>` : '';
      $('mpTrade').innerHTML = active && (['roll', 'end'].includes(m.stage) || counter) && opponents.length ? `${comparison}<details class="mp-trade"><summary>🤝 ${counter ? 'Counter offer' : 'Offer a trade'}</summary><label>Player<select id="mpTarget">${opponents.map((id) => `<option value="${esc(id)}">${esc(player(id))}</option>`).join('')}</select></label><div class="mp-trade-label">Your properties</div><div id="mpGive" class="mp-choices"></div><div class="mp-trade-label">Their properties</div><div id="mpReceive" class="mp-choices"></div>${myJailCards ? `<label class="mp-jail-row">You add jail cards <input id="mpGiveJail" type="number" min="0" max="${myJailCards}" value="${counter ? (m.trade.receive_jail || 0) : 0}"></label>` : ''}<label class="mp-jail-row" id="mpRecJailRow" hidden>They add jail cards <input id="mpReceiveJail" type="number" min="0" max="0" value="${counter ? (m.trade.give_jail || 0) : 0}"></label><div class="mp-cash-row"><label>You add $<input id="mpCash" type="number" min="0" step="1" value="${counter ? m.trade.request : 0}"></label><span class="mp-cash-chips"><button type="button" class="mp-chip" data-cash-target="mpCash" data-add="50">+$50</button><button type="button" class="mp-chip" data-cash-target="mpCash" data-add="100">+$100</button></span></div><div class="mp-cash-row"><label>They add $<input id="mpRequest" type="number" min="0" step="1" value="${counter ? m.trade.cash : 0}"></label><span class="mp-cash-chips"><button type="button" class="mp-chip" data-cash-target="mpRequest" data-add="50">+$50</button><button type="button" class="mp-chip" data-cash-target="mpRequest" data-add="100">+$100</button></span></div><p id="mpTradeValue" aria-live="polite"></p><button id="mpOffer">${counter ? 'Send counter' : 'Send offer'}</button></details>` : '';
      if ($('mpOffer')) {
        const clampInt = (v, maxVal) => Math.max(0, Math.min(maxVal ?? Infinity, Math.floor(Number(v) || 0)));
        const mortFeeFor = (id) => [...$(id).querySelectorAll('input:checked')].reduce((sum, input) => {
          const deed = S.monopoly.spaces[Number(input.value)];
          return sum + (deed.mortgaged ? Math.ceil(Math.floor(deed.price / 2) * 0.1) : 0);
        }, 0);
        const updateValue = () => {
          const model = S.monopoly;
          $('mpCash').max = model.players[S.me.id].money;
          $('mpRequest').max = model.players[$('mpTarget').value]?.money ?? 0;
          const value = (id, cashId, jailId) => [...$(id).querySelectorAll('input:checked')].reduce((sum, input) => {
            const deed = model.spaces[Number(input.value)];
            return sum + (deed.mortgaged ? Math.floor(deed.price / 2) : deed.price);
          }, clampInt($(cashId).value, Number($(cashId).max)) + clampInt($(jailId)?.value || 0, Number($(jailId)?.max || 0)) * 50);
          const myFee = mortFeeFor('mpReceive');
          const theirFee = mortFeeFor('mpGive');
          const feeNote = (myFee || theirFee) ? ` (10% mortgage fee: you $${usd(myFee)}, them $${usd(theirFee)})` : '';
          $('mpTradeValue').textContent = `Estimated value (list price; mortgaged deeds at half): You offer $${usd(value('mpGive', 'mpCash', 'mpGiveJail'))} · They offer $${usd(value('mpReceive', 'mpRequest', 'mpReceiveJail'))}${feeNote}`;
        };
        const refresh = () => {
          const targetId = $('mpTarget').value;
          $('mpGive').innerHTML = choices(own, targetId);
          $('mpReceive').innerHTML = choices(S.monopoly.spaces.map((sp, i) => ({ sp, i })).filter((x) => x.sp.owner === targetId), s.me.id);
          const tJail = S.monopoly.players[targetId]?.jailCards || 0;
          if ($('mpRecJailRow')) {
            $('mpRecJailRow').hidden = !tJail;
            if ($('mpReceiveJail')) { $('mpReceiveJail').max = String(tJail); if (!tJail) $('mpReceiveJail').value = '0'; }
          }
          updateValue();
        };
        $('mpTarget').onchange = refresh; refresh();
        if (counter) {
          $('mpGive').querySelectorAll('input').forEach((el) => { el.checked = m.trade.receive.includes(Number(el.value)); });
          $('mpReceive').querySelectorAll('input').forEach((el) => { el.checked = m.trade.give.includes(Number(el.value)); });
          updateValue();
        }
        $('mpTrade').querySelectorAll('.mp-chip').forEach((chip) => {
          chip.onclick = () => {
            const input = $(chip.dataset.cashTarget);
            if (!input) return;
            const maxVal = Number(input.max || Infinity);
            input.value = String(clampInt(clampInt(input.value, maxVal) + Number(chip.dataset.add), maxVal));
            updateValue();
          };
        });
        $('mpTrade').oninput = updateValue;
        $('mpTrade').onchange = updateValue;
        const tradeDetails = $('mpTrade').querySelector('details');
        if (tradeDetails) tradeDetails.ontoggle = () => { if (tradeDetails.open) disableAutoEnd(); else scheduleAutoActions(); };
        $('mpOffer').onclick = () => {
          const cashVal = clampInt($('mpCash').value, Number($('mpCash').max));
          const reqVal = clampInt($('mpRequest').value, Number($('mpRequest').max));
          const gjVal = $('mpGiveJail') ? clampInt($('mpGiveJail').value, Number($('mpGiveJail').max)) : 0;
          const rjVal = $('mpReceiveJail') ? clampInt($('mpReceiveJail').value, Number($('mpReceiveJail').max)) : 0;
          $('mpCash').value = String(cashVal);
          $('mpRequest').value = String(reqVal);
          if (!$('mpCash').reportValidity() || !$('mpRequest').reportValidity()) return;
          const values = (id) => [...$(id).querySelectorAll('input:checked')].map((o) => Number(o.value));
          const payload = { give: values('mpGive'), receive: values('mpReceive'), target: $('mpTarget').value, cash: cashVal, request: reqVal };
          if (gjVal > 0) payload.give_jail = gjVal;
          if (rjVal > 0) payload.receive_jail = rjVal;
          ctx.quiet(ctx.act(counter ? 'counter_trade' : 'trade', payload));
        };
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
        el.innerHTML = `<span>${tokenIcons[seat % tokenIcons.length]}</span><b class="mp-tok-tag"></b><i class="mp-tok-lock" aria-hidden="true">🔒</i>`;
        layer.append(el);
        placeToken(el, p.position, seat, !!p.jail);
        tokenPos[id] = p.position;
      }
      el.classList.toggle('is-me', isMe);
      el.classList.toggle('is-turn', isTurn);
      el.classList.toggle('is-winner', isWinner);
      el.classList.toggle('is-jailed', !!p.jail);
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
    const holdModal = $('mpHoldModal');
    if (holdModal && !holdModal.hidden && holdIdx >= 0) renderHoldModal(holdIdx);
  }

  function renderHoldModal(idx) {
    const modal = $('mpHoldModal'), m = S?.monopoly;
    if (!modal || !m) return;
    const sp = m.spaces[idx];
    if (!sp || !sp.price) return;
    const mine = sp.owner === S.me?.id, active = S.turn === S.me?.id && S.phase === 'playing' && !S.paused && !ctx?.readOnly && !S.me?.spectator;
    const fullGroup = m.spaces.filter((x) => x.group && x.group === sp.group), group = evenGroup(m, sp).map((o) => o.x);
    const ownedInGrp = sp.owner && fullGroup.length ? fullGroup.filter((x) => x.owner === sp.owner).length : 0;
    const complete = !!(sp.group && fullGroup.length && (fullGroup.every((x) => x.owner === sp.owner) || (m.houses === 'any' && sp.owner)));
    const clear = group.every((x) => !x.mortgaged);
    const cash = m.players?.[S.me?.id]?.money || 0;
    const min = group.length ? Math.min(...group.map((x) => x.buildings)) : 0;
    const max = group.length ? Math.max(...group.map((x) => x.buildings)) : 0;
    const supply = m.bankSupply || { houses: 32, hotels: 12 };
    const hasSupply = sp.buildings === 4 ? supply.hotels >= 1 : supply.houses >= 1;
    const canBuild = !!(active && mine && sp.houseCost && complete && clear && sp.buildings < 5 && sp.buildings <= min && cash >= sp.houseCost && hasSupply && !['auction', 'debt'].includes(m.stage));
    const canSell = !!(active && mine && sp.buildings && sp.buildings >= max && (sp.buildings < 5 || supply.houses >= 4));
    const canMortgage = !!(active && mine && (sp.mortgaged ? (cash >= Math.ceil(sp.price / 2 * 1.1) && !['auction', 'debt'].includes(m.stage)) : group.every((x) => !x.buildings)));
    const hasBand = !!(sp.group && sp.group !== 'rail' && sp.group !== 'utility');
    let curRent = '';
    if (!sp.mortgaged) {
      if (sp.rents) curRent = `Rent $${usd(sp.owner && complete && !sp.buildings ? sp.rents[0] * 2 : sp.rents[sp.buildings || 0])}`;
      else if (sp.group === 'rail') curRent = sp.owner ? `Rent $${usd(25 * (2 ** Math.max(0, ownedInGrp - 1)))}` : 'Rent $25–$200';
      else if (sp.group === 'utility') curRent = sp.owner ? `Rent ${ownedInGrp >= 2 ? '10×' : '4×'} dice` : 'Rent 4× / 10× dice';
    }
    const hint = !mine ? (sp.owner ? `Owned by ${player(sp.owner)}` : 'Unowned property')
      : !active ? 'Manage properties on your turn.'
      : sp.houseCost && !complete ? `Own all ${fullGroup.length} in this colour set to build (${ownedInGrp}/${fullGroup.length}).`
      : sp.houseCost && !clear ? 'Lift mortgages in this group before building.'
      : sp.houseCost && sp.buildings > min ? 'Build evenly across the colour group.'
      : sp.houseCost && sp.buildings < 5 && !hasSupply ? `Bank is out of ${sp.buildings === 4 ? 'hotels' : 'houses'}.`
      : sp.houseCost && sp.buildings < 5 && cash < sp.houseCost ? `Need $${usd(sp.houseCost)} to build.`
      : '';
    const lowCashWarn = canBuild && cash - sp.houseCost < 100 ? `⚠ Building leaves $${usd(cash - sp.houseCost)} cash.` : '';
    modal.innerHTML = `<div class="mp-hold-card ${esc(sp.group || '')}">
      ${hasBand ? '<span class="mp-hold-band"></span>' : ''}
      <div class="mp-hold-head"><strong>${esc(sp.name)}</strong><button type="button" class="mp-hold-close" aria-label="Close">✕</button></div>
      <p class="mp-hold-meta">${sp.owner ? `Owner: ${esc(player(sp.owner))}` : `Unowned · $${usd(sp.price)}`}${curRent ? ` · ${curRent}` : ''}${sp.houseCost ? ` · House $${usd(sp.houseCost)}` : ''}${sp.buildings ? ` · ${sp.buildings === 5 ? '🏨 Hotel' : sp.buildings + ' 🏠'}` : ''}${sp.mortgaged ? ' · Mortgaged' : ''}</p>
      ${mine && active ? `<div class="mp-hold-btns">
        ${sp.houseCost && !['auction', 'debt'].includes(m.stage) ? `<button type="button" class="primary" data-act="build" ${canBuild ? '' : 'disabled'}>🏠 Build ($${usd(sp.houseCost)})</button>${roundButton(m, sp, complete && clear && hasSupply, cash, 'data-act')}` : ''}${sp.houseCost && sp.buildings ? `<button type="button" data-act="sell" ${canSell ? '' : 'disabled'}>Sell</button>` : ''}
        <button type="button" data-act="${sp.mortgaged ? 'unmortgage' : 'mortgage'}" ${canMortgage ? '' : 'disabled'}>${sp.mortgaged ? `Lift ($${usd(Math.ceil(sp.price / 2 * 1.1))})` : `Mortgage (+$${usd(Math.floor(sp.price / 2))})`}</button>
      </div>` : ''}
      ${hint ? `<p class="mp-hold-hint">${esc(hint)}</p>` : ''}
      ${lowCashWarn ? `<p class="mp-hold-hint mp-cash-warn">${esc(lowCashWarn)}</p>` : ''}
    </div>`;
    const closeHold = () => { modal.hidden = true; holdIdx = -1; scheduleAutoActions(); };
    modal.querySelector('.mp-hold-close').onclick = closeHold;
    modal.onclick = (e) => { if (e.target === modal) closeHold(); };
    modal.querySelectorAll('[data-act]').forEach((btn) => {
      btn.onclick = () => {
        if (btn.dataset.act === 'round') buildRound(m, sp);
        else ctx.act(btn.dataset.act, { property: idx });
        closeHold();
      };
    });
  }

  function openHoldModal(idx) {
    const modal = $('mpHoldModal'), m = S?.monopoly;
    if (!modal || !m || !m.spaces[idx]?.price) return;
    holdIdx = idx;
    renderHoldModal(idx);
    modal.hidden = false;
    disableAutoEnd();
    scheduleAutoActions();
  }

  return { mount, render, unmount, overDelay: 3400 };
})();
