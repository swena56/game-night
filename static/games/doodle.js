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
    drawnRound = 0; drawnCount = 0; seenSolved = ''; focusRound = 0; boardKey = '';
    main.innerHTML = `<div class="dd">
      <div class="dd-head"><span id="ddCat" class="dd-cat"></span><span id="ddRound" class="dd-round"></span></div>
      <div class="dd-paper"><svg id="ddSvg" viewBox="-4 -4 108 108"></svg><div id="ddAnswer" class="dd-answer" hidden></div><div id="ddWait" class="dd-wait" hidden>🖍️ Get ready…</div><div id="dd3d" class="dd-3d" hidden></div></div>
      <div class="dd-bar"><span id="ddBar"></span></div>
      <div id="ddMove" class="dd-move" hidden></div>
      <div id="ddHint" class="dd-hint"></div>
      <button id="ddChime" class="dd-chime" type="button" hidden>🔔 Chime in!</button>
      <form id="ddForm" class="row dd-form" autocomplete="off">
        <input id="ddGuess" maxlength="40" placeholder="What is it?" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
        <button class="primary" id="ddSend">Guess</button>
      </form>
      <div class="dd-under"><span id="ddTries" class="dd-tries"></span><span id="ddStatus" class="dd-status"></span></div></div>`;
    side.innerHTML = '<div id="ddBoardPanel" class="panel" hidden><h3>🗺️ Level board</h3><p class="hint left">Markers show the last picture each player guessed.</p><div id="ddBoard" class="dd-board"></div></div><div class="panel"><h3>This picture</h3><div id="ddSolvers"></div></div><div id="ddGalleryPanel" class="panel dd-gallery-panel" hidden><h3>🖼️ Round gallery</h3><div id="ddGallery"></div></div>';
    svg = $('ddSvg');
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

  // under the 3D board: who holds which colors, and where everyone stands
  function hud3d(r) {
    const box = $('dd3d');
    box.dataset.levels = r.layouts.length;
    let hud = box.querySelector('.dd-3d-hud');
    if (!hud) { hud = ctx.el('div', 'dd-3d-hud'); box.append(hud); }
    const key = JSON.stringify(r.players);
    if (hud.dataset.key === key) return;
    hud.dataset.key = key;
    hud.innerHTML = '';
    for (const q of [...r.players].sort((a, b) => b.level - a.level || b.colors.toString(2).split('1').length - a.colors.toString(2).split('1').length || b.position - a.position)) {
      const player = ctx.player(q.id), count = [0, 1, 2, 3].filter((i) => q.colors & (1 << i)).length;
      const row = ctx.el('div', `dd-3d-row${q.id === S.me.id ? ' me' : ''}`);
      const dot = ctx.el('span', 'mini-disc'); dot.style.background = player?.color || '#777';
      const name = ctx.el('span', 'dd-3d-name', (player?.name || 'Player').replace(/^🤖\s*/, '🤖 '));
      const on = q.position ? r.layouts[q.level - 1][q.position - 1] : null;
      name.append(ctx.el('small', '', ` L${q.level} · ${on == null ? 'GO' : ICONS[on]}`));
      const set = ctx.el('span', 'dd-race-set');
      for (let i = 0; i < 4; i++) {
        const chip = ctx.el('span', `dd-race-chip color-${i}${q.colors & (1 << i) ? ' earned' : ''}${q.got === i ? ' fresh' : ''}`, ICONS[i]);
        chip.title = `${r.groups[i]}: ${q.colors & (1 << i) ? 'collected' : 'needed'}`;
        set.append(chip);
      }
      set.append(ctx.el('b', `dd-race-count${count === 4 ? ' full' : ''}`, count === 4 ? '🏁' : `${count}/4`));
      row.append(dot, name, set);
      hud.append(row);
    }
  }

  // 🎲 board race: what a right answer is worth right now (a die counting down 6 → 1) and the colors you still need
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  let moveKey = '';
  function moveMeter(d, since, me, out) {
    const box = $('ddMove');
    if (!box) return;
    const r = d.board_race;
    box.hidden = !r || d.stage !== 'draw' || S.me.spectator;
    if (box.hidden) { moveKey = ''; return; }
    const window = d.secs + d.grace, used = window - Math.max(0, d.left - since);
    const exact = Math.max(0, used) / window * 6;
    const steps = Math.max(1, Math.min(6, 6 - Math.floor(exact)));
    const mine = r.players.find((q) => q.id === S.me.id);
    const done = me || out;
    const standing = mine?.position ? r.layouts[mine.level - 1]?.[mine.position - 1] : null;
    const key = `${steps}:${done}:${mine?.colors}:${mine?.level}:${standing}`;
    if (key !== moveKey) {
      const was = +(moveKey.split(':')[0] || 0);
      moveKey = key;
      box.innerHTML = '';
      const die = ctx.el('span', `dd-die${was && steps < was ? ' drop' : ''}`);
      die.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 9; i++) die.append(ctx.el('i', PIPS[steps].includes(i) ? 'on' : ''));
      const words = ctx.el('span', 'dd-move-words');
      words.append(ctx.el('small', '', done ? (me ? 'You moved this picture' : 'Out of guesses') : 'Right answer now moves you'),
        ctx.el('b', '', done ? '✓' : `${steps} space${steps === 1 ? '' : 's'}`));
      const ladder = ctx.el('span', 'dd-move-ladder');
      for (let n = 6; n >= 1; n--) ladder.append(ctx.el('i', n === steps ? 'now' : n > steps ? 'gone' : '', String(n)));
      const need = ctx.el('span', 'dd-move-need');
      if (mine) {
        const missing = [0, 1, 2, 3].filter((i) => !(mine.colors & (1 << i)));
        need.append(ctx.el('small', '', missing.length ? `Level ${mine.level} — still need` : `Level ${mine.level} — all colors!`));
        const chips = ctx.el('span', 'dd-need-chips');
        if (missing.length) missing.forEach((i) => { const c = ctx.el('span', `dd-need color-${i}${i === standing ? ' this' : ''}`, ICONS[i]); c.title = r.groups[i] + (i === standing ? ' — you\'re on it: get this drawing to collect it' : ''); chips.append(c); });
        else chips.append(ctx.el('span', 'dd-need open', '🏁 gate open'));
        need.append(chips);
      }
      box.append(die, words, ladder, need);
      box.setAttribute('aria-label', done ? '' : `A right answer now moves you ${steps} spaces`);
    }
    box.style.setProperty('--slide', `${Math.min(1, exact - Math.floor(exact))}`);
    box.classList.toggle('done', !!done);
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
  let host = null, fitKey = '', fitSize = 0;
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
    const useWide = beside > stacked + 60 && view - ddTop - 16 >= controls;  // the side column must fit its controls
    let size = Math.floor(Math.max(240, useWide ? beside : stacked));
    if (typing && size < fitSize) return;  // an on-screen keyboard shouldn't shrink the picture mid-guess
    if (useWide !== wide) dd.classList.toggle('wide', useWide);
    else if (Math.abs(size - fitSize) < 2) return;
    fitSize = size;
    dd.style.setProperty('--dd-size', `${size}px`);
    dd.style.setProperty('--dd-side', `${SIDE_W}px`);
  }

  function unmount() {
    removeEventListener('resize', fit); visualViewport?.removeEventListener('resize', fit);
    document.removeEventListener('keydown', keyChime, true);
    host = null; fitKey = ''; fitSize = 0;
    clearInterval(tickTimer); cancelAnimationFrame(penFrame); race = null;
    clearTimeout(board3dTimer); board3dTimer = 0; board3dRound = 0; board3dLoading = false; board3dFailed = false;
    board3d?.dispose(); board3d = null;
  }

  // after a board-race picture is finished, the paper turns into the 3D board for the rest of the reveal
  let board3d = null, board3dTimer = 0, board3dRound = 0, board3dFailed = false, board3dLoading = false;
  function scene3d(d) {
    const box = $('dd3d');
    if (!box) return;
    const want = !!d.board_race && d.stage === 'reveal' && S.phase === 'playing';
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
      $('ddAnswer').classList.remove('compact');
      return;
    }
    if (!box.hidden) { board3d?.show(d.board_race); hud3d(d.board_race); return; }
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
      $('ddAnswer').classList.add('compact');
      board3d.show(now.board_race);
      hud3d(now.board_race);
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
    chime.textContent = mine ? `🔔 Your answer — ${Math.ceil(chimeLeft)}s` : chimer ? `🔔 ${ctx.player(chimer)?.name ?? 'Someone'} chimed in — ${Math.ceil(chimeLeft)}s`
      : matchMedia('(hover: hover) and (pointer: fine)').matches ? '🔔 Chime in! — press any key' : '🔔 Chime in!';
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
    moveMeter(d, since, me, out);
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
    if (!d.board_race) panel.querySelector('p').textContent = 'Markers show the last picture each player guessed.';
    boardKey = key;
    panel.hidden = !d.board && !d.board_race;
    panel.querySelector('h3').textContent = d.board_race ? '🎲 Board race' : '🗺️ Level board';
    if (d.board_race) { renderRace(d); return; }
    race = null;
    if (!d.board) return;
    board.classList.remove('dd-board-race');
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

  // 🎲 the board race: three winding tracks of colored spaces with a gate at the end of each.
  // Built once per game; the pawns are kept and hop space by space when they move.
  const ICONS = ['🌿', '🍎', '🧭', '🧸'];
  const COLS = 9, GAP = 40, X0 = 24, ROW = 58, LEVEL_H = 140;
  let race = null;  // { key, svg, pawns: Map(pid -> { g, at: [level, pos] }) }
  function spot(level, pos) {
    // pos 0 = start, 1..16 the spaces, 17 the gate; two rows that snake back
    const y0 = (level - 1) * LEVEL_H + 31;
    if (pos <= 8) return [X0 + pos * GAP, y0];
    return [X0 + (17 - pos) * GAP, y0 + ROW];
  }
  function svgEl(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    if (text != null) n.textContent = text;
    return n;
  }
  function buildRace(d, board) {
    const r = d.board_race, N = r.layouts.length, W = X0 + (COLS - 1) * GAP + 40, H = LEVEL_H * N - 6;
    const svgBoard = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dd-race-svg', role: 'img', 'aria-label': 'Board race: three levels of colored spaces' });
    for (let level = 1; level <= N; level++) {
      const y0 = (level - 1) * LEVEL_H;
      const grp = svgEl('g', { class: 'dd-level', 'data-level': level });
      grp.append(svgEl('rect', { x: 2, y: y0 + 2, width: W - 4, height: LEVEL_H - 12, rx: 16, class: 'dd-level-bg' }));
      // the road under the spaces, with a bend on the right
      const [ax, ay] = spot(level, 0), [bx] = spot(level, 8), [, cy] = spot(level, 9), [gx] = spot(level, 17);
      const road = `M${ax} ${ay} H${bx} a${ROW / 2} ${ROW / 2} 0 0 1 0 ${cy - ay} H${gx}`;
      grp.append(svgEl('path', { d: road, class: 'dd-road' }), svgEl('path', { d: road, class: 'dd-road-dash' }));
      grp.append(svgEl('text', { x: X0 + 4 * GAP, y: y0 + 31 + ROW / 2 + 5, class: 'dd-level-name' }, `Level ${level}`));
      const [sx, sy] = spot(level, 0);
      grp.append(svgEl('rect', { x: sx - 17, y: sy - 17, width: 34, height: 34, rx: 10, class: 'dd-space start' }),
        svgEl('text', { x: sx, y: sy + 4, class: 'dd-space-word' }, 'GO'));
      r.layouts[level - 1].forEach((color, i) => {
        const [x, y] = spot(level, i + 1);
        const tile = svgEl('g', { class: `dd-space-g color-${color}`, 'data-at': `${level}:${i + 1}` });
        tile.append(svgEl('rect', { x: x - 16, y: y - 16, width: 32, height: 32, rx: 9, class: 'dd-space' }),
          svgEl('text', { x, y: y + 5, class: 'dd-space-icon' }, ICONS[color]));
        tile.append(svgEl('title', {}, `Level ${level}, space ${i + 1}: ${r.groups[color]}`));
        grp.append(tile);
      });
      const [tx, ty] = spot(level, 17);
      const gate = svgEl('g', { class: 'dd-gate', 'data-level': level });
      gate.append(svgEl('path', { d: `M${tx - 16} ${ty + 17} V${ty - 6} a16 16 0 0 1 32 0 V${ty + 17} Z`, class: 'dd-gate-arch' }),
        svgEl('text', { x: tx, y: ty + 7, class: 'dd-gate-icon' }, level === N ? '🏆' : '🔒'),
        svgEl('title', {}, level === N ? 'Finish: through this gate with all four colors to win' : `Gate to level ${level + 1}: needs all four colors`));
      grp.append(gate);
      svgBoard.append(grp);
    }
    svgBoard.append(svgEl('g', { class: 'dd-pawns' }));
    const top = ctx.el('div', 'dd-race-top');
    const pill = ctx.el('span', 'dd-race-pill'); pill.id = 'ddRacePill';
    top.append(pill);
    const players = ctx.el('div', 'dd-race-players'); players.id = 'ddRacePlayers';
    board.innerHTML = '';
    board.classList.add('dd-board-race');
    board.append(top, svgBoard, players);
    race = { key: JSON.stringify(r.layouts), svg: svgBoard, pawns: new Map() };
  }
  function renderRace(d) {
    const r = d.board_race, board = $('ddBoard');
    $('ddBoardPanel').querySelector('p').textContent = 'Answer fast to move up to 6 spaces. To collect a color, stand on it and get the drawing. With all four, pass the gate.';
    if (!race || race.key !== JSON.stringify(r.layouts) || !race.svg.isConnected) buildRace(d, board);
    const pill = $('ddRacePill');
    const me0 = r.players.find((q) => q.id === S.me.id);
    const on = me0?.position ? r.layouts[me0.level - 1][me0.position - 1] : null;
    const has = on != null && !!(me0.colors & (1 << on));
    pill.className = `dd-race-pill${on != null ? ` color-${on}` : ''}${on != null && !has ? ' collect' : ''}`;
    pill.textContent = !me0 ? '🎨 Stand on a color and get the drawing to collect it'
      : on == null ? '📍 You\'re at GO — answer to move onto a color'
      : has ? `📍 On ${ICONS[on]} ${r.groups[on]} — already collected ✓`
      : `📍 On ${ICONS[on]} ${r.groups[on]} — get this drawing to collect it!`;
    const mine = r.players.find((q) => q.id === S.me.id);
    race.svg.querySelectorAll('.dd-level').forEach((grp) => {
      const level = +grp.dataset.level;
      grp.classList.toggle('mine', mine?.level === level);
      grp.classList.toggle('empty', !r.players.some((q) => q.level === level));
      grp.querySelector('.dd-gate-icon').textContent = level === r.layouts.length ? '🏆' : (mine?.level === level && mine.colors === 15 ? '🏁' : '🔒');
      grp.querySelector('.dd-gate').classList.toggle('open', mine?.level === level && mine.colors === 15);
      grp.querySelectorAll('.dd-space-g').forEach((tile) => {
        const color = +tile.getAttribute('class').match(/color-(\d)/)[1];
        tile.classList.toggle('have', mine?.level === level && !!(mine.colors & (1 << color)));
        tile.classList.toggle('here', mine?.level === level && tile.dataset.at === `${level}:${mine.position}`);
      });
    });
    // pawns: share a space by fanning out; hop along the track when they move
    const layer = race.svg.querySelector('.dd-pawns'), seen = new Set();
    const groups = {};
    r.players.forEach((q) => { (groups[`${q.level}:${q.position}`] ||= []).push(q.id); });
    r.players.forEach((q) => {
      seen.add(q.id);
      const player = ctx.player(q.id);
      let pawn = race.pawns.get(q.id);
      if (!pawn) {
        const g = svgEl('g', { class: `dd-pawn${q.id === S.me.id ? ' me' : ''}` });
        g.append(svgEl('ellipse', { cx: 0, cy: 11, rx: 9, ry: 3, class: 'dd-pawn-shadow' }),
          svgEl('circle', { r: 9.5, cy: 0, fill: player?.color || '#777', class: 'dd-pawn-body' }),
          svgEl('text', { y: 4, class: 'dd-pawn-letter' }, (player?.name || '?').replace(/^🤖\s*/, '').slice(0, 1).toUpperCase()),
          svgEl('title', {}, ''));
        layer.append(g);
        pawn = { g, at: null };
        race.pawns.set(q.id, pawn);
      }
      pawn.g.querySelector('title').textContent = `${player?.name || 'Player'}: level ${q.level}, ${q.position ? `space ${q.position}` : 'start'}`;
      const mates = groups[`${q.level}:${q.position}`], k = mates.indexOf(q.id), n = mates.length;
      const fan = n > 1 ? [(k % 3 - (Math.min(n, 3) - 1) / 2) * 13, k >= 3 ? 10 : -4] : [0, -2];
      const place = (level, pos, f = [0, -2]) => { const [x, y] = spot(level, pos); return `translate(${x + f[0]}px, ${y + f[1]}px)`; };
      const target = place(q.level, q.position, fan);
      const was = pawn.at, now = [q.level, q.position];
      if (was && (was[0] !== now[0] || was[1] !== now[1]) && q.position) {
        const tile = race.svg.querySelector(`[data-at="${q.level}:${q.position}"]`);
        if (tile) { tile.classList.remove('land'); void tile.getBBox(); setTimeout(() => tile.classList.add('land'), 220 * Math.min(8, Math.abs(q.last || 1))); }
      }
      if (was && (was[0] !== now[0] || was[1] !== now[1]) && motionOK()) {
        // the route it took: forward space by space, through the gate (to start, or up a level)
        const frames = [];
        let [lv, pos] = was;
        for (let i = 0; i < 8 && (lv !== now[0] || pos !== now[1]); i++) {
          pos += 1;
          if (pos > 16) { frames.push(place(lv, 17)); if (lv !== now[0]) { lv = now[0]; } pos = 0; }
          frames.push(place(lv, pos));
        }
        frames[frames.length - 1] = target;
        const from = pawn.g.style.transform || place(...was);
        pawn.g.animate([from, ...frames].map((transform, i, all) => ({ transform, offset: i / (all.length - 1) })),
          { duration: 220 * frames.length, easing: 'ease-in-out' });
        if (q.last) {
          const [x, y] = spot(q.level, q.position);
          const pop = svgEl('text', { x, y: y - 16, class: 'dd-pawn-pop' }, `+${q.last}`);
          layer.append(pop); setTimeout(() => pop.remove(), 1600);
        }
      }
      pawn.g.style.transform = target;
      pawn.at = now;
    });
    for (const [pid, pawn] of race.pawns) if (!seen.has(pid)) { pawn.g.remove(); race.pawns.delete(pid); }
    if (mine) layer.append(race.pawns.get(mine.id).g);  // my pawn on top
    // who has which colors
    const list = $('ddRacePlayers'); list.innerHTML = '';
    for (const q of [...r.players].sort((a, b) => b.level - a.level || b.position - a.position)) {
      const player = ctx.player(q.id);
      const row = ctx.el('div', `dd-race-player${q.id === S.me.id ? ' me' : ''}`);
      const dot = ctx.el('span', 'mini-disc'); dot.style.background = player?.color || '#777';
      const name = ctx.el('span', 'dd-race-name', `${player?.name || 'Player'}`);
      name.append(ctx.el('small', '', ` L${q.level} · ${q.position ? `space ${q.position}` : 'start'}`));
      row.append(dot, name);
      const set = ctx.el('span', 'dd-race-set');
      r.groups.forEach((group, i) => {
        const have = q.colors & (1 << i);
        const chip = ctx.el('span', `dd-race-chip color-${i}${have ? ' earned' : ''}`, ICONS[i]);
        chip.title = `${group}: ${have ? 'collected ✓' : 'still needed'}`;
        chip.setAttribute('aria-label', chip.title);
        set.append(chip);
      });
      const count = [0, 1, 2, 3].filter((i) => q.colors & (1 << i)).length;
      set.append(ctx.el('b', `dd-race-count${count === 4 ? ' full' : ''}`, count === 4 ? '🏁' : `${count}/4`));
      row.append(set);
      list.append(row);
    }
  }

  function renderGallery(gallery) {
    const panel = $('ddGalleryPanel'), box = $('ddGallery');
    panel.hidden = !gallery?.length;
    if (!gallery?.length) return;
    box.innerHTML = '';
    gallery.forEach((round) => {
      const card = ctx.el('article', 'dd-gallery-card');
      card.append(ctx.el('h4', '', `Picture ${round.round}: ${round.answer}`), ctx.el('p', 'dd-gallery-category', round.category));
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

    $('ddCat').textContent = `🏷️ ${d.category}`;
    $('ddRound').textContent = d.board_race ? `Picture ${d.round} · Board race` : `${d.level ? `Level ${d.level} · ` : ''}${d.round} / ${d.rounds}`;
    const hint = $('ddHint'); hint.innerHTML = '';
    const shownLetters = hintSeen.round === d.round ? hintSeen.hint : '';
    [...d.hint].forEach((ch, i) => hint.append(ctx.el('span', (ch === ' ' ? 'gap' : ch === '_' ? 'blank' : 'letter') + (ch !== '_' && ch !== ' ' && shownLetters[i] === '_' && d.stage === 'draw' ? ' late' : ''), ch === '_' ? '' : ch)));
    if (d.stage === 'draw' && shownLetters && [...d.hint].some((ch, i) => ch !== '_' && shownLetters[i] === '_')) ctx.sfx('pop');
    hintSeen = { round: d.round, hint: d.hint };
    hint.classList.toggle('reveal', d.stage === 'reveal');
    const ans = $('ddAnswer');
    ans.hidden = d.stage !== 'reveal';
    $('ddWait').hidden = !(d.stage === 'draw' && !d.strokes.length);
    // the reveal card: what it was, its category, and who got it (first)
    ans.innerHTML = '';
    if (d.stage === 'reveal') {
      const first = d.solvers[0] && ctx.player(d.solvers[0][0]);
      const mineAt = d.solvers.findIndex(([pid]) => pid === S.me.id);
      ans.append(ctx.el('small', 'dd-card-cat', `🏷️ ${d.category}`), ctx.el('b', 'dd-card-word', d.answer.toUpperCase()),
        ctx.el('span', 'dd-card-who', !first ? '🙈 Nobody got it'
          : `⚡ ${first.id === S.me.id ? 'You' : first.name} got it first (+${d.solvers[0][1]})`
            + (d.solvers.length > 1 ? ` · ${d.solvers.length} got it` : '')
            + (mineAt > 0 ? ` · you were #${mineAt + 1}` : '')));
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

  // 🎲 the 3D board: shown over the paper once a board-race picture is finished. Three stepped tiers (level 1 in
  // front, level 3 high at the back), and pawns that hop space by space from where the last look left them.
  const TILE_HEX = [0x4fb873, 0xf28a4b, 0x56a6e6, 0xb88be6];
  function makeBoard3D(host) {
    const T = window.THREE;
    const renderer = window.GL3?.renderer({ alpha: false });
    if (!renderer) return null;
    const scene = new T.Scene();
    scene.background = new T.Color(0x2a1d3d);
    const st = GL3.stage(renderer, scene, { hemi: [0xfff1dc, 0x4a3a60, 0.75], key: { pos: [-7, 20, 11], area: 14, i: 0.85 }, exposure: 'none', env: false });
    const camera = new T.PerspectiveCamera(40, 1, 0.5, 140);
    host.append(renderer.domElement);
    const disposables = [];
    const keep = (x) => (disposables.push(x), x);
    const tex = (draw, w = 128, h = 128) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      return keep(new T.CanvasTexture(c));
    };
    const emojiTex = (e, size = 92) => tex((g, w, h) => { g.font = `${size}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, w / 2, h / 2 + 6); });
    const wordTex = (text, color, w = 512, h = 128, font = 84) => tex((g) => { g.font = `900 ${font}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 6); }, w, h);
    const std = (color, extra = {}) => keep(new T.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...extra }));
    const SP = 2.05, ROWZ = 1.15;
    let N = 3;
    const tierY = (l) => (l - 1) * 1.15, tierZ = (l) => (N - 1) * 2.5 - (l - 1) * 5.0 - 0.1;
    const at = (level, pos) => {  // pos 0 start, 1..16 spaces, 17 gate
      const col = pos <= 8 ? pos : 17 - pos, row = pos <= 8 ? -1 : 1;
      return new T.Vector3(-8.2 + col * SP, tierY(level) + 0.32, tierZ(level) + row * ROWZ);
    };
    const tileGeo = keep(new T.BoxGeometry(1.8, 0.3, 1.8)), iconGeo = keep(new T.PlaneGeometry(1.4, 1.4));
    const tileMats = TILE_HEX.map((c) => std(c)), iconMats = ICONS.map((e) => keep(new T.MeshBasicMaterial({ map: emojiTex(e), transparent: true, depthWrite: false })));
    const tiles = {};  // `${level}:${pos}` -> mesh
    const wood = std(0xc99659, { roughness: 0.8 }), woodDark = std(0x8a5a3c, { roughness: 0.85 }), road = std(0xe6cf9f, { roughness: 0.9 });
    const gates = [];
    const tileMat = {};  // `${level}:${pos}` -> its own material, so spaces you already hold can fade
    function build(layouts) {
      N = layouts.length;
      for (let l = 1; l <= N; l++) {
        const y = tierY(l), z = tierZ(l), h = y + 0.7;
        const slab = new T.Mesh(keep(new T.BoxGeometry(20.6, h, 4.7)), wood);
        slab.position.set(0.3, y + 0.17 - h / 2, z); slab.receiveShadow = true; slab.castShadow = true; scene.add(slab);
        const lip = new T.Mesh(keep(new T.BoxGeometry(20.8, 0.12, 4.9)), woodDark);
        lip.position.set(0.3, y + 0.2, z); lip.receiveShadow = true; scene.add(lip);
        for (const row of [-1, 1]) {
          const strip = new T.Mesh(keep(new T.BoxGeometry(SP * 8 + 0.6, 0.06, 0.7)), road);
          strip.position.set(-8.2 + SP * 4, y + 0.2, z + row * ROWZ); strip.receiveShadow = true; scene.add(strip);
        }
        const bend = new T.Mesh(keep(new T.BoxGeometry(0.7, 0.06, ROWZ * 2 + 0.7)), road);
        bend.position.set(-8.2 + SP * 8 + 0.9, y + 0.2, z); scene.add(bend);
        const label = new T.Sprite(keep(new T.SpriteMaterial({ map: tex((g, w, hh) => {
          g.fillStyle = '#6b4b7a'; g.beginPath(); g.roundRect(8, 8, w - 16, hh - 16, 40); g.fill();
          g.font = '900 76px "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6'; g.fillText(`LEVEL ${l}`, w / 2, hh / 2 + 6);
        }, 512, 128) })));
        label.scale.set(2.6, 0.65, 1); label.position.set(9.9, y + 1.25, z); scene.add(label);
        // start, the sixteen spaces and the gate
        const go = new T.Mesh(tileGeo, std(0xfffdf6)); go.position.copy(at(l, 0)); go.position.y -= 0.17; go.castShadow = go.receiveShadow = true; scene.add(go);
        const goWord = new T.Mesh(keep(new T.PlaneGeometry(1.5, 0.55)), keep(new T.MeshBasicMaterial({ map: wordTex('GO', '#a4471a', 256, 96, 80), transparent: true })));
        goWord.rotation.x = -Math.PI / 2; goWord.position.copy(at(l, 0)); goWord.position.y += 0.0; scene.add(goWord);
        layouts[l - 1].forEach((color, i) => {
          const mat = keep(tileMats[color].clone()), imat = keep(iconMats[color].clone());
          const m = new T.Mesh(tileGeo, mat);
          m.position.copy(at(l, i + 1)); m.position.y -= 0.17; m.castShadow = m.receiveShadow = true;
          const icon = new T.Mesh(iconGeo, imat); icon.rotation.x = -Math.PI / 2; icon.position.y = 0.16; m.add(icon);
          scene.add(m); tiles[`${l}:${i + 1}`] = m; tileMat[`${l}:${i + 1}`] = { mat, imat, color, base: mat.color.clone() };
        });
        const gp = at(l, 17), gate = new T.Group();
        const last = l === N;
        const arch = new T.Mesh(keep(new T.TorusGeometry(0.75, 0.16, 10, 24, Math.PI)), std(last ? 0xf0b429 : 0x6b4b7a, { metalness: last ? 0.5 : 0.05, roughness: 0.4 }));
        arch.position.y = 0.55; arch.castShadow = true;
        for (const s of [-1, 1]) { const post = new T.Mesh(keep(new T.CylinderGeometry(0.16, 0.18, 0.6, 10)), arch.material); post.position.set(s * 0.75, 0.25, 0); post.castShadow = true; gate.add(post); }
        const sign = new T.Sprite(keep(new T.SpriteMaterial({ map: emojiTex(last ? '🏆' : '🔒') })));
        sign.scale.set(0.8, 0.8, 1); sign.position.y = 1.55;
        gate.add(arch, sign); gate.position.copy(gp); gate.position.y -= 0.2; gate.scale.setScalar(1.25);
        scene.add(gate); gates.push({ gate, sign, arch, level: l, last });
      }
      // your space wears a gold ring
      hereRing = new T.Mesh(keep(new T.TorusGeometry(1.05, 0.09, 8, 40)), std(0xffd166, { emissive: 0x8a5a00, metalness: 0.4, roughness: 0.3 }));
      hereRing.rotation.x = Math.PI / 2; hereRing.visible = false; scene.add(hereRing);
      const floor = new T.Mesh(keep(new T.CircleGeometry(30, 48)), std(0x3b2a52, { roughness: 1 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.55; floor.receiveShadow = true; scene.add(floor);
    }
    const unlockTex = emojiTex('🏁'), lockTex = emojiTex('🔒');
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
    const pawns = new Map();
    function pawnFor(q) {
      let p = pawns.get(q.id);
      if (p) return p;
      const player = ctx.player(q.id), g = new T.Group();
      const mat = std(player?.color || '#888', { roughness: 0.35, metalness: 0.1 });
      const body = new T.Mesh(pawnGeo, mat), head = new T.Mesh(headGeo, mat);
      head.position.y = 0.98; body.castShadow = head.castShadow = true;
      body.scale.setScalar(1.35); head.scale.setScalar(1.35); head.position.y = 1.32;
      g.add(body, head);
      const letter = new T.Sprite(keep(new T.SpriteMaterial({ map: wordTex((player?.name || '?').replace(/^🤖\s*/, '').slice(0, 1).toUpperCase(), '#ffffff', 128, 128, 90), depthTest: false })));
      letter.scale.set(0.8, 0.8, 1); letter.position.y = 2.05; g.add(letter);
      if (q.id === S.me.id) { ringGeo.scale(1.3, 1.3, 1.3); const ring = new T.Mesh(ringGeo, std(0xffd166, { emissive: 0x7a5200, metalness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; g.add(ring); }
      const gems = TILE_HEX.map((_, i) => { const m = new T.Mesh(gemGeo, gemMats[i]); m.visible = false; m.castShadow = true; g.add(m); return m; });
      scene.add(g);
      p = { g, gems, at: null, colors: 0, path: [], t: 0, seg: null, size: 1, rest: null, spin: Math.random() * 6 };
      pawns.set(q.id, p);
      return p;
    }
    // effects: landing puffs, color pops and level-up confetti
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
    function update(r) {
      const groups = {};
      r.players.forEach((q) => { (groups[`${q.level}:${q.position}`] ||= []).push(q.id); });
      fanOf = new Map();
      for (const ids of Object.values(groups)) {
        const n = Math.min(6, ids.length);
        ids.forEach((id, k) => { const [dx, dz] = SLOTS[n][k % n]; fanOf.set(id, [dx, dz, SHRINK[n]]); });
      }
      const mine = r.players.find((q) => q.id === S.me.id);
      // spaces in colors you already hold fade back on your level; your own space wears the gold ring
      for (const [key, t] of Object.entries(tileMat)) {
        const lv = +key.split(':')[0], held = mine && mine.level === lv && !!(mine.colors & (1 << t.color));
        t.mat.color.copy(t.base); if (held) t.mat.color.lerp(new T.Color(0xb9ada0), 0.65);
        t.imat.opacity = held ? 0.35 : 1;
      }
      if (hereRing) {
        hereRing.visible = !!mine;
        if (mine) { const v = at(mine.level, mine.position); hereRing.position.set(v.x, v.y - 0.02, v.z); }
      }
      for (const gt of gates) {
        if (gt.last) continue;
        const open = mine?.level === gt.level && mine.colors === 15;
        gt.sign.material.map = open ? unlockTex : lockTex;
        gt.arch.material.color.set(open ? 0xf0a020 : 0x6b4b7a);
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
        showGems(p);
      }
      for (const [id, p] of pawns) if (!seen.has(id)) { scene.remove(p.g); pawns.delete(id); }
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
            p.seg = null;
          }
        }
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
        else if (f.kind === 'bit') { f.v.y -= 9.8 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += f.spin.x * dt; f.m.rotation.y += f.spin.y * dt; f.m.material.opacity = 1 - Math.max(0, k - 0.6) / 0.4; }
        else if (f.kind === 'pulse') { const s = 1 + Math.sin(Math.min(1, k) * Math.PI) * 0.35; f.m.scale.set(s, 1 + (s - 1) * 2, s); }
        if (k >= 1) {
          if (f.kind === 'pulse') f.m.scale.set(1, 1, 1);
          else { scene.remove(f.m); f.m.material.dispose(); }
          fx.splice(i, 1);
        }
      }
    }
    function frame(now) {
      if (!shown || !host.isConnected) { raf = 0; return; }
      const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016); last = now; frames++;
      sway += dt;
      const w = host.clientWidth || 300, h = host.clientHeight || 300;
      if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(h * renderer.getPixelRatio())) {
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      }
      const a = Math.sin(sway * 0.35) * 0.12, fit = Math.max(1, 1.15 / Math.max(0.6, camera.aspect));
      const flat = (3 - N) * 0.1;  // fewer levels: look down more steeply so the board fills the height
      camera.position.set(Math.sin(a) * 9 * fit, 22.5 * fit * (1 + flat), 1.2 + 13.5 * fit * (1 - flat * 2.6));
      camera.lookAt(0.3, 0.8, -0.2);
      step(dt);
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
        if (!shown) { shown = true; last = 0; raf ||= requestAnimationFrame(frame); }
      },
      hide() {
        shown = false;
        for (const [id, p] of pawns) { p.path = []; p.seg = null; p.wait = 0; p.g.rotation.y = 0; p.g.scale.setScalar(p.size || 1); if (p.at) p.g.position.copy(spotFor(id, ...p.at)); }
        for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; if (f.kind === 'gem') { f.p.pending = 0; showGems(f.p); } if (f.kind !== 'pulse') { scene.remove(f.m); f.m.material.dispose(); } else f.m.scale.set(1, 1, 1); fx.splice(i, 1); }
      },
      advance(secs) { for (let t = 0; t < secs; t += 0.05) step(0.05); },
      where: (id) => { const p = pawns.get(id); return p && [p.g.position.x, p.g.position.z, ...(p.at || [])]; },
      at: (level, pos) => { const v = at(level, pos); return [v.x, v.z]; },
      moving: () => [...pawns.values()].filter((p) => p.seg || p.path.length).length,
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

  return { mount, render, unmount, turnText, myMove, ownSounds: true, board3d: () => board3d };  // wrong guesses stay quiet; a rival's solve has its own sound
})();
