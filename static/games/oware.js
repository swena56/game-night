// Oware: two rows of six pits drawn from your side (your row at the bottom, sowing runs left to right
// along it and back along the top). Seeds lie scattered in each pit (up to 20, with the count beside);
// a sowing drops them in one pit at a time along its path (#56).
UI.oware = (() => {
  let S, ctx, shownKey = null, prevPits = null, fedNote = false, previewMode = false, previewFrom = null;
  const MAX_SHOWN = 20, STEP = 0.11;  // seconds between seeds as a sowing plays out
  const $ = (id) => document.getElementById(id);

  function mount(main, side) {
    shownKey = null; previewMode = false; previewFrom = null;
    // rows, stores and pits are labelled, and the flow arrows show the way seeds travel (#16)
    main.innerHTML = `<div class="ow"><div class="ow-store" id="owTheirs"><b></b><small></small></div>
      <div class="ow-mid"><div class="ow-label" id="owTopLabel"></div>
        <div class="ow-board"><div class="ow-row" id="owTop"></div><div class="ow-row" id="owBottom"></div></div>
        <div class="ow-label" id="owBottomLabel"></div></div>
      <div class="ow-store" id="owMine"><b></b><small>You</small></div></div>
      <button id="owPreviewToggle" class="ow-preview-toggle" type="button" aria-pressed="false">🔍 Preview sow</button>
      <p id="owHint" class="hint"></p><div id="owUndo" class="row center"></div>`;
    side.innerHTML = `<div class="panel"><div id="owSeats"></div><div id="owReview" class="ow-review" hidden></div>
      <p class="hint left">Seeds travel counter-clockwise: along your row to the right, then back along the top.
      Your captures go in the store on the right (gold). On touch screens, turn on Preview sow, then tap a pit to inspect it; tap the same pit again to play.</p></div>`;
    $('owPreviewToggle').onclick = () => {
      previewMode = !previewMode;
      if (!previewMode) previewFrom = null;
      ctx.rerender();
    };
  }

  // what sowing `from` would do, by the server's rules: the pits that get seeds, where the last one lands,
  // and the rival pits it captures (none if that would take every rival seed)
  const sideOf = (seat) => (seat === 0 ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11]);
  function preview(pits, from, me, caps = [2, 3]) {
    const after = [...pits], reached = new Set();
    let left = after[from], i = from;
    after[from] = 0;
    while (left) { i = (i + 1) % 12; if (i === from) continue; after[i]++; reached.add(i); left--; }
    const theirs = sideOf(1 - me), taken = [];
    for (let j = i; theirs.includes(j) && caps.includes(after[j]); j--) taken.push(j);
    const all = theirs.reduce((t, j) => t + after[j], 0);
    const seeds = taken.reduce((t, j) => t + after[j], 0);
    return { reached, last: i, taken: seeds === all ? [] : taken, slam: taken.length > 0 && seeds === all, seeds };
  }

  // Seed k of a pit always sits in the same spot (a golden-angle spiral with a little jitter), so seeds
  // already there never move when more arrive, and the pit never changes size (#55, #57).
  function seedAt(i, k) {
    const a = k * 2.39996 + i, r = Math.min(36, 8.6 * Math.sqrt(k + 0.4)) + ((i * 7 + k * 13) % 5) - 2;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  }
  function pit(i, n, cls, drops) {
    const b = ctx.el('button', 'ow-pit ' + cls);
    b.dataset.i = i;
    b.setAttribute('aria-label', `${n} seed${n === 1 ? '' : 's'}`);
    const seeds = ctx.el('span', 'ow-seeds'), shown = Math.min(n, MAX_SHOWN);
    for (let k = 0; k < shown; k++) {
      const seed = ctx.el('i'), [x, y] = seedAt(i, k);
      seed.style.left = `${x}%`; seed.style.top = `${y}%`;
      const d = drops.length - (n - k);  // the newest seeds are the ones that just fell in
      if (d >= 0) { seed.className = 'drop'; seed.style.setProperty('--d', `${drops[d]}s`); }
      seeds.append(seed);
    }
    if (n > MAX_SHOWN) seeds.append(ctx.el('b', '', String(n)));
    b.append(seeds, ctx.el('small', '', String(n)), ctx.el('em', 'ow-num', String(i % 6 + 1)));
    return b;
  }

  // the pits a sowing dropped seeds into, with when each seed lands: {pit: [delay, ...]}
  function sowing(from, seeds) {
    const drops = {};
    for (let i = from, k = 0; k < seeds;) {
      i = (i + 1) % 12;
      if (i === from) continue;
      (drops[i] ||= []).push(+(k * STEP).toFixed(2));
      k++;
    }
    return drops;
  }

  // #2333 after the game: step through every sow; the board shows that move's sowing (animated when motion is on),
  // its last pit and the captured run, with 🌶️ fours named when Hot pits is on
  let step = null, stepGame = null;
  function reviewed(o0) {
    if (S.phase === 'playing' || !o0.trail?.length) { step = null; return o0; }
    if (stepGame !== S.gameNo) { stepGame = S.gameNo; step = null; }
    if (step == null) return o0;
    const m = o0.trail[step - 1];
    return { ...o0, pits: m.pits, stores: m.stores, last: [m.pit, m.captured, m.seeds], legal: [] };
  }
  function reviewBar(o0) {
    const box = $('owReview'); if (!box) return;
    box.hidden = S.phase === 'playing' || !o0.trail?.length;
    if (box.hidden) return;
    const N = o0.trail.length, at = step ?? N, m = o0.trail[at - 1];
    const go = (k) => { step = Math.max(1, Math.min(N, k)); if (step === N) step = null; render(S, ctx); };
    const btn = (label, title, k, off) => { const b = ctx.el('button', 'ghost-btn', label); b.title = b.ariaLabel = title; b.disabled = off; b.onclick = () => go(k); return b; };
    const pitNo = (j) => (j < 6 ? j + 1 : j - 5);
    const who = ctx.player(o0.seats[m.by])?.name ?? '?';
    const say = `Move ${at} of ${N}: ${who} sows ${m.seeds} from pit ${pitNo(m.pit)}, ending in ${m.end < 6 === m.pit < 6 ? 'their own' : 'the rival'} pit ${pitNo(m.end)}`
      + (m.took ? ` and captures ${m.took} from pit${m.captured.length > 1 ? 's' : ''} ${m.captured.map(pitNo).join(', ')}` : '') + (m.hot?.length ? ` (🌶️ ${m.hot.length} pit${m.hot.length > 1 ? 's' : ''} of 4)` : '') + '.';
    const line = ctx.el('p', 'hint left', say); line.setAttribute('aria-live', 'polite');
    box.replaceChildren(ctx.el('b', '', '🔁 Review'), btn('⏮', 'First move', 1, at === 1), btn('◀', 'Back a move', at - 1, at === 1), btn('▶', 'Forward a move', at + 1, at === N), btn('⏭', 'The end', N, at === N), line);
  }

  function render(s, c) {
    S = s; ctx = c;
    const o = reviewed(S.oware), me = o.me ?? 0, legal = new Set(o.legal);
    reviewBar(S.oware);
    // the viewer's row runs left to right along the bottom; the rival's runs right to left on top
    const bottom = me === 0 ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11];
    const top = (me === 0 ? [6, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5]).reverse();
    const [last, caught, seeds] = o.last || [-1, [], 0];
    const them = 1 - me;
    const key = JSON.stringify(o.last) + o.pits.join();
    const animate = shownKey != null && key !== shownKey && seeds > 0;
    shownKey = key;
    const drops = animate ? sowing(last, seeds) : {}, done = seeds * STEP;
    for (const [id, idx, mine] of [['owTop', top, false], ['owBottom', bottom, true]]) {
      const row = $(id); row.innerHTML = '';
      for (const i of idx) {
        const b = pit(i, o.pits[i], (mine ? 'mine' : 'theirs') + (legal.has(i) ? ' can' : '') + (i === last ? ' last' : '') + (caught.includes(i) ? ' caught' : ''), drops[i] || []);
        if (caught.includes(i)) b.style.setProperty('--cd', `${animate ? done : 0}s`);  // captures flash once the seeds have landed
        b.disabled = !legal.has(i) || !ctx.myTurn;
        b.onclick = () => {
          if (previewMode) {
            if (previewFrom === i) {
              previewMode = false; previewFrom = null; showPreview(null);
              return ctx.quiet(ctx.act('sow', { pit: i }));
            }
            previewFrom = i; showPreview(i); return;
          }
          ctx.quiet(ctx.act('sow', { pit: i }));
        };
        if (!b.disabled) {  // a mouse or keyboard shows the move before it's made
          b.onpointerenter = (e) => e.pointerType === 'mouse' && showPreview(i);
          b.onfocus = () => b.matches(':focus-visible') && showPreview(i);
          b.onpointerleave = b.onblur = () => showPreview(previewFrom);
        }
        row.append(b);
      }
    }
    // captured seeds fly into the mover's store once the sowing has landed
    if (animate && caught.length) {
      const mover = sideOf(0).includes(last) ? 0 : 1, store = $(mover === me ? 'owMine' : 'owTheirs');
      setTimeout(() => {
        caught.forEach((i, k) => {
          const seedsEl = document.querySelector(`.ow-pit[data-i="${i}"] .ow-seeds`);
          Kit.fly(seedsEl, store, { ms: 520, delay: k * 90, scale: 0.4 });
        });
        ctx.sfx('chip');
        setTimeout(() => { store.classList.remove('bump'); void store.offsetWidth; store.classList.add('bump'); ctx.sfx('good'); }, 520 + caught.length * 90);
      }, done * 1000 + 250);
    } else if (animate) setTimeout(() => ctx.sfx('place'), done * 1000);
    // each seed clicks as it drops in; a big harvest gets its moment
    if (animate) for (let k = 0; k < Math.min(seeds, 20); k++) setTimeout(() => ctx.sfx('tick'), k * STEP * 1000 + 80);
    const took = caught.reduce((t, i) => t + (prevPits?.[i] ?? 0) + (drops[i]?.length ?? 0), 0);
    if (animate && took >= 6) setTimeout(() => Kit.callout(`🌾 ${took} seeds!`, 'gold', { ms: 1300 }), done * 1000 + 700);
    prevPits = [...o.pits];
    // your rival's row is empty: this sowing has to give them seeds
    const rivalRow = (me === 0 ? [6, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5]).reduce((t, i) => t + o.pits[i], 0);
    const mustFeed = ctx.myTurn && S.phase === 'playing' && !rivalRow;
    if (mustFeed && !fedNote) Kit.callout('🤲 Feed your rival!', 'cool', { ms: 1400 });
    fedNote = mustFeed;
    // the stores fill with real seeds, as many as each side has captured
    for (const [id, n] of [['owMine', o.stores[me]], ['owTheirs', o.stores[them]]]) {
      const store = $(id); let pile = store.querySelector('.ow-seeds');
      if (!pile) { pile = ctx.el('span', 'ow-seeds ow-pile'); store.prepend(pile); }
      if (pile.childElementCount !== Math.min(n, 30)) {
        pile.innerHTML = '';
        // stacked from the bottom of the store, three abreast, each a little off the line
        for (let k = 0; k < Math.min(n, 30); k++) { const seed = ctx.el('i'); seed.style.left = `${22 + (k % 3) * 28 + ((k * 7) % 5) - 2}%`; seed.style.bottom = `${6 + Math.floor(k / 3) * 7}%`; pile.append(seed); }
      }
    }
    const rival = ctx.player(o.seats[them])?.name ?? 'Rival', rivalShort = rival.replace(/^🤖\s*/, '');
    $('owMine').querySelector('b').textContent = String(o.stores[me]);
    $('owTheirs').querySelector('b').textContent = String(o.stores[them]);
    $('owTheirs').querySelector('small').textContent = rivalShort;
    $('owMine').title = 'Your captured seeds'; $('owTheirs').title = `${rival}'s captured seeds`;
    const watching = o.me == null;
    $('owTopLabel').textContent = `◀ ${watching ? rival : rivalShort}'s row`;
    $('owBottomLabel').textContent = watching ? `${ctx.player(o.seats[me])?.name ?? '?'}'s row ▶` : 'Your row ▶';
    const info = $('owSeats'); info.innerHTML = '';
    o.seats.forEach((pid, i) => {
      const p = ctx.player(pid), row = ctx.el('div', 'seat-row');
      const disc = ctx.el('span', 'mini-disc'); disc.style.background = p?.color ?? '#777';
      row.append(disc, ctx.el('span', 'grow', `${p?.name ?? 'left'}${i === o.me ? ' (you)' : ''}`), ctx.el('b', '', `🌰 ${o.stores[i]}`));
      info.append(row);
    });
    baseHint = S.phase !== 'playing' ? ''
      : ctx.myTurn ? `Your turn: tap a glowing pit to sow it.${last >= 0 ? ` The blue ring is the pit ${rivalShort} last sowed from.` : ''}`
      : `${rivalShort} is thinking…`;
    if (S.phase === 'playing' && o.quiet >= o.quietLimit - 20) baseHint += ` ${o.quiet}/${o.quietLimit} moves without a capture; then each side keeps its row.`;
    $('owHint').textContent = baseHint;
    $('owPreviewToggle').hidden = !ctx.myTurn;
    $('owPreviewToggle').classList.toggle('on', previewMode);
    $('owPreviewToggle').setAttribute('aria-pressed', String(previewMode));
    $('owPreviewToggle').textContent = previewMode ? '🔍 Preview on · tap twice to sow' : '🔍 Preview sow';
    showPreview(previewFrom);
    undoRow($('owUndo'), S.oware.undo, S, ctx, S.oware.me != null);
  }

  let baseHint = '';
  function showPreview(from) {
    for (const b of document.querySelectorAll('.ow-pit')) b.classList.remove('gets', 'lands', 'takes');
    const o = S?.oware;
    if (from == null || !o || o.me == null) { $('owHint').textContent = baseHint; return; }
    const pv = preview(o.pits, from, o.me, o.caps), at = (i) => document.querySelector(`.ow-pit[data-i="${i}"]`);
    at(from)?.classList.add('ow-preview-selected');
    for (const i of pv.reached) at(i)?.classList.add('gets');
    at(pv.last)?.classList.add('lands');
    for (const i of pv.taken) at(i)?.classList.add('takes');
    const n = o.pits[from], mine = sideOf(o.me).includes(pv.last);
    const where = mine ? `your pit ${pv.last % 6 + 1}` : `their pit ${pv.last % 6 + 1}`;
    $('owHint').textContent = `Sow ${n} seed${n === 1 ? '' : 's'}: the last lands in ${where}`
      + (pv.taken.length ? ` and captures ${pv.seeds} (pits of ${o.caps?.includes(4) ? '2 to 4' : '2 or 3'})!`
        : pv.slam ? ' — that would take all their seeds, so it captures nothing.'
        : mine ? ' (captures only happen on their side).' : ' — no capture (it needs to make ' + (o.caps?.includes(4) ? '2, 3 or 4' : '2 or 3') + ').');
  }

  return { mount, render, ownSounds: true, testPreview: preview };
})();
