// Dice Brawl: the brawlers (health bars and shields), five combat dice (tap to hold; skulls lock), and
// Roll / Fight. With damage to deal, tap a rival to pick the target before you fight.
UI.brawl = (() => {
  let S, ctx, hold = new Set(), target = null, turnKey = '', rollKey = '', seenLast = -1;
  const $ = (id) => document.getElementById(id);
  const SPECIAL = { quake: '🌋 Quake', flurry: '⚔️ Flurry', fortress: '🏯 Fortress', wind: '💗 Second Wind' };
  const NAME = { 1: 'skull', 2: 'sword', 3: 'sword', 4: 'smash', 5: 'shield', 6: 'heart' };

  function mount(main, side) {
    hold = new Set(); target = null; turnKey = ''; rollKey = ''; seenLast = -1;
    main.innerHTML = `<div class="brw">
      <div id="brwPick" class="brw-pick" hidden></div>
      <div id="brwTurn" class="brw-turn"></div>
      <div id="brwRing" class="brw-ring"></div>
      <div id="brwTally" class="brw-tally"></div>
      <div id="brwPreview" class="brw-preview"></div>
      <div class="ya-tray"><div id="brwDice" class="brw-dice"></div></div>
      <div class="row brw-actions"><button id="brwRoll" class="primary big"></button><button id="brwFight" class="big danger"></button><button id="brwBreak" class="big danger" hidden>🛡️ Guard Break</button><button id="brwGamble" class="big" hidden>🎰 Reroll one 💀</button></div>
      <p id="brwHint" class="hint"></p>
      <div id="brwLast" class="brw-last"></div></div>`;
    const face = (n, f, text) => `<li><span class="brw-die mini f${f}">${Dice.art(n)}</span><span>${text}</span></li>`;
    side.innerHTML = `<div class="panel"><h3>The faces</h3><ul class="brw-legend">${face('skull', 1, '<b>Skull</b>: locks. Three backfire: −2 ❤️')}${face('sword', 2, '<b>Sword</b> (two faces): 1 hit')}${face('smash', 4, '<b>Smash</b>: 2 hits. Three hit everyone')}${face('shield', 5, '<b>Shield</b>: blocks 1 until your next turn')}${face('heart', 6, '<b>Heart</b>: heals 1')}</ul>
      <div id="brwSpecials" hidden><h3>Specials</h3><ul class="rules"><li>⚔️ ×4 <b>Flurry</b>: ignores every 🛡️</li><li>💥 ×3 <b>Quake</b>: hits everyone</li><li>🛡️ ×3 <b>Fortress</b>: 1 more 🛡️, and a parry costs the attacker 2</li><li>❤️ ×3 <b>Second Wind</b>: heal up to 3 past your starting health</li></ul></div></div>`;
    // #2376 the combat log, and #2377 a practice that never touches the match
    const extra = document.createElement('div');   // no ctx yet: render() brings it
    extra.className = 'panel';
    extra.innerHTML = `<details id="brwLog" open hidden><summary>📜 Combat log</summary><ol id="brwLogList" class="brw-log"></ol></details>
      <details id="brwPractice"><summary>🎓 Practice: skulls and the 4th roll (nothing counts)</summary>
        <p class="hint left">Roll here as much as you like: no health, points or turns are touched.</p>
        <label class="check"><input type="checkbox" id="brwPLow"> 🩸 Pretend I'm on 3 ❤️ or less (a 4th roll)</label>
        <div class="row"><button id="brwPRoll" type="button">🎲 Roll</button><button id="brwPEx" type="button" class="ghost-btn">▶ Show an example</button></div>
        <div id="brwPDice" class="hint left" aria-live="polite"></div></details>`;
    side.append(extra);
    let pd = [], pr = 0;
    const SK = '💀', FACES = ['💀', '⚔️', '⚔️', '💥', '🛡️', '❤️'];
    const pMax = () => ($('brwPLow').checked ? 4 : 3);
    const pSay = (t) => { $('brwPDice').textContent = t; };
    $('brwPRoll').onclick = () => {
      if (!pd.length || pr >= pMax() || pd.filter((f) => f === SK).length >= 3) { pd = []; pr = 0; }
      pd = Array.from({ length: 5 }, (_, k) => (pd[k] === SK ? SK : FACES[Math.floor(Math.random() * 6)]));   // skulls stay locked
      pr += 1;
      const sk = pd.filter((f) => f === SK).length;
      pSay(`Roll ${pr} of ${pMax()}: ${pd.join(' ')}. ` + (sk >= 3 ? '💀 Three skulls: backfire! You would lose 2 ❤️ and your turn. Roll again to start over.'
        : `${sk} skull${sk === 1 ? '' : 's'} locked.` + (pr < pMax() ? ` ${pMax() - pr} roll${pMax() - pr > 1 ? 's' : ''} left${pr === 3 ? ' (🩸 your comeback roll)' : ''}.` : ' No rolls left: you would fight with these.')));
    };
    $('brwPEx').onclick = () => pSay('Example: roll 1 → 💀 ⚔️ 💥 🛡️ ❤️ (one skull, locked). Roll 2 → 💀 💀 ⚔️ 💥 ❤️: two skulls; a third backfires, so fighting now is safe. '
      + 'Roll 3 → 💀 💀 💀 ⚔️ ❤️: backfire, −2 ❤️ and the turn ends. At 3 ❤️ or less you get a 4th roll, a comeback chance, but the same three-skull rule applies.');
    $('brwRoll').onclick = () => ctx.quiet(ctx.act('roll', { hold: [...hold] }));
    $('brwFight').onclick = () => ctx.quiet(ctx.act('fight', { target }));
    $('brwGamble').onclick = () => ctx.quiet(ctx.act('gamble'));
    $('brwBreak').onclick = () => ctx.quiet(ctx.act('fight', { target, guardBreak: true }));
  }

  function render(s, c) {
    S = s; ctx = c;
    const b = S.brawl;
    paintPick(b);
    $('brwSpecials').hidden = !b.fighters;
    const mine = ctx.myTurn && !!ctx.act && S.phase === 'playing';
    const key = `${S.turn}|${b.seats.length}`;
    if (key !== turnKey) { turnKey = key; hold = new Set(); target = null; }
    const who = ctx.player(S.turn);
    $('brwTurn').textContent = S.phase !== 'playing' || b.stage === 'pick' ? '' : `${mine ? 'Your turn' : `${who?.name ?? '?'}'s turn`} · ${'🎲'.repeat(b.maxRolls - b.rolls) || 'no rolls left'}`;

    const t = b.tally;
    const quake = t && t.smash >= 3, needTarget = mine && t && t.dmg > 0 && !quake;
    const alive = b.seats.filter((pid) => (b.hp[pid] ?? 0) > 0);
    const myFighter = b.fighter?.[S.turn] ?? null, pierce = t?.pierce ?? 0;
    const lands = (pid) => Math.max(0, t.dmg - Math.max(0, (b.guard[pid] ?? 0) - pierce));   // what a hit on them does
    if (needTarget && (!target || target === S.me.id || !alive.includes(target))) {
      // default: the rival you'd knock out, else the weakest
      const rivals = alive.filter((pid) => pid !== S.me.id);
      target = rivals.find((pid) => lands(pid) >= b.hp[pid]) ?? rivals.sort((x, y) => b.hp[x] - b.hp[y])[0] ?? null;
    }

    const breakCost = b.guardBreakCost;
    const canBreak = needTarget && t.skulls < 3 && breakCost > 0 && t.shield >= breakCost && b.guard[target] > pierce && b.guard[target] < t.dmg + breakCost + pierce;
    $('brwBreak').hidden = !canBreak;
    $('brwGamble').hidden = !(mine && b.gamble && t?.skulls);
    $('brwGamble').textContent = '🎰 Reroll one 💀';

    // the ring of brawlers
    const ring = $('brwRing'); ring.innerHTML = '';
    for (const pid of b.seats) {
      const p = ctx.player(pid); if (!p) continue;
      const hp = b.hp[pid] ?? 0, out = hp <= 0;
      const card = ctx.el('button', 'brw-fighter' + (S.turn === pid ? ' turn' : '') + (out ? ' out' : '') + (needTarget && pid === target ? ' target' : ''));
      card.dataset.k = pid;
      card.disabled = !needTarget || pid === S.me.id || out;
      const icon = b.stage !== 'pick' && b.icons?.[b.fighter?.[pid]];
      const name = ctx.el('b', '', (icon ? icon + ' ' : '') + p.name); name.style.color = p.color;
      const bar = ctx.el('div', 'brw-bar'); const fill = ctx.el('i'); fill.style.width = `${Math.min(1, Math.max(0, hp) / b.maxHp) * 100}%`;
      fill.classList.toggle('low', hp <= b.maxHp / 3); fill.classList.toggle('over', hp > b.maxHp); bar.append(fill);
      card.append(name, bar, ctx.el('span', 'brw-hp', out ? '☠️ out' : `❤️ ${hp}` + (b.guard[pid] ? ` · ${b.fort?.includes(pid) ? '🏯' : '🛡️'} ${b.guard[pid]}` : '') + (b.stage === 'pick' ? (b.picked.includes(pid) ? ' · ✅' : ' · 🤔') : '')));
      if (needTarget && pid === target) card.append(ctx.el('span', 'brw-aim', `🎯 −${lands(pid)}`));
      card.onclick = () => { target = pid; render(S, ctx); };
      ring.append(card);
    }

    $('brwTally').textContent = !t ? '' : t.skulls >= 3 ? '💀💀💀 Backfire!'
      : [t.dmg ? `⚔️ ${t.dmg} damage${quake ? ' to EVERYONE 🌋' : ''}` : '', t.guard ? `🛡️ ${t.guard}` : '', t.heal ? `❤️ +${t.heal}` : '', t.skulls ? `💀 ${t.skulls}/3` : '', ...(t.specials || []).filter((k) => k !== 'quake').map((k) => SPECIAL[k])].filter(Boolean).join(' · ');

    // ⚔️ combat preview (mirrors preview() in games/brawl.py): fighting now on the chosen target, and
    // the average of every way the unheld dice could land, with the backfire and quake chances
    const pv = $('brwPreview'); pv.innerHTML = '';
    if (mine && t && t.skulls < 3) {
      const guards = Object.fromEntries(alive.filter((pid) => pid !== S.me.id).map((pid) => [pid, b.guard[pid] ?? 0]));
      // no damage showing yet: aim the reroll forecast at the weakest rival (the default pick)
      const aim = target ?? Object.keys(guards).sort((x, y) => b.hp[x] - b.hp[y])[0] ?? null;
      const P = preview(b.dice, b.rolls < b.maxRolls ? hold : new Set(b.dice.keys()), guards, aim, b.maxHp - (b.hp[S.me.id] ?? 0), myFighter, b.fighters);
      const fmt = (o, avg) => {
        const n = (v) => avg ? v.toFixed(1) : String(v);
        return [`⚔️ ${n(o.dmg)} dmg${o.quake === 1 ? ' 🌋' : ''}`, `🛡️ ${n(o.guard)}`, `❤️ +${n(o.heal)}`].join(' · ');
      };
      pv.append(ctx.el('div', '', `👊 Fight now${P.now.quake ? ' (quake)' : t.dmg ? ` on ${ctx.player(aim)?.name ?? '…'}` : ''}: ${fmt(P.now)}`));
      if (canBreak) {
        const dmg = Math.max(0, t.dmg - Math.max(0, guards[target] - breakCost - pierce));
        pv.append(ctx.el('div', '', `🛡️ Guard Break: ${fmt({ ...P.now, dmg, guard: P.now.guard - breakCost })}`));
      }
      if (P.reroll) {
        const R = P.reroll, pct = (v) => `${Math.round(v * 100)}%`;
        const row = ctx.el('div', '', `🎲 Reroll ${P.free}${Object.keys(guards).length > 1 && aim ? ` (on ${ctx.player(aim)?.name ?? '…'})` : ''}, likely: ${fmt(R, true)} · `);
        row.append(ctx.el('b', R.backfire >= 0.25 ? 'brw-risk' : '', `💀 backfire ${pct(R.backfire)}`), ` · 🌋 quake ${pct(R.quake)}`);
        pv.append(row);
      }
    }

    const rk = `${S.turn}|${b.n}`, fresh = b.dice.length && rk !== rollKey && rollKey !== '';
    rollKey = rk;
    const tray = $('brwDice'); tray.innerHTML = '';
    const canHold = mine && b.dice.length && b.rolls < b.maxRolls;
    // the dice that make a special glow, so you can see it before you commit
    const glows = new Set((t && t.skulls < 3 ? t.specials || [] : []).flatMap((k) => ({ quake: [4], flurry: [2, 3], fortress: [5], wind: [6] }[k])));
    const nodes = b.dice.map((v, i) => {
      const skull = v === 1;
      const d = ctx.el('button', 'brw-die f' + v + (skull ? ' locked' : hold.has(i) ? ' held' : '') + (glows.has(v) ? ' glow' : ''));
      d.innerHTML = Dice.art(NAME[v]);
      d.disabled = !canHold || skull;
      d.setAttribute('aria-label', `${NAME[v]}${skull ? ', locked' : hold.has(i) ? ', held' : ''}`);
      d.onclick = () => { hold.has(i) ? hold.delete(i) : hold.add(i); render(S, ctx); };
      tray.append(d);
      return d;
    });
    if (!b.dice.length) for (let i = 0; i < 5 && b.stage !== 'pick'; i++) tray.append(ctx.el('span', 'brw-die blank', '·'));
    if (fresh) Dice.roll(nodes);

    const free = b.dice.filter((v) => v !== 1).length;
    $('brwRoll').hidden = !mine || b.rolls >= b.maxRolls;
    $('brwRoll').disabled = b.dice.length > 0 && hold.size >= free;
    $('brwRoll').textContent = !b.dice.length ? '🎲 Roll' : `🎲 Reroll ${free - hold.size}`;
    $('brwFight').hidden = !mine || !b.dice.length;
    $('brwFight').textContent = quake ? '🌋 Quake!' : t && t.dmg ? `👊 Hit ${ctx.player(target)?.name ?? '…'}` : '👊 Done';
    $('brwHint').textContent = !mine ? '' : !b.dice.length ? 'Roll five combat dice.' : b.rolls < b.maxRolls ? 'Tap dice to hold them, then reroll the rest — or fight now.' : 'No rolls left: fight!';

    const logBox = $('brwLog'), lines = b.combat || [];
    logBox.hidden = !lines.length;
    $('brwLogList').replaceChildren(...lines.slice().reverse().map((t) => ctx.el('li', '', t)));
    const last = $('brwLast'); last.innerHTML = '';
    if (b.last) {
      const L = b.last, p = ctx.player(L.by);
      if (L.n !== seenLast && seenLast !== -1) {
        impact(L, ring);
        if (L.backfire) Kit.callout('💀 Backfire!', 'bad', { ms: 1200 });
        else if (L.quake) Kit.callout('🌋 QUAKE!', 'gold', { sound: 'boom' });
        for (const [pid, [dmg]] of Object.entries(L.hits || {})) if (dmg) Kit.flyText(ring.querySelector(`[data-k="${pid}"]`), `−${dmg}`, 'bad');
        if (L.heal) Kit.flyText(ring.querySelector(`[data-k="${L.by}"]`), `+${L.heal}`, 'good');
      }
      seenLast = L.n;
      const name = ctx.el('b', '', p?.name ?? '?'); name.style.color = p?.color ?? 'inherit';
      const hits = Object.entries(L.hits || {}).map(([pid, [d, bl]]) => `${ctx.player(pid)?.name ?? '?'} −${d}${bl ? ` (🛡️${bl})` : ''}`);
      const what = L.backfire ? ' backfired: −2 ❤️' : ' ' + ([L.guardBreak ? 'broke guard' : '', hits.length ? 'hit ' + hits.join(', ') : '', L.heal ? `healed ${L.heal}` : '', L.shield ? `🛡️ ${L.shield}` : '', ...(L.specials || []).map((k) => SPECIAL[k])].filter(Boolean).join(' · ') || 'did nothing much');
      last.append(name, ctx.el('span', '', what));
    }
  }

  // 🥊 everyone picks a fighter at once; yours can change until the last player has chosen
  function paintPick(b) {
    const box = $('brwPick'), on = b.stage === 'pick' && S.phase === 'playing';
    box.hidden = !on;
    document.querySelector('.brw')?.classList.toggle('picking', on);
    if (!on) { box.replaceChildren(); return; }
    const mine = b.fighter?.[S.me.id], canPick = b.seats.includes(S.me.id) && !S.me.spectator && !S.me.eliminated && !!ctx.act;
    if (!box.childElementCount) {
      box.append(ctx.el('h3', '', '🥊 Pick your fighter'));
      const grid = ctx.el('div', 'brw-roster');
      for (const f of b.roster) {
        const c = ctx.el('button', 'brw-pickme');
        c.dataset.f = f.id;
        c.append(ctx.el('span', 'big-icon', f.icon), ctx.el('b', '', f.name), ctx.el('small', '', f.text));
        c.onclick = () => ctx.quiet(ctx.act('pick', { fighter: f.id }));
        grid.append(c);
      }
      box.append(grid, ctx.el('p', 'hint brw-wait'));
    }
    for (const c of box.querySelectorAll('.brw-pickme')) {
      c.disabled = !canPick; c.classList.toggle('on', c.dataset.f === mine); c.setAttribute('aria-pressed', String(c.dataset.f === mine));
    }
    const wait = b.seats.filter((pid) => (b.hp[pid] ?? 0) > 0 && !b.picked.includes(pid)).map((pid) => ctx.player(pid)?.name).filter(Boolean);
    box.querySelector('.brw-wait').textContent = wait.length ? `Waiting for: ${wait.join(', ')}` : '';
  }

  // 💥 the blow lands: the attacker lunges at whoever was hit, they reel, a parry clangs and a knockout slams
  function impact(L, ring) {
    const card = (pid) => ring.querySelector(`[data-k="${pid}"]`), from = card(L.by), hit = Object.entries(L.hits || {});
    const hurt = (n, big, delay = 0) => motionOK() && n?.animate?.([0, big ? -11 : -6, big ? 9 : 5, big ? -6 : -3, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x / 5}deg)` })), { duration: big ? 460 : 300, delay });
    if (L.backfire) { hurt(from, true); ctx.shake?.('soft'); ctx.buzz(60); }
    if (hit.length && from && motionOK()) {
      const a = from.getBoundingClientRect(), z = (hit.length === 1 && card(hit[0][0]) || ring).getBoundingClientRect();
      const dx = (z.left + z.width / 2 - a.left - a.width / 2) * 0.35, dy = L.quake ? -26 : (z.top + z.height / 2 - a.top - a.height / 2) * 0.35;
      from.style.zIndex = 2;
      from.animate?.([{ transform: 'none' }, { transform: `translate(${-dx * 0.25}px, ${-dy * 0.25}px)`, offset: 0.25 }, { transform: `translate(${dx}px, ${dy}px) scale(1.06)`, offset: 0.5 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
    }
    for (const [pid, [dmg]] of hit) {
      const n = card(pid), bite = L.parried?.[pid];
      if (dmg) hurt(n, dmg >= 4 || L.quake, 200);
      else if (bite) { Kit.stamp(n, '🛡️ CLANG!', 'good', 1000); hurt(from, false, 260); Kit.flyText(from, `−${bite}`, 'bad'); }
    }
    const top = Math.max(0, ...hit.map(([, [d]]) => d));
    if (top) { ctx.sfx(top >= 4 ? 'boom' : 'pop'); ctx.buzz(top >= 4 ? 50 : 20); }
    if (L.quake || top >= 6) ctx.shake?.('hard');
    for (const pid of L.ko || []) {
      Kit.stamp(card(pid), '☠️ K.O.', 'bad', 1500);
      if (motionOK()) card(pid)?.animate?.([{ transform: 'scale(1.18)', filter: 'brightness(2.2)', opacity: 1 }, { transform: 'scale(.94) rotate(-3deg)', offset: 0.45, opacity: 1 }, { transform: 'none' }], { duration: 620, delay: 200, easing: 'ease-out' });
      ctx.shake?.('hard'); ctx.buzz([70, 40, 120]);
    }
  }

  // mirrors hand() and outcome() in games/brawl.py (tests/brawl_parity.py compares them on every hand)
  function outcome(dice, guards, target, missing, fighter = null, specials = false) {
    const n = (...f) => dice.filter((v) => f.includes(v)).length;
    const sk = n(1), sw = n(2, 3), sm = n(4), sh = n(5), he = n(6);
    if (sk >= 3) return { backfire: 1, quake: 0, dmg: 0, guard: 0, heal: 0 };
    const quake = sm >= 3, base = sw + 2 * sm;
    const raw = base + (fighter === 'berserker' && base ? sk : 0);
    const pierce = specials && sw >= 4 ? 99 : fighter === 'duelist' && !quake ? 1 : 0;
    const hit = quake ? Object.keys(guards) : raw && target in guards ? [target] : [];
    const heal = Math.min(he, Math.max(0, missing + (specials && he >= 3 ? 3 : 0)));
    return { backfire: 0, quake: quake ? 1 : 0, dmg: hit.reduce((a, q) => a + Math.max(0, raw - Math.max(0, guards[q] - pierce)), 0),
      guard: sh + (specials && sh >= 3 ? 1 : 0) + (fighter === 'druid' ? he - heal : 0), heal };
  }

  function preview(dice, hold, guards, target, missing, fighter, specials) {
    const now = outcome(dice, guards, target, missing, fighter, specials);
    const free = dice.map((v, i) => i).filter((i) => dice[i] !== 1 && !hold.has(i));
    if (!free.length) return { now, reroll: null, free: 0 };
    const tot = { backfire: 0, quake: 0, dmg: 0, guard: 0, heal: 0 }, n = 6 ** free.length;
    for (let code = 0; code < n; code++) {
      const d = [...dice];
      free.forEach((i, k) => { d[i] = Math.floor(code / 6 ** k) % 6 + 1; });
      const o = outcome(d, guards, target, missing, fighter, specials);
      for (const k in tot) tot[k] += o[k];
    }
    for (const k in tot) tot[k] /= n;
    return { now, reroll: tot, free: free.length };
  }

  const picking = (s) => s.phase === 'playing' && s.brawl?.stage === 'pick' && s.brawl.seats.includes(s.me.id) && !s.me.spectator && !s.me.eliminated;
  const turnText = (s) => s.phase === 'playing' && s.brawl.stage === 'pick' ? (picking(s) && !s.brawl.fighter?.[s.me.id] ? '🥊 Pick your fighter' : '🥊 Fighters are being picked') : s.phase !== 'playing' || s.turn !== s.me.id ? null : !s.brawl.dice.length ? '⚔️ Roll!' : '⚔️ Hold, reroll or fight';

  const myMove = (s) => picking(s) ? !s.brawl.fighter?.[s.me.id] : s.phase === 'playing' && s.turn === s.me.id;
  return { mount, render, turnText, myMove, outcome };
})();
