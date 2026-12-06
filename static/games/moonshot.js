UI.moonshot = (() => {
  let S, ctx, track, builtFor = '', shownRoll = '', shownPos = null;
  const TILE = { star: '⭐', meteor: '☄️', wormhole: '🌀' };
  const $ = (id) => document.getElementById(id);

  function mount(main, side) {
    builtFor = ''; shownRoll = ''; shownPos = null;
    // The dice and buttons sit right under the track (not in the side panel), so on a phone they're
    // on screen without scrolling past the board.
    main.innerHTML = `<div class="moon-track"></div>
      <div class="panel moon-panel">
        <div id="msDice" class="dice"></div>
        <div class="moon-info"><div id="msFuel" class="fuel"></div><p id="msRisk" class="ms-risk"></p><p id="msPreview" class="preview"></p></div>
        <div class="row moon-btns"><button id="msRoll" class="primary">🎲 Roll</button><button id="msBank">🚀 Fly!</button></div>
        <details id="msRoutes" hidden><summary>Next-roll destinations</summary><div id="msRolls"></div></details>
      </div>`;
    side.innerHTML = `<div class="panel">
      <ul class="rules">
        <li>🎲 Each roll adds fuel. Any <b>1</b> loses this turn's fuel.</li>
        <li>💥 <b>Double 1s</b> crash you back to the start (a 🛡️ shield saves you).</li>
        <li>🛡️ Other doubles give a shield (max 2).</li>
        <li>Stop on ⭐ +5 · ☄️ −5 · 🌀 swap with the leader.</li>
      </ul>
      <p class="hint left" id="msLegend"></p>
      <div id="msFlight" class="ms-flight" aria-live="polite" hidden></div></div>`;
    track = main.querySelector('.moon-track');
    $('msRoll').onclick = () => ctx.quiet(ctx.act('roll'));
    $('msBank').onclick = () => ctx.quiet(ctx.act('bank'));
  }

  function render(s, c) {
    S = s; ctx = c;
    const m = S.moon;
    const key = `${m.goal}:${JSON.stringify(m.tiles)}`;
    if (key !== builtFor) {
      builtFor = key; track.innerHTML = '';
      // the route snakes up through space: left to right, then back, from Earth at the bottom to the moon
      const rows = Math.ceil((m.goal + 1) / 10);
      for (let i = 0; i <= m.goal; i++) {
        const cell = ctx.el('div', 'ms-cell' + (m.tiles[i] ? ' t-' + m.tiles[i] : '') + (i === 0 ? ' pad' : i === m.goal ? ' moon' : ''));
        const row = Math.floor(i / 10), col = row % 2 ? 9 - (i % 10) : i % 10;
        cell.style.gridRow = String(rows - row); cell.style.gridColumn = String(col + 1);
        if (i % 10 === 9 && i < m.goal) cell.classList.add(row % 2 ? 'turn-l' : 'turn-r');  // the route bends up here
        cell.append(ctx.el('span', 'num', i === 0 ? '🌍' : i === m.goal ? '🌕' : TILE[m.tiles[i]] ?? i));
        cell.append(ctx.el('div', 'rockets'));
        // #2371 every square says what it is in words, not just by colour
        const what = i === 0 ? 'Earth, the start' : i === m.goal ? 'the moon, the finish' : m.tiles[i] ? (m.tileText?.[m.tiles[i]] ?? m.tiles[i]) : 'empty';
        cell.title = `Square ${i}: ${what}`; cell.setAttribute('aria-label', cell.title); cell.setAttribute('role', 'img');
        track.append(cell);
      }
    }
    // #2371 the legend in words, and the last flight's effects in the order they applied
    $('msLegend').textContent = `Squares: ⭐ star = +5 · ☄️ meteor = −5 (a 🛡️ shield blocks it) · 🌀 wormhole = swap with the leader${m.slip !== false ? ' · 🌬️ stop 1–2 behind a rival to slipstream onto their square' : ''}${m.bump ? ' · 💥 land on a rival to send them back 3' : ''}. Effects apply in that order.`;
    const fl = $('msFlight');
    fl.hidden = !m.flight;
    if (m.flight) {
      const who = ctx.player(m.flight.by)?.name ?? '?';
      fl.replaceChildren(ctx.el('b', '', `Last flight: ${who}`), ...m.flight.steps.map((t, k) => ctx.el('div', 'hint left', `${k + 1}. ${t}`)));
    }
    const cells = track.children;
    const before = Kit.snap(track);  // where each rocket was, so a move flies cell to cell
    for (const cell of cells) { cell.querySelector('.rockets').innerHTML = ''; cell.classList.remove('preview'); }
    for (const pid of m.seats) {
      const p = ctx.player(pid);
      if (!p) continue;
      const r = ctx.el('span', 'rocket' + (pid === S.turn ? ' active' : ''), Array.from(p.name.replace('🤖 ', '')).slice(0, 2).join(''));
      r.style.background = p.color;
      r.title = p.name;
      r.dataset.k = pid;
      if (m.shields?.[pid]) { r.classList.add('shielded'); r.dataset.shields = '🛡️'.repeat(m.shields[pid]); }
      cells[Math.min(m.pos[pid], m.goal)].querySelector('.rockets').append(r);
    }
    if (m.preview) cells[Math.min(m.preview.end ?? m.preview.cell, m.goal)].classList.add('preview');

    Kit.glide(track, before, 650);
    // what the move did: a flight, a crash to the pad, a boost, a meteor, a wormhole swap
    if (shownPos) for (const pid of m.seats) {
      const was = shownPos[pid] ?? 0, now = m.pos[pid] ?? 0, cell = cells[Math.min(now, m.goal)];
      if (now === was) continue;
      if (now === 0 && was > 0 && m.dice?.[0] === 1 && m.dice?.[1] === 1) { Kit.callout('💥 CRASH', 'bad'); ctx.sfx('boom'); ctx.buzz(90); }
      else if (now > was) { ctx.sfx('whoosh'); if (m.tiles[now] === 'star' || m.tiles[now - 5] === 'star') Kit.flyText(cell, '⭐ +5', 'gold'); }
      else {   // #676: the server says why it went back: a meteor, a bump, or a wormhole swap
        const why = m.knocks?.[pid] ?? (m.tiles[now + 5] === 'meteor' ? 'meteor' : 'wormhole');
        Kit.flyText(cell, { meteor: '☄️ −5', bump: '💥 −3', wormhole: '🌀 swap' }[why] || '⬇', 'bad');
      }
    }
    shownPos = { ...m.pos };
    // real dice with pips, tumbling in on a fresh roll
    const dice = $('msDice');
    dice.replaceChildren(...(m.dice || [0, 0]).map((v) => Dice.die(v, m.dice ? '' : 'blank')));
    const rk = `${S.turn}|${m.fuel}|${m.dice}|${m.pos[S.turn]}`;
    if (m.dice && shownRoll && rk !== shownRoll) Dice.roll(dice.children, { sound: false });
    shownRoll = rk;
    $('msFuel').textContent = `⛽ ${m.fuel} fuel this turn` + (m.turnsLeft != null ? ` · ⏳ ${m.turnsLeft} turn${m.turnsLeft === 1 ? '' : 's'} left` : '');
    const turnPlayer = ctx.player(S.turn);
    const describe = (route) => {
      const end = route.end ?? route.cell;
      const effects = [];
      if (route.lost) {
        const doubleOne = route.dice?.[0] === 1 && route.dice?.[1] === 1;
        effects.push(doubleOne ? (route.shielded ? 'Double 1s: lost fuel, shield prevents crash' : 'Double 1s: lost fuel, crash to start') : 'Single 1: lost fuel');
      }
      if (route.tile === 'star') effects.push('⭐ boost');
      if (route.tile === 'meteor') effects.push(route.shielded ? '🛡️ blocked meteor' : '☄️ meteor');
      if (route.tile === 'wormhole') effects.push(route.swap ? `🌀 swap with ${ctx.player(route.swap)?.name ?? 'leader'}` : '🌀 no swap');
      if (route.draft != null) effects.push('🌬️ slipstream');
      if (route.bumped?.length) effects.push(`💥 bump ${route.bumped.map((pid) => ctx.player(pid)?.name ?? 'rival').join(', ')}`);
      return `${end >= m.goal ? '🌕 Moon' : end}${effects.length ? ' · ' + effects.join(' · ') : ''}`;
    };
    const who = S.turn === S.me.id ? 'Fly now' : `${turnPlayer?.name ?? 'Rocket'} could fly`;
    $('msPreview').textContent = m.preview ? `${who} → ${describe(m.preview)}` : '';
    const rolls = ctx.myTurn ? m.rolls || [] : [];
    $('msRoutes').hidden = !rolls.length;
    $('msRolls').replaceChildren(...rolls.map((route) =>
      ctx.el('div', '', `${route.dice.join(' + ')} → ${describe(route)}`)));
    // Exactly one 1 is 10/36; two 1s are another 1/36, and the shield only stops the crash.
    const mine = m.pos[S.turn] ?? 0, shield = m.shields?.[S.turn] ?? 0;
    $('msRisk').textContent = !ctx.myTurn ? '' : `At risk: ${m.fuel} fuel · ${Math.max(0, m.goal - mine)} spaces to the moon · ${shield} shield${shield === 1 ? '' : 's'}. ` +
      `Next roll: single 1 (28%) loses the fuel; double 1s (3%) lose the fuel and ${shield ? 'spend a shield to prevent a crash' : 'crash to the start'}.`;
    $('msRoll').disabled = !ctx.myTurn;
    $('msBank').disabled = !ctx.myTurn || !m.fuel;
  }

  return { mount, render };
})();
