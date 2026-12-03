// 🏮 Night Watch: the town map in SVG. The thief taps a square to creep or run there; a guard taps where to walk,
// then which way to shine the torch.
UI.nightwatch = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const DIRS = { n: [-1, 0], s: [1, 0], w: [0, -1], e: [0, 1] };
  const ARROWS = { n: '⬆', w: '⬅', e: '➡', s: '⬇' };
  let S, ctx, svg, layers, built = '', pick = null, aimDir = null, lastKey = '', useSmoke = false, pinMode = false;
  const $ = (id) => document.getElementById(id);
  const node = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    parent?.append(e);
    return e;
  };
  const key = (rc) => `${rc[0]},${rc[1]}`;

  function mount(main, side) {
    built = ''; pick = null; aimDir = null; lastKey = ''; useSmoke = false; pinMode = false;
    main.innerHTML = `<div class="nw-wrap"><svg class="nw-map" id="nwMap"></svg></div>
      <div class="nw-torch" id="nwTorch" hidden><span>🔦 Shine your torch:</span></div>
      <div class="nw-gadget" id="nwGadget" hidden><button class="btn nw-smoke-btn" id="nwSmokeBtn" type="button">💨 Smoke step (run 3 silently)</button></div>
      <div class="nw-gadget" id="nwPinWrap" hidden><button class="btn nw-pin-btn" id="nwPinBtn" type="button">📍 Pin street ("I'll cover this")</button></div>`;
    side.innerHTML = `<div class="panel"><div class="nw-status" id="nwStatus"></div>
      <p class="hint left" id="nwHint"></p><div id="nwScores"></div></div>`;
    svg = $('nwMap');
    $('nwSmokeBtn').onclick = () => { useSmoke = !useSmoke; ctx.rerender(); };
    $('nwPinBtn').onclick = () => { pinMode = !pinMode; ctx.rerender(); };
    const torch = $('nwTorch');
    for (const d of ['w', 'n', 's', 'e']) {
      const b = document.createElement('button');
      b.className = 'btn nw-dir'; b.dataset.dir = d; b.textContent = ARROWS[d];
      b.setAttribute('aria-label', `Torch ${({ n: 'north', s: 'south', e: 'east', w: 'west' })[d]}`);
      b.onclick = () => shine(d);
      b.onpointerenter = () => { aimDir = d; paintAim(); };
      b.onpointerleave = () => { aimDir = null; paintAim(); };
      torch.append(b);
    }
  }

  function unmount() {}

  const nw = () => S.nightwatch;
  const cellAt = (rc) => nw().grid[rc[0]]?.[rc[1]] ?? '#';
  const walkable = (rc) => rc[0] >= 0 && rc[1] >= 0 && rc[0] < nw().size && rc[1] < nw().size && cellAt(rc) !== '#';
  const isThief = () => S.me.id === nw().thief;

  function bfs(start, limit, blocked = new Set()) {
    const seen = new Map([[key(start), 0]]), q = [start];
    while (q.length) {
      const u = q.shift(), d = seen.get(key(u));
      if (d >= limit) continue;
      for (const [dr, dc] of Object.values(DIRS)) {
        const v = [u[0] + dr, u[1] + dc];
        if (walkable(v) && !seen.has(key(v)) && !blocked.has(key(v))) { seen.set(key(v), d + 1); q.push(v); }
      }
    }
    return seen;
  }

  function beam(origin, d) {
    const out = [], [dr, dc] = DIRS[d];
    let [r, c] = origin;
    for (let i = 0; i < nw().beamLen; i++) {
      r += dr; c += dc;
      const t = r >= 0 && c >= 0 && r < nw().size && c < nw().size ? cellAt([r, c]) : '#';
      if (t === '#' || t === 'H') break;
      out.push([r, c]);
    }
    return out;
  }

  // where I may move this turn: {key: steps}
  function reach() {
    const n = nw();
    if (!ctx.myTurn) return new Map();
    if (isThief()) return bfs(n.me, n.run, new Set(Object.values(n.guards).map(key)));
    const mine = n.guards[S.me.id];
    return mine ? bfs(mine, n.guardSteps) : new Map();
  }

  function build() {
    const n = nw();
    built = `${n.heist}:${n.grid.join('')}`;
    svg.innerHTML = '';
    svg.setAttribute('viewBox', `-0.15 -0.15 ${n.size + 0.3} ${n.size + 0.3}`);
    const ground = node('g', {}, svg);
    layers = {
      ground, noise: node('g', {}, svg), maybe: node('g', {}, svg), beams: node('g', {}, svg), reach: node('g', {}, svg),
      trails: node('g', {}, svg), marks: node('g', {}, svg), people: node('g', {}, svg),
    };
    for (let r = 0; r < n.size; r++) for (let c = 0; c < n.size; c++) {
      const t = n.grid[r][c];
      const cls = { '.': 'street', '#': 'bldg', H: 'house', G: 'gate' }[t];
      const g = node('g', { class: `nw-cell nw-${cls}`, 'data-k': `${r},${c}` }, ground);
      node('rect', { x: c + 0.04, y: r + 0.04, width: 0.92, height: 0.92, rx: t === '#' ? 0.08 : 0.16 }, g);
      if (t === 'H') node('text', { x: c + 0.5, y: r + 0.56 }, g).textContent = '🏠';
      if (t === 'G') node('text', { x: c + 0.5, y: r + 0.56 }, g).textContent = '🚪';
      if (t !== '#') g.onclick = () => tap([r, c]);
    }
  }

  function tap(rc) {
    if (pinMode && !isThief() && S?.phase === 'playing' && nw().guards[S.me.id]) {
      const cur = nw().pins?.[S.me.id];
      const same = cur && cur[0] === rc[0] && cur[1] === rc[1];
      pinMode = false;
      ctx.quiet(ctx.act('pin', { to: same ? null : rc }));
      return ctx.rerender();
    }
    if (!ctx.myTurn) return;
    const steps = reach();
    if (!steps.has(key(rc))) return;
    if (isThief()) {
      if (pick === key(rc) || window.matchMedia?.('(hover: hover)').matches) {
        const smoke = useSmoke && !!nw().smoke;
        pick = null; useSmoke = false;
        return ctx.quiet(ctx.act('sneak', smoke ? { to: rc, smoke: true } : { to: rc }));
      }
      pick = key(rc);
    } else {
      pick = key(rc);
    }
    ctx.rerender();
  }

  function shine(d) {
    if (!ctx.myTurn || isThief()) return;
    const to = pick ? pick.split(',').map(Number) : nw().guards[S.me.id];
    pick = null; aimDir = null;
    ctx.quiet(ctx.act('patrol', { to, dir: d }));
  }

  // the torch preview from where the guard is about to stand
  function paintAim() {
    for (const e of svg.querySelectorAll('.nw-aim')) e.remove();
    if (!aimDir || !ctx?.myTurn || isThief()) return;
    const from = pick ? pick.split(',').map(Number) : nw().guards[S.me.id];
    for (const [r, c] of beam(from, aimDir)) node('rect', { class: 'nw-aim', x: c, y: r, width: 1, height: 1 }, layers.beams);
  }

  const colorOf = (pid) => ctx.player(pid)?.color ?? '#aaa';

  function render(s, c) {
    S = s; ctx = c;
    const n = nw();
    if (!n) return;
    if (`${n.heist}:${n.grid.join('')}` !== built) { build(); pick = null; }
    if (!ctx.myTurn) { pick = null; useSmoke = false; }
    if (!n.smoke) useSmoke = false;
    const thief = isThief();
    svg.classList.toggle('nw-thiefview', thief);
    const looted = new Set(n.looted.map(key));
    for (const g of layers.ground.querySelectorAll('.nw-house')) g.classList.toggle('lit', looted.has(g.dataset.k));
    for (const g of layers.ground.querySelectorAll('.nw-gate')) g.classList.toggle('open', n.looted.length >= n.need);

    // the latest footsteps: a pulse over that part of town
    layers.noise.innerHTML = '';
    const third = n.size / 3, last = n.noise[n.noise.length - 1];
    if (last && last[2] >= n.round - 1) {
      node('rect', { class: 'nw-noise', x: last[1] * third, y: last[0] * third, width: third, height: third, rx: 0.4 }, layers.noise);
      node('text', { class: 'nw-noise-t', x: (last[1] + 0.5) * third, y: (last[0] + 0.5) * third }, layers.noise).textContent = '👂';
    }
    layers.maybe.innerHTML = '';
    for (const [r, cc] of n.maybe || []) node('circle', { class: 'nw-maybe', cx: cc + 0.5, cy: r + 0.5, r: 0.13 }, layers.maybe);

    layers.beams.innerHTML = '';
    for (const [pid, cells] of Object.entries(n.beams)) for (const [r, cc] of cells) {
      const b = node('rect', { class: 'nw-beam', x: cc, y: r, width: 1, height: 1 }, layers.beams);
      b.style.setProperty('--who', colorOf(pid));
    }
    layers.trails.innerHTML = '';
    for (const [pid, path] of Object.entries(n.trails)) if (path.length > 1) {
      const t = node('polyline', { class: 'nw-trail', points: path.map(([r, cc]) => `${cc + 0.5},${r + 0.5}`).join(' ') }, layers.trails);
      t.style.stroke = colorOf(pid);
    }
    const route = pick && !thief ? n.routes?.[pick] : null;
    if (route?.length > 1) node('polyline', { class: 'nw-route', points: route.map(([r, c]) => `${c + 0.5},${r + 0.5}`).join(' ') }, layers.trails);
    if (n.thiefRoute?.length && (S.phase === 'over' || thief)) {
      for (const step of n.thiefRoute) {
        if (step.path?.length > 1) {
          node('polyline', {
            class: 'nw-troute' + (step.loud ? ' loud' : ''),
            points: step.path.map(([r, cc]) => `${cc + 0.5},${r + 0.5}`).join(' '),
          }, layers.trails);
        }
        const [r, cc] = step.rc;
        const m = node('g', { class: 'nw-tmark' + (step.loud ? ' loud' : '') }, layers.trails);
        node('circle', { cx: cc + 0.5, cy: r + 0.5, r: 0.2 }, m);
        node('text', { x: cc + 0.5, y: r + 0.52 }, m).textContent = step.round ? String(step.round) : 'S';
      }
    }

    // where I can go: quiet squares, loud ones (thief), the picked one
    layers.reach.innerHTML = '';
    const steps = reach();
    for (const [k, d] of steps) {
      if (!d && thief) continue;
      const [r, cc] = k.split(',').map(Number);
      const loud = thief && d > n.quiet && !useSmoke;
      node('rect', { class: `nw-reach${loud ? ' loud' : ''}${thief && useSmoke && d > n.quiet ? ' smoke' : ''}${pick === k ? ' picked' : ''}`, x: cc + 0.1, y: r + 0.1, width: 0.8, height: 0.8, rx: 0.2 }, layers.reach);
    }

    layers.marks.innerHTML = '';
    for (const [r, cc, rnd] of n.sightings) {
      const m = node('g', { class: 'nw-seen' + (rnd >= n.round - 1 ? ' fresh' : '') }, layers.marks);
      node('text', { x: cc + 0.5, y: r + 0.55 }, m).textContent = '👁';
      node('text', { class: 'nw-seen-n', x: cc + 0.86, y: r + 0.2 }, m).textContent = rnd;
    }
    for (const [pid, [r, cc]] of Object.entries(n.pins || {})) {
      const pm = node('g', { class: 'nw-pin' }, layers.marks);
      node('circle', { cx: cc + 0.5, cy: r + 0.5, r: 0.34, stroke: colorOf(pid) }, pm);
      node('text', { x: cc + 0.5, y: r + 0.53 }, pm).textContent = '📍';
    }

    layers.people.innerHTML = '';
    for (const [pid, [r, cc]] of Object.entries(n.guards)) {
      const g = node('g', { class: 'nw-guard' + (pid === S.me.id ? ' me' : '') + (pid === S.turn ? ' now' : '') }, layers.people);
      node('circle', { cx: cc + 0.5, cy: r + 0.5, r: 0.42, fill: colorOf(pid) }, g);
      node('text', { x: cc + 0.5, y: r + 0.56 }, g).textContent = '💂';
    }
    if (n.me) {
      const g = node('g', { class: 'nw-thief' + (thief ? ' me' : '') }, layers.people);
      node('circle', { cx: n.me[1] + 0.5, cy: n.me[0] + 0.5, r: 0.42 }, g);
      node('text', { x: n.me[1] + 0.5, y: n.me[0] + 0.56 }, g).textContent = '🦹';
    }
    if (pick && !thief) {  // where this guard will stand
      const [r, cc] = pick.split(',').map(Number);
      node('circle', { class: 'nw-ghost', cx: cc + 0.5, cy: r + 0.5, r: 0.38 }, layers.people);
    }
    paintAim();

    const guardTurn = ctx.myTurn && !thief;
    $('nwTorch').hidden = !guardTurn;
    const smokeOn = ctx.myTurn && thief && !!n.smoke;
    $('nwGadget').hidden = !smokeOn;
    if (smokeOn) {
      const sb = $('nwSmokeBtn');
      sb.classList.toggle('active', useSmoke);
      sb.textContent = useSmoke ? '💨 Smoke ON: next run is silent (tap to cancel)' : '💨 Smoke step (run 3 silently · 1 left)';
    }
    const canPin = !thief && S.phase === 'playing' && !!n.guards[S.me.id];
    if (!canPin) pinMode = false;
    $('nwPinWrap').hidden = !canPin;
    if (canPin) {
      const pb = $('nwPinBtn');
      pb.classList.toggle('active', pinMode);
      pb.textContent = pinMode ? '📍 Tap a street to pin (tap here to cancel)' : (n.pins?.[S.me.id] ? '📍 Move or clear your street pin' : '📍 Pin street ("I\'ll cover this")');
    }

    // side panel
    const tn = ctx.player(n.thief)?.name ?? 'The thief';
    $('nwStatus').replaceChildren(
      ctx.el('div', 'nw-role', thief ? '🦹 You are the thief' : `💂 You are a guard · thief: ${tn}`),
      ctx.el('div', 'nw-chips', `🌙 Round ${n.round}/${n.dawn} · 💰 ${n.looted.length}/${n.need}${n.heists > 1 ? ` · Heist ${n.heist}/${n.heists}` : ''}`),
    );
    const hint = $('nwHint');
    if (!ctx.myTurn) hint.textContent = thief ? `The guards think you could be in ${n.spread} place${n.spread === 1 ? '' : 's'}.` : n.maybe ? '🔎 Dots: where the thief could be, from the clues so far.' : '';
    else if (thief) hint.textContent = n.looted.length >= n.need
      ? '💰 You have the loot: reach a 🚪 gate! Blue squares are quiet, orange ones are a noisy run.'
      : `Rob a 🏠 house (step into it). Blue squares are quiet; orange ones are a run, heard across town.${pick ? ' Tap the square again to go.' : ''} Tap your own square to hold still.`;
    else hint.textContent = pick ? 'Dashed line: your patrol route. Pick where to shine your torch.' : `Tap where to walk (up to ${n.guardSteps}), or point your torch from here.`;
    if (thief && ctx.myTurn) {  // holding still: tap your own square
      const g = layers.reach;
      const r = node('rect', { class: 'nw-reach stay', x: n.me[1] + 0.1, y: n.me[0] + 0.1, width: 0.8, height: 0.8, rx: 0.2 }, g);
      r.onclick = () => ctx.quiet(ctx.act('sneak', { to: n.me }));
    }

    const box = $('nwScores'); box.innerHTML = '';
    for (const p of S.players.filter((q) => !q.spectator)) {
      const row = ctx.el('div', 'seat-row nw-score' + (p.id === S.turn ? ' now' : ''));
      const sw = ctx.el('span', 'mini-disc'); sw.style.background = p.color;
      row.append(sw, ctx.el('span', 'grow', `${p.name}${p.id === S.me.id ? ' (you)' : ''}`), ctx.el('b', '', p.meta || ''));
      box.append(row);
    }

    // sounds for fresh clues
    const k = `${n.heist}:${n.round}:${n.looted.length}:${n.sightings.length}:${n.noise.length}`;
    if (lastKey && k !== lastKey) {
      const [, , l0, s0, z0] = lastKey.split(':').map(Number);
      if (n.looted.length > l0) ctx.sfx?.('alarm');
      else if (n.sightings.length > s0) ctx.sfx?.('tag');
      else if (n.noise.length > z0) ctx.sfx?.('tick');
    }
    lastKey = k;
  }

  function turnText(s) {
    const n = s.nightwatch;
    if (!n || s.phase !== 'playing') return null;
    if (s.turn === n.thief) return s.turn === s.me.id ? '🦹 Your move, thief' : '🦹 The thief is sneaking…';
    return null;
  }

  return { mount, render, unmount, turnText };
})();
