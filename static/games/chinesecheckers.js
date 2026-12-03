// Chinese Checkers (#547): the 121-hole star as SVG, turned so your own point is at the bottom.
// Tap one of your pegs, then a glowing hole, or drag the marble onto a hole (#656); hop chains play out hop by hop.
// #557: a round wooden board, recessed holes and glass marbles shaded in each player's colour.
UI.chinesecheckers = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const HOP_MS = 230;
  const HINT_IDLE_MS = 3500;
  let S, ctx, svg, defs, gZones, gHoles, gPath, gPegs, gFx, sel = null, shownKey = null, anim = 0, rot = null, xy = [], drag = null, noClick = 0;
  let hintTimer = 0, hintShown = false, turnKey = null;
  const grads = new Map();
  const $ = (id) => document.getElementById(id);
  const mk = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };

  function mount(main, side) {
    sel = null; shownKey = null; rot = null; xy = []; drag = null; grads.clear(); cancelAnimationFrame(anim); anim = 0;
    main.innerHTML = '<div class="zc-wrap"><svg class="zc-board" id="zcBoard" role="group" aria-label="Chinese Checkers star board"></svg></div>';
    side.innerHTML = `<div class="panel">
      <div id="zcSeats" class="zc-seats"></div>
      <div id="zcCap" class="zc-cap"><div class="zc-cap-bar"><i></i></div><span id="zcCapTxt" class="zc-cap-txt"></span></div>
      <p id="zcHint" class="hint left"></p>
      <p id="zcInfo" class="hint left zc-info"></p></div>`;
    svg = $('zcBoard');
    defs = mk('defs', {}, svg);
    const grad = mk('radialGradient', { id: 'zcShine', cx: '34%', cy: '28%', r: '62%' }, defs);
    mk('stop', { offset: '0%', 'stop-color': '#fff', 'stop-opacity': '.9' }, grad);
    mk('stop', { offset: '35%', 'stop-color': '#fff', 'stop-opacity': '.18' }, grad);
    mk('stop', { offset: '60%', 'stop-color': '#fff', 'stop-opacity': '0' }, grad);
    // wood: warm centre, darker towards the rim
    const wood = mk('radialGradient', { id: 'zcWood', cx: '45%', cy: '40%', r: '65%' }, defs);
    [['0%', '#f3dcae'], ['60%', '#e2bf82'], ['100%', '#b98547']].forEach(([o, c]) => mk('stop', { offset: o, 'stop-color': c }, wood));
    const rim = mk('linearGradient', { id: 'zcRim', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
    [['0%', '#8a5a2b'], ['100%', '#4e2f14']].forEach(([o, c]) => mk('stop', { offset: o, 'stop-color': c }, rim));
    // a hole: dark in the middle, light lip at the bottom-right edge
    const hole = mk('radialGradient', { id: 'zcHole', cx: '40%', cy: '38%', r: '65%' }, defs);
    [['0%', '#3b2510'], ['70%', '#5c3c1c'], ['100%', '#d9b77c']].forEach(([o, c]) => mk('stop', { offset: o, 'stop-color': c }, hole));
    gZones = mk('g', {}, svg); gHoles = mk('g', {}, svg); gPath = mk('g', { class: 'zc-path' }, svg);
    gPegs = mk('g', {}, svg); gFx = mk('g', {}, svg);
    svg.addEventListener('click', onClick);
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', endDrag);
  }

  // a glass marble in a player's colour: light core, the colour, a deep edge
  function marbleFill(color) {
    if (grads.has(color)) return grads.get(color);
    const id = `zcM${grads.size}`;
    const g = mk('radialGradient', { id, cx: '38%', cy: '32%', r: '70%' }, defs);
    mk('stop', { offset: '0%', 'stop-color': `color-mix(in srgb, ${color} 45%, #fff)` }, g).style.stopColor = `color-mix(in srgb, ${color} 45%, #fff)`;
    mk('stop', { offset: '55%', 'stop-color': color }, g);
    mk('stop', { offset: '100%', 'stop-color': color }, g).style.stopColor = `color-mix(in srgb, ${color} 55%, #000)`;
    grads.set(color, `url(#${id})`);
    return grads.get(color);
  }

  function unmount() { cancelAnimationFrame(anim); anim = 0; clearTimeout(hintTimer); hintTimer = 0; hintShown = false; turnKey = null; }

  function pathHops(path) {
    if (!path || path.length < 2) return 0;
    const [a, b] = [xy[path[0]], xy[path[1]]];
    return Math.hypot(b[0] - a[0], b[1] - a[1]) > 1.5 ? path.length - 1 : 0;
  }

  function bestHopChain(moves) {
    let best = null;
    for (const s in moves) {
      for (const d in moves[s]) {
        const path = moves[s][d], hops = pathHops(path);
        if (hops < 2) continue;
        const gain = xy[path[0]][1] - xy[path.at(-1)][1];
        if (!best || hops > best.hops || (hops === best.hops && gain > best.gain)) best = { path, hops, gain };
      }
    }
    return best;
  }

  function resetHintIdle(canHint) {
    clearTimeout(hintTimer); hintTimer = 0;
    if (!canHint) { hintShown = false; return; }
    if (hintShown) return;
    hintTimer = setTimeout(() => { hintShown = true; if (S) ctx.rerender(); }, HINT_IDLE_MS);
  }

  const TEAM_COLORS = [['#e11d48', '#fb923c'], ['#2563eb', '#22d3ee'], ['#10b981', '#a3e635']];
  const colorOf = (seat) => {
    const z = S.chinesecheckers;
    if (z?.partners && z.teams) return TEAM_COLORS[seat % z.teams]?.[Math.floor(seat / z.teams)] || '#ccc';
    return ctx.player(z.seats[seat])?.color || '#ccc';
  };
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
    const R0 = Math.max(...xy.map(([x, y]) => Math.hypot(x, y))) * 1.12 + 0.45;
    xs.push(-R0 - 0.15, R0 + 0.15); ys.push(-R0 - 0.15, R0 + 0.3);
    const pad = 0.05, x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
    svg.setAttribute('viewBox', `${x0.toFixed(2)} ${y0.toFixed(2)} ${(Math.max(...xs) + pad - x0).toFixed(2)} ${(Math.max(...ys) + pad - y0).toFixed(2)}`);
    gZones.innerHTML = ''; gHoles.innerHTML = '';
    // a round wooden board under the star, with a dark rim, so its edge is always clear
    const R = Math.max(...xy.map(([x, y]) => Math.hypot(x, y))) * 1.12 + 0.45;   // clears the star's tips
    mk('circle', { r: R + 0.12, cy: 0.1, class: 'zc-shadow' }, gZones);
    mk('circle', { r: R, fill: 'url(#zcRim)' }, gZones);
    mk('circle', { r: R - 0.22, fill: 'url(#zcWood)', class: 'zc-disc' }, gZones);
    // the star itself: the two big triangles through the six tips
    const tip = (k) => xy[z.tips[k]].map((v) => v * 1.12);
    for (const tri of [[0, 2, 4], [1, 3, 5]]) mk('polygon', { points: tri.map((k) => tip(k).join(',')).join(' '), class: 'zc-star' }, gZones);
    z.cells.forEach((_, i) => {
      const [x, y] = xy[i];
      mk('circle', { cx: x, cy: y, r: 0.3, class: 'zc-hole', fill: 'url(#zcHole)', 'data-i': i }, gHoles);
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
    const curTurnKey = `${S.turn || ''}:${z.count.join('.')}:${S.phase}`;
    if (curTurnKey !== turnKey) { turnKey = curTurnKey; hintShown = false; }
    const moves = myMoves();
    if (sel != null && !moves[sel]) sel = null;
    const canHint = !!(S.hintsOk && ctx.myTurn && z.me != null && S.phase === 'playing' && sel == null && !drag?.live);
    resetHintIdle(canHint);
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
    const chain = canHint && hintShown ? bestHopChain(moves) : null;
    if (chain) {
      const hg = mk('g', { class: 'zc-hint-chain' }, gFx);
      mk('polyline', { points: chain.path.map((i) => xy[i].join(',')).join(' ') }, hg);
      mk('circle', { cx: xy[chain.path[0]][0], cy: xy[chain.path[0]][1], r: 0.44, class: 'zc-hint-from' }, hg);
      chain.path.slice(1, -1).forEach((i) => mk('circle', { cx: xy[i][0], cy: xy[i][1], r: 0.12, class: 'zc-hint-dot' }, hg));
      const [hx, hy] = xy[chain.path.at(-1)];
      const tag = mk('g', { class: 'zc-hops zc-hint-tag', transform: `translate(${hx} ${hy - 0.52})` }, hg);
      mk('rect', { x: -0.44, y: -0.21, width: 0.88, height: 0.38, rx: 0.19 }, tag);
      mk('text', { y: 0.09 }, tag).textContent = `💡×${chain.hops}`;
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
      mk('ellipse', { cx: 0.07, cy: 0.12, rx: 0.37, ry: 0.33, class: 'zc-drop' }, g);
      mk('circle', { r: 0.38, fill: marbleFill(colorOf(seat)), class: 'zc-body' }, g);
      mk('circle', { r: 0.38, fill: 'url(#zcShine)', class: 'zc-glint' }, g);
      if (z.zone[i] === z.targets[seat]) mk('circle', { r: 0.12, class: 'zc-homed' }, g);   // already in its goal
    });
    if (fresh) hopAnim(z.last);
    if (drag?.live) {   // a state push mid-drag: keep the marble in the hand
      const el = gPegs.querySelector(`.zc-peg[data-i="${drag.from}"]`);
      if (el && moves[drag.from]) { el.classList.add('lift'); el.setAttribute('transform', drag.el?.getAttribute('transform') || el.getAttribute('transform')); gPegs.append(el); drag.el = el; }
      else endDrag();
    }
    svg.classList.toggle('zc-live', !!ctx.myTurn && z.me != null);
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
    const myTeam = z.partners && z.teams && z.me != null ? z.me % z.teams : null;
    const most = Math.max(...z.count);
    const late = most >= 100;
    z.seats.forEach((pid, i) => {
      const p = ctx.player(pid);
      const team = z.partners && z.teams ? i % z.teams : null;
      const isPartner = myTeam != null && team === myTeam && i !== z.me;
      const row = ctx.el('div', 'zc-seat' + (S.turn === pid && S.phase === 'playing' ? ' turn' : '') + (i === z.me ? ' me' : '') + (isPartner ? ' partner' : ''));
      const dot = ctx.el('span', 'zc-dot'); dot.style.background = colorOf(i);
      const nameWrap = ctx.el('span', 'zc-name');
      if (team != null) {
        const badge = ctx.el('span', 'zc-team', `T${team + 1}`);
        badge.style.setProperty('--tc', TEAM_COLORS[team][0]);
        nameWrap.append(badge);
      }
      nameWrap.append((p?.name || 'Player') + (i === z.me ? ' (you)' : isPartner ? ' (partner)' : ''));
      const bar = ctx.el('span', 'zc-bar'); const fill = ctx.el('i'); fill.style.width = `${(100 * z.home[i]) / z.pegs}%`; fill.style.background = colorOf(i); bar.append(fill);
      const scoreText = late ? `${z.home[i]}/${z.pegs} · ${z.count[i]}` : `${z.home[i]}/${z.pegs}`;
      row.append(dot, nameWrap, bar, ctx.el('span', 'zc-home', scoreText));
      box.append(row);
    });
    const capWrap = $('zcCap');
    if (capWrap) {
      const pct = Math.min(100, (100 * most) / z.cap);
      capWrap.classList.toggle('late', late);
      capWrap.querySelector('.zc-cap-bar i').style.width = `${pct}%`;
      const moveNum = Math.min(most + 1, z.cap);
      $('zcCapTxt').textContent = late
        ? `⏳ Move ${moveNum} of ${z.cap} — most pegs home wins`
        : `Move ${moveNum} of ${z.cap}`;
    }
    const mine = z.me != null && S.turn === z.seats[z.me] && S.phase === 'playing';
    $('zcHint').textContent = z.me == null ? 'Watching. Pegs race to the point opposite their own.'
      : !mine ? (z.partners ? 'Partners sit opposite and win together when both sets of pegs are home.' : 'Your point is at the bottom; your goal is the point at the top.')
        : sel == null ? 'Your move: drag one of your marbles (they pulse) onto a glowing hole, or tap it then the hole.'
          : 'Drop or tap on a glowing hole to move there, or pick another marble.';
    $('zcInfo').textContent = `${z.partners ? '🤝 Partners · ' : ''}${z.super ? '🚀 Super hops · ' : ''}${z.pegs === 6 ? 'Quick (6 pegs)' : 'Classic (10 pegs)'}`;
  }

  // ---- drag a marble onto a hole (#656). A short press with no travel stays a tap (handled by onClick).
  const toBoard = (e) => {
    const m = svg.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };
  function nearestDest(p) {
    const dests = drag ? myMoves()[drag.from] || {} : {};
    let best = null, bd = 0.62;
    for (const d in dests) { const dd = Math.hypot(xy[d][0] - p[0], xy[d][1] - p[1]); if (dd < bd) { bd = dd; best = +d; } }
    return best;
  }
  function onDown(e) {
    const z = S?.chinesecheckers;
    if (!z || !ctx.myTurn || e.button > 0) return;
    const pegEl = e.target.closest('.zc-peg.mine');
    if (!pegEl) return;
    const from = +pegEl.dataset.i, p = toBoard(e);
    if (!p) return;
    drag = { from, id: e.pointerId, x: e.clientX, y: e.clientY, live: false, el: pegEl, over: null };
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.live) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      drag.live = true;
      try { svg.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      if (sel !== drag.from) { sel = drag.from; ctx.rerender(); drag.el = gPegs.querySelector(`.zc-peg[data-i="${drag.from}"]`); }
      drag.el?.classList.add('lift'); gPegs.append(drag.el);   // on top of the others
    }
    e.preventDefault();
    const p = toBoard(e);
    if (!p || !drag.el) return;
    drag.el.setAttribute('transform', `translate(${p[0]} ${p[1] - 0.25}) scale(1.18)`);
    const over = nearestDest([p[0], p[1] - 0.25]);
    if (over !== drag.over) {
      gHoles.querySelector('.zc-hole.over')?.classList.remove('over');
      if (over != null) gHoles.querySelector(`.zc-hole[data-i="${over}"]`)?.classList.add('over');
      drag.over = over;
    }
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    endDrag();
    if (!d.live) return;   // a tap: the click handler does the rest
    noClick = performance.now();
    if (d.over != null) { sel = null; ctx.quiet(ctx.act('move', { frm: d.from, to: d.over })); ctx.sfx?.('place'); }
    ctx.rerender();   // a drop off any glowing hole puts the marble back (still selected)
  }
  function endDrag() {
    if (!drag) return;
    gHoles?.querySelector('.zc-hole.over')?.classList.remove('over');
    drag = null;
  }

  function onClick(e) {
    const z = S?.chinesecheckers;
    if (!z || !ctx.myTurn) return;
    if (performance.now() - noClick < 350) return;   // the click that ends a drag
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
