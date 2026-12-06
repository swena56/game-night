// Shut the Box: the box being played (tiles 1–9 or 1–12), the dice, and Roll / Shut. After a roll, tap
// open tiles that add up to it; tiles that can't be part of any fit are dimmed. The side panel shows
// every player's box and round scores.
UI.shutbox = (() => {
  let S, ctx, pick = new Set(), pickKey = '', seenRoll = -1;
  const $ = (id) => document.getElementById(id);
  const PIPS = Dice.PIPS;

  const die = (value, cls = '', tag = 'span') => Dice.die(value, cls, tag);

  function mount(main, side) {
    pick = new Set(); pickKey = ''; seenRoll = -1;
    main.innerHTML = `<div class="sb">
      <div id="sbWho" class="sb-who"></div>
      <div id="sbBox" class="sb-box"></div>
      <div class="ya-tray"><div id="sbDice" class="ya-dice sb-dice"></div></div>
      <div id="sbSum" class="sb-sum" aria-live="polite" aria-atomic="true"></div>
      <div class="row sb-actions"><button id="sbRoll2" class="primary big">🎲 Roll</button>
        <button id="sbRoll1" class="big">🎲 One die</button><button id="sbShut" class="primary big">📦 Shut</button></div>
      <p id="sbHint" class="hint"></p><div id="sbCast" class="sb-cast"></div><div id="sbStand" hidden></div>
      <details id="sbLedger" class="sb-ledger"><summary></summary><ol></ol><p class="hint left"></p></details></div>`;
    side.innerHTML = `<div class="panel"><h3 id="sbRound">Boxes</h3><div id="sbBoxes"></div><p id="sbTarget" class="hint left"></p>
      <div id="sbBest" hidden><h3>🏅 Best solo totals</h3><ol class="ya-best"></ol><p class="hint left">Fewest points first. Kept on this device, for these tiles and rounds.</p></div></div>`;
    $('sbRoll2').onclick = () => ctx.quiet(ctx.act('roll', { dice: 2 }));
    $('sbRoll1').onclick = () => ctx.quiet(ctx.act('roll', { dice: 1 }));
    $('sbShut').onclick = () => {
      const tiles = [...pick];
      pick = new Set();
      ctx.quiet(ctx.act('shut', { tiles }));
    };
  }

  // the chance a roll leaves you stuck: no open tiles add up to it (two dice: 36 rolls; one die: 6)
  // #2279 the round ledger: every roll of the box on show, the tiles shut and the open sum after
  function ledger(sb) {
    const who = S.turn && sb.boxes[S.turn] ? S.turn : sb.last?.by ?? S.me.id;
    const rows = sb.boxes[who]?.ledger ?? [], box = $('sbLedger');
    const key = who + JSON.stringify(rows) + sb.last?.shut;
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.hidden = !rows.length;
    const name = who === S.me.id ? 'Your' : `${ctx.player(who)?.name ?? '?'}'s`;
    box.querySelector('summary').textContent = `📒 ${name} box this round · ${rows.length} roll${rows.length === 1 ? '' : 's'}`;
    box.querySelector('ol').replaceChildren(...rows.map((e) => {
      const dice = e.dice.length === 1 ? `one die: ${e.dice[0]}` : `two dice: ${e.dice.join(' + ')} = ${e.dice[0] + e.dice[1]}`;
      const what = e.shut ? `shut ${e.shut.join(' + ')} → ${e.left || 'none'} open` : `no fit → ${e.left} points`;
      return ctx.el('li', e.shut && !e.left ? 'shut' : '', `${dice} · ${e.left === 0 && e.shut ? '🎉 shut the box!' : what}`);
    }));
    const shutIt = rows.length && rows.at(-1).shut && rows.at(-1).left === 0;
    box.querySelector('p').textContent = shutIt
      ? (sb.instant ? 'Shut it, win it is on: shutting the box ends the match on the spot.' : 'A shut box scores 0 for the round.') : '';
  }

  function stuckChance(tiles, dice) {
    const sums = new Set([0]);
    for (const t of tiles) for (const v of [...sums]) sums.add(v + t);
    let bad = 0, all = 0;
    if (dice === 1) for (let a = 1; a <= 6; a++) { all++; if (!sums.has(a)) bad++; }
    else for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { all++; if (!sums.has(a + b)) bad++; }
    return Math.round((100 * bad) / all);
  }

  function render(s, c) {
    S = s; ctx = c;
    const sb = S.shutbox, cur = S.turn, box = sb.boxes[cur] || { tiles: [] };
    const mine = ctx.myTurn && sb.stage === 'play';
    const total = sb.dice.reduce((a, b) => a + b, 0);
    // a new roll (or a new box) clears the selection; a single possible fit is picked for you
    const key = `${cur}:${sb.rollId}:${sb.rolled}`;
    if (key !== pickKey) {
      pickKey = key;
      pick = new Set(mine && sb.rolled && sb.options.length === 1 ? sb.options[0] : []);
    }
    for (const t of [...pick]) if (!box.tiles.includes(t)) pick.delete(t);
    const usable = new Set(sb.options.flat());
    const chosen = [...pick].reduce((a, b) => a + b, 0);

    const who = ctx.player(cur);
    $('sbWho').textContent = sb.stage === 'between' ? `Round ${sb.round} is over` : who ? `${who.name}'s box${cur === S.me.id ? ' (you)' : ''}` : '';
    $('sbWho').style.color = sb.stage === 'between' ? '' : who?.color ?? '';

    const bx = $('sbBox');
    const wasOpen = new Set([...bx.children].filter((b) => !b.classList.contains('shut')).map((b) => +b.textContent));
    const sameBox = bx.dataset.who === cur && bx.children.length === sb.n;
    bx.dataset.who = cur; bx.innerHTML = '';
    for (let t = 1; t <= sb.n; t++) {
      const open = box.tiles.includes(t);
      const b = ctx.el('button', 'sb-tile' + (open ? '' : ' shut') + (pick.has(t) ? ' picked' : '') +
        (mine && sb.rolled && open && !usable.has(t) ? ' dim' : ''), String(t));
      b.disabled = !(mine && sb.rolled && open && usable.has(t));
      b.setAttribute('aria-label', `tile ${t}${open ? '' : ', shut'}`);
      b.setAttribute('aria-pressed', String(pick.has(t)));
      b.onclick = () => { pick.has(t) ? pick.delete(t) : pick.add(t); ctx.rerender(); };
      // a tile just shut flips down on its hinge
      if (sameBox && !open && wasOpen.has(t)) b.classList.add('flipdown');
      bx.append(b);
    }
    const flipped = bx.querySelectorAll('.flipdown').length;
    if (flipped) { for (let k = 0; k < flipped; k++) setTimeout(() => ctx.sfx('place'), k * 110); }
    if (flipped && !box.tiles.length) setTimeout(() => { Kit.callout('📦 SHUT THE BOX!', 'gold', { sound: 'fanfare', ms: 2000 }); ctx.confetti(); }, 350);

    const dc = $('sbDice');
    if (sb.rollId !== seenRoll || !dc.children.length !== !sb.dice.length) {
      const fresh = sb.rollId !== seenRoll && seenRoll !== -1;
      seenRoll = sb.rollId;
      dc.innerHTML = '';
      for (const v of sb.dice) dc.append(die(v, ''));
      if (fresh) Dice.roll(dc.children, { sound: false });
    }
    dc.classList.toggle('faded', !sb.rolled);

    const remaining = total - chosen;
    const sumText = sb.rolled && sb.stage === 'play' ? (mine
      ? `Roll ${total} · selected ${chosen} · ${remaining > 0 ? `${remaining} remaining` : remaining < 0 ? `${-remaining} over` : 'exact match'}`
      : `Rolled ${total}`)
      : sb.stage === 'stuck' ? `Rolled ${total}: no legal combination remains${sb.last ? ` · ${sb.last.pts} points` : ''}` : '';
    if ($('sbSum').textContent !== sumText) $('sbSum').textContent = sumText;
    ledger(sb);
    $('sbRoll2').hidden = $('sbRoll1').hidden = !(mine && !sb.rolled);
    // each roll button says how likely it is to leave you stuck
    const odds = (n) => `${stuckChance(box.tiles, n)}% stuck`;
    $('sbRoll2').innerHTML = ''; $('sbRoll2').append(sb.canOne ? '🎲🎲 Two dice' : '🎲 Roll', ctx.el('small', 'sb-odds', odds(2)));
    $('sbRoll1').innerHTML = ''; $('sbRoll1').append('🎲 One die', ctx.el('small', 'sb-odds', odds(1)));
    $('sbRoll1').hidden = !(mine && !sb.rolled && sb.canOne);
    $('sbShut').hidden = !(mine && sb.rolled);
    $('sbShut').disabled = !pick.size || chosen !== total;
    $('sbShut').title = chosen !== total ? `Select tiles totaling ${total}; selected ${chosen}.` : '';
    $('sbShut').textContent = chosen === total && pick.size ? `📦 Shut ${[...pick].sort((a, b) => b - a).join(' + ')}` : '📦 Shut';
    $('sbHint').textContent = S.phase !== 'playing' ? '' : sb.stage === 'between' ? 'Next round in a moment…'
      : !mine ? (who ? `${who.name} is playing…` : '') : !sb.rolled ? (sb.canOne ? 'Roll two dice, or one now that 7 and up are shut.' : 'Roll the dice.')
      : chosen > total ? `Selected total is ${chosen}, ${chosen - total} over the roll. Tap a tile to put it back.`
      : chosen < total ? `Select ${total - chosen} more to match the roll before shutting.` : 'Exact match: press Shut.';

    // 📊 forecast: average points left with best play and the chance to shut the box, for each way to
    // roll before the roll and for each set of tiles that fits after it. It never picks for you.
    const cast = $('sbCast'); cast.innerHTML = '';
    const F = sb.forecast;
    if (F && S.phase === 'playing') {
      cast.append(ctx.el('div', 'sb-chead', '📊 Forecast (best play from here)'));
      if (F.roll) {
        for (const [k, label] of [['2', '🎲🎲 Two dice'], ['1', '🎲 One die']]) {
          if (!F.roll[k]) continue;
          const [ev, shut] = F.roll[k];
          cast.append(ctx.el('div', 'sb-crow', `${label}: about ${ev} pts left · 📦 ${shut}% to shut it`));
        }
      } else if (F.options) {
        const picked = [...pick].sort((a, b) => a - b).join('+');
        F.options.forEach(([tiles, left, ev, shut], k) => {
          if (k >= 5 && tiles.join('+') !== picked) return;   // the five best, plus whatever you've picked
          const row = ctx.el('div', 'sb-crow' + (tiles.join('+') === picked ? ' on' : '') + (k === 0 ? ' best' : ''));
          row.append(ctx.el('b', '', [...tiles].sort((a, b) => b - a).join(' + ')), ctx.el('span', '', ` → ${left} open · about ${ev} at the end · 📦 ${shut}%`));
          cast.append(row);
        });
        if (F.options.length > 5) cast.append(ctx.el('small', 'hint', `${F.options.length} ways fit this roll; the five best are shown.`));
      }
    }

    $('sbRound').textContent = `Round ${sb.round} of ${sb.rounds}`;
    standingsCard($('sbStand'), sb.standings, { title: `After round ${sb.round} of ${sb.rounds}`, note: 'Lowest total wins.', lower: true });
    const list = $('sbBoxes'); list.innerHTML = '';
    for (const pid of sb.seats) {
      const p = ctx.player(pid), bxp = sb.boxes[pid];
      if (!bxp) continue;
      const row = ctx.el('div', 'sb-row' + (pid === cur && sb.stage !== 'between' ? ' now' : ''));
      const head = ctx.el('div', 'seat-row');
      const nm = ctx.el('span', 'grow', `${p?.name ?? 'left'}${pid === S.me.id ? ' (you)' : ''}`); nm.style.color = p?.color ?? '';
      head.append(nm, ctx.el('b', '', `${bxp.total}`));
      const mini = ctx.el('div', 'sb-mini');
      for (let t = 1; t <= sb.n; t++) mini.append(ctx.el('span', bxp.tiles.includes(t) ? '' : 'shut', String(t)));
      const sc = ctx.el('div', 'hint left', (bxp.scores.length ? 'Rounds: ' + bxp.scores.join(' · ') : '') +
        (S.phase === 'playing' && pid === cur && sb.stage !== 'between' ? (bxp.scores.length ? ' · ' : '') + 'Playing…'
          : !bxp.scores.length && !sb.done.includes(pid) ? 'Not played yet' : ''));
      row.append(head, mini, sc);
      list.append(row);
    }
    $('sbTarget').textContent = sb.target != null ? `Alone: finish on ${sb.target} points or fewer to win.` : 'Lowest total after the last round wins.';
    if (sb.target != null && sb.seats[0] === S.me.id && !!ctx.act)
      soloBest($('sbBest'), `shutbox.best.${sb.n}.${sb.rounds}`, `${S.code}#${S.gameNo}`, sb.boxes[S.me.id]?.total ?? 0, S.phase === 'over', { lower: true, fmt: (v) => `${v} pts` });
  }

  return { mount, render };
})();
