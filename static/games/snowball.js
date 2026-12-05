// Snowball Scramble: the server owns the field; this module draws it in 3D (three.js) or 2D, glides the kids
// between updates using their velocity, flies the snowballs along their arcs, and sends the stick and the
// throw button. Controls: drag anywhere for a virtual stick (a quick tap throws), the ❄️ button (hold it to
// pack a big one), or WASD/arrows + Space.
// The server sends throws, hits, splats, fort damage, snow-ins and giant knockdowns as numbered events ("ev").
// On a portrait screen the field is turned a quarter so its long side runs up the screen (the stick turns too).
// #178: a field per game (forts, patches, the ⛸️ pond), 🎁 gifts spent with ✨ (🧊 ice ball, ☃️ decoy, 💦 slush),
// 👑 the crown on the hill from half time, 🔥 streaks. Kid rows: [x, y, vx, vy, fx, fy, ammo, pips, frozen, knocked,
// packing, giant, points, item, slow, streak, crowns, chill]; balls: [x0, y0, x1, y1, left, dur, big, by, id, kind].
// #178 crashes: the 3D view frees everything it made on dispose, draws slowly on the results screen, compiles
// its shaders up front (no hitch on the first snow-in), skips no-op resizes, and falls back to flat if a frame throws.
// #181–#183: warmer, brighter light; the crown is worn over its holder's head, a gold beacon marks the hill, and after
// it's won it flies to a new hill (a pulsing ring with a countdown shows where, ahead of time); the HUD chip says who
// holds it and what to do. Gifts explain themselves (a toast on pick-up, the ✨ button names its effect) and the
// ice ball / slush bomb / decoy show where they'll go. Crown state h: [open, side, prog, contest, opensIn, hx, hy,
// holder, moveLeft, nx, ny].
UI.snowball = (() => {
  let S, ctx, snap = null, gotAt = 0, gl = null, flat = null, raf = 0, ro = null, rot = false;
  let keyDown = null, keyUp = null, drag = null, stick = [0, 0], sentAt = 0, keys = new Set();
  let replayRaf = 0, lookSent = false;
  let lastSeq = -1, flash = null, packAt = 0, btnOut = false, lastCd = 0, sideAt = 0, drawnAt = 0, drawFails = 0;
  const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  const ITEM = [null, { e: '🧊', n: 'Ice ball', col: '#7fd0ff', d: '2 hits + slows', long: 'throws a fast ball worth two hits that slows them' },
    { e: '☃️', n: 'Decoy', col: '#ffffff', d: 'soaks throws', long: 'drops a snowman that rivals\' throws go for' },
    { e: '💦', n: 'Slush bomb', col: '#9aa7b8', d: 'bogs them down', long: 'lobs a puddle that slows rivals for 7 s' }];
  const KEYS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const STICK_PX = 60;
  const LOOK_COLORS = [null, '#e3414e', '#43b895', '#dcae30'];
  const TRAIL_COLORS = [null, '#ffb9cb', '#9deaff', '#ffe38a'];
  const $ = (id) => document.getElementById(id);
  const calm = () => document.body.classList.contains('calm');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function mount(main, side) {
    S = null; snap = null; gl = null; flat = null; drag = null; stick = [0, 0]; keys = new Set(); lastSeq = -1; flash = null; packAt = 0; rot = false; disp.length = 0; predAt = 0; drawnAt = 0; drawFails = 0; lookSent = false;
    main.innerHTML = `<div class="sw"><div id="swDrill" class="sw-drill" aria-live="polite" hidden></div><button id="swSkip" type="button" hidden>Skip drill</button><div class="sw-stage" id="swStage">
        <div class="sw-hud"><span id="swClock">2:00</span><span id="swCrown" class="sw-crown"></span><span id="swPips"></span></div>
        <div class="lr-banner" id="swBanner" hidden></div>
        <div class="lr-banner small sw-flash" id="swFlash" hidden></div>
        <div class="sw-stick" id="swStick" hidden><span></span></div></div>
      <div class="sw-bar"><span id="swInfo" class="hint"></span><button id="swBuild" hidden>🏰 Build</button><button id="swUse" class="sw-use" hidden></button><button id="swThrow" class="primary">❄️ Throw</button></div></div>`;
    side.innerHTML = `<div class="panel"><div id="swSeats"></div>
      <p class="hint left" id="swHint">Drag anywhere to run, tap to throw. Hold ❄️ to pack a big one. Keyboard: WASD / arrows and Space.</p><div id="swRecap"></div><div id="swDodge"></div>
      <div id="swLook" class="sw-look"><label>🧣 Scarf <select id="swScarf"><option value="0">Classic</option><option value="1">Ruby</option><option value="2">Mint</option><option value="3">Gold</option></select></label>
      <label>✨ Snowball trail <select id="swTrail"><option value="0">None</option><option value="1">Rose</option><option value="2">Ice</option><option value="3">Gold</option></select></label></div><p class="hint left" id="swMore"></p></div>`;
    main.querySelector('.sw').style.touchAction = 'none';
    $('swSkip').addEventListener('click', () => { if (playing()) ctx.input({ skip_drill: true }, true); });
    const outfit = () => ({scarf: +$('swScarf').value, trail: +$('swTrail').value});
    for (const [id, key] of [['swScarf', 'gn.snow.scarf'], ['swTrail', 'gn.snow.trail']]) {
      try { const value = localStorage.getItem(key); if (value !== null && /^[0-3]$/.test(value)) $(id).value = value; } catch {}
      $(id).addEventListener('change', () => {
        try { localStorage.setItem(key, $(id).value); } catch {}
        if (playing()) ctx.input({cosmetic: outfit()}, true);
      });
    }

    const btn = $('swThrow');
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btnOut = false; try { btn.setPointerCapture(e.pointerId); } catch {} press(); });
    btn.addEventListener('pointermove', (e) => {
      if (!packAt) return;
      const r = btn.getBoundingClientRect();
      const out = e.clientX < r.left - 14 || e.clientX > r.right + 14 || e.clientY < r.top - 14 || e.clientY > r.bottom + 14;
      if (out !== btnOut) { btnOut = out; renderSide(); }
    });
    btn.addEventListener('pointerup', (e) => { e.preventDefault(); if (btnOut) cancelPack(); else release(); btnOut = false; });
    btn.addEventListener('pointercancel', () => { cancelPack(); btnOut = false; });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    $('swBuild').addEventListener('click', () => { if (playing()) ctx.input({build:true}, true); });
    const ub = $('swUse');
    ub.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); useGift(); });
    ub.addEventListener('contextmenu', (e) => e.preventDefault());
    const stage = $('swStage');
    Kit.fit(stage);  // landscape: the stage takes the window's height
    stage.addEventListener('pointerdown', (e) => {
      if (drag) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), moved: false };
      try { stage.setPointerCapture(e.pointerId); } catch {}
      showStick(e.clientX, e.clientY, 0, 0);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      let dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      const m = Math.hypot(dx, dy);
      if (m <= 6 && !drag.moved) return;   // #1286: ignore tiny tap jitter before updating stick
      if (m > 10) drag.moved = true;
      if (m > STICK_PX) { dx *= STICK_PX / m; dy *= STICK_PX / m; }
      showStick(drag.x, drag.y, dx, dy);
      setStick(dx / STICK_PX, dy / STICK_PX);
    });
    const up = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (e.type !== 'pointercancel' && !drag.moved && performance.now() - drag.at < 300) tap();
      drag = null; $('swStick').hidden = true;
      setStick(0, 0, true);
    };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    keyDown = (e) => {
      if (e.target?.closest?.('input, textarea, select')) return;
      if (KEYS[e.code]) { e.preventDefault(); keys.add(e.code); keyStick(); }
      else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(); }
      else if (e.code === 'Escape' && packAt) { e.preventDefault(); cancelPack(); }
      else if ((e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) { e.preventDefault(); useGift(); }
    };
    keyUp = (e) => {
      if (keys.delete(e.code)) keyStick();
      else if (e.code === 'Space') release();
    };
    addEventListener('keydown', keyDown);
    addEventListener('keyup', keyUp);
    // (#178: phones fire this as the address bar slides; only a real size change reallocates the drawing buffer)
    let roSize = '';
    ro = window.ResizeObserver ? new ResizeObserver(() => { const k = `${stage.clientWidth}x${stage.clientHeight}`; if (k !== roSize) { roSize = k; (gl || flat)?.resize(); } }) : null;
    ro?.observe(stage);
    GL3.load().then(() => { if (stage.isConnected && !gl) GL3.revive(stage, { build: () => (gl = make3d(stage)), flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }); })
      .catch(() => { if (stage.isConnected && !gl && !flat) flat = make2d(stage); });
    raf = requestAnimationFrame(loop);
  }

  function unmount() {
    cancelAnimationFrame(raf); cancelAnimationFrame(replayRaf); replayRaf = 0; ro?.disconnect(); clearTimeout(stickT);
    window.Snd?.bed('snow.wind').set(0);
    removeEventListener('keydown', keyDown); removeEventListener('keyup', keyUp);
    gl?.dispose(); gl = null; flat = null;
  }

  const V = () => S?.snowball;
  const me = () => V()?.me;
  const playing = () => me() != null && S.phase === 'playing' && !(V()?.roundMode && (snap?.k?.[me()]?.[25] ?? V()?.k?.[me()]?.[25] ?? 3) <= 0);
  const colorOf = (i) => ctx.player(V().seats[i])?.color ?? '#888';
  // 🔴🔵 teams (#126): the hat, scarf and a ring underfoot in the team's colour
  const TEAM_COL = ['#e63946', '#3a86ff'], TEAM_NAME = ['🔴 Red', '🔵 Blue'];
  const teamOf = (i) => (V()?.teams ? V().team[i] : null);
  const nameOf = (i) => ctx.player(V().seats[i])?.name ?? '?';

  function showStick(x, y, dx, dy) {
    const st = $('swStick'), box = $('swStage').getBoundingClientRect();
    st.hidden = false;
    st.style.left = `${x - box.left}px`; st.style.top = `${y - box.top}px`;
    st.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  function keyStick() {
    let x = 0, y = 0;
    for (const k of keys) { x += KEYS[k][0]; y += KEYS[k][1]; }
    const m = Math.hypot(x, y) || 1;
    setStick(Math.sign(x) / (x && y ? Math.SQRT2 : 1), Math.sign(y) / (x && y ? Math.SQRT2 : 1));
  }

  // the stick is in screen terms; on a turned field, screen-down is the field's +y… turned a quarter
  // (#123) the stick goes at most every 40 ms, always ending on the latest (a trailing send), and never queues:
  // the app's input channel keeps only the newest stick, so a burst of key presses can't back up behind itself
  let stickT = 0;
  function sendStick() {
    clearTimeout(stickT); stickT = 0;
    if (!playing()) return;
    sentAt = performance.now();
    ctx.input({ sx: +stick[0].toFixed(3), sy: +stick[1].toFixed(3) });
  }
  function setStick(x, y, force = false) {
    stick = rot ? [-y, x] : [x, y];
    if (!playing()) return;
    const wait = 40 - (performance.now() - sentAt);
    if (force || wait <= 0) sendStick();
    else if (!stickT) stickT = setTimeout(sendStick, wait);
  }
  function press() { if (!playing() || packAt) return; packAt = performance.now(); btnOut = false; ctx.input({ throw: 'down' }, true); renderSide(); }
  function release() { if (!packAt) return; packAt = 0; btnOut = false; if (playing()) ctx.input({ throw: 'up' }, true); renderSide(); }
  function cancelPack() { if (!packAt) return; packAt = 0; btnOut = false; if (playing()) ctx.input({ throw: 'cancel' }, true); renderSide(); }
  function tap() { if (playing()) ctx.input({ throw: 'tap' }, true); }
  function useGift() { const m = me() != null && snap ? snap.k[me()] : null; if (playing() && m?.[13]) ctx.input({ use: true }, true); }

  // ---------- state
  function render(s, c) {
    S = s; ctx = c;
    $('swLook').hidden = s.snowball.me == null;
    if (!lookSent && playing()) {
      lookSent = true;
      ctx.input({cosmetic: {scarf: +$('swScarf').value, trail: +$('swTrail').value}}, true);
    }
    if (lastSeq < 0) lastSeq = s.snowball.seq ?? 0;   // don't replay what happened before we arrived
    take(s.snowball);
    renderSide();
  }

  function fast(d) {
    if (!V()) return;
    take(d);
    for (const e of d.ev || []) if (e[0] > lastSeq) { lastSeq = e[0]; onEvent(e); }
    const t = performance.now();
    if (t - sideAt > 200) { sideAt = t; renderSide(); }
  }

  function take(d) {
    const was = snap?.st, prevAmmo = me() != null && snap?.k?.[me()] ? snap.k[me()][6] : null;
    snap = { round: d.round || 0, wave: d.wave || null, bankBuilt: d.bankBuilt || null, flags: d.flags || null, drill: d.drill || null, st: d.st, tl: d.tl, go: d.go, k: d.k, b: d.b, f: d.f, fr: d.fr || [], p: d.p, tp: d.tp, g: d.g || [], dc: d.dc || [], sl: d.sl || [], h: d.h || null, cb: d.cb || {}, gn: d.gn || null, ot: d.ot || 0 };
    gotAt = performance.now();
    Object.assign(V(), { st: d.st, k: d.k, f: d.f, p: d.p });
    if (d.fortXY) V().forts = d.fortXY;
    if (was === 'countdown' && d.st === 'play') ctx?.sfx?.('whoosh');
    if (d.st === 'play' && prevAmmo != null && me() != null && d.k?.[me()]?.[6] > prevAmmo) SN.scoop();
    if (packAt && (d.st !== 'play' || (me() != null && (d.k?.[me()]?.[8] > 0 || d.k?.[me()]?.[9] > 0)))) { packAt = 0; btnOut = false; }
  }

  // ---------- sound (#122): soft, snowy and outdoors, on the shared Snd kit (static/sfx.js). Each sound is panned
  // to where it happened as the field is shown, and quieter the further it is from me.
  const OUT = { room: 'outdoor', send: 0.6 };
  function where(x, y) {
    const i = me(), m = i != null && disp[i] ? disp[i] : { x: 0, y: 0 };
    const sx = rot ? -(y - m.y) : x - m.x, d = Math.hypot(x - m.x, y - m.y);
    return { pan: Math.max(-0.85, Math.min(0.85, sx / 8)), vol: 1 / (1 + d / 7) };
  }
  const snd = (fn, x, y) => window.Snd?.play((t, K) => { const w = x == null ? { pan: 0, vol: 1 } : where(x, y); fn(t, K, K.at({ ...OUT, pan: w.pan, vol: w.vol })); });
  const SN = {
    // packed snow under a mitten, then the throw: a soft swish
    throw: (mine, x, y) => snd((t, K, d) => {
      K.burst(d, t, { type: 'bandpass', f: 1400, f1: 500, q: 0.7, vol: mine ? 0.22 : 0.12, tau: 0.05, dur: 0.2, attack: 0.03 });
      K.burst(d, t, { type: 'bandpass', f: 3200, q: 1.5, vol: mine ? 0.06 : 0.03, tau: 0.01 });
    }, x, y),
    // a snowball bursting on a coat: a muffled thump and a spray of powder
    splat: (big, x, y, onMe) => snd((t, K, d) => {
      const v = (big ? 1.4 : 1) * (onMe ? 1.3 : 1);
      K.burst(d, t, { type: 'lowpass', f: big ? 500 : 750, q: 0.7, vol: 0.4 * v, tau: 0.03, buf: 'brown' });
      K.mode(d, t, big ? 90 : 120, 0.12 * v, 0.04);
      K.burst(d, t + 0.01, { type: 'bandpass', f: 2600, f1: 1200, q: 0.6, vol: 0.12 * v, tau: 0.04, dur: big ? 0.3 : 0.18 });
      for (let n = 0; n < (big ? 7 : 4); n++) K.burst(d, t + 0.02 + n * K.R(0.01, 0.025), { type: 'bandpass', f: K.R(2500, 5000), q: 2, vol: 0.05 * v, tau: 0.004 });
    }, x, y),
    // a miss: a soft puff into the snow
    puff: (big, x, y) => snd((t, K, d) => {
      K.burst(d, t, { type: 'lowpass', f: 600, q: 0.6, vol: big ? 0.22 : 0.14, tau: 0.03, buf: 'brown' });
      K.burst(d, t, { type: 'bandpass', f: 2200, f1: 900, q: 0.6, vol: 0.05, tau: 0.04, dur: 0.15 });
    }, x, y),
    // a fort takes it: packed snow, a duller thud; and a fort giving way: a crunching slide
    fort: (big, x, y) => snd((t, K, d) => { K.burst(d, t, { type: 'lowpass', f: 420, q: 0.8, vol: big ? 0.45 : 0.32, tau: 0.035, buf: 'brown' }); K.mode(d, t, 75, 0.14, 0.05); }, x, y),
    crumble: (x, y) => snd((t, K, d) => {
      for (let n = 0; n < 9; n++) { const dt = n * K.R(0.03, 0.07); K.burst(d, t + dt, { type: 'lowpass', f: K.R(300, 700), q: 0.8, vol: K.R(0.15, 0.3), tau: 0.03, buf: 'brown' }); K.burst(d, t + dt, { type: 'bandpass', f: K.R(1500, 3000), q: 1.4, vol: 0.06, tau: 0.008 }); }
      K.mode(d, t, 60, 0.15, 0.12);
    }, x, y),
    // snowed in: ice crystallising round someone, a shimmer of glassy partials falling in pitch
    ice: (mine, x, y) => snd((t, K, d) => {
      [2093, 2637, 3136, 3951].forEach((f, n) => K.mode(d, t + n * 0.05, mine ? f * 0.75 : f, 0.05, 0.25));
      K.burst(d, t, { type: 'highpass', f: 3000, q: 0.7, vol: 0.12, tau: 0.08 });
      K.mode(d, t, 180, mine ? 0.12 : 0.05, 0.08, { f1: 120 });
    }, x, y),
    // #153 thawed out: the ice block cracks and bursts, shards tinkling down
    crack: (x, y) => snd((t, K, d) => {
      K.burst(d, t, { type: 'highpass', f: 2500, q: 0.7, vol: 0.22, tau: 0.02 });
      K.burst(d, t + 0.01, { type: 'bandpass', f: 1200, q: 1, vol: 0.18, tau: 0.04 });
      for (let n = 0; n < 7; n++) K.mode(d, t + 0.04 + n * K.R(0.03, 0.06), K.R(2600, 5200), 0.035, K.R(0.08, 0.2));
    }, x, y),
    // a giant ready: a big roll of snow packing tight, and a little rise
    giant: () => snd((t, K, d) => { K.burst(d, t, { type: 'lowpass', f: 250, f1: 500, q: 0.7, vol: 0.3, tau: 0.1, dur: 0.45, attack: 0.1, buf: 'brown' }); [523, 784].forEach((f, n) => K.mode(d, t + 0.35 + n * 0.08, f, 0.06, 0.12)); }),
    // flattened by a giant: a big soft boom of snow
    flat: (x, y) => snd((t, K, d) => {
      K.mode(d, t, 55, 0.35, 0.15, { f1: 40 }); K.burst(d, t, { type: 'lowpass', f: 380, q: 0.7, vol: 0.6, tau: 0.09, buf: 'brown' });
      K.burst(d, t + 0.02, { type: 'bandpass', f: 1800, f1: 600, q: 0.5, vol: 0.18, tau: 0.12, dur: 0.6 });
    }, x, y),
    // #178 a gift picked up: a bright little two-note chime; a slush bomb: a wet slap; a decoy losing its head: a soft pop
    gift: (x, y) => snd((t, K, d) => { [1175, 1568].forEach((f, n) => K.mode(d, t + n * 0.07, f, 0.07, 0.18)); K.burst(d, t, { type: 'highpass', f: 4000, q: 0.7, vol: 0.05, tau: 0.05 }); }, x, y),
    slush: (x, y) => snd((t, K, d) => { K.burst(d, t, { type: 'lowpass', f: 900, f1: 300, q: 1.2, vol: 0.4, tau: 0.08, dur: 0.3, buf: 'brown' }); K.burst(d, t + 0.03, { type: 'bandpass', f: 1600, q: 3, vol: 0.1, tau: 0.06 }); }, x, y),
    poof: (x, y) => snd((t, K, d) => { K.burst(d, t, { type: 'bandpass', f: 900, f1: 2400, q: 0.8, vol: 0.2, tau: 0.06, dur: 0.25 }); K.mode(d, t, 330, 0.05, 0.1, { f1: 520 }); }, x, y),
    crown: (mine) => snd((t, K, d) => { [784, 988, 1175, 1568].forEach((f, n) => K.mode(d, t + n * 0.06, mine ? f : f * 0.75, mine ? 0.07 : 0.04, 0.3)); }),
    // my own footsteps: a little crunch each step
    step: () => snd((t, K, d) => { K.burst(d, t, { type: 'bandpass', f: K.R(1800, 2800), q: 1.2, vol: 0.05, tau: 0.012 }); K.burst(d, t, { type: 'lowpass', f: 500, q: 0.7, vol: 0.06, tau: 0.02, buf: 'brown' }); }),
    pack: () => snd((t, K, d) => { K.burst(d, t, { type: 'bandpass', f: 2200, f1: 3600, q: 1.4, vol: 0.14, tau: 0.03, dur: 0.08 }); K.mode(d, t, 880, 0.04, 0.08); }),
    scoop: () => snd((t, K, d) => { K.burst(d, t, { type: 'bandpass', f: 1500, f1: 2400, q: 1.5, vol: 0.07, tau: 0.02, dur: 0.05 }); K.mode(d, t, 660, 0.02, 0.05); }),
  };
  // the wind over the snowfield, while the game runs
  const windBed = (K, dst) => {
    const A = K.ctx, src = K.loopSrc('white'), bp = A.createBiquadFilter(), g = A.createGain(), lfo = A.createOscillator(), lg = A.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.6; g.gain.value = 0;
    lfo.frequency.value = 0.13; lg.gain.value = 250; lfo.connect(lg).connect(bp.frequency); lfo.start();
    src.connect(bp).connect(g).connect(dst);
    return { set(l) { g.gain.setTargetAtTime(0.018 * l, A.currentTime, 0.6); }, stop() { try { src.stop(); lfo.stop(); } catch {} } };
  };

  function showFlash(text, ms = 1400) { flash = { text, until: performance.now() + ms }; }

  function onEvent(e) {
    const [, kind, ...a] = e, i = me();
    const at = (j) => (snap?.k?.[j] ? [snap.k[j][0], snap.k[j][1]] : [0, 0]);
    if (kind === 'assist') { if (a[0] === i) { Kit.callout('🤝 Assist!', 'good', { ms: 900 }); ctx.sfx?.('pop'); } return; }   // #2176.9
    if (kind === 'throw') {
      SN.throw(a[0] === i || !!a[2], ...at(a[0]));
      if (a[0] === i) ctx.buzz?.(10);
      gl?.windup(a[0]);
    } else if (kind === 'hit') {
      const [j, by, x, y, big, ballKind] = a;
      SN.splat(big, x, y, j === i);
      gl?.hitKid(j, x, y, !!(big || ballKind === 1));
      (gl || flat)?.puff(x, y, big ? 30 : 18, colorOf(j));
      if (j === i) { ctx.buzz?.(big ? [40, 30, 60] : 35); gl?.shake(big ? 0.45 : 0.25); }
      else if (by === i) showFlash(big ? '💥 Big hit!' : '🎯 Hit!', 900);
    } else if (kind === 'splat') {
      SN.puff(a[2], a[0], a[1]);
      (gl || flat)?.puff(a[0], a[1], a[2] ? 16 : 9);
    } else if (kind === 'deflect') {
      SN.puff(a[3], a[1], a[2]);
      gl?.sparkleAt(a[1], a[2], '#bfeaff');
      (gl || flat)?.puff(a[1], a[2], a[3] ? 14 : 9, '#bfeaff');
    } else if (kind === 'bankfail') {
      if (a[0] === i) showFlash('🏰 Face a clear space to build', 1800);
    } else if (kind === 'fort') {
      SN.fort(a[3], a[1], a[2]); gl?.impactFort(a[0]); (gl || flat)?.puff(a[1], a[2], a[3] ? 20 : 12);
    } else if (kind === 'crumble') {
      SN.crumble(V().forts[a[0]][0], V().forts[a[0]][1]); gl?.crumble(a[0]); flat?.puff(V().forts[a[0]][0], V().forts[a[0]][1], 30);
    } else if (kind === 'regrow') {
      gl?.sparkle(a[0]);
    } else if (kind === 'respawn') {
      if (a[0] === i) showFlash('❄️ Respawned in a new spot!', 1800);
    } else if (kind === 'frozen') {
      const [j, by] = a;
      gl?.freeze(j); flat?.puff(snap.k[j][0], snap.k[j][1], 30, '#bfeaff');
      SN.ice(j === i, ...at(j));
      if (j === i) { ctx.buzz?.([80, 50, 160]); showFlash('🧊 Snowed in!', 2000); }
      else if (by === i) { ctx.sfx?.('good'); showFlash(`❄️ You snowed in ${nameOf(j)}!${V().roundMode ? '' : ' +1'}`, 1800); }
    } else if (kind === 'giant') {
      if (a[0] === i) { SN.giant(); showFlash('⛄ Giant ready — run into someone!', 1800); }
    } else if (kind === 'gift') {
      gl?.sparkleAt(a[1], a[2], ITEM[a[3]]?.col);
    } else if (kind === 'pick') {
      const [j, it] = a, w = at(j);
      SN.gift(...w); (gl || flat)?.puff(w[0], w[1], 10, ITEM[it]?.col);
      if (j === i) { ctx.buzz?.(15); showFlash(`${ITEM[it]?.e} ${ITEM[it]?.n}! ✨ ${ITEM[it]?.long}`, 3200); }
    } else if (kind === 'decoy') {
      SN.poof(a[1], a[2]); (gl || flat)?.puff(a[1], a[2], 14);
    } else if (kind === 'soak') {
      SN.splat(a[3], a[1], a[2], false); (gl || flat)?.puff(a[1], a[2], 14);
    } else if (kind === 'poof') {
      SN.poof(a[1], a[2]); (gl || flat)?.puff(a[1], a[2], 26);
    } else if (kind === 'slush') {
      SN.slush(a[0], a[1]); (gl || flat)?.puff(a[0], a[1], 18, '#9aa7b8');
    } else if (kind === 'crown') {
      SN.crown(true); showFlash('👑 The crown is on the hill!', 2200); ctx.buzz?.(20);
    } else if (kind === 'crownpt') {
      const hl = snap?.h ? [snap.h[5], snap.h[6]] : V().hill || [0, 0];
      SN.crown(a[0] === i); gl?.sparkleAt(...hl, '#ffd23f'); flat?.puff(...hl, 30, '#ffd23f');
      showFlash(a[0] === i ? `👑 You win the crown! +${a[1] ?? 1}` : `👑 ${nameOf(a[0])} wins the crown +${a[1] ?? 1}`, 1800);
    } else if (kind === 'crownmove') {
      SN.poof(a[2], a[3]); if (!flash || performance.now() > flash.until - 600) showFlash('👑 The crown flies to a new hill!', 1800);
    } else if (kind === 'crownland') {
      SN.crown(false); gl?.sparkleAt(a[0], a[1], '#ffd23f'); flat?.puff(a[0], a[1], 30, '#ffd23f');
      showFlash('👑 The crown has landed — go!', 1400);
    } else if (kind === 'crownhit') {
      gl?.sparkleAt(...at(a[0]), '#ffd23f');
      if (a[0] === i) showFlash('👑 Hit! The ring slips back', 1100); else if (a[1] === i) showFlash('👑 Knocked back their crown!', 1100);
    } else if (kind === 'crowndrop') {
      SN.crack(...at(a[0])); (gl || flat)?.puff(...at(a[0]), 24, '#ffd23f');
      if (a[0] === i) showFlash('👑 Snowed in — half the ring lost!', 2000); else if (a[1] === i) showFlash('👑 You knocked their ring back by half!', 1800);
    } else if (kind === 'streak') {
      if (a[0] === i) showFlash(`🔥 ${a[1]} in a row!`, 1600);
    } else if (kind === 'shutdown') {
      if (a[0] === i) { ctx.sfx?.('good'); showFlash(`🧯 Streak stopped! +1`, 1800); }
    } else if (kind === 'flat') {
      const [j, by, x, y] = a;
      SN.flat(x, y); (gl || flat)?.puff(x, y, 45); gl?.shake(j === i ? 0.7 : 0.35);
      if (j === i) ctx.buzz?.([120, 40, 120]);
      if (by === i) showFlash(`🏔️ Flattened ${nameOf(j)}!`, 1800);
      else if (j === i) showFlash('🏔️ Flattened!', 1500);
    }
  }

  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const timeLeft = (now) => Math.max(0, snap.tl - (snap.st === 'play' ? (now - gotAt) / 1000 : 0));

  function renderSide() {
    const v = V(), box = $('swSeats'); if (!box || !snap) return;
    box.innerHTML = '';
    const drill = snap.drill, db = $('swDrill'), skip = $('swSkip');
    const activeDrill = drill && drill.kind !== 'off';
    db.hidden = !activeDrill;
    skip.hidden = !activeDrill || S.host !== S.me?.id || snap.st === 'result';
    if (activeDrill) {
      const labels = { aim: ['🎯 Aiming', 'Land 3 hits. Face a rival and throw; lead moving targets.'], cover: ['🏰 Shelter', 'Block 2 incoming throws. Put a fort between you and a rival and stay close behind it.'], dodge: ['💨 Dodging', 'Dodge 2 throws aimed at you. Watch the landing shadow and move clear.'] };
      const [title, objective] = labels[drill.kind] || ['', ''];
      const count = drill.progress[v.me] ?? 0;
      db.textContent = `${title}: ${objective} ${v.me == null ? '' : `${count} / ${drill.goal}. `}${snap.st === 'result' ? `${v.me == null ? 'Practice complete.' : count >= drill.goal ? 'Goal reached!' : 'Keep practicing!'} Match starts in ${Math.ceil(drill.resultIn)}s.` : 'Practice: no match points.'}`;
    }
    let order = v.seats.map((_, i) => i).sort((a, b) => snap.k[b][12] - snap.k[a][12]);
    if (v.teams) {
      const tp = snap.tp || [0, 0];
      const head = ctx.el('div', 'sw-teams');
      [0, 1].forEach((t) => { const b = ctx.el('b', `sw-team t${t}`, `${v.waveMode ? (t === 0 ? "🧑 Team" : "☃️ Creatures") : TEAM_NAME[t]} ${tp[t]}`); if (v.me != null && v.team[v.me] === t) b.classList.add('mine'); head.append(b); });
      box.append(head);
      order = order.sort((a, b) => v.team[a] - v.team[b]);
    }
    for (const i of order) {
      const p = ctx.player(v.seats[i]), k = snap.k[i];
      const row = ctx.el('div', 'seat-row lr-row' + (p && !p.eliminated ? '' : ' out') + (snap.h?.[0] && snap.h[7] === i ? ' sw-holder' : ''));
      const dot = ctx.el('span', 'mini-disc'); dot.style.background = colorOf(i);
      if (v.teams) dot.style.boxShadow = `0 0 0 2px ${TEAM_COL[v.team[i]]}`;
      const state = (v.roundMode ? ` ${'❤️'.repeat(k[25] ?? 3)}${(k[25] ?? 3) === 0 ? ' out' : ''}` : '') + (k[8] > 0 ? ' 🧊' : k[9] > 0 ? ' 💫' : k[11] >= 0.99 ? ' ⛄' : '') + (k[15] >= (v.streak || 3) ? ` 🔥${k[15]}` : '')
        + (k[13] ? ` ${ITEM[k[13]]?.e ?? ''}` : '') + (k[16] ? ` 👑×${k[16]}` : '');
      row.append(dot, ctx.el('span', 'grow', `${p?.name ?? 'left'}${i === v.me ? ' (you)' : ''}${state}`),
        ctx.el('span', 'sw-pipline', '●'.repeat(k[7]) + '○'.repeat(Math.max(0, (v.waveMode && v.team[i] === 1 ? 2 : v.pips) - k[7]))), ctx.el('b', '', `❄️ ${k[12]}`));
      box.append(row);
    }
    const hint = $('swHint');
    if (hint && v.extras && !hint.dataset.x) { hint.dataset.x = 1; hint.textContent = `Drag anywhere to run, tap to throw. Hold ❄️ to pack a big one. 🎁 Walk over a gift, then ✨ (or E): 🧊 ice ball = fast, 2 hits + slows; ☃️ decoy = rivals' throws go for it; 💦 slush = a puddle that bogs rivals down. 👑 From half time: outnumber rivals in the crown's ring until it fills (level: the holder at half speed) for +${v.crownPts ?? 1}, then it flies to a new hill. Hits knock the holder's ring back; snowed in there loses half of it. Keyboard: WASD / arrows, Space, E.`; }
    // #2176.18 how everyone did: hits, assists, dodges, crowns (kept up to date; the headline at the end)
    const rc = $('swRecap');
    if (rc) {
      const over = S.phase !== 'playing', key = JSON.stringify([over, snap.k.map((k) => [k[12], k[19], k[20], k[21], k[16]])]);
      if (rc.dataset.key !== key) {
        rc.dataset.key = key;
        const t = ctx.el('table', 'sw-recap'), hd = ctx.el('tr');
        for (const h of ['', '❄️', '🎯 Hits', '🤝', '💨 Dodges', '👑']) hd.append(ctx.el('th', '', h));
        t.append(hd);
        order.forEach((i) => {
          const k = snap.k[i], tr = ctx.el('tr', i === v.me ? 'me' : '');
          tr.append(ctx.el('td', '', ctx.player(v.seats[i])?.name ?? '—'), ...[k[12], k[19] ?? 0, k[20] ?? 0, k[21] ?? 0, k[16] ?? 0].map((n) => ctx.el('td', '', String(n))));
          t.append(tr);
        });
        rc.replaceChildren(...(over ? [ctx.el('b', '', '🏁 How everyone did'), t] : [t]));
      }
    }
    showDodgeReplay(v);
    const more = $('swMore');
    const moreKey = JSON.stringify([v.practice, v.heap, v.regrow]);
    if (more && more.dataset.x !== moreKey) {
      more.dataset.x = moreKey;
      more.textContent = [v.practice && '🎯 Practice range: the bots run and dodge but never throw.', v.heap && '🏔️ Stand on the heap in the middle to scoop snowballs fast (out in the open!).',
        !v.regrow && '🏰 Forts stay down once knocked down.', 'Just thawed out? You can\'t be hit for a moment.', '⏱️ Level at the bell: overtime, the next point wins.'].filter(Boolean).join(' ');
    }
    if (v.waveMode && snap.wave) {
      more.textContent = `☃️ Defend together: wave ${snap.wave[0]} of 3, ${snap.wave[1]} of ${snap.wave[2]} creatures snowed in, ${snap.wave[3]} shared lives left. Creatures take two hits; players take three.`;
      more.dataset.x = '';
    }
    if (v.flagMode && snap.flags) {
      const status = snap.flags.map((carrier, owner) => `${TEAM_NAME[owner]} flag: ${carrier < 0 ? 'home' : `carried by ${nameOf(carrier)}`}`).join(' · ');
      more.textContent = `🚩 ${status}. Take the rival flag home while yours is home; getting knocked down or snowed in returns it.`;
      more.dataset.x = '';
    }
    const mine = v.me != null ? snap.k[v.me] : null, b = $('swThrow');
    b.parentElement.hidden = v.me == null;
    if (!mine) return;
    const stuck = mine[8] > 0 || mine[9] > 0 || (v.roundMode && (mine[25] ?? 3) <= 0);
    b.disabled = snap.st !== 'play' || stuck || S.phase !== 'playing';
    const held = packAt ? (performance.now() - packAt) / 1000 : 0;
    b.classList.toggle('sw-big', held >= v.bigHold);
    b.classList.toggle('sw-packing', !!packAt);
    b.textContent = packAt ? (btnOut ? '↩️ Cancel' : held >= v.bigHold ? '⛄ Big one!' : '❄️ Packing…') : mine[6] === 0 && mine[22] > 0 ? `❄️ Scooping ${mine[22].toFixed(1)}s` : `❄️ Throw ${'●'.repeat(mine[6])}${'○'.repeat(Math.max(0, v.ammoMax - mine[6]))}`;
    const build = $('swBuild');
    build.hidden = !v.build || !!snap.bankBuilt?.[v.me];
    build.disabled = b.disabled; build.title = 'Place a snowbank in front of you in a clear space';
    const u = $('swUse'), it = ITEM[mine[13]];
    u.hidden = !it; u.disabled = b.disabled;
    if (it && u.dataset.k !== String(mine[13])) {
      u.dataset.k = mine[13]; u.replaceChildren(ctx.el('span', 'sw-use-e', `✨${it.e}`), ctx.el('span', 'sw-use-t', ''));
      u.lastChild.append(ctx.el('b', '', it.n), ctx.el('small', '', it.d)); u.title = `${it.n}: ${it.long} (E)`;
    }
    if (!it) u.dataset.k = '';
    $('swInfo').textContent = snap.st === 'countdown' && v.mapName ? v.mapName : mine[8] > 0 ? `🧊 Snowed in ${mine[8].toFixed(1)}s` : mine[9] > 0 ? '💫 Knocked flat'
      : mine[11] > 0.05 && mine[11] < 0.99 ? `⛄ ${Math.round(mine[11] * 100)}%` : mine[17] > 0 ? '🥶 Chilled' : mine[14] < 0.99 ? '💦 Slushed' : '';
  }

  function showDodgeReplay(v) {
    const box = $('swDodge'), clip = S.phase === 'over' ? v.dodgeReplay : null;
    if (!box) return;
    if (!clip?.frames?.length) { if (box.childNodes.length) box.replaceChildren(); delete box.dataset.ready; cancelAnimationFrame(replayRaf); replayRaf = 0; return; }
    if (box.dataset.ready) return;
    box.dataset.ready = '1';
    const title = ctx.el('p', 'hint left', `⛄ Closest giant dodge: ${nameOf(clip.target)} evades ${nameOf(clip.attacker)}.`);
    const button = ctx.el('button', '', '▶ Replay dodge');
    const canvas = document.createElement('canvas'); canvas.width = 400; canvas.height = 280; canvas.className = 'sw-replay'; canvas.hidden = true;
    button.addEventListener('click', () => {
      if (!canvas.hidden) { cancelAnimationFrame(replayRaf); replayRaf = 0; canvas.hidden = true; button.textContent = '▶ Replay dodge'; return; }
      const g = canvas.getContext('2d'); if (!g) { ctx.toast('Replay drawing is unavailable.'); return; }
      canvas.hidden = false; button.textContent = '✕ Close replay';
      const frames = clip.frames, duration = Math.max(.1, frames[frames.length - 1][0]), begin = performance.now();
      const draw = (now) => {
        const t = Math.min(duration, (now - begin) / 1000), next = frames.findIndex(f => f[0] >= t);
        const hi = next < 0 ? frames.length - 1 : next, lo = Math.max(0, hi - 1), a = frames[lo], b = frames[hi];
        const mix = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 1;
        const X = x => canvas.width / 2 + x * canvas.width / (2 * (v.aw + 1));
        const Y = y => canvas.height / 2 + y * canvas.height / (2 * (v.ah + 1));
        g.fillStyle = '#e9f4ff'; g.fillRect(0, 0, canvas.width, canvas.height);
        g.strokeStyle = '#668aaa'; g.strokeRect(X(-v.aw), Y(-v.ah), X(v.aw)-X(-v.aw), Y(v.ah)-Y(-v.ah));
        for (let n = 1; n <= 2; n++) {
          const x = a[n][0] + (b[n][0] - a[n][0]) * mix, y = a[n][1] + (b[n][1] - a[n][1]) * mix;
          const who = n === 1 ? clip.attacker : clip.target;
          g.fillStyle = colorOf(who); g.beginPath(); g.arc(X(x), Y(y), 8, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#132c44'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText(nameOf(who), X(x), Y(y) - 14);
          if (n === 1) {
            const fx = a[n][2] + (b[n][2] - a[n][2]) * mix, fy = a[n][3] + (b[n][3] - a[n][3]) * mix, size = a[n][4] + (b[n][4] - a[n][4]) * mix;
            g.fillStyle = '#fff'; g.strokeStyle = '#c64b3e'; g.beginPath(); g.arc(X(x + fx * (v.body + v.giantR * size)), Y(y + fy * (v.body + v.giantR * size)), Math.max(3, v.giantR * size * canvas.width / (2 * (v.aw + 1))), 0, Math.PI * 2); g.fill(); g.stroke();
          }
        }
        if (t < duration) replayRaf = requestAnimationFrame(draw); else replayRaf = 0;
      };
      replayRaf = requestAnimationFrame(draw);
    });
    box.replaceChildren(title, button, canvas);
  }

  // where kid i is now (#123). The server's last word plus its velocity since then is the target; others glide
  // toward it instead of snapping on each update. My own kid is predicted: the stick moves it here at once, at the
  // server's speed, and it's eased onto the server's position (snapped only when far off, e.g. knocked flat).
  const disp = [];
  let predAt = 0;
  function target(i, now) {
    const k = snap.k[i];
    const t = snap.st === 'play' ? Math.min(0.15, (now - gotAt) / 1000) : 0;
    return [k[0] + k[2] * t, k[1] + k[3] * t];
  }
  function stepPos(now) {
    const v = V(), dt = Math.min(0.1, predAt ? (now - predAt) / 1000 : 0); predAt = now;
    snap.k.forEach((k, i) => {
      const [tx, ty] = target(i, now);
      let d = disp[i];
      if (!d) { disp[i] = { x: tx, y: ty, vx: 0, vy: 0 }; return; }
      const mine = i === me() && playing();
      if (mine && snap.st === 'play' && k[8] <= 0 && k[9] <= 0) {
        const iced = onIce(d.x, d.y);
        const sp = ((packAt || k[10] ? v.speed?.[1] : v.speed?.[0]) ?? 4.6) * (k[14] ?? 1) * (iced ? v.iceSpeed?.[1] ?? 1 : 1), b = Math.min(1, dt * (iced ? v.iceSpeed?.[0] ?? 14 : 14));
        d.vx += (stick[0] * sp - d.vx) * b; d.vy += (stick[1] * sp - d.vy) * b;
        d.x = Math.max(-v.aw + v.body, Math.min(v.aw - v.body, d.x + d.vx * dt));
        d.y = Math.max(-v.ah + v.body, Math.min(v.ah - v.body, d.y + d.vy * dt));
        // Match the server's body-versus-fort collision before reconciling.
        for (let fi = 0; fi < v.forts.length; fi++) {
          if (!(snap.f[fi] > 0)) continue;
          const [fx, fy, horizontal] = v.forts[fi];
          const hw = (horizontal ? v.fortLen : v.fortThick) / 2;
          const hh = (horizontal ? v.fortThick : v.fortLen) / 2;
          const left = fx - hw, right = fx + hw, top = fy - hh, bottom = fy + hh;
          let dx = d.x - clamp(d.x, left, right), dy = d.y - clamp(d.y, top, bottom);
          const dist = Math.hypot(dx, dy);
          if (dist < v.body) {
            if (dist < 1e-6) {
              const options = [[d.x-left,-1,0],[right-d.x,1,0],[d.y-top,0,-1],[bottom-d.y,0,1]];
              options.sort((a,b) => a[0] - b[0]);
              d.x += options[0][1] * (options[0][0] + v.body);
              d.y += options[0][2] * (options[0][0] + v.body);
            } else { d.x += dx / dist * (v.body - dist); d.y += dy / dist * (v.body - dist); }
          }
        }
        const ex = tx - d.x, ey = ty - d.y, e = Math.hypot(ex, ey);
        if (e > 1.2) { d.x = tx; d.y = ty; } else { const c = Math.min(1, dt * (e > 0.4 ? 8 : 3)); d.x += ex * c; d.y += ey * c; }
      } else {
        const ex = tx - d.x, ey = ty - d.y;
        if (Math.hypot(ex, ey) > 2.5) { d.x = tx; d.y = ty; } else { const c = Math.min(1, dt * 16); d.x += ex * c; d.y += ey * c; }
        d.vx = k[2]; d.vy = k[3];
      }
    });
  }
  function onIce(x, y) {
    const c = V()?.ice; if (!c) return false;
    return ((x - c[0]) / c[2]) ** 2 + ((y - c[1]) / c[3]) ** 2 < 1;
  }
  function pos(i, now) {
    const d = disp[i];
    return d ? [d.x, d.y] : target(i, now);
  }
  // a snowball in flight: its point along the arc (x, y on the field, h above it) and how far along it is
  function ballAt(b, now) {
    const left = b[4] - (now - gotAt) / 1000, f = Math.max(0, Math.min(1, 1 - left / (b[5] || 1)));
    const d = Math.hypot(b[2] - b[0], b[3] - b[1]), top = 0.8 + d * 0.18;
    return { x: b[0] + (b[2] - b[0]) * f, y: b[1] + (b[3] - b[1]) * f, h: 1.0 * (1 - f) + 4 * top * f * (1 - f), f };
  }
  // a throw by me or my side (its shadow is told apart from a rival's)
  const friendly = (b) => { const v = V(), i = v.me; return i != null && (b[7] === i || (v.teams && v.team[b[7]] === v.team[i])); };
  const nearMe = (b, now) => {
    const i = me(); if (i == null || b[7] === i) return false;
    const [x, y] = pos(i, now);
    return Math.hypot(b[2] - x, b[3] - y) < V().splash[b[6] ? 1 : 0] + V().body * 0.5;
  };

  // ✨ where my gift would go (mirrors the server's aim_point: the nearest rival or rival decoy, those in front of me
  // counting first, a decoy pulling ×0.6), or the spot in front where a decoy would stand
  function aimPreview(now) {
    const v = V(), i = me();
    if (i == null || !playing() || snap.st !== 'play') return null;
    const k = snap.k[i], it = k?.[13];
    if ((!it && !packAt) || k[8] > 0 || k[9] > 0) return null;
    const [x, y] = pos(i, now);
    let fx = k[4], fy = k[5];
    if (Math.hypot(stick[0], stick[1]) > 0.2) { const m = Math.hypot(stick[0], stick[1]); fx = stick[0] / m; fy = stick[1] / m; }
    if (!packAt && it === 2) return { x: x + fx * 0.9, y: y + fy * 0.9, r: 0.55, col: '#ffffff' };
    const foe = (j) => (v.teams ? v.team[j] !== v.team[i] : j !== i);
    const cands = [];
    snap.k.forEach((o, j) => { const p = ctx.player(v.seats[j]); if (j !== i && p && !p.eliminated && foe(j)) cands.push([...pos(j, now), 1]); });
    for (const d of snap.dc) if (foe(d[3])) cands.push([d[1], d[2], 0.6]);
    let best = null, bs = 1e9;
    if (v.aim !== 'manual') {
      for (const [cx, cy, pull] of cands) {
        const d = Math.hypot(cx - x, cy - y) || 1e-6, s = d * ((cx - x) * fx / d + (cy - y) * fy / d > 0.5 ? 1 : 1.8) * pull;
        if (s < bs) { bs = s; best = [cx, cy]; }
      }
    }
    if (!best) best = [x + fx * 7, y + fy * 7];
    const big = packAt && (now - packAt) / 1000 >= v.bigHold;
    const r = packAt ? (big ? v.splash[1] : v.splash[0]) : it === 3 ? v.slushR || 1.6 : v.splash[0];
    const col = packAt ? (big ? '#ffd23f' : '#7fd0ff') : ITEM[it].col;
    return { x: clamp(best[0], -v.aw, v.aw), y: clamp(best[1], -v.ah, v.ah), r, col };
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!snap || !V()) return;
    stepPos(now);
    // (#178) the results screen and a paused game need no 60 fps: a few frames a second keeps the picture alive
    // without holding the GPU (and a weak phone's battery and memory) at full tilt behind the over panel
    const idle = S.phase !== 'playing' || S.paused;
    if (!idle || now - drawnAt > 150) { drawnAt = now; drawSafe(now); }
    window.Snd?.bed('snow.wind', windBed).set(S.phase === 'playing' && !S.paused ? 1 : 0);
    const md = me() != null ? disp[me()] : null;
    if (md && snap.st === 'play' && Math.hypot(md.vx, md.vy) > 1.2) { loop.walk = (loop.walk || 0) + Math.hypot(md.vx, md.vy) * 0.016; if (loop.walk > 1.25) { loop.walk = 0; SN.step(); } }
    const v = V(), cd = snap.st === 'countdown' ? snap.go - (now - gotAt) / 1000 : 0;
    let text = '';
    if (S.phase === 'playing' && snap.st === 'countdown') text = cd > 0 ? String(Math.ceil(cd)) : 'GO!';
    const c = S.phase === 'playing' && snap.st === 'countdown' ? Math.ceil(cd) : 0;
    if (c !== lastCd) { if (c > 0 && c <= 3) ctx.sfx?.('tick'); lastCd = c; }
    $('swBanner').hidden = !text; $('swBanner').textContent = text;
    const mine = v.me != null ? snap.k[v.me] : null;
    let small = flash && now < flash.until ? flash.text : '';
    if (!small && mine && snap.st === 'play' && mine[8] > 0) small = `🧊 ${Math.ceil(mine[8] - (now - gotAt) / 1000)}`;
    $('swFlash').hidden = !small; $('swFlash').textContent = small;
    const tl = timeLeft(now);
    $('swClock').textContent = snap.round ? `🏆 Round ${snap.round}/3 · ${clock(tl)}${mine ? ` · ❤️${mine[25] ?? 3}` : ''}` : snap.wave ? `☃️ ${snap.wave[0]}/3 · ${snap.wave[1]}/${snap.wave[2]} · ❤️${snap.wave[3]} · ${clock(tl)}` : (snap.ot ? '⏱️ OVERTIME ' : '') + (v.teams ? `⏱ ${clock(tl)} · 🔴 ${snap.tp?.[0] ?? 0}–${snap.tp?.[1] ?? 0} 🔵` : `⏱ ${clock(tl)}`);
    $('swClock').classList.toggle('sw-hurry', snap.st === 'play' && tl <= 10);
    $('swPips').textContent = mine ? '💙'.repeat(Math.max(0, v.pips - mine[7])) + '🤍'.repeat(mine[7]) : '';
    const h = snap.h, cr = $('swCrown');
    let ct = '';
    if (h && !h[0] && h[4] > 0 && h[4] <= 15 && snap.st === 'play') ct = `👑 lands in ${Math.ceil(Math.max(0, h[4] - (now - gotAt) / 1000))}`;
    // h[3]: 1 = level, frozen; 2 = a big game's level hill, the holder fills at half speed (shown with ⚔️ after the %)
    else if (h && h[0]) {
      const mineSide = v.me != null ? (v.teams ? v.team[v.me] : v.me) : -2, pc = `${Math.round(h[2] * 100)}%`;
      const who = h[1] < 0 ? '' : v.teams ? TEAM_NAME[h[1]].split(' ')[0] : h[1] === v.me ? 'You' : nameOf(h[1]);
      if (h[8] > 0) ct = `👑 new hill in ${Math.ceil(Math.max(0, h[8] - (now - gotAt) / 1000))}`;
      else if (h[3] === 1) ct = '👑 ⚔️ tied — push them out';
      else if (h[1] >= 0 && h[2] > 0.02) ct = h[1] === mineSide ? `👑 ${who === 'You' ? 'Hold on' : who} ${pc}${h[3] === 2 ? ' ⚔️' : ''}` : `👑 ${who} ${pc} — hit them!`;
      else ct = '👑 Get on the hill!';
      const banked = mineSide >= 0 && snap.cb?.[mineSide] ? Math.round(snap.cb[mineSide] * 100) : 0;
      if (h[0] && h[1] !== mineSide && banked > 1) ct += ` · banked ${banked}%`;
    }
    if (cr.textContent !== ct) cr.textContent = ct;
    if (packAt) { const big = (now - packAt) / 1000 >= v.bigHold; if (big !== loop.big) { if (big) SN.pack(); loop.big = big; renderSide(); } } else loop.big = undefined;
  }

  // a frame that throws must not freeze the game behind a stuck picture (#178): log it, and after a few in a row
  // give up on 3D for the flat view (which has its own 🧊 Try 3D button through GL3.revive)
  function drawSafe(now) {
    try { (gl || flat)?.draw(now); drawFails = 0; } catch (e) {
      if (++drawFails === 1) console.warn('snowball: draw failed', e);
      if (drawFails >= 3 && gl) {
        const stage = $('swStage');
        try { gl.dispose(); } catch {}
        gl = null; drawFails = 0;
        if (stage) GL3.revive(stage, { build: () => { gl?.dispose(); gl = null; return (gl = make3d(stage)); }, flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }, 3);
      }
    }
  }

  // ---------- three.js snowfield
  function canvasTex(T, size, draw) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); if (g) draw(g, size);
    return new T.CanvasTexture(c);
  }

  function make3d(stage) {
    const T = window.THREE;
    const renderer = GL3.renderer({}, { onLost: () => GL3.revive(stage, { build: () => { gl?.dispose(); gl = null; return (gl = make3d(stage)); }, flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }) });
    if (!renderer) return null;
    stage.prepend(renderer.domElement);
    const v0 = V(), AW = v0.aw, AH = v0.ah;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(42, 1, 0.5, 300);
    const stg = GL3.stage(renderer, scene, {
      // #181 a brighter, warmer winter afternoon: more sky fill, a low golden sun with crisper shadows
      exposure: 1.08, hemi: [0xfff4e6, 0x8a9cc0, 1.0],
      key: { i: 1.45, color: 0xffe2b8, pos: [-11, 13, 9], area: AW + 3, near: 2, far: 60 },
      sky: { top: 0x6f9fd8, horizon: 0xe8f2ff, bottom: 0xdfe9f5, band: 0.1 },
      fog: [0xe8f2ff, 40, 110],
    });
    const low = stg.low;
    const field = new T.Group(); scene.add(field);   // everything in field coordinates: x → x, y → z
    // the snow: a soft speckled white, a touch bluer outside the walls
    const snowTex = canvasTex(T, 128, (g, n) => {
      g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, n, n);
      for (let k = 0; k < 500; k++) { g.fillStyle = Math.random() < 0.5 ? '#e3ecf8' : '#ffffff'; g.fillRect(Math.random() * n, Math.random() * n, 2, 2); }
    });
    snowTex.wrapS = snowTex.wrapT = T.RepeatWrapping; snowTex.repeat.set(16, 16);
    const snowMat = new T.MeshStandardMaterial({ map: snowTex, roughness: 0.9, color: 0xdfe8f4 });
    const ground = new T.Mesh(new T.PlaneGeometry(140, 140), snowMat);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; field.add(ground);
    const lineMat = new T.MeshBasicMaterial({ color: 0xc6d6ea, transparent: true, opacity: 0.6 });
    const mid = new T.Mesh(new T.PlaneGeometry(0.08, AH * 2), lineMat); mid.rotation.x = -Math.PI / 2; mid.position.y = 0.01; field.add(mid);
    // Mark the exact playable boundary just inside the snowbanks.
    const boundaryMat = new T.MeshBasicMaterial({ color: 0x497da5, transparent: true, opacity: 0.8, depthWrite: false });
    for (const [x, y, w, h] of [[0, -AH, AW * 2, 0.07], [0, AH, AW * 2, 0.07], [-AW, 0, 0.07, AH * 2], [AW, 0, 0.07, AH * 2]]) {
      const edge = new T.Mesh(new T.PlaneGeometry(w, h), boundaryMat);
      edge.rotation.x = -Math.PI / 2; edge.position.set(x, 0.025, y); field.add(edge);
    }
    // snowbanks around the field (instanced lumps), pines beyond
    const lumpMat = new T.MeshStandardMaterial({ color: 0xf2f7ff, roughness: 0.85 });
    const spots = [];
    for (let x = -AW - 0.5; x <= AW + 0.5; x += 1.3) spots.push([x, -AH - 0.7], [x, AH + 0.7]);
    for (let y = -AH + 0.6; y <= AH - 0.6; y += 1.3) spots.push([-AW - 0.7, y], [AW + 0.7, y]);
    const lumps = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6), lumpMat, spots.length), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), ps = new T.Vector3();
    spots.forEach(([x, y], k) => {
      ps.set(x, 0, y); sc.set(0.9 + Math.random() * 0.4, 0.45 + Math.random() * 0.25, 0.9 + Math.random() * 0.4);
      q.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.random() * 6); lumps.setMatrixAt(k, m4.compose(ps, q, sc));
    });
    lumps.castShadow = !low; lumps.receiveShadow = true; field.add(lumps);
    {
      const n = low ? 24 : 48, pine = new T.InstancedMesh(new T.ConeGeometry(1, 2.6, 7), new T.MeshStandardMaterial({ color: 0x2f5d48, roughness: 0.8 }), n);
      const caps = new T.InstancedMesh(new T.ConeGeometry(0.62, 1.2, 7), lumpMat, n);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283 + Math.random() * 0.1, r = 1 + Math.random() * 0.35;
        const x = Math.cos(a) * (AW + 4) * r, y = Math.sin(a) * (AH + 4) * r, s = 0.8 + Math.random() * 0.8;
        ps.set(x, 1.3 * s, y); sc.set(s, s, s); q.identity(); pine.setMatrixAt(k, m4.compose(ps, q, sc));
        ps.set(x, 2.35 * s, y); caps.setMatrixAt(k, m4.compose(ps, q, sc));
      }
      pine.castShadow = !low; field.add(pine, caps);
    }
    // forts: a wall of snow bricks with a crenellated top; they shrink as they take hits
    const fortMat = new T.MeshStandardMaterial({ color: 0x7295b5, roughness: 0.75 });
    const fortCrackMat = new T.MeshBasicMaterial({ color: 0x5c7a99 });
    const forts = v0.forts.map(([x, y, horiz]) => {
      const g = new T.Group(); g.position.set(x, 0, y); g.rotation.y = horiz ? 0 : Math.PI / 2;
      const material = fortMat.clone();
      const wall = new T.Mesh(new T.BoxGeometry(v0.fortLen, 1, v0.fortThick), material);
      wall.position.y = 0.5; wall.castShadow = !low; wall.receiveShadow = true; g.add(wall);
      const merlons = [];
      for (let k = 0; k < 4; k++) {
        const c = new T.Mesh(new T.BoxGeometry(0.34, 0.26, v0.fortThick * 1.05), material);
        c.position.set(-v0.fortLen / 2 + 0.25 + k * (v0.fortLen - 0.5) / 3, 1.13, 0); c.castShadow = !low; g.add(c);
        merlons.push(c);
      }
      const cracks = [-0.28, 0.22].map((off, ci) => {
        const cr = new T.Mesh(new T.BoxGeometry(0.06, 0.58, v0.fortThick * 1.04), fortCrackMat);
        cr.position.set(off * v0.fortLen, 0.46, 0); cr.rotation.z = ci ? 0.26 : -0.3; cr.visible = false; g.add(cr);
        return cr;
      });
      const rubble = new T.Mesh(new T.SphereGeometry(1, 10, 6), lumpMat);
      rubble.scale.set(v0.fortLen / 2, 0.22, v0.fortThick); rubble.visible = false; g.add(rubble);
      field.add(g);
      return { g, wall, merlons, cracks, rubble, material, baseRotation: g.rotation.y, impactAt: -Infinity, h: 1 };
    });
    // fresh-snow patches: sparkly mounds that shrink as giants are rolled from them
    const patchMat = new T.MeshStandardMaterial({ color: 0xf7fcff, emissive: 0x7fc4ff, emissiveIntensity: 0.35, roughness: 0.3 });
    const patchEdge = new T.MeshBasicMaterial({ color: 0x6fb6ff, transparent: true, opacity: 0.7, depthWrite: false });
    const patches = v0.patches.map(([x, y]) => {
      const m = new T.Mesh(new T.SphereGeometry(v0.patchR, 20, 8, 0, 6.283, 0, Math.PI / 2), patchMat);
      m.position.set(x, 0, y); m.receiveShadow = true; m.visible = v0.giants; field.add(m);
      const edge = new T.Mesh(new T.RingGeometry(0.9, 1, 40), patchEdge); edge.rotation.x = -Math.PI / 2; edge.position.set(x, 0.02, y);
      edge.scale.setScalar(v0.patchR); edge.visible = v0.giants; field.add(edge);
      m.userData.edge = edge;
      return m;
    });
    // the kids: a coat in the player's colour, a head, a white bobble hat and scarf, a ring under your own
    const skin = new T.MeshStandardMaterial({ color: 0xf1c7a3, roughness: 0.7 });
    const white = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    // #153 the ice block: faceted, glassy (clearcoat when not on Low), with frosty edges that crack as it thaws
    const iceMat = low
      ? new T.MeshStandardMaterial({ color: 0x8fd4ff, transparent: true, opacity: 0.68, roughness: 0.15, metalness: 0.05, emissive: 0x2a7ab0, emissiveIntensity: 0.45, flatShading: true, depthWrite: false })
      : new T.MeshPhysicalMaterial({ color: 0x8fd4ff, transparent: true, opacity: 0.66, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x2a7ab0, emissiveIntensity: 0.45, flatShading: true, depthWrite: false, envMapIntensity: 1.6 });
    const shardMat = new T.MeshStandardMaterial({ color: 0xd8f4ff, roughness: 0.1, emissive: 0x3a7aa0, emissiveIntensity: 0.4, flatShading: true });
    const crackMat = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const clockMat = new T.MeshBasicMaterial({ color: 0x7fd8ff, side: T.DoubleSide, depthTest: false });
    const clockBg = new T.MeshBasicMaterial({ color: 0x1a3a5a, transparent: true, opacity: 0.6, side: T.DoubleSide, depthTest: false });
    const FROST = new T.Color(0xcfe8ff), WHITE = new T.Color(0xffffff);
    // one rough crystal, shared: an icosahedron with its corners pushed about (the same for every block)
    const iceGeo = (() => {
      const g0 = new T.IcosahedronGeometry(1, 1), pa = g0.attributes.position, seen = new Map();
      for (let n = 0; n < pa.count; n++) {
        const key = `${pa.getX(n).toFixed(3)},${pa.getY(n).toFixed(3)},${pa.getZ(n).toFixed(3)}`;
        if (!seen.has(key)) seen.set(key, 0.86 + 0.24 * Math.abs(Math.sin(n * 12.9898) * 43758.5453 % 1));
        const f = seen.get(key); pa.setXYZ(n, pa.getX(n) * f, pa.getY(n) * f, pa.getZ(n) * f);
      }
      g0.computeVertexNormals();
      return g0;
    })();
    const iceEdges = new T.EdgesGeometry(iceGeo, 8);
    const spikeGeo = new T.ConeGeometry(0.09, 0.42, 5), capGeo = new T.SphereGeometry(0.5, 14, 6, 0, 6.283, 0, Math.PI / 2);
    const splatGeo = new T.SphereGeometry(0.1, 8, 6);
    const pipOn = new T.MeshBasicMaterial({ color: 0x3a8dff }), pipOff = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
    const shadowMat = new T.MeshBasicMaterial({ color: 0x334466, transparent: true, opacity: 0.22, depthWrite: false });
    const discGeo = new T.CircleGeometry(1, 24), KID = 1.25;   // drawn a bit bigger than the body, to read on a phone
    // #178 ⛸️ the frozen pond: glossy blue ice with a snowy rim
    let pondMat = null;
    if (v0.ice) {
      const [cx, cy, rx, ry] = v0.ice;
      pondMat = new T.MeshStandardMaterial({ color: 0xa9dcff, roughness: low ? 0.25 : 0.06, metalness: 0.05, emissive: 0x16466e, emissiveIntensity: 0.18 });
      const pond = new T.Mesh(new T.CircleGeometry(1, 48), pondMat);
      pond.rotation.x = -Math.PI / 2; pond.position.set(cx, 0.008, cy); pond.scale.set(rx, ry, 1); pond.receiveShadow = true; field.add(pond);
      const rim = new T.Mesh(new T.RingGeometry(0.97, 1.06, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }));
      rim.rotation.x = -Math.PI / 2; rim.position.set(cx, 0.012, cy); rim.scale.set(rx, ry, 1); field.add(rim);
      if (!low) {   // a few scratch lines from skates
        const pts = [];
        for (let n = 0; n < 9; n++) { const a = n * 2.1, r0 = 0.2 + (n % 4) * 0.18; pts.push(new T.Vector3(cx + Math.cos(a) * rx * r0, 0.014, cy + Math.sin(a) * ry * r0), new T.Vector3(cx + Math.cos(a + 0.9) * rx * (r0 + 0.3), 0.014, cy + Math.sin(a + 0.9) * ry * (r0 + 0.3))); }
        field.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })));
      }
    }
    // emoji badges drawn once each into a little canvas (gifts, the crown, a streak's flame)
    const emojiTex = {};
    let disposed = false;
    // (a soft dark disc behind each one so ☃️ and 💦 read on white snow; colour emoji fonts named first, the #168
    // 'GN Emoji' fallback is appended by emojifb.js; drawn again once web fonts settle so a late font isn't missed)
    const emojiDraw = (e) => (g, n) => {
      g.clearRect(0, 0, n, n);
      g.fillStyle = 'rgba(24,40,64,0.38)'; g.beginPath(); g.arc(n / 2, n / 2, n * 0.47, 0, 6.283); g.fill();
      g.fillStyle = '#000'; g.font = `${n * 0.66}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, n / 2, n * 0.54);
    };
    const emojiMat = (e) => {
      if (emojiTex[e]) return emojiTex[e];
      const tex = canvasTex(T, 64, emojiDraw(e));
      if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (disposed) return; const g = tex.image.getContext('2d'); if (g) { emojiDraw(e)(g, 64); tex.needsUpdate = true; } }).catch(() => {});
      return (emojiTex[e] = new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    };
    const hitMats = {};
    const hitBadgeMat = (dbl) => {
      const key = dbl ? '2x' : '+1';
      if (hitMats[key]) return hitMats[key];
      const tex = canvasTex(T, 64, (g, n) => {
        g.clearRect(0, 0, n, n);
        g.font = `900 ${dbl ? 34 : 30}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 6; g.strokeStyle = '#0c1628'; g.strokeText(key, n / 2, n / 2);
        g.fillStyle = dbl ? '#ffd23f' : '#bfeaff'; g.fillText(key, n / 2, n / 2);
      });
      return (hitMats[key] = new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    };
    // Flag markers share the same field as the forts and follow the carrier.
    const flagBases = [0, 1].map((side) => {
      const ring = new T.Mesh(new T.RingGeometry(0.85, 1.0, 32), new T.MeshBasicMaterial({color: TEAM_COL[side], transparent:true, opacity:0.7, depthWrite:false}));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025; ring.visible = false; field.add(ring); return ring;
    });
    const flagMarkers = [0, 1].map((side) => {
      const group = new T.Group(), color = new T.MeshBasicMaterial({ color: TEAM_COL[side] });
      const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1.7, 8), new T.MeshBasicMaterial({ color: 0x46536b }));
      pole.position.y = 0.85; group.add(pole);
      const banner = new T.Mesh(new T.PlaneGeometry(0.8, 0.5), color);
      banner.position.set(0.4, 1.45, 0); banner.material.side = T.DoubleSide; group.add(banner);
      const ring = new T.Mesh(new T.RingGeometry(0.65, 0.78, 24), color); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; group.add(ring);
      group.visible = false; field.add(group); return group;
    });
    // 👑 the hill: a gold ring with a faint gold floor and a beacon of light over it, a ring that fills for whoever
    // holds it; the crown itself (on the field, not the hill) floats over the hill, sits over its holder's head, or
    // flies to the next hill, where a pulsing ring shows ahead of time where it will land (#181–#183)
    const hill = new T.Group(); hill.position.set(v0.hill?.[0] ?? 0, 0, v0.hill?.[1] ?? 0); hill.visible = !!v0.extras; field.add(hill);
    const hillMat = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.35, depthWrite: false });
    const hillRing = new T.Mesh(new T.RingGeometry(0.9, 1, 48), hillMat); hillRing.rotation.x = -Math.PI / 2; hillRing.position.y = 0.03; hillRing.scale.setScalar(v0.hillR || 1.5); hill.add(hillRing);
    const floorMat = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.12, depthWrite: false });
    const hillFloor = new T.Mesh(discGeo, floorMat); hillFloor.rotation.x = -Math.PI / 2; hillFloor.position.y = 0.022; hillFloor.scale.setScalar((v0.hillR || 1.5) * 0.9); hill.add(hillFloor);
    const beamMat = new T.MeshBasicMaterial({ color: 0xffe07a, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
    const beam = new T.Mesh(new T.CylinderGeometry(0.55, (v0.hillR || 1.5) * 0.85, 7, 24, 1, true), beamMat); beam.position.y = 3.5; hill.add(beam);
    const holdMat = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide });
    const holdRing = new T.Mesh(new T.RingGeometry(1.02, 1.22, 48, 1, Math.PI / 2, Math.PI * 2), holdMat); holdRing.rotation.x = -Math.PI / 2; holdRing.position.y = 0.035; holdRing.scale.setScalar(v0.hillR || 1.5); hill.add(holdRing);
    // #2176.10 the refill heap in the open, #2176.11 where the next gift lands
    const heapMesh = new T.Mesh(new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.9, emissive: 0x9fd3ff, emissiveIntensity: 0.25 }));
    heapMesh.scale.set(v0.heapR || 0.9, 0.35, v0.heapR || 0.9); heapMesh.visible = !!v0.heap; if (v0.heap) heapMesh.position.set(v0.heap[0], 0, v0.heap[1]); field.add(heapMesh);
    const giftNextMat = new T.MeshBasicMaterial({ color: 0xff7ad9, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide });
    const giftNext = new T.Mesh(new T.RingGeometry(0.45, 0.6, 32), giftNextMat); giftNext.rotation.x = -Math.PI / 2; giftNext.visible = false; field.add(giftNext);
    const nextMat = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.6, depthWrite: false });
    const nextRing = new T.Mesh(new T.RingGeometry(0.86, 1, 48), nextMat); nextRing.rotation.x = -Math.PI / 2; nextRing.visible = false; field.add(nextRing);
    const goldMat = new T.MeshStandardMaterial({ color: 0xffc83d, metalness: 0.75, roughness: 0.3, emissive: 0x7a5200, emissiveIntensity: 0.6 });
    const crown = new T.Group(); crown.position.y = 2.2; crown.scale.setScalar(1.6); field.add(crown);
    crown.add(new T.Mesh(new T.CylinderGeometry(0.34, 0.3, 0.22, 10, 1, true), goldMat));
    for (let n = 0; n < 5; n++) { const a = n / 5 * 6.283, c = new T.Mesh(new T.ConeGeometry(0.07, 0.2, 5), goldMat); c.position.set(Math.cos(a) * 0.32, 0.2, Math.sin(a) * 0.32); crown.add(c); }
    const crownAt = { x: v0.hill?.[0] ?? 0, y: v0.hill?.[1] ?? 0, h: 2.2 };
    // ✨ where a gift goes: a reticle at the ice ball's / slush bomb's landing spot, a ghost ring where a decoy stands
    const aimMat = new T.LineDashedMaterial({ color: 0x7fd0ff, dashSize: 0.24, gapSize: 0.16, transparent: true, opacity: 0.85, depthWrite: false });
    const aimPts = Array.from({ length: 41 }, (_, k) => { const a = (k / 40) * Math.PI * 2; return new T.Vector3(Math.cos(a), 0, Math.sin(a)); });
    const aimRing = new T.Line(new T.BufferGeometry().setFromPoints(aimPts), aimMat); aimRing.computeLineDistances(); aimRing.visible = false; field.add(aimRing);
    // 🎁 gifts: a box in the gift's colour with a white ribbon and its emoji floating over it (a small pool)
    const boxGeo = new T.BoxGeometry(0.42, 0.42, 0.42), ribGeo = new T.BoxGeometry(0.44, 0.44, 0.1);
    const giftMats = [null, ...[0x7fd0ff, 0xfff6e8, 0x8d9db3].map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: c, emissiveIntensity: 0.15 }))];
    const giftPool = [];
    for (let n = 0; n < 3; n++) {
      const g = new T.Group(), box = new T.Mesh(boxGeo, giftMats[1]); box.castShadow = !low; g.add(box);
      const r1 = new T.Mesh(ribGeo, fortMat), r2 = new T.Mesh(ribGeo, fortMat); r2.rotation.y = Math.PI / 2; g.add(r1, r2);
      const tag = new T.Sprite(emojiMat('🎁')); tag.scale.setScalar(0.6); tag.position.y = 0.8; g.add(tag);
      g.scale.setScalar(1.4); g.visible = false; field.add(g);
      const glow = new T.Mesh(new T.RingGeometry(0.5, 0.62, 28), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.8, depthWrite: false }));
      glow.rotation.x = -Math.PI / 2; glow.visible = false; field.add(glow);
      giftPool.push({ g, box, tag, glow, kind: 0 });
    }
    // ☃️ decoys: three balls of snow, coal eyes, a carrot nose (a pool, one per player)
    const coalMat = new T.MeshBasicMaterial({ color: 0x1a1a2a }), carrotMat = new T.MeshStandardMaterial({ color: 0xff8a2a, roughness: 0.6 });
    const sGeo = new T.SphereGeometry(1, 14, 10), noseGeo = new T.ConeGeometry(0.05, 0.22, 6), eyeGeo = new T.SphereGeometry(0.035, 6, 6);
    const decoyPool = [];
    for (let n = 0; n < 6; n++) {
      const g = new T.Group(), body = new T.Group(); g.add(body);
      [[0.36, 0.34], [0.27, 0.86], [0.2, 1.26]].forEach(([r, y]) => { const m = new T.Mesh(sGeo, white); m.scale.setScalar(r); m.position.y = y; m.castShadow = !low; body.add(m); });
      const nose = new T.Mesh(noseGeo, carrotMat); nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.26, 0.27); body.add(nose);
      for (const sx of [-1, 1]) { const e = new T.Mesh(eyeGeo, coalMat); e.position.set(sx * 0.08, 1.33, 0.17); body.add(e); }
      const scarfD = new T.Mesh(new T.TorusGeometry(0.21, 0.05, 6, 14), white); scarfD.rotation.x = Math.PI / 2; scarfD.position.y = 1.07; body.add(scarfD);
      g.visible = false; g.scale.setScalar(KID); field.add(g); decoyPool.push({ g, body, scarf: scarfD, id: 0 });
    }
    // 💦 slush puddles: grey-brown discs (a pool)
    const slushMat = new T.MeshStandardMaterial({ color: 0x8d9db3, roughness: 0.25, transparent: true, opacity: 0.7, depthWrite: false });
    const slushPool = [];
    for (let n = 0; n < 6; n++) {
      const m = new T.Mesh(discGeo, slushMat); m.rotation.x = -Math.PI / 2; m.visible = false;
      const ripple = new T.Mesh(new T.RingGeometry(0.76, 0.92, 24), new T.MeshBasicMaterial({ color: 0xcbe0f5, transparent: true, opacity: 0.45, depthWrite: false }));
      ripple.position.z = 0.005; m.add(ripple); m.userData.ripple = ripple;
      field.add(m); slushPool.push(m);
    }
    const ballMats = [white, new T.MeshStandardMaterial({ color: 0x9fe0ff, roughness: 0.1, emissive: 0x2a7ab0, emissiveIntensity: 0.5 }), slushMat];
    const flameMat = emojiMat('🔥');
    const scarfMats = LOOK_COLORS.map(c => c ? new T.MeshStandardMaterial({color:c, roughness:.7}) : null);
    const trailMats = TRAIL_COLORS.map(c => c ? new T.MeshBasicMaterial({color:c, transparent:true, opacity:.55, depthWrite:false}) : null);
    const kids = [];
    function ensureKids() {
      while (kids.length < snap.k.length) {
        const i = kids.length, col = colorOf(i);
        const g = new T.Group(), body = new T.Group(); g.add(body);
        const coat = new T.MeshStandardMaterial({ color: col, roughness: 0.6 });
        const torso = new T.Mesh(new T.CylinderGeometry(0.26, 0.36, 0.7, 14), coat); torso.position.y = 0.55; torso.castShadow = !low;
        const legs = new T.Mesh(new T.CylinderGeometry(0.22, 0.24, 0.25, 12), new T.MeshStandardMaterial({ color: 0x2a3550 })); legs.position.y = 0.13;
        const head = new T.Mesh(new T.SphereGeometry(0.24, 16, 12), skin); head.position.y = 1.08; head.castShadow = !low;
        const tm = teamOf(i), teamMat = tm != null ? new T.MeshStandardMaterial({ color: TEAM_COL[tm], roughness: 0.7 }) : null;
        const hat = new T.Mesh(new T.SphereGeometry(0.25, 14, 8, 0, 6.283, 0, Math.PI / 2), teamMat || coat); hat.position.y = 1.13;
        const bob = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), white); bob.position.y = 1.4;
        const scarf = new T.Mesh(new T.TorusGeometry(0.22, 0.06, 6, 16), teamMat || white); scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.88;
        const eyes = new T.Group();
        for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.035, 6, 6), new T.MeshBasicMaterial({ color: 0x1a1a2a })); e.position.set(s * 0.08, 1.1, 0.21); eyes.add(e); }
        const arm = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.5, 8), coat); arm.position.set(0.3, 0.75, 0.12); arm.rotation.x = 0.9;
        const ball = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), white); ball.position.set(0.3, 0.95, 0.35); ball.visible = false;
        body.add(torso, legs, head, hat, bob, scarf, eyes, arm, ball);
        const creature = new T.Group(); creature.visible = false; g.add(creature);
        for (const [radius, y] of [[.38,.38],[.28,.89],[.22,1.31]]) {
          const part = new T.Mesh(sGeo, white); part.scale.setScalar(radius); part.position.y = y; part.castShadow = !low; creature.add(part);
        }
        const creatureNose = new T.Mesh(noseGeo, carrotMat); creatureNose.rotation.x = Math.PI / 2; creatureNose.position.set(0,1.32,.23); creature.add(creatureNose);
        for (const x of [-.07,.07]) { const eye = new T.Mesh(eyeGeo, coalMat); eye.position.set(x,1.38,.2); creature.add(eye); }
        const creatureScarf = new T.Mesh(new T.TorusGeometry(.23,.06,6,16), teamMat || coat); creatureScarf.rotation.x = Math.PI / 2; creatureScarf.position.y = 1.07; creature.add(creatureScarf);
        const giant = new T.Mesh(new T.SphereGeometry(1, 16, 12), snowMat); giant.castShadow = !low; giant.visible = false; g.add(giant);
        // snow splats stuck to the coat, one per hit pip
        const splats = [[0.12, 0.62, 0.3], [-0.16, 0.48, 0.3], [0.02, 0.75, -0.3]].map(([sx, sy, sz]) => { const m = new T.Mesh(splatGeo, white); m.position.set(sx, sy, sz); m.scale.set(1.2, 1, 0.45); m.visible = false; body.add(m); return m; });
        const ice = new T.Group(); ice.visible = false; g.add(ice);
        const block = new T.Mesh(iceGeo, iceMat); block.scale.set(0.62, 0.98, 0.62); block.position.y = 0.86; block.renderOrder = 2; ice.add(block);
        const cracks = new T.LineSegments(iceEdges, crackMat.clone()); cracks.scale.copy(block.scale).multiplyScalar(1.01); cracks.position.copy(block.position); cracks.renderOrder = 3; ice.add(cracks);
        const cap = new T.Mesh(capGeo, white); cap.scale.set(0.62, 0.22, 0.62); cap.position.y = 1.74; ice.add(cap);
        for (let n = 0; n < 6; n++) { const a = n / 6 * 6.283 + 0.3, sp = new T.Mesh(spikeGeo, iceMat); sp.position.set(Math.cos(a) * 0.55, 0.16, Math.sin(a) * 0.55); sp.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); sp.scale.y = 0.8 + (n % 3) * 0.3; ice.add(sp); }
        const coatBase = coat.color.clone();
        const pips = [];
        for (let k = 0; k < v0.pips; k++) { const p = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), pipOff); p.position.set((k - (v0.pips - 1) / 2) * 0.24, 2.1, 0); pips.push(p); }
        const ammoOrbs = [];
        for (let k = 0; k < (v0.ammoMax || 3); k++) { const m = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), white); g.add(m); ammoOrbs.push(m); }
        const pipBox = new T.Group(); pips.forEach((p) => pipBox.add(p)); field.add(pipBox);
        const flame = new T.Sprite(flameMat); flame.scale.setScalar(0.42); flame.position.y = 2.45; flame.visible = false; pipBox.add(flame);
        const hitPop = new T.Sprite(hitBadgeMat(false)); hitPop.scale.setScalar(0.75); hitPop.position.y = 2.6; hitPop.visible = false; pipBox.add(hitPop);
        // frozen: a countdown ring over the head everyone can see (drawRange trims the ring as the ice melts)
        const clockG = new T.Group(); clockG.position.y = 2.15; clockG.visible = false; pipBox.add(clockG);
        const cbg = new T.Mesh(new T.RingGeometry(0.2, 0.33, 32), clockBg); cbg.renderOrder = 5; clockG.add(cbg);
        const clockRing = new T.Mesh(new T.RingGeometry(0.2, 0.33, 32, 1, Math.PI / 2, Math.PI * 2), clockMat); clockRing.renderOrder = 6; clockG.add(clockRing);
        const clockTxt = new T.Mesh(new T.CircleGeometry(0.06, 12), clockMat); clockTxt.renderOrder = 6; clockG.add(clockTxt);
        const shadow = new T.Mesh(discGeo, shadowMat); shadow.rotation.x = -Math.PI / 2; shadow.scale.setScalar(0.42); field.add(shadow);
        const giantRing = new T.Mesh(new T.RingGeometry(0.84, 1.02, 28), new T.MeshBasicMaterial({ color: 0xff6b5a, transparent: true, opacity: 0.72, depthWrite: false }));
        giantRing.rotation.x = -Math.PI / 2; giantRing.visible = false; field.add(giantRing);
        let ring = null, arrow = null;
        if (tm != null && i !== me()) {  // a team ring under everyone else
          ring = new T.Mesh(new T.RingGeometry(0.6, 0.74, 32), new T.MeshBasicMaterial({ color: TEAM_COL[tm], transparent: true, opacity: 0.7, depthWrite: false }));
          ring.rotation.x = -Math.PI / 2; ring.userData.team = true; field.add(ring);
        }
        if (i === me()) {   // you: a gold ring underfoot and an arrow bobbing over your head
          ring = new T.Mesh(new T.RingGeometry(0.62, 0.8, 32), new T.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.85, depthWrite: false }));
          ring.rotation.x = -Math.PI / 2; field.add(ring);
          arrow = new T.Mesh(new T.ConeGeometry(0.18, 0.34, 4), new T.MeshBasicMaterial({ color: 0xffc83d }));
          arrow.rotation.x = Math.PI; g.add(arrow);
        }
        field.add(g);
        g.scale.setScalar(KID); shadow.scale.setScalar(0.42 * KID);
        kids.push({ g, body, creature, scarf, creatureScarf, defaultScarf: teamMat || white, defaultCreatureScarf: teamMat || coat, arm, ball, giant, giantRing, ice, pips, ammoOrbs, pipBox, shadow, ring, arrow, col, last: null, roll: 0, step: 0, throwAt: 0,
          coat, coatBase, splats, cracks, clockG, clockRing, flame, hitPop, hitBadge: '+1', frz: 0, wasFrozen: false, hitAt: 0, hitDir: [0, 0] });
      }
    }
    // snowballs in flight, each with the shadow of where it will land (red when it's coming for you)
    const ballGeo = new T.SphereGeometry(1, 12, 8), balls = new Map(), ballPool = [];
    const landMat = new T.MeshBasicMaterial({ color: 0x223355, transparent: true, opacity: 0.3, depthWrite: false });
    const dangerMat = new T.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: 0.4, depthWrite: false });
    const iceLandMat = new T.MeshBasicMaterial({ color: 0x9966ff, transparent: true, opacity: 0.5, depthWrite: false });
    const slushLandMat = new T.MeshBasicMaterial({ color: 0xff9a35, transparent: true, opacity: 0.5, depthWrite: false });
    const allyMat = new T.MeshBasicMaterial({ color: 0x2fd3a6, transparent: true, opacity: 0.32, depthWrite: false });
    function syncBalls(now) {
      const seen = new Set();
      for (const b of snap.b) {
        seen.add(b[8]);
        let o = balls.get(b[8]);
        if (!o) {
          o = ballPool.pop();
          if (!o) {
            const m = new T.Mesh(ballGeo, white); m.castShadow = !low;
            const sh = new T.Mesh(discGeo, landMat); sh.rotation.x = -Math.PI / 2;
            const trail = [0, 1, 2].map(() => { const bead = new T.Mesh(ballGeo, white); bead.visible = false; field.add(bead); return bead; });
            field.add(m, sh); o = { m, sh, trail };
          }
          o.m.material = ballMats[b[9] || 0] || white;
          o.m.scale.setScalar(b[6] ? 0.22 : b[9] ? 0.17 : 0.13);
          o.sh.position.set(b[2], 0.02, b[3]);
          o.m.visible = o.sh.visible = true;
          balls.set(b[8], o);
        }
        const p = ballAt(b, now), r = V().splash[b[6] ? 1 : 0];
        o.m.position.set(p.x, p.h, p.y);
        const style = snap.k[b[7]]?.[24] || 0;
        o.trail.forEach((bead, index) => {
          const earlier = ballAt(b, now - (index + 1) * 70);
          bead.visible = !!trailMats[style] && earlier.f > 0 && !calm();
          if (bead.visible) { bead.material = trailMats[style]; bead.position.set(earlier.x, earlier.h, earlier.y); bead.scale.setScalar(.10 - index * .025); }
        });
        o.sh.material = friendly(b) ? allyMat : b[9] === 1 ? iceLandMat : b[9] === 2 ? slushLandMat : nearMe(b, now) ? dangerMat : landMat;   // #2176.5 mine / my side's: blue-green
        o.sh.scale.setScalar(r * (0.35 + 0.65 * p.f));
      }
      for (const [id, o] of balls) if (!seen.has(id)) { o.m.visible = o.sh.visible = false; o.trail.forEach(bead => { bead.visible = false; }); balls.delete(id); ballPool.push(o); }
    }
    // puffs of snow: one shared particle pool
    const NP = 360, pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3), pVel = new Float32Array(NP * 3), pLife = new Float32Array(NP);
    let pNext = 0;
    const pGeo = new T.BufferGeometry();
    pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new T.BufferAttribute(pCol, 3));
    const puffs = new T.Points(pGeo, new T.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false }));
    puffs.frustumCulled = false; field.add(puffs);
    for (let k = 0; k < NP; k++) pPos[k * 3 + 1] = -999;
    const tmpC = new T.Color();
    function burst(x, y, z, n, colors, speed = 3) {
      if (calm()) n = Math.ceil(n / 3);
      for (let k = 0; k < n; k++) {
        const j = pNext; pNext = (pNext + 1) % NP;
        pPos[j * 3] = x; pPos[j * 3 + 1] = y; pPos[j * 3 + 2] = z;
        const a = Math.random() * 6.283, s = speed * (0.3 + Math.random());
        pVel[j * 3] = Math.cos(a) * s; pVel[j * 3 + 1] = (0.5 + Math.random()) * speed; pVel[j * 3 + 2] = Math.sin(a) * s;
        tmpC.set(colors[k % colors.length]); pCol[j * 3] = tmpC.r; pCol[j * 3 + 1] = tmpC.g; pCol[j * 3 + 2] = tmpC.b;
        pLife[j] = 0.5 + Math.random() * 0.5;
      }
    }
    // #153 shards of ice when a block bursts: a small instanced pool with its own tumble
    const NS = 72, shardGeo = new T.TetrahedronGeometry(0.11), shards = new T.InstancedMesh(shardGeo, shardMat, NS);
    shards.frustumCulled = false; field.add(shards);
    const sP = new Float32Array(NS * 3), sV = new Float32Array(NS * 3), sR = new Float32Array(NS * 3), sW = new Float32Array(NS * 3), sL = new Float32Array(NS), sS = new Float32Array(NS);
    let sNext = 0;
    const zero = new T.Matrix4().makeScale(0, 0, 0), eul = new T.Euler();
    for (let k = 0; k < NS; k++) shards.setMatrixAt(k, zero);
    function shatter(x, z) {
      const n = calm() ? 8 : 20;
      for (let k = 0; k < n; k++) {
        const j = sNext; sNext = (sNext + 1) % NS;
        const a = Math.random() * 6.283, h = Math.random() * 1.9 * KID, sp = 1.5 + Math.random() * 2.5;
        sP[j * 3] = x + Math.cos(a) * 0.5; sP[j * 3 + 1] = 0.15 + h; sP[j * 3 + 2] = z + Math.sin(a) * 0.5;
        sV[j * 3] = Math.cos(a) * sp; sV[j * 3 + 1] = 1.5 + Math.random() * 3; sV[j * 3 + 2] = Math.sin(a) * sp;
        for (let c = 0; c < 3; c++) { sR[j * 3 + c] = Math.random() * 6.3; sW[j * 3 + c] = (Math.random() - 0.5) * 16; }
        sL[j] = 1.1 + Math.random() * 0.6; sS[j] = 0.6 + Math.random() * 1.1;
      }
    }
    function tickShards(dt) {
      let any = false;
      for (let j = 0; j < NS; j++) {
        if (sL[j] <= 0) continue;
        any = true; sL[j] -= dt;
        if (sL[j] <= 0) { shards.setMatrixAt(j, zero); continue; }
        sV[j * 3 + 1] -= 9.8 * dt;
        for (let c = 0; c < 3; c++) { sP[j * 3 + c] += sV[j * 3 + c] * dt; sR[j * 3 + c] += sW[j * 3 + c] * dt; }
        if (sP[j * 3 + 1] < 0.05) { sP[j * 3 + 1] = 0.05; sV[j * 3 + 1] *= -0.3; sV[j * 3] *= 0.6; sV[j * 3 + 2] *= 0.6; for (let c = 0; c < 3; c++) sW[j * 3 + c] *= 0.5; }
        const sc0 = sS[j] * Math.min(1, sL[j] / 0.4);
        q.setFromEuler(eul.set(sR[j * 3], sR[j * 3 + 1], sR[j * 3 + 2])); ps.set(sP[j * 3], sP[j * 3 + 1], sP[j * 3 + 2]); sc.set(sc0, sc0 * 1.6, sc0);
        m4.compose(ps, q, sc); shards.setMatrixAt(j, m4);
      }
      if (any || shards.userData.dirty) { shards.instanceMatrix.needsUpdate = true; shards.userData.dirty = any; }
    }
    function tickPuffs(dt) {
      for (let j = 0; j < NP; j++) {
        if (pLife[j] <= 0) continue;
        pLife[j] -= dt;
        if (pLife[j] <= 0 || pPos[j * 3 + 1] < 0) { pLife[j] = 0; pPos[j * 3 + 1] = -999; continue; }
        pVel[j * 3 + 1] -= 9 * dt;
        pVel[j * 3] *= 0.96; pVel[j * 3 + 2] *= 0.96;
        pPos[j * 3] += pVel[j * 3] * dt; pPos[j * 3 + 1] += pVel[j * 3 + 1] * dt; pPos[j * 3 + 2] += pVel[j * 3 + 2] * dt;
      }
      pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
    }
    // falling snow, and footprints (not on 🎨 Low)
    let flakes = null, fGeo = null;
    if (!low) {
      const n = 380, fp = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) { fp[k * 3] = (Math.random() - 0.5) * (AW * 2 + 8); fp[k * 3 + 1] = Math.random() * 14; fp[k * 3 + 2] = (Math.random() - 0.5) * (AH * 2 + 8); }
      fGeo = new T.BufferGeometry(); fGeo.setAttribute('position', new T.BufferAttribute(fp, 3));
      flakes = new T.Points(fGeo, new T.PointsMaterial({ size: 0.09, color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }));
      flakes.frustumCulled = false; field.add(flakes);
    }
    const NF = low ? 0 : 180;
    const prints = NF ? new T.InstancedMesh(new T.CircleGeometry(0.09, 8), new T.MeshBasicMaterial({ color: 0xaebfd6, transparent: true, opacity: 0.7, depthWrite: false }), NF) : null;
    const printAge = new Float32Array(NF), printAt = [];
    let printNext = 0;
    if (prints) {
      for (let k = 0; k < NF; k++) { printAge[k] = 99; printAt.push([0, 0, 0]); prints.setMatrixAt(k, m4.makeScale(0, 0, 0)); }
      prints.frustumCulled = false; field.add(prints);
    }
    const flatQ = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2), UP = new T.Vector3(0, 1, 0);
    function footprint(x, y, fx, fy, side) {
      if (!prints) return;
      const k = printNext; printNext = (printNext + 1) % NF;
      const pa = printAt[k]; pa[0] = x - fy * 0.12 * side; pa[1] = y + fx * 0.12 * side; pa[2] = Math.atan2(fx, fy); printAge[k] = 0;
    }
    function tickPrints(dt) {
      if (!prints) return;
      let any = false;
      for (let k = 0; k < NF; k++) {
        if (printAge[k] > 8) continue;
        any = true;
        printAge[k] += dt;
        const s = Math.max(0, 1 - printAge[k] / 8);
        ps.set(printAt[k][0], 0.012, printAt[k][1]); sc.set(s, s * 1.5, s);
        q.setFromAxisAngle(UP, printAt[k][2]).multiply(flatQ);
        prints.setMatrixAt(k, m4.compose(ps, q, sc));
      }
      if (any) prints.instanceMatrix.needsUpdate = true;
    }

    let aspect = 1, lastDraw = 0;
    function resize() {
      const w = stage.clientWidth || 320, h = stage.clientHeight || 320;
      renderer.setSize(w, h); camera.aspect = aspect = w / h;
      camera.updateProjectionMatrix();
      rot = aspect < 0.95;
      field.rotation.y = rot ? Math.PI / 2 : 0;
    }
    function place() {
      // the whole field in view whatever the screen shape (turned a quarter on a portrait screen): every rival stays on screen
      const hw = (rot ? AH : AW) + 1.6, hd = (rot ? AW : AH) + 1.6, tv = Math.tan((camera.fov * Math.PI) / 360);
      const d = Math.max(hw / (tv * aspect), (hd * 1.1) / tv);
      camera.position.set(0, d * 0.86, d * 0.52); camera.lookAt(0, 0, 0.4);
    }
    const unturn = new T.Quaternion();
    function draw(now) {
      ensureKids();
      if (!compiled && kids.length) precompile();
      unturn.setFromAxisAngle(UP, -field.rotation.y);
      const dt = Math.min(0.1, (now - lastDraw) / 1000); lastDraw = now;
      place(); GL3.tickShake(camera, dt);
      const v = V(), st = snap.st;
      // forts and patches
      snap.f.forEach((hp, fi) => {
        const f = forts[fi], frac = hp / Math.max(1, v.fortHp), want = hp > 0 ? 0.5 + 0.5 * frac : 0;
        const isBank = fi >= (v.bankStart ?? v.forts.length);
        f.g.visible = !isBank || !!snap.bankBuilt?.[fi - v.bankStart];
        if (isBank && f.g.visible) {
          const [x, y, horizontal] = v.forts[fi]; f.g.position.set(x, 0, y); f.baseRotation = horizontal ? 0 : Math.PI / 2;
        }
        const hitAge = now - f.impactAt, impact = hitAge >= 0 && hitAge < 350 ? 1 - hitAge / 350 : 0;
        f.g.rotation.y = f.baseRotation + (impact ? Math.sin(hitAge / 32) * 0.12 * impact : 0);
        f.material.emissive.setHex(0x94d8ff); f.material.emissiveIntensity = impact * 0.8;
        f.h += (want - f.h) * Math.min(1, dt * 8);
        f.wall.visible = f.h > 0.05; f.wall.scale.y = Math.max(0.05, f.h); f.wall.position.y = f.wall.scale.y * 0.5;
        f.merlons.forEach((m, mi) => { m.visible = hp > 0 && frac > [0.85, 0.45, 0.65, 0.25][mi]; m.position.y = f.wall.scale.y + 0.13; });
        f.cracks.forEach((cr, ci) => { cr.visible = hp > 0 && frac < (ci ? 0.45 : 0.75); cr.scale.y = f.wall.scale.y; cr.position.y = f.wall.scale.y * 0.46; });
        const rem = !isBank && hp <= 0 && snap.fr?.[fi] != null ? snap.fr[fi] - (now - gotAt) / 1000 : 99;
        f.rubble.visible = hp <= 0 && (rem > 1.5 || Math.floor(now / 110) % 2 === 0);
        if (hp <= 0 && rem <= 1.5) f.rubble.scale.y = 0.22 * (1 + 0.4 * Math.abs(Math.sin(now / 70)));
        else f.rubble.scale.y = 0.22;
      });
      snap.p.forEach((pv, pi) => { patches[pi].scale.set(0.4 + 0.6 * pv, 0.04 + 0.12 * pv, 0.4 + 0.6 * pv); patches[pi].userData.edge.scale.setScalar(v.patchR * (0.4 + 0.6 * pv)); });
      patchMat.emissiveIntensity = 0.3 + 0.15 * Math.sin(now / 300); patchEdge.opacity = 0.45 + 0.3 * Math.sin(now / 300);
      if (pondMat && !calm()) pondMat.emissiveIntensity = 0.18 + 0.09 * Math.sin(now / 420);
      drawExtras(now, dt, v);
      snap.k.forEach((k, i) => {
        const o = kids[i]; if (!o) return;
        const p = ctx.player(v.seats[i]), here = !!p && !p.eliminated && !(v.roundMode && (k[25] ?? 3) <= 0);
        o.g.visible = o.pipBox.visible = o.shadow.visible = here;
        if (o.ring) o.ring.visible = here;
        if (!here) { o.giantRing.visible = false; return; }
        const [x, y] = pos(i, now), frozen = k[8] > 0, knocked = k[9] > 0, packing = k[10] || (i === me() && packAt);
        o.g.position.set(x, 0, y);
        const isCreature = !!v.waveMode && teamOf(i) === 1;
        o.scarf.material = scarfMats[k[23]] || o.defaultScarf;
        o.creatureScarf.material = scarfMats[k[23]] || o.defaultCreatureScarf;
        o.creature.visible = isCreature; o.body.visible = !isCreature;
        const steer = i === me() && playing() && Math.hypot(stick[0], stick[1]) > 0.2 && !frozen && !knocked;
        const face = steer ? Math.atan2(stick[0], stick[1]) : Math.atan2(k[4], k[5]);
        let dr = face - o.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        o.g.rotation.y += dr * Math.min(1, dt * 14);
        const speed = i === me() && disp[i] ? Math.hypot(disp[i].vx, disp[i].vy) : Math.hypot(k[2], k[3]);
        // a waddle while running, flat on the back when knocked, crouched while packing
        o.step += dt * speed * 3.2;
        o.body.rotation.z = knocked ? 0 : Math.sin(o.step) * Math.min(0.15, speed * 0.04);
        o.body.rotation.x += ((knocked ? -1.45 : packing ? 0.35 : 0) - o.body.rotation.x) * Math.min(1, dt * 12);
        o.body.position.y = knocked ? 0.3 : Math.abs(Math.sin(o.step)) * Math.min(0.08, speed * 0.02);
        o.ball.visible = !!packing;
        if (packing) o.ball.scale.setScalar(i === me() && packAt ? 1 + Math.min(1, (now - packAt) / 1000 / v.bigHold) * 0.7 : 1.3);
        o.arm.rotation.x = now - o.throwAt < 220 ? -1.6 + (now - o.throwAt) / 220 * 2.5 : 0.9;
        // #153 snowed in: the ice grows up from the feet, the kid frosts over and shivers, a countdown ring over the
        // head melts away, the facets crack in the last second, then the block bursts into shards
        const fT = v.frozenT || 3, left = k[8];
        o.frz = frozen ? Math.min(1, o.frz + dt / 0.3) : 0;
        if (o.wasFrozen && !frozen && st === 'play') { shatter(x, y); SN.crack(x, y); burst(x, 1, y, 16, ['#ffffff', '#bfeaff'], 2.2); }
        o.wasFrozen = frozen;
        o.ice.visible = frozen;
        if (frozen) {
          const e = 1 - (1 - o.frz) ** 3;
          o.ice.scale.set(0.7 + 0.3 * e, Math.max(0.02, e), 0.7 + 0.3 * e);
          o.ice.rotation.y = i * 1.7;
          const thaw = clamp(1 - left / 1.0, 0, 1);
          o.cracks.material.opacity = 0.4 + 0.6 * thaw;
          o.cracks.visible = true;
          if (thaw > 0 && !calm() && Math.random() < dt * 10) burst(x + (Math.random() - 0.5) * 0.8, 0.5 + Math.random() * 1.2, y + (Math.random() - 0.5) * 0.8, 1, ['#9fd8ff'], 0.15);
          o.g.position.x += Math.sin(now / 28 + i) * 0.025 * (1 - thaw * 0.5);
        }
        // frosted while frozen, a white flash and a lean back when hit
        const hitT = (now - o.hitAt) / 260;
        o.coat.color.copy(o.coatBase).lerp(FROST, frozen ? 0.6 * o.frz : k[17] > 0 ? 0.35 : 0);
        o.flame.visible = !frozen && k[15] >= (v.streak || 3);
        if (o.flame.visible) o.flame.scale.setScalar(0.42 + 0.05 * Math.sin(now / 90 + i));
        o.coat.emissive.copy(hitT < 1 ? WHITE : k[17] > 0 && !frozen ? FROST : WHITE).multiplyScalar(hitT < 1 ? 0.55 * (1 - hitT) : frozen ? 0.08 : k[17] > 0 ? 0.22 : 0);
        if (k[17] > 0 && !frozen && !calm() && Math.random() < dt * 10) burst(x + (Math.random() - 0.5) * 0.9, 0.5 + Math.random() * 0.8, y + (Math.random() - 0.5) * 0.9, 1, ['#bfeaff', '#e8f6ff'], 0.35);
        if (hitT < 1 && !frozen && !knocked) o.body.rotation.x -= Math.sin(hitT * Math.PI) * 0.45;
        o.splats.forEach((m, n) => { m.visible = n < k[7] && !frozen; });
        o.clockG.visible = frozen;
        if (frozen) { const fr = clamp(left / fT, 0, 1); o.clockRing.geometry.setDrawRange(0, Math.ceil(32 * fr) * 6); }
        // ⛄ the giant rolls ahead of you
        o.giant.visible = k[11] > 0.04;
        const lethalGiant = k[11] >= 0.5;
        o.giantRing.visible = lethalGiant;
        if (o.giant.visible) {
          const r = v.giantR * k[11];
          o.giant.scale.setScalar(r / KID); o.giant.position.set(0, r / KID, (v.body + r) / KID);   // the kid is drawn KID× bigger
          o.roll += dt * speed / Math.max(0.1, r); o.giant.rotation.x = o.roll;
          if (lethalGiant) {
            const gx = x + k[4] * (v.body + r), gy = y + k[5] * (v.body + r);
            o.giantRing.position.set(gx, 0.03, gy);
            o.giantRing.scale.setScalar(r * 1.15 * (1 + 0.08 * Math.sin(now / 120)));
            if (st === 'play' && speed > 0.8 && !calm() && Math.random() < dt * 16) burst(gx, 0.08, gy, 2, ['#ffffff', '#dceeff'], 1.2);
          }
        }
        o.pipBox.position.set(x, 0, y);
        o.pipBox.quaternion.copy(camera.quaternion).premultiply(unturn);
        o.pipBox.position.y = knocked ? -0.9 : 0;
        o.pips.forEach((m, n) => { m.material = n < k[7] ? pipOn : pipOff; m.visible = !frozen && n < (v.waveMode && v.team[i] === 1 ? 2 : v.pips); });
        o.ammoOrbs.forEach((m, n) => {
          m.visible = !frozen && !knocked && n < k[6];
          if (m.visible) {
            const a = now / 900 + n * (Math.PI * 2 / 3);
            m.position.set(Math.cos(a) * 0.56, 0.65 + 0.05 * Math.sin(now / 300 + n), Math.sin(a) * 0.56);
          }
        });
        o.shadow.position.set(x, 0.015, y);
        if (o.ring) { o.ring.position.set(x, 0.02, y); if (!o.ring.userData.team) o.ring.material.opacity = 0.55 + 0.3 * Math.sin(now / 250); }
        if (o.arrow) { o.arrow.visible = !knocked; o.arrow.position.y = 2.15 + 0.12 * Math.sin(now / 220); o.arrow.rotation.y += dt * 2; }
        const hp = (now - o.hitAt) / 750;
        o.hitPop.visible = hp < 1;
        if (o.hitPop.visible) {
          const dbl = o.hitBadge === '2x';
          o.hitPop.material = hitBadgeMat(dbl);
          o.hitPop.position.y = 2.55 + hp * 0.85;
          o.hitPop.scale.setScalar((dbl ? 0.92 : 0.74) * Math.min(1, (1 - hp) * 3));
        }
        // footprints every half step
        if (st === 'play' && speed > 0.8 && o.last && Math.hypot(x - o.last[0], y - o.last[1]) > 0.42) {
          o.side = -(o.side || 1); footprint(x, y, k[4], k[5], o.side); o.last = [x, y];
        } else if (!o.last) o.last = [x, y];
        if (st === 'play' && !calm()) {
          if (onIce(x, y) && speed > 1.2 && Math.random() < dt * 18) burst(x, 0.06, y, 2, ['#e8f6ff', '#bfeaff'], 1.4);
          else if (speed > 2 && Math.random() < dt * 6) burst(x, 0.05, y, 1, ['#ffffff'], 0.8);
        }
      });
      for (let owner = 0; owner < 2; owner++) {
        const marker = flagMarkers[owner], base = flagBases[owner];
        base.visible = !!snap.flags;
        if (snap.flags) base.position.set(v.flagHomes[owner][0], 0.025, v.flagHomes[owner][1]);
        marker.visible = !!snap.flags;
        if (!snap.flags) continue;
        const carrier = snap.flags[owner], home = v.flagHomes[owner];
        const [x, y] = carrier >= 0 ? pos(carrier, now) : home;
        marker.position.set(x, carrier >= 0 ? 1.7 : 0, y);
      }
      syncBalls(now);
      if (flakes) {
        const a = fGeo.attributes.position.array;
        for (let k = 0; k < a.length; k += 3) {
          a[k + 1] -= dt * (0.7 + (k % 7) * 0.08); a[k] += Math.sin(now / 1500 + k) * dt * 0.2;
          if (a[k + 1] < 0) a[k + 1] += 14;
        }
        fGeo.attributes.position.needsUpdate = true;
      }
      tickPuffs(dt); tickPrints(dt); tickShards(dt);
      renderer.render(scene, camera);
    }
    // #178 the hill and crown, gifts, decoys and slush, from the latest state
    const holdCol = new T.Color();
    function drawExtras(now, dt, v) {
      giftNext.visible = !!snap.gn;
      if (snap.gn) { giftNext.position.set(snap.gn[0], 0.04, snap.gn[1]); giftNext.scale.setScalar(1 + 0.5 * Math.max(0, snap.gn[2]) / 2.5); giftNextMat.opacity = 0.4 + 0.3 * Math.sin(now / 120); }
      const h = snap.h;
      if (h) {
        const open = !!h[0], soon = !open && h[4] > 0 && h[4] < 15, moving = open && h[8] > 0;
        if (h.length > 6) hill.position.set(h[5], 0, h[6]);
        hill.visible = true;
        const pulse = 0.5 + 0.5 * Math.sin(now / 220);
        hillMat.opacity = moving ? 0.15 : open ? (h[3] ? 0.55 + 0.35 * Math.sin(now / (h[3] === 1 ? 90 : 180)) : 0.75) : soon ? 0.3 + 0.2 * pulse : 0.12;
        const tint = open && h[3] ? (h[3] === 1 ? 0xff5566 : 0xff9f1c) : 0xffd23f;
        hillMat.color.setHex(tint); floorMat.color.setHex(tint);
        floorMat.opacity = moving ? 0 : open ? 0.14 + 0.06 * pulse : 0.05;
        beam.visible = open && !moving; beamMat.opacity = 0.14 + 0.08 * pulse;
        nextRing.visible = moving;
        if (moving) {
          const r = (v.hillR || 1.5) * (1 + 0.12 * pulse);
          nextRing.position.set(h[9], 0.04, h[10]); nextRing.scale.setScalar(r); nextMat.opacity = 0.45 + 0.4 * pulse;
        }
        crown.visible = open || soon;
        if (crown.visible) {
          crown.rotation.y += dt * 1.2;
          let tx = h.length > 6 ? h[5] : v.hill[0], ty = h.length > 6 ? h[6] : v.hill[1], th = 2.2 + 0.12 * Math.sin(now / 300);
          if (!open) th = 2.2 + Math.max(0, (h[4] - (now - gotAt) / 1000)) * 0.6;
          else if (moving) {   // an arc from the old hill to the next one
            const f = clamp(1 - (h[8] - (now - gotAt) / 1000) / (v.crownMove || 4), 0, 1);
            tx = h[5] + (h[9] - h[5]) * f; ty = h[6] + (h[10] - h[6]) * f; th = 2.2 + Math.sin(f * Math.PI) * 5;
            crownAt.x = tx; crownAt.y = ty;
          } else if (h[7] >= 0 && snap.k[h[7]]) { [tx, ty] = pos(h[7], now); th = 2.6 * KID; }   // worn over the holder's head
          const c = moving ? 1 : Math.min(1, dt * 10);
          crownAt.x += (tx - crownAt.x) * c; crownAt.y += (ty - crownAt.y) * c; crownAt.h += (th - crownAt.h) * c;
          crown.position.set(crownAt.x, crownAt.h, crownAt.y);
          crown.scale.setScalar(h[7] >= 0 && !moving ? 1.25 : 1.6);
        }
        const prog = open && !moving ? Math.max(0, Math.min(1, h[2])) : 0;
        holdRing.visible = prog > 0.01;
        if (holdRing.visible) {
          holdRing.geometry.setDrawRange(0, Math.ceil(48 * prog) * 6);
          holdCol.set(v.teams ? TEAM_COL[h[1]] ?? '#ffd23f' : h[1] >= 0 ? colorOf(h[1]) : '#ffd23f'); holdMat.color.copy(holdCol);
        }
      } else hill.visible = false;
      const ap = aimPreview(now);
      aimRing.visible = !!ap;
      if (ap) { aimRing.position.set(ap.x, 0.045, ap.y); aimRing.scale.setScalar(ap.r * (1 + 0.06 * Math.sin(now / 150))); aimMat.color.set(ap.col); }
      giftPool.forEach((o, n) => {
        const gi = snap.g[n];
        o.g.visible = o.glow.visible = !!gi;
        if (!gi) return;
        o.glow.position.set(gi[1], 0.025, gi[2]); o.glow.scale.setScalar(1 + 0.15 * Math.sin(now / 200 + n));
        if (o.kind !== gi[3]) { o.kind = gi[3]; o.box.material = giftMats[gi[3]] || giftMats[1]; o.tag.material = emojiMat(ITEM[gi[3]]?.e || '🎁'); }
        o.g.position.set(gi[1], 0.3 + 0.08 * Math.sin(now / 260 + n), gi[2]);
        o.g.rotation.y = now / 700 + n;
      });
      decoyPool.forEach((o, n) => {
        const d = snap.dc[n];
        o.g.visible = !!d;
        if (!d) return;
        if (o.id !== d[0]) { o.id = d[0]; o.g.rotation.y = Math.random() * 6.28; o.scarf.material = kids[d[3]]?.coat || white; }
        o.g.position.set(d[1], 0, d[2]);
        o.body.rotation.z = d[4] < 2 ? 0.25 : Math.sin(now / 500 + n) * 0.04;   // wobbly once it's been hit
      });
      slushPool.forEach((m, n) => {
        const p = snap.sl[n];
        m.visible = !!p;
        if (!p) return;
        const left = p[2] - (now - gotAt) / 1000, r = (v.slushR || 1.6) * Math.min(1, Math.max(0.2, left / 1.0));
        m.position.set(p[0], 0.018 + n * 0.001, p[1]); m.scale.setScalar(r);
        if (m.userData.ripple) {
          const rip = (now / 700 + n * 0.37) % 1;
          m.userData.ripple.scale.setScalar(0.35 + rip * 0.65);
          m.userData.ripple.material.opacity = (1 - rip) * 0.5;
        }
      });
    }
    // #178 compile every shader the game can need once, while the countdown runs: the first snow-in, ice ball or
    // giant used to build its program mid-fight (a visible hitch on a weak phone)
    let compiled = false;
    function precompile() {
      compiled = true;
      const shown = [];
      field.traverse((o) => { if (!o.visible) { shown.push(o); o.visible = true; } });
      try { renderer.compile(scene, camera); } catch {}
      for (const o of shown) o.visible = false;
    }
    function puff(x, y, n, col) { burst(x, 0.25, y, n, col ? ['#ffffff', '#e8f1ff', col] : ['#ffffff', '#e8f1ff'], 2.6); }
    function impactFort(fi) { if (forts[fi]) forts[fi].impactAt = performance.now(); }
    function crumble(fi) {
      const [x, y, horiz] = V().forts[fi], L = V().fortLen;
      for (let k = 0; k < 5; k++) { const t = (k / 4 - 0.5) * L; burst(x + (horiz ? t : 0), 0.6, y + (horiz ? 0 : t), 10, ['#ffffff', '#dfe9f5'], 3.5); }
      shake(0.2);
    }
    function sparkle(fi) { const [x, y] = V().forts[fi]; burst(x, 1.2, y, 14, ['#bfeaff', '#ffffff'], 1.5); }
    function sparkleAt(x, y, col) { burst(x, 0.6, y, 12, [col || '#ffd23f', '#ffffff'], 1.6); }
    function freeze(j) { const [x, y] = pos(j, performance.now()); burst(x, 1, y, 28, ['#bfeaff', '#ffffff', '#7fd0ff'], 3); }
    function windup(i) { if (kids[i]) kids[i].throwAt = performance.now(); }
    function hitKid(j, _x, _y, heavy) { if (kids[j]) { kids[j].hitAt = performance.now(); kids[j].hitBadge = heavy ? '2x' : '+1'; } }
    const shake = (a) => GL3.shake(camera, a);
    // (#178) free everything this view made, not only the context: geometries, materials and their canvas textures
    function dispose() {
      disposed = true;
      crackMat.dispose();
      fortMat.dispose();
      const seen = new Set(), free = (x) => { if (x && !seen.has(x)) { seen.add(x); x.dispose?.(); } };
      try {
        scene.traverse((o) => { free(o.geometry); for (const m of [].concat(o.material || [])) { free(m.map); free(m); } });
        for (const k in emojiTex) { free(emojiTex[k].map); free(emojiTex[k]); }
        for (const m of [landMat, dangerMat, allyMat, iceLandMat, slushLandMat, ...scarfMats, ...trailMats]) free(m);
      } catch {}
      stg.dispose(); renderer.dispose(); renderer.domElement.remove();
    }
    resize();
    const stats = () => ({ geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures, calls: renderer.info.render.calls, prog: renderer.info.programs?.length, pr: renderer.getPixelRatio() });
    return { draw, resize, dispose, shake, puff, impactFort, crumble, sparkle, sparkleAt, freeze, windup, hitKid, stats };
  }

  // ---------- flat fallback (no WebGL): a top-down field
  function make2d(stage) {
    const canvas = document.createElement('canvas'); stage.prepend(canvas);
    const g = canvas.getContext('2d');
    if (!g) { stage.append('Your browser cannot draw this game.'); return null; }
    rot = false;
    const puffs = [];
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2), v = V(); if (!v) return;
      const w = stage.clientWidth || 320, h = stage.clientHeight || 240;
      rot = w / h < 0.95;
      const fieldW = 2 * (rot ? v.ah : v.aw) + 1, fieldH = 2 * (rot ? v.aw : v.ah) + 1;
      const k = Math.min(w / fieldW, h / fieldH);
      canvas.style.width = `${k * fieldW}px`; canvas.style.height = `${k * fieldH}px`;
      canvas.width = Math.round(k * fieldW * dpr); canvas.height = Math.round(k * fieldH * dpr);
    }
    function draw(now) {
      if (!canvas.width) resize();
      const v = V(), W = rot ? canvas.height : canvas.width, H = rot ? canvas.width : canvas.height;
      const k = W / (2 * v.aw + 1), X = (x) => W / 2 + x * k, Y = (y) => H / 2 + y * k;
      g.save();
      if (rot) { g.translate(0, canvas.height); g.rotate(-Math.PI / 2); }
      const textAt = (text, x, y) => { g.save(); g.translate(x, y); if (rot) g.rotate(Math.PI / 2); g.fillText(text, 0, 0); g.restore(); };
      g.fillStyle = '#f2f7ff'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#c6d6ea'; g.lineWidth = 0.1 * k; g.strokeRect(X(-v.aw), Y(-v.ah), 2 * v.aw * k, 2 * v.ah * k);
      if (v.ice) {   // ⛸️ the pond
        g.fillStyle = '#bfe4ff'; g.strokeStyle = '#ffffff'; g.lineWidth = 0.12 * k;
        g.beginPath(); g.ellipse(X(v.ice[0]), Y(v.ice[1]), v.ice[2] * k, v.ice[3] * k, 0, 0, 7); g.fill(); g.stroke();
      }
      const h = snap.h;
      if (h && v.hill) {   // 👑 the hill: a gold ring, an arc for whoever's holding it, the crown over its holder (#181–#183)
        const open = !!h[0], moving = open && h[8] > 0, hx = X(h.length > 6 ? h[5] : v.hill[0]), hy = Y(h.length > 6 ? h[6] : v.hill[1]), R = v.hillR * k;
        const pulse = 0.5 + 0.5 * Math.sin(now / 220);
        if (open && !moving) { g.fillStyle = `rgba(255,210,63,${0.12 + 0.08 * pulse})`; g.beginPath(); g.arc(hx, hy, R, 0, 7); g.fill(); }
        g.strokeStyle = moving ? 'rgba(224,168,0,0.25)' : open ? (h[3] === 1 ? '#ff5566' : h[3] ? '#ff9f1c' : '#e0a800') : 'rgba(224,168,0,0.3)'; g.lineWidth = 0.12 * k;
        g.beginPath(); g.arc(hx, hy, R, 0, 7); g.stroke();
        if (open && !moving && h[2] > 0.01) {
          g.strokeStyle = v.teams ? TEAM_COL[h[1]] ?? '#e0a800' : h[1] >= 0 ? colorOf(h[1]) : '#e0a800'; g.lineWidth = 0.22 * k;
          g.beginPath(); g.arc(hx, hy, R + 0.15 * k, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, h[2])); g.stroke();
        }
        let cx = hx, cy = hy, cs = 0.9;
        if (moving) {
          const nx = X(h[9]), ny = Y(h[10]), f = clamp(1 - (h[8] - (now - gotAt) / 1000) / (v.crownMove || 4), 0, 1);
          g.setLineDash([0.3 * k, 0.2 * k]); g.strokeStyle = `rgba(224,168,0,${0.5 + 0.4 * pulse})`; g.lineWidth = 0.14 * k;
          g.beginPath(); g.arc(nx, ny, R * (1 + 0.1 * pulse), 0, 7); g.stroke(); g.setLineDash([]);
          g.font = `bold ${0.8 * k}px sans-serif`; g.fillStyle = '#6b4b00'; g.textAlign = 'center'; g.textBaseline = 'middle';
          textAt(String(Math.max(1, Math.ceil(h[8] - (now - gotAt) / 1000))), nx, ny);
          cx = hx + (nx - hx) * f; cy = hy + (ny - hy) * f - Math.sin(f * Math.PI) * 2 * k;
        } else if (open && h[7] >= 0 && snap.k[h[7]]) { const [px, py] = pos(h[7], now); cx = X(px); cy = Y(py) - v.body * k * 2.3; cs = 0.75; }
        if (open || (h[4] > 0 && h[4] < 15)) { g.font = `${cs * k}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; textAt('👑', cx, cy); }
      }
      if (snap.flags && v.flagHomes) snap.flags.forEach((carrier, owner) => {
        g.strokeStyle = TEAM_COL[owner]; g.lineWidth = .12 * k; g.beginPath();
        g.arc(X(v.flagHomes[owner][0]), Y(v.flagHomes[owner][1]), k, 0, 7); g.stroke();
        const [x, y] = carrier >= 0 ? pos(carrier, now) : v.flagHomes[owner];
        g.fillStyle = TEAM_COL[owner]; g.beginPath(); g.arc(X(x), Y(y), .65 * k, 0, 7); g.fill();
        g.font = `${.8 * k}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; textAt('🚩', X(x), Y(y));
      });
      const ap = aimPreview(now);
      if (ap) { g.setLineDash([0.2 * k, 0.15 * k]); g.strokeStyle = ap.col === '#ffffff' ? '#7890b0' : ap.col; g.lineWidth = 0.1 * k; g.beginPath(); g.arc(X(ap.x), Y(ap.y), ap.r * k, 0, 7); g.stroke(); g.setLineDash([]); }
      for (const p of snap.sl) { g.fillStyle = 'rgba(120,135,160,0.45)'; g.beginPath(); g.arc(X(p[0]), Y(p[1]), (v.slushR || 1.6) * k, 0, 7); g.fill(); }
      if (v.heap) { g.fillStyle = 'rgba(240,248,255,0.9)'; g.strokeStyle = '#9fd3ff'; g.lineWidth = 0.06 * k; g.beginPath(); g.arc(X(v.heap[0]), Y(v.heap[1]), (v.heapR || 0.9) * k, 0, 7); g.fill(); g.stroke(); }
      if (snap.gn) { g.strokeStyle = '#ff7ad9'; g.lineWidth = 0.08 * k; g.setLineDash([0.15 * k, 0.1 * k]); g.beginPath(); g.arc(X(snap.gn[0]), Y(snap.gn[1]), 0.55 * k, 0, 7); g.stroke(); g.setLineDash([]); }
      if (v.giants) snap.p.forEach((pv, pi) => {
        g.fillStyle = `rgba(150,205,255,${0.15 + 0.35 * pv})`; g.beginPath(); g.arc(X(v.patches[pi][0]), Y(v.patches[pi][1]), v.patchR * k * (0.4 + 0.6 * pv), 0, 7); g.fill();
      });
      v.forts.forEach(([x, y, horiz], fi) => {
        if (fi >= (v.bankStart ?? v.forts.length) && !snap.bankBuilt?.[fi - v.bankStart]) return;
        const hp = snap.f[fi], w = (horiz ? v.fortLen : v.fortThick) * k, h = (horiz ? v.fortThick : v.fortLen) * k;
        const isBank = fi >= (v.bankStart ?? v.forts.length);
        const rem = !isBank && hp <= 0 && snap.fr?.[fi] != null ? snap.fr[fi] - (now - gotAt) / 1000 : 99;
        const flash = hp <= 0 && rem <= 1.5 && Math.floor(now / 110) % 2 === 0;
        g.fillStyle = hp > 0 ? `rgba(120,150,190,${0.35 + 0.65 * hp / v.fortHp})` : flash ? 'rgba(255,210,63,0.55)' : 'rgba(120,150,190,0.15)';
        g.fillRect(X(x) - w / 2, Y(y) - h / 2, w, h);
      });
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const gi of snap.g) {
        g.fillStyle = ITEM[gi[3]]?.col || '#fff'; g.strokeStyle = '#4a5a78'; g.lineWidth = 0.05 * k;
        g.fillRect(X(gi[1]) - 0.25 * k, Y(gi[2]) - 0.25 * k, 0.5 * k, 0.5 * k); g.strokeRect(X(gi[1]) - 0.25 * k, Y(gi[2]) - 0.25 * k, 0.5 * k, 0.5 * k);
        g.font = `${0.6 * k}px sans-serif`; g.fillStyle = '#000'; textAt(ITEM[gi[3]]?.e || '🎁', X(gi[1]), Y(gi[2]) - 0.6 * k);
      }
      for (const d of snap.dc) {
        g.fillStyle = '#fff'; g.strokeStyle = '#7890b0'; g.lineWidth = 0.05 * k;
        for (const [r, oy] of [[0.36, 0.15], [0.24, -0.3]]) { g.beginPath(); g.arc(X(d[1]), Y(d[2] + oy), r * k, 0, 7); g.fill(); g.stroke(); }
        g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(X(d[1]) + 0.12 * k, Y(d[2] - 0.3), 0.06 * k, 0, 7); g.fill();
      }
      for (const b of snap.b) {
        const p = ballAt(b, now);
        const trailColor = TRAIL_COLORS[snap.k[b[7]]?.[24] || 0];
        if (trailColor && !calm()) {
          const previous = ballAt(b, now - 180);
          g.strokeStyle = trailColor; g.lineWidth = .12 * k; g.beginPath();
          g.moveTo(X(previous.x), Y(previous.y) - previous.h * k * .5); g.lineTo(X(p.x), Y(p.y) - p.h * k * .5); g.stroke();
        }
        g.fillStyle = nearMe(b, now) ? 'rgba(255,50,80,0.35)' : friendly(b) ? 'rgba(47,211,166,0.3)' : 'rgba(30,50,90,0.2)';
        g.beginPath(); g.arc(X(b[2]), Y(b[3]), v.splash[b[6] ? 1 : 0] * k * (0.35 + 0.65 * p.f), 0, 7); g.fill();
        g.fillStyle = b[9] === 1 ? '#9fe0ff' : b[9] === 2 ? '#8d9db3' : '#fff'; g.strokeStyle = '#7890b0'; g.lineWidth = 0.04 * k;
        g.beginPath(); g.arc(X(p.x), Y(p.y) - p.h * k * 0.5, (b[6] ? 0.22 : b[9] ? 0.17 : 0.13) * k * (1 + p.h * 0.15), 0, 7); g.fill(); g.stroke();
      }
      snap.k.forEach((s, i) => {
        const p = ctx.player(v.seats[i]); if (!p || p.eliminated || (v.roundMode && (s[25] ?? 3) <= 0)) return;
        const [x, y] = pos(i, now), r = v.body * k;
        if (s[11] > 0.04) {
          const gx = X(x + s[4] * (v.body + v.giantR * s[11])), gy = Y(y + s[5] * (v.body + v.giantR * s[11])), gr = v.giantR * s[11] * k;
          g.fillStyle = '#fff'; g.strokeStyle = s[11] >= 0.5 ? '#ff6b5a' : '#9ab'; g.lineWidth = s[11] >= 0.5 ? 2.5 : 1.5;
          g.beginPath(); g.arc(gx, gy, gr, 0, 7); g.fill(); g.stroke();
        }
        g.fillStyle = colorOf(i); g.strokeStyle = v.teams ? TEAM_COL[v.team[i]] : i === v.me ? '#000' : '#0006'; g.lineWidth = r * (v.teams ? 0.35 : 0.25);
        g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fill(); g.stroke();
        if (LOOK_COLORS[s[23] || 0]) { g.strokeStyle = LOOK_COLORS[s[23]]; g.lineWidth = r * .24; g.beginPath(); g.arc(X(x), Y(y), r * .65, 0, 7); g.stroke(); }
        g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + s[4] * v.body), Y(y + s[5] * v.body)); g.stroke();
        if (s[8] > 0) {
          // an ice crystal round them and a countdown arc
          const cx = X(x), cy = Y(y), R = r * 1.45;
          g.fillStyle = 'rgba(170,225,255,0.55)'; g.strokeStyle = '#e8f8ff'; g.lineWidth = r * 0.18;
          g.beginPath(); for (let n = 0; n < 6; n++) { const a = n / 6 * Math.PI * 2 + Math.PI / 6; g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); } g.closePath(); g.fill(); g.stroke();
          g.strokeStyle = '#ffffffaa'; g.lineWidth = r * 0.08; g.beginPath();
          for (let n = 0; n < 3; n++) { const a = n / 3 * Math.PI; g.moveTo(cx - Math.cos(a) * R * 0.7, cy - Math.sin(a) * R * 0.7); g.lineTo(cx + Math.cos(a) * R * 0.7, cy + Math.sin(a) * R * 0.7); } g.stroke();
          g.strokeStyle = '#3a8dff'; g.lineWidth = r * 0.28; g.beginPath(); g.arc(cx, cy - R * 1.45, r * 0.45, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, s[8] / (v.frozenT || 3))); g.stroke();
        }
        if (v.waveMode && v.team[i] === 1) { g.font = `${r * 1.5}px ${EMOJI_FONT}`; textAt('☃️', X(x), Y(y)); }
        if (s[9] > 0) { g.fillStyle = '#472c67'; g.font = `${r * 1.4}px sans-serif`; textAt('💫', X(x), Y(y)); }
        else if (s[14] < 0.99 && !(s[17] > 0)) { g.strokeStyle = '#54677b'; g.lineWidth = r * 0.25; g.setLineDash([r * 0.4, r * 0.25]); g.beginPath(); g.arc(X(x), Y(y), r * 1.25, 0, 7); g.stroke(); g.setLineDash([]); }
        if (s[17] > 0 && !(s[8] > 0)) { g.strokeStyle = '#9fe0ff'; g.lineWidth = r * 0.2; g.beginPath(); g.arc(X(x), Y(y), r * 1.25, 0, 7); g.stroke(); }
        if (s[15] >= (v.streak || 3)) { g.font = `${r * 1.1}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; textAt('🔥', X(x) + r * 1.3, Y(y) - r * 1.3); }
        g.fillStyle = '#3a8dff';
        for (let n = 0; n < s[7]; n++) { g.beginPath(); g.arc(X(x) + (n - 1) * r * 0.6, Y(y) - r * 1.6, r * 0.2, 0, 7); g.fill(); }
      });
      for (let j = puffs.length - 1; j >= 0; j--) {
        const p = puffs[j], t = (now - p.at) / 500;
        if (t >= 1) { puffs.splice(j, 1); continue; }
        g.globalAlpha = 1 - t; g.strokeStyle = p.col; g.lineWidth = 0.12 * k;
        g.beginPath(); g.arc(X(p.x), Y(p.y), p.size * k * Math.sqrt(t) + 1, 0, 7); g.stroke();
      }
      g.globalAlpha = 1;
      g.restore();
    }
    const puff = (x, y, n, col) => puffs.push({ x, y, size: 0.4 + n * 0.03, col: col || '#8aa4c8', at: performance.now() });
    resize();
    return { draw, resize, dispose() {}, puff };
  }

  const turnText = (s) => s.phase !== 'playing' ? null : s.snowball.roundMode ? '🏆 Three-life rounds — first to two wins' : s.snowball.waveMode ? '☃️ Defend together against the creatures' : s.snowball.flagMode ? '🚩 Capture the opposing flag' : '❄️ Snowball fight — most snow-ins wins';
  const myMove = (s) => s.phase === 'playing' && s.snowball.st === 'play' && s.snowball.me != null && (!s.snowball.roundMode || (s.snowball.k[s.snowball.me]?.[25] ?? 3) > 0);

  const stats = () => ({ gl: gl?.stats?.() ?? null, flat: !!flat, disp: disp.length, balls: snap?.b?.length ?? 0 });   // (for checks)
  return { mount, render, unmount, fast, turnText, myMove, focus: true, stats };
})();
