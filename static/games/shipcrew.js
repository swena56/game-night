// Ship, Captain & Crew: three slots for the 6, 5 and 4, the loose dice (the cargo once all three are
// in), and Roll / Dock. Once loaded, tap cargo dice to pick which ones to reroll.
UI.shipcrew = (() => {
  let S, ctx, pick = new Set([0, 1]), turnKey = '', seenLast = -1, rollKey = '', seenFound = 0;
  const $ = (id) => document.getElementById(id);
  const PIPS = Dice.PIPS;
  const SLOTS = [[6, '🚢', 'Ship'], [5, '🧭', 'Captain'], [4, '👥', 'Crew']];

  const die = (value, cls = '', tag = 'span') => Dice.die(value, cls, tag);

  function mount(main, side) {
    pick = new Set([0, 1]); turnKey = ''; seenLast = -1; rollKey = '';
    main.innerHTML = `<div class="crew">
      <div id="scTurn" class="crew-turn"></div>
      <svg id="scShip" class="crew-ship" viewBox="0 0 200 90" aria-hidden="true">
        <path class="sea" d="M0 70 Q12 64 25 70 T50 70 T75 70 T100 70 T125 70 T150 70 T175 70 T200 70 V90 H0 Z"/>
        <g class="part hull"><path d="M38 58 H162 L148 74 H52 Z"/><path class="trim" d="M44 62 H156"/></g>
        <g class="part mast"><path class="pole" d="M100 58 V12"/><path class="sail" d="M102 16 Q132 32 102 50 Z"/><path class="sail2" d="M98 20 Q74 34 98 48 Z"/><path class="flag" d="M100 12 L114 16 L100 20 Z"/></g>
        <g class="part crew"><circle cx="70" cy="51" r="4"/><circle cx="84" cy="51" r="4"/><circle cx="118" cy="51" r="4"/><circle cx="132" cy="51" r="4"/></g>
      </svg>
      <p class="crew-sequence">🚢 Ship 6 → 🧭 Captain 5 → 👥 Crew 4</p>
      <div id="scSlots" class="crew-slots"></div>
      <div id="scLabel" class="crew-label" role="status" aria-live="polite"></div>
      <div class="ya-tray"><div id="scFree" class="ya-dice crew-free"></div></div>
      <div class="row crew-actions"><button id="scRoll" class="primary big"></button><button id="scDock" class="big">⚓ Dock</button><button id="scParrot" class="big" hidden>🦜 Parrot: +1 roll</button></div>
      <p id="scHint" class="hint"></p>
      <div id="scLast" class="crew-last"></div></div>`;
    side.innerHTML = `<div class="panel"><h3>Cargo</h3><div id="scScores"></div><div id="scPotResult" class="crew-pot-result" hidden></div><p class="hint left">Find 6 → 5 → 4 in order. The other two dice are your cargo.</p>
      <div id="scBest" hidden><h3>🏅 Best solo hauls</h3><ol class="ya-best"></ol><p class="hint left">Kept on this device, for this number of rounds.</p></div></div>`;
    $('scRoll').onclick = () => {
      const sc = S.shipcrew;
      ctx.quiet(ctx.act('roll', sc.loaded ? { reroll: [...pick].sort() } : {}));
    };
    $('scParrot').onclick = () => ctx.quiet(ctx.act('parrot', {}));
    $('scDock').onclick = () => ctx.quiet(ctx.act('dock', {}));
  }

  function render(s, c) {
    S = s; ctx = c;
    const sc = S.shipcrew;
    const mine = ctx.myTurn && !!ctx.act && S.phase === 'playing';
    const who = ctx.player(S.turn);
    const key = `${S.turn}|${sc.round}`;
    if (key !== turnKey || !sc.loaded) { turnKey = key; if (!sc.loaded) pick = new Set([0, 1]); }

    $('scTurn').textContent = S.phase !== 'playing' ? '' : `Round ${sc.round}/${sc.rounds} · ${mine ? 'Your turn' : `${who?.name ?? '?'}'s turn`} · ${'🎲'.repeat(sc.maxRolls - sc.rolls) || 'no rolls left'}`;

    // a fresh roll shakes the dice that just landed
    const rk = `${S.turn}|${sc.round}|${sc.rolls}`, shake = !!sc.rolls && rollKey !== '' && rk !== rollKey;
    rollKey = rk;
    const slots = $('scSlots'); slots.innerHTML = '';
    SLOTS.forEach(([v, icon, label], i) => {
      const slot = ctx.el('div', 'crew-slot' + (i < sc.found.length ? ' got' : i === sc.found.length ? ' next' : '')
        + (shake && i < sc.found.length && i >= seenFound ? ' landed' : ''));
      const state = i < sc.found.length ? 'secured' : i === sc.found.length ? 'needed next' : 'waiting';
      slot.setAttribute('aria-label', `${label}, ${v}, ${state}`);
      slot.append(i < sc.found.length ? die(v) : ctx.el('span', 'crew-empty', String(v)), ctx.el('small', '', `${icon} ${label}${state === 'needed next' ? ' · NEXT' : ''}`));
      slots.append(slot);
    });

    // the ship comes together: a hull for the 6, mast and sails for the 5, crew aboard for the 4
    const ship = $('scShip');
    ['hull', 'mast', 'crew'].forEach((part, i) => ship.querySelector('.' + part).classList.toggle('on', i < sc.found.length));
    ship.classList.toggle('loaded', sc.loaded);
    // each die found this roll sails up from the tray into its slot
    if (shake) for (let i = seenFound; i < sc.found.length; i++) Kit.fly($('scFree'), slots.children[i].firstElementChild, { ms: 420, delay: (i - seenFound) * 120 });
    // the ship's crew coming aboard, and a full hold, are moments
    if (shake && sc.found.length > seenFound) {
      ctx.sfx('good');
      if (sc.loaded) Kit.callout('⚓ Loaded!', 'good', { ms: 1100 });
    }
    if (shake && sc.loaded && sc.free[0] + sc.free[1] === 12) Kit.callout('Full hold! 12', 'gold', { sound: 'fanfare' });
    seenFound = sc.found.length;
    $('scLabel').textContent = sc.loaded ? `All three secured. Cargo: ${sc.free[0] + sc.free[1]}`
      : `Next: ${SLOTS[sc.found.length][2]} (${SLOTS[sc.found.length][0]}). Cargo scores only after ship, captain and crew are secured.`;
    const free = $('scFree'); free.innerHTML = '';
    sc.free.forEach((v, i) => {
      const canPick = mine && sc.loaded && sc.rolls < sc.maxRolls;
      const b = die(v, (canPick && pick.has(i) ? 'held' : '') + (sc.loaded ? ' cargo' : ' dim'), 'button');
      if (shake) setTimeout(() => Dice.roll([b], { sound: false }), 0);
      b.disabled = !canPick;
      b.setAttribute('aria-label', `${v}${canPick ? (pick.has(i) ? ', will reroll' : ', keeping') : ''}`);
      b.onclick = () => { pick.has(i) ? pick.delete(i) : pick.add(i); render(S, ctx); };
      free.append(b);
    });

    const rollsLeft = sc.rolls < sc.maxRolls;
    $('scRoll').hidden = !mine || !rollsLeft;
    $('scRoll').disabled = sc.loaded && pick.size === 0;
    $('scRoll').textContent = !sc.rolls ? '🎲 Roll' : sc.loaded ? (pick.size === 2 ? '🎲 Reroll cargo' : pick.size ? '🎲 Reroll one' : 'Tap dice to reroll') : '🎲 Roll again';
    $('scParrot').hidden = !mine || !sc.parrot;
    $('scDock').hidden = !mine || !sc.loaded;
    $('scHint').textContent = !mine ? '' : sc.loaded && rollsLeft ? 'Raised dice get rerolled. Dock to keep your cargo.' : '';

    const forecast = mine ? sc.forecast : null;
    if (forecast) {
      const option = forecast.options[[...pick].sort().join('')];
      const pct = (p) => `${Math.round(p * 100)}%`;
      const dock = [`Dock: ${forecast.haul} cargo`];
      if (forecast.raid && forecast.haul >= 11) dock.push(`+ ${forecast.raid} from raid`);
      if (forecast.potLead) {
        dock.push(forecast.haul > forecast.potLead ? `leads the ${sc.pot}-coin pot`
          : forecast.haul === forecast.potLead ? 'ties the pot lead' : `pot lead: ${forecast.potLead}`);
      } else if (forecast.potLead === 0) dock.push(`${sc.pot} coins in pot`);
      if (option) {
        const roll = [`Reroll: ${pct(option.up)} better, ${pct(option.down)} worse`,
          `${option.expected.toFixed(1)} expected cargo with best play`];
        if (option.raid != null) roll.push(`${pct(option.raid)} to reach raid cargo`);
        if (option.potLead != null) roll.push(`${pct(option.potLead)} to beat current pot lead`);
        $('scHint').textContent = [...dock, ...roll].join(' · ');
      } else $('scHint').textContent = [...dock, 'Tap dice to compare a reroll'].join(' · ');
    }

    const last = $('scLast'); last.innerHTML = '';
    if (sc.last) {
      const p = ctx.player(sc.last.by);
      const line = ctx.el('div', 'crew-lastline' + (sc.last.n !== seenLast ? ' fresh' : ''));
      if (sc.last.n !== seenLast && seenLast !== -1 && !sc.last.cargo.length) Kit.callout('🌊 Sunk', 'bad', { ms: 1100 });
      if (sc.last.n !== seenLast && seenLast !== -1 && sc.last.raid) Kit.callout(`🏴‍☠️ Raid on ${ctx.player(sc.last.raid)?.name ?? '?'}!`, 'gold', { ms: 1400, sound: 'whoosh' });
      seenLast = sc.last.n;
      const name = ctx.el('b', '', p?.name ?? '?'); name.style.color = p?.color ?? 'inherit';
      line.append(name, ctx.el('span', '', sc.last.cargo.length ? ` docked with ${sc.last.pts} cargo (${sc.last.cargo.join(' + ')})` : ` sank: no ${['ship', 'captain', 'crew'][sc.last.found.length]} — 0`));
      last.append(line);
    }

    const box = $('scScores'); box.innerHTML = '';
    for (const pid of sc.seats) {
      const p = ctx.player(pid); if (!p) continue;
      const row = ctx.el('div', 'seat-row' + (S.turn === pid ? ' turn' : ''));
      const dot = ctx.el('span', 'dot'); dot.style.background = p.color;
      row.append(dot, ctx.el('span', '', (sc.coins ? `${p.name}: ${sc.coins[pid] ?? 0} 💰 · ${sc.scores[pid] ?? 0} cargo` : `${p.name}: ${sc.scores[pid] ?? 0}`) + (sc.parrots.includes(pid) ? ' 🦜' : '')));
      box.append(row);
    }
    if (sc.pot != null) box.append(ctx.el('div', 'crew-pot', `🍺 Pot: ${sc.pot} 💰`));
    const potResult = $('scPotResult'), result = sc.potResult;
    potResult.hidden = !result;
    potResult.innerHTML = '';
    if (result) {
      const name = pid => ctx.player(pid)?.name ?? 'Left player';
      const entries = object => Object.entries(object).map(([pid, value]) => `${name(pid)} ${value}`).join(' · ') || 'none';
      potResult.append(ctx.el('b', '', `🍺 Round ${result.round} pot: ${result.pot} coins`));
      potResult.append(ctx.el('div', '', `Carry in: ${result.carryIn ?? 'unknown'} · Antes: ${entries(result.antes)}`));
      potResult.append(ctx.el('div', '', `Cargo: ${entries(result.cargo)}`));
      potResult.append(ctx.el('div', '', `${result.winners.length > 1 ? 'Tied best cargo' : 'Best cargo'}: ${result.winners.length ? result.winners.map(name).join(', ') : 'none'}`));
      potResult.append(ctx.el('div', '', `Payouts: ${entries(result.payouts)} · ${result.carried ? 'Carried' : 'Unawarded'}: ${result.remainder}`));
      const standings = Object.entries(result.coins).sort((a, b) => b[1] - a[1]);
      potResult.append(ctx.el('div', '', `Coins after payout: ${standings.map(([pid, coins]) => `${name(pid)} ${coins}`).join(' · ')}`));
    }
    if (sc.solo) box.append(ctx.el('div', 'hint left', `Solo goal: ${sc.goal} cargo`));
    if (sc.solo && sc.seats[0] === S.me.id && !!ctx.act) soloBest($('scBest'), `shipcrew.best.${sc.rounds}`, `${S.code}#${S.gameNo}`, sc.scores[S.me.id] ?? 0, S.phase === 'over', { fmt: (v) => `${v} cargo` });
  }

  const turnText = (s) => s.phase !== 'playing' || s.turn !== s.me.id ? null
    : !s.shipcrew.rolls ? '🚢 Roll!' : s.shipcrew.loaded ? '🚢 Reroll or dock?' : '🚢 Roll again';

  return { mount, render, turnText };
})();
