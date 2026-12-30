// Speed: your rival's hand across the top, the two centre piles in the middle, your hand at the bottom.
// Tap a card to play it; if it fits both piles it lifts, and you tap the pile you want.
UI.speed = (() => {
  let facing = false;
  try { facing = !!localStorage.getItem('speed.facing'); } catch {}
  let S, ctx, chosen = null, seen = -1, seenRound = null, receivedAt = 0, tickTimer = 0, drag = null, stopDrag = null, dragged = false, streak = 0, lastMine = 0, prevTops = [];
  const SUIT = { S: '♠', H: '♥', D: '♦', C: '♣' };
  const RANKS = 'A23456789TJQK';
  const $ = (id) => document.getElementById(id);
  const fits = (c, top) => (S?.speed?.pairs ? [0, 1, 12] : [1, 12]).includes((RANKS.indexOf(c[0]) - RANKS.indexOf(top[0]) + 13) % 13);

  const face = (card, cls = '') => Cards.face(card, cls);

  function back(n, cls = '') {
    const f = ctx.el('span', `pc back ${cls}`);
    f.append(ctx.el('small', '', String(n)));
    return f;
  }

  function mount(main, side) {
    chosen = null; seen = -1; seenRound = null; drag = null; dragged = false;
    main.innerHTML = `<div class="sp">
      <div id="spThem" class="sp-row"></div>
      <div class="sp-table"><div id="spSide0" class="sp-side"></div><button id="spPile0" class="sp-pile"></button>
        <button id="spPile1" class="sp-pile"></button><div id="spSide1" class="sp-side"></div></div>
      <div id="spNote" class="sp-note"></div>
      <div id="spHand" class="sp-row sp-hand"></div>
      <div id="spMine" class="sp-mine"></div>
      <button id="spLayout" class="ghost-btn sp-layout" type="button"></button></div>`;
    $('spLayout').onclick = () => {
      facing = !facing;
      try { localStorage.setItem('speed.facing', facing ? '1' : ''); } catch {}
      layout();
    };
    layout();
    side.innerHTML = '<div class="panel"><h3>Speed</h3><div id="spScore"></div><p class="hint left" id="spRule">Cards fit one rank up or down, any suit. K and A wrap round. No turns!</p></div>';
    for (const k of [0, 1]) $(`spPile${k}`).onclick = () => { if (chosen) send(chosen, k); };
    tickTimer = setInterval(tick, 200);
  }

  // 🪞 two phones top to top: seat two's piles swap sides, so each pile lies in one place across both phones.
  // Only the arrangement changes; a pile keeps its number, so a tap or a drop plays the same card either way.
  function layout() {
    const box = document.querySelector('.sp');
    if (!box) return;
    box.classList.toggle('face', facing);
    box.classList.toggle('far', facing && S?.speed?.me === 1);
    $('spLayout').textContent = facing ? '🪞 Face to face: on' : '🪞 Face to face: off';
    $('spLayout').setAttribute('aria-pressed', String(facing));
  }

  // both stocks drawn the same way from the same update: a bar that empties, and the count
  function stockBar(i) {
    const sp = S.speed, n = sp.stock[i], bar = ctx.el('span', 'sp-stock');
    const fill = ctx.el('i'); fill.style.width = `${100 * n / (sp.stockFull || 15)}%`;
    bar.append(fill, ctx.el('b', '', `🂠 ${n}`));
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', `${i === sp.me ? 'Your' : `${ctx.player(sp.seats[i])?.name ?? '?'}'s`} stock: ${n} cards`);
    return bar;
  }

  function unmount() { clearInterval(tickTimer); stopDrag?.(); drag?.ghost?.remove(); drag = null; dragged = false; }

  // drag a card onto a pile: a floating copy follows the finger (hand re-renders can't drop it);
  // letting go over a pile plays there, anywhere else cancels. A plain tap still works as before.
  function startDrag(e, card) {
    if (!live() || e.button > 0 || drag) return;
    const r = e.currentTarget.getBoundingClientRect();
    drag = { card, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, ghost: null };
    const move = (ev) => {
      if (!drag) return;
      if (!drag.ghost) {
        if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 10) return;
        drag.ghost = face(card, 'big-card sp-ghost');
        document.body.append(drag.ghost);
        dragged = true; chosen = null; paint();
      }
      drag.ghost.style.left = `${ev.clientX - drag.dx}px`; drag.ghost.style.top = `${ev.clientY - drag.dy}px`;
      const over = document.elementFromPoint?.(ev.clientX, ev.clientY)?.closest?.('.sp-pile');
      for (const k of [0, 1]) $(`spPile${k}`)?.classList.toggle('over', over?.id === `spPile${k}`);
    };
    const up = (ev) => {
      stopDrag?.();
      const d = drag; drag = null;
      if (!d?.ghost) return;
      setTimeout(() => { dragged = false; }, 0);  // swallow only the click that ends this drag
      d.ghost.remove();
      for (const k of [0, 1]) $(`spPile${k}`)?.classList.remove('over');
      const over = ev.type === 'pointerup' && document.elementFromPoint?.(ev.clientX, ev.clientY)?.closest?.('.sp-pile');
      if (over && live() && S.speed.hand.includes(d.card)) send(d.card, +over.id.slice(-1)); else paint();
    };
    stopDrag = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      stopDrag = null;
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  const live = () => S?.phase === 'playing' && S.speed.stage === 'play' && S.speed.me != null && !!ctx.act;

  let runAt = 0, run = 0;  // 🔥 cards slapped in quick succession
  function send(card, pile) {
    chosen = null;
    paint();
    ctx.act('play', { card, pile }).then(() => {
      const now = performance.now();
      run = now - runAt < 2200 ? run + 1 : 1;
      runAt = now;
      if (run >= 3) { try { Kit.callout(`🔥 COMBO ×${run}`, run >= 5 ? 'gold' : 'good', { ms: 800 }); } catch {} if (run === 3 || run === 5) ctx.sfx('tag'); }
    }).catch((err) => { ctx.toast(err?.message || 'Too slow!'); });
  }

  function tap(card) {
    if (!live()) return;
    const sp = S.speed;
    const ok = [0, 1].filter((k) => fits(card, sp.piles[k]));
    if (!ok.length) { chosen = null; paint(); return ctx.toast("That card doesn't fit either pile."); }
    if (ok.length === 1) return send(card, ok[0]);
    chosen = chosen === card ? null : card;
    paint();
  }

  function tick() {
    if (!S?.speed || !$('spNote')) return;
    const sp = S.speed;
    const left = sp.wait == null ? 0 : Math.max(0, sp.wait - (performance.now() - receivedAt) / 1000);
    let note = '';
    if (S.phase !== 'playing') note = sp.result;
    else if (sp.stage === 'between') note = `${sp.result} Next round in ${Math.ceil(left)}…`;
    else if (sp.stuck) note = `🔄 Nobody can play — flipping in ${Math.ceil(left)}…`;
    else if (chosen) note = 'It fits both piles: tap one.';
    $('spNote').textContent = note;
  }

  function paint() {
    const sp = S.speed;
    const hand = $('spHand'); hand.innerHTML = '';
    for (const card of sp.hand) {
      const ok = live() && sp.piles.some((t) => fits(card, t));
      const b = ctx.el('button', 'card-btn' + (ok ? ' ok' : '') + (chosen === card ? ' chosen' : ''));
      b.append(face(card, 'big-card'));
      b.disabled = !live();
      b.setAttribute('aria-label', `${card[0] === 'T' ? '10' : card[0]} of ${SUIT[card[1]]}${ok ? ', playable' : ''}`);
      b.onclick = () => { if (dragged) { dragged = false; return; } tap(card); };
      b.onpointerdown = (e) => startDrag(e, card);
      if (drag?.ghost && drag.card === card) b.classList.add('lifted');
      hand.append(b);
    }
    for (const k of [0, 1]) {
      const pile = $(`spPile${k}`);
      pile.classList.toggle('target', !!chosen && fits(chosen, sp.piles[k]));
      pile.disabled = !chosen;
    }
    tick();
  }

  function render(s, c) {
    S = s; ctx = c; receivedAt = performance.now();
    const sp = S.speed, me = sp.me ?? 0, them = 1 - me;
    if (chosen && !sp.hand.includes(chosen)) chosen = null;
    const rival = ctx.player(sp.seats[them]);

    const top = $('spThem'); top.innerHTML = '';
    const tag = ctx.el('div', 'sp-who', `${rival?.name ?? '?'} · ${sp.hands[them] + sp.stock[them]} cards left${sp.streak && sp.run?.[them] > 0 ? ` · 🔥 ${sp.run[them]}/3` : ''}`);
    tag.style.color = rival?.color ?? 'inherit';
    top.append(tag, stockBar(them));
    layout();
    for (let i = 0; i < sp.hands[them]; i++) top.append(back('', 'small'));

    const flipped = seen !== -1 && sp.round === seenRound && sp.seq !== seen && !sp.last;
    for (const k of [0, 1]) {
      const pile = $(`spPile${k}`); pile.innerHTML = '';
      const fresh = sp.seq !== seen && sp.last && sp.last[2] === k;
      if (fresh && seen !== -1) {
        slap();
        // a streak: my own plays coming fast, one after another
        const now = performance.now();
        if (sp.last[0] === me) {
          streak = now - lastMine < 1800 ? streak + 1 : 1;
          lastMine = now;
          if (streak >= 3) { ctx.sfx('rise', streak); Kit.flyText(pile, `🔥 ×${streak}`, 'gold'); }
          if (streak === 6) Kit.callout('On fire!', 'gold', { ms: 1000 });
        } else if (sp.last[0] === them) {
          // the rival just beat me to a pile I could have used: a near miss flash
          if (sp.hand.some((c2) => fits(c2, prevTops[k] || ''))) { pile.classList.remove('near'); void pile.offsetWidth; pile.classList.add('near'); }
        }
      }
      const flipAnimation = flipped && sp.piles[k] !== prevTops[k] && (typeof motionOK !== 'function' || motionOK());
      pile.append(face(sp.piles[k], 'big-card' + (fresh ? ' toss' : '') + (flipAnimation ? ' sp-flip' : '')));
      // the rival's card sails over from their side of the table
      if (fresh && seen !== -1 && sp.last[0] === them) Kit.fly(top.querySelector('.pc.back:last-child') || top, pile.firstElementChild, { ms: 260 });
      pile.setAttribute('aria-label', `Pile ${k + 1}: ${sp.piles[k][0] === 'T' ? '10' : sp.piles[k][0]} of ${SUIT[sp.piles[k][1]]}`);
      const sideEl = $(`spSide${k}`); sideEl.innerHTML = '';
      if (sp.side[k]) sideEl.append(back(sp.side[k], 'small'));
    }
    seen = sp.seq; seenRound = sp.round;
    prevTops = [...sp.piles];
    if (sp.pairs) $('spRule').textContent = 'Cards fit one rank up or down, or 👯 the same rank, any suit. K and A wrap round. No turns!';

    $('spMine').textContent = sp.me == null ? '' : `${sp.hands[me] + sp.stock[me]} cards to go${sp.streak && sp.run?.[me] > 0 ? ` · 🔥 ${sp.run[me]}/3` : ''}`;
    if (sp.me != null) $('spMine').prepend(stockBar(me));
    const score = $('spScore'); score.innerHTML = '';
    for (const i of [0, 1]) {
      const p = ctx.player(sp.seats[i]);
      const row = ctx.el('div', 'seat-row');
      const dot = ctx.el('span', 'dot'); dot.style.background = p?.color ?? '#777';
      row.append(dot, ctx.el('span', '', `${p?.name ?? '?'}: ${sp.hands[i] + sp.stock[i]} cards` + (sp.rounds > 1 ? ` · ${sp.wins[i]} round${sp.wins[i] === 1 ? '' : 's'}` : '')));
      score.append(row);
    }
    if (sp.rounds > 1) score.append(ctx.el('div', 'hint left', `Round ${sp.round} · first to ${sp.rounds} wins`));
    paint();
  }

  const turnText = (s) => s.phase !== 'playing' ? null
    : s.speed.me == null ? '⚡ Watching Speed' : s.speed.stage === 'between' ? '⚡ Next round soon…' : '⚡ Go go go!';
  const myMove = (s) => s.phase === 'playing' && s.speed.stage === 'play' && s.speed.me != null;

  return { mount, render, unmount, turnText, myMove, ownSounds: true };
})();
