// Cannon Hills: a side-on 3D diorama of hills (three.js through GL3). Every shot's path comes from the server and
// plays back on every phone, blast by blast (craters, shoves, drops, damage numbers). To aim, drag anywhere on the range
// (slingshot: the shell goes the opposite way to your drag, further = harder) or use ◀ ▶ and − +; pick a shell and
// 🔥 Fire. Your last shot's path stays as a dashed line so you can adjust for the wind. The camera follows the shell
// (🎥 turns that off) and a knockout plays in slow motion.
UI.cannon = (() => {
  let S, ctx, gl = null, raf = 0, fitter = null, onKey = null;
  let anim = null, queue = [], seenShot = 0, primed = false, lastNow = 0, wasMine = false;
  let aim = { angle: 45, power: 0.6, shell: 'shell', set: false }, drag = null, hold = null, charge = null, roundKey = '';
  const $ = (id) => document.getElementById(id);
  const store = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v !== '0'; } catch { return d; } };
  let previewOn = store('cn.preview', true), camFollow = store('cn.cam', true);
  const motion = () => (typeof motionOK === 'function' ? motionOK() : true);

  // per map: sky, ground, liquid and the bits that grow on top
  const THEMES = {
    rolling: { sky: [0x3f8fe0, 0xbfe3ff, 0xd8efe0], fog: 0xcfe6f0, top: '#4caf50', cliff: '#c08850', earth: ['#8a5a32', '#4e321d'], sea: 0x2f7fc3, hills: [0x6fae6a, 0x93c4a0], deco: 'tree', sun: 0xfff2c0, hemi: [0xe4f2ff, 0x5c7a3a, 0.9] },
    mountains: { sky: [0x2b2150, 0xf0a060, 0xf5c79a], fog: 0xe8b890, top: '#e8e8f0', cliff: '#8a8290', earth: ['#6b6370', '#3d3842'], sea: 0x2a4f7a, hills: [0x6a5a7a, 0x9a7a90], deco: 'rock', sun: 0xffa060, hemi: [0xffd8b8, 0x4a3a50, 0.85] },
    islands: { sky: [0x2fb0e0, 0xd8f6ff, 0xe8fbff], fog: 0xd8f2fa, top: '#5fbf5a', cliff: '#d8b878', earth: ['#c8a165', '#8a6a3a'], sea: 0x1d9fc8, hills: [0x5fb0a0, 0x9fd8d0], deco: 'palm', sun: 0xfff8d0, hemi: [0xeaffff, 0x8a7a50, 0.95] },
    snow: { sky: [0x6a9ed8, 0xe0ecf8, 0xf0f4fa], fog: 0xe6eef6, top: '#f4f8ff', cliff: '#9aa8b8', earth: ['#7a8898', '#3e4652'], sea: 0x3a6f9a, hills: [0xb8c8dc, 0xdde6f0], deco: 'pine', sun: 0xffffff, hemi: [0xf0f6ff, 0x6a7890, 0.95], weather: 'snow' },
    volcano: { sky: [0x1a0c14, 0x8a3020, 0x502018], fog: 0x4a2620, top: '#3a3236', cliff: '#4a3a36', earth: ['#3a2c2a', '#1a1214'], sea: 0xff5a1a, hills: [0x3a2020, 0x5a2a22], deco: 'rock', sun: 0xff7030, hemi: [0xffb090, 0x401010, 0.7], weather: 'ash', lava: true },
  };
  const SHELL_COL = { shell: 0x2a2a2a, big: 0xff6b35, split: 0xffd60a, dirt: 0x8a6a3a, grenade: 0x3f7d3a, warp: 0xb794ff, drill: 0xb0b8c0, air: 0xff3b3b, airbomb: 0x3a3a3a };

  // -- sound: a thump to fire, a crump for a blast; through the app's output (volume, softening)
  let actx = null;
  const quiet = () => typeof prefs !== 'undefined' && (!prefs.sound || prefs.moves === false);
  function dest() {
    if (typeof out === 'function') { const o = out(); actx = audio; return o; }
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    return actx.destination;
  }
  function noise(len, freq, vol, type = 'lowpass') {
    if (quiet()) return;
    try {
      const to = dest();
      const n = Math.floor(actx.sampleRate * len), buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.5;
      const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
      src.buffer = buf; f.type = type; f.frequency.value = freq; g.gain.value = vol;
      src.connect(f).connect(g).connect(to); src.start();
    } catch {}
  }
  function thump() {
    noise(0.18, 500, 0.5);
    if (quiet()) return;
    try {
      const to = dest(), o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.15);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g).connect(to); o.start(t); o.stop(t + 0.22);
    } catch {}
  }
  const crump = (r) => noise(0.35 + r / 60, 380 + r * 12, 0.45 + r / 80);
  const splash = () => noise(0.5, 1800, 0.3, 'bandpass');

  // -- set-up

  function mount(main, side) {
    anim = null; queue = []; seenShot = 0; primed = false; drag = null; roundKey = ''; wasMine = false;
    aim = { angle: 45, power: 0.6, shell: 'shell', set: false };
    main.innerHTML = `<div class="cn"><div class="cn-hud"><span id="cnRound"></span><span class="cn-chip" id="cnWind"></span><span class="cn-chip cn-sea" id="cnSea" hidden></span><span id="cnTurn" class="cn-turn"></span></div>
      <div class="cn-stage" id="cnStage">
        <div class="cn-chips" id="cnChips"></div><div class="cn-labels" id="cnLabels"></div>
        <div class="cn-no3d" id="cnNo3d" hidden>⛰️ Cannon Hills needs 3D graphics.<br><small>Trying again…</small></div>
        <div class="cn-done" id="cnDone" hidden><h3 id="cnDoneTitle"></h3><ul class="cn-recap" id="cnRecap"></ul><div id="cnStand" hidden></div></div></div>
      <div class="cn-ctl" id="cnCtl">
        <div class="cn-dial"><button data-k="a+" aria-label="Aim further left">◀</button><b id="cnAng"></b><button data-k="a-" aria-label="Aim further right">▶</button></div>
        <div class="cn-dial cn-pow"><button data-k="p-" aria-label="Less power">−</button><b id="cnPow"></b><button data-k="p+" aria-label="More power">＋</button></div>
        <div class="cn-dial cn-walk" id="cnWalk"><button data-w="-1" aria-label="Walk left" title="Walk left (A)">🚶⬅</button><b id="cnFuel"></b><button data-w="1" aria-label="Walk right" title="Walk right (D)">➡🚶</button></div>
        <button id="cnPrev" class="ghost-btn cn-tog" aria-label="Aim guide" title="Show or hide the aim guide">🎯</button>
        <button id="cnCam" class="ghost-btn cn-tog" aria-label="Follow camera" title="Camera follows the shell">🎥</button>
        <button id="cnFire" class="primary cn-fire">🔥 Fire</button>
      </div>
      <div class="cn-shells" id="cnShells"></div>
      <p id="cnHint" class="hint"></p></div>`;
    side.innerHTML = '<div class="panel"><h3>Cannons</h3><div id="cnScores"></div></div>';
    const stage = $('cnStage');
    stage.style.touchAction = 'none';
    // drag anywhere on the range to aim: the shell flies the opposite way to the drag
    stage.addEventListener('pointerdown', (e) => {
      if (!canAim() || e.target.closest?.('button, .cn-done')) return;
      try { stage.setPointerCapture(e.pointerId); } catch {}
      drag = { x0: e.clientX, y0: e.clientY, id: e.pointerId };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const sx = drag.x0 - e.clientX, sy = e.clientY - drag.y0;  // up the screen is up the range
      const len = Math.hypot(sx, sy);
      if (len < 8) return;
      let a = (Math.atan2(sy, sx) * 180) / Math.PI;
      if (a < 0) a = a < -90 ? 180 : 0;
      aim.angle = Math.round(a);
      aim.power = Math.min(1, Math.max(0.05, len / Math.max(90, Math.min(stage.clientWidth || 320, 560) * 0.32)));
      aim.set = true;
      showAim();
    });
    const end = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    // ◀ ▶ − +: a tap nudges, holding keeps going
    const nudge = (k) => {
      if (k === 'a+') aim.angle = Math.min(180, aim.angle + 1);
      else if (k === 'a-') aim.angle = Math.max(0, aim.angle - 1);
      else if (k === 'p+') aim.power = Math.min(1, Math.round(aim.power * 100 + 1) / 100);
      else if (k === 'p-') aim.power = Math.max(0.05, Math.round(aim.power * 100 - 1) / 100);
      aim.set = true;
      showAim();
    };
    const stop = () => { if (hold) { clearTimeout(hold.t); clearInterval(hold.i); hold = null; } };
    $('cnCtl').querySelectorAll('[data-k]').forEach((b) => {
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); stop(); nudge(b.dataset.k);
        hold = { t: setTimeout(() => { hold.i = setInterval(() => nudge(b.dataset.k), 45); }, 320), i: 0 };
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stop));
      b.addEventListener('click', (e) => { if (e.detail === 0) nudge(b.dataset.k); });  // keyboard Enter / Space
    });
    // #2444 🔥 hold to charge: hold Fire and the power sweeps up from nothing (and back down past full, so an overshoot
    // can be caught), on the power readout, the aim guide and the button's own fill; let go to fire. A quick tap fires
    // at the power already set; sliding off the button cancels and puts the power back.
    const fb = $('cnFire'), CHARGE_MS = 1300, TAP_MS = 200;
    const chargeStop = (keep) => {
      if (!charge) return;
      clearTimeout(charge.wait); cancelAnimationFrame(charge.raf);
      if (!keep) { aim.power = charge.was; showAim(); }
      charge = null; fb.classList.remove('cn-charging'); fb.style.removeProperty('--charge');
    };
    const chargeTick = () => {
      if (!charge) return;
      const t = (performance.now() - charge.t0) / CHARGE_MS, u = Math.floor(t) % 2 ? 1 - (t % 1) : t % 1;
      aim.power = Math.max(0.05, Math.round((0.05 + 0.95 * u) * 100) / 100); aim.set = true;
      showAim(); fb.style.setProperty('--charge', `${Math.round(aim.power * 100)}%`);
      charge.raf = requestAnimationFrame(chargeTick);
    };
    fb.addEventListener('pointerdown', (e) => {
      if (e.button || !canFire()) return;
      e.preventDefault(); chargeStop(true);
      try { fb.setPointerCapture(e.pointerId); } catch {}
      charge = { id: e.pointerId, was: aim.power, live: false, raf: 0, t0: 0 };
      charge.wait = setTimeout(() => { if (!charge) return; charge.live = true; charge.t0 = performance.now(); fb.classList.add('cn-charging'); chargeTick(); }, TAP_MS);
    });
    fb.addEventListener('pointerup', (e) => { if (!charge || e.pointerId !== charge.id) return; chargeStop(true); fire(); });
    fb.addEventListener('pointercancel', () => chargeStop(false));
    fb.addEventListener('lostpointercapture', () => chargeStop(false));
    fb.addEventListener('click', (e) => { if (e.detail === 0) fire(); });   // keyboard Enter / Space on the button
    $('cnWalk').querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => walk(+b.dataset.w); });
    const tog = (id, get, set, key) => {
      const b = $(id), show = () => { b.style.opacity = get() ? 1 : 0.45; b.setAttribute('aria-pressed', String(get())); };
      b.onclick = () => { set(!get()); try { localStorage.setItem(key, get() ? '1' : '0'); } catch {} show(); };
      show();
    };
    tog('cnPrev', () => previewOn, (v) => { previewOn = v; }, 'cn.preview');
    tog('cnCam', () => camFollow, (v) => { camFollow = v; }, 'cn.cam');
    onKey = (e) => {
      if (e.target.closest?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey || !S?.cannon) return;
      const k = e.key, big = e.shiftKey ? 5 : 1;
      if (k === 'ArrowLeft') { aim.angle = Math.min(180, aim.angle + big); aim.set = true; showAim(); }
      else if (k === 'ArrowRight') { aim.angle = Math.max(0, aim.angle - big); aim.set = true; showAim(); }
      else if (k === 'ArrowUp') { aim.power = Math.min(1, Math.round(aim.power * 100 + big) / 100); aim.set = true; showAim(); }
      else if (k === 'ArrowDown') { aim.power = Math.max(0.05, Math.round(aim.power * 100 - big) / 100); aim.set = true; showAim(); }
      else if (k === ' ' && !e.target.closest?.('button')) fire();
      else if (k === 'a' || k === 'd') walk(k === 'a' ? -1 : 1);
      else if ('12345678'.includes(k) && k.length === 1) { const sh = S.cannon.shells[+k - 1]; if (sh) pickShell(sh[0]); }
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    fitter = Kit.fit(stage, {
      root: stage.closest('.cn'), aspect: () => (S?.cannon?.h ?? 180) / (S?.cannon?.w ?? 320), maxAspect: 0.8,
      below: ['cnCtl', 'cnShells', 'cnHint'], gap: 6, onSize: sized,
    });
    glStarted = false;
    raf = requestAnimationFrame(loop);
  }

  // the 3D view starts once the first state is here (it needs the map); no WebGL: a notice, and GL3 keeps trying
  let glStarted = false;
  function startGL() {
    const stage = $('cnStage');
    if (glStarted || !stage) return;
    glStarted = true;
    const no3d = () => { $('cnNo3d') && ($('cnNo3d').hidden = false); }, yes3d = () => { $('cnNo3d') && ($('cnNo3d').hidden = true); };
    const build = () => { gl?.dispose(); gl = null; gl = make3d(stage); if (gl) yes3d(); return gl; };
    if (!window.GL3) return no3d();
    GL3.load().then(() => { if (stage.isConnected && !gl) GL3.revive(stage, { build, flat: no3d, unflat: yes3d }); })
      .catch(() => { if (stage.isConnected && !gl) no3d(); });
  }

  function unmount() {
    cancelAnimationFrame(raf); raf = 0; fitter?.stop(); fitter = null;
    if (hold) { clearTimeout(hold.t); clearInterval(hold.i); hold = null; }
    if (charge) { clearTimeout(charge.wait); cancelAnimationFrame(charge.raf); charge = null; }
    if (onKey) window.removeEventListener('keydown', onKey);
    onKey = null;
    gl?.dispose(); gl = null;
  }

  // The stage's size (Kit.fit): upright, the range's own shape; landscape, the whole window down to the controls (or, on
  // a phone on its side, the controls stand in a slim column to its right and the stage takes the full height). The 3D
  // camera frames the range whatever the shape; wider screens just show more hills either side.
  const size = () => fitter?.refit();
  function sized(w, h) {
    const root = $('cnStage')?.closest('.cn');
    // the shell list fills what the controls leave of the side column
    if (root?.classList.contains('fit-side')) root.style.setProperty('--cn-sh', `${Math.max(70, h - ($('cnCtl')?.offsetHeight || 0) - 6)}px`);
    gl?.resize(w, h);
  }

  // -- state

  const C = () => S?.cannon;
  const mine = () => { const c = C(); return c && c.me != null && c.me >= 0 ? c.me : null; };
  const busy = () => !!(anim || queue.length);
  const alive = (i) => C()?.tanks[i]?.[2] > 0;
  function myMove(s) {
    const c = s?.cannon;
    if (!c || s.phase !== 'playing' || c.between || !c.volley || c.me == null) return false;
    return c.tanks[c.me]?.[2] > 0 && !c.locked.includes(c.me);
  }
  // you can fire now: your turn (or a volley you haven't locked into), and the last shells have landed
  const canFire = () => {
    const c = C();
    if (!c || S.phase !== 'playing' || c.between || mine() == null || !alive(c.me) || busy()) return false;
    return c.volley ? !c.locked.includes(c.me) : !!ctx?.myTurn;
  };
  // aiming is allowed any time your cannon is up, so you can line up your next shot while others fire
  const canAim = () => { const c = C(); return !!c && S.phase === 'playing' && mine() != null && alive(c.me) && !c.between; };
  const left = (sh) => { const c = C(), n = c.ammo[c.me]?.[sh]; return n === undefined ? Infinity : n; };
  const nameOf = (i) => ctx?.player(C()?.seats[i])?.name ?? '?';
  const colorOf = (i) => ctx?.player(C()?.seats[i])?.color ?? '#fff';
  const blastR = (k) => C()?.shells.find((s) => s[0] === k)?.[5] ?? 16;

  function fire() {
    if (!canFire()) return;
    if (left(aim.shell) <= 0) aim.shell = 'shell';
    const shot = { angle: aim.angle, power: Math.round(aim.power * 1000) / 1000, shell: aim.shell };
    ctx.quiet(ctx.act('fire', shot));
    $('cnFire').disabled = true;
  }

  function walk(dir) {
    const c = C();
    if (!c || c.volley || !canFire() || c.fuel < 4) return;
    ctx.quiet(ctx.act('walk', { dir }));
  }

  function pickShell(k) {
    if (left(k) <= 0) return;
    aim.shell = k;
    renderShells();
  }

  function render(s, c) {
    S = s; ctx = c;
    const p = S.cannon;
    const key = `${p.round}`;
    if (key !== roundKey) {  // a new round: new ground, back to a plain shell, aim across the range
      roundKey = key;
      queue = queue.filter((q) => q.round === p.round); if (anim && anim.round !== p.round) anim = null;
      if (aim.shell !== 'shell') aim.shell = 'shell';
      if (p.me != null && p.tanks[p.me]) {
        const right = p.tanks[p.me][0] < p.w / 2;
        if (!aim.set || (right !== aim.angle < 90)) aim.angle = right ? 45 : 135;
      }
      size();
      gl?.newRound();
    }
    if (!primed) { primed = true; seenShot = p.shot?.id ?? 0; }  // a shot from before you opened the page isn't replayed
    if (p.shot && p.shot.id !== seenShot) {
      seenShot = p.shot.id;
      queue.push({ ...p.shot, round: p.round });
    }
    $('cnRound').textContent = `🏔️ ${p.round}/${p.rounds}`;
    let t = '';
    if (p.between) t = 'Round over';
    else if (p.volley) {
      const waiting = p.tanks.map((_, i) => i).filter((i) => p.tanks[i][2] > 0 && !p.locked.includes(i));
      t = `⚡ ${waiting.length ? `Waiting for ${waiting.length}` : 'Firing!'}`;
    } else if (S.turn) t = p.seats.indexOf(S.turn) === p.me ? 'Your shot' : `${ctx.player(S.turn)?.name ?? '?'}'s shot`;
    $('cnTurn').textContent = t;
    if (p.me != null && aim.shell !== 'shell' && left(aim.shell) <= 0) aim.shell = 'shell';
    renderWind();
    showAim();
    renderShells();
    renderScores();
    renderChips();
    renderDone();
    startGL();
  }

  function renderWind() {
    const c = C(), w = c.wind, el = $('cnWind');
    const arrows = Math.max(1, Math.round((Math.abs(w) / Math.max(5, c.windMax || 5)) * 3));
    el.textContent = !w ? '🍃 calm' : w < 0 ? `💨 ${'◀'.repeat(arrows)} ${-w}` : `💨 ${w} ${'▶'.repeat(arrows)}`;
    el.title = w ? `Wind ${Math.abs(w)} to the ${w < 0 ? 'left' : 'right'}: it pushes shells sideways` : 'No wind this turn';
    const sea = $('cnSea'), lava = c.liquid === 'lava', what = lava ? '🌋' : '🌊';
    sea.hidden = !c.sudden || c.between;
    sea.classList.toggle('on', !!c.rising);
    sea.textContent = c.rising ? `${what} Rising!` : c.riseIn > 0 ? `${what} in ${c.riseIn}` : `${what} next turn`;
    sea.title = c.rising ? `Sudden death: the ${lava ? 'lava' : 'sea'} rises every turn` : `Sudden death: the ${lava ? 'lava' : 'sea'} starts rising in ${c.riseIn} turn${c.riseIn === 1 ? '' : 's'}`;
  }

  function showAim() {
    const c = C();
    if (!c) return;
    const a = aim.angle;
    $('cnAng').textContent = a <= 90 ? `${a}° ↗` : `${180 - a}° ↖`;
    $('cnPow').textContent = `${Math.round(aim.power * 100)}%`;
    $('cnPow').style.setProperty('--p', `${Math.round(aim.power * 100)}%`);
    // out this round: the aiming controls step aside until the next round (the hint says why)
    const playing = mine() != null && S.phase === 'playing' && (alive(c.me) || c.between);
    if ($('cnCtl').hidden !== !playing) { $('cnCtl').hidden = !playing; $('cnShells').hidden = !playing; size(); }
    $('cnCtl').querySelectorAll('[data-k]').forEach((b) => { b.disabled = !canAim(); });
    const f = $('cnFire'), ready = canFire();
    f.disabled = !ready;
    f.classList.toggle('cn-ready', ready);
    $('cnWalk').hidden = !!c.volley;
    $('cnFuel').textContent = ready ? `👣 ${Math.floor(c.fuel / 4)}` : '👣';
    $('cnWalk').querySelectorAll('[data-w]').forEach((b) => { b.disabled = !ready || c.fuel < 4; });
    $('cnPrev').hidden = c.guide === 'none';
    const locked = c.volley && c.me != null && c.locked.includes(c.me);
    f.textContent = locked ? '✅ Locked in' : c.volley ? '⚡ Lock in' : '🔥 Fire';
    // 🔥 the turn comes round to you: say so
    if (ready && !wasMine && !c.volley && typeof Kit !== 'undefined') Kit.callout('🔥 Your shot!', 'gold', { ms: 900 });
    wasMine = ready;
    hint();
  }

  function hint() {
    const c = C();
    let t = '';
    if (S.phase === 'playing' && c && mine() != null) {
      if (c.between) t = 'Next round in a moment…';
      else if (!alive(c.me)) t = '💀 Your cannon is out this round. Watch the rest fight it out.';
      else if (canFire()) t = c.volley ? 'Everyone aims at once: drag on the range (or ◀ ▶ − +), then ⚡ Lock in.' : 'Your shot: walk if you like (🚶), drag back like a slingshot (or ◀ ▶ − +), then tap 🔥 Fire, or hold it to charge the power and let go.';
      else if (busy()) t = 'Incoming…';
      else t = c.volley ? 'Locked in: waiting for the others.' : 'Line up your next shot while you wait.';
      if (c.rising && alive(c.me) && !c.between) t += ` ${c.liquid === 'lava' ? '🌋 The lava' : '🌊 The sea'} is rising: get high!`;
    }
    const h = $('cnHint');
    if (h && h.textContent !== t) h.textContent = t;
  }

  function renderShells() {
    const c = C(), box = $('cnShells');
    if (!c || mine() == null) { box.innerHTML = ''; return; }
    box.innerHTML = '';
    c.shells.forEach(([k, icon, name, , what], n) => {
      const cnt = left(k);
      const b = ctx.el('button', 'cn-shell' + (aim.shell === k ? ' on' : '') + (cnt <= 0 ? ' gone' : ''));
      b.append(ctx.el('span', 'cn-ico', icon), ctx.el('span', 'cn-nm', name), ctx.el('small', '', cnt === Infinity ? '∞' : `×${cnt}`));
      b.title = `${name}: ${what} (key ${n + 1})`;
      b.disabled = cnt <= 0 || !canAim();
      b.setAttribute('aria-pressed', String(aim.shell === k));
      b.onclick = () => pickShell(k);
      box.append(b);
    });
    box.querySelector('.cn-shell.on')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  function renderScores() {
    const c = C(), box = $('cnScores');
    box.innerHTML = '';
    const t = ctx.el('table', 'scores cn-scores');
    const head = ctx.el('tr');
    head.append(ctx.el('th', '', ''), ctx.el('th', '', '❤️'), ctx.el('th', '', '🏆'), ctx.el('th', '', 'Dealt'));
    t.append(head);
    c.seats.forEach((pid, i) => {
      const row = ctx.el('tr', (S.turn === pid && !c.between ? 'now' : '') + (c.tanks[i][2] <= 0 ? ' cn-out' : ''));
      const nm = ctx.el('td', '', (c.volley && c.locked.includes(i) ? '✅ ' : '') + (ctx.player(pid)?.name ?? '?'));
      nm.style.color = colorOf(i);
      row.append(nm, ctx.el('td', '', c.tanks[i][2] > 0 ? String(c.tanks[i][2]) : '💀'), ctx.el('td', '', String(c.wins[i])), ctx.el('td', '', String(c.dealt[i])));
      t.append(row);
    });
    box.append(t);
  }

  // the cannons along the top of the stage: colour, name, ❤️ bar, rounds won (shown during playback too)
  function renderChips(tanks) {
    const c = C(), box = $('cnChips');
    if (!c || !box) return;
    tanks ||= anim ? null : c.tanks;
    if (!tanks) return;
    const key = JSON.stringify([tanks.map((t) => t[2]), c.wins, S.turn, c.locked, c.between]);
    if (box.dataset.k === key) return;
    box.dataset.k = key;
    box.innerHTML = '';
    c.seats.forEach((pid, i) => {
      const hp = tanks[i][2], chip = ctx.el('div', 'cn-pc' + (hp <= 0 ? ' out' : '') + (S.turn === pid && !c.between ? ' now' : '') + (i === c.me ? ' me' : ''));
      chip.style.setProperty('--c', colorOf(i));
      const bar = ctx.el('i', 'cn-hp'); bar.style.setProperty('--hp', `${Math.max(0, hp)}%`);
      bar.classList.toggle('low', hp <= 30);
      chip.append(ctx.el('b', '', (c.volley && c.locked.includes(i) && !c.between ? '✅' : '') + (ctx.player(pid)?.name ?? '?')), bar, ctx.el('small', '', hp > 0 ? `${hp}` : '💀'));
      if (c.wins[i]) chip.append(ctx.el('small', 'cn-w', '🏆'.repeat(Math.min(3, c.wins[i]))));
      box.append(chip);
    });
  }

  function renderDone() {
    const c = C();
    const show = c.between && !busy();
    $('cnDone').hidden = !show;
    if (!show) return;
    const w = c.roundWinner;
    $('cnDoneTitle').textContent = w == null ? `🤝 Round ${c.round}: a draw` : `🏆 ${nameOf(w)} takes round ${c.round}`;
    const ul = $('cnRecap');
    ul.innerHTML = '';
    for (const [icon, text] of c.recap || []) { const li = ctx.el('li', '', ''); li.append(ctx.el('span', '', icon), ctx.el('span', '', text)); ul.append(li); }
    ul.hidden = !(c.recap || []).length;
    standingsCard($('cnStand'), c.standings, { title: 'Rounds won', note: 'Most rounds wins.' });
  }

  // -- playback: the shot's clock runs in seconds; a knockout slows it down (kill-cam)

  function startAnim() {
    const c = C();
    const a = { ...queue.shift(), clock: 0, done: 0, slow: 0, kos: [] };
    // which blasts knock a cannon out: the kill-cam slows down just before them
    let was = a.tanksBefore;
    a.booms.forEach((b, k) => {
      if (b.tanks.some((t, j) => was[j]?.[2] > 0 && t[2] <= 0)) a.kos.push(k);
      was = b.tanks;
    });
    a.last = Math.max(0, ...a.paths.map((p) => p.at + p.f.length));
    anim = a;
    thump();
    if (typeof buzz === 'function' && a.by.includes(c.me)) buzz(25);
    gl?.fired(a);
  }

  function loop(now) {
    if (!document.getElementById('cnStage')) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, lastNow ? (now - lastNow) / 1000 : 0.016);
    lastNow = now;
    const c = C();
    if (!c) return;
    if (queue.length > 2) queue = queue.slice(-1);  // back from a hidden tab: skip to the latest shot
    let terrain = c.terrain, tanks = c.tanks, frame = -1, water = c.water;
    if (!anim && queue.length) startAnim();
    if (anim) {
      // 🎬 kill-cam: slow time around a knockout blast
      const next = anim.kos.find((k) => k >= anim.done);
      if (next != null && !document.hidden && anim.clock * 30 > anim.booms[next].at - 9 && !anim.slowFor?.has(next)) {
        (anim.slowFor ||= new Set()).add(next);
        anim.slow = 1.3;
        anim.focus = anim.booms[next];
      }
      const speed = anim.slow > 0 ? 0.3 : 1;
      anim.slow = Math.max(0, anim.slow - dt);
      if (anim.slow <= 0) anim.focus = null;
      anim.clock += dt * speed;
      frame = anim.clock * 30;
      terrain = anim.before; tanks = anim.tanksBefore;
      water = anim.water ?? c.water;
      for (let k = 0; k < anim.booms.length; k++) {
        const b = anim.booms[k];
        if (frame < b.at) break;
        const was = tanks;
        terrain = b.terrain; tanks = b.tanks;
        if (k >= anim.done) { anim.done = k + 1; boom(b, was); renderChips(tanks); }
      }
      if (frame > anim.last + 30) {
        anim = null;
        if (!queue.length) { showAim(); renderDone(); renderChips(); }
      }
    }
    gl?.draw({ now, dt, terrain, tanks, frame, water });
  }

  // what a blast means, said out loud: a knockout beats a direct hit beats an own goal beats a near miss
  function callBoom(b, was) {
    const c = C(), me = c?.me, name = (j) => (j === me ? 'You' : nameOf(j));
    if (!c || !was) return;
    const hurt = new Map(b.dmg);
    const ko = was.map((_, j) => j).filter((j) => was[j]?.[2] > 0 && b.tanks[j]?.[2] <= 0);
    if (ko.length) {
      const who = ko.map(name).join(' & ');
      Kit.callout(ko.includes(me) ? '💀 Your cannon is down!' : `💀 ${who} ${ko.length > 1 ? 'are' : 'is'} knocked out!`, ko.includes(me) ? 'bad' : 'gold', { ms: 1600 });
      ctx.sfx('boom');
      return;
    }
    if (b.hit != null && b.hit !== b.by && hurt.get(b.hit) > 0) {
      Kit.callout(b.by === me ? '🎯 Direct hit!' : b.hit === me ? '🎯 You took a direct hit!' : `🎯 Direct hit on ${name(b.hit)}!`, b.hit === me ? 'bad' : 'gold', { ms: 1200 });
      return;
    }
    if (hurt.get(b.by) > 0 && b.by === me) { Kit.callout('🙃 Own goal!', 'cool', { ms: 1100 }); return; }
    // a near miss: nobody hurt, but the blast landed close to a cannon
    if (!hurt.size && b.shell !== 'dirt' && b.shell !== 'air') {
      const near = was.findIndex((t, j) => t[2] > 0 && j !== b.by && Math.hypot(t[0] - b.x, t[1] + 4 - b.y) < b.r + 14);
      if (near >= 0) label(was[near][0], was[near][1] + 22, near === me ? '😅 Phew!' : '😬 So close!', 'cn-lb-miss');
    }
  }

  function boom(b, was) {
    if (b.shell === 'warp') { ctx.sfx('sweep'); gl?.boom(b, was); return; }
    if (b.shell === 'air') { noise(0.9, 260, 0.25, 'bandpass'); label(b.x, b.y + 14, '✈️ Incoming!', 'cn-lb-miss'); gl?.boom(b, was); return; }
    callBoom(b, was);
    if (b.kind === 'water') splash(); else crump(b.r);
    if (b.shell === 'drill') noise(0.4, 900, 0.25);
    gl?.boom(b, was);
    for (const [j, n] of b.dmg) {
      const t = b.tanks[j];
      if (n >= 35) label(t[0], t[1] + 26, '💥 DIRECT HIT!', 'cn-lb-big');
      label(t[0], t[1] + 18, `−${n}`, 'cn-lb-dmg');
      if (j === C()?.me && typeof buzz === 'function') buzz([40, 30, 60]);
    }
    // 💨 shoved: a little puff of words where a cannon slid
    for (let j = 0; j < b.tanks.length; j++) {
      if (was[j]?.[2] > 0 && Math.abs(b.tanks[j][0] - was[j][0]) >= 4) label(b.tanks[j][0], b.tanks[j][1] + 10, '💨', 'cn-lb-miss');
    }
  }

  // floating words over the range (damage, near misses), placed where that point is on screen
  function label(x, y, text, cls) {
    const box = $('cnLabels'), stage = $('cnStage');
    if (!box || !stage) return;
    const [sx, sy] = gl ? gl.project(x, y) : [(x / C().w) * stage.clientWidth, (1 - y / C().h) * stage.clientHeight];
    const el = document.createElement('span');
    el.className = `cn-lb ${cls || ''}`; el.textContent = text;
    el.style.left = `${Math.round(sx)}px`; el.style.top = `${Math.round(sy)}px`;
    box.append(el);
    setTimeout(() => el.remove(), 1500);
  }

  function barrelAngle(i, t) {
    const c = C();
    if (i === c.me && canAim()) return aim.angle;
    const tr = c.trails[i];
    if (tr?.length) return (Math.atan2(tr[0][1] - (t[1] + 4), tr[0][0] - t[0]) * 180) / Math.PI;
    return t[0] < c.w / 2 ? 45 : 135;
  }

  // 🎯 the aim guide: the same flight as games/cannon.py's fly() (gravity 60, muzzle speed 140 × power, wind × 2.2
  // sideways, 120 steps a second); returns the dots and where it comes down
  function previewPath(c, me, terrain, tanks) {
    const t = tanks[me], a = (aim.angle * Math.PI) / 180, v = 140 * aim.power, wind = (c.wind || 0) * 2.2, shell = aim.shell;
    const x0 = t[0] + 8 * Math.cos(a), y0 = t[1] + 4 + 8 * Math.sin(a), f = { terrain, tanks, W: c.w, water: c.water };
    const segs = flyShell(f, me, x0, y0, v * Math.cos(a), v * Math.sin(a), wind, shell);
    const pts = [[x0, y0], ...segs.flatMap((s) => s.pts)];
    if (c.guide !== 'full') return { pts: pts.slice(0, 11), ends: [] };  // only the start of the arc: judging the rest is the game
    let ends = segs.map((s) => s.end).filter((e) => e && e.kind !== 'off' && e.kind !== 'lost').map((e) => ({ ...e, r: blastR(shell) }));
    if (shell === 'air' && ends.length) {   // ✈️ the marker calls in five bombs of its own
      const mark = ends[0].x;
      ends = [-2, -1, 0, 1, 2].map((k) => mark + k * 12).filter((x) => x >= 1 && x <= c.w - 2)
        .map((x) => flyShell(f, null, x, c.h + 12, 0, -45, wind, 'airbomb')[0].end).filter((e) => e.kind !== 'off' && e.kind !== 'lost').map((e) => ({ ...e, r: 10 }));
    }
    return { pts, ends };
  }
  // games/cannon.py's fly(), step for step (tests/cannon_preview.py checks them against each other): a splitter bursts
  // into three at the top, a grenade bounces until its fuse is up, a driller bores on through the ground
  function flyShell(f, owner, x, y, vx, vy, ax, shell, split = shell === 'split') {
    const { terrain, tanks, W, water } = f, DT = 1 / 120, pts = [], bouncy = shell === 'grenade';
    if (bouncy) ax *= 0.25;
    let t = 0, n = 0, armed = owner == null, drill = shell === 'drill', dug = null, end = null;
    const r1 = (q) => Math.round(q * 10) / 10;
    while (t < 12) {
      if (bouncy && t >= 3) { end = { kind: 'ground', x, y }; break; }
      const px = x, pvy = vy, boring = dug != null && drill;
      if (!boring) { vx += ax * DT; vy -= 60 * DT; }
      x += vx * DT; y += vy * DT; t += DT; n++;
      if (boring) dug += Math.hypot(vx, vy) * DT;
      if (n % 4 === 0) pts.push([x, y]);
      if (x < 0 || x >= W) { end = { kind: 'off', x, y }; break; }
      if (split && pvy > 0 && vy <= 0) return [{ pts, end: null }, ...[-14, 0, 14].flatMap((d) => flyShell(f, owner, x, y, vx + d, vy, ax, shell, false))];
      let hit = null;
      if (!bouncy) for (let j = 0; j < tanks.length; j++) {
        const o = tanks[j]; if (o[2] <= 0) continue;
        const d = Math.hypot(x - o[0], y - (o[1] + 4));
        if (j === owner && !armed) { if (d > 9) armed = true; continue; }
        if (d < 6) { hit = j; break; }
      }
      if (hit != null) { end = { kind: 'tank', x, y, hit }; break; }
      const ground = terrain[Math.floor(x)];
      if (boring) {
        if (y < 1 || dug >= 26) { end = { kind: 'ground', x, y: Math.max(1, y) }; break; }
        if (y > ground + 1) drill = false;   // right through: it flies on as a plain shell
        continue;
      }
      const surf = Math.max(ground, water);
      if (y > surf) continue;
      if (drill && ground >= water) { dug = 0; vx *= 0.6; vy *= 0.6; continue; }
      if (bouncy && ground >= water) {
        if (surf - y > 3 && terrain[Math.floor(px)] < y) { x = px; vx = -vx * 0.45; }   // off the side of a cliff
        else {
          y = surf;
          const q = Math.floor(x), slope = (terrain[Math.min(W - 1, q + 2)] - terrain[Math.max(0, q - 2)]) / 4, m = Math.hypot(slope, 1), nx = -slope / m, ny = 1 / m, into = vx * nx + vy * ny;
          if (into < 0) { vx = (vx - into * nx) * 0.75 - into * nx * 0.45; vy = (vy - into * ny) * 0.75 - into * ny * 0.45; }
        }
        continue;
      }
      end = { kind: ground < water ? 'water' : 'ground', x, y: surf }; break;
    }
    end ||= { kind: 'lost', x, y };
    end.x = r1(end.x); end.y = r1(end.y); pts.push([end.x, end.y]);
    return [{ pts, end }];
  }

  // ------------------------------------------------------------------------------------------------------------
  // the three.js diorama: range units are world units, x across (centred on 0), y up, z towards the camera.
  // The ground is a slab DEPTH deep; cannons, shells and blasts sit on its middle line (z = 0).
  const DEPTH = 14, EXT = 200, BASE = -30;   // EXT: ground runs on past both ends, for wide (landscape) screens
  function make3d(stage) {
    const T = window.THREE;
    const c0 = C();
    if (!T || !c0) return null;
    const rebuild = () => GL3.revive(stage, { build: () => { gl?.dispose(); gl = null; gl = make3d(stage); return gl; }, flat: () => { $('cnNo3d') && ($('cnNo3d').hidden = false); }, unflat: () => { $('cnNo3d') && ($('cnNo3d').hidden = true); } });
    const renderer = GL3.renderer({}, { onLost: rebuild });
    if (!renderer) return null;
    const W = c0.w, H = c0.h, X = (x) => x - W / 2;
    const canvas = renderer.domElement;
    canvas.className = 'cn-gl';
    stage.prepend(canvas);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(30, W / H, 5, 3000);
    let st = null, low = false, theme = null, style = null;
    const disposables = [];
    const own = (x) => { disposables.push(x); return x; };
    const tex = (w, h, paint) => {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d'); if (g) paint(g, w, h);
      const t = own(new T.CanvasTexture(cv)); t.anisotropy = 4; return t;
    };
    const std = (color, o = {}) => own(new T.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o }));
    const world = new T.Group(); scene.add(world);   // everything that's rebuilt for each map

    // -- particles: two point clouds (soft smoke/dust/debris, and glowing fire/sparks), simulated here
    const PCAP = 900;
    function cloud(additive) {
      const g = new T.BufferGeometry();
      const pos = new Float32Array(PCAP * 3), col = new Float32Array(PCAP * 3), al = new Float32Array(PCAP), sz = new Float32Array(PCAP);
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
      g.setAttribute('alpha', new T.BufferAttribute(al, 1)); g.setAttribute('size', new T.BufferAttribute(sz, 1));
      const m = new T.ShaderMaterial({
        uniforms: { scale: { value: 400 } }, transparent: true, depthWrite: false,
        blending: additive ? T.AdditiveBlending : T.NormalBlending,
        vertexShader: 'attribute float alpha; attribute float size; attribute vec3 color; varying float vA; varying vec3 vC; uniform float scale;'
          + 'void main(){ vA = alpha; vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: `varying float vA; varying vec3 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard;
          float a = vA * ${additive ? '(1.0 - r) * (1.0 - r)' : 'smoothstep(1.0, 0.55, r)'}; gl_FragColor = linearToOutputTexel(vec4(vC, a)); }`,
      });
      const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = additive ? 3 : 2;
      scene.add(pts); own(g); own(m);
      return { pts, g, pos, col, al, sz, m, list: [] };
    }
    const soft = cloud(false), glow = cloud(true);
    const tmpC = new T.Color();
    function emit(sys, n, o) {
      const cap = low ? PCAP / 2 : PCAP;
      for (let k = 0; k < n && sys.list.length < cap; k++) {
        const sp = o.speed ? o.speed[0] + Math.random() * (o.speed[1] - o.speed[0]) : 0;
        const dir = (o.dir ?? Math.PI / 2) + (Math.random() - 0.5) * (o.spread ?? Math.PI * 2);
        const life = o.life[0] + Math.random() * (o.life[1] - o.life[0]);
        tmpC.set(Array.isArray(o.color) ? o.color[Math.floor(Math.random() * o.color.length)] : o.color);
        sys.list.push({
          x: o.x + (Math.random() - 0.5) * (o.jitter || 0), y: o.y + (Math.random() - 0.5) * (o.jitter || 0), z: (o.z || 0) + (Math.random() - 0.5) * (o.zj ?? 4),
          vx: Math.cos(dir) * sp + (o.vx || 0), vy: Math.sin(dir) * sp + (o.vy || 0), vz: (Math.random() - 0.5) * (o.vz ?? sp * 0.5),
          t: 0, life, s0: o.size[0], s1: o.size[1], a0: o.alpha ?? 1, g: o.gravity || 0, drag: o.drag || 0, r: tmpC.r, gg: tmpC.g, b: tmpC.b,
          wind: o.wind || 0, fadeIn: o.fadeIn || 0,
        });
      }
    }
    function stepParticles(sys, dt, wind) {
      const L = sys.list;
      let n = 0;
      for (let k = 0; k < L.length; k++) {
        const p = L[k];
        p.t += dt;
        if (p.t >= p.life) continue;
        const f = Math.exp(-p.drag * dt);
        p.vx = p.vx * f + wind * p.wind * dt; p.vy = p.vy * f - p.g * dt; p.vz *= f;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        const u = p.t / p.life;
        sys.pos[n * 3] = p.x; sys.pos[n * 3 + 1] = p.y; sys.pos[n * 3 + 2] = p.z;
        sys.col[n * 3] = p.r; sys.col[n * 3 + 1] = p.gg; sys.col[n * 3 + 2] = p.b;
        sys.al[n] = p.a0 * (1 - u) * (p.fadeIn ? Math.min(1, p.t / p.fadeIn) : 1);
        sys.sz[n] = p.s0 + (p.s1 - p.s0) * u;
        L[n++] = p;
      }
      L.length = n;
      sys.g.setDrawRange(0, n);
      for (const a of ['position', 'color', 'alpha', 'size']) sys.g.attributes[a].needsUpdate = true;
    }

    // -- the ground: a top strip and a front face, rewritten whenever the terrain changes
    const N = W + 2 * EXT;   // vertices along x, one per column, plus a run-out each side
    const colAt = (k) => Math.min(W - 1, Math.max(0, k - EXT));
    const xAt = (k) => X(k - EXT + 0.5);
    const topGeo = own(new T.BufferGeometry()), faceGeo = own(new T.BufferGeometry());
    {
      const idx = [];
      for (let k = 0; k < N - 1; k++) { const a = k * 2, b = a + 1, c2 = a + 2, d = a + 3; idx.push(a, c2, b, b, c2, d); }
      topGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 2 * 3), 3));
      topGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 2 * 3), 3));
      topGeo.setAttribute('uv', new T.BufferAttribute(new Float32Array(N * 2 * 2), 2));
      topGeo.setIndex(idx);
      const fidx = [];
      for (let k = 0; k < N - 1; k++) for (let r = 0; r < 3; r++) { const a = k * 4 + r, b = a + 1, c2 = a + 4, d = a + 5; fidx.push(a, b, c2, b, d, c2); }
      faceGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 4 * 3), 3));
      faceGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 4 * 3), 3));
      faceGeo.setAttribute('uv', new T.BufferAttribute(new Float32Array(N * 4 * 2), 2));
      faceGeo.setIndex(fidx);
    }
    const grit = tex(128, 128, (g, w, h) => {   // specks and pebbles, multiplied over the ground's colours
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 700; k++) { const v = 170 + Math.random() * 85 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
      for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(80,70,60,.35)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 1.5 + Math.random() * 2.5, Math.random() * 3, 0, 7); g.fill(); }
      for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, y + (Math.random() * 4 | 0), w, 3); }
    });
    grit.wrapS = grit.wrapT = T.RepeatWrapping;
    const topMat = std(0xffffff, { vertexColors: true, map: grit, roughness: 0.95 });
    const faceMat = std(0xffffff, { vertexColors: true, map: grit, roughness: 1 });
    const topMesh = new T.Mesh(topGeo, topMat), faceMesh = new T.Mesh(faceGeo, faceMat);
    topMesh.receiveShadow = true; faceMesh.receiveShadow = true;
    scene.add(topMesh, faceMesh);
    let shownTerrain = null;
    const cTop = new T.Color(), cCliff = new T.Color(), cE0 = new T.Color(), cE1 = new T.Color(), cSand = new T.Color(), tc = new T.Color();
    function setTerrain(terrain, water) {
      if (terrain === shownTerrain) return;
      shownTerrain = terrain;
      const tp = topGeo.attributes.position.array, tcol = topGeo.attributes.color.array, tuv = topGeo.attributes.uv.array;
      const fp = faceGeo.attributes.position.array, fcol = faceGeo.attributes.color.array, fuv = faceGeo.attributes.uv.array;
      for (let k = 0; k < N; k++) {
        const col = colAt(k), h = terrain[col], x = xAt(k);
        const slope = Math.abs(terrain[Math.min(W - 1, col + 1)] - terrain[Math.max(0, col - 1)]) / 2;
        // the top: grass (snow, ash) where it's flat enough, bare cliff where it's steep, sand at the waterline
        tc.copy(slope > 1.6 ? cCliff : cTop);
        if (h < (water ?? 8) + 3 && !theme.lava) tc.copy(cSand);
        const noise = 0.92 + ((k * 7919) % 17) / 100;
        for (let r = 0; r < 2; r++) {
          const v = (k * 2 + r) * 3;
          tp[v] = x; tp[v + 1] = h; tp[v + 2] = r ? -DEPTH : DEPTH;
          tcol[v] = tc.r * noise; tcol[v + 1] = tc.g * noise; tcol[v + 2] = tc.b * noise;
          tuv[(k * 2 + r) * 2] = x / 24; tuv[(k * 2 + r) * 2 + 1] = r ? 1.2 : 0;
        }
        // the front: a lip of the top colour, then earth getting darker with depth
        const rows = [[h, tc], [h - 1.6, tc], [h - 1.61, cE0], [BASE, cE1]];
        rows.forEach(([y, cc], r) => {
          const v = (k * 4 + r) * 3;
          fp[v] = x; fp[v + 1] = y; fp[v + 2] = DEPTH;
          fcol[v] = cc.r; fcol[v + 1] = cc.g; fcol[v + 2] = cc.b;
          fuv[(k * 4 + r) * 2] = x / 24; fuv[(k * 4 + r) * 2 + 1] = y / 24;
        });
      }
      for (const g of [topGeo, faceGeo]) {
        for (const a of ['position', 'color', 'uv']) g.attributes[a].needsUpdate = true;
        g.computeVertexNormals(); g.computeBoundingSphere();
      }
      placeDeco(terrain);
      st?.relight?.();
    }

    // -- things growing on top (trees, pines, palms, rocks); they topple into a crater with the ground
    let deco = [];
    function buildDeco(kind, seed) {
      for (const d of deco) world.remove(d.m);
      deco = [];
      const rnd = mulberry(seed);
      const count = low ? 22 : 44;
      const trunk = std(0x6b4a2a), leafA = std(kind === 'pine' ? 0x2f5f44 : kind === 'palm' ? 0x3fa040 : 0x3c8a3a), leafB = std(kind === 'pine' ? 0xf4f8ff : 0x4fa048);
      const rock = std(theme.lava ? 0x2a2224 : 0x8a8490, { roughness: 1 });
      const coneG = own(new T.ConeGeometry(1, 1, 7)), trunkG = own(new T.CylinderGeometry(0.25, 0.35, 1, 6)), rockG = own(new T.DodecahedronGeometry(1, 0)), ballG = own(new T.IcosahedronGeometry(1, 0));
      for (let k = 0; k < count; k++) {
        const col = 3 + Math.floor(rnd() * (W - 6)), z = -DEPTH + 2 + rnd() * (DEPTH * 0.9);
        const g = new T.Group(), s = 0.8 + rnd() * 0.7;
        const kk = kind === 'rock' || rnd() < 0.25 ? 'rock' : kind;
        if (kk === 'rock') { const m = new T.Mesh(rockG, rock); m.scale.set(1.6 * s, 1.1 * s, 1.4 * s); m.position.y = 0.4 * s; m.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(m); }
        else if (kk === 'palm') {
          const t = new T.Mesh(trunkG, trunk); t.scale.set(1, 7 * s, 1); t.position.y = 3.5 * s; t.rotation.z = 0.15; g.add(t);
          for (let f = 0; f < 5; f++) { const l = new T.Mesh(coneG, leafA); l.scale.set(0.6, 4 * s, 0.25); l.position.set(Math.cos(f * 1.26) * 1.2 + 0.5, 7 * s, Math.sin(f * 1.26) * 1.2); l.rotation.set(Math.sin(f * 1.26) * 1.5, 0, -Math.cos(f * 1.26) * 1.5); g.add(l); }
        } else if (kk === 'pine') {
          const t = new T.Mesh(trunkG, trunk); t.scale.set(1, 2 * s, 1); t.position.y = s; g.add(t);
          for (let f = 0; f < 3; f++) { const l = new T.Mesh(coneG, f === 2 ? leafB : leafA); l.scale.set((2.6 - f * 0.7) * s, 3 * s, (2.6 - f * 0.7) * s); l.position.y = (2.6 + f * 1.8) * s; g.add(l); }
        } else {
          const t = new T.Mesh(trunkG, trunk); t.scale.set(1, 3 * s, 1); t.position.y = 1.5 * s; g.add(t);
          const l = new T.Mesh(ballG, rnd() < 0.5 ? leafA : leafB); l.scale.set(2.6 * s, 2.4 * s, 2.6 * s); l.position.y = 4.4 * s; g.add(l);
        }
        g.traverse((m) => { if (m.isMesh) { m.castShadow = !low; m.receiveShadow = true; } });
        g.position.set(X(col), 0, z); g.rotation.y = rnd() * 6;
        world.add(g);
        deco.push({ m: g, col, h0: null, fall: 0 });
      }
    }
    function placeDeco(terrain) {
      for (const d of deco) {
        const h = terrain[d.col];
        if (d.h0 == null) d.h0 = h;
        const under = h < (shownWater ?? 8) + 1 && !theme.lava;
        d.m.visible = !under && d.h0 - h < 4;   // blown away (or drowned)
        d.m.position.y = h;
      }
    }
    function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

    // -- the backdrop: soft ranges of far hills, a sun, drifting clouds
    let backdrop = [];
    function buildBackdrop() {
      for (const b of backdrop) world.remove(b);
      backdrop = [];
      const rnd = mulberry(c0.round * 977 + 3);
      theme.hills.forEach((col, layer) => {
        const z = -120 - layer * 140, w = 1400, pts = [], peaky = style === 'mountains' || style === 'snow' || style === 'volcano';
        const sh = new T.Shape(); sh.moveTo(-w / 2, -80);
        for (let k = 0; k <= 80; k++) {
          const x = -w / 2 + (k / 80) * w;
          let y = 40 + layer * 18 + Math.sin(k * 0.35 + rnd() * 0.3 + layer) * (peaky ? 34 : 14) + Math.sin(k * 0.11 + layer * 2) * 22;
          if (peaky && k % 7 === 3) y += 30;
          if (style === 'volcano' && layer === 1 && Math.abs(k - 40) < 6) y = 150 - Math.abs(k - 40) * 9;
          pts.push([x, y]); sh.lineTo(x, y);
        }
        sh.lineTo(w / 2, -80);
        const m = new T.Mesh(own(new T.ShapeGeometry(sh)), own(new T.MeshBasicMaterial({ color: col, fog: true })));
        m.position.z = z;
        world.add(m); backdrop.push(m);
      });
      // the sun (or a red glow over the volcano)
      const sunTex = tex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,240,200,.9)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
      const sun = new T.Sprite(own(new T.SpriteMaterial({ map: sunTex, color: theme.sun, fog: false, depthWrite: false, transparent: true })));
      sun.position.set(W * 0.42, H * (style === 'mountains' ? 0.55 : 0.95), -500); sun.scale.set(120, 120, 1);
      world.add(sun); backdrop.push(sun);
      // clouds
      const cloudTex = tex(256, 128, (g) => {
        g.fillStyle = '#fff';
        for (let k = 0; k < 9; k++) { const x = 50 + k * 18 + Math.random() * 10, y = 70 + Math.sin(k) * 14, r = 22 + Math.random() * 22; const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      });
      clouds = [];
      const cm = own(new T.SpriteMaterial({ map: cloudTex, color: theme.lava ? 0x6a3a30 : 0xffffff, opacity: theme.lava ? 0.7 : 0.85, transparent: true, depthWrite: false }));
      for (let k = 0; k < (low ? 4 : 7); k++) {
        const s = new T.Sprite(cm), w = 60 + rnd() * 70;
        s.scale.set(w, w / 2, 1); s.position.set(-W + rnd() * W * 2, H * (0.7 + rnd() * 0.5), -90 - rnd() * 160);
        world.add(s); backdrop.push(s); clouds.push(s);
      }
    }
    let clouds = [];

    // -- the sea (or lava): a wavy sheet at the water line
    const seaGeo = own(new T.PlaneGeometry(1400, 520, low ? 40 : 90, low ? 10 : 22));
    seaGeo.rotateX(-Math.PI / 2);
    const seaBase = Float32Array.from(seaGeo.attributes.position.array);
    const seaMat = std(0x2f7fc3, { roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.86 });
    const sea = new T.Mesh(seaGeo, seaMat);
    sea.position.z = 120;
    scene.add(sea);
    let shownWater = c0.water;
    const lavaLight = new T.PointLight(0xff6020, 0, 160, 1.6);
    scene.add(lavaLight);

    // -- the cannons
    const tankG = {
      track: own(new T.BoxGeometry(12, 2.6, 6.2)), wheel: own(new T.CylinderGeometry(1.25, 1.25, 6.6, 12)),
      body: own(new T.BoxGeometry(9, 2.4, 5)), dome: own(new T.SphereGeometry(3.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
      barrel: own(new T.CylinderGeometry(0.7, 0.95, 8, 12)), muzzle: own(new T.CylinderGeometry(1.15, 1.15, 1.3, 12)),
      mast: own(new T.CylinderGeometry(0.12, 0.12, 6, 4)), flag: own(new T.PlaneGeometry(3, 1.8)), cone: own(new T.ConeGeometry(1.8, 3.2, 12)),
      arrow: own(new T.CylinderGeometry(0.35, 0.35, 1, 8)), head: own(new T.ConeGeometry(1.1, 2.4, 10)),
    };
    const darkM = std(0x262626, { roughness: 0.7 }), wheelM = std(0x3a3a3a, { roughness: 0.6, metalness: 0.4 }), charM = std(0x1e1a18, { roughness: 1 });
    const barrelM = std(0x2b2d30, { roughness: 0.35, metalness: 0.75 });
    const cannons = [];
    function labelTex(name, hp, col) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 80;
      const g = cv.getContext('2d');
      if (g) {
        g.font = '700 30px "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeText(name.slice(0, 12), 128, 24); g.fillStyle = '#fff'; g.fillText(name.slice(0, 12), 128, 24);
        if (hp > 0) {
          g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.roundRect?.(48, 50, 160, 18, 9); g.fill();
          g.fillStyle = hp > 50 ? '#57cc99' : hp > 25 ? '#ffb703' : '#ef476f'; g.beginPath(); g.roundRect?.(51, 53, Math.max(4, 154 * hp / 100), 12, 6); g.fill();
          g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.roundRect?.(48, 50, 160, 18, 9); g.stroke();
        }
      }
      const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t;
    }
    function makeCannon(i) {
      const col = new T.Color().setStyle(colorOf(i));
      const paint = std(col.getHex(), { roughness: 0.42, metalness: 0.35 });
      const g = new T.Group(), hull = new T.Group(); g.add(hull);
      const track = new T.Mesh(tankG.track, darkM); track.position.y = 1.3; hull.add(track);
      for (let k = 0; k < 4; k++) { const wh = new T.Mesh(tankG.wheel, wheelM); wh.rotation.x = Math.PI / 2; wh.position.set(-4.3 + k * 2.86, 1.25, 0); hull.add(wh); }
      const body = new T.Mesh(tankG.body, paint); body.position.y = 3.6; hull.add(body);
      const dome = new T.Mesh(tankG.dome, paint); dome.position.y = 4.6; hull.add(dome);
      const pivot = new T.Group(); pivot.position.y = 4; g.add(pivot);
      const barrel = new T.Mesh(tankG.barrel, barrelM); barrel.rotation.z = -Math.PI / 2; barrel.position.x = 4.2; pivot.add(barrel);
      const muzzle = new T.Mesh(tankG.muzzle, barrelM); muzzle.rotation.z = -Math.PI / 2; muzzle.position.x = 8; pivot.add(muzzle);
      const mast = new T.Mesh(tankG.mast, darkM); mast.position.set(-3.6, 7, -1.5); hull.add(mast);
      const flagM = std(col.getHex(), { side: T.DoubleSide, roughness: 0.8 });
      const flag = new T.Mesh(tankG.flag, flagM); flag.position.set(-3.6, 9, -1.5); hull.add(flag);
      const label = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false }));
      label.scale.set(25, 7.8, 1); label.position.y = 17; label.renderOrder = 5; g.add(label);
      const marker = new T.Mesh(tankG.cone, std(col.getHex(), { emissive: col.getHex(), emissiveIntensity: 0.5 })); marker.rotation.x = Math.PI; marker.visible = false; g.add(marker);
      // the aim arrow: how hard, which way
      const aimG = new T.Group(); pivot.add(aimG);
      const arM = own(new T.MeshBasicMaterial({ color: col.getHex(), transparent: true, opacity: 0.75, depthTest: false }));
      const shaft = new T.Mesh(tankG.arrow, arM); shaft.rotation.z = -Math.PI / 2; aimG.add(shaft);
      const head = new T.Mesh(tankG.head, arM); head.rotation.z = -Math.PI / 2; aimG.add(head);
      aimG.renderOrder = 4; shaft.renderOrder = 4; head.renderOrder = 4; aimG.visible = false;
      g.traverse((m) => { if (m.isMesh && m !== shaft && m !== head && m !== marker) { m.castShadow = !low; m.receiveShadow = true; } });
      scene.add(g);
      return { g, hull, pivot, barrel, muzzle, flag, label, marker, aimG, shaft, head, paint, flagM, body, dome, x: null, y: null, key: '', recoil: 0, dead: false, smoke: 0 };
    }
    function setLabel(cn, i, hp) {
      const name = nameOf(i), key = `${name}|${hp}|${colorOf(i)}`;
      if (cn.key === key) return;
      cn.key = key;
      cn.label.material.map?.dispose();
      cn.label.material.map = labelTex(name, hp, colorOf(i));
      cn.label.material.needsUpdate = true;
    }
    function slopeAt(terrain, x) {
      const c = Math.round(x);
      const a = terrain[Math.max(0, c - 4)], b = terrain[Math.min(W - 1, c + 4)];
      return Math.max(-0.35, Math.min(0.35, Math.atan2(b - a, 8) * 0.6));
    }

    // -- shells in flight
    const shellGeo = { ball: own(new T.SphereGeometry(1.5, 14, 10)), big: own(new T.SphereGeometry(2.4, 16, 12)), drill: own(new T.ConeGeometry(1.3, 4, 10)), bomb: own(new T.SphereGeometry(1.2, 10, 8).scale(1, 1.7, 1)) };
    const shellMats = {};
    const shellMat = (k) => (shellMats[k] ||= std(SHELL_COL[k] ?? 0x222222, { roughness: 0.35, metalness: k === 'drill' || k === 'shell' ? 0.7 : 0.2, emissive: k === 'big' || k === 'warp' || k === 'split' ? SHELL_COL[k] : 0x000000, emissiveIntensity: 0.6 }));
    const flying = [];
    const shadowDot = own(new T.CircleGeometry(1.8, 16)); shadowDot.rotateX(-Math.PI / 2);
    const shadowM = own(new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }));
    function shellMesh(k) {
      const geo = k === 'big' ? shellGeo.big : k === 'drill' ? shellGeo.drill : k === 'airbomb' ? shellGeo.bomb : shellGeo.ball;
      const m = new T.Mesh(geo, shellMat(k)); m.castShadow = !low;
      const sh = new T.Mesh(shadowDot, shadowM);
      scene.add(m, sh);
      return { m, sh };
    }

    // -- blasts: a flash of light and a shock ring; the rest is particles
    const flash = new T.PointLight(0xffc070, 0, 140, 1.8); scene.add(flash);
    const ringG = own(new T.RingGeometry(0.8, 1, 48));
    const rings = [];
    function ring(x, y, r, color, life = 0.45) {
      const m = new T.Mesh(ringG, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }));
      m.position.set(X(x), y, 1); scene.add(m);
      rings.push({ m, t: 0, life, r });
    }

    // -- the aim guide and your last shot's trail
    const guideG = new T.BufferGeometry(); guideG.setAttribute('position', new T.BufferAttribute(new Float32Array(400 * 3), 3)); own(guideG);
    const guide = new T.Points(guideG, own(new T.PointsMaterial({ color: 0xffffff, size: 1.6, transparent: true, opacity: 0.9, depthTest: false })));
    guide.renderOrder = 6; guide.frustumCulled = false; scene.add(guide);
    const target = new T.Group(); scene.add(target);
    const targetRing = new T.Mesh(own(new T.RingGeometry(0.92, 1, 48)), own(new T.MeshBasicMaterial({ color: 0xff8a5c, transparent: true, opacity: 0.75, depthTest: false, side: T.DoubleSide })));
    targetRing.renderOrder = 6; target.add(targetRing);
    const airMarks = [];
    for (let k = 0; k < 5; k++) { const m = new T.Mesh(ringG, targetRing.material); m.renderOrder = 6; target.add(m); airMarks.push(m); }
    let guideKey = '';
    const trailG = new T.BufferGeometry(); own(trailG);
    const trail = new T.Line(trailG, own(new T.LineDashedMaterial({ color: 0xffffff, dashSize: 3, gapSize: 3, transparent: true, opacity: 0.6, depthTest: false })));
    trail.renderOrder = 6; trail.frustumCulled = false; scene.add(trail);
    let trailKey = '';

    // -- 📦 the crate: a box (on a parachute when it first appears)
    const crateTex = tex(64, 64, (g, w) => { g.fillStyle = '#c98a3c'; g.fillRect(0, 0, w, w); g.strokeStyle = '#5a3a18'; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, w - 4); g.fillStyle = '#ffe08a'; g.fillRect(w * 0.42, 0, w * 0.16, w); g.fillRect(0, w * 0.42, w, w * 0.16); });
    const crate = new T.Mesh(own(new T.BoxGeometry(6, 6, 6)), std(0xffffff, { map: crateTex }));
    crate.castShadow = true;
    const chute = new T.Mesh(own(new T.SphereGeometry(6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), std(0xff5d5d, { side: T.DoubleSide, roughness: 0.7 }));
    scene.add(crate, chute);
    let crateKey = '', crateT = 9;

    // -- per map: sky, fog, light, colours, deco, backdrop
    function setStyle(s) {
      style = s; theme = THEMES[s] || THEMES.rolling;
      st?.dispose();
      for (const o of [...scene.children]) if (o.isLight && o !== flash && o !== lavaLight) scene.remove(o);
      st = GL3.stage(renderer, scene, {
        exposure: theme.lava ? 1.15 : 1.05, hemi: theme.hemi, env: false,
        key: { color: theme.sun, i: theme.lava ? 0.7 : 1.15, pos: [-120, 220, 160], area: 200, near: 10, far: 700, map: 2048 },
        sky: { top: theme.sky[0], horizon: theme.sky[1], bottom: theme.sky[2], radius: 1500, band: 0.1, stars: theme.lava ? 120 : 0 },
        fog: [theme.fog, 620, 1600],
      });
      low = st.low;
      if (st.key) { st.key.target.position.set(0, 0, 0); }
      cTop.setStyle(theme.top); cCliff.setStyle(theme.cliff); cE0.setStyle(theme.earth[0]); cE1.setStyle(theme.earth[1]); cSand.setStyle(theme.lava ? theme.cliff : '#e6d39a');
      seaMat.color.setHex(theme.sea);
      seaMat.emissive.setHex(theme.lava ? 0xff4010 : 0x000000); seaMat.emissiveIntensity = theme.lava ? 1.3 : 0;
      seaMat.opacity = theme.lava ? 1 : 0.86; seaMat.roughness = theme.lava ? 0.7 : 0.18;
      lavaLight.intensity = theme.lava ? 2.2 : 0;
      buildBackdrop();
      buildDeco(theme.deco, C().round * 131 + 7);
      shownTerrain = null;
    }

    // -- camera: frame the whole range; follow the shell; zoom in on a knockout
    const cam = { x: W / 2, y: H / 2, z: 1, base: 600 };
    let vw = 320, vh = 180;
    function resize(w, h) {
      vw = w || stage.clientWidth || 320; vh = h || stage.clientHeight || 180;
      renderer.setSize(vw, vh);
      camera.aspect = vw / vh; camera.updateProjectionMatrix();
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      cam.base = Math.max((H / 2) / tan, (W / 2) / (tan * camera.aspect)) * 1.08;
      soft.m.uniforms.scale.value = glow.m.uniforms.scale.value = vh * renderer.getPixelRatio() / (2 * tan);
    }
    function camTarget(now, frame) {
      let tx = W / 2, ty = H / 2, tz = 1;
      const follow = camFollow && motion();
      if (anim?.focus && motion()) { tx = anim.focus.x; ty = anim.focus.y + 6; tz = 1.9; }
      else if (anim && frame >= 0 && follow) {
        // the lead shell: the first one still in the air
        for (const p of anim.paths) {
          const k = Math.floor(frame) - p.at;
          if (k < 0 || k >= p.f.length) continue;
          const [x, y] = p.f[k];
          if (y > H * 0.9) { tz = Math.max(0.62, Math.min(1, H / (y + 30))); tx = W / 2; ty = (y + 30) * tz / 2 + (1 - tz) * 20; }
          else { tx = x; ty = y; tz = 1.3; }
          break;
        }
      }
      if (tz >= 1) {   // never show past the ends of the range
        const hw = W / 2 / tz, hh = H / 2 / tz;
        tx = Math.min(W - hw, Math.max(hw, tx)); ty = Math.min(H - hh, Math.max(hh, ty));
      } else ty = Math.max(H / 2, ty / tz);
      return [tx, ty, tz];
    }
    function placeCamera(dt, frame, now) {
      const [tx, ty, tz] = camTarget(now, frame);
      const k = 1 - Math.exp(-dt * (anim?.focus ? 5 : 2.6));
      cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.z += (tz - cam.z) * k;
      const d = cam.base / cam.z;
      camera.position.set(X(cam.x), cam.y + d * 0.13, d);
      camera.lookAt(X(cam.x), cam.y - d * 0.01, 0);
      st?.follow(camera);
    }

    // -- per frame
    let weatherT = 0, plumeT = 0;
    function draw({ now, dt, terrain, tanks, frame, water }) {
      const c = C();
      if (!c) return;
      if (c.style !== style) setStyle(c.style);
      const t = now / 1000;
      // the water line eases up when the sea rises
      shownWater += (water - shownWater) * (1 - Math.exp(-dt * 2));
      if (Math.abs(water - shownWater) < 0.02) shownWater = water;
      setTerrain(terrain, shownWater);
      // waves
      const sp = seaGeo.attributes.position.array, amp = theme.lava ? 0.5 : 0.9;
      for (let v = 0; v < sp.length; v += 3) {
        const x = seaBase[v], z = seaBase[v + 2];
        sp[v + 1] = Math.sin(x * 0.06 + t * 1.6) * amp + Math.sin(z * 0.09 + x * 0.02 + t * 1.1) * amp * 0.7;
      }
      seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
      sea.position.y = shownWater;
      if (theme.lava) {
        lavaLight.position.set(0, shownWater + 25, 30); lavaLight.intensity = 1.8 + Math.sin(t * 3) * 0.3;
        seaMat.emissiveIntensity = 1.15 + Math.sin(t * 2.2) * 0.15;
        if (Math.random() < dt * 6) emit(glow, 3, { x: X(Math.random() * W), y: shownWater + 0.5, z: (Math.random() - 0.5) * 2 * DEPTH, dir: Math.PI / 2, spread: 0.8, speed: [6, 18], gravity: 30, size: [1.4, 0.4], life: [0.5, 1], color: [0xffa040, 0xff6020, 0xffd060] });
      }
      // weather: snowflakes, ash; a smoking volcano
      const wind = c.wind || 0;
      if (theme.weather && motion()) {
        weatherT += dt * (low ? 8 : 16);
        const n = Math.floor(weatherT); weatherT -= n;
        if (n) emit(soft, n, { x: X(Math.random() * W * 1.3 - W * 0.15), y: H + 10, z: -DEPTH * 2 + Math.random() * DEPTH * 3, dir: -Math.PI / 2, spread: 0.4, speed: [6, 12], size: theme.weather === 'snow' ? [1.1, 1.1] : [0.8, 0.6], life: [10, 14], color: theme.weather === 'snow' ? 0xffffff : 0x6a6060, alpha: 0.85, wind: 1.2, fadeIn: 0.5, zj: 0 });
      }
      if (style === 'volcano' && motion()) {
        plumeT += dt * 4;
        if (plumeT >= 1) { plumeT = 0; const cx = terrain.indexOf(Math.min(...terrain.slice(W / 3, (2 * W) / 3)), W / 3); emit(soft, 1, { x: X(cx), y: Math.max(shownWater, 20) + 6, z: -2, dir: Math.PI / 2, spread: 0.5, speed: [8, 14], size: [8, 26], life: [4, 6], color: [0x403434, 0x2c2424], alpha: 0.55, wind: 1.5, drag: 0.2 }); }
      }
      for (const cl of clouds) { cl.position.x += (2 + wind * 1.5) * dt; if (cl.position.x > W * 1.2) cl.position.x = -W * 1.2; if (cl.position.x < -W * 1.2) cl.position.x = W * 1.2; }
      // cannons
      const me = c.me;
      tanks.forEach((tk, i) => {
        const cn = cannons[i] ||= makeCannon(i);
        const [x, y, hp] = tk;
        if (cn.x == null || Math.abs(cn.x - x) > 40) { cn.x = x; cn.y = y; }
        // a shove slides, a drop falls
        cn.x += (x - cn.x) * (1 - Math.exp(-dt * 9));
        cn.y += (y - cn.y) * (1 - Math.exp(-dt * (y < cn.y ? 7 : 12)));
        const dead = hp <= 0;
        if (dead !== cn.dead) {
          cn.dead = dead;
          for (const m of [cn.body, cn.dome]) m.material = dead ? charM : cn.paint;
          cn.flag.visible = !dead;
        }
        cn.g.position.set(X(cn.x), cn.y, 0);
        cn.hull.rotation.z = slopeAt(terrain, cn.x);
        const ang = (barrelAngle(i, tk) * Math.PI) / 180;
        cn.recoil = Math.max(0, cn.recoil - dt * 6);
        cn.pivot.rotation.z = dead ? -0.5 : ang;
        cn.barrel.position.x = 4.2 - cn.recoil * 2; cn.muzzle.position.x = 8 - cn.recoil * 2;
        cn.flag.rotation.y = wind >= 0 ? 0 : Math.PI;
        cn.flag.position.x = -3.6 + (wind >= 0 ? 1.5 : -1.5);
        cn.flag.rotation.x = Math.sin(t * (3 + Math.abs(wind) * 0.6) + i) * 0.3;
        setLabel(cn, i, hp);
        cn.label.visible = !anim?.focus;
        const up = !c.between && !busy() && S.phase === 'playing';
        const turn = up && !c.volley && S.turn === c.seats[i] && !dead;
        cn.marker.visible = turn;
        if (turn) cn.marker.position.y = 25 + Math.sin(t * 5) * 1.2;
        const aiming = i === me && canAim() && !dead;
        cn.aimG.visible = aiming;
        if (aiming) {
          const len = 4 + aim.power * 22;
          cn.shaft.scale.set(1, len, 1); cn.shaft.position.x = 10 + len / 2; cn.head.position.x = 11 + len;
          cn.aimG.rotation.z = 0;
          cn.shaft.material.opacity = 0.45 + 0.3 * Math.sin(t * 4) ** 2;
        }
        if (dead && motion()) {
          cn.smoke -= dt;
          if (cn.smoke <= 0) { cn.smoke = 0.25; emit(soft, 1, { x: X(cn.x), y: cn.y + 5, z: 0, dir: Math.PI / 2, spread: 0.4, speed: [4, 8], size: [2, 8], life: [1.5, 2.4], color: 0x3a3a3a, alpha: 0.6, wind: 1 }); }
        }
      });
      // shells in the air, with smoke trails and shadows on the ground
      flying.forEach((f) => { f.m.visible = false; f.sh.visible = false; });
      let used = 0;
      if (anim && frame >= 0) {
        for (const p of anim.paths) {
          const k = Math.floor(frame) - p.at;
          if (k < 0 || k >= p.f.length) continue;
          const u = frame - Math.floor(frame), [x0, y0] = p.f[k], [x1, y1] = p.f[Math.min(p.f.length - 1, k + 1)];
          const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
          if (!flying[used] || flying[used].kind !== p.shell) { if (flying[used]) { scene.remove(flying[used].m, flying[used].sh); } flying[used] = { ...shellMesh(p.shell), kind: p.shell }; }
          const f = flying[used++];
          f.m.visible = true; f.m.position.set(X(x), y, 0);
          f.m.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
          if (p.shell === 'grenade' || p.shell === 'shell') f.m.rotation.x += dt * 8;
          const gy = Math.max(terrain[Math.max(0, Math.min(W - 1, Math.floor(x)))], shownWater);
          f.sh.visible = y < H; f.sh.position.set(X(x), gy + 0.15, 0); f.sh.scale.setScalar(Math.max(0.3, 1.2 - (y - gy) / 80));
          if (motion() && Math.random() < (low ? 0.5 : 0.9)) {
            if (p.shell === 'warp') emit(glow, 1, { x: X(x), y, z: 0, speed: [0, 3], size: [2.2, 0.4], life: [0.4, 0.6], color: 0xb794ff });
            else emit(soft, 1, { x: X(x), y, z: 0, speed: [0, 2], size: [1.4, 4.2], life: [0.6, 1.1], color: p.shell === 'dirt' ? 0x9a7a50 : 0xd8d8d8, alpha: 0.55, wind: 0.6, zj: 0.5 });
            if (p.shell === 'big' || p.shell === 'grenade') emit(glow, 1, { x: X(x), y, z: 0.5, speed: [0, 2], size: [1.6, 0.3], life: [0.2, 0.35], color: 0xffb347 });
          }
        }
      }
      // the aim guide: dots, and where it lands (full guide), with the air strike's five drops
      const showGuide = previewOn && c.guide !== 'none' && me != null && canAim() && !anim && tanks[me]?.[2] > 0;
      guide.visible = showGuide;
      target.visible = false;
      if (showGuide) {
        const gk = `${aim.angle}|${aim.power}|${aim.shell}|${c.wind}|${c.guide}|${tanks[me][0]}|${tanks[me][1]}|${shownTerrain === terrain}|${c.water}`;
        if (gk !== guideKey) {
          guideKey = gk;
          const { pts, ends } = previewPath(c, me, terrain, tanks);
          const a = guideG.attributes.position.array;
          let n = 0;
          pts.forEach(([x, y], k) => { if (k % 2 || n >= 400) return; a[n * 3] = X(x); a[n * 3 + 1] = Math.min(y, H + 40); a[n * 3 + 2] = 0; n++; });
          guideG.setDrawRange(0, n); guideG.attributes.position.needsUpdate = true;
          guide.userData.ends = ends;
        }
        const ends = guide.userData.ends || [];
        if (ends.length) {   // a ring the size of the blast at every place the shell (or its bomblets) goes off
          target.visible = true;
          targetRing.visible = ends.length === 1;
          if (ends.length === 1) { targetRing.position.set(X(ends[0].x), ends[0].y, 1); targetRing.scale.setScalar(ends[0].r * (0.95 + 0.05 * Math.sin(t * 6))); }
          airMarks.forEach((m, k) => {
            const e = ends.length > 1 ? ends[k] : null;
            m.visible = !!e;
            if (e) { m.position.set(X(e.x), e.y, 1); m.scale.setScalar(e.r); }
          });
        }
      }
      // your last shot's dashed trail
      const tr = me != null && !c.between ? c.trails[me] : null;
      const tk2 = tr ? `${tr.length}|${tr[0]}|${tr[tr.length - 1]}` : '';
      if (tk2 !== trailKey) {
        trailKey = tk2;
        trailG.setFromPoints((tr || []).map(([x, y]) => new T.Vector3(X(x), Math.min(y, H + 40), 0)));
        trail.computeLineDistances();
      }
      trail.visible = !!tr && tr.length > 1;
      // the crate
      const cr = c.crate && !anim ? c.crate : null;
      crate.visible = chute.visible = !!cr;
      if (cr) {
        const ck = `${cr[0]}|${cr[2]}`;
        if (ck !== crateKey) { crateKey = ck; crateT = 0; }
        crateT += dt;
        const drop = Math.max(0, 1 - crateT / 1.4), y = cr[1] + 3 + drop * drop * 70 + Math.abs(Math.sin(t * 2.5)) * 0.6 * (1 - drop);
        crate.position.set(X(cr[0]), y, 0); crate.rotation.y = t * 0.8;
        chute.visible = drop > 0; chute.position.set(X(cr[0]), y + 10, 0);
      } else crateKey = '';
      // particles, rings, flash
      stepParticles(soft, dt, wind); stepParticles(glow, dt, wind);
      for (let k = rings.length - 1; k >= 0; k--) {
        const R = rings[k]; R.t += dt;
        const u = R.t / R.life;
        if (u >= 1) { scene.remove(R.m); R.m.material.dispose(); rings.splice(k, 1); continue; }
        R.m.scale.setScalar(R.r * (0.3 + u * 1.3)); R.m.material.opacity = 0.9 * (1 - u);
      }
      flash.intensity = Math.max(0, flash.intensity - dt * 12);
      placeCamera(dt, frame, now);
      GL3.tickShake(camera, dt);
      renderer.render(scene, camera);
    }

    // a blast: fireball, smoke, flying earth, a shock ring, a flash, a shake
    function boom(b, was) {
      const x = X(b.x), y = b.y, r = b.r, m = low ? 0.5 : 1;
      if (b.shell === 'warp') {
        ring(b.x, y + 4, 22, 0xb794ff, 0.7);
        emit(glow, 30 * m, { x, y: y + 3, speed: [10, 40], size: [2.4, 0.4], life: [0.5, 0.9], color: [0xb794ff, 0xd6c2ff], drag: 2 });
        return;
      }
      if (b.shell === 'air') {   // the marker: red smoke the bombers aim for
        emit(soft, 24 * m, { x, y: y + 1, dir: Math.PI / 2, spread: 0.6, speed: [8, 22], size: [2, 9], life: [1.2, 2], color: [0xff4040, 0xff7070], alpha: 0.8, wind: 1, drag: 0.8 });
        return;
      }
      const water = b.kind === 'water', dirt = b.shell === 'dirt';
      const liquid = theme.lava ? [0xffa040, 0xff6020] : [0xffffff, 0xcfefff, 0x9fd8ff];
      if (water) {
        emit(theme.lava ? glow : soft, 46 * m, { x, y: shownWater, dir: Math.PI / 2, spread: 0.9, speed: [20, 60], gravity: 70, size: [2.2, 1], life: [0.7, 1.3], color: liquid, alpha: 0.9 });
        ring(b.x, shownWater + 0.5, r * 0.9, theme.lava ? 0xffa040 : 0xffffff, 0.6);
        GL3.shake(camera, 0.6);
        return;
      }
      const earth = [theme.earth[0], theme.earth[1], theme.cliff].map((s) => new T.Color().setStyle(s).getHex());
      // flying earth (dirt bombs throw up a fountain of it)
      emit(soft, (dirt ? 70 : 40 + r) * m, { x, y: y + 1, dir: Math.PI / 2, spread: dirt ? 1.2 : 2.4, speed: [20, 50 + r * 2], gravity: 90, size: [1.2, 1.6], life: [0.8, 1.5], color: earth, alpha: 1, drag: 0.3, vz: 30 });
      emit(soft, (dirt ? 10 : 14) * m, { x, y: y + 2, dir: Math.PI / 2, spread: 2, speed: [4, 12], size: [r * 0.35, r * 0.9], life: [1.2, 2.2], color: dirt ? 0xa08060 : [0x555555, 0x404040, 0x6a6a6a], alpha: 0.7, wind: 1, drag: 1, vz: 6 });
      if (dirt) { GL3.shake(camera, 0.5); return; }
      // 🔥 the fireball and sparks
      emit(glow, (20 + r) * m, { x, y: y + 2, speed: [4, r * 1.6], size: [r * 0.7, r * 0.2], life: [0.25, 0.5], color: [0xfff3b0, 0xffb347, 0xff6b35], drag: 4, vz: r });
      emit(glow, 24 * m, { x, y: y + 2, speed: [40, 110], gravity: 60, size: [0.9, 0.3], life: [0.4, 0.8], color: [0xffd166, 0xffb347], drag: 1 });
      ring(b.x, y + 1, r * 1.3, 0xffd166);
      flash.position.set(x, y + 8, 14); flash.intensity = 3 + r / 8;
      GL3.shake(camera, Math.min(2.2, 0.5 + r / 18));
      if (b.dmg?.some(([, n]) => n >= 35)) GL3.shake(camera, 2.4);
      if (b.shell === 'drill') emit(soft, 20 * m, { x, y, speed: [6, 18], size: [2, 5], life: [0.8, 1.2], color: 0x9a8a7a, alpha: 0.8 });
    }

    function fired(a) {   // muzzle flash and recoil for whoever fired
      for (const i of a.by) {
        const cn = cannons[i], t = a.tanksBefore[i];
        if (!cn || !t) continue;
        cn.recoil = 1;
        const p = a.paths.find((q) => q.by === i && q.at === 0);
        const [mx, my] = p?.f?.[0] || [t[0], t[1] + 8];
        emit(glow, 14, { x: X(mx), y: my, speed: [6, 30], size: [3, 0.5], life: [0.12, 0.25], color: [0xfff3b0, 0xffb347], drag: 6 });
        emit(soft, 8, { x: X(mx), y: my, speed: [3, 10], size: [2, 6], life: [0.6, 1.1], color: 0xcfcfcf, alpha: 0.6, wind: 1, drag: 1.5 });
      }
    }

    function project(x, y) {
      const v = new T.Vector3(X(x), y, 0).project(camera);
      return [((v.x + 1) / 2) * vw, ((1 - v.y) / 2) * vh];
    }

    function newRound() {
      for (const cn of cannons) if (cn) { cn.x = null; }
      shownWater = C()?.water ?? 8;
      style = null;   // rebuild the map's dressing (new seeds for the deco)
      for (const s of [soft, glow]) s.list.length = 0;
    }

    function dispose() {
      st?.dispose();
      for (const cn of cannons) { cn?.label.material.map?.dispose(); cn?.label.material.dispose(); }
      for (const R of rings) R.m.material.dispose();
      for (const d of disposables) d.dispose?.();
      renderer.dispose();
      canvas.remove();
    }

    setStyle(c0.style);
    resize(stage.clientWidth, stage.clientHeight);
    return { draw, boom, fired, project, resize, newRound, dispose };
  }

  // the top bar: between rounds and in a volley nobody has "the turn"
  const turnText = (s) => {
    const c = s.cannon;
    if (s.phase !== 'playing' || !c) return null;
    if (c.between) return `🏁 Round ${c.round} over`;
    if (c.volley) return myMove(s) ? '⚡ Aim and lock in!' : '⚡ Everyone aims at once';
    return null;
  };

  return { mount, render, unmount, myMove, turnText, flyShell };
})();
