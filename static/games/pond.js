// Frozen Pond: a frozen pond in 3D (three.js) or flat from above. Everyone fishes at once against the clock.
// Tap the ice to drill a hole, tap your hole to drop the line in; when the flag springs up, HOOK (button or Space),
// then hold to reel while the fish rests and let go when it lunges. Schools drift on seeded paths that the page works
// out from the server's numbers; the fight meters run the server's own fight model on the reel times it recorded.
UI.pond = (() => {
  let S, ctx, V, gl = null, flat = null, raf = 0, ro = null, keyFn = null, keyUp = null, blurFn = null, lastTick = -1;
  let recvAt = 0, holding = false, lastNote = {}, popT = 0, lastDraw = 0, lastCount = '', lastBite = '', reelTick = 0, historyKey = '';
  // #180 readability: sonar pings where a hole would do well, nibbles while the line waits, the lure under the ice
  let pings = [], pingAt = 0, nibAt = -1e9, nibLam = 0, quietFor = 0, lastLoop = 0, sonar = null;
  // #1080 camera orbit/zoom, #1096 a spectator's focus, #1089 a missed strike, #1088 the char / trout run arriving
  let orbit = { yaw: 0, zoom: 1 }, gesture = null, focusPid = null, missKey = { k: '', at: 0 }, arrived = {}, creakAt = 0;
  const DEPTH_M = { shallow: 1.8, mid: 3.2, deep: 4.6 };
  const DEPTH_LABEL = { shallow: '⬆ Shallow', mid: '↕ Mid', deep: '⬇ Deep' };
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const nameOf = (pid) => ctx?.player(pid)?.name ?? '?';
  const colorOf = (pid) => ctx?.player(pid)?.color ?? '#ccc';
  const lineColor = (fight) => fight?.tau > 0.7 ? '#ff5a3c' : '#ffe14a';
  const T = () => (V ? V.t + (performance.now() - recvAt) / 1000 : 0);
  const me = () => (V?.me ? V.anglers[V.me] : null);
  const line = () => me()?.line ?? { st: 'idle' };
  const myHoles = () => (V ? V.holes.map((h, k) => ({ ...h, k })).filter((h) => V.me && !h.frozen && h.o === V.anglers[V.me].seat) : []);
  const myDepth = () => me()?.depth || 'mid';
  const playing = () => S?.phase === 'playing' && !S.paused && V?.me && T() >= 0 &&
    (T() < V.end || (line().st === 'fight' && (V.overtimeEnd == null || T() < V.overtimeEnd)));
  const canAdjust = () => playing() && T() < V.end && !['bite', 'fight'].includes(line().st);
  const squall = (t) => (V?.squalls || []).some(([a, b]) => t >= a && t < b);
  const FISHCOL = { perch: [0x7a9a3a, 0x2a3a1a], trout: [0xc8c0c8, 0xd87a8a], pike: [0x5a7a4a, 0xc8d090], char: [0xffc83a, 0xff8a2a], muskie: [0x8a9a6a, 0x3a4a2a], mystery: [0x9a6aff, 0x4a2a8a] };
  // #2159.19 bobbers: cosmetic, unlocked on this device by species milestones
  const BOBBERS = { red: ['#ff3a3a', 'Red', null], green: ['#3ad86a', 'Green', ['perch', 5]], pink: ['#ff7ab8', 'Pink', ['trout', 3]], camo: ['#6a7a3a', 'Camo', ['pike', 1]], gold: ['#ffc83a', 'Gold', ['char', 1]], silver: ['#d8e0ea', 'Silver', ['muskie', 1]] };
  const tally = () => { try { return JSON.parse(localStorage.getItem('fp.tally') || '{}'); } catch { return {}; } };
  const unlocked = (b) => { const need = BOBBERS[b]?.[2]; return !need || (tally()[need[0]] || 0) >= need[1]; };
  let practice = null, turnSeen = new Map(), trailPts = [], lastTrail = 0, replayT0 = 0, closeKey = '';

  function mount(main, side) {
    gl = null; flat = null; recvAt = 0; holding = false; lastNote = {}; lastCount = ''; lastBite = ''; historyKey = ''; pings = []; pingAt = 0; nibAt = -1e9; quietFor = 0; lastLoop = 0;
    main.innerHTML = `<div class="fp"><div class="fp-stage" id="fpStage">
        <div class="fp-hud"><span id="fpPts"></span><span id="fpClock" class="fp-clock"></span></div>
        <div class="fp-sub"><span id="fpState"></span><span id="fpSquall" class="fp-squall" hidden>❄️ Squall!</span><span id="fpChar" class="fp-char" hidden></span></div>
        <div class="fp-count" id="fpCount" hidden></div>
        <div class="fp-pop" id="fpPop" hidden></div>
        <div class="fp-tags"><div class="fp-tag drill" id="fpTagDrill" hidden>⛏ Drill here</div><div class="fp-tag me" id="fpTagMe" hidden></div><div class="fp-nudge" id="fpNudge" hidden>➜</div><div class="fp-tag zone" id="fpTagDeep" hidden>🕳️ Deep hole ×1.5</div><div class="fp-tag zone warm" id="fpTagCur" hidden>♨️ Warm current</div><div id="fpTins"></div></div>
        <div class="fp-sonar" id="fpSonarBox" hidden title="Sonar: tap to fold"><canvas id="fpSonar" width="96" height="150"></canvas><div id="fpSonarTxt"></div><b class="fp-sonar-chip">📡</b></div>
        <div class="fp-fight" id="fpFight" hidden>
          <div class="fp-mood" id="fpMood"></div>
          <div class="fp-bar fp-tension"><i id="fpTau"></i><b>Tension</b></div>
          <div class="fp-bar fp-line"><i id="fpLine"></i><b id="fpLineTxt">line</b></div>
        </div>
      </div>
      <div class="fp-steps" id="fpSteps"><span>⛏ Drill</span><i>→</i><span>🎣 Drop</span><i>→</i><span>〰 Wait</span><i>→</i><span>❗ Hook &amp; reel</span></div>
      <div class="fp-ctl"><button class="fp-go" id="fpGo">🎣</button><button class="fp-drill" id="fpDrill" hidden>⛏ New hole</button><button class="fp-depth" id="fpDepth" title="Lure depth: shallow schools show as shadows, deep ones as bubbles (D)">↕ Mid</button><button class="fp-depth" id="fpLure" title="Lure: each favours one species (L)">🪝 Plain hook</button><button class="fp-up" id="fpUp" hidden>🛠 Upgrade</button><button class="fp-depth" id="fpPractice" hidden title="Try a strike: tap when it turns red">🎯 Practice strike</button></div>
      <div class="fp-upbox" id="fpUpBox" hidden><button id="fpUpReel">🌀 Faster reel</button><button id="fpUpLine">🧵 Stronger line</button></div>
      <p id="fpHint" class="hint"></p></div>`;
    side.innerHTML = '<div class="panel"><h3>🎣 Anglers</h3><div id="fpRace" class="fp-race"></div><div id="fpGoal" class="fp-goal" hidden></div><div id="fpEnd"></div><h3>📖 Catch log</h3><div id="fpCatchLog" class="fp-catch-log" aria-live="polite"></div><div class="fp-bobbers"><b>Bobber</b> <span id="fpBobbers"></span></div></div>';
    const go = $('fpGo');
    // one big button: drop / HOOK / hold to reel
    // (captured, so a thumb that drifts off the button keeps reeling)
    go.addEventListener('pointerdown', (e) => { e.preventDefault(); try { go.setPointerCapture(e.pointerId); } catch {} press(true); });
    go.addEventListener('pointerup', () => press(false));
    go.addEventListener('lostpointercapture', () => { if (holding) press(false); });
    go.addEventListener('pointercancel', () => press(false));
    go.addEventListener('contextmenu', (e) => e.preventDefault());
    $('fpDrill').addEventListener('click', () => drillPing());
    $('fpDepth').addEventListener('click', () => cycleDepth());
    $('fpLure').addEventListener('click', () => cycleLure());
    $('fpUp').addEventListener('click', () => { $('fpUpBox').hidden = !$('fpUpBox').hidden; });
    $('fpUpReel').addEventListener('click', () => { $('fpUpBox').hidden = true; ctx.act('upgrade', { what: 'reel' }).catch((e) => ctx.toast?.(e?.message || String(e))); });
    $('fpUpLine').addEventListener('click', () => { $('fpUpBox').hidden = true; ctx.act('upgrade', { what: 'line' }).catch((e) => ctx.toast?.(e?.message || String(e))); });
    $('fpPractice').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); practiceTap(); });
    practice = null; turnSeen = new Map(); trailPts = []; closeKey = '';
    // the sonar folds to a 📡 chip on a tap (remembered on this device)
    const sb = $('fpSonarBox');
    sb.classList.toggle('mini', sonarMini());
    sb.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
    sb.addEventListener('click', () => { const v = !sb.classList.contains('mini'); sb.classList.toggle('mini', v); sb.title = v ? 'Sonar: tap to open' : 'Sonar: tap to fold'; try { localStorage.setItem('fp.sonarMini', v ? '1' : '0'); } catch {} });
    const stage = $('fpStage');
    Kit.fit(stage);  // landscape: the stage takes the window's height
    stage.style.touchAction = 'none';
    const touches = new Map();
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || e.target.closest('.fp-sonar')) return;
      const ln = line();
      if (ln.st === 'bite' || ln.st === 'fight') return press(true);
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      // the ice is tapped on release, so a drag can turn the camera (3D) without drilling a hole
      gesture = touches.size === 1 ? { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: orbit.yaw, drag: false } : { pinch: pinchLen(touches), zoom: orbit.zoom, drag: true };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!touches.has(e.pointerId) || !gesture) return;
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (gesture.pinch && touches.size >= 2) { orbit.zoom = clamp(gesture.zoom * gesture.pinch / Math.max(20, pinchLen(touches)), 0.55, 1.35); return; }
      if (!gl || gesture.id !== e.pointerId) return;
      const dx = e.clientX - gesture.x;
      if (Math.abs(dx) > 10 || Math.abs(e.clientY - gesture.y) > 10) gesture.drag = true;
      if (gesture.drag) orbit.yaw = clamp(gesture.yaw - dx / 180, -1.1, 1.1);
    });
    const endTouch = (e, tap) => {
      touches.delete(e.pointerId);
      if (holding) press(false);
      const gs = gesture;
      if (!touches.size) gesture = null;
      if (!tap || !gs || gs.drag || gs.id !== e.pointerId || !playing()) return;
      const p = (gl || flat)?.pick?.(e.clientX, e.clientY); if (p) tapIce(p);
    };
    stage.addEventListener('pointerup', (e) => endTouch(e, true));
    stage.addEventListener('pointercancel', (e) => endTouch(e, false));
    stage.addEventListener('wheel', (e) => { if (!gl) return; e.preventDefault(); orbit.zoom = clamp(orbit.zoom * (e.deltaY > 0 ? 1.08 : 0.93), 0.55, 1.35); }, { passive: false });
    stage.addEventListener('dblclick', () => { orbit = { yaw: 0, zoom: 1 }; });
    keyFn = (e) => {
      if (!V || e.target.closest?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest?.('button') && e.target.id !== 'fpGo') return; e.preventDefault(); if (!e.repeat) press(true); }
      else if ((e.key === 'd' || e.key === 'D') && !e.repeat) cycleDepth();
      else if ((e.key === 'l' || e.key === 'L') && !e.repeat) cycleLure();
      else if ((e.key === 'n' || e.key === 'N') && !e.repeat) drillPing();
      else if (/^[1-9]$/.test(e.key) && !e.repeat) { const h = myHoles()[+e.key - 1]; if (h && playing()) tapIce([h.x, h.y]); }
    };
    blurFn = () => { if (holding) press(false); };          // a switched tab never leaves the reel running
    window.addEventListener('blur', blurFn); document.addEventListener('visibilitychange', blurFn);
    keyUp = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault?.(); press(false); } };
    window.addEventListener('keydown', keyFn); window.addEventListener('keyup', keyUp);
    ro = window.ResizeObserver ? new ResizeObserver(() => (gl || flat)?.resize()) : null;
    ro?.observe(stage);
    GL3.load().then(() => { if (stage.isConnected && !gl) GL3.revive(stage, { build: () => (gl = make3d(stage)), flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }); })
      .catch(() => { if (stage.isConnected && !gl && !flat) flat = make2d(stage); });
    raf = requestAnimationFrame(loop);
  }

  function unmount() {
    sonar = null;
    cancelAnimationFrame(raf); raf = 0; ro?.disconnect(); gl?.dispose(); gl = null; flat = null;
    if (keyFn) window.removeEventListener('keydown', keyFn); if (keyUp) window.removeEventListener('keyup', keyUp); keyFn = keyUp = null;
    if (blurFn) { window.removeEventListener('blur', blurFn); document.removeEventListener('visibilitychange', blurFn); blurFn = null; }
    window.Snd?.bed('fp.wind').set(0);
  }

  // #2159.4 lures
  function cycleLure() {
    if (!canAdjust()) return;
    const order = Object.keys(V.lures || { plain: 1 }), cur = me()?.lure || 'plain';
    ctx.quiet(ctx.act('lure', { lure: order[(order.indexOf(cur) + 1) % order.length] }));
  }
  // #2159.10 a practice strike: the button goes red after a moment; tap it within the strike window
  function practiceTap() {
    const now = performance.now(), b = $('fpPractice');
    if (!practice) { practice = { at: now + 900 + Math.random() * 1800 }; b.textContent = '〰 Wait for red…'; b.classList.remove('strike'); return; }
    if (now < practice.at) { practice = null; b.textContent = '😬 Too early! Try again'; SND.whiff(); return; }
    const rt = (now - practice.at) / 1000, w = V?.geo?.window ?? 1;
    practice = null; b.classList.remove('strike');
    if (rt <= w) { b.textContent = `✅ Hooked in ${rt.toFixed(2)} s! Again?`; SND.land(false); } else { b.textContent = `⏱ ${rt.toFixed(2)} s: too slow. Again?`; SND.whiff(); }
  }
  function practiceTick(now) {
    const b = $('fpPractice'); if (!b) return;
    const show = !!V?.me && S.phase === 'playing' && T() < V.end && (T() < 0 || (!myHoles().length && !(me()?.n)));
    b.hidden = !show; if (!show) { practice = null; return; }
    if (practice && now >= practice.at && !practice.lit) { practice.lit = true; b.textContent = '❗ STRIKE! Tap!'; b.classList.add('strike'); SND.bite(0); ctx.buzz?.([40, 30, 40]); }
    if (practice && now - practice.at > 2500) { practice = null; b.classList.remove('strike'); b.textContent = '⏱ Missed it. Again?'; }
  }
  const pinchLen = (m) => { const [a, b] = [...m.values()]; return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 1; };
  function cycleDepth() {
    if (!canAdjust()) return;
    const order = ['shallow', 'mid', 'deep'], next = order[(order.indexOf(myDepth()) + 1) % 3];
    ctx.quiet(ctx.act('depth', { depth: next }));
  }

  // ---------- sound: out on the ice (the shared Snd kit)
  const AT = { room: 'outdoor', send: 0.3 };
  const snd = (fn, pan = 0, vol = 1) => window.Snd?.play((t, K) => fn(t, K, K.at({ ...AT, pan, vol })));
  const SND = {
    drill: (pan) => snd((t, K, d) => { for (let k = 0; k < 9; k++) K.burst(d, t + k * 0.2, { type: 'bandpass', f: K.R(1800, 2600), q: 2.5, vol: 0.08, tau: 0.15 }); K.burst(d, t + 1.9, { type: 'lowpass', f: 900, q: 0.8, vol: 0.12, tau: 0.08, buf: 'brown' }); }, pan),
    plop: (pan) => snd((t, K, d) => { K.mode(d, t, 520, 0.12, 0.06, { f1: 900 }); K.burst(d, t + 0.02, { type: 'bandpass', f: 1400, q: 1.2, vol: 0.06, tau: 0.08 }); }, pan),
    bite: (pan) => snd((t, K, d) => { K.mode(d, t, 1760, 0.14, 0.4); K.mode(d, t + 0.12, 1760, 0.1, 0.35); K.burst(d, t, { type: 'bandpass', f: 900, q: 1.3, vol: 0.12, tau: 0.1 }); }, pan),
    nibble: () => snd((t, K, d) => { K.mode(d, t, 1250, 0.05, 0.05); K.burst(d, t, { type: 'bandpass', f: 2200, q: 2, vol: 0.03, tau: 0.02 }); }),
    click: () => snd((t, K, d) => K.burst(d, t, { type: 'bandpass', f: 3200, q: 3, vol: 0.05, tau: 0.01 })),
    // #1087: reeling into a lunge: the rod creaks and the line groans
    creak: () => snd((t, K, d) => { K.burst(d, t, { type: 'bandpass', f: 520, f1: 380, q: 6, vol: 0.12, tau: 0.12, dur: 0.18 }); K.mode(d, t, 140, 0.05, 0.12, { f1: 110 }); }),
    // #1088: the golden char or the trout run arrives
    arrive: () => snd((t, K, d) => { [784, 988, 1175, 1568].forEach((f, k) => K.mode(d, t + k * 0.09, f, 0.08, 0.5)); }),
    snap: () => snd((t, K, d) => { K.burst(d, t, { type: 'highpass', f: 2500, q: 0.7, vol: 0.35, tau: 0.02 }); K.mode(d, t, 300, 0.1, 0.05, { f1: 120 }); }),
    land: (big) => snd((t, K, d) => { K.burst(d, t, { type: 'lowpass', f: 1200, q: 0.7, vol: 0.25, tau: 0.12 }); for (let k = 0; k < 4; k++) K.burst(d, t + 0.25 + k * 0.17, { type: 'bandpass', f: 1300, q: 1, vol: 0.08, tau: 0.04 }); if (big) [988, 1319, 1568, 1976].forEach((f, k) => K.mode(d, t + 0.1 + k * 0.08, f, 0.07, 0.4)); }),
    whiff: () => snd((t, K, d) => K.burst(d, t, { type: 'bandpass', f: 700, f1: 300, q: 0.9, vol: 0.12, tau: 0.2, dur: 0.3 })),
    horn: () => snd((t, K, d) => { K.sweep(d, t, { f0: 220, f1: 230, dur: 0.9, vol: 0.12, type: 'sawtooth', attack: 0.05 }); K.sweep(d, t, { f0: 277, f1: 285, dur: 0.9, vol: 0.08, type: 'sawtooth', attack: 0.05 }); }),
  };
  const windBed = (K, dst) => {
    const A = K.ctx, src = K.loopSrc('brown'), bp = A.createBiquadFilter(), g = A.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = 0.5; g.gain.value = 0;
    src.connect(bp).connect(g).connect(dst);
    return { set(l) { g.gain.setTargetAtTime(0.05 * l, A.currentTime, 0.8); bp.frequency.setTargetAtTime(380 + 300 * Math.max(0, l - 1), A.currentTime, 1); }, stop() { try { src.stop(); } catch {} } };
  };

  // ---------- acting
  function tapIce([x, y]) {
    const mine = myHoles();
    // #1093: the nearest of your holes to the tap, not the first one in the list
    let near = null, nd = 1.1;
    for (const h of mine) { const d = Math.hypot(h.x - x, h.y - y); if (d < nd) { nd = d; near = h; } }
    if (near) {
      if (near.at > T()) return ctx.toast?.('Still drilling…');
      if (line().h === near.k && line().st === 'wait') return;
      SND.plop(0); ctx.quiet(ctx.act('drop', { hole: near.k }));
      return;
    }
    if (V.holes.some((h) => !h.frozen && !mine.some((m) => m.x === h.x && m.y === h.y) && Math.hypot(h.x - x, h.y - y) < 1.1)) return ctx.toast?.("That hole is someone else's: drill a little way off.");
    if (Math.hypot(x, y) > V.R + 1) return;
    if (Math.hypot(x, y) > V.R - 0.8) return ctx.toast?.('Too close to the shore: drill out on the ice.');
    if (mine.some((h) => h.at > T())) return ctx.toast?.('Wait for this hole to go through (2 s).');
    if (['bite', 'fight'].includes(line().st)) return;
    // #1079: with all your holes cut, a new one freezes over your oldest spare hole
    if (mine.length >= V.geo.holes) ctx.toast?.('Your oldest spare hole freezes over for the new one.');
    drill(x, y);
  }
  function drill(x, y) {
    SND.drill(clamp(x / V.R, -1, 1)); ctx.buzz?.(10);
    ctx.act('drill', { x: +x.toFixed(2), y: +y.toFixed(2) }).catch((e) => ctx.toast?.(e?.message || String(e)));
  }
  // can I drill another hole right now? (3 at most, one at a time, not with a fish on)
  const canDrill = () => { const m = myHoles(); return playing() && !m.some((h) => h.at > T()) && !['bite', 'fight'].includes(line().st); };
  function drillPing() { if (canDrill() && pings[0]) drill(pings[0].x, pings[0].y); }

  function press(on) {
    const ln = line();
    if (on) {
      if (!playing()) return;
      if (ln.st === 'bite') { ctx.buzz?.(20); ctx.quiet(ctx.act('hook')); return; }
      if (ln.st === 'fight') { if (!holding) { holding = true; ctx.quiet(ctx.act('reel', { on: true })); } return; }
      if (ln.st === 'idle') {
        const ready = myHoles().filter((h) => h.at <= T());
        if (ready.length) { SND.plop(0); ctx.quiet(ctx.act('drop', { hole: ready[ready.length - 1].k })); }
        else if (!myHoles().length) drillPing();
      }
    } else if (holding) {
      holding = false;
      if (line().st === 'fight') ctx.quiet(ctx.act('reel', { on: false }));
    }
  }

  // ---------- the fight, as the server runs it (static/… must match games/pond.py fight_state)
  function fightNow(ln, upto) {
    const G = V.geo, F0 = V.fish[ln.kind], F = { k: F0.k * (ln.km ?? 1), L: ln.L ?? F0.L }, RV = G.reel * (ln.rv ?? 1), tg = [...ln.toggles];
    const serverReel = tg.length % 2 === 1;
    if (holding !== serverReel) tg.push(Math.max(tg[tg.length - 1] ?? 0, Math.floor(upto / G.dt)));    // our press, not yet echoed
    let p = 0, tau = 0, reel = false, ti = 0, si = 0, segEnd = ln.segs[0][0];
    const n = Math.floor(Math.min(upto, G.max) / G.dt + 1e-9);
    for (let s = 0; s < n; s++) {
      while (ti < tg.length && tg[ti] <= s) { reel = !reel; ti++; }
      const t = s * G.dt;
      while (t >= segEnd && si < ln.segs.length - 1) { si++; segEnd += ln.segs[si][0]; }
      const lunge = ln.segs[si][1];
      if (reel && !lunge) { p += RV * G.dt; tau += 0.04 * G.dt; }
      else if (reel && lunge) { p += G.lreel * G.dt; tau += F.k * G.dt; }
      else { tau = Math.max(0, tau - G.slack * G.dt); if (lunge) p = Math.max(0, p - G.take * G.dt); }
      if (tau >= 1) return { p, tau: 1, lunge, reel };
      if (p >= F.L) return { p: F.L, tau, lunge, reel };
    }
    let acc = 0, lunge = false; for (const [d, l] of ln.segs) { if (upto < acc + d) { lunge = l; break; } acc += d; }
    return { p, tau, lunge, reel };
  }

  // ---------- state
  function render(s, c) {
    S = s; ctx = c; V = s.pond; recvAt = performance.now();
    if (line().st !== 'fight' && holding) holding = false;
    // news for each angler: a catch, a snap, a bite
    for (const pid of V.seats) {
      const a = V.anglers[pid]; if (!a) continue;
      const k = a.last?.id;
      if (lastNote[pid] === undefined) { lastNote[pid] = k; continue; }
      if (k !== lastNote[pid] && a.last) {
        lastNote[pid] = k;
        const F = V.fish[a.last.kind], mine = pid === V.me, h = V.holes[a.line?.h ?? -1];
        if (a.last.what === 'land') { if (mine) { try { const tl = tally(); tl[a.last.kind] = (tl[a.last.kind] || 0) + 1; localStorage.setItem('fp.tally', JSON.stringify(tl)); } catch {} bobbers(); SND.land(F.pts >= 60); ctx.buzz?.([30, 40, 60]); pop(`${F.icon} ${cap(F.name)} +${F.pts}`, F.pts >= 60 ? '#ffd23f' : '#fff'); } (gl || flat)?.landed?.(pid, a.last.kind, h); }
        else if (mine) { if (a.last.what === 'snap') { SND.snap(); ctx.buzz?.(60); pop('💥 Snap!', '#ff9a9a'); } else if (performance.now() - (missKey.at || 0) > 3000) { SND.whiff(); pop('💨 It got away', '#ffd0d0'); } }
      }
    }
    const ln = line();
    const bk = ln.st === 'bite' ? `${ln.h}:${ln.at}` : '';
    if (bk && bk !== lastBite) { SND.bite(0); ctx.buzz?.([60, 40, 60]); pop('❗ STRIKE! Tap now', '#ff6a4a'); }
    lastBite = bk;
    hud(); race(); catchLog(); hint(); goal(); endCards(); bobbers();
  }
  // #2159.11 the pond-wide goal
  function goal() {
    const box = $('fpGoal'), G = V.goal; box.hidden = !G?.target; if (!G?.target) return;
    const got = Math.min(G.target, V.seats.reduce((a, pid) => a + (V.anglers[pid]?.points || 0), 0));
    box.innerHTML = `<b>🤝 Pond goal</b> <span>${G.done ? '✅ reached: +25 each' : `${got} / ${G.target}`}</span><i style="width:${(100 * got / G.target).toFixed(0)}%"></i>`;
    box.classList.toggle('done', !!G.done);
  }
  // #2159.13 biggest catches, #2159.20 the closest escape (with a replay of its fight meters)
  function endCards() {
    const box = $('fpEnd'); if (!box) return;
    if (S.phase === 'playing') { if (box.textContent) box.textContent = ''; closeKey = ''; return; }
    const key = JSON.stringify([V.close?.pid, V.close?.at, V.seats.map((pid) => V.anglers[pid]?.heavy?.weight)]);
    if (key === closeKey) return; closeKey = key;
    box.textContent = '';
    const rows = V.seats.map((pid) => ({ pid, h: V.anglers[pid]?.heavy })).filter((r) => r.h).sort((a, b) => b.h.weight - a.h.weight);
    if (rows.length) {
      const c = ctx.el('div', 'fp-card'); c.append(ctx.el('h4', '', '⚖️ Biggest catches'));
      rows.forEach((r, i) => c.append(ctx.el('div', 'fp-big' + (i === 0 ? ' top' : ''), `${i === 0 ? '🏆' : `${i + 1}.`} ${nameOf(r.pid)} · ${V.fish[r.h.kind].icon} ${r.h.weight.toFixed(1)} lb ${V.fish[r.h.kind].name}`)));
      box.append(c);
    }
    const cl = V.close;
    if (cl) {
      const c = ctx.el('div', 'fp-card'); const F = V.fish[cl.kind];
      c.append(ctx.el('h4', '', '😱 Closest escape'), ctx.el('p', '', `${nameOf(cl.pid)}'s ${F.icon} ${F.name} got away ${cl.left.toFixed(1)} m from the hole.`));
      const tb = ctx.el('div', 'fp-bar fp-tension'), ti = ctx.el('i'); tb.append(ti, ctx.el('b', '', 'Tension'));
      const lb = ctx.el('div', 'fp-bar fp-line'), li = ctx.el('i'); lb.append(li, ctx.el('b', '', 'line'));
      const btn = ctx.el('button', 'btn small', '▶ Replay');
      c.append(tb, lb, btn); box.append(c);
      const run = () => {
        const t0 = performance.now();
        const step = () => {
          if (!c.isConnected) return;
          const el = Math.min(cl.at, (performance.now() - t0) / 1000 * 1.5), saveH = holding; holding = (cl.toggles.length % 2 === 1);
          const f = fightNow({ kind: cl.kind, segs: cl.segs, toggles: cl.toggles, L: cl.L, rv: cl.rv, km: cl.km }, el); holding = saveH;
          ti.style.width = `${(f.tau * 100).toFixed(0)}%`; tb.style.setProperty('--tension-color', lineColor(f));
          li.style.width = `${(100 * f.p / (cl.L || F.L)).toFixed(0)}%`;
          if (el < cl.at) requestAnimationFrame(step);
        };
        step();
      };
      btn.addEventListener('click', run); run();
    }
  }
  // #2159.19 the bobber picker
  function bobbers() {
    const box = $('fpBobbers'); if (!box || !V?.me || T() >= V.end) { if (box) box.parentElement.hidden = true; return; }
    box.parentElement.hidden = false;
    const cur = me()?.bobber || 'red', key = cur + Object.keys(BOBBERS).map(unlocked).join('');
    if (box.dataset.k === key) return; box.dataset.k = key; box.textContent = '';
    for (const [k, [col, nm, need]] of Object.entries(BOBBERS)) {
      const ok = unlocked(k), b = ctx.el('button', 'fp-bob' + (k === cur ? ' on' : '') + (ok ? '' : ' locked'));
      b.style.setProperty('--bob', col); b.type = 'button';
      b.title = ok ? `${nm} bobber` : `${nm}: land ${need[1]} ${V.fish[need[0]]?.name || need[0]}${need[1] > 1 ? '' : ''} to unlock`;
      b.textContent = ok ? '' : '🔒';
      if (ok) b.addEventListener('click', () => ctx.quiet(ctx.act('bobber', { bobber: k })));
      box.append(b);
    }
  }
  const cap = (w) => w[0].toUpperCase() + w.slice(1);

  function hud() {
    const m = me();
    $('fpPts').textContent = m ? `🎣 ${m.points} pts · ${m.n} fish${m.bait != null ? ` · 🪱 ${m.bait}` : ''}${m.ups && (m.ups.reel || m.ups.line) ? ` · 🛠${m.ups.reel ? ` 🌀${m.ups.reel}` : ''}${m.ups.line ? ` 🧵${m.ups.line}` : ''}` : ''}` : '🎣 Frozen Pond';
    const run = V.schools?.some((s) => s.run && T() >= s.t0 && T() <= s.t1);
    $('fpChar').hidden = !V.charBy && !run; $('fpChar').textContent = V.charBy ? `✨ ${V.charBy} has the char` : run ? '🐠 Trout run! A big shoal is passing through' : '';
  }

  function race() {
    const box = $('fpRace'); box.innerHTML = '';
    const rows = V.seats.filter((pid) => V.anglers[pid]).map((pid) => ({ pid, ...V.anglers[pid] })).sort((a, b) => b.points - a.points);
    const top = Math.max(1, ...rows.map((r) => r.points));
    for (const r of rows) {
      const row = ctx.el(!V.me ? 'button' : 'div', 'fp-row' + (r.pid === V.me ? ' on' : '') + (r.out ? ' out' : '') + (focusPid === r.pid ? ' focus' : ''));
      // #1096: a spectator taps an angler to follow their hole
      if (!V.me) { row.type = 'button'; row.title = 'Follow this angler'; row.addEventListener('click', () => { focusPid = focusPid === r.pid ? null : r.pid; race(); }); }
      const nm = ctx.el('span', 'fp-nm', nameOf(r.pid)); nm.style.color = colorOf(r.pid);
      const bar = ctx.el('span', 'fp-barr'); const fill = ctx.el('i'); fill.style.width = `${(100 * r.points / top).toFixed(1)}%`; fill.style.background = colorOf(r.pid); bar.append(fill);
      const t = ctx.el('b', '', `${r.points}`);
      const st = r.line?.st, doing = st === 'fight' ? ' 🎣 fighting!' : st === 'bite' ? ' ❗' : '';
      const extra = ctx.el('small', '', `${(r.catches || []).slice(-8).map((c) => V.fish[c.kind].icon).join('')}${r.n > 8 ? ` +${r.n - 8}` : ''}${doing}`);
      row.append(nm, bar, t, extra);
      box.append(row);
    }
  }

  function catchLog() {
    const key = V.seats.map((pid) => `${pid}:${V.anglers[pid]?.history?.at(-1)?.id ?? 0}`).join('|');
    if (key === historyKey) return;
    historyKey = key;
    const box = $('fpCatchLog'); box.textContent = '';
    const rows = V.seats.flatMap((pid) => (V.anglers[pid]?.history || []).map((event) => ({ ...event, pid })))
      .sort((a, b) => b.id - a.id);
    if (!rows.length) { box.append(ctx.el('p', 'hint left', 'Landed fish and escapes will appear here.')); return; }
    for (const event of rows) {
      const fish = V.fish[event.kind];
      const mins = Math.floor(event.at / 60), secs = String(Math.floor(event.at % 60)).padStart(2, '0');
      const x = `${event.x >= 0 ? '+' : ''}${event.x.toFixed(1)}`, y = `${event.y >= 0 ? '+' : ''}${event.y.toFixed(1)}`;
      const row = ctx.el('div', `fp-log-row ${event.result === 'landed' ? 'landed' : 'escaped'}`);
      row.append(ctx.el('b', '', `${fish.icon} ${nameOf(event.pid)} · ${fish.name} · ${event.weight.toFixed(1)} lb`),
        ctx.el('small', '', `${mins}:${secs} · x ${x}, y ${y} m · ${event.result === 'landed' ? 'Landed' : event.result}`));
      box.append(row);
    }
  }

  function hint() {
    const ln = line(), t = T(), mine = myHoles(), drilling = mine.some((h) => h.at > t), left = V.geo.holes - mine.length;
    const txt = S.phase !== 'playing' ? '' : !V.me ? 'Watch the anglers.' : t < 0 ? 'Get ready: drill a hole → drop your line → wait for a nibble → reel when it strikes.'
      : t >= V.end && ln.st !== 'fight' ? 'Lines up! Waiting for the last fish to come in.'
      : ln.st === 'fight' ? 'Hold to reel while it rests; let go when it lunges!'
        : ln.st === 'bite' ? 'STRIKE! Tap the button (or Space) now to hook it!'
          : drilling ? `Drilling takes ${V.geo.drill} s. Your line goes in by itself if it isn't in a hole yet.`
            : !mine.length ? (squall(t) ? '❄️ Squall: no shadows or pings for a moment. Tap the ice anywhere to drill, or wait.' : 'Tap the ice near the dark fish shadows, the bubbles or the pulsing ⛏ ping to drill your first hole (2 s).')
              : ln.st === 'idle' ? 'Tap one of your holes (or the button) to drop your line in.'
                : ln.st === 'retie' ? 'Baiting the hook: your line goes back in a moment.'
                  : quietFor > 12 && left > 0 ? `No fish near your line. Drill a new hole near a ping (${left} left) and tap it to move.`
                    : quietFor > 12 ? 'No fish near your line. Tap another of your holes to move it.'
                      : `Line in: fish inside your ring nibble. Wait for the STRIKE.${left > 0 ? ` You can drill ${left} more hole${left > 1 ? 's' : ''} meanwhile.` : ''}`;
    if ($('fpHint').textContent !== txt) $('fpHint').textContent = txt;
  }

  function pop(text, color) {
    const el = $('fpPop'); if (!el) return;
    el.textContent = text; el.style.color = color;
    el.hidden = false; el.classList.remove('fp-pop-in'); void el.offsetWidth; el.classList.add('fp-pop-in');
    popT = performance.now() + 1600;
  }

  // the button and the fight meters, every frame
  function controls(t) {
    const ln = line(), go = $('fpGo'), fightBox = $('fpFight');
    let txt = '🎣', cls = '', dis = !playing();
    const mine = myHoles(), dr = mine.find((h) => h.at > t), du = dr ? clamp(1 - (dr.at - t) / V.geo.drill, 0, 1) : 0;
    let step = 0;
    if (t >= V.end && ln.st !== 'fight') { txt = 'Lines up'; dis = true; }
    else if (ln.st === 'bite') { txt = '❗ STRIKE! Tap now'; cls = 'bite'; step = 3; go.style.setProperty('--u', clamp((ln.until - t) / V.geo.window, 0, 1).toFixed(3)); }
    else if (ln.st === 'fight') { txt = holding ? '🌀 Reeling…' : '✊ Hold to reel'; cls = holding ? 'reel' : 'fight'; step = 3; }
    else if (ln.st === 'wait') { txt = performance.now() - nibAt < 700 ? '〰 Nibble… wait for it' : '〰 Waiting for a strike…'; dis = true; step = 2; }
    else if (ln.st === 'retie') { txt = dr ? `⛏ Drilling… ${Math.round(du * 100)}%` : '🪝 Baiting…'; dis = true; step = dr ? 0 : 2; }
    else {
      const r = mine.filter((h) => h.at <= t);
      if (r.length) { txt = '🎣 Drop the line'; step = 1; }
      else if (dr) { txt = `⛏ Drilling… ${Math.round(du * 100)}%`; dis = true; }
      else { txt = pings.length ? '⛏ Drill here' : '⛏ Tap the ice to drill'; dis = dis || !pings.length; cls = pings.length ? 'drill' : ''; }
    }
    if (go.textContent !== txt) go.textContent = txt;
    go.disabled = dis;
    go.className = `fp-go ${cls}`;
    // the loop, with where you are in it
    const steps = $('fpSteps').children, on = playing() ? step * 2 : -1;
    for (let k = 0; k < steps.length; k += 2) { steps[k].classList.toggle('on', k === on); steps[k].classList.toggle('done', on >= 0 && k < on); }
    // a second way to drill while the line is in: at the best ping
    const db = $('fpDrill'), showDb = !!V.me && canDrill() && pings.length > 0 && (ln.st !== 'idle' || mine.length > 0);
    db.hidden = !showDb;
    if (showDb) { const n = V.geo.holes - mine.length, lt = n > 0 ? `⛏ New hole · ${n} left` : '⛏ Move: new hole'; if (db.textContent !== lt) db.textContent = lt; }
    const db2 = $('fpDepth'); db2.hidden = !V.me; const dl = DEPTH_LABEL[myDepth()]; if (db2.textContent !== dl) db2.textContent = dl;
    db2.disabled = !canAdjust();
    const lb = $('fpLure'); lb.hidden = !V.me; const ll = V.lures?.[me()?.lure || 'plain'] || '🪝 Plain hook'; if (lb.textContent !== ll) lb.textContent = ll;
    lb.disabled = db2.disabled;
    const up = $('fpUp'), tk = me()?.tokens || 0; up.hidden = !V.me || !tk || S.phase !== 'playing' || t >= V.end; if (up.hidden) $('fpUpBox').hidden = true;
    else { const ut = `🛠 Upgrade${tk > 1 ? ` ×${tk}` : ''}`; if (up.textContent !== ut) up.textContent = ut; const u = me().ups || {}; $('fpUpReel').disabled = u.reel >= (V.rules?.upMax ?? 2); $('fpUpLine').disabled = u.line >= (V.rules?.upMax ?? 2); }
    $('fpState').textContent = ln.st === 'wait' ? '〰 line in' : ln.st === 'bite' ? '❗ BITE' : ln.st === 'fight' ? `${V.fish[ln.kind].icon} on the line` : '';
    fightBox.hidden = ln.st !== 'fight';
    if (ln.st === 'fight') {
      const el = ln.age + (performance.now() - recvAt) / 1000, f = fightNow(ln, el), F = V.fish[ln.kind];
      const tension = $('fpTau');
      tension.style.width = `${(f.tau * 100).toFixed(0)}%`;
      const meter = tension.parentElement;
      meter.style.setProperty('--tension-color', lineColor(f));
      const hot = meter.classList.toggle('hot', f.tau > 0.7);
      const label = hot ? 'High tension' : 'Tension';
      if (meter.lastElementChild.textContent !== label) meter.lastElementChild.textContent = label;
      $('fpLine').style.width = `${(100 * f.p / F.L).toFixed(0)}%`;
      $('fpLineTxt').textContent = `${Math.max(0, F.L - f.p).toFixed(1)} m to go`;
      const mood = f.lunge ? '💢 LUNGING: ease off!' : '😮‍💨 Resting: reel!';
      $('fpMood').textContent = mood; $('fpMood').classList.toggle('lunge', f.lunge);
      if (holding && performance.now() - reelTick > 90) {
        reelTick = performance.now();
        if (f.lunge) { if (performance.now() - creakAt > 260) { creakAt = performance.now(); SND.creak(); ctx.buzz?.([25, 30, 25]); } }
        else SND.click();
      }
      return f;
    }
    return null;
  }

  // #1086: where an angler sits by a hole: toward the shore, but pushed away from any other hole close by
  function seatSpot(at, dist = 0.9) {
    const d = Math.hypot(at.x, at.y);
    let vx = d > 0.6 ? at.x / d : 0, vy = d > 0.6 ? at.y / d : -1;      // near the middle: sit on the near (camera) side
    for (const o of V.holes) {
      if (o === at || o.frozen) continue;
      const ox = at.x - o.x, oy = at.y - o.y, od = Math.hypot(ox, oy);
      if (od > 0.01 && od < 3) { const w = (3 - od) / od / 1.2; vx += ox * w; vy += oy * w; }
    }
    const n = Math.hypot(vx, vy) || 1;
    return [at.x + (vx / n) * dist, at.y + (vy / n) * dist];
  }

  // where each school (and each of its fish) is now
  const live = (s, t) => !s.gone && t >= (s.t0 ?? -1e9) && t <= (s.t1 ?? 1e9);
  const schoolXY = (s, t) => [s.cx + s.a1 * Math.cos(s.w1 * t + s.p1) + s.a2 * Math.cos(s.w2 * t + s.p2),
    s.cy + s.b1 * Math.sin(s.w1 * t + s.p1) + s.b2 * Math.sin(s.w2 * t + s.p2)];
  const schoolXYp = (s, t) => (s.path ? pathXY(s.path, t) : schoolXY(s, t));
  // #2159.1 games/pond.py path_pos: the muskie glides between holes and circles each one
  function pathXY(path, t) {
    if (t <= path[0][2]) return [path[0][0] + 0.9, path[0][1]];
    for (let k = 0; k < path.length; k++) {
      const [x, y, t0] = path[k], t1 = k + 1 < path.length ? path[k + 1][2] : 1e9;
      if (t < t1 - 2 || k + 1 === path.length) { const a = (t - t0) * 1.6; return [x + 0.9 * Math.cos(a), y + 0.9 * Math.sin(a)]; }
      if (t < t1) { const u = (t - (t1 - 2)) / 2, a = (t1 - 2 - t0) * 1.6, sx = x + 0.9 * Math.cos(a), sy = y + 0.9 * Math.sin(a), nx = path[k + 1][0] + 0.9, ny = path[k + 1][1]; return [sx + (nx - sx) * u, sy + (ny - sy) * u]; }
    }
    return [path.at(-1)[0], path.at(-1)[1]];
  }
  const curXY = (c, t) => [c.cx + c.a * Math.cos(c.w * t + c.p), c.cy + c.b * Math.sin(c.w * t + c.p)];
  function schools(t) {
    const out = [];
    V.schools.forEach((s, k) => {
      if (!live(s, t)) return;
      if (s.path) { const [x, y] = pathXY(s.path, t), [x2, y2] = pathXY(s.path, t + 0.1); out.push({ k, s, x, y, h: Math.atan2(y2 - y, x2 - x) }); return; }
      const [x, y] = schoolXY(s, t);
      const dx = -s.a1 * s.w1 * Math.sin(s.w1 * t + s.p1) - s.a2 * s.w2 * Math.sin(s.w2 * t + s.p2);
      const dy = s.b1 * s.w1 * Math.cos(s.w1 * t + s.p1) + s.b2 * s.w2 * Math.cos(s.w2 * t + s.p2);
      out.push({ k, s, x, y, h: Math.atan2(dy, dx) });
    });
    return out;
  }
  // bites per second at a spot (games/pond.py bite_rate)
  const SIG = () => V.geo.sigma ?? 2.3;
  // the lure's depth favours schools in that layer (games/pond.py depth_factor)
  const depthF = (s, depth) => (depth !== 'shallow' && depth !== 'deep' ? 1 : (!!s.deep === (depth === 'deep') ? V.depths?.match ?? 1.5 : V.depths?.miss ?? 0.4));
  const lureF = (s, lure) => { const want = V.lureFav?.[lure || 'plain']; if (!want) return 1; const kind = s.kind === 'muskie' ? 'pike' : s.kind; return kind === want ? V.lureF?.match ?? 1.6 : V.lureF?.miss ?? 0.85; };
  function rateAt(x, y, t, depth = 'mid', lure = 'plain') {
    let r = 0; const s2 = 2 * SIG() ** 2, C = V.current, cxy = C ? curXY(C, t) : null, c2 = 2 * (V.cur?.sigma ?? 3.2) ** 2;
    for (const s of V.schools) {
      if (!live(s, t) || t < (s.bite_from ?? -1e9)) continue;
      const [sx, sy] = schoolXYp(s, t);
      let v = s.rate * depthF(s, depth) * lureF(s, lure) * Math.exp(-((x - sx) ** 2 + (y - sy) ** 2) / s2);
      if (cxy) v *= 1 + (V.cur?.boost ?? 0.7) * Math.exp(-((sx - cxy[0]) ** 2 + (sy - cxy[1]) ** 2) / c2);
      r += v;
    }
    return r;
  }
  // sonar pings: the two best places for a new hole over the next few seconds (what a sharp eye on the shadows and
  // the bubbles would pick; the normal bot looks the same distance ahead). Hidden in a squall.
  function updatePings(t, now) {
    if (now - pingAt < 900) return;
    pingAt = now;
    // #1097: pings show during the countdown too, so the opening hole can be planned before the horn
    if (!V.me || squall(t) || !(t < 0 ? S.phase === 'playing' : canDrill())) { pings = []; return; }
    const gap = V.geo.gap, out = [];
    for (const sc of schools(t + 4)) {
      for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = sc.x + ox, y = sc.y + oy;
        if (Math.hypot(x, y) > V.R - 1.4 || V.holes.some((h) => Math.hypot(h.x - x, h.y - y) < gap + 0.1)) continue;
        out.push({ x, y, v: (rateAt(x, y, t + 2) + rateAt(x, y, t + 6)) / 2 });
      }
    }
    out.sort((a, b) => b.v - a.v);
    const pick = [];
    for (const c of out) { if (pick.length >= 2) break; if (!pick.some((p) => Math.hypot(p.x - c.x, p.y - c.y) < 3.5)) pick.push(c); }
    // keep a ping where it was if it's still nearly as good (no jumping about)
    pings = pick.map((c) => { const o = pings.find((p) => Math.hypot(p.x - c.x, p.y - c.y) < 1.2); return o ? { ...c, x: o.x + (c.x - o.x) * 0.5, y: o.y + (c.y - o.y) * 0.5, born: o.born } : { ...c, born: now }; });
  }
  // how deep a line's lure is (m): it sinks after the drop, jerks on a strike, comes up as you reel the fish in
  const deepOf = (s) => (s.deep ? 4.6 : 1.8);
  function lureDepth(a, t, fight) {
    const ln = a?.line;
    if (!ln) return 0;
    const DEPTH = DEPTH_M[a.depth] ?? 3.2;
    if (ln.st === 'wait') return DEPTH * clamp((t - (ln.since ?? -9)) / 1.4, 0, 1);
    if (ln.st === 'bite') return DEPTH + 0.3;
    if (ln.st === 'fight') { const p = fight ? fight.p : ln.p || 0; return DEPTH * clamp(1 - p / (V.fish[ln.kind]?.L || 5), 0, 1); }
    return 0;
  }
  // a nibble now and then while fish are close: just a twitch, not a strike
  function nibbles(t, now) {
    const dt = Math.min(0.2, lastLoop ? (now - lastLoop) / 1000 : 0); lastLoop = now;
    const ln = line(), h = V.holes[ln.h ?? -1];
    if (ln.st !== 'wait' || !h || !playing()) { nibLam = 0; quietFor = 0; return; }
    nibLam = rateAt(h.x, h.y, t, myDepth(), me()?.lure);
    quietFor = nibLam < 0.03 ? quietFor + dt : 0;
    if (t - (ln.since ?? 0) > 1.5 && Math.random() < nibLam * dt * 1.6) { nibAt = performance.now(); SND.nibble(); ctx.buzz?.(8); }
  }

  const sonarMini = () => { try { return localStorage.getItem('fp.sonarMini') === '1'; } catch { return false; } };
  // the sonar box: a cut through the ice under your line (depth on the left, fish within 6 m either side)
  function drawSonar(t, now, fight) {
    const box = $('fpSonarBox'), m = me(), ln = line(), h = V.holes[ln.h ?? -1];
    const show = !!m && S.phase === 'playing' && !!h && ['wait', 'bite', 'fight'].includes(ln.st);     // only while your line is in
    box.hidden = !show;
    if (!show) return;
    box.classList.toggle('strike', ln.st === 'bite');
    if (box.classList.contains('mini')) return;
    const cv = $('fpSonar'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = 96, H = 150;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const g = sonar ||= cv.getContext?.('2d');
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const top = 16, bot = H - 6, maxD = 6, Y = (d) => top + (bot - top) * d / maxD, mid = W / 2 + 8, span = 6, X = (dx) => mid + (dx / span) * (W - mid - 4);
    const bg = g.createLinearGradient(0, top, 0, bot); bg.addColorStop(0, '#163a5c'); bg.addColorStop(1, '#06121f');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // the ice, with your hole in it
    g.fillStyle = '#cfe6f8'; g.fillRect(0, 0, W, top); g.fillStyle = '#163a5c'; if (h) g.fillRect(mid - 4, 0, 8, top);
    // depth gauge
    g.font = '9px system-ui'; g.textAlign = 'left'; g.textBaseline = 'middle';
    for (let d = 2; d <= maxD; d += 2) { g.strokeStyle = '#ffffff22'; g.lineWidth = 1; g.beginPath(); g.moveTo(16, Y(d)); g.lineTo(W, Y(d)); g.stroke(); g.fillStyle = '#9fc4e4'; g.fillText(`${d}m`, 2, Y(d)); }
    // your reach (where fish nibble)
    const reach = SIG() * 1.2;
    g.fillStyle = '#ffe14a14'; g.fillRect(X(-reach), top, X(reach) - X(-reach), bot - top);
    // fish near the hole
    if (h) {
      for (const sc of schools(t)) {
        const dx = sc.x - h.x, dy = sc.y - h.y, dist = Math.hypot(dx, dy);
        if (dist > span + 1) continue;
        // which side it's on: eased through the middle, so a school crossing under the line doesn't jump from side to side
        const lr = clamp(dx / 0.8, -1, 1);
        const near = dist < reach, n = Math.min(sc.s.n, 4), col = sc.s.kind === 'mystery' ? '#b08aff' : sc.s.kind === 'muskie' ? '#c8d8a0' : sc.s.kind === 'char' ? '#ffc83a' : sc.s.kind === 'pike' ? '#9fd08a' : sc.s.kind === 'trout' ? '#f0b8c4' : '#b8d878';
        // #1094: is the school coming toward your line or leaving it? (how its distance changes over the next second)
        const [nx, ny] = schoolXYp(sc.s, t + 1), closing = dist - Math.hypot(nx - h.x, ny - h.y);
        if (Math.abs(closing) > 0.08) {
          const ax = X(lr * dist), ay = Y(deepOf(sc.s)) - 12, toward = closing > 0, side = Math.sign(dx || 1);
          const dir = toward ? -side : side;            // toward: point at the line (the middle); away: point outward
          g.fillStyle = toward ? '#6dff9a' : '#ff8a7a'; g.globalAlpha = 1;
          g.beginPath(); g.moveTo(ax + dir * 6, ay); g.lineTo(ax - dir * 3, ay - 4); g.lineTo(ax - dir * 3, ay + 4); g.closePath(); g.fill();
        }
        for (let j = 0; j < n; j++) {
          const fx = X(lr * dist + Math.cos(j * 2.4 + t * 0.6) * 0.6), fy = Y(deepOf(sc.s) + Math.sin(j * 1.7 + t) * 0.35);
          const sz = sc.s.kind === 'pike' ? 9 : sc.s.kind === 'trout' ? 6.5 : 5;
          g.globalAlpha = near ? 1 : 0.5; g.fillStyle = col;
          g.beginPath(); g.ellipse(fx, fy, sz, sz * 0.42, 0, 0, 7); g.fill();
          const dir = Math.cos(sc.h) >= 0 ? -1 : 1;
          g.beginPath(); g.moveTo(fx + dir * sz * 0.8, fy); g.lineTo(fx + dir * sz * 1.5, fy - sz * 0.45); g.lineTo(fx + dir * sz * 1.5, fy + sz * 0.45); g.fill();
        }
      }
      g.globalAlpha = 1;
    }
    // your chosen depth band
    if (m?.depth && m.depth !== 'mid') { const dd = DEPTH_M[m.depth]; g.fillStyle = '#21e6ff1c'; g.fillRect(16, Y(dd - 0.9), W - 16, Y(dd + 0.9) - Y(dd - 0.9)); }
    // the line and the lure
    const d = lureDepth(m, t, fight), nib = performance.now() - nibAt < 450, bite = ln.st === 'bite';
    if (h && ['wait', 'bite', 'fight'].includes(ln.st)) {
      const jig = bite ? Math.sin(now / 35) * 2.5 : nib ? Math.sin(now / 30) * 1.5 : 0, ly = Y(d) + (bite ? 3 : nib ? 1.5 : 0);
      g.strokeStyle = lineColor(fight); g.lineWidth = 2;
      g.beginPath(); g.moveTo(mid, 0); g.lineTo(mid + jig, ly); g.stroke();
      if (ln.st === 'fight') {
        const F = V.fish[ln.kind], sz = ln.kind === 'pike' ? 11 : 8;
        g.fillStyle = ln.kind === 'char' ? '#ffc83a' : '#e8f0f8'; g.beginPath(); g.ellipse(mid + jig, ly + sz * 0.5, sz * 0.42, sz, 0, 0, 7); g.fill();
        g.font = '12px system-ui'; g.textAlign = 'center'; g.fillText(F.icon, mid + jig, ly + sz * 0.5);
      } else {
        g.fillStyle = bite ? '#ff3a3a' : '#ff8a2a'; g.beginPath(); g.arc(mid + jig, ly, bite ? 5 : 3.5, 0, 7); g.fill();
        if (bite || nib) { g.strokeStyle = bite ? '#ff6a4a' : '#ffe14a'; g.lineWidth = 1.5; g.beginPath(); g.arc(mid + jig, ly, 7 + (now / 25) % 8, 0, 7); g.stroke(); }
      }
    }
    const tx = !h ? 'line out' : ln.st === 'bite' ? '❗ STRIKE!' : ln.st === 'fight' ? `${Math.max(0, (V.fish[ln.kind]?.L || 0) - (fight?.p ?? ln.p ?? 0)).toFixed(1)} m to go`
      : ln.st === 'wait' ? (nib ? 'nibble…' : `lure ${d.toFixed(1)} m`) : ln.st === 'retie' ? 'baiting…' : 'line out';
    const el = $('fpSonarTxt'); if (el.textContent !== tx) el.textContent = tx;
    box.classList.toggle('strike', bite);
  }

  // labels over the pond (the same in 3D and flat): "⛏ Drill here" on the best ping, and your hole's state
  function tags(t) {
    const R3 = gl || flat, dt = $('fpTagDrill'), mt = $('fpTagMe');
    const p = pings[0];
    if (p && R3?.toScreen && canDrill()) { const [sx, sy] = R3.toScreen(p.x, p.y); dt.hidden = false; dt.style.transform = `translate(${sx.toFixed(0)}px, ${(sy - 30).toFixed(0)}px) translateX(-50%)`; }
    else dt.hidden = true;
    const ln = line(), mine = myHoles(), idle = ln.st === 'idle';
    const mh = mine.find((o) => o.at > t) || V.holes[ln.h ?? -1] || (idle ? mine.filter((o) => o.at <= t).pop() : null);
    if (mh && R3?.toScreen && S.phase === 'playing') {
      const drilling = mh.at > t, nib = performance.now() - nibAt < 700;
      const tx = drilling ? `⛏ ${Math.round(clamp(1 - (mh.at - t) / V.geo.drill, 0, 1) * 100)}%` : idle ? '👆 tap to drop' : ln.st === 'bite' ? '❗ STRIKE!' : ln.st === 'fight' ? '🎣 Fish on!' : ln.st === 'retie' ? '🪝 baiting' : nib ? '〰 nibble' : '🎣 You';
      if (mt.textContent !== tx) mt.textContent = tx;
      // under the lure (3D shows it below the ice), so the tag never hides the rod, the flag or the line
      const under = !drilling && ['wait', 'bite', 'fight'].includes(ln.st) ? lureDepth(me(), t, null) : 0;
      const [sx, sy] = R3.toScreen(mh.x, mh.y, -under);
      mt.hidden = false; mt.style.transform = `translate(${sx.toFixed(0)}px, ${(sy + 12).toFixed(0)}px) translateX(-50%)`;
      mt.className = 'fp-tag me' + (ln.st === 'bite' ? ' strike' : '');
    } else mt.hidden = true;
    // #2159.15 a quiet hole: an arrow toward the nearest fish
    const nu = $('fpNudge'), nd = V.nudge, nh = nd && ln.st === 'wait' && ln.h === nd.h ? V.holes[nd.h] : null;
    if (nh && R3?.toScreen) {
      const [ax, ay] = R3.toScreen(nh.x, nh.y), [bx, by] = R3.toScreen(nh.x + Math.cos(nd.a) * 1.6, nh.y + Math.sin(nd.a) * 1.6);
      const ang = Math.atan2(by - ay, bx - ax), pulse = 6 * Math.sin(performance.now() / 260);
      nu.hidden = false; nu.title = `Fish ${nd.d.toFixed(0)} m that way`;
      nu.style.transform = `translate(${(bx + Math.cos(ang) * pulse).toFixed(0)}px, ${(by + Math.sin(ang) * pulse).toFixed(0)}px) translate(-50%, -50%) rotate(${ang.toFixed(2)}rad)`;
    } else nu.hidden = true;
    const sw = $('fpStage').clientWidth || 400;
    const zt = (el, x, y, show) => { if (show && R3?.toScreen) { let [sx, sy] = R3.toScreen(x, y); sx = clamp(sx, 50, sw - 50); el.hidden = false; el.style.transform = `translate(${sx.toFixed(0)}px, ${sy.toFixed(0)}px) translate(-50%, -50%)`; } else el.hidden = true; };
    zt($('fpTagDeep'), V.deep?.x, V.deep?.y, !!V.deep && S.phase === 'playing' && !squall(t));
    const cxy = V.current ? curXY(V.current, t) : null;
    zt($('fpTagCur'), cxy?.[0], cxy?.[1], !!cxy && S.phase === 'playing' && !squall(t) && t >= 0);
    // #2159.14 bait tins on the ice
    const tb = $('fpTins'), tins = S.phase === 'playing' ? V.tins || [] : [];
    while (tb.children.length > tins.length) tb.lastChild.remove();
    while (tb.children.length < tins.length) tb.append(ctx.el('div', 'fp-tag tin', '🪱'));
    tins.forEach((tn, i) => zt(tb.children[i], tn.x, tn.y, true));
  }

  function loop(now) {
    if (!$('fpStage')) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    if (!V) return;
    const t = T();
    if (now - (loop.hudAt || 0) > 500) { loop.hudAt = now; hud(); }   // the 🐠 trout run's banner follows the clock
    const cnt = $('fpCount');
    if (S.phase === 'playing' && t < 0) { const s = String(Math.ceil(-t)); if (cnt.textContent !== s) { cnt.textContent = s; ctx.sfx?.('tick'); } cnt.hidden = false; }
    else if (!cnt.hidden && t < 0.8 && S.phase === 'playing') { if (cnt.textContent !== 'GO!') { cnt.textContent = 'GO!'; SND.horn(); } }
    else cnt.hidden = true;
    const left = Math.max(0, V.end - Math.max(0, t));
    const ck = V.overtimeEnd != null && S.phase === 'playing'
      ? `Overtime ${Math.max(0, Math.ceil(V.overtimeEnd - t))}s`
      : `⏱ ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    if ($('fpClock').textContent !== ck) $('fpClock').textContent = ck;
    $('fpClock').classList.toggle('low', left < 15 && S.phase === 'playing');
    // the last five seconds tick, and the horn calls lines up
    if (S.phase === 'playing' && !S.paused && t > 0) {
      const sec = Math.ceil(left);
      if (sec <= 5 && sec !== lastTick) { if (sec > 0) ctx.sfx?.('tickfast'); else if (lastTick > 0) SND.horn(); lastTick = sec; }
      else if (sec > 5) lastTick = -1;
    }
    const sq = squall(t); $('fpSquall').hidden = !sq;
    if (popT && now > popT) { popT = 0; $('fpPop').hidden = true; }
    // #1089: the strike window ran out on our clock: say so now, not when the server's next update arrives
    const lnNow = line();
    if (lnNow.st === 'bite' && V.me && t < V.end && t > lnNow.until + 0.05) {
      const k = `${lnNow.h}:${lnNow.at}`;
      if (missKey.k !== k) { missKey = { k, at: now }; SND.whiff(); ctx.buzz?.(30); pop('⏱ Too slow!', '#ffd0d0'); }
    }
    // #1088: the golden char and the trout run get a callout and a chime as they arrive
    for (const sc of V.schools) {
      if (!(sc.kind === 'char' || sc.run)) continue;
      const key = sc.run ? 'run' : 'char', on = live(sc, t);
      if (on && arrived[key] === false && S.phase === 'playing') {
        SND.arrive(); ctx.buzz?.([20, 30, 20]);
        pop(sc.run ? '🐠 TROUT RUN! A big shoal swims in' : '✨ The GOLDEN CHAR is here! 150 pts', '#ffd23f');
        $('fpPop').classList.add('big'); setTimeout(() => $('fpPop')?.classList.remove('big'), 2400);
        popT = performance.now() + 2600;
      }
      arrived[key] = on;
    }
    updatePings(t, now);
    nibbles(t, now);
    practiceTick(now);
    const fight = controls(t);
    window.Snd?.bed('fp.wind', windBed).set(S.phase === 'playing' && !S.paused ? (sq ? 2 : 0.7) : 0);
    if (now - lastDraw < 33) return;       // the fish never stop moving: ~30 fps is plenty
    lastDraw = now;
    hint();
    const scs = schools(t);
    // #2159.3 a school that swings round leaves a brief ripple trail; #2159.17 the golden char leaves a gold one
    const turns = [];
    for (const o of scs) {
      const prev = turnSeen.get(o.k);
      if (prev && now - prev.at > 350) {
        let d = Math.abs(o.h - prev.h); if (d > Math.PI) d = 2 * Math.PI - d;
        if (d > 0.35 && !o.s.deep && !sq) turns.push({ x: o.x, y: o.y });
        turnSeen.set(o.k, { h: o.h, at: now });
      } else if (!prev) turnSeen.set(o.k, { h: o.h, at: now });
    }
    const ch = scs.find((o) => o.s.kind === 'char');
    if (ch && now - lastTrail > 140) { lastTrail = now; trailPts.push({ x: ch.x, y: ch.y, at: now }); }
    trailPts = trailPts.filter((q) => now - q.at < 2600);
    const sc = { t, now, sq, schools: scs, turns, trail: ch ? trailPts : [], fight, holding, pings: canDrill() || t < 0 ? pings : [], focus: !V.me ? focusPid : null, orbit, nib: performance.now() - nibAt, lure: (pid) => lureDepth(V.anglers[pid], t, pid === V.me ? fight : null) };
    (gl || flat)?.draw(now, sc, false);
    drawSonar(t, now, fight);
    tags(t);
  }

  // ---------- three.js: the pond lies flat; pond x is world x, pond y is world -z (away from you)
  function make3d(stage) {
    const T3 = window.THREE;
    const renderer = GL3.renderer({}, { onLost: () => GL3.revive(stage, { build: () => { gl?.dispose(); gl = null; return (gl = make3d(stage)); }, flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }) });
    if (!renderer) return null;
    const canvas = renderer.domElement;
    stage.prepend(canvas);
    const scene3 = new T3.Scene();
    const camera = new T3.PerspectiveCamera(48, 1, 0.2, 400);
    const stg = GL3.stage(renderer, scene3, {
      exposure: 0.95, hemi: [0xe8f0ff, 0x8aa0b8, 0.6], env: true,
      key: { color: 0xfff4e6, i: 1.0, pos: [-14, 22, 10], area: 30, near: 5, far: 80, map: 1024 },
      sky: { top: 0x729acb, horizon: 0xf0e9e6, bottom: 0xdfe8f0, radius: 200, band: 0.1 },
    });
    const low = stg.low;
    scene3.fog = new T3.Fog(0xe6eef6, 40, 140);
    const W = (x, y, h = 0) => new T3.Vector3(x, h, -y);
    const tex = (w, h, paint) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); if (g) paint(g, w, h);
      const t = new T3.CanvasTexture(c); t.anisotropy = 4; return t;
    };
    const std = (color, o = {}) => new T3.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
    const R = V.R;
    // snow all round
    const snowTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#f2f6fb'; g.fillRect(0, 0, w, h); for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '200,215,235' : '255,255,255'},${Math.random() * 0.6})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    snowTex.wrapS = snowTex.wrapT = T3.RepeatWrapping; snowTex.repeat.set(16, 16);
    const snow = new T3.Mesh(new T3.PlaneGeometry(200, 200), std(0xffffff, { map: snowTex, roughness: 0.95 }));
    snow.rotation.x = -Math.PI / 2; snow.position.y = -0.4; snow.receiveShadow = true; scene3.add(snow);
    // the ice: blue-white with cracks and drifts of snow
    const iceTex = tex(1024, 1024, (g, w) => {
      const c = w / 2, gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, '#71aec8'); gr.addColorStop(0.62, '#88bfd5'); gr.addColorStop(0.86, '#afd6e5'); gr.addColorStop(1, '#eef6fa');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5;
      for (let k = 0; k < 26; k++) { let x = Math.random() * w, y = Math.random() * w; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (Math.random() - 0.5) * 90; y += (Math.random() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
      for (let k = 0; k < 18; k++) { const x = Math.random() * w, y = Math.random() * w, r = 30 + Math.random() * 90, d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(245,249,253,.7)'); d.addColorStop(1, 'rgba(245,249,253,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    });
    iceTex.colorSpace = T3.SRGBColorSpace;
    // #1085: the ice is a little see-through, over dark water, so the fish shadows swim underneath it
    const water = new T3.Mesh(new T3.CircleGeometry(R, 72), new T3.MeshBasicMaterial({ color: 0x2d5f80 }));
    water.rotation.x = -Math.PI / 2; water.position.y = -0.3; scene3.add(water);
    const ice = new T3.Mesh(new T3.CircleGeometry(R, 72), std(0xffffff, { map: iceTex, roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.86 }));
    ice.rotation.x = -Math.PI / 2; ice.receiveShadow = true; ice.renderOrder = 1; scene3.add(ice);
    // a snowbank round the shore
    const bank = new T3.Mesh(new T3.TorusGeometry(R + 0.6, 0.7, 10, 72), std(0xf4f8fc, { roughness: 0.95 }));
    bank.rotation.x = -Math.PI / 2; bank.scale.z = 0.45; bank.position.y = 0.05; bank.receiveShadow = true; scene3.add(bank);
    // pines with snow on them, and two little fishing huts
    const pineMat = std(0x2f5a3a), snowCap = std(0xf4f8fc, { roughness: 0.9 }), trunkMat = std(0x5a3a22);
    let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < (low ? 26 : 50); k++) {
      const a = rnd() * Math.PI * 2, d = R + 4 + rnd() * 18, s = 1.2 + rnd() * 1.4, tr = new T3.Group();
      if (Math.sin(a) < -0.6 && d < R + 10) continue;       // keep the near shore open for the camera
      const trunk = new T3.Mesh(new T3.CylinderGeometry(0.15, 0.2, 1, 6), trunkMat); trunk.position.y = 0.5; tr.add(trunk);
      for (let j = 0; j < 3; j++) {
        const c = new T3.Mesh(new T3.ConeGeometry(1.3 - j * 0.32, 1.5, 8), pineMat); c.position.y = 1.4 + j * 0.85; c.castShadow = !low; tr.add(c);
        const cap = new T3.Mesh(new T3.ConeGeometry(0.75 - j * 0.2, 0.5, 8), snowCap); cap.position.y = 1.85 + j * 0.85; cap.castShadow = !low; tr.add(cap);
      }
      tr.scale.setScalar(s); tr.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scene3.add(tr);
    }
    const siding = tex(128, 128, (g, w, h) => {
      g.fillStyle = '#eee4d7'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        g.fillStyle = '#746056'; g.fillRect(0, y, w, 2);
        g.fillStyle = '#fff6e7'; g.fillRect(0, y + 2, w, 2);
      }
    });
    siding.colorSpace = T3.SRGBColorSpace;
    const hutCols = [0xa34a38, 0x397785];
    const glowTex = tex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const trimMat = std(0x583e32);
    const windowMat = new T3.MeshBasicMaterial({ color: 0xffd08a, toneMapped: false });
    const windowGeo = new T3.PlaneGeometry(0.33, 0.39);
    [[-R - 3, -4], [R + 3.2, -7]].forEach(([x, y], k) => {
      const hut = new T3.Group();
      const body = new T3.Mesh(new T3.BoxGeometry(2.2, 1.8, 2.6), std(hutCols[k], { map: siding }));
      body.position.y = 0.9; body.castShadow = true; hut.add(body);
      const roof = new T3.Mesh(new T3.CylinderGeometry(0.01, 1.8, 1, 4, 1), snowCap);
      roof.rotation.y = Math.PI / 4; roof.scale.set(1, 0.9, 1.25); roof.position.y = 2.25; roof.castShadow = !low; hut.add(roof);
      // #1092: a lantern by the door and warm window light spilling onto the snow
      const lantern = new T3.Mesh(new T3.SphereGeometry(0.09, 10, 8), new T3.MeshBasicMaterial({ color: 0xffc070, toneMapped: false }));
      lantern.position.set(0.55, 1.55, 1.42); hut.add(lantern);
      const glow = new T3.Mesh(new T3.CircleGeometry(2.4, 32), new T3.MeshBasicMaterial({ map: glowTex, color: 0xffb060, transparent: true, opacity: 0.55, depthWrite: false, blending: T3.AdditiveBlending }));
      glow.rotation.x = -Math.PI / 2; glow.position.set(0, 0.03, 2.4); hut.add(glow);
      if (!low) { const lamp = new T3.PointLight(0xffb870, 6, 7, 2); lamp.position.set(0, 1.3, 2.0); hut.add(lamp); }
      const door = new T3.Mesh(new T3.BoxGeometry(0.7, 1.2, 0.06), trimMat);
      door.position.set(0, 0.6, 1.32); hut.add(door);
      for (const wx of [-0.72, 0.72]) {
        const frame = new T3.Mesh(new T3.BoxGeometry(0.43, 0.49, 0.06), trimMat);
        frame.position.set(wx, 1.12, 1.32); hut.add(frame);
        const pane = new T3.Mesh(windowGeo, windowMat);
        pane.position.set(wx, 1.12, 1.352); hut.add(pane);
        const mullion = new T3.Mesh(new T3.BoxGeometry(0.035, 0.39, 0.018), trimMat);
        mullion.position.set(wx, 1.12, 1.36); hut.add(mullion);
      }
      hut.position.copy(W(x, y)); hut.lookAt(0, 0, 0); scene3.add(hut);
    });

    // fish shadows under the ice (a dark fish shape, seen through it)
    const fishTex = tex(128, 64, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(w * 0.45, h / 2, w * 0.36, h * 0.3, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(w * 0.78, h / 2); g.lineTo(w * 0.98, h * 0.15); g.lineTo(w * 0.98, h * 0.85); g.closePath(); g.fill(); });
    const shadows = [];
    function shadow(i, char) {
      if (shadows[i]) return shadows[i];
      const m = new T3.Mesh(new T3.PlaneGeometry(1, 0.5), new T3.MeshBasicMaterial({ map: fishTex, color: char ? 0xffc83a : 0x1a3048, transparent: true, opacity: 0.35, depthWrite: false, blending: char ? T3.AdditiveBlending : T3.NormalBlending }));
      m.rotation.x = -Math.PI / 2; m.renderOrder = 0; scene3.add(m); return (shadows[i] = m);
    }
    // #1083: a fixed pool of ripple rings, reused (no new material per bubble)
    const deepM = new T3.Mesh(new T3.CircleGeometry(V.deep?.r ?? 2.6, 40), new T3.MeshBasicMaterial({ color: 0x06182a, map: glowTex, transparent: true, opacity: 0.32, depthWrite: false }));
    deepM.rotation.x = -Math.PI / 2; scene3.add(deepM);
    const curM = new T3.Mesh(new T3.CircleGeometry(3.4, 40), new T3.MeshBasicMaterial({ color: 0xff9a4a, map: glowTex, transparent: true, opacity: 0.18, depthWrite: false, blending: T3.AdditiveBlending }));
    curM.rotation.x = -Math.PI / 2; curM.visible = false; scene3.add(curM);
    const ringGeo = new T3.RingGeometry(0.25, 0.32, 24);
    const rings = Array.from({ length: 48 }, () => { const m = new T3.Mesh(ringGeo, new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.visible = false; m.userData = { t: 1, op: 0.6 }; scene3.add(m); return m; });
    let ringNext = 0;
    function ripple(x, y, col = 0xffffff, op = 0.6) { const m = rings[ringNext++ % rings.length]; m.material.color.set(col); m.position.copy(W(x, y, 0.03)); m.userData.t = 0; m.userData.op = op; m.visible = true; }
    const bubbleClock = new Map();     // school index -> next bubble time
    // #1095: ice chips thrown up by the auger
    const chipGeo = new T3.BoxGeometry(0.05, 0.03, 0.05), chipMat = new T3.MeshStandardMaterial({ color: 0xf4faff, roughness: 0.6 });
    const chips = Array.from({ length: low ? 24 : 60 }, () => { const m = new T3.Mesh(chipGeo, chipMat); m.visible = false; m.userData = { v: new T3.Vector3(), life: 0 }; scene3.add(m); return m; });
    let chipNext = 0;
    function chip(x, y) { const m = chips[chipNext++ % chips.length], a = Math.random() * 6.28, sp = 0.8 + Math.random() * 1.4; m.position.copy(W(x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, 0.08)); m.userData.v.set(Math.cos(a) * sp, 1.6 + Math.random() * 1.6, -Math.sin(a) * sp); m.userData.life = 0.6 + Math.random() * 0.4; m.visible = true; }

    // holes, their flags (tip-ups) and the anglers
    const holeG = new T3.Group(); scene3.add(holeG);
    const waterMat = new T3.MeshStandardMaterial({ color: 0x0a1a2a, roughness: 0.1, metalness: 0.3 }), slushMat = std(0xe8f2fa, { roughness: 0.9 });
    const holeMeshes = [];
    const progGeo = new T3.RingGeometry(0.58, 0.68, 32, 1), PROG_IDX = progGeo.index.count;
    const iceCap = new T3.MeshStandardMaterial({ color: 0xdcecf6, roughness: 0.5 });
    const augerShaftGeo = new T3.CylinderGeometry(0.05, 0.05, 1.1, 8), augerBarGeo = new T3.BoxGeometry(0.7, 0.06, 0.06);
    const augerMat = std(0xb8c0c8, { metalness: 0.6, roughness: 0.35 }), augerGrip = std(0xd8362a);
    // #180: lines you can see. A thick bright line from the rod tip to the hole, then on through the ice (drawn over
    // it, x-ray style) down to the lure at its depth; your line's reach as a ring on the ice; sonar pings to drill at.
    const tubeGeo = new T3.CylinderGeometry(1, 1, 1, 6, 1, true); tubeGeo.translate(0, 0.5, 0);
    const UPV = new T3.Vector3(0, 1, 0), tv = new T3.Vector3();
    function tube(r, mat, order = 0) { const m = new T3.Mesh(tubeGeo, mat); m.userData.r = r; m.renderOrder = order; m.frustumCulled = false; scene3.add(m); return m; }
    function span(m, a, b) {
      tv.subVectors(b, a); const len = tv.length();
      m.position.copy(a); m.scale.set(m.userData.r, Math.max(1e-3, len), m.userData.r);
      if (len > 1e-6) m.quaternion.setFromUnitVectors(UPV, tv.multiplyScalar(1 / len));
    }
    const xray = (color, op) => new T3.MeshBasicMaterial({ color, transparent: true, opacity: op, depthTest: false, depthWrite: false });
    const sig = V.geo.sigma ?? 2.3;
    const reach = new T3.Group(); scene3.add(reach);
    const reachRing = new T3.Mesh(new T3.RingGeometry(sig - 0.07, sig + 0.07, 72), new T3.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.7, depthWrite: false }));
    const reachFill = new T3.Mesh(new T3.CircleGeometry(sig, 48), new T3.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.08, depthWrite: false }));
    reachRing.rotation.x = reachFill.rotation.x = -Math.PI / 2; reachRing.position.y = 0.035; reachFill.position.y = 0.03; reach.add(reachFill, reachRing);
    const pingMeshes = [0, 1].map((k) => {
      const g = new T3.Group();
      const ring = new T3.Mesh(new T3.RingGeometry(0.6, 0.78, 40), new T3.MeshBasicMaterial({ color: 0x21e6ff, transparent: true, opacity: 0.9, depthWrite: false }));
      const wave = new T3.Mesh(new T3.RingGeometry(0.66, 0.74, 40), new T3.MeshBasicMaterial({ color: 0x21e6ff, transparent: true, opacity: 0.6, depthWrite: false }));
      const dot = new T3.Mesh(new T3.CircleGeometry(0.16, 16), new T3.MeshBasicMaterial({ color: 0x21e6ff, transparent: true, opacity: 0.9, depthWrite: false }));
      for (const m of [ring, wave, dot]) { m.rotation.x = -Math.PI / 2; m.position.y = 0.04; g.add(m); }
      g.visible = false; scene3.add(g); return { g, ring, wave, k };
    });
    function holeFor(k, h) {
      if (holeMeshes[k]) return holeMeshes[k];
      const g = new T3.Group(); g.position.copy(W(h.x, h.y, 0));
      const water = new T3.Mesh(new T3.CircleGeometry(0.34, 20), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = 0.012; g.add(water);
      const slush = new T3.Mesh(new T3.RingGeometry(0.34, 0.55, 20), slushMat); slush.rotation.x = -Math.PI / 2; slush.position.y = 0.014; g.add(slush);
      const col = new T3.Color(colorOf(V.seats[h.o]));
      // #1078: one ring, drawn part-way round while drilling (no new geometry each frame)
      const prog = new T3.Mesh(progGeo.clone(), new T3.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false, fog: false })); prog.rotation.x = -Math.PI / 2; prog.rotation.z = Math.PI / 2; prog.position.y = 0.02; g.add(prog);
      // the tip-up: a stick across the hole with a flag on a spring
      const stick = new T3.Mesh(new T3.BoxGeometry(1.0, 0.04, 0.05), std(0x8a5a32)); stick.position.y = 0.05; g.add(stick);
      const pole = new T3.Group(); pole.position.set(0.2, 0.06, 0);
      const rod = new T3.Mesh(new T3.CylinderGeometry(0.012, 0.012, 0.7, 5), std(0x222222)); rod.position.y = 0.35; pole.add(rod);
      const flagM = new T3.Mesh(new T3.PlaneGeometry(0.22, 0.16), new T3.MeshBasicMaterial({ color: 0xff6a1a, side: T3.DoubleSide, fog: false })); flagM.position.set(0.11, 0.62, 0); pole.add(flagM);
      g.add(pole);
      const bob = new T3.Mesh(new T3.SphereGeometry(0.07, 10, 8), new T3.MeshBasicMaterial({ color: 0xff3a3a, fog: false })); bob.position.y = 0.03; g.add(bob);
      // #1082: a bright ring that stays visible through a squall's snow and fog
      const mark = new T3.Mesh(new T3.RingGeometry(0.36, 0.46, 24), new T3.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, fog: false })); mark.rotation.x = -Math.PI / 2; mark.position.y = 0.05; mark.renderOrder = 9; g.add(mark);
      const lid = new T3.Mesh(new T3.CircleGeometry(0.5, 20), iceCap); lid.rotation.x = -Math.PI / 2; lid.position.y = 0.018; lid.visible = false; g.add(lid);
      // the ice auger, spinning down while the hole is drilled
      const auger = new T3.Group();
      const shaft = new T3.Mesh(augerShaftGeo, augerMat); shaft.position.y = 0.55; auger.add(shaft);
      const bar = new T3.Mesh(augerBarGeo, augerGrip); bar.position.y = 1.1; auger.add(bar);
      g.add(auger);
      holeG.add(g);
      return (holeMeshes[k] = { g, prog, pole, bob, water, auger, mark, lid, slush });
    }
    const anglers = {};
    function anglerFor(pid) {
      if (anglers[pid]) return anglers[pid];
      const col = new T3.Color(colorOf(pid)), g = new T3.Group();
      const parka = std(col, { roughness: 0.75 });
      const bucket = new T3.Mesh(new T3.CylinderGeometry(0.22, 0.18, 0.45, 12), std(0xe8e8e8, { roughness: 0.5 })); bucket.position.y = 0.22; g.add(bucket);
      const body = new T3.Mesh(new T3.CylinderGeometry(0.2, 0.28, 0.65, 10), parka); body.position.y = 0.78; body.castShadow = true; g.add(body);
      const head = new T3.Mesh(new T3.SphereGeometry(0.15, 12, 10), std(0xf0c8a0)); head.position.y = 1.22; g.add(head);
      const hood = new T3.Mesh(new T3.SphereGeometry(0.19, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), parka); hood.position.y = 1.25; hood.rotation.x = -0.3; g.add(hood);
      const hat = new T3.Mesh(new T3.SphereGeometry(0.06, 8, 6), std(0xffffff)); hat.position.y = 1.43; g.add(hat);
      // the rod: from the hands out over the hole (the group faces the hole along +x)
      const rodPivot = new T3.Group(); rodPivot.position.set(0.15, 0.85, 0); g.add(rodPivot);
      const rod = new T3.Mesh(new T3.CylinderGeometry(0.012, 0.02, 1.0, 5), std(0x3a2a1a)); rod.rotation.z = -Math.PI / 2 + 0.5; rod.position.set(0.42, 0.24, 0); rodPivot.add(rod);
      const mine = pid === V.me, lc = mine ? 0xffe14a : col.getHex(), r = mine ? 0.05 : 0.025;
      const upO = tube(r * 2.2, new T3.MeshBasicMaterial({ color: 0x0c1c2c, side: T3.BackSide })), up = tube(r, new T3.MeshBasicMaterial({ color: lc }), 1);
      const downO = tube(r * 2.2, xray(0x0c1c2c, mine ? 0.75 : 0.25), 6), down = tube(r, xray(lc, mine ? 0.95 : 0.4), 7);
      const lure = new T3.Mesh(new T3.SphereGeometry(mine ? 0.15 : 0.09, 12, 8), xray(mine ? 0xff5a1a : lc, mine ? 1 : 0.5)); lure.renderOrder = 8; scene3.add(lure);
      const halo = new T3.Mesh(new T3.RingGeometry(0.22, 0.3, 24), xray(0xffe14a, 0.9)); halo.rotation.x = -Math.PI / 2; halo.renderOrder = 8; halo.visible = false; scene3.add(halo);
      scene3.add(g);
      return (anglers[pid] = { g, rodPivot, rod, up, upO, down, downO, lure, halo, mine });
    }
    // landed fish flopping on the ice
    const flops = [], bucketV = new T3.Vector3();
    function fishMesh(kind) {
      const [c1, c2] = FISHCOL[kind] || FISHCOL.perch, g = new T3.Group();
      const long = kind === 'muskie' ? 1.9 : kind === 'pike' ? 1.6 : kind === 'char' || kind === 'mystery' ? 1.25 : kind === 'trout' ? 1.15 : 0.9;
      const body = new T3.Mesh(new T3.SphereGeometry(0.18, 14, 10), std(c1, { roughness: 0.35, metalness: 0.2, emissive: kind === 'char' ? c2 : 0x000000, emissiveIntensity: kind === 'char' ? 0.4 : 0 })); body.scale.set(long * 1.6, 0.7, 0.45); g.add(body);
      const tail = new T3.Mesh(new T3.ConeGeometry(0.14, 0.24, 4), std(c2)); tail.rotation.z = Math.PI / 2; tail.position.x = -0.3 * long; tail.scale.z = 0.3; g.add(tail);
      return g;
    }

    // falling snow, heavy in a squall
    const flakes = low ? 250 : 700, fp = new Float32Array(flakes * 3);
    for (let k = 0; k < flakes; k++) fp.set([(Math.random() - 0.5) * 50, Math.random() * 20, (Math.random() - 0.5) * 50], k * 3);
    const fgeo = new T3.BufferGeometry(); fgeo.setAttribute('position', new T3.BufferAttribute(fp, 3));
    const fmat = new T3.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.8, depthWrite: false });
    const snowfall = new T3.Points(fgeo, fmat); scene3.add(snowfall);

    function resize() {
      const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    resize();
    let lastT = 0, bubbleAt = 0;
    const cam = { pos: new T3.Vector3(0, 20, 20), look: new T3.Vector3(0, 0, 0), init: false };
    const ray = new T3.Raycaster(), plane = new T3.Plane(new T3.Vector3(0, 1, 0), 0), hit = new T3.Vector3();
    let sqFade = 0;

    function draw(now, sc) {
      const dt = Math.min(0.1, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
      sqFade = clamp(sqFade + (sc.sq ? dt : -dt) / 1.5, 0, 1);
      // shadows: each school's fish around its centre, swimming the way it goes
      let n = 0;
      for (const s of sc.schools) {
        const char = s.s.kind === 'char';
        if (s.s.deep) {
          // a steady stream of bubbles over each deep school (one every ~0.5 s, a little jitter), so it can be tracked
          const next = bubbleClock.get(s.k) ?? 0;
          if (!sc.sq && now >= next) { bubbleClock.set(s.k, now + 420 + Math.random() * 200); ripple(s.x + (Math.random() - 0.5) * 1.2, s.y + (Math.random() - 0.5) * 1.2, 0xffffff, 0.55); }
          continue;
        }
        for (let j = 0; j < s.s.n; j++) {
          const m = shadow(n++, char), a = j * 2.4 + s.k, r = s.s.n > 1 ? 0.5 + (j % 3) * 0.45 : 0;
          const wob = Math.sin(sc.t * 1.7 + j) * 0.2;
          m.position.copy(W(s.x + Math.cos(a + sc.t * 0.2) * r, s.y + Math.sin(a + sc.t * 0.2) * r, -0.15 + j * 0.0005));
          m.rotation.z = s.h + Math.PI + wob;
          const size = s.s.kind === 'pike' ? 1.7 : s.s.kind === 'trout' ? 0.9 : char ? 1.1 : 0.6;
          m.scale.set(size, size, 1);
          m.material.color.set(char ? 0xffc83a : s.s.kind === 'mystery' ? 0x7a4ad8 : 0x1a3048);
          m.material.opacity = (char ? 0.75 + 0.25 * Math.sin(now / 200) : 0.6) * (1 - sqFade);
          m.visible = true;
        }
      }
      for (let k = n; k < shadows.length; k++) shadows[k].visible = false;
      for (const q of sc.turns) for (let j = 0; j < 3; j++) ripple(q.x + (Math.random() - 0.5) * 1.4, q.y + (Math.random() - 0.5) * 1.4, 0xd8f0ff, 0.5);
      if (sc.trail.length && sc.trail.at(-1).at === lastTrail && !sc.sq) { const q = sc.trail.at(-1); ripple(q.x, q.y, 0xffc83a, 0.7); }
      // the deep hole and the warm current
      deepM.visible = !!V.deep; if (V.deep) { deepM.position.copy(W(V.deep.x, V.deep.y, 0.006)); deepM.material.opacity = 0.32 * (1 - sqFade); }
      if (V.current) { const [x, y] = curXY(V.current, sc.t); curM.visible = sc.t >= 0; curM.position.copy(W(x, y, 0.008)); curM.material.opacity = (0.16 + 0.05 * Math.sin(now / 400)) * (1 - sqFade); curM.rotation.z = now / 4000; }
      for (const m of rings) { if (!m.visible) continue; m.userData.t += dt; const u = m.userData.t / 1.4; m.scale.setScalar(1 + u * 3); m.material.opacity = m.userData.op * (1 - u); if (u >= 1) m.visible = false; }
      for (const m of chips) { if (!m.visible) continue; const u = m.userData; u.life -= dt; u.v.y -= 7 * dt; m.position.addScaledVector(u.v, dt); m.rotation.x += dt * 9; if (u.life <= 0 || m.position.y < 0.01) m.visible = false; }
      // holes and lines
      const lineHoles = new Map();
      for (const pid of V.seats) { const a = V.anglers[pid]; if (a?.line?.h != null && a.line.st !== 'idle') lineHoles.set(a.line.h, { pid, a }); }
      V.holes.forEach((h, k) => {
        const hm = holeFor(k, h), drilling = h.at > sc.t, u = clamp(1 - (h.at - sc.t) / V.geo.drill, 0, 1);
        // a frozen-over hole: a pale lid, nothing else
        hm.lid.visible = !!h.frozen;
        if (h.frozen) { hm.prog.visible = hm.water.visible = hm.auger.visible = hm.pole.visible = hm.bob.visible = hm.mark.visible = false; hm.slush.visible = true; return; }
        hm.prog.visible = drilling || V.seats[h.o] === V.me;
        if (drilling) { hm.prog.geometry.setDrawRange(0, 6 * Math.max(1, Math.ceil(32 * u))); hm.prog.material.opacity = 0.9; hm.prog.userData.full = false; }
        else if (hm.prog.userData.full !== true) { hm.prog.geometry.setDrawRange(0, PROG_IDX); hm.prog.userData.full = true; hm.prog.material.opacity = 0.35; }
        hm.water.visible = !drilling || u > 0.8;
        hm.auger.visible = drilling; if (drilling) { hm.auger.rotation.y = now / 60; hm.auger.position.y = -0.5 * u; if (Math.random() < 0.5) chip(h.x, h.y); }
        hm.mark.visible = sqFade > 0.05; hm.mark.material.opacity = 0.9 * sqFade;
        const L = lineHoles.get(k), st = L?.a.line.st;
        hm.pole.visible = !!L && !drilling;
        hm.bob.visible = !!L && st !== 'retie' && !drilling;
        if (L) { const bc = BOBBERS[L.a.bobber || 'red']?.[0] || '#ff3a3a'; if (hm.bob.userData.c !== bc) { hm.bob.userData.c = bc; hm.bob.material.color.set(bc); } }
        const bite = st === 'bite', fight = st === 'fight';
        hm.pole.rotation.z = bite || fight ? 0 : -1.45;     // the flag springs up on a bite
        if (bite) hm.pole.rotation.x = Math.sin(now / 50) * 0.15; else hm.pole.rotation.x = 0;
        hm.bob.position.y = bite ? -0.04 + Math.sin(now / 70) * 0.05 : fight ? -0.08 : 0.03 + Math.sin(now / 600 + k) * 0.01;
        if ((bite || fight) && Math.random() < (fight ? 0.15 : 0.08)) ripple(h.x + (Math.random() - 0.5) * 0.3, h.y + (Math.random() - 0.5) * 0.3, 0xbfe4ff, 0.8);
      });
      // your line's reach, and the sonar pings
      const myLn = V.me ? V.anglers[V.me]?.line : null, rh = myLn && myLn.st !== 'idle' ? V.holes[myLn.h] : null;
      reach.visible = !!rh;
      if (rh) { reach.position.copy(W(rh.x, rh.y, 0)); const nib = sc.nib < 450 || myLn.st === 'bite'; reachRing.material.opacity = nib ? 0.95 : 0.55 + 0.1 * Math.sin(now / 500); reachRing.material.color.set(myLn.st === 'bite' ? 0xff5a3c : 0xffe14a); }
      pingMeshes.forEach((pm) => {
        const p = sc.pings[pm.k]; pm.g.visible = !!p; if (!p) return;
        pm.g.position.copy(W(p.x, p.y, 0)); const u = ((now + pm.k * 600) % 1400) / 1400;
        pm.wave.scale.setScalar(1 + u * 2.6); pm.wave.material.opacity = 0.7 * (1 - u);
        pm.g.scale.setScalar(pm.k === 0 ? 1 : 0.75);
      });
      // anglers sit by the hole they're fishing (or their newest hole)
      for (const pid of V.seats) {
        const a = V.anglers[pid]; if (!a) continue;
        const own = V.holes.map((h, k) => ({ h, k })).filter((o) => o.h.o === a.seat && !o.h.frozen);
        const at = a.line?.h != null ? V.holes[a.line.h] : own.length ? own[own.length - 1].h : null;
        const m = anglerFor(pid);
        m.g.visible = !!at && !a.out;
        const lst = a.line?.st, inLine = m.g.visible && lst && lst !== 'idle', under = inLine && lst !== 'retie';
        m.up.visible = m.upO.visible = !!inLine; m.down.visible = m.downO.visible = m.lure.visible = !!under; m.halo.visible = false;
        if (!at) continue;
        // sit on the shore side of the hole, facing it
        const [ox, oy] = seatSpot(at);
        m.g.position.copy(W(ox, oy, 0));
        m.g.lookAt(W(at.x, at.y, 0)); m.g.rotateY(-Math.PI / 2);     // the figure faces along its +x
        const st = a.line?.st, fighting = st === 'fight';
        let bend = 0;
        if (fighting) { const ln = a.line, f = pid === V.me ? sc.fight : null, lunge = f ? f.lunge : false; bend = (lunge ? 0.5 : 0.25) + Math.sin(now / (lunge ? 40 : 120)) * (lunge ? 0.12 : 0.05); if (!f && ln) bend = 0.3 + Math.sin(now / 90) * 0.08; }
        else if (st === 'bite') bend = 0.45 + Math.sin(now / 30) * 0.15;
        else if (st === 'wait' && m.mine && sc.nib < 450) bend = 0.08 + Math.sin(now / 25) * 0.05;
        m.rodPivot.rotation.z = -bend;
        m.g.updateMatrixWorld(true);
        const tip = m.rodPivot.localToWorld(new T3.Vector3(0.86, 0.48, 0));     // the rod's far end
        if (inLine) {
          if (m.mine) {
            const color = lineColor(sc.fight);
            m.up.material.color.set(color);
            m.down.material.color.set(color);
          }
          const hp = W(at.x, at.y, 0.03); span(m.up, tip, hp); span(m.upO, tip, hp);
          if (under) {
            const d = sc.lure(pid), jig = st === 'bite' ? Math.sin(now / 35) * 0.12 : m.mine && sc.nib < 450 ? Math.sin(now / 30) * 0.06 : 0;
            const lp = W(at.x + jig, at.y, -d - (st === 'bite' ? 0.15 : 0)); span(m.down, hp, lp); span(m.downO, hp, lp); m.lure.position.copy(lp);
            m.lure.scale.setScalar(st === 'fight' ? 1.5 : 1);
            m.lure.material.color.set(st === 'bite' ? 0xff2a2a : st === 'fight' ? 0xffffff : m.mine ? 0xff5a1a : m.down.material.color.getHex());
            if (m.mine && (st === 'bite' || sc.nib < 450)) { const u = (now % 500) / 500; m.halo.visible = true; m.halo.position.copy(lp); m.halo.scale.setScalar(1 + u * 2.5); m.halo.material.opacity = 0.9 * (1 - u); m.halo.material.color.set(st === 'bite' ? 0xff4a2a : 0xffe14a); }
          }
        }
      }
      // landed fish: a flop on the ice, then into the bucket
      for (let k = flops.length - 1; k >= 0; k--) {
        const f = flops[k], u = (now - f.t0) / 2000;
        if (u >= 1) { scene3.remove(f.m); f.m.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); flops.splice(k, 1); continue; }
        // #1090: up out of the hole, a few flops on the ice, then one arc into the angler's bucket
        const bucket = anglers[f.pid]?.g, end = bucket ? bucketV.copy(bucket.position).setY(0.45) : f.at;
        if (u < 0.65) {
          const v = u / 0.65, hop = Math.abs(Math.sin(v * 12)) * 0.3 * (1 - v);
          f.m.position.copy(f.at).add(new T3.Vector3(0, 0.6 * Math.sin(Math.min(1, v * 3) * Math.PI) + hop, 0));
          f.m.rotation.set(Math.sin(v * 20) * 0.6, v * 4, 0); f.m.scale.setScalar(1);
        } else {
          const v = (u - 0.65) / 0.35;
          f.m.position.lerpVectors(f.at, end, v); f.m.position.y += Math.sin(v * Math.PI) * 0.9;
          f.m.rotation.set(v * 6, 0, v * 3); f.m.scale.setScalar(1 - 0.6 * v);
        }
      }
      // snow
      const fall = (sc.sq ? 6 : 1.4) * dt, pos = fgeo.attributes.position;
      for (let k = 0; k < flakes; k++) { let y = pos.getY(k) - fall * (0.8 + (k % 5) * 0.1); let x = pos.getX(k) + (sc.sq ? 3 : 0.4) * dt; if (y < 0) { y = 20; x = (Math.random() - 0.5) * 50; } if (x > 25) x -= 50; pos.setXY(k, x, y); }
      pos.needsUpdate = true; fmat.size = sc.sq ? 0.18 : 0.12; fmat.opacity = sc.sq ? 0.95 : 0.7;
      scene3.fog.near = 40 - sqFade * 22; scene3.fog.far = 140 - sqFade * 80;
      // the camera: the whole pond, leaning in toward your hole while you fight a fish
      const myA = V.me ? V.anglers[V.me] : null, myH = ['fight', 'bite'].includes(myA?.line?.st) ? V.holes[myA.line.h] : null;
      // #1096: a spectator who picked an angler follows their hole (closer still while they fight a fish)
      const fa = sc.focus ? V.anglers[sc.focus] : null, fh = fa && fa.line?.h != null && fa.line.st !== 'idle' ? V.holes[fa.line.h] : null;
      const tgt = myH || fh, close = !!myH || (fh && ['fight', 'bite'].includes(fa.line.st));
      const fov = 48, need = (2 * R + 1) / 2, dist = Math.max(need / Math.tan(fov * Math.PI / 360) / Math.min(1, camera.aspect) * 0.74, 16) * sc.orbit.zoom;
      // #1080: drag to swing round the pond, pinch or the wheel to zoom; the close-up stays inside the pine ring
      const yaw = sc.orbit.yaw, rot = (v, cx, cz) => { const x = v.x - cx, z = v.z - cz; v.x = cx + x * Math.cos(yaw) + z * Math.sin(yaw); v.z = cz - x * Math.sin(yaw) + z * Math.cos(yaw); return v; };
      let want, look;
      if (tgt) {
        const back = close ? 7 : 11, up = close ? 6.5 : 9;
        look = W(tgt.x, tgt.y, 0);
        want = rot(W(tgt.x, tgt.y - back * sc.orbit.zoom, up * sc.orbit.zoom), look.x, look.z);
        const r2 = Math.hypot(want.x, want.z), lim = R + 3;
        if (r2 > lim) { want.x *= lim / r2; want.z *= lim / r2; }
      } else { look = new T3.Vector3(0, 0, -0.6); want = rot(new T3.Vector3(0, dist * 0.68, dist * 0.74), 0, 0); }
      const k = cam.init ? 1 - Math.exp(-dt * 2.5) : 1; cam.init = true;
      cam.pos.lerp(want, k); cam.look.lerp(look, k);
      camera.position.copy(cam.pos);
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      GL3.tickShake(camera, dt);
      camera.lookAt(cam.look);
      stg.follow(camera);
      renderer.render(scene3, camera);
    }

    const pv = new T3.Vector3();
    return {
      draw, resize,
      toScreen(x, y, h = 0) { pv.copy(W(x, y, h)).project(camera); return [(pv.x + 1) / 2 * (stage.clientWidth || 1), (1 - pv.y) / 2 * (stage.clientHeight || 1)]; },
      pick(cx, cy) {
        const r = canvas.getBoundingClientRect();
        ray.setFromCamera({ x: ((cx - r.left) / r.width) * 2 - 1, y: -((cy - r.top) / r.height) * 2 + 1 }, camera);
        return ray.ray.intersectPlane(plane, hit) ? [hit.x, -hit.z] : null;
      },
      landed(pid, kind, h) {
        if (!h) return;
        const m = fishMesh(kind); scene3.add(m);
        flops.push({ m, pid, at: W(h.x, h.y, 0.15), t0: performance.now() });
        if (kind === 'char' || kind === 'pike') GL3.shake(camera, 0.08);
      },
      dispose() {
        stg.dispose();
        scene3.traverse((m) => { m.geometry?.dispose(); for (const mat of [].concat(m.material || [])) { mat.map?.dispose(); mat.dispose(); } });
        renderer.dispose(); canvas.remove();
      },
    };
  }

  // ---------- flat fallback: the pond from above
  function make2d(stage) {
    const canvas = document.createElement('canvas');
    stage.prepend(canvas);
    const g = canvas.getContext('2d');
    if (!g) { canvas.remove(); stage.prepend(Object.assign(document.createElement('p'), { className: 'hint', textContent: 'This browser cannot draw the pond.' })); return { draw() {}, resize() {}, dispose() {} }; }
    let w = 1, h = 1, k = 1, cx = 0, cy = 0, pops = [], catches = [];
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = stage.clientWidth || 1; h = stage.clientHeight || 1;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    const X = (x) => cx + x * k, Y = (y) => cy - y * k;
    function draw(now, sc) {
      k = Math.min(w, h - 70) / (2 * V.R + 2); cx = w / 2; cy = h / 2 + 24;
      g.fillStyle = '#eef3f9'; g.fillRect(0, 0, w, h);
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, V.R * k); gr.addColorStop(0, '#9cc4e4'); gr.addColorStop(1, '#d4e6f4');
      g.beginPath(); g.arc(cx, cy, V.R * k, 0, 7); g.fillStyle = gr; g.fill();
      if (V.deep && !sc.sq) { const dg = g.createRadialGradient(X(V.deep.x), Y(V.deep.y), 0, X(V.deep.x), Y(V.deep.y), V.deep.r * k); dg.addColorStop(0, '#0a2440aa'); dg.addColorStop(1, '#0a244000'); g.fillStyle = dg; g.beginPath(); g.arc(X(V.deep.x), Y(V.deep.y), V.deep.r * k, 0, 7); g.fill(); }
      if (V.current && !sc.sq && sc.t >= 0) { const [ux, uy] = curXY(V.current, sc.t), cg = g.createRadialGradient(X(ux), Y(uy), 0, X(ux), Y(uy), 3.4 * k); cg.addColorStop(0, '#ff9a4a55'); cg.addColorStop(1, '#ff9a4a00'); g.fillStyle = cg; g.beginPath(); g.arc(X(ux), Y(uy), 3.4 * k, 0, 7); g.fill(); }
      if (!sc.sq) { for (const q of sc.turns) pops.push({ x: q.x, y: q.y, t: now }); for (const q of sc.trail) { const u = (now - q.at) / 2600; g.fillStyle = `rgba(255,200,58,${0.7 * (1 - u)})`; g.beginPath(); g.arc(X(q.x), Y(q.y), (2 + 3 * (1 - u)), 0, 7); g.fill(); } }
      if (!sc.sq) for (const s of sc.schools) {
        if (s.s.deep) { if (Math.random() < 0.05) pops.push({ x: s.x + (Math.random() - 0.5), y: s.y + (Math.random() - 0.5), t: now }); continue; }
        for (let j = 0; j < s.s.n; j++) {
          const a = j * 2.4 + s.k + sc.t * 0.2, r = s.s.n > 1 ? 0.5 + (j % 3) * 0.45 : 0, size = s.s.kind === 'pike' ? 1.7 : s.s.kind === 'trout' ? 0.9 : s.s.kind === 'char' ? 1.1 : 0.6;
          g.save(); g.translate(X(s.x + Math.cos(a) * r), Y(s.y + Math.sin(a) * r)); g.rotate(-s.h); g.fillStyle = s.s.kind === 'char' ? '#ffc83acc' : s.s.kind === 'mystery' ? '#7a4ad8aa' : '#1a304855';
          g.beginPath(); g.ellipse(0, 0, size * k * 0.4, size * k * 0.15, 0, 0, 7); g.fill(); g.restore();
        }
      }
      pops = pops.filter((p) => now - p.t < 1200);
      for (const p of pops) { const u = (now - p.t) / 1200; g.beginPath(); g.arc(X(p.x), Y(p.y), 3 + u * 12, 0, 7); g.strokeStyle = `rgba(255,255,255,${1 - u})`; g.lineWidth = 1.5; g.stroke(); }
      // #1082: the squall's whiteout goes under the holes, lines and flags, so they stay readable
      if (sc.sq) { g.fillStyle = '#ffffffb0'; g.fillRect(0, 0, w, h); }
      // sonar pings (where to drill) and your line's reach
      sc.pings.forEach((p, i) => {
        const u = ((now + i * 600) % 1400) / 1400, sz = i === 0 ? 1 : 0.75;
        g.strokeStyle = '#11c8e8'; g.lineWidth = 3; g.beginPath(); g.arc(X(p.x), Y(p.y), 0.68 * k * sz, 0, 7); g.stroke();
        g.strokeStyle = `rgba(17,200,232,${0.7 * (1 - u)})`; g.lineWidth = 2; g.beginPath(); g.arc(X(p.x), Y(p.y), 0.7 * k * sz * (1 + u * 2.6), 0, 7); g.stroke();
        g.fillStyle = '#11c8e8'; g.beginPath(); g.arc(X(p.x), Y(p.y), 0.16 * k, 0, 7); g.fill();
      });
      const myLn = V.me ? V.anglers[V.me]?.line : null, rh = myLn && myLn.st !== 'idle' ? V.holes[myLn.h] : null;
      if (rh) {
        const sg = V.geo.sigma ?? 2.3, hot = sc.nib < 450 || myLn.st === 'bite';
        g.beginPath(); g.arc(X(rh.x), Y(rh.y), sg * k, 0, 7); g.fillStyle = '#ffe14a18'; g.fill();
        g.setLineDash([6, 5]); g.lineWidth = hot ? 3 : 2; g.strokeStyle = myLn.st === 'bite' ? '#ff5a3c' : hot ? '#ffd000' : '#e0b800'; g.stroke(); g.setLineDash([]);
      }
      // anglers on the shore side of the hole they fish, with their line to it
      for (const pid of V.seats) {
        const a = V.anglers[pid], ho = a && !a.out && a.line?.st !== 'idle' ? V.holes[a.line?.h ?? -1] : null; if (!ho) continue;
        const [ax, ay] = seatSpot(ho), mine = pid === V.me;
        g.lineCap = 'round';
        g.strokeStyle = '#0c1c2c'; g.lineWidth = mine ? 6 : 4; g.beginPath(); g.moveTo(X(ax), Y(ay)); g.lineTo(X(ho.x), Y(ho.y)); g.stroke();
        g.strokeStyle = mine ? lineColor(sc.fight) : colorOf(pid); g.lineWidth = mine ? 3 : 2; g.stroke();
        g.beginPath(); g.arc(X(ax), Y(ay), 0.28 * k, 0, 7); g.fillStyle = colorOf(pid); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
      }
      V.holes.forEach((ho, i) => {
        if (ho.frozen) { g.beginPath(); g.arc(X(ho.x), Y(ho.y), 0.45 * k, 0, 7); g.fillStyle = '#dcecf6'; g.fill(); g.strokeStyle = '#b8cfe0'; g.lineWidth = 1.5; g.stroke(); return; }
        const col = colorOf(V.seats[ho.o]), drilling = ho.at > sc.t;
        g.beginPath(); g.arc(X(ho.x), Y(ho.y), 0.5 * k, 0, 7); g.fillStyle = drilling ? '#ffffff' : '#0a1a2a'; g.fill(); g.lineWidth = 3; g.strokeStyle = col; g.stroke();
        if (drilling) { const u = clamp(1 - (ho.at - sc.t) / V.geo.drill, 0, 1); g.beginPath(); g.arc(X(ho.x), Y(ho.y), 0.7 * k, -Math.PI / 2, -Math.PI / 2 + u * 7); g.stroke(); }
        for (const pid of V.seats) {
          const a = V.anglers[pid]; if (a?.line?.h !== i || a.line.st === 'idle') continue;
          g.font = `${Math.max(12, k)}px system-ui`; g.textAlign = 'center';
          if (a.line.st === 'wait' || a.line.st === 'retie') { g.fillStyle = BOBBERS[a.bobber || 'red']?.[0] || '#ff3a3a'; g.beginPath(); g.arc(X(ho.x), Y(ho.y) - 0.7 * k, Math.max(4, 0.18 * k), 0, 7); g.fill(); }
          else g.fillText(a.line.st === 'bite' ? '🚩' : '🎣', X(ho.x), Y(ho.y) - 0.7 * k);
        }
      });
      // #1084: landed fish pop up out of their hole and arc to the angler; a fight shows a tension ring
      catches = catches.filter((c) => now - c.t < 1600);
      for (const c of catches) {
        const u = (now - c.t) / 1600, [ax, ay] = seatSpot(c.h), px = c.h.x + (ax - c.h.x) * Math.max(0, (u - 0.5) * 2), py = c.h.y + (ay - c.h.y) * Math.max(0, (u - 0.5) * 2);
        g.font = `${Math.round(k * (1.1 - 0.4 * u))}px system-ui`; g.textAlign = 'center'; g.globalAlpha = 1 - Math.max(0, u - 0.8) * 5;
        g.fillText(V.fish[c.kind].icon, X(px), Y(py) - Math.sin(Math.min(1, u * 2) * Math.PI) * k * 1.2 - Math.abs(Math.sin(u * 18)) * k * 0.2);
        g.globalAlpha = 1;
      }
      for (const pid of V.seats) {
        const a = V.anglers[pid], ho = a?.line?.st === 'fight' ? V.holes[a.line.h] : null; if (!ho) continue;
        const tau = pid === V.me && sc.fight ? sc.fight.tau : 0.4 + 0.2 * Math.sin(now / 150), r = (0.8 + 0.15 * Math.sin(now / (tau > 0.7 ? 60 : 160))) * k;
        g.beginPath(); g.arc(X(ho.x), Y(ho.y), r, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(0.05, tau)); g.lineWidth = 4; g.strokeStyle = lineColor({ tau }); g.stroke();
      }
    }
    return {
      draw, resize,
      pick(px, py) { const r = canvas.getBoundingClientRect(); return [(px - r.left - cx) / k, -(py - r.top - cy) / k]; },
      toScreen: (x, y) => [X(x), Y(y)],
      landed(pid, kind, ho) { if (ho) catches.push({ pid, kind, h: ho, t: performance.now() }); },
      dispose() { canvas.remove(); },
    };
  }

  const turnText = (s) => (s.phase === 'playing' && s.pond ? (s.pond.overtimeEnd != null ? '🎣 Last fish on the line' : '🎣 Everyone fishing') : null);
  const myMove = (s) => s.phase === 'playing' && !!s.pond?.me && ['bite', 'fight'].includes(s.pond.anglers[s.pond.me]?.line?.st);
  // the pond shows its own clock: the room's deadline here is only the next bite or lunge
  const ownTimer = () => true;
  return { mount, unmount, render, turnText, myMove, ownTimer, focus: true };
})();
