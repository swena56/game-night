// Doodle Dash: strokes arrive from the server as they start; each new stroke animates over its time slot.
UI.doodle = (() => {
  let hintSeen = { round: 0, hint: '' };
  let focusRound = 0;
  let boardKey = '';
  let S, ctx, svg, drawnRound = 0, drawnCount = 0, receivedAt = 0, tickTimer = 0, penFrame = 0, seenSolved = '', lastTick = 0;
  const NS = 'http://www.w3.org/2000/svg';
  const MARKERS = ['#2b2140', '#1d4ed8', '#b91c1c', '#047857', '#7c3aed', '#c2410c'];
  const $ = (id) => document.getElementById(id);

  function mount(main, side) {
    drawnRound = 0; drawnCount = 0; seenSolved = ''; focusRound = 0; boardKey = ''; stageSeen = null; upUntil = 0;
    main.innerHTML = `<div class="dd">
      <div id="ddCards" class="dd-cards" hidden></div>
      <div class="dd-head"><span id="ddCat" class="dd-cat"></span><span id="ddRound" class="dd-round"></span><span id="ddRibbon" class="dd-ribbon" hidden></span></div>
      <div class="dd-paper"><svg id="ddSvg" viewBox="-4 -4 108 108"></svg><span id="ddChip" class="dd-chip" hidden></span><span id="ddPrize" class="dd-prize" hidden></span><div id="ddAnswer" class="dd-answer" hidden></div><div id="ddWait" class="dd-wait" hidden>🖍️ Get ready…</div><div id="dd3d" class="dd-3d" hidden></div></div>
      <div class="dd-dock">
        <div class="dd-clock"><small id="ddLeft"></small><div class="dd-bar"><span id="ddBar"></span></div></div>
        <div id="ddHint" class="dd-hint"></div>
        <button id="ddChime" class="dd-chime" type="button" hidden>🔔 Buzz in</button>
      </div>
      <form id="ddForm" class="row dd-form" autocomplete="off">
        <input id="ddGuess" maxlength="40" placeholder="What is it?" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
        <button class="primary" id="ddSend">Guess</button>
      </form>
      <div class="dd-under"><span id="ddTries" class="dd-tries"></span><span id="ddStatus" class="dd-status"></span></div><div id="ddHelp" class="dd-help" hidden></div></div>`;
    side.innerHTML = '<div id="ddBoardPanel" class="panel" hidden><h3>🗺️ Level board</h3><p class="hint left">Markers show the last picture each player guessed.</p><div id="ddBoard" class="dd-board"></div></div><div id="ddSolversPanel" class="panel"><h3>This picture</h3><div id="ddSolvers"></div></div><div id="ddGalleryPanel" class="panel dd-gallery-panel" hidden><h3>🖼️ Round gallery</h3><div id="ddGallery"></div></div>';
    svg = $('ddSvg');
    $('dd3d').onclick = () => { board3dGone = S?.doodle?.round || 0; if (S) scene3d(S.doodle); };  // tap: back to the picture
    $('ddForm').onsubmit = (e) => {
      e.preventDefault();
      if ($('ddSend').disabled) return;
      const text = $('ddGuess').value.trim();
      if (!text) return;
      $('ddGuess').value = '';
      ctx.quiet(ctx.act('guess', { text }));
    };
    $('ddChime').onclick = () => {
      if ($('ddChime').disabled) return;
      ctx.quiet(ctx.act('chime', {}));
      $('ddGuess').focus();
    };
    host = main;
    document.addEventListener('keydown', keyChime, true);
    addEventListener('resize', fit);
    visualViewport?.addEventListener('resize', fit);
    tickTimer = setInterval(tick, 200);
    penFrame = requestAnimationFrame(drawPen);
  }

  // 🔔 in Chime in first, almost any key rings the chime — a letter also starts your answer in the guess box
  const NOT_CHIME = new Set(['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock', 'Fn', 'ContextMenu',
    'PageUp', 'PageDown', 'Home', 'End', 'Insert', 'PrintScreen', 'Pause', 'AudioVolumeUp', 'AudioVolumeDown', 'AudioVolumeMute', 'Dead', 'Unidentified']);
  function keyChime(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || NOT_CHIME.has(e.key) || /^F\d+$/.test(e.key)) return;
    const btn = $('ddChime'), guess = $('ddGuess');
    if (!btn || btn.hidden || btn.disabled || S?.doodle?.mode !== 'chime') return;
    const t = e.target;
    if (t !== guess && t?.matches?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;  // chat and the like
    if (['modal', 'chatPanel', 'prefsPanel', 'gameMenu'].some((id) => { const el = document.getElementById(id); return el && !el.hidden; })) return;
    if (t === guess && e.key === 'Enter' && guess.value.trim()) return;  // a typed answer sends (and chimes) as it is
    btn.click();
    if (t === guess && e.key.length === 1) return;  // the letter goes into the box on its own
    e.preventDefault();
    if (e.key.length === 1 && e.key !== ' ' && !guess.disabled) { guess.value += e.key; guess.setSelectionRange?.(guess.value.length, guess.value.length); }
  }

  // the biggest square the column and the screen height allow, with the bar, hint and guess box still in view
  let host = null, fitKey = '', fitSize = 0, fitTall = 0;
  // On a big screen whose game column is wider than it is tall, the controls move into a column beside the paper and
  // the paper takes the whole height; otherwise they sit under it.
  const SIDE_W = 330, SIDE_GAP = 18;
  function fit() {
    const dd = host?.querySelector('.dd'), paper = dd?.querySelector('.dd-paper');
    if (!paper?.isConnected) return;
    const typing = document.activeElement === $('ddGuess') && matchMedia('(pointer: coarse)').matches;
    const width = dd.clientWidth, view = innerHeight;
    const ddTop = dd.getBoundingClientRect().top + scrollY;
    const wide = dd.classList.contains('wide');
    // the controls' own height (head, bar, meter, hint, chime, guess box, status), the same in either layout
    let controls = 0;
    for (const el of dd.children) if (el !== paper && !el.hidden) { const cs = getComputedStyle(el); controls += el.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); }
    const key = `${width}:${view}:${Math.round(ddTop)}:${Math.round(controls / 8)}`;
    if (key === fitKey) return;
    fitKey = key;
    const stacked = Math.min(width, view - ddTop - controls - 16);
    const beside = width >= 760 ? Math.min(width - SIDE_W - SIDE_GAP, view - ddTop - 16) : 0;
    const useWide = !dd.classList.contains('race') && beside > stacked + 60 && view - ddTop - 16 >= controls;  // the side column must fit its controls
    // stacked, the paper takes the column's whole width and as much height as is free (the drawing stays centred)
    let size = Math.floor(useWide ? Math.max(240, beside) : width);
    const tall = Math.floor(useWide ? size : Math.max(240, Math.min(width, view - ddTop - controls - 16)));
    if (typing && tall < fitTall) return;  // an on-screen keyboard shouldn't shrink the picture mid-guess
    if (useWide !== wide) dd.classList.toggle('wide', useWide);
    else if (Math.abs(size - fitSize) < 2 && Math.abs(tall - fitTall) < 2) return;
    fitSize = size; fitTall = tall;
    dd.style.setProperty('--dd-size', `${size}px`);
    dd.style.setProperty('--dd-h', `${tall}px`);
    dd.style.setProperty('--dd-side', `${SIDE_W}px`);
  }

  function unmount() {
    removeEventListener('resize', fit); visualViewport?.removeEventListener('resize', fit);
    document.removeEventListener('keydown', keyChime, true);
    host = null; fitKey = ''; fitSize = 0; fitTall = 0;
    clearInterval(tickTimer); cancelAnimationFrame(penFrame); race = null;
    clearTimeout(board3dTimer); board3dTimer = 0; board3dRound = 0; board3dLoading = false; board3dFailed = false; board3dGone = 0;
    board3d?.dispose(); board3d = null;
  }

  // after a board-race picture is finished, the paper turns into the 3D board for the rest of the reveal
  let board3d = null, board3dTimer = 0, board3dRound = 0, board3dFailed = false, board3dLoading = false, board3dGone = 0;
  // while the board is up, the answer sits in a ribbon above the paper instead of on it
  function on3d(up) {
    host?.querySelector('.dd')?.classList.toggle('on3d', up);
    $('ddRibbon').hidden = !up;
  }
  function scene3d(d) {
    const box = $('dd3d');
    if (!box) return;
    // only when someone moved, and not once you've tapped it away
    const want = !!d.board_race && d.stage === 'reveal' && S.phase === 'playing' && d.solvers.length > 0 && board3dGone !== d.round;
    if (d.board_race && !board3d && !board3dFailed && !board3dLoading && d.stage === 'draw') {
      // get three.js and the board ready while the first picture draws, so the reveal shows it straight away
      board3dLoading = true;
      setTimeout(() => window.GL3?.load().then(() => {
        if (!board3d && box.isConnected && S?.doodle?.board_race) { board3d = makeBoard3D(box); board3d?.prepare(S.doodle.board_race); }
        if (!board3d) board3dFailed = true;
      }).catch(() => { board3dFailed = true; }), 1500);
    }
    if (!want) {
      clearTimeout(board3dTimer); board3dTimer = 0;
      if (!box.hidden) { box.hidden = true; box.classList.remove('in'); board3d?.hide(); }
      on3d(false);
      return;
    }
    if (!box.hidden) { board3d?.show(d.board_race); return; }
    if (board3dTimer || board3dRound === d.round || board3dFailed) return;
    board3dRound = d.round;
    board3dTimer = setTimeout(async () => {
      board3dTimer = 0;
      try { await window.GL3?.load(); } catch { board3dFailed = true; return; }
      const now = S?.doodle;
      if (!now?.board_race || now.stage !== 'reveal' || !box.isConnected) return;
      board3d ||= window.THREE ? makeBoard3D(box) : null;
      if (!board3d) { board3dFailed = true; return; }
      box.hidden = false;
      requestAnimationFrame(() => box.classList.add('in'));
      on3d(true);
      board3d.show(now.board_race);
    }, 1300);  // first a moment on the finished drawing and its answer
  }

  function drawPen() {
    if (!svg?.isConnected) return;
    let tip = svg.querySelector('.dd-pen-tip');
    if (!tip) { tip = document.createElementNS(NS, 'circle'); tip.setAttribute('class', 'dd-pen-tip'); tip.setAttribute('r', '1.5'); svg.append(tip); }
    const path = [...svg.querySelectorAll('.dd-ink')].at(-1);
    const visible = path && S?.doodle?.stage === 'draw' && S.doodle.drawn < 1 && !S.paused;
    tip.style.display = visible ? '' : 'none';
    if (visible) {
      const length = path.getTotalLength(), animation = path.getAnimations().at(-1);
      const fraction = animation ? Math.min(1, Math.max(0, (animation.currentTime || 0) / 100)) : 1;
      const offset = parseFloat(getComputedStyle(path).strokeDashoffset) || 0;
      const p = path.getPointAtLength(length * (animation ? 1 - offset : fraction));
      tip.setAttribute('cx', p.x); tip.setAttribute('cy', p.y); svg.append(tip);
    }
    penFrame = requestAnimationFrame(drawPen);
  }

  // progress bar and lockout countdown move smoothly between server updates
  function tick() {
    if (!S?.doodle || !$('ddBar')) return;
    fit();  // cheap when nothing moved; catches layout shifts between updates
    const d = S.doodle, wall = S.paused ? 0 : (performance.now() - receivedAt) / 1000;
    const since = d.chime ? 0 : wall;  // the picture waits while someone who chimed in answers
    const drawn = d.stage === 'draw' ? d.drawn + Math.max(0, since - (d.ready_in || 0)) / d.secs : 1;
    const last = drawn >= 1 && d.stage === 'draw';  // finished drawing: the bar becomes the last-chance timer
    const width = last ? (d.left - since) / d.grace : drawn;
    $('ddBar').style.width = `${Math.max(0, Math.min(1, width)) * 100}%`;
    $('ddBar').parentElement.classList.toggle('last', last);
    // hurry: the last five seconds tick
    const secsLeft = last ? d.left - since : Infinity;
    if (secsLeft < 5 && secsLeft > 0 && Math.ceil(secsLeft) !== lastTick && !S.doodle.solvers.some(([pid]) => pid === S.me.id) && S.phase === 'playing') {
      lastTick = Math.ceil(secsLeft); ctx.sfx('tickfast');
    }
    const me = S.doodle.solvers.some(([pid]) => pid === S.me.id);
    const tries = d.tries_left ?? 2, out = tries <= 0 && !me;
    const chimer = d.chime && d.chime.pid, mine = chimer === S.me.id, chimeLeft = d.chime ? Math.max(0, d.chime.left - wall) : 0;
    const live = S.phase === 'playing' && !S.paused && d.stage === 'draw' && !S.me.spectator && !me && !out && ctx.act;
    const ready = since >= (d.ready_in || 0);
    // Players can prepare a guess during a rival's chime, but cannot send it yet.
    $('ddGuess').disabled = !live;
    $('ddSend').disabled = !live || !ready || (!!chimer && !mine);
    const chime = $('ddChime');
    chime.hidden = d.mode !== 'chime' || d.stage !== 'draw' || me || S.me.spectator;
    chime.disabled = !live || !ready || !!chimer;
    chime.classList.toggle('held', !!chimer);
    chime.classList.toggle('mine', mine);
    chime.style.setProperty('--left', d.chime ? Math.max(0, Math.min(1, chimeLeft / (d.chime.secs || 7))) : 1);
    chime.textContent = mine ? `🔔 Your answer — ${Math.ceil(chimeLeft)}s` : chimer ? `🔔 ${ctx.player(chimer)?.name ?? 'Someone'} — ${Math.ceil(chimeLeft)}s`
      : matchMedia('(hover: hover) and (pointer: fine)').matches ? '🔔 Buzz in · Space' : '🔔 Buzz in';
    // with a buzzer the guess box waits until someone buzzes in (or you've started typing)
    const form = $('ddForm'), showForm = d.mode !== 'chime' || !!chimer || me || out || !!$('ddGuess').value || d.stage !== 'draw';
    if (form.hidden === showForm) {
      form.hidden = !showForm;
      if (showForm && mine && matchMedia('(hover: hover) and (pointer: fine)').matches) $('ddGuess').focus();
    }
    const secs = d.stage === 'draw' ? Math.max(0, Math.ceil(d.left - since)) : 0;
    $('ddLeft').textContent = d.stage !== 'draw' ? 'Next picture soon' : !ready ? 'Get ready…' : `${secs}s remaining`;
    if (d.stage !== 'draw' || me || out) $('ddGuess').value = '';
    $('ddStatus').textContent = me ? `✅ You got it: ${(d.answer || '').toUpperCase()}`
      : mine ? `⌨️ Type it! ${Math.ceil(chimeLeft)}s`
      : chimer ? `🔔 ${ctx.player(chimer)?.name ?? 'Someone'} is answering… ${Math.ceil(chimeLeft)}s`
      : out ? '🚫 Out of guesses — wait for the next picture'
      : tries < (d.max_tries ?? 2) && d.stage === 'draw' ? '❌ Not it — one more guess' : '';
    const dots = $('ddTries');
    dots.hidden = d.stage !== 'draw' || me || S.me.spectator;
    dots.title = `${tries} of ${d.max_tries ?? 2} guesses left`;
    dots.textContent = '●'.repeat(Math.max(0, tries)) + '○'.repeat(Math.max(0, (d.max_tries ?? 2) - tries));
  }

  function addStroke(dPath, animSecs, delay) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', dPath);
    p.setAttribute('pathLength', '1');
    p.setAttribute('class', 'dd-ink');
    if (animSecs > 0) {
      p.style.strokeDasharray = '1';
      p.style.animation = `dddraw ${animSecs}s linear ${-delay}s both`;
    }
    svg.append(p);
  }

  function renderBoard(d) {
    const panel = $('ddBoardPanel'), board = $('ddBoard');
    const key = JSON.stringify([d.board, d.board_race, d.round, d.rounds]);
    if (key === boardKey) return;
    if (!d.board_race) { panel.querySelector('p').hidden = false; board.classList.remove('dd-board-race'); }
    boardKey = key;
    panel.hidden = !d.board && !d.board_race;
    panel.querySelector('h3').textContent = d.board_race ? 'Board race' : '🗺️ Level board';
    if (d.board_race) { renderRace(d); return; }
    race = null;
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

  // 🎲 the board race, just colors: each level is a 2 × 8 grid of colored spaces (the second row runs back, so
  // space 9 sits under space 8); pawns are dots in the player's color, and players at the start wait by the label.
  let race = null;  // { key, at: Map(pid -> 'level:pos') }
  function renderRace(d) {
    const r = d.board_race, board = $('ddBoard'), N = r.layouts.length;
    const panel = $('ddBoardPanel');
    panel.querySelector('p').hidden = true;
    board.classList.add('dd-board-race');
    const mine = r.players.find((q) => q.id === S.me.id);
    const at = new Map(r.players.map((q) => [q.id, `${q.level}:${q.position}`]));
    const moved = (q) => race?.at.has(q.id) && race.at.get(q.id) !== at.get(q.id);
    const pawn = (q) => {
      const player = ctx.player(q.id);
      const dot = ctx.el('span', `dd-dot${q.id === S.me.id ? ' me' : ''}${moved(q) && motionOK() ? ' hop' : ''}`);
      dot.style.background = player?.color || '#777';
      dot.title = `${q.id === S.me.id ? 'You' : player?.name || 'Player'}: level ${q.level}, ${q.position ? `space ${q.position}` : 'start'}`;
      return dot;
    };
    board.innerHTML = '';
    for (let level = 1; level <= N; level++) {
      const here = r.players.filter((q) => q.level === level);
      const lv = ctx.el('div', `dd-lv${mine?.level === level ? ' mine' : ''}${!here.length && mine?.level !== level ? ' dim' : ''}`);
      lv.dataset.level = level;
      const label = ctx.el('div', 'dd-lv-label', `Level ${level}`);
      here.filter((q) => !q.position).forEach((q) => label.append(pawn(q)));
      const grid = ctx.el('div', 'dd-lv-grid');
      r.layouts[level - 1].forEach((color, i) => {
        const pos = i + 1, tile = ctx.el('span', `dd-tile color-${color}`);
        tile.style.gridRow = pos <= 8 ? 1 : 2;
        tile.style.gridColumn = pos <= 8 ? pos : 17 - pos;
        tile.dataset.at = `${level}:${pos}`;
        tile.title = COLOR_NAMES[color];
        if (mine?.level === level && mine.position === pos) tile.classList.add('here', ...(prizeOf(r).prize != null ? ['prize'] : []));
        here.filter((q) => q.position === pos).forEach((q) => tile.append(pawn(q)));
        grid.append(tile);
      });
      lv.append(label, grid);
      board.append(lv);
    }
    board.append(ctx.el('p', 'dd-race-note', 'Collect all 4 colors to advance.'),
      ctx.el('p', 'dd-race-goal', N > 1 ? '🏆 Reach the final gate to win' : '🏆 Collect all 4 colors to win'));
    race = { at };
  }

  // 🎨 what getting this drawing is worth to me: the color of the space I stand on, if I don't hold it yet
  const COLOR_NAMES = ['Green', 'Orange', 'Blue', 'Purple'];
  function prizeOf(r) {
    const mine = r?.players.find((q) => q.id === S.me.id);
    if (!mine) return { mine: null, on: null, prize: null };
    const on = mine.position ? r.layouts[mine.level - 1][mine.position - 1] : null;
    return { mine, on, prize: on != null && !(mine.colors & (1 << on)) ? on : null };
  }
  function renderPrize(d) {
    const box = $('ddPrize'), paper = box.parentElement, r = d.board_race;
    const { mine, on, prize } = prizeOf(r);
    box.hidden = !mine || d.stage !== 'draw';
    paper.classList.toggle('prize', !box.hidden && prize != null);
    paper.style.setProperty('--prize', prize != null ? `var(--c${prize})` : '');
    if (box.hidden) return;
    box.className = `dd-prize${prize != null ? ` color-${prize}` : ' none'}`;
    box.innerHTML = '';
    if (prize != null) box.append(ctx.el('small', '', 'Get it to win'), ctx.el('i'), ctx.el('b', '', COLOR_NAMES[prize]));
    else box.append(ctx.el('small', '', on == null ? 'At start: get it to step onto the colors'
      : mine.colors === 15 ? 'Gate open: get it to move on' : `${COLOR_NAMES[on]} already yours: get it to move on`));
  }

  // 🧗 board stages: your own level's help (a line under the guess box), and a word on the paper when it changes
  let stageSeen = null, upUntil = 0;  // { round, mine }; a new level's word stays up a few seconds
  function renderStage(d, myRace) {
    const st = d.board_race?.stage, help = $('ddHelp'), wait = $('ddWait');
    help.hidden = !st;
    if (!st) { wait.textContent = '🖍️ Get ready…'; return; }
    help.textContent = `Level ${myRace?.level ?? 1} · ${st.name}: ${st.note}`;
    help.dataset.stage = st.mine;
    const up = stageSeen && stageSeen.mine !== st.mine && d.round !== stageSeen.round;
    if (d.stage === 'draw' && (!stageSeen || stageSeen.round !== d.round)) {
      wait.classList.toggle('up', !!up);
      wait.innerHTML = '';
      if (up) { wait.append(ctx.el('b', '', `Level ${myRace?.level ?? ''} · ${st.name}`), ctx.el('small', '', st.note)); upUntil = performance.now() + 3500; }
      else { wait.textContent = '🖍️ Get ready…'; upUntil = 0; }
      stageSeen = { round: d.round, mine: st.mine };
    } else if (!stageSeen) stageSeen = { round: d.round, mine: st.mine };
    if (d.stage === 'draw' && performance.now() < upUntil) wait.hidden = false;
  }

  // the players across the top in a board race: name, points and which of the four colors they hold
  function renderCards(d) {
    const box = $('ddCards'), r = d.board_race;
    box.hidden = !r;
    if (!r) return;
    const key = JSON.stringify([r.players, S.me.id, d.stage]);
    const { prize } = prizeOf(r);
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.innerHTML = '';
    for (const q of r.players) {
      const player = ctx.player(q.id), me = q.id === S.me.id;
      const moved = d.stage === 'reveal' && d.solvers.some(([pid]) => pid === q.id);
      const card = ctx.el('div', `dd-pcard${me ? ' me' : ''}${moved ? ' moved' : ''}`);
      card.style.setProperty('--pc', player?.color || '#777');
      const who = ctx.el('span', 'dd-pcard-who');
      who.append(ctx.el('b', '', me ? 'You' : (player?.name || 'Player').replace(/^🤖\s*/, '')),
        ctx.el('small', '', `${q.score ?? 0} point${q.score === 1 ? '' : 's'}`));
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

  function renderGallery(gallery) {
    const panel = $('ddGalleryPanel'), box = $('ddGallery');
    panel.hidden = !gallery?.length;
    if (!gallery?.length) return;
    box.innerHTML = '';
    gallery.forEach((round) => {
      const card = ctx.el('article', 'dd-gallery-card');
      card.append(ctx.el('h4', '', `Picture ${round.round}: ${round.answer}${round.scene ? ` (${round.scene})` : ''}`), ctx.el('p', 'dd-gallery-category', round.category));
      const image = document.createElementNS(NS, 'svg');
      image.setAttribute('viewBox', '-4 -4 108 108'); image.setAttribute('class', 'dd-gallery-art');
      for (const d of round.strokes) {
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', d); path.setAttribute('class', 'dd-ink');
        path.style.stroke = MARKERS[round.round % MARKERS.length];
        image.append(path);
      }
      card.append(image);
      const accepted = round.guesses.filter((g) => g.accepted);
      const aliases = round.aliases?.length ? ` Accepted: ${round.aliases.join(', ')}.` : '';
      card.append(ctx.el('p', 'dd-gallery-answer', `Answer: ${round.answer}.${aliases}`));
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
      b.append(ctx.el('b', '', m[1].replace(/^🤖\s*/, '')), ` ${m[2]}?`);
      b.style.left = `${10 + ((e.id * 37) % 60)}%`;
      b.style.animationDelay = `${k * 0.25}s`;
      paper.append(b);
      setTimeout(() => b.remove(), 2600 + k * 250);
    });
  }

  function render(s, c) {
    S = s; ctx = c;
    bubbles(); receivedAt = performance.now();
    const d = S.doodle;
    if (d.round !== drawnRound || d.strokes.length < drawnCount) {
      // a fresh sheet, with a marker of its own colour (and a slightly wobbly, inky line)
      svg.innerHTML = '<defs><filter id="ddMarker" filterUnits="userSpaceOnUse" x="-8" y="-8" width="116" height="116"><feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale=".75"/></filter></defs>';
      svg.style.setProperty('--ink', MARKERS[d.round % MARKERS.length]);
      if (d.round !== drawnRound) $('ddGuess').value = '';
      drawnRound = d.round; drawnCount = 0;
    }
    if (d.partial_ink) {
      const paths = svg.querySelectorAll('.dd-ink');
      d.strokes.forEach((shape, i) => {
        let path = paths[i];
        if (!path) { addStroke(shape, 0, 0); return; }
        if (path.getAttribute('d') === shape) return;
        const offset = parseFloat(getComputedStyle(path).strokeDashoffset) || 0;
        const before = path.getTotalLength() * (1 - Math.max(0, Math.min(1, offset)));
        path.getAnimations().forEach((animation) => animation.cancel());
        path.setAttribute('d', shape);
        const after = path.getTotalLength();
        if (after > before && !S.paused) {
          path.style.strokeDasharray = '1';
          path.animate([{strokeDashoffset: Math.max(0, 1 - before / after)}, {strokeDashoffset: 0}], {duration: 100, fill: 'forwards'});
        }
      });
    } else if (d.stage === 'draw') {
      // Compatibility with a server that still sends whole strokes.
      for (let i = drawnCount; i < d.strokes.length; i++) {
        const newest = i === d.strokes.length - 1;
        addStroke(d.strokes[i], newest && d.age < d.per ? d.per : 0, Math.min(d.age, d.per));
      }
    } else {
      // A reveal can complete an existing partial stroke as well as add missing ones.
      const paths = svg.querySelectorAll('.dd-ink');
      d.strokes.forEach((shape, i) => {
        if (paths[i]) { paths[i].getAnimations().forEach((a) => a.cancel()); paths[i].style.strokeDasharray = ''; paths[i].setAttribute('d', shape); }
        else addStroke(shape, 0, 0);
      });
    }
    svg.querySelectorAll('.dd-ink').forEach((path) => {
      path.style.animationPlayState = S.phase === 'playing' && !S.paused ? 'running' : 'paused';
      // resume only what a pause stopped: play() on a finished animation replays it, making done lines pulse
      path.getAnimations().forEach((animation) => {
        if (S.phase === 'playing' && !S.paused) { if (animation.playState === 'paused') animation.play(); }
        else if (animation.playState === 'running') animation.pause();
      });
    });
    drawnCount = d.strokes.length;
    // 🟢 warm-up help: faint dots where the lines still to come will start
    let dots = svg.querySelector('#ddDots');
    if (!dots) { dots = document.createElementNS(NS, 'g'); dots.id = 'ddDots'; svg.append(dots); }
    const dotKey = JSON.stringify(d.dots || []);
    if (dots.dataset.key !== dotKey) {
      dots.dataset.key = dotKey;
      dots.innerHTML = '';
      for (const [x, y] of d.dots || []) {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 2); c.setAttribute('class', 'dd-dot-hint');
        dots.append(c);
      }
    }
    svg.append(dots);  // stays above the ink

    const myRace = d.board_race?.players.find((q) => q.id === S.me.id);
    $('ddCat').textContent = d.board_race ? '' : `🏷️ ${d.category}`;
    $('ddChip').hidden = !d.board_race;
    $('ddChip').textContent = d.category ? `🏷️ ${d.category}` : '🏷️ ???';
    $('ddChip').classList.toggle('mystery', !d.category);
    $('ddRound').textContent = d.board_race ? `${myRace ? `Level ${myRace.level} · ` : ''}Picture ${d.round}` : `${d.level ? `Level ${d.level} · ` : ''}${d.round} / ${d.rounds}`;
    host?.querySelector('.dd')?.classList.toggle('race', !!d.board_race);
    $('ddSolversPanel').hidden = !!d.board_race;
    renderCards(d);
    renderPrize(d);
    const hint = $('ddHint'); hint.innerHTML = '';
    const shownLetters = hintSeen.round === d.round ? hintSeen.hint : '';
    [...d.hint].forEach((ch, i) => hint.append(ctx.el('span', (ch === ' ' ? 'gap' : ch === '_' ? 'blank' : 'letter') + (ch !== '_' && ch !== ' ' && shownLetters[i] === '_' && d.stage === 'draw' ? ' late' : ''), ch === '_' ? '' : ch)));
    if (d.stage === 'draw' && shownLetters && [...d.hint].some((ch, i) => ch !== '_' && shownLetters[i] === '_')) ctx.sfx('pop');
    hintSeen = { round: d.round, hint: d.hint };
    hint.classList.toggle('reveal', d.stage === 'reveal');
    const ans = $('ddAnswer');
    ans.hidden = d.stage !== 'reveal';
    $('ddWait').hidden = !(d.stage === 'draw' && !d.strokes.length);
    renderStage(d, myRace);
    // the reveal card: what it was, its category, and who got it (first)
    ans.innerHTML = '';
    if (d.stage === 'reveal') {
      const first = d.solvers[0] && ctx.player(d.solvers[0][0]);
      const mineAt = d.solvers.findIndex(([pid]) => pid === S.me.id);
      ans.append(ctx.el('small', 'dd-card-cat', `🏷️ ${d.category}`), ctx.el('b', 'dd-card-word', d.answer.toUpperCase()),
        ...(d.scene ? [ctx.el('small', 'dd-card-scene', d.scene)] : []),
        ctx.el('span', 'dd-card-who', !first ? '🙈 Nobody got it'
          : `⚡ ${first.id === S.me.id ? 'You' : first.name} got it first (+${d.solvers[0][1]})`
            + (d.solvers.length > 1 ? ` · ${d.solvers.length} got it` : '')
            + (mineAt > 0 ? ` · you were #${mineAt + 1}` : '')));
      const rib = $('ddRibbon'); rib.innerHTML = '';
      const mover = first && d.board_race?.players.find((q) => q.id === first.id);
      rib.append(ctx.el('b', '', d.answer.toUpperCase()), ctx.el('span', '', !first ? '🙈 nobody got it'
        : `⚡ ${first.id === S.me.id ? 'You' : first.name}${mover?.last ? ` +${mover.last} step${mover.last === 1 ? '' : 's'}` : ''}`));
      const st = ctx.el('div', 'dd-stand'); ans.append(st);
      standingsCard(st, d.standings, { title: d.board_race ? `Points after picture ${d.round}` : `After picture ${d.round} of ${d.rounds}` });
    }

    // someone getting it pops up over the picture with a ding (a big one when it's me)
    const solvedKey = `${d.round}:${d.solvers.length}`;
    if (seenSolved && solvedKey !== seenSolved && d.solvers.length && seenSolved.split(':')[0] === String(d.round)) {
      const [pid, pts] = d.solvers.at(-1), p = ctx.player(pid);
      if (pid === S.me.id) { ctx.sfx('good'); Kit.callout(`✅ +${pts}`, 'good', { ms: 1100 }); if (d.solvers.length === 1) ctx.confetti(); }
      else { ctx.sfx('tag'); Kit.flyText(svg, `${p?.name ?? '?'} got it!`, 'info'); }
    }
    seenSolved = solvedKey;
    const box = $('ddSolvers'); box.innerHTML = '';
    if (!d.solvers.length) box.append(ctx.el('p', 'hint left', d.stage === 'draw' ? 'Nobody has it yet…' : 'Nobody got it.'));
    for (const [pid, pts] of d.solvers) {
      const p = ctx.player(pid);
      const row = ctx.el('div', 'seat-row');
      const dot = ctx.el('span', 'mini-disc'); dot.style.background = p?.color ?? '#888';
      row.append(dot, `${p?.name ?? '?'} +${pts}`);
      box.append(row);
    }
    box.append(ctx.el('p', 'hint left', d.mode === 'chime' ? '🔔 First to chime in answers; only the first right answer counts.'
      : d.mode === 'race' ? '⚡ First correct guess takes the picture.' : '🙌 Everyone can score; the first gets +2.'));
    renderGallery(d.gallery);
    renderBoard(d);
    scene3d(d);
    tick();
    fit();
    // Focus once per picture on keyboard devices without interrupting another control.
    if (d.stage === 'draw' && S.phase === 'playing' && !$('ddGuess').disabled && focusRound !== d.round) {
      focusRound = d.round;
      if (matchMedia('(hover: hover) and (pointer: fine)').matches &&
          (document.activeElement === document.body || document.activeElement === $('ddGuess'))) $('ddGuess').focus();
    }
  }

  // 🎲 the 3D board: shown over the paper once a board-race picture is finished. Stepped tiers (level 1 in front,
  // the last level high at the back) of rounded color tiles on a sheet of notebook paper, a dashed marker path, and
  // pawns that hop space by space from where the last look left them. The camera frames the tiers in play.
  const TILE_HEX = [0x4fb873, 0xf28a4b, 0x56a6e6, 0xb88be6];
  function makeBoard3D(host) {
    const T = window.THREE;
    const renderer = window.GL3?.renderer({ alpha: false });
    if (!renderer) return null;
    const scene = new T.Scene();
    const disposables = [];
    const keep = (x) => (disposables.push(x), x);
    const tex = (draw, w = 128, h = 128) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = keep(new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding;
      return t;
    };
    // a dusk sky behind, warm near the table
    scene.background = tex((g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#2b1f4a'); grad.addColorStop(0.55, '#4a2f63'); grad.addColorStop(1, '#8a4f6e');
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
    }, 4, 256);
    const st = GL3.stage(renderer, scene, { hemi: [0xfff4e0, 0x4f3f6a, 0.8], key: { pos: [-7, 20, 11], area: 14, i: 0.9 }, exposure: 'none', env: false });
    const rim = new T.DirectionalLight(0xffb27a, 0.35); rim.position.set(6, 9, -14); scene.add(rim);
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
    const SP = 2.05, ROWZ = 1.15;
    let N = 3;
    const tierY = (l) => (l - 1) * 1.15, tierZ = (l) => (N - 1) * 2.5 - (l - 1) * 5.0 - 0.1;
    const at = (level, pos) => {  // pos 0 start, 1..16 spaces, 17 gate
      const col = pos <= 8 ? pos : 17 - pos, row = pos <= 8 ? -1 : 1;
      return new T.Vector3(-8.2 + col * SP, tierY(level) + 0.32, tierZ(level) + row * ROWZ);
    };
    // rounded, bevelled tiles: one shared shape, extruded upwards
    const rounded = (s, r) => {
      const sh = new T.Shape(), h = s / 2;
      sh.moveTo(-h + r, -h); sh.lineTo(h - r, -h); sh.quadraticCurveTo(h, -h, h, -h + r); sh.lineTo(h, h - r); sh.quadraticCurveTo(h, h, h - r, h);
      sh.lineTo(-h + r, h); sh.quadraticCurveTo(-h, h, -h, h - r); sh.lineTo(-h, -h + r); sh.quadraticCurveTo(-h, -h, -h + r, -h);
      return sh;
    };
    const tileGeo = keep(new T.ExtrudeGeometry(rounded(1.62, 0.34), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.08, bevelSegments: 2, curveSegments: 6 }));
    tileGeo.rotateX(-Math.PI / 2); tileGeo.translate(0, -0.1, 0);
    const checkMat = keep(new T.MeshBasicMaterial({ map: tex((g, w, h) => {
      g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.lineCap = g.lineJoin = 'round';
      g.beginPath(); g.moveTo(w * 0.24, h * 0.52); g.lineTo(w * 0.43, h * 0.72); g.lineTo(w * 0.78, h * 0.3); g.stroke();
    }), transparent: true, depthWrite: false }));
    const checkGeo = keep(new T.PlaneGeometry(1.1, 1.1));
    const tileMats = TILE_HEX.map((c) => std(c, { roughness: 0.42 }));
    const tiles = {};  // `${level}:${pos}` -> mesh
    const wood = std(0xc99659, { roughness: 0.8 }), woodDark = std(0x8a5a3c, { roughness: 0.85 });
    const gates = [];
    const tileMat = {};  // `${level}:${pos}` -> its own material, so spaces you already hold can grey out
    const GREY = new T.Color(0xb9ada0), SOCKET = 0xe9dfcf;
    // the dashed marker path through the space centres, start to gate (one instanced mesh for every level)
    const dashGeo = keep(new T.BoxGeometry(0.3, 0.03, 0.09)), dashMat = keep(new T.MeshBasicMaterial({ color: 0x2b2140, transparent: true, opacity: 0.5 }));
    function path(levels) {
      const bits = [];
      for (let l = 1; l <= levels; l++) for (let pos = 0; pos < 17; pos++) {
        const a = at(l, pos), b = at(l, pos + 1), len = a.distanceTo(b), n = Math.max(1, Math.round(len / 0.5));
        for (let k = 0; k < n; k++) bits.push([a.clone().lerp(b, (k + 0.5) / n), Math.atan2(b.z - a.z, b.x - a.x)]);
      }
      const mesh = new T.InstancedMesh(dashGeo, dashMat, bits.length), m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1);
      bits.forEach(([v, ang], i) => { v.y += 0.01; q.setFromAxisAngle(up, -ang); m.compose(v, q, one); mesh.setMatrixAt(i, m); });
      scene.add(mesh);
    }
    function build(layouts) {
      N = layouts.length;
      // the table: a sheet of notebook paper on a dark desk
      const paper = new T.Mesh(keep(new T.PlaneGeometry(26, 20)), keep(new T.MeshStandardMaterial({ roughness: 0.95, map: tex((g, w, h) => {
        g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#a9c4e6'; g.lineWidth = 2; for (let y = 40; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        g.strokeStyle = '#ef9aa8'; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, h); g.stroke();
      }, 512, 400) })));
      paper.rotation.x = -Math.PI / 2; paper.rotation.z = 0.035; paper.position.set(0.3, -0.53, -0.4); paper.receiveShadow = true; scene.add(paper);
      const floor = new T.Mesh(keep(new T.CircleGeometry(40, 48)), std(0x2e2140, { roughness: 1 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.56; floor.receiveShadow = true; scene.add(floor);
      for (let l = 1; l <= N; l++) {
        const y = tierY(l), z = tierZ(l), h = y + 0.7;
        const slab = new T.Mesh(keep(new T.BoxGeometry(20.6, h, 4.7)), wood);
        slab.position.set(0.3, y + 0.17 - h / 2, z); slab.receiveShadow = true; slab.castShadow = true; scene.add(slab);
        const lip = new T.Mesh(keep(new T.BoxGeometry(20.8, 0.12, 4.9)), woodDark);
        lip.position.set(0.3, y + 0.2, z); lip.receiveShadow = true; scene.add(lip);
        const label = new T.Sprite(keep(new T.SpriteMaterial({ map: tex((g, w, hh) => {
          g.fillStyle = '#6b4b7a'; g.beginPath(); g.roundRect(8, 8, w - 16, hh - 16, 40); g.fill();
          g.font = '900 76px "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6'; g.fillText(`LEVEL ${l}`, w / 2, hh / 2 + 6);
        }, 512, 128) })));
        label.scale.set(3.2, 0.8, 1); label.position.set(9.6, y + 1.35, z - 1.6); scene.add(label);
        // start, the sixteen spaces and the gate
        const go = new T.Mesh(tileGeo, std(0xfffdf6)); go.position.copy(at(l, 0)); go.position.y -= 0.17; go.castShadow = go.receiveShadow = true; scene.add(go);
        const goWord = new T.Mesh(keep(new T.PlaneGeometry(1.5, 0.55)), keep(new T.MeshBasicMaterial({ map: wordTex('GO', '#a4471a', 256, 96, 80), transparent: true })));
        goWord.rotation.x = -Math.PI / 2; goWord.position.copy(at(l, 0)); goWord.position.y += 0.02; scene.add(goWord);
        layouts[l - 1].forEach((color, i) => {
          const mat = keep(tileMats[color].clone());
          const m = new T.Mesh(tileGeo, mat);
          m.position.copy(at(l, i + 1)); m.position.y -= 0.17; m.castShadow = m.receiveShadow = true;
          const check = new T.Mesh(checkGeo, checkMat); check.rotation.x = -Math.PI / 2; check.position.y = 0.19; check.visible = false; m.add(check);
          scene.add(m); tiles[`${l}:${i + 1}`] = m; tileMat[`${l}:${i + 1}`] = { mat, check, color, base: mat.color.clone() };
        });
        const gp = at(l, 17), gate = new T.Group();
        const last = l === N;
        const arch = new T.Mesh(keep(new T.TorusGeometry(0.75, 0.16, 10, 24, Math.PI)), std(last ? 0xf0b429 : 0x9a7ab0, { metalness: last ? 0.5 : 0.05, roughness: 0.4 }));
        arch.position.y = 0.55; arch.castShadow = true;
        for (const s of [-1, 1]) { const post = new T.Mesh(keep(new T.CylinderGeometry(0.16, 0.18, 0.6, 10)), arch.material); post.position.set(s * 0.75, 0.25, 0); post.castShadow = true; gate.add(post); }
        // four sockets round the arch: they fill with the colors you hold, so the gate shows what you still need
        const sockets = [0, 1, 2, 3].map((i) => {
          const a = Math.PI * (0.82 - i * 0.213), s = new T.Mesh(keep(new T.SphereGeometry(0.19, 14, 10)), std(SOCKET, { roughness: 0.3, metalness: 0.2 }));
          s.position.set(Math.cos(a) * 0.75, 0.55 + Math.sin(a) * 0.75, 0.12); gate.add(s); return s;
        });
        const sign = new T.Sprite(keep(new T.SpriteMaterial({ map: emojiTex(last ? '🏆' : '🔒') })));
        sign.scale.set(0.8, 0.8, 1); sign.position.y = 1.75;
        gate.add(arch, sign); gate.position.copy(gp); gate.position.y -= 0.2; gate.scale.setScalar(1.25);
        scene.add(gate); gates.push({ gate, sign, arch, sockets, level: l, last });
      }
      path(N);
      // your space wears a gold ring
      hereRing = new T.Mesh(keep(new T.TorusGeometry(1.05, 0.09, 8, 40)), std(0xffd166, { emissive: 0x8a5a00, metalness: 0.4, roughness: 0.3 }));
      hereRing.rotation.x = Math.PI / 2; hereRing.visible = false; scene.add(hereRing);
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
      const name = me ? 'YOU' : (player?.name || '?').replace(/^🤖\s*/, '').slice(0, 6);
      const tag = new T.Sprite(keep(new T.SpriteMaterial({ map: pillTex(name, player?.color || '#777', '#fff'), depthTest: false })));
      tag.scale.set(1.45, 0.54, 1); tag.position.y = 2.15; tag.renderOrder = 5; g.add(tag);
      const count = new T.Sprite(keep(new T.SpriteMaterial({ map: countTex(1), depthTest: false })));
      count.scale.set(0.85, 0.51, 1); count.position.y = 2.85; count.visible = false; count.renderOrder = 6; g.add(count);
      if (me) { const ring = new T.Mesh(ringGeo, std(0xffd166, { emissive: 0x7a5200, metalness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; g.add(ring); }
      const gems = TILE_HEX.map((_, i) => { const m = new T.Mesh(gemGeo, gemMats[i]); m.visible = false; m.castShadow = true; g.add(m); return m; });
      scene.add(g);
      p = { g, gems, tag, count, shownCount: 0, at: null, colors: 0, path: [], t: 0, seg: null, size: 1, rest: null, spin: Math.random() * 6 };
      pawns.set(q.id, p);
      return p;
    }
    // hops still to go (the jump onto a new level's start isn't one)
    const hopsLeft = (p) => p.path.filter((h) => !h.big).length + (p.seg && !p.seg.h.big ? 1 : 0);
    function showCount(p) {
      const n = hopsLeft(p);
      p.count.visible = n > 0;
      if (n > 0 && n !== p.shownCount) { p.count.material.map = countTex(n); p.count.material.needsUpdate = true; p.shownCount = n; }
    }
    // effects: landing puffs, color pops, level-up confetti and banners
    const fx = [];
    const puffGeo = keep(new T.RingGeometry(0.3, 0.45, 24)), bitGeo = keep(new T.BoxGeometry(0.12, 0.12, 0.03));
    function puff(pos, color = 0xffffff) {
      const m = new T.Mesh(puffGeo, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, side: T.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.copy(pos); m.position.y = pos.y - 0.28; scene.add(m);
      fx.push({ m, life: 0.45, age: 0, kind: 'puff' });
    }
    function confetti(pos) {
      burst(pos, 46, TILE_HEX);
    }
    function sparkle(pos, color) { burst(pos, 14, [TILE_HEX[color], 0xffffff], 0.5); }
    function burst(pos, count, colors, power = 1) {
      for (let i = 0; i < count; i++) {
        const m = new T.Mesh(bitGeo, new T.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, side: T.DoubleSide }));
        m.position.copy(pos).add(new T.Vector3(0, 1, 0));
        const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 3;
        scene.add(m);
        fx.push({ m, life: 1.6 * Math.max(0.6, power), age: 0, kind: 'bit', v: new T.Vector3(Math.cos(a) * s * 0.5 * power, (4 + Math.random() * 3) * power, Math.sin(a) * s * 0.5 * power), spin: new T.Vector3(Math.random() * 9, Math.random() * 9, 0) });
      }
    }
    const bannerTex = {};
    function banner(pos, text) {  // "LEVEL 2!" rises over the pawn that made it
      const m = new T.Sprite(new T.SpriteMaterial({ map: (bannerTex[text] ||= pillTex(text, '#f0a020', '#3c2a00', 384, 110, 70)), depthTest: false, transparent: true }));
      m.scale.set(3.2, 0.92, 1); m.renderOrder = 7; m.position.copy(pos).add(new T.Vector3(0, 3.4, 0)); scene.add(m);
      fx.push({ m, life: 2.2, age: 0, kind: 'banner', from: m.position.clone() });
    }
    function pulse(level, pos) {
      const tile = tiles[`${level}:${pos}`];
      if (tile) fx.push({ m: tile, life: 0.6, age: 0, kind: 'pulse' });
    }
    // route between two spots, through the gate when it lapped or went up a level
    function route(from, to) {
      const out = []; let [lv, pos] = from;
      for (let i = 0; i < 24 && (lv !== to[0] || pos !== to[1]); i++) {
        pos += 1;
        if (pos > 16) {
          out.push({ level: lv, pos: 17 });
          if (lv !== to[0]) { out.push({ level: to[0], pos: 0, big: true }); lv = to[0]; pos = 0; continue; }
          pos = 0;
        }
        out.push({ level: lv, pos });
      }
      return out;
    }
    let fanOf = new Map();  // id -> [dx, dz, size]
    function spotFor(id, level, pos) {
      const v = at(level, pos), k = fanOf.get(id);
      if (k) { v.x += k[0]; v.z += k[1]; }
      return v;
    }
    const sizeFor = (id) => fanOf.get(id)?.[2] ?? 1;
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
      const levels = r.players.map((q) => q.level);
      if (levels.length) span = [Math.min(...levels, ...pawnLevels()), Math.max(...levels, ...pawnLevels())];
      const mine = r.players.find((q) => q.id === S.me.id);
      // spaces in colors you already hold grey out with a ✓ on your level; your own space wears the gold ring
      for (const [key, t] of Object.entries(tileMat)) {
        const lv = +key.split(':')[0], held = mine && mine.level === lv && !!(mine.colors & (1 << t.color));
        t.mat.color.copy(t.base); if (held) t.mat.color.lerp(GREY, 0.6);
        t.check.visible = !!held;
      }
      if (hereRing) {
        hereRing.visible = !!mine;
        if (mine) { const v = at(mine.level, mine.position); hereRing.position.set(v.x, v.y - 0.02, v.z); }
      }
      for (const gt of gates) {
        const passed = mine && mine.level > gt.level, here = mine?.level === gt.level;
        gt.sockets.forEach((s, i) => {
          const has = passed || (here && !!(mine.colors & (1 << i)));
          s.material.color.set(has ? TILE_HEX[i] : SOCKET);
          s.material.emissive?.set(has ? TILE_HEX[i] : 0x000000); s.material.emissiveIntensity = has ? 0.35 : 0;
        });
        if (gt.last) continue;
        const open = passed || (here && mine.colors === 15);
        gt.sign.material.map = open ? unlockTex : lockTex;
        gt.arch.material.color.set(open ? 0xf0a020 : 0x9a7ab0);
      }
      const seen = new Set();
      for (const q of r.players) {
        seen.add(q.id);
        const p = pawnFor(q), now = [q.level, q.position];
        p.rest = spotFor(q.id, ...now); p.size = sizeFor(q.id);
        if (!p.at) { p.g.position.copy(p.rest); p.g.scale.setScalar(p.size); p.at = now; p.colors = q.colors; showGems(p); continue; }
        const fresh = q.colors & ~p.colors;  // collected on the space it stood on, before moving off
        if (fresh && p.at[0] === now[0]) { for (let i = 0; i < 4; i++) if (fresh & (1 << i)) gemRise(p, p.at, i, startDelay); }
        if (p.at[0] !== now[0] || p.at[1] !== now[1]) {
          p.path.push(...route(p.at, now)); p.wait = startDelay + (fresh ? 0.7 : 0);
        }
        p.at = now; p.colors = q.colors;
        showGems(p); showCount(p);
      }
      for (const [id, p] of pawns) if (!seen.has(id)) { scene.remove(p.g); pawns.delete(id); }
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
          const squash = s.t > 0.85 ? 1 - (s.t - 0.85) * 1.6 : 1 + Math.sin(Math.PI * s.t) * 0.12, z = s.final ? p.size : 1;
          p.g.scale.set((2 - squash) * z, squash * z, (2 - squash) * z);
          p.g.rotation.y += dt * (s.h.big ? 9 : 0);
          if (s.t >= 1) {
            p.g.scale.setScalar(s.final ? p.size : 1); p.g.rotation.y = 0;
            puff(p.g.position, s.final ? 0xffe39a : 0xffffff);
            ctx.sfx?.(s.final ? 'tap' : 'tick');
            if (s.h.pos === 17 || s.h.big) confetti(p.g.position);
            if (s.h.big) banner(p.g.position, `LEVEL ${s.h.level}!`);
            p.seg = null;
          }
        }
        showCount(p);
      }
      for (let i = fx.length - 1; i >= 0; i--) {
        const f = fx[i]; f.age += dt; const k = f.age / f.life;
        if (f.age < 0) continue;
        if (f.kind === 'puff') { f.m.scale.setScalar(1 + k * 2.2); f.m.material.opacity = 0.8 * (1 - k); }
        else if (f.kind === 'gem') {
          f.m.visible = true;
          const target = f.p.g.position.clone().add(new T.Vector3(0, 2.4 * f.p.g.scale.y, 0));
          const e = Math.min(1, k);
          f.m.position.lerpVectors(f.from, target, e * e); f.m.position.y += Math.sin(Math.PI * e) * 1.6;
          f.m.rotation.y += dt * 8; f.m.scale.setScalar(1.8 - 0.8 * e);
          if (k >= 1) { f.p.pending &= ~(1 << f.color); showGems(f.p); sparkle(f.m.position, f.color); }
        }
        else if (f.kind === 'banner') {
          const pop = Math.min(1, k * 6), e = 1 - (1 - pop) ** 3;
          f.m.position.copy(f.from); f.m.position.y += k * 1.2;
          f.m.scale.set(3.2 * e, 0.92 * e, 1); f.m.material.opacity = 1 - Math.max(0, k - 0.75) / 0.25;
        }
        else if (f.kind === 'bit') { f.v.y -= 9.8 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += f.spin.x * dt; f.m.rotation.y += f.spin.y * dt; f.m.material.opacity = 1 - Math.max(0, k - 0.6) / 0.4; }
        else if (f.kind === 'pulse') { const s = 1 + Math.sin(Math.min(1, k) * Math.PI) * 0.35; f.m.scale.set(s, 1 + (s - 1) * 2, s); }
        if (k >= 1) {
          if (f.kind === 'pulse') f.m.scale.set(1, 1, 1);
          else { scene.remove(f.m); f.m.material.dispose(); }
          fx.splice(i, 1);
        }
      }
    }
    // the camera frames the tiers in play: as close as their width and depth allow, drifting towards whoever is hopping
    const cam = { pos: new T.Vector3(), look: new T.Vector3(), ready: false };
    const TAN = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    function aim(dt) {
      const lo = Math.max(1, Math.min(span[0], N)), hi = Math.max(lo, Math.min(span[1], N)), k = hi - lo + 1;
      const pitch = T.MathUtils.degToRad(k === 1 ? 62 : k === 2 ? 57 : 53);
      const yc = (tierY(lo) + tierY(hi)) / 2, zc = (tierZ(lo) + tierZ(hi)) / 2;
      let mx = 0, n = 0;
      for (const p of pawns.values()) if (p.seg || p.path.length) { mx += p.g.position.x; n++; }
      const lean = n ? (mx / n) * 0.15 : 0;
      const halfW = 11.6, depth = 5 * k + 0.6, rise = tierY(hi) - tierY(lo) + 2.2;
      const dW = halfW / (TAN * camera.aspect) + depth / 2 * Math.cos(pitch);
      const dH = (depth * Math.sin(pitch) + rise * Math.cos(pitch)) / 2 / TAN * 1.06;
      const dist = Math.max(dW, dH), a = Math.sin(sway * 0.35) * 0.08;
      // a narrow view can't get closer than the board's width: it has room for every tier, so centre on them all
      const room = Math.min(1, Math.max(0, (dW / dH - 1) * 2)), yAll = tierY(N) / 2, zAll = (tierZ(1) + tierZ(N)) / 2;
      const look = new T.Vector3(0.3 + lean, yc + (yAll - yc) * room + 0.5, zc + (zAll - zc) * room + 0.2);
      const pos = new T.Vector3(look.x + Math.sin(a) * Math.cos(pitch) * dist, look.y + Math.sin(pitch) * dist, look.z + Math.cos(a) * Math.cos(pitch) * dist);
      if (!cam.ready || !dt) { cam.pos.copy(pos); cam.look.copy(look); cam.ready = true; }
      else { const e = 1 - Math.exp(-dt * 2.2); cam.pos.lerp(pos, e); cam.look.lerp(look, e); }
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
      aim(dt);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    let built = '';
    return {
      prepare(r) {
        const key = JSON.stringify(r.layouts);
        if (key !== built) { build(r.layouts); built = key; }
        update(r);
        renderer.setSize(host.clientWidth || 300, host.clientHeight || 300, false);
        renderer.compile?.(scene, camera);
      },
      show(r) {
        const key = JSON.stringify(r.layouts);
        if (key !== built) { build(r.layouts); built = key; }
        startDelay = shown ? 0 : 0.45;   // a beat to take the board in before anyone moves
        update(r);
        if (!shown) { shown = true; last = 0; cam.ready = false; raf ||= requestAnimationFrame(frame); }
      },
      hide() {
        shown = false;
        for (const [id, p] of pawns) { p.path = []; p.seg = null; p.wait = 0; p.g.rotation.y = 0; p.g.scale.setScalar(p.size || 1); if (p.at) p.g.position.copy(spotFor(id, ...p.at)); showCount(p); }
        for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; if (f.kind === 'gem') { f.p.pending = 0; showGems(f.p); } if (f.kind !== 'pulse') { scene.remove(f.m); f.m.material.dispose(); } else f.m.scale.set(1, 1, 1); fx.splice(i, 1); }
      },
      advance(secs) { for (let t = 0; t < secs; t += 0.05) { step(0.05); sway += 0.05; aim(0.05); } },
      where: (id) => { const p = pawns.get(id); return p && [p.g.position.x, p.g.position.z, ...(p.at || [])]; },
      at: (level, pos) => { const v = at(level, pos); return [v.x, v.z]; },
      moving: () => [...pawns.values()].filter((p) => p.seg || p.path.length).length,
      counting: (id) => { const p = pawns.get(id); return p && p.count.visible ? p.shownCount : 0; },
      sockets: (level) => gates.find((g) => g.level === level)?.sockets.map((s) => s.material.color.getHex() !== SOCKET),
      banners: () => fx.filter((f) => f.kind === 'banner').length,
      span: () => [...span],
      frames: () => frames,
      dispose() {
        shown = false; cancelAnimationFrame(raf);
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
    return d.stage === 'reveal' ? `🎨 It was ${d.answer}!` : `✏️ Picture ${d.board_race ? d.round : `${d.round}/${d.rounds}`} — ${d.category}`;
  }
  const myMove = (s) => s.doodle.stage === 'draw' && !s.doodle.solvers.some(([pid]) => pid === s.me.id) && !s.me.spectator;

  // the room's big callouts sit at the bottom edge in a board race, clear of the picture and the 3D board
  const calloutPlacement = (s) => (s?.doodle?.board_race ? 'edge' : '');
  return { mount, render, unmount, turnText, myMove, calloutPlacement, ownSounds: true, board3d: () => board3d };  // wrong guesses stay quiet; a rival's solve has its own sound
})();
