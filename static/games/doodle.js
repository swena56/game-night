// Doodle Dash: strokes arrive from the server as they start; each new stroke animates over its time slot.
UI.doodle = (() => {
  let hintSeen = { round: 0, hint: '' }, previousTries = null, raceStart = null, raceNote = '', endSeen = false;
  let focusRound = 0, tried = { round: 0, set: new Set() }, lastSendAt = -1e9, dupeNote = '', dupeTimer = 0;
  let inkLayer = null, penTip = null, penHalo = null, penPath = null, penShape = '', penLength = 0, penAnim = null, penStartOffset = 0, penUseCss = false;
  let boardKey = '', galleryKey = '', revealKey = '', solversKey = '', pausedInkKey = '', hintFitKey = '';
  let fitObserver = null, mqFine = null, mqCoarse = null;
  let S, ctx, svg, revealPopped = 0, graceSeen = 0, twistSeen = 0, drawnRound = 0, drawnCount = 0, receivedAt = 0, tickTimer = 0, penFrame = 0, seenSolved = '', lastTick = 0;
  const NS = 'http://www.w3.org/2000/svg';
  const MARKERS = ['#2b2140', '#1d4ed8', '#b91c1c', '#047857', '#7c3aed', '#c2410c'];
  const RAINBOW = ['#e63946', '#f77f00', '#059669', '#2563eb', '#7c3aed', '#db2777'];
  const TWIST_META = {
    golden: ['✨', 'Golden · 2× pts'],
    flip: ['🙃', 'Upside-down'],
    mirror: ['🪞', 'Mirror flip'],
    ghost: ['👻', 'Vanishing ink'],
    rainbow: ['🌈', 'Rainbow · +2'],
  };
  const $ = (id) => document.getElementById(id);
  const isFinePointer = () => (mqFine ||= matchMedia('(hover: hover) and (pointer: fine)')).matches;
  const isCoarsePointer = () => (mqCoarse ||= matchMedia('(pointer: coarse)')).matches;

  function mount(main, side) {
    drawnRound = 0; drawnCount = 0; previousTries = null; raceStart = null; raceNote = ''; endSeen = false; hintSeen = { round: 0, hint: '' }; seenSolved = ''; revealPopped = 0; graceSeen = 0; twistSeen = 0; focusRound = 0; boardKey = ''; galleryKey = ''; revealKey = ''; solversKey = ''; pausedInkKey = ''; hintFitKey = ''; stageSeen = null; upUntil = 0; moveShown = -1; heard = null; lastTick = 0;
    tried = { round: 0, set: new Set() }; lastSendAt = -1e9; dupeNote = ''; clearTimeout(dupeTimer); dupeTimer = 0;
    main.innerHTML = `<div class="dd">
      <div class="dd-top"><div id="ddMini" class="dd-mini" hidden></div><div id="ddCards" class="dd-cards" hidden></div></div>
      <div class="dd-head"><span id="ddCat" class="dd-cat"></span><span id="ddRound" class="dd-round"></span><span id="ddRibbon" class="dd-ribbon" hidden></span></div>
      <div class="dd-paper"><svg id="ddSvg" viewBox="-4 -4 108 108"></svg><span id="ddChip" class="dd-chip" hidden></span><span id="ddPrize" class="dd-prize" hidden></span><span id="ddTwist" class="dd-twist" hidden></span><span id="ddScene" class="dd-scene" hidden></span><div id="ddWait" class="dd-wait" hidden></div><div id="dd3d" class="dd-3d" hidden><div class="dd-3d-rules" hidden></div><span class="dd-3d-tip" aria-hidden="true">Tap to view drawing</span></div><canvas class="dd-fx" aria-hidden="true"></canvas></div>
      <div class="dd-dock">
        <div class="dd-clock"><small id="ddLeft"></small></div>
        <div id="ddMove" class="dd-move" hidden><div class="dd-die" aria-hidden="true">${'<i></i>'.repeat(9)}</div><div class="dd-move-txt"><b id="ddMoveN"></b><small id="ddMoveSub"></small><span class="dd-move-pips">${'<i></i>'.repeat(6)}</span></div></div>
        <div id="ddRaceResult" class="dd-race-result" hidden></div>
        <div id="ddHint" class="dd-hint"></div>
        <button id="ddChime" class="dd-chime" type="button" hidden>🔔 Buzz in</button>
        <button id="ddOops" class="dd-oops" type="button" hidden title="Rang it by mistake? Take it back (Esc)">↩ Oops</button>
      </div>
      <div id="ddAnswer" class="dd-answer" hidden></div>
      <form id="ddForm" class="row dd-form" autocomplete="off">
        <input id="ddGuess" aria-label="Your guess" aria-describedby="ddTries ddStatus" maxlength="40" placeholder="What is it?" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
        <button class="primary" id="ddSend">Guess</button>
      </form>
      <div id="ddFeed" class="dd-feed" hidden aria-label="Recent guesses"></div>
      <div class="dd-under"><span id="ddStreak" class="dd-streak-pill" hidden></span><span id="ddTries" class="dd-tries"></span><span id="ddStatus" class="dd-status"></span><span id="ddAnnounce" class="dd-sr" role="status" aria-live="polite"></span></div>
      <div id="ddHelp" class="dd-help" hidden></div></div>`;
    side.innerHTML = '<div id="ddBoardPanel" class="panel" hidden><details id="ddBoardDetails"><summary>🗺️ Level board</summary><p class="hint left">Markers show the last picture each player guessed.</p><div id="ddBoard" class="dd-board"></div></details></div><div id="ddSolversPanel" class="panel"><h3>This picture</h3><div id="ddSolvers"></div></div><div id="ddGalleryPanel" class="panel dd-gallery-panel" hidden><h3>🖼️ Round gallery</h3><div id="ddHighlights" class="dd-highlights" hidden></div><div id="ddGallery"></div></div>';
    const det = $('ddBoardDetails');
    if (det) {
      let open = true;
      try { open = localStorage.getItem('doodle.boardDetails') !== '0'; } catch {}
      det.open = open;
      det.ontoggle = () => { try { localStorage.setItem('doodle.boardDetails', det.open ? '1' : '0'); } catch {} };
    }
    svg = $('ddSvg');
    inkLayer = null; penTip = penHalo = penPath = penAnim = null; penShape = ''; penLength = 0; penStartOffset = 0; penUseCss = false;
    $('dd3d').onclick = (e) => {
      if (board3d?.wasDrag?.() || board3d?.tapPawn?.(e.clientX, e.clientY)) return;  // #838 a drag turned it, #839 a tap picked a pawn
      board3dGone = S?.doodle?.round || 0; if (S) scene3d(S.doodle);  // tap: back to the picture
    };
    const send = () => {
      if ($('ddSend').disabled) return;
      const text = $('ddGuess').value.trim();
      if (!text) return;
      const now = performance.now();
      if (now - lastSendAt < 350) return;  // guard against accidental double-taps
      const round = S?.doodle?.round || 0;
      const key = guessKey(text);
      if (tried.round !== round) { tried = { round, set: new Set() }; }
      if (key && tried.set.has(key) && S?.doodle?.stage === 'draw') {
        const form = $('ddForm');
        form.classList.remove('miss'); void form.offsetWidth; form.classList.add('miss');
        ctx.buzz?.(30);
        dupeNote = `Already tried “${text.slice(0, 24)}”`;
        clearTimeout(dupeTimer); dupeTimer = setTimeout(() => { dupeNote = ''; tick(); }, 1800);
        $('ddGuess').select?.();
        tick();
        return;
      }
      if (key) tried.set.add(key);
      lastSendAt = now; dupeNote = ''; clearTimeout(dupeTimer);
      $('ddGuess').value = '';
      if (isCoarsePointer()) $('ddGuess').blur();
      // #1586: a guess that lands just after a rival chimes in is refused: put the word back so it isn't lost
      ctx.act('guess', { text }).catch((err) => {
        if (!$('ddGuess').value) $('ddGuess').value = text;
        ctx.toast?.(err?.message || 'That guess did not go through.');
      });
    };
    // (#476) swipe keyboards (Gboard, SwiftKey) put the word in through a composition, and their keys arrive as
    // 'Unidentified': a send pressed while the word is still composing waits for it to land, and a word that
    // lands in Chime in first rings the chime the way a typed key does
    const guess = $('ddGuess');
    let composing = false, sendAfter = false;
    guess.addEventListener('compositionstart', () => { composing = true; });
    guess.addEventListener('compositionend', () => {
      composing = false;
      if (sendAfter) { sendAfter = false; setTimeout(send, 0); }
    });
    guess.addEventListener('input', () => {
      if (dupeNote) { dupeNote = ''; clearTimeout(dupeTimer); }
      if (guess.value.trim()) chimeIfFree();
    });
    guess.addEventListener('focus', () => requestAnimationFrame(fit));
    guess.addEventListener('blur', () => requestAnimationFrame(fit));
    guess.addEventListener('beforeinput', (e) => {  // some keyboards send their ↵ as a line break rather than a submit
      if (e.inputType === 'insertLineBreak') { e.preventDefault(); $('ddForm').requestSubmit?.(); }
    });
    $('ddForm').onsubmit = (e) => {
      e.preventDefault();
      if (composing) { sendAfter = true; setTimeout(() => { if (sendAfter) { sendAfter = false; send(); } }, 250); return; }
      send();
    };
    // a tap on Guess mustn't take focus from the box: closing the phone keyboard reflows the page (the side panel and
    // player list come back) and the button jumps away before the tap lands, so the first tap did nothing
    for (const id of ['ddSend', 'ddChime']) $(id).addEventListener('mousedown', (e) => { if (document.activeElement === $('ddGuess')) e.preventDefault(); });
    $('ddChime').onclick = () => {
      if ($('ddChime').disabled) return;
      chimedAt = performance.now();
      // Reveal and focus during the tap itself: mobile browsers won't open the keyboard after a server reply.
      $('ddForm').hidden = false;
      $('ddGuess').focus();
      ctx.quiet(ctx.act('chime', {}));
    };
    $('ddOops').onclick = () => {
      if ($('ddOops').hidden) return;
      $('ddOops').hidden = true; $('ddGuess').value = ''; $('ddGuess').blur?.();
      ctx.quiet(ctx.act('unchime', {}));
    };
    host = main;
    document.addEventListener('keydown', keyChime, true);
    addEventListener('resize', fit);
    visualViewport?.addEventListener('resize', fit);
    if (typeof ResizeObserver === 'function') {
      fitObserver = new ResizeObserver(fit);
      fitObserver.observe(main.querySelector('.dd'));
    }
    tickTimer = setInterval(tick, 200);
  }

  // #851: the same folding as the server's norm(): case, punctuation, a leading a/an/the/some and spaces
  function guessKey(text) {
    return text.toLowerCase().replace(/-/g, ' ').replace(/[^a-z ]/g, '').trim().replace(/^(an?|the|some) /, '').replace(/\s+/g, '');
  }

  // 🔔 in Chime in first, almost any key rings the chime — a letter also starts your answer in the guess box
  const NOT_CHIME = new Set(['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock', 'Fn', 'ContextMenu',
    'PageUp', 'PageDown', 'Home', 'End', 'Insert', 'PrintScreen', 'Pause', 'AudioVolumeUp', 'AudioVolumeDown', 'AudioVolumeMute', 'Dead', 'Unidentified']);
  // ring the chime for text that arrived without a key we could see (a swipe or a paste), if nobody holds it
  let chimedAt = -1e9, chimeTick = 0, partialAt = 0, wasTwistActive = '', myGate = null;
  function chimeIfFree() {
    const btn = $('ddChime');
    if (btn && !btn.hidden && !btn.disabled && S?.doodle?.mode === 'chime' && !S.doodle.chime && performance.now() - chimedAt > 1200) btn.click();  // a key just rang it
  }
  function keyChime(e) {
    if (e.key === 'Escape' && !$('ddOops')?.hidden) { e.preventDefault(); $('ddOops').click(); return; }  // #843
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || NOT_CHIME.has(e.key) || /^F\d+$/.test(e.key)) return;
    const btn = $('ddChime'), guess = $('ddGuess');
    if (!btn || btn.hidden || btn.disabled || S?.doodle?.mode !== 'chime') return;
    const t = e.target;
    if (t !== guess && t?.matches?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;  // chat and the like
    if (['modal', 'chatPanel', 'prefsPanel', 'gameMenu'].some((id) => { const el = document.getElementById(id); return el && !el.hidden; })) return;
    if (t === guess && e.key === 'Enter' && guess.value.trim()) return;  // a typed answer sends (and chimes) as it is
    if (t === guess && performance.now() - chimedAt < 1200) return;  // rapid typing while waiting for chime ack
    btn.click();
    if (t === guess && e.key.length === 1) return;  // the letter goes into the box on its own
    e.preventDefault();
    if (e.key.length === 1 && e.key !== ' ' && !guess.disabled) { guess.value += e.key; guess.setSelectionRange?.(guess.value.length, guess.value.length); }
  }

  function hintLabel(text, stage) {
    if (!text) return '';
    if (stage === 'reveal') return `Answer: ${text}`;
    const words = text.split(' ').filter(Boolean);
    const counts = words.map((w) => [...w].filter((c) => c !== '-').length);
    const base = words.length === 1 ? `${counts[0]} letters`
      : `${words.length} words: ${counts.join(', ')} letters`;
    const first = text[0];
    return first && first !== '_' && first !== ' ' ? `${base}, starts with ${first}` : base;
  }

  // Keep every underscore/letter hint on one crisp line at any viewport width or answer length.
  function fitHint() {
    const hint = $('ddHint');
    if (!hint?.isConnected) return;
    const text = S?.doodle?.hint || '';
    const avail = Math.floor(hint.clientWidth || hint.parentElement?.clientWidth || 0);
    if (!text || avail < 40) {
      if (hintFitKey) { hintFitKey = ''; hint.style.removeProperty('--cell'); hint.style.removeProperty('--hint-gap'); }
      return;
    }
    const wide = !!host?.querySelector('.dd')?.classList.contains('wide');
    const key = `${avail}:${wide}:${text}`;
    if (key === hintFitKey) return;
    hintFitKey = key;
    const chars = [...text];
    let units = 0;
    for (const ch of chars) units += ch === ' ' ? 0.7 : ch === '-' ? 0.55 : 1;
    const gaps = Math.max(0, chars.length - 1);
    const maxCell = wide ? 24 : 26;
    const safeW = Math.max(40, avail - 8);
    let cell = Math.min(maxCell, safeW / Math.max(1, units + gaps * 0.22));
    let gap = Math.min(6, Math.max(1.5, cell * 0.22));
    if (units * cell + gaps * gap > safeW) {
      gap = Math.min(gap, Math.max(1, (safeW - units * 8) / Math.max(1, gaps)));
      cell = Math.max(7, (safeW - gaps * gap) / Math.max(1, units));
    }
    cell = Math.floor(cell * 10) / 10;
    gap = Math.floor(gap * 10) / 10;
    if (units * cell + gaps * gap > safeW && gaps > 0) {
      gap = Math.max(1, Math.floor(((safeW - units * cell) / gaps) * 10) / 10);
    }
    hint.style.setProperty('--cell', `${cell}px`);
    hint.style.setProperty('--hint-gap', `${gap}px`);
  }

  // the biggest square the column and the screen height allow, with the bar, hint and guess box still in view
  let host = null, fitKey = '', fitSize = 0, fitTall = 0, formH = 50;
  // On a big screen whose game column is wider than it is tall, the controls move into a column beside the paper and
  // the paper takes the whole height; otherwise they sit under it.
  const SIDE_W = 330, SIDE_GAP = 18;
  function fit() {
    const dd = host?.querySelector('.dd'), paper = dd?.querySelector('.dd-paper');
    if (!paper?.isConnected) return;
    const typing = document.activeElement === $('ddGuess') && isCoarsePointer();
    dd.classList.toggle('typing', typing);
    const width = dd.clientWidth, view = typing ? (visualViewport?.height || innerHeight) : innerHeight;
    if (!width) return;
    const ddTop = typing ? Math.max(0, dd.getBoundingClientRect().top - (visualViewport?.offsetTop || 0)) : dd.getBoundingClientRect().top + scrollY;
    const wide = dd.classList.contains('wide');
    // the controls' own height (head, bar, meter, hint, chime, guess box, status), the same in either layout. The
    // answer card after a picture isn't counted (it may run below the fold rather than shrink the finished picture),
    // and the guess box counts while hidden so the picture doesn't jump when it comes and goes.
    let controls = 0, topH = 0;
    for (const el of dd.children) {
      if (el === paper || el.id === 'ddAnswer') continue;
      if (el.id === 'ddForm') { if (!el.hidden) formH = el.offsetHeight + 8; controls += formH; continue; }
      if (el.hidden || getComputedStyle(el).display === 'none') continue;
      const cs = getComputedStyle(el), h = el.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
      controls += h;
      if (el.classList.contains('dd-top')) topH = h;
    }
    const key = `${width}:${view}:${Math.round(ddTop)}:${Math.round(controls / 8)}:${typing}`;
    if (key === fitKey) { fitHint(); return; }
    fitKey = key;
    const stacked = Math.min(width, view - ddTop - controls - 16);
    // beside: in a board race the player cards stay across the top, over both columns (#472)
    const beside = width >= 760 ? Math.min(width - SIDE_W - SIDE_GAP, view - ddTop - topH - 16) : 0;
    const useWide = beside > stacked + 60 && view - ddTop - 16 >= controls;  // the side column must fit its controls
    // stacked, the paper takes the column's whole width and as much height as is free (the drawing stays centred)
    const size = Math.floor(useWide ? Math.max(0, beside) : width);
    const tall = Math.floor(useWide ? size : Math.min(width, Math.max(Math.min(typing ? 120 : 240, width), view - ddTop - controls - 16)));
    if (useWide !== wide) dd.classList.toggle('wide', useWide);
    else if (Math.abs(size - fitSize) < 2 && Math.abs(tall - fitTall) < 2) { fitHint(); return; }
    fitSize = size; fitTall = tall;
    dd.style.setProperty('--dd-size', `${size}px`);
    dd.style.setProperty('--dd-h', `${tall}px`);
    dd.style.setProperty('--dd-side', `${SIDE_W}px`);
    fitHint();
  }

  function unmount() {
    removeEventListener('resize', fit); visualViewport?.removeEventListener('resize', fit);
    fitObserver?.disconnect(); fitObserver = null;
    document.removeEventListener('keydown', keyChime, true);
    host = null; fitKey = ''; fitSize = 0; fitTall = 0; hintFitKey = ''; moveShown = -1; heard = null; lastTick = 0; twistSeen = 0;
    clearInterval(tickTimer); cancelAnimationFrame(penFrame); penFrame = 0; for (const k in rings) delete rings[k];
    $('ddGallery')?.querySelectorAll('.dd-gallery-art').forEach((img) => img._replayStop?.());
    clearTimeout(dupeTimer); dupeTimer = 0; dupeNote = '';
    inkLayer = penTip = penHalo = penPath = penAnim = null;
    clearTimeout(board3dTimer); board3dTimer = 0; clearTimeout(board3dHideTimer); board3dHideTimer = 0;
    board3dRound = 0; board3dLoading = false; board3dFailed = false; board3dGone = 0;
    board3d?.dispose(); board3d = null;
    cancelAnimationFrame(fxFrame); fxFrame = 0; fxStopObserve?.(); fxStopObserve = null; fxCanvas = null; fx = null; rockets = [];
  }

  // after a board-race picture is finished, the paper turns into the 3D board for the rest of the reveal
  let board3d = null, board3dTimer = 0, board3dHideTimer = 0, board3dRound = 0, board3dFailed = false, board3dLoading = false, board3dGone = 0;
  // while the board is up, the answer sits in a ribbon above the paper instead of on it
  function on3d(up) {
    host?.querySelector('.dd')?.classList.toggle('on3d', up);
    $('ddRibbon').hidden = S?.doodle?.stage !== 'reveal';  // (#475) every reveal: the answer sits above the paper, never on it
  }
  function scene3d(d) {
    const box = $('dd3d');
    if (!box) return;
    const race = d.board_race, rules = box.querySelector('.dd-3d-rules');
    if (race && rules) {
      const me = race.players.find((p) => p.id === S.me.id), special = race.special_spaces || {};
      const order = me && race.color_orders?.[me.level - 1];
      const lines = [race.team_race && me ? `Team ${me.team + 1} · shared piece` : '',
        special.safe?.length ? '🛡 Safe' : '', special.lucky?.length ? '★ Lucky +1' : '',
        special.mystery?.length ? '? Mystery' : ''].filter(Boolean);
      if (order) lines.push(`🌈 ${order.map((i) => COLOR_NAMES[i]).join(' → ')} · +2${me.order_failed ? ' (missed)' : ''}`);
      rules.textContent = lines.join('   ·   ');
      rules.hidden = !lines.length;
    }
    // only when someone moved, and not once you've tapped it away
    // the winner's finale on the trophy stays up behind the results
    const finale = !!d.board_race && S.phase === 'over' && d.board_race.players.some((q) => q.position > 16);
    const want = !!d.board_race && d.stage === 'reveal' && (S.phase === 'playing' || finale) && d.solvers.length > 0 && board3dGone !== d.round;
    if (d.board_race && !board3d && !board3dFailed && !board3dLoading && d.stage === 'draw') {
      // get three.js and the board ready while the first picture draws, so the reveal shows it straight away
      board3dLoading = true;
      setTimeout(() => window.GL3?.load().then(() => {
        if (!board3d && box.isConnected && S?.doodle?.board_race) { board3d = makeBoard3D(box); board3d?.prepare(boardDisplay(S.doodle.board_race)); }
        if (!board3d) board3dFailed = true;
      }).catch(() => { board3dFailed = true; }), 1500);
    }
    if (!want) {
      clearTimeout(board3dTimer); board3dTimer = 0;
      if (!box.hidden && !board3dHideTimer) {
        box.classList.remove('in');
        box.classList.add('out');
        board3dHideTimer = setTimeout(() => {
          board3dHideTimer = 0;
          box.hidden = true;
          box.classList.remove('out');
          board3d?.hide();
        }, 850);
      }
      on3d(false);
      return;
    }
    clearTimeout(board3dHideTimer); board3dHideTimer = 0;
    box.classList.remove('out');
    if (!box.hidden) {
      if (!box.classList.contains('in')) requestAnimationFrame(() => box.classList.add('in'));
      board3d?.show(boardDisplay(d.board_race));
      return;
    }
    if (board3dTimer || board3dRound === d.round || board3dFailed) return;
    board3dRound = d.round;
    board3dTimer = setTimeout(async () => {
      board3dTimer = 0;
      try { await window.GL3?.load(); } catch { board3dFailed = true; return; }
      const now = S?.doodle;
      if (!now?.board_race || now.stage !== 'reveal' || !box.isConnected) return;
      board3d ||= window.THREE ? makeBoard3D(box) : null;
      if (!board3d) { board3dFailed = true; return; }
      board3d.warm?.();
      box.hidden = false;
      requestAnimationFrame(() => box.classList.add('in'));
      on3d(true);
      board3d.show(boardDisplay(now.board_race));
    }, 1300);  // first a moment on the finished drawing and its answer
  }

  function ensurePen() {
    const active = penPath && S?.doodle?.stage === 'draw' && S.doodle.drawn < 1 && !S.paused && !S.doodle.chime;
    if (active) {
      if (!penTip?.isConnected) drawPen();
      else if (!penFrame) penFrame = requestAnimationFrame(drawPen);
    } else {
      if (penTip?.isConnected) penTip.style.display = 'none';
      if (penHalo?.isConnected) penHalo.style.display = 'none';
    }
  }

  function drawPen() {
    penFrame = 0;
    if (!svg?.isConnected) return;
    if (!penHalo?.isConnected) { penHalo = document.createElementNS(NS, 'circle'); penHalo.setAttribute('class', 'dd-pen-halo'); penHalo.setAttribute('r', '3.3'); svg.append(penHalo); }
    if (!penTip?.isConnected) { penTip = document.createElementNS(NS, 'circle'); penTip.setAttribute('class', 'dd-pen-tip'); penTip.setAttribute('r', '1.5'); svg.append(penTip); }
    const tip = penTip, halo = penHalo, path = penPath;
    const visible = path && S?.doodle?.stage === 'draw' && S.doodle.drawn < 1 && !S.paused && !S.doodle.chime;
    tip.style.display = halo.style.display = visible ? '' : 'none';
    if (!visible) return;
    const shape = path.getAttribute('d');
    if (penShape !== shape) { penShape = shape; penLength = path.getTotalLength(); }
    if (!penLength) { tip.style.display = halo.style.display = 'none'; return; }
    let frac = 1;
    if (penAnim && penAnim.playState !== 'idle') {
      const progress = penAnim.effect?.getComputedTiming?.().progress;
      frac = progress == null ? 1 : 1 - penStartOffset * (1 - progress);
    } else if (penUseCss) {
      const offset = parseFloat(getComputedStyle(path).strokeDashoffset) || 0;
      frac = 1 - offset;
    }
    const p = path.getPointAtLength(penLength * Math.max(0, Math.min(1, frac)));
    halo.setAttribute('cx', p.x); halo.setAttribute('cy', p.y);
    tip.setAttribute('cx', p.x); tip.setAttribute('cy', p.y);
    if (svg.lastChild !== tip) svg.append(halo, tip);
    if (penUseCss || (penAnim && penAnim.playState === 'running')) penFrame = requestAnimationFrame(drawPen);
  }

  // Update the remaining time and move die between server updates.
  let wasChiming = false;  // #1597: remembers a chime so the moment drawing reopens can be flashed
  function tick() {
    if (!S?.doodle || !$('ddLeft')) return;
    const d = S.doodle, wall = S.paused ? 0 : (performance.now() - receivedAt) / 1000;
    if (wasChiming && !d.chime && d.stage === 'draw') {
      wasChiming = false;
      const paper = $('ddSvg')?.parentElement;
      if (paper) { paper.classList.remove('resume'); void paper.offsetWidth; paper.classList.add('resume'); }
      ctx.sfx?.('tag'); ctx.buzz?.(15);
    } else if (d.chime) wasChiming = true;
    const since = d.chime ? 0 : wall;  // the picture waits while someone who chimed in answers
    const drawn = d.stage === 'draw' ? d.drawn + Math.max(0, since - (d.ready_in || 0)) / d.secs : 1;
    const last = drawn >= 1 && d.stage === 'draw';
    // hurry: the last five seconds tick
    const me = S.doodle.solvers.some(([pid]) => pid === S.me.id);
    const secsLeft = last ? d.left - since : Infinity;
    if (secsLeft < 5 && secsLeft > 0 && Math.ceil(secsLeft) !== lastTick && !me && S.phase === 'playing') {
      lastTick = Math.ceil(secsLeft); ctx.sfx('tickfast');
    }
    const tries = d.tries_left ?? 2, out = tries <= 0 && !me;
    host?.querySelector('.dd')?.classList.toggle('urgent', last && secsLeft <= 5 && secsLeft > 0 && !me && !out && !S.paused && S.phase === 'playing');
    const chimer = d.chime && d.chime.pid, mine = chimer === S.me.id, chimeLeft = d.chime ? Math.max(0, d.chime.left - wall) : 0;
    const live = S.phase === 'playing' && !S.paused && d.stage === 'draw' && !S.me.spectator && !me && !out && ctx.act;
    const ready = since >= (d.ready_in || 0);
    // Players can prepare a guess during a rival's chime, but cannot send it yet.
    const guess = $('ddGuess');
    guess.disabled = !live;
    const ph = mine ? 'Type your guess!' : chimer ? 'Prepare your guess…' : me ? 'Got it!' : out ? 'Out of guesses' : 'What is it?';
    if (guess.placeholder !== ph) guess.placeholder = ph;
    $('ddSend').disabled = !live || !ready || (!!chimer && !mine);
    const chime = $('ddChime');
    chime.hidden = d.mode !== 'chime' || d.stage !== 'draw' || me || S.me.spectator;
    // #844: after a chime runs out you wait a moment before ringing again
    const coolLeft = Math.max(0, (d.chime_wait || 0) - (d.chime ? 0 : wall));
    chime.disabled = !live || !ready || !!chimer || coolLeft > 0;
    // #843: a chime you just rang can be taken back for a moment
    const oops = $('ddOops'), fresh = mine && d.chime && (d.chime.secs - chimeLeft) < 1.4 && guess.value.trim().length <= 1;  // the stray key's letter is fine
    if (oops.hidden === !!fresh) oops.hidden = !fresh;
    // #856: the last two seconds of my chime window tick fast
    if (mine && chimeLeft > 0 && chimeLeft < 2 && Math.ceil(chimeLeft * 2) !== chimeTick) { chimeTick = Math.ceil(chimeLeft * 2); ctx.sfx('tickfast'); ctx.buzz?.(12); }
    chime.classList.toggle('held', !!chimer);
    chime.classList.toggle('mine', mine);
    const chimeFrac = d.chime ? Math.max(0, Math.min(1, chimeLeft / (d.chime.secs || 7))) : 1;
    chime.style.setProperty('--left', chimeFrac);
    const chimeTxt = mine ? `🔔 Your answer — ${Math.ceil(chimeLeft)}s` : chimer ? `🔔 ${ctx.player(chimer)?.name ?? 'Someone'} — ${Math.ceil(chimeLeft)}s`
      : coolLeft > 0 ? `🔔 Ready in ${Math.ceil(coolLeft)}s`
      : isFinePointer() ? '🔔 Buzz in · Space' : '🔔 Buzz in';
    if (chime.textContent !== chimeTxt) chime.textContent = chimeTxt;
    // with a buzzer the guess box waits until someone buzzes in (or you've started typing)
    const form = $('ddForm'), showForm = d.stage === 'draw' && (d.mode !== 'chime' || !!chimer || me || out || !!guess.value || document.activeElement === guess);  // a finished picture shows its answer card there instead
    if (form.hidden === showForm) {
      form.hidden = !showForm;
      if (showForm && mine && isFinePointer()) guess.focus();
      fit();
    }
    const secs = d.stage === 'draw' ? Math.max(0, Math.ceil(d.left - since)) : 0;
    // (#474) once the drawing is finished the extra guessing time shows as its own last-chance countdown
    if (last && graceSeen !== d.round && !me && !S.me.spectator && S.phase === 'playing') { graceSeen = d.round; ctx.sfx('pop'); }
    const leftEl = $('ddLeft');
    const leftTxt = S.paused ? 'Paused' : S.phase === 'over' ? '🏁 Game over' : d.stage !== 'draw' ? 'Next picture soon' : !ready ? 'Get ready…'
      : last ? `✏️ Drawing done · last ${secs}s!` : `${secs}s remaining`;
    if (leftEl.textContent !== leftTxt) leftEl.textContent = leftTxt;
    leftEl.classList.toggle('last', last && !S.paused);
    const totalSecs = Math.max(1, (d.secs || 18) + (d.grace || 0));
    const clockPct = d.stage === 'draw' ? Math.max(0, Math.min(1, (d.left - since) / totalSecs)) : 0;
    leftEl.parentElement.style.setProperty('--pct', clockPct.toFixed(3));
    if ((d.stage !== 'draw' || me || out) && guess.value) guess.value = '';
    const racePlayers = d.board_race?.players || [];
    const myTeam = racePlayers.find((q) => q.id === S.me.id)?.team;
    const winningTeam = racePlayers.find((q) => q.id === S.winner)?.team;
    const teamWon = d.board_race?.team_race && myTeam != null && winningTeam === myTeam;
    const won = S.winner === S.me.id || teamWon;
    const mySide = d.board_race?.team_race && myTeam != null ? `team:${myTeam}` : `player:${S.me.id}`;
    const challenge = (d.board_race?.challenges || []).find((c) => c.round === d.round && c.sides.includes(mySide));
    const statusEl = $('ddStatus');
    const statusTxt = S.paused ? '⏸️ Game paused'
      : S.phase === 'over' ? (won ? '🏆 You won!' : S.winner ? (d.board_race?.team_race && winningTeam != null ? `🏆 Team ${winningTeam + 1} won!` : `🏆 ${ctx.player(S.winner)?.name ?? 'Someone'} won!`) : '🏁 Game over')
      : d.stage !== 'draw' ? '🖼️ Picture complete — next picture soon'
      : S.me.spectator ? '👀 Watching this picture'
      : me ? `✅ You got it: ${(d.answer || '').toUpperCase()}`
      : challenge && !chimer ? '⚔️ Challenge: first to solve wins. Only 4-color pieces risk GO!'
      : mine ? `⌨️ Type it! ${Math.ceil(chimeLeft)}s`
      : chimer ? `🔔 ${ctx.player(chimer)?.name ?? 'Someone'} is answering… ${Math.ceil(chimeLeft)}s`
      : out ? '🚫 Out of guesses — wait for the next picture'
      : dupeNote ? `🔁 ${dupeNote}`
      : d.team_moved ? '🤝 Your team already moved — a right answer still scores points'
      : tries < (d.max_tries ?? 2) && d.stage === 'draw' ? `${closeText(d)} — ${tries} ${tries === 1 ? 'guess' : 'guesses'} left` : '';
    const statusKind = S.paused ? 'paused'
      : S.phase === 'over' ? (won ? 'good' : 'info')
      : d.stage !== 'draw' || S.me.spectator ? 'info'
      : me ? 'good'
      : (mine || chimer) ? 'chime'
      : out ? 'miss'
      : dupeNote ? 'dupe'
      : tries < (d.max_tries ?? 2) && d.stage === 'draw' ? (d.close_miss ? 'close' : 'miss') : '';
    if (statusEl.textContent !== statusTxt) statusEl.textContent = statusTxt;
    if (statusEl.dataset.kind !== statusKind) statusEl.dataset.kind = statusKind;
    const announcement = S.paused ? 'Game paused' : S.phase === 'over' ? (won ? 'Game over. You won!' : 'Game over') : d.stage !== 'draw' ? `Picture complete${raceNote ? `. ${raceNote.replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu, '')}` : ''}` : S.me.spectator ? 'Watching this picture' : me ? 'You got it' : mine ? 'Your turn to answer' : chimer ? `${ctx.player(chimer)?.name ?? 'Someone'} is answering` : out ? 'Out of guesses. Try again next picture' : dupeNote || (tries < (d.max_tries ?? 2) ? `${d.close_miss ? 'So close! ' : ''}${tries} ${tries === 1 ? 'guess' : 'guesses'} left` : '');
    const annEl = $('ddAnnounce');
    if (annEl.textContent !== announcement) annEl.textContent = announcement;
    moveDie(d, since, me, out, mine);
    feed(d, me, out);
    const dots = $('ddTries');
    dots.hidden = d.stage !== 'draw' || me || S.me.spectator;
    const triesTxt = `${tries} of ${d.max_tries ?? 2} guesses left`;
    const triesState = tries <= 0 ? 'out' : tries === 1 ? 'low' : 'ok';
    if (dots.textContent !== triesTxt) { dots.title = triesTxt; dots.textContent = triesTxt; }
    if (dots.dataset.state !== triesState) dots.dataset.state = triesState;
  }

  // #850: say how a close miss was close, without giving anything away
  function closeText(d) {
    if (!d.close_miss) return '❌ Not it';
    return d.close_kind === 'typo' ? '🔥 So close! Check the spelling' : d.close_kind === 'root' ? '🔥 Close! Right idea, another word' : '🔥 So close!';
  }
  // #857: out of guesses (or watching, or solved), the table's latest misses keep you in the game
  function feed(d, me, out) {
    const box = $('ddFeed'); if (!box) return;
    const items = d.stage === 'draw' && S.phase === 'playing' ? (d.feed || []) : [];
    const key = JSON.stringify(items);
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.hidden = !items.length;
    box.innerHTML = '';
    if (!items.length) return;
    box.append(ctx.el('small', '', '💬'));
    for (const g of items) {
      const pill = ctx.el('span', 'dd-feed-pill');
      const nm = ctx.el('b', '', (ctx.player(g.pid)?.name || '?').replace(/^🤖\s*/, '').slice(0, 10));
      nm.style.color = ctx.player(g.pid)?.color || '';
      pill.append(nm, document.createTextNode(` ${g.text}`));
      box.append(pill);
    }
  }

  // 🎲 the countdown is the die: what a right answer moves you right now, dropping a space every sixth of the time
  const PIPS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  let moveShown = -1;
  function moveDie(d, since, me, out, mine) {
    const box = $('ddMove'), r = d.board_race;
    if (!box) return;
    const show = !!r?.move && d.stage === 'draw' && !S.me.spectator && S.phase === 'playing';
    box.hidden = !show;
    if (!show) { moveShown = -1; return; }
    const step = r.move.window / r.move.max, left = Math.max(0, d.left - since);
    let n, sub, state, drain = 1;
    if (me) {
      const player = r.players.find((q) => q.id === S.me.id);
      n = r.team_race && !player?.moved ? 0 : (player?.die ?? player?.last ?? 0);
      if (r.team_race && !player?.moved) sub = 'teammate already moved this picture';
      else sub = player?.bonus ? `+${player.bonus} color bonus — watch the board!` : 'locked in — watch the board!';
      state = 'done';
    } else if (d.team_moved) {
      n = 0; sub = 'your team already moved: answers still score points'; state = 'done';
    } else if (out) {
      n = 0; sub = 'no guesses left: no move'; state = 'out';
    } else {
      const frac = Math.max(0, 1 - left / r.move.window);
      n = Math.max(r.move.least, Math.min(r.move.max, r.move.max - Math.floor(frac * r.move.max)));
      drain = n > r.move.least ? Math.max(0, Math.min(1, (left - (n - 1) * step) / step)) : 1;
      const drop = Math.ceil(left - (n - 1) * step);
      sub = mine ? 'clock stopped — type it!' : d.chime ? 'clock stopped' : n > r.move.least && drop > 0 ? `${n - 1} in ${drop}s` : 'right answer to move';
      state = 'live';
    }
    $('ddMoveN').textContent = state === 'out' ? 'No move' : state === 'done' ? (n ? `Moving ${n}!` : 'Team moved') : `Move ${n}`;
    $('ddMoveSub').textContent = sub;
    box.dataset.state = state;
    box.style.setProperty('--drain', drain);
    if (n !== moveShown) {
      box.querySelectorAll('.dd-die i').forEach((pip, i) => pip.classList.toggle('on', PIPS[Math.min(6, n)].includes(i)));
      box.querySelectorAll('.dd-move-pips i').forEach((pip, i) => { pip.classList.toggle('on', i < n); pip.classList.toggle('now', i === n - 1 && state === 'live'); });
      if (moveShown > 0 && state === 'live' && n < moveShown && motionOK()) { box.classList.remove('drop'); void box.offsetWidth; box.classList.add('drop'); }
      if (state === 'done' && moveShown !== n && motionOK()) { box.classList.remove('lock'); void box.offsetWidth; box.classList.add('lock'); }
      moveShown = n;
    }
  }

  function addStroke(dPath, animSecs, delay) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', dPath);
    p.setAttribute('pathLength', '1');
    p.setAttribute('class', 'dd-ink');
    if (animSecs > 0) {
      p.style.strokeDasharray = '1';
      p.style.animation = `dddraw ${animSecs}s linear ${-delay}s both`;
      penUseCss = true;
    } else {
      penUseCss = false;
    }
    (inkLayer?.isConnected ? inkLayer : svg).append(p);
    penPath = p; penShape = ''; penAnim = null; penStartOffset = 0;
  }

  function renderBoard(d) {
    const panel = $('ddBoardPanel'), board = $('ddBoard');
    const key = JSON.stringify([d.board, d.board_race, d.round, d.rounds]);
    if (key === boardKey) return;
    if (!d.board_race) { panel.querySelector('p').hidden = false; board.classList.remove('dd-board-race'); }
    boardKey = key;
    panel.hidden = !d.board && !d.board_race;
    const sum = $('ddBoardDetails')?.querySelector('summary');
    if (sum) sum.textContent = d.board_race ? 'Board race' : '🗺️ Level board';
    $('ddMini').hidden = !d.board_race;
    if (d.board_race) { renderMini(d.board_race); renderRace(d); return; }
    delete rings.ddRings;
    if (!d.board) return;
    board.innerHTML = '';
    for (let level = 1; level <= 3; level++) {
      const row = ctx.el('div', 'dd-board-row');
      row.append(ctx.el('strong', 'dd-board-label', `Level ${level}`));
      for (let round = 1; round <= d.rounds; round++) {
        if (Math.floor((round - 1) * 3 / d.rounds) + 1 !== level) continue;
        const cell = ctx.el('div', `dd-board-cell${round === d.round ? ' current' : ''}${round < d.round ? ' past' : ''}`);
        cell.append(ctx.el('span', 'dd-board-number', String(round)));
        for (const [pid, pos] of Object.entries(d.board)) {
          if (pos !== round) continue;
          const player = ctx.player(pid);
          const marker = ctx.el('span', 'dd-board-marker', (player?.name || '?').replace(/^🤖\s*/, '').slice(0, 1).toUpperCase());
          marker.style.background = player?.color || '#777';
          marker.title = player?.name || 'Player';
          marker.setAttribute('aria-label', `${player?.name || 'Player'}: picture ${round}`);
          cell.append(marker);
        }
        row.append(cell);
      }
      board.append(row);
    }
    const waiting = Object.entries(d.board).filter(([, pos]) => pos === 0).map(([pid]) => ctx.player(pid)?.name || 'Player');
    if (waiting.length) board.append(ctx.el('p', 'hint left', `Start: ${waiting.join(', ')}`));
  }

  // 🎡 the board race as rings, drawn the same way as the 3D board: level 1 outside, GO at the bottom, the sixteen
  // spaces running round counter-clockwise, each level's gate beside its GO and the trophy in the middle. The same
  // drawing serves the mini board beside the player cards and the big one in the side panel, so all three line up.
  const RING_STEP = Math.PI * 2 / 17, RING_A0 = -Math.PI / 2;
  function ringGeo(N) {
    const W = { 1: 15, 2: 12, 3: 9.5 }[N] || 9.5, GAP = 3;
    const rOut = (l) => 48 - (l - 1) * (W + GAP);
    return { W, GAP, rOut, rMid: (l) => rOut(l) - W / 2, pt: (rad, a) => [+(Math.cos(a) * rad).toFixed(2), +(-Math.sin(a) * rad).toFixed(2)] };
  }
  const rings = {};  // box id -> { key, svg, pawns: Map(id -> <circle>), at: Map(id -> 'level:pos') }
  function boardDisplay(r) {
    if (!r.team_race) return r;
    const groups = new Map();
    for (const q of r.players) if (!groups.has(q.team) || q.id === S.me.id) groups.set(q.team, q);
    return { ...r, players: [...groups.values()] };
  }
  function drawRings(boxId, r, big) {
    r = boardDisplay(r);
    const box = $(boxId), N = r.layouts.length, me = r.players.find((q) => q.id === S.me.id);
    const { W, GAP, rOut, rMid, pt } = ringGeo(N);
    const { prize } = prizeOf(r);
    const key = JSON.stringify([r.layouts, r.special_spaces, me?.level, me?.colors, me?.position, prize, r.players.map((q) => q.level).sort()]);
    let ring = rings[boxId];
    if (ring?.key !== key || !ring.svg.isConnected) {
      const parts = [];
      for (let l = 1; l <= N; l++) {
        const ro = rOut(l) - 0.4, ri = rOut(l) - W + 0.4;
        const dim = me?.level !== l && !r.players.some((q) => q.level === l);
        parts.push(`<g class="dd-ring${me?.level === l ? ' mine' : ''}${dim ? ' dim' : ''}" data-level="${l}">`);
        for (let pos = 0; pos <= 16; pos++) {
          const a = RING_A0 + pos * RING_STEP, h = RING_STEP / 2 - 0.035, [x1, y1] = pt(ro, a - h), [x2, y2] = pt(ro, a + h), [x3, y3] = pt(ri, a + h), [x4, y4] = pt(ri, a - h);
          const color = pos ? r.layouts[l - 1][pos - 1] : null, mine = me?.level === l;
          const cls = color == null ? 'dd-sp go' : `dd-sp color-${color}${mine && me.colors & (1 << color) ? ' held' : ''}`
            + (mine && me.position === pos ? ` here${prize != null ? ' prize' : ''}` : '');
          const special = pos && r.special_spaces ? Object.entries(r.special_spaces).filter(([, spaces]) => spaces.includes(pos)).map(([kind]) => ({ safe: '🛡', lucky: '★', mystery: '?' }[kind])).join('') : '';
          parts.push(`<path d="M${x1} ${y1}A${ro} ${ro} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${ri} ${ri} 0 0 1 ${x4} ${y4}Z" class="${cls}" data-at="${l}:${pos}">`
            + `<title>${color == null ? `Level ${l} · GO` : `Level ${l} · space ${pos} · ${COLOR_NAMES[color]}`}</title></path>`);
          if (special) { const [sx, sy] = pt(rMid(l), a); parts.push(`<text x="${sx}" y="${sy + 1.2}" font-size="${Math.min(4, W * 0.34)}" text-anchor="middle" pointer-events="none">${special}</text>`); }
        }
        const [tx, ty] = pt(rMid(l), RING_A0); parts.push(`<text class="go-word" x="${tx}" y="${ty + 1.2}" font-size="${Math.min(4, W * 0.32)}" text-anchor="middle">GO</text>`);
        const [gx, gy] = pt(rOut(l) - W - GAP / 2, RING_A0);
        parts.push(`<circle cx="${gx}" cy="${gy}" r="1.6" class="gate${me?.level === l && me.colors === 15 ? ' open' : ''}"><title>Level ${l} gate</title></circle></g>`);
      }
      const hub = rOut(N) - W - GAP;
      parts.push(`<circle r="${hub}" class="hub"/><text y="${(hub * 0.36).toFixed(1)}" font-size="${(hub * 1.05).toFixed(1)}" text-anchor="middle">👑</text>`);
      box.innerHTML = `<svg viewBox="-50 -50 100 100" role="img" aria-label="Board race: ${N} ${N === 1 ? 'ring' : 'rings'} of colored spaces">${parts.join('')}<g class="pawns"></g></svg>`;
      ring = rings[boxId] = { key, svg: box.firstChild, pawns: new Map(), at: ring?.at || new Map() };
    }
    // pawns glide to their space; several on one space spread across it
    const spots = {};
    r.players.forEach((q) => (spots[`${q.level}:${q.position}`] ||= []).push(q.id));
    const layer = ring.svg.querySelector('.pawns'), seen = new Set();
    for (const q of r.players) {
      seen.add(q.id);
      let g = ring.pawns.get(q.id);
      if (!g) {
        g = document.createElementNS(NS, 'circle'); g.setAttribute('r', N === 3 ? 3.2 : 3.8);
        g.setAttribute('class', `dd-pawn${q.id === S.me.id ? ' me' : ''}`);
        g.style.fill = ctx.player(q.id)?.color || '#888';
        g.append(document.createElementNS(NS, 'title'));
        layer.append(g); ring.pawns.set(q.id, g);
      }
      const at = `${q.level}:${q.position}`, ids = spots[at], k = ids.indexOf(q.id), spread = (k - (ids.length - 1) / 2) * 0.09;
      const [x, y] = q.position > 16 ? pt((rOut(N) - W - GAP) * 0.55, RING_A0 + spread * 4) : pt(rMid(q.level), RING_A0 + q.position * RING_STEP + spread);
      g.style.transform = `translate(${x}px, ${y}px)`;
      g.classList.toggle('hop', ring.at.has(q.id) && ring.at.get(q.id) !== at);
      g.dataset.at = at; ring.at.set(q.id, at);
      g.firstChild.textContent = `${q.id === S.me.id ? 'You' : ctx.player(q.id)?.name || 'Player'}: ${q.position > 16 ? 'on the trophy!' : `level ${q.level}, ${q.position ? `space ${q.position}` : 'GO'}`}`;
      if (q.id === S.me.id) layer.append(g);  // yours on top
    }
    for (const [id, g] of ring.pawns) if (!seen.has(id)) { g.remove(); ring.pawns.delete(id); ring.at.delete(id); }
  }
  const renderMini = (r) => drawRings('ddMini', r, false);

  function renderRace(d) {
    const r = d.board_race, board = $('ddBoard'), N = r.layouts.length;
    $('ddBoardPanel').querySelector('p').hidden = true;
    if (!board.classList.contains('dd-board-race')) {
      board.classList.add('dd-board-race');
      board.innerHTML = '<div id="ddRings" class="dd-rings-board"></div><p class="dd-race-note"></p><p class="dd-race-goal"></p>';
    }
    drawRings('ddRings', r, true);
    const mine = r.players.find((q) => q.id === S.me.id);
    const champ = r.players.find((q) => q.position > 16);
    board.querySelector('.dd-race-note').textContent = champ ? `🏆 ${champ.id === S.me.id ? 'You' : ctx.player(champ.id)?.name ?? 'Someone'} reached the trophy!` : mine ? `You: level ${mine.level} · ${[0, 1, 2, 3].filter((i) => mine.colors & (1 << i)).length}/4 colors. Collect all 4, then pass GO to go through the gate.`
      : 'Collect all 4 colors, then pass GO to go through the gate.';
    const order = mine && r.color_orders?.[mine.level - 1];
    const specials = r.special_spaces || {};
    const legend = [specials.safe?.length && '🛡 Safe', specials.lucky?.length && '★ Lucky: +1', specials.mystery?.length && '? Mystery'].filter(Boolean).join(' · ');
    const challenges = (r.challenges || []).map(c => `⚔️ ${c.players.map(id => ctx.player(id)?.name || 'Player').join(' vs ')}: ${c.round === d.round ? 'first to solve wins; only 4-color pieces risk GO' : 'challenge next picture'}`).join(' · ');
    board.querySelector('.dd-race-goal').textContent = [challenges, r.team_race && mine ? `Team ${mine.team + 1}: shared position and colors` : '', order ? `🌈 Order: ${order.map(i => COLOR_NAMES[i]).join(' → ')} (+2)${mine.order_failed ? ' · missed this level' : ''}` : '', legend, '🏆 Collect all 4 colors and pass the gate'].filter(Boolean).join(' · ');
  }

  // 🎨 what getting this drawing is worth to me: the color of the space I stand on, if I don't hold it yet
  const COLOR_NAMES = ['Green', 'Orange', 'Blue', 'Purple'];

  // Reveal line for a board race: what your answer did (color, steps, gate) or that you stayed put. The level and
  // colors you started the picture with are noted while it's drawn, so a gate pass or a lap round can be told apart.
  function raceResult(d, mine) {
    const box = $('ddRaceResult');
    if (d.stage === 'draw' && mine && raceStart?.round !== d.round) raceStart = { round: d.round, level: mine.level, colors: mine.colors };
    raceNote = '';
    if (d.stage === 'reveal' && mine) {
      const start = raceStart?.round === d.round ? raceStart : null;
      const solved = d.solvers.some(([pid]) => pid === S.me.id);
      const steps = mine.last || 0;
      const parts = [];
      const teamMover = d.board_race.team_race && d.board_race.players.find((q) => q.team === mine.team && q.moved);
      if (!mine.moved && d.board_race.team_race) parts.push(teamMover ? `🎲 ${teamMover.id === S.me.id ? 'You' : ctx.player(teamMover.id)?.name || 'Teammate'} moved the team` : '😶 Team did not move this picture');
      else if (!solved) parts.push('😶 No move this picture');
      else {
        if (Number.isInteger(mine.got)) parts.push(`🎨 Collected ${COLOR_NAMES[mine.got]}${mine.catch_up ? " (catch-up help)" : ""}${start?.level === mine.level ? ` (${countColors(mine.colors)}/4)` : ''}`);
        const die = mine.die ?? steps;
        parts.push(`🎲 Moved ${steps} ${steps === 1 ? 'space' : 'spaces'}${mine.bonus ? ` (${die} on die + ${mine.bonus} color bonus)` : ''}`);
        if (mine.extra === 'lucky') parts.push('⭐ Lucky space: +1');
        else if (mine.extra === 'mystery_move') parts.push('❓ Mystery: +1');
        else if (mine.extra === 'mystery_color') parts.push('❓ Mystery: collected a color');
        else if (mine.extra === 'mystery_go') parts.push('❓ Mystery: back to GO');
        if (mine.position > 16) parts.push('🏆 Through the last gate!');
        else if (start && mine.level > start.level) parts.push(`🏁 Through the gate: level ${mine.level}!`);
        else if (start && steps && mine.position < steps && !mine.sent_back && mine.extra !== 'mystery_go') {
          const missing = COLOR_NAMES.filter((_, i) => !(mine.colors & (1 << i)));
          parts.push(`🔁 Around again${missing.length ? `: still need ${missing.join(', ')}` : ''}`);
        }
      }
      if (mine.sent_back) parts.push('💥 Sent back to GO');
      raceNote = parts.join(' · ');
    }
    box.hidden = !raceNote;
    box.classList.toggle('up', /🏁|🏆/u.test(raceNote));
    if (box.textContent !== raceNote) box.textContent = raceNote;
  }
  const countColors = (mask) => [0, 1, 2, 3].filter((i) => mask & (1 << i)).length;
  function prizeOf(r) {
    const mine = r?.players.find((q) => q.id === S.me.id);
    if (!mine) return { mine: null, on: null, prize: null, catchUp: false };
    const on = mine.position ? r.layouts[mine.level - 1][mine.position - 1] : null;
    const direct = on != null && !(mine.colors & (1 << on)) ? on : null;
    if (direct != null) return { mine, on, prize: direct, catchUp: false };
    const leaderLevel = Math.max(...r.players.map((q) => q.level));
    if (r.catch_up && mine.colors !== 15 && mine.level < leaderLevel) {
      const missing = [0, 1, 2, 3].find((i) => !(mine.colors & (1 << i)));
      if (missing != null) return { mine, on, prize: missing, catchUp: true };
    }
    return { mine, on, prize: null, catchUp: false };
  }
  function renderPrize(d) {
    const box = $('ddPrize'), paper = box.parentElement, r = d.board_race;
    const { mine, on, prize, catchUp } = prizeOf(r);
    box.hidden = !mine || d.stage !== 'draw';
    paper.classList.toggle('prize', !box.hidden && prize != null);
    paper.style.setProperty('--prize', prize != null ? `var(--c${prize})` : '');
    if (box.hidden) return;
    const key = JSON.stringify([on, prize, catchUp, mine.colors, !!d.team_moved]);
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.className = `dd-prize${prize != null && !d.team_moved ? ` color-${prize}` : ' none'}`;
    box.innerHTML = '';
    if (d.team_moved) { box.append(ctx.el('small', '', '🤝 Team already moved'), ctx.el('b', '', 'Points only')); return; }
    if (prize != null) box.append(ctx.el('small', '', catchUp ? 'Catch-up · solve for' : 'Solve to collect'), ctx.el('i'), ctx.el('b', '', COLOR_NAMES[prize]));
    else box.append(ctx.el('small', '', on == null ? 'At start: get it to step onto the colors'
      : mine.colors === 15 ? 'Gate open: get it to move on' : `${COLOR_NAMES[on]} already yours: get it to move on`));
  }

  function showDrawingWait(wait) {
    if (wait.dataset.mode === 'drawing') return;
    wait.dataset.mode = 'drawing';
    wait.classList.remove('up');
    wait.innerHTML = `<div class="dd-wait-card"><svg class="dd-wait-art" viewBox="0 0 100 64" aria-hidden="true"><path class="dd-wait-sketch" d="M12 47 Q20 28 31 39 T52 34 T78 32"/><path class="dd-wait-pencil" d="M63 13 L71 7 L90 30 L82 37 Z M63 13 L59 24 L70 19"/></svg><b>Get ready to guess!</b><small>The next picture is about to draw</small><span class="dd-wait-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>`;
  }

  // 🧗 board stages: your own level's help (a line under the guess box), and a word on the paper when it changes
  let stageSeen = null, upUntil = 0;  // { round, mine }; a new level's word stays up a few seconds
  function renderStage(d, myRace) {
    const st = d.board_race?.stage, help = $('ddHelp'), wait = $('ddWait');
    help.hidden = !st;
    if (!st) { showDrawingWait(wait); return; }
    help.textContent = `Level ${myRace?.level ?? 1} · ${st.name}: ${st.note}`;
    help.dataset.stage = st.mine;
    const up = stageSeen && stageSeen.mine !== st.mine && d.round !== stageSeen.round;
    if (d.stage === 'draw' && (!stageSeen || stageSeen.round !== d.round)) {
      wait.classList.toggle('up', !!up);
      wait.innerHTML = '';
      if (up) { wait.dataset.mode = 'level'; wait.append(ctx.el('b', '', `Level ${myRace?.level ?? ''} · ${st.name}`), ctx.el('small', '', st.note)); upUntil = performance.now() + 3500; }
      else { wait.dataset.mode = ''; showDrawingWait(wait); upUntil = 0; }
      stageSeen = { round: d.round, mine: st.mine };
    } else if (!stageSeen) stageSeen = { round: d.round, mine: st.mine };
    if (d.stage === 'draw' && performance.now() < upUntil) wait.hidden = false;
  }

  // the players across the top in a board race: name, points and which of the four colors they hold
  function renderCards(d) {
    const box = $('ddCards'), r = d.board_race;
    box.hidden = !r;
    if (!r) return;
    const multiLevel = r.layouts.length > 1;
    const { prize } = prizeOf(r);
    const chimePid = d.stage === 'draw' ? (d.chime?.pid || '') : '';
    const solvedIds = d.solvers.map(([pid]) => pid);
    const key = JSON.stringify([r.players, S.me.id, d.stage, multiLevel, prize, chimePid, solvedIds]);
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.innerHTML = '';
    for (const q of r.players) {
      const player = ctx.player(q.id), me = q.id === S.me.id;
      const gotIt = solvedIds.includes(q.id);
      const moved = d.stage === 'reveal' && gotIt;
      const chiming = chimePid === q.id;
      const run = q.run || d.runs?.[q.id] || 0;
      const card = ctx.el('div', `dd-pcard${me ? ' me' : ''}${moved ? ' moved' : ''}${chiming ? ' chiming' : ''}${d.stage === 'draw' && gotIt ? ' solved' : ''}${run >= 3 ? ' onfire' : ''}`);
      card.style.setProperty('--pc', player?.color || '#777');
      const who = ctx.el('span', 'dd-pcard-who');
      const pts = `${q.score ?? 0} point${q.score === 1 ? '' : 's'}`;
      const nameTxt = `${chiming ? '🔔 ' : ''}${me ? 'You' : (player?.name || 'Player').replace(/^🤖\s*/, '')}`;
      const nameEl = ctx.el('b', '', nameTxt);
      if (run >= 2) nameEl.append(ctx.el('span', `dd-streak${run >= 3 ? ' hot' : ''}`, `🔥${run}`));
      who.append(nameEl,
        ctx.el('small', '', `${r.team_race ? `Team ${q.team + 1} · ` : ""}${multiLevel ? `Lv ${q.level} · ` : ""}${pts}`));
      const rings = ctx.el('span', 'dd-rings');
      for (let i = 0; i < 4; i++) {
        const ring = ctx.el('i', `color-${i}${q.colors & (1 << i) ? ' got' : ''}${me && i === prize && d.stage === 'draw' ? ' want' : ''}`);
        ring.title = `${COLOR_NAMES[i]}: ${q.colors & (1 << i) ? 'collected' : 'needed'}`;
        rings.append(ring);
      }
      card.append(typeof avatar === 'function' ? avatar(player) : ctx.el('span'), who, rings);
      box.append(card);
    }
  }

  function replayCard(image, btn, fastFrac = null) {
    const paths = [...image.querySelectorAll('.dd-ink')];
    if (!paths.length) return;
    if (image._replayStop) { image._replayStop(); return; }
    const stop = () => {
      clearTimeout(image._replayDone);
      paths.forEach((p) => { p.getAnimations().forEach((a) => a.cancel()); p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; });
      (image._replayMarks || []).forEach(clearTimeout); image._replayMarks = null;
      image.querySelector('.dd-replay-fast')?.remove();
      image._replayStop = null;
      image.classList.remove('replaying');
      btn.textContent = '▶ Replay';
      btn.setAttribute('aria-pressed', 'false');
    };
    image._replayStop = stop;
    image.classList.add('replaying');
    btn.textContent = '⏹ Stop';
    btn.setAttribute('aria-pressed', 'true');
    const lens = paths.map((p) => Math.max(1, p.getTotalLength?.() || 10));
    const totalLen = lens.reduce((a, b) => a + b, 0);
    const totalMs = Math.min(4200, Math.max(1800, paths.length * 320));
    const minMs = Math.min(160, totalMs / paths.length);
    const extraMs = Math.max(0, totalMs - minMs * paths.length);
    let delay = 0;
    const motion = typeof motionOK !== 'function' || motionOK();
    paths.forEach((p, idx) => {
      const dur = Math.round(minMs + extraMs * (lens[idx] / totalLen));
      p.setAttribute('pathLength', '1');
      p.style.strokeDasharray = '1';
      p.style.strokeDashoffset = '1';
      if (motion && p.animate) {
        p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, delay, fill: 'forwards', easing: 'linear' });
      } else {
        setTimeout(() => { if (image._replayStop === stop) p.style.strokeDashoffset = '0'; }, delay);
      }
      delay += dur;
    });
    // #1595: a marker when the fastest solver had the picture (at this share of the ink drawn)
    if (fastFrac != null && fastFrac > 0) {
      const at = fastFrac * totalLen;
      let acc = 0, t = 0;
      for (let i = 0; i < paths.length; i++) {
        const dur = Math.round(minMs + extraMs * (lens[i] / totalLen));
        if (acc + lens[i] >= at) { t += dur * ((at - acc) / lens[i]); break; }
        acc += lens[i]; t += dur;
      }
      image._replayMarks = [setTimeout(() => {
        if (image._replayStop !== stop) return;
        let tag = image.querySelector('.dd-replay-fast');
        if (!tag) {
          tag = document.createElementNS(NS, 'text'); tag.setAttribute('class', 'dd-replay-fast'); tag.setAttribute('x', '-2'); tag.setAttribute('y', '-1');
          tag.textContent = '⚡ fastest here'; image.append(tag);
        }
        tag.classList.remove('pop'); void tag.getBBox?.(); tag.classList.add('pop');
      }, Math.max(0, t))];
    }
    image._replayDone = setTimeout(() => { if (image._replayStop === stop) stop(); }, delay + 120);
  }

  function renderHighlights(highlights) {
    const box = $('ddHighlights');
    if (!box) return;
    const entries = [];
    const who = (pid) => (pid === S.me.id ? 'You' : (ctx.player(pid)?.name || 'Player').replace(/^🤖\s*/, ''));
    if (highlights?.quickest) {
      const q = highlights.quickest;
      entries.push(['quickest', '⚡ Quickest draw', `${who(q.pid)} · ${q.answer} in ${q.secs}s (${q.pct}%)`]);
    }
    if (highlights?.streak) {
      const s = highlights.streak;
      entries.push(['streak', '🔥 Longest streak', `${who(s.pid)} · ${s.count} in a row`]);
    }
    if (highlights?.most) {
      const m = highlights.most;
      entries.push(['most', '🎯 Most solved', `${who(m.pid)} · ${m.count} of ${m.total}`]);
    }
    box.hidden = !entries.length;
    if (!entries.length) return;
    box.innerHTML = '';
    for (const [kind, label, detail] of entries) {
      const item = ctx.el('div', 'dd-hl');
      item.dataset.kind = kind;
      item.append(ctx.el('small', '', label), ctx.el('b', '', detail));
      box.append(item);
    }
  }

  function renderGallery(gallery, highlights) {
    const panel = $('ddGalleryPanel'), box = $('ddGallery');
    panel.hidden = !gallery?.length;
    if (!gallery?.length) { galleryKey = ''; return; }
    const key = JSON.stringify([gallery.length, gallery.at(-1)?.round, gallery.at(-1)?.answer, highlights || null]);
    if (key === galleryKey) return;
    galleryKey = key;
    renderHighlights(highlights);
    box.innerHTML = '';
    gallery.forEach((round) => {
      const card = ctx.el('article', 'dd-gallery-card');
      const head = ctx.el('div', 'dd-gallery-head');
      const titleWrap = ctx.el('div', 'dd-gallery-title');
      titleWrap.append(ctx.el('h4', '', `Picture ${round.round}: ${round.answer}`));
      if (round.scene) titleWrap.append(ctx.el('p', 'dd-gallery-scene', round.scene));
      const tags = ctx.el('div', 'dd-gallery-tags');
      tags.append(ctx.el('span', 'dd-gallery-category', round.category));
      if (round.twist && TWIST_META[round.twist]) {
        const [ic, lb] = TWIST_META[round.twist];
        tags.append(ctx.el('span', `dd-gallery-twist twist-${round.twist}`, `${ic} ${lb}`));
      }
      titleWrap.append(tags);
      const replayBtn = ctx.el('button', 'dd-replay-btn', '▶ Replay');
      replayBtn.type = 'button';
      replayBtn.setAttribute('aria-pressed', 'false');
      head.append(titleWrap, replayBtn);
      // #855: see it the way it was played: upside down, mirrored, fading or in rainbow ink
      let twistBtn = null;
      if (['flip', 'mirror', 'ghost'].includes(round.twist)) {
        twistBtn = ctx.el('button', 'dd-replay-btn dd-twist-btn', `${TWIST_META[round.twist]?.[0] || '🎲'} View twisted`);
        twistBtn.type = 'button'; twistBtn.setAttribute('aria-pressed', 'false');
        head.append(twistBtn);
      }
      card.append(head);
      const image = document.createElementNS(NS, 'svg');
      image.setAttribute('viewBox', '-4 -4 108 108'); image.setAttribute('class', 'dd-gallery-art');
      image.setAttribute('title', 'Tap to replay stroke by stroke');
      const galleryProps = new Set(round.props || []);
      round.strokes.forEach((d, idx) => {
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', d); path.setAttribute('class', galleryProps.has(idx) ? 'dd-ink dd-prop' : 'dd-ink');
        path.style.stroke = round.twist === 'rainbow' ? RAINBOW[idx % RAINBOW.length]
          : round.twist === 'golden' ? '#b45309' : MARKERS[round.round % MARKERS.length];
        image.append(path);
      });
      replayBtn.onclick = () => replayCard(image, replayBtn, round.fastest?.frac);
      if (twistBtn) twistBtn.onclick = () => {
        const on = twistBtn.getAttribute('aria-pressed') !== 'true';
        twistBtn.setAttribute('aria-pressed', String(on));
        twistBtn.textContent = on ? '🖼️ View upright' : `${TWIST_META[round.twist]?.[0] || '🎲'} View twisted`;
        image.classList.toggle(`twisted-${round.twist}`, on);
        if (round.twist === 'ghost') {
          const ps = [...image.querySelectorAll('.dd-ink')];
          ps.forEach((q, i) => { const age = ps.length - 1 - i; q.style.opacity = on ? (age <= 1 ? '1' : age === 2 ? '0.45' : '0.14') : ''; });
        }
      };
      image.onclick = () => replayCard(image, replayBtn, round.fastest?.frac);
      card.append(image);
      const accepted = round.guesses.filter((g) => g.accepted);
      const aliases = round.aliases?.length ? ` Accepted: ${round.aliases.join(', ')}.` : '';
      card.append(ctx.el('p', 'dd-gallery-answer', `Answer: ${round.answer}.${aliases}`));
      if (round.fastest) {
        const fp = ctx.player(round.fastest.pid);
        card.append(ctx.el('p', 'dd-gallery-fast', `⚡ Fastest: ${round.fastest.pid === S.me.id ? 'You' : (fp?.name ?? 'Player')} in ${round.fastest.secs}s (${Math.round((round.fastest.frac || 0) * 100)}% drawn)`));
      }
      const list = ctx.el('ul', 'dd-gallery-guesses');
      if (!round.guesses.length) list.append(ctx.el('li', 'hint', 'No guesses were submitted.'));
      for (const guess of round.guesses) {
        const player = ctx.player(guess.pid);
        list.append(ctx.el('li', guess.accepted ? 'accepted' : 'miss',
          `${player?.name ?? 'A player'}: “${guess.text}” ${guess.accepted ? '✓ accepted' : '· not accepted'}`));
      }
      if (accepted.length) card.append(ctx.el('p', 'dd-gallery-summary', `${accepted.length} accepted guess${accepted.length === 1 ? '' : 'es'}.`));
      card.append(list); box.append(card);
    });
  }

  // wrong guesses float up over the paper as speech bubbles, so everyone sees the table's wild ideas
  let heard = null;
  function bubbles() {
    const fresh = heard == null ? [] : S.log.filter((e) => e.id > heard && e.text.startsWith('❌ '));
    heard = S.log.at(-1)?.id ?? heard ?? 0;
    const paper = svg?.parentElement;
    if (!paper || !motionOK()) return;
    fresh.slice(-3).forEach((e, k) => {
      const m = e.text.match(/^❌ (.+?): “(.*)”$/);
      if (!m) return;
      const b = ctx.el('div', 'dd-bubble');
      const rawName = m[1].replace(/^🤖\s*/, '');
      b.append(ctx.el('b', '', rawName), ` ${m[2]}?`);
      b.style.left = `${10 + ((e.id * 37) % 58)}%`;
      b.style.setProperty('--tilt', `${((e.id % 7) - 3) * 1.1}deg`);
      b.style.animationDelay = `${k * 0.25}s`;
      paper.append(b);
      setTimeout(() => b.remove(), 2600 + k * 250);
    });
  }

  function applyTwistInk(d) {
    const paths = (inkLayer || svg)?.querySelectorAll('.dd-ink');
    if (!paths) return;
    const tid = d.twist?.id || '';
    const count = paths.length;
    const propSet = new Set(d.props || []);
    paths.forEach((path, i) => {
      path.classList.toggle('dd-prop', propSet.has(i));
      if (tid === 'rainbow') path.style.stroke = RAINBOW[i % RAINBOW.length];
      else if (tid === 'golden') path.style.stroke = '#b45309';
      else if (path.style.stroke) path.style.stroke = '';
      // #845: vanishing ink keeps its faded lines readable (a slow pulse) and brings them back once the drawing is done
      const ghostOld = tid === 'ghost' && d.stage === 'draw' && count > 2 && (d.drawn ?? 0) < 1 && count - 1 - i >= 3;
      path.classList.toggle('dd-ghost-old', ghostOld);
      if (tid === 'ghost' && d.stage === 'draw' && count > 2 && (d.drawn ?? 0) < 1) {
        const age = count - 1 - i;
        path.style.opacity = age <= 1 ? '1' : age === 2 ? '0.45' : '';
      } else if (path.style.opacity) {
        path.style.opacity = '';
      }
    });
    if (tid === 'rainbow' && count) svg.style.setProperty('--ink', RAINBOW[(count - 1) % RAINBOW.length]);
    else if (tid === 'golden') svg.style.setProperty('--ink', '#b45309');
    else svg.style.setProperty('--ink', MARKERS[d.round % MARKERS.length]);
  }

  // 🎆 fireworks over the paper when a picture is got: rockets climb from the bottom edge and burst near the top.
  // Fx2D does the particles (nothing when animations are off, fewer on 🎨 Graphics: Low); the loop only runs while
  // something is in the air.
  let fx = null, fxCanvas = null, fxRatio = 1, fxFrame = 0, fxLast = 0, fxStopObserve = null, rockets = [];
  function fxReady() {
    const canvas = host?.querySelector('.dd-fx');
    if (!canvas || typeof Fx2D === 'undefined') return false;
    if (fxCanvas !== canvas) {
      fxStopObserve?.(); fxCanvas = canvas; fx = Fx2D.create({ cap: 260 });
      const size = () => { const r = canvas.parentElement.getBoundingClientRect(); fxRatio = Fx2D.fit(canvas, r.width, r.height); };
      size(); fxStopObserve = Fx2D.observe(canvas.parentElement, size);
    }
    return true;
  }
  function fireworks(colors, count, scale = 1, delay = 0) {
    if (!fxReady() || (typeof motionOK === 'function' && !motionOK())) return;
    const w = fxCanvas.clientWidth, h = fxCanvas.clientHeight;
    if (!w || !h) return;
    for (let i = 0; i < count; i++) {
      const x = w * (0.18 + 0.64 * (count === 1 ? 0.5 : i / (count - 1))) + (Math.random() - 0.5) * w * 0.08;
      rockets.push({ x, y: h + 4, top: h * (0.16 + Math.random() * 0.22), vy: -(h * (1.5 + Math.random() * 0.4)), wait: delay / 1000 + i * 0.16,
        color: colors[i % colors.length], colors, scale });
    }
    if (!fxFrame) { fxLast = performance.now(); fxFrame = requestAnimationFrame(fxLoop); }
  }
  function fxLoop(now) {
    fxFrame = 0;
    if (!fxCanvas?.isConnected) { rockets = []; return; }
    const dt = Math.min(0.05, (now - fxLast) / 1000); fxLast = now;
    const unit = Math.min(fxCanvas.clientWidth, fxCanvas.clientHeight) / 400;
    for (const r of rockets) {
      if ((r.wait -= dt) > 0) continue;
      r.y += r.vy * dt; r.vy *= Math.exp(-1.6 * dt);
      fx.splat(r.x, r.y, 1, { color: r.color, speed: [5, 25], size: [1.5, 2.5], life: [0.25, 0.45] });  // solid: additive sparks vanish on the cream paper
      if (r.y <= r.top || r.vy > -60) {
        r.done = true;
        const k = r.scale * unit;
        fx.burst(r.x, r.y, Math.round(26 * r.scale), { colors: r.colors, speed: [90 * k, 260 * k], gravity: 160, drag: 1.2, size: [3 * k + 1, 5 * k + 1], life: [0.8, 1.4] });
        fx.spark(r.x, r.y, Math.round(14 * r.scale), { colors: ['#fff', r.color], speed: [40 * k, 200 * k], size: [2, 4], life: [0.5, 1] });
        fx.ring(r.x, r.y, { r0: 4, r1: 70 * k, color: r.color, width: 3, life: 0.55 });
      }
    }
    rockets = rockets.filter((r) => !r.done);
    const live = fx.step(dt);
    const g = fxCanvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    g.setTransform(fxRatio, 0, 0, fxRatio, 0, 0);
    fx.begin(g); fx.draw(g); fx.end(g);
    if (live || rockets.length) fxFrame = requestAnimationFrame(fxLoop);
  }

  function updatePartialPath(path, shape) {
    if (path.getAttribute('d') === shape) return false;
    let offset = 0;
    if (path === penPath && penAnim && penAnim.playState !== 'idle') {
      const progress = penAnim.effect?.getComputedTiming?.().progress;
      offset = progress == null ? 0 : penStartOffset * (1 - progress);
    } else {
      offset = parseFloat(getComputedStyle(path).strokeDashoffset) || 0;
    }
    const before = (path === penPath && penShape === path.getAttribute('d') ? penLength : path.getTotalLength()) * (1 - Math.max(0, Math.min(1, offset)));
    path.getAnimations().forEach((animation) => animation.cancel());
    path.setAttribute('d', shape);
    const prevAt = partialAt; partialAt = performance.now(); if (performance.now() - prevAt > 1000) partialAt = performance.now() - 100;
    const after = path.getTotalLength();
    penPath = path; penShape = shape; penLength = after; penUseCss = false; penAnim = null; penStartOffset = 0;
    if (after > before && !S.paused) {
      const startOff = Math.max(0, 1 - before / after);
      path.style.strokeDasharray = '1';
      penStartOffset = startOff;
      // #852: stretch the ink over the real gap between partial updates (jitter included), not a fixed 100 ms
      const nowT = performance.now(), gap = partialAt ? nowT - partialAt : 100;
      penAnim = path.animate([{strokeDashoffset: startOff}, {strokeDashoffset: 0}], {duration: Math.max(60, Math.min(420, gap * 1.05)), fill: 'forwards'});
    }
    return true;
  }

  function fast(msg) {
    if (!svg?.isConnected || !S?.doodle || !msg) return;
    if (S.doodle.stage !== 'draw' || S.paused || S.doodle.chime) return;
    if (msg.r !== S.doodle.round || typeof msg.d !== 'string') return;
    const paths = (inkLayer || svg).querySelectorAll('.dd-ink');
    const path = paths[msg.i];
    if (!path) return;
    S.doodle.strokes[msg.i] = msg.d;
    if (typeof msg.drawn === 'number') S.doodle.drawn = msg.drawn;
    if (typeof msg.left === 'number') { S.doodle.left = msg.left; receivedAt = performance.now(); }
    if (updatePartialPath(path, msg.d)) ensurePen();
    applyTwistInk(S.doodle);  // #1585: the rainbow / golden twist colours the strokes that fast() just grew
  }

  function render(s, c) {
    S = s; ctx = c;
    bubbles(); receivedAt = performance.now();
    const d = S.doodle;
    // #856: a gate unlocking (my fourth colour) gets its own chime
    const gateMe = d.board_race?.players?.find((q) => q.id === S.me.id);
    const gateKey = gateMe ? `${gateMe.level}:${gateMe.colors === 15}` : null;
    if (myGate != null && gateKey !== myGate && gateMe?.colors === 15 && S.phase === 'playing') { ctx.sfx?.('power'); ctx.buzz?.([20, 40, 20]); }
    myGate = gateKey;
    const triesNow = d.tries_left ?? 2;
    const form = $('ddForm');
    if (previousTries && previousTries.round === d.round && triesNow < previousTries.count && d.stage === 'draw') {
      form.classList.remove('miss', 'close');
      void form.offsetWidth;
      form.classList.add(d.close_miss ? 'close' : 'miss');
      ctx.buzz?.(40);
      if (d.close_miss) {
        ctx.sfx?.('pop');
        Kit.callout?.('🔥 So close!', 'info', { ms: 900, placement: calloutPlacement() });
      }
    }
    previousTries = { round: d.round, count: triesNow };
    host.querySelector('.dd').dataset.stage = d.stage;
    let inkChanged = false;
    if (d.round !== drawnRound || d.strokes.length < drawnCount) {
      // a fresh sheet, with a marker of its own colour (and a slightly wobbly, inky line)
      svg.innerHTML = '<defs><filter id="ddMarker" filterUnits="userSpaceOnUse" x="-8" y="-8" width="116" height="116"><feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale=".75"/></filter></defs><g id="ddInkLayer" class="dd-ink-layer"></g>';
      inkLayer = svg.querySelector('#ddInkLayer');
      svg.style.setProperty('--ink', MARKERS[d.round % MARKERS.length]);
      if (d.round !== drawnRound) { $('ddGuess').value = ''; tried = { round: d.round, set: new Set() }; dupeNote = ''; clearTimeout(dupeTimer); }
      // #1587: last picture's firework rockets and sparks don't burst over the new sheet
      if (d.round !== drawnRound) rockets = [];
      drawnRound = d.round; drawnCount = 0; penTip = penHalo = penPath = penAnim = null; penShape = ''; penStartOffset = 0; penUseCss = false;
      inkChanged = true;
    }
    if (d.partial_ink) {
      const paths = (inkLayer || svg).querySelectorAll('.dd-ink');
      d.strokes.forEach((shape, i) => {
        let path = paths[i];
        if (!path) { addStroke(shape, 0, 0); inkChanged = true; return; }
        if (updatePartialPath(path, shape)) inkChanged = true;
      });
    } else if (d.stage === 'draw') {
      // Compatibility with a server that still sends whole strokes.
      for (let i = drawnCount; i < d.strokes.length; i++) {
        const newest = i === d.strokes.length - 1;
        addStroke(d.strokes[i], newest && d.age < d.per ? d.per : 0, Math.min(d.age, d.per));
        inkChanged = true;
      }
    } else {
      // A reveal can complete an existing partial stroke as well as add missing ones.
      const paths = (inkLayer || svg).querySelectorAll('.dd-ink');
      d.strokes.forEach((shape, i) => {
        if (paths[i]) {
          if (paths[i].getAttribute('d') !== shape || paths[i].style.strokeDasharray) {
            paths[i].getAnimations().forEach((a) => a.cancel()); paths[i].style.strokeDasharray = ''; paths[i].setAttribute('d', shape);
            inkChanged = true;
          }
        } else { addStroke(shape, 0, 0); inkChanged = true; }
      });
      penAnim = null; penUseCss = false;
    }
    const inkPlay = S.phase === 'playing' && !S.paused;
    const pKey = `${d.round}:${inkPlay}`;
    if (pKey !== pausedInkKey || (inkChanged && !inkPlay)) {
      pausedInkKey = pKey;
      (inkLayer || svg).querySelectorAll('.dd-ink').forEach((path) => {
        path.style.animationPlayState = inkPlay ? 'running' : 'paused';
        // resume only what a pause stopped: play() on a finished animation replays it, making done lines pulse
        path.getAnimations().forEach((animation) => {
          if (inkPlay) { if (animation.playState === 'paused') animation.play(); }
          else if (animation.playState === 'running') animation.pause();
        });
      });
    }
    drawnCount = d.strokes.length;
    applyTwistInk(d);
    const paperEl = svg.parentElement;
    const twistId = d.twist?.id || '';
    if (paperEl) {
      if (twistId) paperEl.dataset.twist = twistId;
      else delete paperEl.dataset.twist;
      paperEl.classList.toggle('twist-active', !!twistId && d.stage === 'draw');
      // #846: a flipped or mirrored picture turns the right way round, slowly, as it's revealed
      const activeNow = twistId && d.stage === 'draw' ? `${twistId}:${d.round}` : '';
      if (wasTwistActive && !activeNow && /^(flip|mirror):/.test(wasTwistActive) && d.stage === 'reveal' && motionOK()) {
        paperEl.dataset.unflip = wasTwistActive.split(':')[0];
        paperEl.classList.remove('dd-unflip'); void paperEl.offsetWidth; paperEl.classList.add('dd-unflip');
        setTimeout(() => paperEl.classList.remove('dd-unflip'), 1500);
      }
      wasTwistActive = activeNow;
    }
    const twistEl = $('ddTwist');
    if (twistEl) {
      const showTwist = !!d.twist && !(d.stage === 'reveal' && d.scene);
      twistEl.hidden = !showTwist;
      if (showTwist) {
        const txt = `${d.twist.icon} ${d.twist.name} · ${d.twist.note}`;
        if (twistEl.textContent !== txt) twistEl.textContent = txt;
        twistEl.dataset.kind = twistId;
      }
      if (twistId && d.stage === 'draw' && twistSeen !== d.round && S.phase === 'playing') {
        twistSeen = d.round;
        ctx.sfx?.('power');
      }
    }
    // Warm-up help traces the parts of the lines that have not been drawn yet.
    let dots = svg.querySelector('#ddDots');
    if (!dots) { dots = document.createElementNS(NS, 'g'); dots.id = 'ddDots'; svg.append(dots); }
    const dotKey = JSON.stringify(d.dots || []);
    if (dots.dataset.key !== dotKey) {
      dots.dataset.key = dotKey;
      dots.innerHTML = '';
      for (const [x, y, n = 2] of d.dots || []) {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', n >= 3 ? 1.25 + 0.15 * Math.min(3, n - 3) : 0.8);
        c.setAttribute('class', n >= 3 ? 'dd-dot-hint hub' : 'dd-dot-hint');  // #847: hubs where 3+ lines meet stand out
        dots.append(c);
      }
      svg.append(dots);  // stays above the ink
      if (penHalo?.isConnected) svg.append(penHalo);
      if (penTip?.isConnected) svg.append(penTip);
    }
    ensurePen();

    const myRace = d.board_race?.players.find((q) => q.id === S.me.id);
    const myRun = myRace?.run || d.runs?.[S.me.id] || 0;
    const streakEl = $('ddStreak');
    if (streakEl) {
      streakEl.hidden = myRun < 2;
      if (myRun >= 2) {
        const stTxt = myRun >= 3 ? `🔥 ${myRun} streak · +1 bonus!` : `🔥 ${myRun} in a row`;
        if (streakEl.textContent !== stTxt) streakEl.textContent = stTxt;
        streakEl.classList.toggle('hot', myRun >= 3);
      }
    }
    $('ddCat').textContent = d.board_race ? '' : `🏷️ ${d.category}`;
    $('ddChip').hidden = !d.board_race;
    $('ddChip').textContent = d.category ? `🏷️ ${d.category}` : '🏷️ ???';
    $('ddChip').classList.toggle('mystery', !d.category);
    $('ddRound').textContent = d.board_race ? `${myRace ? `Level ${myRace.level} · ` : ''}Picture ${d.round}` : `${d.level ? `Level ${d.level} · ` : ''}${d.round} / ${d.rounds}`;
    host?.querySelector('.dd')?.classList.toggle('race', !!d.board_race);
    $('ddSolversPanel').hidden = !!d.board_race;
    renderCards(d);
    renderPrize(d);
    raceResult(d, myRace);
    const hint = $('ddHint');
    const shownLetters = hintSeen.round === d.round ? hintSeen.hint : '';
    // Drawing updates arrive frequently; keep the same hint nodes until the letters actually change.
    if (hintSeen.round !== d.round || hintSeen.hint !== d.hint) {
      const chars = [...(d.hint || '')];
      const reuse = hintSeen.round === d.round && hint.children.length === chars.length;
      if (!reuse) hint.innerHTML = '';
      chars.forEach((ch, i) => {
        const cls = (ch === ' ' ? 'gap' : ch === '-' ? 'punct' : ch === '_' ? 'blank' : 'letter')
          + (ch !== '_' && ch !== ' ' && ch !== '-' && shownLetters[i] === '_' && d.stage === 'draw' ? ' late' : '');
        const txt = ch === '_' ? '' : ch;
        const node = reuse ? hint.children[i] : ctx.el('span', cls, txt);
        if (reuse) {
          if (node.className !== cls) node.className = cls;
          if (node.textContent !== txt) node.textContent = txt;
        } else {
          node.style.setProperty('--i', i);
          hint.append(node);
        }
        node.setAttribute('aria-hidden', ch === '_' || ch === ' ' ? 'true' : 'false');
      });
      if (d.stage === 'draw' && shownLetters && chars.some((ch, i) => ch !== '_' && ch !== ' ' && ch !== '-' && shownLetters[i] === '_')) ctx.sfx('pop');
      hintSeen = { round: d.round, hint: d.hint };
      hintFitKey = '';
    }
    const hLabel = hintLabel(d.hint, d.stage);
    if (hLabel) hint.setAttribute('aria-label', hLabel);
    else hint.removeAttribute('aria-label');
    if (d.stage === 'draw' && !d.hint && S.phase === 'playing') hint.dataset.wait = 'Blanks appear soon…';
    else delete hint.dataset.wait;
    hint.classList.toggle('reveal', d.stage === 'reveal');
    fitHint();
    const ans = $('ddAnswer');
    ans.hidden = d.stage !== 'reveal';
    $('ddScene').hidden = !(d.stage === 'reveal' && d.scene);
    $('ddScene').textContent = d.stage === 'reveal' ? d.scene || '' : '';
    $('ddWait').hidden = !(d.stage === 'draw' && !d.strokes.length);
    // #1594: during the short ready beat the wait card steps back, so the category and twist cues stay readable
    $('ddWait').classList.toggle('soft', !!d.ready_in && d.stage === 'draw' && !d.strokes.length);
    renderStage(d, myRace);
    // the reveal card: what it was, its category, and who got it (first)
    const rKey = d.stage === 'reveal' ? JSON.stringify([d.round, d.answer, d.category, d.solvers, d.standings, !!d.board_race]) : '';
    if (rKey !== revealKey) {
      revealKey = rKey;
      ans.innerHTML = '';
      if (d.stage === 'reveal') {
        const first = d.solvers[0] && ctx.player(d.solvers[0][0]);
        const mineAt = d.solvers.findIndex(([pid]) => pid === S.me.id);
        ans.append(ctx.el('small', 'dd-card-cat', `🏷️ ${d.category}`), ctx.el('b', 'dd-card-word', d.answer.toUpperCase()),
          ctx.el('span', 'dd-card-who', !first ? '🙈 Nobody got it'
            : `⚡ ${first.id === S.me.id ? 'You' : first.name} got it first (+${d.solvers[0][1]})`
              + (d.solvers.length > 1 ? ` · ${d.solvers.length} got it` : '')
              + (mineAt > 0 ? ` · you were #${mineAt + 1}` : '')));
        const rib = $('ddRibbon'); rib.innerHTML = '';
        const mover = first && d.board_race?.players.find((q) => q.id === first.id);
        rib.append(ctx.el('b', '', d.answer.toUpperCase()), ctx.el('span', '', !first ? '🙈 nobody got it'
          : `⚡ ${first.id === S.me.id ? 'You' : first.name}${mover?.last ? ` +${mover.last} step${mover.last === 1 ? '' : 's'}` : d.board_race ? '' : ` +${d.solvers[0][1]}`}`));
        rib.hidden = false;  // straight away, not only once the 3D board is decided on
        const st = ctx.el('div', 'dd-stand'); ans.append(st);
        standingsCard(st, d.standings, { title: d.board_race ? `Points after picture ${d.round}` : `After picture ${d.round} of ${d.rounds}` });
      }
    }

    // someone getting it pops up over the picture with a ding (a big one when it's me)
    const solvedKey = `${d.round}:${d.solvers.length}`;
    if (seenSolved && solvedKey !== seenSolved && d.solvers.length && seenSolved.split(':')[0] === String(d.round)) {
      const [pid, pts] = d.solvers.at(-1), p = ctx.player(pid);
      if (pid === S.me.id) {
        ctx.sfx('good'); Kit.callout(`✅ +${pts}`, 'good', { ms: 1100, placement: calloutPlacement() });
        const flair = d.twist?.id === 'golden' ? '✨ 2× GOLDEN!'
          : d.drawn < 0.22 ? '⚡ LIGHTNING DRAW!'
          : d.left <= 3.2 ? '😅 BUZZER BEATER!'
          : d.twist?.id === 'rainbow' ? '🌈 +2 RAINBOW!' : '';
        if (flair) Kit.flyText(svg, flair, 'good');
        const pEl = svg.parentElement;
        if (pEl) { pEl.classList.remove('solved-flash'); void pEl.offsetWidth; pEl.classList.add('solved-flash'); }
        if (d.solvers.length === 1) ctx.confetti();
        const fwColors = d.twist?.id === 'golden' ? ['#ffd166', '#f59e0b', '#fff']
          : d.twist?.id === 'rainbow' ? RAINBOW : [ctx.player(S.me.id)?.color || '#ffd166', '#ffd166', '#fff'];
        const fwCount = d.twist?.id === 'golden' || d.drawn < 0.22 ? 6 : (d.solvers.length === 1 ? 5 : 3);
        fireworks(fwColors, fwCount);  // (#473, #481)
      } else { ctx.sfx('tag'); Kit.flyText(svg, `${p?.name ?? '?'} got it!`, 'info'); fireworks([p?.color || '#8ecae6', '#fff'], 1, 0.6); }
    }
    // the picture's over: one last burst for whoever got it first
    if (d.stage === 'reveal' && revealPopped !== d.round && seenSolved && d.solvers.length) {
      fireworks([ctx.player(d.solvers[0][0])?.color || '#ffd166', '#ffd166'], 2, 0.8, 350);
    }
    if (d.stage === 'reveal') revealPopped = d.round;
    seenSolved = solvedKey;
    // 🎆 the game's over: volleys of fireworks over the last picture in the winner's colors (a board race won at the
    // last gate has its own finale on the 3D board instead)
    if (S.phase === 'over' && !endSeen) {
      endSeen = true;
      if (!d.board_race?.players.some((q) => q.position > 16)) {
        const win = S.winner && ctx.player(S.winner)?.color, colors = win ? [win, '#ffd166', '#fff'] : ['#ffd166', '#8ecae6', '#ef476f', '#fff'];
        [0, 650, 1300, 2100].forEach((ms, i) => fireworks(colors, i === 3 ? 7 : 4, i === 3 ? 1.25 : 1, ms));
      }
    } else if (S.phase !== 'over') endSeen = false;
    const sKey = JSON.stringify([d.stage, d.mode, d.solvers, d.runs || null]);
    if (sKey !== solversKey) {
      solversKey = sKey;
      const box = $('ddSolvers'); box.innerHTML = '';
      if (!d.solvers.length) box.append(ctx.el('p', 'hint left', d.stage === 'draw' ? 'Nobody has it yet…' : 'Nobody got it.'));
      for (const [pid, pts] of d.solvers) {
        const p = ctx.player(pid);
        const row = ctx.el('div', 'seat-row');
        const dot = ctx.el('span', 'mini-disc'); dot.style.background = p?.color ?? '#888';
        const run = d.runs?.[pid] || 0;
        row.append(dot, `${p?.name ?? '?'} +${pts}${run >= 2 ? ` 🔥${run}` : ''}`);
        box.append(row);
      }
      box.append(ctx.el('p', 'hint left', d.mode === 'chime' ? '🔔 First to chime in answers; only the first right answer counts.'
        : d.mode === 'race' ? '⚡ First correct guess takes the picture.' : '🙌 Everyone can score; the first gets +2.'));
    }
    renderGallery(d.gallery, d.highlights);
    renderBoard(d);
    scene3d(d);
    tick();
    fit();
    // Focus once per picture on keyboard devices without interrupting another control.
    if (d.stage === 'draw' && S.phase === 'playing' && !$('ddGuess').disabled && focusRound !== d.round) {
      focusRound = d.round;
      if (isFinePointer() &&
          (document.activeElement === document.body || document.activeElement === $('ddGuess'))) $('ddGuess').focus();
    }
  }

  // 🎲 the 3D board: shown over the paper once a board-race picture is finished. Stepped tiers (level 1 in front,
  // the last level high at the back) of rounded color tiles on a sheet of notebook paper, a dashed marker path, and
  // pawns that hop space by space from where the last look left them. The camera frames the tiers in play.
  // tuned so the lit tiles come out as the page's colors (.dd-sp.color-N: #5fc98a #f79a5e #5fb2ec #b993ea) under the
  // stage's warm key and pink rim light, so the 3D board, the side board and the mini board read as the same spaces
  const TILE_HEX = [0x4ba974, 0xe07d4a, 0x4b94c7, 0x967bc6];
  // #841: after a lost GPU context, a new board in the same box, showing again if it was up
  function rebuild3d() {
    const box = $('dd3d');
    if (!box?.isConnected) return;
    const wasUp = !box.hidden;
    try { board3d?.dispose(); } catch { /* already gone */ }
    board3d = window.THREE ? makeBoard3D(box) : null;
    const r = S?.doodle?.board_race;
    if (!board3d || !r) return;
    board3d.prepare(boardDisplay(r));
    if (wasUp) board3d.show(boardDisplay(r));
  }

  function makeBoard3D(host) {
    const T = window.THREE;
    // #841: phones drop the GPU context when you switch apps: build a fresh board instead of a blank box
    const renderer = window.GL3?.renderer({ alpha: false }, { onLost: () => rebuild3d() });
    if (!renderer) return null;
    const scene = new T.Scene();
    const disposables = [];
    const keep = (x) => (disposables.push(x), x);
    // #842: canvases for labels are drawn at the screen's pixel ratio (up to 2×), so names stay crisp up close
    const DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const tex = (draw, w = 128, h = 128) => {
      const c = document.createElement('canvas'); c.width = Math.round(w * DPR); c.height = Math.round(h * DPR);
      const g0 = c.getContext('2d'); g0?.scale?.(DPR, DPR);
      draw(g0, w, h);
      const t = keep(new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding;
      return t;
    };
    // a night stage: deep violet in the middle, dark at the edges
    scene.background = tex((g, w, h) => {
      const grad = g.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, w * 0.75);
      grad.addColorStop(0, '#46307e'); grad.addColorStop(0.5, '#21173f'); grad.addColorStop(1, '#0a0717');
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
    }, 256, 256);
    const st = GL3.stage(renderer, scene, { hemi: [0xfff4e0, 0x3a2f66, 0.75], key: { pos: [-8, 22, 12], area: 17, i: 0.95 }, exposure: 'none', env: false });
    const rim = new T.DirectionalLight(0xff6fb5, 0.45); rim.position.set(12, 7, -12); scene.add(rim);
    const fill = new T.DirectionalLight(0x5fd8ff, 0.35); fill.position.set(-14, 6, 4); scene.add(fill);
    const camera = new T.PerspectiveCamera(40, 1, 0.5, 140);
    host.append(renderer.domElement);
    const emojiTex = (e, size = 92) => tex((g, w, h) => { g.font = `${size}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, w / 2, h / 2 + 6); });
    const wordTex = (text, color, w = 512, h = 128, font = 84) => tex((g) => { g.font = `900 ${font}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 6); }, w, h);
    // a rounded label: text on a pill (name tags, the +N over a moving pawn, LEVEL banners)
    const pillTex = (text, bg, fg = '#fff', w = 256, h = 96, font = 58) => tex((g) => {
      g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, (h - 12) / 2); g.fill();
      g.lineWidth = 6; g.strokeStyle = '#ffffffcc'; g.stroke();
      g.font = `900 ${font}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 4, w - 30);
    }, w, h);
    const std = (color, extra = {}) => keep(new T.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...extra }));
    // 🎡 the board is round: one ring of spaces per level, each ring a step higher than the one round it, GO at the
    // front, a gate bridge from GO into the next ring and the trophy on a hub in the middle
    let N = 3, UNIT = 1;
    const RING = { 1: { outer: 8.2, w: 2.7 }, 2: { outer: 9.6, w: 2.4 }, 3: { outer: 11.2, w: 1.8 } };
    const GAP = 1.0, SLOTS_N = 17, STEP_A = Math.PI * 2 / SLOTS_N, A0 = -Math.PI / 2;
    const ring = () => RING[Math.max(1, Math.min(3, N))];
    const tierY = (l) => (l - 1) * 0.6;
    const ringOut = (l) => ring().outer - (l - 1) * (ring().w + GAP), ringIn = (l) => ringOut(l) - ring().w, ringMid = (l) => ringOut(l) - ring().w / 2;
    const hubR = () => ringIn(N) - GAP;
    const angleOf = (pos) => A0 + (pos % SLOTS_N) * STEP_A;
    const polar = (r, a, y) => new T.Vector3(Math.cos(a) * r, y, -Math.sin(a) * r);
    const at = (level, pos) => {  // pos 0 GO, 1..16 the spaces round the ring, 17 the gate bridge just inside GO, 18 the center crown showcase
      if (pos >= 18) return new T.Vector3(0, tierY(N + 1) + 0.16, 0);
      if (pos >= 17) return polar(ringIn(level) - GAP / 2, A0, tierY(level) + 0.66);
      return polar(ringMid(level), angleOf(pos), tierY(level) + 0.36);
    };
    const HUE = [0x46dcff, 0xff4fa8, 0xffc94d];  // each level's neon
    const glowTex = tex((g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, '#ffffffff'); gr.addColorStop(0.3, '#ffffffaa'); gr.addColorStop(1, '#ffffff00');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, 64, 64);
    const fadeUp = tex((g, w, h) => {  // bright at the bottom, gone at the top: light beams
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff00'); gr.addColorStop(0.7, '#ffffff55'); gr.addColorStop(1, '#ffffffdd');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, 4, 128);
    const glow = (color, opacity = 1, map = glowTex) => keep(new T.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    // a ring's space: a bevelled wedge, built round its own centre so it can pulse in place
    function wedgeGeo(l) {
      const rIn = ringIn(l) + 0.06, rOut = ringOut(l) - 0.06, gap = 0.08;
      const a1 = STEP_A / 2 - gap / rIn, a2 = STEP_A / 2 - gap / rOut, s = new T.Shape();
      s.moveTo(Math.cos(-a1) * rIn, Math.sin(-a1) * rIn);
      s.absarc(0, 0, rOut, -a2, a2, false);
      s.absarc(0, 0, rIn, a1, -a1, true);
      const g = keep(new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 10 }));
      g.rotateX(-Math.PI / 2); g.translate(-ringMid(l), 0, 0);
      return g;
    }
    const tileMats = TILE_HEX.map((c) => std(c, { roughness: 0.32, metalness: 0.08 }));
    const tiles = {};  // `${level}:${pos}` -> mesh
    const gates = [];
    const tileMat = {};  // `${level}:${pos}` -> its own material, so spaces you already hold can grey out
    const GREY = new T.Color(0x8c8399), SOCKET = 0xe9dfcf;
    const chevTex = tex((g, w, h) => {
      g.strokeStyle = '#fff'; g.lineWidth = 22; g.lineCap = g.lineJoin = 'round';
      g.beginPath(); g.moveTo(w * 0.18, h * 0.3); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.82, h * 0.3); g.stroke();
    });
    const anim = { chevrons: [], bulbs: null, bulbCount: 0, beams: null, trophy: null, halo: null, hub: null, moats: [], sparks: null, beam: null, chase: -1 };
    const boardGroup = new T.Group();
    scene.add(boardGroup);
    const _c = new T.Color(), _v1 = new T.Vector3(), _v2 = new T.Vector3(), _v3 = new T.Vector3();
    // every space carries a hidden glow: a bright copy of the wedge and a halo of light that flash when a piece passes
    function addFlash(tile, geo, color) {
      const sheen = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      sheen.scale.set(1.03, 1.15, 1.03); sheen.position.y = 0.01; sheen.visible = false;
      const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      halo.scale.setScalar(2.4 * UNIT); halo.position.y = 0.35; halo.visible = false;
      tile.add(sheen, halo);
      tile.userData.flash = [sheen, halo];
      tile.userData.emissive = tile.material.emissive.getHex();
      tile.userData.glow = tile.userData.emissive ? tile.material.emissiveIntensity : 0;
    }
    const specialTex = {
      safe: wordTex('🛡', '#ffffff', 128, 128, 90),
      lucky: wordTex('★', '#fff6a5', 128, 128, 110),
      mystery: wordTex('?', '#ffffff', 128, 128, 110),
    };
    // #840: each special space also flies a round sign on a post at its outer edge, clear of the pawns
    const SIGN = { safe: ['#3a86ff', '🛡'], lucky: ['#f4b400', '★'], mystery: ['#9b5de5', '?'] };
    const signTex = Object.fromEntries(Object.entries(SIGN).map(([k, [bg, glyph]]) => [k, tex((g, w, h) => {
      g.fillStyle = bg; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 6, 0, Math.PI * 2); g.fill();
      g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
      g.font = `900 ${k === 'safe' ? 60 : 78}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(glyph, w / 2, h / 2 + 5);
    })]));
    const postGeo = keep(new T.CylinderGeometry(0.035, 0.035, 1.1, 6)), postMat = std(0xd9d2ec, { roughness: 0.4, metalness: 0.5 });
    const signs = [];
    function build(layouts, specials = {}) {
      while (boardGroup.children.length) boardGroup.remove(boardGroup.children[0]);
      for (const k in tiles) delete tiles[k];
      for (const k in tileMat) delete tileMat[k];
      gates.length = 0; anim.chevrons.length = 0; anim.moats.length = 0; anim.chase = -1; signs.length = 0; orderKey = '';
      N = layouts.length;
      UNIT = Math.max(0.62, Math.min(1, Math.min(ring().w, ringMid(N) * STEP_A) / 1.62));
      // a dark stage with a pool of light under the board
      const floor = new T.Mesh(keep(new T.CircleGeometry(60, 64)), std(0x120d22, { roughness: 1 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.56; floor.receiveShadow = true; boardGroup.add(floor);
      const pool = new T.Mesh(keep(new T.PlaneGeometry(1, 1)), glow(0x6b4bd6, 0.55));
      pool.rotation.x = -Math.PI / 2; pool.position.y = -0.54; pool.scale.setScalar(ring().outer * 3.4); boardGroup.add(pool);
      const bulbAt = [];
      for (let l = 1; l <= N; l++) {
        const top = tierY(l) + 0.1, hue = HUE[(l - 1) % 3];
        // the ring's plinth, its neon rims and the glowing moat inside it
        const plat = new T.Shape(); plat.absarc(0, 0, ringOut(l) + 0.32, 0, Math.PI * 2, false);
        const hole = new T.Path(); hole.absarc(0, 0, ringIn(l) - 0.22, 0, Math.PI * 2, true); plat.holes.push(hole);
        const pg = keep(new T.ExtrudeGeometry(plat, { depth: top + 0.6, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 96 }));
        pg.rotateX(-Math.PI / 2); pg.translate(0, -0.56, 0);
        const base = new T.Mesh(pg, std(l % 2 ? 0x2c2452 : 0x352a5e, { roughness: 0.36, metalness: 0.22 }));
        base.castShadow = base.receiveShadow = true; boardGroup.add(base);
        for (const r of [ringOut(l) + 0.36, ringIn(l) - 0.26]) {
          const rim = new T.Mesh(keep(new T.TorusGeometry(r, 0.05, 6, 120)), keep(new T.MeshBasicMaterial({ color: hue })));
          rim.rotation.x = Math.PI / 2; rim.position.y = top + 0.02; boardGroup.add(rim);
        }
        const moat = new T.Mesh(keep(new T.RingGeometry(ringIn(l) - GAP - 0.1, ringIn(l) - 0.2, 96)), glow(hue, 0.35, null));
        moat.rotation.x = -Math.PI / 2; moat.position.y = -0.5; boardGroup.add(moat); anim.moats.push(moat);
        // marquee bulbs round the outside edge
        const nb = Math.round(ringOut(l) * 3.6);
        for (let i = 0; i < nb; i++) bulbAt.push([polar(ringOut(l) + 0.16, (i / nb) * Math.PI * 2, top + 0.1), l]);
        const label = new T.Sprite(keep(new T.SpriteMaterial({ map: pillTex(`LEVEL ${l}`, '#' + hue.toString(16).padStart(6, '0'), '#1a1030', 320, 96, 58), depthTest: false })));
        label.scale.set(1.9, 0.57, 1); label.renderOrder = 4;
        label.position.copy(polar(ringOut(l) + 0.2, A0 - STEP_A * 1.9, top + 0.85)); boardGroup.add(label);
        // GO, the sixteen spaces round the ring, then the gate bridge into the next ring
        const geo = wedgeGeo(l);
        const go = new T.Mesh(geo, std(0xfff6e0, { roughness: 0.3, emissive: 0xffe2a8, emissiveIntensity: 0.25 }));
        go.position.copy(polar(ringMid(l), A0, top + 0.05)); go.rotation.y = A0; go.castShadow = go.receiveShadow = true; boardGroup.add(go);
        addFlash(go, geo, 0xffe08a); tiles[`${l}:0`] = go;
        const goWord = new T.Mesh(keep(new T.PlaneGeometry(1.5 * UNIT, 0.56 * UNIT)), keep(new T.MeshBasicMaterial({ map: wordTex('GO ›', '#c0391b', 256, 96, 76), transparent: true, depthWrite: false })));
        goWord.rotation.x = -Math.PI / 2; goWord.position.copy(polar(ringMid(l), A0, top + 0.28)); boardGroup.add(goWord);
        layouts[l - 1].forEach((color, i) => {
          const pos = i + 1, mat = keep(tileMats[color].clone());
          const m = new T.Mesh(geo, mat);
          m.position.copy(polar(ringMid(l), angleOf(pos), top + 0.05)); m.rotation.y = angleOf(pos); m.castShadow = m.receiveShadow = true;
          addFlash(m, geo, TILE_HEX[color]);
          boardGroup.add(m); tiles[`${l}:${pos}`] = m; tileMat[`${l}:${pos}`] = { mat, color, base: mat.color.clone() };
          const kind = ['safe', 'lucky', 'mystery'].find((name) => (specials[name] || []).includes(pos));
          if (kind) {
            const badge = new T.Mesh(keep(new T.PlaneGeometry(1.05 * UNIT, 1.05 * UNIT)),
              keep(new T.MeshBasicMaterial({ map: specialTex[kind], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
            badge.rotation.x = -Math.PI / 2;
            badge.position.copy(polar(ringMid(l), angleOf(pos), top + 0.28));
            badge.renderOrder = 2; badge.userData.special = kind; boardGroup.add(badge);
            const edge = ringOut(l) - 0.18, post = new T.Mesh(postGeo, postMat);
            post.position.copy(polar(edge, angleOf(pos), top + 0.6)); post.castShadow = true; boardGroup.add(post);
            const sign = new T.Sprite(keep(new T.SpriteMaterial({ map: signTex[kind] })));
            sign.scale.setScalar(0.72 * UNIT); sign.position.copy(polar(edge, angleOf(pos), top + 1.35)); sign.userData.baseY = sign.position.y; sign.userData.special = kind;
            boardGroup.add(sign); signs.push(sign);
          }
        });
        // the bridge: a ramp up from GO to the next ring (or the hub), arrows running inwards
        const rA = ringIn(l) + 0.15, rB = ringIn(l) - GAP - 0.15, yA = top + 0.16, yB = tierY(l + 1) + 0.26;
        const len = Math.hypot(rA - rB, yB - yA), bridge = new T.Group();
        bridge.position.copy(polar((rA + rB) / 2, A0, (yA + yB) / 2)); bridge.rotation.x = Math.atan2(yB - yA, rA - rB);
        const plank = new T.Mesh(keep(new T.BoxGeometry(1.5 * UNIT, 0.14, len)), std(0x4a3d78, { roughness: 0.4, metalness: 0.3 }));
        plank.castShadow = plank.receiveShadow = true; bridge.add(plank);
        for (const s of [-1, 1]) { const rail = new T.Mesh(keep(new T.BoxGeometry(0.06, 0.05, len)), keep(new T.MeshBasicMaterial({ color: hue }))); rail.position.set(s * 0.75 * UNIT, 0.09, 0); bridge.add(rail); }
        for (let k = 0; k < 2; k++) {
          const c = new T.Mesh(keep(new T.PlaneGeometry(0.8 * UNIT, 0.5 * UNIT)), keep(new T.MeshBasicMaterial({ map: chevTex, color: hue, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
          c.rotation.x = -Math.PI / 2; c.rotation.z = Math.PI; c.position.set(0, 0.08, len * (0.22 - k * 0.44)); bridge.add(c); anim.chevrons.push({ m: c, k });
        }
        boardGroup.add(bridge);
        const gp = at(l, 17), gate = new T.Group(), last = l === N;
        const arch = new T.Mesh(keep(new T.TorusGeometry(0.75, 0.15, 12, 28, Math.PI)), std(last ? 0xf0b429 : 0x9a7ab0, { metalness: last ? 0.5 : 0.15, roughness: 0.35, emissive: last ? 0x6a4500 : 0x000000 }));
        arch.position.y = 0.55; arch.castShadow = true;
        for (const s of [-1, 1]) { const post = new T.Mesh(keep(new T.CylinderGeometry(0.15, 0.18, 0.6, 12)), arch.material); post.position.set(s * 0.75, 0.25, 0); post.castShadow = true; gate.add(post); }
        // four sockets round the arch: they fill with the colors you hold, so the gate shows what you still need
        const sockets = [0, 1, 2, 3].map((i) => {
          const a = Math.PI * (0.82 - i * 0.213), s = new T.Mesh(keep(new T.SphereGeometry(0.19, 14, 10)), std(SOCKET, { roughness: 0.3, metalness: 0.2 }));
          s.position.set(Math.cos(a) * 0.75, 0.55 + Math.sin(a) * 0.75, 0.12); gate.add(s); return s;
        });
        const sign = new T.Sprite(keep(new T.SpriteMaterial({ map: emojiTex(last ? '🏆' : '🔒') })));
        sign.scale.set(0.7, 0.7, 1); sign.position.y = 1.7;
        const aura = new T.Sprite(keep(new T.SpriteMaterial({ map: glowTex, color: last ? 0xffc94d : hue, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })));
        aura.scale.set(2.6, 2.6, 1); aura.position.y = 0.6;
        gate.add(aura, arch, sign); gate.position.copy(gp); gate.position.y -= 0.3; gate.scale.setScalar(1.2 * UNIT);
        boardGroup.add(gate); gates.push({ gate, sign, arch, sockets, aura, level: l, last });
      }
      const bulbs = new T.InstancedMesh(keep(new T.SphereGeometry(0.075, 8, 6)), keep(new T.MeshBasicMaterial({ color: 0xffffff })), bulbAt.length);
      const m4 = new T.Matrix4();
      bulbAt.forEach(([v], i) => { m4.makeTranslation(v.x, v.y, v.z); bulbs.setMatrixAt(i, m4); bulbs.setColorAt(i, _c.setHex(0x332a44)); });
      boardGroup.add(bulbs); anim.bulbs = bulbs; anim.bulbCount = bulbAt.length;
      // the hub: a raised drum with the trophy turning under light beams
      const hr = hubR() + 0.3, ht = tierY(N + 1) + 0.16;
      const hub = new T.Mesh(keep(new T.LatheGeometry([[0, -0.56], [hr, -0.56], [hr, ht - 0.12], [hr - 0.12, ht], [0, ht]].map(([x, y]) => new T.Vector2(x, y)), 64)), std(0x3d2f70, { roughness: 0.3, metalness: 0.35 }));
      hub.castShadow = hub.receiveShadow = true; boardGroup.add(hub);
      const hubRim = new T.Mesh(keep(new T.TorusGeometry(hr - 0.04, 0.06, 6, 96)), keep(new T.MeshBasicMaterial({ color: 0xffc94d })));
      hubRim.rotation.x = Math.PI / 2; hubRim.position.y = ht - 0.02; boardGroup.add(hubRim);
      const halo = new T.Mesh(keep(new T.CircleGeometry(hr - 0.15, 48)), glow(0xffb347, 0.5));
      halo.rotation.x = -Math.PI / 2; halo.position.y = ht + 0.01; boardGroup.add(halo); anim.halo = halo;
      const gold = std(0xf5c542, { metalness: 0.6, roughness: 0.2, emissive: 0x8a5a00, emissiveIntensity: 0.35 });
      const gemCrown = std(0xff4fa8, { metalness: 0.2, roughness: 0.15, emissive: 0xaa1155, emissiveIntensity: 0.45 });
      const trophy = new T.Group();
      const band = new T.Mesh(keep(new T.CylinderGeometry(0.62, 0.54, 0.42, 24, 1, true)), gold);
      band.position.y = 0.24; band.castShadow = true; trophy.add(band);
      const baseRim = new T.Mesh(keep(new T.TorusGeometry(0.54, 0.06, 8, 28)), gold);
      baseRim.rotation.x = Math.PI / 2; baseRim.position.y = 0.04; trophy.add(baseRim);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spire = new T.Mesh(keep(new T.ConeGeometry(0.17, 0.46, 6)), gold);
        spire.position.set(Math.cos(a) * 0.56, 0.64, Math.sin(a) * 0.56);
        spire.castShadow = true; trophy.add(spire);
        const jewel = new T.Mesh(keep(new T.OctahedronGeometry(0.09)), gemCrown);
        jewel.position.set(Math.cos(a) * 0.56, 0.9, Math.sin(a) * 0.56);
        trophy.add(jewel);
      }
      const star = new T.Sprite(keep(new T.SpriteMaterial({ map: glowTex, color: 0xffd27a, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false })));
      star.scale.set(2.8, 2.8, 1); star.position.y = 0.7; trophy.add(star);
      trophy.position.y = ht + 1.5; trophy.scale.setScalar(Math.min(1.25, hr / 2.2)); boardGroup.add(trophy); anim.trophy = trophy; anim.trophyScale = trophy.scale.x;
      const beams = new T.Group(), beamGeo = keep(new T.CylinderGeometry(1.5, 0.12, 9, 20, 1, true));
      beamGeo.translate(0, 4.5, 0);
      for (let i = 0; i < 4; i++) {
        const b = new T.Mesh(beamGeo, glow([0xffc94d, 0xff4fa8, 0x46dcff, 0xffffff][i], 0.16, fadeUp));
        b.rotation.set(0.32, 0, 0); const arm = new T.Group(); arm.rotation.y = i * Math.PI / 2; arm.add(b); beams.add(arm);
      }
      beams.position.y = ht; boardGroup.add(beams); anim.beams = beams;
      // drifting motes of light over the board
      const NS_ = 110, pts = new Float32Array(NS_ * 3);
      for (let i = 0; i < NS_; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (ring().outer + 3); pts.set([Math.cos(a) * r, Math.random() * 7, Math.sin(a) * r], i * 3); }
      const pg2 = keep(new T.BufferGeometry()); pg2.setAttribute('position', new T.BufferAttribute(pts, 3));
      const sparks = new T.Points(pg2, keep(new T.PointsMaterial({ size: 0.22, map: glowTex, color: 0xffe9b0, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false })));
      boardGroup.add(sparks); anim.sparks = sparks;
      // your space wears a gold ring under a beam of light
      hereRing = new T.Mesh(keep(new T.TorusGeometry(0.7 * UNIT, 0.08, 8, 48)), std(0xffd166, { emissive: 0xc08a00, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.3 }));
      hereRing.rotation.x = Math.PI / 2; hereRing.visible = false; boardGroup.add(hereRing);
      anim.beam = new T.Mesh(keep(new T.CylinderGeometry(0.75 * UNIT, 0.75 * UNIT, 5, 24, 1, true)), glow(0xffd166, 0.32, fadeUp));
      anim.beam.geometry.translate(0, 2.5, 0); anim.beam.visible = false; boardGroup.add(anim.beam);
    }
    // the lights that make it a show: bulbs chase round the rims, arrows run up the bridges, beams turn over the trophy
    function ambient(dt, t) {
      const chase = Math.floor(t * 9);
      if (anim.bulbs && chase !== anim.chase) {
        anim.chase = chase;
        for (let i = 0; i < anim.bulbCount; i++) { const on = (i + chase) % 4 === 0, half = (i + chase) % 4 === 1; anim.bulbs.setColorAt(i, _c.setHex(on ? 0xfff1b8 : half ? 0xb07a3a : 0x3a2f50)); }
        anim.bulbs.instanceColor.needsUpdate = true;
      }
      for (const { m, k } of anim.chevrons) m.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 5 - k * 1.6));
      if (anim.beams) anim.beams.rotation.y += dt * 0.35;
      if (anim.trophy) { anim.trophy.rotation.y += dt * 0.6; anim.trophy.position.y = tierY(N + 1) + 1.5 + Math.sin(t * 1.6) * 0.08; }
      if (anim.halo) anim.halo.material.opacity = 0.4 + Math.sin(t * 2.2) * 0.15;
      anim.moats.forEach((m, i) => { m.material.opacity = 0.28 + Math.sin(t * 1.4 + i) * 0.1; });
      if (anim.sparks) {
        const a = anim.sparks.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * (0.25 + (i % 5) * 0.06); if (y > 7) y = 0; a.setY(i, y); }
        a.needsUpdate = true;
      }
      if (hereRing?.visible) {
        const s = 1 + Math.sin(t * 4) * 0.08; hereRing.scale.set(s, s, s); hereRing.rotation.z += dt * 1.2;
        anim.beam.visible = true; anim.beam.position.set(hereRing.position.x, hereRing.position.y, hereRing.position.z);
        anim.beam.material.opacity = 0.24 + Math.sin(t * 3) * 0.08;
      } else if (anim.beam) anim.beam.visible = false;
      for (const gt of gates) gt.aura.material.opacity = gt.open ? 0.55 + Math.sin(t * 4) * 0.25 : 0;
    }
    const unlockTex = emojiTex('🏁'), lockTex = emojiTex('🔒');
    const numTex = {};  // "+N" over a moving pawn, one texture per count
    const countTex = (n) => (numTex[n] ||= pillTex(`+${n}`, '#ef476f', '#fff', 160, 96, 64));
    let hereRing = null;
    // pieces sharing a space take set slots on the tile, a little smaller the more there are
    const SLOTS = { 1: [[0, 0]], 2: [[-0.42, 0], [0.42, 0]], 3: [[-0.44, -0.3], [0.44, -0.3], [0, 0.4]],
      4: [[-0.42, -0.4], [0.42, -0.4], [-0.42, 0.4], [0.42, 0.4]],
      5: [[-0.56, -0.4], [0, -0.4], [0.56, -0.4], [-0.3, 0.4], [0.3, 0.4]], 6: [[-0.56, -0.4], [0, -0.4], [0.56, -0.4], [-0.56, 0.4], [0, 0.4], [0.56, 0.4]] };
    const SHRINK = { 1: 1, 2: 0.82, 3: 0.72, 4: 0.68, 5: 0.6, 6: 0.58 };
    const gemGeo = keep(new T.OctahedronGeometry(0.21));
    const gemMats = TILE_HEX.map((c) => std(c, { emissive: c, emissiveIntensity: 0.35, metalness: 0.3, roughness: 0.25 }));
    // pawns
    const pawnGeo = keep(new T.LatheGeometry([[0, 0], [0.42, 0], [0.45, 0.07], [0.36, 0.16], [0.24, 0.32], [0.17, 0.62], [0.27, 0.72], [0.27, 0.78], [0, 0.8]].map(([x, y]) => new T.Vector2(x, y)), 24));
    const headGeo = keep(new T.SphereGeometry(0.24, 20, 14)), ringGeo = keep(new T.TorusGeometry(0.5, 0.06, 8, 32));
    ringGeo.scale(1.3, 1.3, 1.3);
    // #1593: a live ⚔️ challenge rings its contested space in red on the board
    const clashRing = new T.Mesh(ringGeo, keep(new T.MeshStandardMaterial({ color: 0xe5484d, emissive: 0x5a0d10, roughness: 0.5 })));
    clashRing.rotation.x = Math.PI / 2; clashRing.position.y = 0.06; clashRing.visible = false; scene.add(clashRing);
    const pawns = new Map();
    function pawnFor(q) {
      let p = pawns.get(q.id);
      if (p) return p;
      const player = ctx.player(q.id), g = new T.Group(), me = q.id === S.me.id;
      const mat = std(player?.color || '#888', { roughness: 0.35, metalness: 0.1 });
      const body = new T.Mesh(pawnGeo, mat), head = new T.Mesh(headGeo, mat);
      body.castShadow = head.castShadow = true;
      body.scale.setScalar(1.35); head.scale.setScalar(1.35); head.position.y = 1.32;
      g.add(body, head);
      const name = q.team != null ? `TEAM ${q.team + 1}` : me ? 'YOU' : (player?.name || '?').replace(/^🤖\s*/, '').slice(0, 6);
      const tag = new T.Sprite(keep(new T.SpriteMaterial({ map: pillTex(name, player?.color || '#777', '#fff'), depthTest: false })));
      tag.scale.set(1.45, 0.54, 1); tag.position.y = 2.15 + (lift.get(q.id) || 0) * TAG_STEP; tag.renderOrder = 5; g.add(tag);
      const count = new T.Sprite(keep(new T.SpriteMaterial({ map: countTex(1), depthTest: false })));
      count.scale.set(0.85, 0.51, 1); count.position.y = 2.85; count.visible = false; count.renderOrder = 6; g.add(count);
      if (me) { const ring = new T.Mesh(ringGeo, std(0xffd166, { emissive: 0x7a5200, metalness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; g.add(ring); }
      const gems = TILE_HEX.map((_, i) => { const m = new T.Mesh(gemGeo, gemMats[i]); m.visible = false; m.castShadow = true; g.add(m); return m; });
      scene.add(g);
      p = { g, gems, tag, count, color: new T.Color(player?.color || '#888'), trailT: 0, shownCount: 0, at: null, colors: 0, path: [], t: 0, seg: null, size: 1, rest: null, spin: Math.random() * 6 };
      pawns.set(q.id, p);
      return p;
    }
    // hops still to go (the jump onto a new level's start or a locked-gate bounce isn't one)
    const hopsLeft = (p) => p.path.filter((h) => !h.big && !h.bounce).length + (p.seg && !p.seg.h.big && !p.seg.h.bounce ? 1 : 0);
    function showCount(p) {
      const n = hopsLeft(p);
      p.count.visible = n > 0;
      if (n > 0 && n !== p.shownCount) { p.count.material.map = countTex(n); p.count.material.needsUpdate = true; p.shownCount = n; }
    }
    // effects: landing puffs, color pops, level-up confetti and banners
    const fx = [];
    const puffGeo = keep(new T.RingGeometry(0.3, 0.45, 24)), bitGeo = keep(new T.BoxGeometry(0.12, 0.12, 0.03));
    function puff(pos, color = 0xffffff, size = 1) {  // a shockwave ring where a piece lands
      const m = new T.Mesh(puffGeo, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2; m.position.copy(pos); m.position.y = pos.y + 0.03; m.scale.setScalar(size * UNIT); scene.add(m);
      fx.push({ m, life: 0.5, age: 0, kind: 'puff', size: size * UNIT });
    }
    function trail(pos, color) {  // glowing motes behind a hopping piece
      const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }));
      m.position.copy(pos); m.position.y += 0.7 * UNIT; m.scale.setScalar(0.9 * UNIT); scene.add(m);
      fx.push({ m, life: 0.45, age: 0, kind: 'trail' });
    }
    function confetti(pos) {
      burst(pos, 46, TILE_HEX);
    }
    function sparkle(pos, color) { burst(pos, 14, [TILE_HEX[color], 0xffffff], 0.5); }
    function burst(pos, count, colors, power = 1) {
      const low = document.documentElement.dataset.gfx === 'low';
      const n = low ? Math.max(6, Math.round(count * 0.4)) : count;
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(bitGeo, new T.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, side: T.DoubleSide }));
        m.position.set(pos.x, pos.y + 1, pos.z);
        const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 3;
        scene.add(m);
        fx.push({ m, life: 1.6 * Math.max(0.6, power), age: 0, kind: 'bit', v: new T.Vector3(Math.cos(a) * s * 0.5 * power, (4 + Math.random() * 3) * power, Math.sin(a) * s * 0.5 * power), spin: new T.Vector3(Math.random() * 9, Math.random() * 9, 0) });
      }
    }
    const bannerTex = {};
    function banner(pos, text, life = 2.2, size = 1) {  // "LEVEL 2!" rises over the pawn that made it
      const m = new T.Sprite(new T.SpriteMaterial({ map: (bannerTex[text] ||= pillTex(text, '#f0a020', '#3c2a00', 512, 110, 70)), depthTest: false, transparent: true }));
      m.scale.set(3.2, 0.92, 1); m.renderOrder = 7; m.position.copy(pos).add(new T.Vector3(0, 3.4, 0)); scene.add(m);
      fx.push({ m, life, age: 0, kind: 'banner', from: m.position.clone(), size: size * (text.length > 9 ? text.length / 9 : 1) });
    }
    // 🏆 the winner lands on the trophy: it leaps and spins, the beams flare, fireworks go up all round the hub,
    // a banner names the winner and the camera moves in, and the show keeps going quietly behind the results
    function finale(id, p) {
      const who = id === S?.me?.id ? 'YOU WIN!' : `${(ctx.player(id)?.name || 'Winner').replace(/^\P{L}+/u, '').slice(0, 12).toUpperCase()} WINS!`;
      anim.win = { id, p, t: 0, next: 0, colors: [...TILE_HEX, 0xffd166, 0xffffff, new T.Color(ctx.player(id)?.color || '#ffd166').getHex()] };
      confetti(p.g.position);
      burst(new T.Vector3(0, tierY(N + 1) + 1.2, 0), 70, anim.win.colors, 1.4);
      puff(p.g.position, 0xffd166, 2.4);
      banner(new T.Vector3(0, tierY(N + 1) - 1.6, -hubR() * 0.35), who, 1e9, 1.35);  // over the trophy, inside the camera's view
      ctx.sfx?.(id === S?.me?.id ? 'fanfare' : 'good');
    }
    function endFinale() {
      anim.win = null;
      if (anim.trophy) anim.trophy.scale.setScalar(anim.trophyScale);
      for (let i = fx.length - 1; i >= 0; i--) if (fx[i].kind === 'banner') { scene.remove(fx[i].m); fx[i].m.material.dispose(); fx.splice(i, 1); }
    }
    function finaleTick(dt) {
      const w = anim.win;
      if (!w) return;
      w.t += dt; w.next -= dt;
      const hot = Math.max(0, 1 - w.t / 3.5);  // the big moment, then a gentle party
      if (anim.trophy) {
        anim.trophy.rotation.y += dt * 5 * hot;
        anim.trophy.scale.setScalar(anim.trophyScale * (1 + 0.35 * Math.min(1, w.t * 3) * (0.75 + 0.25 * Math.sin(w.t * 6))));
        anim.trophy.position.y += Math.abs(Math.sin(w.t * 4)) * 0.5 * hot;
      }
      if (anim.beams) anim.beams.rotation.y += dt * 2.5 * hot;
      if (anim.halo) anim.halo.material.opacity = 0.7 + Math.sin(w.t * 5) * 0.25;
      if (!w.p.seg && !w.p.path.length && w.p.rest) {  // the winner jumps for joy
        w.p.g.position.y = w.p.rest.y + Math.abs(Math.sin(w.t * 5)) * (0.25 + 0.6 * hot);
        w.p.g.rotation.y += dt * 3;
      }
      if (w.next <= 0) {
        w.next = hot > 0 ? 0.28 : 1.4;
        const a = Math.random() * Math.PI * 2, r = hubR() * (0.4 + Math.random() * 1.6);
        burst(new T.Vector3(Math.cos(a) * r, tierY(N + 1) + 1.5 + Math.random() * 2, -Math.sin(a) * r), hot > 0 ? 34 : 22, w.colors, 0.9);
      }
    }
    function unflash(tile) {
      tile.scale.set(1, 1, 1);
      tile.material.emissive.setHex(tile.userData.emissive || 0); tile.material.emissiveIntensity = tile.userData.glow || 1;
      for (const g of tile.userData.flash || []) { g.visible = false; g.material.opacity = 0; }
    }
    function pulse(level, pos, power = 1) {  // the space bounces and lights up in its own color
      const tile = tiles[`${level}:${pos}`];
      if (!tile) return;
      for (let i = fx.length - 1; i >= 0; i--) if (fx[i].m === tile) fx.splice(i, 1);
      fx.push({ m: tile, life: power >= 1 ? 0.9 : 0.7, age: 0, kind: 'pulse', power });
    }
    // route between two spots, through the gate when it lapped or went up a level
    function route(from, to) {
      const out = []; let [lv, pos] = from;
      for (let i = 0; i < 24 && (lv !== to[0] || pos !== to[1]); i++) {
        pos += 1;
        if (pos > 16) {
          const lap = lv === to[0] && to[1] < 18;
          out.push({ level: lv, pos: 17, bounce: lap });
          if (to[1] >= 18 && lv === to[0]) { out.push({ level: lv, pos: 18, big: true, win: true }); break; }
          if (lv !== to[0]) { out.push({ level: to[0], pos: 0, big: true }); lv = to[0]; pos = 0; continue; }
          pos = 0;
        }
        out.push({ level: lv, pos });
      }
      return out;
    }
    let fanOf = new Map();  // id -> [dx, dz, size]
    // #839: pawns sharing a space stack their name tags at different heights, so no pill hides another
    let lift = new Map(), hl = null;
    const TAG_STEP = 0.66;
    const ray3 = new T.Raycaster();
    // #840: the colour order to collect, floating by each level's GO (dimmed once collected in order)
    let orderKey = '', orderSprites = [];
    function showOrders(r) {
      const mine = r.players.find((q) => q.id === S?.me?.id);
      const key = JSON.stringify([r.color_orders, mine?.level, mine?.order_progress, mine?.order_failed, N]);
      if (key === orderKey) return;
      orderKey = key;
      for (const sp of orderSprites) { boardGroup.remove(sp); sp.material.map?.dispose(); sp.material.dispose(); }
      orderSprites = [];
      if (!r.color_orders) return;
      r.color_orders.slice(0, N).forEach((order, i) => {
        const l = i + 1, done = mine && mine.level === l ? (mine.order_progress || 0) : 0, failed = mine && mine.level === l && mine.order_failed;
        const map = tex((g, w, h) => {
          g.fillStyle = '#140f24dd'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill();
          g.font = '900 22px "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe28a';
          g.fillText(failed ? 'ORDER MISSED' : 'COLOR ORDER +2', w / 2, 22);
          order.forEach((c, k) => {
            const x = 40 + k * 58, y = 66;
            g.globalAlpha = k < done || failed ? 0.35 : 1;
            g.fillStyle = '#' + TILE_HEX[c].toString(16).padStart(6, '0'); g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#fff'; g.font = '900 26px "Baloo 2", system-ui, sans-serif'; g.fillText(k < done ? '✓' : String(k + 1), x, y + 2);
            if (k < 3) { g.globalAlpha = 0.8; g.fillStyle = '#ffffffaa'; g.fillText('›', x + 29, y); }
          });
          g.globalAlpha = 1;
        }, 256, 100);
        const sp = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, transparent: true }));
        sp.scale.set(2.3, 0.9, 1); sp.renderOrder = 4;
        sp.position.copy(polar(ringMid(l), A0 - STEP_A * 1.5, tierY(l) + 1.9));
        boardGroup.add(sp); orderSprites.push(sp);
      });
    }
    function spotFor(id, level, pos) {  // slots turn with the space: across the ring and in towards the middle
      const v = at(level, pos), k = fanOf.get(id);
      if (k) {
        const a = pos >= 17 ? A0 : angleOf(pos), dx = k[0] * UNIT, dz = k[1] * UNIT;
        v.x += -Math.sin(a) * dx + Math.cos(a) * dz; v.z += -Math.cos(a) * dx - Math.sin(a) * dz;
      }
      return v;
    }
    const sizeFor = (id) => (fanOf.get(id)?.[2] ?? 1) * UNIT;
    let shown = false, raf = 0, last = 0, sway = 0, startDelay = 0, frames = 0;
    let span = [1, 1];  // the lowest and highest level with a pawn on it: what the camera frames
    function update(r) {
      const groups = {};
      r.players.forEach((q) => { (groups[`${q.level}:${q.position}`] ||= []).push(q.id); });
      fanOf = new Map();
      for (const ids of Object.values(groups)) {
        const n = Math.min(6, ids.length);
        ids.forEach((id, k) => { const [dx, dz] = SLOTS[n][k % n]; fanOf.set(id, [dx, dz, SHRINK[n]]); });
      }
      lift = new Map();
      for (const ids of Object.values(groups)) ids.forEach((id, k) => lift.set(id, ids.length > 1 ? k : 0));
      for (const [id, p] of pawns) p.tag.position.y = 2.15 + (lift.get(id) || 0) * TAG_STEP;
      showOrders(r);
      const levels = r.players.map((q) => q.level);
      if (levels.length) span = [Math.min(...levels, ...pawnLevels()), Math.max(...levels, ...pawnLevels())];
      const mine = r.players.find((q) => q.id === S.me.id);
      // Collected colors soften while the current space keeps its gold ring.
      for (const [key, t] of Object.entries(tileMat)) {
        const lv = +key.split(':')[0], held = mine && mine.level === lv && !!(mine.colors & (1 << t.color));
        t.mat.color.copy(t.base); if (held) t.mat.color.lerp(GREY, 0.25);
      }
      if (hereRing) {
        hereRing.visible = !!mine;
        if (mine) { const v = at(mine.level, mine.position > 16 ? 18 : mine.position); hereRing.position.set(v.x, v.y - 0.02, v.z); }
      }
      for (const gt of gates) {
        const passed = mine && mine.level > gt.level, here = mine?.level === gt.level;
        gt.sockets.forEach((s, i) => {
          const has = passed || (here && !!(mine.colors & (1 << i)));
          s.material.color.set(has ? TILE_HEX[i] : SOCKET);
          s.material.emissive?.set(has ? TILE_HEX[i] : 0x000000); s.material.emissiveIntensity = has ? 0.35 : 0;
        });
        gt.open = !!(here && mine.colors === 15);
        if (gt.last) continue;
        const open = passed || (here && mine.colors === 15);
        gt.sign.material.map = open ? unlockTex : lockTex;
        gt.arch.material.color.set(open ? 0xf0a020 : 0x9a7ab0);
      }
      const seen = new Set();
      for (const q of r.players) {
        seen.add(q.id);
        const p = pawnFor(q), now = [q.level, q.position > 16 ? 18 : q.position];
        p.rest = spotFor(q.id, ...now); p.size = sizeFor(q.id);
        if (p.at && (now[0] < p.at[0] || (p.at[1] >= 18 && now[1] < 18))) { p.at = null; if (anim.win?.id === q.id) endFinale(); }  // a new game: back to the start
        if (!p.at) { p.g.position.copy(p.rest); p.g.scale.setScalar(p.size); p.at = now; p.colors = q.colors; showGems(p); continue; }
        const fresh = q.colors & ~p.colors;  // collected on the space it stood on, before moving off
        if (fresh && p.at[0] === now[0]) { for (let i = 0; i < 4; i++) if (fresh & (1 << i)) gemRise(p, p.at, i, startDelay); }
        if (p.at[0] !== now[0] || p.at[1] !== now[1]) {
          p.path.push(...((q.sent_back || q.extra === 'mystery_go') && now[1] === 0 ? [{ level: now[0], pos: 0, big: true }] : route(p.at, now))); p.wait = startDelay + (fresh ? 0.7 : 0);  // #1591: ❓ back to GO goes straight there
        }
        p.at = now; p.colors = q.colors;
        showGems(p); showCount(p);
      }
      // #1593: the red ring sits on the first live challenge whose two players are both on the board
      const clash = (r.challenges || []).find((c) => !c.resolved && c.players?.every((id) => pawns.has(id)));
      if (clash) { const a = pawns.get(clash.players[0]); clashRing.position.set(a.g.position.x, 0.06, a.g.position.z); clashRing.visible = true; }
      else clashRing.visible = false;
      // #1589: a pawn that left takes its nameplate and count textures with it (they were only freed at teardown)
      for (const [id, p] of pawns) if (!seen.has(id)) {
        scene.remove(p.g); pawns.delete(id);
        for (const sp of [p.tag, p.count]) { sp?.material?.map?.dispose(); sp?.material?.dispose(); }
      }
    }
    function pawnLevels() {  // levels pawns are still hopping on (the one they left, until they're through)
      const out = [];
      for (const p of pawns.values()) { if (p.seg) out.push(p.seg.h.level); for (const h of p.path) out.push(h.level); }
      return out;
    }
    function showGems(p) { p.gems.forEach((m, i) => { m.visible = !!(p.colors & ~(p.pending || 0) & (1 << i)); }); }
    // a collected color lifts off its space as a gem and joins the ring round the piece
    function gemRise(p, where, color, delay) {
      const m = new T.Mesh(gemGeo, gemMats[color].clone());
      m.scale.setScalar(1.8); const v = at(...where); m.position.set(v.x, v.y + 0.2, v.z); m.visible = false; scene.add(m);
      p.pending = (p.pending || 0) | (1 << color); showGems(p);
      fx.push({ m, life: 1.1, age: -delay, kind: 'gem', from: m.position.clone(), p, color });
      pulse(where[0], where[1]);
    }
    function step(dt) {
      for (const [id, p] of pawns) {
        if (p.wait > 0) { p.wait -= dt; continue; }
        if (!p.seg && p.path.length) {
          const h = p.path.shift(), final = !p.path.length;
          p.seg = { from: p.g.position.clone(), to: final ? spotFor(id, h.level, h.pos) : at(h.level, h.pos), t: 0, dur: h.big ? 0.9 : 0.3, lift: h.big ? 2.6 : 0.75, h, final };
        }
        const s = p.seg;
        if (!s && !p.path.length && p.rest) {  // settle into its slot (others may have landed on the same space)
          const k = 1 - Math.exp(-dt * 9);
          p.g.position.lerp(p.rest, k);
          const sc = p.g.scale.x + (p.size - p.g.scale.x) * k; p.g.scale.setScalar(sc);
        }
        p.spin += dt * 1.4;
        p.gems.forEach((m, i) => { const a = p.spin + i * Math.PI / 2; m.position.set(Math.cos(a) * 0.98, 0.32 + Math.sin(p.spin * 2 + i) * 0.05, Math.sin(a) * 0.98); m.rotation.y = p.spin * 2; });
        if (s) {
          s.t = Math.min(1, s.t + dt / s.dur);
          const e = s.t < 0.5 ? 2 * s.t * s.t : 1 - (-2 * s.t + 2) ** 2 / 2;
          p.g.position.lerpVectors(s.from, s.to, e);
          p.g.position.y += Math.sin(Math.PI * s.t) * s.lift;
          p.trailT += dt;
          if (p.trailT > 0.045) { p.trailT = 0; trail(p.g.position, p.color); }
          const squash = s.t > 0.85 ? 1 - (s.t - 0.85) * 1.6 : 1 + Math.sin(Math.PI * s.t) * 0.12, z = s.final ? p.size : UNIT;
          p.g.scale.set((2 - squash) * z, squash * z, (2 - squash) * z);
          p.g.rotation.y += dt * (s.h.big ? 9 : 0);
          if (s.t >= 1) {
            p.g.scale.setScalar(s.final ? p.size : UNIT); p.g.rotation.y = 0;
            puff(p.g.position, s.final ? 0xffe39a : 0xffffff, s.final ? 1.5 : 1);
            if (s.h.pos <= 16) pulse(s.h.level, s.h.pos, s.final ? 1 : 0.65);
            ctx.sfx?.(s.final ? 'tap' : 'tick');
            if (s.h.win) finale(id, p);
            else {
              if (s.h.pos === 17 || s.h.big) confetti(p.g.position);
              if (s.h.big) banner(p.g.position, `LEVEL ${s.h.level}!`);
            }
            p.seg = null;
          }
        }
        showCount(p);
      }
      for (let i = fx.length - 1; i >= 0; i--) {
        const f = fx[i]; f.age += dt; const k = f.age / f.life;
        if (f.age < 0) continue;
        if (f.kind === 'puff') { f.m.scale.setScalar(f.size * (1 + k * 2.6)); f.m.material.opacity = 0.9 * (1 - k); }
        else if (f.kind === 'trail') { f.m.scale.setScalar(0.9 * UNIT * (1 - k * 0.7)); f.m.material.opacity = 0.85 * (1 - k); }
        else if (f.kind === 'gem') {
          f.m.visible = true;
          _v1.set(f.p.g.position.x, f.p.g.position.y + 2.4 * f.p.g.scale.y, f.p.g.position.z);
          const e = Math.min(1, k);
          f.m.position.lerpVectors(f.from, _v1, e * e); f.m.position.y += Math.sin(Math.PI * e) * 1.6;
          f.m.rotation.y += dt * 8; f.m.scale.setScalar(1.8 - 0.8 * e);
          if (k >= 1) { f.p.pending &= ~(1 << f.color); showGems(f.p); sparkle(f.m.position, f.color); }
        }
        else if (f.kind === 'banner') {
          const k0 = Math.min(1, f.age / 2.2), pop = Math.min(1, k0 * 6), e = 1 - (1 - pop) ** 3;  // pop in and rise over 2.2 s
          f.m.position.copy(f.from); f.m.position.y += k0 * 1.2;
          const z = f.size || 1; f.m.scale.set(3.2 * e * z, 0.92 * e * z, 1); f.m.material.opacity = 1 - Math.max(0, k - 0.75) / 0.25;
        }
        else if (f.kind === 'bit') { f.v.y -= 9.8 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += f.spin.x * dt; f.m.rotation.y += f.spin.y * dt; f.m.material.opacity = 1 - Math.max(0, k - 0.6) / 0.4; }
        else if (f.kind === 'pulse') {
          const b = Math.sin(Math.min(1, k) * Math.PI), s = 1 + b * 0.12 * f.power; f.m.scale.set(s, 1 + b * 0.8 * f.power, s);
          const base = f.m.userData.glow || 0, flash = Math.min(1, k) < 0.12 ? k / 0.12 : Math.max(0, 1 - (k - 0.12) / 0.88);
          f.m.material.emissive.copy(f.m.material.color); f.m.material.emissiveIntensity = base + flash * 0.85 * f.power;
          for (const g of f.m.userData.flash || []) { g.visible = flash > 0.01; g.material.opacity = flash * (g.isSprite ? 0.75 : 0.5) * f.power; }
        }
        if (k >= 1) {
          if (f.kind === 'pulse') unflash(f.m);
          else { scene.remove(f.m); f.m.material.dispose(); }
          fx.splice(i, 1);
        }
      }
    }
    // the camera frames the tiers in play: as close as their width and depth allow, drifting towards whoever is hopping
    const cam = { pos: new T.Vector3(), look: new T.Vector3(), ready: false, az: 0, azWant: 0 };
    const TAN = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    // the camera sits close in and follows the action: whoever is hopping, else your own piece
    const ZOOM = 0.6;
    // #838: drag turns the board round and tilts it, a pinch or the wheel zooms; a fresh reveal starts from the
    // automatic view again
    const user = { az: 0, pitch: 0, zoom: 1 };
    let dragged = false;
    {
      const cv = renderer.domElement, ptrs = new Map();
      let moved = 0, d0 = 0;
      const pinch = () => { const [a, b] = [...ptrs.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
      cv.style.touchAction = 'none';
      cv.addEventListener('pointerdown', (e) => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; dragged = false; d0 = pinch(); });
      cv.addEventListener('pointermove', (e) => {
        const p = ptrs.get(e.pointerId); if (!p) return;
        const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
        moved += Math.abs(dx) + Math.abs(dy);
        if (moved < 10 && ptrs.size < 2) return;
        dragged = true;
        if (ptrs.size >= 2) { const d = pinch(); if (d0 && d) user.zoom = Math.max(0.45, Math.min(1.8, user.zoom * d0 / d)); d0 = d; }
        else { user.az -= dx * 0.008; user.pitch = Math.max(-0.5, Math.min(0.5, user.pitch + dy * 0.004)); }
      });
      const up = (e) => { ptrs.delete(e.pointerId); d0 = pinch(); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('wheel', (e) => { e.preventDefault(); user.zoom = Math.max(0.45, Math.min(1.8, user.zoom * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
    }
    function aim(dt) {
      const R = ring().outer + 0.7, narrow = camera.aspect < 0.95;
      const pitch = T.MathUtils.degToRad(narrow ? 60 : camera.aspect > 1.6 ? 46 : 50);
      let mx = 0, mz = 0, n = 0;
      for (const p of pawns.values()) if (p.seg || p.path.length) { mx += p.g.position.x; mz += p.g.position.z; n++; }
      const mine = pawns.get(S?.me?.id);
      if (anim.win && !n) n = -1;  // the finale: the trophy in the middle
      if (!n && mine) { mx = mine.g.position.x; mz = mine.g.position.z; n = 1; }
      _v1.set(n ? mx / n : 0, 0, n ? mz / n : 0);
      // swing round the board so the piece in focus is in the front, with the trophy and the other rings behind it
      const far = _v1.length();
      if (far > 1.5) cam.azWant = Math.atan2(_v1.x, _v1.z);
      _v1.multiplyScalar(0.5);  // aim between the piece and the middle: the piece sits low, the board rises behind
      _v2.set(_v1.x, anim.win ? tierY(N + 1) + 0.9 : 0.8, _v1.z);
      const dW = R / (TAN * camera.aspect) + R * Math.cos(pitch) * 0.35;
      const dH = (R * Math.sin(pitch) + 2.4 * Math.cos(pitch)) / TAN * 1.06;
      if (!cam.ready || !dt) cam.az = cam.azWant;
      else { let d = cam.azWant - cam.az; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.az += d * (1 - Math.exp(-dt * 1.6)); }
      const dist = Math.max(dW, dH) * ZOOM * (anim.win ? 0.72 : 1) * user.zoom, a = cam.az + user.az + Math.sin(sway * 0.3) * 0.06;
      const pt = Math.max(0.35, Math.min(1.45, pitch + user.pitch));
      _v3.set(_v2.x + Math.sin(a) * Math.cos(pt) * dist, _v2.y + Math.sin(pt) * dist, _v2.z + Math.cos(a) * Math.cos(pt) * dist);
      if (!cam.ready || !dt) { cam.pos.copy(_v3); cam.look.copy(_v2); cam.ready = true; }
      else { const e = 1 - Math.exp(-dt * 1.8); cam.pos.lerp(_v3, e); cam.look.lerp(_v2, e); }
      camera.position.copy(cam.pos); camera.lookAt(cam.look);
    }
    function frame(now) {
      if (!shown || !host.isConnected) { raf = 0; return; }
      const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016); last = now; frames++;
      sway += dt;
      const w = host.clientWidth || 300, h = host.clientHeight || 300;
      if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) {
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      }
      step(dt);
      for (const sg of signs) sg.position.y = sg.userData.baseY + Math.sin(now / 600 + sg.position.x) * 0.06;
      if (hl && now > hl.until) { hl = null; for (const p of pawns.values()) { p.tag.material.opacity = 1; p.tag.scale.set(1.45, 0.54, 1); p.tag.renderOrder = 5; } }
      ambient(dt, now / 1000);
      finaleTick(dt);
      aim(dt);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    let built = '';
    return {
      prepare(r) {
        const key = JSON.stringify([r.layouts, r.special_spaces]);
        if (key !== built) { build(r.layouts, r.special_spaces); built = key; }
        update(r);
        renderer.setSize(host.clientWidth || 300, host.clientHeight || 300, false);
      },
      // #1588: the shader compile is a frame hitch, so it runs when the reveal opens, not during the sketch
      warm() { renderer.compile?.(scene, camera); },
      show(r) {
        const key = JSON.stringify([r.layouts, r.special_spaces]);
        if (key !== built) { build(r.layouts, r.special_spaces); built = key; }
        startDelay = shown ? 0 : 0.45;   // a beat to take the board in before anyone moves
        update(r);
        if (!shown) { shown = true; last = 0; cam.ready = false; user.az = 0; user.pitch = 0; user.zoom = 1; raf ||= requestAnimationFrame(frame); }
      },
      wasDrag() { const d = dragged; dragged = false; return d; },
      // #839: a tap on a pawn (or its name) lifts its tag above the others for a few seconds
      tapPawn(cx, cy) {
        const r = renderer.domElement.getBoundingClientRect();
        if (!r.width) return false;
        ray3.setFromCamera({ x: ((cx - r.left) / r.width) * 2 - 1, y: -((cy - r.top) / r.height) * 2 + 1 }, camera);
        const hit = ray3.intersectObjects([...pawns.values()].map((p) => p.g), true)[0];
        if (!hit) return false;
        const id = [...pawns.entries()].find(([, p]) => { let o = hit.object; while (o) { if (o === p.g) return true; o = o.parent; } return false; })?.[0];
        if (id == null) return false;
        hl = { id, until: performance.now() + 3000 };
        for (const [pid, p] of pawns) { const on = pid === id; p.tag.material.opacity = on ? 1 : 0.3; p.tag.scale.set(on ? 1.9 : 1.45, on ? 0.7 : 0.54, 1); p.tag.renderOrder = on ? 9 : 5; }
        ctx.sfx?.('tick');
        return true;
      },
      view: () => ({ ...user }),
      highlighted: () => hl?.id ?? null,
      orders: () => orderSprites.length,
      signs: () => signs.length,
      hide() {
        shown = false;
        for (const [id, p] of pawns) { p.path = []; p.seg = null; p.wait = 0; p.g.rotation.y = 0; p.g.scale.setScalar(p.size || UNIT); if (p.at) p.g.position.copy(spotFor(id, ...p.at)); showCount(p); }
        for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; if (f.kind === 'gem') { f.p.pending = 0; showGems(f.p); } if (f.kind !== 'pulse') { scene.remove(f.m); f.m.material.dispose(); } else unflash(f.m); fx.splice(i, 1); }
      },
      advance(secs) { for (let t = 0; t < secs; t += 0.05) { step(0.05); finaleTick(0.05); sway += 0.05; aim(0.05); } },
      winning: () => anim.win && { id: anim.win.id, t: anim.win.t },
      where: (id) => { const p = pawns.get(id); return p && [p.g.position.x, p.g.position.z, ...(p.at || [])]; },
      at: (level, pos) => { const v = at(level, pos); return [v.x, v.z]; },
      moving: () => [...pawns.values()].filter((p) => p.seg || p.path.length).length,
      counting: (id) => { const p = pawns.get(id); return p && p.count.visible ? p.shownCount : 0; },
      sockets: (level) => gates.find((g) => g.level === level)?.sockets.map((s) => s.material.color.getHex() !== SOCKET),
      banners: () => fx.filter((f) => f.kind === 'banner').length,
      flashing: () => fx.filter((f) => f.kind === 'pulse').map((f) => Object.keys(tiles).find((k) => tiles[k] === f.m)),
      span: () => [...span],
      frames: () => frames,
      dispose() {
        shown = false; cancelAnimationFrame(raf);
        for (const sp of orderSprites) sp.material.dispose();
        for (const k in bannerTex) { bannerTex[k].dispose?.(); delete bannerTex[k]; }
        for (const f of fx) if (f.kind !== 'pulse') f.m.material.dispose();
        scene.traverse((m) => { if (m.material && !disposables.includes(m.material)) m.material.dispose?.(); });
        disposables.forEach((x) => x.dispose?.());
        st.dispose(); renderer.dispose(); renderer.domElement.remove();
      },
    };
  }

  function turnText(s) {
    const d = s.doodle;
    if (s.phase !== 'playing') return null;
    return d.stage === 'reveal' ? `🎨 It was ${d.answer}!` : `✏️ Picture ${d.board_race ? d.round : `${d.round}/${d.rounds}`} — ${d.category || '???'}`;
  }
  const myMove = (s) => s.doodle.stage === 'draw' && !s.doodle.solvers.some(([pid]) => pid === s.me.id) && !s.me.spectator;

  // the room's big callouts sit at the bottom edge in a board race, clear of the picture and the 3D board
  // (#480) callouts sit on the top of the paper, clear of the letter blanks and the guess box under it
  function calloutPlacement() {
    const r = host?.querySelector('.dd-paper')?.getBoundingClientRect();
    if (!r?.width) return '';
    const root = document.documentElement.style;
    root.setProperty('--callout-x', `${Math.round(r.left + r.width / 2)}px`);
    root.setProperty('--callout-y', `${Math.round(r.top + Math.min(r.height * 0.24, 150))}px`);
    root.setProperty('--callout-w', `${Math.round(r.width * 0.94)}px`);
    return 'paper';
  }
  return { mount, render, fast, unmount, turnText, myMove, calloutPlacement, ownSounds: true, overDelay: 3200, board3d: () => board3d };  // wrong guesses stay quiet; a rival's solve has its own sound
})();
