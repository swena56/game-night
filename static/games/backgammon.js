// Backgammon: an HTML board drawn from your side (your home board bottom right, whichever colour you
// play). Tap a checker (or the bar), then a highlighted point or the tray to move. Undo until you end.
UI.backgammon = (() => {
  let seenEnd = null, seenCube = null;  // the last game-end line shown; the cube's value last drawn
  let S, ctx, sel = null, seenMoves = null, seenRoll = '', seenOff = null, prevBar = null;
  let mode2d = false, overhead = false, gl = null, glLoading = false, glFailed = false, lastTapFn = null;
  const $ = (id) => document.getElementById(id);

  function cleanup3d() {
    if (gl) { gl.dispose(); gl = null; }
    glLoading = false;
  }

  function applyView() {
    const show3d = !mode2d && !!gl;
    const s3 = $('bg3d'), s2 = $('bgBoard');
    if (s3) s3.hidden = !show3d;
    if (s2) s2.hidden = show3d;
    const tilt = $('bgTilt'), reset = $('bgReset'), toggle = $('bgView');
    if (tilt) tilt.hidden = !show3d;
    if (reset) reset.hidden = !show3d;
    if (toggle) {
      toggle.hidden = glFailed;
      toggle.textContent = show3d ? 'Top 2D' : '3D view';
      toggle.setAttribute('aria-pressed', String(!show3d));
    }
    if (show3d && gl) {
      gl.resize();
      if (S && ctx) render(S, ctx);
    } else if (!mode2d && !gl && !glLoading && !glFailed) {
      init3d();
    }
  }

  function init3d() {
    if (gl || glLoading || glFailed || !window.Backgammon3D || !window.GL3) return;
    const stage = $('bg3d');
    if (!stage || !stage.isConnected) return;
    glLoading = true;
    GL3.load().then(() => {
      glLoading = false;
      const cur = $('bg3d');
      if (!cur || !cur.isConnected || gl) return;
      const wasHidden = cur.hidden;
      if (!mode2d) cur.hidden = false;
      gl = Backgammon3D.create(cur, {
        onTap: (where) => lastTapFn?.(where),
        onRollClick: () => {
          const btn = $('bgRoll');
          if (btn && !btn.hidden) btn.click();
        },
        onLost: () => {
          cleanup3d();
          if (!mode2d && S) setTimeout(init3d, 120);
        },
      });
      if (!gl) { glFailed = true; cur.hidden = wasHidden; }
      applyView();
    }).catch(() => { glLoading = false; glFailed = true; applyView(); });
  }

  function mount(main, side) {
    cleanup3d();
    sel = null; seenMoves = null; seenRoll = ''; seenOff = null; prevBar = null;
    glFailed = false; overhead = false; lastTapFn = null;
    try { mode2d = localStorage.getItem('backgammon.view') === '2d'; } catch { mode2d = false; }
    main.innerHTML = `<div class="bg">
      <div class="bg-info"><span id="bgOpp"></span><div class="bg-view-tools"><span id="bgScore"></span><button id="bgTilt" class="bg-vbtn" type="button" hidden>Overhead</button><button id="bgReset" class="bg-vbtn" type="button" hidden>↺ Reset</button><button id="bgView" class="bg-vbtn" type="button">Top 2D</button></div></div>
      <div id="bgRace" class="bg-race" title="The pip race: fewer pips to bear off is ahead"><i></i><b></b></div>
      <div id="bg3d" class="bg-3d" hidden><div class="bg-3d-hint" aria-hidden="true">Drag to orbit · Scroll to zoom · Click a point or checker</div></div>
      <div id="bgBoard" class="bg-board"></div>
      <div class="bg-info"><span id="bgMe"></span><span id="bgDice" class="bg-dice"></span></div>
      <div class="row bg-actions">
        <button id="bgDouble" class="big">🎲 Double</button>
        <button id="bgTake" class="primary big">✋ Take</button>
        <button id="bgDrop" class="big danger">🏳️ Drop</button>
        <button id="bgRoll" class="primary big">🎲 Roll</button>
        <button id="bgUndo" class="big">↩ Undo</button>
        <button id="bgEnd" class="primary big">✅ End turn</button>
      </div>
      <p id="bgHint" class="hint"></p>
    </div>`;
    side.innerHTML = `<div class="panel"><ul class="rules bg-rules">
      <li>Tap a checker, then a highlighted point. Doubles move four times.</li>
      <li>A lone checker can be hit to the bar; it must come back in first.</li>
      <li>All your checkers home? Bear off into the tray on the right.</li>
      <li>Gammon (they bore none off) = 2 points · backgammon = 3.</li>
      <li>🎲 Before rolling you may double the stakes; your rival takes (and owns the cube) or drops and loses.</li></ul>
      <div id="bgCube" class="bg-cube"></div></div>
      <div id="bgPlan" class="panel bg-plan" hidden><h3>🎲 Remaining-dice plan</h3><p id="bgPlanNote"></p><ol id="bgPlanList"></ol></div>`;
    $('bgRoll').onclick = () => ctx.quiet(ctx.act('roll'));
    $('bgDouble').onclick = async () => (await ctx.ask(`Offer to double? The game would be worth ${S.backgammon.cube * 2}, and your rival takes the cube.`, { ok: '🎲 Double' })) && ctx.quiet(ctx.act('double'));
    $('bgTake').onclick = () => ctx.quiet(ctx.act('take'));
    $('bgDrop').onclick = async () => (await ctx.ask(`Drop and lose ${S.backgammon.cube} point${S.backgammon.cube > 1 ? 's' : ''} now?`, { ok: '🏳️ Drop', danger: true })) && ctx.quiet(ctx.act('drop'));
    $('bgUndo').onclick = () => { sel = null; ctx.quiet(ctx.act('undo')); };
    $('bgEnd').onclick = () => { sel = null; ctx.quiet(ctx.act('end')); };
    $('bgView').onclick = () => {
      mode2d = !mode2d;
      try { localStorage.setItem('backgammon.view', mode2d ? '2d' : '3d'); } catch {}
      applyView();
    };
    $('bgTilt').onclick = () => {
      if (!gl) return;
      overhead = !overhead;
      gl.setOverhead(overhead);
      $('bgTilt').textContent = overhead ? 'Angled' : 'Overhead';
    };
    $('bgReset').onclick = () => {
      if (!gl) return;
      overhead = false;
      $('bgTilt').textContent = 'Overhead';
      gl.resetCamera();
    };
    if (!mode2d) init3d();
  }

  function unmount() { cleanup3d(); S = null; ctx = null; lastTapFn = null; }

  function render(s, c) {
    S = s; ctx = c;
    const g = S.backgammon;
    const view = g.me || 'w';                       // spectators watch from White's side
    const toV = (i) => (view === 'w' ? i : 25 - i);  // real point → displayed number (home = 1..6)
    const mine = ctx.myTurn && S.phase === 'playing';
    const legal = mine ? g.legal : [];
    const sources = new Set(legal.map(([f]) => String(f)));
    if (sel != null && !sources.has(String(sel))) sel = null;
    if (sel == null && sources.size === 1 && sources.has('bar')) sel = 'bar';
    const dests = new Set(legal.filter(([f]) => String(f) === String(sel)).map(([, t]) => String(t)));
    const last = new Set((g.moves.length ? g.moves : g.last).flatMap(([f, t]) => [String(f), String(t)]));
    const myColor = view, oppColor = view === 'w' ? 'b' : 'w';

    const tap = (where) => {
      if (!mine) return;
      const key = String(where);
      if (sel != null && dests.has(key)) {
        const to = key === 'off' ? 'off' : +key;
        const frm = String(sel) === 'bar' ? 'bar' : +sel;
        sel = null;
        return ctx.quiet(ctx.act('move', { from: frm, to }));
      }
      sel = sources.has(key) && String(sel) !== key ? (key === 'bar' ? 'bar' : +key) : null;
      // a checker with only one place to go goes there on the first tap
      const only = sel != null ? [...new Set(legal.filter(([f]) => String(f) === String(sel)).map(([, t]) => String(t)))] : [];
      if (only.length === 1) {
        const frm = sel; sel = null;
        return ctx.quiet(ctx.act('move', { from: frm, to: only[0] === 'off' ? 'off' : +only[0] }));
      }
      ctx.rerender();
    };
    lastTapFn = tap;

    const board = $('bgBoard');
    // where each point's top checker sat before this redraw, so a checker just moved can glide over
    const movesKey = JSON.stringify([g.moves, g.last]);
    const movedNow = seenMoves != null && movesKey !== seenMoves;
    const glideFrom = movedNow ? topRects(board) : null;
    seenMoves = movesKey;
    board.innerHTML = '';
    const point = (v, top) => {
      const i = view === 'w' ? v : 25 - v;          // displayed → real
      const n = g.points[i - 1];
      const el = ctx.el('button', `bg-pt ${top ? 'top' : 'bottom'} ${v % 2 ? 'odd' : 'even'}`);
      el.dataset.i = i;
      if (String(sel) === String(i)) el.classList.add('sel');
      if (dests.has(String(i))) el.classList.add('dest');
      if (sources.has(String(i)) && sel == null) el.classList.add('src');
      if (last.has(String(i))) el.classList.add('last');
      const stack = ctx.el('div', 'bg-stack');
      const color = n > 0 ? 'w' : 'b', count = Math.abs(n);
      for (let k = 0; k < Math.min(count, 5); k++) stack.append(ctx.el('span', `bg-ck ${color}`, k === 4 && count > 5 ? String(count) : ''));
      el.dataset.k = String(i);
      el.append(stack, ctx.el('small', 'bg-num', String(v)));
      el.onclick = () => tap(i);
      return el;
    };
    const half = (vs, top) => { const h = ctx.el('div', 'bg-half'); for (const v of vs) h.append(point(v, top)); return h; };
    const barEl = (color, top) => {
      const el = ctx.el('button', `bg-bar ${top ? 'top' : 'bottom'}`);
      el.dataset.k = 'bar-' + color;
      const n = g.bar[color];
      for (let k = 0; k < Math.min(n, 4); k++) el.append(ctx.el('span', `bg-ck ${color}`, k === 3 && n > 4 ? String(n) : ''));
      if (color === myColor) {
        if (String(sel) === 'bar') el.classList.add('sel');
        else if (sources.has('bar')) el.classList.add('src');
        el.onclick = () => tap('bar');
      } else el.disabled = true;
      return el;
    };
    const tray = (color, top) => {
      const el = ctx.el('button', `bg-off ${top ? 'top' : 'bottom'}`);
      el.dataset.k = 'off-' + color;
      const n = g.off[color];
      for (let k = 0; k < n; k++) el.append(ctx.el('span', `bg-slab ${color}`));
      el.title = `${n} borne off`;
      if (color === myColor && dests.has('off')) { el.classList.add('dest'); el.onclick = () => tap('off'); } else el.disabled = !dests.has('off');
      return el;
    };
    // top: 13–18 | bar | 19–24 | tray (opponent's)   bottom: 12–7 | bar | 6–1 | tray (mine)
    board.append(half([13, 14, 15, 16, 17, 18], true), barEl(oppColor, true), half([19, 20, 21, 22, 23, 24], true), tray(oppColor, true),
      half([12, 11, 10, 9, 8, 7], false), barEl(myColor, false), half([6, 5, 4, 3, 2, 1], false), tray(myColor, false));

    // the newest move glides from where it started (a hit checker flies to the bar too)
    let wasHit = false;
    if (glideFrom) {
      const mv = (g.moves.length ? g.moves : g.last).at(-1);
      const fromKey = (f, color) => (String(f) === 'bar' ? 'bar-' + color : String(f));
      if (mv) {
        const [f, t] = mv, mover = g.moves.length ? g.turn : (g.turn === 'w' ? 'b' : 'w');
        const toKey = String(t) === 'off' ? 'off-' + mover : String(t);
        glide(board, glideFrom.get(fromKey(f, mover)), toKey);
        ctx.sfx(String(t) === 'off' ? 'chip' : 'place');
        const victim = mover === 'w' ? 'b' : 'w';
        if (prevBar && g.bar[victim] > prevBar[victim]) {
          wasHit = true;
          glide(board, glideFrom.get(toKey), 'bar-' + victim); ctx.sfx('capture');
          // a hit: your checker sent to the bar, or theirs
          if (victim === myColor && g.me) { Kit.callout('💥 Hit!', 'bad', { ms: 1000 }); ctx.buzz(70); }
          else if (g.me) Kit.flyText(board.querySelector(`[data-k="bar-${victim}"]`) || board, 'Hit!', 'good');
        }
      }
    }
    if (gl && !mode2d) {
      gl.sync(g, { sel, sources, dests, last, animateMove: movedNow, wasHit });
    }
    // dice, buttons, names: real dice with pips, tumbling when they're freshly rolled
    const dice = $('bgDice'); dice.innerHTML = '';
    const left = [...g.dice];
    const rollKey = `${g.turn}|${g.rolled.join()}|${g.last?.length ?? 0}|${g.score?.w},${g.score?.b}`;
    const fresh = g.rolled.length && seenRoll && rollKey !== seenRoll && !g.moves.length;
    seenRoll = rollKey;
    for (const d of g.rolled) {
      const used = !left.includes(d); if (!used) left.splice(left.indexOf(d), 1);
      const die = Dice.die(d, 'small bg-die' + (used ? ' used' : '') + (g.turn === myColor ? '' : ' theirs'));
      die.setAttribute('aria-label', String(d));
      dice.append(die);
    }
    if (fresh) Dice.roll(dice.children);
    // the race: a bar split by pip counts (the shorter journey home is ahead)
    const pm = g.pips[myColor], po = g.pips[oppColor], race = $('bgRace');
    race.firstChild.style.width = (pm + po ? (po / (pm + po)) * 100 : 50) + '%';
    race.firstChild.className = 'me-' + myColor;
    race.lastChild.textContent = pm === po ? 'Even race' : pm < po ? `You lead by ${po - pm} pips` : `Behind by ${pm - po} pips`;
    if (!g.me) race.lastChild.textContent = `Pips: ${pm}–${po}`;
    // bearing off: each checker into the tray clicks; the last one is a moment
    const offNow = g.off.w + g.off.b;
    if (seenOff != null && offNow > seenOff && g.off[g.turn === 'w' ? 'b' : 'w'] === (g.total || 15)) Kit.callout('🏁 All home!', 'gold');
    // a gammon or backgammon doubles or triples the game: say so
    const end = S.log.slice(-4).reverse().find((e) => e.text.startsWith('🏁')) || null;
    if (end && end.id !== seenEnd && seenEnd != null) {
      if (/ a backgammon/.test(end.text)) Kit.callout('Backgammon ×3', 'gold', { ms: 1800, sound: 'fanfare' });
      else if (/ a gammon/.test(end.text)) Kit.callout('Gammon ×2', 'gold', { ms: 1600, sound: 'fanfare' });
    }
    seenEnd = end?.id ?? seenEnd ?? 0;
    seenOff = offNow;
    prevBar = { ...g.bar };
    const name = (col) => ctx.player(g.names[col])?.name ?? '?';
    $('bgOpp').textContent = `${oppColor === 'w' ? '⚪' : '⚫'} ${name(oppColor)} · ${g.pips[oppColor]} pips`;
    $('bgMe').textContent = `${myColor === 'w' ? '⚪' : '⚫'} ${g.me ? 'You' : name(myColor)} · ${g.pips[myColor]} pips`;
    $('bgScore').textContent = g.match > 1 ? `Match to ${g.match}: ${g.score[myColor]}–${g.score[oppColor]}` : '';
    const answering = mine && !!g.offer;
    $('bgRoll').hidden = !mine || g.rolled.length > 0 || answering;
    $('bgDouble').hidden = !g.canDouble;
    $('bgTake').hidden = $('bgDrop').hidden = !answering;
    // the doubling cube sits on the bar: in the middle until someone owns it, then on their side
    if (g.cubeOn && !g.crawford) {
      const owner = g.owner === myColor ? 'bottom' : g.owner ? 'top' : 'bottom';
      const cube = ctx.el('span', 'bg-cubeblock' + (g.owner ? '' : ' mid') + (seenCube != null && seenCube !== g.cube ? ' flip' : ''), String(g.cube === 1 ? 64 : g.cube));
      cube.title = `Doubling cube: ${g.cube}`;
      board.querySelector(`.bg-bar.${owner}`)?.append(cube);
    }
    seenCube = g.cube;
    $('bgCube').textContent = !g.cubeOn ? '' : g.crawford ? '🎲 Crawford game: no doubling' : `🎲 Cube: ${g.cube} · ${!g.owner ? 'either player can double'
      : g.owner === myColor && g.me ? 'only you can double' : `only ${name(g.owner)} can double`}`;
    renderPlans(g);
    $('bgUndo').hidden = !mine || !g.moves.length;
    $('bgEnd').hidden = !mine || !g.canEnd;
    $('bgHint').textContent = answering ? `${name(g.offer)} doubles! Take to play on for ${g.cube * 2}, or drop and lose ${g.cube}.`
      : !mine ? (S.phase === 'playing' ? (g.offer ? `Waiting for ${ctx.player(S.turn)?.name ?? ''} to take or drop…` : `${ctx.player(S.turn)?.name ?? ''} is moving…`) : '')
      : !g.rolled.length ? 'Roll the dice.' : g.canEnd ? (g.moves.length ? 'Done? End your turn (or undo).' : "No legal moves. End your turn.")
      : sel != null ? 'Now tap a highlighted point.' : g.bar[myColor] ? 'Bring your checker in from the bar first.' : 'Tap a glowing checker to move it.';
  }

  function renderPlans(g) {
    const box = $('bgPlan'), note = $('bgPlanNote'), list = $('bgPlanList'), a = g.analysis;
    box.hidden = !a || !a.dice.length;
    list.replaceChildren();
    if (box.hidden) return;
    note.textContent = a.need
      ? `The rules require ${a.need} of your ${a.dice.length} remaining dice. These are legal continuations from this position.`
      : 'No legal die move remains; you can end your turn.';
    if (a.need === 1 && a.dice.length === 2 && a.dice[0] !== a.dice[1]) {
      note.textContent += ' If only one die can be played, the higher playable die takes priority.';
    }
    const pointName = (x) => x === 'bar' || x === 'off' ? x : String(g.turn === 'w' ? x : 25 - x);
    a.plans.slice(0, 3).forEach((path) => {
      const item = ctx.el('li', '');
      item.textContent = path.length ? path.map(([from, to, die]) => `d${die}: ${pointName(from)} → ${pointName(to)}`).join(' · ') : 'No moves available';
      list.append(item);
    });
  }

  // the rect of the top checker on each point, the bar and the trays (and how many sit on each bar)
  function topRects(board) {
    const m = new Map();
    board.querySelectorAll('[data-k]').forEach((el) => {
      const ck = el.classList.contains('bg-off') ? el : el.querySelector('.bg-stack .bg-ck:last-child') || el.querySelector('.bg-ck:last-child') || el;
      m.set(el.dataset.k, ck.getBoundingClientRect());
    });
    return m;
  }
  function glide(board, from, toKey) {
    if (!from || !motionOK()) return;
    const host = board.querySelector(`[data-k="${toKey}"]`);
    const ck = host?.classList.contains('bg-off') ? host.lastElementChild : host?.querySelector('.bg-stack .bg-ck:last-child') || host?.querySelector('.bg-ck:last-child');
    if (!ck?.animate) return;
    const to = ck.getBoundingClientRect();
    ck.animate([{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px)`, zIndex: 5 },
      { transform: 'none', zIndex: 5 }], { duration: 340, easing: 'cubic-bezier(.3, .9, .4, 1)' });
  }

  return { mount, render, unmount, ownSounds: true };
})();
