UI.boxes = (() => {
  // A wide grid lies the long way on the screen: across on a sideways phone, down on an upright one.
  let S, ctx, svg, size = '', prev = null, picked = null, combo = 0, comboBy = null, numberStyle = false;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);
  const hover = () => !!window.matchMedia?.('(hover: hover)').matches;  // mouse: click draws; touch: tap twice
  const landscape = () => !!window.matchMedia?.('(orientation: landscape)').matches;
  const layout = (b) => `${b.rows}x${b.cols}:${b.rows !== b.cols && (b.cols > b.rows) !== landscape()}`;
  const onTurn = () => { if (S && layout(S.boxes) !== size) ctx.rerender(); };
  const node = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    parent?.append(e);
    return e;
  };

  function mount(main, side) {
    size = ''; prev = null; picked = null;
    try { numberStyle = localStorage.getItem('boxes-number-style') === '1'; } catch { numberStyle = false; }
    main.innerHTML = '<div class="bx-wrap"><svg class="bx-board" id="bxSvg"></svg></div><button id="bxNumbers" type="button" aria-pressed="false">Numbered boxes</button>';
    $('bxNumbers').onclick = () => {
      numberStyle = !numberStyle;
      try { localStorage.setItem('boxes-number-style', numberStyle ? '1' : '0'); } catch {}
      ctx.rerender();
    };
    side.innerHTML = `<div class="panel"><div id="bxScores"></div>
      <p class="hint left" id="bxHint"></p><div id="bxReplay" class="bx-replay"></div></div>`;
    svg = $('bxSvg');
    window.addEventListener('resize', onTurn);
  }

  function unmount() { window.removeEventListener('resize', onTurn); }

  function build(b) {
    const { rows, cols } = b;
    size = layout(b); svg.innerHTML = '';
    const flip = size.endsWith('true');
    const at = (r, c) => (flip ? [r, c] : [c, r]);  // a grid point (row, column) on screen as [x, y]
    const [w, h] = at(rows, cols);
    svg.setAttribute('viewBox', `-0.35 -0.35 ${w + 0.7} ${h + 0.7}`);
    svg.parentElement.style.setProperty('--ar', w / h);
    const boxes = node('g', {}, svg), lines = node('g', {}, svg), dots = node('g', {}, svg);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const g = node('g', { class: 'bx-box', 'data-k': `${r},${c}` }, boxes);
        const [x, y] = at(r, c);
        node('rect', { x: x + 0.06, y: y + 0.06, width: 0.88, height: 0.88, rx: 0.08 }, g);
        node('text', { x: x + 0.5, y: y + 0.53 }, g);
      }
    const addLine = (d, r, c) => {
      const [x1, y1] = at(r, c), [x2, y2] = d === 'h' ? at(r, c + 1) : at(r + 1, c);
      const g = node('g', { class: 'bx-line', 'data-k': `${d},${r},${c}` }, lines);
      node('line', { x1, y1, x2, y2, class: 'bx-ink', pathLength: 1 }, g);
      node('line', { x1, y1, x2, y2, class: 'bx-hit' }, g);
      g.onclick = () => tap(d, r, c, g);
      g.onpointerenter = () => { if (hover()) { hovered = `${d},${r},${c}`; warnFor(hovered); } };
      g.onpointerleave = () => { if (hovered === `${d},${r},${c}`) { hovered = null; warnFor(picked); } };
    };
    for (let r = 0; r <= rows; r++) for (let c = 0; c < cols; c++) addLine('h', r, c);
    for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) addLine('v', r, c);
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const [cx, cy] = at(r, c);
      node('circle', { cx, cy, r: 0.075, class: 'bx-dot' }, dots);
    }
  }

  function tap(d, r, c, g) {
    if (!ctx.myTurn || g.classList.contains('drawn')) return;
    const key = `${d},${r},${c}`;
    if (!hover() && picked !== key) { picked = key; return ctx.rerender(); }
    picked = null;
    ctx.quiet(ctx.act('line', { d, r, c }));
  }

  const colorOf = (seat) => ctx.player(S.boxes.seats[seat])?.color ?? '#888';

  // the boxes a line would give away (it would be their third side): tinted red while you consider it
  let hovered = null;
  function warnFor(key) {
    for (const g of svg.querySelectorAll('.bx-box.giveaway')) g.classList.remove('giveaway');
    const b = S?.boxes;
    if (!key || !b || !ctx.myTurn) return;
    const [d, r, c] = key.split(','), R = +r, C = +c;
    const drawn = (dd, rr, cc) => (dd === 'h' ? b.h : b.v)[rr]?.[cc] != null;
    const near = d === 'h' ? [[R - 1, C], [R, C]] : [[R, C - 1], [R, C]];
    for (const [br, bc] of near) {
      if (br < 0 || bc < 0 || br >= b.rows || bc >= b.cols) continue;
      const n = [['h', br, bc], ['h', br + 1, bc], ['v', br, bc], ['v', br, bc + 1]].filter(([dd, rr, cc]) => drawn(dd, rr, cc)).length;
      if (n === 2) svg.querySelector(`.bx-box[data-k="${br},${bc}"]`)?.classList.add('giveaway');
    }
  }

  // #2275 after the game: step through it line by line (who drew it, boxes closed, gems and streak bonuses)
  let step = null, stepGame = null;
  function replayed(b) {
    if (S.phase !== 'over' || !b.trail?.length) { step = null; return b; }
    if (stepGame !== S.gameNo) { stepGame = S.gameNo; step = null; }
    if (step == null) return b;
    const h = b.h.map((row) => row.map(() => null)), v = b.v.map((row) => row.map(() => null)), owner = b.owner.map((row) => row.map(() => null));
    b.trail.slice(0, step).forEach(([seat, d, r, c, won]) => { (d === 'h' ? h : v)[r][c] = seat; for (const [br, bc] of won) owner[br][bc] = seat; });
    const at = b.trail[step - 1];
    return { ...b, h, v, owner, last: at ? [at[1], at[2], at[3]] : null, chains: null, plan: null };
  }
  function replayBar(b) {
    const box = $('bxReplay');
    box.replaceChildren();
    if (S.phase !== 'over' || !b.trail?.length) return;
    const N = b.trail.length, at = step ?? N, mv = at ? b.trail[at - 1] : null;
    const go = (k) => { step = Math.max(0, Math.min(N, k)); if (step === N) step = null; prev = null; render(S, ctx); replayBar(S.boxes); };
    const btn = (label, title, k, off) => { const x = ctx.el('button', 'ghost-btn', label); x.title = x.ariaLabel = title; x.disabled = off; x.onclick = () => go(k); return x; };
    const who = mv ? (ctx.player(b.seats[mv[0]])?.name ?? '?') : '';
    const what = !mv ? `Empty board · ${N} lines` : `Line ${at} of ${N}: ${who}` + (mv[4].length ? ` closes ${mv[4].length} (+${mv[5]}${mv[6] ? `, 🔥 +${mv[6]}` : ''})` : '');
    box.append(ctx.el('b', '', '🔁 Review'), btn('⏮', 'Start', 0, at === 0), btn('◀', 'Back a line', at - 1, at === 0),
      btn('▶', 'Forward a line', at + 1, at === N), btn('⏭', 'The end', N, at === N), ctx.el('span', 'bx-replay-at', what));
  }

  function render(s, c) {
    S = s; ctx = c;
    const b = replayed(S.boxes);
    $('bxNumbers').setAttribute('aria-pressed', String(numberStyle));
    $('bxNumbers').textContent = `Numbered boxes: ${numberStyle ? 'On' : 'Off'}`;
    svg.classList.toggle('bx-number-style', numberStyle);
    b.rows ??= b.n; b.cols ??= b.n;
    if (layout(b) !== size) { build(b); prev = null; }
    const mySeat = b.seats.indexOf(S.me.id);
    svg.style.setProperty('--mine', mySeat >= 0 ? colorOf(mySeat) : '#fff');
    svg.classList.toggle('live', ctx.myTurn);
    if (!ctx.myTurn) picked = null;
    const lastKey = b.last?.join(',');

    for (const g of svg.querySelectorAll('.bx-line')) {
      const [d, r, col] = g.dataset.k.split(','), seat = (d === 'h' ? b.h : b.v)[+r][+col];
      const was = prev && (d === 'h' ? prev.h : prev.v)[+r][+col];
      g.classList.toggle('drawn', seat != null);
      g.classList.toggle('fresh', seat != null && prev != null && was == null);
      g.classList.toggle('last', g.dataset.k === lastKey);
      g.classList.toggle('picked', g.dataset.k === picked);
      g.style.setProperty('--ink', seat != null ? colorOf(seat) : '');
    }
    const gems = new Set(b.gems.map((x) => x.join(',')));
    for (const g of svg.querySelectorAll('.bx-box')) {
      const [r, col] = g.dataset.k.split(',').map(Number), seat = b.owner[r][col];
      const gem = gems.has(g.dataset.k);
      g.classList.toggle('owned', seat != null);
      g.classList.toggle('fresh', seat != null && prev != null && prev.owner[r][col] == null);
      g.classList.toggle('gem', gem);
      g.style.setProperty('--fill', seat != null ? colorOf(seat) : 'transparent');
      const name = seat != null ? ctx.player(b.seats[seat])?.name ?? '?' : '';
      g.querySelector('text').textContent = seat != null ? (numberStyle ? `${seat + 1}${gem ? '◆' : ''}` : gem ? '💎' : [...name.replace(/^🤖\s*/, '')][0] ?? '') : gem ? '💎' : '';
      g.setAttribute('aria-label', seat != null ? `${name}'s ${gem ? 'gem box, worth 3 points' : 'box'}` : gem ? 'Unclaimed gem box, worth 3 points' : 'Unclaimed box');
    }
    // a combo: boxes closed one after another by the same player rise in pitch, with +n over each
    if (prev && step == null) {
      const fresh = [...svg.querySelectorAll('.bx-box.fresh')];
      const lineChanged = JSON.stringify([b.h, b.v]) !== JSON.stringify([prev.h, prev.v]);
      if (fresh.length) {
        const who = S.turn;
        combo = comboBy === who ? combo + fresh.length : fresh.length;
        comboBy = who;
        ctx.sfx('rise', combo);
        fresh.forEach((g) => Kit.flyText(g, gems.has(g.dataset.k) ? '+3 💎' : '+1', 'gold'));
        if (combo >= 4) Kit.callout(`⛓ ×${combo}`, 'gold');
      } else if (lineChanged) { combo = 0; comboBy = null; }
    }
    prev = { h: b.h, v: b.v, owner: b.owner };
    warnFor(picked || hovered);

    const box = $('bxScores'); box.innerHTML = '';
    for (const [i, pid] of b.seats.entries()) {
      const p = ctx.player(pid);
      const row = ctx.el('div', 'seat-row bx-score' + (pid === S.turn ? ' now' : ''));
      const sw = ctx.el('span', 'mini-disc'); sw.style.background = colorOf(i);
      row.append(sw, ctx.el('span', 'grow', `${numberStyle ? `${i + 1} · ` : ''}${p?.name ?? 'left'}${pid === S.me.id ? ' (you)' : ''}`), ctx.el('b', '', p?.meta || '0 pts'));
      box.append(row);
    }
    $('bxHint').textContent = !ctx.myTurn ? (b.gems.length ? `💎 Gem boxes are worth 3.` : '')
      : picked ? 'Tap the glowing line again to draw it.'
        : hover() ? 'Click a line between two dots.' : 'Tap a line to pick it, tap again to draw.';
    if (numberStyle) $('bxHint').textContent += ' Box numbers match the score list; ◆ marks a gem worth 3 points.';
    // endgame: every line now gives boxes away, so show what's left to hand over
    if (b.chains?.length) {
      const chains = b.chains.filter(([, loop]) => !loop).map(([n]) => n), loops = b.chains.filter(([, loop]) => loop).map(([n]) => n);
      $('bxHint').textContent += ` ⛓ Every line gives boxes away now. Chains: ${chains.join(' · ') || 'none'}` +
        (loops.length ? ` · loops: ${loops.join(' · ')}` : '') + '. Hand over the small ones first.';
      if (b.plan?.length) {  // an estimate of who ends up with each chain (open the shortest first; keep control with a double-cross)
        const nm = (i) => (ctx.player(b.seats[i])?.name ?? '?') + (b.seats[i] === S.me.id ? ' (you)' : '');
        $('bxHint').textContent += ' Likely: ' + b.plan.map(([n, loop, t, got, back]) => `${loop ? '🔁' : '⛓'}${n} → ${nm(t)} ${got}${back ? ` (hands back ${back})` : ''}`).join(' · ') + '.';
      }
    }
  }

  return { mount, render: (s, c) => { render(s, c); replayBar(S.boxes); }, unmount };
})();
