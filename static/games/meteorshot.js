// Meteor Shot: aim a comet through a floating ring. The server flies and scores each launch (games/meteorshot.py);
// this view plays the flight back on the same arc: three.js when it can, a flat drawing of the same scene when not.
UI.meteorshot = (() => {
  const RING_Y = 2.2, LIM = { angle: [18, 72], power: [8, 20], aim: [-16, 16] };
  const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));
  const $ = (id) => document.getElementById(id);
  const saved = (() => { try { return JSON.parse(sessionStorage.getItem('gn.meteor')) || {}; } catch { return {}; } })();
  const aimOf = { angle: saved.angle ?? 45, power: saved.power ?? 14, aim: saved.aim ?? 0 };
  const DEFAULT_AIM = { angle: 45, power: 14, aim: 0 };
  let lastAimed = null;   // #1704: the angles of the last shot this player fired
  let freshAimDone = false;   // #1711: the neutral reset for a fresh match runs once
  let stage, S = null, ctx = null, frame = 0, dirty = true, seen = null, flight = null, sentAt = 0, firePending = 0, impactFx = null;
  let gl = null, flat = null, ringAt = [0, 10], novaShot = false, clockSync = Date.now(), hudAt = 0;
  // ideas #958–#977: my last shot (for its ghost mark), a drag on the stage, when we last drew
  let myLast = null, aimDrag = null, lastDraw = 0;
  // #2173: shield armed, my last launch (its ghost arc), comet colour, comet cam
  let shieldOn = false, myArc = null;
  const store_ = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const load_ = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const TRAILS = { cyan: [0x64e8ff, 0x00a0e0, 0x9be9ff, '#9be9ff'], rose: [0xff9ad5, 0xd63384, 0xffc2e2, '#ffc2e2'], lime: [0xb6ff7a, 0x3fae1f, 0xd8ffb5, '#d8ffb5'],
    violet: [0xc9a7ff, 0x7b2cbf, 0xe0ccff, '#e0ccff'], ember: [0xffb36b, 0xe05a00, 0xffd2a3, '#ffd2a3'] };
  let trailKind = load_('meteor.trail') || 'cyan', cometCam = !!load_('meteor.cam');
  // #962: a few cues of its own
  const snd = (fn) => window.Snd?.play?.((t, K) => fn(t, K, K.at({ room: 'hall', send: 0.3 })));
  const SND = {
    ring: (good) => snd((t, K, d) => { [660, 880, good ? 1320 : 990].forEach((f, n) => K.mode(d, t + n * 0.07, f, 0.07, 0.5)); }),
    star: () => snd((t, K, d) => { K.mode(d, t, 1568, 0.06, 0.35); K.mode(d, t + 0.05, 2093, 0.05, 0.3); }),
    // #1705: the launch: a rising whoosh as the comet leaves; a fanfare when a constellation is completed
    launch: () => snd((t, K, d) => { K.burst(d, t, { type: 'bandpass', f: 300, f1: 1800, q: 1.2, vol: 0.14, tau: 0.35, dur: 0.6, attack: 0.05 }); K.sweep(d, t, { f0: 180, f1: 520, dur: 0.5, vol: 0.05, attack: 0.08 }); }),
    fanfare: () => snd((t, K, d) => { [784, 988, 1175, 1568].forEach((f, n) => K.mode(d, t + n * 0.08, f, 0.07, 0.6)); }),
    rock: () => snd((t, K, d) => { K.burst(d, t, { type: 'lowpass', f: 500, q: 0.8, vol: 0.35, tau: 0.12 }); for (let k = 0; k < 6; k++) K.burst(d, t + 0.04 + k * 0.03, { type: 'bandpass', f: K.R(800, 2400), q: 2, vol: 0.06, tau: 0.02 }); }),
  };

  // the comet's position t seconds after launch (same maths as fly() on the server); z runs down-range (negative)
  function pos(s, t) {
    const r = s.angle * Math.PI / 180, vz = s.power * Math.cos(r), vy = s.power * Math.sin(r);
    return [Math.tan(s.aim * Math.PI / 180) * vz * t + s.wind * t * t * 0.8, vy * t - (s.gravity ?? 4.9) * t * t, -vz * t];
  }
  const flightTime = (s) => s.target[1] / (s.power * Math.cos(s.angle * Math.PI / 180));
  const elapsedNow = () => flight ? (flight.s.elapsed || 0) + flight.t : (S?.elapsed || 0) + (Date.now() - clockSync) / 1000;
  function targetAt(elapsed) {
    const m = S?.motion || {}, phase = (m.phase || 0) + elapsed * (m.speed || 0);
    return [(S?.target?.[0] || 0) + (m.drift || 0) * Math.sin(phase), RING_Y + (m.drift || 0) * 0.2 * Math.cos(phase * 0.8), -(S?.target?.[1] || ringAt[1])];
  }
  // the stars and asteroids on screen: a shot being replayed keeps its own round's, even after the next round starts
  const field = () => (flight ? [flight.s.stars || [], flight.s.rocks || []] : [S?.stars || [], S?.rocks || []]);
  const extras = () => (flight ? [flight.s.gates || [], flight.s.bonusRing || null] : [S?.gates || [], S?.bonusRing || null]);
  const taken = (i) => !!flight && (flight.s.got || []).some(([k, t]) => k === i && flight.t >= t);
  const endOf = (f) => (f.s.broke != null ? pos(f.s, f.s.broke) : [f.hit[0], f.hit[1], -f.s.target[1]]);
  function preview() {
    const s = { ...aimOf, target: ringAt, wind: S?.wind || 0, gravity: S?.gravity ?? 4.9 };
    const T = flightTime(s), hit = pos(s, T);
    const targetHit = targetAt(elapsedNow() + T);
    const miss = Math.hypot(hit[0] - targetHit[0], hit[1] - targetHit[1]);
    // the server's own walk along the path (along(): 90 steps, an asteroid stops it, a 🛡️ takes the first)
    const rocks = field()[1]; let broke = null, spared = shieldOn && S?.shield ? null : -1;
    for (let k = 1; k <= 90 && broke == null; k++) {
      const q = pos(s, T * k / 90), at = rocks.findIndex((r, i) => i !== spared && Math.hypot(q[0] - r[0], q[1] - r[1], q[2] + r[2]) < 0.8);
      if (at >= 0) { if (spared === null) spared = at; else broke = T * k / 90; }
    }
    const base = broke != null || miss > 1.6 ? 0 : Math.max(1, 100 - Math.floor(miss * 22));   // (the server's rule: only through the ring, #972)
    const me = S?.board?.find((b) => b.id === ctx?.me), streakBonus = base >= 80 ? Math.min(45, (me?.streak || 0) * 15) : 0;
    // without full aim help only the first part of the arc is drawn, and there's no estimate
    const full = S?.guide === 'full', shown = full ? T : T * 0.38;
    // #1702: the estimate counts a lucky ring's ×1.5 and the stars the arc would pass (20 each, 40 for them all), as the server does
    const [stars] = field(), STAR_PTS_EST = 20, STAR_CONST = 40, STAR_R_EST = 0.75;
    const left = stars.filter((_, i) => !taken(i));
    const got = left.filter((st0) => { for (let k = 1; k <= 90 && (broke == null || T * k / 90 < broke); k++) { const q = pos(s, T * k / 90); if (Math.hypot(q[0] - st0[0], q[1] - st0[1], q[2] - -st0[2]) < STAR_R_EST) return true; } return false; }).length;
    const starPts = got ? STAR_PTS_EST * got + (got === stars.length ? STAR_CONST : 0) : 0;
    const lucky = S?.twist === 'lucky' ? 1.5 : 1;
    const verdict = broke != null ? 'rock' : miss <= 1.6 ? 'hit' : 'miss', near = broke != null ? pos(s, broke) : hit;
    const says = verdict === 'rock' ? '🪨 Hits an asteroid' : verdict === 'hit' ? `✅ Through the ring, ${miss.toFixed(1)} from the centre` : `❌ Misses the ring by ${(miss - 1.6).toFixed(1)}`;
    return { s, T, shown: broke != null && full ? broke : shown, full, hit, targetHit, miss, verdict, near, says, points: Math.floor(base * (novaShot ? 1.5 : 1) * (S?.finale ? 2 : 1) * lucky) + streakBonus + starPts };
  }

  function mount(main, side) {
    main.innerHTML = `<div class="meteor-wrap">
      <div class="meteor-stage" id="msStage"><div class="meteor-hud" id="msHud"></div><div class="meteor-pop" id="msPop" hidden></div><div class="meteor-wait" id="msWait" hidden></div></div>
      <div class="meteor-controls">
        <label>📐 Angle <input id="msAngle" type="range" min="18" max="72" step="1"><b id="msAngleN"></b></label>
        <label>💪 Power <input id="msPower" type="range" min="8" max="20" step="0.5"><b id="msPowerN"></b></label>
        <label>↔ Aim <input id="msAim" type="range" min="-16" max="16" step="0.5"><b id="msAimN"></b></label>
        <button id="msCentre" type="button" class="ms-mini" title="Centre the aim (double-click a slider to reset it)">⌖ Centre</button>
        <button id="msLast" type="button" class="ms-mini" title="Copy the angles of your last shot">↺ Last shot</button>
        <button id="msNova" type="button" aria-pressed="false">🌟 Nova ×1.5</button>
        <button id="msShield" type="button" aria-pressed="false" hidden>🛡️ Shield</button>
        <button id="msFire" type="button">☄️ Fire</button>
      </div>
      <div class="meteor-practice" id="msPractice" hidden>🧪 <label>💨 Wind <input id="msPWind" type="range" min="-1.4" max="1.4" step="0.1" value="0"><b id="msPWindN">0</b></label>
        <label>Gravity <select id="msPGrav"><option value="3.4">🌕 Low</option><option value="4.9" selected>🪐 Standard</option><option value="6.4">🪨 Heavy</option></select></label>
        <button id="msPNew" type="button">New ring</button><button id="msPDone" type="button">Finish</button></div>
      <p class="hint">Bend your comet through the ⭐ stars and into the drifting ring, round the 🪨 asteroids. Only the start of the arc is shown. Score 80+ on the ring for streak bonuses; use your one Nova shot for 1.5× points. Keys: ↑↓ angle, ←→ aim, W/S power, Space fires.</p></div>`;
    side.innerHTML = `<div class="panel"><h3>☄️ Scores</h3><div id="msSide"></div><div id="msStats"></div><p class="hint left">The ring and wind change each round. Each player gets one Nova shot worth 1.5×.</p>
      <label class="meteor-opt">☄️ Comet trail <select id="msTrail">${Object.keys(TRAILS).map((k) => `<option value="${k}">${k}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" id="msCam"> 🎥 Comet cam: ride along with each shot</label><div id="msDaily"></div></div>`;
    stage = $('msStage');
    Kit.fit(stage);  // landscape: the sky takes the window's height
    for (const k of ['angle', 'power', 'aim']) {
      const inp = $(`ms${k[0].toUpperCase()}${k.slice(1)}`);
      inp.value = aimOf[k];
      inp.oninput = () => setAim(k, +inp.value);
      inp.ondblclick = () => setAim(k, DEFAULT_AIM[k]);   // #1704: double-click a slider to reset it
    }
    // #1704: the Centre button zeroes the aim; the last shot's angles can be copied back
    $('msCentre').onclick = () => { setAim('aim', 0); };
    $('msLast').onclick = () => { if (lastAimed) { setAim('angle', lastAimed.angle); setAim('power', lastAimed.power); setAim('aim', lastAimed.aim); } };
    showAim();
    $('msNova').onclick = () => { novaShot = !novaShot; paint(); };
    $('msShield').onclick = () => { shieldOn = !shieldOn; paint(); };
    $('msTrail').value = trailKind;
    $('msTrail').onchange = (e) => { trailKind = e.target.value; store_('meteor.trail', trailKind === 'cyan' ? null : trailKind); dirty = true; };
    $('msCam').checked = cometCam;
    $('msCam').onchange = (e) => { cometCam = e.target.checked; store_('meteor.cam', cometCam || null); };
    $('msPWind').oninput = (e) => { $('msPWindN').textContent = (+e.target.value).toFixed(1); };
    $('msPNew').onclick = () => ctx?.myTurn && !flight && ctx.act('tune', { wind: +$('msPWind').value, gravity: +$('msPGrav').value });
    $('msPDone').onclick = () => ctx?.myTurn && ctx.act('done', {});
    $('msFire').onclick = fire;
    const key = (e) => {
      if (e.target?.matches?.('input[type=text], input[type=search], textarea')) return;
      // #1715: Shift makes the arrows and W/S finer (a tenth of a step), and N toggles the Nova
      const fine = e.shiftKey ? 0.2 : 1;
      const step = { ArrowUp: ['angle', 1], ArrowDown: ['angle', -1], ArrowRight: ['aim', 0.5], ArrowLeft: ['aim', -0.5], KeyW: ['power', 0.5], KeyS: ['power', -0.5] }[e.code];
      if (e.code === 'KeyN' && !e.ctrlKey && !e.metaKey && !e.altKey && $('msNova') && !$('msNova').disabled) { e.preventDefault(); $('msNova').click(); return; }
      if (step) { e.preventDefault(); setAim(step[0], aimOf[step[0]] + step[1] * fine); }
      else if (e.code === 'Space' && e.target?.tagName !== 'BUTTON') { e.preventDefault(); fire(); }
    };
    addEventListener('keydown', key);
    const ro = new ResizeObserver(() => { dirty = true; });
    ro.observe(stage);
    mount.off = () => { removeEventListener('keydown', key); ro.disconnect(); };
    // #966: drag on the sky to aim: sideways turns the aim, up and down the angle; the wheel sets the power
    stage.style.touchAction = 'none';
    stage.addEventListener('pointerdown', (e) => { if (!ctx?.myTurn || flight) return; aimDrag = { x: e.clientX, y: e.clientY, a: aimOf.angle, m: aimOf.aim }; try { stage.setPointerCapture(e.pointerId); } catch { /* gone */ } });
    stage.addEventListener('pointermove', (e) => { if (!aimDrag) return; setAim('aim', aimDrag.m + (e.clientX - aimDrag.x) * 0.05); setAim('angle', aimDrag.a - (e.clientY - aimDrag.y) * 0.12); });
    const endAim = () => { aimDrag = null; };
    stage.addEventListener('pointerup', endAim); stage.addEventListener('pointercancel', endAim);
    stage.addEventListener('wheel', (e) => { if (!ctx?.myTurn || flight) return; e.preventDefault(); setAim('power', aimOf.power - Math.sign(e.deltaY) * 0.5); }, { passive: false });
    flat = makeFlat(stage);
    GL3.load().then(() => {
      if (!stage?.isConnected || gl) return;
      GL3.revive(stage, { build: () => { gl?.dispose(); gl = make3d(stage); if (gl) { flat?.dispose(); flat = null; } return gl; },
        flat: () => { flat ||= makeFlat(stage); }, unflat: () => { flat?.dispose(); flat = null; } });
      dirty = true;
    }).catch(() => {});
    loop();
  }

  function setAim(k, v) {
    aimOf[k] = +clamp(v, LIM[k]).toFixed(1);
    const inp = $(`ms${k[0].toUpperCase()}${k.slice(1)}`);
    if (inp && +inp.value !== aimOf[k]) inp.value = aimOf[k];
    try { sessionStorage.setItem('gn.meteor', JSON.stringify(aimOf)); } catch {}
    showAim(); dirty = true;
  }
  function showAim() {
    $('msAngleN').textContent = `${aimOf.angle}°`;
    $('msPowerN').textContent = aimOf.power;
    const a = aimOf.aim;
    $('msAimN').textContent = Math.abs(a) < 0.25 ? '0' : `${a < 0 ? '◀' : ''}${Math.abs(a)}°${a > 0 ? '▶' : ''}`;
  }

  function fire() {
    if (!ctx?.myTurn || !S || flight || Date.now() - sentAt < 1500) return;
    sentAt = Date.now();
    $('msFire').disabled = true;
    lastAimed = { ...aimOf };   // #1704
    // #1713: the fire stays locked until the comet is on its way (or the turn passes, or the server refuses)
    firePending = Date.now();
    ctx.act('fire', { angle: aimOf.angle, power: aimOf.power, aim: aimOf.aim, nova: novaShot, ...(shieldOn && S.shield ? { shield: true } : {}) })
      .catch(() => { firePending = 0; $('msFire').disabled = !ctx?.myTurn || !!flight; });
  }

  // ---- 3D -----------------------------------------------------------------------------------------------
  function make3d(host) {
    const T = THREE;
    const renderer = GL3.renderer({ alpha: false }, { onLost: () => GL3.revive(host, { build: () => { gl?.dispose(); gl = make3d(host); return gl; }, flat: () => { flat ||= makeFlat(host); }, unflat: () => { flat?.dispose(); flat = null; } }) });
    if (!renderer) return null;
    const canvas = renderer.domElement; canvas.className = 'meteor-gl';
    host.prepend(canvas);
    const scene = new T.Scene(); scene.background = new T.Color('#071426');
    const st = GL3.stage(renderer, scene, { fog: ['#071426', 24, 60], hemi: [0x6f9fd8, 0x0a1424, 0.55], key: { i: 0.45, shadow: false }, env: false, exposure: 0.95 });
    const camera = new T.PerspectiveCamera(50, 1, 0.1, 120);
    const light = new T.PointLight(0x53ddff, 6, 22); light.position.set(0, 7, -8); scene.add(light);
    const floor = new T.Mesh(new T.PlaneGeometry(90, 70), new T.MeshStandardMaterial({ color: 0x0b1a2b, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.15, -15); scene.add(floor);
    const grid = new T.GridHelper(70, 35, 0x24607b, 0x18364d); grid.position.set(0, -0.12, -15); scene.add(grid);
    const pad = new T.Mesh(new T.CylinderGeometry(0.7, 0.9, 0.3, 24), new T.MeshStandardMaterial({ color: 0x1f4560, roughness: 0.6 }));
    pad.position.y = -0.1; scene.add(pad);
    const padGlow = new T.Mesh(new T.TorusGeometry(0.82, 0.035, 8, 40), new T.MeshBasicMaterial({ color: 0x20cfff, transparent: true, opacity: 0.75, blending: T.AdditiveBlending }));
    padGlow.rotation.x = Math.PI / 2; padGlow.position.y = 0.07; scene.add(padGlow);
    const ringMat = new T.MeshStandardMaterial({ color: 0xffc857, emissive: 0x8c4210, roughness: 0.35 });
    let ringTint = 'gold';
    const ring = new T.Mesh(new T.TorusGeometry(1.45, 0.13, 16, 64), ringMat); scene.add(ring);
    const haloMat = new T.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.34, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
    const halo = new T.Mesh(new T.TorusGeometry(1.72, 0.055, 8, 64), haloMat); scene.add(halo);
    // #1716: a faint dashed track on the floor across the ring's sweep, so the drift's reach reads at a glance
    const trackMat = new T.MeshBasicMaterial({ color: 0x53ddff, transparent: true, opacity: 0.28, depthWrite: false });
    const trackDashes = Array.from({ length: 22 }, () => { const d = new T.Mesh(new T.PlaneGeometry(0.1, 0.05), trackMat); d.rotation.x = -Math.PI / 2; scene.add(d); return d; });
    const portal = new T.Mesh(new T.TorusGeometry(1.08, 0.025, 8, 64), new T.MeshBasicMaterial({ color: 0x53ddff, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false })); scene.add(portal);
    const ghostTarget = new T.Mesh(new T.TorusGeometry(1.45, 0.045, 8, 48), new T.MeshBasicMaterial({ color: 0x53ddff, transparent: true, opacity: 0.4, blending: T.AdditiveBlending, depthWrite: false })); scene.add(ghostTarget);
    const core = new T.Mesh(new T.SphereGeometry(0.28, 20, 14), new T.MeshStandardMaterial({ color: 0xfff0a5, emissive: 0xff8c24, emissiveIntensity: 1.3 }));
    ring.add(core);
    // #959: an energy beacon holds the ring up: a glowing column with a pulsing foot
    const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.11, 1, 12, 1, true), new T.MeshBasicMaterial({ color: 0x53ddff, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    scene.add(post);
    const beaconFoot = new T.Mesh(new T.RingGeometry(0.15, 0.45, 32), new T.MeshBasicMaterial({ color: 0x53ddff, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    beaconFoot.rotation.x = -Math.PI / 2; scene.add(beaconFoot);
    // #960: the wind as streaks drifting across the range, and a vane on the pad
    const NW = 70, windPts = new Float32Array(NW * 3), windSeed = Array.from({ length: NW }, () => [Math.random() * 16 - 8, 0.5 + Math.random() * 5, -1 - Math.random() * 13]);
    const windGeo = new T.BufferGeometry(); windGeo.setAttribute('position', new T.BufferAttribute(windPts, 3));
    const windStreaks = new T.Points(windGeo, new T.PointsMaterial({ color: 0xbfe8ff, size: 0.09, transparent: true, opacity: 0.5, depthWrite: false }));
    windStreaks.frustumCulled = false; scene.add(windStreaks);
    const vaneGeo = new T.ConeGeometry(0.12, 0.45, 10); vaneGeo.rotateZ(-Math.PI / 2);
    const vane = new T.Mesh(vaneGeo, new T.MeshBasicMaterial({ color: 0xbfe8ff })); vane.position.set(0, 0.55, 0.9); scene.add(vane);
    // #963: the comet's shadow on the floor
    const shadow = new T.Mesh(new T.CircleGeometry(0.35, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.visible = false; scene.add(shadow);
    // #962: bits of asteroid when a comet smashes into one
    const ND = 30, debPts = new Float32Array(ND * 3), debDir = Array.from({ length: ND }, () => [Math.random() * 2 - 1, Math.random() * 2 - 0.4, Math.random() * 2 - 1]);
    const debGeo = new T.BufferGeometry(); debGeo.setAttribute('position', new T.BufferAttribute(debPts, 3));
    const debris = new T.Points(debGeo, new T.PointsMaterial({ color: 0xb09a86, size: 0.18, transparent: true, depthWrite: false }));
    debris.frustumCulled = false; debris.visible = false; scene.add(debris);
    // #967: where my last shot crossed the ring, relative to the ring (a faint dashed mark)
    const lastMark = new T.Mesh(new T.RingGeometry(0.16, 0.22, 24), new T.MeshBasicMaterial({ color: 0xff9ad5, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }));
    lastMark.visible = false; scene.add(lastMark);
    const camAt = { pos: new T.Vector3(4.2, 4.6, 6.6), look: new T.Vector3(-0.2, 2.2, -8.5) };
    const comet = new T.Mesh(new T.SphereGeometry(0.3, 20, 14), new T.MeshStandardMaterial({ color: 0x64e8ff, emissive: 0x00a0e0, emissiveIntensity: 1.5 }));
    comet.visible = false; scene.add(comet);
    const cometGlow = new T.Mesh(new T.SphereGeometry(0.58, 16, 12), new T.MeshBasicMaterial({ color: 0x32dfff, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false })); comet.add(cometGlow);
    comet.add(new T.PointLight(0x36dfff, 3, 8));
    const TRAIL = 60, trailGeo = new T.BufferGeometry();
    trailGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(TRAIL * 3), 3));
    const trail = new T.Line(trailGeo, new T.LineBasicMaterial({ color: 0x9be9ff, transparent: true, opacity: 0.85 }));
    trail.frustumCulled = false; scene.add(trail);
    const sparksGeo = new T.BufferGeometry(); sparksGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(TRAIL * 3), 3));
    const sparks = new T.Points(sparksGeo, new T.PointsMaterial({ color: 0x9be9ff, size: 0.16, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }));
    sparks.frustumCulled = false; scene.add(sparks);
    const arrowGeo = new T.BufferGeometry(); arrowGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3));
    const arrow = new T.Line(arrowGeo, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
    arrow.frustumCulled = false; scene.add(arrow);
    const previewGeo = new T.BufferGeometry(); previewGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(48 * 3), 3));
    // #963: the guide fades out toward its tip (vertex colours run from cyan into the night)
    const pvCol = new Float32Array(48 * 3);
    for (let i = 0; i < 48; i++) { const k = 1 - Math.max(0, (i - 30) / 17); pvCol.set([0.03 + 0.29 * k, 0.08 + 0.79 * k, 0.15 + 0.85 * k], i * 3); }
    previewGeo.setAttribute('color', new T.BufferAttribute(pvCol, 3));
    const previewLine = new T.Line(previewGeo, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8 }));
    previewLine.frustumCulled = false; scene.add(previewLine);
    // the closest approach: from where the comet crosses to the ring's centre, green through it and red past it
    const missGeo = new T.BufferGeometry(); missGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3));
    const missLine = new T.Line(missGeo, new T.LineBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.9 })); missLine.frustumCulled = false; missLine.visible = false; scene.add(missLine);
    const landing = new T.Mesh(new T.SphereGeometry(0.14, 12, 8), new T.MeshBasicMaterial({ color: 0x53ddff })); scene.add(landing);
    const burst = new T.Mesh(new T.RingGeometry(0.3, 0.5, 32), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, side: T.DoubleSide }));
    burst.visible = false; scene.add(burst);
    // a shower of sparks where the comet lands: gold on a bullseye, green on a good one, ember-orange on a graze
    const SH = 48, shDir = Array.from({ length: SH }, () => { const a = Math.random() * 6.283, b = Math.random() * 3.1416, sp = 0.5 + Math.random(); return [Math.sin(b) * Math.cos(a) * sp, Math.cos(b) * sp, Math.sin(b) * Math.sin(a) * sp]; });
    const shGeo = new T.BufferGeometry(); shGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(SH * 3), 3));
    const shower = new T.Points(shGeo, new T.PointsMaterial({ size: 0.22, color: 0xffd166, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    shower.visible = false; shower.frustumCulled = false; scene.add(shower);
    const stars = new T.BufferGeometry(), sp = new Float32Array(520 * 3), starColors = new Float32Array(520 * 3);
    for (let i = 0; i < 520; i++) {
      sp.set([(Math.random() - 0.5) * 90, 2 + Math.random() * 36, -10 - Math.random() * 75], i * 3);
      const tint = Math.random(); starColors.set([0.45 + tint * 0.45, 0.68 + tint * 0.28, 0.9 + tint * 0.1], i * 3);
    }
    stars.setAttribute('position', new T.BufferAttribute(sp, 3));
    stars.setAttribute('color', new T.BufferAttribute(starColors, 3));
    scene.add(new T.Points(stars, new T.PointsMaterial({ color: 0xffffff, vertexColors: true, size: 0.17, sizeAttenuation: true, transparent: true, opacity: 0.9 })));

    const starGeo = new T.OctahedronGeometry(0.36), starMat = new T.MeshStandardMaterial({ color: 0xffe36a, emissive: 0xd9a400, emissiveIntensity: 1.4 });
    const rockGeo = new T.DodecahedronGeometry(0.62), rockMat = new T.MeshStandardMaterial({ color: 0x8a7766, roughness: 1, flatShading: true });
    const starMeshes = [], rockMeshes = [];
    let starFlight = null, starSeen = new Set(), starFx = [];   // #1699
    let impactMeshes = [];   // #1717: the rock-break rings and scorch marks
    const dropGeo = new T.BufferGeometry(); dropGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(8 * 6), 3));
    const drops = new T.LineSegments(dropGeo, new T.LineBasicMaterial({ color: 0x9be9ff, transparent: true, opacity: 0.35 }));
    drops.frustumCulled = false; scene.add(drops);
    // #1700: asteroids get their own amber drop lines; a star's line goes once it's collected
    const rockDropGeo = new T.BufferGeometry(); rockDropGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(8 * 6), 3));
    const rockDrops = new T.LineSegments(rockDropGeo, new T.LineBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.4 }));
    rockDrops.frustumCulled = false; scene.add(rockDrops);

    // #2173: 🔗 gate pair, 💫 the small bonus ring, the ghost of my last arc
    const gateGeo = new T.TorusGeometry(0.7, 0.06, 8, 32), gateMat = new T.MeshBasicMaterial({ color: 0x7df9c0, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
    const gateMeshes = [0, 1].map(() => { const m = new T.Mesh(gateGeo, gateMat); m.visible = false; scene.add(m); return m; });
    const bonusRing = new T.Mesh(new T.TorusGeometry(0.55, 0.08, 10, 40), new T.MeshStandardMaterial({ color: 0xff7ad9, emissive: 0xb0207a, emissiveIntensity: 1.2 }));
    bonusRing.visible = false; scene.add(bonusRing);
    const ghostArcGeo = new T.BufferGeometry(); ghostArcGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(40 * 3), 3));
    const ghostArc = new T.Line(ghostArcGeo, new T.LineDashedMaterial({ color: 0xff9ad5, transparent: true, opacity: 0.45, dashSize: 0.3, gapSize: 0.2 }));
    ghostArc.frustumCulled = false; ghostArc.visible = false; scene.add(ghostArc);
    let lastNow = 0;
    function draw(now) {
      const dt = Math.min(0.1, lastNow ? (now - lastNow) / 1000 : 0.016); lastNow = now;
      const w = host.clientWidth || 320, h = host.clientHeight || 300;
      if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || camera.aspect !== w / h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      // behind the launcher, looking down-range; a narrow screen backs off so the ring's sideways range fits
      const back = w / h < 0.8 ? 4 : 0;
      // off to one side, so that how far along each star hangs can be read
      const currentTarget = targetAt(elapsedNow());
      // #958: in flight, the camera drifts in behind the comet and, on the final approach, toward the ring
      let cp = [4.2, 4.6 + back * 0.3, 6.6 + back], cl = [-0.2, 2.2, -8.5];
      if (flight && flight.t < flight.T + 0.8) {
        const u = Math.min(1, flight.t / flight.T), e = u * u * (3 - 2 * u), cpos = pos(flight.s, Math.min(flight.t, flight.s.broke ?? flight.t));
        cp = [cp[0] * (1 - e) + (cpos[0] + 2.2) * e, cp[1] * (1 - e) + (cpos[1] + 2.0) * e, cp[2] * (1 - e) + (cpos[2] + 5.5 + back) * e];
        cl = [cl[0] * (1 - e) + currentTarget[0] * e, cl[1] * (1 - e) + currentTarget[1] * e, cl[2] * (1 - e) + currentTarget[2] * e];
      }
      if (cometCam && flight && flight.t < flight.T + 0.4) {   // #2173.15 🎥 ride along just behind the comet
        const tt = Math.min(flight.t, flight.s.broke ?? flight.T), p0 = pos(flight.s, tt), p1 = pos(flight.s, tt + 0.08);
        const dz = p1[2] - p0[2] || -0.01, dy = p1[1] - p0[1], dx = p1[0] - p0[0], k = 2.4 / Math.hypot(dx, dy, dz);
        cp = [p0[0] - dx * k, p0[1] - dy * k + 0.6, p0[2] - dz * k]; cl = [p0[0] + dx * k * 2, p0[1] + dy * k * 2, p0[2] + dz * k * 2];
      }
      const ke = 1 - Math.exp(-dt * (cometCam && flight ? 9 : 3));
      camAt.pos.lerp(new T.Vector3(...cp), ke); camAt.look.lerp(new T.Vector3(...cl), ke);
      camera.position.copy(camAt.pos); camera.lookAt(camAt.look);
      ring.position.set(...currentTarget); ring.rotation.z = Math.sin(now * 0.0008) * 0.12;
      halo.position.copy(ring.position); halo.rotation.z = -ring.rotation.z * 1.4 + now * 0.00012;
      portal.position.copy(ring.position); portal.rotation.z = ring.rotation.z * 0.7 - now * 0.00018;
      haloMat.opacity = 0.25 + (Math.sin(now * 0.003) + 1) * 0.09;
      // #1698: the ring and halo change colour while a multiplier is live: green for a lucky ring, magenta for the finale
      const tint = S?.finale ? 'finale' : S?.twist === 'lucky' ? 'lucky' : 'gold';
      if (tint !== ringTint) { ringTint = tint; const [rc, hc] = tint === 'finale' ? [0xff5fb8, 0xff5fb8] : tint === 'lucky' ? [0x7dff8a, 0x7dff8a] : [0xffc857, 0xffc857]; ringMat.color.setHex(rc); haloMat.color.setHex(hc); }
      {
        const dr = S?.motion?.drift || 0, cx = S?.target?.[0] || 0, cz = -(S?.target?.[1] || ringAt[1]);
        trackDashes.forEach((d, i) => { const u = i / (trackDashes.length - 1); d.visible = dr > 0.05 && i % 2 === 0; d.position.set(cx - dr + 2 * dr * u, 0.04, cz); });
      }
      post.scale.y = currentTarget[1] - 1.45; post.position.set(currentTarget[0], (currentTarget[1] - 1.45) / 2 - 0.12, currentTarget[2]);
      post.material.opacity = 0.4 + 0.2 * Math.sin(now * 0.006);
      beaconFoot.position.set(currentTarget[0], -0.1, currentTarget[2]); beaconFoot.scale.setScalar(1 + 0.25 * Math.sin(now * 0.004));
      // #960 wind
      const wnd = (flight ? flight.s.wind : S?.wind) || 0;
      windStreaks.visible = Math.abs(wnd) > 0.05;
      for (let i = 0; i < NW; i++) { const sd = windSeed[i]; let x = sd[0] + wnd * now * 0.0016 * (0.6 + (i % 5) * 0.15); x = ((x + 8) % 16 + 16) % 16 - 8; windPts.set([x, sd[1] + Math.sin(now * 0.001 + i) * 0.1, sd[2]], i * 3); }
      windGeo.attributes.position.needsUpdate = true; windStreaks.material.opacity = Math.min(0.7, 0.2 + Math.abs(wnd) * 0.45);
      vane.visible = Math.abs(wnd) > 0.05; vane.rotation.y = wnd > 0 ? 0 : Math.PI; vane.scale.set(0.6 + Math.abs(wnd), 1, 1);
      // #961: a Nova shot lights the pad gold
      padGlow.material.color.setHex(novaShot && !flight ? 0xffc857 : 0x20cfff); padGlow.scale.setScalar(novaShot && !flight ? 1 + 0.08 * Math.sin(now * 0.01) : 1);
      // #967: my previous shot's mark, placed the same way off the ring as it crossed last time
      lastMark.visible = !!myLast && !flight;
      if (lastMark.visible) lastMark.position.set(currentTarget[0] + myLast[0], currentTarget[1] + myLast[1], currentTarget[2] + 0.05);
      // the launch direction (not the path): a short line from the pad
      const a = aimOf.angle * Math.PI / 180, m = aimOf.aim * Math.PI / 180, L = aimOf.power * 0.16;
      arrowGeo.attributes.position.array.set([0, 0.2, 0, Math.sin(m) * Math.cos(a) * L, 0.2 + Math.sin(a) * L, -Math.cos(m) * Math.cos(a) * L]);
      arrowGeo.attributes.position.needsUpdate = true;
      arrow.visible = !flight && !!ctx?.myTurn;
      previewLine.visible = arrow.visible; landing.visible = arrow.visible;
      ghostTarget.visible = arrow.visible; missLine.visible = false;
      if (previewLine.visible) {
        const pv = preview(), arr = previewGeo.attributes.position.array;
        for (let i = 0; i < 48; i++) arr.set(pos(pv.s, pv.shown * i / 47), i * 3);
        previewGeo.attributes.position.needsUpdate = true; landing.position.set(...pv.near);
        const tint = { hit: 0x4ade80, miss: 0xff6b6b, rock: 0xffa94d }[pv.verdict];
        landing.material.color.setHex(tint); landing.scale.setScalar(pv.verdict === 'hit' ? 1 : 1.5);
        missLine.visible = pv.full && pv.verdict !== 'rock'; missLine.material.color.setHex(tint);
        missGeo.attributes.position.array.set([...pv.near, ...pv.targetHit]); missGeo.attributes.position.needsUpdate = true;
        landing.visible = pv.full;   // #2173.9 where the ring will be when the comet gets there: always shown
        ghostTarget.material.opacity = pv.full ? 0.4 : 0.26;
        ghostTarget.position.set(...pv.targetHit); ghostTarget.rotation.z = ring.rotation.z;
      }
      ghostArc.visible = arrow.visible && !!myArc;   // #2173.5 the ghost of my last launch, to compare
      if (ghostArc.visible) {
        const ga = ghostArcGeo.attributes.position.array, gT = myArc.broke ?? flightTime(myArc);
        for (let i = 0; i < 40; i++) ga.set(pos(myArc, gT * i / 39), i * 3);
        ghostArcGeo.attributes.position.needsUpdate = true; ghostArc.computeLineDistances();
      }
      const [gates, bonus] = extras(), ringZ = -((flight ? flight.s.target : S?.target) || ringAt)[1];
      gateMeshes.forEach((m, i) => { m.visible = !!gates[i]; if (gates[i]) { m.position.set(gates[i][0], gates[i][1], -gates[i][2]); m.scale.setScalar(1 + 0.06 * Math.sin(now * 0.006 + i)); } });
      bonusRing.visible = !!bonus;
      if (bonus) { bonusRing.position.set(bonus[0], bonus[1], ringZ); bonusRing.rotation.z = now * 0.0015; }
      const f = flight;
      const [stars, rocks] = field();
      while (starMeshes.length < stars.length) { const m = new T.Mesh(starGeo, starMat); starMeshes.push(m); scene.add(m); }
      while (rockMeshes.length < rocks.length) { const m = new T.Mesh(rockGeo, rockMat); rockMeshes.push(m); scene.add(m); }
      starMeshes.forEach((m, i) => { m.visible = !!stars[i] && !taken(i); if (stars[i]) { m.position.set(stars[i][0], stars[i][1], -stars[i][2]); m.rotation.y = now * 0.002 + i; m.scale.setScalar(1 + Math.sin(now * 0.005 + i) * 0.12); } });
      // #1699: a star collected sends out a gold ring of light (≈0.5 s), so the Constellation progress lands
      if (flight !== starFlight) { starFlight = flight; starSeen = new Set(); }
      stars.forEach(([x, y, d], i) => { if (taken(i) && !starSeen.has(i)) { starSeen.add(i); const r = new T.Mesh(new T.RingGeometry(0.22, 0.34, 28), new T.MeshBasicMaterial({ color: 0xffe36a, transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); r.position.set(x, y, -d); scene.add(r); starFx.push({ r, t0: now }); } });
      starFx = starFx.filter((fx) => { const k = (now - fx.t0) / 500; if (k >= 1) { scene.remove(fx.r); fx.r.geometry.dispose(); fx.r.material.dispose(); return false; } fx.r.scale.setScalar(1 + k * 2.2); fx.r.material.opacity = 0.95 * (1 - k); return true; });
      rockMeshes.forEach((m, i) => { m.visible = !!rocks[i]; if (rocks[i]) { m.position.set(rocks[i][0], rocks[i][1], -rocks[i][2]); m.rotation.set(now * 0.0004 + i, now * 0.0007, 0); } });
      // a drop line to the floor under each star still to collect, and each asteroid (amber)
      const lines = dropGeo.attributes.position.array; lines.fill(0);
      let ns = 0; stars.forEach(([x, y, d], i) => { if (!taken(i) && ns < 8) { lines.set([x, y, -d, x, -0.1, -d], ns * 6); ns++; } });
      dropGeo.attributes.position.needsUpdate = true; dropGeo.setDrawRange(0, ns * 2);
      const rl = rockDropGeo.attributes.position.array; rl.fill(0);
      const nr = Math.min(8, rocks.length); rocks.slice(0, nr).forEach(([x, y, d], i) => rl.set([x, y, -d, x, -0.1, -d], i * 6));
      rockDropGeo.attributes.position.needsUpdate = true; rockDropGeo.setDrawRange(0, nr * 2);
      // #1717: an asteroid breaking the comet: the rock flashes, and a ring and a scorch mark spread where it struck
      if (impactFx && !impactFx.shown) {
        impactFx.shown = true;
        const ring = new T.Mesh(new T.RingGeometry(0.2, 0.34, 28), new T.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
        ring.position.set(impactFx.p[0], impactFx.p[1], impactFx.p[2]); scene.add(ring);
        const scorch = new T.Mesh(new T.CircleGeometry(0.7, 24), new T.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: 0.7, depthWrite: false }));
        scorch.rotation.x = -Math.PI / 2; scorch.position.set(impactFx.p[0], 0.02, impactFx.p[2]); scene.add(scorch);
        impactMeshes.push({ ring, scorch, t0: impactFx.at });
      }
      impactMeshes = impactMeshes.filter((fx) => {
        const k = (now - fx.t0) / 600;
        if (k >= 2) { scene.remove(fx.ring, fx.scorch); fx.ring.geometry.dispose(); fx.ring.material.dispose(); fx.scorch.geometry.dispose(); fx.scorch.material.dispose(); return false; }
        fx.ring.visible = k < 1; fx.ring.scale.setScalar(1 + k * 2.4); fx.ring.material.opacity = Math.max(0, 0.95 * (1 - k));
        fx.scorch.material.opacity = 0.7 * Math.max(0, 1 - Math.max(0, k - 0.6) / 1.4);
        return true;
      });
      const flash = impactFx ? Math.max(0, 1 - (now - impactFx.at) / 450) : 0;
      rockMat.emissive.setRGB(flash, flash * 0.4, flash * 0.1);   // the struck rock glows orange, then cools
      if (f) {
        const t = f.t, p = pos(f.s, Math.min(t, f.s.broke ?? t));
        // #1707: past the ring (or where it breaks) the comet shrinks and fades over 0.2 s instead of snapping off
        const endT = f.s.broke ?? f.T * 1.12, fade = t <= endT ? 1 : Math.max(0, 1 - (t - endT) / 0.2);
        comet.visible = fade > 0; comet.scale.setScalar(0.4 + 0.6 * fade); comet.position.set(...p);
        cometGlow.material.opacity = 0.2 * fade;
        // #961 a Nova comet burns gold; #963 its shadow follows it over the floor
        const tk = TRAILS[f.s.pid === ctx?.me ? trailKind : 'cyan'] || TRAILS.cyan;   // #2173.19 my comet in my colour
        comet.material.color.setHex(tk[0]); trail.material.color.setHex(tk[2]); sparks.material.color.setHex(tk[2]);
        comet.material.emissive.setHex(f.s.nova ? 0xffa020 : tk[1]); cometGlow.material.color.setHex(f.s.nova ? 0xffc857 : tk[0]);
        shadow.visible = comet.visible; shadow.position.set(p[0], -0.09, p[2]); shadow.scale.setScalar(Math.max(0.4, 1.4 - p[1] * 0.12)); shadow.material.opacity = Math.max(0.08, 0.4 - p[1] * 0.04);
        // #962: smashed on an asteroid, it throws bits of rock
        if (f.s.broke != null && t >= f.s.broke) {
          const kd = Math.min(1, (t - f.s.broke) / 0.9), bp = pos(f.s, f.s.broke);
          debris.visible = kd < 1; debris.material.opacity = 1 - kd;
          for (let i = 0; i < ND; i++) debPts.set([bp[0] + debDir[i][0] * kd * 2.2, bp[1] + debDir[i][1] * kd * 2.2 - kd * kd * 1.5, bp[2] + debDir[i][2] * kd * 2.2], i * 3);
          debGeo.attributes.position.needsUpdate = true;
        } else debris.visible = false;
        const arr = trailGeo.attributes.position.array;
        for (let i = 0; i < TRAIL; i++) arr.set(pos(f.s, Math.max(0, Math.min(f.s.broke ?? t, t - (TRAIL - 1 - i) * 0.018))), i * 3);
        trailGeo.attributes.position.needsUpdate = true; sparksGeo.attributes.position.array.set(arr); sparksGeo.attributes.position.needsUpdate = true;
        trail.visible = true; sparks.visible = true;
        if (t >= f.T) {
          const k = Math.min(1, (t - f.T) / 0.6);
          burst.visible = k < 1; burst.position.set(...endOf(f)); burst.scale.setScalar(1 + k * 5);
          burst.material.opacity = 1 - k;
          const pts = f.s.points, kk = Math.min(1, (t - f.T) / 0.9);
          if (!f.shook && pts >= 60) { f.shook = 1; window.GL3?.shake?.(camera, pts >= 90 ? 0.55 : 0.28); }   // a good hit thumps the screen
          shower.visible = pts > 0 && kk < 1;
          if (shower.visible) {
            shower.material.color.setHex(pts >= 90 ? 0xffd166 : pts >= 60 ? 0x7dffb0 : 0xff9060); shower.material.opacity = 1 - kk;
            const q = shGeo.attributes.position.array, sc = (pts >= 90 ? 4.5 : 3) * kk;
            for (let i = 0; i < SH; i++) { q[i * 3] = f.hit[0] + shDir[i][0] * sc; q[i * 3 + 1] = f.hit[1] + shDir[i][1] * sc - kk * kk * 1.8; q[i * 3 + 2] = -f.s.target[1] + shDir[i][2] * sc; }
            shGeo.attributes.position.needsUpdate = true;
          }
        }
        ringMat.emissive.setHex(f.s.points >= 60 && t >= f.T ? 0xffa030 : 0x8c4210);
      } else { trail.visible = false; sparks.visible = false; comet.visible = false; burst.visible = false; shower.visible = false; shadow.visible = false; debris.visible = false; ringMat.emissive.setHex(0x8c4210); }
      st.follow(camera); window.GL3?.tickShake?.(camera, dt);   // #964: the real frame time
      renderer.render(scene, camera);
    }
    function dispose() {
      // #969: shared star/rock geometry and materials are freed once
      const seen = new Set();
      scene.traverse((o) => { for (const x of [o.geometry, ...[].concat(o.material || [])]) if (x && !seen.has(x)) { seen.add(x); x.dispose?.(); } });
      st.dispose(); renderer.dispose(); canvas.remove();
    }
    return { draw, dispose };
  }

  // ---- flat (no WebGL): the same scene from the same spot, drawn on a 2D canvas ------------------------------
  function makeFlat(host) {
    const c = document.createElement('canvas'); c.className = 'meteor-flat';
    host.prepend(c);
    const g = c.getContext('2d');
    function draw() {
      if (!g) return;
      const w = host.clientWidth || 320, h = host.clientHeight || 300, dpr = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      // #1712: the scale also stops at the width the ring's full drift needs (x up to ±3.15), so a narrow stage keeps it in
      const F = Math.min(Math.min(w, h) * 1.1, w / 7.2), cy = h * 0.42;
      const P = ([x, y, z]) => { const d = Math.max(0.5, 7 - z); return [w / 2 + x / d * F, cy - (y - 2.6) / d * F, F / d]; };
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#071426'); sky.addColorStop(1, '#12395b');
      g.fillStyle = sky; g.fillRect(0, 0, w, h);
      const nebula = g.createRadialGradient(w * 0.68, h * 0.22, 0, w * 0.68, h * 0.22, w * 0.65);
      nebula.addColorStop(0, '#6040b533'); nebula.addColorStop(0.55, '#1c86a51a'); nebula.addColorStop(1, '#07142600');
      g.fillStyle = nebula; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const x = ((i * 97.31) % 997) / 997 * w, y = ((i * 61.73) % 991) / 991 * h;
        const r = i % 11 === 0 ? 1.7 : 0.7 + (i % 3) * 0.35;
        g.fillStyle = i % 5 === 0 ? '#8ceaffaa' : '#d9edff99'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        if (i % 11 === 0) { g.strokeStyle = '#8ceaff55'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.moveTo(x, y - 4); g.lineTo(x, y + 4); g.stroke(); }
      }
      g.strokeStyle = '#24607b55'; g.lineWidth = 1;
      for (let z = -2; z >= -40; z -= 3) { const [x1, y1] = P([-30, -0.12, z]), [x2] = P([30, -0.12, z]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y1); g.stroke(); }
      for (let x = -30; x <= 30; x += 3) { const a = P([x, -0.12, 0]), b = P([x, -0.12, -40]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      const [ringX, ringY, ringZ] = targetAt(elapsedNow());
      const [rx, ry, rs] = P([ringX, ringY, ringZ]);
      const pulse = 0.5 + (Math.sin(performance.now() * 0.003) + 1) * 0.12;
      g.shadowColor = '#ffc857'; g.shadowBlur = rs * 0.85;
      g.lineWidth = Math.max(2, rs * 0.2); g.strokeStyle = '#ffc857'; g.beginPath(); g.arc(rx, ry, rs * 1.45, 0, Math.PI * 2); g.stroke();
      g.shadowBlur = 0; g.lineWidth = Math.max(1, rs * 0.035); g.strokeStyle = `rgba(83,221,255,${pulse})`; g.beginPath(); g.arc(rx, ry, rs * 1.68, 0, Math.PI * 2); g.stroke();
      g.setLineDash([Math.max(2, rs * 0.12), Math.max(3, rs * 0.18)]); g.lineWidth = Math.max(1, rs * 0.025); g.strokeStyle = '#fff4c788'; g.beginPath(); g.arc(rx, ry, rs * 1.83, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      const coreGlow = g.createRadialGradient(rx, ry, 0, rx, ry, rs * 0.75); coreGlow.addColorStop(0, '#fff7cfff'); coreGlow.addColorStop(0.24, '#ff9d35dd'); coreGlow.addColorStop(1, '#ff8c2400');
      g.fillStyle = coreGlow; g.beginPath(); g.arc(rx, ry, rs * 0.75, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff8c24'; g.beginPath(); g.arc(rx, ry, Math.max(2, rs * 0.25), 0, Math.PI * 2); g.fill();
      const pad = P([0, 0, 0]); g.shadowColor = '#20cfff'; g.shadowBlur = pad[2] * 0.6; g.fillStyle = '#2b5a7a'; g.beginPath(); g.ellipse(pad[0], pad[1], pad[2] * 0.8, pad[2] * 0.25, 0, 0, Math.PI * 2); g.fill();
      g.shadowBlur = 0; g.strokeStyle = '#53ddff'; g.lineWidth = 2; g.beginPath(); g.ellipse(pad[0], pad[1], pad[2] * 0.8, pad[2] * 0.25, 0, 0, Math.PI * 2); g.stroke();
      const [stars, rocks] = field();
      const dot = (q, r, fill, sides) => { g.fillStyle = fill; g.beginPath(); for (let k = 0; k < sides; k++) { const a = k * 2 * Math.PI / sides - Math.PI / 2, rr = sides === 10 && k % 2 ? r * 0.45 : r; g.lineTo(q[0] + Math.cos(a) * rr, q[1] + Math.sin(a) * rr); } g.fill(); };
      stars.forEach(([x, y, d], i) => { if (!taken(i)) { const q = P([x, y, -d]); dot(q, Math.max(5, q[2] * 0.42), '#ffe36a', 10); } });
      rocks.forEach(([x, y, d]) => { const q = P([x, y, -d]); dot(q, Math.max(6, q[2] * 0.7), '#8a7766', 7); });
      const [gates, bonus] = extras();
      gates.forEach(([x, y, d]) => { const q = P([x, y, -d]); g.strokeStyle = '#7df9c0'; g.lineWidth = Math.max(2, q[2] * 0.06); g.beginPath(); g.arc(q[0], q[1], q[2] * 0.7, 0, Math.PI * 2); g.stroke(); });
      if (bonus) { const q = P([bonus[0], bonus[1], -((flight ? flight.s.target : S?.target) || ringAt)[1]]); g.strokeStyle = '#ff7ad9'; g.lineWidth = Math.max(2, q[2] * 0.08); g.beginPath(); g.arc(q[0], q[1], q[2] * 0.55, 0, Math.PI * 2); g.stroke(); }
      if (!flight && ctx?.myTurn) {
        const a = aimOf.angle * Math.PI / 180, m = aimOf.aim * Math.PI / 180, L = aimOf.power * 0.16;
        const tip = P([Math.sin(m) * Math.cos(a) * L, 0.2 + Math.sin(a) * L, -Math.cos(m) * Math.cos(a) * L]), base = P([0, 0.2, 0]);
        g.strokeStyle = '#ffffffb0'; g.lineWidth = 3; g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(tip[0], tip[1]); g.stroke();
        const pv = preview();
        g.strokeStyle = '#53ddff99'; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath();
        for (let i = 0; i < 48; i++) { const q = P(pos(pv.s, pv.shown * i / 47)); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
        g.stroke(); g.setLineDash([]);
        if (myArc) {   // #2173.5 my last arc, faintly
          g.strokeStyle = '#ff9ad566'; g.lineWidth = 2; g.setLineDash([3, 4]); g.beginPath();
          const gT = myArc.broke ?? flightTime(myArc);
          for (let i = 0; i < 40; i++) { const q = P(pos(myArc, gT * i / 39)); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
          g.stroke(); g.setLineDash([]);
        }
        { const [gx, gy, gr] = P(pv.targetHit); g.strokeStyle = pv.full ? '#53ddff88' : '#53ddff55'; g.lineWidth = Math.max(1, gr * 0.06); g.setLineDash([4, 5]);
          g.beginPath(); g.arc(gx, gy, gr * 1.45, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }   // #2173.9 the ring on arrival
        if (pv.full) {
        const q = P(pv.near), ringAtHit = P(pv.targetHit), tint = { hit: '#4ade80', miss: '#ff6b6b', rock: '#ffa94d' }[pv.verdict];
        if (pv.verdict !== 'rock') { g.strokeStyle = tint; g.lineWidth = 2; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(ringAtHit[0], ringAtHit[1]); g.stroke(); }
        g.fillStyle = tint; g.beginPath(); g.arc(q[0], q[1], Math.max(4, q[2] * 0.14), 0, Math.PI * 2); g.fill();
        }
      }
      const f = flight;
      if (f) {
        g.shadowColor = '#53ddff'; g.shadowBlur = 10; g.strokeStyle = '#9be9ff'; g.lineWidth = 3; g.beginPath();
        for (let i = 0; i <= 50; i++) { const q = P(pos(f.s, Math.max(0, Math.min(f.s.broke ?? f.t, f.t - (50 - i) * 0.02)))); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
        g.stroke(); g.shadowBlur = 0;
        if (f.t <= (f.s.broke ?? f.T * 1.12)) {
          const q = P(pos(f.s, f.t)), glow = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], Math.max(12, q[2] * 0.8));
          glow.addColorStop(0, '#ffffff'); glow.addColorStop(0.16, '#9ff5ff'); glow.addColorStop(0.5, '#26cfffaa'); glow.addColorStop(1, '#26cfff00');
          g.fillStyle = glow; g.beginPath(); g.arc(q[0], q[1], Math.max(12, q[2] * 0.8), 0, Math.PI * 2); g.fill();
        }
        if (f.t >= f.T) {
          const k = Math.min(1, (f.t - f.T) / 0.6), q = P(endOf(f));
          g.strokeStyle = `rgba(255,224,138,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], q[2] * (0.4 + k * 2.5), 0, Math.PI * 2); g.stroke();
        }
      }
      // #965: a side view inset (distance across, height up): the arc's height against the ring's
      const iw = Math.min(150, w * 0.36), ih = iw * 0.55, ix = 8, iy = h - ih - 8, zMax = Math.max(12.5, (S?.target?.[1] || 10) + 1.5), yMax = 8;
      g.fillStyle = '#04101ecc'; g.fillRect(ix, iy, iw, ih); g.strokeStyle = '#53ddff55'; g.lineWidth = 1; g.strokeRect(ix, iy, iw, ih);
      const IX = (d) => ix + 4 + (d / zMax) * (iw - 8), IY = (y) => iy + ih - 4 - (Math.max(-0.5, y) / yMax) * (ih - 8);
      const rt = targetAt(elapsedNow());
      g.strokeStyle = '#ffc857'; g.lineWidth = 2; g.beginPath(); g.moveTo(IX(-rt[2]), IY(rt[1] - 1.45)); g.lineTo(IX(-rt[2]), IY(rt[1] + 1.45)); g.stroke();
      const arcOf = (s, upto) => { g.beginPath(); for (let i = 0; i <= 30; i++) { const q = pos(s, upto * i / 30); i ? g.lineTo(IX(-q[2]), IY(q[1])) : g.moveTo(IX(-q[2]), IY(q[1])); } g.stroke(); };
      if (f) { g.strokeStyle = '#9be9ff'; arcOf(f.s, Math.min(f.t, f.s.broke ?? f.T)); }
      else if (ctx?.myTurn) { const pv = preview(); g.strokeStyle = '#53ddff88'; g.setLineDash([3, 3]); arcOf(pv.s, pv.shown); g.setLineDash([]); }
      g.fillStyle = '#9be9ffaa'; g.font = '10px sans-serif'; g.fillText('side view', ix + 6, iy + 12);
    }
    return { draw, dispose: () => c.remove() };
  }

  // ---- playback ----------------------------------------------------------------------------------------
  let lastT = 0, lastFlat = 0;
  function loop(now = performance.now()) {
    frame = requestAnimationFrame(loop);
    if (!stage?.isConnected) return;
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    if (flight) {
      const before = flight.t;
      flight.t += dt / 1.4;   // a little slower than real time, so the arc can be followed
      for (const [, t] of flight.s.got || []) if (before < t && flight.t >= t) { ctx?.sfx?.('pop'); SND.star(); }
      // #1717: the moment an asteroid breaks the comet, the 3D scene gets an impact flash (drawn in make3d)
      if (flight.s.broke != null && before < flight.s.broke && flight.t >= flight.s.broke) impactFx = { at: performance.now(), p: endOf(flight), shown: false };
      if (flight.t >= flight.T && !flight.popped) { flight.popped = true; pop(flight.s); }
      if (flight.t > flight.T + 1.3) { flight = null; ringAt = S?.target || ringAt; paint(); }
      dirty = true;
    } else if (S && (ringAt[0] !== S.target[0] || ringAt[1] !== S.target[1])) ringAt = S.target, dirty = true;
    if (S && !gl && now - lastFlat > 66) { dirty = true; lastFlat = now; }
    if (S && ctx?.myTurn && !flight && now - hudAt > 120) { updateHud(); hudAt = now; }
    if (!dirty && !gl) return;
    if (!dirty && now - lastDraw < 66) return;   // idle: ~15 fps keeps the ring's sway alive without burning a phone (#964)
    dirty = false; lastDraw = now;
    (gl || flat)?.draw(now);
  }

  function pop(s) {
    const el = $('msPop'); if (!el) return;
    const who = ctx?.me === s.pid ? 'You' : (S?.board?.find((b) => b.id === s.pid)?.name || '');
    el.textContent = `${s.broke != null ? '🪨 Asteroid! ' : ''}${s.got?.length ? `⭐${s.got.length} ` : ''}${s.nova ? '🌟 ' : ''}${s.points >= 90 ? '🎯 ' : ''}${s.points}${s.bonus ? ` (+${s.bonus} streak!)` : ''}${who ? ` · ${who}` : ''}`;
    // #968: how it adds up, and #977 how far off the middle it went
    if (s.parts?.length) {
      const sub = document.createElement('small'); sub.className = 'meteor-parts';
      sub.textContent = s.parts.map(([label, n]) => (n == null ? label : `${label} ${n}`)).join(' · ') + (s.miss != null && s.broke == null ? ` · ${s.miss.toFixed(2)} m off centre` : '');
      el.append(sub);
    }
    // #962 cues
    if (s.broke != null) SND.rock(); else if (s.base > 0) SND.ring(s.base >= 80);
    if ((s.parts || []).some(([label]) => /Constellation/.test(label))) SND.fanfare();   // #1705
    el.className = `meteor-pop ${s.points >= 90 ? 'gold' : s.points >= 60 ? 'good' : s.points > 0 ? '' : 'miss'}`;
    el.hidden = false; void el.offsetWidth; el.classList.add('show');
    clearTimeout(pop.t); pop.t = setTimeout(() => { el.hidden = true; }, 1500);
  }

  function updateHud() {
    if (!S || !$('msHud')) return;
    // #1711: a fresh match (round 1, no shots yet) starts from neutral aim, not the last match's saved angles
    const meNow = S.board?.find((b) => b.id === ctx?.me);
    if (S.round > 1 || (meNow?.shots || 0) > 0) freshAimDone = false;
    else if (!freshAimDone) { freshAimDone = true; for (const k of ['angle', 'power', 'aim']) setAim(k, DEFAULT_AIM[k]); }
    const wind = Math.abs(S.wind) < 0.1 ? 'calm' : `${S.wind > 0 ? '→' : '←'} ${Math.abs(S.wind).toFixed(1)}`;
    const grav = S.gravity < 4 ? '🌕 Low-G' : S.gravity > 5.5 ? '🪨 Heavy-G' : '🪐 Standard-G';
    const mine = S.score != null;
    const pv = ctx?.myTurn && !flight && S.guide === 'full' ? preview() : null;
    $('msHud').innerHTML = `${mine ? `<span>☄️ ${S.score}</span>` : ''}<span>${S.shootOff ? '⚔️ Shoot-off' : S.finale ? '🏁 FINALE ×2' : `Round ${Math.min(S.round, S.shotsMax)}/${S.shotsMax}`}</span><span>💨 ${wind}</span>${S.twist ? `<span>${S.twist === 'gale' ? '🌪️ GALE' : '🍀 LUCKY ×1.5'}</span>` : ''}<span>${grav}</span>${pv ? `<span>${novaShot ? '🌟' : '🎯'} Est. ${pv.points}${pv.points >= 80 ? ' 🔥' : ''}</span><span>${pv.says}</span><span title="Seconds in the air before the ring's plane">⏱ ${pv.T.toFixed(1)} s</span>` : ''}`;
    const turnName = S.board?.find((b) => b.id === ctx?.turn)?.name;
    const wait = $('msWait');
    wait.hidden = !!ctx?.myTurn || !!flight || !turnName;
    if (turnName) wait.textContent = `${turnName} is aiming…`;
    if (firePending && (Date.now() - firePending > 6000 || !ctx?.myTurn)) firePending = 0;   // #1713
    $('msFire').disabled = !ctx?.myTurn || !!flight || !!firePending;
    const me = S.board?.find((b) => b.id === ctx?.me), nova = !!me?.nova;
    if (!nova) novaShot = false;   // #1703: no nova to spend means no armed nova shot (it can't fire)
    const novaBtn = $('msNova');
    novaBtn.disabled = !ctx?.myTurn || !!flight || !nova;
    novaBtn.classList.toggle('selected', novaShot && nova);
    novaBtn.setAttribute('aria-pressed', String(novaShot && nova));
    novaBtn.textContent = nova ? `${novaShot ? '✅' : '🌟'} Nova ×1.5` : '✦ Nova used';
    const sh = $('msShield');
    sh.hidden = S.sky !== 'plus';
    sh.disabled = !ctx?.myTurn || !!flight || !S.shield;
    sh.classList.toggle('selected', shieldOn && S.shield); sh.setAttribute('aria-pressed', String(shieldOn && S.shield));
    sh.textContent = S.shield ? `${shieldOn ? '✅' : '🛡️'} Shield` : '🛡️ used';
    sh.title = 'Armed, it shrugs off the first asteroid your comet meets (used up only if it does)';
    $('msPractice').hidden = S.mode !== 'practice' || !ctx?.myTurn;
  }

  function paint() {
    if (!S || !$('msHud')) return;
    updateHud();
    paintExtras();
    const board = [...(S.board || [])].sort((a, b) => b.score - a.score);
    $('msSide').innerHTML = board.map((b) => `<div class="meteor-row${b.id === ctx?.me ? ' ms-me' : ''}${b.id === ctx?.turn ? ' ms-now' : ''}"><span>${esc(b.name)}${b.streak >= 2 ? ` 🔥${b.streak}` : ''}${b.lastPts != null && b.shots ? ` <small class="ms-delta">+${b.lastPts}</small>` : ''}</span><span class="dots">${b.nova ? '🌟' : '✦'} ${'●'.repeat(b.shots)}${'○'.repeat(Math.max(0, S.shotsMax - b.shots))}</span><b>${b.score}</b></div>`).join('')
      + (S.mvp ? `<p class="hint left">🏅 Round ${S.mvp.round} MVP: ${S.mvp.pids.map((id) => esc(S.board?.find((b) => b.id === id)?.name || '')).join(', ')} +${S.mvp.bonus}</p>` : '')
      + (S.last ? `<p class="hint left">Last: ${esc(S.board?.find((b) => b.id === S.last.pid)?.name || '')} ${S.last.points} pts${S.last.bonus ? ` (includes +${S.last.bonus} streak)` : ''} (${S.last.angle}°, power ${S.last.power}, aim ${S.last.aim}°${S.last.miss != null && S.last.broke == null ? `, ${S.last.miss.toFixed(2)} m off` : ''})</p>` : '');
  }
  // #2173.16 how everyone's points came about, #2173.6 the team's stars, #2173.14 my daily scores on this device
  function paintExtras() {
    const box = $('msStats'); if (!box) return;
    let html = '';
    if (S.mode === 'team') {
      const total = (S.board || []).reduce((n, b) => n + b.score, 0);
      html += `<p class="hint left">🤝 Team total: <b>${total}</b> · stars lit this round: ${S.teamGot?.length || 0}/${S.stars?.length || 0}</p>`;
    }
    if (S.stats) {
      const rows = (S.board || []).map((b) => [b, S.stats[b.id]]).filter(([, st]) => st);
      html += `<table class="meteor-stats"><tr><th></th><th title="Shots through the ring">🎯 Hits</th><th title="Ring points">Ring</th><th>⭐</th><th title="Best streak">🔥</th><th title="Extra from the Nova">🌟</th><th title="Bonuses: streak, gates, bonus ring, grazes, team">➕</th></tr>`
        + rows.map(([b, st]) => `<tr${b.id === ctx?.me ? ' class="ms-me"' : ''}><td>${esc(b.name)}</td><td>${st.hits}/${b.shots}</td><td>${st.ring}</td><td>${st.stars}</td><td>${st.streak}</td><td>${st.nova}</td><td>${st.bonus}</td></tr>`).join('')
        + '</table>';
    }
    box.innerHTML = html;
    const daily = $('msDaily');
    if (daily && S.day) {
      const hist = load_('meteor.daily') || {}, me = S.board?.find((b) => b.id === ctx?.me);
      if (S.over && me && !(hist[S.day] >= me.score)) { hist[S.day] = me.score; store_('meteor.daily', Object.fromEntries(Object.entries(hist).sort().slice(-14))); }
      const days = Object.entries(load_('meteor.daily') || {}).sort().reverse().slice(0, 7);
      daily.innerHTML = `<p class="hint left">📅 Daily sky ${S.day}${days.length ? `<br>Your best: ${days.map(([d, v]) => `${d.slice(5)} <b>${v}</b>`).join(' · ')}` : ''}</p>`;
    }
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

  function render(view, c) {
    const state = view.meteor;
    if (!state) return;
    S = state; clockSync = Date.now(); ctx = { ...c, me: view.me?.id, turn: view.turn };
    const L = state.last;
    if (L && seen !== L.n) {
      const fresh = seen !== null || Date.now() - sentAt < 5000;
      seen = L.n;
      if (L.pid === view.me?.id && L.target) { myArc = { ...L, wind: L.wind ?? state.wind, gravity: L.gravity ?? state.gravity ?? 4.9 }; shieldOn = false; }
      if (L.pid === view.me?.id) { novaShot = false; if (L.targetImpact && L.broke == null) myLast = [L.landing[0] - L.targetImpact[0], L.landing[1] - L.targetImpact[1]]; }
      if (fresh && L.target) {   // play the new shot (not an old one found on (re)join)
        const s = { ...L, wind: L.wind ?? state.wind, gravity: L.gravity ?? state.gravity ?? 4.9 };
        ringAt = L.target;
        flight = { s, t: 0, T: s.broke ?? flightTime(s), hit: L.landing, targetImpact: L.targetImpact };
        SND.launch();   // #1705
      }
    } else if (!L) seen = 0;
    if (flight) firePending = 0;   // #1713: the comet is flying
    if (Date.now() - sentAt > 1500 || !c.myTurn) sentAt = 0;
    paint(); dirty = true;
  }

  return {
    mount, render,
    testPreview: (state, aim) => { S = state; clockSync = Date.now(); ringAt = state.target; Object.assign(aimOf, aim); shieldOn = !!aim.shield; return preview(); },
    unmount() { mount.off?.(); cancelAnimationFrame(frame); clearTimeout(pop.t); gl?.dispose(); flat?.dispose(); gl = flat = null; flight = null; seen = null; stage = null; novaShot = false; myLast = null; aimDrag = null; },
  };
})();
