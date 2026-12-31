// Star Guard: the server runs the sky (aliens, shots, power-ups) and streams snapshots ~20 times a second over
// the fast channel. This module draws the sky on a canvas, predicts the viewer's own ship so steering feels
// instant, and sends the finger's x position (~30/s). Drag to steer; the ship fires by itself.
UI.starguard = (() => {
  let S, ctx, canvas, g2, raf = 0, ro = null, net = null;
  const DRAG_GAIN = 1.25;   // a finger's slide moves the ship a little further than the finger (#674)
  let grab = null, own = null, target = null, lastSent = 0, shown = [], bossShown = null, keys = {}, keyHandler = null, keyUp = null, blurHandler = null, pointerId = null;
  let lastLives = null, flash = 0, prevAl = [], prevPu = [], prevUfo = null, lastUfoSnap = null, hadBoss = false, lastSnap = null, lastFrame = 0, ownAlive = null, lastOwnShots = null, lastImpact = 0, lastPickupEvent = null;
  // what this screen adds between snapshots: eased aliens (by uid), ship motion, the sky's scroll, the boss's end
  let crowd = new Map(), craft = [], scroll = 0, warp = 1, skyFrom = 0, skyTo = 0, skyMix = 1, bossHit = -1e9, bossHp = null, bossEnd = null, charged = false, breachWarned = 0, lastTing = 0, bossBar = null, crowdAt = new Map();
  const fx = Fx2D.create({ cap: 260 }), KIND_COLOR = ['#7bd88f', '#ffb703', '#ff5d8f'], KIND_POINTS = [10, 20, 30];
  const SPEED = 1.1;  // must match SHIP_SPEED in games/starguard.py
  const POWER_SECS = 9;  // must match POWER_SECS there: how full a power-up's time bar is
  const $ = (id) => document.getElementById(id);
  const POWERS = { rapid: '⚡', spread: '🔱', shield: '🛡️', life: '❤️', bomb: '💣' };
  const POWER_NAMES = { rapid: 'Rapid', spread: 'Spread', shield: 'Shield', life: 'Life', bomb: 'Bomb' };
  const POWER_COLOR = { rapid: '#ffd166', spread: '#b388ff', shield: '#7bdff2', life: '#ff6b81', bomb: '#ff9f5a' };
  const animationsOn = () => typeof motionOK !== 'function' || motionOK();
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

  // ---------- sound: soft, short and panned to where it happens (Snd in sfx.js); a plain blip where that kit is missing
  const live = () => S?.phase === 'playing' && !S.paused && !document.hidden;
  function sound(plain, x, fn, room = 0.25) {
    if (typeof Snd === 'undefined') { ctx.sfx?.(plain); return; }
    Snd.play((t, K) => fn(K, K.at({ pan: (x - 0.5) * 1.3, room: 'hall', send: room }), t));
  }
  // (browsers refuse, and log it, until the page has been tapped once)
  const rumble = (pattern) => { if (live() && typeof buzz === 'function' && navigator.userActivation?.hasBeenActive !== false) buzz(pattern); };
  const snd = {
    laser: (x) => sound('sglaser', x, (K, d, t) => { K.sweep(d, t, { f0: 820, f1: 360, dur: 0.075, vol: 0.026, type: 'triangle', attack: 0.004 }); K.burst(d, t, { f: 2600, q: 1.4, vol: 0.018, tau: 0.008 }); }, 0.1),
    pop: (x, kind) => sound('sgimpact', x, (K, d, t) => { K.burst(d, t, { f: kind === 1 ? 700 : 1100, f1: 260, q: 0.7, vol: 0.15, tau: 0.035 }); K.mode(d, t, kind === 2 ? 240 : kind === 1 ? 130 : 185, 0.09, 0.05, { f1: 80 }); }),
    ting: (x) => sound('tick', x, (K, d, t) => { K.mode(d, t, 1250, 0.022, 0.03); K.mode(d, t, 1980, 0.012, 0.02); }, 0.15),
    wreck: (x) => sound('groan', x, (K, d, t) => { K.burst(d, t, { type: 'lowpass', f: 900, f1: 90, vol: 0.5, tau: 0.14, buf: 'brown' }); K.sweep(d, t, { f0: 260, f1: 48, dur: 0.45, vol: 0.13, type: 'triangle' }); }, 0.5),
    charge: (x) => sound('tick', x, (K, d, t) => K.sweep(d, t, { f0: 130, f1: 420, dur: 0.55, vol: 0.05, type: 'triangle', attack: 0.45 })),
    blast: (x) => sound('boom', x, (K, d, t) => { K.burst(d, t, { type: 'lowpass', f: 1300, f1: 70, vol: 0.62, tau: 0.2, buf: 'brown' }); K.sweep(d, t, { f0: 130, f1: 34, dur: 0.6, vol: 0.18 }); }, 0.6),
    warn: () => sound('tick', 0.5, (K, d, t) => { for (const k of [0, 0.17]) K.sweep(d, t + k, { f0: 520, f1: 480, dur: 0.12, vol: 0.06, type: 'triangle' }); }),
    respawn: (x) => sound('pop', x, (K, d, t) => K.sweep(d, t, { f0: 180, f1: 620, dur: 0.28, vol: 0.045, type: 'triangle', attack: 0.05 })),
  };

  function mount(main, side) {
    S = null; net = null; own = null; ownAlive = null; lastOwnShots = null; lastImpact = 0; lastPickupEvent = null; target = null; shown = []; bossShown = null; keys = {}; pointerId = null; lastSent = 0; lastFrame = 0; sideKey = ''; lastLives = null; flash = 0; prevAl = []; prevPu = []; prevUfo = null; lastUfoSnap = null; hadBoss = false; lastSnap = null; fx.clear?.();
    crowd = new Map(); craft = []; scroll = 0; warp = 1; skyFrom = skyTo = 0; skyMix = 1; bossHit = -1e9; bossHp = null; bossEnd = null; charged = false; breachWarned = 0; lastTing = 0; bossBar = null; crowdAt = new Map();
    // One strip above the sky: wave, shared lives, running power-ups and the bomb. Its height never changes, so
    // the sky doesn't move under a thumb. The full sentences are there for screen readers.
    const chip = (k) => `<span class="sg-chip" id="sgChip_${k}" style="--c:${POWER_COLOR[k] || '#ff9f5a'}" hidden><span id="sgChipText_${k}"></span><i id="sgChipBar_${k}"></i></span>`;
    main.innerHTML = `<div class="sg"><div class="sg-stage" id="sgStage"><div class="sg-controls">
      <div class="sg-strip"><div class="sg-top"><span id="sgHud" class="sg-hud"></span><span id="sgLives" class="sg-lives" aria-hidden="true"></span><span id="sgStatus" class="sr-only"></span></div>
      <div class="sg-chips"><span id="sgNote" class="sg-note"></span>${['shield', 'rapid', 'spread', 'combo'].map(chip).join('')}<span id="sgPower" class="sr-only"></span><span id="sgIncoming" class="sr-only" aria-live="polite"></span></div></div>
      <button id="sgBomb" class="primary sg-bomb" type="button">💣 Bomb</button></div>
      <canvas id="sgCanvas" aria-label="Star Guard playfield. Use left and right arrows to steer and space to use a bomb."></canvas></div></div>`;
    side.innerHTML = `<div class="panel"><div id="sgSummary" class="sg-summary" hidden></div><div id="sgCrew"></div>
      <p class="hint left" id="sgHint">Drag anywhere to slide your ship: it follows your finger’s slide, so your thumb needn’t cover it (or use ← →). It fires on its own. Space or 💣 drops your bomb.</p></div>`;
    canvas = $('sgCanvas');
    g2 = canvas.getContext?.('2d');
    if (!g2) { $('sgStage').append('Your browser cannot draw this game.'); return; }
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (e) => {
      if (pointerId != null || e.button !== 0 || !S || S.paused || S.phase !== 'playing') return;
      pointerId = e.pointerId; canvas.setPointerCapture?.(e.pointerId);
      // #674: a finger steers relative to where it lands (so it needn't cover the ship); a mouse points straight at the spot
      grab = e.pointerType === 'mouse' ? null : { x: e.clientX, ship: target ?? own ?? 0.5 };
      if (!grab) point(e, true);
    });
    canvas.addEventListener('pointermove', (e) => { if (e.pointerId === pointerId) point(e); });
    canvas.addEventListener('pointerup', (e) => { if (e.pointerId === pointerId) { point(e, true); pointerId = null; } });
    canvas.addEventListener('pointercancel', (e) => { if (e.pointerId === pointerId) pointerId = null; });
    canvas.addEventListener('lostpointercapture', (e) => { if (e.pointerId === pointerId) pointerId = null; });
    $('sgBomb').onclick = () => ctx?.quiet(ctx.act('bomb'));
    keyHandler = (e) => {
      const control = e.target?.closest?.('input, textarea, select, button, [contenteditable="true"]');
      // Arrow keys still steer after clicking Bomb; Space retains the button's native activation.
      if (control && (control !== $('sgBomb') || e.key === ' ' || e.key === 'Enter')) return;
      if (!S || S.paused || S.phase !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.l = true;
      else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.r = true;
      else if (e.key === ' ') { e.preventDefault(); if (!e.repeat && S?.phase === 'playing' && !S.paused && !$('sgBomb').disabled) ctx?.quiet(ctx.act('bomb')); }
      else return;
      e.preventDefault();
    };
    keyUp = (e) => {
      const left = e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a';
      const right = e.key === 'ArrowRight' || e.key.toLowerCase() === 'd';
      const wasHeld = (left && keys.l) || (right && keys.r);
      if (left) keys.l = false;
      if (right) keys.r = false;
      if (wasHeld && target != null && S?.phase === 'playing' && !S.paused && S.starguard.me != null) {
        lastSent = performance.now(); ctx.input({ x: +target.toFixed(4) });
      }
    };
    blurHandler = () => { keys = {}; pointerId = null; };
    addEventListener('keydown', keyHandler); addEventListener('keyup', keyUp);
    addEventListener('blur', blurHandler);
    ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    ro?.observe($('sgStage'));
    addEventListener('resize', resize);
    resize();
    raf = requestAnimationFrame(loop);
  }

  function unmount() {
    cancelAnimationFrame(raf); ro?.disconnect(); sprites.clear();
    removeEventListener('keydown', keyHandler); removeEventListener('keyup', keyUp);
    removeEventListener('blur', blurHandler);
    removeEventListener('resize', resize);
  }

  function resize() {
    const stage = $('sgStage');
    if (!stage || !canvas || !S?.starguard) return;
    const h = S.starguard, ratio = h.H / h.W;
    const top = canvas.getBoundingClientRect().top;
    const available = Number.isFinite(top) ? window.innerHeight - top - 12 : window.innerHeight - 150;
    const width = Math.max(1, Math.min(stage.clientWidth || 320, Math.max(1, available) / ratio, document.body.classList.contains('land') ? 1e4 : 520));  // landscape: only the height limits it
    Fx2D.fit(canvas, width, width * ratio);
    sprites.clear();  // drawn for the old size
  }

  function point(e, force = false) {
    const h = S?.starguard;
    if (!h || h.me == null || S.phase !== 'playing' || S.paused) return;
    const r = canvas.getBoundingClientRect();
    const x = grab ? grab.ship + ((e.clientX - grab.x) / r.width) * h.W * DRAG_GAIN : ((e.clientX - r.left) / r.width) * h.W;
    target = Math.min(h.W - 0.035, Math.max(0.035, x));
    const now = performance.now();
    if (force || now - lastSent > 33) { lastSent = now; ctx.input({ x: +target.toFixed(4) }); }
    e.preventDefault?.();
  }

  function fast(data) { if (!S || (S.phase === 'playing' && !S.paused)) net = { ...data, at: performance.now() }; }

  // ---------- pictures: everything that repeats is drawn once per size, glow included, and stamped from there
  const sprites = new Map();
  const colorOf = (i) => ctx?.player(S.starguard.seats[i])?.color || '#8ecae6';

  function sprite(key, w, h, paint) {
    let c = sprites.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
      const g = c.getContext('2d');
      g.translate(c.width / 2, c.height / 2); g.lineJoin = g.lineCap = 'round';
      paint(g, c);
      sprites.set(key, c);
    }
    return c;
  }
  const stamp = (c, x, y, k = 1) => g2.drawImage(c, x - (c.width * k) / 2, y - (c.height * k) / 2, c.width * k, c.height * k);
  const path = (g, pts, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
  const dot = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const mirror = (g, fn) => { fn(g, 1); g.save(); g.scale(-1, 1); fn(g, -1); g.restore(); };

  // the three aliens, `w` = half a body's width. Two wing poses each; `look`: 0 whole, 1 cracked, 2 struck (white)
  const ALIEN = [
    (g, w, f) => {  // grunt: a round-headed bug with stubby legs that paddle
      const body = g.createLinearGradient(0, -w * 0.7, 0, w * 0.6); body.addColorStop(0, '#b6f5b0'); body.addColorStop(1, '#2fa866');
      g.strokeStyle = '#2b8f5a'; g.lineWidth = w * 0.17;
      mirror(g, () => { g.beginPath(); g.moveTo(w * 0.5, w * 0.2); g.lineTo(w * (f ? 1 : 0.86), w * (f ? 0.42 : 0.66)); g.moveTo(w * 0.24, w * 0.34); g.lineTo(w * (f ? 0.32 : 0.46), w * 0.76); g.stroke(); });
      g.strokeStyle = '#8fe89a'; g.lineWidth = w * 0.09;
      mirror(g, () => { g.beginPath(); g.moveTo(w * 0.22, -w * 0.5); g.lineTo(w * (f ? 0.5 : 0.38), -w * 0.86); g.stroke(); dot(g, w * (f ? 0.5 : 0.38), -w * 0.86, w * 0.09, '#eaffdf'); });
      g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, w * 0.78, w * 0.56, 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff40'; g.beginPath(); g.ellipse(0, -w * 0.28, w * 0.5, w * 0.16, 0, 0, 7); g.fill();
      mirror(g, () => { dot(g, w * 0.3, -w * 0.03, w * 0.2, '#fff'); dot(g, w * 0.27, w * 0.03, w * 0.1, '#10221a'); });
    },
    (g, w, f, look) => {  // tough: a beetle under two armour plates
      g.strokeStyle = '#a8620a'; g.lineWidth = w * 0.15;
      mirror(g, () => { g.beginPath(); for (const [y, r] of [[-0.12, 0.05], [0.2, 0.3]]) { g.moveTo(w * 0.6, y * w); g.lineTo(w * 1.02, (y + r + (f ? 0.1 : -0.06)) * w); } g.stroke(); });
      dot(g, 0, w * 0.4, w * 0.34, '#7a3f08');
      mirror(g, () => { dot(g, w * 0.15, w * 0.52, w * 0.09, '#fff2b8'); g.strokeStyle = '#ffd27a'; g.lineWidth = w * 0.1; g.beginPath(); g.moveTo(w * 0.24, w * 0.66); g.lineTo(w * 0.1, w * 0.84); g.stroke(); });
      const plate = g.createLinearGradient(0, -w * 0.75, 0, w * 0.45); plate.addColorStop(0, '#ffe08a'); plate.addColorStop(0.5, '#ffb703'); plate.addColorStop(1, '#c96f04');
      g.fillStyle = plate; g.strokeStyle = '#7a4306'; g.lineWidth = w * 0.07;
      mirror(g, () => { g.beginPath(); g.moveTo(w * 0.03, -w * 0.7); g.quadraticCurveTo(w * 0.95, -w * 0.62, w * 0.86, w * 0.14); g.quadraticCurveTo(w * 0.6, w * 0.44, w * 0.03, w * 0.3); g.closePath(); g.fill(); g.stroke(); });
      if (look === 1) {  // one hit taken: a chunk gone and the glow showing through
        path(g, [[w * 0.22, -w * 0.72], [w * 0.98, -w * 0.66], [w * 0.82, -w * 0.1], [w * 0.5, -w * 0.3], [w * 0.4, -w * 0.08]]); g.fillStyle = '#5c1f0a'; g.fill();
        g.strokeStyle = '#ff7a3c'; g.lineWidth = w * 0.08; path(g, [[w * 0.22, -w * 0.7], [w * 0.4, -w * 0.08], [w * 0.5, -w * 0.3], [w * 0.8, -w * 0.12]], false); g.stroke();
        g.strokeStyle = '#4a2205'; g.lineWidth = w * 0.07; path(g, [[-w * 0.2, -w * 0.6], [-w * 0.44, -w * 0.22], [-w * 0.28, -w * 0.04], [-w * 0.54, w * 0.24]], false); g.stroke();
      } else { g.fillStyle = '#ffffff66'; g.beginPath(); g.ellipse(-w * 0.42, -w * 0.36, w * 0.24, w * 0.09, -0.5, 0, 7); g.fill(); }
    },
    (g, w, f) => {  // diver: a wasp-like dart, nose down
      g.fillStyle = '#ffb3cbcc';
      mirror(g, () => { path(g, [[w * 0.14, -w * 0.2], [w * (f ? 1.04 : 0.86), -w * (f ? 0.34 : 0.76)], [w * (f ? 0.84 : 0.74), w * (f ? 0.12 : -0.2)], [w * 0.16, w * 0.16]]); g.fill(); });
      const body = g.createLinearGradient(0, -w * 0.8, 0, w * 0.9); body.addColorStop(0, '#ff9dbb'); body.addColorStop(0.5, '#ef476f'); body.addColorStop(1, '#8f1440');
      g.fillStyle = body; path(g, [[0, w * 0.95], [w * 0.36, w * 0.05], [w * 0.26, -w * 0.58], [0, -w * 0.78], [-w * 0.26, -w * 0.58], [-w * 0.36, w * 0.05]]); g.fill();
      g.strokeStyle = '#5c0b2b'; g.lineWidth = w * 0.1; g.beginPath(); g.moveTo(-w * 0.27, -w * 0.4); g.lineTo(w * 0.27, -w * 0.4); g.moveTo(-w * 0.33, -w * 0.14); g.lineTo(w * 0.33, -w * 0.14); g.stroke();
      mirror(g, () => { path(g, [[w * 0.05, w * 0.36], [w * 0.29, w * 0.08], [w * 0.13, w * 0.42]]); g.fillStyle = '#fff6c9'; g.fill(); });
    },
  ];
  function alienSprite(kind, look, f, u) {
    const w = u * 0.04, size = w * 3.1;
    return sprite(`a${kind}${look}${f}`, size, size, (g, c) => {
      if (look !== 2) {  // the glow first, under a clean drawing
        const glow = g.createRadialGradient(0, 0, w * 0.3, 0, 0, w * 1.5); glow.addColorStop(0, KIND_COLOR[kind] + '55'); glow.addColorStop(1, KIND_COLOR[kind] + '00');
        g.fillStyle = glow; g.fillRect(-size / 2, -size / 2, size, size);
      }
      ALIEN[kind](g, w, f, look);
      if (look === 2) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffffffd8'; g.fillRect(0, 0, c.width, c.height); }
    });
  }

  function shipSprite(color, u) {
    const w = u * 0.042, size = w * 3.4;
    return sprite('s' + color, size, size, (g) => {
      const glow = g.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 1.6); glow.addColorStop(0, color + '66'); glow.addColorStop(1, color + '00');
      g.fillStyle = glow; g.fillRect(-size / 2, -size / 2, size, size);
      mirror(g, () => { g.fillStyle = '#2b3350'; path(g, [[w * 0.2, -w * 0.05], [w * 1.02, w * 0.55], [w * 1.02, w * 0.8], [w * 0.2, w * 0.6]]); g.fill(); g.fillStyle = color; path(g, [[w * 0.2, w * 0.05], [w * 0.94, w * 0.58], [w * 0.94, w * 0.7], [w * 0.2, w * 0.42]]); g.fill();
        g.strokeStyle = '#dfe8ff'; g.lineWidth = w * 0.1; g.beginPath(); g.moveTo(w * 0.94, w * 0.62); g.lineTo(w * 0.94, w * 0.2); g.stroke(); });
      const hull = g.createLinearGradient(-w * 0.4, 0, w * 0.4, 0); hull.addColorStop(0, '#ffffff'); hull.addColorStop(0.45, color); hull.addColorStop(1, '#1b2140');
      g.fillStyle = hull; g.beginPath(); g.moveTo(0, -w * 1.22); g.quadraticCurveTo(w * 0.42, -w * 0.3, w * 0.34, w * 0.72); g.lineTo(-w * 0.34, w * 0.72); g.quadraticCurveTo(-w * 0.42, -w * 0.3, 0, -w * 1.22); g.closePath(); g.fill();
      g.strokeStyle = '#ffffffaa'; g.lineWidth = w * 0.05; g.stroke();
      const glass = g.createLinearGradient(0, -w * 0.5, 0, w * 0.15); glass.addColorStop(0, '#f2fdff'); glass.addColorStop(1, '#3a86c8');
      g.fillStyle = glass; g.beginPath(); g.ellipse(0, -w * 0.18, w * 0.17, w * 0.34, 0, 0, 7); g.fill();
    });
  }

  function bossSprite(raged, struck, u) {
    const w = u * 0.15, W = w * 2.7, H = w * 2.7;
    return sprite(`b${raged ? 1 : 0}${struck ? 1 : 0}`, W, H, (g, c) => {
      const tint = raged ? '#ff3f5e' : '#b06bff';
      if (!struck) { const glow = g.createRadialGradient(0, 0, w * 0.4, 0, 0, w * 1.3); glow.addColorStop(0, tint + '77'); glow.addColorStop(1, tint + '00'); g.fillStyle = glow; g.fillRect(-W / 2, -H / 2, W, H); }
      mirror(g, () => {  // claws, then the swept wings
        g.fillStyle = raged ? '#5e1026' : '#3a1b5e'; path(g, [[w * 0.62, w * 0.1], [w * 1.04, w * 0.24], [w * 0.92, w * 0.66], [w * 0.78, w * 0.34], [w * 0.56, w * 0.3]]); g.fill();
        g.fillStyle = raged ? '#a3213f' : '#6a35a0'; path(g, [[w * 0.2, -w * 0.38], [w * 0.95, -w * 0.2], [w * 1.08, w * 0.22], [w * 0.5, w * 0.24], [w * 0.2, w * 0.36]]); g.fill();
        g.strokeStyle = tint; g.lineWidth = w * 0.03; path(g, [[w * 0.3, -w * 0.26], [w * 0.88, -w * 0.12], [w * 0.98, w * 0.14]], false); g.stroke();
        for (const x of [0.5, 0.68, 0.86]) dot(g, w * x, w * 0.1, w * 0.035, '#ffe9a8');
      });
      const hull = g.createLinearGradient(0, -w * 0.6, 0, w * 0.45); hull.addColorStop(0, raged ? '#ffb0a0' : '#dcb8ff'); hull.addColorStop(0.4, raged ? '#d1345b' : '#8e46c9'); hull.addColorStop(1, raged ? '#4d0d22' : '#2c1149');
      g.fillStyle = hull; g.beginPath(); g.ellipse(0, -w * 0.05, w * 0.55, w * 0.5, 0, 0, 7); g.fill();
      g.strokeStyle = '#ffffff44'; g.lineWidth = w * 0.02; for (const y of [-0.3, -0.12]) { g.beginPath(); g.ellipse(0, w * y, w * 0.45, w * 0.1, 0, Math.PI, 0, true); g.stroke(); }
      g.fillStyle = '#12061f'; g.beginPath(); g.ellipse(0, w * 0.3, w * 0.26, w * 0.13, 0, 0, 7); g.fill();  // the gun it fires from
      if (struck) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffffff99'; g.fillRect(0, 0, c.width, c.height); }
    });
  }

  function pickupSprite(kind, u) {
    const r = u * 0.034;
    return sprite('p' + kind, r * 4.2, r * 4.4, (g) => {
      const c = POWER_COLOR[kind] || '#ffffff', glow = g.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2); glow.addColorStop(0, c + '88'); glow.addColorStop(1, c + '00');
      g.fillStyle = glow; g.fillRect(-r * 2.1, -r * 2.2, r * 4.2, r * 4.4);
      dot(g, 0, 0, r, '#10183acc'); g.strokeStyle = c; g.lineWidth = r * 0.16; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      g.font = `${r * 1.2}px system-ui, "Noto Color Emoji", sans-serif`; g.fillText(POWERS[kind] || '✨', 0, r * 0.06);
      const label = POWER_NAMES[kind] || 'Power';
      g.font = `800 ${u * 0.028}px system-ui, sans-serif`; g.lineWidth = u * 0.008; g.strokeStyle = '#060a1c'; g.strokeText(label, 0, r * 1.55); g.fillText(label, 0, r * 1.55);
    });
  }
  const orbSprite = (u) => sprite('orb', u * 0.062, u * 0.062, (g) => {
    const r = u * 0.031, glow = g.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [k, c] of [[0, '#fff8e6'], [0.22, '#fff0d0'], [0.36, '#ff6b6b'], [0.5, '#ff4d5ecc'], [1, '#ff3b5c00']]) glow.addColorStop(k, c);
    g.fillStyle = glow; g.fillRect(-r, -r, r * 2, r * 2);
  });

  // ---------- the sky: a new part of space every five waves, and the planet the crew is guarding
  const SECTORS = [
    { sky: ['#060a1c', '#171244'], haze: ['#5a43b0', '#1f6fae'], planet: ['#2c7fb8', '#0b2347'], air: '#7fd6ff' },
    { sky: ['#03130f', '#0d3040'], haze: ['#1f9e7a', '#2b5fa8'], planet: ['#2f9e6b', '#0a2f2b'], air: '#8dffd0' },
    { sky: ['#17060f', '#3a1230'], haze: ['#c2413b', '#7a2fa0'], planet: ['#c9683a', '#3c1020'], air: '#ffc08a' },
  ];
  const sectorOf = (wave) => Math.floor(Math.max(0, wave - 1) / 5) % SECTORS.length;
  // the same stars every time: [x, y, layer]
  const STARS = Array.from({ length: 84 }, (_, i) => [(i * 0.61803) % 1, (i * 0.37713 + ((i * i) % 17) / 17) % 1, i % 6 === 0 ? 2 : i % 2]);
  const skySprite = (k, cw, ch) => sprite('sky' + k, cw, ch, (g) => {
    const s = SECTORS[k]; g.translate(-cw / 2, -ch / 2);
    const bg = g.createLinearGradient(0, 0, 0, ch); bg.addColorStop(0, s.sky[0]); bg.addColorStop(1, s.sky[1]); g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
    for (const [x, y, r, c, a] of [[0.85, 0.3, 0.75, s.haze[0], '4a'], [0.1, 0.55, 0.65, s.haze[1], '38'], [0.6, 0.75, 0.5, s.haze[0], '22']]) {
      const n = g.createRadialGradient(x * cw, y * ch, 0, x * cw, y * ch, r * cw); n.addColorStop(0, c + a); n.addColorStop(1, c + '00'); g.fillStyle = n; g.fillRect(0, 0, cw, ch);
    }
  });
  const planetSprite = (k, cw, ch) => sprite('planet' + k, cw, cw * 0.2, (g, c) => {
    const s = SECTORS[k], h = c.height; g.translate(0, -h / 2);
    const r = cw * 1.4, cy = h * 0.45 + r, air = g.createRadialGradient(0, cy, r * 0.985, 0, cy, r + h * 0.42);
    air.addColorStop(0, s.air + 'aa'); air.addColorStop(0.35, s.air + '33'); air.addColorStop(1, s.air + '00'); g.fillStyle = air; g.fillRect(-cw / 2, 0, cw, h);
    const land = g.createLinearGradient(0, h * 0.45, 0, h); land.addColorStop(0, s.planet[0]); land.addColorStop(1, s.planet[1]);
    g.fillStyle = land; g.beginPath(); g.arc(0, cy, r, 0, 7); g.fill();
    for (let i = 0; i < 26; i++) { const x = ((i * 0.618) % 1 - 0.5) * cw, y = cy - Math.sqrt(r * r - x * x) + h * (0.1 + ((i * 0.37) % 1) * 0.35); dot(g, x, y, cw * (0.0014 + (i % 3) * 0.0008), '#ffe9a8bb'); }  // towns
  });
  function drawSky(u, frameDt, motion, src) {
    const cw = canvas.width, ch = canvas.height, now = sectorOf(src.wv);
    if (now !== skyTo) { skyFrom = lastSnap ? skyTo : now; skyTo = now; skyMix = lastSnap && motion ? 0 : 1; }
    skyMix = Math.min(1, skyMix + frameDt / 1.2);
    if (skyMix < 1) g2.drawImage(skySprite(skyFrom, cw, ch), 0, 0, cw, ch);
    g2.globalAlpha = skyMix; g2.drawImage(skySprite(skyTo, cw, ch), 0, 0, cw, ch);
    // three star layers; between waves the crew flies on and they streak past
    warp += ((motion && src.st === 'intro' ? 9 : 1) - warp) * (1 - Math.exp(-3 * frameDt));
    if (motion) scroll += 0.035 * warp * frameDt;
    g2.fillStyle = '#fff';
    for (const [x, y, layer] of STARS) {
      const s = Math.max(1, u * (0.0022 + layer * 0.0016)), k = 0.35 + layer * 0.55;
      g2.globalAlpha = 0.3 + layer * 0.22;
      g2.fillRect(x * cw, ((y + scroll * k) % 1) * ch, s, s + (warp - 1) * k * u * 0.005);
    }
    g2.globalAlpha = 1;
    const planet = planetSprite(skyTo, cw, ch);
    g2.drawImage(planet, 0, ch - planet.height * 0.72);
  }

  // ---------- easing between snapshots
  function followAliens(src, frameDt, now) {
    const fresh = src !== lastSnap, gap = lastSnap ? Math.max(0.03, (src.at - lastSnap.at) / 1000) : 0.05, seen = new Set();
    src.al.forEach((a, i) => {
      const id = a[4] ?? `n${i}`;
      let c = crowd.get(id);
      if (c && lastSnap && src.wv !== lastSnap.wv && fresh) c = null;  // the same number, but an alien of the next wave
      if (!c) crowd.set(id, c = { x: a[0], y: a[1], tx: a[0], ty: a[1], vx: 0, vy: 0, dy: 0, hp: a[2], hit: -1e9 });
      else if (fresh) {
        const dx = a[0] - c.tx, dy = a[1] - c.ty;
        const step = Math.abs(dx) + Math.abs(dy) > 0.12;  // sent back to the top: jump there
        if (step) { c.x = a[0]; c.y = a[1]; }
        c.vx = step ? 0 : dx / gap; c.vy = !step && dy > 0 && c.dy > 0 ? dy / gap : 0;  // falling twice in a row is a dive; the block's drop is a single step
        c.dy = step ? 0 : dy;
        c.tx = a[0]; c.ty = a[1];
        if (a[2] < c.hp) { c.hit = now; if (now - lastTing > 90 && live()) { lastTing = now; snd.ting(a[0]); } }
        c.hp = a[2];
      }
      const lead = Math.min(0.08, Math.max(0, (now - src.at) / 1000)), k = 1 - Math.exp(-22 * frameDt);
      c.x += (c.tx + c.vx * lead - c.x) * k; c.y += (c.ty + c.vy * lead - c.y) * k;
      c.kind = a[3]; seen.add(id);
    });
    for (const id of crowd.keys()) if (!seen.has(id)) crowd.delete(id);
  }

  function boom(x, y, u, color, size = 1) {
    fx.burst(x, y, Math.round(12 * size), { colors: [color, '#ffffff'], speed: [u * 0.12, u * 0.42 * size], size: u * 0.011, life: [0.3, 0.7] });
    fx.ring(x, y, { r0: u * 0.015, r1: u * 0.085 * size, color, width: u * 0.007, life: 0.35 });
    fx.spark(x, y, 5, { color: '#ffe9b8', speed: [u * 0.05, u * 0.3], size: [u * 0.006, u * 0.012], life: [0.15, 0.35] });
  }

  // what changed since the last snapshot: bursts, pickups, wrecks and their sounds
  function compare(src, now, u, X, Y) {
    const h = S.starguard, last = lastSnap, same = last && last.wv === src.wv, next = last && src.wv === last.wv + 1;
    if (last && src.wv < last.wv) { craft.forEach((c) => { c.born = now; }); bossEnd = null; hadBoss = false; prevAl = []; fx.clear?.(); }  // a rematch
    const mine = h.me == null ? null : src.sh[h.me], mineBefore = h.me == null ? null : last?.sh[h.me];
    // 💥 an alien that has vanished burst where it was. When the next wave comes, the last ones have all been shot.
    const gone = same || next ? prevAl.filter((a) => next || !src.al.some((b) => a[4] != null && b[4] != null ? a[4] === b[4] : Math.abs(b[0] - a[0]) < 0.045 && Math.abs(b[1] - a[1]) < 0.045)) : [];
    for (const a of gone) { const c = crowdAt.get(a[4]) || a; boom(X(c.x ?? a[0]), Y(c.y ?? a[1]), u, KIND_COLOR[a[3]] || '#fff', a[3] === 1 ? 1.35 : 1); }
    if (gone.length) {
      if (now - lastImpact >= 70 && live()) { snd.pop(gone[0][0], gone[0][3]); lastImpact = now; }
      const gain = mine && mineBefore ? mine[6] - mineBefore[6] : 0;
      if (same && gain >= KIND_POINTS[0]) {  // my own points, by the alien nearest my line of fire
        const at = gone.reduce((p, a) => (Math.abs(a[0] - mine[0]) < Math.abs(p[0] - mine[0]) ? a : p));
        fx.text(X(at[0]), Y(at[1]), `+${gain}`, { color: gain > KIND_POINTS[at[3]] ? '#ffd166' : '#ffffff', size: u * 0.036, rise: u * 0.06, ms: 650 });
      }
    }
    prevAl = src.al.map((a) => [a[0], a[1], a[2], a[3], a[4]]);
    crowdAt = new Map([...crowd].map(([id, c]) => [id, { x: c.x, y: c.y }]));
    const shots = mine?.[11];
    if (shots != null && lastOwnShots != null && shots > lastOwnShots && live()) snd.laser(mine[0]);
    lastOwnShots = shots ?? null;
    src.sh.forEach((sh, i) => {
      const was = last?.sh?.[i], c = craft[i], x = X(i === h.me && own != null ? own : sh[0]), y = Y(h.shipY);
      if (!was || !c) return;
      if (sh[11] > was[11]) c.shot = now;
      if (was[1] && !sh[1]) {  // lost
        boom(x, y, u, colorOf(i), 2.2); fx.smoke(x, y, 6, { color: '#8a90a8', size: u * 0.02 });
        if (live()) snd.wreck(sh[0]);
        if (i === h.me) rumble([70, 40, 110]);
      }
      if (!was[1] && sh[1]) { c.born = now; if (live() && i === h.me) snd.respawn(sh[0]); }
      if (same && was[1] && sh[1] && was[7] > sh[7]) {  // 💣
        for (const [r, life] of [[0.7, 0.55], [1.3, 0.8]]) fx.ring(x, y, { r0: u * 0.05, r1: u * r, color: r > 1 ? colorOf(i) : '#ffffff', width: u * 0.02, life });
        fx.flash('#fff3d0', 0.35, 420); fx.shake(u * 0.018);
      }
    });
    // A shield is consumed by a hit and grants brief invulnerability; show the save at the ship.
    let blocked = false;
    src.sh.forEach((sh, i) => {
      const previous = last?.sh?.[i];
      if (!previous?.[1] || !previous[3] || !sh[1] || sh[3] || !(sh[2] > 0) || last.wv !== src.wv) return;
      const x = X(i === h.me && own != null ? own : sh[0]), y = Y(h.shipY);
      fx.ring(x, y, { r0: u * 0.04, r1: u * 0.15, color: '#7bdff2', width: u * 0.008, life: 0.45 });
      fx.text(x, y - u * 0.1, 'BLOCKED', { color: '#b8f4ff', size: u * 0.045, rise: u * 0.08 });
      if (i === h.me) rumble(30);
      blocked = true;
    });
    if (blocked && live()) ctx.sfx?.('lock');
    const showPickup = (seat, kind, x) => {
      const c = POWER_COLOR[kind] || colorOf(seat), px = X(x), py = Y(h.shipY);
      fx.ring(px, py, { r0: u * 0.03, r1: u * 0.14, color: c, width: u * 0.008, life: 0.5 });
      fx.spark(px, py, 14, { color: c, speed: [u * 0.1, u * 0.35], size: [u * 0.006, u * 0.012] });
      fx.text(px, py - u * 0.07, POWERS[kind] || '✨', { size: u * 0.07, rise: u * 0.12 });
    };
    if (Array.isArray(src.ev)) {
      // The first snapshot establishes a baseline so reconnecting doesn't replay old pickups.
      let got = false;
      for (const [id, seat, kind, x] of src.ev) {
        if (lastPickupEvent != null && id > lastPickupEvent) { showPickup(seat, kind, x); if (seat === h.me) got = true; }
      }
      lastPickupEvent = Math.max(lastPickupEvent ?? 0, ...src.ev.map((event) => event[0]));
      if (got && live()) ctx.sfx?.('pickup');
    } else {
      // Compatibility with an older server while it is being restarted.
      for (const q of prevPu) if (!src.pu.some((r) => Math.abs(r[0] - q[0]) < 0.12 && Math.abs(r[1] - q[1]) < 0.12)) {
        const near = src.sh.reduce((best, sh, i) => sh[1] && Math.abs(sh[0] - q[0]) < 0.14 &&
          (best < 0 || Math.abs(sh[0] - q[0]) < Math.abs(src.sh[best][0] - q[0])) ? i : best, -1);
        if (near >= 0 && q[1] >= h.shipY - 0.25) showPickup(near, q[2], src.sh[near][0]);
      }
    }
    prevPu = src.pu.map((q) => [q[0], q[1], q[2]]);
    if (src.bo) {
      if (bossHp != null && src.bo[2] < bossHp) {
        bossHit = now;
        // sparks where a shot was about to meet the hull, else at its middle
        const near = last?.pb?.find((b) => Math.abs(b[0] - src.bo[0]) < 0.14 && b[1] - src.bo[1] < 0.22 && b[1] > src.bo[1]);
        fx.spark(X(near?.[0] ?? src.bo[0]), Y(src.bo[1] + 0.05), 4, { color: '#fff0b8', speed: [u * 0.05, u * 0.25], size: [u * 0.005, u * 0.011], life: [0.12, 0.3] });
        if (now - lastTing > 90 && live()) { lastTing = now; snd.ting(src.bo[0]); }
      }
      bossHp = src.bo[2];
    }
    if (hadBoss && !src.bo) { bossEnd = { x: bossShown?.[0] ?? 0.5, y: bossShown?.[1] ?? 0.2, t: 0, next: 0, rage: !!last?.bo?.[4] }; bossHp = null; }
    hadBoss = !!src.bo; lastSnap = src;
  }

  // the boss comes apart over a second: small blasts across the hull, then the big one
  function drawBossEnd(u, frameDt, motion, X, Y) {
    const e = bossEnd, before = e.t; e.t += frameDt;
    const x = X(e.x), y = Y(e.y);
    if (e.t < 1) {
      const j = motion ? u * 0.008 : 0;
      g2.globalAlpha = 1 - e.t * 0.35; stamp(bossSprite(e.rage, motion && Math.floor(e.t * 14) % 2, u), x + (Math.random() - 0.5) * j, y + e.t * u * 0.03 + (Math.random() - 0.5) * j); g2.globalAlpha = 1;
      if (e.t >= e.next) { e.next += 0.13; const bx = (Math.random() - 0.5) * 0.24; boom(x + bx * u, y + (Math.random() - 0.5) * u * 0.1, u, '#ffb35c', 1.1); fx.shake(u * 0.006); if (!document.hidden) snd.pop(e.x + bx, 1); }
    }
    if (before < 1 && e.t >= 1) {
      fx.burst(x, y, 46, { colors: ['#ffd166', '#ef476f', '#fff', e.rage ? '#ff3f5e' : '#b06bff'], speed: [u * 0.15, u * 0.8], size: u * 0.016, life: [0.5, 1.2] });
      fx.smoke(x, y, 8, { color: '#6d5a80', size: u * 0.03 });
      for (const r of [0.3, 0.55]) fx.ring(x, y, { r0: u * 0.04, r1: u * r, color: '#ffe3a3', width: u * 0.014, life: 0.7 });
      fx.shake(u * 0.03); fx.flash('#ffd166', 0.3, 400); if (!document.hidden) snd.blast(e.x);
      bossEnd = null;
    }
  }

  function drawBoss(src, dt, frameDt, now, u, motion, X, Y) {
    const smoothing = 1 - Math.exp(-21 * frameDt);
    bossShown = bossShown ? [bossShown[0] + (src.bo[0] - bossShown[0]) * smoothing, bossShown[1] + (src.bo[1] - bossShown[1]) * smoothing] : [src.bo[0], src.bo[1]];
    const bx = X(bossShown[0]), by = Y(bossShown[1]), w = u * 0.15;
    stamp(bossSprite(!!src.bo[4], now - bossHit < 60 && motion, u), bx, by);
    // #674: the eyes and the gun charge up (and a ring tightens under it) in the half second before a spread
    const charge = src.bo[5] != null && src.st === 'fight' ? clamp(1 - (src.bo[5] - dt) / 0.6) : 0;
    if (charge > 0 && !charged && live()) snd.charge(src.bo[0]);
    charged = charge > 0;
    const eye = charge > 0 ? `rgb(255, ${Math.round(209 - 150 * charge)}, ${Math.round(102 - 80 * charge)})` : '#ffd166';
    for (const ex of [-0.24, 0, 0.24]) { const ey = ex ? -0.08 : -0.24, r = w * 0.095 * (1 + 0.4 * charge); dot(g2, bx + ex * w, by + ey * w, r * 1.35, '#1c0a2b'); dot(g2, bx + ex * w, by + ey * w, r, eye); dot(g2, bx + ex * w - r * 0.3, by + ey * w - r * 0.3, r * 0.28, '#ffffffcc'); }
    if (charge > 0) {
      g2.globalAlpha = charge; stamp(orbSprite(u), bx, by + w * 0.32, 0.6 + charge * 0.9); g2.globalAlpha = 1;
      if (motion) { g2.strokeStyle = `rgba(255, 80, 80, ${charge})`; g2.lineWidth = u * 0.006; g2.beginPath(); g2.arc(bx, by + w * 0.32, w * (1.1 - charge * 0.8), 0, 7); g2.stroke(); }
    }
    if (motion && src.bo[4] && Math.random() < frameDt * 14) fx.smoke(bx + (Math.random() - 0.5) * w * 1.4, by - w * 0.2, 1, { color: '#4a3a44', size: u * 0.012 });
    const health = clamp(src.bo[2] / Math.max(1, src.bo[3])), left = canvas.width * 0.15, wide = canvas.width * 0.7, top = u * 0.068, high = u * 0.024;
    g2.fillStyle = '#050817cc'; g2.beginPath(); g2.roundRect?.(canvas.width * 0.12, u * 0.014, canvas.width * 0.76, u * 0.096, u * 0.02); g2.fill();
    g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = `800 ${u * 0.032}px system-ui, sans-serif`;
    g2.fillStyle = '#fff'; g2.fillText(`${src.bo[4] ? 'ENRAGED BOSS' : 'BOSS'} · ${Math.ceil(health * 100)}%`, canvas.width / 2, u * 0.042);
    bossBar = bossBar == null || health > bossBar ? health : bossBar + (health - bossBar) * (1 - Math.exp(-3 * frameDt));
    g2.fillStyle = '#403349'; g2.fillRect(left, top, wide, high);
    g2.fillStyle = '#ffe3a3'; g2.fillRect(left, top, wide * bossBar, high);  // what was just knocked off
    g2.fillStyle = src.bo[4] ? '#ff674f' : '#ef476f'; g2.fillRect(left, top, wide * health, high);
    g2.fillStyle = '#ffffff99'; g2.fillRect(left + wide / 2 - 1, top, 2, high);  // half way: it turns angry here
  }

  function drawShip(i, s, x, u, now, motion) {
    const c = craft[i], y0 = S.starguard.shipY * u, age = (now - c.born) / 1000, rise = motion && age < 0.55 ? (1 - age / 0.55) ** 2 * u * 0.16 : 0;
    const tilt = motion ? c.tilt : 0, w = u * 0.042;
    g2.save(); g2.translate(x, y0); if (rise) g2.translate(0, rise);
    g2.globalAlpha = s[2] > 0 && (!motion || Math.floor(now / 100) % 2) ? 0.6 : 1;
    // engine flame: longer while a wave break flies the crew onward
    const len = w * (0.75 + (motion ? 0.2 * Math.sin(now / 28 + i * 2) + Math.min(1.2, (warp - 1) * 0.16) : 0));
    g2.rotate(tilt * 0.22); g2.scale(1 - Math.abs(tilt) * 0.22, 1);
    path(g2, [[-w * 0.24, w * 0.68], [0, w * 0.68 + len], [w * 0.24, w * 0.68]]); g2.fillStyle = '#4cc9f0aa'; g2.fill();
    path(g2, [[-w * 0.13, w * 0.68], [0, w * 0.68 + len * 0.6], [w * 0.13, w * 0.68]]); g2.fillStyle = '#ffffff'; g2.fill();
    stamp(shipSprite(colorOf(i), u), 0, 0);
    if (motion && now - c.shot < 60) { g2.globalAlpha = 0.9; dot(g2, 0, -w * 1.3, w * 0.24, '#fff6d8'); }
    g2.restore();
    if (s[3]) {
      const pulse = motion ? 1 + 0.03 * Math.sin(now / 160) : 1;
      g2.strokeStyle = '#7bdff2'; g2.lineWidth = u * 0.005; g2.fillStyle = '#7bdff21f'; g2.beginPath(); g2.arc(x, y0 + rise, u * 0.064 * pulse, 0, 7); g2.fill(); g2.stroke();
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!S?.starguard || !g2 || !canvas.width) return;
    const h = S.starguard, src = net || { ...h, at: now };
    const dt = Math.min(0.1, (now - src.at) / 1000), frameDt = Math.min(0.05, (now - (lastFrame || now)) / 1000); lastFrame = now;
    const u = canvas.width / h.W, t = now / 1000, motion = animationsOn(), X = (x) => x * u, Y = (y) => y * u;
    // my own ship: same speed cap as the server, gently corrected toward it
    if (h.me != null) {
      const srv = src.sh[h.me]?.[0] ?? 0.5;
      const alive = !!src.sh[h.me]?.[1];
      if (ownAlive === false && alive) { own = srv; target = null; }
      ownAlive = alive;
      if (own == null) own = srv;
      if ((keys.l || keys.r) && S.phase === 'playing' && !S.paused) { target = Math.min(h.W - 0.035, Math.max(0.035, (target ?? own) + ((keys.r ? 1 : 0) - (keys.l ? 1 : 0)) * SPEED * frameDt)); if (now - lastSent > 33) { lastSent = now; ctx.input({ x: +target.toFixed(4) }); } }
      if (target != null) { const d = target - own; own += Math.sign(d) * Math.min(Math.abs(d), SPEED * frameDt); }
      own += (srv - own) * (1 - Math.exp(-5 * frameDt));
    }
    // everyone's ship: eased, leaning into its slide
    src.sh.forEach((s, i) => {
      const c = craft[i] ||= { x: null, tilt: 0, shot: -1e9, born: src.st === 'intro' && src.wv === 1 ? now : -1e9 };
      if (!s[1]) { shown[i] = null; c.x = null; c.tilt = 0; return; }
      shown[i] = shown[i] == null ? s[0] : shown[i] + (s[0] - shown[i]) * (1 - Math.exp(-26 * frameDt));
      const x = i === h.me && own != null ? own : shown[i], v = c.x == null || !frameDt ? 0 : (x - c.x) / frameDt;
      c.x = x; c.tilt += (clamp(v / 0.8, -1, 1) - c.tilt) * (1 - Math.exp(-12 * frameDt));
    });
    g2.clearRect(0, 0, canvas.width, canvas.height);
    fx.step(frameDt);
    fx.begin(g2);
    drawSky(u, frameDt, motion, src);
    followAliens(src, frameDt, now);
    if (src !== lastSnap) compare(src, now, u, X, Y);
    // the line the aliens must not cross: it glows and beats as the lowest of them gets near
    const low = src.al.reduce((m, a) => Math.max(m, a[1]), 0), breach = h.bottomY ?? 1.36, breachY = Y(breach), danger = src.st === 'fight' ? clamp((low - breach + 0.4) / 0.4) : 0;
    const beat = danger > 0 && motion ? 0.6 + 0.4 * Math.sin(t * (6 + 8 * danger)) : 1;
    if (danger > 0) { const heat = g2.createLinearGradient(0, breachY - u * 0.16, 0, breachY); heat.addColorStop(0, '#ef476f00'); heat.addColorStop(1, `rgba(239, 71, 110, ${0.4 * danger * beat})`); g2.fillStyle = heat; g2.fillRect(0, breachY - u * 0.16, canvas.width, u * 0.16); }
    if (danger > 0.55 && breachWarned !== src.wv && live()) { breachWarned = src.wv; snd.warn(); }
    g2.strokeStyle = danger > 0 ? '#ff5d7c' : '#ef476f88'; g2.lineWidth = Math.max(1, u * (0.002 + 0.003 * danger)); g2.setLineDash([u * 0.02, u * 0.02]); g2.beginPath(); g2.moveTo(0, breachY); g2.lineTo(canvas.width, breachY); g2.stroke(); g2.setLineDash([]);
    g2.save(); g2.textAlign = 'left'; g2.textBaseline = 'bottom'; g2.font = `700 ${u * 0.026}px system-ui, sans-serif`;
    g2.fillStyle = danger > 0.3 ? '#ffffff' : '#ffb9c3aa'; g2.fillText('BREACH LINE', u * 0.02, breachY - u * 0.008); g2.restore();
    // aliens, wings beating a little out of step; a dive leans into its path
    for (const [id, c] of crowd) {
      const f = motion ? Math.floor(t * (c.kind === 2 ? 9 : 3.2) + (Number(id) || 0) * 0.37) % 2 : 0, look = now - c.hit < 80 && motion ? 2 : c.kind === 1 && c.hp < 2 ? 1 : 0;
      const pic = alienSprite(c.kind in ALIEN ? c.kind : 0, look, f, u);
      if (c.kind === 2 && c.vy > 0.25) { g2.save(); g2.translate(X(c.x), Y(c.y)); g2.rotate(-Math.atan2(c.vx, c.vy)); stamp(pic, 0, 0, 1.12); g2.restore(); } else stamp(pic, X(c.x), Y(c.y));
    }
    if (src.bo) drawBoss(src, dt, frameDt, now, u, motion, X, Y); else { bossShown = null; bossBar = null; }
    if (bossEnd) drawBossEnd(u, frameDt, motion, X, Y);
    // 🛸 the bonus saucer: a disc skimming the top, with a ring of lights
    if (src.uf != null) {
      const ux = X(src.uf), uy = Y(0.065) + (motion ? Math.sin(t * 5) * u * 0.005 : 0), uw = u * 0.06;
      stamp(sprite('ufo', uw * 3, uw * 2.2, (g) => {
        const glow = g.createRadialGradient(0, 0, uw * 0.2, 0, 0, uw * 1.1); glow.addColorStop(0, '#ffd16666'); glow.addColorStop(1, '#ffd16600'); g.fillStyle = glow; g.fillRect(-uw * 1.5, -uw * 1.1, uw * 3, uw * 2.2);
        g.fillStyle = '#7bdff2'; g.beginPath(); g.ellipse(0, -uw * 0.16, uw * 0.45, uw * 0.42, 0, Math.PI, 0); g.fill(); dot(g, -uw * 0.14, -uw * 0.38, uw * 0.07, '#ffffffcc');
        const disc = g.createLinearGradient(0, -uw * 0.3, 0, uw * 0.3); disc.addColorStop(0, '#dfe6f7'); disc.addColorStop(1, '#5d6787'); g.fillStyle = disc; g.beginPath(); g.ellipse(0, 0, uw, uw * 0.3, 0, 0, 7); g.fill();
      }), ux, uy);
      for (let k = -2; k <= 2; k++) dot(g2, ux + k * uw * 0.36, uy + uw * 0.04, uw * 0.07, Math.floor((motion ? t * 8 : 0) + k) % 2 ? '#ffd166' : '#ef476f');
    }
    if (prevUfo != null && src.uf == null && src !== lastUfoSnap) {
      if (prevUfo > -0.02 && prevUfo < h.W + 0.02) {
        fx.burst(X(prevUfo), Y(0.065), 22, { colors: ['#ffd166', '#7bdff2', '#fff'], speed: [u * 0.12, u * 0.5], size: u * 0.012, life: [0.4, 0.9] });
        fx.text(X(prevUfo), Y(0.065) + u * 0.04, '+100', { kind: 'gold', size: u * 0.06, rise: u * 0.1 });
        if (live()) snd.pop(prevUfo, 1);
      }
    }
    if (src !== lastUfoSnap) { prevUfo = src.uf ?? null; lastUfoSnap = src; }
    // power-ups and shots
    for (const p of src.pu) stamp(pickupSprite(p[2], u), X(p[0]), Y(p[1] + (S.paused ? 0 : 0.32 * dt)));
    g2.lineCap = 'round';
    for (const pass of [0, 1]) for (const b of src.pb) {  // a coloured glow, then a bright core
      const x = X(b[0] + (b[3] ?? 0) * dt), y = Y(b[1] - 1.9 * dt), lean = (b[3] ?? 0) / 1.9 * u * 0.042;
      g2.strokeStyle = pass ? '#ffffff' : colorOf(b[2]); g2.lineWidth = u * (pass ? 0.0035 : 0.011); g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x - lean, y + u * 0.042); g2.stroke();
    }
    const orb = orbSprite(u), swell = motion ? 1 + 0.1 * Math.sin(t * 14) : 1;
    for (const b of src.eb) stamp(orb, X(b[0] + (b[2] ?? 0) * dt), Y(b[1] + (b[3] ?? 0.62) * dt), swell);
    // ships
    src.sh.forEach((s, i) => { if (s[1]) drawShip(i, s, X(craft[i].x), u, now, motion); });
    // Numbers match the crew list, so ships remain identifiable without relying on colour.
    // Stagger labels vertically when several ships share the same lane.
    if (src.sh.length > 1) {
      g2.save(); g2.textAlign = 'center'; g2.textBaseline = 'middle';
      g2.font = `800 ${Math.max(10, u * 0.03)}px system-ui, sans-serif`;
      g2.lineWidth = Math.max(3, u * 0.012); g2.strokeStyle = '#070b1e'; g2.fillStyle = '#fff';
      src.sh.forEach((s, i) => {
        if (!s[1]) return;
        const label = i === h.me ? `YOU ${i + 1}` : String(i + 1);
        const px = Math.max(u * 0.075, Math.min(canvas.width - u * 0.075, X(craft[i].x))), py = Y(h.shipY - 0.085 - (i % 3) * 0.04);
        g2.strokeText(label, px, py); g2.fillText(label, px, py);
      });
      g2.restore();
    }
    // lost-a-life flash, and a red edge while the crew is on its last one
    if (lastLives != null && src.lv < lastLives) { if (motion) flash = 1; fx.shake(u * 0.02); if (src.lv === 1 && live()) snd.warn(); }
    lastLives = src.lv;
    if (!motion) flash = 0;
    if (flash > 0) { g2.fillStyle = `rgba(239,71,111,${flash * 0.3})`; g2.fillRect(0, 0, canvas.width, canvas.height); flash = Math.max(0, flash - frameDt * 3); }
    if (src.lv === 1 && S.phase === 'playing') { g2.globalAlpha = motion ? 0.55 + 0.25 * Math.sin(t * 4) : 0.6; g2.strokeStyle = '#ff4d6d'; g2.lineWidth = u * 0.012; g2.strokeRect(0, 0, canvas.width, canvas.height); g2.globalAlpha = 1; }
    fx.draw(g2); fx.end(g2);
    if (src.st === 'intro' && S.phase === 'playing') titleCard(src, h, u, motion);
    if (S.phase === 'over') { g2.fillStyle = '#0008'; g2.fillRect(0, 0, canvas.width, canvas.height); }
    updateSide(src);
  }

  // "WAVE 3", sliding in and out with the intro's own clock; a boss gets warning stripes
  function titleCard(src, h, u, motion) {
    const left = src.intro ?? 1, show = motion ? clamp(Math.min((2.4 - left) / 0.3, left / 0.3), 0.001) : 1, ease = 1 - (1 - show) ** 3;
    const cx = canvas.width / 2, cy = canvas.height * 0.5, high = u * 0.2, boss = !!src.bo;
    g2.save(); g2.globalAlpha = show; g2.translate(cx, cy); g2.scale(1, ease);
    g2.fillStyle = '#050817c4'; g2.fillRect(-cx, -high / 2, canvas.width, high);
    g2.fillStyle = boss ? '#ff4d6d' : '#ffd166';
    if (boss) for (let x = -cx - u * 0.1; x < cx; x += u * 0.07) for (const y of [-high / 2, high / 2 - u * 0.02]) { path(g2, [[x, y + u * 0.02], [x + u * 0.02, y], [x + u * 0.055, y], [x + u * 0.035, y + u * 0.02]]); g2.fill(); }
    else for (const y of [-high / 2, high / 2 - u * 0.004]) g2.fillRect(-cx * ease, y, canvas.width * ease, u * 0.004);
    g2.textAlign = 'center'; g2.textBaseline = 'middle';
    g2.font = `900 ${u * 0.09}px "Baloo 2", system-ui, sans-serif`; g2.fillText(boss ? 'WARNING: BOSS' : `WAVE ${src.wv}`, 0, -u * 0.014);
    g2.font = `700 ${u * 0.032}px system-ui, sans-serif`; g2.fillStyle = '#ffffffcc';
    g2.fillText(boss ? `Wave ${src.wv} of ${h.waves}` : `of ${h.waves}`, 0, u * 0.056);
    g2.restore();
  }

  let sideKey = '';
  function setChip(k, text, share) {
    const box = $(`sgChip_${k}`);
    box.hidden = !text;
    if (!text) return;
    const label = $(`sgChipText_${k}`), bar = $(`sgChipBar_${k}`), size = `${Math.round(clamp(share) * 50) * 2}%`;
    if (label.textContent !== text) label.textContent = text;
    if (bar.style.width !== size) bar.style.width = size;
  }
  function updateSide(src) {
    const h = S.starguard, bossPercent = src.bo ? Math.max(0, Math.min(100, Math.ceil(src.bo[2] / Math.max(1, src.bo[3]) * 100))) : null;
    const me = h.me != null ? src.sh[h.me] : null, on = me?.[1] && !S.paused;
    // the time bars move with every snapshot; the rest only when something changed
    setChip('shield', on && me[3] ? '🛡️' : '', 1);
    setChip('rapid', on && me[4] ? '⚡' : '', (me?.[9] || 0) / POWER_SECS);
    setChip('spread', on && me[5] ? '🔱' : '', (me?.[10] || 0) / POWER_SECS);
    const combo = me?.[8] ?? 0, times = 1 + Math.min(2, Math.floor(combo / 10));
    setChip('combo', on && combo >= 3 ? `🔥 ${combo}${times > 1 ? ` x${times}` : ''}` : '', times > 2 ? 1 : (combo % 10) / 10);
    const key = JSON.stringify([src.sh.map((s) => [s[6], s[7], s[1], s[8], s[3], Math.ceil(s[9] || 0), Math.ceil(s[10] || 0)]), src.lv, src.wv, src.st, bossPercent, src.bo?.[4], S.phase, S.paused, h.me, src.pu.map((p) => p[2]).sort()]);
    if (key === sideKey) return;
    sideKey = key;
    const crew = $('sgCrew'); crew.innerHTML = '';
    src.sh.forEach((s, i) => {
      const p = ctx.player(h.seats[i]);
      const row = ctx.el('div', 'seat-row');
      const spot = ctx.el('span', 'mini-disc'); spot.style.background = p?.color ?? '#888';
      row.append(spot, ctx.el('span', 'grow', `${i + 1} · ${p?.name ?? 'left'}${i === h.me ? ' (you)' : ''}${s[1] ? '' : ' 💥'}`), ctx.el('span', '', s[7] ? '💣'.repeat(Math.min(3, s[7])) : ''), ctx.el('b', '', String(s[6])));
      crew.append(row);
    });
    const bombs = me ? me[7] ?? 0 : null;
    $('sgHud').textContent = `Wave ${src.wv}/${h.waves}`;
    $('sgLives').textContent = src.lv > 5 ? `❤️ ×${src.lv}` : '❤️'.repeat(Math.max(0, src.lv)) || '💀';
    $('sgLives').className = `sg-lives${src.lv <= 1 ? ' low' : ''}`;
    $('sgStatus').textContent = `${src.lv} shared ${src.lv === 1 ? 'life' : 'lives'}${bombs == null ? '' : ` · ${bombs} ${bombs === 1 ? 'bomb' : 'bombs'}`}${bossPercent == null ? '' : ` · ${src.bo[4] ? 'Enraged boss' : 'Boss'} ${bossPercent}%`}`;
    const incoming = [...new Set(src.pu.map((p) => POWER_NAMES[p[2]] || 'Power'))].sort();
    const incomingText = incoming.length ? `Incoming: ${incoming.join(', ')}` : '';
    if ($('sgIncoming').textContent !== incomingText) $('sgIncoming').textContent = incomingText;
    const powers = [];
    if (me?.[3]) powers.push('🛡️ Shield');
    if (me?.[4]) powers.push(`⚡ Rapid ${Math.ceil(me[9] || 0)}s`);
    if (me?.[5]) powers.push(`🔱 Spread ${Math.ceil(me[10] || 0)}s`);
    $('sgPower').textContent = on ? powers.join(' · ') : '';
    $('sgNote').textContent = S.paused ? '⏸ Game paused' : S.phase !== 'playing' ? '' : !me ? '🛸 Watching the crew' : !me[1] ? '💥 Respawning…' : powers.length || combo >= 3 ? '' : 'Drag to steer · auto-fire';
    $('sgBomb').disabled = !me || !me[1] || !me[7] || S.phase !== 'playing' || S.paused || src.st !== 'fight';
    $('sgBomb').textContent = `💣 Bomb${me ? ` · ${me[7]}` : ''}`;
  }

  function render(s, c) {
    const first = !S;
    const stopped = s.paused || s.phase !== 'playing';
    if (stopped) {
      net = null; keys = {}; pointerId = null; target = null;
      own = s.starguard.sh[s.starguard.me]?.[0] ?? null;
    }
    S = s; ctx = c;
    if (first || !canvas.width) resize();
    sideKey = '';
    $('sgHint').hidden = s.starguard.me == null;
    // #2379 after a run: how far, what it cost, and who did what
    const sum = s.starguard.summary, box = $('sgSummary');
    box.hidden = !sum;
    if (sum) {
      const won = sum.wave >= sum.waves && s.phase !== 'playing' && sum.livesLost < (s.starguard.lv + sum.livesLost);
      const rows = sum.ships.slice().sort((a, b) => b.score - a.score).map((x) => {
        const tr = ctx.el('tr');
        [ctx.player(x.pid)?.name ?? '?', x.score, x.kills, x.deaths, x.grazes].forEach((v) => tr.append(ctx.el('td', '', String(v))));
        return tr;
      });
      const table = ctx.el('table', 'sg-sumtable'), head = ctx.el('tr');
      ['Pilot', 'Score', 'Kills', 'Ships lost', 'Near misses'].forEach((h) => head.append(ctx.el('th', '', h)));
      table.append(head, ...rows);
      box.replaceChildren(ctx.el('h3', '', '📊 The run'),
        ctx.el('p', 'hint left', `Reached wave ${sum.wave} of ${sum.waves}${won ? ' (all cleared)' : ''} · shared lives lost: ${sum.livesLost} · bosses defeated: ${sum.bosses} · flawless waves: ${sum.flawless} (+50 each to everyone).`),
        table, ctx.el('p', 'hint left', 'Score = kills (combos multiply) + 25 × wave per cleared wave + flawless bonuses + near misses + pickups + 200 per boss finished.'));
    }
  }

  const turnText = (s) => (s.phase === 'playing' ? `🛸 Wave ${s.starguard.wv}/${s.starguard.waves}` : null);
  const myMove = (s) => s.phase === 'playing' && s.starguard.me != null;

  return { mount, render, unmount, fast, turnText, myMove, focus: true };
})();
