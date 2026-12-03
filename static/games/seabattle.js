UI.seabattle = (() => {
  let S, ctx, layout = [], pick = 0, horizontal = true, sonarMode = false, torp = null, layoutFor = '', drag = null, dragged = false, N = 0, lastPointer = 'mouse', torpAim = -1;  // N: the sea's size (10 or 12)
  const $ = (id) => document.getElementById(id);
  let seenShots = null, seenIncoming = null;
  // a ship drawn as a hull: rounded bow, square stern, joined along its length
  function hulls(ships, into) {
    for (const cells of ships) {
      if (!cells?.length) continue;
      const h = cells.length > 1 && cells[0][0] === cells[1][0];
      cells.forEach(([r, c], k) => into.set(`${r},${c}`, `hull ${h ? 'h' : 'v'} ${k === 0 ? 'bow' : k === cells.length - 1 ? 'stern' : 'mid'}${cells.length === 1 ? ' solo' : ''}`));
    }
    return into;
  }

  function mount(main, side) {
    layout = []; pick = 0; horizontal = true; sonarMode = false; torp = null; layoutFor = ''; drag = null; dragged = false; N = 0;
    seenShots = null; seenIncoming = null; render.sunk = null;
    main.innerHTML = `<div class="seas">
      <div><h3 id="sbEnemyTitle">Enemy waters</h3><div id="sbEnemy" class="sea-grid"></div></div>
      <div><h3 id="sbMineTitle">Your fleet</h3><div id="sbMine" class="sea-grid"></div></div>
    </div>`;
    side.innerHTML = `<div class="panel">
      <div id="sbStatus" class="seat-row"></div>
      <div id="sbPlace">
        <div id="sbShips" class="ship-list"></div>
        <div class="stick-bottom sb-place-actions">
          <div class="row"><button id="sbRotate">↻ Rotate</button><button id="sbRandom">🎲 Random</button><button id="sbClear">Clear</button></div>
          <button id="sbReady" class="primary big">⚓ Ready</button>
        </div>
      </div>
      <div id="sbFire">
        <div class="row sb-tools"><button id="sbSonar" class="big">📡 Use sonar</button><button id="sbTorp" class="big" hidden>💥 Torpedo</button></div>
        <p class="hint left">Target key: blank = untried · M = miss · H = hit · S = sunk.</p>
        <div id="sbScanLog" class="sb-scan-log" hidden></div>
        <div id="sbReview" class="hint left" hidden></div>
        <div id="sbFleets" class="hint left"></div>
      </div></div>`;
    dragToPlace($('sbMine'));
    $('sbRotate').onclick = () => { horizontal = !horizontal; ctx.rerender(); };
    $('sbRandom').onclick = () => { layout = randomLayout(); pick = -1; ctx.rerender(); };
    $('sbClear').onclick = () => { layout = []; pick = 0; ctx.rerender(); };
    $('sbReady').onclick = () => ctx.quiet(ctx.act('place', { ships: layout }));
    $('sbSonar').onclick = () => { sonarMode = !sonarMode; torp = null; ctx.rerender(); if (sonarMode) ctx.toast('Tap the centre of the area to scan.'); };
    // 💥 torpedo: tap once to aim across, again to aim down, again to put it away; then tap the middle square
    $('sbTorp').onclick = () => {
      torp = torp === null ? 'h' : torp === 'h' ? 'v' : null; sonarMode = false; torpAim = -1; ctx.rerender();
      if (torp) ctx.toast(`Tap the middle of the line: three squares ${torp === 'h' ? 'across ↔' : 'down ↕'}.`);
    };
    // aiming the torpedo: the three squares it would hit light up under the finger or pointer
    $('sbEnemy').addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;   // a finger aims with a first tap instead (#660)
      paintAim([...$('sbEnemy').children].indexOf(e.target.closest?.('.sea-cell')));
    });
    $('sbEnemy').addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; });
  }

  // the three squares a torpedo aimed at cell i would hit
  function paintAim(i) {
    const cells = [...$('sbEnemy').children];
    cells.forEach((c) => c.classList.remove('aim'));
    if (!torp || i < 0) return;
    const r = Math.floor(i / N), c = i % N;
    for (const k of [-1, 0, 1]) {
      const y = r + (torp === 'v' ? k : 0), x = c + (torp === 'h' ? k : 0);
      if (y >= 0 && y < N && x >= 0 && x < N) cells[y * N + x].classList.add('aim');
    }
  }

  function buildGrids(n) {
    N = n;
    for (const id of ['sbEnemy', 'sbMine']) {
      const grid = $(id);
      grid.innerHTML = '';
      grid.style.setProperty('--n', n);
      for (let i = 0; i < n * n; i++) {
        const cell = document.createElement('button');
        cell.className = 'sea-cell';
        if (id === 'sbEnemy' && (i < n || i % n === 0)) cell.dataset.edge = `${i % n === 0 ? 'ABCDEFGHIJKL'[Math.floor(i / n)] : ''}${i < n ? i % n + 1 : ''}`;
        cell.onclick = () => {
          if (id === 'sbEnemy') { if (cell.getAttribute('aria-disabled') !== 'true') onEnemy(i); }
          else onMine(i);
        };
        cell.setAttribute('aria-label', `${'ABCDEFGHIJKL'[Math.floor(i / n)]}${i % n + 1}`);
        grid.append(cell);
      }
      gridKeys(grid, n);
    }
  }

  const spec = () => S.sea.fleetSpec;
  const cellsOf = ([r, c, len, h]) => Array.from({ length: len }, (_, k) => (h ? [r, c + k] : [r + k, c]));
  function fits(item, skip) {
    const taken = new Set(layout.filter((x, i) => x && i !== skip).flatMap(cellsOf).map((x) => x.join()));
    return cellsOf(item).every(([r, c]) => r >= 0 && c >= 0 && r < N && c < N && !taken.has(`${r},${c}`));
  }
  function randomLayout() {
    for (;;) {
      layout = [];
      let ok = true;
      for (const [, len] of spec()) {
        let placed = false;
        for (let t = 0; t < 200 && !placed; t++) {
          const h = Math.random() < 0.5;
          const item = [Math.floor(Math.random() * (h ? N : N + 1 - len)), Math.floor(Math.random() * (h ? N + 1 - len : N)), len, h];
          if (fits(item, layout.length)) { layout.push(item); placed = true; }
        }
        if (!placed) { ok = false; break; }
      }
      if (ok) return layout;
    }
  }

  function render(s, c) {
    S = s; ctx = c;
    const sea = S.sea, placing = sea.stage === 'placing';
    if (N !== (sea.n || 10)) buildGrids(sea.n || 10);
    const playing = sea.player === S.me.id;
    const ready = sea.ready[S.me.id];
    if (layoutFor !== S.code + sea.seats.join()) { layoutFor = S.code + sea.seats.join(); layout = []; pick = 0; }
    if (!ctx.myTurn) sonarMode = false;

    $('sbPlace').hidden = !(placing && playing && !ready);
    $('sbMine').classList.toggle('placing', placing && playing && !ready);  // drag ships without scrolling the page
    $('sbFire').hidden = placing;
    $('sbEnemy').closest('.seas').classList.toggle('firing', !placing);  // phones: your fleet shrinks under the enemy's
    $('sbEnemyTitle').parentElement.hidden = placing && playing && !ready;
    $('sbMineTitle').textContent = S.phase === 'over' ? 'Your waters · rival shots' : playing ? 'Your fleet' : `${ctx.player(sea.player)?.name ?? ''}'s fleet`;
    $('sbEnemyTitle').textContent = S.phase === 'over' ? 'Enemy waters · your hunt' : 'Enemy waters';

    // my board: placement preview, or real fleet with incoming shots
    const mine = $('sbMine').children;
    const shipAt = new Map();
    const myShips = placing && playing && !ready ? layout.map((x, i) => x && { cells: cellsOf(x), idx: i }).filter(Boolean)
      : sea.mine.map((s, i) => ({ cells: s.cells || [], idx: i, sunk: s.sunk }));
    for (const s of myShips) for (const x of s.cells) shipAt.set(x.join(), s);
    const incoming = new Map(sea.theirShots.map(([r, c, v]) => [`${r},${c}`, v]));
    const mySeat = sea.seats.indexOf(sea.player), post = sea.postScans;
    const rivalScans = post && mySeat >= 0 ? (post[1 - mySeat] || []) : [];
    const rivalScanArea = new Set(), rivalScanCentres = new Map();
    for (const [r, c, n] of rivalScans) {
      rivalScanCentres.set(`${r},${c}`, n);
      for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++)
        if (y >= 0 && x >= 0 && y < N && x < N) rivalScanArea.add(`${y},${x}`);
    }
    const myHull = hulls(myShips.map((x) => x.cells), new Map());
    const lastIn = sea.theirShots.at(-1), newIn = seenIncoming != null && sea.theirShots.length > seenIncoming;
    for (let i = 0; i < N * N; i++) {
      const k = `${Math.floor(i / N)},${i % N}`, cell = mine[i], s = shipAt.get(k), hit = incoming.get(k);
      cell.className = 'sea-cell' + (s ? ' ship ' + myHull.get(k) : '') + (s && s.sunk ? ' sunk' : '') + (s && placing && s.idx === pick ? ' picked' : '')
        + (rivalScanArea.has(k) ? ' scanned-other' : '')
        + (newIn && lastIn && `${lastIn[0]},${lastIn[1]}` === k ? (hit === 'miss' ? ' plop' : ' boom') : '');
      // pegs, not emoji: a white ring for a miss, a red peg for a hit
      cell.textContent = '';
      const scanCount = rivalScanCentres.get(k);
      if (scanCount != null) cell.textContent = String(scanCount);
      if (hit) { cell.classList.add(hit === 'miss' ? 'peg-miss' : 'peg-hit'); cell.title = hit === 'miss' ? 'Miss' : `Hit${s ? ` on your ${s.name || 'ship'}` : ''}`; }
      else if (rivalScanArea.has(k)) cell.title = scanCount == null ? 'Inside an opponent sonar scan' : `Opponent sonar: ${scanCount} ship squares in this 3×3 scan`;
      cell.disabled = !(placing && playing && !ready);
    }

    // enemy board: my shots, sunk ships, sonar scans
    const enemy = $('sbEnemy').children;
    const shots = new Map(sea.myShots.map(([r, c, v]) => [`${r},${c}`, v]));
    const revealed = new Set(sea.enemy.filter((s) => s.cells).flatMap((s) => s.cells.map((x) => x.join())));
    const scanned = new Map();
    for (const [r, c, n] of sea.scans) for (let y = Math.max(0, r - 1); y <= Math.min(N - 1, r + 1); y++) for (let x = Math.max(0, c - 1); x <= Math.min(N - 1, c + 1); x++) {
      const key = `${y},${x}`, records = scanned.get(key) || [];
      records.push({ centre: `${'ABCDEFGHIJKL'[r]}${c + 1}`, count: n });
      scanned.set(key, records);
    }
    const scanCentre = new Map(sea.scans.map(([r, c, n]) => [`${r},${c}`, n]));
    const enemyHull = hulls(sea.enemy.map((x) => x.cells), new Map());
    const newOut = seenShots != null && sea.myShots.length > seenShots;
    for (let i = 0; i < N * N; i++) {
      const k = `${Math.floor(i / N)},${i % N}`, cell = enemy[i], v = shots.get(k);
      const isLast = sea.last && `${sea.last[0]},${sea.last[1]}` === k;
      cell.className = 'sea-cell' + (revealed.has(k) ? ' ship ' + (enemyHull.get(k) || '') : '') + (v === 'sunk' ? ' sunk' : '') + (scanned.has(k) ? ' scanned' : '')
        + (isLast ? ' last' : '') + (isLast && newOut ? (v === 'miss' ? ' plop' : ' boom') : '');
      cell.textContent = scanCentre.has(k) && !v ? String(scanCentre.get(k)) : '';
      const row = Math.floor(i / N), col = i % N;
      cell.dataset.result = v || 'untried';
      const scanInfo = (scanned.get(k) || []).map(x => `sonar centered ${x.centre}, ${x.count} ship squares in scan`).join('; ');
      cell.setAttribute('aria-label', `Target row ${'ABCDEFGHIJKL'[row]}, column ${col + 1}: ${v || 'untried'}${scanInfo ? `; ${scanInfo}` : ''}`);
      cell.title = v ? v[0].toUpperCase() + v.slice(1) : 'Untried';
      if (v) { cell.classList.add(v === 'miss' ? 'peg-miss' : 'peg-hit'); cell.title = v === 'miss' ? 'Miss' : v === 'sunk' ? 'Sunk' : 'Hit'; }
      cell.disabled = false; // keep previous shots reachable for keyboard and screen-reader review
      cell.setAttribute('aria-disabled', String(!ctx.myTurn || (!!v && !sonarMode && !torp)));
    }

    // sounds: a splash for a miss, a boom for a hit, and a callout when a ship goes down
    const sunkMine = sea.mine.filter((x) => x.sunk).length, sunkTheirs = sea.enemy.filter((x) => x.sunk).length;
    if (newOut || newIn) {
      const v = newOut ? shots.get(`${sea.last?.[0]},${sea.last?.[1]}`) : lastIn?.[2];
      ctx.sfx(v === 'miss' ? 'splash' : 'boom');
      if (v !== 'miss' && newIn) {
        ctx.buzz(80);
        // a hit on my fleet: the (small, on a phone) grid pulses and says which ship
        const grid = $('sbMine'), s = shipAt.get(`${lastIn[0]},${lastIn[1]}`);
        grid.classList.remove('hit-pulse'); void grid.offsetWidth; grid.classList.add('hit-pulse');
        Kit.flyText(grid, `Hit on your ${s?.name || sea.mine[s?.idx]?.name || 'ship'}!`, 'bad');
      }
    }
    if (render.sunk && sunkTheirs > render.sunk[1]) Kit.callout('💥 SUNK!', 'gold');
    else if (render.sunk && sunkMine > render.sunk[0]) Kit.callout('🌊 Ship lost', 'bad');
    render.sunk = [sunkMine, sunkTheirs];
    seenShots = sea.myShots.length; seenIncoming = sea.theirShots.length;

    // side panel
    let status;
    if (placing) status = !playing ? '⚓ Fleets are being placed…' : ready ? '⚓ Ready — waiting for your opponent…'
      : pick >= 0 && pick < spec().length ? `Place your ${spec()[pick][0]} (${spec()[pick][1]}) — ${horizontal ? 'horizontal' : 'vertical'}` : 'Fleet placed — tap Ready (or tap a ship to move it).';
    else status = ctx.myTurn ? `🎯 Fire! ${sea.shotsLeft > 1 ? `${sea.shotsLeft} shots left` : ''}` : S.phase === 'playing' ? 'Incoming…' : 'Battle over';
    $('sbStatus').textContent = status;
    const list = $('sbShips'); list.innerHTML = '';
    spec().forEach(([name, len], i) => {
      const b = ctx.el('button', 'ship-btn' + (i === pick ? ' on' : '') + (layout[i] ? ' done' : ''), `${name} ${'■'.repeat(len)}`);
      b.onclick = () => { pick = i; ctx.rerender(); };
      list.append(b);
    });
    $('sbReady').disabled = layout.filter(Boolean).length !== spec().length;
    $('sbSonar').hidden = !sea.sonar;
    $('sbSonar').disabled = !ctx.myTurn;
    $('sbSonar').classList.toggle('on', sonarMode);
    if (!sea.torpedo || !ctx.myTurn) { torp = null; torpAim = -1; }
    $('sbTorp').hidden = !sea.torpedo;
    $('sbTorp').disabled = !ctx.myTurn;
    $('sbTorp').classList.toggle('on', !!torp);
    $('sbTorp').textContent = torp === 'h' ? '💥 Torpedo ↔' : torp === 'v' ? '💥 Torpedo ↕' : '💥 Torpedo';
    const scanLog = $('sbScanLog');
    scanLog.hidden = !sea.scans.length;
    scanLog.innerHTML = '';
    if (sea.scans.length) {
      scanLog.append(ctx.el('b', '', 'Your sonar scans'));
      for (const [r, c, count] of sea.scans) {
        const coord = (y, x) => `${'ABCDEFGHIJKL'[y]}${x + 1}`;
        scanLog.append(ctx.el('div', '', `${coord(r, c)}: ${coord(Math.max(0, r - 1), Math.max(0, c - 1))}–${coord(Math.min(N - 1, r + 1), Math.min(N - 1, c + 1))}, ${count} ship squares (scan, not a hit)`));
      }
    }
    $('sbEnemy').classList.toggle('torp', !!torp);
    if (torp && torpAim >= 0) paintAim(torpAim);   // keep the previewed line through a redraw
    // each fleet as ship silhouettes, one segment per square: hit squares of your own ships are marked,
    // and sunk ships are struck through
    const fleet = (label, ships, own) => {
      const row = ctx.el('div', 'sb-fleet'); row.append(ctx.el('small', '', label));
      for (const sh of ships) {
        const hull = ctx.el('span', 'sb-hull' + (sh.sunk ? ' sunk' : '')); hull.title = sh.name + (sh.sunk ? ' (sunk)' : '');
        const hits = own && sh.cells ? sh.cells.filter((x) => incoming.has(x.join())).length : sh.sunk ? sh.size : 0;
        for (let k = 0; k < (sh.size || sh.cells?.length || 0); k++) hull.append(ctx.el('i', k < hits ? 'x' : ''));
        row.append(hull);
      }
      return row;
    };
    $('sbFleets').innerHTML = '';
    $('sbFleets').append(fleet('Enemy', sea.enemy, false), fleet('Yours', sea.mine, true));
    const review = $('sbReview');
    review.hidden = S.phase !== 'over';
    if (S.phase === 'over') {
      const hits = sea.myShots.filter(([, , v]) => v !== 'miss').length;
      const misses = sea.myShots.filter(([, , v]) => v === 'miss').length;
      const myScans = sea.scans.length;
      review.textContent = `Post-game hunt · your shots: ${hits} hits, ${misses} misses · your sonar scans: ${myScans}. Purple marks show the opponent’s scans of your waters (${rivalScans.length}); each centre gives their count.`;
    }
  }

  // while placing, a ship can be dragged to a new spot: grab any part of it and it follows your finger,
  // staying put wherever it wouldn't fit. A tap (no drag) still picks it up.
  function dragToPlace(grid) {
    const placing = () => S && S.sea.stage === 'placing' && S.sea.player === S.me.id && !S.sea.ready[S.me.id];
    const cellAt = (e) => {
      const el = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('.sea-cell');
      const i = el ? [...grid.children].indexOf(el) : -1;
      return i < 0 ? null : [Math.floor(i / N), i % N];
    };
    grid.addEventListener('pointerdown', (e) => {
      if (!placing()) return;
      const i = [...grid.children].indexOf(e.target.closest('.sea-cell'));
      const r = Math.floor(i / N), c = i % N;
      const idx = layout.findIndex((x) => x && cellsOf(x).some(([y, z]) => y === r && z === c));
      if (idx < 0) return;
      drag = { idx, off: layout[idx][3] ? c - layout[idx][1] : r - layout[idx][0], from: `${r},${c}` };
      try { grid.setPointerCapture(e.pointerId); } catch {}
    });
    grid.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const at = cellAt(e);
      if (!at || at.join() === drag.from) return;
      drag.from = at.join(); dragged = true;
      const [, , len, h] = layout[drag.idx];
      const item = h ? [at[0], at[1] - drag.off, len, h] : [at[0] - drag.off, at[1], len, h];
      if (fits(item, drag.idx)) { layout[drag.idx] = item; ctx.rerender(); }
    });
    const end = () => { drag = null; };
    grid.addEventListener('pointerup', end);
    grid.addEventListener('pointercancel', end);
  }

  function onMine(i) {
    if (dragged) { dragged = false; return; }  // the click that ends a drag
    const r = Math.floor(i / N), c = i % N;
    const at = layout.findIndex((x) => x && cellsOf(x).some(([y, z]) => y === r && z === c));
    if (at >= 0) { layout[at] = null; pick = at; return ctx.rerender(); }  // pick a ship back up
    if (pick < 0 || pick >= spec().length) return;
    const item = [r, c, spec()[pick][1], horizontal];
    if (!fits(item, pick)) return ctx.toast("It doesn't fit there.");
    layout[pick] = item;
    const next = spec().findIndex((_, k) => !layout[k]);
    pick = next;
    ctx.rerender();
  }

  function onEnemy(i) {
    if (!ctx.myTurn) return;
    const r = Math.floor(i / N), c = i % N;
    if (sonarMode) { sonarMode = false; return ctx.quiet(ctx.act('sonar', { r, c })); }
    if (torp && lastPointer !== 'mouse' && torpAim !== i) {   // #660: on a touch screen the first tap shows the line, the second fires
      torpAim = i; paintAim(i);
      return ctx.toast('Tap the same square again to fire, or another square to move the line.');
    }
    if (torp) {
      const dir = torp; torp = null; torpAim = -1;
      for (const cell of $('sbEnemy').children) cell.classList.remove('aim');
      ctx.sfx('whoosh');
      return ctx.quiet(ctx.act('torpedo', { r, c, dir }));
    }
    ctx.quiet(ctx.act('fire', { r, c }));
  }

  // both fleets are placed at once, so the top bar says what to do rather than whose turn it is
  function turnText(s) {
    const sea = s.sea;
    if (sea.stage !== 'placing' || s.phase !== 'playing') return null;
    if (sea.player !== s.me.id) return '⚓ Fleets are being placed…';
    return sea.ready[s.me.id] ? '⚓ Waiting for the other fleet…' : '⚓ Place your fleet';
  }

  return { mount, render, turnText, ownSounds: true };
})();
