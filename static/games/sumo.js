// Sumo Saucers: the server owns the physics; this module draws the platform in 3D (three.js) or 2D,
// glides saucers between updates using their velocity, and sends the stick and dashes.
// Controls: drag anywhere for a virtual stick (a tap dashes), the 💨 button, or WASD/arrows + Space.
// Once you're knocked out the same controls steer your 👻 ghost and drop ☄️ meteors.
// The server sends hits, shatters, falls and pickups as numbered events ("ev"): they drive the sparks,
// shock rings, falling debris and the synthesized sounds.
UI.sumo = (() => {
  let S, ctx, snap = null, gotAt = 0, gl = null, flat = null, raf = 0, ro = null;
  let keyDown = null, keyUp = null, lostFocus = null, visFn = null, drag = null, stick = [0, 0], sentAt = 0, keys = new Set(), countdownAt = 0;
  let hist = [], replay = null, live = null;  // recent frames; a slow-motion replay of the knock-off; the real state meanwhile
  let lastSeq = -1, flash = null, falls = [], lastCount = 0, sideAt = 0;
  const KEYS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const STICK_PX = 60;
  const POWER = { heavy: ['🪨', 'Heavy!', 0x9a8c7a], shock: ['⚡', 'Shockwave!', 0xffd23f], turbo: ['🔁', 'Turbo dash!', 0x3fe0ff], shield: ['🛡️', 'Shield!', 0x7dffb0], freeze: ['🧊', 'Freeze!', 0x9be7ff],
    anchor: ['⚓', 'Anchor: your next dash is a hard stop', 0x6a8cff], mirror: ['🪞', 'Mirror: the next shove bounces back', 0xe0e0ff] };
  const PW_ICONS = [[1, '🪨'], [2, '🔁'], [4, '🛡️'], [16, '⚓'], [32, '🪞']];
  const $ = (id) => document.getElementById(id);
  const calm = () => document.body.classList.contains('calm');

  let camTop = (() => { try { return localStorage.getItem('sumo.topView') === '1'; } catch { return false; } })();
  function toggleCam() {
    camTop = !camTop;
    try { localStorage.setItem('sumo.topView', camTop ? '1' : '0'); } catch {}
    const b = $('smCam'); if (b) b.textContent = camTop ? '📐 Angled' : '📐 Top';
  }
  function mount(main, side) {
    S = null; snap = null; gl = null; flat = null; drag = null; stick = [0, 0]; keys = new Set(); hist = []; replay = null; live = null;
    lastSeq = -1; flash = null; falls = []; lastCount = 0;
    main.innerHTML = `<div class="sm"><div class="sm-stage" id="smStage">
        <div class="lr-banner" id="smBanner" hidden></div>
        <div class="lr-banner small sm-flash" id="smFlash" hidden></div>
        <div class="sm-pill" id="smPill" aria-live="off" hidden></div>
        <button id="smThumbDash" class="sm-thumb-dash" type="button" aria-label="Dash">💨</button>
        <div class="sm-stick" id="smStick" hidden><span></span></div>
        <div class="sm-bump" id="smBump" hidden><canvas width="300" height="300"></canvas><p></p><button type="button" class="btn small">✕ Skip</button></div></div>
      <div class="sm-bar"><span id="smInfo" class="hint"></span><button id="smBumpBtn" class="btn small" type="button" hidden>↺ Last bump</button><button id="smCam" class="btn small" hidden>${camTop ? '📐 Angled' : '📐 Top'}</button><button id="smDash" class="primary">💨 Dash</button></div></div>`;
    side.innerHTML = `<div class="panel"><div id="smSeats"></div>
      <p class="hint left">Drag anywhere to steer, tap/double-tap or press 💨 to dash. Keyboard: WASD / arrows, Space (dash), V (camera).</p></div>`;
    main.querySelector('.sm').style.touchAction = 'none';
    $('smCam').addEventListener('click', toggleCam);
    $('smBumpBtn').addEventListener('click', showBump);
    $('smBump').addEventListener('pointerdown', (e) => e.stopPropagation());   // the overlay isn't the stick
    $('smBump').querySelector('button').addEventListener('click', hideBump);
    $('smDash').addEventListener('pointerdown', (e) => { e.preventDefault(); dash(); });
    $('smThumbDash').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); dash(); });
    const stage = $('smStage');
    Kit.fit(stage);  // landscape: the ring takes the window's height
    let lastTapAt = 0;
    stage.addEventListener('pointerdown', (e) => {
      if (drag && drag.id !== e.pointerId) return;   // #2064 a second finger doesn't take over the stick
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), moved: false };
      try { stage.setPointerCapture(e.pointerId); } catch {}
      $('smStick').classList.remove('active');
      showStick(e.clientX, e.clientY, 0, 0);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      let dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      const m = Math.hypot(dx, dy);
      if (m > 10) { drag.moved = true; $('smStick').classList.add('active'); }
      if (m > STICK_PX) { dx *= STICK_PX / m; dy *= STICK_PX / m; }
      showStick(drag.x, drag.y, dx, dy);
      setStick(dx / STICK_PX, dy / STICK_PX);
    });
    const release = (e) => {
      if (!drag || (e?.pointerId != null && drag.id !== e.pointerId)) return;
      const t = performance.now();
      if (!drag.moved && (t - drag.at < 300 || t - lastTapAt < 380)) {
        let tx = stick[0], ty = stick[1];
        if (Math.hypot(tx, ty) < 0.2) {
          const r = stage.getBoundingClientRect();
          const dx = drag.x - (r.left + r.width / 2), dy = drag.y - (r.top + r.height / 2);
          const m = Math.hypot(dx, dy);
          if (m > 8) { tx = dx / m; ty = dy / m; }
        }
        dash(tx, ty); lastTapAt = 0;
      }
      else if (!drag.moved) { lastTapAt = t; showFlash('Tap quickly or use 💨 to dash', 800); }
      drag = null; $('smStick').hidden = true; $('smStick').classList.remove('active');
      setStick(0, 0, true);
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    keyDown = (e) => {
      if (e.target?.closest?.('input, textarea, select')) return;
      if (KEYS[e.code]) { e.preventDefault(); keys.add(e.code); keyStick(); }
      else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) dash(); }
      else if (e.code === 'KeyV' && !e.repeat && gl) { e.preventDefault(); toggleCam(); }
    };
    keyUp = (e) => { if (keys.delete(e.code)) keyStick(); };
    addEventListener('keydown', keyDown);
    addEventListener('keyup', keyUp);
    // #2064 leaving the window (alt-tab, app switch) lets go of every key and the stick
    lostFocus = () => {
      if (!keys.size && !drag) return;
      keys.clear(); drag = null; $('smStick').hidden = true; $('smStick').classList.remove('active'); setStick(0, 0, true);
    };
    visFn = () => { if (document.hidden) lostFocus(); };
    addEventListener('blur', lostFocus);
    document.addEventListener('visibilitychange', visFn);
    // #2063 only a real size change rebuilds the canvas (a phone's address bar sliding fires this too)
    let roSize = '';
    ro = window.ResizeObserver ? new ResizeObserver(() => {
      const r = stage.getBoundingClientRect(), key = `${Math.round(r.width)}x${Math.round(r.height)}`;
      if (key === roSize) return;
      roSize = key; (gl || flat)?.resize();
    }) : null;
    ro?.observe(stage);
    const ready = GL3.load();
    ready.then(() => { if (stage.isConnected && !gl) { gl = make3d(stage); if ($('smCam')) $('smCam').hidden = !gl; } }).catch(() => {})
      .finally(() => { if (stage.isConnected && !gl && !flat) flat = make2d(stage); });
    raf = requestAnimationFrame(loop);
  }

  // 🧪 the last bump again, from the positions the server recorded. Drawn over the ring; play goes on underneath.
  let bumpRaf = 0;
  function hideBump() { cancelAnimationFrame(bumpRaf); bumpRaf = 0; const b = $('smBump'); if (b) b.hidden = true; }
  async function showBump() {
    if (!ctx?.peek) return;
    let b;
    try { b = await ctx.peek({ what: 'bump' }); } catch (e) { return ctx.toast(e.message); }
    const box = $('smBump'); if (!box) return;
    cancelAnimationFrame(bumpRaf);
    box.hidden = false;
    const [i, j] = b.hit, other = b.by === i ? j : i, cv = box.querySelector('canvas'), g = cv.getContext('2d');
    box.querySelector('p').textContent = `${nameOf(b.by)} bumps ${nameOf(other)}. The arrow is the way the push went.`;
    if (!g) return;
    const f = b.frames, t0 = f[0][0], t1 = f[f.length - 1][0], still = !motionOK(), start = performance.now(), k = 140 / (b.R + 1.5);
    const P = (x, y) => [150 + x * k, 150 + y * k], rad = (S.sumo.saucer || 1) * k;
    const draw = (now) => {
      if (!box.isConnected || box.hidden) return;
      const t = still ? 0 : t0 + (now - start) / 1000 * 0.5, fr = f.findLast((x) => x[0] <= t) || f[0];
      g.clearRect(0, 0, 300, 300);
      g.fillStyle = '#2a2350'; g.strokeStyle = '#8f7dff'; g.lineWidth = 3; g.beginPath(); g.arc(150, 150, b.R * k, 0, 7); g.fill(); g.stroke();
      if (b.pit) { g.fillStyle = '#0a0818'; g.beginPath(); g.arc(150, 150, b.pit * k, 0, 7); g.fill(); }
      for (const n of [i, j]) {   // each one's path so far
        g.strokeStyle = colorOf(n); g.globalAlpha = 0.6; g.lineWidth = 2; g.beginPath();
        f.filter((x) => x[0] <= t).forEach((x, q) => { const [X, Y] = P(...x[1][n]); q ? g.lineTo(X, Y) : g.moveTo(X, Y); });
        g.stroke(); g.globalAlpha = 1;
      }
      fr[1].forEach((s, n) => {
        if (s[2] === 2) return;
        const [X, Y] = P(s[0], s[1]);
        g.globalAlpha = n === i || n === j ? (s[2] ? 0.4 : 1) : 0.3;
        g.fillStyle = colorOf(n); g.beginPath(); g.arc(X, Y, rad, 0, 7); g.fill(); g.globalAlpha = 1;
      });
      if (t >= 0) {
        const [X, Y] = P(b.x, b.y), L = Math.min(70, 18 + b.imp * 4), ex = X + b.dir[0] * L, ey = Y + b.dir[1] * L, a = Math.atan2(b.dir[1], b.dir[0]);
        g.strokeStyle = g.fillStyle = '#ffd23f'; g.lineWidth = 4; g.beginPath(); g.moveTo(X, Y); g.lineTo(ex, ey); g.stroke();
        g.beginPath(); g.moveTo(ex + Math.cos(a) * 10, ey + Math.sin(a) * 10); g.lineTo(ex + Math.cos(a + 2.2) * 8, ey + Math.sin(a + 2.2) * 8); g.lineTo(ex + Math.cos(a - 2.2) * 8, ey + Math.sin(a - 2.2) * 8); g.fill();
      }
      if (still) return;
      if (t > t1 + 0.4) return hideBump();
      bumpRaf = requestAnimationFrame(draw);
    };
    draw(performance.now());
  }

  function unmount() {
    hideBump();
    cancelAnimationFrame(raf); ro?.disconnect();
    removeEventListener('keydown', keyDown); removeEventListener('keyup', keyUp);
    removeEventListener('blur', lostFocus); document.removeEventListener('visibilitychange', visFn);
    gl?.dispose(); gl = null; flat = null;
  }

  const me = () => S?.sumo?.me;
  const playing = () => me() != null && S.phase === 'playing';
  const colorOf = (i) => (i >= (S?.sumo?.seats?.length ?? 99) ? '#9aa0b4' : ctx.player(S.sumo.seats[i])?.color ?? '#888');
  const nameOf = (i) => (i >= (S?.sumo?.seats?.length ?? 99) ? '🛸 The giant' : ctx.player(S.sumo.seats[i])?.name ?? '?');
  // #2168.14 a cosmetic silhouette for your saucer
  const SHAPE_ICON = { disc: '🛸 Disc', ring: '⭕ Ring', star: '⭐ Star', tri: '🔺 Tri' };
  let myShape = (() => { try { return localStorage.getItem('sumo.shape') || 'disc'; } catch { return 'disc'; } })(), shapeSent = false;

  function showStick(x, y, dx, dy) {
    const st = $('smStick'), box = $('smStage').getBoundingClientRect();
    st.hidden = false;
    st.style.left = `${x - box.left}px`; st.style.top = `${y - box.top}px`;
    st.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  function keyStick() {
    let x = 0, y = 0;
    for (const k of keys) { x += KEYS[k][0]; y += KEYS[k][1]; }
    x = Math.sign(x); y = Math.sign(y);
    const m = Math.hypot(x, y) || 1;   // #2065 a diagonal is as strong as a straight push
    setStick(x / m, y / m, true);
  }

  // the stick is sent about 20 times a second while it moves; a release is always delivered
  function setStick(x, y, force = false) {
    stick = [x, y];
    if (!playing()) return;
    const now = performance.now();
    if (!force && now - sentAt < 50) return;
    sentAt = now;
    ctx.input({ sx: +x.toFixed(3), sy: +y.toFixed(3) }, force);
  }
  let coolDenyAt = 0;
  function dashDeny(frozen) {
    const now = performance.now();
    if (now < coolDenyAt) return;
    coolDenyAt = now + 350;
    showFlash(frozen ? '🧊 Frozen!' : '⏳ Recharging…', 550);
    for (const id of ['smDash', 'smThumbDash']) {
      const b = $(id);
      if (b) { b.classList.add('cool-flash'); setTimeout(() => b.classList.remove('cool-flash'), 280); }
    }
  }
  function dash(tx = stick[0], ty = stick[1]) {
    if (!playing()) return;
    const my = snap?.s?.[me()];
    if (my && !my[6]) {
      const rem = Math.max(0, my[5] - (performance.now() - gotAt) / 1000);
      if (my[7] & 8) { dashDeny(true); return; }
      if (rem > 0.05) { dashDeny(false); return; }
    }
    ctx.input({ dash: true, sx: +tx.toFixed(3), sy: +ty.toFixed(3) }, true);
  }

  // ---------- sound: short synthesized hits (no files), in the style of Hover Rally's kit
  const snd = (() => {
    let a = null, warnAt = 0, bumpAt = 0, panNow = 0;
    const on = () => (typeof prefs === 'undefined' || prefs.sound) && !document.hidden;
    // through the app's output, so the volume setting applies (its own context only if that's missing)
    const shared = () => typeof out === 'function';
    function ac() { a ||= shared() ? out().context : new (window.AudioContext || window.webkitAudioContext)(); if (a.state === 'suspended') a.resume(); return a; }
    // #2072 a sound can sit left or right of centre (pan −1…1), by where on the platform it happened
    const base = () => (shared() ? out() : a.destination);
    const dest = () => {
      if (!panNow || !a.createStereoPanner) return base();
      const p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, panNow)); p.connect(base()); return p;
    };
    function tone(f0, f1, dur, type, vol, at = 0) {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
      o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(dest()); o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, f0, f1, q, vol, at = 0) {
      const len = Math.max(1, Math.floor(a.sampleRate * dur)), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.sin(Math.PI * k / len);
      const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at;
      src.buffer = buf; fl.type = 'bandpass'; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.value = vol; src.connect(fl).connect(g).connect(dest()); src.start(t);
    }
    const HITS = {
      bump: (k = 1) => { tone(150, 60, 0.18, 'sine', 0.12 + 0.2 * k); noise(0.08, 1100, 500, 1, 0.2 + 0.4 * k); },  // k: 0..1 by impulse
      dash: (k = 1) => noise(0.3, 500, 2600, 1.3, 0.25 * k),
      shatter: () => { for (let n = 0; n < 4; n++) noise(0.12, 5000 - n * 700, 2500, 6, 0.25, n * 0.03); tone(2200, 1400, 0.2, 'triangle', 0.04); },
      fall: () => { tone(700, 90, 0.9, 'triangle', 0.07); noise(0.5, 300, 80, 0.8, 0.4, 0.7); },
      fallMe: () => { [392, 330, 262, 196].forEach((f, k) => tone(f, f * 0.97, 0.22, 'sawtooth', 0.05, k * 0.16)); noise(0.5, 300, 80, 0.8, 0.4, 0.7); },
      pick: () => [523, 784, 1047].forEach((f, k) => tone(f, f, 0.09, 'square', 0.04, k * 0.05)),
      shield: () => [0, 1, 2, 3].forEach((k) => tone(600 + k * 220, 700 + k * 260, 0.18, 'sine', 0.05, k * 0.04)),
      shock: () => { noise(0.6, 1500, 120, 0.8, 0.9); tone(220, 40, 0.5, 'sawtooth', 0.08); },
      meteor: () => { noise(0.5, 900, 120, 0.7, 0.8); tone(90, 30, 0.5, 'sine', 0.3); },
      drop: () => tone(1800, 600, 0.5, 'sine', 0.035),   // a meteor on its way
      warn: () => [0, 1, 2].forEach((k) => tone(1500, 1500, 0.06, 'square', 0.035, k * 0.18)),
      rumble: () => { noise(0.9, 200, 60, 0.7, 0.8); tone(55, 40, 0.8, 'sine', 0.2); },
      doom: () => [262, 247, 233, 220].forEach((f, k) => tone(f, f, 0.3, 'sawtooth', 0.05, k * 0.2)),   // 💀 sudden death
      beep: () => tone(660, 660, 0.14, 'square', 0.05),
      go: () => tone(1320, 1320, 0.35, 'square', 0.06),
      win: () => [523, 659, 784, 1047].forEach((f, k) => tone(f, f, 0.18, 'triangle', 0.08, k * 0.1)),
      end: () => [523, 392].forEach((f, k) => tone(f, f, 0.18, 'triangle', 0.06, k * 0.12)),
    };
    function play(kind, arg, pan = 0) {
      if (!on()) return;
      panNow = pan;
      const now = performance.now();
      if (kind === 'bump') { if (now < bumpAt) return; bumpAt = now + 60; }
      if (kind === 'warn') { if (now < warnAt) return; warnAt = now + 800; }
      try { ac(); HITS[kind](arg); } catch {}
      panNow = 0;
    }
    return { play };
  })();

  // ---------- state
  function render(s, c) {
    S = s; ctx = c;
    if (lastSeq < 0) lastSeq = s.sumo.seq ?? 0;  // don't replay what happened before we arrived
    take(s.sumo);
    countdownAt = performance.now() + s.sumo.countdown * 1000;
    renderSide();
  }

  function fast(d) {
    if (!S?.sumo || d.rd !== S.sumo.round) return;  // a new round arrives with a full view
    take(d);
    for (const e of d.ev || []) if (e[0] > lastSeq) { lastSeq = e[0]; onEvent(e); }
    const t = performance.now();
    if (t - sideAt > 150) { sideAt = t; renderSide(); }
  }

  function take(d) {
    const i = me(), was = (replay ? live : snap)?.s?.[i], now = d.s?.[i];   // #2066 compare live with live, not with a replay frame
    if (i != null && was && now && !now[6]) {
      const kick = Math.hypot(now[2] - was[2], now[3] - was[3]);
      if (kick > 1.2 && !now[4]) { buzz(35); gl?.shake?.(Math.min(0.9, 0.25 + kick * 0.06)); }  // shoved (not my own dash)
    }
    const st = d.st ?? d.stage;
    const next = { R: d.R, bm: d.bm, s: d.s, st, o: d.o || [], mt: d.mt || [], sk: d.sk ?? -1, sd: d.sd || 0,
      nx: d.nx ?? -1, goo: d.goo || [], safe: d.safe || null, lg: d.lg || 0, lgIn: d.lgIn ?? -1, pts: d.pts || [], rs: d.rs || [], shp: d.shp || [], left: d.left ?? -1 }, t = performance.now();
    if (!shapeSent && S?.sumo?.me != null && myShape !== 'disc' && ctx?.input) { shapeSent = true; ctx.input({ shape: myShape }, true); }
    // the round just ended: replay its last 1.2 s at half speed (inside the 3 s pause before the next round)
    if (next.st === 'over' && (replay ? live : snap)?.st === 'play' && hist.length > 4 && motionOK()) {
      replay = { frames: hist.filter((x) => x.t >= t - 1200), start: t };
      live = next;
    }
    if ((replay ? live : snap)?.st === 'play' && next.st !== 'play') roundEnd(next);
    if (next.st === 'play') {
      hist.push({ t, snap: next }); while (hist[0].t < t - 1500) hist.shift();
      const count = next.s.filter((x) => !x[6]).length;
      if (count === 2 && lastCount > 2 && S.sumo.seats.length > 2) showFlash('⚔️ Last two!');
      lastCount = count;
    } else hist = [];
    if (replay) live = next; else { snap = next; gotAt = t; }
    Object.assign(S.sumo, { R: d.R, bm: d.bm, s: d.s, stage: next.st, ko: d.ko ?? S.sumo.ko });
  }

  function roundEnd(next) {
    const i = me();
    if (i == null) return;
    snd.play(next.s[i] && !next.s[i][6] ? 'win' : 'end');
  }

  function showFlash(text, ms = 1400) { flash = { text, until: performance.now() + ms }; }

  function onEvent(e) {
    const [, kind, ...a] = e, i = me(), now = performance.now();
    const panX = (x) => (snap?.R ? x / snap.R : 0) * 0.8;
    if (kind === 'h') {
      const [x, y, imp, p, q] = a, k = Math.min(1, imp / 18);
      snd.play('bump', p === i || q === i ? k : k * 0.4, panX(x));
      (gl || flat)?.hit(x, y, imp, colorOf(p), colorOf(q));
    } else if (kind === 'd') {
      if (a[0] === i) snd.play('dash', 1);
      else snd.play('dash', 0.35, panX(snap?.s?.[a[0]]?.[0] ?? 0));   // #1355 a rival's dash, quieter and from where they are
    } else if (kind === 'C') {
      if (a[0] === i) dashDeny(!!a[1]);
    } else if (kind === 'b') {
      snd.play('shatter', undefined, Math.cos(((a[0] + 0.5) / (snap?.bm?.length || 16)) * Math.PI * 2) * 0.7); gl?.shatter(a[0]);
    } else if (kind === 'f') {
      snd.play(a[0] === i ? 'fallMe' : 'fall');
      // #2168.10 who sent it over
      // #1354 the knocker gets their own credit banner
      if (a[1] != null && a[1] >= 0 && a[1] !== a[0]) showFlash(a[1] === i ? `💥 You knocked ${nameOf(a[0])} off!` : `💥 ${nameOf(a[1])} knocks ${nameOf(a[0])} off!`, 1500);
      if (a[0] === i) buzz([80, 50, 160]);
      gl?.fall(a[0]);
      falls = falls.filter((t) => now - t < 1200); falls.push(now);
      if (falls.length >= 2) showFlash(falls.length >= 3 ? '💥 Triple knockout!' : '💥 Double knockout!', 1800);
    } else if (kind === 'p') {
      const [who, what] = a;
      snd.play(what === 'shield' ? 'shield' : 'pick');
      if (who === i) { showFlash(`${POWER[what][0]} ${POWER[what][1]}`); buzz(25); }
      gl?.pick(who, what);
    } else if (kind === 'z') {
      snd.play('shock'); (gl || flat)?.ring(snap?.s?.[a[0]]?.[0] ?? 0, snap?.s?.[a[0]]?.[1] ?? 0, 2, POWER.freeze[2]);
      if (a[0] === i) { showFlash('🧊 Frozen!', 1200); buzz([40, 30, 40]); }
    } else if (kind === 's') {
      snd.play('shield'); gl?.pop(a[0]);
      if (a[0] === i) showFlash('🛡️ Saved!');
    } else if (kind === 'w') {
      snd.play('shock'); (gl || flat)?.ring(a[0], a[1], 4, POWER.shock[2]);
      gl?.shake(0.4);
    } else if (kind === 'm') {
      snd.play('meteor', undefined, panX(a[0])); (gl || flat)?.ring(a[0], a[1], 3, 0xff6a3d); gl?.burst(a[0], 0.3, a[1], 24, ['#ffb347', '#ff5f3d'], 6);
      gl?.shake(0.25);
    } else if (kind === 'B') {   // #1350 a bumper regrows
      snd.play('shield', undefined, Math.cos(((a[0] + 0.5) / (snap?.bm?.length || 16)) * Math.PI * 2) * 0.7);
    } else if (kind === 'T') {   // #2076 a ghost has just launched a meteor
      snd.play('drop', undefined, panX(a[1]));
    } else if (kind === 'k') {
      snd.play('warn');
    } else if (kind === 'r') {
      snd.play('rumble'); gl?.crumble(); gl?.shake(0.2);
    } else if (kind === 'x') {
      snd.play('doom'); showFlash('💀 Sudden death! Stay in the 🟢 safe zone', 2200);
    } else if (kind === 'v') {
      snd.play('shield'); if (a[0] === i) { showFlash('🛟 What a save! Turbo for 2 s', 1400); buzz(30); }
    } else if (kind === 'a') {
      snd.play('bump', 0.5); if (a[0] === i) showFlash('⚓ Anchored!', 900);
    } else if (kind === 'M') {
      snd.play('shock'); showFlash(a[0] === i ? '🪞 Reflected!' : `🪞 ${nameOf(a[0])} reflects a shove!`, 1100);
    } else if (kind === 'g') {
      snd.play('pick'); showFlash('🍯 A sticky patch!', 900);
    } else if (kind === 'l') {
      snd.play('warn'); showFlash('🪶 Low gravity in 3…', 1500);
    } else if (kind === 'L') {
      snd.play('pick'); showFlash('🪶 LOW GRAVITY!', 1600);
    } else if (kind === 'n') {
      if (a[0] === i) showFlash('↩ Back on the deck!', 900);
    } else if (kind === 'B') {
      snd.play('win'); showFlash('🛸 The giant goes over!', 2200);
    }
  }

  // during a replay the drawing code reads `snap`, so it is pointed at the recorded frames
  function replayFrame(now) {
    const f = replay.frames, t = f[0].t + (now - replay.start) * 0.5;
    if (t > f.at(-1).t + 300 || S.phase !== 'playing' && t > f.at(-1).t) { snap = live; gotAt = now; replay = null; return; }
    const prev = snap;
    snap = (f.findLast((x) => x.t <= t) || f[0]).snap;
    gotAt = now;
    // #1357 the slow-mo shows the knockouts again: a ring and a burst where each saucer went over
    if (prev && prev !== snap && prev.s) snap.s.forEach((sc, i) => {
      const was = prev.s[i];
      if (was && was[6] === 0 && sc[6] === 1) {
        (gl || flat)?.ring(was[0], was[1], 2.5, 0xff5f6d);
        gl?.burst?.(was[0], 0.3, was[1], 30, ['#ffffff', colorOf(i)], 6);
      }
    });
  }

  function dashLabel() {
    const r = S.sumo, b = $('smDash'); if (!b || !snap) return;
    const mine = r.me != null ? snap.s[r.me] : null;
    const cool = mine ? mine[5] - (performance.now() - gotAt) / 1000 : 0;
    const ghost = mine && mine[6] === 2 && r.ghosts;
    b.disabled = !mine || mine[6] === 1 || (mine[6] === 2 && !ghost) || snap.st !== 'play';
    const icon = ghost ? '☄️' : '💨';
    const txt = cool > 0.05 ? `${icon} ${cool.toFixed(1)}s` : ghost ? '☄️ Meteor' : '💨 Dash';
    if (b.textContent !== txt) b.textContent = txt;
    b.parentElement.hidden = r.me == null;
  }

  function renderSide() {
    const r = S.sumo, box = $('smSeats'); if (!box || !snap) return;
    box.innerHTML = '';
    box.append(ctx.el('div', 'hint left', `Round ${r.round} · first to ${r.target}`));
    r.seats.forEach((pid, i) => {
      const p = ctx.player(pid), s = snap.s[i], out = s?.[6];
      const row = ctx.el('div', 'seat-row lr-row' + (out ? ' out' : ''));
      const dot = ctx.el('span', 'mini-disc'); dot.style.background = colorOf(i);
      const pw = PW_ICONS.filter(([b]) => (s?.[7] ?? 0) & b).map(([, ic]) => ic).join('');
      const ko = r.ko?.[i] ? ctx.el('span', 'sm-ko', `💥${r.ko[i]}`) : '';
      row.append(dot, ctx.el('span', 'grow', `${p?.name ?? 'left'}${i === r.me ? ' (you)' : ''}${out ? (r.ghosts && p ? ' 👻' : ' 🕳️') : ''} ${pw}`),
        ko, ctx.el('b', '', '★'.repeat(r.wins[i]) || '·'));
      box.append(row);
    });
    dashLabel();
    $('smBumpBtn').hidden = r.mode !== 'practice' || !ctx.peek || S.phase !== 'playing';
    const left = snap.bm.split('').filter((x) => x === '1').length;
    const md = r.mode || 'elim', tl = snap.left >= 0 ? ` · ⏱ ${Math.ceil(snap.left)} s` : '';
    $('smInfo').textContent = snap.lg ? '🪶 Low gravity!' : snap.lgIn >= 0 && snap.lgIn <= 3 ? `🪶 Low gravity in ${Math.ceil(snap.lgIn)}…`
      : md === 'points' ? `🎯 Points round${tl}` : md === 'practice' ? `🧪 Practice${tl}` : md === 'boss' ? '🤝 Push the giant off!'
      : snap.sd ? '💀 Sudden death: stay in the 🟢 zone' : snap.sk >= 0 && snap.sk <= 5 ? `🌑 Shrinks in ${Math.ceil(snap.sk)}…` : `${left} bumpers left`;
    if (md === 'points' && snap.pts?.length) box.append(ctx.el('div', 'hint left', '🎯 ' + r.seats.map((pid, k) => `${nameOf(k)} ${snap.pts[k] || 0}`).join(' · ')));
    if (r.teams) box.append(ctx.el('div', 'hint left', '👥 Teams: odd seats vs even seats'));
    // #2168.20 the recap at the end, #2168.14 the silhouette picker
    if (S.phase !== 'playing' && r.stats?.length) box.append(ctx.el('div', 'hint left', '📊 ' + r.seats.map((pid, k) => `${nameOf(k)}: 💥${r.stats[k].ko} 🤜${r.stats[k].shoves} 🛟${r.stats[k].saves} 🕳️${r.stats[k].falls}`).join(' · ')));
    if (r.me != null) {
      const row = ctx.el('div', 'sm-shapes');
      for (const [k, lab] of Object.entries(SHAPE_ICON)) { const b = ctx.el('button', 'btn small' + (k === myShape ? ' on' : ''), lab); b.onclick = () => { myShape = k; try { localStorage.setItem('sumo.shape', k); } catch {} ctx.input({ shape: k }, true); renderSide(); }; row.append(b); }
      box.append(row);
    }
  }

  // where saucer i is now: last known position plus its velocity since then (capped)
  function pos(i, now) {
    const s = snap.s[i];
    const t = snap.st === 'play' ? Math.min(0.12, (now - gotAt) / 1000) : 0;
    return [s[0] + s[2] * t, s[1] + s[3] * t];
  }
  // the rim glows red when a shrink is near: 0 (calm) .. 1 (about to go)
  const warnLevel = () => (snap.sk >= 0 && snap.sk <= 3 ? 1 - snap.sk / 3 : 0);

  let lastCd = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!snap || !S?.sumo) return;
    if (replay) replayFrame(now);
    (gl || flat)?.draw(now);
    const r = S.sumo, cd = (countdownAt - now) / 1000, mine = r.me != null ? snap.s[r.me] : null;
    let text = '';
    if (replay) text = '⏪ Slow-mo';
    else if (S.phase === 'playing' && snap.st === 'countdown') text = cd > 0 ? String(Math.ceil(cd)) : 'GO!';
    else if (S.phase === 'playing' && snap.st === 'over') text = 'Round over';
    // countdown beeps, and GO
    const c = S.phase === 'playing' && snap.st === 'countdown' ? Math.ceil(cd) : 0;
    if (c !== lastCd) { if (c > 0 && c <= 3) snd.play('beep'); else if (c <= 0 && lastCd === 1) snd.play('go'); lastCd = c; }
    $('smBanner').hidden = !text; $('smBanner').textContent = text;
    let small = flash && now < flash.until ? flash.text : '';
    if (!small && !text && S.phase === 'playing' && snap.st === 'play' && mine?.[6]) {
      small = mine[6] === 2 && r.ghosts ? '👻 Drag to aim · tap to drop ☄️' : '🕳️ Off the edge — watching';
    }
    $('smFlash').hidden = !small; $('smFlash').textContent = small;
    $('smFlash').classList.toggle('dim', !(flash && now < flash.until));
    if (mine && mine[5] > 0 && Math.floor(now / 100) % 2 === 0) dashLabel();  // tick the cooldown (#2067: just the button)
    // #1353 my timed powers count down on the stage itself (the side panel is off screen on a phone)
    const tm = mine?.[10], pill = $('smPill');
    if (pill) {
      const el = (now - gotAt) / 1000, parts = tm ? [['🪨', tm[0]], ['🔁', tm[1]], ['🧊', tm[2]]].map(([ic, v]) => [ic, v - el]).filter(([, v]) => v > 0.05) : [];
      const txt = parts.map(([ic, v]) => `${ic} ${v.toFixed(1)}s`).join('  ');
      if (pill.textContent !== txt) pill.textContent = txt;
      pill.hidden = !txt;
    }
  }

  // ---------- three.js arena
  // the phone threw the GPU context away (app switch, memory): start a fresh 3D view
  function lost(stage) {
    if (!stage.isConnected) return;
    gl?.dispose(); gl = make3d(stage);
    if (!gl) flat ||= make2d(stage);
  }

  // a small canvas texture: draw(g, size) paints it
  function canvasTex(T, size, draw) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); if (g) draw(g, size);
    return new T.CanvasTexture(c);
  }

  function make3d(stage) {
    const T = window.THREE;
    let renderer;
    renderer = GL3.renderer({}, { onLost: () => lost(stage) });
    if (!renderer) return null;
    stage.prepend(renderer.domElement);
    const scene = new T.Scene(); scene.background = new T.Color(0x05040d);
    const camera = new T.PerspectiveCamera(42, 1, 0.5, 600);
    const R0 = S?.sumo?.R0 ?? 10;
    // saucers throw soft shadows on the deck (not on 🎨 Low)
    const stg = GL3.stage(renderer, scene, { exposure: 1.1, hemi: [0xbfd9ff, 0x221133, 0.75], key: { i: 0.8, pos: [-8, 20, 10], area: R0 * 1.6, near: 2, far: 60 } });
    // the sky: a nebula dome, slowly turning stars and a ringed planet far below the platform
    const sky = new T.Group(); scene.add(sky);
    {
      const dome = new T.SphereGeometry(300, 24, 16), cols = [], c = new T.Color(), deep = new T.Color(0x02010a), neb = new T.Color(0x2b1257), teal = new T.Color(0x0d3a4a);
      const pa = dome.attributes.position;
      for (let k = 0; k < pa.count; k++) {
        const x = pa.getX(k) / 300, y = pa.getY(k) / 300, z = pa.getZ(k) / 300;
        // two soft clouds of colour, one violet and one teal, on black
        const v = Math.max(0, 1 - Math.hypot(x + 0.5, y + 0.3, z + 0.6) / 1.1), t = Math.max(0, 1 - Math.hypot(x - 0.6, y + 0.5, z - 0.2) / 0.9);
        c.copy(deep).lerp(neb, v * v).lerp(teal, t * t * 0.8);
        cols.push(c.r, c.g, c.b);
      }
      dome.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
      sky.add(new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false })));
      const pts = [];
      for (let k = 0; k < 800; k++) {
        const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), d = 200 + Math.random() * 80;
        pts.push(d * Math.sin(b) * Math.cos(a), d * Math.cos(b), d * Math.sin(b) * Math.sin(a));
      }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      sky.add(new T.Points(sg, new T.PointsMaterial({ size: 1.5, sizeAttenuation: false, color: 0xdfe6ff, transparent: true, opacity: 0.85, depthWrite: false })));
      const planet = new T.Mesh(new T.SphereGeometry(30, 32, 16), new T.MeshStandardMaterial({ color: 0x3d6fb8, emissive: 0x0b1a3a, roughness: 0.8 }));
      const pring = new T.Mesh(new T.RingGeometry(40, 54, 64), new T.MeshBasicMaterial({ color: 0x9fd3ff, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
      pring.rotation.x = Math.PI / 2.3; planet.add(pring);
      planet.position.set(60, -140, -120); sky.add(planet);
    }
    const platform = new T.Group(); scene.add(platform);
    // the deck: glowing panel lines on a dark metal plate (a tiling canvas texture, no image files)
    const deckTex = canvasTex(T, 128, (g, n) => {
      g.fillStyle = '#3a3358'; g.fillRect(0, 0, n, n);
      g.fillStyle = '#433b66'; g.fillRect(4, 4, n / 2 - 8, n / 2 - 8); g.fillRect(n / 2 + 4, n / 2 + 4, n / 2 - 8, n / 2 - 8);
      g.strokeStyle = '#6b5f9a'; g.lineWidth = 3; g.strokeRect(0, 0, n, n); g.beginPath(); g.moveTo(n / 2, 0); g.lineTo(n / 2, n); g.moveTo(0, n / 2); g.lineTo(n, n / 2); g.stroke();
      g.fillStyle = '#8ecae6'; for (const [x, y] of [[0, 0], [n / 2, n / 2], [0, n / 2], [n / 2, 0]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    });
    deckTex.wrapS = deckTex.wrapT = T.RepeatWrapping;
    const sideMat = new T.MeshStandardMaterial({ color: 0x2a2442, metalness: 0.5, roughness: 0.5, emissive: 0x0a0618 });
    const topMat = new T.MeshStandardMaterial({ map: deckTex, metalness: 0.4, roughness: 0.55 });
    const discTex = deckTex.clone(); discTex.needsUpdate = true; discTex.repeat.set(R0 / 2, R0 / 2);
    const discTop = topMat.clone(); discTop.map = discTex;
    const disc = new T.Mesh(new T.CylinderGeometry(R0, R0 * 0.8, 1.2, 64), [sideMat, discTop, sideMat]);
    disc.position.y = -0.6; disc.receiveShadow = true; platform.add(disc);
    // underside glow, so the platform reads as hovering
    const under = new T.Mesh(new T.CircleGeometry(R0 * 0.75, 48), new T.MeshBasicMaterial({ color: 0x5a3cff, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
    under.rotation.x = Math.PI / 2; under.position.y = -1.25; platform.add(under);
    const marks = [];
    for (const f of [0.33, 0.66]) {
      const ring = new T.Mesh(new T.RingGeometry(R0 * f - 0.05, R0 * f + 0.05, 64), new T.MeshBasicMaterial({ color: 0x8a7fc0, side: T.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; platform.add(ring); marks.push(ring);
    }
    // the rim strip: cyan, pulsing red before a shrink
    const rimMat = new T.MeshBasicMaterial({ color: 0x2a9df4 });
    const rim = new T.Mesh(new T.TorusGeometry(R0, 0.07, 6, 96), rimMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.02; platform.add(rim);
    // 🍩 the ring arena: built once per pit radius; shrinking updates outer ring vertices + wall scale without rebuilding geometry (#1339)
    let pitVal = -1, pitR = -1, ringGroup = null, ringTopMesh = null, ringOuterWall = null;
    const pitGlow = new T.Mesh(new T.TorusGeometry(1, 0.06, 8, 64), new T.MeshBasicMaterial({ color: 0xff5fa2 }));
    pitGlow.rotation.x = Math.PI / 2; pitGlow.position.y = 0.03; pitGlow.visible = false; scene.add(pitGlow);
    const ringTop = topMat.clone(); ringTop.map = deckTex.clone(); ringTop.map.needsUpdate = true; ringTop.map.repeat.set(1, 1);
    const pitWallMat = sideMat.clone(); pitWallMat.side = T.BackSide;
    function ensurePit() {
      const pit = S.sumo.pit || 0;
      if (pit !== pitVal) {
        pitVal = pit; pitR = -1;
        if (ringGroup) {
          scene.remove(ringGroup);
          ringGroup.traverse((o) => o.geometry?.dispose?.());
          ringGroup = null; ringTopMesh = null; ringOuterWall = null;
        }
        disc.visible = !pit; under.visible = !pit; marks.forEach((m) => (m.visible = !pit)); pitGlow.visible = !!pit;
        if (!pit) return;
        pitGlow.scale.set(pit, pit, 1);
        ringGroup = new T.Group();
        const topGeo = new T.RingGeometry(pit, Math.max(pit + 0.1, snap.R), 64, 1);
        const pos = topGeo.attributes.position, uv = topGeo.attributes.uv;
        for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) * 0.25, pos.getY(i) * 0.25);
        uv.needsUpdate = true;
        ringTopMesh = new T.Mesh(topGeo, ringTop);
        ringTopMesh.rotation.x = -Math.PI / 2; ringTopMesh.receiveShadow = true;
        ringOuterWall = new T.Mesh(new T.CylinderGeometry(1, 1, 1.2, 64, 1, true), sideMat);
        ringOuterWall.position.y = -0.6;
        const pitWall = new T.Mesh(new T.CylinderGeometry(pit, pit, 1.2, 64, 1, true), pitWallMat);
        pitWall.position.y = -0.6;
        ringGroup.add(ringTopMesh, ringOuterWall, pitWall);
        scene.add(ringGroup);
      }
      if (!pit || !ringTopMesh) return;
      const r = Math.max(pit + 0.05, snap.R);
      if (Math.abs(r - pitR) < 0.005) return;
      pitR = r;
      ringOuterWall.scale.set(r, 1, r);
      const pos = ringTopMesh.geometry.attributes.position, uv = ringTopMesh.geometry.attributes.uv;
      for (let i = 65; i < pos.count; i++) {
        const a = ((i - 65) / 64) * Math.PI * 2;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        pos.setXY(i, x, y); uv.setXY(i, x * 0.25, y * 0.25);
      }
      pos.needsUpdate = true; uv.needsUpdate = true;
      ringTopMesh.geometry.computeBoundingSphere();
    }
    const nb = S?.sumo?.nb ?? 16, bumpers = [];
    const bumperMat = new T.MeshStandardMaterial({ color: 0x8ecae6, emissive: 0x2a9df4, emissiveIntensity: 0.9 });
    for (let k = 0; k < nb; k++) {
      const a = ((k + 0.5) / nb) * 6.283;
      const m = new T.Mesh(new T.BoxGeometry(0.35, 0.5, (6.283 * R0) / nb * 0.82), bumperMat);
      m.position.set(Math.cos(a) * R0, 0.25, Math.sin(a) * R0);
      m.rotation.y = -a;
      platform.add(m); bumpers.push(m);
    }

    // ----- effects: one shared spark pool, flat shock rings, and tumbling debris
    const NP = 260, pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3), pVel = new Float32Array(NP * 3), pLife = new Float32Array(NP);
    let pNext = 0;
    const pGeo = new T.BufferGeometry();
    pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new T.BufferAttribute(pCol, 3));
    const sparks = new T.Points(pGeo, new T.PointsMaterial({ size: 0.28, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    sparks.frustumCulled = false; scene.add(sparks);
    for (let k = 0; k < NP; k++) pPos[k * 3 + 1] = -999;
    const tmpC = new T.Color();
    function burst(x, y, z, n, colors, speed = 5) {
      if (calm()) n = Math.ceil(n / 3);
      for (let k = 0; k < n; k++) {
        const j = pNext; pNext = (pNext + 1) % NP;
        pPos[j * 3] = x; pPos[j * 3 + 1] = y; pPos[j * 3 + 2] = z;
        const a = Math.random() * 6.283, up = Math.random();
        pVel[j * 3] = Math.cos(a) * speed * (0.4 + Math.random()); pVel[j * 3 + 1] = up * speed * 0.8; pVel[j * 3 + 2] = Math.sin(a) * speed * (0.4 + Math.random());
        tmpC.set(colors[k % colors.length]); pCol[j * 3] = tmpC.r; pCol[j * 3 + 1] = tmpC.g; pCol[j * 3 + 2] = tmpC.b;
        pLife[j] = 0.4 + Math.random() * 0.5;
      }
    }
    function tickSparks(dt) {
      for (let j = 0; j < NP; j++) {
        if (pLife[j] <= 0) continue;
        pLife[j] -= dt;
        if (pLife[j] <= 0) { pPos[j * 3 + 1] = -999; continue; }
        pVel[j * 3 + 1] -= 9 * dt;
        pPos[j * 3] += pVel[j * 3] * dt; pPos[j * 3 + 1] += pVel[j * 3 + 1] * dt; pPos[j * 3 + 2] += pVel[j * 3 + 2] * dt;
        const f = Math.min(1, pLife[j] * 2.5);
        pCol[j * 3] *= 0.97 + 0.03 * f; pCol[j * 3 + 1] *= 0.97 + 0.03 * f; pCol[j * 3 + 2] *= 0.97 + 0.03 * f;
      }
      pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
    }
    const ringGeoFx = new T.RingGeometry(0.85, 1, 48), rings = [];
    function ring(x, z, size, color, y = 0.06) {
      if (calm() && rings.length > 2) return;
      const m = new T.Mesh(ringGeoFx, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.setScalar(0.2);
      scene.add(m); rings.push({ m, t: 0, size });
    }
    function tickRings(dt) {
      for (let k = rings.length - 1; k >= 0; k--) {
        const r = rings[k]; r.t += dt * 2.2;
        r.m.scale.setScalar(0.2 + r.size * Math.sqrt(r.t)); r.m.material.opacity = Math.max(0, 0.9 * (1 - r.t));
        if (r.t >= 1) { scene.remove(r.m); r.m.material.dispose(); rings.splice(k, 1); }
      }
    }
    const chunkGeo = new T.BoxGeometry(1, 1, 1), bits = [];
    function debris(x, y, z, n, mat, size, out) {
      for (let k = 0; k < n; k++) {
        const m = new T.Mesh(chunkGeo, mat); m.scale.set(size * (0.5 + Math.random()), size * (0.4 + Math.random() * 0.6), size * (0.5 + Math.random()));
        m.position.set(x + (Math.random() - 0.5) * size, y, z + (Math.random() - 0.5) * size);
        const [ox, oz] = out;
        scene.add(m); bits.push({ m, v: [ox * (1 + Math.random() * 2) + (Math.random() - 0.5), 1 + Math.random() * 2, oz * (1 + Math.random() * 2) + (Math.random() - 0.5)], s: [Math.random() * 6, Math.random() * 6], t: 0 });
      }
    }
    function tickBits(dt) {
      for (let k = bits.length - 1; k >= 0; k--) {
        const b = bits[k]; b.t += dt;
        b.v[1] -= 12 * dt;
        b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt;
        b.m.rotation.x += b.s[0] * dt; b.m.rotation.z += b.s[1] * dt;
        if (b.t > 2.5) { scene.remove(b.m); bits.splice(k, 1); }
      }
    }

    // ----- saucers
    const saucers = [];
    const body = new T.SphereGeometry(1, 28, 14), dome = new T.SphereGeometry(0.5, 20, 10, 0, 6.283, 0, Math.PI / 2);
    const ringGeo = new T.TorusGeometry(1.15, 0.08, 8, 32), lightGeo = new T.SphereGeometry(0.09, 8, 6);
    const shadowMat = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false });
    const shadowGeo = new T.CircleGeometry(1, 24), bubbleGeo = new T.SphereGeometry(1.35, 24, 12);
    const iceGeo = new T.IcosahedronGeometry(1.38, 0), iceMat = new T.MeshBasicMaterial({ color: 0x9be7ff, wireframe: true, transparent: true, opacity: 0.8, depthWrite: false });
    const heavyGeo = new T.RingGeometry(1.22, 1.48, 32), heavyMat = new T.MeshBasicMaterial({ color: 0xff8c42, transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false });
    const COOL_SEGS = 40, coolGeo = new T.RingGeometry(1.55, 1.75, COOL_SEGS, 1, Math.PI / 2, -Math.PI * 2);
    const TRAIL_N = 12, EMBLEMS = ['★', '◆', '▲', '●', '✦', '⬢', '✚', '❖'];
    function ensureSaucers() {
      const want = snap?.s?.length || S.sumo.seats.length;
      while (saucers.length && saucers.length > want) { const g = saucers.pop(), u = g.userData; scene.remove(g, u.shadow, u.ghost, u.aim, u.heavyRing, u.trail); if (u.cool) scene.remove(u.cool); }
      while (saucers.length < want) {
        const i = saucers.length, g = new T.Group(), r = S.sumo.saucer, col = new T.Color(colorOf(i));
        const hullMat = new T.MeshStandardMaterial({ color: col, metalness: 0.5, roughness: 0.35, emissive: 0x000000 });
        const hull = new T.Mesh(body, hullMat); hull.castShadow = true;
        hull.scale.set(r, r * 0.32, r);
        const top = new T.Mesh(dome, new T.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.75, roughness: 0.1 }));
        top.scale.setScalar(r * 1.1); top.position.y = r * 0.15;
        const glow = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: 0xffffff }));
        glow.rotation.x = Math.PI / 2; glow.scale.setScalar(r); glow.visible = false;
        // a ring of little underglow lights that spins with the hull
        const lights = new T.Group(), lightMat = new T.MeshBasicMaterial({ color: col.clone().lerp(new T.Color(0xffffff), 0.5) });
        for (let k = 0; k < 8; k++) { const l = new T.Mesh(lightGeo, lightMat); l.position.set(Math.cos(k * 0.785) * r * 0.82, -r * 0.12, Math.sin(k * 0.785) * r * 0.82); lights.add(l); }
        const bubble = new T.Mesh(bubbleGeo, new T.MeshStandardMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.22, emissive: 0x1d6b44, depthWrite: false }));
        bubble.scale.setScalar(r); bubble.visible = false;
        const iceCage = new T.Mesh(iceGeo, iceMat);
        iceCage.scale.setScalar(r); iceCage.visible = false;
        // (#1342) distinct hull emblem per seat + thruster ribbon behind moving saucers
        const emblemTex = canvasTex(T, 64, (eg, n) => {
          eg.fillStyle = 'rgba(10,14,26,0.55)'; eg.beginPath(); eg.arc(n / 2, n / 2, n * 0.42, 0, 7); eg.fill();
          eg.strokeStyle = '#' + col.getHexString(); eg.lineWidth = 4; eg.stroke();
          eg.fillStyle = '#ffffff'; eg.font = `bold ${n * 0.52}px sans-serif`; eg.textAlign = 'center'; eg.textBaseline = 'middle';
          eg.fillText(EMBLEMS[i % EMBLEMS.length], n / 2, n / 2 + 1);
        });
        const emblem = new T.Mesh(new T.PlaneGeometry(r * 0.72, r * 0.72), new T.MeshBasicMaterial({ map: emblemTex, transparent: true, depthWrite: false }));
        emblem.rotation.x = -Math.PI / 2; emblem.position.y = r * 0.56;
        g.add(hull, top, glow, lights, bubble, iceCage, emblem);
        const trailPos = new Float32Array(TRAIL_N * 3);
        const trailGeo = new T.BufferGeometry(); trailGeo.setAttribute('position', new T.BufferAttribute(trailPos, 3));
        const trail = new T.Line(trailGeo, new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0.65, depthWrite: false }));
        trail.frustumCulled = false; trail.visible = false; scene.add(trail);
        const shadow = new T.Mesh(shadowGeo, shadowMat); shadow.rotation.x = -Math.PI / 2; shadow.scale.setScalar(r * 1.05); scene.add(shadow);
        const heavyRing = new T.Mesh(heavyGeo, heavyMat); heavyRing.rotation.x = -Math.PI / 2; heavyRing.visible = false; scene.add(heavyRing);
        // 👻 its ghost: a see-through copy that floats above the arena, and an aiming ring on the deck
        const ghost = new T.Group();
        const gh = new T.Mesh(body, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false })); gh.scale.set(r, r * 0.32, r);
        const gd = new T.Mesh(dome, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false })); gd.scale.setScalar(r * 1.1); gd.position.y = r * 0.15;
        ghost.add(gh, gd); ghost.visible = false; scene.add(ghost);
        // #675: the aiming ring is the meteor's real blast (3 units), with a dot where it lands
        const MR = S.sumo.meteorR ?? 3;
        const aim = new T.Mesh(new T.RingGeometry(MR - 0.18, MR, 48), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: i === S.sumo.me ? 0.9 : 0.35, side: T.DoubleSide, depthWrite: false }));
        aim.add(new T.Mesh(new T.CircleGeometry(0.28, 16), aim.material));
        aim.rotation.x = -Math.PI / 2; aim.visible = false; scene.add(aim);
        // 👑 the crown that floats over whoever leads on rounds won
        const crown = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(T, 64, (cg, n) => { cg.font = `${n * 0.8}px serif`; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText('👑', n / 2, n / 2 + 2); }), transparent: true, depthWrite: false }));
        crown.scale.setScalar(r * 1.4); crown.position.y = r * 1.5; crown.visible = false; g.add(crown);
        // #2168.14 silhouettes: a ring, star spikes or a fin on top of the hull
        const deco = {};
        deco.ring = new T.Mesh(new T.TorusGeometry(r * 1.05, r * 0.08, 6, 24), hullMat); deco.ring.rotation.x = Math.PI / 2;
        deco.star = new T.Group(); for (let k = 0; k < 5; k++) { const c2 = new T.Mesh(new T.ConeGeometry(r * 0.14, r * 0.5, 6), hullMat); c2.rotation.z = -Math.PI / 2; c2.position.set(Math.cos(k * 1.2566) * r * 1.05, 0, Math.sin(k * 1.2566) * r * 1.05); c2.rotation.y = -k * 1.2566; deco.star.add(c2); }
        deco.tri = new T.Mesh(new T.ConeGeometry(r * 0.3, r * 0.6, 3), hullMat); deco.tri.position.y = r * 0.55;
        for (const d of Object.values(deco)) { d.visible = false; g.add(d); }
        g.userData = { glow, hull, hullMat, bubble, iceCage, heavyRing, trail, trailPts: [], lights, shadow, ghost, aim, crown, gpos: null, col: '#' + col.getHexString(), deco };
        if (i === S.sumo.me) {
          const mark = new T.Mesh(new T.RingGeometry(r * 1.25, r * 1.45, 32), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }));
          mark.rotation.x = -Math.PI / 2; mark.position.y = -r * 0.3; g.add(mark);
          // the dash recharging: an arc on the deck that fills round your saucer (not in the group, so it doesn't spin)
          const cool = new T.Mesh(coolGeo, new T.MeshBasicMaterial({ color: 0x8ecae6, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }));
          cool.rotation.x = -Math.PI / 2; cool.scale.setScalar(r); scene.add(cool);
          g.userData.cool = cool;
        }
        scene.add(g); saucers.push(g);
      }
    }

    // ----- power-up orbs and meteors
    const orbGeo = new T.IcosahedronGeometry(0.45, 0), orbs = [], orbMats = {}, orbTex = {};
    for (const [k, [ic, , col]] of Object.entries(POWER)) {
      orbMats[k] = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, metalness: 0.2, roughness: 0.3, flatShading: true });
      orbTex[k] = new T.SpriteMaterial({ map: canvasTex(T, 64, (g, n) => { g.font = `${n * 0.7}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ic, n / 2, n / 2 + 2); }), transparent: true, depthWrite: false });
    }
    function drawOrbs(now) {
      const list = snap.o || [];
      while (orbs.length < list.length) {
        const g = new T.Group(), m = new T.Mesh(orbGeo, orbMats.heavy), sp = new T.Sprite(orbTex.heavy);
        sp.position.y = 0.95; sp.scale.setScalar(0.8); g.add(m, sp); g.userData = { m, sp }; scene.add(g); orbs.push(g);
      }
      orbs.forEach((g, k) => {
        const o = list[k]; g.visible = !!o; if (!o) return;
        g.userData.m.material = orbMats[o[2]]; g.userData.sp.material = orbTex[o[2]];
        g.position.set(o[0], 0.55 + 0.12 * Math.sin(now / 260 + k), o[1]);
        g.userData.m.rotation.y = now / 500; g.userData.m.rotation.x = now / 900;
      });
    }
    const meteors = [], rockGeo = new T.DodecahedronGeometry(0.55, 0), rockMat = new T.MeshBasicMaterial({ color: 0xffa040 });
    const warnGeo = new T.CircleGeometry(1, 40);
    let meteorKeys = new Set(), f60 = 1, rimK = 1;
    function drawMeteors() {
      const list = snap.mt || [], delay = 1.0, t = Math.min(0.12, (performance.now() - gotAt) / 1000);
      while (meteors.length < list.length) {
        const shadow = new T.Mesh(warnGeo, new T.MeshBasicMaterial({ color: 0xff3d3d, transparent: true, opacity: 0.3, depthWrite: false })); shadow.rotation.x = -Math.PI / 2;
        const rock = new T.Mesh(rockGeo, rockMat);
        scene.add(shadow, rock); meteors.push({ shadow, rock });
      }
      // #2069 a meteor is known by where it falls and who sent it, not by its place in the list
      const keys = new Set(list.map((m) => `${m[0]}|${m[1]}|${m[3]}`));
      for (const key of keys) if (!meteorKeys.has(key)) snd.play('drop');
      meteorKeys = keys;
      meteors.forEach((mt, k) => {
        const m = list[k]; mt.shadow.visible = mt.rock.visible = !!m; if (!m) return;
        const left = Math.max(0, m[2] - t), f = 1 - left / delay;
        mt.shadow.position.set(m[0], 0.05, m[1]); mt.shadow.scale.setScalar(3 * (0.3 + 0.7 * f)); mt.shadow.material.opacity = 0.15 + 0.35 * f;
        mt.rock.position.set(m[0] + left * 4, 0.4 + left * 22, m[1] - left * 3); mt.rock.rotation.x += 0.2 * f60; mt.rock.rotation.y += 0.13 * f60;
        if (Math.random() < 0.6) burst(mt.rock.position.x, mt.rock.position.y + 0.3, mt.rock.position.z, 1, ['#ffb347', '#ff6a3d'], 0.8);
      });
    }

    let fitR = R0 * 1.25, aspect = 1, camX = 0, camZ = 0, topBlend = camTop ? 1 : 0;
    let lastDraw = 0;
    function resize() {
      const w = stage.clientWidth || 320, h = stage.clientHeight || 320;
      renderer.setSize(w, h); camera.aspect = aspect = w / h;
      camera.updateProjectionMatrix();
    }
    function place(dt, now) {
      // keep the whole platform in view whatever the screen shape, closing in as it shrinks,
      // with a subtle bias toward the player's saucer and optional steeper top-down view (#1338)
      fitR += (Math.max(6.5, (snap.R + 2.2)) - fitR) * Math.min(1, dt * 1.5);
      topBlend += ((camTop ? 1 : 0) - topBlend) * Math.min(1, dt * 6);
      let tx = 0, tz = 0;
      const myIdx = S?.sumo?.me;
      if (myIdx != null && snap?.s?.[myIdx]?.[6] === 0) {
        const [px, pz] = pos(myIdx, now);
        const cap = snap.R * 0.45;
        tx = Math.max(-cap, Math.min(cap, px * 0.22));
        tz = Math.max(-cap, Math.min(cap, pz * 0.22));
      }
      const k = Math.min(1, dt * 4.5);
      camX += (tx - camX) * k; camZ += (tz - camZ) * k;
      const fit = fitR / Math.tan((camera.fov * Math.PI) / 360) / Math.min(1, aspect);
      const tb = aspect < 0.7 ? Math.max(topBlend, 0.6) : topBlend;   // #2075 a tall phone looks down more steeply, so saucers stay big
      const cy = fit * (0.85 + 0.23 * tb), cz = fit * (0.6 - 0.36 * tb);
      camera.position.set(camX * 0.7, cy, cz + camZ * 0.55);
      camera.lookAt(camX * 0.55, -1 + 0.6 * tb, 0.6 - 0.4 * tb + camZ * 0.55);
    }
    function draw(now) {
      ensureSaucers(); ensurePit();
      const dt = Math.min(0.1, (now - lastDraw) / 1000); lastDraw = now;
      f60 = dt * 60;   // #2068 per-frame steps scaled to 60 fps, so a 120 Hz screen doesn't run twice as fast
      place(dt, now); GL3.tickShake(camera, dt);
      sky.rotation.y += dt * 0.004;
      pitGlow.material.color.setHSL(0.92, 1, 0.55 + 0.15 * Math.sin(now / 250));
      const k = snap.R / R0;
      platform.scale.set(k, 1, k);
      // the rim: cyan, flashing red as a shrink comes, dark red in sudden death
      const w = warnLevel();
      if (w > 0) rimMat.color.setRGB(1, 0.25 + 0.25 * Math.sin(now / 60), 0.2);
      else if (snap.sd) rimMat.color.setRGB(0.6 + 0.2 * Math.sin(now / 300), 0.05, 0.1);
      else rimMat.color.setHex(0x2a9df4);
      // #2071 the platform shrinks, but the rim's tube and the bumpers keep their thickness
      if (Math.abs(k - rimK) > 0.03) { rimK = k; rim.geometry.dispose(); rim.geometry = new T.TorusGeometry(R0, 0.07 / k, 6, 96); }
      rim.scale.set(1, 1, rimK * (1 + w * 2 * (0.5 + 0.5 * Math.sin(now / 60))));
      bumpers.forEach((m, j) => { m.visible = snap.bm[j] === '1'; m.scale.x = 1 / k; });
      bumperMat.emissiveIntensity = 0.7 + 0.3 * Math.sin(now / 400);
      const myIdx = S.sumo.me;
      snap.s.forEach((s, i) => {
        const g = saucers[i]; if (!g) return;
        const u = g.userData;
        const [x, y] = pos(i, now);
        const out = s[6] === 2, falling = s[6] === 1, pw = s[7] || 0;
        g.visible = !out;
        // #2074 a fall is timed from when it began, so a replay rewinding past it puts the saucer back on the deck
        u.fallT = falling ? (u.fallT || 0) + dt : 0;
        g.position.set(x, falling ? Math.max(-30, 0.35 - 21 * u.fallT) : 0.35 + 0.08 * Math.sin(now / 300 + i), y);
        g.rotation.y += (pw & 2 ? 0.06 : 0.02) * f60;
        g.rotation.z = falling ? g.rotation.z + 0.05 * f60 : Math.max(-0.35, Math.min(0.35, -s[2] * 0.04));
        g.rotation.x = falling ? g.rotation.x : Math.max(-0.35, Math.min(0.35, s[3] * 0.04));
        u.glow.visible = !!s[4] || !!(pw & 2);
        // the crown sits on the one player ahead on rounds won (nobody wears it on a tie)
        const wins = S.sumo.wins || [], top = Math.max(0, ...wins);
        if (u.crown) u.crown.visible = top > 0 && wins[i] === top && wins.filter((w) => w === top).length === 1;
        u.glow.material.color.setHex(s[4] ? 0xffffff : 0x3fe0ff);
        // 🪨 heavy: bigger and darker, glowing like hot iron; 🛡️ a bubble
        const big = (pw & 1 ? 1.18 : 1) * ((snap.rs?.[i] || S.sumo.saucer) / S.sumo.saucer);
        if (u.deco) for (const [k, d] of Object.entries(u.deco)) d.visible = snap.shp?.[i] === k && !out;
        u.hull.scale.set(S.sumo.saucer * big, S.sumo.saucer * 0.32 * big, S.sumo.saucer * big);
        u.hullMat.emissive.setHex(pw & 8 ? 0x2a6a8a : pw & 1 ? 0x552200 : 0x000000);
        u.bubble.visible = !!(pw & 4);
        u.bubble.scale.setScalar(S.sumo.saucer * (1 + 0.04 * Math.sin(now / 150)));
        u.iceCage.visible = !!(pw & 8);
        u.heavyRing.visible = !out && !falling && !!(pw & 1);
        if (u.heavyRing.visible) { u.heavyRing.position.set(x, 0.035, y); u.heavyRing.scale.setScalar(S.sumo.saucer * big * (1 + 0.06 * Math.sin(now / 140))); }
        u.lights.rotation.y -= 0.08 * f60;
        // a blob shadow on the deck while it's over the platform
        const d = Math.hypot(x, y), over = !out && !falling && d < snap.R && d > (S.sumo.pit || 0);
        u.shadow.visible = over; u.shadow.position.set(x, 0.015, y);
        // dashing: a spray of sparks in its colour behind it; thruster ribbon behind moving saucers (#1342)
        if (s[4] && !calm()) burst(x, 0.3, y, 2, [u.col, '#ffffff'], 1.2);
        const sp = Math.hypot(s[2], s[3]);
        if (!out && !falling && !calm() && sp > 0.6) {
          u.trailPts.unshift([x, 0.24, y]);
          if (u.trailPts.length > TRAIL_N) u.trailPts.length = TRAIL_N;
          const arr = u.trail.geometry.attributes.position.array;
          for (let t = 0; t < TRAIL_N; t++) {
            const p = u.trailPts[Math.min(t, u.trailPts.length - 1)];
            arr[t * 3] = p[0]; arr[t * 3 + 1] = p[1]; arr[t * 3 + 2] = p[2];
          }
          u.trail.geometry.attributes.position.needsUpdate = true;
          u.trail.material.opacity = Math.min(0.85, 0.35 + sp * 0.06);
          u.trail.visible = u.trailPts.length > 1;
        } else { u.trailPts.length = 0; u.trail.visible = false; }
        if (u.cool) {
          // #2070 a ghost's meteor reload shows round its aim, as the dash reload does round a saucer
          const ghosting = out && S.sumo.ghosts && snap.st === 'play' && !!ctx.player(S.sumo.seats[i]);
          const cool = Math.max(0, s[5] - (now - gotAt) / 1000), full = (ghosting ? S.sumo.meteorCool : s[7] & 2 ? 0.6 : S.sumo.dashCool) || 2;
          const f = cool > 0.02 ? 1 - Math.min(1, cool / full) : 1;
          u.cool.visible = (!out && !falling) || ghosting;
          if (ghosting) u.cool.position.set(u.gpos?.[0] ?? s[8], 0.05, u.gpos?.[1] ?? s[9]); else u.cool.position.set(x, 0.05, y);
          u.cool.geometry.setDrawRange(0, Math.round(COOL_SEGS * f) * 6);
          u.cool.material.color.setHex(now < coolDenyAt ? 0xff5f6d : f >= 1 ? 0x8ecae6 : 0xffffff);
          u.cool.material.opacity = now < coolDenyAt ? 0.95 : f >= 1 ? 0.25 : 0.85;
        }
        // 👻 the ghost and its aim, while the round is on
        const ghost = out && S.sumo.ghosts && snap.st === 'play' && !!ctx.player(S.sumo.seats[i]);
        u.ghost.visible = u.aim.visible = ghost;
        if (ghost) {
          const gx = s[8], gy = s[9];
          u.gpos ||= [gx, gy];
          const gk = 1 - Math.pow(0.7, f60);
          u.gpos[0] += (gx - u.gpos[0]) * gk; u.gpos[1] += (gy - u.gpos[1]) * gk;
          u.ghost.position.set(u.gpos[0], 3 + 0.3 * Math.sin(now / 400 + i), u.gpos[1]);
          u.ghost.rotation.y += 0.03 * f60;
          u.aim.position.set(u.gpos[0], 0.04, u.gpos[1]);
          const ready = s[5] - (now - gotAt) / 1000 <= 0;
          u.aim.material.opacity = (i === myIdx ? 0.9 : 0.3) * (ready ? 1 : 0.4);
        } else u.gpos = null;
      });
      extras3d(now);
      drawOrbs(now); drawMeteors();
      tickSparks(dt); tickRings(dt); tickBits(dt);
      renderer.render(scene, camera);
    }
    // #2168: the spinning bumper, sticky patches, the next shrink line, sudden death's safe zone, the twin isles
    const spinMesh = new T.Mesh(new T.CylinderGeometry(1, 1, 0.5, 24), new T.MeshStandardMaterial({ color: 0xffb347, emissive: 0x7a3a00, metalness: 0.4, roughness: 0.3 }));
    spinMesh.add(new T.Mesh(new T.BoxGeometry(2.2, 0.12, 0.25), new T.MeshBasicMaterial({ color: 0xffffff }))); spinMesh.position.y = 0.25; spinMesh.visible = false; scene.add(spinMesh);
    const gooMat = new T.MeshBasicMaterial({ color: 0x9acd32, transparent: true, opacity: 0.55, depthWrite: false }), gooMeshes = [];
    const nextRing = new T.Mesh(new T.RingGeometry(0.97, 1, 96), new T.MeshBasicMaterial({ color: 0xff4040, transparent: true, opacity: 0.7, side: T.DoubleSide, depthWrite: false })); nextRing.rotation.x = -Math.PI / 2; nextRing.position.y = 0.04; nextRing.visible = false; scene.add(nextRing);
    const safeRing = new T.Mesh(new T.RingGeometry(0.93, 1, 64), new T.MeshBasicMaterial({ color: 0x4dff88, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false })); safeRing.rotation.x = -Math.PI / 2; safeRing.position.y = 0.05; safeRing.visible = false; scene.add(safeRing);
    const isleGroup = new T.Group(); isleGroup.visible = false; scene.add(isleGroup);
    let islesBuilt = false;
    function extras3d(now) {
      const r = S.sumo;
      spinMesh.visible = !!r.spinner; if (r.spinner) { spinMesh.scale.set(r.spinR, 1, r.spinR); spinMesh.rotation.y = now / 300; }
      const goo = snap.goo || [];
      while (gooMeshes.length < goo.length) { const m = new T.Mesh(new T.CircleGeometry(r.gooR || 1.6, 32), gooMat); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; scene.add(m); gooMeshes.push(m); }
      gooMeshes.forEach((m, k) => { m.visible = k < goo.length; if (m.visible) m.position.set(goo[k][0], 0.03, goo[k][1]); });
      nextRing.visible = snap.nx > 0 && !r.isles; if (nextRing.visible) nextRing.scale.set(snap.nx, snap.nx, 1);
      safeRing.visible = !!snap.safe; if (snap.safe) { safeRing.position.set(snap.safe[0], 0.05, snap.safe[1]); safeRing.scale.set(snap.safe[2], snap.safe[2], 1); }
      if (r.isles && !islesBuilt) {
        islesBuilt = true;
        const [ix, ir, by, bw] = r.isle, mat = new T.MeshStandardMaterial({ color: 0x3a3358, metalness: 0.4, roughness: 0.55 });
        for (const sx of [-1, 1]) { const d = new T.Mesh(new T.CylinderGeometry(ir, ir * 0.8, 1.2, 48), mat); d.position.set(sx * ix, -0.6, 0); isleGroup.add(d); }
        for (const sy of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(ix * 2, 0.5, bw), mat); b.position.set(0, -0.25, sy * by); isleGroup.add(b); }
      }
      isleGroup.visible = !!r.isles; if (r.isles) { const k = snap.R / (r.R0 || 10); isleGroup.children.slice(0, 2).forEach((d) => d.scale.set(k, 1, k)); platform.visible = false; } else platform.visible = true;
    }
    function hit(x, y, imp, c1, c2) {
      burst(x, 0.4, y, Math.min(40, 6 + Math.round(imp * 1.5)), [c1, c2, '#ffffff'], 3 + imp * 0.3);
      if (imp > 8) ring(x, y, 1.2 + imp * 0.06, 0xffffff);
    }
    function shatter(seg) {
      const a = ((seg + 0.5) / nb) * 6.283, R = snap.R;
      debris(Math.cos(a) * R, 0.3, Math.sin(a) * R, calm() ? 2 : 6, bumperMat, 0.3, [Math.cos(a) * 2, Math.sin(a) * 2]);
      burst(Math.cos(a) * R, 0.3, Math.sin(a) * R, 14, ['#8ecae6', '#ffffff'], 4);
    }
    function crumble() {
      // the rim breaks off in chunks as the platform shrinks
      const R = snap.R, n = calm() ? 5 : 14;
      for (let k = 0; k < n; k++) {
        const a = Math.random() * 6.283, r = R - 0.2;
        if (S.sumo.pit && Math.random() < 0.3) continue;
        debris(Math.cos(a) * r, -0.3, Math.sin(a) * r, 1, sideMat, 0.7, [Math.cos(a), Math.sin(a)]);
      }
    }
    function fall(i) {
      const s = snap.s[i]; if (!s) return;
      const [x, y] = pos(i, performance.now());
      burst(x, 0.2, y, 30, [saucers[i]?.userData.col ?? '#fff', '#ffffff', '#ff5fa2'], 5);
      ring(x, y, 2.5, 0xff5fa2);
    }
    function pick(i, what) {
      const s = snap.s[i]; if (!s) return;
      const [x, y] = pos(i, performance.now());
      burst(x, 0.6, y, 18, ['#' + new T.Color(POWER[what][2]).getHexString(), '#ffffff'], 3);
    }
    function pop(i) {
      const s = snap.s[i]; if (!s) return;
      const [x, y] = pos(i, performance.now());
      ring(x, y, 2, 0x7dffb0, 0.4); burst(x, 0.5, y, 16, ['#7dffb0', '#ffffff'], 4);
    }
    function dispose() {
      const seen = new Set();
      const kill = (x) => { if (x && !seen.has(x)) { seen.add(x); x.dispose?.(); } };
      const killMat = (m) => {
        if (!m) return;
        for (const k in m) if (m[k]?.isTexture) kill(m[k]);
        kill(m);
      };
      scene.traverse((o) => {
        kill(o.geometry);
        if (Array.isArray(o.material)) o.material.forEach(killMat);
        else killMat(o.material);
      });
      for (const g of [body, dome, ringGeo, lightGeo, shadowGeo, bubbleGeo, iceGeo, heavyGeo, coolGeo, orbGeo, rockGeo, ringGeoFx, chunkGeo]) kill(g);
      for (const m of [shadowMat, iceMat, heavyMat, rockMat, sideMat, topMat, discTop, ringTop, pitWallMat, bumperMat, gooMat, ...Object.values(orbMats), ...Object.values(orbTex)]) killMat(m);
      kill(deckTex); kill(discTex);
      for (const r of rings) killMat(r.m.material);
      stg.dispose(); renderer.dispose(); renderer.domElement.remove();
    }
    resize();
    return { draw, resize, dispose, shake: (a) => GL3.shake(camera, a), hit, ring, burst, shatter, crumble, fall, pick, pop };
  }

  // ---------- flat fallback (no WebGL)
  function make2d(stage) {
    const canvas = document.createElement('canvas'); stage.prepend(canvas);
    const g = canvas.getContext('2d');
    if (!g) { stage.append('Your browser cannot draw this game.'); return null; }
    const rings = [];
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const size = Math.max(160, Math.min(stage.clientWidth || 320, stage.clientHeight || 320));
      canvas.style.width = canvas.style.height = `${size}px`;
      canvas.width = canvas.height = Math.round(size * dpr);
    }
    const hex = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);
    function draw(now) {
      if (!canvas.width) resize();
      const W = canvas.width, R0 = S.sumo.R0, k = W / (2.3 * R0), c = W / 2;
      g.fillStyle = '#05040d'; g.fillRect(0, 0, W, W);
      g.fillStyle = '#3a3358'; g.beginPath(); g.arc(c, c, snap.R * k, 0, 7); g.fill();
      const w = warnLevel();
      g.lineWidth = 0.12 * k; g.strokeStyle = w > 0 && Math.floor(now / 120) % 2 ? '#ff4040' : snap.sd ? '#a01020' : '#2a9df4';
      g.beginPath(); g.arc(c, c, snap.R * k, 0, 7); g.stroke();
      if (S.sumo.pit) {
        g.fillStyle = '#05040d'; g.strokeStyle = '#ff5fa2'; g.lineWidth = 0.12 * k;
        g.beginPath(); g.arc(c, c, S.sumo.pit * k, 0, 7); g.fill(); g.stroke();
      }
      const nb = snap.bm.length;
      g.lineWidth = 0.4 * k; g.strokeStyle = '#8ecae6';
      for (let j = 0; j < nb; j++) {
        if (snap.bm[j] !== '1') continue;
        g.beginPath(); g.arc(c, c, snap.R * k, (j / nb) * 6.283 + 0.03, ((j + 1) / nb) * 6.283 - 0.03); g.stroke();
      }
      const r2 = S.sumo;
      if (r2.isles) {
        const [ix, ir, by, bw] = r2.isle, kk = snap.R / R0;
        g.fillStyle = '#05040d'; g.beginPath(); g.arc(c, c, snap.R * k + 2, 0, 7); g.fill();
        g.fillStyle = '#3a3358'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(c + sx * ix * k, c, ir * kk * k, 0, 7); g.fill(); }
        for (const sy of [-1, 1]) g.fillRect(c - ix * k, c + (sy * by - bw / 2) * k, 2 * ix * k, bw * k);
      }
      if (r2.spinner) { g.save(); g.translate(c, c); g.rotate(now / 300); g.fillStyle = '#ffb347'; g.beginPath(); g.arc(0, 0, r2.spinR * k, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-r2.spinR * k, -0.06 * k, 2 * r2.spinR * k, 0.12 * k); g.restore(); }
      for (const gg of snap.goo || []) { g.fillStyle = '#9acd3288'; g.beginPath(); g.arc(c + gg[0] * k, c + gg[1] * k, (r2.gooR || 1.6) * k, 0, 7); g.fill(); }
      if (snap.nx > 0 && !r2.isles) { g.setLineDash([6, 6]); g.strokeStyle = '#ff4040'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, snap.nx * k, 0, 7); g.stroke(); g.setLineDash([]); }
      if (snap.safe) { g.strokeStyle = '#4dff88'; g.lineWidth = 3; g.beginPath(); g.arc(c + snap.safe[0] * k, c + snap.safe[1] * k, snap.safe[2] * k, 0, 7); g.stroke(); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${0.9 * k}px serif`;
      for (const o of snap.o || []) g.fillText(POWER[o[2]]?.[0] ?? '?', c + o[0] * k, c + o[1] * k);
      for (const m of snap.mt || []) {
        const f = 1 - Math.min(1, m[2]);
        g.fillStyle = `rgba(255,60,60,${0.15 + 0.35 * f})`; g.beginPath(); g.arc(c + m[0] * k, c + m[1] * k, 3 * k * (0.3 + 0.7 * f), 0, 7); g.fill();
      }
      snap.s.forEach((s, i) => {
        if (s[6] === 2) {
          if (S.sumo.ghosts && snap.st === 'play' && ctx.player(S.sumo.seats[i])) {
            g.globalAlpha = i === S.sumo.me ? 0.6 : 0.3; g.strokeStyle = colorOf(i); g.lineWidth = 0.15 * k;
            const mr = (S.sumo.meteorR ?? 3) * k;   // #675: the real blast radius
            g.beginPath(); g.arc(c + s[8] * k, c + s[9] * k, mr, 0, 7); g.stroke();
            g.beginPath(); g.arc(c + s[8] * k, c + s[9] * k, 0.25 * k, 0, 7); g.fillStyle = colorOf(i); g.fill(); g.globalAlpha = 1;
          }
          return;
        }
        const [x, y] = pos(i, now), r = (snap.rs?.[i] || S.sumo.saucer) * k * (s[6] === 1 ? 0.6 : 1) * (s[7] & 1 ? 1.18 : 1);
        g.fillStyle = colorOf(i); g.strokeStyle = i === S.sumo.me ? '#fff' : '#000a'; g.lineWidth = r * 0.2;
        g.beginPath(); g.arc(c + x * k, c + y * k, r, 0, 7); g.fill(); g.stroke();
        if (s[4]) { g.strokeStyle = '#fff'; g.beginPath(); g.arc(c + x * k, c + y * k, r * 1.35, 0, 7); g.stroke(); }
        if (s[7] & 4) { g.strokeStyle = '#7dffb0'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(c + x * k, c + y * k, r * 1.55, 0, 7); g.stroke(); }
        // #2073 🧊 frozen (a dashed icy ring) and 🔁 turbo (a cyan ring)
        if (s[7] & 8) { g.setLineDash([r * 0.3, r * 0.2]); g.strokeStyle = '#bfefff'; g.lineWidth = r * 0.16; g.beginPath(); g.arc(c + x * k, c + y * k, r * 1.25, 0, 7); g.stroke(); g.setLineDash([]); }
        if (s[7] & 2) { g.strokeStyle = '#3fe0ff'; g.lineWidth = r * 0.1; g.beginPath(); g.arc(c + x * k, c + y * k, r * 1.75, 0, 7); g.stroke(); }
        // #1356 my dash reload as an arc, the leader's crown, and power badges
        if (i === S.sumo.me && s[6] === 0) {
          const cool = Math.max(0, s[5] - (now - gotAt) / 1000), full = (s[7] & 2 ? 0.6 : S.sumo.dashCool) || 2, f = cool > 0.02 ? 1 - Math.min(1, cool / full) : 1;
          g.strokeStyle = f >= 1 ? '#8ecae688' : '#ffffff'; g.lineWidth = r * 0.14;
          g.beginPath(); g.arc(c + x * k, c + y * k, r * 2.0, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.stroke();
        }
        const wins = S.sumo.wins || [], top = Math.max(0, ...wins);
        g.font = `${0.8 * k}px serif`;
        if (top > 0 && wins[i] === top && wins.filter((v) => v === top).length === 1) g.fillText('👑', c + x * k, c + y * k - r * 1.9);
        const badges = PW_ICONS.filter(([b]) => (s[7] & b) && b !== 4).map(([, ic]) => ic).join('');
        if (badges) { g.font = `${0.55 * k}px serif`; g.fillText(badges, c + x * k, c + y * k + r * 1.9); }
      });
      for (let j = rings.length - 1; j >= 0; j--) {
        const r = rings[j], t = (now - r.at) / 450;
        if (t >= 1) { rings.splice(j, 1); continue; }
        g.globalAlpha = 1 - t; g.strokeStyle = r.color; g.lineWidth = 0.15 * k;
        g.beginPath(); g.arc(c + r.x * k, c + r.y * k, r.size * k * Math.sqrt(t) + 1, 0, 7); g.stroke();
      }
      g.globalAlpha = 1;
    }
    const ring = (x, y, size, color) => rings.push({ x, y, size, color: hex(color), at: performance.now() });
    const hit = (x, y, imp) => { if (imp > 6) ring(x, y, 1 + imp * 0.05, '#ffffff'); };
    resize();
    return { draw, resize, dispose() {}, hit, ring };
  }

  const turnText = (s) => (s.phase === 'playing' ? `🪐 Round ${s.sumo.round} — first to ${s.sumo.target}` : null);
  const myMove = (s) => s.phase === 'playing' && s.sumo.stage === 'play' && s.sumo.me != null && !s.sumo.s[s.sumo.me][6];

  return { mount, render, unmount, fast, turnText, myMove, focus: true };
})();
