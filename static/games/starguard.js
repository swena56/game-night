// Star Guard: the server runs the sky (aliens, shots, power-ups) and streams snapshots ~20 times a second over
// the fast channel. This module draws the sky on a canvas, predicts the viewer's own ship so steering feels
// instant, and sends the finger's x position (~30/s). Drag to steer; the ship fires by itself.
UI.starguard = (() => {
  let S, ctx, canvas, g2, raf = 0, ro = null, net = null, stars = [];
  const DRAG_GAIN = 1.25;   // a finger's slide moves the ship a little further than the finger (#674)
  let grab = null, own = null, target = null, lastSent = 0, shown = [], bossShown = null, keys = {}, keyHandler = null, keyUp = null, blurHandler = null, pointerId = null;
  let lastLives = null, flash = 0, prevAl = [], prevPu = [], prevUfo = null, lastUfoSnap = null, hadBoss = false, lastSnap = null, lastFrame = 0, ownAlive = null, lastOwnShots = null, lastImpact = 0, lastPickupEvent = null;
  const fx = Fx2D.create({ cap: 260 }), KIND_COLOR = ['#7bd88f', '#ffb703', '#ef476f'];
  const SPEED = 1.1;  // must match SHIP_SPEED in games/starguard.py
  const $ = (id) => document.getElementById(id);
  const POWERS = { rapid: '⚡', spread: '🔱', shield: '🛡️', life: '❤️', bomb: '💣' };
  const POWER_NAMES = { rapid: 'Rapid', spread: 'Spread', shield: 'Shield', life: 'Life', bomb: 'Bomb' };
  const animationsOn = () => typeof motionOK !== 'function' || motionOK();

  function mount(main, side) {
    S = null; net = null; own = null; ownAlive = null; lastOwnShots = null; lastImpact = 0; lastPickupEvent = null; target = null; shown = []; bossShown = null; keys = {}; pointerId = null; lastSent = 0; lastFrame = 0; sideKey = ''; lastLives = null; flash = 0; prevAl = []; prevPu = []; prevUfo = null; lastUfoSnap = null; hadBoss = false; lastSnap = null; fx.clear?.();
    main.innerHTML = `<div class="sg"><div class="sg-stage" id="sgStage"><div class="sg-controls"><span><span id="sgStatus"></span><br><span id="sgPower">🛸 Drag to steer · auto-fire</span><span id="sgIncoming" class="sg-incoming" aria-live="polite"></span></span><button id="sgBomb" class="primary sg-bomb" type="button">💣 Bomb</button></div><canvas id="sgCanvas" aria-label="Star Guard playfield. Use left and right arrows to steer and space to use a bomb."></canvas></div></div>`;
    side.innerHTML = `<div class="panel"><div id="sgHud" class="sg-hud"></div><div id="sgSummary" class="sg-summary" hidden></div><div id="sgCrew"></div>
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
    cancelAnimationFrame(raf); ro?.disconnect();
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
    stars = Array.from({ length: 50 }, () => [Math.random(), Math.random(), 0.4 + Math.random() * 1.2]);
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

  // ---------- drawing
  const colorOf = (i) => ctx?.player(S.starguard.seats[i])?.color || '#8ecae6';

  function ship(x, y, color, u, alpha = 1, shield = false, me = false) {
    g2.save(); g2.globalAlpha = alpha; g2.translate(x, y);
    g2.shadowColor = color; g2.shadowBlur = u * 0.04;
    g2.fillStyle = color; g2.beginPath();
    g2.moveTo(0, -u * 0.05); g2.lineTo(u * 0.04, u * 0.035); g2.lineTo(u * 0.014, u * 0.02); g2.lineTo(-u * 0.014, u * 0.02); g2.lineTo(-u * 0.04, u * 0.035); g2.closePath(); g2.fill();
    g2.strokeStyle = '#ffffffaa'; g2.lineWidth = u * 0.0025; g2.stroke();
    g2.fillStyle = '#d6f8ff'; g2.beginPath(); g2.moveTo(-u * 0.01, u * 0.026); g2.lineTo(0, u * 0.049); g2.lineTo(u * 0.01, u * 0.026); g2.closePath(); g2.fill();
    g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(0, -u * 0.005, u * 0.012, 0, 7); g2.fill();
    if (me) { g2.strokeStyle = '#fff'; g2.lineWidth = u * 0.004; g2.beginPath(); g2.moveTo(-u * 0.025, u * 0.05); g2.lineTo(u * 0.025, u * 0.05); g2.stroke(); }
    if (shield) { g2.strokeStyle = '#7bdff2'; g2.lineWidth = u * 0.006; g2.beginPath(); g2.arc(0, 0, u * 0.06, 0, 7); g2.stroke(); }
    g2.restore();
  }

  function alien(x, y, kind, hp, u, t) {
    const c = ['#7bd88f', '#ffb703', '#ef476f'][kind], w = u * 0.036, wob = Math.sin(t * 6 + x * 30) * u * 0.004;
    g2.save(); g2.translate(x, y); g2.fillStyle = hp > 1 ? '#fff' : c; g2.shadowColor = c; g2.shadowBlur = u * 0.02;
    g2.beginPath(); g2.ellipse(0, 0, w, w * 0.62, 0, Math.PI, 0); g2.lineTo(w, w * 0.45 + wob); g2.lineTo(w * 0.4, w * 0.2); g2.lineTo(0, w * 0.5 - wob); g2.lineTo(-w * 0.4, w * 0.2); g2.lineTo(-w, w * 0.45 + wob); g2.closePath(); g2.fill();
    g2.fillStyle = '#10121c'; g2.beginPath(); g2.arc(-w * 0.35, -w * 0.1, w * 0.14, 0, 7); g2.arc(w * 0.35, -w * 0.1, w * 0.14, 0, 7); g2.fill();
    g2.restore();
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
    g2.clearRect(0, 0, canvas.width, canvas.height);
    fx.step(frameDt);
    fx.begin(g2);
    const bg = g2.createLinearGradient(0, 0, 0, canvas.height); bg.addColorStop(0, '#060a1c'); bg.addColorStop(1, '#14103a');
    g2.fillStyle = bg; g2.fillRect(0, 0, canvas.width, canvas.height);
    // A quiet nebula adds depth without competing with the bullets or ship silhouettes.
    const nebula = g2.createRadialGradient(canvas.width * 0.82, canvas.height * 0.32, 0, canvas.width * 0.82, canvas.height * 0.32, canvas.width * 0.7);
    nebula.addColorStop(0, '#4e3b9638'); nebula.addColorStop(1, '#251a5000');
    g2.fillStyle = nebula; g2.fillRect(0, 0, canvas.width, canvas.height);
    g2.fillStyle = '#ffffff';
    for (const [sx, sy, sp] of stars) { g2.globalAlpha = 0.25 + sp * 0.2; g2.fillRect(sx * canvas.width, ((sy + (motion ? t * 0.02 * sp : 0)) % 1) * canvas.height, sp, sp); }
    g2.globalAlpha = 1;
    // the line the aliens must not cross
    const breachY = Y(h.bottomY ?? 1.36);
    g2.strokeStyle = '#ef476f88'; g2.lineWidth = Math.max(1, u * 0.002); g2.setLineDash([u * 0.02, u * 0.02]); g2.beginPath(); g2.moveTo(0, breachY); g2.lineTo(canvas.width, breachY); g2.stroke(); g2.setLineDash([]);
    g2.save(); g2.textAlign = 'left'; g2.textBaseline = 'bottom'; g2.font = `700 ${u * 0.03}px system-ui, sans-serif`;
    g2.fillStyle = '#ffb9c3'; g2.fillText('BREACH LINE', u * 0.02, breachY - u * 0.01); g2.restore();
    // aliens
    for (const a of src.al) alien(X(a[0]), Y(a[1]), a[3], a[2], u, motion ? t : 0);
    // 💥 an alien that has vanished since the last snapshot burst where it was (nothing near it any more)
    if (src !== lastSnap) {
      const shots = h.me == null ? null : src.sh[h.me]?.[11];
      if (shots != null && lastOwnShots != null && shots > lastOwnShots && S.phase === 'playing' && !S.paused && !document.hidden) ctx.sfx?.('sglaser');
      lastOwnShots = shots ?? null;
      let destroyed = false;
      for (const a of prevAl) if (lastSnap?.wv === src.wv && !src.al.some((b) => a[4] != null && b[4] != null ? a[4] === b[4] : Math.abs(b[0] - a[0]) < 0.045 && Math.abs(b[1] - a[1]) < 0.045)) {
        destroyed = true;
        const c = KIND_COLOR[a[3]] || '#fff';
        fx.burst(X(a[0]), Y(a[1]), 12, { colors: [c, '#ffffff'], speed: [u * 0.12, u * 0.4], size: u * 0.012, life: [0.3, 0.7] });
        fx.ring(X(a[0]), Y(a[1]), { r0: u * 0.02, r1: u * 0.09, color: c, width: u * 0.006, life: 0.4 });
      }
      if (destroyed && now - lastImpact >= 180 && S.phase === 'playing' && !S.paused && !document.hidden) { ctx.sfx?.('sgimpact'); lastImpact = now; }
      prevAl = src.al.map((a) => [a[0], a[1], a[2], a[3], a[4]]);
      // A shield is consumed by a hit and grants brief invulnerability; show the save at the ship.
      let blocked = false;
      src.sh.forEach((sh, i) => {
        const previous = lastSnap?.sh?.[i];
        if (!previous?.[1] || !previous[3] || !sh[1] || sh[3] || !(sh[2] > 0) || lastSnap.wv !== src.wv) return;
        const x = X(i === h.me && own != null ? own : sh[0]), y = Y(h.shipY);
        fx.ring(x, y, { r0: u * 0.04, r1: u * 0.15, color: '#7bdff2', width: u * 0.008, life: 0.45 });
        fx.text(x, y - u * 0.1, 'BLOCKED', { color: '#b8f4ff', size: u * 0.045, rise: u * 0.08 });
        blocked = true;
      });
      if (blocked && S.phase === 'playing' && !S.paused && !document.hidden) ctx.sfx?.('lock');
      const showPickup = (seat, kind, x) => {
        const c = colorOf(seat), px = X(x), py = Y(h.shipY);
        fx.ring(px, py, { r0: u * 0.03, r1: u * 0.14, color: c, width: u * 0.008, life: 0.5 });
        fx.spark(px, py, 14, { color: c, speed: [u * 0.1, u * 0.35], size: [u * 0.006, u * 0.012] });
        fx.text(px, py - u * 0.07, POWERS[kind] || '✨', { size: u * 0.07, rise: u * 0.12 });
      };
      if (Array.isArray(src.ev)) {
        // The first snapshot establishes a baseline so reconnecting doesn't replay old pickups.
        let mine = false;
        for (const [id, seat, kind, x] of src.ev) {
          if (lastPickupEvent != null && id > lastPickupEvent) { showPickup(seat, kind, x); if (seat === h.me) mine = true; }
        }
        lastPickupEvent = Math.max(lastPickupEvent ?? 0, ...src.ev.map((event) => event[0]));
        if (mine && S.phase === 'playing' && !S.paused && !document.hidden) ctx.sfx?.('pickup');
      } else {
        // Compatibility with an older server while it is being restarted.
        for (const q of prevPu) if (!src.pu.some((r) => Math.abs(r[0] - q[0]) < 0.12 && Math.abs(r[1] - q[1]) < 0.12)) {
          const near = src.sh.reduce((best, sh, i) => sh[1] && Math.abs(sh[0] - q[0]) < 0.14 &&
            (best < 0 || Math.abs(sh[0] - q[0]) < Math.abs(src.sh[best][0] - q[0])) ? i : best, -1);
          if (near >= 0 && q[1] >= h.shipY - 0.25) showPickup(near, q[2], src.sh[near][0]);
        }
      }
      prevPu = src.pu.map((q) => [q[0], q[1], q[2]]);
      if (hadBoss && !src.bo) {   // the boss goes down: a big blast
        fx.burst(X(bossShown?.[0] ?? 0.5), Y(bossShown?.[1] ?? 0.2), 40, { colors: ['#ffd166', '#ef476f', '#fff'], speed: [u * 0.15, u * 0.7], size: u * 0.016, life: [0.5, 1.1] });
        fx.shake(u * 0.03); fx.flash('#ffd166', 0.3, 400);
      }
      hadBoss = !!src.bo; lastSnap = src;
    }
    // boss
    if (src.bo) {
      const smoothing = 1 - Math.exp(-21 * frameDt);
      bossShown = bossShown ? [bossShown[0] + (src.bo[0] - bossShown[0]) * smoothing, bossShown[1] + (src.bo[1] - bossShown[1]) * smoothing] : [src.bo[0], src.bo[1]];
      const bx = X(bossShown[0]), by = Y(bossShown[1]), w = u * 0.14;
      g2.save(); g2.translate(bx, by); g2.shadowColor = '#ef476f'; g2.shadowBlur = u * (src.bo[4] ? 0.1 : 0.06);
      g2.fillStyle = src.bo[4] ? '#d1345b' : '#8e3b9b'; g2.beginPath(); g2.ellipse(0, 0, w, w * 0.55, 0, Math.PI, 0); g2.lineTo(w, w * 0.4); g2.lineTo(w * 0.5, w * 0.2); g2.lineTo(0, w * 0.45); g2.lineTo(-w * 0.5, w * 0.2); g2.lineTo(-w, w * 0.4); g2.closePath(); g2.fill();
      // #674: the eyes charge up (and a ring tightens under it) in the half second before a spread
      const charge = src.bo[5] != null ? Math.max(0, Math.min(1, 1 - (src.bo[5] - dt) / 0.6)) : 0;
      g2.fillStyle = charge > 0 ? `rgb(255, ${Math.round(209 - 150 * charge)}, ${Math.round(102 - 80 * charge)})` : '#ffd166';
      if (charge > 0) { g2.shadowColor = '#ff3b3b'; g2.shadowBlur = u * 0.05 * charge; }
      g2.beginPath(); g2.arc(-w * 0.35, -w * 0.1, w * 0.12 * (1 + 0.4 * charge), 0, 7); g2.arc(w * 0.35, -w * 0.1, w * 0.12 * (1 + 0.4 * charge), 0, 7); g2.arc(0, -w * 0.25, w * 0.12 * (1 + 0.4 * charge), 0, 7); g2.fill();
      if (charge > 0 && motion) { g2.strokeStyle = `rgba(255, 80, 80, ${charge})`; g2.lineWidth = u * 0.006; g2.beginPath(); g2.arc(0, w * 0.5, w * (1.4 - charge * 0.9), 0, 7); g2.stroke(); }
      g2.restore();
      const health = Math.max(0, Math.min(1, src.bo[2] / Math.max(1, src.bo[3])));
      g2.fillStyle = '#050817dd'; g2.fillRect(canvas.width * 0.12, u * 0.018, canvas.width * 0.76, u * 0.095);
      g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = `800 ${u * 0.032}px system-ui, sans-serif`;
      g2.fillStyle = '#fff'; g2.fillText(`${src.bo[4] ? 'ENRAGED BOSS' : 'BOSS'} · ${Math.ceil(health * 100)}%`, canvas.width / 2, u * 0.045);
      g2.fillStyle = '#403349'; g2.fillRect(canvas.width * 0.15, u * 0.073, canvas.width * 0.7, u * 0.022);
      g2.fillStyle = src.bo[4] ? '#ff674f' : '#ef476f'; g2.fillRect(canvas.width * 0.15, u * 0.073, canvas.width * 0.7 * health, u * 0.022);
    } else bossShown = null;
    // 🛸 the bonus saucer: a glowing disc skimming the top, with a ring of lights
    if (src.uf != null) {
      const ux = X(src.uf), uy = Y(0.065), uw = u * 0.06;
      g2.save(); g2.translate(ux, uy); g2.shadowColor = '#ffd166'; g2.shadowBlur = u * 0.04;
      g2.fillStyle = '#9aa6c4'; g2.beginPath(); g2.ellipse(0, 0, uw, uw * 0.3, 0, 0, 7); g2.fill();
      g2.fillStyle = '#7bdff2'; g2.beginPath(); g2.ellipse(0, -uw * 0.2, uw * 0.45, uw * 0.35, 0, Math.PI, 0); g2.fill();
      for (let k = -2; k <= 2; k++) { g2.fillStyle = Math.floor((motion ? t * 8 : 0) + k) % 2 ? '#ffd166' : '#ef476f'; g2.beginPath(); g2.arc(k * uw * 0.36, uw * 0.02, uw * 0.07, 0, 7); g2.fill(); }
      g2.restore();
    }
    if (prevUfo != null && src.uf == null && src !== lastUfoSnap) {
      if (prevUfo > -0.02 && prevUfo < h.W + 0.02) {
        fx.burst(X(prevUfo), Y(0.065), 22, { colors: ['#ffd166', '#7bdff2', '#fff'], speed: [u * 0.12, u * 0.5], size: u * 0.012, life: [0.4, 0.9] });
        fx.text(X(prevUfo), Y(0.065) + u * 0.04, '+100', { kind: 'gold', size: u * 0.06, rise: u * 0.1 });
      }
    }
    if (src !== lastUfoSnap) { prevUfo = src.uf ?? null; lastUfoSnap = src; }
    // power-ups and shots
    g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = `${u * 0.06}px system-ui, "Noto Color Emoji", sans-serif`;
    for (const p of src.pu) {
      const x = X(p[0]), y = Y(p[1]);
      g2.font = `${u * 0.06}px system-ui, "Noto Color Emoji", sans-serif`;
      g2.fillText(POWERS[p[2]] || '✨', x, y);
      g2.font = `700 ${u * 0.027}px system-ui, sans-serif`;
      g2.lineWidth = u * 0.007; g2.strokeStyle = '#060a1c'; g2.fillStyle = '#fff';
      const label = POWER_NAMES[p[2]] || 'Power';
      g2.strokeText(label, x, y + u * 0.044); g2.fillText(label, x, y + u * 0.044);
    }
    g2.lineCap = 'round';
    for (const b of src.pb) { g2.strokeStyle = colorOf(b[2]); g2.lineWidth = u * 0.008; const y = Y(b[1] - 1.9 * dt), x = X(b[0] + (b[3] ?? 0) * dt); g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x, y + u * 0.04); g2.stroke(); }
    g2.fillStyle = '#ff6b6b'; g2.shadowColor = '#ff6b6b'; g2.shadowBlur = u * 0.02;
    for (const b of src.eb) { const x = X(b[0] + (b[2] ?? 0) * dt), y = Y(b[1] + (b[3] ?? 0.62) * dt); g2.fillStyle = '#ff6b6b'; g2.beginPath(); g2.arc(x, y, u * 0.014, 0, 7); g2.fill(); g2.fillStyle = '#fff3df'; g2.beginPath(); g2.arc(x, y, u * 0.005, 0, 7); g2.fill(); }
    g2.shadowBlur = 0;
    // ships
    src.sh.forEach((s, i) => {
      if (!s[1]) return;
      shown[i] = shown[i] == null ? s[0] : shown[i] + (s[0] - shown[i]) * (1 - Math.exp(-26 * frameDt));
      const x = i === h.me && own != null ? own : shown[i];
      ship(X(x), Y(h.shipY), colorOf(i), u, s[2] > 0 && (!motion || Math.floor(t * 10) % 2) ? 0.6 : 1, !!s[3], i === h.me);
    });
    // Numbers match the crew list, so ships remain identifiable without relying on colour.
    // Stagger labels vertically when several ships share the same lane.
    if (src.sh.length > 1) {
      g2.save(); g2.textAlign = 'center'; g2.textBaseline = 'middle';
      g2.font = `800 ${Math.max(10, u * 0.033)}px system-ui, sans-serif`;
      g2.lineWidth = Math.max(3, u * 0.012); g2.strokeStyle = '#070b1e'; g2.fillStyle = '#fff';
      src.sh.forEach((s, i) => {
        if (!s[1]) return;
        const x = i === h.me && own != null ? own : shown[i], label = i === h.me ? `YOU ${i + 1}` : String(i + 1);
        const px = Math.max(u * 0.075, Math.min(canvas.width - u * 0.075, X(x))), py = Y(h.shipY - 0.085 - (i % 3) * 0.045);
        g2.strokeText(label, px, py); g2.fillText(label, px, py);
      });
      g2.restore();
    }
    // lost-a-life flash
    if (lastLives != null && src.lv < lastLives) { if (motion) flash = 1; ctx.sfx?.('groan'); fx.shake(u * 0.02); }
    lastLives = src.lv;
    if (!motion) flash = 0;
    if (flash > 0) { g2.fillStyle = `rgba(239,71,111,${flash * 0.3})`; g2.fillRect(0, 0, canvas.width, canvas.height); flash = Math.max(0, flash - frameDt * 3); }
    fx.draw(g2); fx.end(g2);
    // HUD on the sky
    g2.textAlign = 'left'; g2.fillStyle = '#fff'; g2.font = `700 ${u * 0.05}px system-ui, sans-serif`;
    g2.fillText(`Wave ${src.wv}/${h.waves}`, u * 0.03, canvas.height - u * 0.035);
    g2.textAlign = 'right'; g2.fillText('❤️'.repeat(Math.min(src.lv, 8)) + (src.lv > 8 ? '+' : '') || '💀', canvas.width - u * 0.03, canvas.height - u * 0.035);
    if (src.st === 'intro') {
      g2.textAlign = 'center'; g2.fillStyle = '#ffd166'; g2.font = `800 ${u * 0.1}px system-ui, sans-serif`;
      g2.fillText(src.bo ? '👾 BOSS' : `Wave ${src.wv}`, canvas.width / 2, canvas.height * 0.42);
    }
    if (S.phase === 'over') { g2.fillStyle = '#0008'; g2.fillRect(0, 0, canvas.width, canvas.height); }
    updateSide(src);
  }

  let sideKey = '';
  function updateSide(src) {
    const h = S.starguard, bossPercent = src.bo ? Math.max(0, Math.min(100, Math.ceil(src.bo[2] / Math.max(1, src.bo[3]) * 100))) : null;
    const key = JSON.stringify([src.sh.map((s) => [s[6], s[7], s[1], s[8], s[3], Math.ceil(s[9] || 0), Math.ceil(s[10] || 0)]), src.lv, src.wv, src.st, bossPercent, src.bo?.[4], S.phase, S.paused, h.me, src.pu.map((p) => p[2]).sort()]);
    if (key === sideKey) return;
    sideKey = key;
    const crew = $('sgCrew'); crew.innerHTML = '';
    src.sh.forEach((s, i) => {
      const p = ctx.player(h.seats[i]);
      const row = ctx.el('div', 'seat-row');
      const dot = ctx.el('span', 'mini-disc'); dot.style.background = p?.color ?? '#888';
      row.append(dot, ctx.el('span', 'grow', `${i + 1} · ${p?.name ?? 'left'}${i === h.me ? ' (you)' : ''}${s[1] ? '' : ' 💥'}`), ctx.el('span', '', s[7] ? '💣'.repeat(Math.min(3, s[7])) : ''), ctx.el('b', '', String(s[6])));
      crew.append(row);
    });
    const bombs = h.me != null ? src.sh[h.me]?.[7] ?? 0 : null;
    $('sgStatus').textContent = `${src.lv} shared ${src.lv === 1 ? 'life' : 'lives'}${bombs == null ? '' : ` · ${bombs} ${bombs === 1 ? 'bomb' : 'bombs'}`}`;
    const incoming = [...new Set(src.pu.map((p) => POWER_NAMES[p[2]] || 'Power'))].sort();
    const incomingText = incoming.length ? `Incoming: ${incoming.join(', ')}` : '';
    if ($('sgIncoming').textContent !== incomingText) $('sgIncoming').textContent = incomingText;
    $('sgHud').textContent = `Wave ${src.wv} of ${h.waves} · ${src.lv} ${src.lv === 1 ? 'life' : 'lives'} shared`;
    if (bossPercent != null) $('sgHud').textContent += ` · ${src.bo[4] ? 'Enraged boss' : 'Boss'} ${bossPercent}%`;
    const me = h.me != null ? src.sh[h.me] : null;
    const powers = [];
    if (me?.[3]) powers.push('🛡️ Shield');
    if (me?.[4]) powers.push(`⚡ Rapid ${Math.ceil(me[9] || 0)}s`);
    if (me?.[5]) powers.push(`🔱 Spread ${Math.ceil(me[10] || 0)}s`);
    $('sgPower').textContent = S.paused ? '⏸ Game paused' : !me ? '🛸 Watching the crew' : !me[1] ? '💥 Respawning…' : powers.join(' · ') || '🛸 Drag to steer · auto-fire';
    $('sgPower').title = powers.length ? 'Active power-ups' : '';
    if (me?.[8] >= 3) $('sgHud').textContent += ` · 🔥 ${me[8]} combo${me[8] >= 10 ? ` x${1 + Math.min(2, Math.floor(me[8] / 10))}` : ''}`;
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

  const turnText = (s) => (s.phase === 'playing' ? `🛸 Wave ${net?.wv ?? s.starguard.wv}/${s.starguard.waves} — ${net?.lv ?? s.starguard.lv} lives` : null);
  const myMove = (s) => s.phase === 'playing' && s.starguard.me != null;

  return { mount, render, unmount, fast, turnText, myMove, focus: true };
})();
