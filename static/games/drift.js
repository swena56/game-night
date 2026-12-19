// Sky Drift: the map in 3D (three.js) with wind arrows streaming through four layers of sky, or a flat map.
// Pick ⬆ / ⏸ / ⬇ (and 🔥) — the dotted line shows where that would carry you — then ✅ Lock in. When
// everyone has, every balloon changes height and drifts at once, and this plays the turn back.
// Ideas #858–#877: drop-line + capture square under the preview, altitude tethers, the storm's danger square and
// heading, a 🔮 second-turn forecast, slipstream rings, keys, a foldable gauge and swipes, instanced countryside,
// balloons leaning into the wind, tracked disposal, a richer flat map, streak pips, a turn-clock bar, sounds for
// the burner / climb / descend / wind shifts, multi-colour pennant bursts, and playback synced to readyIn.
UI.drift = (() => {
  let still = false;
  let forecastOn = true, gaugeMin = null, keyFn = null, lastWinds = '', tickS = -1, renderedAt = 0;
  try { forecastOn = localStorage.getItem('sk.forecast') !== '0'; } catch { /* private mode */ }
  // #875: a few cues of our own (pennants and the storm already have theirs)
  const snd = (fn, pan = 0, vol = 1) => window.Snd?.play?.((t, K) => fn(t, K, K.at({ room: 'outdoor', send: 0.15, pan, vol })));
  const SND = {
    burner: () => snd((t, K, d) => { K.burst(d, t, { type: 'bandpass', f: 700, q: 0.8, vol: 0.16, tau: 0.35 }); K.burst(d, t + 0.05, { type: 'lowpass', f: 300, q: 0.7, vol: 0.12, tau: 0.5 }); }),
    up: () => snd((t, K, d) => { K.mode(d, t, 520, 0.06, 0.08); K.mode(d, t + 0.07, 700, 0.06, 0.1); }),
    down: () => snd((t, K, d) => { K.mode(d, t, 600, 0.06, 0.08); K.mode(d, t + 0.07, 430, 0.06, 0.1); }),
    hold: () => snd((t, K, d) => { K.mode(d, t, 560, 0.05, 0.08); }),
    wind: () => snd((t, K, d) => { K.burst(d, t, { type: 'bandpass', f: 500, q: 0.6, vol: 0.08, tau: 0.9 }); K.sweep(d, t, { f0: 300, f1: 900, dur: 0.9, vol: 0.03, type: 'sine', attack: 0.2 }); }),
  };
  let S, ctx, gl = null, flat = null, raf = 0, ro = null;
  let hoverPick = null, pick = 'hold', burn = false, seenTurn = 0, primed = false, play = null, lastDraw = 0;
  const $ = (id) => document.getElementById(id);
  const ARROW = { '1,0': '→', '1,1': '↘', '0,1': '↓', '-1,1': '↙', '-1,0': '←', '-1,-1': '↖', '0,-1': '↑', '1,-1': '↗' };
  const LAYER_COL = ['#4cc9f0', '#80ed99', '#ffd166', '#ff8fab'];
  const LAYER_NAME = ['Low', 'Mid', 'High', 'Top'];
  const PLAY = 2.6;
  const D = () => S.drift;
  const colorOf = (id) => ctx?.player(id)?.color ?? '#ccc';
  const arrow = (w) => ARROW[D().dirs[w[0]].join(',')];
  const amIn = () => S?.phase === 'playing' && D().options && Object.keys(D().options).length > 0;
  const locked = () => !!D().mine;
  const canPick = () => amIn() && !locked() && !play;

  function mount(main, side) {
    gl = null; flat = null; play = null; seenTurn = 0; primed = false; pick = 'hold'; burn = false;
    main.innerHTML = `<div class="sk"><div class="sk-timer" id="skTimer" hidden><i></i></div><div class="sk-hud"><span id="skTurn"></span><span id="skMe"></span></div>
      <div class="sk-stage" id="skStage"><div class="sk-gauge" id="skGauge"></div><div class="sk-pop" id="skPop" hidden></div>
        <div class="sk-view" aria-label="View"><button data-v="in" aria-label="Zoom in">＋</button><button data-v="out" aria-label="Zoom out">－</button><button data-v="l" aria-label="Turn left">⟲</button><button data-v="r" aria-label="Turn right">⟳</button><button data-v="me" aria-label="Find my balloon">🎯</button><button data-v="home" aria-label="Whole map">⌂</button><button data-v="fc" aria-label="Second-turn forecast" title="🔮 Show the next turn too (Hold, forecast wind)">🔮</button></div></div>
      <div class="sk-ctl" id="skCtl">
        <div class="sk-picks" id="skPicks">
          <button data-p="up"><b>⬆ Climb</b><small></small></button>
          <button data-p="hold"><b>⏸ Hold</b><small></small></button>
          <button data-p="down"><b>⬇ Descend</b><small></small></button>
          <button data-p="anchor" id="skAnchor" hidden title="Once a game: stay right where you are this turn"><b>⚓ Anchor</b><small></small></button>
        </div>
        <div class="sk-row"><button class="sk-burn ghost-btn" id="skBurn">🔥 Burner</button><button class="sk-go" id="skGo">✅ Lock in</button></div>
      </div>
      <p id="skHint" class="hint"></p></div>`;
    side.innerHTML = '<div class="panel"><h3>Pennants</h3><div id="skBoard" class="sk-board"></div><div id="skMore"></div></div>';
    $('skCtl').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !canPick()) return;
      if (b.dataset.p) return choose(b.dataset.p);
      if (b.id === 'skBurn') { burn = !burn && (D().fuel[S.me.id] > 0); if (burn) SND.burner(); }
      else if (b.id === 'skGo') return lockIn();
      controls();
    });
    const stage = $('skStage');
    Kit.fit(stage);  // landscape: the stage takes the window's height
    stage.style.touchAction = 'none';
    // #111: one finger orbits; two fingers pinch to zoom, slide to pan and twist to turn; a double tap finds my
    // balloon. (Mouse: drag orbits, right- or shift-drag pans, the wheel zooms.)
    const fingers = new Map();
    let two = null, lastTap = 0;
    const pair = () => {
      const [[ax, ay], [bx, by]] = [...fingers.values()];
      return { mx: (ax + bx) / 2, my: (ay + by) / 2, d: Math.hypot(bx - ax, by - ay), a: Math.atan2(by - ay, bx - ax) };
    };
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.sk-view, .sk-gauge')) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY, e.button === 2 || e.shiftKey]);
      try { stage.setPointerCapture(e.pointerId); } catch {}
      if (fingers.size === 2) two = pair();
      else if (fingers.size === 1) {
        const now = performance.now();
        if (now - lastTap < 320) { gl?.findMe(); lastTap = 0; } else lastTap = now;
      }
    });
    stage.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId);
      if (!f || !gl) return;
      const dx = e.clientX - f[0], dy = e.clientY - f[1];
      f[0] = e.clientX; f[1] = e.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 3) lastTap = 0;
      if (fingers.size >= 2 && two) {
        const p = pair();
        let da = p.a - two.a; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (p.d > 10 && two.d > 10) gl.zoom(two.d / p.d);
        gl.pan(p.mx - two.mx, p.my - two.my);
        gl.turn(-da);
        two = p;
      } else if (f[2]) gl.pan(dx, dy);
      else gl.orbit(dx * 0.008, dy * 0.005);
    });
    const up = (e) => { fingers.delete(e.pointerId); two = fingers.size === 2 ? pair() : null; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('contextmenu', (e) => e.preventDefault());
    stage.querySelector('.sk-view').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !gl) return;
      ({ in: () => gl.zoom(0.8), out: () => gl.zoom(1.25), l: () => gl.turn(-Math.PI / 4), r: () => gl.turn(Math.PI / 4), me: () => gl.findMe(), home: () => gl.home(),
        fc: () => { forecastOn = !forecastOn; try { localStorage.setItem('sk.forecast', forecastOn ? '1' : '0'); } catch { /* private */ } viewBtns(); } })[b.dataset.v]?.();
    });
    // #864: the gauge folds to just my layer (tap it); phones start folded
    gaugeMin = gaugeMin ?? (window.innerWidth < 520);
    $('skGauge').addEventListener('click', () => { gaugeMin = !gaugeMin; gauge(); });
    // #1609: hovering a Climb / Descend button lights the layer it would take you to
    $('skPicks').addEventListener('pointerover', (e) => { const b = e.target.closest('button[data-p]'); if (b && b.dataset.p !== hoverPick) { hoverPick = b.dataset.p; gauge(); } });
    $('skPicks').addEventListener('pointerleave', () => { if (hoverPick) { hoverPick = null; gauge(); } });
    // #864: swipe up / down on the controls to climb / descend
    let sy = null;
    $('skCtl').addEventListener('touchstart', (e) => { sy = e.touches[0]?.clientY ?? null; }, { passive: true });
    $('skCtl').addEventListener('touchend', (e) => {
      const y = e.changedTouches[0]?.clientY; if (sy == null || y == null || !canPick()) return;
      const dy = y - sy; sy = null;
      if (Math.abs(dy) > 45) choose(dy < 0 ? 'up' : 'down');
    });
    // #863: keys: ↑/W climb, ↓/S descend, H hold, B burner, Enter lock in; Q/E turn, +/- zoom, F find me, 0 home
    keyFn = (e) => {
      if (!S?.drift || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      const k = e.key.toLowerCase();
      const cam = { q: () => gl?.turn(-Math.PI / 8), e: () => gl?.turn(Math.PI / 8), '+': () => gl?.zoom(0.85), '=': () => gl?.zoom(0.85), '-': () => gl?.zoom(1.18), f: () => gl?.findMe(), 0: () => gl?.home() }[k];
      if (cam) { cam(); e.preventDefault(); return; }
      if (!canPick()) return;
      if (k === 'arrowup' || k === 'w') choose('up');
      else if (k === 'arrowdown' || k === 's') choose('down');
      else if (k === 'h' || k === 'arrowleft' || k === 'arrowright') choose('hold');
      else if (k === 'b') { burn = !burn && (D().fuel[S.me.id] > 0); if (burn) SND.burner(); controls(); }
      else if (k === 'enter' && !e.target.closest?.('button')) lockIn();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', keyFn);
    stage.addEventListener('wheel', (e) => { if (!gl) return; e.preventDefault(); gl.zoom(e.deltaY < 0 ? 0.9 : 1.1); }, { passive: false });
    ro = window.ResizeObserver ? new ResizeObserver(() => (gl || flat)?.resize()) : null;
    ro?.observe(stage);
    GL3.load().then(() => { if (stage.isConnected && !gl) gl = make3d(stage); }).catch(() => {})
      .finally(() => { if (stage.isConnected && !gl && !flat) flat = make2d(stage); const vw = stage.querySelector('.sk-view'); if (vw) vw.hidden = !gl; });
    raf = requestAnimationFrame(loop);
  }

  function unmount() { clearTimeout(pop.t); pop.t = 0; pop.q = []; cancelAnimationFrame(raf); raf = 0; ro?.disconnect(); gl?.dispose(); gl = null; flat?.dispose?.(); flat = null; if (keyFn) window.removeEventListener('keydown', keyFn); keyFn = null; }

  function choose(ch) {
    const pos = D().pos[S.me?.id];
    if (!pos || (ch === 'up' && pos[2] === D().layers - 1) || (ch === 'down' && pos[2] === 0)) return;
    if (ch !== pick) SND[ch]?.();
    pick = ch; controls();
  }
  function lockIn() { if (!canPick()) return; ctx.sfx?.('pop'); ctx.quiet(ctx.act('fly', { choice: pick, burn: pick === 'anchor' ? false : burn })); controls(); }
  function viewBtns() { const b = document.querySelector('.sk-view [data-v="fc"]'); b?.classList.toggle('on', forecastOn); }

  const optKey = () => pick + (burn ? '+' : '');

  const cellDist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  function catches(path, pennants) {
    return new Set(pennants.map((p, i) => path.slice(1).some((cell) => cellDist(cell, p) <= 1) ? i : -1).filter((i) => i >= 0));
  }
  function forecastHold(from, winds) {
    const v = D(), z = from[2], [di, speed] = winds[z], [dx, dy] = v.dirs[di];
    let x = from[0], y = from[1];
    const path = [[x, y, z]];
    for (let i = 0; i < speed; i++) {
      const nx = Math.max(0, Math.min(v.w - 1, x + dx)), ny = Math.max(0, Math.min(v.h - 1, y + dy));
      if (nx === x && ny === y) break;
      x = nx; y = ny; path.push([x, y, z]);
    }
    return path;
  }
  function straightStormForecast(end) {
    const v = D(), st = v.storm;
    if (!st) return false;
    const [dx, dy] = v.dirs[st.d], nx = st.x + dx, ny = st.y + dy;
    if (nx < 1 || nx > v.w - 2 || ny < 1 || ny > v.h - 2) return false;
    return cellDist(end, [nx, ny]) <= 1;
  }

  function controls() {
    const v = D(), me = S.me?.id, pos = v.pos[me];
    const flags = v.pennants || [], windAhead = v.next || v.winds;
    const btns = $('skPicks').children;
    for (const b of btns) {
      const ch = b.dataset.p, z = pos ? Math.max(0, Math.min(v.layers - 1, pos[2] + (ch === 'up' ? 1 : ch === 'down' ? -1 : 0))) : 0;
      const w = v.winds[z];
      let note = pos ? `${LAYER_NAME[z]} · ${arrow(w)} ${w[1]}` : '';
      if (pos && canPick()) {
        const first = v.options[ch + (burn ? '+' : '')] || v.options[ch];
        if (first?.length) {
          const got = catches(first, flags), end = first[first.length - 1];
          const second = forecastHold(end, windAhead);
          const rest = flags.filter((_, i) => !got.has(i));
          const total = got.size + catches(second, rest).size;
          note += ` · +${got.size} now / ${total} in 2 turns${straightStormForecast(end) ? ' · 🌩' : ''}`;
        }
      }
      b.querySelector('small').textContent = note;
      b.title = 'Two-turn guide: current server route plus one Hold step using the next known wind; assumes no future draft, new pennants, or storm throw.';
      b.classList.toggle('on', ch === pick);
      b.disabled = !canPick() || (pos && ((ch === 'up' && pos[2] === v.layers - 1) || (ch === 'down' && pos[2] === 0)));
      b.style.setProperty('--lc', LAYER_COL[z]);
    }
    const fuel = me ? v.fuel[me] ?? 0 : 0;
    if (!fuel) burn = false;
    $('skBurn').textContent = `🔥 Burner ×${fuel}`;
    $('skBurn').classList.toggle('on', burn);
    $('skBurn').disabled = !canPick() || !fuel;
    $('skGo').disabled = !canPick();
    $('skGo').classList.toggle('sk-ready', canPick());
    $('skGo').textContent = locked() ? `✅ Locked: ${v.mine[0] === 'up' ? '⬆' : v.mine[0] === 'down' ? '⬇' : v.mine[0] === 'anchor' ? '⚓' : '⏸'}${v.mine[1] ? ' 🔥' : ''}` : '✅ Lock in';
    const an = $('skAnchor'); if (an) an.hidden = !(me && v.anchors?.[me] > 0);   // #2187.11
    // #2187: the gold pennant's countdown, the next wind shift, thermals, teams, and a recap
    const more = $('skMore');
    if (more) {
      const bits = [];
      if (v.gold) bits.push(`🏅 Gold pennant (+${v.goldPts}): ${v.gold.until - v.turn + 1} turn${v.gold.until - v.turn ? 's' : ''} left`);
      bits.push(`🌬️ Winds shift in ${v.shiftIn} turn${v.shiftIn === 1 ? '' : 's'}`);
      if (v.thermals?.length) bits.push('🔥 Drift through a thermal and you rise a layer');
      if (v.teams) { const t = [0, 1].map((k) => v.seats.reduce((n, pid) => n + (v.team[pid] === k ? v.score[pid] : 0), 0)); bits.push(`🤝 Teams: 🔶 ${t[0]} · 🔷 ${t[1]}`); }
      if (S.phase !== 'playing') bits.push('📋 ' + v.seats.map((pid) => `${ctx.player(pid)?.name ?? '?'}: 🚩${v.score[pid]} 🔥${v.burns?.[pid] ?? 0} 🌩${v.throws?.[pid] ?? 0}`).join(' · '));
      const txt = bits.join(' · ');
      if (more.textContent !== txt) { more.className = 'hint left'; more.textContent = txt; }
    }
    $('skCtl').classList.toggle('sk-off', !amIn());
  }

  function render(s, c) {
    S = s; ctx = c;
    const v = D();
    renderedAt = performance.now();
    if (!primed) { primed = true; seenTurn = v.last?.id ?? 0; }
    if (v.last && v.last.id !== seenTurn) {
      seenTurn = v.last.id;
      // #877: a late or reconnecting phone joins the playback where it is now, not from the start
      const ago = Math.max(0, (v.play ?? PLAY) - (v.readyIn ?? PLAY));
      play = ago < PLAY - 0.2 ? { last: v.last, t0: performance.now() - ago * 1000, said: 0, skipTo: ago } : null;
      // the next turn starts from the hold position: keep the player's habit of a choice, but not the burn
      burn = false;
    }
    $('skTurn').textContent = `🎈 Turn ${v.turn} of ${v.turns}${v.next ? ' · 🌬️ winds shift next turn' : ''}`;
    // #1613: a wind shift coming up pulses the turn line, and the forecast arrows take the shift colour
    $('skTurn').classList.toggle('shift', !!v.next);
    // #1616: a solo run keeps its best pennant count for this many turns on this device, and shows it as the target
    const soloKey = `sk.best.${v.turns}`, soloBest = +(localStorage.getItem(soloKey) || 0);
    if (v.seats.length === 1 && v.seats[0] === S.me?.id && S.phase === 'playing') $('skTurn').textContent += ` · 🎯 best ${soloBest}`;
    if (v.seats.length === 1 && v.seats[0] === S.me?.id && S.phase === 'over' && (v.score[S.me?.id] || 0) > soloBest) { try { localStorage.setItem(soloKey, String(v.score[S.me?.id] || 0)); } catch {} }
    const wk = JSON.stringify(v.winds);
    if (lastWinds && wk !== lastWinds && S.phase === 'playing') SND.wind();
    lastWinds = wk;
    viewBtns();
    const me = S.me?.id;
    // #1599: a pill while you're drafting (sharing a cell and layer with a rival), so the longer preview makes sense
    const drafting = (v.drafts || []).includes(me);
    $('skMe').textContent = (v.score[me] != null ? `🚩 ${v.score[me]}` : '') + (drafting ? ' · 💨 Drafting +1' : '');
    $('skMe').classList.toggle('drafting', drafting);
    gauge(); board(); controls(); hint();  // (the gauge's forecast arrows follow v.next)
    (gl || flat)?.sync?.();
  }

  function hint() {
    const v = D();
    let t = '';
    if (S.phase === 'playing') {
      if (!amIn()) t = 'Watching the race.';
      else if (play) t = '';
      else if (locked()) t = `Waiting for ${S.players.filter((p) => v.seats.includes(p.id) && !v.locked.includes(p.id) && !p.eliminated).map((p) => p.name).join(', ') || 'the wind'}…`;
      else t = 'Compare the pennant route now and over two turns. The second step assumes Hold with the forecast wind; storm risk assumes the storm keeps its heading. Future pennant spawns and draft are not predicted.';
    }
    if ($('skHint').textContent !== t) $('skHint').textContent = t;
  }

  // the four layers' winds, the forecast beside them, and your balloon's layer
  const CHOICES_Z = { up: 1, hold: 0, down: -1 };
  function gauge() {
    const v = D(), g = $('skGauge'), me = S.me?.id, z = v.pos[me]?.[2];
    g.innerHTML = '';
    g.classList.toggle('sk-min', !!gaugeMin);
    g.title = gaugeMin ? 'Tap for every layer' : 'Tap to fold';
    for (let k = v.layers - 1; k >= 0; k--) {
      if (gaugeMin && z != null && k !== z) continue;
      // the layer the pilot would reach with the Climb / Descend in hand (the pick, or the one under the pointer)
      const aim = hoverPick || (canPick() ? pick : null), goTo = z != null && aim && CHOICES_Z[aim] != null ? Math.max(0, Math.min(v.layers - 1, z + CHOICES_Z[aim])) : null;
      const row = ctx.el('div', 'sk-layer' + (k === z ? ' me' : '') + (k === goTo && goTo !== z ? ' goto' : ''));
      row.style.setProperty('--lc', LAYER_COL[k]);
      row.append(ctx.el('span', 'sk-ln', LAYER_NAME[k]), ctx.el('b', '', `${arrow(v.winds[k])} ${v.winds[k][1]}`));
      if (v.next) { const fc = ctx.el('em', 'sk-fc', `→ ${arrow(v.next[k])} ${v.next[k][1]}`); fc.style.color = v.next[k][0] !== v.winds[k][0] ? '#ffb020' : ''; row.append(fc); }  // #1613: a turning wind is tinted
      g.append(row);
    }
  }

  function board() {
    const v = D(), box = $('skBoard'); box.innerHTML = '';
    const rows = [...v.seats].sort((a, b) => v.score[b] - v.score[a]);
    for (const id of rows) {
      const p = ctx.player(id);
      const r = ctx.el('div', 'sk-brow' + (id === S.me?.id ? ' me' : ''));
      const nm = ctx.el('span', 'sk-bname', p?.name ?? '?'); nm.style.color = colorOf(id);
      const z = v.pos[id]?.[2];
      // #869: the pennant streak as pips toward the next spare burner
      const every = v.streakEvery || 3, st = v.streaks?.[id] || 0, into = st % every;
      const pips = ctx.el('span', 'sk-pips', st ? '●'.repeat(into || every).padEnd(every, '○') : '');
      pips.title = st ? `${st} turn${st === 1 ? '' : 's'} running: ${every - into || every} more for a spare burner` : '';
      // #1602: how far this balloon is from the nearest pennant: the tie-break, in king moves
      const at = v.pos[id], near = at && (v.pennants || []).length ? Math.min(...v.pennants.map((pn) => Math.max(Math.abs(pn[0] - at[0]), Math.abs(pn[1] - at[1])))) : null;
      // #1608: during a turn's playback, each pilot's move sits by their name (⬆ climb, ⏸ hold, ⬇ dive, ⚓ anchor, 🔥 burner)
      const shown = play?.last?.choices?.[id];
      if (shown) r.append(ctx.el('span', 'sk-ch', `${{ up: '⬆', down: '⬇', hold: '⏸', anchor: '⚓' }[shown[0]] || '·'}${shown[1] ? '🔥' : ''}`));
      const nearEl = ctx.el('span', 'sk-near', near != null ? `📍${near}` : ''); nearEl.title = near != null ? `${near} king move${near === 1 ? '' : 's'} from the nearest pennant (ties go to the nearest)` : '';
      r.append(nm, ctx.el('span', 'sk-bl', z != null ? LAYER_NAME[z] : ''), ctx.el('span', '', `🔥${v.fuel[id]}`), pips, ctx.el('b', '', `🚩 ${v.score[id]}`), nearEl,
        ctx.el('span', 'sk-lock', v.locked.includes(id) && S.phase === 'playing' ? '✅' : ''));
      box.append(r);
    }
  }

  // where each balloon is drawn now: along last turn's path while it plays, else where the server says
  function balloonAt(id, now) {
    const v = D();
    const end = v.pos[id];
    if (!play) return end ? { x: end[0], y: end[1], z: end[2] } : null;
    const L = play.last, path = L.paths[id];
    if (!path) return end ? { x: end[0], y: end[1], z: end[2] } : null;
    const t = (now - play.t0) / 1000, steps = Math.max(1, L.steps - 1);
    const climb = 0.45, move = PLAY - 0.9;
    const start = path[0], from = { x: start[0], y: start[1], z: start[2] };
    // first the height change (from the layer before the turn: path[0] holds the new layer, so look it up)
    const was = L.from?.[id];
    if (t < climb) {
      const z0 = was ? was[2] : start[2];
      return { x: from.x, y: from.y, z: z0 + (start[2] - z0) * ease(t / climb) };
    }
    const u = Math.min(1, (t - climb) / move) * steps;
    const i = Math.min(path.length - 1, Math.floor(u)), j = Math.min(path.length - 1, i + 1), f = u - Math.floor(u);
    const a = path[i], b = path[j];
    let p = { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, z: a[2] };
    const fl = L.flung?.[id];
    if (fl && t > climb + move) {  // the storm's throw
      const k = Math.min(1, (t - climb - move) / 0.4), e = path[path.length - 1];
      // #1603: the throw arcs up over the sky (a parabola in height) before it lands on the flung layer
      p = { x: e[0] + (fl[0] - e[0]) * k, y: e[1] + (fl[1] - e[1]) * k, z: e[2] + (fl[2] - e[2]) * k + Math.sin(k * Math.PI) * 1.4, spin: k };
    }
    return p;
  }
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

  function loop(now) {
    if (!$('skStage')) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    if (!S?.drift) return;
    if (play) {
      const t = (now - play.t0) / 1000, L = play.last, steps = Math.max(1, L.steps - 1);
      for (const ev of L.events) {
        const at = ev.kind === 'storm' ? 0.45 + PLAY - 0.9 : 0.45 + ((ev.k) / steps) * (PLAY - 0.9);
        if (!ev.shown && t >= at) {
          ev.shown = true;
          if (play.skipTo && at < play.skipTo) continue;   // #877: already happened before this phone joined
          if (ev.kind === 'pennant') {
            const mine = ev.by.includes(S.me?.id);
            ctx.sfx?.(mine ? 'good' : 'pop');
            if (mine) pop('🚩 +1');
            gl?.burst(ev.at, ev.by.map(colorOf));   // #876: every taker's colour
          } else { ctx.sfx?.('crack'); if (ev.by.includes(S.me?.id)) pop('🌩 Thrown!'); gl?.flash(); }
        }
      }
      if (!play.burned && t > 0.1) { play.burned = true; if (Object.values(L.choices || {}).some((c) => c[1])) SND.burner(); }
      if (t > PLAY + 0.3) { play = null; board(); controls(); hint(); }
    }
    timerBar(now);
    const idle = !play && !gl?.busy?.();
    if (idle && now - lastDraw < (gl?.low ? 66 : 33)) return;
    lastDraw = now;
    still = idle;  // idle redraws are drawn sharp and kept out of the frame-rate watch (#107/#109)
    (gl || flat)?.draw(now);
  }

  // #874: the room's turn clock as a bar, ticking in my last five seconds
  function timerBar(now) {
    const el = $('skTimer'), v = D();
    const on = S.phase === 'playing' && !play && v.timer > 0 && S.timeLeft != null && amIn();
    if (el.hidden === on) el.hidden = !on;
    if (!on) return;
    const left = Math.max(0, S.timeLeft - (S.paused ? 0 : (now - renderedAt) / 1000)), frac = Math.max(0, Math.min(1, left / v.timer));
    el.firstElementChild.style.width = `${(frac * 100).toFixed(1)}%`;
    el.classList.toggle('sk-hurry', left < 5.5);
    const sec = Math.ceil(left);
    if (!locked() && left > 0 && left < 5.5 && sec !== tickS) { tickS = sec; ctx.sfx?.('tick'); }
  }

  // #1601: popups queue up, so a pennant and a storm on the same turn both show, one after the other
  function pop(text) {
    const p = $('skPop'); if (!p) return;
    (pop.q ||= []).push(text);
    if (pop.t) return;   // one is showing: this one waits its turn
    const show = () => {
      const t = pop.q.shift();
      if (t == null) { p.hidden = true; pop.t = 0; return; }
      p.textContent = t; p.hidden = false; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
      pop.t = setTimeout(show, 1100);
    };
    show();
  }

  // ---------- three.js: map x → world x, map y → world z, layer → height
  function canvasTex(T, w, h, paint) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); if (g) paint(g, w, h);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; return t;  // #1611: colour as painted, not washed out
  }
  const alt = (z) => 1.6 + z * 1.15;

  function make3d(stage) {
    const T = window.THREE;
    const renderer = GL3.renderer({}, { onLost: () => GL3.revive(stage, { build: () => { gl?.dispose(); gl = null; return (gl = make3d(stage)); }, flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }) });
    if (!renderer) return null;
    stage.prepend(renderer.domElement);
    const v0 = D(), W = v0.w, H = v0.h;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(42, 1, 0.1, 400);
    const stg = GL3.stage(renderer, scene, {
      exposure: 1.1, hemi: [0xdcefff, 0x4a5a2a, 0.85],
      key: { i: 0.9, color: 0xfff1d6, pos: [-6, 14, 8], area: 10, near: 1, far: 50 },
      sky: { top: 0x3f7fd0, horizon: 0xbfe3ff, bottom: 0xa9cfe8, band: 0.12 },
      fog: [0xbfe3ff, 24 + Math.max(W, H) * 1.4, 60 + Math.max(W, H) * 3],  // clear over the map, hazy over the far country
    });
    stg.key.target.position.set(0, 0, 0);
    const fogBase = { near: scene.fog?.near ?? 24, far: scene.fog?.far ?? 120 };
    const low = stg.low;
    const cx = (x) => x - (W - 1) / 2, cz = (y) => y - (H - 1) / 2;
    // the land: per-cell heights (shared by every phone) smoothed into hills, painted fields, faint cell lines
    const hAt = (x, y) => {
      const t = v0.terrain, xi = Math.max(0, Math.min(W - 1, x)), yi = Math.max(0, Math.min(H - 1, y));
      const x0 = Math.floor(xi), y0 = Math.floor(yi), x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), fx = xi - x0, fy = yi - y0;
      const a = t[y0][x0] * (1 - fx) + t[y0][x1] * fx, b = t[y1][x0] * (1 - fx) + t[y1][x1] * fx;
      return (a * (1 - fy) + b * fy);
    };
    const fields = canvasTex(T, W * 32, H * 32, (g, w, h) => {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const t = v0.terrain[y][x];
        g.fillStyle = t < 0.12 ? '#4a9fd8' : t < 0.45 ? ['#8fc561', '#a7cf6b', '#c9d77a'][(x * 7 + y * 3) % 3] : t < 0.75 ? '#6fae4f' : '#4f8a3c';
        g.fillRect(x * 32, y * 32, 32, 32);
        if (t >= 0.12 && t < 0.45 && (x + y) % 2) { g.fillStyle = 'rgba(80,60,20,.12)'; for (let k = 0; k < 6; k++) g.fillRect(x * 32, y * 32 + k * 5 + 2, 32, 1.5); }
      }
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1;
      for (let x = 0; x <= W; x++) { g.beginPath(); g.moveTo(x * 32, 0); g.lineTo(x * 32, h); g.stroke(); }
      for (let y = 0; y <= H; y++) { g.beginPath(); g.moveTo(0, y * 32); g.lineTo(w, y * 32); g.stroke(); }
    });
    const land = new T.PlaneGeometry(W, H, W * 3, H * 3);
    const lp = land.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const x = lp.getX(i) + (W - 1) / 2, y = -lp.getY(i) + (H - 1) / 2, t = hAt(x, y);
      lp.setZ(i, t < 0.12 ? -0.05 : (t - 0.12) * 0.7);
    }
    land.computeVertexNormals();
    const ground = new T.Mesh(land, new T.MeshStandardMaterial({ map: fields, roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const skirt = new T.Mesh(new T.PlaneGeometry(260, 260), new T.MeshStandardMaterial({ color: 0x7fae58, roughness: 1 }));
    skirt.rotation.x = -Math.PI / 2; skirt.position.y = -0.08; scene.add(skirt);
    // trees on the high ground, cottages on the fields
    const treeGeo = new T.ConeGeometry(0.16, 0.45, 6), treeMat = new T.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.9 });
    const cells = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (v0.terrain[y][x] > 0.68) cells.push([x, y]);
    const trees = new T.InstancedMesh(treeGeo, treeMat, cells.length * 3);
    const m4 = new T.Matrix4();
    let n = 0;
    cells.forEach(([x, y], i) => {
      for (let k = 0; k < 3; k++) {
        const ox = ((i * 37 + k * 13) % 10) / 10 - 0.45, oy = ((i * 53 + k * 29) % 10) / 10 - 0.45;
        const h = (hAt(x + ox, y + oy) - 0.12) * 0.7;
        m4.makeTranslation(cx(x + ox), h + 0.22, cz(y + oy)); trees.setMatrixAt(n++, m4);
      }
    });
    trees.castShadow = !low; scene.add(trees);
    // #865: cottages as two instanced meshes (walls and roofs), not two meshes each
    const houseGeo = new T.BoxGeometry(0.22, 0.16, 0.18), roofGeo = new T.ConeGeometry(0.19, 0.14, 4);
    const houseMat = new T.MeshStandardMaterial({ color: 0xf1e3c8 }), roofMat = new T.MeshStandardMaterial({ color: 0xb5523b });
    const homes = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = v0.terrain[y][x]; if (t > 0.3 && t < 0.34) homes.push([x, y, (t - 0.12) * 0.7]); }
    if (homes.length) {
      const hs = new T.InstancedMesh(houseGeo, houseMat, homes.length), rf = new T.InstancedMesh(roofGeo, roofMat, homes.length), q4 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 4), one = new T.Vector3(1, 1, 1);
      homes.forEach(([x, y, h], i) => {
        m4.makeTranslation(cx(x), h + 0.08, cz(y)); hs.setMatrixAt(i, m4);
        m4.compose(new T.Vector3(cx(x), h + 0.23, cz(y)), q4, one); rf.setMatrixAt(i, m4);
      });
      hs.castShadow = !low; scene.add(hs, rf);
    }

    countryside();
    // #107: the world runs on past the map: fields and woods all round, a lake, a ring of far hills, and clouds
    // drifting overhead, so the map reads as a patch of a bigger country rather than a board on a green table
    function countryside() {
      const rnd = ((seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(Math.round(v0.terrain[0][0] * 1e4) + 7);
      const outside = (x, z, m) => Math.abs(x) > W / 2 + m || Math.abs(z) > H / 2 + m;
      const R = Math.max(W, H);
      // patchwork fields
      const fieldCols = [0x9ccc65, 0xb5d47a, 0x8bbf56, 0xd6cf7a, 0x6fae4f, 0xa3c26a];
      // #865: one instanced mesh for the whole patchwork, coloured per field
      const patchGeo = new T.PlaneGeometry(1, 1), nP = low ? 40 : 90;
      const patches = new T.InstancedMesh(patchGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), nP);
      let np = 0;
      const e3 = new T.Euler(), q3 = new T.Quaternion(), col = new T.Color();
      for (let i = 0; i < nP; i++) {
        const a = rnd() * 6.283, d = R * 0.6 + rnd() * R * 2.2, x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (!outside(x, z, 1.5)) continue;
        e3.set(-Math.PI / 2, 0, rnd() * 0.6 - 0.3); q3.setFromEuler(e3);
        m4.compose(new T.Vector3(x, -0.07 + i * 0.0001, z), q3, new T.Vector3(2 + rnd() * 4, 1.5 + rnd() * 3, 1));
        patches.setMatrixAt(np, m4); patches.setColorAt(np, col.setHex(fieldCols[i % fieldCols.length])); np++;
      }
      patches.count = np; scene.add(patches);
      // a lake off one side
      const la = rnd() * 6.283, ld = R * 1.1;
      const lake = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshStandardMaterial({ color: 0x4a9fd8, roughness: 0.25, metalness: 0.1 }));
      lake.rotation.x = -Math.PI / 2; lake.scale.set(R * 0.45, R * 0.28, 1); lake.position.set(Math.cos(la) * ld, -0.06, Math.sin(la) * ld);
      if (outside(lake.position.x, lake.position.z, R * 0.5)) scene.add(lake);
      // woods: clumps of trees in the countryside
      const spots = [];
      for (let i = 0; spots.length < (low ? 120 : 320) && i < 4000; i++) {
        const a = rnd() * 6.283, d = R * 0.6 + rnd() * R * 2.4, x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (!outside(x, z, 1) || Math.hypot((x - lake.position.x) / (R * 0.5), (z - lake.position.z) / (R * 0.32)) < 1) continue;
        const n = 2 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) spots.push([x + (rnd() - 0.5) * 1.6, z + (rnd() - 0.5) * 1.6, 0.8 + rnd() * 0.8]);
      }
      const woods = new T.InstancedMesh(treeGeo, treeMat, spots.length);
      spots.forEach(([x, z, k], i) => { m4.makeScale(k, k, k).setPosition(x, 0.18 * k - 0.05, z); woods.setMatrixAt(i, m4); });
      scene.add(woods);
      // far hills: a ring of soft, low domes fading into the haze
      const hillMat = new T.MeshStandardMaterial({ color: 0x6f9a5a, roughness: 1, flatShading: true });
      const hillGeo = new T.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      const nH = low ? 14 : 26, hills = new T.InstancedMesh(hillGeo, hillMat, nH);
      for (let i = 0; i < nH; i++) {
        const a = (i / nH) * 6.283 + rnd() * 0.2, d = R * 3 + rnd() * R * 1.5;
        const sc = new T.Vector3(R * (0.5 + rnd() * 0.6), R * (0.15 + rnd() * 0.25), R * (0.4 + rnd() * 0.4));
        m4.compose(new T.Vector3(Math.cos(a) * d, -0.1, Math.sin(a) * d), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), rnd() * 3), sc);
        hills.setMatrixAt(i, m4);
      }
      scene.add(hills);
    }
    // fair-weather clouds in a slow ring round the horizon, past the map's edge (never between you and the map)
    const puffs = new T.Group();
    {
      const puffMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.92, depthWrite: false });
      const puffGeo = new T.SphereGeometry(1, 10, 8), R = Math.max(W, H);
      for (let i = 0, n = low ? 7 : 14; i < n; i++) {
        const c = new T.Group(), a = (i / n) * 6.283 + (i % 3) * 0.3, d = R * (1.5 + (i % 4) * 0.35);
        for (let k = 0; k < 4; k++) { const b = new T.Mesh(puffGeo, puffMat); b.scale.setScalar(0.8 + ((i + k) % 3) * 0.4); b.position.set(k * 1.0 - 1.5, (k % 2) * 0.4, ((k * 7) % 3) * 0.3); c.add(b); }
        c.position.set(Math.cos(a) * d, alt(3) + 1.5 + (i % 3) * 1.2, Math.sin(a) * d); c.rotation.y = -a;
        puffs.add(c);
      }
      scene.add(puffs);
    }

    // wind: arrows streaming through each layer
    const arrowGeo = new T.ConeGeometry(0.1, 0.42, 5); arrowGeo.rotateZ(-Math.PI / 2);
    const flows = [];
    for (let z = 0; z < v0.layers; z++) {
      const count = low ? 18 : 34;
      const mat = new T.MeshBasicMaterial({ color: LAYER_COL[z], transparent: true, opacity: 0.7, depthWrite: false });
      const im = new T.InstancedMesh(arrowGeo, mat, count);
      const seeds = Array.from({ length: count }, (_, i) => [((i * 0.6180339) % 1) * W, ((i * 0.4142135 + z * 0.37) % 1) * H, (i * 0.17) % 1]);
      im.frustumCulled = false;
      scene.add(im); flows.push({ im, seeds, mat });
    }
    // balloons
    const env = (() => {
      const pts = [];
      for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; pts.push(new T.Vector2(Math.sin(a) * 0.36 * (1 - 0.35 * (i / 16) ** 3), -Math.cos(a) * 0.4 + 0.1 * Math.sin(a))); }
      pts[0].x = 0.08; pts.unshift(new T.Vector2(0.06, -0.48));
      return new T.LatheGeometry(pts, 24);
    })();
    const stripes = (col) => canvasTex(T, 128, 32, (g, w, h) => {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fffaf0' : col; g.fillRect((i * w) / 8, 0, w / 8 + 1, h); }
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h - 4, w, 4);
    });
    const basketGeo = new T.CylinderGeometry(0.09, 0.07, 0.12, 8), basketMat = new T.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 });
    const flameTex = canvasTex(T, 32, 64, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h * 0.7, 0, w / 2, h * 0.7, h * 0.6);
      gr.addColorStop(0, 'rgba(255,255,200,1)'); gr.addColorStop(0.4, 'rgba(255,150,40,.9)'); gr.addColorStop(1, 'rgba(255,60,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const youTex = canvasTex(T, 128, 64, (g, w, h) => {
      g.fillStyle = '#ffe066'; g.beginPath(); g.roundRect?.(8, 4, w - 16, 38, 12); if (!g.roundRect) g.rect(8, 4, w - 16, 38); g.fill();
      g.beginPath(); g.moveTo(w / 2 - 10, 42); g.lineTo(w / 2 + 10, 42); g.lineTo(w / 2, 58); g.fill();
      g.fillStyle = '#1a1a1a'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.fillText('YOU', w / 2, 34);
    });
    // #1598: a green tick over a balloon whose pilot has locked in, so readiness reads on the 3D map
    const readyTex = canvasTex(T, 96, 96, (g, w, h) => {
      g.strokeStyle = '#6ee7b7'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 10, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#6ee7b7'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✓', w / 2, h / 2 + 4);
    });
    const balloons = new Map();
    const slipGeo = new T.TorusGeometry(0.5, 0.025, 6, 40);
    function balloon(id) {
      const grp = new T.Group();
      const e = new T.Mesh(env, new T.MeshStandardMaterial({ map: stripes(colorOf(id)), roughness: 0.55 }));
      e.position.y = 0.55; e.castShadow = !low; grp.add(e);
      const b = new T.Mesh(basketGeo, basketMat); b.castShadow = !low; grp.add(b);
      const ropes = new T.LineSegments(new T.BufferGeometry().setFromPoints([[-0.07, 0.06, 0], [-0.1, 0.18, 0], [0.07, 0.06, 0], [0.1, 0.18, 0], [0, 0.06, -0.07], [0, 0.18, -0.1], [0, 0.06, 0.07], [0, 0.18, 0.1]].map((a) => new T.Vector3(...a))), new T.LineBasicMaterial({ color: 0x3b2a1a }));
      grp.add(ropes);
      const fl = new T.Sprite(new T.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
      fl.scale.set(0.12, 0.24, 1); fl.position.y = 0.16; fl.visible = false; grp.add(fl);
      const shadow = new T.Mesh(new T.CircleGeometry(0.22, 16), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
      // "you": a bobbing marker over your own balloon
      const ring = new T.Sprite(new T.SpriteMaterial({ map: youTex, transparent: true, depthTest: false }));
      ring.scale.set(0.55, 0.3, 1); ring.position.y = 1.25; ring.visible = false; grp.add(ring);
      scene.add(grp);
      // #859: a tether down to the shadow with a tick at every layer it rises through
      const tether = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: colorOf(id), transparent: true, opacity: 0.45, depthWrite: false }));
      tether.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(2 * 3 * (1 + 2 * LAYER_COL.length)), 3));
      tether.frustumCulled = false; scene.add(tether);
      // #862: a slipstream ring while it drafts
      const slip = new T.Mesh(slipGeo, new T.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending }));
      slip.rotation.x = Math.PI / 2; slip.visible = false; grp.add(slip);
      const ready = new T.Sprite(new T.SpriteMaterial({ map: readyTex, transparent: true, depthTest: false, depthWrite: false }));
      ready.scale.set(0.5, 0.5, 1); ready.position.y = 1.0; ready.visible = false; grp.add(ready);
      return { grp, fl, shadow, ring, tether, slip, ready };
    }
    // pennants: a pole, a flag, a beam of light, and the square they can be taken from
    const poleGeo = new T.CylinderGeometry(0.02, 0.02, 1.2, 6), poleMat = new T.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.4, roughness: 0.4 });
    const flagGeo = new T.PlaneGeometry(0.36, 0.22); flagGeo.translate(0.18, 0, 0);
    const flagMat = new T.MeshStandardMaterial({ color: 0xe63946, side: T.DoubleSide, emissive: 0x551010 });
    const beamMat = new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending });
    const beamGeo = new T.CylinderGeometry(0.1, 0.14, alt(3) + 1, 10, 1, true);
    const zoneGeo = new T.PlaneGeometry(2.96, 2.96), zoneMat = new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.12, depthWrite: false });
    // #1610: the zone your preview sweeps lights up (a shared material, so no new one per pennant)
    const zoneHot = new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.5, depthWrite: false });
    let flags = [];
    function syncFlags() {
      // #1612: during a playback the flags are the ones the turn began with; each goes when the balloon reaches it
      const ps = play?.last?.pennants_before || D().pennants;
      const key = JSON.stringify([ps, D().gold, D().thermals]);
      if (key === syncFlags.key) return;
      syncFlags.key = key;
      for (const f of flags) scene.remove(f);
      flags = ps.map(([x, y]) => {
        const g = new T.Group(), h = Math.max(0, (hAt(x, y) - 0.12) * 0.7);
        const pole = new T.Mesh(poleGeo, poleMat); pole.position.y = 0.6; g.add(pole);
        const flag = new T.Mesh(flagGeo, flagMat); flag.position.y = 1.08; flag.name = 'flag'; g.add(flag);
        const beam = new T.Mesh(beamGeo, beamMat); beam.position.y = (alt(3) + 1) / 2; g.add(beam);
        const zone = new T.Mesh(zoneGeo, zoneMat); zone.rotation.x = -Math.PI / 2; zone.position.y = 0.04; g.add(zone); g.userData.zone = zone;
        g.position.set(cx(x), h, cz(y)); scene.add(g); return g;
      });
      const gd = D().gold;   // 🏅 #2187.2
      if (gd) {
        const [x, y] = gd.at, g = new T.Group(), h = Math.max(0, (hAt(x, y) - 0.12) * 0.7);
        const pole = new T.Mesh(poleGeo, poleMat); pole.position.y = 0.6; g.add(pole);
        const flag = new T.Mesh(flagGeo, new T.MeshStandardMaterial({ color: 0xffc83d, side: T.DoubleSide, emissive: 0x7a5200, metalness: 0.5 })); flag.position.y = 1.08; flag.name = 'flag'; flag.scale.setScalar(1.3); g.add(flag);
        const beam = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.3, depthWrite: false, blending: T.AdditiveBlending })); beam.position.y = (alt(3) + 1) / 2; g.add(beam);
        g.position.set(cx(x), h, cz(y)); scene.add(g); flags.push(g);
      }
      for (const [x, y] of D().thermals || []) {   // 🔥 #2187.6 a column of warm, shimmering air
        const col = new T.Mesh(new T.CylinderGeometry(0.35, 0.5, alt(3) + 0.6, 12, 1, true), new T.MeshBasicMaterial({ color: 0xff8c3c, transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide }));
        col.position.set(cx(x), Math.max(0, (hAt(x, y) - 0.12) * 0.7) + (alt(3) + 0.6) / 2, cz(y)); scene.add(col); flags.push(col);
      }
    }
    // the storm: a dark cloud bank with flickers
    const storm = new T.Group();
    const cloudMat = new T.MeshStandardMaterial({ color: 0x555b6e, roughness: 1, transparent: true, opacity: 0.8, depthWrite: false });
    for (let k = 0; k < 9; k++) {
      const c = new T.Mesh(new T.SphereGeometry(0.3 + (k % 3) * 0.1, 10, 8), cloudMat);
      c.position.set(Math.cos(k * 2.4) * 0.75, (k % 2) * 0.22, Math.sin(k * 2.4) * 0.75); storm.add(c);
    }
    const bolt = new T.PointLight(0xbfd7ff, 0, 8); bolt.position.y = -0.5; storm.add(bolt);
    const rain = new T.Mesh(new T.CylinderGeometry(1.3, 1.5, alt(3), 12, 1, true), new T.MeshBasicMaterial({ color: 0x6d7a99, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide }));
    rain.position.y = -alt(3) / 2; storm.add(rain);
    scene.add(storm);
    // my preview: dots along the chosen path, and a ghost ring where it ends
    const dotGeo = new T.SphereGeometry(0.085, 10, 8), dots = [];
    for (let i = 0; i < 6; i++) { const d = new T.Mesh(dotGeo, new T.MeshBasicMaterial({ color: 0xffe066 })); d.visible = false; scene.add(d); dots.push(d); }
    const ghost = new T.Mesh(new T.TorusGeometry(0.32, 0.03, 6, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
    ghost.rotation.x = Math.PI / 2; ghost.visible = false; scene.add(ghost);
    // #858: a line from the ghost straight down, and the 3x3 it can take pennants from
    const drop = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(0, 1, 0)]), new T.LineDashedMaterial({ color: 0xffffff, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.75 }));
    drop.visible = false; scene.add(drop);
    const reach = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.22, depthWrite: false }));
    reach.rotation.x = -Math.PI / 2; reach.visible = false; scene.add(reach);
    // #861: the second turn (Hold, in the forecast wind) as smaller violet dots
    const fdots = [];
    for (let i = 0; i < 5; i++) { const d = new T.Mesh(dotGeo, new T.MeshBasicMaterial({ color: 0xc77dff, transparent: true, opacity: 0.8 })); d.scale.setScalar(0.7); d.visible = false; scene.add(d); fdots.push(d); }
    // #860: the storm's danger square on the ground and an arrow for where it's heading
    const danger = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.2, depthWrite: false }));
    danger.rotation.x = -Math.PI / 2; danger.visible = false; scene.add(danger);
    const headGeo = new T.ConeGeometry(0.22, 0.6, 8); headGeo.rotateZ(-Math.PI / 2);
    const heading = new T.Mesh(headGeo, new T.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.85 }));
    heading.visible = false; scene.add(heading);
    // bursts when a pennant is taken
    const NB = 60, bp = new Float32Array(NB * 3), bv = [];
    const bGeo = new T.BufferGeometry(); bGeo.setAttribute('position', new T.BufferAttribute(bp, 3));
    const bCol = new Float32Array(NB * 3); bGeo.setAttribute('color', new T.BufferAttribute(bCol, 3));
    const bMat = new T.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, depthWrite: false });
    const burstPts = new T.Points(bGeo, bMat); burstPts.frustumCulled = false; burstPts.visible = false; scene.add(burstPts);
    let burstT = 0, flashT = 0;
    function burst(at, col) {
      const [x, y] = at;
      for (let k = 0; k < NB; k++) {
        bp[k * 3] = cx(x); bp[k * 3 + 1] = 1.1; bp[k * 3 + 2] = cz(y);
        const a = Math.random() * 6.283, s = 0.8 + Math.random() * 1.8;
        bv[k] = [Math.cos(a) * s, 1 + Math.random() * 2.5, Math.sin(a) * s];
      }
      const cols = [].concat(col).map((c) => new T.Color().setStyle(c));
      for (let k = 0; k < NB; k++) { const c = cols[k % cols.length]; bCol[k * 3] = c.r; bCol[k * 3 + 1] = c.g; bCol[k * 3 + 2] = c.b; }
      bGeo.attributes.color.needsUpdate = true; burstT = 1;
    }

    // camera: orbit round the map
    const SC = Math.max(1, Math.max(W, H) / 12);  // bigger skies: the camera starts further out (#107)
    // #111: and pan over it (view.tx/tz: the point looked at), zoom and turn with two fingers or the buttons
    const HOME = { yaw: 0, pitch: 1.0, dist: 14.5 * SC, tx: 0, tz: 0 };
    const view = { ...HOME };
    function place() {
      const d = view.dist * Math.max(1, 1.3 / camera.aspect), p = view.pitch + (camera.aspect < 1 ? 0.1 : 0);
      camera.position.set(view.tx + Math.sin(view.yaw) * Math.cos(p) * d, Math.sin(p) * d + 1, view.tz + Math.cos(view.yaw) * Math.cos(p) * d);
      camera.lookAt(view.tx, 1.2, view.tz + 0.4);
      // #1617: the haze starts beyond the camera's distance, so a zoomed-out view of a big sky stays clear
      if (scene.fog) { const near = Math.max(fogBase.near, d * 1.1); scene.fog.near = near; scene.fog.far = Math.max(fogBase.far, near * 2.5); }
    }
    let moved = true, glide = null;
    function orbit(dy, dp) { view.yaw -= dy; view.pitch = Math.max(0.35, Math.min(1.35, view.pitch + dp)); moved = true; glide = null; }
    function zoom(k) { view.dist = Math.max(4, Math.min(30 * SC, view.dist * k)); moved = true; glide = null; }
    function turn(a) { view.yaw -= a; moved = true; glide = null; }
    // a drag in screen pixels slides the map under the finger
    function pan(dx, dy) {
      const k = (view.dist / Math.max(200, renderer.domElement.clientHeight || 400)) * 1.15, c = Math.cos(view.yaw), s = Math.sin(view.yaw);
      view.tx = Math.max(-W / 2 - 2, Math.min(W / 2 + 2, view.tx - (c * dx + s * dy) * k));
      view.tz = Math.max(-H / 2 - 2, Math.min(H / 2 + 2, view.tz - (-s * dx + c * dy) * k));
      moved = true; glide = null;
    }
    // ease to a view: 🎯 my balloon, ⌂ the whole map
    function goTo(to) { glide = { from: { ...view }, to: { ...view, ...to }, t: 0 }; }
    function home() { goTo({ ...HOME, yaw: Math.round(view.yaw / (2 * Math.PI)) * 2 * Math.PI }); }
    function findMe() {
      const p = D().pos[S.me?.id];
      if (p) goTo({ tx: cx(p[0]), tz: cz(p[1]), dist: Math.min(view.dist, 9 * Math.max(1, SC * 0.8)) });
    }

    let lastT = 0;
    function draw(now) {
      const dt = Math.min(0.1, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
      const v = D();
      syncFlags();
      {
        const ps = play?.last?.pennants_before || D().pennants, evs = play?.last?.events || [];
        flags.forEach((g, i) => {
          const pn = ps[i], ev = pn && evs.find((e) => e.kind === 'pennant' && e.at && e.at[0] === pn[0] && e.at[1] === pn[1]);
          g.visible = !(play && ev && ev.shown);
        });
      }
      // wind arrows drift with their layer, wrapping round the map
      flows.forEach((fw, z) => {
        const [d, sp] = v.winds[z], [dx, dy] = v.dirs[d], ang = Math.atan2(-dy, dx);
        const myZ = v.pos[S.me?.id]?.[2];
        fw.mat.opacity = myZ == null || Math.abs(myZ - z) <= 1 ? 0.8 : 0.2;
        const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ang);
        // #1614: the arrows keep their place when the wind turns or speeds up: the phase builds up step by step
        fw.ph = (fw.ph || 0) + dt * (0.35 + sp * 0.3);
        fw.seeds.forEach((s, i) => {
          const t = fw.ph;
          const x = ((s[0] + dx * t) % W + W) % W, y = ((s[1] + dy * t) % H + H) % H;
          m4.compose(new T.Vector3(cx(x - 0.5), alt(z) + 0.1 * Math.sin(s[2] * 9 + now / 600), cz(y - 0.5)), q, new T.Vector3(1, 1, 1));
          fw.im.setMatrixAt(i, m4);
        });
        fw.im.instanceMatrix.needsUpdate = true;
      });
      // balloons
      for (const id of v.seats) {
        let b = balloons.get(id);
        if (!b) { b = balloon(id); balloons.set(id, b); }
        const p = balloonAt(id, now), gone = ctx.player(id)?.eliminated;
        b.grp.visible = b.shadow.visible = !!p && !gone;
        if (!p) continue;
        const bob = Math.sin(now / 700 + id.length) * 0.05;
        b.grp.position.set(cx(p.x), alt(p.z) + bob, cz(p.y));
        b.grp.rotation.y = p.spin ? p.spin * 6 : 0;
        // #866: lean into the wind while it drifts
        const path = play?.last?.paths?.[id];
        let lx = 0, lz = 0;
        if (path && path.length > 1) {
          const t = (now - play.t0) / 1000, k = Math.max(0, Math.min(1, (t - 0.45) / (PLAY - 0.9)));
          const a = path[0], e = path[path.length - 1], n = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, lean = 0.14 * Math.sin(k * Math.PI);
          lx = ((e[0] - a[0]) / n) * lean; lz = ((e[1] - a[1]) / n) * lean;
        }
        b.grp.rotation.z = -lx; b.grp.rotation.x = lz;
        // #1598: a locked-in pilot's balloon wears a pulsing green tick
        const isReady = (v.locked || []).includes(id) && S.phase === 'playing';
        b.ready.visible = isReady;
        if (isReady) b.ready.material.opacity = 0.7 + 0.3 * Math.sin(now / 300);
        // #859 tether + ticks
        const gy = Math.max(0, (hAt(p.x, p.y) - 0.12) * 0.7), top = alt(p.z) + bob, X = cx(p.x), Z = cz(p.y), tp = b.tether.geometry.attributes.position;
        let q = 0;
        const put = (x1, y1, z1, x2, y2, z2) => { tp.setXYZ(q++, x1, y1, z1); tp.setXYZ(q++, x2, y2, z2); };
        put(X, gy + 0.03, Z, X, top - 0.05, Z);
        for (let L = 0; L < LAYER_COL.length; L++) { const yy = alt(L); if (yy < top - 0.1) { put(X - 0.12, yy, Z, X + 0.12, yy, Z); put(X, yy, Z - 0.12, X, yy, Z + 0.12); } }
        while (q < tp.count) tp.setXYZ(q++, X, gy, Z);
        tp.needsUpdate = true; b.tether.visible = b.grp.visible;
        b.slip.visible = !play && (v.drafts || []).includes(id);
        if (b.slip.visible) { b.slip.rotation.z = now / 400; b.slip.scale.setScalar(1 + 0.08 * Math.sin(now / 220)); }
        b.shadow.position.set(cx(p.x), Math.max(0, (hAt(p.x, p.y) - 0.12) * 0.7) + 0.03, cz(p.y));
        b.fl.visible = !!(play && play.last.choices[id]?.[1]) || (id === S.me?.id && burn && canPick());
        if (b.fl.visible) b.fl.scale.set(0.12, 0.2 + Math.random() * 0.08, 1);
        b.ring.visible = id === S.me?.id;
      }
      // pennants wave
      for (const f of flags) { const fl = f.getObjectByName('flag'); if (fl) fl.rotation.y = Math.sin(now / 300 + f.position.x) * 0.35; }
      puffs.rotation.y += dt * 0.006;  // the clouds wheel slowly round the horizon
      // the storm
      storm.visible = !!v.storm;
      if (v.storm) {
        const tx = cx(v.storm.x), tz = cz(v.storm.y);
        storm.position.x += (tx - storm.position.x) * Math.min(1, dt * 1.5);
        storm.position.z += (tz - storm.position.z) * Math.min(1, dt * 1.5);
        storm.position.y = alt(3) + 0.75;
        storm.rotation.y += dt * 0.15;
        bolt.intensity = flashT > 0 ? 3 : Math.random() < 0.01 ? 2.5 : bolt.intensity * 0.85;
      }
      if (flashT > 0) flashT -= dt;
      danger.visible = heading.visible = !!v.storm;
      if (v.storm) {
        const gy = Math.max(0, (hAt(v.storm.x, v.storm.y) - 0.12) * 0.7) + 0.05;
        danger.position.set(storm.position.x, gy, storm.position.z); danger.material.opacity = 0.16 + 0.06 * Math.sin(now / 300);
        const [hx, hy] = v.dirs[v.storm.d];
        heading.position.set(storm.position.x + hx * 1.5, alt(3) + 0.75, storm.position.z + hy * 1.5);
        heading.rotation.set(0, Math.atan2(-hy, hx), 0);
      }
      // my preview path
      const opt = canPick() ? v.options[optKey()] : null;
      dots.forEach((d, i) => { const c = opt?.[i + 1]; d.visible = !!c; if (c) d.position.set(cx(c[0]), alt(c[2]), cz(c[1])); });
      ghost.visible = drop.visible = reach.visible = !!opt;
      if (opt) {
        const e = opt[opt.length - 1]; ghost.position.set(cx(e[0]), alt(e[2]) - 0.02, cz(e[1])); ghost.material.color.setStyle(LAYER_COL[e[2]]);
        const gy = Math.max(0, (hAt(e[0], e[1]) - 0.12) * 0.7);
        drop.position.set(cx(e[0]), gy, cz(e[1])); drop.scale.y = alt(e[2]) - gy - 0.05; drop.computeLineDistances?.();
        reach.position.set(cx(e[0]), gy + 0.05, cz(e[1])); reach.material.color.setStyle(LAYER_COL[e[2]]);
      }
      // #1610: pennant zones your preview path sweeps are brighter, so a multi-flag sweep reads before you lock in
      const swept = opt ? catches(opt, v.pennants || []) : new Set();
      flags.forEach((g, i) => { if (g.userData.zone) g.userData.zone.material = swept.has(i) ? zoneHot : zoneMat; });
      const fc = opt && forecastOn ? forecastHold(opt[opt.length - 1], v.next || v.winds) : null;
      fdots.forEach((d, i) => { const c = fc?.[i + 1]; d.visible = !!c; if (c) d.position.set(cx(c[0]), alt(c[2]), cz(c[1])); });
      if (burstT > 0) {
        burstT -= dt;
        for (let k = 0; k < NB; k++) { bp[k * 3] += bv[k][0] * dt; bp[k * 3 + 1] += bv[k][1] * dt; bv[k][1] -= 3 * dt; bp[k * 3 + 2] += bv[k][2] * dt; }
        bGeo.attributes.position.needsUpdate = true; bMat.opacity = Math.max(0, burstT);
      }
      burstPts.visible = burstT > 0;
      if (glide) {
        glide.t = Math.min(1, glide.t + dt / 0.5);
        const e = glide.t * glide.t * (3 - 2 * glide.t);
        for (const k of Object.keys(HOME)) view[k] = glide.from[k] + (glide.to[k] - glide.from[k]) * e;
        moved = true;
        if (glide.t >= 1) glide = null;
      }
      if (moved) { place(); moved = false; }
      GL3.tickShake(camera, dt);
      stg.follow(camera);
      (still && renderer.renderStill ? renderer.renderStill : renderer.render)(scene, camera);
    }
    function resize() {
      const w = stage.clientWidth || 320, h = stage.clientHeight || 360;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); moved = true;
    }
    resize();
    // #867: everything the scene holds, each freed once (shared geometry, textures and flag parts included,
    // and the flag groups that were swapped out along the way)
    function dispose() {
      stg.dispose();
      const own = new Set([poleGeo, poleMat, flagGeo, flagMat, beamGeo, beamMat, zoneGeo, zoneMat, zoneHot, flameTex, youTex, fields, slipGeo, dotGeo, headGeo]);
      scene.traverse((o) => { if (o.geometry) own.add(o.geometry); for (const m of [].concat(o.material || [])) { own.add(m); if (m.map) own.add(m.map); } if (o.isInstancedMesh) own.add(o); });
      for (const x of own) x.dispose?.();
      renderer.dispose(); renderer.domElement.remove();
    }
    return { draw, resize, dispose, orbit, zoom, turn, pan, home, findMe, gliding: () => !!glide, burst, flash: () => { flashT = 0.3; if (!low) GL3.shake(camera, 0.2); }, busy: () => burstT > 0 || !!glide, low };
  }

  // ---------- flat fallback: the map from above
  function make2d(stage) {
    const canvas = document.createElement('canvas'); stage.prepend(canvas);
    const g = canvas.getContext('2d');
    if (!g) { stage.append('Your browser cannot draw this game.'); return null; }
    let k = 24, ox = 0, oy = 0;
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = stage.clientWidth || 320, h = stage.clientHeight || 360;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      const v = D(); k = Math.min(canvas.width / v.w, canvas.height / v.h); ox = (canvas.width - k * v.w) / 2; oy = (canvas.height - k * v.h) / 2;
    }
    function draw(now) {
      const v = D();
      g.fillStyle = '#9cc3e0'; g.fillRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < v.h; y++) for (let x = 0; x < v.w; x++) {
        const t = v.terrain[y][x];
        g.fillStyle = t < 0.12 ? '#4a9fd8' : t < 0.45 ? '#a7cf6b' : t < 0.75 ? '#6fae4f' : '#4f8a3c';
        g.fillRect(ox + x * k, oy + y * k, k - 1, k - 1);
      }
      const C = (x, y) => [ox + (x + 0.5) * k, oy + (y + 0.5) * k];
      for (const [x, y] of v.thermals || []) { g.fillStyle = 'rgba(255,140,60,.28)'; g.beginPath(); g.arc(...C(x, y), k * 0.45, 0, 7); g.fill(); g.font = `${k * 0.5}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🔥', ...C(x, y)); }
      if (v.gold) { const [x, y] = v.gold.at; g.fillStyle = 'rgba(255,200,40,.4)'; g.fillRect(ox + (x - 1) * k, oy + (y - 1) * k, 3 * k, 3 * k); g.font = `${k * 0.75}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🏅', ...C(x, y)); }
      for (const [x, y] of v.pennants) {
        g.fillStyle = 'rgba(255,224,102,.25)'; g.fillRect(ox + (x - 1) * k, oy + (y - 1) * k, 3 * k, 3 * k);
        g.font = `${k * 0.7}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🚩', ...C(x, y));
      }
      if (v.storm) {
        g.fillStyle = 'rgba(255,59,59,.18)'; g.fillRect(ox + (v.storm.x - 1) * k, oy + (v.storm.y - 1) * k, 3 * k, 3 * k);
        g.fillStyle = 'rgba(60,64,80,.55)'; g.beginPath(); g.arc(...C(v.storm.x, v.storm.y), k * 1.5, 0, 7); g.fill();
        // #868: where the storm is heading
        const [hx, hy] = v.dirs[v.storm.d], [sx, sy] = C(v.storm.x, v.storm.y);
        arrow2d(sx + hx * k * 1.6, sy + hy * k * 1.6, Math.atan2(hy, hx), k * 0.5, '#ff6b6b');
      }
      // #868: each layer's wind, as a row of arrows in a corner key, and faint arrows across the map for mine
      const myZ = v.pos[S.me?.id]?.[2];
      for (let z = 0; z < v.layers; z++) {
        const [hx, hy] = v.dirs[v.winds[z][0]], kx = ox + 8 + z * k * 0.9, ky = oy + 8;
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(kx - 2, ky - 2, k * 0.8, k * 0.8);
        arrow2d(kx + k * 0.38, ky + k * 0.38, Math.atan2(hy, hx), k * 0.3, LAYER_COL[z]);
      }
      if (myZ != null) {
        const [hx, hy] = v.dirs[v.winds[myZ][0]];
        g.globalAlpha = 0.25;
        for (let y = 1; y < v.h; y += 3) for (let x = 1; x < v.w; x += 3) arrow2d(...C(x, y), Math.atan2(hy, hx), k * 0.3, LAYER_COL[myZ]);
        g.globalAlpha = 1;
      }
      const opt = canPick() ? v.options[optKey()] : null;
      if (opt) {
        g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(...C(opt[0][0], opt[0][1]));
        for (const c of opt) g.lineTo(...C(c[0], c[1])); g.stroke(); g.setLineDash([]);
      }
      for (const id of v.seats) {
        const p = balloonAt(id, now); if (!p) continue;
        const [x, y] = C(p.x, p.y);
        g.fillStyle = colorOf(id); g.beginPath(); g.arc(x, y, k * 0.36, 0, 7); g.fill();
        g.strokeStyle = LAYER_COL[Math.round(p.z)]; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#000'; g.font = `bold ${k * 0.34}px sans-serif`; g.fillText(String(Math.round(p.z) + 1), x, y);
        // #868: a name under each balloon
        const nm = id === S.me?.id ? 'YOU' : (ctx.player(id)?.name || '?').replace(/^🤖\s*/, '').slice(0, 8);
        g.font = `bold ${Math.max(10, k * 0.3)}px sans-serif`; g.lineWidth = 3; g.strokeStyle = '#000a'; g.strokeText(nm, x, y + k * 0.62); g.fillStyle = '#fff'; g.fillText(nm, x, y + k * 0.62);
      }
    }
    function arrow2d(x, y, a, len, col) {
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = Math.max(2, len * 0.25);
      g.beginPath(); g.moveTo(-len, 0); g.lineTo(len * 0.3, 0); g.stroke();
      g.beginPath(); g.moveTo(len, 0); g.lineTo(len * 0.2, -len * 0.5); g.lineTo(len * 0.2, len * 0.5); g.closePath(); g.fill(); g.restore();
    }
    resize();
    // #1600: the fallback canvas goes with the view, so a remount or a revive leaves no orphan behind
    return { draw, resize, dispose() { canvas.remove(); } };
  }

  const turnText = (s) => (s.phase === 'playing' ? `🎈 Turn ${s.drift.turn} of ${s.drift.turns}` : null);
  const myMove = (s) => s.phase === 'playing' && !!s.drift?.options && Object.keys(s.drift.options).length > 0 && !s.drift.mine;

  return { mount, render, unmount, turnText, myMove, focus: true, _test: { gl: () => gl, flat: () => flat, play: () => play, gaugeMin: () => gaugeMin, pick: () => pick, burn: () => burn } };
})();
