// Lawn Croquet 3D: modular client controller, explicit gameplay state machine,
// procedural Web Audio soundscape, multi-device input (mouse/keyboard/touch/gamepad),
// overhead minimap, HUD, and 2D flat fallback.
UI.croquet = (() => {
  const BALL_R = 0.046;
  const CAM_MODES = ['shot', 'overview', 'tactical', 'follow', 'free'];
  const CAM_LABELS = { shot: 'Shot', overview: 'Overview', tactical: 'Tactical', follow: 'Follow', free: 'Free' };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Charge meter → mallet power. The meter sweeps evenly; power rises slowly at first so
  // delicate approach and hoop-running taps (10–25%) get most of the meter's travel.
  const meterToPower = (m) => 0.05 + 0.95 * Math.pow(Math.max(0, Math.min(1, m)), 1.6);

  // Flat-lawn roll distance (m) for a mallet power, from the server's measured physics tables
  function rollDistance(pw, spin) {
    const tabs = v?.rollTables;
    if (!tabs) return null;
    const key = spin > 0.1 ? '0.6' : spin < -0.1 ? '-0.6' : '0.0';
    const tab = tabs[key] || tabs['0.0'];
    if (!tab || !tab.length) return null;
    if (pw <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) {
      if (pw <= tab[i][0]) {
        const [p0, d0] = tab[i - 1], [p1, d1] = tab[i];
        return d0 + ((d1 - d0) * (pw - p0)) / Math.max(1e-6, p1 - p0);
      }
    }
    return tab[tab.length - 1][1];
  }

  // ---------- Procedural Web Audio (AudioManager) ----------
  const AudioMgr = (() => {
    let ac = null;
    let ambGain = null, ambStarted = false, birdTimer = 0;

    function isMuted() {
      try { return !!(window.sfxMuted?.() || localStorage.getItem('gn.mute') === '1'); } catch { return false; }
    }

    function ensureCtx() {
      if (isMuted()) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) ac = new AC();
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    }

    function playMalletHit(power) {
      const a = ensureCtx();
      if (!a) return;
      const now = a.currentTime;
      const vol = 0.14 + 0.34 * Math.min(1, Math.max(0.08, power));

      // Warm hardwood thock
      const osc = a.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195 + power * 65, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.065);
      const og = a.createGain();
      og.gain.setValueAtTime(vol, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(og); og.connect(a.destination);
      osc.start(now); osc.stop(now + 0.08);

      // Crisp woody click transient
      const len = Math.floor(a.sampleRate * 0.025);
      const buf = a.createBuffer(1, len, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      const src = a.createBufferSource();
      src.buffer = buf;
      const bp = a.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 980; bp.Q.value = 2.0;
      const ng = a.createGain();
      ng.gain.setValueAtTime(vol * 0.85, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      src.connect(bp); bp.connect(ng); ng.connect(a.destination);
      src.start(now);
    }

    function playBallClack(speed) {
      const a = ensureCtx();
      if (!a) return;
      const now = a.currentTime;
      const intensity = Math.min(1, Math.max(0.08, speed / 5.5));
      const vol = 0.08 + 0.36 * intensity;

      // Solid phenolic/hardwood clack
      const osc = a.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1550 + intensity * 450, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.024);
      const g = a.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(g); g.connect(a.destination);
      osc.start(now); osc.stop(now + 0.032);
    }

    function playWicketClink(speed) {
      const a = ensureCtx();
      if (!a) return;
      const now = a.currentTime;
      const intensity = Math.min(1, Math.max(0.08, speed / 5.0));
      const vol = 0.05 + 0.22 * intensity;
      // Metallic steel hoop ring (two inharmonic partials)
      [1840, 2910].forEach((freq, idx) => {
        const osc = a.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        const g = a.createGain();
        g.gain.setValueAtTime(vol * (idx === 0 ? 1 : 0.55), now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + (idx === 0 ? 0.22 : 0.14));
        osc.connect(g); g.connect(a.destination);
        osc.start(now); osc.stop(now + 0.24);
      });
    }

    function playStakeKnock(speed) {
      const a = ensureCtx();
      if (!a) return;
      const now = a.currentTime;
      const intensity = Math.min(1, Math.max(0.1, speed / 4.5));
      const vol = 0.10 + 0.28 * intensity;
      const osc = a.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.055);
      const g = a.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(g); g.connect(a.destination);
      osc.start(now); osc.stop(now + 0.07);
    }

    function startAmbience() {
      if (ambStarted || isMuted()) return;
      const a = ensureCtx();
      if (!a) return;
      ambStarted = true;
      // Gentle filtered breeze
      const len = a.sampleRate * 3;
      const buf = a.createBuffer(1, len, a.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03;
        d[i] = last * 3.5;
      }
      const src = a.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 340;
      ambGain = a.createGain();
      ambGain.gain.value = 0.018;
      src.connect(lp); lp.connect(ambGain); ambGain.connect(a.destination);
      src.start();
      ambGain._src = src;

      // Occasional subtle distant bird chirp
      const chirp = () => {
        if (!ambStarted) return;
        if (!isMuted() && ac && ac.state === 'running') {
          const now = ac.currentTime;
          const osc = ac.createOscillator();
          osc.type = 'sine';
          const base = 2600 + Math.random() * 900;
          osc.frequency.setValueAtTime(base, now);
          osc.frequency.exponentialRampToValueAtTime(base * 1.24, now + 0.06);
          osc.frequency.exponentialRampToValueAtTime(base * 0.94, now + 0.14);
          const g = ac.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.012, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
          osc.connect(g); g.connect(ac.destination);
          osc.start(now); osc.stop(now + 0.18);
        }
        birdTimer = setTimeout(chirp, 5500 + Math.random() * 9000);
      };
      birdTimer = setTimeout(chirp, 3500);
    }

    function playPoisonActivate() {
      const a = ensureCtx();
      if (!a) return;
      const now = a.currentTime;
      // Low resonant swell + crystalline emerald fifth
      const low = a.createOscillator();
      low.type = 'sawtooth';
      low.frequency.setValueAtTime(110, now);
      low.frequency.exponentialRampToValueAtTime(146.8, now + 0.36);
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 420;
      const lg = a.createGain();
      lg.gain.setValueAtTime(0.001, now);
      lg.gain.linearRampToValueAtTime(0.14, now + 0.08);
      lg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      low.connect(lp); lp.connect(lg); lg.connect(a.destination);
      low.start(now); low.stop(now + 0.58);

      [587.3, 880, 1174.6].forEach((freq, i) => {
        const osc = a.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        const g = a.createGain();
        g.gain.setValueAtTime(0.001, now + i * 0.055);
        g.gain.linearRampToValueAtTime(0.11 - i * 0.02, now + i * 0.055 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.055 + 0.42);
        osc.connect(g); g.connect(a.destination);
        osc.start(now + i * 0.055); osc.stop(now + i * 0.055 + 0.45);
      });
    }

    function playElimination() {
      const a = ensureCtx();
      if (!a) return;
      const now = a.currentTime;
      // Restrained low wood thud + fading descending tone
      const osc = a.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.24);
      const g = a.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g); g.connect(a.destination);
      osc.start(now); osc.stop(now + 0.30);

      const hi = a.createOscillator();
      hi.type = 'sine';
      hi.frequency.setValueAtTime(520, now + 0.03);
      hi.frequency.exponentialRampToValueAtTime(260, now + 0.34);
      const hg = a.createGain();
      hg.gain.setValueAtTime(0.09, now + 0.03);
      hg.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
      hi.connect(hg); hg.connect(a.destination);
      hi.start(now + 0.03); hi.stop(now + 0.40);
    }

    function stopAmbience() {
      ambStarted = false;
      clearTimeout(birdTimer);
      if (ambGain?._src) {
        try { ambGain._src.stop(); } catch {}
      }
      ambGain = null;
    }

    return {
      playMalletHit, playBallClack, playWicketClink, playStakeKnock,
      playPoisonActivate, playElimination, startAmbience, stopAmbience,
    };
  })();

  // ---------- Controller State ----------
  let S = null, ctx = null, v = null;
  let rootEl = null, stageEl = null, miniCanvas = null, flatCanvas = null;
  let view3d = null, threeState = 'loading'; // loading | ok | no
  let flatXform = null; // last 2D fallback court transform, for tap-to-place
  let raf = 0, lastTs = 0, lastRenderTs = 0, ro = null;

  // Explicit client gameplay state machine
  // WAITING | INSPECTING | AIMING | CHARGING | EXECUTING | SIMULATING | CROQUET_PLACE | FINISHED
  let gState = 'WAITING';

  let aimAngle = -Math.PI / 2;
  let power = 0.0;        // mallet power sent with the shot
  let meter = 0.0;        // charge-meter fill 0..1 (power = meterToPower(meter))
  let lastPower = 0.25;   // preview power for the aim line between shots
  let chargeStartAt = 0;
  let fineAim = false;
  let spinY = 0.0; // -0.6 (stop) | 0 (center) | +0.6 (follow)
  let croquetOffset = 0.0;   // player's turn of the placement around the roqueted ball (rad)
  let practicePlaceMode = false;
  let minimapOpen = true;
  let userCam = 'shot';
  let swingPhase = 'idle'; // idle | charge | strike
  let swingT = 0;

  // Authoritative shot playback queue (guarantees every shot is watched to rest before switching turns)
  let seenSeq = 0;
  let shotQueue = [];
  let playback = null; // { shot, t, evIdx, duration }
  let liveBalls = new Map(); // id -> { x, z, vx, vz, visible }

  // Input tracking
  let dragging = false, dragX = 0, dragY = 0;
  const activeTouches = new Map();
  let pinchDist = 0;
  const keys = new Set();
  let padCharge = false;
  let lastTurnKey = '';
  let lastTurnBallSeen = -1;
  let turnBannerTimer = 0;
  let victoryDismissed = false;
  let onViewportResize = null;

  const $ = (id) => document.getElementById(id);

  function showTurnBanner(ball) {
    const el = $('cqTurnBanner');
    if (!el || !ball) return;
    clearTimeout(turnBannerTimer);
    const cue = ball.poison
      ? '☠️ Poison — Hunt Opponents'
      : (v?.nextTarget ? `Target: ${v.nextTarget.name}` : 'Your Turn');
    el.innerHTML = `<span class="cq-swatch" style="background:${ball.hex}"></span>`
      + `<strong>${esc(ball.label)}'s Turn</strong><span class="cq-tb-sep">•</span><span>${esc(cue)}</span>`;
    el.classList.toggle('poison', !!ball.poison);
    el.classList.add('show');
    turnBannerTimer = setTimeout(() => el.classList.remove('show'), 1850);
  }

  function targetXZ(t) {
    if (!t || !v?.course) return null;
    const list = t.kind === 'wicket' ? v.course.wickets : v.course.stakes;
    const o = list.find((k) => k.id === t.id);
    return o ? { x: o.x, z: o.z } : null;
  }

  // Default croquet placement: striker sits behind the roqueted ball, lined up so a straight
  // croquet shot drives it toward the striker's next hoop. The slider/drag turn it from there.
  function croquetBaseAngle(target) {
    const tp = targetXZ(v?.nextTarget);
    if (!target || !tp) return Math.PI / 2;
    return Math.atan2(target.z - tp.z, target.x - tp.x);
  }
  function croquetAngleNow(target) {
    return croquetBaseAngle(target) + croquetOffset;
  }
  function croquetSpot(target) {
    const a = croquetAngleNow(target);
    const d = 2 * BALL_R + 0.001;
    const hw = v.course.width / 2 - BALL_R, hl = v.course.length / 2 - BALL_R;
    return {
      x: Math.max(-hw, Math.min(hw, target.x + Math.cos(a) * d)),
      z: Math.max(-hl, Math.min(hl, target.z + Math.sin(a) * d)),
      angle: a,
    };
  }
  function setCroquetOffset(off) {
    croquetOffset = Math.atan2(Math.sin(off), Math.cos(off));
    const sl = $('cqCroquetSlider');
    if (sl) sl.value = String(Math.round((croquetOffset * 180) / Math.PI));
  }

  function autoAimAtTarget() {
    if (!v?.balls || playback) return;

    const cur = v.balls[v.turnBall];
    if (!cur) return;
    // Give the same predictable heading on every reset, leaving the last
    // few degrees to the player. Practice keeps exact target alignment.
    const orient = (target) => {
      const angle = Math.atan2(target.z - cur.z, target.x - cur.x);
      const step = Math.PI / 18;
      aimAngle = v.mode === 'practice' ? angle : Math.round(angle / step) * step;
    };
    // Croquet shot: the stroke must drive into the ball it was set against
    if (v.croquetPending && v.roquetedId != null) {
      const rb = v.balls[v.roquetedId];
      if (rb) {
        aimAngle = Math.atan2(rb.z - cur.z, rb.x - cur.x);
        return;
      }
    }
    if (cur.poison) {
      // Face the nearest surviving opponent.
      let best = null, bestD = Infinity;
      for (const ob of v.balls) {
        if (ob.id === cur.id || ob.eliminated || ob.staked || ob.inPlay === false) continue;
        if (v.teams && ob.side === cur.side) continue;
        const d = Math.hypot(ob.x - cur.x, ob.z - cur.z);
        if (d < bestD) { bestD = d; best = ob; }
      }
      if (best) orient(best);
      return;
    }
    const target = targetXZ(v.nextTarget);
    if (target) orient(target);
  }

  function syncLiveBallsFromServer(shot) {
    // The view includes results that have not happened on screen yet.
    // Frame zero contains exactly the balls on the lawn before impact.
    const frame = shot?.frames?.[0]?.b;
    for (const b of v.balls) {
      const row = frame?.find((r) => r[0] === b.id);
      const vis = b.inPlay !== false && !b.staked && !b.eliminated;
      const wasPoison = shot?.poisonBalls?.includes(b.id)
        ?? (b.poison && !shot?.poisonEvents?.some((e) => e.ball === b.id && e.kind === 'poison_activate'));
      liveBalls.set(b.id, {
        id: b.id, x: row?.[1] ?? b.x, z: row?.[2] ?? b.z, vx: 0, vz: 0,
        visible: frame ? !!row : vis, hex: b.hex, poison: !!wasPoison,
      });
    }
    syncScene();
  }

  function syncScene() {
    if (!view3d) return;
    view3d.ensureBalls(liveBalls.values());
    for (const b of liveBalls.values()) view3d.setBallPos(b.id, b.x, b.z);
  }

  // ---------- Shot Playback Interpolation (Synchronized Mallet Impact + Poison Events) ----------
  const IMPACT_DELAY = 0.105; // seconds from downswing start to mallet-ball contact
  function watchDuration(shot) {
    const roll = Math.max(0.32, shot.duration || 0.4);
    return Math.max(roll + 0.30, ...(shot.poisonEvents || []).map((ev) => ev.t + 0.65));
  }

  function startPlayback(shot) {
    syncLiveBallsFromServer(shot);
    $('cqTurnBanner')?.classList.remove('show');
    // Where the striker stood when the mallet met it (the mallet swing is drawn there)
    const row0 = (shot.frames?.[0]?.b || []).find((r) => r[0] === shot.striker);
    playback = {
      shot,
      origin: row0 ? { ...liveBalls.get(shot.striker) } : null,
      t: 0,
      startAt: performance.now(),
      impactPlayed: false,
      evIdx: 0,
      pEvIdx: 0,
      sEvIdx: 0,
      duration: watchDuration(shot),
    };
    gState = 'SIMULATING';
    swingPhase = 'strike';
    swingT = 0;
    if (view3d && (userCam === 'shot' || userCam === 'follow')) {
      view3d.setCameraMode('follow');
    }
    updateHud();
  }

  function stepPlayback(dt) {
    if (!playback) return;
    // Wall-clock elapsed time keeps shot roll speed true-to-life even on low-FPS devices
    const now = performance.now();
    const rawElapsed = Math.max(0, (now - playback.startAt) / 1000);

    // Synchronize mallet downswing -> exact impact sound & ball launch -> follow-through
    if (swingPhase === 'strike') {
      if (rawElapsed < IMPACT_DELAY) {
        swingT = (rawElapsed / IMPACT_DELAY) * 0.45;
      } else {
        swingT = Math.min(1.0, 0.45 + ((rawElapsed - IMPACT_DELAY) / 0.14) * 0.55);
        if (swingT >= 1.0) swingPhase = 'idle';
      }
    }

    if (rawElapsed < IMPACT_DELAY) {
      return;
    }
    if (!playback.impactPlayed) {
      playback.impactPlayed = true;
      AudioMgr.playMalletHit(playback.shot.power || 0.5);
    }

    playback.t = rawElapsed - IMPACT_DELAY;
    const frames = playback.shot.frames || [];
    const evs = playback.shot.events || [];
    const pEvs = playback.shot.poisonEvents || [];

    // Trigger collision audio scaled by exact impact velocity
    while (playback.evIdx < evs.length && evs[playback.evIdx].t <= playback.t) {
      const ev = evs[playback.evIdx++];
      if (ev.kind === 'ball') AudioMgr.playBallClack(ev.speed);
      else if (ev.kind === 'wicket') AudioMgr.playWicketClink(ev.speed);
      else if (ev.kind === 'stake') AudioMgr.playStakeKnock(ev.speed);
    }

    // Golden halo the moment a wicket is cleared or a stake scored
    const sEvs = playback.shot.scoreEvents || [];
    while (playback.sEvIdx < sEvs.length && sEvs[playback.sEvIdx].t <= playback.t) {
      const sev = sEvs[playback.sEvIdx++];
      view3d?.triggerWicketPulse?.(sev.x, sev.z);
    }

    // Trigger Poison activation & elimination audio/animations at exact event timestamps
    while (playback.pEvIdx < pEvs.length && pEvs[playback.pEvIdx].t <= playback.t) {
      const pev = pEvs[playback.pEvIdx++];
      if (pev.kind === 'poison_activate') {
        AudioMgr.playPoisonActivate();
        view3d?.triggerPoisonActivate?.(pev.x, pev.z);
        const lb = liveBalls.get(pev.ball);
        if (lb) lb.poison = true;
      } else if (pev.kind === 'eliminate') {
        AudioMgr.playElimination();
        view3d?.triggerElimination?.(pev.ball, pev.x, pev.z);
        const lb = liveBalls.get(pev.ball);
        if (lb) Object.assign(lb, { visible: false, x: pev.x, z: pev.z, vx: 0, vz: 0 });
      }
      view3d?.ensureBalls(liveBalls.values());
      updateHud();
    }

    if (frames.length >= 2) {
      // Find bracketing keyframes for smooth 60 FPS interpolation
      let i = 0;
      while (i < frames.length - 2 && frames[i + 1].t < playback.t) i++;
      const f0 = frames[i];
      const f1 = frames[i + 1];
      const span = Math.max(1e-4, f1.t - f0.t);
      const u = Math.max(0, Math.min(1, (playback.t - f0.t) / span));
      const map1 = new Map(f1.b.map((row) => [row[0], row]));
      for (const row0 of f0.b) {
        const id = row0[0];
        const row1 = map1.get(id) || row0;
        const x = row0[1] + (row1[1] - row0[1]) * u;
        const z = row0[2] + (row1[2] - row0[2]) * u;
        const vx = row0[3] + (row1[3] - row0[3]) * u;
        const vz = row0[4] + (row1[4] - row0[4]) * u;
        const lb = liveBalls.get(id);
        if (!lb?.visible) continue;
        lb.x = x; lb.z = z; lb.vx = vx; lb.vz = vz;
        view3d?.setBallPos(id, x, z, vx, vz, dt);
      }
    }

    if (playback.t >= playback.duration) {
      playback = null;
      swingPhase = 'idle';
      if (shotQueue.length > 0) {
        startPlayback(shotQueue.shift());
        return;
      }
      syncLiveBallsFromServer();
      autoAimAtTarget();
      if (view3d && userCam !== 'follow') {
        view3d.setCameraMode(userCam);
      }
      if (v && v.phase !== 'finished' && v.turnBall !== lastTurnBallSeen) {
        lastTurnBallSeen = v.turnBall;
        showTurnBanner(v.balls[v.turnBall]);
      }
      refreshStateMachine();
      updateHud();
      if (!ctx?.readOnly) ctx?.rerender?.();
    }
  }

  function refreshStateMachine() {
    if (!v) return;
    if (playback) {
      gState = 'SIMULATING';
      return;
    }
    if (v.phase === 'finished') {
      gState = 'FINISHED';
      return;
    }
    if (!v.canAct) {
      gState = 'WAITING';
      return;
    }
    if (v.phase === 'croquet_place') {
      gState = 'CROQUET_PLACE';
      return;
    }
    if (gState !== 'CHARGING' && gState !== 'EXECUTING') {
      gState = userCam === 'free' ? 'INSPECTING' : 'AIMING';
    }
  }

  // ---------- Shot Execution ----------
  function computeChargeMeter(nowMs) {
    // Frame-rate-independent triangle wave: empty -> full -> empty over a 2.6 s cycle
    const elapsed = Math.max(0, (nowMs - chargeStartAt) / 1000);
    const halfPeriod = 1.3;
    const phase = (elapsed / halfPeriod) % 2;
    return phase <= 1 ? phase : (2 - phase);
  }
  function computeChargePower(nowMs) {
    return meterToPower(computeChargeMeter(nowMs));
  }
  function paintPowerMeter() {
    const fill = $('cqPowerFill');
    const pct = $('cqPowerPct');
    if (fill) fill.style.width = `${Math.round(meter * 100)}%`;
    if (pct) {
      const d = rollDistance(power, spinY);
      pct.textContent = d != null ? `${Math.round(power * 100)}% · ≈${d < 10 ? d.toFixed(1) : Math.round(d)} m` : `${Math.round(power * 100)}%`;
    }
  }

  function beginCharge() {
    if (!v?.canAct || playback || v.phase !== 'aiming') return;
    AudioMgr.startAmbience();
    gState = 'CHARGING';
    swingPhase = 'charge';
    chargeStartAt = performance.now();
    meter = 0;
    power = meterToPower(0);
    paintPowerMeter();
    updateHud();
  }

  function placeCroquet() {
    const rb = v?.roquetedId != null ? v.balls[v.roquetedId] : null;
    if (!rb) return;
    sendAction('croquet_place', { angle: croquetAngleNow(rb) });
  }

  function sendAction(type, extra = {}) {
    if (ctx?.act) return ctx.act(type, extra);
    if (ctx?.send) return ctx.send({ type, kind: type, ...extra });
  }

  function releaseCharge() {
    if (gState !== 'CHARGING') return;
    meter = computeChargeMeter(performance.now());
    power = meterToPower(meter);
    const pwr = Math.max(0.05, Math.min(1.0, power));
    lastPower = pwr;
    paintPowerMeter();
    gState = 'EXECUTING';
    swingPhase = 'strike';
    swingT = 0;
    sendAction('shoot', {
      angle: aimAngle,
      power: pwr,
      spinY,
      spinX: 0.0,
    });
    updateHud();
  }

  function setCam(mode) {
    userCam = mode;
    view3d?.setCameraMode(mode);
    refreshStateMachine();
    updateHud();
  }

  // ---------- Compact Overhead Minimap & 2D Fallback ----------
  function drawCourt2D(canvasEl, isMinimap) {
    if (!canvasEl || !v?.course) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvasEl.clientWidth || (isMinimap ? 104 : 520);
    const ch = canvasEl.clientHeight || (isMinimap ? 184 : 420);
    if (canvasEl.width !== Math.round(cw * dpr) || canvasEl.height !== Math.round(ch * dpr)) {
      canvasEl.width = Math.round(cw * dpr);
      canvasEl.height = Math.round(ch * dpr);
    }
    const g = canvasEl.getContext('2d');
    g.save();
    g.scale(dpr, dpr);
    g.clearRect(0, 0, cw, ch);

    const c = v.course;
    const pad = isMinimap ? 6 : 22;
    const scale = Math.min((cw - pad * 2) / c.width, (ch - pad * 2) / c.length);
    const ox = cw * 0.5, oy = ch * 0.5;
    const toX = (x) => ox + x * scale;
    const toY = (z) => oy + z * scale;
    if (!isMinimap) flatXform = { canvas: canvasEl, ox, oy, scale };

    // Lawn background & subtle stripes
    const lw = c.width * scale, lh = c.length * scale;
    g.fillStyle = '#3d6931';
    g.fillRect(ox - lw * 0.5, oy - lh * 0.5, lw, lh);
    const nStripes = 8;
    for (let i = 0; i < nStripes; i += 2) {
      g.fillStyle = 'rgba(255,255,255,0.04)';
      g.fillRect(ox - lw * 0.5 + (i * lw) / nStripes, oy - lh * 0.5, lw / nStripes, lh);
    }
    g.strokeStyle = 'rgba(240,244,232,0.65)';
    g.lineWidth = isMinimap ? 1 : 2;
    g.strokeRect(ox - lw * 0.5, oy - lh * 0.5, lw, lh);

    // Wickets
    const target = playback ? playback.shot.target : v.nextTarget;
    for (const w of c.wickets) {
      const wx = toX(w.x), wy = toY(w.z);
      const isNext = target?.kind === 'wicket' && target.id === w.id;
      const half = Math.max(isMinimap ? 4 : 7, 0.35 * scale);
      const tx = -w.nz, tz = w.nx;
      g.save();
      g.shadowColor = 'rgba(6,22,10,.75)';
      g.shadowOffsetX = -1.5 * dpr;
      g.shadowOffsetY = 2 * dpr;
      g.strokeStyle = isNext ? '#f7d56b' : '#f1f3ee';
      g.lineWidth = isNext ? (isMinimap ? 2.4 : 3.5) : (isMinimap ? 1.5 : 2.2);
      g.beginPath();
      g.moveTo(wx - tx * half, wy - tz * half);
      g.lineTo(wx + tx * half, wy + tz * half);
      g.stroke();
      g.restore();

      if (isNext && target.dir) {
        const dx = target.dir[0], dz = target.dir[1];
        g.strokeStyle = '#f7d56b';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(wx - dx * 5, wy - dz * 5);
        g.lineTo(wx + dx * 7, wy + dz * 7);
        g.stroke();
      }
    }

    // Stakes
    for (const st of c.stakes) {
      const sx = toX(st.x), sy = toY(st.z);
      const isNext = target?.kind === 'stake' && target.id === st.id;
      g.fillStyle = isNext ? '#f7d56b' : '#ede6d4';
      g.beginPath();
      g.arc(sx, sy, isMinimap ? 2.8 : 5, 0, Math.PI * 2);
      g.fill();
    }

    // Aim ray
    const active = liveBalls.get(v.turnBall);
    if (active && active.visible && (gState === 'AIMING' || gState === 'CHARGING' || gState === 'INSPECTING')) {
      const ax = toX(active.x), ay = toY(active.z);
      const pw = gState === 'CHARGING' ? power : lastPower;
      const len = Math.min(Math.max(c.width, c.length), rollDistance(pw, spinY) ?? (2.5 + pw * 4.5)) * scale;
      g.strokeStyle = 'rgba(255,255,255,0.65)';
      g.lineWidth = 1.3;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(ax + Math.cos(aimAngle) * len, ay + Math.sin(aimAngle) * len);
      g.stroke();
      g.setLineDash([]);
    }

    // Croquet placement preview: where your ball will be set, and the line it drives along
    if (!playback && v.canAct && v.phase === 'croquet_place' && v.roquetedId != null) {
      const rb = liveBalls.get(v.roquetedId);
      if (rb) {
        const spot = croquetSpot(rb);
        const rad = Math.max(isMinimap ? 3.5 : 6, BALL_R * scale * 2.2);
        const dx = rb.x - spot.x, dz = rb.z - spot.z;
        const dn = Math.hypot(dx, dz) || 1;
        g.strokeStyle = 'rgba(108,232,178,0.85)';
        g.lineWidth = 1.4;
        g.setLineDash([4, 3]);
        g.beginPath();
        g.moveTo(toX(rb.x), toY(rb.z));
        g.lineTo(toX(rb.x + (dx / dn) * 2.5), toY(rb.z + (dz / dn) * 2.5));
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath();
        g.arc(toX(spot.x), toY(spot.z), rad, 0, Math.PI * 2);
        g.fill();
      }
    }

    // Balls
    for (const b of v.balls) {
      const lb = liveBalls.get(b.id);
      if (!lb || !lb.visible) continue;
      const bx = toX(lb.x), by = toY(lb.z);
      const rad = Math.max(isMinimap ? 3.5 : 6, BALL_R * scale * 2.2);
      if (lb.poison) {
        g.strokeStyle = '#39e86c';
        g.lineWidth = 2.0;
        g.beginPath();
        g.arc(bx, by, rad + 3.2, 0, Math.PI * 2);
        g.stroke();
      } else if (b.id === (playback?.shot.striker ?? v.turnBall)) {
        g.strokeStyle = '#f7d56b';
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(bx, by, rad + 2.5, 0, Math.PI * 2);
        g.stroke();
      }
      g.fillStyle = b.hex;
      g.beginPath();
      g.arc(bx, by, rad, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.8)';
      g.lineWidth = 1;
      g.stroke();
    }
    g.restore();
  }

  // ---------- Main Loop (Fixed-delta smoothing, Charge oscillation, Keyboard & Gamepad) ----------
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const timeSec = ts / 1000;

    // Keyboard continuous aiming
    if (v?.canAct && !playback && v.phase === 'aiming') {
      const fine = fineAim || keys.has('ShiftLeft') || keys.has('ShiftRight');
      const rate = fine ? 0.24 : 1.35;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) aimAngle -= rate * dt;
      if (keys.has('ArrowRight') || keys.has('KeyD')) aimAngle += rate * dt;
    }

    // Gamepad polling (standard mapping)
    try {
      const pads = navigator.getGamepads?.() || [];
      const pad = pads[0];
      if (pad && v?.canAct && !playback && v.phase === 'aiming') {
        const lx = Math.abs(pad.axes[0]) > 0.14 ? pad.axes[0] : 0;
        if (lx) aimAngle += lx * (fineAim ? 0.32 : 1.45) * dt;
        const trig = (pad.buttons[7]?.value || 0) > 0.35 || !!pad.buttons[0]?.pressed;
        if (trig && !padCharge) { padCharge = true; beginCharge(); }
        else if (!trig && padCharge) { padCharge = false; releaseCharge(); }
      }
    } catch {}

    // Frame-rate-independent power meter oscillation (0.08 -> 1.0 -> 0.08)
    if (gState === 'CHARGING') {
      meter = computeChargeMeter(performance.now());
      power = meterToPower(meter);
      paintPowerMeter();
    }

    if (playback) {
      stepPlayback(dt);
    }

    // On Low graphics / software WebGL, throttle idle frames (~15 fps) so UI stays snappy & battery-friendly
    const activeAnim = !!(playback || gState === 'CHARGING' || dragging || swingPhase !== 'idle' || keys.size > 0);
    const lowIdle = window.gfxLevel?.() === 'low' && !activeAnim;
    const shouldDraw = !lowIdle || (ts - lastRenderTs >= 110);

    // Render 3D scene or 2D fallback
    if (shouldDraw && view3d && v) {
      lastRenderTs = ts;
      // While a shot plays back, the mallet and shot camera belong to the striker, at the spot
      // it was struck from, along the shot's real line — not the next player's ball and aim.
      const activeBall = playback ? (playback.origin || liveBalls.get(playback.shot.striker)) : liveBalls.get(v.turnBall);
      const followBall = playback ? liveBalls.get(playback.shot.striker) : activeBall;
      const croquetTarget = !playback && v.phase === 'croquet_place' && v.roquetedId != null
        ? liveBalls.get(v.roquetedId) : null;
      const shotAngle = playback ? (playback.shot.angle ?? aimAngle) : aimAngle;
      const shotPower = playback ? (playback.shot.power ?? 0.4) : (gState === 'CHARGING' ? power : lastPower);

      view3d.renderFrame(dt, timeSec, {
        activeBall,
        followBall,
        followVel: followBall ? { x: followBall.vx, z: followBall.vz } : null,
        ringBall: followBall,
        aimAngle: shotAngle,
        power: shotPower,
        rollDistance: (p) => rollDistance(p, spinY),
        croquetPreview: croquetTarget && v.canAct ? croquetSpot(croquetTarget) : null,
        surface: v.surface,
        showAim: !playback && v.canAct && v.phase === 'aiming',
        swingPhase,
        swingT,
        ballsList: Array.from(liveBalls.values()),
        nextTarget: playback ? playback.shot.target : v.nextTarget,
        croquetTarget,
      });
    } else if (flatCanvas && v) {
      drawCourt2D(flatCanvas, false);
    }

    if (miniCanvas && minimapOpen && v) {
      drawCourt2D(miniCanvas, true);
    }
  }

  // ---------- Input Handlers ----------
  function onKeyDown(e) {
    if (!v || document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
    keys.add(e.code);
    const isTurnKey = e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowRight' || e.code === 'KeyD';
    if (isTurnKey && v.canAct && !playback && v.phase === 'croquet_place') {
      const step = (fineAim || e.shiftKey) ? 0.02 : 0.09;
      setCroquetOffset(croquetOffset + ((e.code === 'ArrowLeft' || e.code === 'KeyA') ? -step : step));
    } else if (e.code === 'Enter' && v.canAct && !playback && v.phase === 'croquet_place') {
      e.preventDefault();
      placeCroquet();
    } else if (isTurnKey && v.canAct && !playback && v.phase === 'aiming') {
      const fine = fineAim || e.shiftKey;
      const step = fine ? 0.004 : 0.018;
      aimAngle += (e.code === 'ArrowLeft' || e.code === 'KeyA') ? -step : step;
    } else if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      beginCharge();
    } else if (e.code === 'KeyC') {
      const idx = (CAM_MODES.indexOf(userCam) + 1) % CAM_MODES.length;
      setCam(CAM_MODES[idx]);
    } else if (e.code >= 'Digit1' && e.code <= 'Digit5') {
      const idx = parseInt(e.code.slice(5), 10) - 1;
      if (CAM_MODES[idx]) setCam(CAM_MODES[idx]);
    } else if (e.code === 'KeyM') {
      minimapOpen = !minimapOpen;
      $('cqMiniWrap')?.classList.toggle('collapsed', !minimapOpen);
    } else if (e.code === 'KeyR') {
      autoAimAtTarget();
    }
  }

  function onKeyUp(e) {
    keys.delete(e.code);
    if (e.code === 'Space') {
      e.preventDefault();
      releaseCharge();
    }
  }

  function attachStagePointer(el) {
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      AudioMgr.startAmbience();

      // Practice mode click-to-place ball on lawn
      if (practicePlaceMode && v?.mode === 'practice' && (view3d || flatXform)) {
        let pt = null;
        if (view3d) pt = view3d.pickGround(e.clientX, e.clientY);
        else {
          const r = flatXform.canvas.getBoundingClientRect();
          pt = { x: (e.clientX - r.left - flatXform.ox) / flatXform.scale, z: (e.clientY - r.top - flatXform.oy) / flatXform.scale };
        }
        if (pt) {
          sendAction('practice_place', { ball: v.turnBall, x: pt.x, z: pt.z });
          practicePlaceMode = false;
          updateHud();
        }
        return;
      }

      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size === 2) {
        const pts = Array.from(activeTouches.values());
        pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        dragging = false;
        return;
      }

      dragging = true;
      dragX = e.clientX;
      dragY = e.clientY;
      el.setPointerCapture?.(e.pointerId);
    });

    el.addEventListener('pointermove', (e) => {
      if (activeTouches.has(e.pointerId)) {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activeTouches.size === 2 && userCam === 'free' && view3d) {
        const pts = Array.from(activeTouches.values());
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinchDist > 10 && d > 10) {
          view3d.zoomFree((pinchDist - d) * 0.0045);
        }
        pinchDist = d;
        return;
      }
      if (!dragging) return;
      const dx = e.clientX - dragX;
      const dy = e.clientY - dragY;
      dragX = e.clientX;
      dragY = e.clientY;
      if (userCam === 'free' && view3d) {
        view3d.orbitFree(-dx * 0.006, dy * 0.005);
      } else if (v?.canAct && !playback && v.phase === 'aiming') {
        const sens = (fineAim || e.shiftKey) ? 0.0014 : 0.0058;
        aimAngle += dx * sens;
      } else if (v?.canAct && !playback && v.phase === 'croquet_place') {
        setCroquetOffset(croquetOffset + dx * ((fineAim || e.shiftKey) ? 0.003 : 0.012));
      }
    });

    const endDrag = (e) => {
      activeTouches.delete(e.pointerId);
      if (activeTouches.size < 2) pinchDist = 0;
      dragging = false;
    };
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    el.addEventListener('wheel', (e) => {
      if (userCam === 'free' && view3d) {
        e.preventDefault();
        view3d.zoomFree(e.deltaY > 0 ? 0.1 : -0.1);
      }
    }, { passive: false });
  }

  // ---------- 3D & Fallback Initialization ----------
  function ensureView() {
    if (!stageEl || !v?.course) return;
    if (view3d || flatCanvas) return;

    if (threeState === 'loading') {
      GL3.load().then(() => {
        threeState = 'ok';
        ensureView();
      }).catch(() => {
        threeState = 'no';
        ensureView();
      });
      return;
    }

    if (threeState === 'ok' && window.Croquet3D) {
      view3d = window.Croquet3D.create(stageEl, v.course, {
        onLost: () => {
          view3d?.dispose();
          view3d = null;
          ensureView();
        },
      });
      if (view3d) {
        syncScene();
        view3d.setCameraMode(playback && userCam === 'shot' ? 'follow' : userCam);
        attachStagePointer(view3d.canvas);
        return;
      }
    }

    // 2D flat fallback when WebGL is unavailable
    flatCanvas = document.createElement('canvas');
    flatCanvas.className = 'cq-flat';
    stageEl.append(flatCanvas);
    attachStagePointer(flatCanvas);
  }

  // ---------- HUD & Side Panel (UIManager) ----------
  function updateHud() {
    if (!v || !rootEl) return;
    rootEl.classList.toggle('cq-busy', gState === 'CHARGING' || gState === 'SIMULATING');

    // Hold striker info in top HUD while watching the ball roll to rest (#2539)
    const activeDisplayBall = playback
      ? (v.balls[playback.shot.striker] || { label: playback.shot.strikerLabel, hex: playback.shot.strikerHex })
      : v.balls[v.turnBall];
    const swatch = $('cqCurSwatch');
    const nameEl = $('cqCurName');
    const poisonBadge = $('cqPoisonBadge');
    const curPill = $('cqCurPill');
    const targetEl = $('cqNextTarget');
    const strokesEl = $('cqStrokes');
    const noticeEl = $('cqNotice');

    if (activeDisplayBall) {
      if (swatch) swatch.style.background = activeDisplayBall.hex;
      if (nameEl) nameEl.textContent = activeDisplayBall.label;
      const isPoison = !!liveBalls.get(activeDisplayBall.id)?.poison;
      if (poisonBadge) poisonBadge.style.display = isPoison ? 'inline-flex' : 'none';
      if (curPill) curPill.classList.toggle('poison-pill', isPoison);
    }
    if (targetEl) {
      if (playback) {
        targetEl.textContent = 'Watching shot…';
      } else if (v.phase === 'finished') {
        targetEl.textContent = v.isDraw ? 'Match Draw' : 'Match Complete';
      } else if (v.phase === 'croquet_place') {
        targetEl.textContent = 'Position ball for Croquet Shot';
      } else if (v.croquetPending) {
        targetEl.textContent = 'Strike both balls (Croquet Shot)';
      } else if (activeDisplayBall?.poison) {
        targetEl.textContent = '☠️ Hunt Opponents • Avoid Wickets & Stakes';
      } else {
        targetEl.textContent = v.nextTarget ? `Next: ${v.nextTarget.name}` : 'Finished';
      }
    }
    if (strokesEl) {
      if (playback) strokesEl.textContent = 'Rolling';
      else if (v.mode === 'practice') strokesEl.textContent = 'Practice';
      else if (v.phase === 'croquet_place') strokesEl.textContent = 'Croquet Setup';
      else if (v.croquetPending) strokesEl.textContent = 'Croquet Shot';
      else if (activeDisplayBall?.poison) strokesEl.textContent = '1 stroke';
      else strokesEl.textContent = `${v.strokesLeft} stroke${v.strokesLeft === 1 ? '' : 's'}`;
    }

    if (noticeEl) {
      if (v.notice && !playback) {
        noticeEl.textContent = v.notice;
        const tone = v.noticeTone || 'info';
        noticeEl.className = `cq-notice cq-tone-${tone}`;
      } else {
        noticeEl.className = 'cq-notice hidden';
      }
    }

    // Camera buttons active state
    for (const m of CAM_MODES) {
      const btn = $(`cqCam_${m}`);
      if (btn) btn.classList.toggle('active', userCam === m);
    }

    // Fine aim & spin buttons
    $('cqFineBtn')?.classList.toggle('active', fineAim);
    const spinBtn = $('cqSpinBtn');
    if (spinBtn) {
      spinBtn.textContent = spinY > 0.1 ? 'Spin: Follow' : spinY < -0.1 ? 'Spin: Stop' : 'Spin: Center';
      spinBtn.classList.toggle('active', Math.abs(spinY) > 0.1);
    }

    // Strike button & Croquet placement panel visibility
    const strikeBtn = $('cqStrikeBtn');
    const shotBar = $('cqShotBar');
    const croquetBar = $('cqCroquetBar');
    const isCroquetPlace = v.canAct && !playback && v.phase === 'croquet_place';

    if (croquetBar) croquetBar.style.display = isCroquetPlace ? 'flex' : 'none';
    if (shotBar) shotBar.style.display = isCroquetPlace ? 'none' : 'flex';

    if (strikeBtn) {
      const canShoot = v.canAct && !playback && v.phase === 'aiming';
      strikeBtn.disabled = !canShoot;
      strikeBtn.classList.toggle('charging', gState === 'CHARGING');
      strikeBtn.textContent = gState === 'CHARGING'
        ? 'Release!'
        : (v.croquetPending ? 'Croquet Strike' : (canShoot ? 'Hold to Strike' : 'Waiting…'));
    }

    // Practice controls
    const pracBar = $('cqPracticeBar');
    if (pracBar) {
      pracBar.style.display = v.mode === 'practice' ? 'flex' : 'none';
      $('cqPlaceBtn')?.classList.toggle('active', practicePlaceMode);
    }

    // Victory / Match Summary overlay (shown when match ends and playback finishes)
    const vicEl = $('cqVictory');
    if (vicEl) {
      const overBannerOpen = (() => {
        const ob = document.getElementById('overBanner');
        return !!(ob && !ob.hidden);
      })();
      if (v.phase === 'finished' && !playback && !victoryDismissed && !overBannerOpen) {
        const ranked = [...v.balls].sort((a, b) => {
          const aWin = !v.isDraw && a.side === v.winnerSide ? 1 : 0;
          const bWin = !v.isDraw && b.side === v.winnerSide ? 1 : 0;
          if (aWin !== bWin) return bWin - aWin;
          if (!!a.eliminated !== !!b.eliminated) return a.eliminated ? 1 : -1;
          if (a.eliminated && b.eliminated) return (b.elimOrder || 0) - (a.elimOrder || 0);
          return (b.progress || 0) - (a.progress || 0);
        });
        const winners = ranked.filter((b) => !v.isDraw && b.side === v.winnerSide);
        const title = v.isDraw
          ? '🤝 Match Draw'
          : `🏆 ${esc(winners.map((w) => w.label).join(' & '))} Wins!`;
        const sub = v.isDraw
          ? 'Simultaneous elimination — no players remaining.'
          : (v.poisonEnabled && v.balls.some((b) => b.eliminated)
            ? 'Last survivor standing in Poison Endgame'
            : `Completed ${v.course.name}`);
        const rowsHtml = ranked.map((b, idx) => {
          const isW = !v.isDraw && b.side === v.winnerSide;
          const status = isW
            ? (b.poison ? '🏆☠️ Survivor' : '🏆 Winner')
            : b.eliminated
              ? `☠️ Out`
              : b.poison
                ? '☠️ Poison'
                : b.staked
                  ? '🏁 Staked'
                  : `${b.progress}/${b.total}`;
          const reasonHtml = b.eliminated && b.elimReason
            ? `<div class="cq-vic-reason">${esc(b.elimReason)}</div>` : '';
          return `<tr class="${isW ? 'winner' : ''}${b.eliminated ? ' elim' : ''}">
            <td>${idx + 1}</td>
            <td><span class="cq-vic-player"><span class="cq-swatch" style="background:${b.hex}"></span><span>${esc(b.label)}${reasonHtml}</span></span></td>
            <td>${status}</td>
            <td>${b.hoops ?? 0}</td>
            <td>${b.strokes ?? 0}</td>
            <td>${b.roquets ?? 0}</td>
            ${v.poisonEnabled ? `<td>${b.eliminations ?? 0}</td>` : ''}
          </tr>`;
        }).join('');
        vicEl.innerHTML = `<div class="cq-vic-card">
          <div class="cq-vic-head">
            <div><h3>${title}</h3><p>${esc(sub)}</p></div>
            <button type="button" class="cq-btn" id="cqVicClose">View Court</button>
          </div>
          <table class="cq-vic-table">
            <thead><tr>
              <th>#</th><th>Player</th><th>Status</th><th>Wickets</th><th>Strokes</th><th>Roquets</th>
              ${v.poisonEnabled ? '<th>KOs</th>' : ''}
            </tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="cq-vic-actions">
            <button type="button" class="cq-strike-btn" id="cqVicRematch">Rematch</button>
          </div>
        </div>`;
        vicEl.classList.remove('hidden');
        $('cqVicClose')?.addEventListener('click', () => {
          victoryDismissed = true;
          vicEl.classList.add('hidden');
        });
        $('cqVicRematch')?.addEventListener('click', () => {
          const shellRematch = document.getElementById('rematchBtn');
          if (shellRematch && !shellRematch.disabled) shellRematch.click();
          else sendAction('rematch');
        });
      } else {
        vicEl.classList.add('hidden');
      }
    }

    // Side panel standings (wicket progress, remaining strokes, Poison & Elimination status)
    const side = $('sideGame');
    if (side && !playback) {
      const sorted = [...v.balls].sort((a, b) => {
        if (!!a.eliminated !== !!b.eliminated) return a.eliminated ? 1 : -1;
        return a.id - b.id;
      });
      const rows = sorted.map((b) => {
        const isAct = b.id === v.turnBall && v.phase !== 'finished';
        let statusBadge = '';
        if (b.eliminated) {
          statusBadge = '<span class="cq-badge-elim">☠️ Out</span>';
        } else if (b.poison) {
          statusBadge = '<span class="cq-badge-poison">☠️ Poison</span>';
        } else if (b.staked) {
          statusBadge = '<span class="cq-badge-staked">🏁 Staked</span>';
        } else if (b.rover) {
          statusBadge = '<span class="cq-badge-rover">👑 Rover</span>';
        }
        const scoreStr = v.mode === 'golf'
          ? `${v.golfScores[b.side] || 0}/${v.course.win_hoops || 7}`
          : (b.eliminated ? `${b.progress}/${b.total}` : b.poison ? `${b.eliminations || 0} KO` : `${b.progress}/${b.total}`);
        const strokesTag = isAct && v.mode !== 'practice'
          ? `<span class="cq-side-strokes">${v.strokesLeft}s</span>` : '';
        const elimSub = b.eliminated && b.elimReason
          ? `<div class="cq-side-reason">${esc(b.elimReason)}</div>` : '';
        return `<div class="cq-side-row${isAct ? ' active' : ''}${b.staked ? ' staked' : ''}${b.poison && !b.eliminated ? ' poison' : ''}${b.eliminated ? ' eliminated' : ''}">
          <div class="cq-side-main">
            <span class="cq-side-name">
              <span class="cq-swatch${b.poison && !b.eliminated ? ' poison-swatch' : ''}" style="background:${b.hex}"></span>
              <span>${esc(b.label)}</span>
              ${statusBadge}
            </span>
            <span class="cq-side-right">${strokesTag}<span class="cq-side-score">${scoreStr}</span></span>
          </div>
          ${elimSub}
        </div>`;
      }).join('');

      const modeHint = v.poisonEnabled
        ? 'Poison Endgame ON: strike the Home Stake to turn Poison, eliminate opponents, and avoid all wickets & stakes!'
        : 'Drag court or ←/→ to aim • Hold Strike or Space to swing • 1–5 switch cameras • M minimap.';
      side.innerHTML = `<div class="panel">
        <h3>🏑 ${v.course.name}</h3>
        <div class="cq-side-list">${rows}</div>
        <p class="hint" style="margin-top:10px">${modeHint}</p>
      </div>`;
    }
  }

  // ---------- Lifecycle (mount / unmount / render) ----------
  function mount(arena) {
    arena.innerHTML = `
      <div class="cq-root" id="cqRoot">
        <div class="cq-stage" id="cqStage">
          <div class="cq-top-hud">
            <div class="cq-pill" id="cqCurPill">
              <span class="cq-swatch" id="cqCurSwatch"></span>
              <span id="cqCurName">Croquet</span>
              <span class="cq-poison-pill-badge" id="cqPoisonBadge" style="display:none">☠️ POISON</span>
              <span class="cq-strokes-badge" id="cqStrokes">1 stroke</span>
            </div>
            <div class="cq-pill">
              <span class="cq-target-badge" id="cqNextTarget">Next: Wicket 1</span>
            </div>
          </div>
          <div class="cq-notice hidden" id="cqNotice"></div>
          <div class="cq-turn-banner" id="cqTurnBanner"></div>
          <div class="cq-victory hidden" id="cqVictory"></div>
          <div class="cq-minimap-wrap" id="cqMiniWrap">
            <canvas class="cq-minimap" id="cqMinimap"></canvas>
          </div>
          <div class="cq-controls">
            <div class="cq-cam-bar">
              ${CAM_MODES.map((m) => `<button type="button" class="cq-btn" id="cqCam_${m}">${CAM_LABELS[m]}</button>`).join('')}
              <button type="button" class="cq-btn" id="cqMiniBtn" title="Toggle Minimap (M)">Map</button>
            </div>
            <div class="cq-cam-bar" id="cqPracticeBar" style="display:none">
              <button type="button" class="cq-btn" id="cqPlaceBtn">Place Ball</button>
              <button type="button" class="cq-btn" id="cqSwapBtn">Switch Ball</button>
              <button type="button" class="cq-btn" id="cqResetBtn">Reset</button>
            </div>
            <div class="cq-croquet-panel" id="cqCroquetBar" style="display:none">
              <span title="Drag the lawn or use ←/→ to turn your ball around the one you hit">Set your ball:</span>
              <input type="range" id="cqCroquetSlider" min="-180" max="180" step="1" value="0"
                aria-label="Turn your ball around the roqueted ball">
              <button type="button" class="cq-btn active" id="cqCroquetSetBtn">Set Ball</button>
              <button type="button" class="cq-btn" id="cqCroquetSkipBtn">Play Direct</button>
            </div>
            <div class="cq-shot-bar" id="cqShotBar">
              <button type="button" class="cq-btn" id="cqAimBtn" title="Face Target (R) · Use Fine to line up">🎯</button>
              <button type="button" class="cq-btn" id="cqFineBtn" title="Fine Aim (Shift)">Fine</button>
              <button type="button" class="cq-btn" id="cqSpinBtn" title="Mallet Contact Spin">Spin: Center</button>
              <div class="cq-power-wrap">
                <div class="cq-power-label"><span>Power</span><span id="cqPowerPct">0%</span></div>
                <div class="cq-power-track">
                  <div class="cq-power-fill" id="cqPowerFill"></div>
                  <span class="cq-power-tick" style="left:25%"></span>
                  <span class="cq-power-tick" style="left:50%"></span>
                  <span class="cq-power-tick" style="left:75%"></span>
                </div>
              </div>
              <button type="button" class="cq-strike-btn" id="cqStrikeBtn">Hold to Strike</button>
            </div>
          </div>
        </div>
      </div>
    `;

    rootEl = $('cqRoot');
    stageEl = $('cqStage');
    miniCanvas = $('cqMinimap');

    // Bind camera buttons
    for (const m of CAM_MODES) {
      $(`cqCam_${m}`)?.addEventListener('click', () => setCam(m));
    }
    $('cqMiniBtn')?.addEventListener('click', () => {
      minimapOpen = !minimapOpen;
      $('cqMiniWrap')?.classList.toggle('collapsed', !minimapOpen);
    });
    $('cqAimBtn')?.addEventListener('click', () => {
      autoAimAtTarget();
    });
    $('cqFineBtn')?.addEventListener('click', () => {
      fineAim = !fineAim;
      updateHud();
    });
    $('cqSpinBtn')?.addEventListener('click', () => {
      spinY = spinY === 0 ? 0.6 : spinY > 0 ? -0.6 : 0;
      updateHud();
    });

    // Hold-to-Strike button (mouse & touch)
    const strikeBtn = $('cqStrikeBtn');
    strikeBtn?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      strikeBtn.setPointerCapture?.(e.pointerId);
      beginCharge();
    });
    const endStrike = (e) => {
      e.preventDefault();
      releaseCharge();
    };
    strikeBtn?.addEventListener('pointerup', endStrike);
    strikeBtn?.addEventListener('pointercancel', endStrike);

    // Croquet placement controls
    $('cqCroquetSlider')?.addEventListener('input', (e) => {
      croquetOffset = (parseFloat(e.target.value) * Math.PI) / 180;
    });
    $('cqCroquetSetBtn')?.addEventListener('click', placeCroquet);
    $('cqCroquetSkipBtn')?.addEventListener('click', () => {
      sendAction('croquet_skip');
    });

    // Practice controls
    $('cqPlaceBtn')?.addEventListener('click', () => {
      practicePlaceMode = !practicePlaceMode;
      updateHud();
    });
    $('cqSwapBtn')?.addEventListener('click', () => {
      if (!v?.balls?.length) return;
      sendAction('practice_select', { ball: (v.turnBall + 1) % v.balls.length });
    });
    $('cqResetBtn')?.addEventListener('click', () => {
      sendAction('practice_reset');
    });

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    ro = new ResizeObserver(() => view3d?.resize());
    ro.observe(stageEl);

    onViewportResize = () => view3d?.resize();
    window.addEventListener('resize', onViewportResize);
    window.addEventListener('orientationchange', onViewportResize);
    window.visualViewport?.addEventListener('resize', onViewportResize);

    lastTs = 0;
    raf = requestAnimationFrame(loop);

    // Diagnostic hook for automated E2E testing
    window.__croquetState = () => ({
      state: gState,
      camMode: view3d?.getCameraMode() || userCam,
      has3d: !!view3d,
      aimAngle,
      power: gState === 'CHARGING' ? computeChargePower(performance.now()) : power,
      turnBall: v?.turnBall ?? -1,
      shotSeq: v?.shotSeq ?? 0,
      phase: v?.phase ?? '',
      balls: v?.balls?.length ?? 0,
    });
  }

  function unmount() {
    cancelAnimationFrame(raf);
    raf = 0;
    ro?.disconnect();
    ro = null;
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    if (onViewportResize) {
      window.removeEventListener('resize', onViewportResize);
      window.removeEventListener('orientationchange', onViewportResize);
      window.visualViewport?.removeEventListener('resize', onViewportResize);
      onViewportResize = null;
    }
    AudioMgr.stopAmbience();
    view3d?.dispose();
    view3d = null;
    flatCanvas = null;
    flatXform = null;
    playback = null;
    liveBalls.clear();
    shotQueue = [];
    seenSeq = 0;
    lastTurnKey = '';
    lastTurnBallSeen = -1;
    victoryDismissed = false;
    clearTimeout(turnBannerTimer);
    delete window.__croquetState;
    S = null; v = null; ctx = null;
  }

  function render(state, c) {
    S = state;
    ctx = c;
    v = S.croquet;
    if (!v) return;

    if (v.phase !== 'finished') victoryDismissed = false;
    ensureView();

    // Queue every unseen authoritative shot in order so no shot is cut off before stopping (#2539)
    const incoming = (v.recentShots && v.recentShots.length)
      ? v.recentShots.filter((sh) => sh.seq > seenSeq).sort((a, b) => a.seq - b.seq)
      : (v.shotSeq && v.shotSeq > seenSeq && v.lastShot ? [v.lastShot] : []);

    if (incoming.length > 0) {
      seenSeq = incoming[incoming.length - 1].seq;
      for (const sh of incoming) shotQueue.push(sh);
      if (!playback) {
        startPlayback(shotQueue.shift());
      }
    } else if (!playback) {
      syncLiveBallsFromServer();
    }

    // Auto-orient aim toward next target when a new turn or wicket starts
    const turnKey = `${v.turnBall}:${v.nextTarget?.id}:${v.phase}:${v.shotSeq}`;
    if (turnKey !== lastTurnKey) {
      lastTurnKey = turnKey;
      if (v.phase === 'croquet_place') setCroquetOffset(0);
      if (!playback) {
        autoAimAtTarget();
        if (lastTurnBallSeen === -1) {
          lastTurnBallSeen = v.turnBall;
        } else if (v.phase !== 'finished' && v.turnBall !== lastTurnBallSeen) {
          lastTurnBallSeen = v.turnBall;
          showTurnBanner(v.balls[v.turnBall]);
        }
      }
    }

    refreshStateMachine();
    updateHud();
  }

  function turnText(state) {
    const game = state.croquet;
    const shot = playback?.shot || (game?.shotSeq > seenSeq && game.lastShot);
    return shot ? `🏑 ${shot.strikerLabel} · Rolling` : null;
  }

  // The shell asks immediately after render, while the last stroke is still rolling.
  function overDelay() {
    if (!playback) return 0;
    const seconds = playback.duration + IMPACT_DELAY
      + shotQueue.reduce((total, shot) => total + IMPACT_DELAY + watchDuration(shot), 0);
    return seconds * 1000 + 2500;
  }

  return { mount, unmount, render, focus: true, turnText, overDelay };
})();
