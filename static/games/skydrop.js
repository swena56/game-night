// Sky Drop: a shared server-simulated descent rendered as a Three.js chase view, with a canvas fallback.
UI.skydrop = (() => {
  let S, ctx, stage, gl = null, flat = null, raf = 0, ro = null, snap = null, gotAt = 0;
  let sx = 0, sz = 0, drag = null, keys = new Set(), sentAt = 0, lastSeq = 0, flash = '', flashAt = 0;
  let keyDown, keyUp, gfxHandler, tiltHandler = null, tiltOn = false, tiltZero = null, three = 'loading';
  const $ = (id) => document.getElementById(id);
  let fanfareT = 0;   // #1983 the hyperspace fanfare, cancelled on unmount
  let hyperAt = 0, hyperRun = -1;   // (#241) when my dive ended: the hyperspace jump plays for HYPER ms before the results
  const HYPER = 1900;
  const dark = (v, d, rel) => rel > 25 && (v?.dark || []).some(([a, b]) => d > a && d < b);   // 🌑 level 5: rings and coins hide until 25 units ahead
  const V = () => S?.skydrop;
  // 🐍 the winding shaft: where its centre sits at a depth (the server's _bend: a cosine ease between knots [depth, x, z]).
  // Course things and divers are placed from the shaft's centre, so the picture adds this to everything it draws.
  const B0 = [0, 0];
  function bendAt(v, d) {
    const K = v?.bends; if (!K || K.length < 2) return B0;
    if (d <= K[0][0]) return [K[0][1], K[0][2]];
    let lo = 0, hi = K.length - 1; if (d >= K[hi][0]) return [K[hi][1], K[hi][2]];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (K[m][0] < d) lo = m; else hi = m; }
    const a = K[lo], b = K[hi], k = (1 - Math.cos(Math.PI * (d - a[0]) / Math.max(1e-9, b[0] - a[0]))) / 2;
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }
  const tubeRun = () => V()?.style === 'runner';   // 🌀 the Tube Runner play style (games/skydrop_tube.py)
  // where on the tube's wall a point is: 0 at the bottom, the same angle the server uses
  const angleOf = (x, z) => Math.atan2(x, -z);
  const shortWay = (a, b) => ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  let rollAngle = 0, rollAt = 0;   // the view's roll: it follows your ship round the wall, a little behind
  function roll(x, z) {
    const now = performance.now(), r = Math.hypot(x, z);
    const gain = Math.min(1, Math.max(0, (r - 0.5) / 1.5));   // #1243: hold roll steady when jumping near r=0
    const k = (1 - Math.exp(-Math.min(.1, (now - rollAt) / 1000) * 7)) * gain;
    rollAt = now; if (k > 0) rollAngle += shortWay(rollAngle, angleOf(x, z)) * k;
    return rollAngle;
  }
  const me = () => V()?.me ?? -1;
  // #2164.19 after you finish (or while watching) tap a diver in the list to follow them
  let followIdx = null;
  const viewIdx = () => { const v = V(), m = me(); if (followIdx != null && v?.flyers?.[followIdx] && (m < 0 || v.flyers[m]?.[9])) return followIdx;
    if(m>=0)return m;const flyers=v?.flyers||[];let best=-1;for(let i=0;i<flyers.length;i++){if(flyers[i][9]||flyers[i][20])continue;if(best<0||flyers[i][0]>flyers[best][0])best=i;}return best>=0?best:(flyers.length?0:-1); };
  // #2164.15 cosmetic trails unlocked by clean runs (no hits) on this device
  const TRAILS = { team: ['Team colour', 0], ice: ['❄️ Ice', 1], gold: ['✨ Gold', 3], rainbow: ['🌈 Rainbow', 6] };
  const lsj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  let trailPick = lsj('sd.trail', 'team');
  let steerSens = Math.max(0.6, Math.min(1.6, Number(lsj('sd.sens', 1)) || 1));
  let calmCam = !!lsj('sd.calm', false);
  let showTips = lsj('sd.tipsOn', true) !== false;
  let showSplits = lsj('sd.splitsOn', true) !== false;
  let seenTips = new Set(lsj('sd.tipsSeen', []));
  const markTip = (id) => {
    if (seenTips.has(id)) return;
    seenTips.add(id);
    try { localStorage.setItem('sd.tipsSeen', JSON.stringify([...seenTips])); } catch {}
  };
  const cameraCalm = () => calmCam || (typeof motionOK === 'function' && !motionOK()) || document.body.classList.contains('calm');
  function hazardPos(h, el) {
    const [, a0, b0, k, ph] = h;
    if (k === 2) return [a0 + Math.sin(el * 1.5 + ph) * 1.5, b0 + Math.cos(el * 1.1 + ph) * 1.1];
    if (k === 4) return [a0 + Math.sin(el * 1.9 + ph) * 4.4, b0 + Math.cos(el * 1.3 + ph) * 0.6];
    if (k === 5 || k === 6) return [a0 + (k === 5 ? 1 : -1) * 2.4 * (1 + Math.sin(el * 1.6 + ph)) / 2, b0];
    if (k >= 7) {
      const a = el * 1.4 + ph, off = [-1.75, -0.95, 0.95, 1.75][k - 7] || 0;
      return [a0 + Math.cos(a) * off, b0 + Math.sin(a) * off * 0.8];
    }
    return [a0, b0];
  }
  function hazardAhead(v, depth, px, py, clock = serverClock(v)) {
    let best = null;
    const el = v?.time != null ? Math.max(0, clock - (v.raceStarted || v.go || 0)) : 0, f = v?.flyers?.[v?.me] || [];
    let speed = 12.5 * (1 + (v?.ramp || 0) * depth / (v?.length || 720)) + (clock < (f[13] || 0) ? 4 : 0) + (clock < (f[16] || 0) ? 3 : 0) + (clock < (f[24] || 0) ? 5 : 0);
    if (clock < (f[11] || 0)) speed = 4.2;
    else { if (f[17]) speed *= 1.12; if (f[18]) speed *= 1.25; }
    for (const h of v?.hazards || []) {
      const dz = h[0] - depth;
      if (dz < 5 || dz > 42) continue;
      const [hx, hy] = hazardPos(h, el);
      // Advisory: project the obstacle to the estimated crossing time while
      // assuming the diver holds their present line and speed.
      const [fx, fy] = hazardPos(h, el + dz / Math.max(1, speed));
      if (Math.min(Math.hypot(hx - px, hy - py), Math.hypot(fx - px, fy - py)) <= 2.5 && (!best || dz < best.dist)) {
        best = { dist: dz, x: hx, y: hy, depth: h[0], kind: h[3] ?? 0 };
      }
    }
    return best;
  }
  function forkAhead(v, depth, px, py) {
    let best = null;
    for (const c of v?.coins || []) {
      if (c[3] !== 1 && c[3] !== 3) continue;
      const dz = c[0] - depth;
      if (dz < 14 || dz > 60 || dark(v, c[0], dz)) continue;
      if (!best || dz < best.dist) {
        const dx = c[1] - px, dy = c[2] - py;
        const dir = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? '→' : '←') : (dy >= 0 ? '↑' : '↓');
        best = { dist: dz, x: c[1], y: c[2], dir, shortcut: c[3] === 3 };
      }
    }
    return best;
  }
  function altAhead(v, depth, px, py) {
    let best = null;
    for (const a of v?.alts || []) {
      const dz = a[0] - depth;
      if (dz < 12 || dz > 55 || dark(v, a[0], dz)) continue;
      if (!best || dz < best.dist) {
        const dx = a[1] - px, dy = a[2] - py;
        const dir = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? '→' : '←') : (dy >= 0 ? '↑' : '↓');
        best = { dist: dz, x: a[1], y: a[2], dir };
      }
    }
    return best;
  }
  const trailCol = (i, k = 0) => { if (i !== me() || trailPick === 'team') return null; if (trailPick === 'ice') return '#bfefff'; if (trailPick === 'gold') return '#ffd34d'; return `hsl(${(performance.now() / 8 + k * 25) % 360} 90% 60%)`; };
  let splitKey = '', splitShown = 0, cleanSeen = '';
  let replayOpen = false, replayKey = '', replayPlay = false, replayT = 0, replayLast = 0, replaySpeed = 1;
  let replayOverlay = { ring: true, hit: true, boost: true };
  let replayDiver = 'all', replayScrubbing = false, replayRun = -1;
  const color = (i) => ctx?.player?.(V()?.seats?.[i])?.color || ['#58d7ff','#ff6b8a','#ffc857','#b68aff','#72e59b','#ff9c56'][((i%6)+6)%6];
  const name = (i) => ctx?.player?.(V()?.seats?.[i])?.name || `Diver ${i + 1}`;
  const state = (i) => V()?.flyers?.[i] || [0,0,0,0,0,0,0,0,0,0,0,0,0];

  function mount(main, side) {
    S = null; snap = null; gl = flat = null; racingK = null; seatsV = null; followIdx = null; sx = sz = sentAt = 0; drag = null; keys = new Set(); lastSeq = -1; flash = ''; tiltOn = false; tiltZero = null; splitKey = ''; splitShown = 0;
    replayOpen = false; replayKey = ''; replayPlay = false; replayT = 0; replayLast = 0; replaySpeed = 1; replayDiver = 'all'; replayScrubbing = false; replayRun = -1;
    main.innerHTML = `<div class="sd${calmCam ? ' sd-calm' : ''}"><div class="sd-stage" id="sdStage">
      <div class="sd-hud"><b id="sdPlace">🪂 SKY DROP</b><span id="sdScore">0 pts</span><span id="sdStreak" class="sd-streak" title="Streak toward +10 &amp; speed surge"><i></i><i></i><i></i><i></i><i></i></span><span id="sdClock"></span></div><div id="sdHull" class="sd-hull" hidden role="meter" aria-valuemin="0" aria-valuemax="100" title="Hull: wall scrapes and hits wear it down. At zero your ship blows up."><i></i></div>
      <div class="sd-progress"><i id="sdProgress"></i></div><div id="sdStatus" class="sd-status" hidden></div><div class="sd-hyper" id="sdHyper"></div><div id="sdGust" class="sd-gust" hidden></div><div id="sdCoach" class="sd-coach" hidden></div><div class="sd-banner" id="sdBanner" hidden></div><div class="sd-replay" id="sdReplay" hidden></div>
      <div class="sd-stick" id="sdStick" hidden><i></i></div>
      <div class="sd-perks" id="sdPerks" hidden><b>🎁 Checkpoint · choose a perk</b><small>Auto-picks after 5 seconds · keys 1–3</small><div><button data-perk="magnet">1 🧲 Magnet<small>Pull pickups</small></button><button data-perk="wide">2 ⭕ Wide<small>Larger rings</small></button><button data-perk="shield">3 🛡️ Shield<small>Block one hit</small></button></div></div>
      <div class="sd-controls"><span class="hint" id="sdHint">Drag anywhere to steer · release to stabilize · thread the rings</span><div><button id="sdTilt">📱 Tilt</button> <button id="sdRecenter" hidden>🎯 Center</button> <button id="sdJump" class="primary" hidden>⤴️ Jump</button> <button id="sdBoost" class="primary">⚡ Boost <small id="sdCharges">3</small></button></div></div></div></div>`;
    side.innerHTML = `<div class="panel"><h3>🪂 Sky Drop</h3><div id="sdSeats"></div><div id="sdNext" class="sd-next" hidden></div><div id="sdSplit" class="sd-split" hidden></div><div id="sdBreak" class="sd-break" hidden></div><div id="sdPhoto" class="sd-photo" hidden></div><div id="sdReplayLaunch" class="sd-replay-launch" hidden><button id="sdReplayOpen" class="btn small" type="button">📊 Race replay</button></div><div id="sdTrails" class="sd-trails"></div>
      <div class="sd-opts" style="margin-top:8px;display:grid;gap:6px">
        <label class="hint left">Steering sensitivity <span id="sdSensVal">${steerSens.toFixed(1)}×</span> <input id="sdSens" type="range" min="0.6" max="1.6" step="0.1" value="${steerSens}"></label>
        <label class="hint left"><input id="sdCalm" type="checkbox"${calmCam ? ' checked' : ''}> Calm camera (steady FOV, no shake)</label>
        <label class="hint left"><input id="sdTips" type="checkbox"${showTips ? ' checked' : ''}> 💡 Onboarding tips</label>
        <label class="hint left"><input id="sdSplits" type="checkbox"${showSplits ? ' checked' : ''}> ⏱ Checkpoint comparisons</label>
      </div>
      <p class="hint left">Steer in two directions. Rings build your combo, dead centre pays +50%; hazards break it. Reach a checkpoint to refill boosts.</p></div>`;
    $('sdSens').addEventListener('input', (e) => {
      steerSens = Math.max(0.6, Math.min(1.6, Number(e.target.value) || 1));
      $('sdSensVal').textContent = `${steerSens.toFixed(1)}×`;
      try { localStorage.setItem('sd.sens', JSON.stringify(steerSens)); } catch {}
    });
    $('sdCalm').addEventListener('change', (e) => {
      calmCam = e.target.checked;
      stage?.parentElement?.classList.toggle('sd-calm', calmCam);
      try { localStorage.setItem('sd.calm', JSON.stringify(calmCam)); } catch {}
    });
    $('sdTips').addEventListener('change', (e) => {
      showTips = e.target.checked;
      if (showTips) { seenTips.clear(); try { localStorage.setItem('sd.tipsSeen', '[]'); } catch {} }
      try { localStorage.setItem('sd.tipsOn', JSON.stringify(showTips)); } catch {}
    });
    $('sdSplits').addEventListener('change', (e) => {
      showSplits = e.target.checked;
      if (!showSplits) $('sdSplit').hidden = true;
      try { localStorage.setItem('sd.splitsOn', JSON.stringify(showSplits)); } catch {}
    });
    $('sdReplayOpen').addEventListener('click', () => openReplay(V()));
    stage = $('sdStage'); stage.style.touchAction = 'none';
    // the stage fills the window, upright or on its side; the buttons float over its bottom edge
    Kit.fit(stage, { fill: true, min: 260, maxAspect: 2.4 });
    stage.addEventListener('pointerdown', (e) => {
      if (drag || e.button !== 0 || e.target.closest?.('button,input,#sdReplay')) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, low: e.clientY, at: e.timeStamp };
      stage.setPointerCapture?.(e.pointerId);
      steerFrom(e);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (tubeRun()) {   // a quick swipe up jumps; the finger has to come down again before the next one
        if (e.clientY > drag.low) drag.low = e.clientY;
        else if (drag.low - e.clientY > 28) { drag.low = e.clientY; jump(); }
      }
      steerFrom(e);
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      // 🌀 a tap (no drag) jumps too
      if (tubeRun() && e.type === 'pointerup' && e.timeStamp - drag.at < 300 && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 10) jump();
      drag = null;
      $('sdStick').hidden = true;
      keySteer();
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(event, end);
    let boostTap = 0;
    $('sdBoost').addEventListener('pointerdown', (e) => { e.preventDefault(); boostTap = performance.now(); boost(); });
    $('sdBoost').addEventListener('click', () => { if (performance.now() - boostTap > 600) boost(); });
    let jumpTap = 0;
    $('sdJump').addEventListener('pointerdown', (e) => { e.preventDefault(); jumpTap = performance.now(); jump(); });
    $('sdJump').addEventListener('click', () => { if (performance.now() - jumpTap > 600) jump(); });
    $('sdTilt').addEventListener('click', toggleTilt);
    $('sdTilt').hidden = !('DeviceOrientationEvent' in window) || !matchMedia('(pointer: coarse)').matches;   // #1993 phones and tablets only
    $('sdRecenter').addEventListener('click', () => { if (!tiltOn) return; tiltZero = null; setSteer(0, 0, true); ctx.toast('Tilt recentered.'); });   // #1248
    const pickPerk = (perk) => { if (S?.phase === 'playing') ctx.input({ perk }, true); $('sdPerks').hidden = true; };
    $('sdPerks').addEventListener('click', (e) => { const b = e.target.closest('[data-perk]'); if (!b) return; e.stopPropagation(); pickPerk(b.dataset.perk); });
    keyDown = (e) => {
      if (e.target?.closest?.('input,textarea,select')) return;
      if (replayOpen) {
        if (e.code === 'Escape') { e.preventDefault(); closeReplay(); return; }
        if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) $('sdRepPlay')?.click(); return; }
      }
      if (tubeRun() && ['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); if (!e.repeat) jump(); }
      else if (tubeRun() && ['KeyB', 'ShiftLeft', 'ShiftRight'].includes(e.code)) { e.preventDefault(); if (!e.repeat) boost(); }
      else if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code)) { e.preventDefault(); keys.add(e.code); if (!drag) keySteer(); }
      else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) boost(); }
      else if (!$('sdPerks').hidden && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) { e.preventDefault(); if (!e.repeat) pickPerk(['magnet', 'wide', 'shield'][Number(e.code[5]) - 1]); }   // #1246: 1/2/3 hotkeys for perks
    };
    keyUp = (e) => { if (keys.delete(e.code) && !drag) keySteer(); };
    addEventListener('keydown', keyDown); addEventListener('keyup', keyUp); addEventListener('blur', clearSteering);
    gfxHandler = () => { if (gl && stage?.isConnected) revive3d(); };
    addEventListener('gfxchange', gfxHandler);
    ro = window.ResizeObserver ? new ResizeObserver(() => (gl || flat)?.resize()) : null; ro?.observe(stage);
    GL3.load().then(() => { three = 'ok'; if(stage.isConnected)revive3d(); }).catch(() => { three = 'no'; }).finally(() => { if (stage.isConnected) ensureView(); });
    raf = requestAnimationFrame(loop);
  }

  const windBed = (K, dst) => {
    const A = K.ctx, src = K.loopSrc('pink'), bp = A.createBiquadFilter(), g = A.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 320; bp.Q.value = 0.7; g.gain.value = 0;
    src.connect(bp).connect(g).connect(dst);
    return {
      set(l) {
        g.gain.setTargetAtTime(l > 0 ? 0.045 * Math.min(1.8, l) : 0, A.currentTime, 0.25);
        bp.frequency.setTargetAtTime(320 + 520 * Math.max(0, l - 0.6), A.currentTime, 0.25);
      },
      stop() { try { src.stop(); } catch {} },
    };
  };
  function unmount() { clearTimeout(steerTimer); clearTimeout(fanfareT); fanfareT = 0; hyperAt = 0; cancelAnimationFrame(raf); ro?.disconnect(); removeEventListener('blur',clearSteering); removeEventListener('keydown',keyDown); removeEventListener('keyup',keyUp); removeEventListener('gfxchange',gfxHandler); if(tiltHandler)removeEventListener('deviceorientation',tiltHandler); tiltHandler=null;tiltOn=false;tiltZero=null;window.Snd?.bed('sd.wind').set(0);gl?.dispose(); gl = flat = null; }
  function clearSteering() {
    drag = null;
    keys.clear();
    $('sdStick').hidden = true;
    setSteer(0, 0, true);
  }
  function steerFrom(e) {
    const r = stage.getBoundingClientRect(), reach = 30 / (typeof steerSens === 'number' ? steerSens : 1);
    let dx=e.clientX-drag.x, dy=e.clientY-drag.y; const m0=Math.hypot(dx,dy);
    if (m0>reach) { drag.x+=dx/m0*(m0-reach); drag.y+=dy/m0*(m0-reach); dx=e.clientX-drag.x; dy=e.clientY-drag.y; }  // the stick follows your thumb, so turning back is instant
    if (tubeRun()) { drag.y = e.clientY; dy = 0; }   // #1991 Tube Runner only turns: the stick is a left-right bar
    const mag=Math.hypot(dx,dy), scale=mag>reach?reach/mag:1, dead=mag<3?0:1, x=dead*dx*scale/reach, z=dead*dy*scale/reach;
    $('sdStick').hidden = false; $('sdStick').classList.toggle('bar', tubeRun()); $('sdStick').style.left = `${drag.x-r.left}px`; $('sdStick').style.top = `${drag.y-r.top}px`;
    $('sdStick').firstElementChild.style.transform = `translate(${dx*scale}px,${dy*scale}px)`; setSteer(x,z);
  }
  function keySteer() { let x=0,z=0; for (const k of keys) { if (k==='ArrowLeft'||k==='KeyA')x--; if(k==='ArrowRight'||k==='KeyD')x++; if(k==='ArrowUp'||k==='KeyW')z--; if(k==='ArrowDown'||k==='KeyS')z++; } if (tubeRun()) z = 0;   // #1992 up/down don't steer round the tube, so they mustn't slow the turn
    const n=Math.hypot(x,z)||1; setSteer(x/n,z/n,true); }
  let steerTimer=0;
  function setSteer(x,z,force=false) {
    sx=x; sz=z; if (S?.phase !== 'playing' || S.paused) return;
    const now=performance.now(), wait=33-(now-sentAt);
    clearTimeout(steerTimer); steerTimer=0;
    if (force||wait<=0) { sentAt=now; ctx.input({sx:+x.toFixed(2),sz:+z.toFixed(2)}); return; }
    steerTimer=setTimeout(()=>{ steerTimer=0; sentAt=performance.now(); if (S?.phase === 'playing' && !S.paused) ctx.input({sx:+sx.toFixed(2),sz:+sz.toFixed(2)}); },wait);  // never drop the latest position
  }
  function jump() { if (tubeRun() && S?.phase === 'playing' && !S.paused) ctx.input({ jump: true }, true); }
  function boost() { if (S?.phase === 'playing' && !S.paused) ctx.input({sx:+sx.toFixed(2),sz:+sz.toFixed(2),boost:true},true); }
  async function toggleTilt() {
    if (tiltOn) { tiltOn=false; tiltZero=null; if(tiltHandler)removeEventListener('deviceorientation',tiltHandler); tiltHandler=null; $('sdTilt').classList.remove('primary'); $('sdTilt').textContent='📱 Tilt'; delete $('sdTilt').dataset.t; $('sdRecenter').hidden=true; if(!drag)keySteer(); return; }
    if (!('DeviceOrientationEvent' in window)) { ctx.toast('Tilt controls are not available on this device.'); return; }
    try { if (typeof DeviceOrientationEvent.requestPermission === 'function' && await DeviceOrientationEvent.requestPermission() !== 'granted') { ctx.toast('Tilt permission was not granted.'); return; } }
    catch { ctx.toast('Tilt controls could not be enabled.'); return; }
    tiltOn=true; $('sdTilt').classList.add('primary'); $('sdRecenter').hidden=false;
    /* #2538 tilt lagged: every sensor event (60/s, never still) rewrote the button and posted a new steer, so input
       requests queued back to back. Now the reading is eased and given a small dead zone, read the way the screen is
       turned, sent only when it really changes, and the degree readout updates a few times a second. */
    let tx0=0,tz0=0,tAngle=null,tLabelAt=0;
    tiltHandler=(e)=>{if(drag||keys.size||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
      const ang=((screen.orientation?.angle??window.orientation??0)+360)%360;
      const gx=ang===90?e.beta:ang===270?-e.beta:ang===180?-e.gamma:e.gamma, gz=ang===90?-e.gamma:ang===270?e.gamma:ang===180?-e.beta:e.beta;
      if(!tiltZero||tAngle!==ang){tiltZero={x:gx,y:gz};tAngle=ang;tx0=tz0=0;}
      const dz=(v)=>Math.abs(v)<1.5?0:v-Math.sign(v)*1.5;   /* hand tremor is not a steer */
      tx0+=(dz(gx-tiltZero.x)-tx0)*.5; tz0+=(dz(gz-tiltZero.y)-tz0)*.5;
      const now=performance.now();
      if(now-tLabelAt>200){tLabelAt=now;const tx=Math.round(tx0),b=$('sdTilt');if(b&&b.dataset.t!==String(tx)){b.dataset.t=tx;b.textContent=`📱 ${tx>2?'▶':tx<-2?'◀':'●'} ${Math.abs(tx)}°`;}}
      const q=(v)=>Math.round(Math.max(-1,Math.min(1,v))*25)/25, x=q(tx0/(22/steerSens)), z=q(tz0/(23/steerSens));
      if(x!==sx||z!==sz)setSteer(x,z);};
    addEventListener('deviceorientation',tiltHandler);
  }

  function ensureView() {
    if (gl || flat || !stage?.isConnected) return;
    if (three === 'ok' && window.THREE) { revive3d(); return; }
    if (three === 'no') flat = makeFlat();
  }
  function revive3d(){
    GL3.revive(stage,{build:()=>{gl?.dispose();gl=null;gl=make3d();flat?.dispose?.();flat=null;return gl;},flat:()=>{flat ||= makeFlat();},unflat:()=>{flat?.dispose?.();flat=null;}});
  }
  function make3d() {
    const T=THREE, scene=new T.Scene(); scene.background=new T.Color('#11132b'); scene.fog=new T.FogExp2('#11132b',.012);
    const camera=new T.PerspectiveCamera(63,1,.1,260); // sharpness: never above the screen's own pixel ratio (a 1× desktop drew 2.9× the pixels it showed), and a whole-window
    // stage stays within ~2.4 M pixels; GL3's adaptive resolution drops it further if frames run slow
    const cap=Math.max(.75,Math.min(1.7,devicePixelRatio||1,Math.sqrt(2.4e6/Math.max(1,(stage.clientWidth||320)*(stage.clientHeight||400)))));
    const renderer=GL3.renderer({alpha:false},{cap,min:Math.min(cap,.7),onLost:()=>revive3d()}); if(!renderer)throw Error('no renderer');
    stage.prepend(renderer.domElement);
    const world=GL3.stage(renderer,scene,{hemi:false,key:false,exposure:1.05});
    const low=window.gfxLevel?.()==='low';
    const reduceMotion=matchMedia?.('(prefers-reduced-motion: reduce)').matches;   // #1990 no lightning flashes
    // a round soft-edged dot, shared by the glows, trails and sparks
    const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');if(g){const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'#ffffffaa');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);}return new T.CanvasTexture(c);})();
    // tunnel wall panels: dark tiles with thin bright seams (tinted per course through the material colour)
    const panelTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');if(g){g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#9aa6d8';g.fillRect(0,0,128,5);g.fillRect(0,0,5,128);g.fillStyle='#c9d2ff';g.fillRect(58,58,12,12);}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,30);return t;})();
    const hemi=new T.HemisphereLight(0x9adfff,0x202044,1.5);scene.add(hemi);
    const key=new T.DirectionalLight(0xffe8b5,2.0); key.position.set(-7,12,12); scene.add(key);
    const headlamp=new T.SpotLight(0xdaf6ff,0,58,Math.PI/4,0.55,1.1); scene.add(headlamp,headlamp.target);   // #1239: forward headlamp in dark stretches
    const shaft=new T.Group(); scene.add(shaft);
    const farGlow=new T.Sprite(new T.SpriteMaterial({map:dot,color:0x6cecff,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,fog:false}));farGlow.scale.set(60,40,1);scene.add(farGlow);
    const wallMat=new T.MeshStandardMaterial({color:0x222b53,map:panelTex,emissive:0x000000,emissiveMap:panelTex,roughness:.72,metalness:.16,side:T.DoubleSide});
    // 🥚 a round tunnel (an ellipse, like the physics wall) that rides with you; the panels scroll past so you feel the fall
    const walls=new T.Group();scene.add(walls);const tunGeo=new T.CylinderGeometry(1,1,240,48,60,true);tunGeo.rotateX(Math.PI/2);const tunnel=new T.Mesh(tunGeo,wallMat);tunnel.scale.set(9.3,6.4,1);tunnel.position.z=-90;tunnel.frustumCulled=false;walls.add(tunnel);
    const tunBase=tunGeo.attributes.position.array.slice();let tunBent=false;   // 🐍 the tube's straight shape; each frame it bends along the shaft
    function bendTunnel(v,depth){const pa=tunGeo.attributes.position.array,sx=tunnel.scale.x,sy=tunnel.scale.y,on=!!(v.bends&&v.bends.length>1)&&v.style!=='runner';if(!on&&!tunBent)return;let lz=NaN,bx=0,by=0;
      for(let i=0;i<pa.length;i+=3){if(!on){pa[i]=tunBase[i];pa[i+1]=tunBase[i+1];continue;}const z=tunBase[i+2];if(z!==lz){lz=z;const b=bendAt(v,depth+90-z);bx=b[0]/sx;by=b[1]/sy;}pa[i]=tunBase[i]+bx;pa[i+1]=tunBase[i+1]+by;}
      tunBent=on;tunGeo.attributes.position.needsUpdate=true;}
    const GRID=11,gridRings=[];
    for(let z=-2;z<20;z++){const g=new T.Mesh(new T.TorusGeometry(9,.05,4,64),new T.MeshBasicMaterial({color:0x6179c7,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));g.position.z=-z*GRID;g.scale.y=.69;g.userData.k=z;shaft.add(g);gridRings.push(g);}
    // speed streaks: bright dashes that rush past, so you can feel how fast you fall and how deep you are
    const NS=110,streakPos=new Float32Array(NS*6),streakSeed=[];for(let i=0;i<NS;i++){const a=Math.random()*6.283,r=2.5+Math.random()*5.5;streakSeed.push([Math.cos(a)*r*1.5,Math.sin(a)*r*.75,Math.random()*220]);}
    const streakGeo=new T.BufferGeometry();streakGeo.setAttribute('position',new T.BufferAttribute(streakPos,3));
    const streaks=new T.LineSegments(streakGeo,new T.LineBasicMaterial({color:0xaefcff,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));streaks.frustumCulled=false;scene.add(streaks);
    // Depth-closing bracket around the next upcoming ring so players can judge arrival timing (#2528)
    const depthCueMat=new T.MeshBasicMaterial({color:0x7ef4ff,transparent:true,opacity:.72,blending:T.AdditiveBlending,depthWrite:false});
    const depthCue=new T.Mesh(new T.TorusGeometry(2.3,.048,6,36),depthCueMat);depthCue.visible=false;scene.add(depthCue);
    // Depth-closing warning diamond around an imminent in-path hazard (#2528)
    const hzCueMat=new T.MeshBasicMaterial({color:0xff5a73,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false});
    const hzCue=new T.Mesh(new T.TorusGeometry(1.75,.065,4,4),hzCueMat);hzCue.visible=false;scene.add(hzCue);
    // 💥 a wrecked ship blows up: a fireball that swells and fades, and a hot flash
    const blasts=[],wreckSeen=[];
    function blast(x,y,z){for(const [c,big,ms] of [[0xffb03a,9,900],[0xfff1c0,4.5,420],[0xff4b2b,12,1200]]){const sp=new T.Sprite(new T.SpriteMaterial({map:dot,color:c,transparent:true,opacity:1,blending:T.AdditiveBlending,depthWrite:false}));sp.position.set(x,y,z);sp.scale.setScalar(.5);scene.add(sp);blasts.push({sp,big,ms,t:performance.now()});}}
    function tickBlasts(){const now=performance.now();for(let j=blasts.length-1;j>=0;j--){const b=blasts[j],k=(now-b.t)/b.ms;if(k>=1){scene.remove(b.sp);b.sp.material.dispose();blasts.splice(j,1);continue;}b.sp.scale.setScalar(.5+b.big*Math.sqrt(k));b.sp.material.opacity=1-k*k;}}
    const gateMat=new T.MeshStandardMaterial({color:0x6cecff,emissive:0x159dcc,emissiveIntensity:2.8,metalness:.18,roughness:.2});
    // ✴️ a spinning four-blade star: clearly a hazard, nothing like a ring you fly through
    const starShape=new T.Shape();for(let q=0;q<8;q++){const a=q*Math.PI/4,r=q%2?.55:1.5;q?starShape.lineTo(Math.cos(a)*r,Math.sin(a)*r):starShape.moveTo(r,0);}starShape.closePath();const starGeo=new T.ExtrudeGeometry(starShape,{depth:.25,bevelEnabled:false});starGeo.translate(0,0,-.12);
    const hazardMats=[0xff576f,0xffb843,0xc477ff,0xff1f3d,0xff8a2b,0x4de6ff,0x4de6ff,0xff9a3a,0xff9a3a,0xff9a3a,0xff9a3a].map(c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.3,metalness:.2,roughness:.32}));
    const streamMat=new T.MeshBasicMaterial({color:0x6cf5d5,transparent:true,opacity:.45});
    // 🌀 lines running along the tube's wall, so you can see the surface you ride and which way you're turning
    const lanePos=new Float32Array(24*6);for(let i=0;i<24;i++){const a=i*Math.PI/12;lanePos.set([Math.cos(a),Math.sin(a),30,Math.cos(a),Math.sin(a),-190],i*6);}
    const laneGeo=new T.BufferGeometry();laneGeo.setAttribute('position',new T.BufferAttribute(lanePos,3));
    const lanes=new T.LineSegments(laneGeo,new T.LineBasicMaterial({color:0x7f9cff,transparent:true,opacity:.34,blending:T.AdditiveBlending,depthWrite:false}));lanes.visible=false;lanes.frustumCulled=false;scene.add(lanes);
    // 🌀 your ship's shadow on the tube wall: how high you are
    const shadow=new T.Mesh(new T.CircleGeometry(.95,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide}));shadow.visible=false;scene.add(shadow);
    const playerMeshes=[]; const divers=new T.Group(); scene.add(divers);
    const ringMeshes=[],hazardMeshes=[],streamMeshes=[],coinMeshes=[];
    let ringTether=null;
    const charmMat=new T.MeshStandardMaterial({color:0x7dff9a,emissive:0x2ad86a,emissiveIntensity:1.6,metalness:.3,roughness:.3});
    const shortcutMat=new T.MeshStandardMaterial({color:0xffb4ff,emissive:0xc31fc9,emissiveIntensity:2.1,metalness:.2,roughness:.25});
    const shortcutRingGeo=new T.TorusGeometry(.95,.075,8,24),shortcutRingMat=new T.MeshBasicMaterial({color:0xffffff});
    const extraMeshes=[];
    const coinGeo=new T.CylinderGeometry(.5,.5,.12,16),gemGeo=new T.OctahedronGeometry(.62),coinMat=new T.MeshStandardMaterial({color:0xffd34d,emissive:0xd89a00,emissiveIntensity:1.6,metalness:.5,roughness:.25}),gemMat=new T.MeshStandardMaterial({color:0x6ff0ff,emissive:0x00b4d8,emissiveIntensity:2.2,metalness:.2,roughness:.1});
    // A diver is a swept wing (an arrow seen from the chase camera) with a round helmet; yours also has a
    // glowing disc in your colour under it, a light trail behind and a "YOU" tag that stays in front of rings.
    const wingShape=new T.Shape();wingShape.moveTo(0,-1.05);wingShape.lineTo(1.1,.55);wingShape.lineTo(.34,.3);wingShape.lineTo(0,.62);wingShape.lineTo(-.34,.3);wingShape.lineTo(-1.1,.55);wingShape.closePath();
    const wingGeo=new T.ExtrudeGeometry(wingShape,{depth:.12,bevelEnabled:false});wingGeo.rotateX(Math.PI/2);wingGeo.translate(0,.06,0);
    const bubbleGeo=new T.SphereGeometry(1.45,20,14),headGeo=new T.SphereGeometry(.3,14,10),haloGeo=new T.RingGeometry(1.3,1.55,40),discGeo=new T.CircleGeometry(1.3,40),trailGeo=new T.ConeGeometry(.42,2.6,10,1,true);trailGeo.rotateX(Math.PI/2);trailGeo.translate(0,0,1.75);
    function nameTag(text,bg,fg,scale=1.5){const c=document.createElement('canvas');c.width=192;c.height=64;const g=c.getContext('2d');if(g){g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(6,10,180,44,22):g.rect(6,10,180,44);g.fill();g.fillStyle=fg;g.font='900 28px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,96,33);}
      const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const sp=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));sp.scale.set(scale*1.2,scale*.4,1);sp.position.set(0,1.25,0);sp.renderOrder=12;return sp;}
    function makeDiver(i,mine){const col=color(i),g=new T.Group();
      const wing=new T.Mesh(wingGeo,new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:mine?.75:.3,roughness:.35,metalness:.1,side:T.DoubleSide}));
      const head=new T.Mesh(headGeo,new T.MeshStandardMaterial({color:mine?0xffffff:0xdfe6ff,emissive:mine?0xffffff:0x000000,emissiveIntensity:mine?.35:0,roughness:.3}));head.position.set(0,.22,-.35);const body=new T.Group();body.add(wing,head);body.rotation.x=-.7;g.add(body);g.userData.wing=wing;
      const bub=new T.Mesh(bubbleGeo,new T.MeshBasicMaterial({color:0x7fe3ff,transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));bub.visible=false;g.add(bub);g.userData.bubble=bub;   // pitched nose-down so the chase camera sees the arrow, not an edge
      if(mine){const trail=new T.Mesh(trailGeo,new T.MeshBasicMaterial({color:col,transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending}));g.add(trail);g.add(nameTag('YOU','#ffffffee','#17223d'));}
      else{g.scale.setScalar(.8);const nm=(ctx.player(snap?.seats?.[i])?.name||`P${i+1}`).slice(0,8);g.add(nameTag(nm,col,'#11132b',1.3));}
      return g;}
    const TL=low?0:22,trails=[];
    function makeTrail(i){const pos=new Float32Array(TL*3),col=new Float32Array(TL*3),c=new T.Color(color(i)),geo=new T.BufferGeometry();for(let k=0;k<TL;k++){const f=1-k/TL;col.set([c.r*f,c.g*f,c.b*f],k*3);}geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3));const pts=new T.Points(geo,new T.PointsMaterial({size:i===me()?.55:.38,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;scene.add(pts);return {pts,pos,n:0};}
    function buildCourse(v){
      for(const o of ringMeshes){o.geometry?.dispose?.();o.material?.dispose?.();o.userData.glow?.material?.dispose?.();if(o.userData.orb){o.userData.orb.geometry?.dispose?.();o.userData.orb.material?.dispose?.();}o.parent?.remove(o);}
      for(const o of hazardMeshes){if(o.geometry&&o.geometry!==starGeo)o.geometry.dispose();for(const c of o.children)c.material?.dispose?.();o.parent?.remove(o);}
      for(const o of streamMeshes){o.geometry?.dispose?.();if(o.material&&o.material!==streamMat)o.material.dispose();if(o.userData.chev){o.userData.chev.geometry?.dispose?.();o.userData.chev.material?.dispose?.();}o.parent?.remove(o);}
      for(const o of coinMeshes) o.parent?.remove(o);
      if(ringTether){scene.remove(ringTether);ringTether.geometry.dispose();ringTether.material.dispose();ringTether=null;}
      ringMeshes.length=hazardMeshes.length=streamMeshes.length=coinMeshes.length=0;
      for(const [d,x,y,k] of v?.coins||[]){const o=new T.Mesh(k?gemGeo:coinGeo,k===2?charmMat:k===3?shortcutMat:k?gemMat:coinMat);if(k===2)o.scale.setScalar(.8);if(k===3){o.scale.y=1.35;o.add(new T.Mesh(shortcutRingGeo,shortcutRingMat));}o.position.set(x,y,-d);if(!k)o.rotation.x=Math.PI/2;o.userData={depth:d,gem:!!k,kind:k};scene.add(o);coinMeshes.push(o);}
      for(let i=0;i<(v?.rings||[]).length;i++){const [d,x,y,m]=v.rings[i],gold=m>1,o=new T.Mesh(new T.TorusGeometry((v?.style==='runner'?.82:gold?1:.88)*(v?.ringR||2.05),.15,12,48),gateMat.clone());if(gold){o.material.color.set(0xffdd79);o.material.emissive.set(0xffae36);}o.material.emissiveIntensity=gold?3.5:2.8;o.position.set(x,y,-d);o.userData.depth=d;o.userData.gold=gold;o.userData.i=i;o.userData.bx=x;o.userData.by=y;if(!low){const gl2=new T.Sprite(new T.SpriteMaterial({map:dot,color:gold?0xffc24a:0x6cecff,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false}));gl2.scale.setScalar(gold?6.4:5.6);o.add(gl2);o.userData.glow=gl2;if(gold){const orb=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(18),3)),new T.PointsMaterial({size:.45,map:dot,color:0xffe9a0,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));orb.frustumCulled=false;o.add(orb);o.userData.orb=orb;}}scene.add(o);ringMeshes.push(o);}
      for(const o of extraMeshes){o.traverse?.(c=>{c.geometry?.dispose?.();if(c.material){c.material.map?.dispose?.();c.material.dispose?.();}});o.parent?.remove(o);}extraMeshes.length=0;
      // Environmental landmarks (#2528): checkpoint portals at 180/360/540m and finish portal at length
      const tubedBuild=v?.style==='runner',lRad=tubedBuild?(v?.wall||6)+1.05:8.7,lSy=tubedBuild?1:0.68;
      for(const [ld,lcol,ltxt] of [[180,0x6cf5d5,'CP 1 · 180m'],[360,0x6cf5d5,'CP 2 · 360m'],[540,0x6cf5d5,'CP 3 · 540m'],[v?.length||720,0xffe17d,'🏁 FINISH']]){
        const fin=ld>=(v?.length||720),portal=new T.Mesh(new T.TorusGeometry(lRad,fin?.16:.11,8,56),new T.MeshBasicMaterial({color:lcol,transparent:true,opacity:fin?.85:.62,blending:T.AdditiveBlending,depthWrite:false}));
        portal.scale.set(1,lSy,1);portal.position.set(0,0,-ld);portal.userData.depth=ld;
        const tag=nameTag(ltxt,fin?'#ffe17dee':'#0d2638dd',fin?'#161224':'#9affea',fin?2.1:1.6);
        tag.position.set(0,lRad*lSy*.86,0);tag.scale.set(tag.scale.x,tag.scale.y/lSy,1);portal.add(tag);
        scene.add(portal);extraMeshes.push(portal);
      }
      // #2164.1 the risky twin rings (small, magenta, double points); #2164.13 the final bonus gates; #2164.3 the tunnel
      for(const [d,x,y] of v?.alts||[]){const o=new T.Mesh(new T.TorusGeometry(.75,.11,10,36),new T.MeshStandardMaterial({color:0xff5fd2,emissive:0xff2fb0,emissiveIntensity:2.6}));o.position.set(x,y,-d);o.userData.depth=d;scene.add(o);extraMeshes.push(o);}
      for(const [d,x,y,p] of v?.finals||[]){const o=new T.Mesh(new T.TorusGeometry(.9,.1,10,32),new T.MeshStandardMaterial({color:p>15?0xffe17d:0xfff6c0,emissive:p>15?0xffae36:0xffd27a,emissiveIntensity:2.4}));o.position.set(x,y,-d);scene.add(o);extraMeshes.push(o);}
      for(const [t0,t1,td] of low?[]:v?.tunnels||[])for(let k=0;k<24;k++){const dd=t0+(t1-t0)*k/24,dir=Math.floor((dd-t0)/12)%2===0?td:-td,o=new T.Mesh(new T.ConeGeometry(.22,.6,6),new T.MeshBasicMaterial({color:0x9affd8,transparent:true,opacity:.55,depthWrite:false}));o.rotation.z=dir>0?-Math.PI/2:Math.PI/2;o.position.set(((k*3.1)%10)-5,((k*1.7)%6)-3,-dd);o.userData={tun:dir};scene.add(o);extraMeshes.push(o);}
      if(ringMeshes.length>=2){   // #1238: faint 3D guide tether connecting consecutive rings
        const tg=new T.BufferGeometry(),tp=new Float32Array(ringMeshes.length*3);
        ringMeshes.forEach((o,i)=>{const b=bendAt(v,o.userData.depth);o.userData.bb=b;tp[i*3]=o.position.x+b[0];tp[i*3+1]=o.position.y+b[1];tp[i*3+2]=o.position.z;});
        tg.setAttribute('position',new T.BufferAttribute(tp,3));
        ringTether=new T.Line(tg,new T.LineBasicMaterial({color:0x6cecff,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending}));
        ringTether.frustumCulled=false;scene.add(ringTether);
      }
      for(const [d,x,y,k,p] of v?.hazards||[]){const g=k===0?starGeo:k===1?new T.CylinderGeometry(.82,.82,.3,12):k===3?new T.IcosahedronGeometry(1.1,1):k===4?new T.SphereGeometry(1.1,14,10):k>=7?new T.SphereGeometry(.5,10,8):new T.BoxGeometry(1.7,2.4,.35),o=new T.Mesh(g,hazardMats[k]);if(!low){const h=new T.Sprite(new T.SpriteMaterial({map:dot,color:hazardMats[k].color,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false}));h.scale.setScalar(k===3?5:3.6);o.add(h);}o.position.set(x,y,-d);o.rotation.x=k===0||k>=5?0:Math.PI/2;o.userData={depth:d,phase:p,kind:k,baseX:x,baseY:y};scene.add(o);hazardMeshes.push(o);if(k===4){const rail=new T.Mesh(new T.BoxGeometry(8.8,.08,.08),new T.MeshBasicMaterial({color:0xff8a2b,transparent:true,opacity:.45}));rail.position.set(x,y,-d);scene.add(rail);streamMeshes.push(rail);}if(k===5){const frame=new T.Mesh(new T.BoxGeometry(6.8,.07,.07),new T.MeshBasicMaterial({color:0x4de6ff,transparent:true,opacity:.32}));frame.position.set(0,y,-d);scene.add(frame);streamMeshes.push(frame);}}
      for(const [d,x,y,dx,dy] of v?.streams||[]){const o=new T.Mesh(new T.TorusGeometry(2.1,.035,4,32),streamMat);o.position.set(x,y,-d);const len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,cs=new T.Shape();cs.moveTo(.48,0);cs.lineTo(-.24,.38);cs.lineTo(-.06,0);cs.lineTo(-.24,-.38);cs.closePath();const chev=new T.Mesh(new T.ShapeGeometry(cs),new T.MeshBasicMaterial({color:0x6cf5d5,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));chev.rotation.z=Math.atan2(uy,ux);o.add(chev);o.userData={chev,ux,uy};scene.add(o);streamMeshes.push(o);}for(const [g0,g1,gd] of low?[]:v?.gusts||[])for(let k=0;k<16;k++){const o=new T.Mesh(new T.BoxGeometry(3.2,.04,.04),new T.MeshBasicMaterial({color:0xbfefff,transparent:true,opacity:.35,depthWrite:false}));const dd=g0+(g1-g0)*((k*0.618)%1);o.position.set(0,((k*37)%11)/11*7-3.5,-dd);o.userData={gust:gd,gx:(k*5.3)%17};scene.add(o);streamMeshes.push(o);}
      for(const m of playerMeshes){divers.remove(m);m.traverse(o=>{if(o.material){o.material.map?.dispose();o.material.dispose();}});}
      playerMeshes.length=0;for(const t of trails){scene.remove(t.pts);t.pts.geometry.dispose();t.pts.material.dispose();}trails.length=0;
      for(let i=0;i<(v?.seats||[]).length;i++){const m=makeDiver(i,i===me());divers.add(m);playerMeshes.push(m);if(TL)trails.push(makeTrail(i));}
    }
    let seed=-1,vgLast=-1;
    const FOGGED=175;   // past this the fog has swallowed it (FogExp2 .012): not drawn, not animated
    function resize(){const w=stage.clientWidth||320,h=stage.clientHeight||400;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
    function render(v){if(!v||!Array.isArray(v.flyers)||!Array.isArray(v.seats))return; if(seed!==v.seed){seed=v.seed;buildCourse(v);warmUp();}
      const pal=v.course==='storm'?['#241428',0xffc16f]:v.course==='aurora'?['#08263c',0x8effe8]:['#11132b',0x6cecff];const course=v.course==='storm'?1:v.course==='aurora'?2:0;let bgc=pal[0];
      if(course===1&&!low&&!cameraCalm()){const ph=serverClock(v)%4.3;if(ph<.18)bgc=ph<.07||ph>.11?'#6a4f78':'#241428';}
      scene.background.set(bgc);scene.fog.color.set(bgc);gateMat.color.set(pal[1]);gateMat.emissive.set(pal[1]);
      if(course===2&&!low)wallMat.color.setHSL(.47+.08*Math.sin(performance.now()/4000),.55,.24);else wallMat.color.set(course===1?0x4a2a3c:0x222b53);hemi.color.set(course===1?0xffc79a:course===2?0x9affd8:0x9adfff);farGlow.material.color.set(pal[1]);
      const idx=viewIdx(),f=sample(idx),depth=f[0],px=f[1],py=f[2];farGlow.position.set(0,0,-depth-170);
      const nowS=serverClock(v),nowT=performance.now()/1000;
      const boosting=nowS<(f[13]||0),surging=nowS<(f[16]||0),shortcut=nowS<(f[24]||0),slinging=!!f[18],calm=cameraCalm();
      const hk=hyperRun===v.run&&hyperAt?Math.min(1,(performance.now()-hyperAt)/HYPER):1,hy=hk<1&&!calm?hk*hk:0;
      {const sp=Math.min(1,(12.5*(1+(v.ramp||0)*depth/(v.length||720))+(boosting?4:0)+(surging?2.5:0)+(shortcut?5:0)+(slinging?3.5:0))/21),rum=(v.stage==='race'&&!calm)?.025+.05*sp:0;   // 🌬️ falling: wind rumble, dynamic speed-FOV, and camera banking (disabled in calm/reduced-motion mode)
        const targetFov=calm||v.stage!=='race'?63:62+14*sp+hy*58;
        if(Math.abs(targetFov-camera.fov)>.05){camera.fov+=(targetFov-camera.fov)*.14;camera.updateProjectionMatrix();}
        streaks.material.opacity=calm?.2:hy?.95:boosting?.88:.3+.55*sp;
        const vg=calm?.2:Math.max(hy,boosting?.75:.22+.32*sp);if(Math.abs(vg-vgLast)>.02){vgLast=vg;stage.style.setProperty('--sdv',vg.toFixed(2));}
        if(v.style==='runner'){const a=roll(px,py),sa=Math.sin(a),ca=Math.cos(a);camera.up.set(-sa,ca,0);camera.position.set(sa*1.5+Math.sin(nowT*37)*rum,-ca*1.5+Math.sin(nowT*43)*rum,-depth+10.5);camera.lookAt(sa*3.3,-ca*3.3,-depth-9);}
        else{const cb=bendAt(v,depth-12),lb=bendAt(v,depth+12),mb=bendAt(v,depth);camera.up.set(0,1,0);camera.position.set(cb[0]+(px+mb[0]-cb[0])*.35+Math.sin(nowT*37)*rum,cb[1]+(py+mb[1]-cb[1])*.35+3.4+Math.sin(nowT*43)*rum,-depth+12);camera.lookAt(px+lb[0],py+lb[1],-depth-12);if(!calm)camera.rotation.z+=-(f[3]||0)*.012+Math.sin(nowT*1.3)*.008;}}
      const tubed=v.style==='runner',rim=(v.wall||6)+1.35;lanes.visible=tubed;lanes.position.z=-depth;lanes.scale.set(rim-.06,rim-.06,1);if(tubed){tunnel.scale.set(rim,rim,1);for(const g of gridRings)g.scale.set(rim/9.05,rim/9.05,1);}else{tunnel.scale.set(9.3,6.4,1);for(const g of gridRings)g.scale.set(1,.69,1);}
      shadow.visible=tubed&&idx>=0&&!f[9]&&v.stage!=='results';if(shadow.visible){const a=angleOf(px,py),w=(v.wall||6)+1.15,up=Math.max(0,(v.wall||6)-Math.hypot(px,py));shadow.position.set(Math.sin(a)*w,-Math.cos(a)*w,-depth);shadow.lookAt(0,0,-depth);shadow.scale.setScalar(1-Math.min(.45,up*.18));shadow.material.opacity=.6-Math.min(.25,up*.1);}
      walls.position.z=-depth;bendTunnel(v,depth);panelTex.offset.y=-depth/8;wallMat.emissive.setHex(v.style!=='runner'?0x000000:course===1?0x2c1424:course===2?0x0c2e2c:0x18214c);   // 🌀 the wall you ride glows a little, all the way round
      shaft.position.z=-(depth-depth%GRID);   // the hoops are fixed in the tunnel: they stream past you in steps of 11
      const baseK=Math.floor(depth/GRID);curDepth=depth;
      const nextRing=ringMeshes.find(o=>o.userData.depth>depth);   // #1988 the ring you're lining up breathes brighter
      if(nextRing&&idx>=0&&!f[9]&&v.stage==='race'){
        const dz=nextRing.userData.depth-depth;
        depthCue.visible=dz>0&&dz<45&&!dark(v,nextRing.userData.depth,dz);
        if(depthCue.visible){depthCue.position.copy(nextRing.position);depthCue.scale.setScalar(1+.75*(dz/45));depthCueMat.color.setHex(dz<12?0xffd34d:0x7ef4ff);depthCueMat.opacity=.32+.55*(1-dz/45);}
      }else depthCue.visible=false;
      const hzNext=idx>=0&&!f[9]&&v.stage==='race'?hazardAhead(v,depth,px,py):null;
      if(hzNext&&hzNext.dist<36){
        hzCue.visible=true;hzCue.position.set(hzNext.x,hzNext.y,-hzNext.depth);hzCue.scale.setScalar(1+.65*(hzNext.dist/36));hzCue.rotation.z=nowT*2.2;hzCueMat.opacity=.35+.55*(1-hzNext.dist/36);
      }else hzCue.visible=false;
      for(const o of ringMeshes){const t=o.userData.pulse?(performance.now()-o.userData.pulse)/500:1,k=t<1?1-t:0,nx=o===nextRing&&idx>=0&&!f[9];if(k||o.userData.lit||nx||o.userData.nx){const b=nx?.55+.45*Math.sin(nowT*7):0;o.scale.setScalar(1+.7*k+.06*b);o.material.emissiveIntensity=(o.userData.gold?3.5:2.8)+6*k+2.2*b;o.userData.lit=k>0;o.userData.nx=nx;}if(o.userData.orb&&Math.abs(o.userData.depth-depth)<70){const q=o.userData.orb.geometry.attributes.position.array;for(let j=0;j<6;j++){const a=nowT*1.8+j*1.047;q[j*3]=Math.cos(a)*2.05;q[j*3+1]=Math.sin(a)*2.05;q[j*3+2]=0;}o.userData.orb.geometry.attributes.position.needsUpdate=true;}
        if(o.userData.glow)o.userData.glow.material.opacity=.24+.1*Math.sin(nowT*3+o.userData.depth)+.5*k;}
      for(const g of gridRings){const k=g.userData.k+baseK,m=g.material,rib=k%4===0,gb=tubed?B0:bendAt(v,k*GRID);g.position.x=gb[0];g.position.y=gb[1];
        if(course===1)m.color.setHSL(rib?.08:.86,.78,rib?.62:.48);
        else if(course===2)m.color.setHSL((((k*.045+nowT*.06)%1)+1)%1,.82,.58);
        else m.color.setHSL(rib?.13:.56,rib?.85:.68,rib?.66:.54);
        m.opacity=(rib?.28:.16)+.38*Math.max(0,1-(g.userData.k*GRID-depth%GRID)/200);}
      const len=(boosting?7.2:3.2+3*Math.min(1,depth/(v.length||720)))+hy*46;for(let i=0;i<NS;i++){const [sx1,sy1,z0]=streakSeed[i],sx0=tubed?sx1*.53:sx1,sy0=tubed?sy1*1.06:sy1,rel=((z0-depth)%220+220)%220,zz=-depth-rel+12,sb=tubed?B0:bendAt(v,-zz);streakPos.set([sx0+sb[0],sy0+sb[1],zz,sx0+sb[0],sy0+sb[1],zz-len],i*6);}
      streakGeo.attributes.position.needsUpdate=true;
      const pulse=1+Math.sin(performance.now()/260)*.06;
      const svW=serverClock(v);
      for(let i=0;i<playerMeshes.length;i++){const a=sample(i),o=playerMeshes[i],wb=tubed?B0:bendAt(v,a[0]),wrecked=svW<(a[22]||0);o.position.set(a[1],a[2],-a[0]);o.visible=(!a[9]&&!wrecked)||(i===me()&&hy>0&&hy<1);
        if(wrecked&&wreckSeen[i]!==a[22]){wreckSeen[i]=a[22];if(!low||i===me())blast(a[1]+wb[0],a[2]+wb[1],-a[0]);}if(i===me()&&hy>0)o.position.z-=hy*140;o.rotation.z=tubed?angleOf(a[1],a[2]):-a[3]*.09;o.rotation.x=tubed?0:a[4]*.03;
        const tc=trailCol(i);if(tc&&trails[i]){trails[i].pts.material.vertexColors=false;trails[i].pts.material.color.set(tc);trails[i].pts.material.needsUpdate=!trails[i].tc;trails[i].tc=1;}
        const tr=trails[i];if(tr){const q=tr.pos;q.copyWithin(3,0,(TL-1)*3);q[0]=o.position.x+wb[0];q[1]=o.position.y+.1+wb[1];q[2]=o.position.z+1.2;tr.n=Math.min(TL,tr.n+1);tr.pts.geometry.attributes.position.needsUpdate=true;tr.pts.material.opacity=a[9]?0:((boosting&&i===idx)||a[17]||a[18]?1:.75);if(a[9]||hy>0)tr.n=0,q.fill(1e4);}
        for(const c of o.children)if(c.userData.halo)c.scale.setScalar(pulse);
        {const svT=serverClock(v),bub=o.userData.bubble,stun=svT<(a[11]||0)&&!a[9];if(bub){bub.visible=a[14]==='shield'&&!a[9];if(bub.visible){bub.scale.setScalar(1+.05*Math.sin(nowT*5));bub.material.opacity=.22+.08*Math.sin(nowT*3);}}   // #1987 🛡️ bubble, 💫 stun flash
          const wing=o.userData.wing;if(wing){const fl=stun?(Math.sin(nowT*28)>0?1:0):0;if(fl!==o.userData.fl){o.userData.fl=fl;wing.material.emissive.set(fl?0xff3355:color(i));wing.material.emissiveIntensity=fl?2.2:(i===me()?.75:.3);}o.children[0].rotation.z=stun?Math.sin(nowT*18)*.5:0;}}}
      const myDiver=idx>=0?playerMeshes[idx]:null, inDark=(v?.dark||[]).some(([a,b])=>depth>=a-15&&depth<=b);
      hemi.intensity+=( (inDark?.55:1.5) - hemi.intensity )*.12;
      key.intensity+=( (inDark?.7:2.0) - key.intensity )*.12;
      headlamp.intensity+=( (inDark&&myDiver?.visible?4.5:0) - headlamp.intensity )*.15;
      if(myDiver){headlamp.position.set(myDiver.position.x,myDiver.position.y,myDiver.position.z-.8);headlamp.target.position.set(myDiver.position.x,myDiver.position.y,myDiver.position.z-32);}
      const elapsed=serverClock(v)-(v.raceStarted||v.go||0);
      for(const o of coinMeshes){const rel=o.userData.depth-depth;o.visible=!o.userData.taken&&rel>0&&rel<120&&!dark(v,o.userData.depth,rel);if(o.visible){if(o.userData.gem){o.rotation.y=nowT*2.4;o.rotation.x=.4;}else o.rotation.z=nowT*3;}}
      for(const o of ringMeshes){const rel=o.userData.depth-depth;o.visible=rel>-16&&rel<FOGGED&&!dark(v,o.userData.depth,rel);if(!o.visible)continue;const dr=v.drifts?.[o.userData.i];if(dr){o.position.x=o.userData.bx+Math.sin(elapsed*dr[3]+dr[2])*dr[0];o.position.y=o.userData.by+Math.cos(elapsed*dr[3]*.8+dr[2])*dr[1];}}
      if(ringTether&&v.drifts){const tp=ringTether.geometry.attributes.position.array;ringMeshes.forEach((o,i)=>{const b=o.userData.bb||B0;tp[i*3]=o.position.x+b[0];tp[i*3+1]=o.position.y+b[1];});ringTether.geometry.attributes.position.needsUpdate=true;}
      for(const o of streamMeshes){const gu=o.userData.gust;if(gu)o.position.x=((o.userData.gx+gu*elapsed*11)%17+17)%17-8.5;if(o.userData.chev){const ph=((nowT*1.8)%1)-.5;o.userData.chev.position.set(o.userData.ux*ph*2.2,o.userData.uy*ph*2.2,0);o.userData.chev.material.opacity=.85*(1-Math.abs(ph)*1.6);}}for(const o of hazardMeshes){const {baseX,baseY,phase,kind}=o.userData,hr=o.userData.depth-depth;o.visible=hr>-16&&hr<FOGGED;if(!o.visible)continue;if(kind<5)o.rotation.z=elapsed*1.7+phase;if(o.children[0]){const ahead=o.userData.depth-depth,warn=ahead>0&&ahead<55?1-ahead/55:0;o.children[0].material.opacity=.3+.2*Math.sin(nowT*5+phase)+.35*warn;o.children[0].scale.setScalar((kind===3?5:3.6)*(1+warn*.9));}if(kind===2){o.position.x=baseX+Math.sin(elapsed*1.5+phase)*1.5;o.position.y=baseY+Math.cos(elapsed*1.1+phase)*1.1;}else if(kind===4){o.position.x=baseX+Math.sin(elapsed*1.9+phase)*4.4;o.position.y=baseY+Math.cos(elapsed*1.3+phase)*.6;}else if(kind===5||kind===6){o.position.x=baseX+(kind===5?1:-1)*2.4*(1+Math.sin(elapsed*1.6+phase))/2;}else if(kind>=7){const a=elapsed*1.4+phase,off=[-1.75,-.95,.95,1.75][kind-7];o.position.x=baseX+Math.cos(a)*off;o.position.y=baseY+Math.sin(a)*off*.8;}}
      for(const o of extraMeshes)if(o.userData.tun){o.position.x+=o.userData.tun*.08;if(o.position.x>6)o.position.x=-6;if(o.position.x<-6)o.position.x=6;}
      if(spAt){const k=(performance.now()-spAt)/450;if(k>=1){spAt=0;spPts.visible=false;}else{const m=playerMeshes[me()];if(m){const q=spGeo.attributes.position.array,mb=tubed?B0:bendAt(v,-m.position.z);for(let i=0;i<SP;i++){q[i*3]=m.position.x+mb[0]+spDir[i][0]*k*2.4;q[i*3+1]=m.position.y+mb[1]+spDir[i][1]*k*2.4;q[i*3+2]=m.position.z+spDir[i][2]*k*2.4;}spGeo.attributes.position.needsUpdate=true;spPts.material.opacity=1-k;spPts.visible=true;}}}
      tickBlasts();
      // 🐍 everything above was placed from the shaft's centre: shift it onto the bend for this frame's picture, then back
      const bent=[];if(!tubed&&v.bends&&v.bends.length>1){const put=(o)=>{if(!o.visible)return;const b=bendAt(v,-o.position.z);if(b===B0)return;o.position.x+=b[0];o.position.y+=b[1];bent.push(o,b);};
        for(const L of [ringMeshes,coinMeshes,hazardMeshes,streamMeshes,extraMeshes,playerMeshes])for(const o of L)put(o);put(depthCue);put(hzCue);put(headlamp);put(headlamp.target);put(farGlow);}
      GL3.tickShake?.(camera,.016);renderer.render(scene,camera);
      for(let j=0;j<bent.length;j+=2){bent[j].position.x-=bent[j+1][0];bent[j].position.y-=bent[j+1][1];}
    }
    function shake(a){if(!cameraCalm())GL3.shake?.(camera,a);}
    // 🪙 a little burst of sparks round your diver when you grab a coin (gold) or a gem (cyan)
    const SP=low?14:36,spDir=Array.from({length:SP},()=>{const a=Math.random()*6.283,b=Math.random()*3.1416;return [Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];});
    const spGeo=new T.BufferGeometry();spGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(SP*3),3));
    const spPts=new T.Points(spGeo,new T.PointsMaterial({size:.5,map:dot,color:0xffd34d,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));spPts.visible=false;spPts.frustumCulled=false;scene.add(spPts);
    let spAt=0;
    // #13 compile every material before the dive: the sparkle is hidden until the first coin, and building its
    // shader then stalled the picture just as the player picked something up
    function warmUp(){const was=spPts.visible;spPts.visible=true;renderer.compile?.(scene,camera);spPts.visible=was;}
    function sparkle(gem){spAt=performance.now();spPts.material.color.setHex(gem===3?0xffa040:gem===2?0xff4b5f:gem?0x6ff0ff:0xffd34d);}
    // (#235) threading a ring makes it flare: it swells, whitens and fades back over about half a second
    let curDepth=0;
    function pulse(){let best=null,bd=9;for(const o of ringMeshes){const d=Math.abs(o.userData.depth-curDepth);if(d<bd){bd=d;best=o;}}if(best)best.userData.pulse=performance.now();}
    function grabCoin(type){let best=null,bd=14;for(const o of coinMeshes){const k=o.userData.kind;if(o.userData.taken||!(type==='charm'?k===2:type?k===1||k===3:k===0))continue;const d=Math.abs(o.userData.depth-curDepth);if(d<bd){bd=d;best=o;}}if(best)best.userData.taken=true;}
    resize();return {resize,render,shake,pulse,sparkle,grabCoin,dispose(){renderer.domElement.remove();world.dispose?.();renderer.dispose();scene.traverse(o=>{o.geometry?.dispose?.();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});shortcutRingGeo.dispose();shortcutRingMat.dispose();shortcutMat.dispose();}};
  }

  function makeFlat() {
    const c=document.createElement('canvas');c.className='sd-canvas';stage.append(c);const x=c.getContext('2d');if(!x)return {resize(){},render(){},dispose(){c.remove();}};
    let flare=null,curD=0,takenSeed=-1;const trail=[],taken=new Set();
    function resize(){const r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);c.style.width=`${r.width}px`;c.style.height=`${r.height}px`;}
    // 🌀 the tube without 3D: looking down it, rolled so your ship is at the bottom; farther things are nearer the middle
    function renderTube(v){const w=c.width,h=c.height,idx=viewIdx(),f=sample(idx),unit=Math.min(w,h)*.074,cx=w/2,cy=h*.44,a0=roll(f[1],f[2]),dpr=Math.min(2,devicePixelRatio||1);
      const at=(d,px,pz)=>{const rel=d-f[0],k=13/(13+Math.max(-6,rel)*.8),a=angleOf(px,pz)-a0,r=Math.hypot(px,pz)*unit*k;return [cx+Math.sin(a)*r,cy+Math.cos(a)*r,k,rel];};
      x.fillStyle=v.course==='storm'?'#331b32':v.course==='aurora'?'#0a3448':'#151633';x.fillRect(0,0,w,h);
      x.lineWidth=dpr;for(let n=12;n>=0;n--){const rel=n*9-f[0]%9,k=13/(13+Math.max(-6,rel)*.8);x.strokeStyle=`rgba(130,152,255,${Math.max(.06,.45-rel/260)})`;x.beginPath();x.arc(cx,cy,(v.wall||6)*1.12*unit*k,0,Math.PI*2);x.stroke();}
      for(const ld of [180,360,540,v.length||720]){const rel=ld-f[0];if(rel<-4||rel>85)continue;const k=13/(13+Math.max(-6,rel)*.8),fin=ld>=(v.length||720);x.save();x.strokeStyle=fin?'#ffe17d':'#6cf5d5';x.globalAlpha=Math.min(1,(88-rel)/30)*.8;x.lineWidth=(fin?3:2)*dpr;x.beginPath();x.arc(cx,cy,(v.wall||6)*1.14*unit*k,0,Math.PI*2);x.stroke();x.restore();}
      const el=serverClock(v)-(v.raceStarted||v.go||0),svT=serverClock(v);
      const nextR=(v.rings||[]).find(r=>r[0]>f[0]);
      const things=[];
      if(takenSeed!==v.seed){takenSeed=v.seed;taken.clear();}
      (v.coins||[]).forEach(([d,a,b,k],i)=>{if(!taken.has(i))things.push([d,a,b,null,k?'gem':'coin']);});
      for(const [d,a,b,k] of v.hazards||[])things.push([d,a,b,null,'hazard',k]);
      (v.rings||[]).forEach((r)=>things.push([r[0],r[1],r[2],r===nextR,'ring',r[3]]));
      for(let i=0;i<v.flyers.length;i++){const p=sample(i);if(!p[9])things.push([p[0],p[1],p[2],p,'ship',i]);}
      if(idx>=0&&!f[9]){const a=angleOf(f[1],f[2]),wl=v.wall||6,up=Math.max(0,wl-Math.hypot(f[1],f[2]));things.push([f[0]+.01,Math.sin(a)*wl,-Math.cos(a)*wl,null,'shadow',up]);}   // #1989 your shadow on the wall: how high you are
      things.sort((p,q)=>q[0]-p[0]);   // far ones first
      for(const [d,a,b,meta,kind,extra] of things){const [sx2,sy2,k,rel]=at(d,a,b);if(rel<-5||rel>85)continue;const size=unit*k;x.globalAlpha=Math.min(1,(88-rel)/30);
        if(kind==='ring'){const rr=(v.ringR||1.4)*.85*size;x.strokeStyle=extra>1?'#ffe17d':'#7df6ff';x.lineWidth=Math.max(2,(meta?.28:.2)*size);x.beginPath();x.arc(sx2,sy2,rr,0,Math.PI*2);x.stroke();
          if(meta&&rel>0&&rel<45&&v.stage==='race'){x.strokeStyle=rel<12?'#ffd34d':'#7ef4ff';x.lineWidth=Math.max(1.5,2*dpr);x.beginPath();x.arc(sx2,sy2,rr*(1+.65*(rel/45)),0,Math.PI*2);x.stroke();}}
        else if(kind==='coin'||kind==='gem'){x.fillStyle=kind==='gem'?'#6ff0ff':'#ffd34d';x.beginPath();x.arc(sx2,sy2,Math.max(2,(kind==='gem'?.55:.32)*size),0,Math.PI*2);x.fill();}
        else if(kind==='shadow'){x.fillStyle=`rgba(0,0,0,${(.55-Math.min(.25,extra*.1)).toFixed(2)})`;x.beginPath();x.ellipse(sx2,sy2,.7*size*(1-Math.min(.45,extra*.18)),.3*size,0,0,Math.PI*2);x.fill();}
        else if(kind==='hazard'){x.fillStyle=extra===3?'#ff1f3d':extra===1?'#ffb843':'#ff576f';x.beginPath();if(extra===1){x.moveTo(sx2,sy2-size);x.lineTo(sx2+size,sy2);x.lineTo(sx2,sy2+size);x.lineTo(sx2-size,sy2);}else{const spikes=extra===3?8:4;for(let q=0;q<spikes*2;q++){const ang=q*Math.PI/spikes+el*2,r=(q%2?.5:1.05)*size;x.lineTo(sx2+Math.cos(ang)*r,sy2+Math.sin(ang)*r);}}x.closePath();x.fill();}
        else{const mine=extra===idx,stun=meta&&svT<(meta[11]||0),shld=meta&&meta[14]==='shield';
          x.fillStyle=stun&&Math.sin(performance.now()/45)>0?'#ff3355':color(extra);x.beginPath();x.arc(sx2,sy2,(mine?.62:.45)*size,0,Math.PI*2);x.fill();
          if(shld){x.strokeStyle='#7fe3ff';x.lineWidth=2*dpr;x.beginPath();x.arc(sx2,sy2,(mine?.95:.72)*size,0,Math.PI*2);x.stroke();}
          if(mine){x.strokeStyle='#fff';x.lineWidth=2*dpr;x.stroke();x.fillStyle='#fff';x.font=`900 ${12*dpr}px system-ui,sans-serif`;x.textAlign='center';x.fillText(idx===me()?'YOU':name(idx),sx2,sy2-size);}}
      }
      x.globalAlpha=1;curD=f[0];}
    function render(v){if(!v||!Array.isArray(v.flyers)||!Array.isArray(v.seats))return;if(v.style==='runner')return renderTube(v);const w=c.width,h=c.height,idx=viewIdx(),f=sample(idx),dpr=Math.min(2,devicePixelRatio||1),inDark=(v?.dark||[]).some(([a,b])=>f[0]>=a-15&&f[0]<=b);
      const g=x.createLinearGradient(0,0,0,h),top=inDark?'#070914':v.course==='storm'?'#331b32':v.course==='aurora'?'#0a3448':'#151633',bottom=inDark?'#10152a':v.course==='storm'?'#8a4655':v.course==='aurora'?'#287e85':'#493778';g.addColorStop(0,top);g.addColorStop(1,bottom);x.fillStyle=g;x.fillRect(0,0,w,h);
      const glow=x.createRadialGradient(w*.5,h*.35,4,w*.5,h*.35,w*.72);glow.addColorStop(0,inDark?'#98efff0d':'#98efff22');glow.addColorStop(1,'#10112600');x.fillStyle=glow;x.fillRect(0,0,w,h);x.strokeStyle='#8298ff44';x.lineWidth=2;
      for(let i=0;i<13;i++){let yy=(i*h/12+(performance.now()*.04)% (h/12));x.beginPath();x.ellipse(w/2,yy,w*.42,24,0,0,Math.PI*2);x.stroke();}
      const yy=h*.68,px=w/2+f[1]*w/22,py=yy+f[2]*h/14;
      const fb=bendAt(v,f[0]),sxw=w/22,szh=h/14,at=(d,a,b)=>{const rel=d-f[0],k=Math.max(.35,1-rel/120),bb=bendAt(v,d);a+=bb[0]-fb[0];b+=bb[1]-fb[1];return [w/2+(a-f[1])*sxw*k+f[1]*sxw,yy-rel*h/95+b*szh*k,k,rel];};
      if(v.bends&&v.bends.length>1){x.save();x.strokeStyle='#9aa6ffaa';x.lineWidth=3*dpr;for(const sd of [-1,1]){x.beginPath();for(let rel=-6;rel<=84;rel+=3){const [wx,wy]=at(f[0]+rel,sd*8.5,0);rel===-6?x.moveTo(wx,wy):x.lineTo(wx,wy);}x.stroke();}x.restore();}   // 🐍 the shaft's walls, snaking away ahead
      const el=serverClock(v)-(v.raceStarted||v.go||0),svT=serverClock(v);
      if(inDark&&idx>=0&&!f[9]){const cone=x.createRadialGradient(px,py-h*.18,8,px,py-h*.18,h*.38);cone.addColorStop(0,'#c9f3ff28');cone.addColorStop(1,'#c9f3ff00');x.fillStyle=cone;x.fillRect(0,0,w,h);}
      // Checkpoints & finish landmarks (#2528)
      for(const [ld,lcol,ltxt] of [[180,'#6cf5d5','CP 1'],[360,'#6cf5d5','CP 2'],[540,'#6cf5d5','CP 3'],[v.length||720,'#ffe17d','FINISH']]){
        const [lx,ly,s,rel]=at(ld,0,0);if(rel<-3||rel>85)continue;
        x.save();x.strokeStyle=lcol;x.globalAlpha=Math.min(1,(85-rel)/30)*.8;x.lineWidth=(ltxt==='FINISH'?3.5:2.2)*dpr;x.beginPath();x.ellipse(lx,ly,8.6*sxw*s,2.8*szh*s,0,0,Math.PI*2);x.stroke();
        x.fillStyle=lcol;x.font=`800 ${Math.max(9,Math.round(11*dpr*s))}px system-ui,sans-serif`;x.textAlign='center';x.fillText(ltxt,lx,ly-2.9*szh*s-4*dpr);x.restore();
      }
      // Air streams & gusts (#2526 visual clarity in 2D fallback)
      for(const [d,a,b,dx,dy] of v?.streams||[]){const [cx,cy,s,rel]=at(d,a,b);if(rel<-2||rel>80)continue;x.save();x.strokeStyle='#6cf5d588';x.lineWidth=Math.max(1.5,2.5*s);x.beginPath();x.ellipse(cx,cy,2.1*sxw*s,2.1*szh*s*.45,0,0,Math.PI*2);x.stroke();
        const ang=Math.atan2(dy,dx),r=Math.max(6,1.1*sxw*s);x.translate(cx,cy);x.rotate(ang);x.fillStyle='#6cf5d5bb';x.beginPath();x.moveTo(r,0);x.lineTo(-r*.5,r*.55);x.lineTo(-r*.2,0);x.lineTo(-r*.5,-r*.55);x.closePath();x.fill();x.restore();}
      for(const [g0,g1,gd] of v?.gusts||[]){if(f[0]<g0-20||f[0]>g1)continue;x.save();x.strokeStyle='#bfefff66';x.lineWidth=2*dpr;for(let k=0;k<8;k++){const gx=((k*137+gd*el*260)%w+w)%w,gy=(k+.5)*h/8;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx+gd*34*dpr,gy);x.stroke();}x.restore();}
      if(takenSeed!==v.seed){takenSeed=v.seed;taken.clear();}
      for(let ci=0;ci<(v?.coins||[]).length;ci++){const [d,a,b,k]=v.coins[ci],[cx,cy,s,rel]=at(d,a,b);if(taken.has(ci)||rel<=0||rel>80||dark(v,d,rel))continue;x.fillStyle=k===2?'#7dff9a':k===3?'#ffb4ff':k?'#6ff0ff':'#ffd34d';x.beginPath();if(k){const r=Math.max(4,.7*sxw*s);x.moveTo(cx,cy-r);x.lineTo(cx+r*.7,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r*.7,cy);x.closePath();}else x.arc(cx,cy,Math.max(3,.5*sxw*s),0,Math.PI*2);x.fill();if(k===3){x.strokeStyle='#fff';x.lineWidth=2*dpr;x.beginPath();x.ellipse(cx,cy,Math.max(7,sxw*s),Math.max(4,szh*s*.4),0,0,Math.PI*2);x.stroke();}}
      const hzCols=['#ff576f','#ffb843','#c477ff','#ff1f3d','#ff8a2b','#4de6ff','#4de6ff','#ff9a3a','#ff9a3a','#ff9a3a','#ff9a3a'];
      for(const h0 of v?.hazards||[]){const [d,a0,b0,k,ph]=h0,[a,b]=hazardPos(h0,el),[hx,hy,s,rel]=at(d,a,b);if(rel<-2||rel>80)continue;const r=Math.max(4,(k===0?1.35:k>=7?.6:1.05)*sxw*s);
        x.save();x.fillStyle=x.shadowColor=hzCols[k]||'#ff576f';x.shadowBlur=10;
        if(k===4){const [rx1,ry1]=at(d,a0-4.4,b0),[rx2,ry2]=at(d,a0+4.4,b0);x.strokeStyle='#ff8a2b88';x.lineWidth=2*dpr;x.beginPath();x.moveTo(rx1,ry1);x.lineTo(rx2,ry2);x.stroke();}
        x.beginPath();
        if(k===0||k===3){const sp=k===3?8:4;for(let q=0;q<sp*2;q++){const ang=q*Math.PI/sp+el*2+ph,rr=q%2?r*.46:r;q?x.lineTo(hx+Math.cos(ang)*rr,hy+Math.sin(ang)*rr):x.moveTo(hx+Math.cos(ang)*rr,hy+Math.sin(ang)*rr);}x.closePath();}
        else if(k===1||k===2){x.moveTo(hx,hy-r);x.lineTo(hx+r*.85,hy);x.lineTo(hx,hy+r);x.lineTo(hx-r*.85,hy);x.closePath();}
        else if(k===5||k===6){x.rect(hx-r*.75,hy-r*1.1,r*1.5,r*2.2);}
        else{x.arc(hx,hy,r,0,Math.PI*2);}
        x.fill();x.restore();}
      curD=f[0];
      const nextR=(v.rings||[]).find(r=>r[0]>f[0]);
      for(let i=0;i<(v?.rings||[]).length;i++){const [d,a0,b0,m]=v.rings[i],dr=v.drifts?.[i],a=dr?a0+Math.sin(el*dr[3]+dr[2])*dr[0]:a0,b=dr?b0+Math.cos(el*dr[3]*.8+dr[2])*dr[1]:b0,[rx,ry,s,rel]=at(d,a,b);if(rel<-2||rel>80||dark(v,d,rel))continue;const pk=flare&&flare.d===d?Math.max(0,1-(performance.now()-flare.t)/500):0,isNx=v.rings[i]===nextR;const rw=Math.max(4,(m>1?2.05:1.8)*sxw*s*(1+.5*pk)),rh=(m>1?2.05:1.8)*szh*s*.45*(1+.5*pk);
        x.shadowColor=m>1?'#ffb62e':'#4de6ff';x.shadowBlur=10+14*pk+(isNx?6:0);x.strokeStyle=pk?'#ffffff':m>1?'#ffe17d':'#7df6ff';x.lineWidth=Math.max(2,(isNx?5.2:4)*s)*(1+1.5*pk);x.beginPath();x.ellipse(rx,ry,rw,rh,0,0,Math.PI*2);x.stroke();
        if(isNx&&rel>0&&rel<45&&v.stage==='race'){x.shadowBlur=0;x.strokeStyle=rel<12?'#ffd34d':'#7ef4ff';x.lineWidth=2*dpr;const sc=1+.65*(rel/45);x.beginPath();x.ellipse(rx,ry,rw*sc,rh*sc,0,0,Math.PI*2);x.stroke();}}
      const hzNx=idx>=0&&!f[9]&&v.stage==='race'?hazardAhead(v,f[0],f[1],f[2]):null;
      if(hzNx&&hzNx.dist<36){const [hx,hy,s]=at(hzNx.depth,hzNx.x,hzNx.y),rr=Math.max(10,1.7*sxw*s)*(1+.5*(hzNx.dist/36));x.save();x.strokeStyle='#ff5a73cc';x.lineWidth=2*dpr;x.beginPath();x.moveTo(hx,hy-rr);x.lineTo(hx+rr,hy);x.lineTo(hx,hy+rr);x.lineTo(hx-rr,hy);x.closePath();x.stroke();x.restore();}
      for(const [d,a,b] of v?.alts||[]){const [rx,ry,s,rel]=at(d,a,b);if(rel<-2||rel>80)continue;x.strokeStyle='#ff5fd2';x.lineWidth=Math.max(2,3*s);x.beginPath();x.ellipse(rx,ry,Math.max(3,.75*sxw*s),.75*szh*s*.45,0,0,Math.PI*2);x.stroke();}
      for(const [d,a,b,p] of v?.finals||[]){const [rx,ry,s,rel]=at(d,a,b);if(rel<-2||rel>80)continue;x.strokeStyle=p>15?'#ffe17d':'#fff6c0';x.lineWidth=Math.max(2,3*s);x.beginPath();x.ellipse(rx,ry,Math.max(3,.9*sxw*s),.9*szh*s*.45,0,0,Math.PI*2);x.stroke();}
      x.shadowBlur=0;x.globalAlpha=.75;for(let i=0;i<v.flyers.length;i++){if(i===idx)continue;const a=sample(i);if(a[9]||svT<(a[22]||0))continue;const [ox,oy,s,rel]=at(a[0],a[1],a[2]);if(rel<-12||rel>80)continue;x.fillStyle=color(i);x.beginPath();x.arc(ox,oy,Math.max(4,8*s),0,Math.PI*2);x.fill();}
      x.globalAlpha=1;
      if(idx>=0&&v.flyers[idx]&&!f[9]&&svT>=(f[22]||0)){
        // a fading light trail behind you (the last few frames' positions), brighter and longer while boosting
        trail.push([px,py]);if(trail.length>(f[13]>(v.time||0)?22:14))trail.splice(0,trail.length-(f[13]>(v.time||0)?22:14));
        x.save();x.lineCap='round';for(let i=1;i<trail.length;i++){const k=i/trail.length;x.strokeStyle=trailCol(idx,i)||color(idx);x.globalAlpha=.5*k;x.lineWidth=(2+9*k)*dpr;x.beginPath();x.moveTo(trail[i-1][0],trail[i-1][1]+8*(1-k));x.lineTo(trail[i][0],trail[i][1]+8*(1-k));x.stroke();}x.restore();
      }else trail.length=0;
      if(idx>=0&&v.flyers[idx]&&!f[9]&&svT>=(f[22]||0)){
        // your diver: a glowing disc in your colour, an outlined swept wing, shield bubble / stun flash and a "YOU" tag
        const stun=svT<(f[11]||0),shld=f[14]==='shield',col=stun&&Math.sin(performance.now()/45)>0?'#ff3355':color(idx);
        x.save();
        if(shld){x.strokeStyle='#7fe3ff';x.fillStyle='#7fe3ff28';x.lineWidth=2.2*dpr;x.beginPath();x.arc(px,py-2*dpr,24*dpr,0,Math.PI*2);x.fill();x.stroke();}
        x.shadowColor=col;x.shadowBlur=14*dpr;x.fillStyle=col;x.beginPath();x.moveTo(px,py-17*dpr);x.lineTo(px+19*dpr,py+9*dpr);x.lineTo(px+6*dpr,py+5*dpr);x.lineTo(px,py+11*dpr);x.lineTo(px-6*dpr,py+5*dpr);x.lineTo(px-19*dpr,py+9*dpr);x.closePath();x.fill();
        x.shadowBlur=0;x.strokeStyle='#ffffff';x.lineWidth=2*dpr;x.stroke();x.fillStyle='#ffffff';x.beginPath();x.arc(px,py-4*dpr,3.6*dpr,0,Math.PI*2);x.fill();
        x.font=`900 ${12*dpr}px system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';const ty=py-30*dpr,tag=idx===me()?'YOU':name(idx).slice(0,8),tagW=Math.max(40*dpr,x.measureText(tag).width+12*dpr);x.fillStyle='#ffffffee';x.beginPath();x.roundRect?x.roundRect(px-tagW/2,ty-9*dpr,tagW,18*dpr,9*dpr):x.rect(px-tagW/2,ty-9*dpr,tagW,18*dpr);x.fill();x.fillStyle='#17223d';x.fillText(tag,px,ty+1);x.restore();}
    }
    function pulse(){let best=null,bd=9;for(const r of snap?.rings||[]){const d=Math.abs(r[0]-curD);if(d<bd){bd=d;best=r[0];}}if(best!=null)flare={d:best,t:performance.now()};}
    function grabCoin(type){let best=-1,bd=14;for(let ci=0;ci<(snap?.coins||[]).length;ci++){const [d,,,k]=snap.coins[ci];if(taken.has(ci)||!(type==='charm'?k===2:type?k===1||k===3:k===0))continue;const dd=Math.abs(d-curD);if(dd<bd){bd=dd;best=ci;}}if(best>=0)taken.add(best);}
    resize();return {resize,render,shake(){},pulse,grabCoin,dispose(){c.remove();}};
  }
  // (#242) smoother flying: the server sends ~15 snapshots a second, so the raw prediction snaps a little at each one.
  // Ease toward the prediction once per frame, with a shorter delay for the local diver.
  let frameNo=0;const smooth=[];
  function sample(i){const m=smooth[i];if(m&&m.f===frameNo)return m.v;const raw=sampleRaw(i);if(!raw||!V()?.flyers?.[i])return raw;const now=performance.now();
    if(!m||m.run!==V().run||raw[9]||Math.abs(raw[0]-m.v[0])>8){smooth[i]={f:frameNo,t:now,run:V().run,v:raw.slice()};return smooth[i].v;}
    const k=1-Math.exp(-Math.min(.05,(now-m.t)/1000)*(i===me()?30:16)),v=raw.slice();for(let j=0;j<3;j++)v[j]=m.v[j]+(raw[j]-m.v[j])*k;m.v=v;m.t=now;m.f=frameNo;return v;}
  function sampleRaw(i){const raw=state(i);if(!raw||!V()?.flyers?.[i])return raw;const dt=S?.paused?0:Math.max(0,Math.min(.13,(performance.now()-gotAt)/1000));const v=V(),serverNow=(v.time||0)+dt,boosting=serverNow<(raw[13]||0),stunned=serverNow<(raw[11]||0),out=raw.slice();if(!raw[9]&&v.stage==='race'&&!raw[20]){out[0]=Math.min(v.length,raw[0]+(stunned?4.2:12.5*(1+(v.ramp||0)*raw[0]/v.length)+(boosting?4:0)+(serverNow<(raw[16]||0)?3:0)+(serverNow<(raw[24]||0)?5:0))*dt);   // #1982 a stunned diver falls at 4.2
const b0=bendAt(v,raw[0]),b1=stunned?b0:bendAt(v,out[0]);out[1]=raw[1]+raw[3]*dt-(b1[0]-b0[0]);out[2]=raw[2]+raw[4]*dt-(b1[1]-b0[1]);if(i===v.me)lead(v,raw,out,dt);}return out;}
  // #283 your own ship answers your stick at once, instead of after the trip to the server and back: it's drawn a little
  // ahead, the way the server is about to move it. LEAD is about that trip; updates then confirm it, so nothing piles up.
  const LEAD = .13;
  let lx = 0, lz = 0, ledAt = 0;   // the stick as the lead sees it: eased, so a flick doesn't make the ship twitch
  function lead(v, raw, out, dt) {
    if (!v.steer || S?.paused || serverClock(v) < (raw[11] || 0)) return;   // not while stunned
    const now = performance.now(), k = 1 - Math.exp(-Math.min(.1, (now - ledAt) / 1000) * 18);
    if (now !== ledAt) { lx += (sx - lx) * k; lz += (sz - lz) * k; ledAt = now; }
    const [topX, topZ, response, turn] = v.steer;
    if (v.style === 'runner') {   // round the wall: add the turn the stick asks for beyond the one under way
      const r = Math.hypot(out[1], out[2]), a = angleOf(out[1], out[2]), spin = r > 1 ? (raw[3] * Math.cos(a) + raw[4] * Math.sin(a)) / r : 0;
      const to = a + (lx * turn - spin) * LEAD;
      out[1] = r * Math.sin(to); out[2] = -r * Math.cos(to);
      return;
    }
    out[1] += (lx * topX * .9 - raw[3]) * LEAD; out[2] += (lz * topZ * .9 - raw[4]) * LEAD;
    const e = Math.hypot(out[1] / 8.5, out[2] / 5.5);
    if (e > 1) { out[1] /= e; out[2] /= e; }
  }
  const serverClock = (v) => (v.time || 0) + (S?.paused ? 0 : Math.max(0, (performance.now() - gotAt) / 1000));
  function loop(){frameNo++;ensureView();if(S){const v=V();if(!replayOpen)(gl||flat)?.render(v);renderHud(v);extras(v);
    const idx=me(),f=idx>=0?sample(idx):null,nowS=serverClock(v||{});
    const active=S.phase==='playing'&&!S.paused&&v?.stage==='race'&&f&&!f[9];
    const inWind=active&&((v.gusts||[]).some(([a,b])=>f[0]>=a&&f[0]<b)||(v.tunnels||[]).some(([a,b])=>f[0]>=a&&f[0]<b));
    const lvl=active?(0.65+0.45*Math.min(1,(v.ramp||0)*f[0]/(v.length||720))+(nowS<(f[13]||0)?0.45:0)+(nowS<(f[16]||0)?0.35:0)+(nowS<(f[24]||0)?0.35:0)+(f[18]?0.35:0)+(f[17]?0.2:0)+(inWind?0.3:0)):0;
    window.Snd?.bed('sd.wind',windBed).set(lvl);
  }else window.Snd?.bed('sd.wind').set(0);raf=requestAnimationFrame(loop);}
  let boostWasCool = false;
  // the HUD runs every frame: only touch the DOM when a value really changes, so the page doesn't restyle 60 times a second
  const txt = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const hide = (el, h) => { if (el && el.hidden !== h) el.hidden = h; };
  const styled = new WeakMap();
  const prop = (el, k, val) => { if (!el) return; let m = styled.get(el); if (!m) styled.set(el, m = {}); if (m[k] !== val) { m[k] = val; el.style.setProperty(k, val); } };
  let seatsV = null;
  let racingK = null;
  function renderHud(v){if(!v||!Array.isArray(v.flyers)||!Array.isArray(v.seats))return;const i0=me(),watching=!(i0>=0&&v.flyers[i0]),f=watching?(v.flyers.reduce((a,b)=>(b[0]>a[0]?b:a),state(-1))):state(i0),depth=f[0]||0;
    {const r=v.stage==='race'&&!watching&&!f[9];if(racingK!==r){racingK=r;stage?.parentElement?.classList.toggle('racing',r);}}   // the help line fades while you dive
    const place=f[10]||(1+v.flyers.filter((a,j)=>j!==i0&&(a[9]>0?a[9]<=(f[9]||Infinity):!f[9]&&a[0]>depth)).length),ord=(n)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
    txt($('sdPlace'),v.stage==='countdown'?`🪂 Run ${v.run} · get ready`:watching?`👀 Watching only · leader ${Math.floor(depth/v.length*100)}% · play from the lobby`:`${ord(place)} · ${Math.floor(depth/v.length*100)}%`);
    {const pk=f[14]||'';txt($('sdScore'),`${f[5]||0} pts · ${f[6]||0} rings · ×${Math.max(1,f[7]||0)}`+(pk?' · '+({magnet:'🧲',wide:'⭕',shield:'🛡️'}[pk]||''):''));}if(!watching)showGain(v,f[5]||0);txt($('sdCharges'),String(f[8]??3));
    {const hb=$('sdHull'),on=!watching&&!!(v.bends&&v.bends.length>1)&&v.style!=='runner'&&v.stage!=='results';hide(hb,!on);if(on){const hp=Math.max(0,Math.min(1,(f[21]??100)/(v.hullMax||100))),q=Math.round(hp*40)/40,wr=serverClock(v)<(f[22]||0),lvl=wr?'wreck':hp<.3?'low':hp<.6?'mid':'ok',key=q+lvl+(f[23]?'s':'');   // 🛠️ hull
      if(hb._k!==key){hb._k=key;hb.firstChild.style.transform=`scaleY(${wr?0:q})`;hb.setAttribute('aria-valuenow',wr?0:Math.round(hp*100));hb.dataset.l=lvl;hb.classList.toggle('scrape',!!f[23]);hb.setAttribute('aria-label',wr?'Ship destroyed: respawning':`Hull ${Math.round(hp*100)}%`);}}}
    {const bBtn=$('sdBoost'),cool=!watching&&v.stage==='race'&&(f[8]??3)>0?Math.max(0,((f[13]||0)+1.25-serverClock(v))/2.5):0;if(bBtn){if(boostWasCool&&!cool&&v.stage==='race'&&!watching&&!f[9]){ctx?.sfx?.('sdready');bBtn.classList.remove('ready');void bBtn.offsetWidth;bBtn.classList.add('ready');}boostWasCool=cool>0;   // #1997 ready again
      bBtn.classList.toggle('cool',cool>0);prop(bBtn,'--cd',cool.toFixed(2));const dis=watching||v.stage!=='race'||!(f[8]??3);if(bBtn.disabled!==dis)bBtn.disabled=dis;}}
    {{const st=$('sdStatus'),now=serverClock(v),on=!watching&&v.stage==='race'&&!f[9],b=[];let hz=null,fk=null,al=null;if(on){if(f[23]&&f[21]<40&&now>=(f[22]||0))b.push(['stun','🧱 Off the wall! Hull low']);if(now<(f[22]||0))b.push(['stun',`💥 Blown up · new ship in ${Math.max(0,f[22]-now).toFixed(1)}s`]);else if(now<(f[11]||0))b.push(['stun','💫 Stunned · ⚡ to shake it off']);else{if(f[18])b.push(['sling','🚀 Sling']);else if(now<(f[13]||0))b.push(['boost','⚡ Boost']);if(now<(f[16]||0))b.push(['surge','🔥 Surge']);if(now<(f[24]||0))b.push(['surge','🚀 Gem boost']);if(f[17])b.push(['draft','🌬️ Draft']);hz=hazardAhead(v,depth,f[1],f[2]);if(hz)b.push(['warn',`⚠️ Hazard ${Math.round(hz.dist)}m`]);fk=forkAhead(v,depth,f[1],f[2]);if(fk)b.push(['fork',`${fk.shortcut?'🚀 Boost gem':'💎 Gem'} ${fk.dir} ${Math.round(fk.dist)}m`]);else{al=altAhead(v,depth,f[1],f[2]);if(al)b.push(['alt',`🔀 ×2 Ring ${al.dir} ${Math.round(al.dist)}m`]);}}if(f[19])b.push(['charm','🔰']);}   // #1994 #2526 #2527 #2528
      const k=b.map(q=>q[0]).join();if(st){if(st.dataset.k!==k){st.dataset.k=k;st.hidden=!b.length;st.replaceChildren(...b.map(([c,t])=>{const e=document.createElement('i');e.className=c;e.textContent=t;return e;}));}else{for(let j=0;j<b.length;j++)txt(st.children[j],b[j][1]);}}
      const coach=$('sdCoach');if(coach){let tip='';const perksOpen=!!(f[15]&&!watching&&v.stage==='race');if(on&&showTips&&!perksOpen){if(f[6]>0)markTip('steer');if((f[8]??3)<3)markTip('boost');if(f[17])markTip('draft');
        const rivalNear=!seenTips.has('draft')&&depth>80&&(v.flyers||[]).some((o,j)=>j!==i0&&!o[9]&&o[0]>depth+2&&o[0]<depth+22);
        if(!seenTips.has('steer')&&depth<65)tip=v.style==='runner'?'🌀 Drag left/right · tap or Space to jump':'🎯 Drag or use arrows to fly through rings';
        else if(hz&&!seenTips.has('hazard')){tip='⚠️ Dodge hazards · near miss +3';if(hz.dist<14)markTip('hazard');}
        else if(fk?.shortcut&&!seenTips.has('shortcut')){tip=`🚀 Boost gem ${fk.dir}: +10 and speed · risk a ring`;if(fk.dist<22)markTip('shortcut');}
        else if(fk&&!fk.shortcut&&!seenTips.has('fork')){tip=`💎 Gem ${fk.dir}: +10 · risk missing a ring`;if(fk.dist<22)markTip('fork');}
        else if(al&&!seenTips.has('fork')){tip=`🔀 ×2 ring ${al.dir} · smaller, worth more`;if(al.dist<20)markTip('fork');}
        else if(rivalNear){tip='🌬️ Follow closely for a slipstream boost';}
        else if(!seenTips.has('boost')&&depth>120&&(f[8]??3)>=3)tip=v.style==='runner'?'⚡ Boost (B or Shift) · refills at checkpoints':'⚡ Boost (Space) · refills at checkpoints';}
        hide(coach,!tip);if(tip)txt(coach,tip);}}hide($('sdPerks'),!(f[15]&&!watching&&v.stage==='race'));}
    {const st=$('sdStreak');if(st){const c=f[7]||0,lit=c>0?(c%5||5):0,surge=c>0&&c%5===0;st.classList.toggle('surge',surge);for(let k=0;k<st.children.length;k++)st.children[k].classList.toggle('lit',k<lit);}}
    prop($('sdProgress'),'transform',`scaleX(${Math.min(1,depth/v.length).toFixed(3)})`);/* a transform: no layout each frame */const finLeft=v.stage==='race'&&v.finishAt!=null?Math.max(0,Math.ceil(v.finishAt-serverClock(v))):null;txt($('sdClock'),finLeft!=null?`Run ${v.run}/${v.runs} · ⏱️ ${finLeft}s`:`Run ${v.run}/${v.runs}`);prop($('sdClock'),'color',finLeft!=null&&finLeft<=5?'#ff8095':'');
    {const gEl=$('sdGust');if(gEl){const on=v.stage==='race'&&!watching&&!f[9],gust=on?(v.gusts||[]).find(([a,b])=>depth>=a&&depth<b):null,tunnel=on?(v.tunnels||[]).find(([a,b])=>depth>=a&&depth<b):null;
      const push=(gust?gust[2]*14:0)+(tunnel?tunnel[2]*11*(Math.floor((depth-tunnel[0])/12)%2===0?1:-1):0);
      hide(gEl,!push);if(push){const right=push>0,dir=right?'right':'left',icon=tunnel?'🌪️':'💨';if(gEl.dataset.dir!==dir)gEl.dataset.dir=dir;txt(gEl,right?`${icon} ▶`:`◀ ${icon}`);}}}
    const banner=$('sdBanner'),bkey=v.stage==='results'?`${v.run}:${v.finished.join()}:${v.points.join()}:${v.finished.map(i=>state(i)[5]).join()}:${v.replay?1:0}`:'';if(v.stage!=='results'&&banner.dataset.k)banner.dataset.k='';
    if(v.stage==='results'&&!cameraCalm()&&hyperRun===v.run&&performance.now()-hyperAt<HYPER)hide(banner,true);else if(v.stage==='results'){hide(banner,replayOpen);if(banner.dataset.k===bkey){}else{banner.dataset.k=bkey;banner.replaceChildren();const title=document.createElement('b');title.textContent=`Run ${v.run} complete`;banner.append(title);for(const [n,i] of v.finished.entries()){const row=document.createElement('p'),B=v.breakdown?.[i];row.textContent=`${n+1}. ${name(i)} · ${state(i)[5]} pts`;if(B){const d=document.createElement('small');d.textContent=` ⭕${B.rings} · 💥${B.hits} · 🏆+${B.finish}${!B.hits&&v.level>=3&&state(i)[0]>=(v.length||720)?' · 🏅':''}`;row.append(d);}if(i===i0)row.className='me';banner.append(row);}   // #1995 rings, hits, finish bonus
      if(v.runs>1){const tot=document.createElement('p');tot.className='sd-standings';const order=v.points.map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0]);tot.textContent=`After run ${v.run} of ${v.runs}: `+order.map(([p,i])=>`${name(i)} ${p}`).join(' · ');banner.append(tot);}
      if(v.replay?.snaps?.length){const btn=document.createElement('button');btn.type='button';btn.className='btn small sd-replay-btn';btn.textContent='📊 Race replay';btn.onclick=()=>openReplay(v);banner.append(btn);}}}else if(v.stage==='countdown')briefing(banner,v,watching);else hide(banner,true);
    const seats=$('sdSeats');if(v!==seatsV||!seats.dataset.key){seatsV=v;const key=`${v.seats.length}:${followIdx}`;   // the rows are built once; each snapshot only changes their numbers
      if(seats.dataset.key!==key){seats.dataset.key=key;seats.replaceChildren();v.seats.forEach((_,i)=>{const row=document.createElement('div');row.className='sd-row'+(followIdx===i?' follow':'');row.title='Follow this diver once you have finished';row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-pressed',String(followIdx===i));
        const select=()=>{followIdx=followIdx===i?null:i;seats.dataset.key=`${v.seats.length}:${followIdx}`;[...seats.children].forEach((el,j)=>{el.classList.toggle('follow',j===followIdx);el.setAttribute('aria-pressed',String(j===followIdx));});};
        row.onclick=select;row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();select();}};const swatch=document.createElement('i');const label=document.createElement('span');const score=document.createElement('b');const progress=document.createElement('small');row.append(swatch,label,score,progress);seats.append(row);});}
      v.seats.forEach((_,i)=>{const row=seats.children[i];if(!row)return;const [sw,lb,sc,pr]=row.children;prop(sw,'background',color(i));txt(lb,name(i));txt(sc,`${v.points[i]+(v.stage==='results'?0:state(i)[5])} pts`);txt(pr,`${Math.floor(state(i)[0]/v.length*100)}%`);});}
  }
  // #2164.5 the next two rings on a small compass (where they are from you, and how far down)
  function extras(v){if(!v)return;const i0=me(),f=i0>=0?state(i0):null,live=f&&v.stage==='race'&&!f[9]&&!f[20];
    const nx=$('sdNext');if(nx){if(nx.hidden===live)nx.hidden=!live;if(live){const s=sample(i0),rs=v.rings||[];let j=0;while(j<rs.length&&rs[j][0]<=s[0])j++;const ahead=rs.slice(j,j+2);   // rings come sorted by depth
        while(nx.children.length<2){const e=document.createElement('span');e.className='sd-arrow'+(nx.children.length?' far':'');nx.append(e);}   // two arrows made once, then only changed when they change
        for(let k=0;k<2;k++){const e=nx.children[k],r=ahead[k];if(!r){if(!e.hidden)e.hidden=true;continue;}if(e.hidden)e.hidden=false;const dx=r[1]-s[1],dz=r[2]-s[2],near=Math.hypot(dx,dz)<.8,t=near?'◎':'➜',tf=near?'':`rotate(${Math.atan2(dz,dx).toFixed(2)}rad)`,ti=`${Math.round(r[0]-s[0])} m down`;if(e.textContent!==t)e.textContent=t;if(e.dataset.tf!==tf){e.dataset.tf=tf;e.style.transform=tf;}if(e.title!==ti)e.title=ti;}}}
    // #2164.11: compare server-recorded crossings, not delayed browser receipt times.
    const splits=i0>=0?(v.splitTimes?.[i0]||{}):{}, splitRun=`${v.seed}:${v.run}:${i0}`;
    const pbKey=`sd.pb2.${v.course}.${v.level}.${v.style}.${S?.settings?.mode||'race'}.${S?.settings?.walls||'wind'}.${S?.settings?.hazards??true}`;
    const cps=Object.keys(splits).map(Number).filter(n=>n>=1&&n<=3).sort((a,b)=>a-b),latest=cps.at(-1)||0;
    if(splitKey!==splitRun){splitKey=splitRun;splitShown=latest;} // joining mid-run must not announce old crossings
    else if(live&&latest>splitShown){splitShown=latest;const t=Number(splits[latest]),pb=lsj(pbKey,{})[latest],el=$('sdSplit');
      if(showSplits&&Number.isFinite(t)){el.hidden=false;el.textContent=pb?`⏱ Checkpoint ${latest}: ${t.toFixed(1)} s (${t<=pb?'−':'+'}${Math.abs(t-pb).toFixed(1)} vs best)`:`⏱ Checkpoint ${latest}: ${t.toFixed(1)} s`;el.className='sd-split '+(pb&&t<=pb?'good':pb?'bad':'');const token=el.dataset.token=`${splitRun}:${latest}`;setTimeout(()=>{if(el.isConnected&&el.dataset.token===token)el.hidden=true;},3500);}}
    if(v.stage==='results'&&i0>=0){const ck=`${S?.code}:${S?.gameNo}:${v.seed}:${v.run}:${S?.me?.id}`;if(cleanSeen!==ck){cleanSeen=ck;const pb=lsj(pbKey,{});let better=false;for(const cp of cps){const t=Number(splits[cp]);if(Number.isFinite(t)&&t>0&&(!pb[cp]||t<pb[cp])){pb[cp]=t;better=true;}}if(better)try{localStorage.setItem(pbKey,JSON.stringify(pb));}catch{}const fl=state(i0);if(fl&&!fl[12]&&fl[0]>=(v.length||720)){const seen=lsj('sd.cleanAwarded',[]),awards=Array.isArray(seen)?seen:[];if(!awards.includes(ck)){const n=lsj('sd.clean',0)+1;try{localStorage.setItem('sd.clean',String(n));localStorage.setItem('sd.cleanAwarded',JSON.stringify([...awards,ck].slice(-100)));}catch{}}}}}
    // #2164.20 the run's breakdown, #2164.16 the photo finish
    const bk=$('sdBreak');if(bk){const B=v.breakdown?.[i0];hide(bk,!B);if(B&&bk.dataset.k!==v.seed+':'+v.run){bk.dataset.k=v.seed+':'+v.run;bk.innerHTML='';const h=document.createElement('b');h.textContent='📋 Your run';bk.append(h);
      const P=B.points,rows=P?[
        [`⭕ Rings (${B.rings}, ${B.alts} risky)`,P.rings],['🔥 Streak bonuses',P.streak],['🔀 Slalom bonuses',P.slalom],
        [`🪙 Coins (${B.coins})`,P.coins],[`💎 Gems (${B.gems}, ${B.shortcuts||0} boost)`,P.gems],[`😮‍💨 Close calls (${B.grazes})`,P.grazes],
        ['🏁 Final gates',P.finals],[`💥 Hits (${B.hits})`,P.hits],[`🧱 Wrecks (${B.wrecks})`,P.wrecks],
        ['🏆 Finish bonus',P.finish],['🏅 Clean dive medal',P.medal],['Earlier points',P.earlier]
      ].filter(([,n])=>n!=null):[['⭕ Rings',B.rings],['🪙 Coins',B.coins],['💎 Gems',B.gems],['💥 Hits',B.hits],['🏆 Finish bonus',`+${B.finish}`]];
      for(const [lab,val] of rows){const r=document.createElement('p');r.textContent=`${lab}: ${P?(val>0?'+':'')+val:val}`;bk.append(r);}const total=document.createElement('p');total.textContent=`Σ Run score: ${B.score}`;bk.append(total);}}
    const ph=$('sdPhoto');if(ph){const P=v.photo;hide(ph,!P);if(P&&ph.dataset.k!==v.seed+':'+v.run){ph.dataset.k=v.seed+':'+v.run;ph.innerHTML='';const h=document.createElement('b');h.textContent=`📸 Photo finish: ${name(P.who[0])} by ${P.gap.toFixed(2)} s over ${name(P.who[1])}`;const cv=document.createElement('canvas');cv.width=220;cv.height=90;const btn=document.createElement('button');btn.className='btn small';btn.textContent='▶ Replay';ph.append(h,cv,btn);
      const play=()=>{const g=cv.getContext('2d');if(!g)return;const t0=performance.now(),T0=Math.min(...P.tracks.map(t=>t[0]?.[3]??Infinity)),T1=Math.max(...P.tracks.map(t=>t.at(-1)?.[3]??0)),L=v.length||720;const fr=()=>{if(!cv.isConnected)return;const tt=T0+(performance.now()-t0)/1000*0.5;g.fillStyle='#151633';g.fillRect(0,0,220,90);g.fillStyle='#fff';g.fillRect(206,0,2,90);P.tracks.forEach((tr,k)=>{let q=tr[0];for(const s2 of tr)if(s2[3]<=tt)q=s2;if(!q)return;const x=(q[0]-(L-60))/60*200+4,y=25+k*35;g.fillStyle=color(P.who[k]);g.beginPath();g.arc(x,y,7,0,7);g.fill();g.fillStyle='#fff';g.font='10px system-ui';g.fillText(name(P.who[k]),4,y-10);});if(tt<T1+.3)requestAnimationFrame(fr);};fr();};btn.onclick=play;play();}}
    // #2164.15 the trail picker
    const tp=$('sdTrails');if(tp){const clean=lsj('sd.clean',0),k=`${clean}:${trailPick}`;if(tp.dataset.k!==k){tp.dataset.k=k;tp.innerHTML='<small>Your trail (clean runs unlock more):</small> ';for(const [id,[lab,need]] of Object.entries(TRAILS)){const b=document.createElement('button');b.className='btn small'+(trailPick===id?' on':'');const ok=clean>=need;b.disabled=!ok;b.textContent=ok?lab:`🔒 ${lab} (${need})`;b.onclick=()=>{trailPick=id;try{localStorage.setItem('sd.trail',JSON.stringify(id));}catch{}tp.dataset.k='';};tp.append(b);}}}
    syncReplay(v);
  }
  // Race replay: depth timeline and selectable overlay (ring catches, hazard hits, boost use) from server snapshots.
  function sampleReplay(rep, t) {
    const snaps = rep?.snaps || [];
    if (!snaps.length) return [];
    if (t <= snaps[0][0]) return snaps[0][1];
    const last = snaps[snaps.length - 1];
    if (t >= last[0]) return last[1];
    let lo = 0, hi = snaps.length - 1;
    while (lo + 1 < hi) { const mid = (lo + hi) >> 1; if (snaps[mid][0] <= t) lo = mid; else hi = mid; }
    const a = snaps[lo], b = snaps[hi], span = Math.max(1e-6, b[0] - a[0]), u = (t - a[0]) / span;
    return a[1].map((fa, i) => {
      const fb = b[1][i] || fa;
      return [fa[0] + (fb[0] - fa[0]) * u, fa[1] + (fb[1] - fa[1]) * u, fa[2] + (fb[2] - fa[2]) * u, u < 0.99 ? fa[3] : fb[3]];
    });
  }
  function replayView(v) {
    if (!v?.replays?.length) return v;
    const index = replayRun < 0 ? v.replays.length - 1 : Math.min(replayRun, v.replays.length - 1);
    return { ...v, replay: v.replays[index], replayRun: v.replays[index].run || index + 1, replayIndex: index };
  }
  function openReplay(v) {
    v = replayView(v);
    if (!v?.replay?.snaps?.length) return;
    const dur = Math.max(0.1, Number(v.replay.duration) || 0);
    if (replayT >= dur - 0.05) replayT = 0;
    replayOpen = true;
    replayPlay = true;
    replayLast = performance.now();
    syncReplay(v);
  }
  function closeReplay() {
    replayOpen = false;
    replayPlay = false;
    hide($('sdReplay'), true);
    if (V()?.stage === 'results') hide($('sdBanner'), false);
  }
  function replayCounts(rep) {
    const c = { ring: 0, hit: 0, boost: 0 };
    for (const ev of rep?.events || []) {
      if (replayDiver !== 'all' && ev[2] !== replayDiver) continue;
      if (ev[3] in c) c[ev[3]]++;
    }
    return c;
  }
  function syncReplay(v) {
    const wrap = $('sdReplay'), launch = $('sdReplayLaunch');
    const has = v?.stage === 'results' && v?.replay?.snaps?.length;
    hide(launch, !has);
    if (!has) {
      if (replayOpen) closeReplay();
      replayKey = '';
      return;
    }
    const key = `${v.seed}:${v.run}`;
    if (replayKey !== key) {
      replayKey = key;
      replayRun = -1;
      replayT = 0;
      replayPlay = false;
      replayDiver = 'all';
      buildReplayUi(v);
    }
    v = replayView(v);
    hide(wrap, !replayOpen);
    if (!replayOpen) return;
    const dur = Math.max(0.1, Number(v.replay.duration) || 0);
    const now = performance.now();
    if (replayPlay && !replayScrubbing) {
      const dt = Math.min(0.1, Math.max(0, (now - replayLast) / 1000));
      replayT = Math.min(dur, replayT + dt * replaySpeed);
      if (replayT >= dur) replayPlay = false;
    }
    replayLast = now;
    const playBtn = $('sdRepPlay');
    if (playBtn) txt(playBtn, replayPlay ? '⏸ Pause' : (replayT >= dur - 0.05 ? '↺ Replay' : '▶ Play'));
    const range = $('sdRepRange');
    if (range && !replayScrubbing) range.value = replayT.toFixed(2);
    txt($('sdRepTime'), `${replayT.toFixed(1)}s / ${dur.toFixed(1)}s`);
    drawReplay(v);
  }
  function buildReplayUi(v) {
    v = replayView(v);
    const wrap = $('sdReplay'), rep = v.replay;
    if (!wrap || !rep) return;
    const dur = Math.max(0.1, Number(rep.duration) || 0);
    wrap.innerHTML = `<div class="sd-rep-head"><b>📊 Race Replay · Run ${v.replayRun || v.run}</b><div class="sd-rep-act"><button id="sdRepPlay" class="btn small" type="button">▶ Play</button><button id="sdRepSpd" class="btn small" type="button">${replaySpeed}×</button><button id="sdRepClose" class="btn small" type="button" aria-label="Close replay">✕</button></div></div>
      ${v.replays?.length > 1 ? `<label>Run <select id="sdRepRun" aria-label="Replay run">${v.replays.map((r, i) => `<option value="${i}"${i === v.replayIndex ? ' selected' : ''}>Run ${r.run || i + 1}</option>`).join('')}</select></label>` : ''}
      <div class="sd-rep-toggles" id="sdRepToggles" role="group" aria-label="Overlay layers"></div>
      <div class="sd-rep-divers" id="sdRepDivers" role="group" aria-label="Filter diver"></div>
      <div class="sd-rep-chart"><canvas id="sdRepCv" class="sd-rep-cv" aria-label="Depth timeline"></canvas></div>
      <div class="sd-rep-scrub"><input id="sdRepRange" type="range" min="0" max="${dur.toFixed(2)}" step="0.05" value="0" aria-label="Replay time"><span id="sdRepTime">0.0s / ${dur.toFixed(1)}s</span></div>
      <div class="sd-rep-rows" id="sdRepRows"></div>`;
    if ($('sdRepRun')) $('sdRepRun').onchange = (e) => {
      replayRun = Number(e.target.value); replayT = 0; replayPlay = false; replayDiver = 'all';
      buildReplayUi(V()); drawReplay(V());
    };
    $('sdRepPlay').onclick = () => {
      if (replayT >= dur - 0.05) replayT = 0;
      replayPlay = !replayPlay;
      replayLast = performance.now();
    };
    $('sdRepSpd').onclick = (e) => {
      replaySpeed = replaySpeed === 1 ? 2 : 1;
      e.currentTarget.textContent = `${replaySpeed}×`;
    };
    $('sdRepClose').onclick = closeReplay;
    const range = $('sdRepRange');
    range.addEventListener('pointerdown', () => { replayScrubbing = true; replayPlay = false; });
    range.addEventListener('input', (e) => { replayT = Math.max(0, Math.min(dur, Number(e.target.value) || 0)); drawReplay(V()); });
    const endScrub = () => { replayScrubbing = false; };
    range.addEventListener('pointerup', endScrub);
    range.addEventListener('change', endScrub);
    const cv = $('sdRepCv');
    const scrubAt = (e) => {
      const r = cv.getBoundingClientRect();
      const padL = 38, padR = 12, pw = Math.max(10, r.width - padL - padR);
      const u = Math.max(0, Math.min(1, (e.clientX - r.left - padL) / pw));
      replayT = u * dur;
      drawReplay(V());
    };
    cv.addEventListener('pointerdown', (e) => { e.stopPropagation(); replayScrubbing = true; replayPlay = false; cv.setPointerCapture?.(e.pointerId); scrubAt(e); });
    cv.addEventListener('pointermove', (e) => { if (replayScrubbing) scrubAt(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, endScrub);
    renderReplayChips(v);
  }
  function renderReplayChips(v) {
    v = replayView(v);
    const rep = v?.replay, tg = $('sdRepToggles'), dv = $('sdRepDivers');
    if (!rep || !tg || !dv) return;
    const cnt = replayCounts(rep);
    tg.replaceChildren();
    for (const [k, icon, label] of [['ring', '⭕', 'Rings'], ['hit', '💥', 'Hits'], ['boost', '⚡', 'Boosts']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sd-rep-chip' + (replayOverlay[k] ? ' on' : '');
      b.dataset.ov = k;
      b.setAttribute('aria-pressed', String(!!replayOverlay[k]));
      b.textContent = `${icon} ${label} (${cnt[k]})`;
      b.onclick = () => { replayOverlay[k] = !replayOverlay[k]; renderReplayChips(V()); drawReplay(V()); };
      tg.append(b);
    }
    dv.replaceChildren();
    const mk = (val, label, sw) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sd-rep-chip' + (replayDiver === val ? ' on' : '');
      b.setAttribute('aria-pressed', String(replayDiver === val));
      if (sw) { const dot = document.createElement('i'); dot.style.background = sw; b.append(dot); }
      b.append(document.createTextNode(label));
      b.onclick = () => { replayDiver = val; renderReplayChips(V()); drawReplay(V()); };
      dv.append(b);
    };
    mk('all', 'All divers', null);
    (rep.finished || v.seats.map((_, i) => i)).forEach((i) => mk(i, name(i), color(i)));
  }
  function drawReplay(v) {
    v = replayView(v);
    const rep = v?.replay, cv = $('sdRepCv'), rowsEl = $('sdRepRows');
    if (!rep || !cv) return;
    const g = cv.getContext('2d');
    if (!g) return;
    const rect = cv.getBoundingClientRect();
    const cssW = Math.max(220, Math.round(rect.width || 320)), cssH = Math.max(150, Math.round(rect.height || 180));
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== cssW * dpr || cv.height !== cssH * dpr) { cv.width = cssW * dpr; cv.height = cssH * dpr; }
    g.save();
    g.scale(dpr, dpr);
    const padL = 38, padR = 12, padT = 12, padB = 22;
    const pw = Math.max(10, cssW - padL - padR), ph = Math.max(10, cssH - padT - padB);
    const dur = Math.max(0.1, Number(rep.duration) || 0), L = Number(rep.length) || 720;
    const xOf = (t) => padL + Math.max(0, Math.min(1, t / dur)) * pw;
    const yOf = (d) => padT + Math.max(0, Math.min(1, d / L)) * ph;

    g.fillStyle = '#0b1228';
    g.fillRect(0, 0, cssW, cssH);

    // Depth grid: 0m, checkpoints, finish
    g.font = '600 10px system-ui, sans-serif';
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    const marks = [0, ...(rep.checkpoints || [180, 360, 540]), L];
    for (const m of marks) {
      const y = yOf(m);
      g.strokeStyle = m === L ? '#ffe17d88' : m === 0 ? '#ffffff30' : '#7ef4ff2e';
      g.lineWidth = m === L ? 1.5 : 1;
      g.setLineDash(m > 0 && m < L ? [4, 4] : []);
      g.beginPath(); g.moveTo(padL, y); g.lineTo(cssW - padR, y); g.stroke();
      g.fillStyle = m === L ? '#ffe17d' : '#a8c2e0';
      g.fillText(`${m}m`, padL - 5, y);
    }
    g.setLineDash([]);

    // Time axis ticks
    g.textAlign = 'center';
    g.textBaseline = 'top';
    const ticks = cssW < 340 ? 4 : 6;
    for (let k = 0; k <= ticks; k++) {
      const t = (dur * k) / ticks, x = xOf(t);
      g.strokeStyle = '#ffffff14';
      g.beginPath(); g.moveTo(x, padT); g.lineTo(x, padT + ph); g.stroke();
      g.fillStyle = '#9bb2d4';
      g.fillText(`${t.toFixed(0)}s`, x, padT + ph + 5);
    }

    // Diver depth curves from server snapshots
    const nFlyers = (rep.snaps[0]?.[1] || []).length;
    for (let i = 0; i < nFlyers; i++) {
      const focused = replayDiver === 'all' || replayDiver === i;
      g.strokeStyle = color(i);
      g.globalAlpha = focused ? (i === me() || replayDiver === i ? 1 : 0.85) : 0.16;
      g.lineWidth = i === me() || replayDiver === i ? 2.6 : 1.8;
      g.beginPath();
      for (let s = 0; s < rep.snaps.length; s++) {
        const snapRow = rep.snaps[s], f = snapRow[1][i];
        if (!f) continue;
        const x = xOf(snapRow[0]), y = yOf(f[0]);
        if (s === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;

    // Selectable overlay markers: ring catches, hazard hits, boost use
    for (const [et, ed, ei, kind] of rep.events || []) {
      if (!replayOverlay[kind]) continue;
      if (replayDiver !== 'all' && ei !== replayDiver) continue;
      const x = xOf(et), y = yOf(ed);
      g.globalAlpha = et <= replayT + 0.05 ? 1 : 0.32;
      if (kind === 'ring') {
        g.fillStyle = '#0b1228';
        g.strokeStyle = '#7ef4ff';
        g.lineWidth = 1.6;
        g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill(); g.stroke();
      } else if (kind === 'hit') {
        g.strokeStyle = '#ff5a73';
        g.lineWidth = 2;
        g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 4); g.moveTo(x + 4, y - 4); g.lineTo(x - 4, y + 4); g.stroke();
      } else if (kind === 'boost') {
        g.fillStyle = '#ffe17d';
        g.strokeStyle = '#0b1228';
        g.lineWidth = 1;
        g.beginPath(); g.moveTo(x, y - 4.5); g.lineTo(x + 4, y); g.lineTo(x, y + 4.5); g.lineTo(x - 4, y); g.closePath(); g.fill(); g.stroke();
      }
    }
    g.globalAlpha = 1;

    // Playhead and live diver markers at replayT
    const px = xOf(replayT);
    g.strokeStyle = '#ffffffcc';
    g.lineWidth = 1.25;
    g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(px, padT); g.lineTo(px, padT + ph); g.stroke();
    g.setLineDash([]);
    const cur = sampleReplay(rep, replayT);
    for (let i = 0; i < cur.length; i++) {
      if (replayDiver !== 'all' && replayDiver !== i) continue;
      const y = yOf(cur[i][0]);
      g.fillStyle = color(i);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(px, y, i === me() ? 5 : 4, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();

    // Live standings strip (preserving server finish order and final scores)
    if (rowsEl) {
      const order = rep.finished?.length ? rep.finished : cur.map((_, i) => i);
      if (rowsEl.children.length !== order.length) {
        rowsEl.replaceChildren(...order.map((i, rank) => {
          const r = document.createElement('div');
          r.className = 'sd-rep-row' + (i === me() ? ' me' : '');
          r.innerHTML = `<span class="rk">#${rank + 1}</span><i style="background:${color(i)}"></i><span class="nm"></span><span class="dp"></span><b class="sc"></b>`;
          return r;
        }));
      }
      order.forEach((i, rank) => {
        const r = rowsEl.children[rank], f = cur[i];
        if (!r || !f) return;
        r.classList.toggle('dim', replayDiver !== 'all' && replayDiver !== i);
        txt(r.querySelector('.nm'), name(i));
        txt(r.querySelector('.dp'), `${Math.round(f[0])}m`);
        txt(r.querySelector('.sc'), `${f[3]} / ${rep.scores?.[i] ?? f[3]} pts`);
      });
    }
  }
  // (#248) every change to my score floats up from the middle of the shaft, bigger for a bigger gain, and the score pill pops
  let gained=null;
  function showGain(v,score){const key=`${v.seed}:${v.run}`,was=gained;gained={key,score};if(was?.key!==key||score===was.score)return;
    const n=score-was.score,e=document.createElement('span');e.className=`sd-gain${n<0?' lost':n>=10?' big':''}`;e.textContent=n>0?`+${n}`:`−${-n}`;
    e.style.left=`${42+Math.random()*16}%`;e.setAttribute('aria-hidden','true');stage.append(e);setTimeout(()=>e.remove(),950);
    const pill=$('sdScore');pill.classList.remove('sd-bump','lost');void pill.offsetWidth;pill.classList.add('sd-bump');if(n<0)pill.classList.add('lost');}
  // (#247) the start card: which dive this is, what scores, how to steer, and the count
  function briefing(banner,v,watching){banner.hidden=false;const key=`${v.seed}:${watching}`;let card=banner.querySelector('.sd-brief');
    if(card?.dataset.key!==key){card=document.createElement('div');card.className='sd-brief';card.dataset.key=key;
      const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;card.append(e);};
      add('b',`Level ${v.level}${v.levelName?` · ${v.levelName}`:''}`);add('small',`Run ${v.run} of ${v.runs} · most points wins`);
      const tubed=v.style==='runner';
      add('p',tubed?'🌀 Ride the tube wall. Jump for the floating 🟡 rings and 💎 gems.':'⭕ Fly through the rings. Rings in a row build a combo.');add('p',tubed?'💥 Steer round hazards, or jump over them.':'💥 Dodge hazards. A hit breaks your combo.');
      add('p',watching?'👀 You are watching this dive.':tubed?'👆 Drag left/right · tap or swipe up to jump · ⚡ Boost':'👆 Drag to steer · ⚡ Boost for speed');add('strong','');
      banner.replaceChildren(card);}
    const count=String(Math.max(1,Math.ceil(v.go-Date.now()/1000))),big=card.lastChild;if(big.textContent!==count)big.textContent=count;}
  function render(S0, ctx0) {
    const resumed = S?.paused && !S0.paused;
    S = S0; ctx = ctx0;
    if (resumed) clearSteering();
    if (snap?.seed !== V()?.seed) lastSeq = -1;
    snap = V(); gotAt = performance.now();
    if (lastSeq < 0) events(V());
    ensureView();
    dress();
  }
  // the buttons and help for the play style
  let dressed = null;
  function dress() {
    const style = V()?.style, hint = $('sdHint');
    if (!hint || dressed === hint.dataset.style && dressed === style) return;
    dressed = style; hint.dataset.style = style;
    hint.closest('.sd')?.classList.toggle('sd-tube', tubeRun());
    $('sdJump').hidden = !tubeRun();
    if (tubeRun()) hint.textContent = 'Drag left or right to run round the tube · tap, swipe up or ⤴️ to jump · keys: ← → , Space jumps, B boosts';
  }
  function fast(data){if(data.skydrop){const old=V()||{},next=data.skydrop,sameRun=old.seed===next.seed&&old.run===next.run,results=sameRun&&next.stage==='results';
    // A compact update may arrive ahead of the full view for a new run. Wait for
    // that view instead of rendering the previous course under the new racers.
    if(!sameRun&&!Array.isArray(next.rings))return;
    S={...S,skydrop:{...(sameRun?old:{}),...next,me:old.me,seats:old.seats,coins:sameRun?old.coins:next.coins,replay:next.replay??(results?old.replay:undefined),replays:next.replays??(results?old.replays:undefined)}};snap=S.skydrop;gotAt=performance.now();ensureView();events(S.skydrop);}}
  function events(v){const evs=v?.events||[];if(lastSeq<0||evs.some(e=>e[0]<lastSeq-40)){lastSeq=evs.at(-1)?.[0]??0;return;}for(const [n,kind,i] of evs){if(n<=lastSeq)continue;lastSeq=n;if(i!==me())continue;
    if(kind==='ring'){ctx?.sfx?.('chip');ctx?.buzz?.(8);(gl||flat)?.pulse?.();}else if(kind==='hit'){gl?.sparkle?.(2);ctx?.sfx?.('thud');ctx?.buzz?.(40);(gl||flat)?.shake?.(.35);}else if(kind==='bullseye'){ctx?.sfx?.('sdbull');ctx?.buzz?.([8,20,8]);if(typeof Kit!=='undefined')Kit.callout('🎯 Dead centre! +50%','gold',{ms:800});}else if(kind==='draft'){if(typeof Kit!=='undefined')Kit.callout('🌬️ Slipstream!','cool',{ms:600});}else if(kind==='coin'){ctx?.sfx?.('tick');ctx?.buzz?.(6);gl?.sparkle?.(false);(gl||flat)?.grabCoin?.(false);}else if(kind==='gem'){ctx?.sfx?.('pop');ctx?.buzz?.(14);gl?.sparkle?.(true);(gl||flat)?.grabCoin?.(true);if(typeof Kit!=='undefined')Kit.callout('💎 +10','gold',{ms:600});}else if(kind==='boom'){gl?.sparkle?.(2);ctx?.sfx?.('thud');ctx?.buzz?.([60,40,90]);(gl||flat)?.shake?.(.6);if(typeof Kit!=='undefined')Kit.callout('💥 Mine! −12','bad',{ms:1000});}else if(kind==='graze'){ctx?.sfx?.('tick');ctx?.buzz?.(10);if(typeof Kit!=='undefined')Kit.callout('😮‍💨 Close call! +3','gold',{ms:700});}else if(kind==='streak'){ctx?.sfx?.('rise');ctx?.buzz?.([10,30,10]);if(typeof Kit!=='undefined')Kit.callout('🔥 Hot streak! +10','gold',{ms:800});}else if(kind==='gustl'||kind==='gustr'){ctx?.sfx?.('whoosh');if(typeof Kit!=='undefined')Kit.callout(kind==='gustr'?'💨 Gust ahead: pushes right →':'💨 Gust ahead: pushes left ←','cool',{ms:1400});}else if(kind==='boost')ctx?.sfx?.('whoosh');else if(kind==='finish'){hyperAt=performance.now();hyperRun=V()?.run;ctx?.sfx?.('whoosh');clearTimeout(fanfareT);fanfareT=setTimeout(()=>{fanfareT=0;if(stage?.isConnected)ctx?.sfx?.('fanfare');},cameraCalm()?250:HYPER*.7);const h=$('sdHyper');if(h&&!cameraCalm()){h.classList.remove('go');void h.offsetWidth;h.classList.add('go');}}else if(kind==='checkpoint')ctx?.sfx?.('rise');else if(kind==='sling'){ctx?.sfx?.('whoosh');ctx?.buzz?.([10,20,10]);(gl||flat)?.shake?.(.2);if(typeof Kit!=='undefined')Kit.callout('🚀 Slingshot!','gold',{ms:700});}else if(kind==='perk'){ctx?.sfx?.('pop');}else if(kind==='scrape'||kind==='bump'){gl?.sparkle?.(3);ctx?.sfx?.(kind==='bump'?'crack':'sweep');ctx?.buzz?.(kind==='bump'?45:18);(gl||flat)?.shake?.(kind==='bump'?.32:.12);if(kind==='bump'&&typeof Kit!=='undefined')Kit.callout('🧱 Wall! Hull damaged','bad',{ms:700});}
    else if(kind==='wreck'){ctx?.sfx?.('boom');ctx?.buzz?.([90,40,140]);(gl||flat)?.shake?.(.9);if(typeof Kit!=='undefined')Kit.callout('💥 Hull gone! Your ship blew up −15','bad',{ms:1600});}
    else if(kind==='respawn'){ctx?.sfx?.('rise');if(typeof Kit!=='undefined')Kit.callout('🛠️ New ship! Back in the dive','good',{ms:900});}
    else if(kind==='shield'){ctx?.sfx?.('pop');ctx?.buzz?.(20);if(typeof Kit!=='undefined')Kit.callout('🛡️ Shield blocked it!','cool',{ms:900});}
    else{if(kind==='charm')(gl||flat)?.grabCoin?.('charm');const K=typeof Kit!=='undefined'?Kit:null,say={alt:['🔀 Risky ring! ×2','gold'],slalom:['🔀 Slalom! +15','gold'],charm:['🔰 Charm: your next miss keeps the combo','cool'],charmsave:['🔰 The charm saved your combo!','good'],shortcut:['🚀 +10 · speed shortcut','gold'],recover:['⚡ Shook it off!','good'],tunnel:['🌪️ Wind tunnel ahead: the air flips left and right','cool'],finalgate:['🏁 Bonus gate!','gold'],handover:['🏃 Your turn! Take it home','gold']}[kind];if(say){ctx?.sfx?.(kind==='tunnel'||kind==='shortcut'?'whoosh':'pop');ctx?.buzz?.(15);K?.callout(say[0],say[1],{ms:1200});}}}}
  return {mount,render,fast,unmount,hazardPos,hazardAhead,forkAhead,altAhead,sampleReplay,viewIdx,turnText:(s)=> s?.skydrop?.style==='runner' ? '🌀 Run the tube · highest score wins' : '🪂 Dive through the rings · highest score wins'};
})();
