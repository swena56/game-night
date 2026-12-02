// Chinese Checkers (#547): the 121-hole star as SVG, turned so your own point is at the bottom.
// Tap one of your pegs, then a glowing hole; hop chains play out hop by hop.
UI.chinesecheckers = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const HOP_MS = 230;
  let S, ctx, svg, gZones, gHoles, gPath, gPegs, gFx, sel = null, shownKey = null, anim = 0, rot = null, xy = [];
  const $ = (id) => document.getElementById(id);
  const mk = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };

  function mount(main, side) {
    sel = null; shownKey = null; rot = null; xy = []; cancelAnimationFrame(anim); anim = 0;
    main.innerHTML = '<div class="zc-wrap"><svg class="zc-board" id="zcBoard" role="group" aria-label="Chinese Checkers star board"></svg></div>';
    side.innerHTML = `<div class="panel">
      <div id="zcSeats" class="zc-seats"></div>
      <p id="zcHint" class="hint left"></p>
      <p id="zcInfo" class="hint left zc-info"></p></div>`;
    svg = $('zcBoard');
    const defs = mk('defs', {}, svg);
    const grad = mk('radialGradient', { id: 'zcShine', cx: '35%', cy: '30%', r: '70%' }, defs);
    mk('stop', { offset: '0%', 'stop-color': '#fff', 'stop-opacity': '.75' }, grad);
    mk('stop', { offset: '45%', 'stop-color': '#fff', 'stop-opacity': '0' }, grad);
    gZones = mk('g', {}, svg); gHoles = mk('g', {}, svg); gPath = mk('g', { class: 'zc-path' }, svg);
    gPegs = mk('g', {}, svg); gFx = mk('g', {}, svg);
    svg.addEventListener('click', onClick);
  }

  function unmount() { cancelAnimationFrame(anim); anim = 0; }

  const colorOf = (seat) => ctx.player(S.chinesecheckers.seats[seat])?.color || '#ccc';
  const myMoves = () => S.chinesecheckers.moves || {};

  // Lay the board out once per viewer: axial (q, r) → pixels, turned so the viewer's start point is at the bottom.
  function layout(z) {
    const base = z.cells.map(([q, r]) => [q + r / 2, r * Math.sqrt(3) / 2]);
    const myCorner = z.me != null ? z.corners[z.me] : 0;
    const [tx, ty] = base[z.tips[myCorner]];
    const a = Math.PI / 2 - Math.atan2(ty, tx);
    if (rot === a && xy.length === base.length) return;
    rot = a;
    const c = Math.cos(a), s = Math.sin(a);
    xy = base.map(([x, y]) => [x * c - y * s, x * s + y * c]);
    const xs = xy.map((p) => p[0]), ys = xy.map((p) => p[1]);
    const pad = 0.75, x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
    svg.setAttribute('viewBox', `${x0.toFixed(2)} ${y0.toFixed(2)} ${(Math.max(...xs) + pad - x0).toFixed(2)} ${(Math.max(...ys) + pad - y0).toFixed(2)}`);
    gZones.innerHTML = ''; gHoles.innerHTML = '';
    // the star itself: the two big triangles through the six tips
    const tip = (k) => xy[z.tips[k]].map((v) => v * 1.12);
    for (const tri of [[0, 2, 4], [1, 3, 5]]) mk('polygon', { points: tri.map((k) => tip(k).join(',')).join(' '), class: 'zc-star' }, gZones);
    z.cells.forEach((_, i) => {
      const [x, y] = xy[i];
      mk('circle', { cx: x, cy: y, r: 0.3, class: 'zc-hole', 'data-i': i }, gHoles);
    });
  }

  function paintZones(z) {
    gZones.querySelectorAll('.zc-tint').forEach((e) => e.remove());
    const tip = (k) => xy[z.tips[k]];
    // each point of the star: its tip and the two holes at the ends of its base row, pushed out a little
    for (let k = 0; k < 6; k++) {
      const holes = z.zone.map((c, i) => (c === k ? i : -1)).filter((i) => i >= 0);
      const t = tip(k);
      let far = holes.map((i) => xy[i]).sort((a, b) => Math.hypot(b[0] - t[0], b[1] - t[1]) - Math.hypot(a[0] - t[0], a[1] - t[1]));
      const [b1] = far; const b2 = far.find((p) => Math.hypot(p[0] - b1[0], p[1] - b1[1]) > 2.5) || far[1];
      const cx = (t[0] + b1[0] + b2[0]) / 3, cy = (t[1] + b1[1] + b2[1]) / 3;
      const grow = (p) => [cx + (p[0] - cx) * 1.42, cy + (p[1] - cy) * 1.42];
      const owner = z.corners.indexOf(k), goalOf = z.targets.indexOf(k);
      if (owner < 0 && goalOf < 0) continue;
      const seat = owner >= 0 ? owner : goalOf;
      const poly = mk('polygon', { points: [t, b1, b2].map(grow).map((p) => p.join(',')).join(' '), class: 'zc-tint' + (owner < 0 ? ' goal-only' : '') }, gZones);
      poly.style.setProperty('--c', colorOf(seat));
    }
  }

  function render(state, context) {
    S = state; ctx = context;
    const z = S.chinesecheckers;
    if (!z) return;
    layout(z);
    paintZones(z);
    const key = z.last ? `${z.count.join('.')}:${z.last.path.join('-')}` : 'start';
    const fresh = shownKey !== null && key !== shownKey && z.last;
    shownKey = key;
    const moves = myMoves();
    if (sel != null && !moves[sel]) sel = null;
    // holes: the ones the selected peg can reach glow
    const dests = sel != null ? moves[sel] : {};
    gHoles.querySelectorAll('.zc-hole').forEach((h) => {
      const i = h.dataset.i;
      h.classList.toggle('dest', !!dests[i]);
      h.classList.toggle('can', z.board[i] >= 0 && !!moves[i]);
    });
    // a long move shows its hop count on the hole it reaches
    gFx.innerHTML = '';
    for (const d in dests) {
      const path = dests[d], [a, b] = [xy[path[0]], xy[path[1]]];
      const hops = Math.hypot(b[0] - a[0], b[1] - a[1]) > 1.5 ? path.length - 1 : 0;
      if (hops < 2) continue;
      const [x, y] = xy[d];
      const tag = mk('g', { class: 'zc-hops' + (hops >= 4 ? ' big' : ''), transform: `translate(${x} ${y - 0.5})` }, gFx);
      mk('rect', { x: -0.36, y: -0.2, width: 0.72, height: 0.36, rx: 0.18 }, tag);
      mk('text', { y: 0.1 }, tag).textContent = `×${hops}`;
    }
    // last move: a faint trail through every hop, and a ring where it started
    gPath.innerHTML = '';
    if (z.last) {
      const pts = z.last.path.map((i) => xy[i].join(',')).join(' ');
      mk('polyline', { points: pts, stroke: colorOf(z.last.seat) }, gPath);
      mk('circle', { cx: xy[z.last.path[0]][0], cy: xy[z.last.path[0]][1], r: 0.36, class: 'zc-from', stroke: colorOf(z.last.seat) }, gPath);
      z.last.path.slice(1, -1).forEach((i) => mk('circle', { cx: xy[i][0], cy: xy[i][1], r: 0.1, fill: colorOf(z.last.seat) }, gPath));
    }
    gPegs.innerHTML = '';
    z.board.forEach((seat, i) => {
      if (seat < 0) return;
      const g = mk('g', { class: 'zc-peg' + (i === sel ? ' sel' : '') + (moves[i] ? ' mine' : ''), 'data-i': i, transform: `translate(${xy[i][0]} ${xy[i][1]})` }, gPegs);
      mk('circle', { r: 0.4, fill: colorOf(seat), class: 'zc-body' }, g);
      mk('circle', { r: 0.4, fill: 'url(#zcShine)' }, g);
      if (z.zone[i] === z.targets[seat]) mk('circle', { r: 0.12, class: 'zc-homed' }, g);   // already in its goal
    });
    if (fresh) hopAnim(z.last);
    renderSide(z);
  }

  function hopAnim(last) {
    const end = last.path.at(-1), peg = gPegs.querySelector(`.zc-peg[data-i="${end}"]`);
    if (!peg || last.path.length < 2) return;
    cancelAnimationFrame(anim);
    const pts = last.path.map((i) => xy[i]), segs = pts.length - 1, t0 = performance.now();
    const hopping = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) > 1.5;
    const tick = (now) => {
      const t = Math.max(0, Math.min(segs, (now - t0) / HOP_MS)), k = Math.min(segs - 1, Math.floor(t)), f = t - k;   // a frame stamp can be a little before t0
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1];
      const lift = hopping ? 1 + 0.35 * Math.sin(Math.PI * f) : 1;
      peg.setAttribute('transform', `translate(${ax + (bx - ax) * f} ${ay + (by - ay) * f}) scale(${lift})`);
      if (t < segs) anim = requestAnimationFrame(tick);
      else { peg.setAttribute('transform', `translate(${bx} ${by})`); anim = 0; }
    };
    anim = requestAnimationFrame(tick);
    for (let k = 0; k < segs; k++) setTimeout(() => ctx.sfx(hopping ? 'flip' : 'place'), HOP_MS * k + HOP_MS * 0.8);
  }

  function renderSide(z) {
    const box = $('zcSeats');
    box.innerHTML = '';
    z.seats.forEach((pid, i) => {
      const p = ctx.player(pid);
      const row = ctx.el('div', 'zc-seat' + (S.turn === pid && S.phase === 'playing' ? ' turn' : '') + (i === z.me ? ' me' : ''));
      const dot = ctx.el('span', 'zc-dot'); dot.style.background = colorOf(i);
      const bar = ctx.el('span', 'zc-bar'); const fill = ctx.el('i'); fill.style.width = `${(100 * z.home[i]) / z.pegs}%`; fill.style.background = colorOf(i); bar.append(fill);
      row.append(dot, ctx.el('span', 'zc-name', (p?.name || 'Player') + (i === z.me ? ' (you)' : '')), bar, ctx.el('span', 'zc-home', `${z.home[i]}/${z.pegs}`));
      box.append(row);
    });
    const mine = z.me != null && S.turn === z.seats[z.me] && S.phase === 'playing';
    $('zcHint').textContent = z.me == null ? 'Watching. Pegs race to the point opposite their own.'
      : !mine ? 'Your point is at the bottom; your goal is the point at the top.'
        : sel == null ? 'Your move: tap one of your pegs (they pulse), then a glowing hole.'
          : 'Tap a glowing hole to move there, or another peg to switch.';
    const most = Math.max(...z.count);
    $('zcInfo').textContent = `${z.super ? '🚀 Super hops · ' : ''}Move ${Math.min(most + 1, z.cap)} of ${z.cap}${z.pegs === 6 ? ' · Quick (6 pegs)' : ''}`;
  }

  function onClick(e) {
    const z = S?.chinesecheckers;
    if (!z || !ctx.myTurn) return;
    const target = e.target.closest('[data-i]');
    if (!target) { sel = null; return ctx.rerender(); }
    const i = +target.dataset.i, moves = myMoves();
    if (sel != null && moves[sel]?.[i]) {
      const from = sel; sel = null;
      ctx.quiet(ctx.act('move', { frm: from, to: i }));
      return;
    }
    if (moves[i]) sel = sel === i ? null : i;
    else if (z.board[i] === z.me) { sel = null; ctx.toast('That peg has no move right now.'); }
    else sel = null;
    ctx.rerender();
  }

  return { mount, render, unmount };
})();
