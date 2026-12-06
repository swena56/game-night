// Yacht: five dice (tap to hold), a Roll button, and the scorecard. Your open boxes become buttons
// that show what the current roll would score. The card is built once and updated in place.
UI.yacht = (() => {
  let S, ctx, hold = [false, false, false, false, false], holdFor = null, seenRoll = 0, cardKey = '', filledSeen = null, filledNow = null;
  const $ = (id) => document.getElementById(id);
  const PIPS = Dice.PIPS;

  function mount(main, side) {
    hold = [false, false, false, false, false]; holdFor = null; seenRoll = 0; cardKey = ''; filledSeen = null; filledNow = null;
    main.innerHTML = `<div class="ya">
      <div class="ya-top stick-top">
        <div class="ya-tray"><div id="yaDice" class="ya-dice"></div></div>
        <button id="yaRoll" class="primary big"></button>
        <p id="yaHint" class="hint"></p>
      </div>
      <details class="ya-reference">
        <summary>Category scoring examples</summary>
        <ul>
          <li><b>Ones–Sixes:</b> add only dice showing that number. For example, three 4s score 12 in Fours.</li>
          <li><b>Full House:</b> exactly three of one number and two of another. 2, 2, 3, 3, 3 scores 13 (all dice).</li>
          <li><b>Four of a Kind:</b> four or five matching dice; only four count. 4, 4, 4, 4, 6 scores 16.</li>
          <li><b>Little Straight:</b> 1, 2, 3, 4, 5 scores 30.</li>
          <li><b>Big Straight:</b> 2, 3, 4, 5, 6 scores 30.</li>
          <li><b>Choice:</b> add all five dice. <b>Yacht:</b> five matching dice score 50.</li>
        </ul>
        <p>A roll that does not qualify scores 0 in that category.</p>
      </details>
      <table id="yaCard" class="scores ya-card"></table>
    </div>`;
    side.innerHTML = `<div class="panel"><div id="yaStatus" class="seat-row"></div>
      <ul class="rules ya-rules"><li>Ones–Sixes: that number's total</li><li>Full House: all dice · Four of a Kind: the four</li>
      <li>Little Straight 1–5 · Big Straight 2–6: 30</li><li>Choice: all dice · Yacht (five alike): 50</li></ul>
      <div id="yaBest" hidden><h3>🏅 Best solo scores</h3><ol class="ya-best"></ol><p class="hint left">Kept on this device.</p></div></div>`;
    const dice = $('yaDice');
    for (let i = 0; i < 5; i++) {
      const b = Object.assign(document.createElement('button'), { className: 'ya-die' });  // ctx arrives with the first render
      b.dataset.i = i;
      for (let k = 0; k < 9; k++) b.append(document.createElement('span'));
      // holds go to the server too, so everyone watching sees which dice you're keeping
      b.onclick = () => { if (canHold()) { hold[i] = !hold[i]; paintDice(); ctx.quiet(ctx.act('hold', { hold })); } };
      dice.append(b);
    }
    $('yaRoll').onclick = () => ctx.quiet(ctx.act('roll', { hold: S.yacht.rolled ? hold : [false, false, false, false, false] }));
  }

  const canHold = () => ctx?.myTurn && S.phase === 'playing' && S.yacht.rolled && S.yacht.rollsLeft > 0;

  function paintDice(rolling = false) {
    const y = S.yacht;
    [...$('yaDice').children].forEach((b, i) => {
      const on = new Set(PIPS[y.dice[i]]);
      [...b.children].forEach((pip, k) => pip.classList.toggle('on', on.has(k)));
      b.classList.toggle('held', y.rolled && hold[i]);
      b.classList.toggle('blank', !y.rolled);
      b.disabled = !canHold();
    });
    if (rolling) {
      const moving = [...$('yaDice').children].filter((_, i) => !y.held[i]);
      Dice.roll(moving, { sound: false });
      // five alike: the moment of the game; the other big hands get stamped on the tray as the dice land
      const name = handName(y.dice);
      if (name === 'yacht') setTimeout(() => Kit.callout('⛵ YACHT!', 'gold', { sound: 'fanfare', ms: 1800 }), 450);
      else if (name) setTimeout(() => { Kit.stamp($('yaDice'), name, 'gold', 1000); ctx.sfx('good'); }, 480);
    }
  }

  // the big hands a roll can show (for the stamp): only the rarer ones, so it stays special
  function handName(d) {
    const n = [0, 0, 0, 0, 0, 0, 0];
    for (const v of d) n[v]++;
    const counts = n.filter(Boolean).sort((a, b) => b - a), set = n.map((c, v) => (c ? v : 0)).filter(Boolean).join('');
    if (counts[0] === 5) return 'yacht';
    if (counts[0] === 4) return 'Four of a kind';
    if (counts[0] === 3 && counts[1] === 2) return 'Full house';
    if (set === '23456') return 'Big straight';
    if (set === '12345') return 'Little straight';
    return '';
  }

  function render(s, c) {
    S = s; ctx = c;
    const y = S.yacht, me = S.me.id;
    // a new turn or a new roll: holds start from what the server kept
    const key = `${S.turn}:${y.rollId}`;
    if (key !== holdFor) { holdFor = key; hold = y.rolled ? [...y.held] : [false, false, false, false, false]; }
    else if (!ctx.myTurn) hold = [...y.held];  // watching: the roller's holds as they tap them
    paintDice(y.rollId !== seenRoll && seenRoll !== 0);
    seenRoll = y.rollId;

    const mineTurn = ctx.myTurn && S.phase === 'playing';
    const stars = y.bonusRolls?.[me] ?? 0;
    $('yaRoll').disabled = !mineTurn || (y.rollsLeft === 0 && !stars);
    $('yaRoll').textContent = !y.rolled ? '🎲 Roll' : y.rollsLeft ? `🎲 Reroll (${y.rollsLeft} left)` : stars ? '⭐ Use your bonus roll' : 'No rolls left: pick a box';
    $('yaRoll').classList.toggle('ya-star', !!(y.rolled && !y.rollsLeft && stars));
    const turnName = ctx.player(S.turn)?.name ?? '';
    $('yaHint').textContent = S.phase !== 'playing' ? y.last : !mineTurn ? `${turnName} is rolling…`
      : !y.rolled ? 'Roll the dice to start your turn.' : 'Tap dice to hold them, reroll, or tap a box below to score.';

    if (mineTurn && y.rolled && y.comparison && y.pick) {
      const { extra, upper, upperPoints, reroll } = y.comparison;
      const label = y.cats.find(([cat]) => cat === y.pick)?.[1];
      const bonuses = [extra ? `+${extra} extra Yacht` : '', upper.includes(y.pick) ? `+${upperPoints} upper bonus` : ''].filter(Boolean);
      const diff = y.preview[y.pick] - y.par[y.pick];
      const relative = diff === 0 ? 'at par' : `${Math.abs(diff)} ${diff > 0 ? 'above' : 'below'} par`;
      $('yaHint').textContent = `Suggested: ${label} · ${y.preview[y.pick]} points (${relative})${bonuses.length ? ' · ' + bonuses.join(' · ') : ''}`
        + (y.rollsLeft ? ' · Reroll available' : reroll ? ' · Bonus roll available' : '');
    }

    // scorecard: rows = boxes, columns = players (rebuilt only when the players change)
    const t = $('yaCard'), seats = y.seats.filter((id) => y.cards[id]);
    const ck = seats.join(',');
    if (ck !== cardKey) {
      cardKey = ck; t.innerHTML = '';
      const head = ctx.el('tr'); head.append(ctx.el('th', '', ''));
      for (const id of seats) { const th = ctx.el('th', '', ctx.player(id)?.name ?? '?'); th.style.color = ctx.player(id)?.color ?? ''; th.dataset.id = id; head.append(th); }
      t.append(head);
      const extraRow = (cls, label) => {
        const tr = ctx.el('tr', 'ya-extra ' + cls); tr.append(ctx.el('td', '', label));
        for (const id of seats) { const td = ctx.el('td'); td.dataset.id = id; tr.append(td); }
        t.append(tr);
      };
      for (const [cat, label] of y.cats) {
        if (cat === 'full' && y.bonus) extraRow('ya-bonus', `Bonus (${y.need}+)`);
        const tr = ctx.el('tr'); tr.dataset.cat = cat;
        const name = ctx.el('td', '', label);
        const face = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'].indexOf(cat) + 1;
        if (face) name.prepend(Dice.die(face, 'tiny ya-label-die'));  // a little die on each number row
        tr.append(name);
        for (const id of seats) {
          const td = ctx.el('td'); td.dataset.id = id;
          if (id === me) {
            const b = ctx.el('button', 'ya-box');
            b.onclick = async () => {
              // Scoring a 0 burns the box for the rest of the game, so check first.
              if (!S.yacht.preview?.[cat] && !(await ctx.ask(`Score 0 in ${label}? That box is used up for the game.`, { ok: 'Score 0', danger: true }))) return;
              ctx.quiet(ctx.act('score', { cat }));
            };
            td.append(b);
          }
          tr.append(td);
        }
        t.append(tr);
      }
      if (y.extraOn) extraRow('ya-yachts', 'Extra Yachts');
      const tot = ctx.el('tr', 'ya-total'); tot.append(ctx.el('td', '', 'Total'));
      for (const id of seats) { const td = ctx.el('td'); td.dataset.id = id; tot.append(td); }
      t.append(tot);
    }
    for (const tr of t.querySelectorAll('tr[data-cat]')) {
      const cat = tr.dataset.cat;
      for (const td of tr.querySelectorAll('td[data-id]')) {
        const v = y.cards[td.dataset.id]?.[cat];
        const b = td.querySelector('button');
        // a box just filled flashes, with its points floating up
        const fk = `${td.dataset.id}:${cat}`;
        if (v != null && filledSeen && !filledSeen.has(fk)) {
          td.classList.remove('ya-fresh'); void td.offsetWidth; td.classList.add('ya-fresh');
          if (v) Kit.flyText(td, `+${v}`, v >= 25 ? 'gold' : 'good');
        }
        if (v != null) (filledNow ||= new Set()).add(fk);
        if (b) {
          const open = v == null, live = open && mineTurn && y.rolled;
          b.disabled = !live;
          b.textContent = !open ? String(v) : live ? String(y.preview[cat] ?? 0) : '';
          b.classList.toggle('preview', live);
          b.classList.toggle('zero', live && !y.preview[cat]);
          b.classList.toggle('filled', !open);
        } else td.textContent = v == null ? '' : String(v);
      }
      // #2276 once the game is over, each category's best score is marked, so the cards compare row by row
      const cells = [...tr.querySelectorAll('td[data-id]')], vals = cells.map((td) => y.cards[td.dataset.id]?.[cat] ?? -1);
      const top = Math.max(...vals);
      cells.forEach((td, k) => td.classList.toggle('ya-top', S.phase === 'over' && seats.length > 1 && top > 0 && vals[k] === top));
    }
    filledSeen = filledNow || new Set(); filledNow = null;
    // ⭐ the smartest open box for this roll (points above the box's average, so a 22 in Choice isn't always the play);
    // every open box says how far above or below its average the roll would score
    if (mineTurn && y.rolled && y.preview) {
      for (const b of t.querySelectorAll('.ya-box.preview')) {
        const cat = b.closest('tr').dataset.cat, d = (y.preview[cat] ?? 0) - (y.par?.[cat] ?? 0);
        b.classList.toggle('best', y.pick === cat);
        b.title = `${d >= 0 ? '+' : '−'}${Math.abs(d)} against this box's usual score (${y.par?.[cat] ?? '?'})${y.pick === cat ? ' — the best use of this roll' : ''}`;
        if (y.comparison?.upper.includes(cat)) b.title += ` · +${y.comparison.upperPoints} upper bonus`;
        if (y.comparison?.extra) b.title += ` · +${y.comparison.extra} extra Yacht`;
        b.dataset.d = d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '±0';
      }
    } else for (const b of t.querySelectorAll('.ya-box.best')) { b.classList.remove('best'); b.removeAttribute('data-d'); }
    for (const td of t.querySelectorAll('tr.ya-total td[data-id]')) {
      const v = y.totals[td.dataset.id] ?? 0, was = td.dataset.v === undefined ? v : +td.dataset.v;
      if (v !== was) Kit.tally(td, was, v, 700); else td.textContent = String(v);
      td.dataset.v = v;
    }
    // the bonus row shows progress (41/63) until it's earned, then +35
    for (const td of t.querySelectorAll('tr.ya-bonus td[data-id]')) {
      const id = td.dataset.id, got = y.upperBonus?.[id];
      td.textContent = got ? `+${got}` : `${y.upper?.[id] ?? 0}/${y.need}`;
      td.classList.toggle('got', !!got);
    }
    for (const td of t.querySelectorAll('tr.ya-yachts td[data-id]')) td.textContent = y.extra?.[td.dataset.id] ? `+${y.extra[td.dataset.id]}` : '';
    for (const th of t.querySelectorAll('th[data-id]')) th.classList.toggle('now', th.dataset.id === S.turn);
    $('yaStatus').textContent = y.last ? `Last: ${y.last}` : 'Twelve boxes each';
    if (y.seats.length === 1 && y.seats[0] === me && !!ctx.act) showBest(y, me);
  }

  // solo high scores, kept in this browser; a finished card is recorded once (its boxes identify it)
  function showBest(y, me) {
    let best = [];
    try { best = JSON.parse(localStorage.getItem('yacht.best')) || []; } catch {}
    const card = JSON.stringify(y.cards[me]), score = y.totals[me] ?? 0;
    let fresh = null;
    if (S.phase === 'over' && !best.some((b) => b.card === card)) {
      fresh = { score, card, date: new Date().toLocaleDateString('en-CA') };
      best = [...best, fresh].sort((a, b) => b.score - a.score).slice(0, 5);
      try { localStorage.setItem('yacht.best', JSON.stringify(best)); } catch {}
    }
    const box = $('yaBest'), list = box.querySelector('ol');
    box.hidden = !best.length;
    list.innerHTML = '';
    for (const b of best) {
      const li = ctx.el('li', b === fresh || (S.phase === 'over' && b.card === card) ? 'now' : '', `${b.score} `);
      li.append(ctx.el('small', '', b.date));
      list.append(li);
    }
  }

  return { mount, render };
})();
