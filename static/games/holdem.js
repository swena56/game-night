// The room owns the hand. Visual transitions only use public snapshot changes.
UI.holdem = (() => {
  let S, ctx, root, previous, pending, confirmation, raiseKey, editing, revealAt, resultTimer;
  const seats = new Map();
  const $ = (id) => document.getElementById(id);
  const num = (n) => Number(n || 0).toLocaleString();
  const done = (h) => h.stage === 'done';
  const liveView = () => !ctx.readOnly && root?.isConnected;
  const acting = () => liveView() && ctx.myTurn && !S.paused && S.phase === 'playing' && !done(S.holdem);
  const street = { preflop: 'Preflop', flop: 'Flop', turn: 'Turn', river: 'River', done: 'Hand complete' };
  const name = (id) => (ctx.player(id)?.name || 'Player').replace(/^🤖\s*/, '');
  const face = (card, cls = '') => Cards.face(card, cls);
  const seatPlaces = [
    [], [[50, 1]], [[24, 4], [76, 4]],
    [[10, 39], [50, 1], [90, 39]],
    [[10, 42], [29, 3], [71, 3], [90, 42]],
    [[10, 65], [10, 25], [50, 1], [90, 25], [90, 65]],
    [[10, 65], [10, 25], [34, 2], [66, 2], [90, 25], [90, 65]],
  ];

  function mount(main, side) {
    unmount();
    previous = pending = confirmation = raiseKey = null;
    revealAt = 0;
    main.innerHTML = `<section class="he" aria-label="Texas Hold’em table">
      <header class="he-heading"><div><h1>Texas Hold’em</h1><p id="heStatus"></p></div><span id="heStreet"></span></header>
      <div class="he-table" id="heTable">
        <div class="he-rail"><div class="he-felt" aria-hidden="true"></div></div>
        <div id="heSeats"></div>
        <div class="he-center">
          <div id="hePot" class="he-pot"></div>
          <div id="heBoard" class="he-board" aria-label="Community cards"></div>
          <div id="heResult" class="he-result" aria-live="polite"></div>
        </div>
      </div>
      <div class="he-dock">
        <div id="heRaisePanel" class="he-raise" hidden>
          <div class="he-sizing"><input id="heAmount" type="range" step="1" aria-label="Bet or raise total">
          <label>Total <input id="heEntry" type="number" step="1" inputmode="numeric"></label></div>
          <div class="he-presets"><button data-p="min">Min</button><button data-p="half">½ pot</button><button data-p="pot">Pot</button><button data-p="all">All-in</button></div>
        </div>
        <div id="heActions" hidden>
          <p id="heRaiseSummary" class="he-summary"></p>
          <div class="he-main">
            <button id="heFold">Fold</button><button id="heCall"></button>
            <button id="heRaise" aria-controls="heRaisePanel" aria-expanded="false"></button>
          </div>
        </div>
        <div id="heWaiting" class="he-waiting" aria-live="polite"></div>
        <div id="heOptions" class="he-options" hidden>
          <button id="heRebuy" hidden></button><button id="heShow" hidden>Show cards</button>
          <button id="heNextBtn" hidden>Next hand</button>
        </div>
      </div>
    </section>`;
    root = main.firstElementChild;
    side.innerHTML = `<section class="panel he-details"><h3>Table details</h3>
      <details id="heStats"><summary>Your hand</summary><div id="heMyStats"></div></details>
      <details id="heHist"><summary>Hand history</summary><div id="heHistList"></div></details>
      <details id="hePractice"><summary>🎓 Practice a hand</summary><div id="hePracticeBody"></div></details>
      <details><summary>Hand rankings</summary><ol><li>Straight flush</li><li>Four of a kind</li><li>Full house</li><li>Flush</li>
      <li>Straight</li><li>Three of a kind</li><li>Two pair</li><li>Pair</li><li>High card</li></ol></details>
    </section>`;
    $('hePractice').ontoggle = () => { if ($('hePractice').open && !$('hePracticeBody').childElementCount) practice(); };
    $('heFold').onclick = () => void bet('fold');
    $('heCall').onclick = () => {
      const h = S.holdem, available = h.maxRaise - h.myBet;
      void bet(h.toCall ? 'call' : 'check', {}, h.toCall >= available ? available : 0);
    };
    $('heRaise').onclick = () => {
      if (!editing) {
        editing = true;
        paintActions();
        $('heAmount').focus({ preventScroll: true });
        return;
      }
      const h = S.holdem, to = Number($('heEntry').value);
      const all = to === h.maxRaise;
      void bet(all ? 'allin' : 'raise', { to }, all ? to - h.myBet : 0);
    };
    $('heAmount').oninput = () => selectAmount(Number($('heAmount').value));
    $('heEntry').oninput = () => {
      if (validAmount()) $('heAmount').value = $('heEntry').value;
      paintActions();
    };
    $('heRaisePanel').onkeydown = (e) => {
      if (e.key !== 'Escape') return;
      editing = false;
      paintActions();
      $('heRaise').focus();
    };
    for (const button of root.querySelectorAll('.he-presets button')) {
      button.onclick = () => {
        const h = S.holdem, pot = h.pot + h.toCall;
        const to = { min: h.minRaise, half: h.curBet + Math.round(pot / 2), pot: h.curBet + pot, all: h.maxRaise }[button.dataset.p];
        selectAmount(Math.max(h.minRaise, Math.min(h.maxRaise, to)));
      };
    }
    for (const [id, type] of [['heNextBtn', 'next'], ['heRebuy', 'rebuy'], ['heShow', 'show']]) {
      $(id).onclick = () => send(type);
    }
  }

  // 🎓 a made-up spot from the server; the live table is never read or changed
  async function practice(seed, choice) {
    const box = $('hePracticeBody');
    if (!box || !ctx.peek) return;
    for (const b of box.querySelectorAll('button')) b.disabled = true;
    let q;
    try { q = await ctx.peek({ what: 'practice', ...(choice ? { seed, choice } : {}) }); }
    catch (e) { ctx.toast(e.message); for (const b of box.querySelectorAll('button')) b.disabled = false; return; }
    if (!box.isConnected) return;
    const row = (label, cards) => { const r = ctx.el('div', 'he-prac-row'); r.append(ctx.el('small', '', label), ...cards.map((c) => face(c, 'small'))); return r; };
    box.replaceChildren(ctx.el('p', 'hint left', 'Practice only: not your cards, not your chips.'), row('You hold', q.cards));
    if (q.board.length) box.append(row(street[q.stage], q.board));
    box.append(ctx.el('p', '', `${q.stage === 'preflop' ? 'Before the flop. ' : ''}One opponent, who plays ${q.range}, bets. The pot is ${num(q.pot)} and it costs ${num(q.call)} to call.`));
    const buttons = ctx.el('div', 'row he-prac-buttons');
    if (choice) {
      box.append(ctx.el('p', 'he-prac-verdict ' + (q.right ? 'good' : 'bad'), q.right ? `✅ ${choice[0].toUpperCase() + choice.slice(1)} is right.` : `❌ Better: ${q.best}.`),
        ...q.why.map((x) => ctx.el('p', '', x)));
      const next = ctx.el('button', 'primary', 'Another hand'); next.onclick = () => practice(); buttons.append(next);
    } else for (const x of ['fold', 'call', 'raise']) {
      const b = ctx.el('button', '', x[0].toUpperCase() + x.slice(1)); b.onclick = () => practice(q.seed, x); buttons.append(b);
    }
    box.append(buttons);
  }

  function unmount() {
    clearTimeout(resultTimer);
    seats.clear();
    root = null;
  }

  function send(type, extra = {}) {
    if (!liveView() || pending) return;
    const table = root, turnKey = S.holdem.actionKey, context = ctx;
    const request = {};
    pending = request;
    paintActions();
    context.quiet(Promise.resolve(context.act(type, { ...extra, pokerTurn: turnKey })).catch((error) => {
      if (pending === request) pending = null;
      if (table === root && liveView()) paintActions();
      throw error;
    }));
  }

  async function bet(type, extra, allInChips = 0) {
    if (!acting() || pending || confirmation) return;
    const key = raiseKey, table = root;
    if (allInChips) {
      const question = {};
      confirmation = question;
      const prompt = ctx.ask(`Commit your remaining ${num(allInChips)} chips?`, {
        title: 'Confirm all-in', ok: 'Go all-in', danger: true, focusCancel: true,
      });
      const confirmed = await prompt;
      if (confirmation !== question) return;
      confirmation = null;
      if (!confirmed || table !== root || key !== raiseKey || !acting()) return;
    }
    send(type, extra);
  }

  function validAmount() {
    const field = $('heEntry'), h = S.holdem, to = Number(field.value);
    return field.value !== '' && Number.isInteger(to) && to >= h.minRaise && to <= h.maxRaise;
  }

  function selectAmount(to) {
    $('heAmount').value = $('heEntry').value = String(to);
    paintActions();
  }

  function paintActions() {
    const h = S.holdem, turn = acting(), usable = turn && !pending;
    const canRaise = turn && (h.canRaise ?? (h.maxRaise > h.curBet && h.maxRaise - h.myBet > h.toCall));
    const label = h.curBet ? 'Raise' : 'Bet', available = h.maxRaise - h.myBet;
    const call = Math.min(available, h.toCall);
    const to = Number($('heEntry').value);
    const raise = $('heRaise'), panel = $('heRaisePanel');
    panel.hidden = !canRaise || !editing;
    raise.hidden = !canRaise;
    raise.setAttribute('aria-expanded', String(!panel.hidden));
    raise.textContent = panel.hidden ? label : !validAmount() ? 'Enter amount' :
      to === h.maxRaise ? `All-in ${num(to)}` : `${label}${h.curBet ? ' to' : ''} ${num(to)}`;
    raise.disabled = !usable || (!panel.hidden && !validAmount());
    $('heEntry').setAttribute('aria-invalid', String(!panel.hidden && !validAmount()));
    $('heActions').hidden = !turn;
    $('heFold').disabled = $('heCall').disabled = !usable;
    $('heCall').textContent = call ? `Call ${num(call)}${call === available ? ' · All-in' : ''}` : 'Check';
    const min = h.minFullRaise ?? h.minRaise;
    $('heRaiseSummary').textContent = [
      call ? `To call ${num(call)}` : 'Check available',
      canRaise ? (h.maxRaise < min ? 'Short all-in only' : `Min. ${label.toLowerCase()} ${num(min)}`) : '',
      `${num(!panel.hidden && validAmount() ? h.maxRaise - to : available)} behind`,
    ].filter(Boolean).join(' · ');
    for (const el of panel.querySelectorAll('button,input')) el.disabled = !usable;
    const me = h.seats.find((st) => st.id === S.me.id);
    const rebuy = liveView() && S.phase === 'playing' && h.canRebuy;
    const next = liveView() && S.phase === 'playing' && done(h) && !h.rebuyWait && me && !me.out;
    const ready = h.ready?.includes(S.me.id);
    const revealed = performance.now() >= revealAt;
    const show = liveView() && h.canShow && revealed;
    $('heRebuy').hidden = !rebuy;
    $('heRebuy').textContent = `Buy back in · ${num(S.settings?.chips)} (${h.rebuysLeft} left)`;
    $('heNextBtn').hidden = !next || !revealed;
    $('heNextBtn').disabled = !!pending || ready;
    $('heNextBtn').textContent = ready ? 'Ready' : 'Next hand';
    $('heShow').hidden = !show;
    $('heOptions').hidden = !rebuy && !(next && revealed) && !show;
    for (const id of ['heRebuy', 'heShow']) $(id).disabled = !!pending;
    const waiting = $('heWaiting');
    waiting.hidden = turn || !$('heOptions').hidden;
    waiting.textContent = ctx.readOnly ? 'Replay' : S.paused ? 'Paused' :
      S.phase === 'over' ? 'Table complete' : h.rebuyWait ? 'Waiting for a buy-back' :
      done(h) ? 'Next hand shortly' : S.turn ? `${name(S.turn)} to act` : 'Waiting for the deal';
  }

  const denominations = [[1000, 'gold'], [500, 'violet'], [100, 'black'], [25, 'green'], [5, 'red'], [1, 'ivory']];
  function chips(amount, compact = false) {
    const row = ctx.el('span', 'he-chips');
    row.setAttribute('aria-hidden', 'true');
    for (const [value, color] of denominations) {
      const count = Math.floor(amount / value);
      if (!count) continue;
      amount %= value;
      const pile = ctx.el('span', `he-pile ${color}`);
      for (let i = 0; i < Math.min(count, compact ? 3 : 5); i++) pile.append(ctx.el('i'));
      row.append(pile);
    }
    return row;
  }

  function updateSeat(st, ix, place, h, won, animate) {
    const player = ctx.player(st.id), local = st.id === S.me.id;
    const active = st.id === S.turn && !done(h);
    const offline = player?.online === false || player?.away || player?.standin;
    let node = seats.get(st.id);
    if (!node) {
      node = ctx.el('div', 'he-seat');
      node.innerHTML = '<div class="he-cards"></div><div class="he-plate"></div><div class="he-note"></div>';
      $('heSeats').append(node);
      seats.set(st.id, node);
    }
    node.className = ['he-seat', local && 'local', active && 'active', st.out && 'out',
      st.folded && 'folded', offline && 'offline', won && 'winner'].filter(Boolean).join(' ');
    node.style.setProperty('--x', place[0] + '%');
    node.style.setProperty('--y', place[1] + '%');
    const [cards, plate, note] = node.children;
    const shown = h.shown[st.id], hand = local ? h.myCards : shown?.cards;
    const best = won ? (h.winningCards?.[st.id] || h.best5 || []) : [];
    const hiddenCards = !hand?.length && st.inHand && !st.folded && !st.out && !done(h);
    const cardKey = JSON.stringify([h.hand, hand, hiddenCards]);
    if (cards.dataset.key !== cardKey) {
      cards.dataset.key = cardKey;
      cards.replaceChildren();
      for (const card of hand || []) cards.append(face(card));
      if (hiddenCards) for (let i = 0; i < 2; i++) cards.append(ctx.el('span', 'pc back'));
      if (animate && shown && !local) for (const card of cards.children) flip(card, ix * 45);
    }
    [...cards.children].forEach((card, i) => card.classList.toggle('best', best.includes(hand?.[i])));
    const plateKey = JSON.stringify([player, st.chips, st.sb, st.bb, st.button, offline]);
    if (plate.dataset.key !== plateKey) {
      plate.dataset.key = plateKey;
      plate.replaceChildren();
      if (player && typeof avatar === 'function') plate.append(avatar(player));
      const id = ctx.el('span', 'he-id');
      const label = ctx.el('b', 'he-name', name(st.id)); label.title = name(st.id);
      id.append(label, ctx.el('strong', 'he-stack', num(st.chips)));
      plate.append(id);
      if (st.button) {
        const marker = ctx.el('span', 'he-dealer', 'D');
        marker.title = 'Dealer';
        plate.append(marker);
      }
      if (st.sb || st.bb) {
        const blind = ctx.el('span', 'he-blind', st.sb ? 'SB' : 'BB');
        blind.title = st.sb ? 'Small blind' : 'Big blind';
        plate.append(blind);
      }
    }
    const verbs = { folds: 'Folded', checks: 'Check', calls: 'Call', bets: 'Bet', raises: 'Raise' };
    const action = st.out ? 'Eliminated' : offline ? 'Disconnected' : st.folded ? 'Folded' :
      st.allin && !done(h) ? 'All-in' : !st.inHand && !done(h) ? 'Next hand' :
      shown ? shown.hand : verbs[st.last?.split(' ')[0]];
    note.replaceChildren();
    if (won && h.payouts?.[st.id]) note.append(ctx.el('strong', 'he-payout', `+${num(h.payouts[st.id])}`));
    if (action) note.append(ctx.el('span', '', action));
    if (st.bet) note.append(chips(st.bet, true), ctx.el('b', '', num(st.bet)));
    if (active && S.timeLeft != null && S.settings?.timer) {
      const clock = ctx.el('span', 'he-clock'), bar = ctx.el('i');
      const left = Math.max(0, S.timeLeft);
      const width = Math.min(100, 100 * left / S.settings.timer) + '%';
      bar.style.width = width;
      if (motionOK() && !S.paused) bar.animate?.([{ width }, { width: '0%' }], { duration: left * 1000, fill: 'forwards' });
      clock.append(bar);
      note.append(clock);
    }
  }

  function point(node) {
    const r = node.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  function moveChips(amount, from, to) {
    if (!motionOK() || !from || !to || amount <= 0) return;
    const token = chips(amount, true);
    const [x, y] = point(from), [endX, endY] = point(to);
    token.classList.add('he-flight');
    token.style.left = x + 'px'; token.style.top = y + 'px';
    root.append(token);
    const flight = token.animate?.([
      { transform: 'translate(-50%, -50%)', opacity: 0.8 },
      { transform: `translate(calc(-50% + ${endX - x}px), calc(-50% + ${endY - y}px))`, opacity: 0.3 },
    ], { duration: 420, easing: 'ease-in-out' });
    if (flight) flight.finished.then(() => token.remove(), () => token.remove());
    else token.remove();
  }

  function flip(card, delay) {
    card.animate?.([{ opacity: 0, transform: 'translateY(-7px) rotateY(-90deg)' },
      { opacity: 1, transform: 'none' }], { duration: 300, delay, fill: 'backwards', easing: 'ease-out' });
  }

  function dealCards(dealer, order, elapsed) {
    if (!dealer) return;
    const [x, y] = point(dealer.children[1]);
    order.forEach((st, i) => {
      const cards = seats.get(st.id).children[0].children;
      [...cards].forEach((card, j) => {
        const [cx, cy] = point(card);
        card.animate?.([
          { transform: `translate(${x - cx}px, ${y - cy}px) rotate(-16deg) scale(.65)`, opacity: 0 },
          { opacity: 1, offset: .3 },
          { transform: 'none', opacity: 1 },
        ], { duration: 340, delay: (i + j * order.length) * 55 - elapsed, fill: 'backwards', easing: 'ease-out' });
      });
    });
  }

  function render(s, c) {
    S = s; ctx = c;
    const h = s.holdem, me = s.me.id, fresh = previous?.hand !== h.hand;
    const animate = liveView() && motionOK();
    const key = h.actionKey ?? `${h.hand}:${h.stage}:${h.curBet}:${s.turn}`;
    if (raiseKey !== key) {
      pending = null;
      editing = false;
      raiseKey = key;
      $('heAmount').min = $('heEntry').min = h.minRaise;
      $('heAmount').max = $('heEntry').max = h.maxRaise;
      $('heAmount').value = $('heEntry').value = h.minRaise;
    }
    // A successful between-hand action can leave the betting turn key unchanged.
    if (pending && previous?.options !== optionKey(h)) pending = null;
    $('heStatus').textContent = `Hand ${h.hand} · Blinds ${num(h.blinds[0])}/${num(h.blinds[1])}`;
    const replyAge = Math.max(0, h.cueAge ?? 0) * 1000;
    const from = fresh ? 0 : previous.board;
    const board = $('heBoard');
    const showdown = done(h) && (!previous || fresh || !previous.done);
    if (fresh) revealAt = 0;
    if (showdown && animate && replyAge < 7000) {
      const presentation = h.runout == null ? (h.shown && Object.keys(h.shown).length ? 420 : 120) :
        500 + (5 - h.runout) * 900;
      revealAt = performance.now() + Math.max(0, presentation - replyAge);
    }
    const rivals = h.seats.filter((st) => st.id !== me);
    const localIndex = h.seats.findIndex((st) => st.id === me);
    if (localIndex >= 0) rivals.sort((a, b) => {
      const n = h.seats.length;
      return (h.seats.indexOf(a) - localIndex + n) % n - (h.seats.indexOf(b) - localIndex + n) % n;
    });
    const seated = new Set(h.seats.map((st) => st.id));
    for (const [id, node] of seats) if (!seated.has(id)) { node.remove(); seats.delete(id); }
    function paintSeats(reveal, animateShow = false) {
      const placements = seatPlaces[rivals.length] || seatPlaces[6];
      rivals.forEach((st, i) => updateSeat(st, i, placements[i], h, reveal && h.winners?.includes(st.id), animateShow));
      if (localIndex >= 0) {
        const st = h.seats[localIndex];
        updateSeat(st, 0, [50, 100], h, reveal && h.winners?.includes(me), animateShow);
      }
    }
    const visibleResult = performance.now() >= revealAt;
    paintSeats(visibleResult, animate && showdown && replyAge < 1000);
    const dealerIndex = h.seats.findIndex((st) => st.button);
    if (fresh && animate && h.stage === 'preflop' && dealerIndex >= 0 && replyAge < 1000) {
      const order = [...h.seats.slice(dealerIndex + 1), ...h.seats.slice(0, dealerIndex + 1)].filter((st) => st.inHand);
      dealCards(seats.get(h.seats[dealerIndex].id), order, replyAge);
      if (replyAge < 400) ctx.sfx('flip');
    }
    if (fresh || from !== h.board.length || board.children.length !== 5) {
      for (let i = 0; i < 5; i++) {
        const card = h.board[i];
        if (!fresh && board.children[i]?.dataset.card === (card || '')) continue;
        const node = card ? face(card) : ctx.el('span', 'pc empty');
        node.dataset.card = card || '';
        if (board.children[i]) board.children[i].replaceWith(node);
        else board.append(node);
        if (!card || !animate || replyAge > 6500) continue;
        const slow = showdown && h.runout != null && i >= h.runout;
        const delay = (slow ? 650 + (i - h.runout) * 900 : (i - from) * 100) - replyAge;
        if (delay > -300) flip(node, delay);
      }
      if (animate && h.board.length > from && replyAge < 400) ctx.sfx('flip');
    }
    const pot = $('hePot');
    if (pot.dataset.amount !== String(h.pot)) {
      pot.dataset.amount = h.pot;
      const label = ctx.el('span', 'he-pot-label');
      label.append(ctx.el('small', '', 'Pot'), ctx.el('strong', '', num(h.pot)));
      pot.replaceChildren(chips(h.pot), label);
    }
    if (!fresh && previous && liveView()) {
      let sound = false;
      for (const st of h.seats) {
        const amount = (st.put ?? st.bet) - (previous.puts[st.id] ?? 0);
        if (amount <= 0) continue;
        moveChips(amount, seats.get(st.id), pot);
        sound = true;
      }
      if (sound) ctx.sfx('chip');
    }
    const table = root;
    const paintResult = () => {
      if (table !== root || S.holdem !== h) return;
      const reveal = performance.now() >= revealAt;
      table.classList.toggle('he-runout', !reveal);
      $('heStreet').textContent = reveal ? street[h.stage] : 'All-in runout';
      const best = new Set(Object.values(h.winningCards || {}).flat());
      if (!best.size) for (const card of h.best5 || []) best.add(card);
      [...board.children].forEach((card, i) => card.classList.toggle('best', reveal && done(h) && best.has(h.board[i])));
      if (reveal !== visibleResult) paintSeats(reveal);
      const result = $('heResult');
      const payout = Object.entries(h.payouts || {}).map(([id, amount]) =>
        `${name(id)} +${num(amount)}${h.shown[id]?.hand ? ` · ${h.shown[id].hand}` : ''}`);
      result.textContent = reveal && done(h) ? payout.join(' / ') || h.result : '';
      result.title = reveal ? h.result : '';
      if (reveal && done(h) && table.dataset.paid !== String(h.hand)) {
        table.dataset.paid = h.hand;
        if (liveView() && replyAge < 500) {
          for (const [id, amount] of Object.entries(h.payouts || {})) moveChips(amount, pot, seats.get(id));
          if (h.winners?.includes(me)) ctx.sfx('good');
          else if (h.winners?.length) ctx.sfx('chip');
        }
      }
      paintActions();
    };
    clearTimeout(resultTimer);
    paintResult();
    if (performance.now() < revealAt) resultTimer = setTimeout(paintResult, revealAt - performance.now() + 10);
    paintDetails(h);
    previous = { hand: h.hand, done: done(h), board: h.board.length, options: optionKey(h),
      puts: Object.fromEntries(h.seats.map((st) => [st.id, st.put ?? st.bet])) };
  }

  const optionKey = (h) => JSON.stringify([h.ready, h.canShow, h.canRebuy]);
  function paintDetails(h) {
    $('heMyStats').textContent = [h.myHand, h.myOdds != null ? `${h.myOdds}% estimated equity` : '',
      h.bank != null ? `${h.bank} s time bank` : '', `Blinds rise every ${h.pace} hands`].filter(Boolean).join(' · ');
    const list = $('heHistList');
    const key = JSON.stringify(h.history);
    if (list.dataset.key === key) return;
    list.dataset.key = key;
    list.replaceChildren();
    for (const e of [...(h.history || [])].reverse()) {
      const item = ctx.el('article', 'he-hand');
      const row = ctx.el('div', 'he-history-cards');
      row.append(ctx.el('b', '', `Hand ${e.n}`), ...e.board.map((card) => face(card, 'tiny')));
      item.append(row, ctx.el('p', '', e.result));
      if (e.mine.length) showHistoryCards(item, 'You', e.mine);
      for (const [id, hand] of Object.entries(e.shown)) {
        if (id !== S.me.id) showHistoryCards(item, name(id), hand.cards, hand.hand);
      }
      list.append(item);
    }
    if (!list.children.length) list.textContent = 'No completed hands yet.';
  }

  function showHistoryCards(item, player, cards, description = '') {
    const row = ctx.el('div', 'he-history-cards');
    row.append(ctx.el('span', '', player), ...cards.map((card) => face(card, 'tiny')), ctx.el('small', '', description));
    item.append(row);
  }

  const turnText = (s) => s.phase === 'over' ? 'Table complete' :
    s.holdem.rebuyWait ? 'Waiting for buy-back' : done(s.holdem) ? 'Between hands' :
    s.turn === s.me.id ? 'Your turn' : null;
  return { mount, unmount, render, turnText, compactLog: true,
    overDelay: () => Math.max(1200, revealAt - performance.now() + 2200) };
})();
