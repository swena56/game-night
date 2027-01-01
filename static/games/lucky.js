// Lucky Letters: the screen of a game show. One stage behind everything (lucky3d.js, or a flat wheel without WebGL), the
// contestants at their podiums, the phrase on a wall of lit panels you solve on directly, and one row of controls.
//
// The server decides everything and says it twice: the state (what is) and events (what just happened). The state is drawn
// at once; the events only add light, sound and the host's words, so a slow screen, a skipped animation or a reconnect
// never changes what anybody can do. The wheel's curve ends exactly on the server's wedge.
// With it: luckyart.js (pictures), luckysound.js (music, effects, audience), luckyhost.js (host, title, round cards),
// luckymore.js (guide, looks, trophies, records, the report after the show).
UI.lucky = (() => {
  const A = LuckyArt, TAU = A.TAU, VOW = 'AEIOU', ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const $ = (id) => document.getElementById(id);
  const num = (n) => Number(n || 0).toLocaleString();
  const set = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
  const show = (node, on) => { if (node && node.hidden === !!on) node.hidden = !on; };
  const now = () => performance.now(), motion = () => motionOK();
  const plain = (name) => String(name || '').replace(/^🤖\s*/, '');
  const nameOf = (id) => plain(ctx?.player?.(id)?.name ?? 'Someone'), colorOf = (id) => ctx?.player?.(id)?.color || '#8f7bff';
  const winners = (L) => S.winner ? [S.winner] : L.report?.winners || [];

  let S = null, ctx = null, gfx = null, raf = 0, watch = null, keyHandler = null, zone = null, placing = 0;
  let timers = [];                                       // everything that's still to happen on this screen: dropped on a new puzzle
  const later = (ms, fn) => { const t = setTimeout(() => { timers = timers.filter((x) => x !== t); if (S) fn(); }, ms); timers.push(t); return t; };
  const drop = () => { timers.forEach(clearTimeout); timers = []; };

  // ---------- the wheel: where it is, and how it gets where the server says
  let N = 16, SLICE = TAU / N, wedgeKey = '', rest = 0, anim = null, drag = null, coast = null, settle = null, seenSpin = 0, spinDir = 1, flick = 0;
  let flap = { a: 0, v: 0 }, lastPeg = null, lastA = 0, speed = 0, landed = 0, lit = null, keepLit = false, tense = false, ticked = 0;
  let lastFrame = 0, lastDraw = 0, dirty = true, alive3d = false;
  const PUSH = 0.12, DRAG = 1.6, CATCH = 0.2;
  // the same stop on every screen: the wedge the server drew, and a spot inside it that comes from the spin's number
  function targetAngle(spin, from, dir = 1, turns = spin.turns) {
    const jitter = ((((spin.id * 9301 + 49297) % 233280) / 233280) - 0.5) * SLICE * 0.56;
    const need = (((dir * (-((spin.wedge + 0.5) * SLICE + jitter) - from)) % TAU) + TAU) % TAU;
    return from + dir * (turns * TAU + need);
  }
  // how far along it is at time u (0…1): a push, then friction that lets go slowly. A flick needs no push.
  function curve(u, push) {
    if (u >= 1) return 1;
    if (!(u > 0)) return 0;   // a frame's own time can be a little before the start: with no push that was 0 / 0, and the wheel vanished
    const slow = (1 - push) / (DRAG + 1), all = push / 2 + slow;
    if (u < push) { const x = u / push; return (push * (x ** 3 - x ** 4 / 2)) / all; }
    return (push / 2 + slow * (1 - ((1 - u) / (1 - push)) ** (DRAG + 1))) / all;
  }
  function angleAt(t) {
    if (drag) return rest;
    if (anim) {
      const u = Math.min(1, (t - anim.start) / anim.dur);
      if (u >= 1) { rest = anim.to % TAU; settle = anim.still ? null : { t0: t, k: Math.sign(anim.to - anim.from) * SLICE * 0.045 }; anim = null; return rest; }
      return anim.still ? anim.from : anim.from + (anim.to - anim.from) * curve(u, anim.push);
    }
    if (coast) {   // let go: it runs on at the speed of the flick until the server has said where it stops
      const s = (t - coast.t0) / 1000, a = coast.from + (coast.v * (1 - Math.exp(-0.7 * s))) / 0.7;
      if (s > 4) { rest = a % TAU; coast = null; return rest; }
      return a;
    }
    if (settle) {   // the last peg gives it a tiny push back
      const s = (t - settle.t0) / 1000; if (s > 0.6) { settle = null; return rest; }
      return rest - settle.k * Math.sin(s * 15) * Math.exp(-7 * s);
    }
    return rest;
  }
  // the flapper: a peg takes the tip along until it slips off; then a spring pulls it back
  function swing(a, dt, moving) {
    const x = a / SLICE, f = x - Math.floor(x), reach = (d) => Math.asin(Math.min(0.9, (d * SLICE * 0.966) / 0.3)), fwd = speed >= 0;
    const hold = moving && Math.abs(speed) > 0.02 ? (fwd ? (f < CATCH ? reach(f) : 0) : 1 - f < CATCH ? -reach(1 - f) : 0) : 0;
    flap.v += (-260 * flap.a - 13 * flap.v) * dt; flap.a += flap.v * dt;
    if (hold > 0 ? flap.a < hold : hold < 0 && flap.a > hold) { flap.a = hold; flap.v = 0; }
    flap.a = Math.max(-0.5, Math.min(0.5, flap.a));
    const peg = Math.floor(x);
    if (moving && lastPeg != null && peg !== lastPeg && motion()) {
      LuckySound.peg(Math.abs(speed), tense ? 1 : 0);
      if (anim?.mine && Math.abs(anim.to - a) < 7 * SLICE && now() - ticked > 70) { ticked = now(); ctx.buzz?.(8); }   // the last pegs of your own spin, in your hand
    }
    lastPeg = peg;
  }

  // ---------- the two ways to show it: the studio (lucky3d.js), or a flat wheel painted with the same face
  function flat() {
    gfx?.dispose(); gfx = null;
    const box = $('lkSvg'); if (!box) return;
    box.hidden = false; box.innerHTML = '';
    const c = el('canvas'); c.id = 'lkSvgWheel'; c.width = c.height = 1024; box.append(c, el('i', 'lk-hub'), el('i', 'lk-pointer')); box.lastChild.id = 'lkSvgPtr';
    A.paintFace(c, S.lucky.wedges, LuckyMore.wheel());
    $('lkSet').classList.add('flat'); dirty = true; replace();
  }
  function build3d() {
    const root = $('lkSet');
    gfx?.dispose(); gfx = null;
    if (!root || !S || typeof Lucky3D === 'undefined') return null;
    const stage = $('lkStage');
    gfx = Lucky3D.create(root, { wedges: S.lucky.wedges, wheel: LuckyMore.wheel(), set: LuckyMore.stage(), font: A.FACE, onLost: () => { if ($('lkStage') === stage) revive(); } });
    if (gfx) { $('lkSvg').hidden = true; $('lkSvg').innerHTML = ''; root.classList.remove('flat'); zone = null; replace(); }
    return gfx;
  }
  const revive = () => GL3.revive($('lkStage'), { build: build3d, flat });
  function wheelChanged(L) {
    const key = L.wedges.map((w) => w.value).join();
    if (key === wedgeKey) return;
    const first = !wedgeKey; wedgeKey = key; N = L.wedges.length; SLICE = TAU / N; lastPeg = null; lit = null;
    if (!first) { if (gfx) gfx.setWedges(L.wedges); else if ($('lkSvgWheel')) flat(); dirty = true; return; }
    const stage = $('lkStage'), here = () => $('lkStage') === stage && !!stage?.isConnected && !gfx && !!S, font = document.fonts?.load?.(`700 40px 'Barlow Show'`) ?? Promise.resolve();
    Promise.all([GL3.load(), font.catch(() => {})]).then(() => { if (here()) revive(); }).catch(() => { if (here()) flat(); });
    setTimeout(() => { if (here() && !$('lkSvgWheel')) flat(); }, 1500);   // a slow start still gets a wheel to spin
  }
  function relook() {   // new colours for the wheel or the room, chosen in the 🎨 sheet
    $('lkRoot').dataset.set = LuckyMore.look().stage;
    if (gfx) { gfx.setWheel(LuckyMore.wheel()); gfx.setStage(LuckyMore.stage()); } else flat();
    dirty = true;
  }

  // where things are on the page, in px from the corner of the game: the studio is built round them
  function replace() { cancelAnimationFrame(placing); placing = requestAnimationFrame(place); }
  function place() {
    const root = $('lkRoot');
    if (!root?.clientWidth || !S) return;
    const R = root.getBoundingClientRect(), box = (n) => { const r = n.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; };
    const land = document.body.classList.contains('land'), st = box($('lkStage')), pods = box($('lkPods')), wall = box($('lkWall')), head = box($('lkHead'));
    const H = Math.max(40, pods.y - st.y), tall = H > 130;
    const r = land ? Math.min((H + Math.min(40, pods.h * 0.28) - 12) / 2.56, (st.w - 26) / 2.5) : Math.min((H - 8) / (tall ? 1.62 : 1.4), st.w * 0.36);
    const slack = land ? Math.max(0, (H - 12 - r * 2.56) / 2) : 0, wheel = { x: Math.round(st.x + st.w / 2), y: Math.round(st.y + 10 + slack + 1.33 * r), r: Math.round(r) };
    const css = root.style; css.setProperty('--wx', `${wheel.x - st.x}px`); css.setProperty('--wy', `${wheel.y - st.y}px`); css.setProperty('--wr', `${wheel.r}px`); css.setProperty('--cx', `${wheel.x}px`); css.setProperty('--cy', `${wheel.y}px`); css.setProperty('--floor', `${pods.y + pods.h}px`); css.setProperty('--podh', `${pods.h}px`);
    css.setProperty('--wv', `${Math.round((Math.max(st.y, wheel.y - r) + Math.min(pods.y, wheel.y + r)) / 2 - wheel.y)}px`);   // the middle of what the contestants leave free of it
    const next = { w: Math.round(R.width), h: Math.round(R.height), wheel, board: { x: Math.round(wall.x), y: Math.round(wall.y), w: Math.round(wall.w), h: Math.round(wall.h) },
      floor: Math.round(pods.y + pods.h - (land ? 8 : 2)), axis: wheel.y, rig: Math.round(head.y + head.h + 3), land, frame: document.body.dataset.land === 'side' ? 9 : 25,
      columns: land ? [Math.round(st.x + 4), Math.round(wall.x - (wall.x - st.x - st.w) / 2 - 26), Math.round(R.width - 8)] : [], colw: Math.max(14, Math.min(34, R.width * 0.022)),
      pods: [...$('lkPods').children].map((d) => ({ id: d.dataset.id, color: colorOf(d.dataset.id), ...box(d) })) };
    const key = JSON.stringify(next); if (key === zone) return; zone = key;
    gfx?.layout(next); dirty = true;
    layoutBoard();
  }

  // ---------- coins and sparks over everything
  let fx = null, fxCanvas = null, fxLive = false;
  function sparks(node, count, colors, up = 160) {
    if (!motion() || !fxCanvas?.clientWidth || !node) return;
    fx ||= Fx2D.create({ cap: 180 });
    const root = $('lkRoot'), k = Fx2D.fit(fxCanvas, root.clientWidth, root.clientHeight), a = root.getBoundingClientRect(), b = node.getBoundingClientRect();
    fx.burst((b.left - a.left + b.width / 2) * k, (b.top - a.top + b.height / 2) * k, count, { colors, speed: [90 * k, 380 * k], up: up * k, gravity: 760 * k, size: [4 * k, 9 * k], life: [0.7, 1.4] });
    fxLive = true;
  }
  const GOLD = ['#ffd166', '#ffb703', '#fff3c4'];
  function stepFx(dt) {
    if (!fxLive) return;
    const g = fxCanvas.getContext('2d');
    fxLive = !!fx.step(dt);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    if (fxLive) { fx.begin(g); fx.draw(g); fx.end(g); }
  }

  // ---------- the clock: a bar that empties while something is due, for everyone at the table
  let clockFrom = 0, clockLeft = null, clockMax = 1, clockStage = '', lastSecond = 0;
  const TIMED = new Set(['spin', 'letter', 'vowel', 'mystery', 'risk', 'rapid', 'vote', 'wager', 'final', 'grand', 'bonus_spin', 'bonus_pick', 'bonus']);
  function tickClock(t) {
    const bar = $('lkClock'), L = S?.lucky;
    if (!bar || !L) return;
    const due = S.phase === 'playing' && clockLeft != null && (TIMED.has(L.stage) || (L.stage === 'speed' && L.buzzer));
    bar.classList.toggle('off', !due);
    if (due) {
      const left = Math.max(0, clockLeft - (S.paused ? 0 : (t - clockFrom) / 1000)), sec = Math.min(Math.ceil(left), L.stage === 'bonus' ? 30 : Infinity);   // (the Bonus Round's first two seconds are for the letters to turn over)
      bar.firstElementChild.style.transform = `scaleX(${Math.min(1, left / Math.max(clockMax, 1))})`;
      bar.classList.toggle('last', left < 5);
      set($('lkSecs'), `${sec} s`);
      if (sec !== lastSecond && sec > 0 && sec <= 5 && !S.paused && (ctx.myTurn || L.grand || L.stage === 'final' || L.buzzer === S.me?.id)) LuckySound.cue('second', { n: sec });
      lastSecond = sec;
      if (!$('lkMarquee').hidden) { $('lkMarquee').style.setProperty('--time', `${Math.min(1, left / Math.max(clockMax, 1)) * 360}deg`); if ($('lkPot').dataset.secs) set($('lkPot'), String(sec)); }
    } else { set($('lkSecs'), ''); if (!$('lkMarquee').hidden) $('lkMarquee').style.setProperty('--time', '360deg'); }
    // a race's prize runs down between the server's ticks too
    if (L.speed && L.kind !== 'tossup' && !L.buzzer && S.phase === 'playing') set($('lkPot'), num(Math.max(L.speed.min ?? 0, Math.floor((L.speed.value - ((t - clockFrom) / 1000) * (L.speed.drop ?? 0)) / 10) * 10)));
  }

  function tick(t) {
    raf = requestAnimationFrame(tick);
    if (!S) return;
    tickClock(t);
    const dt = Math.min(0.05, lastFrame ? (t - lastFrame) / 1000 : 0.016); lastFrame = t;
    if (charge != null) $('lkSpin').style.setProperty('--pow', powerOf(t - charge));   // Spin held down
    const was = anim, a = angleAt(t), moving = !!(anim || drag || coast), calm = !motion();
    if (was && !anim) lastA = a;
    speed = moving ? speed * 0.4 + 0.6 * ((a - lastA) / Math.max(dt, 0.004)) : 0; lastA = a;
    const togo = anim && !anim.still ? Math.abs(anim.to - a) / SLICE : 99, near = anim && !anim.still ? 1 - Math.min(1, Math.max(0, (togo - 0.1) / 3.4)) : t - landed < 1100 && motion() ? 1 : 0;
    if (anim && !tense && togo < 2.6 && !anim.quiet) { tense = true; LuckySound.cue('suspense'); }
    swing(a, dt, moving && !anim?.still);
    if (was && !anim) { dirty = true; tense = false; stopped(was, t); }
    if (moving && !anim?.still) readout(a);
    if (lit != null && !keepLit && !moving && t - landed > 1500) { lit = null; dirty = true; if (S.lucky.stage === 'spin') show($('lkResult'), false); }
    stepFx(dt);
    const swinging = Math.abs(flap.a) > 0.003 || Math.abs(flap.v) > 0.03, busy = moving || swinging || dirty || alive3d || !!settle || t - landed < 1400;
    if (!gfx) {
      const c = $('lkSvgWheel'); if (!c || !(busy || dirty)) return;
      c.style.transform = `rotate(${(a * 180) / Math.PI}deg)`; $('lkSvgPtr').style.transform = `rotate(${(-flap.a * 180) / Math.PI}deg)`; $('lkSvg').style.setProperty('--near', near.toFixed(2)); dirty = false;
      return;
    }
    // full speed only while something moves; otherwise the lights tick over at 12 frames a second, and on Low graphics or
    // with animations off nothing is drawn until something changes
    if (!busy && (gfx.low || calm || t - lastDraw < 82)) return;
    const step = Math.min(0.1, lastDraw ? (t - lastDraw) / 1000 : 0.016); lastDraw = t; dirty = false;
    alive3d = gfx.frame(t, step, { angle: a, flap: flap.a, speed, near,
      lit: moving ? null : lit, fresh: (t - landed) / 1000, motion: !calm, still: !busy });
  }
  // the wedge going by, the right way up, in the middle of the wheel
  function readout(a) {
    const i = ((Math.floor(-a / SLICE) % N) + N) % N, w = S.lucky.wedges[i], box = $('lkResult');
    if (!w) return;
    show(box, true); box.classList.add('live'); set(box, Math.abs(speed) > 11 ? '· · ·' : A.wordOf(w));
  }

  // the wheel has stopped: its light, its sound, its word. The state that came with it is drawn now.
  function stopped(spin, t) {
    const seen = t - (spin.start + spin.dur) < 800;   // a spin that ended while the tab was hidden lands quietly
    if (spin.wedge != null) lit = spin.index ?? null;
    if (seen && spin.wedge != null) {
      landed = t;
      const v = spin.wedge.value, sp = A.SPECIAL[v];
      LuckySound.land(v);
      gfx?.cue(v === 'bust' ? 'bust' : v === 'jackpot' ? 'jackpot' : v === 'skip' ? 'miss' : 'pulse', { color: sp ? sp.color : null });
      if (v === 'bust') $('lkRoot').classList.add('red'), later(1500, () => $('lkRoot').classList.remove('red'));
      if (v === 'jackpot') sparks($('lkMark'), 40, GOLD);
      set($('lkResult'), A.wordOf(spin.wedge)); $('lkResult').classList.remove('live');
      if (motion()) { $('lkResult').classList.remove('pop'); void $('lkResult').offsetWidth; $('lkResult').classList.add('pop'); }
      if (spin.mine) ctx.buzz?.(28);
      const near = nearMiss(spin.index, rest);
      if (near) { LuckySound.crowd('ooh'); const id = seenSpin, by = nameOf(S.lucky.spin?.by); if (S.lucky.mode === 'show') later(900, () => { if (seenSpin === id && S.phase === 'playing') LuckyHost.near(near.kind, id, { p: by, n: num(near.value) }); }); }   // (the number first: on a phone he stands in front of it)
    }
    spin.done?.();
    if (held) { clearTimeout(held); held = 0; present(); }
  }

  // did it stop close to the edge, next to something big? Only what is really there: the jackpot, the top cash, a Bankrupt
  function nearMiss(index, angle) {
    const W = S.lucky.wedges, x = ((-angle / SLICE) % N + N) % N, f = x - Math.floor(x), side = f < 0.34 ? -1 : f > 0.66 ? 1 : 0, own = W[index]?.value, next = W[(index + side + N) % N]?.value;
    if (!side || own === 'bust' || own === 'skip' || next === own) return null;
    if (next === 'bust' || next === 'jackpot') return { kind: next, value: next === 'jackpot' ? S.lucky.jackpot : 0 };
    const top = Math.max(...W.map((w) => (typeof w.value === 'number' ? w.value : 0)));
    return next === top && !(own >= top / 2) && top >= 1000 ? { kind: 'top', value: top } : null;
  }

  // ---------- spinning: a tap, a held button or a flick of the wheel. The power only sets how long it turns.
  let asked = 0, charge = null;
  const powerOf = (held) => { const u = (Math.max(0, held) / 900) % 2; return u < 1 ? u : 2 - u; };   // up and down again while it's held
  const spinStage = (L) => L.stage === 'spin' || L.stage === 'bonus_spin';
  const canSpin = () => !!S && S.phase === 'playing' && ctx.myTurn && spinStage(S.lucky) && (S.lucky.stage === 'bonus_spin' || S.lucky.consLeft !== false) && !anim && !sv?.open;
  function spin(power) {
    const t = now();
    if (!canSpin() || t - asked < 700) return;   // one tap, one spin, however slow the answer
    asked = t; LuckySound.cue('spin');
    ctx.act('spin', { power: Math.round(Math.max(0, Math.min(1, power)) * 100) / 100 }).catch((e) => { asked = 0; flick = 0; if (coast) { rest = angleAt(now()) % TAU; coast = null; } nudge(e?.message || String(e)); });
  }
  function spinButton() {
    const b = $('lkSpin');
    let was = null;
    const stop = () => { charge = null; b.classList.remove('charging'); };
    b.onpointerdown = (e) => { if (b.disabled || e.button) return; was = null; charge = e.timeStamp; b.classList.add('charging'); };
    b.onpointerup = (e) => { if (charge == null) return; const t = e.timeStamp - charge; was = t < 220 ? 0.5 : powerOf(t); stop(); };   // (by the clock: the last frame drawn can be old on a slow phone)
    b.onpointercancel = b.onpointerleave = stop;
    b.oncontextmenu = (e) => e.preventDefault();   // a long press on a phone
    b.onclick = () => { spinDir = 1; flick = 0; spin(was ?? 0.5); was = null; };
  }
  function wheelByHand() {
    const st = $('lkStage');
    const mid = () => { const r = st.getBoundingClientRect(), css = $('lkRoot').style; return [r.left + parseFloat(css.getPropertyValue('--wx') || r.width / 2), r.top + parseFloat(css.getPropertyValue('--wy') || r.height / 2)]; };
    const at = (e, c) => Math.atan2(e.clientY - c[1], e.clientX - c[0]);
    st.addEventListener('pointerdown', (e) => {
      if (e.button || !canSpin() || e.target.closest('button, .st-float, .lk-host')) return;
      rest = angleAt(now()); coast = settle = null;
      const c = mid(); drag = { id: e.pointerId, c, last: at(e, c), trail: [[e.timeStamp, rest]] };   // the events' own times: a slow frame mustn't make a flick look slow
      try { st.setPointerCapture(e.pointerId); } catch {}
    });
    st.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const a = at(e, drag.c); let d = a - drag.last;
      if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      rest += d; drag.last = a; dirty = true;
      drag.trail.push([e.timeStamp, rest]);
      while (drag.trail.length > 2 && e.timeStamp - drag.trail[0][0] > 90) drag.trail.shift();
    });
    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const [t0, a0] = drag.trail[0], v = e.type === 'pointercancel' ? 0 : (rest - a0) / Math.max(0.016, (e.timeStamp - t0) / 1000);
      drag = null; dirty = true;
      if (Math.abs(v) < 1.2 || !canSpin()) return;   // set down gently: no spin
      spinDir = v < 0 ? -1 : 1; flick = Math.min(18, Math.abs(v));
      if (motion()) coast = { v: spinDir * flick, from: rest, t0: now() };
      LuckyMore.count('flicks');
      spin((Math.abs(v) - 1.2) / 12);
    };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  }
  // the server's spin arrives: from wherever this wheel is now, on to the wedge that was drawn
  function follow(L) {
    if (!L.spin || L.spin.id === seenSpin) return;
    const t = now(), mine = L.spin.by === S.me?.id, dir = mine ? spinDir : 1, dur = L.spin.secs * 1000, fresh = L.spin.left > 0;
    const from = angleAt(t); seenSpin = L.spin.id; drag = coast = settle = null; lit = null;
    const w = L.wedges[L.spin.wedge];
    if (fresh) {
      let turns = L.spin.turns;   // after a flick: as many turns as keep its speed, in the time there is
      if (mine && flick) turns = Math.max(1, Math.round((flick * L.spin.left) / (DRAG + 1) / TAU - 0.5));
      anim = { still: !motion(), from, to: targetAngle(L.spin, from, dir, turns), start: t - (dur - L.spin.left * 1000), dur, push: mine && flick ? 0 : PUSH, wedge: w, index: L.spin.wedge, mine };
      if (mine && flick) { anim.start = t; anim.dur = L.spin.left * 1000; }
    } else { rest = targetAngle(L.spin, from) % TAU; anim = null; lit = L.spin.wedge; }
    flick = 0; spinDir = 1; dirty = true; tense = false;
  }

  // ---------- the board: a wall of panels. Whole words only, one empty panel between them, in the rows that make them biggest
  let boardKey = '', prevBoard = '', tiles = [], flipping = 0;
  const maskOf = (L) => L.final?.mask || (L.stage === 'vote' || L.stage === 'wager' ? '' : L.board);
  const keyOf = (L) => `${L.gameNo}:${L.round}:${L.kind}:${L.grand || L.results ? 'G' : L.final ? 'F' : ''}:${maskOf(L).replace(/[A-Z_]/g, '_')}`;
  const widthOf = (row) => row.reduce((n, w, i) => n + w.length + (i && !w.glued ? 1 : 0), 0);
  function rowsOf(words, W, H, cap) {
    const longest = Math.max(...words.map((w) => w.length)), total = words.reduce((n, w) => n + w.length + 1, 0);
    let best = null;
    for (let cols = longest; cols <= total; cols++) {
      const rows = []; let used = Infinity;
      for (const w of words) { const gap = w.glued ? 0 : 1; if (used + gap + w.length > cols) { rows.push([]); used = -gap; } used += gap + w.length; rows.at(-1).push(w); }
      const wide = Math.max(...rows.map(widthOf));
      const cell = Math.min(W / wide, H / (rows.length * 1.3), cap);
      if (!best || cell > best.cell + 0.05) best = { cell, rows };
    }
    return best;
  }
  let boardText = '';
  function buildBoard(mask) {
    const box = $('lkBoard'); box.innerHTML = ''; tiles = []; boardText = mask;
    for (const [k, ch] of [...mask].entries()) {
      if (ch === ' ') continue;
      const t = el('span', 'lk-tile'); t.dataset.k = k; t.append(el('i', ''));
      t.onclick = () => {
        if (!S || S.paused || maskOf(S.lucky)[k] !== '_') return;
        if (!sv?.open) openSolve(k);
        else { sv.cur = k; paintBoard(); }
      };
      tiles[k] = t; box.append(t);
    }
    layoutBoard();
  }
  function layoutBoard() {
    const box = $('lkBoard'), wall = $('lkWall');
    if (!box || !wall || !tiles.length) { if (box) box.style.setProperty('--cols', 0); return; }
    const W = Math.max(60, wall.clientWidth - 12), H = Math.max(40, wall.clientHeight - 12), words = [];
    let run = null, glued = false; const text = boardText;   // the words, as lists of tiles; a hyphen is a place to break as well
    for (let k = 0; k < tiles.length; k++) { if (!tiles[k]) { run = null; glued = false; continue; } if (!run) { words.push((run = [])); run.glued = glued; } run.push(tiles[k]); if (text[k] === '-' && run.length > 1 && /[^ ]/.test(text[k + 1] || ' ')) { run = null; glued = true; } }
    const { cell, rows } = rowsOf(words, W, H, document.body.classList.contains('land') ? 92 : 62), cw = Math.floor(cell * 10) / 10, ch = cw * 1.3;
    const cols = Math.max(1, Math.floor(W / cw + 0.02)), lines = Math.max(rows.length, Math.floor(H / ch + 0.02)), top = Math.floor((lines - rows.length) / 2);
    box.style.setProperty('--cw', `${cw}px`); box.style.setProperty('--ch', `${ch}px`); box.style.setProperty('--cols', cols); box.style.setProperty('--lines', lines);
    rows.forEach((row, r) => {
      let c = Math.floor((cols - widthOf(row)) / 2) + 1;
      for (const [i, w] of row.entries()) { if (i && !w.glued) c++; for (const t of w) { const area = `${top + r + 1} / ${c++}`; if (t.style.gridArea !== area) t.style.gridArea = area; } }
    });
  }
  // newly found letters light up one after another, then turn over, each with its own note
  function paintBoard() {
    const L = S.lucky, mask = maskOf(L), key = keyOf(L), done = L.stage === 'solved' || L.stage === 'results' || S.phase !== 'playing', t0 = now();
    if (key !== boardKey) { boardKey = key; prevBoard = ''; buildBoard(mask); }
    const fresh = prevBoard ? [...mask].map((ch, k) => (ch !== '_' && prevBoard[k] === '_' ? k : -1)).filter((k) => k >= 0) : [];
    const step = done ? Math.min(45, 700 / Math.max(1, fresh.length)) : Math.min(230, 1100 / Math.max(1, fresh.length));
    fresh.forEach((k, i) => {
      if (!motion()) return;
      const t = tiles[k], at = i * step; t.style.animationDelay = `${at}ms`; t.classList.remove('flip'); void t.offsetWidth; t.classList.add('flip');
      if (!done) later(at + 30, () => LuckySound.cue('found', { i, n: fresh.length }));
      later(at + 900, () => t.classList.remove('flip'));
    });
    if (fresh.length && motion()) flipping = t0 + fresh.length * step + 420;
    const editing = !!sv?.open, active = editing ? sv.cur : null;
    const start = active == null ? -1 : mask.lastIndexOf(' ', active) + 1;
    const end = active == null ? -1 : (mask + ' ').indexOf(' ', active);
    const board = $('lkBoard');
    board.classList.toggle('editable', !editing && !S.paused && !!solveKind(L));
    board.classList.toggle('ready', full());
    for (const [k, ch] of [...mask].entries()) {
      const t = tiles[k]; if (!t) continue;
      const on = ch !== '_', slot = !on && !!sv?.open;
      t.classList.toggle('focus-word', k >= start && k < end);
      t.classList.toggle('on', on); t.classList.toggle('sign', !/[A-Z_]/.test(ch)); t.classList.toggle('slot', slot); t.classList.toggle('cur', slot && sv.cur === k);
      t.classList.toggle('typed', slot && !!sv.fill[k]); t.classList.toggle('wild', !!(on && L.wild && ch === L.wild));
      set(t.firstChild, on ? ch : (slot && sv.fill[k]) || '');
    }
    prevBoard = mask;
    const won = done && !!L.last?.pid && !L.results;
    if (won && !$('lkBoard').classList.contains('won')) tiles.forEach((t, k) => { if (t && !fresh.includes(k)) t.style.animationDelay = `${300 + k * 32}ms`; });
    $('lkBoard').classList.toggle('won', won);
    const shown = editing ? [...mask].map((c, k) => sv.fill[k] || c).join('') : mask;
    board.ariaLabel = shown ? `Phrase: ${shown.split(' ').map((w) => [...w].map((c) => (c === '_' ? 'blank' : c)).join(' ')).join(', ')}` : 'Phrase board';
    return fresh.length;
  }

  // ---------- solving on the board: on your turn, after a buzz, in a finale, or locked in while you wait
  let sv = null;           // { key, kind, fill: { tile: letter }, cur, open, slots }
  let sending = false, picks = [];
  function solveKind(L = S.lucky) {
    const me = S.me?.id;
    if (S.phase !== 'playing' || L.author || !L.seats.includes(me) || S.me?.eliminated) return null;
    if (L.stage === 'grand') return L.grand?.mine ? null : 'grand';
    if (L.stage === 'final') return L.final?.guessed?.includes(me) ? null : 'final';
    if (L.stage === 'speed') return L.buzzer === me ? 'solve' : null;
    if (L.stage === 'bonus') return L.bonus?.p === me ? 'solve' : L.bonus?.along.includes(me) ? null : 'along';
    if (ctx.myTurn) return L.stage === 'spin' || L.stage === 'rapid' ? 'solve' : null;
    return L.locks?.can ? 'lock' : null;
  }
  // nobody should have to press Solve when solving is all there is to do
  const mustSolve = (L) => { const k = solveKind(L); return k === 'grand' || k === 'final' || (k === 'solve' && (L.stage === 'bonus' || L.buzzer === S.me?.id)); };
  const canBuzz = (L) => { const me = S.me?.id; return S.phase === 'playing' && L.stage === 'speed' && !L.buzzer && L.seats.includes(me) && !S.me?.eliminated && !L.author && !(L.speed?.locked ?? []).includes(me); };
  function buzz() { if (canBuzz(S.lucky)) { LuckySound.cue('press'); send('buzz'); } }
  function openSolve(at) {
    const kind = solveKind();
    if (!kind || S.paused) return;
    if (!maskOf(S.lucky).includes('_')) { send(kind, { guess: maskOf(S.lucky) }); return; }
    if (sv?.key !== boardKey) {
      sv = { key: boardKey, fill: {}, cur: null };
      // Only the owner's private lock is in this view. Review it before committing a turn.
      const mine = kind === 'solve' && S.lucky.locks?.mine?.guess;
      if (mine) for (const [k, ch] of [...mine].entries()) if (maskOf(S.lucky)[k] === '_') sv.fill[k] = ch;
    }
    sv.open = true; sv.kind = kind; sync();
    sv.cur = sv.slots.includes(at) ? at : sv.slots.find((k) => !sv.fill[k]) ?? sv.slots[0];
    if (kind === 'solve' && ctx.myTurn) ctx.act('attempt', { on: true }).catch(() => {});   // the lights go down for everyone
    draw();
  }
  function closeSolve() {
    if (!sv?.open || mustSolve(S.lucky)) return;
    sv.open = false; if (ctx.myTurn) ctx.act('attempt', { on: false }).catch(() => {});
    draw();
  }
  // keep what's typed in step with the board: a letter that has turned over leaves its slot, a new puzzle starts clean
  function sync() {
    if (!sv) return;
    if (sv.key !== boardKey) { sv = null; return; }
    // A draft lock must never silently turn into a public solve, or vice versa.
    if (sv.kind !== solveKind()) sv.open = false;
    const mask = maskOf(S.lucky);
    sv.slots = [...mask].map((c, k) => (c === '_' ? k : -1)).filter((k) => k >= 0);
    for (const k of Object.keys(sv.fill)) if (mask[k] !== '_' || !canType(sv.fill[k])) delete sv.fill[k];
    if (sv.open && !sv.slots.includes(sv.cur)) sv.cur = sv.slots.find((k) => !sv.fill[k]) ?? sv.slots.at(-1);
  }
  const full = () => !!sv?.open && sv.slots.length > 0 && sv.slots.every((k) => sv.fill[k]);
  function type(ch) {
    sv.fill[sv.cur] = ch;
    const at = sv.slots.indexOf(sv.cur), next = [...sv.slots.slice(at + 1), ...sv.slots.slice(0, at)].find((k) => !sv.fill[k]);
    sv.cur = next ?? sv.slots[Math.min(at + 1, sv.slots.length - 1)];
    LuckySound.cue('type'); draw();
  }
  function erase() {
    if (!sv?.open) return;
    if (!sv.fill[sv.cur]) sv.cur = sv.slots[Math.max(0, sv.slots.indexOf(sv.cur) - 1)];
    delete sv.fill[sv.cur]; draw();
  }
  function submit() {
    const kind = solveKind();
    if (!full() || !kind || kind !== sv.kind || sending || S.paused) return;
    const guess = [...maskOf(S.lucky)].map((c, k) => (c === '_' ? sv.fill[k] : c)).join(''), mine = sv;
    sending = true;
    ctx.act(kind, { guess }).then(() => { if (sv === mine && !mustSolve(S.lucky)) { sv = null; draw(); } }, (e) => nudge(e?.message || String(e), true)).finally(() => { sending = false; });
  }
  // a no, right where you're looking: the line above the buttons says why, and the board shakes its head
  let nudgeTimer = 0;
  function nudge(text, board = false) {
    const n = $('lkNudge'); if (!n) return;
    set(n, text); show(n, true); LuckySound.cue('no'); clearTimeout(nudgeTimer); nudgeTimer = setTimeout(() => show(n, false), 2400);
    const shake = board ? $('lkBoard') : n; shake.classList.remove('no'); void shake.offsetWidth; shake.classList.add('no');
  }
  // one press, one message: a second tap waits for the answer to the first
  const pending = new Set();
  function send(type, data = {}) {
    if (pending.has(type)) return Promise.resolve(null);
    pending.add(type);
    return ctx.act(type, data).catch((e) => { nudge(e?.message || String(e)); return null; }).finally(() => pending.delete(type));
  }

  // ---------- the keypad: calls a letter when one is due, types while solving, and always shows what has gone
  const calling = (L) => ctx.myTurn && S.phase === 'playing' && (L.stage === 'letter' || L.stage === 'vowel' || (L.stage === 'rapid' && !L.chance));
  const picking = (L) => S.phase === 'playing' && L.stage === 'bonus_pick' && L.bonus?.p === S.me?.id;
  const allowed = (L, ch) => (L.stage === 'rapid' ? true : VOW.includes(ch) === (L.stage === 'vowel'));
  const canType = (ch) => !S.lucky.called.includes(ch);   // a called letter can't be under a blank
  function press(ch) {
    const L = S.lucky, gone = L.called.includes(ch);
    if (sv?.open) return canType(ch) ? type(ch) : nudge(`${ch} has been called: it can't be in the blanks.`);
    if (picking(L)) return choose(ch);
    if (L.pick?.can && !VOW.includes(ch) && !gone) { LuckySound.cue('type'); return send('pick', { letter: ch, turn: S.turn, round: L.round, calls: L.called.length }); }
    if (!calling(L)) return nudge(!L.seats.includes(S.me?.id) ? 'You\'re watching this one.' : ctx.myTurn && L.stage === 'spin' ? 'Spin first, then call a letter.' : L.stage === 'wheel' ? 'Wait for the wheel to stop.' : 'It\'s not your turn yet.');
    if (gone) return nudge(`${ch} has been called.`);
    if (!allowed(L, ch)) return nudge(L.stage === 'vowel' ? 'Call a vowel: A, E, I, O or U.' : 'Call a consonant. Vowels are bought.');
    return send('letter', { letter: ch });
  }
  // the Bonus Round's own letters, each in a slot: three consonants, a vowel, and one of either after a Wild. A letter stays where
  // it is until you take it out, by its slot, its key or Backspace. `picks` is in the order they were tapped
  const slotCount = (L) => L.bonus.need.reduce((a, b) => a + b, 0);
  const slotKind = (L, at) => { const [nc, nv] = L.bonus.need; return at < nc ? '' : at < nc + nv ? 'vowel' : 'wild'; };
  const kindOf = (ch) => (VOW.includes(ch) ? 'vowel' : '');
  const inSlot = (at) => picks.find((p) => p.at === at);
  const picked = (L) => L.bonus && picks.length === slotCount(L);
  const pickText = () => picks.map((p) => p.ch).join('');
  /** where a letter would go: a free slot, or the place of the only other letter of its kind. -1: something has to come out first */
  function slotFor(L, ch) {
    for (let at = 0; at < slotCount(L); at++) if (!inSlot(at) && [kindOf(ch), 'wild'].includes(slotKind(L, at))) return at;
    const same = picks.filter((p) => kindOf(p.ch) === kindOf(ch));
    return same.length === 1 ? same[0].at : -1;
  }
  function addPick(L, ch) {
    const at = slotFor(L, ch);
    if (at < 0) return false;
    picks = [...picks.filter((p) => p.at !== at), { ch, at }];
    return true;
  }
  function unpick(out) {
    if (!out) return;
    picks = picks.filter((p) => p !== out);
    const L = S.lucky, wild = picks.find((p) => slotKind(L, p.at) === 'wild');   // (the Wild's slot takes anything, so it is the one to free)
    if (wild && slotKind(L, out.at) === kindOf(wild.ch)) wild.at = out.at;
    LuckySound.cue('type'); draw(); draft();
  }
  function choose(ch) {
    const L = S.lucky, mine = picks.find((p) => p.ch === ch);
    if (S.paused) return;
    if (L.called.includes(ch)) return nudge(`${ch} is up already.`);
    if (mine) return unpick(mine);
    if (!addPick(L, ch)) return nudge(`No room for another ${VOW.includes(ch) ? 'vowel' : 'consonant'}: take one out.`);
    LuckySound.cue('type'); draw(); draft();
  }
  // the server keeps them as you go: a reload brings them back, and they are what's played when the clock runs out
  let drafting = false, redraft = false;
  function draft() {
    if (drafting) { redraft = true; return; }
    drafting = true;
    ctx.act('draft', { letters: pickText() }).catch(() => {}).finally(() => { drafting = false; if (redraft) { redraft = false; if (S && picking(S.lucky)) draft(); } });
  }
  function toPick(L) {
    const [nc, nv, more] = L.bonus.need, got = (kind) => picks.filter((p) => slotKind(L, p.at) === kind).length, c = nc - got(''), v = nv - got('vowel');
    if (picked(L)) return 'Ready? Press Reveal.';
    if (!c && !v) return 'Choose any extra letter.';
    const words = [c && (c === 1 ? 'a consonant' : `${c} consonants`), v && 'a vowel'].filter(Boolean);
    return more && !got('wild') ? `${words.join(', ')}, +1 for Wild`.replace(/^a/, 'A') : `Choose ${words.join(' and ')}.`;   // (short enough for a small phone)
  }
  function paintPicks(L) {
    const box = $('lkPicks'), n = slotCount(L);
    if (box.children.length !== n) {   // (kept between draws, so a tap never lands on a slot that has just been replaced)
      box.innerHTML = '';
      for (let at = 0; at < n; at++) { const b = ctx.el('button'); b.onclick = () => { if (!S.paused) unpick(inSlot(at)); }; box.append(b); }
    }
    for (const [at, b] of [...box.children].entries()) {
      const kind = slotKind(L, at), ch = inSlot(at)?.ch || '';
      b.className = `lk-slot ${kind}${ch ? ' on' : ''}`; set(b, ch); b.disabled = !ch;
      b.ariaLabel = ch ? `Take out ${ch}` : `Empty: ${kind === 'wild' ? 'any letter' : kind || 'consonant'}`;
    }
  }
  function paintKeys() {
    const L = S.lucky, typing = !!sv?.open, call = calling(L), own = picking(L), mask = maskOf(L), inPicks = (ch) => picks.some((p) => p.ch === ch);
    for (const b of $('lkKeys').querySelectorAll('.lk-key')) {
      const ch = b.dataset.ch, gone = typing || L.stage === 'final' ? !canType(ch) : L.called.includes(ch), hit = gone && mask.includes(ch), guess = !typing && L.pick?.can && !gone && !VOW.includes(ch);
      const live = typing ? !gone : own ? !gone && (inPicks(ch) || slotFor(L, ch) >= 0) : guess || (call && !gone && allowed(L, ch)), on = (guess && ch === L.pick.mine) || (own && inPicks(ch));
      b.disabled = !live;
      for (const [c, v] of [['live', live], ['gone', gone], ['predict', !!guess], ['chosen', on]]) b.classList.toggle(c, !!v);
      if (guess || own) b.setAttribute('aria-pressed', String(!!on)); else b.removeAttribute('aria-pressed');
      b.ariaLabel = `${guess ? 'Predict ' : ''}${ch}${hit ? ', on the board' : gone ? ', called, not there' : ''}`;
    }
    $('lkKeys').classList.toggle('typing', typing); show($('lkBack'), typing || own);
  }
  function onKey(e) {
    const L = S?.lucky;
    if (L && winning() && ['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); ctx.showOver?.(); curtain(); return; }
    if (!L || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, dialog, .modal')) return;
    const btn = e.target.closest?.('button, a, summary'), ch = e.key.length === 1 ? e.key.toUpperCase() : '', letter = /^[A-Z]$/.test(ch);
    if (!$('lkSheet').hidden) {
      if (e.key === 'Escape') { LuckyMore.close(); e.preventDefault(); }
      return;
    }
    if (S.paused) return;
    if (e.repeat && e.key === 'Enter') { e.preventDefault(); return; }
    if (sv?.open) {
      if (letter) press(ch);
      else if (e.key === 'Backspace') erase();
      else if (e.key === 'Delete') { delete sv.fill[sv.cur]; draw(); }
      else if (e.key === 'Home' || e.key === 'End') { sv.cur = sv.slots.at(e.key === 'Home' ? 0 : -1); paintBoard(); }
      else if (e.key === 'Enter' && (!btn || btn.closest('#lkKeys, #lkBtns')) && btn?.id !== 'lkCancel') { if (full()) submit(); else nudge('Fill in every blank first.'); }
      else if (e.key === 'Escape') closeSolve();
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const at = sv.slots.indexOf(sv.cur) + (e.key === 'ArrowLeft' ? -1 : 1); if (sv.slots[at] != null) { sv.cur = sv.slots[at]; paintBoard(); } }
      else return;
      e.preventDefault(); return;
    }
    if (e.repeat || S.phase !== 'playing') return;
    // a press on a focused button belongs to that button
    if (e.code === 'Space' && !btn) { if (canBuzz(L)) buzz(); else if (canSpin()) { spinDir = 1; flick = 0; spin(0.5); } else return; e.preventDefault(); return; }
    if (picking(L)) {   // (a key or a slot that was just clicked still has the focus: Enter means Reveal there too)
      if (e.key === 'Backspace') { unpick(picks.at(-1)); e.preventDefault(); return; }
      if (e.key === 'Enter' && (!btn || btn.closest('#lkKeys, #lkPicks'))) { if (picked(L)) $('lkChoose').click(); else nudge(toPick(L)); e.preventDefault(); return; }
    }
    if (e.key === 'Enter' && !btn) { if (canBuzz(L)) buzz(); else if (solveKind(L)) openSolve(); else return; e.preventDefault(); return; }
    // S and B on your own turn, while no letter is being called
    if ((ch === 'S' || ch === 'B') && !btn && ctx.myTurn && L.stage === 'spin') { const b = $(ch === 'S' ? 'lkSolveBtn' : 'lkBuy'); if (!b.hidden && !b.disabled) b.click(); e.preventDefault(); return; }
    if (letter && (L.pick?.can || calling(L) || picking(L) || (ctx.myTurn && L.stage === 'spin'))) { e.preventDefault(); press(ch); }
  }

  // ---------- mount
  function reset() {
    drop(); clearTimeout(held); held = 0;
    rest = 0; anim = drag = coast = settle = null; seenSpin = 0; spinDir = 1; flick = 0; wedgeKey = ''; zone = null; landed = 0; lit = null; lastDraw = 0; lastPeg = null; dirty = true; alive3d = false; tense = false;
    boardKey = prevBoard = ''; tiles = []; flipping = 0; sv = null; picks = []; charge = null; clockStage = ''; podKey = ''; prevBank = prevTotal = null; seenEv = null; busyTill = 0; moneyAt = {}; tagKey = pipKey = sumKey = finKey = ''; wasMine = null;
    fx = null; fxLive = false; pending.clear(); sending = false;
  }
  function mount(main, side) {
    reset();
    const ic = A.svgOf, btn = (id, cls, icon, text, sub = '') => `<button id="${id}" class="lk-btn ${cls}" hidden>${icon ? ic(icon) : ''}<span>${text}</span>${sub}</button>`;
    main.innerHTML = `<div class="lucky" id="lkRoot">
      <div id="lkSet" class="lk-set" aria-hidden="true"></div>
      <header id="lkHead" class="lk-head">
        <span class="lk-badge">${A.badge()}</span>
        <div class="lk-round"><b id="lkRound"></b><small id="lkWhere"></small></div>
        <ol id="lkPips" class="lk-pips" aria-label="Tonight's rounds"></ol>
        <div class="lk-tools"><button id="lkFast" class="lk-tool" aria-pressed="false">${ic('fast')}<span>Faster</span></button>
          <button id="lkMore" class="lk-tool">${ic('brush')}<span>Style &amp; sound</span></button><button id="lkInfo" class="lk-tool">${ic('info')}<span>Rules</span></button></div>
      </header>
      <section id="lkStage" class="lk-stage" aria-label="Prize wheel">
        <div id="lkSvg" class="lk-flat" hidden></div><i id="lkMark" class="lk-mark"></i>
        <div id="lkMarquee" class="lk-marquee" hidden><small id="lkMqT"></small><strong id="lkPot"></strong><span id="lkProgress"></span></div>
        <div id="lkResult" class="lk-result" hidden></div><div id="lkFlick" class="lk-flick" hidden>Flick the wheel, or press Spin</div>
        <div id="lkTags" class="lk-tags"></div><div id="lkHost" class="lk-host" hidden></div></section>
      <div id="lkPods" class="lk-pods"></div>
      <div id="lkPlate" class="lk-plate"><small class="lk-cap">Category</small><b id="lkCat"></b><small id="lkHint" class="lk-hint"></small><span id="lkLeft" class="lk-left"></span></div>
      <div id="lkWall" class="lk-wall"><div id="lkBoard" class="lk-board" role="group"></div></div>
      <div class="lk-act"><div class="lk-say"><b id="lkWho"></b><span id="lkStatus" aria-live="polite"></span><small id="lkSecs"></small></div>
        <div id="lkClock" class="lk-clock off"><i></i></div><div id="lkNudge" class="lk-nudge" role="alert" hidden></div></div>
      <div id="lkDesk" class="lk-desk">
        <div id="lkBtns" class="lk-btns">
          <div id="lkCard" class="lk-card" hidden><b id="lkCardW"></b><span id="lkCardT"></span></div>
          <div id="lkPicks" class="lk-picks" hidden></div>
          ${btn('lkSpin', 'gold big', '', 'SPIN', '<small>hold for power</small>')}
          ${btn('lkBuzz', 'red big', 'buzz', 'BUZZ IN')}
          ${btn('lkBuy', '', 'vowel', 'Vowel', '<small></small>')}
          ${btn('lkSolveBtn', '', 'solve', 'Solve', '<small id="lkWorth"></small>')}
          ${btn('lkRiskGo', 'gold', 'cash', '')}${btn('lkRiskNo', '', '', 'Pass')}
          ${btn('lkTake', '', 'cash', '', '<small>the sure thing</small>')}${btn('lkFlip', 'gold', 'mystery', 'Open it', '<small></small>')}
          ${btn('lkLock', 'violet', 'lock', 'Lock it in', '<small id="lkLockN"></small>')}
          ${btn('lkCancel', '', '', 'Not yet')}${btn('lkSubmit', 'gold', '', '')}
          ${btn('lkChoose', 'gold', '', 'Reveal')}
        </div>
        <div id="lkKeys" class="lk-pad" role="group" aria-label="Letters"></div>
        <div id="lkSum" class="lk-over lk-sum" hidden></div><div id="lkVote" class="lk-over" hidden></div><div id="lkFinal" class="lk-over" hidden></div>
      </div>
      <canvas id="lkFx" class="lk-fx" aria-hidden="true"></canvas>
      <div id="lkWin" class="lk-win" hidden></div>
      <div id="lkCue" class="lk-cue" aria-hidden="true"></div>
      <div id="lkTip" class="lk-tip" role="status" hidden></div>
      <div id="lkSheet" class="lk-sheet" role="dialog" aria-label="Lucky Letters" hidden></div>
    </div>`;
    fxCanvas = $('lkFx');
    for (const [r, row] of ROWS.entries()) {
      const line = el('div', 'lk-row');
      for (const ch of row) { const b = el('button', 'lk-key' + (VOW.includes(ch) ? ' vowel' : ''), ch); b.dataset.ch = ch; b.disabled = true; b.onclick = () => press(ch); line.append(b); }
      if (r === 2) { const b = el('button', 'lk-back', '⌫'); b.id = 'lkBack'; b.hidden = true; b.ariaLabel = 'Delete a letter'; b.onclick = () => (sv?.open ? erase() : S && picking(S.lucky) && !S.paused && unpick(picks.at(-1))); line.append(b); }
      $('lkKeys').append(line);
    }
    // a tap on a letter that can't be called right now still gets an answer
    $('lkKeys').addEventListener('pointerdown', (e) => { const b = e.target.closest?.('.lk-key'); if (b?.disabled && S?.phase === 'playing' && !S.paused) press(b.dataset.ch); });
    const go = (id, fn) => { $(id).onclick = fn; };
    go('lkBuy', () => send('buy')); go('lkRiskGo', () => send('risk')); go('lkRiskNo', () => send('pass')); go('lkTake', () => send('take')); go('lkFlip', () => send('flip')); go('lkBuzz', buzz);
    go('lkSolveBtn', () => openSolve()); go('lkLock', () => openSolve()); go('lkCancel', closeSolve); go('lkSubmit', submit);
    go('lkChoose', () => send('choose', { letters: pickText() }));
    go('lkFast', () => send('fast', { on: !S.lucky.fast?.includes(S.me?.id) })); go('lkInfo', () => LuckyMore.open('guide')); go('lkMore', () => LuckyMore.open('look'));
    $('lkFast').title = 'Computer players and pauses go faster, once everyone at the table has this on'; $('lkMore').title = 'Wheel, stage, podium and sound'; $('lkInfo').title = 'What the wedges do and how tonight\'s rounds work';
    $('lkRoot').dataset.set = LuckyMore.look().stage;
    document.addEventListener('pointerdown', hideTip, true);
    LuckyMore.mount(side, $('lkSheet'), api); LuckyHost.mount($('lkRoot'), $('lkHost'));
    spinButton(); wheelByHand();
    keyHandler = onKey; addEventListener('keydown', keyHandler);
    watch = window.ResizeObserver ? new ResizeObserver(replace) : null;
    for (const id of ['lkRoot', 'lkStage', 'lkPods', 'lkWall']) watch?.observe($(id));
    raf = requestAnimationFrame(tick);
  }
  function unmount() {
    if (keyHandler) removeEventListener('keydown', keyHandler);
    keyHandler = null; document.removeEventListener('pointerdown', hideTip, true);
    cancelAnimationFrame(raf); cancelAnimationFrame(placing); watch?.disconnect();
    drop(); clearTimeout(held); held = 0; clearTimeout(nudgeTimer);
    LuckyHost.unmount(); LuckySound.stop(); LuckyMore.unmount();
    gfx?.dispose(); gfx = null; fx = null; fxCanvas = null; S = null;
  }
  // what the other files may ask of this one
  const api = {
    relook, state: () => S, ctx: () => ctx,
    style: (look) => { if (S?.lucky.seats.includes(S.me?.id) && S.phase === 'playing') ctx.act('style', look).catch(() => {}); },
    // the wheel turned for show: practice, or the spin that decided it
    turn(spin, secs, done) { if (anim || (S.phase === 'playing' && S.lucky.stage === 'wheel')) return false; const t = now(), from = angleAt(t); lit = null; anim = { still: !motion(), from, to: targetAngle(spin, from), start: t, dur: secs * 1000, push: PUSH, wedge: S.lucky.wedges[spin.wedge], index: spin.wedge, quiet: true, done }; dirty = true; return true; },
  };

  // ---------- render: the state comes in; if the wheel is still turning on this screen, what it leads to waits for it
  let held = 0;
  function render(s, c) {
    S = s; ctx = c;
    const L = S.lucky;
    if (anim && !anim.quiet && !anim.still && L.stage !== 'wheel' && L.stage !== 'bonus_spin' && L.spin?.id === seenSpin) {
      const left = anim.start + anim.dur - now();
      if (left > 30 && left < 1500) { clearTimeout(held); held = setTimeout(() => { held = 0; present(); }, left + 60); return; }
    }
    clearTimeout(held); held = 0; present();
  }
  function present() {
    if (!S) return;
    const L = S.lucky;
    wheelChanged(L); follow(L);
    const newPuzzle = keyOf(L) !== boardKey;
    if (S.phase === 'playing' && winning()) curtain();
    if (newPuzzle) { drop(); if (sv && sv.key !== keyOf(L)) sv = null; }
    if (!picking(L)) picks = []; else if (newPuzzle) for (const ch of L.bonus.draft || '') addPick(L, ch);
    clockFrom = now(); clockLeft = L.grand?.left ?? S.timeLeft ?? null;
    const ck = `${L.stage}:${S.turn}:${L.round}:${L.called.length}:${L.buzzer}`;
    if (ck !== clockStage || (clockLeft ?? 0) > clockMax) { clockStage = ck; clockMax = L.grand || L.stage === 'bonus' ? 30 : L.stage === 'letter' || L.stage === 'vowel' ? Math.max(L.clock || 0, clockLeft || 0) : clockLeft || 1; }
    if (keyOf(L) === boardKey) sync();
    if (mustSolve(L) && !sv?.open) { boardKey === keyOf(L) || paintBoard(); sv = { key: boardKey, kind: solveKind(L), fill: sv?.fill || {}, cur: null, open: true }; sync(); }
    contestants(L);
    draw();
    events(L);
    money(L);
    head(L); marquee(L); sum(L); vote(L); wagers(L); mood(L);
    LuckyMore.render(S, ctx);
    const mine = !!ctx.myTurn && S.phase === 'playing';
    if (mine && wasMine === false) { LuckySound.cue('yours'); const b = $('lkSpin'); b.classList.remove('lk-pulse'); void b.offsetWidth; b.classList.add('lk-pulse'); }
    wasMine = mine;
  }
  let wasMine = null;
  // what changes with a tap as well as with news from the server
  function draw() {
    if (!S) return 0;
    const n = paintBoard();
    paintKeys(); controls(S.lucky); lights(S.lucky);
    return n;
  }

  // ---------- the header: which round this is, what's special about it, and how far into the show we are
  let tagKey = '', pipKey = '';
  function head(L) {
    const over = S.phase !== 'playing', special = { grand: 'Grand Finale', wager: 'Final Wager', final: 'Final Wager', results: 'The results' }[L.stage];
    set($('lkRound'), special || (L.mode === 'classic' ? 'Lucky Letters' : L.part.name));
    set($('lkWhere'), over ? 'That was the show' : L.kind === 'bonus' ? 'For the winner' : special ? 'The last puzzle' : L.kind === 'tossup' ? 'Who goes first?' : `Puzzle ${Math.max(1, L.round)} of ${L.rounds}`);
    $('lkRound').parentElement.title = L.part.rule; $('lkRoot').dataset.kind = L.kind;
    const at = L.rundown?.at ?? 0, pk = JSON.stringify(L.rundown);
    if (pk !== pipKey) {
      pipKey = pk; const box = $('lkPips'); box.innerHTML = '';
      (L.rundown?.parts || []).forEach((p, i) => { const li = ctx.el('li', i < at ? 'done' : i === at ? 'at' : ''); const [name, rule] = LuckyMore.kind(p); li.title = `${i + 1}. ${name}`; li.append(ctx.el('i', '', name)); li.onclick = () => tip(li, `${name}: ${rule}`); box.append(li); });
    }
    const f = $('lkFast'), on = !!L.fast?.includes(S.me?.id); f.setAttribute('aria-pressed', String(on)); show(f, L.seats.includes(S.me?.id) && !over && Object.keys(L.cast || {}).length > 0);
    // what's in play, in words: tap one and it explains itself
    const tags = [], mask = maskOf(L), playing = !over && !special && L.stage !== 'solved' && L.stage !== 'vote', wheel = playing && L.kind !== 'tossup' && L.kind !== 'bonus' && L.kind !== 'race';
    const blanks = (mask.match(/_/g) || []).length, up = (mask.match(/[A-Z]/g) || []).length;
    if (wheel && L.kind === 'jackpot') tags.push(['pot', `Pot ${num(L.pot)}`, 'gold', 'Whoever solves this puzzle takes the pot. It grows with every spin.']);
    if (wheel && L.prize) tags.push(['gift', `${L.prize[2]}`, 'gold', `Solve this puzzle and you also win ${L.prize[2]}, worth ${num(L.prize[3])}.`]);
    if (wheel && L.kind === 'speed' && L.rate) tags.push(['fast', `${num(L.rate)} a consonant`, 'hot', 'No spinning: one letter a turn, and vowels are free.']);
    if (wheel && L.kind === 'mystery' && L.big !== false) tags.push(['mystery', `Mystery ${num(L.mystery[0])}`, 'violet', `Land on Mystery and call a right letter: take ${num(L.mystery[2])}, or open it for ${num(L.mystery[0])} or nothing.`]);
    if (wheel && L.solveMin > 1000) tags.push(['cash', `Solve pays ${num(L.solveMin)}+`, 'gold', `Solving pays at least ${num(L.solveMin)} in this round, however small your bank is.`]);
    if (wheel && L.stakes && L.stake > 1) tags.push(['boost', `Cash ×${L.stake}`, 'hot', `Every cash wedge on this wheel pays ×${L.stake} in this puzzle.`]);
    if (wheel && L.wedges.some((w) => w.value === 'jackpot') && L.kind !== 'speed') tags.push(['jackpot', `Jackpot ${num(L.jackpot)}`, '', `Land on Jackpot and call a right letter to win it. It grows by ${num(L.jackpotStep)} with every spin that misses it.`]);
    if (wheel && blanks && blanks * 2 >= blanks + up) tags.push(['mind', `Early solve +${num(L.nums?.mind ?? 500)}`, '', `Solve while at least half of the letters are still hidden (${blanks} of ${blanks + up} now) for a bonus of ${num(L.nums?.mind ?? 500)}.`]);
    if (wheel && L.streak?.n >= 2) tags.push(['flame', `${nameOf(L.streak.by)}: ${L.streak.n} in a row`, 'hot', 'Solving puzzle after puzzle pays more each time.']);
    if (L.teams) { const sums = {}; for (const id of L.seats) sums[L.teams[id]] = (sums[L.teams[id]] || 0) + (L.total[id] || 0); tags.push(['crowd', Object.entries(sums).map(([t, v]) => `${'ABC'[t]} ${num(v)}`).join(' · '), '', 'Team totals: partners sit across the table and their winnings count together.']); }
    const eyes = S.players.filter((p) => p.spectator && p.online !== false).length;
    if (eyes) tags.push(['mind', `${eyes} watching`, 'dim', 'People watching from the audience.']);
    const key = JSON.stringify(tags);
    if (key === tagKey) return;
    tagKey = key; const box = $('lkTags'); box.innerHTML = '';
    for (const [icon, text, cls, why] of tags) { const b = ctx.el('button', 'lk-tag ' + cls); b.append(A.icon(icon), ctx.el('span', '', text)); b.title = why; b.onclick = () => tip(b, why); box.append(b); }
  }
  // a line of explanation next to the thing you tapped
  let tipTimer = 0;
  function tip(node, text) {
    const t = $('lkTip'), root = $('lkRoot').getBoundingClientRect(), r = node.getBoundingClientRect();
    set(t, text); show(t, true); clearTimeout(tipTimer); tipTimer = setTimeout(() => show(t, false), 6000);
    const w = Math.min(300, root.width - 16); t.style.width = `${w}px`; t.style.left = `${Math.max(8, Math.min(root.width - w - 8, r.left - root.left + r.width / 2 - w / 2))}px`;
    const below = r.bottom - root.top + 8, h = t.offsetHeight; t.style.top = `${below + h < root.height ? below : Math.max(4, r.top - root.top - h - 8)}px`;
  }
  const hideTip = (e) => { const t = $('lkTip'); if (t && !t.hidden && !t.contains(e?.target)) show(t, false); };

  // the plate over the board: the category, a hint what it means, and how much is still hidden (which anyone can count)
  function plate(L) {
    const mask = maskOf(L), blanks = (mask.match(/_/g) || []).length, vote = L.stage === 'vote';
    set($('lkCat'), vote ? 'You choose' : L.final ? L.final.category : L.category); set($('lkHint'), vote ? '' : L.hint && !L.final ? L.hint : '');
    const left = $('lkLeft'), editing = !!sv?.open, filled = editing ? Object.keys(sv.fill).length : 0;
    left.classList.toggle('vowels', !editing && !!(blanks && L.vowelsOnly));
    left.classList.toggle('writing', editing);
    if (editing) {
      left.style.setProperty('--filled', `${100 * filled / Math.max(1, blanks)}%`);
      set(left, filled === blanks ? 'Ready to send' : `${filled} of ${blanks} filled`);
    } else set(left, blanks ? (L.vowelsOnly ? 'Only vowels left' : `${blanks} letter${blanks === 1 ? '' : 's'} to find`) : '');
  }

  // ---------- the controls: one line that says who does what now, and only the buttons that do something
  function controls(L) {
    plate(L);
    const me = S.me?.id, mine = ctx.myTurn, st = L.stage, on = S.phase === 'playing', seat = L.seats.includes(me), typing = !!sv?.open, kind = solveKind(L), who = nameOf(S.turn);
    const spinNow = on && mine && spinStage(L) && !typing, bank = L.bank[me] ?? 0, champ = L.bonus?.p, vowels = [...VOW].some((v) => !L.called.includes(v)), w = L.spin && L.wedge != null && L.wedge !== 'bought' ? L.wedges[L.spin.wedge] : null;
    const locked = (L.speed?.locked ?? []).includes(me), last = L.last;
    const canBuy = !!L.buy && bank >= L.buy && vowels;
    let name = '', say = '';
    if (!on) say = last?.answer ? 'What a show!' : '';
    else if (S.paused) say = 'Paused.';
    else if (typing) {
      name = L.buzzer === me ? 'You buzzed in' : kind === 'lock' ? 'Lock it in' : kind === 'along' ? 'Play along' : 'Solve it';
      say = full() ? 'Tap a letter to edit.' : kind === 'lock' ? 'No penalty for a miss.' : kind === 'grand' || kind === 'final' ? 'You get one guess.' : kind === 'along' ? 'Fill in your answer.' : 'Fill in the blanks.';
    } else if (st === 'vote') say = 'Vote for the next category.';
    else if (L.author && st === 'speed') say = 'You wrote this puzzle. Let the others buzz in.';
    else if (L.author && mine && (st === 'spin' || (st === 'rapid' && L.chance))) {
      say = st === 'spin' && L.consLeft ? 'You wrote this puzzle. Spin and call letters.' : 'You wrote this puzzle. Pass to the next player.';
    } else if (st === 'speed') { name = L.buzzer ? nameOf(L.buzzer) : ''; say = L.buzzer ? 'buzzed in…' : locked ? 'You had your guess. The others are still in it.' : seat ? 'Know it? Buzz in!' : 'Who gets there first?'; }
    else if (st === 'wheel') { name = mine ? 'Your spin' : who; say = mine ? 'Round and round it goes…' : 'spins…'; }
    else if (st === 'solved') { name = last?.pid ? nameOf(last.pid) : ''; say = last?.pid ? 'solved it!' : 'Nobody got it.'; }
    else if (st === 'results') say = L.bonus?.team ? `${nameOf(champ)} plays the Bonus Round for the winning team.` : L.bonus ? `${nameOf(champ)} wins the show, and goes on to the Bonus Round.` : 'The answers are in.';
    else if (st === 'wager') say = !seat ? 'The players are placing their wagers.' : L.final.mine != null ? 'Your wager is in.' : 'Place your wager.';
    else if (st === 'grand') say = L.grand.mine ? `Your answer is in: ${L.grand.mine[0]}` : 'Final answers…';
    else if (st === 'final') say = L.final.guessed.includes(me) ? 'Your guess is in.' : 'One guess at the final puzzle.';
    else if (champ && st.startsWith('bonus')) {
      name = champ === me ? 'Bonus Round' : nameOf(champ);
      say = champ === me ? { bonus_spin: 'Spin for your prize.', bonus_pick: toPick(L), bonus: 'As many guesses as you like!' }[st]
        : { bonus_spin: 'spins for the prize…', bonus_pick: 'chooses the letters…', bonus: L.bonus.along.includes(me) ? 'is thinking. Your own answer is in.' : 'is thinking…' }[st];
    } else if (mine) {
      name = 'Your turn';
      say = st === 'letter' ? 'Call a consonant.' : st === 'vowel' ? 'Call a vowel.' : st === 'mystery' ? 'Take the money, or open it?' : st === 'risk' ? `Pay ${num(L.risk)} for one more spin?`
        : st === 'rapid' ? (L.chance ? 'Solve it now, or pass.' : 'Call any letter.') : L.consLeft === false ? (canBuy ? 'Buy a vowel or solve.' : 'Solve or pass.') : L.hits === 2 ? `One more right letter earns +${num(L.nums?.hot ?? 250)}.` : canBuy ? 'Spin, buy a vowel or solve.' : 'Spin the wheel, or solve.';
    } else {
      name = who;
      say = L.attempt === S.turn ? 'is solving…' : st === 'letter' ? 'calls a consonant…' : st === 'vowel' ? 'calls a vowel…' : st === 'mystery' ? 'has to choose…' : st === 'risk' ? 'may pay to spin again…' : st === 'rapid' ? (L.chance ? 'may solve now…' : 'calls a letter…') : 'is up.';
    }
    set($('lkWho'), name); set($('lkStatus'), say); $('lkWho').style.setProperty('--pc', colorOf(L.buzzer || champ || S.turn || me)); $('lkRoot').classList.toggle('mine', !!(on && (mine || typing || canBuzz(L))));

    const spinB = $('lkSpin'); show(spinB, spinNow); spinB.disabled = L.consLeft === false && st === 'spin';
    show($('lkBuzz'), canBuzz(L));
    const buy = $('lkBuy'); show(buy, spinNow && st === 'spin' && !!L.buy); buy.disabled = !canBuy;
    set(buy.querySelector('small'), vowels ? `costs ${num(L.buy)}` : 'none left'); buy.title = !vowels ? 'Every vowel has been called.' : bank < (L.buy ?? 0) ? `A vowel costs ${num(L.buy)} from this round's money.` : `Buy a vowel for ${num(L.buy)} from this round's money`;
    const solveB = $('lkSolveBtn'); show(solveB, !typing && !!kind && kind !== 'lock'); set($('lkWorth'), kind === 'solve' && mine && L.worth ? `wins ${num(L.worth)}` : ''); solveB.classList.toggle('gold', !!kind && !spinNow);
    set(solveB.querySelector('span'), kind === 'along' ? 'Play along' : 'Solve');
    const risk = on && mine && st === 'risk', pass = risk || (on && mine && !typing && ((st === 'rapid' && L.chance) || (st === 'spin' && L.consLeft === false && (L.author || !canBuy))));
    show($('lkRiskGo'), risk); set($('lkRiskGo').lastElementChild, `Pay ${num(L.risk)}, spin again`); show($('lkRiskNo'), pass);
    const [win, lose, safe] = L.mystery || [], open = on && mine && st === 'mystery';
    show($('lkTake'), open); show($('lkFlip'), open); set($('lkTake').querySelector('span:not(.lk-icon)'), `Take ${num(safe)}`); set($('lkFlip').lastElementChild, `+${num(win)}, or ${lose == null ? 'lose your bank' : `−${num(lose)}`}`);
    show($('lkLock'), !typing && kind === 'lock'); set($('lkLockN'), `know it? +${num(L.locks?.bonus)}`); $('lkLock').title = `Fill in the answer now, while you wait. Win ${num(L.locks?.bonus)} if you're right and someone else solves it.`;
    show($('lkCancel'), typing && !mustSolve(L)); show($('lkSubmit'), typing); $('lkSubmit').disabled = !full();
    const todo = typing ? sv.slots.length - Object.keys(sv.fill).length : 0;
    set($('lkSubmit').lastElementChild, todo ? `${todo} letter${todo === 1 ? '' : 's'} to go` : kind === 'lock' ? `Lock it in: +${num(L.locks?.bonus)}` : 'That\'s my answer');
    // your own letters in the Bonus Round
    const own = picking(L); show($('lkPicks'), own); show($('lkChoose'), own); $('lkChoose').disabled = !picked(L);
    if (own) paintPicks(L);
    // when there is nothing to press, the row says what the wheel gave or what you can do meanwhile
    const lockMine = L.locks?.mine, predict = !typing && L.pick?.can;
    const rides = on && mine && st === 'wheel', prizes = rides && champ ? L.wedges.map((x) => x.value).filter((v) => typeof v === 'number') : [];
    const card = rides ? (prizes.length ? [num(Math.max(...prizes)), `is the top prize. The smallest is ${num(Math.min(...prizes))}.`, 'pick'] : bank ? [num(bank), 'in your bank rides on this spin.', 'pick'] : ['0', 'in your bank: nothing to lose yet.', 'pick'])
      : !on || typing || spinNow || own || canBuzz(L) || open || risk || pass || (kind && kind !== 'lock') ? null
      : (st === 'letter' || st === 'vowel') && mine ? [A.wordOf(w || { value: 'vowel', label: '' }), deal(L, w), w]
      : predict ? [L.pick.mine || '?', L.pick.mine ? `Your pick: +${L.pick.points} if ${who} calls it right. Tap to change.` : `Predict ${who}'s next letter: +${L.pick.points}`, 'pick']
      : lockMine && st !== 'solved' ? ['lock', `Your answer is in: ${lockMine.guess}. +${num(lockMine.bonus)} if it's right.${L.locks.rush ? ' The others hurry up now.' : ''}`, 'lock']
      : (st === 'letter' || st === 'mystery') && w ? [A.wordOf(w), seat ? `${who}'s spin. ${L.pick && L.pick.won >= L.pick.cap ? 'No predictions left in this puzzle.' : 'Wait for your turn.'}` : deal(L, w), w] : st === 'rapid' && L.rate ? [num(L.rate), 'for each consonant. Vowels are free.', 'pick'] : null;
    show($('lkCard'), !!card);
    if (card) {
      const [head_, text, wedge] = card, box = $('lkCardW'), col = typeof wedge === 'object' && wedge ? A.colorOf(wedge, L.spin?.wedge ?? 0, LuckyMore.wheel()) : wedge === 'lock' ? '#5b37c9' : '#17466f';
      if (head_ === 'lock') { if (box.dataset.k !== 'lock') { box.innerHTML = A.svgOf('lock'); box.dataset.k = 'lock'; } } else { if (box.dataset.k) { box.innerHTML = ''; box.dataset.k = ''; } set(box, head_); }
      box.style.background = col; box.style.color = A.inkOf(col); set($('lkCardT'), text);
    }
    $('lkDesk').classList.toggle('idle', !!card && !mine);
    const can = canSpin(); $('lkStage').classList.toggle('can-spin', can); show($('lkFlick'), can && LuckyMore.counts().flicks < 2 && st === 'spin');
    // the wedge it stopped on stays named on the wheel while it matters
    if (!anim) { const keep = on && w && ['letter', 'vowel', 'mystery'].includes(st); show($('lkResult'), !!keep && $('lkMarquee').hidden); if (keep) { set($('lkResult'), A.wordOf(w)); $('lkResult').classList.remove('live'); lit = L.spin.wedge; } keepLit = !!keep; dirty = true; }
  }
  // what the wedge is worth, in a few words
  function deal(L, w) {
    const each = `${num(L.value)} for each one on the board`;
    return L.wedge === 'bought' ? 'Choose the vowel you bought.' : ({ jackpot: `${each}, plus the jackpot of ${num(L.jackpot)}!`, free: `${each}. Then spin again, right or wrong`, mystery: `Get it right, then take ${num(L.mystery[2])} or open it`, trip: `${each}, and a vacation card`,
      boost: `${num(L.value)} a letter, and 750 more in the pot`, vowel: `${num(L.value)} for each one` })[w?.value] || each;
  }

  // ---------- the contestants. Round money big and lit, the total below it, what they hold in words when you tap
  let podKey = '', prevBank = null, prevTotal = null, moneyAt = {};
  const pod = (id) => $('lkPods')?.querySelector(`[data-id="${CSS.escape(String(id))}"]`);
  const faces = new Map();
  function face(p, mood) {
    if (p.icon && !p.icon.startsWith('f:')) return `<span class="lk-emoji">${p.icon}</span>`;
    const key = p.icon || plain(p.name), k = `${key}|${mood}`;
    if (!faces.has(k)) faces.set(k, faceSVG({ ...avatarFace(key), expression: mood }));
    return faces.get(k);
  }
  function setFace(d, mood) { const p = ctx.player(d.dataset.id), f = d.querySelector('.lk-face'), k = `${p?.icon || p?.name}|${mood}`; if (p && f.dataset.k !== k) { f.dataset.k = k; f.firstElementChild.innerHTML = face(p, mood); } }
  // a feeling that passes: happy, sad or shocked
  function react(id, feeling, ms = 1700) {
    const d = pod(id); if (!d) return;
    for (const c of ['happy', 'sad', 'shock']) d.classList.toggle(c, c === feeling);
    setFace(d, feeling === 'happy' ? 'smile' : feeling === 'shock' ? 'surprised' : 'neutral');
    clearTimeout(d._calm); d._calm = setTimeout(() => { if (d.isConnected && S) { d.classList.remove('happy', 'sad', 'shock'); setFace(d, 'smile'); } }, ms);
  }
  function bubble(id, text, ms = 2100) {
    const d = pod(id); if (!d || !text) return;
    const b = d.querySelector('.lk-bubble'); set(b, text); b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('in'), ms);
  }
  function contestants(L) {
    const box = $('lkPods'), seats = L.seats.filter((id) => ctx.player(id)), key = seats.join();
    if (key !== podKey) {
      podKey = key; box.innerHTML = ''; box.style.setProperty('--n', seats.length); box.classList.toggle('many', seats.length > 4); prevBank = prevTotal = null;
      for (const id of seats) {
        const d = ctx.el('button', 'lk-pod'); d.dataset.id = id;
        const f = ctx.el('span', 'lk-face'); f.append(ctx.el('span'));
        const desk = ctx.el('span', 'lk-lectern'); desk.append(ctx.el('span', 'lk-pn'), ctx.el('b', 'lk-pb', '0'), ctx.el('small', 'lk-pt'));
        d.append(f, desk, ctx.el('span', 'lk-tokens'), ctx.el('span', 'lk-state'), ctx.el('span', 'lk-bubble')); d.onclick = () => tip(d, about(id)); box.append(d); setFace(d, 'smile');
      }
      replace();
    }
    const best = Math.max(...seats.map((id) => L.total[id] ?? 0));
    for (const d of box.children) {
      const id = d.dataset.id, p = ctx.player(id), look = L.styles?.[id], sealed = L.grand?.in.includes(id) || (L.stage === 'wager' ? L.final?.wagered : L.final?.guessed)?.includes(id), acting = L.buzzer ? L.buzzer === id : L.bonus && S.phase === 'playing' && L.stage !== 'results' ? L.bonus.p === id : S.turn === id;
      d.style.setProperty('--pc', p.color); d.dataset.podium = look?.podium || 'classic'; const ring = look?.ring || 'none'; if (d.dataset.ring !== ring) { d.dataset.ring = ring; d.querySelector('.lk-ringd')?.remove(); d.querySelector('.lk-face').append(LuckyMore.ring(ring)); }
      for (const [c, v] of [['now', acting && S.phase === 'playing'], ['hot', id === S.turn && L.hits >= 3], ['sealed', sealed], ['out', p.eliminated], ['me', id === S.me?.id], ['solving', L.attempt === id], ['away', p.online === false || p.away]]) d.classList.toggle(c, !!v);
      set(d.querySelector('.lk-pn'), `${L.teams ? 'ABC'[L.teams[id]] + ' · ' : ''}${plain(p.name)}${id === S.me?.id && (L.seats.length < 5 || innerWidth > 1000) ? ' (you)' : ''}`);   // (a narrow podium has room for the name only; its glow says it's yours)
      d.querySelector('.lk-pn').classList.toggle('lead', best > 0 && (L.total[id] ?? 0) === best);
      set(d.querySelector('.lk-state'), p.eliminated ? 'Left' : p.standin ? 'Autopilot' : p.away || p.online === false ? 'Away' : sealed ? (L.stage === 'wager' ? 'Wager in' : 'Answer in') : L.speed?.locked?.includes(id) ? 'Had a guess' : '');
      const hold = [L.locks?.in?.includes(id) && 'lock', L.tickets?.includes(id) && 'free', L.wilds?.includes(id) && 'wild', L.trips?.[id] && 'trip', L.streak?.by === id && L.streak.n >= 2 && 'flame'].filter(Boolean), tk = d.querySelector('.lk-tokens');
      if (tk.dataset.k !== hold.join()) { const had = (tk.dataset.k || '').split(','); tk.dataset.k = hold.join(); tk.innerHTML = ''; for (const h of hold) tk.append(A.icon(h, had.includes(h) ? '' : 'new')); }
      d.ariaLabel = `${plain(p.name)}: ${num(L.bank[id])} this round, ${num(L.total[id])} in all`;
    }
  }
  function about(id) {
    const L = S.lucky, c = L.cast?.[id], out = [`${nameOf(id)}: ${num(L.bank[id])} this round (only a solve keeps it), ${num(L.total[id])} won so far.`];
    if (c) out.push(`${c[0]}, ${c[1]} computer player.`);
    if (L.tickets?.includes(id)) out.push('Holds a Free Spin: it saves one lost turn.');
    if (L.wilds?.includes(id)) out.push('Landed on Wild: one more letter in the Bonus Round.');
    if (L.trips?.[id]) out.push(`Holds a vacation card (${L.trips[id][1]}, ${num(L.trips[id][3])}): solving wins it.`);
    if (L.locks?.in?.includes(id)) out.push('Has locked in an answer for this puzzle.');
    return out.join(' ');
  }
  // the numbers follow the money: what was won lands on the podium first, then it counts up
  function money(L) {
    const t = now(), over = S.phase !== 'playing';
    for (const d of $('lkPods').children) {
      const id = d.dataset.id, bank = L.bank[id] ?? 0, total = L.total[id] ?? 0, b0 = prevBank?.[id], t0 = prevTotal?.[id], wait = Math.max(0, (moneyAt[id] || 0) - t), pb = d.querySelector('.lk-pb'), pt = d.querySelector('.lk-pt');
      // a new puzzle empties the banks: a plain reset, not a countdown that looks like a Bust
      if (b0 == null || `${L.round}${L.kind}` !== prevBank.round) count(pb, bank, bank); else if (b0 !== bank) { count(pb, b0, bank, 650, wait); flash(pb, bank < b0 ? 'loss' : 'gain', wait); }
      if (t0 == null) { pt.innerHTML = ''; pt.append('Total ', ctx.el('span', '', num(total))); } else if (t0 !== total) { count(pt.lastElementChild, t0, total, 950, wait); flash(pt, total > t0 ? 'gain' : 'loss', wait); }
      d.classList.toggle('empty', !bank); d.classList.toggle('winner', over && winners(L).includes(id));
    }
    prevBank = { ...L.bank, round: `${L.round}${L.kind}` }; prevTotal = { ...L.total }; moneyAt = {};
  }
  // a number that runs to its new value; a later change takes over from an earlier one, and it always ends on the truth
  function count(node, from, to, ms = 0, wait = 0) {
    const id = (node._n = (node._n || 0) + 1);
    if (!motion() || from === to) { set(node, num(to)); return; }
    const t0 = now() + wait, step = () => { if (node._n !== id || !node.isConnected) return; const k = Math.min(1, Math.max(0, now() - t0) / ms); set(node, num(Math.round(from + (to - from) * (1 - (1 - k) ** 3)))); if (k < 1) requestAnimationFrame(step); };
    step(); setTimeout(() => { if (node._n === id) { node._n++; set(node, num(to)); } }, wait + ms + 80);
  }
  function flash(d, cls, wait = 0) { setTimeout(() => { if (!d.isConnected) return; d.classList.remove('gain', 'loss'); void d.offsetWidth; d.classList.add(cls); setTimeout(() => d.classList.remove(cls), 1100); }, wait); }
  // money on its way: from where it was won to who won it
  function pay(id, text, from, kind = 'gold', wait = 0) {
    const to = pod(id)?.querySelector(kind === 'total' ? '.lk-pt' : '.lk-pb'); moneyAt[id] = Math.max(moneyAt[id] || 0, now() + wait + (motion() ? 620 : 0));
    if (!to || !from || !motion()) return;
    later(wait, () => {
      const root = $('lkRoot').getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), c = ctx.el('span', `lk-coin ${kind}`, text); $('lkRoot').append(c);
      const x0 = a.left + a.width / 2 - root.left, y0 = a.top + a.height / 2 - root.top, x1 = b.left + b.width / 2 - root.left, y1 = b.top + b.height / 2 - root.top;
      const fly = c.animate?.([{ transform: `translate(${x0}px, ${y0}px) translate(-50%, -50%) scale(.6)`, opacity: 0 }, { transform: `translate(${x0}px, ${y0 - 14}px) translate(-50%, -50%) scale(1.15)`, opacity: 1, offset: 0.25 }, { transform: `translate(${x1}px, ${y1}px) translate(-50%, -50%) scale(.7)`, opacity: 0.9 }], { duration: 640, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }); if (fly) fly.onfinish = () => c.remove(); else c.remove();
      setTimeout(() => c.remove(), 900);
    });
  }
  // a big word for the big moments: short, and never in the way of a button
  function cue(text, kind = 'gold', ms = 1300, sub = '') {
    const box = $('lkCue'); box.innerHTML = '';
    const c = ctx.el('div', `lk-word ${kind}${motion() ? '' : ' still'}`, text); if (sub) c.append(ctx.el('small', '', sub)); box.append(c);
    clearTimeout(box._t); box._t = setTimeout(() => { if (c.parentNode === box) c.remove(); }, ms);
  }

  // ---------- what just happened. Each event plays once, in order, on top of a screen that is already up to date
  let seenEv = null, busyTill = 0;
  const GAP = { letter: 700, solve: 500, bust: 500, round: 500, show: 300, buzz: 350, wrong: 500, mystery: 450, saved: 500, miss: 350, hot: 500 };
  function events(L) {
    const all = L.events || [], top = all.at(-1)?.id ?? 0;
    if (seenEv == null || top < seenEv) seenEv = all.length <= 2 && L.round <= 1 && S.phase === 'playing' ? 0 : seenEv == null ? top : 0;   // a page that opens mid-show doesn't replay it
    const fresh = all.filter((e) => e.id > seenEv); seenEv = top;
    if (ctx.readOnly || !fresh.length) return;
    let at = 0;
    for (const e of fresh.slice(-6)) {
      const wait = Math.min(at, 1800), go = () => play(e, L);
      if (wait) { if (e.n && e.p) moneyAt[e.p] = now() + wait + 620; later(wait, go); } else go();
      at += motion() ? GAP[e.k] ?? 120 : 0;
    }
  }
  const HOW = { jackpot: 'JACKPOT!', trip: 'A VACATION!', pot: 'THE POT GROWS!' };
  function play(e, L) {
    const me = S.me?.id, p = e.p, board = $('lkBoard'), wheel = $('lkMark'), quick = !!L.fast?.includes(me) || L.pace === 'quick';
    LuckyHost.event(e, { L, S, me, quick, name: nameOf, bubble, player: ctx.player, signOff: ending(L) });
    switch (e.k) {
      case 'show': LuckySound.cue('theme'); gfx?.cue('open'); if (!/[A-Z]/.test(L.board || '')) LuckyHost.title(quick); break;   // (a phone that took long to load goes straight to the board)
      case 'vote': LuckySound.cue('card'); break;
      case 'round': LuckySound.cue('card'); gfx?.cue('pulse'); if (L.mode === 'show' || L.round > 0) LuckyHost.card({ kind: e.kind, name: L.part.name, rule: L.part.rule, n: e.n, of: L.rounds, category: L.category, mode: L.mode, prize: L.prize }, quick); break;
      case 'buzz': LuckySound.cue('buzz'); react(p, 'shock', 900); cue(p === me ? 'YOU\'RE IN!' : `${nameOf(p)} IS IN!`, 'red', 900); break;
      case 'late': LuckySound.cue('miss'); react(p, 'sad'); cue('TOO LATE', 'dim', 1000); break;
      case 'nobody': LuckySound.cue('nobody'); LuckySound.crowd('aww'); break;
      case 'spin': if (p !== me) LuckySound.cue('spin'); break;
      case 'bust': LuckySound.crowd('aww'); react(p, 'shock', 2200); cue('BANKRUPT', 'bad', 1500, e.n ? `−${num(e.n)}${e.trip ? ' and the vacation card' : ''}` : e.trip ? 'The vacation card is gone' : 'Nothing in the bank to lose'); if (e.n) sparks(pod(p), 16, ['#ff4d6d', '#8a1530', '#3a0d1c'], 60); if (p === me) ctx.buzz?.(120); break;
      case 'skip': react(p, 'sad'); cue('SKIP', 'dim', 900, `${nameOf(p)} loses the turn`); break;
      case 'ticket': LuckySound.cue('ticket'); react(p, 'happy'); if (e.n) pay(p, `+${num(e.n)}`, wheel); cue('FREE SPIN', 'good', 1200, e.n ? `A second ticket: +${num(e.n)}. Call a letter` : 'Call a letter, then spin again'); break;
      case 'saved': LuckySound.cue('ticket'); react(p, 'happy'); cue('SAVED!', 'good', 1200, 'The Free Spin ticket keeps the turn'); break;
      case 'risk': LuckySound.cue('coin'); break;
      case 'letter': letterCue(e, board, wheel, me); break;
      case 'miss': LuckySound.cue('miss'); react(p, 'sad'); cue(e.again ? `${e.ch} WAS CALLED` : `NO ${e.ch}`, 'dim', 850); break;
      case 'vowel': LuckySound.cue('buy'); pay(p, `−${num(e.n)}`, pod(p), 'red'); break;
      case 'mystery': if (e.step === 'take') { LuckySound.cue('coin'); pay(p, `+${num(e.n)}`, wheel); react(p, 'happy'); break; }
        LuckySound.cue(e.step === 'win' ? 'jackpot' : 'bust'); LuckySound.crowd(e.step === 'win' ? 'cheer' : 'aww'); react(p, e.step === 'win' ? 'happy' : 'shock', 2200); gfx?.cue(e.step === 'win' ? 'jackpot' : 'bust');
        cue(e.step === 'win' ? `+${num(e.n)}` : e.n ? `−${num(e.n)}` : 'NOTHING', e.step === 'win' ? 'gold' : 'bad', 1500, e.step === 'win' ? 'The mystery pays!' : 'The mystery bites'); if (e.step === 'win') { pay(p, `+${num(e.n)}`, wheel); sparks(wheel, 36, GOLD); } break;
      case 'hot': LuckySound.cue('hot'); cue('ON FIRE', 'gold', 1100, `Three right letters: +${num(e.n)}`); pay(p, `+${num(e.n)}`, board, 'total'); break;
      case 'pick': if (p === me) { LuckySound.cue('coin'); cue('GOOD CALL', 'good', 1000, `Your prediction: +${num(e.n)}`); } pay(p, `+${num(e.n)}`, board, 'total'); react(p, 'happy'); break;
      case 'attempt': LuckySound.cue('attempt'); break;
      case 'wrong': LuckySound.cue('wrong'); LuckySound.crowd('aww'); react(p, 'sad', 2200); gfx?.cue('miss'); bubble(p, `“${e.guess}”`, 2600); cue('NOT THIS TIME', 'dim', 1100); if (p === me && L.stage === 'bonus') { if (sv) sv.cur = sv.slots[0]; board.classList.remove('no'); void board.offsetWidth; board.classList.add('no'); draw(); } break;
      case 'solve': solved(e, L, me); break;
      case 'lock': LuckySound.cue('lock'); break;
      case 'time': LuckySound.cue('miss'); react(p, 'sad'); cue('TIME!', 'dim', 900); break;
      case 'final': LuckySound.cue('card'); break;
      case 'grand': LuckySound.cue('solve'); LuckySound.crowd('cheer'); gfx?.cue('solve'); for (const [id, won] of e.rows) if (won > 0) { react(id, 'happy', 3000); pay(id, `+${num(won)}`, board, 'total'); } if (e.rows.some(([id, won]) => id === me && won > 0)) ctx.confetti?.(); break;
      case 'results': LuckySound.cue('win'); LuckySound.crowd('cheer'); gfx?.cue('solve'); react(p, 'happy', 4000); sparks(pod(p), 50, GOLD, 240); break;
      case 'bonus': if (e.step === 'prize') { sparks(wheel, 50, GOLD, 240); LuckySound.cue('jackpot'); } else if (e.step === 'letters') { LuckySound.cue('attempt'); cue([...e.ch].join(' '), e.n ? 'good' : 'dim', 1500, e.n ? `${e.n} more letter${e.n === 1 ? '' : 's'} on the board` : 'None of them are there'); }
        else { LuckySound.cue(e.step === 'won' ? 'win' : 'nobody'); LuckySound.crowd(e.step === 'won' ? 'cheer' : 'aww'); react(p, e.step === 'won' ? 'happy' : 'sad', 4000); if (e.step === 'won') { gfx?.cue('solve'); ctx.confetti?.(); pay(p, `+${num(e.n)}`, board, 'total'); } } break;
      case 'over': later(ending(L)[0], () => crown([e.p].flat().filter(Boolean), L)); break;
    }
  }
  // “two T's at 700”: said on the board, then paid to the podium once the tiles have turned
  function letterCue(e, board, wheel, me) {
    const wait = motion() ? Math.max(0, Math.min(1100, flipping - now() - 250)) : 0, big = Object.keys(HOW).find((k) => e[k]);
    react(e.p, 'happy'); LuckySound.crowd(e.n >= 3 || big || e.gain >= 2000 ? 'cheer' : 'clap', e.n); if (e.p === me) ctx.buzz?.(Array.from({ length: Math.min(6, e.n || 1) }, () => [14, 110]).flat().slice(0, -1)); gfx?.cue('hit');
    if (e.gain) {
      const sum = e.each && e.n > 1 ? `${num(e.each)} × ${e.n}` : ''; pay(e.p, `+${num(e.gain)}`, board, 'gold', wait);
      cue(big ? HOW[big] : `+${num(e.gain)}`, big ? 'gold' : 'good', big ? 1500 : 1050, big === 'jackpot' ? `+${num(e.gain)}` : big === 'trip' ? 'Solve the puzzle to win it' : big === 'pot' ? `+${num(e.pot)}` : sum || (e.how === 'wild' ? 'A free letter' : ''));
    } else if (e.how === 'peek') cue(`${e.ch} × ${e.n}`, 'cool', 950, 'A free look'); else cue(`${e.n} × ${e.ch}`, 'good', 850);
    if (e.n >= 3 || e.gain >= 2000) later(wait, () => {   // a call that pays: the board says so as well
      const w = $('lkWall'); w.classList.remove('surge'); void w.offsetWidth; w.classList.add('surge'); setTimeout(() => w.classList.remove('surge'), 1100);
      sparks(board, Math.min(60, 16 + Math.round((e.gain || 0) / 90)), GOLD, 200);
    });
    if (big === 'jackpot') { LuckySound.cue('jackpot'); gfx?.cue('jackpot'); sparks(wheel, 60, GOLD, 240); ctx.confetti?.(); }
  }
  // ---------- the end of the show: first what the last puzzle brought, then the winner, then the app's card with the report.
  // [when the winner comes, when the card does], in ms. A tap or a key goes straight to the card
  function ending(L) {
    if (!motion()) return [0, 0];
    const first = L.bonus?.won != null ? 1900 : L.results ? 900 : 2400;   // (the finale's results have been up already; a last puzzle has only just turned over)
    return L.fast?.includes(S?.me?.id) || L.pace === 'quick' ? [400, 2400] : [first, first + 4600];
  }
  const winning = () => $('lkWin') && !$('lkWin').hidden;
  function curtain() { const box = $('lkWin'); if (box) { show(box, false); box.innerHTML = ''; } }   // gone: the card is up, or a new show starts
  function crown(ids, L) {
    const box = $('lkWin'), [at, end] = ending(L);
    if (S.phase === 'playing') return;
    if (!L.bonus?.won) LuckySound.cue('win');   // (after a Bonus Round that was won the fanfare has just played)
    LuckySound.crowd('cheer', 3); for (const id of ids) react(id, 'happy', 6000);
    if (!box || !motion() || !document.querySelector('#overBanner')?.hidden) return;
    const won = ids.map((id) => L.total[id] || 0).reduce((a, b) => a + b, 0), mine = ids.includes(S.me?.id), el_ = ctx.el, faces_ = el_('div', 'lk-win-f'), sum = el_('strong', '', '0');
    for (const id of ids) { const f = el_('span', 'lk-win-p'); f.style.setProperty('--pc', colorOf(id)); const i = el_('span', 'lk-face'); i.append(el_('span')); i.firstChild.innerHTML = face(ctx.player(id) || { name: nameOf(id) }, 'smile'); i.append(LuckyMore.ring(L.styles?.[id]?.ring || 'none')); f.append(i); faces_.append(f); }
    const rest = L.seats.filter((id) => !ids.includes(id) && ctx.player(id)).sort((a, b) => (L.total[b] || 0) - (L.total[a] || 0)).slice(0, 3);
    box.innerHTML = ''; box.append(el_('i', 'lk-win-rays'), faces_, el_('small', '', ids.length ? 'Tonight\'s winner' + (ids.length > 1 ? 's' : '') : 'What a finish'), el_('b', '', ids.length ? ids.map(nameOf).join(' & ') : 'It\'s a tie!'));
    if (ids.length) box.append(sum);
    if (rest.length) box.append(el_('p', '', rest.map((id) => `${nameOf(id)} ${num(L.total[id])}`).join('  ·  ')));
    box.append(el_('em', '', 'Tap to go on'));
    box.onclick = () => { ctx.showOver?.(); curtain(); };
    show(box, true); count(sum, 0, won, Math.min(1500, (end - at) / 2), 300); later(end - at, () => { ctx.showOver?.(); curtain(); });
    gfx?.cue('solve'); later(250, () => sparks(faces_, 60, [...GOLD, '#b07cff', '#ff5aa8', '#4fd8ff'], 260)); if (mine) ctx.confetti?.();
  }
  function solved(e, L, me) {
    LuckySound.cue('solve'); LuckySound.crowd('cheer', 3); gfx?.cue('solve'); react(e.p, 'happy', 4000);
    cue(e.p === me ? 'YOU SOLVED IT!' : `${nameOf(e.p)} SOLVED IT!`, 'gold', 1700, `+${num(e.n)}`); pay(e.p, `+${num(e.n)}`, $('lkBoard'), 'total', 350);
    for (const id of e.locks || []) react(id, 'happy', 2600);
    const bonus = L.last?.locks?.find((x) => x.id === me);
    if (bonus) pay(me, `+${num(bonus.won)}`, $('lkBoard'), 'total', 700);
    sparks($('lkBoard'), 46, [...GOLD, '#b07cff', '#ff5aa8', '#4fd8ff'], 220); if (e.p === me) { ctx.confetti?.(); ctx.buzz?.([60, 40, 90]); }
  }

  // what the lights and the band should be doing right now
  function mood(L) {
    lights(L);
    const st = L.stage, over = S.phase !== 'playing', solving = L.attempt || L.buzzer || (sv?.open && ctx.myTurn);
    LuckySound.mood(over ? 'win' : st === 'solved' || st === 'results' ? 'win' : st === 'grand' || st === 'final' || st === 'bonus' ? 'final' : solving ? 'solve' : st === 'wheel' ? 'spin' : st === 'letter' || st === 'vowel' || st === 'mystery' ? 'think' : st === 'speed' || st === 'rapid' ? 'fast' : 'play', { quiet: S.paused });
  }
  function lights(L) {
    if (!gfx) return;
    const st = L.stage, over = S.phase !== 'playing', actor = L.buzzer || (sv?.open && ctx.myTurn ? S.me?.id : L.attempt) || null, champ = L.bonus?.p;
    const name = over ? 'win' : st === 'solved' ? (L.last?.pid ? 'win' : 'dark') : st === 'results' ? 'win' : actor ? 'solve' : st === 'speed' ? 'toss' : st === 'wheel' ? 'wheel' : ['grand', 'final', 'wager', 'bonus'].includes(st) ? 'final' : ['letter', 'vowel', 'mystery', 'rapid', 'bonus_pick'].includes(st) ? 'letter' : st === 'vote' ? 'open' : 'turn';
    const id = over ? winners(L)[0] : st === 'solved' ? L.last?.pid : actor || champ || S.turn;
    gfx.mood(name, { who: id, color: id ? colorOf(id) : null }); dirty = true;
  }

  // ---------- the wheel's face as a screen: for the parts of the show that don't use it
  function marquee(L) {
    const st = L.stage, over = S.phase !== 'playing', box = $('lkMarquee');
    let t = '', big = '', small = '', secs = false;
    if (over || (st === 'results' && L.bonus)) {
      const ids = over ? winners(L) : L.bonus.team || [L.bonus.p];
      t = ids.length > 1 ? 'WINNING TEAM' : ids.length ? 'THE WINNER' : 'THE RESULT';
      big = ids.map(nameOf).join(' & ') || 'A TIE';
      small = ids.length ? num(ids.reduce((sum, id) => sum + L.total[id], 0)) : '';
    } else if (st === 'speed') { t = L.kind === 'tossup' ? 'TOSS-UP' : 'RACE'; big = L.buzzer ? nameOf(L.buzzer) : num(L.speed.value); small = L.buzzer ? 'has the answer?' : L.kind === 'tossup' ? 'and the first spin' : 'and falling'; }
    else if (st === 'grand') { t = 'GRAND FINALE'; big = num(L.grand.mine?.[1] ?? L.grand.value); small = L.grand.mine ? 'if you\'re right' : 'less with every letter'; }
    else if (st === 'wager') { t = 'FINAL WAGER'; big = L.final.category; small = `${L.final.wagered.length} of ${L.seats.length} ready`; }
    else if (st === 'final') { t = 'FINAL WAGER'; secs = true; small = L.final.mine != null ? `your wager: ${num(L.final.mine)}` : 'seconds'; }
    else if (st === 'bonus' || st === 'bonus_pick') { t = 'BONUS ROUND'; big = num(L.bonus.prize); small = st === 'bonus' ? 'for the right answer' : 'choose your letters'; }
    else if (st === 'results' || st === 'vote') { t = st === 'vote' ? 'YOUR CHOICE' : 'THE RESULTS'; big = st === 'vote' ? 'Vote!' : 'Finale'; }
    show(box, !!t); $('lkStage').classList.toggle('screen', !!t); if (!t) return;
    show($('lkResult'), false); set($('lkMqT'), t); if (secs) $('lkPot').dataset.secs = 1; else { delete $('lkPot').dataset.secs; set($('lkPot'), big); } set($('lkProgress'), small); box.classList.toggle('long', big.length > 8); box.classList.toggle('xlong', big.length > 14);
  }

  // ---------- after a puzzle: who won it, how it adds up, and one thing worth knowing
  let sumKey = '';
  function sum(L) {
    const box = $('lkSum'), on = S.phase === 'playing' && (L.stage === 'solved' || L.stage === 'results') && (L.last || L.results); show(box, !!on);
    if (!on) { sumKey = ''; return; }
    const key = `${L.gameNo}:${L.round}:${L.stage}:${L.kind}`;
    if (key !== sumKey) {
      sumKey = key; box.innerHTML = ''; const last = L.last;
      if (L.stage === 'results' && L.results) {
        box.append(ctx.el('b', 'lk-sum-t', L.part.name)); const list = ctx.el('div', 'lk-sum-l');
        for (const r of L.results) { const row = ctx.el('div', 'lk-sum-r' + ((r.correct ?? r.won > 0) ? ' ok' : '')); row.append(ctx.el('b', '', plain(r.name)), ctx.el('span', '', r.guess || 'No answer'), ctx.el('i', '', r.won ? `${r.won > 0 ? '+' : '−'}${num(Math.abs(r.won))}` : '0')); list.append(row); }
        box.append(list);
      } else if (last?.pid) {
        const h = ctx.el('b', 'lk-sum-t'), n = ctx.el('span', 'lk-sum-n', num(last.won));
        h.append(A.icon('trophy'), last.pid === S.me?.id ? 'You +' : `${nameOf(last.pid)} +`, n); box.append(h);
        const list = ctx.el('div', 'lk-sum-p'), parts = last.parts?.length > 1 ? last.parts.filter(([, v]) => v !== 0) : [];
        parts.forEach(([label, v], i) => { const c = ctx.el('span', '', `${label} `); c.append(ctx.el('b', '', `${v >= 0 ? '+' : '−'}${num(Math.abs(v))}`)); c.style.animationDelay = `${0.25 + i * 0.22}s`; list.append(c); });
        if (parts.length) box.append(list);
        count(n, 0, last.won, 800 + 100 * parts.length);
        if (last.locks?.length) {
          const locks = ctx.el('div', 'lk-lock-awards');
          for (const k of last.locks) {
            const item = ctx.el('span', k.id === S.me?.id ? 'mine' : '');
            item.append(A.icon('lock'), k.id === S.me?.id ? 'Your lock' : plain(k.name), ctx.el('b', '', `+${num(k.won)}`));
            locks.append(item);
          }
          box.append(locks);
        }
      } else if (last) box.append(ctx.el('b', 'lk-sum-t', 'Nobody got it this time'));
      if (L.fact && L.stage === 'solved') { const f = ctx.el('p', 'lk-fact'); f.append(A.icon('solve'), ctx.el('span', '', L.fact)); box.append(f); }
      if (L.seats.includes(S.me?.id)) { const b = ctx.el('button', 'lk-btn', ''); b.id = 'lkNext'; b.append(ctx.el('span', '', 'Go on')); b.onclick = () => send('next'); box.append(b); }
    }
    const b = $('lkNext'); if (b) { const inn = L.skip?.in?.includes(S.me?.id), n = L.skip?.in?.length ?? 0; b.disabled = !!inn || !L.skip?.can; set(b.firstChild, inn ? `Waiting for the others (${n} ready)` : 'Go on'); }
  }
  // the category vote
  function vote(L) {
    const box = $('lkVote'); show(box, L.stage === 'vote' && !!L.vote && S.phase === 'playing');
    if (box.hidden) return;
    box.innerHTML = ''; box.append(ctx.el('b', 'lk-sum-t', 'Which category next?')); const mine = L.vote.votes[S.me?.id], row = ctx.el('div', 'lk-votes');
    for (const c of L.vote.opts) { const n = Object.values(L.vote.votes).filter((v) => v === c).length, b = ctx.el('button', 'lk-btn lk-vbtn' + (mine === c ? ' gold' : '')); b.append(ctx.el('span', '', c), ctx.el('small', '', n ? `${n} vote${n > 1 ? 's' : ''}` : '')); b.disabled = !L.seats.includes(S.me?.id); b.onclick = () => send('vote', { category: c }); row.append(b); }
    box.append(row);
  }
  // the final wager (its puzzle is solved on the board like any other)
  let finKey = '';
  function wagers(L) {
    const box = $('lkFinal'), F = L.final; show(box, F?.stage === 'wager' && S.phase === 'playing');
    if (box.hidden) { finKey = ''; return; }
    const me = S.me?.id, key = `${L.gameNo}:${F.category}:${L.seats.includes(me)}:${F.mine}`; if (key === finKey) return; finKey = key; box.innerHTML = '';
    const max = Math.max(0, L.total[me] || 0); box.append(ctx.el('b', 'lk-sum-t', `How much on “${F.category}”?`));
    if (F.wagered.includes(me) || !L.seats.includes(me)) { box.append(ctx.el('p', 'lk-fact', F.wagered.includes(me) ? `You wager ${num(F.mine)}. Waiting for the others…` : 'The players are placing their wagers…')); return; }
    const inp = ctx.el('input'), out = ctx.el('b', 'lk-wager', ''), go = ctx.el('button', 'lk-btn gold'); inp.type = 'range'; inp.min = 0; inp.max = max; inp.step = max % 50 ? 1 : 50; inp.value = Math.round(max / 2 / 50) * 50; inp.ariaLabel = 'Your wager';
    inp.oninput = () => { out.textContent = num(inp.value); }; inp.oninput(); go.append(ctx.el('span', '', 'Lock in the wager')); go.onclick = () => send('wager', { amount: +inp.value }); const row = ctx.el('div', 'lk-votes'); row.append(inp, out); box.append(row, go);
  }

  const turnText = (s) => s.phase !== 'playing' ? null
    : ({ grand: 'Grand Finale', wheel: 'Spinning…', solved: 'Solved!', vote: 'Vote!', speed: s.lucky.kind === 'tossup' ? 'Toss-Up!' : 'Race!', wager: 'Final Wager', final: 'Final puzzle', results: 'The results', bonus_spin: 'Bonus Round', bonus_pick: 'Bonus Round', bonus: 'Bonus Round' })[s.lucky.stage] ?? null;
  const ownTimer = (s) => ['grand', 'solved', 'speed', 'results', 'bonus', 'wheel'].includes(s.lucky.stage);   // those pauses aren't anyone's turn clock
  return { mount, render, unmount, turnText, ownTimer, ownSounds: true, overDelay: (v) => (motion() ? ending(v.lucky)[1] + 4000 : 0),   // (crown() brings the card itself; this is for a screen that missed it)
    gameResults: (L) => LuckyMore.results(L, S),
    resetReplay: () => { seenEv = null; anim = null; boardKey = ''; prevBank = prevTotal = null; },
    _test: { gfx: () => gfx, flips: () => timers.length, angle: () => angleAt(now()), solving: () => sv, curve, nearMiss, targetAngle, slice: () => SLICE, wedgeAt: (a) => ((Math.floor(-a / SLICE) % N) + N) % N, spinning: () => !!anim } };
})();
