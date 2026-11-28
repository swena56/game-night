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
      <div class="dd-paper"><svg id="ddSvg" viewBox="-4 -4 108 108"></svg><div id="ddAnswer" class="dd-answer" hidden></div><div id="ddWait" class="dd-wait" hidden>🖍️ Get ready…</div></div>
      <div class="dd-bar"><span id="ddBar"></span></div>
      <div id="ddHint" class="dd-hint"></div>
      <form id="ddForm" class="row dd-form" autocomplete="off">
        <input id="ddGuess" maxlength="40" placeholder="What is it?" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
        <button class="primary" id="ddSend">Guess</button>
      </form>
      <div id="ddStatus" class="dd-status"></div></div>`;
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
    tickTimer = setInterval(tick, 200);
    penFrame = requestAnimationFrame(drawPen);
  }

  function unmount() { clearInterval(tickTimer); cancelAnimationFrame(penFrame); }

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
    const d = S.doodle, since = S.paused ? 0 : (performance.now() - receivedAt) / 1000;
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
    const locked = Math.max(0, d.locked - since);
    const me = S.doodle.solvers.some(([pid]) => pid === S.me.id);
    const live = S.phase === 'playing' && !S.paused && d.stage === 'draw' && !S.me.spectator && !me && ctx.act;
    // Players can prepare the next guess during the lockout, but cannot send it yet.
    $('ddGuess').disabled = !live;
    $('ddSend').disabled = !live || locked > 0 || since < (d.ready_in || 0);
    if (d.stage !== 'draw' || me) $('ddGuess').value = '';
    $('ddStatus').textContent = locked > 0 ? `⏳ Guess again in ${Math.ceil(locked)}s` : me ? `✅ You got it: ${(d.answer || '').toUpperCase()}` : '';
    if ($('ddBoardSteps') && d.board_race) $('ddBoardSteps').textContent = `Correct guess: ${Math.max(1, 6 - Math.floor(Math.min(1, drawn) * 6))} spaces`;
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
    boardKey = key;
    panel.hidden = !d.board && !d.board_race;
    if (d.board_race) {
      const race = d.board_race;
      panel.querySelector('p').textContent = 'Collect all four picture colors to reach the next level.';
      board.classList.add('dd-board-race');
      board.innerHTML = '';
      const current = ctx.el('p', `dd-board-current color-${race.color}`, `Picture color: ${race.groups[race.color]}`);
      board.append(current, ctx.el('p', 'hint left', ''));
      board.lastChild.id = 'ddBoardSteps';
      for (let level = 1; level <= 3; level++) {
        const title = ctx.el('strong', 'dd-board-label', `Level ${level}`);
        const track = ctx.el('div', 'dd-race-track');
        for (let slot = 0; slot < 16; slot++) {
          const cell = ctx.el('div', `dd-race-cell color-${slot % 4}`);
          cell.style.gridRow = slot < 8 ? '1' : '2';
          cell.style.gridColumn = String(slot < 8 ? slot + 1 : 16 - slot);
          for (const progress of race.players.filter((p) => p.level === level && p.position === slot)) {
            const player = ctx.player(progress.id);
            const marker = ctx.el('span', 'dd-board-marker', (player?.name || '?').replace(/^🤖\s*/, '').slice(0, 1).toUpperCase());
            marker.style.background = player?.color || '#777';
            marker.title = player?.name || 'Player';
            marker.setAttribute('aria-label', `${player?.name || 'Player'}: level ${level}, space ${slot + 1}`);
            cell.append(marker);
          }
          track.append(cell);
        }
        board.append(title, track);
      }
      for (const progress of race.players) {
        const player = ctx.player(progress.id);
        const row = ctx.el('div', 'dd-race-player');
        row.append(ctx.el('span', '', `${player?.name || 'Player'} · L${progress.level}`));
        race.groups.forEach((name, i) => {
          const chip = ctx.el('span', `dd-race-chip color-${i}${progress.colors & (1 << i) ? ' earned' : ''}`, progress.colors & (1 << i) ? '✓' : '·');
          chip.title = `${name}: ${progress.colors & (1 << i) ? 'collected' : 'needed'}`;
          chip.setAttribute('aria-label', chip.title);
          row.append(chip);
        });
        board.append(row);
      }
      return;
    }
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
      svg.innerHTML = '<defs><filter id="ddMarker" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.1"/></filter></defs>';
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
      path.getAnimations().forEach((animation) => { if (S.phase === 'playing' && !S.paused) animation.play(); else animation.pause(); });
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
    box.append(ctx.el('p', 'hint left', d.mode === 'race' ? '⚡ First correct guess takes the picture.' : '🙌 Everyone can score; the first gets +2.'));
    renderGallery(d.gallery);
    renderBoard(d);
    tick();
    // Focus once per picture on keyboard devices without interrupting another control.
    if (d.stage === 'draw' && S.phase === 'playing' && !$('ddGuess').disabled && focusRound !== d.round) {
      focusRound = d.round;
      if (matchMedia('(hover: hover) and (pointer: fine)').matches &&
          (document.activeElement === document.body || document.activeElement === $('ddGuess'))) $('ddGuess').focus();
    }
  }

  function turnText(s) {
    const d = s.doodle;
    if (s.phase !== 'playing') return null;
    return d.stage === 'reveal' ? `🎨 It was ${d.answer}!` : `✏️ Picture ${d.board_race ? d.round : `${d.round}/${d.rounds}`} — ${d.category}`;
  }
  const myMove = (s) => s.doodle.stage === 'draw' && !s.doodle.solvers.some(([pid]) => pid === s.me.id) && !s.me.spectator;

  return { mount, render, unmount, turnText, myMove, ownSounds: true };  // wrong guesses stay quiet; a rival's solve has its own sound
})();
