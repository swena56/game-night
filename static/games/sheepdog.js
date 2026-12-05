// Sheepdog Scramble: the server runs the flock and streams positions (~30/s). This module shows the meadow in
// 3D (three.js: fences, trees, woolly sheep, collies, a sky that sinks into dusk) or, without WebGL, top-down on
// a 2D canvas. Both views share one model: sheep glide between updates (matched by id), my own dog is predicted
// so it feels instant, and penned sheep stay in their pen (they hop in, then mill about).
// Controls: drag or hold anywhere (the dog runs there), WASD / arrows; Space, double-tap or 🗣️ to woof; Shift or 💨 to
// dash; hold 🗣️ / Space for a 📣 mega woof; Q or 🎵 to whistle; E or 🎉 to emote; V camera. Settings add hay bales, a
// duck pond or mud & clover (obs / pt), special sheep (kind), teams, meadow events, treats, raids, the cup and more.
UI.sheepdog = (() => {
  let S, ctx, ro = null, raf = 0, gl = null, flat = null;
  let cdRound = null;
  // 🔬 the probe (shell/probe.js, on in Settings, ?probe=1 or the ` key) shows frame and server timing in every game;
  // Sheepdog adds one line to it: how far my dog is from the server's, how hard it is pulled back, and snaps ("jumps")
  const probe = { gaps: [], pulls: [], jumps: 0, shownAt: 0, prevOwn: null };
  const probeOn = () => !!window.Probe?.on;
  let winShow = null;   // 🏆 the end-of-game show: { at, wins: [seat…], text, next, hop }
  const WIN_MS = 4600;  // how long it runs; the app holds the game-over card back about as long (overDelay)
  let bestFor = null, bestText = '';
  let net = null, own = null, target = null, sentAt = 0, keys = new Set(), keyDown = null, keyUp = null;
  let shown = new Map(), dogsShown = [], lastSeq = 0, lastFrame = 0, prevSc = null, tickAt = 0, cdAt = 0, dragging = false, lastTap = 0;
  let hops = [], dustAt = [], barkFx = [], threeOk = null, builtKey = '', tapAt = [0, 0], dirty = false, pausedAt = 0, seatsKey = '', lastPhase = '';
  let onBlur = null, onVis = null;
  const pfx = Fx2D.create({ cap: 160 });
  const KEYS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const $ = (id) => document.getElementById(id);
  const SC = 10;  // field units → 3D world units
  const HOP = 0.5, PEN_SHOW = 16;
  const KSCALE = { 1: 1.3, 3: 0.6, 5: 1.9 };
  // 🍂 seasons (#2493): grass, its speckles and flowers, the land round the meadow, trees
  const SEASON = {
    summer: { grass: '#69b54a', speck: ['#5aa53e55', '#86cc5c44'], flowers: ['#ffffffcc', '#ffd166dd', '#ff8fabcc', '#c4a3ffcc'], land: 0x4f8f35, hill: 0x5c9a3e, leaf: 0x2f7d32, leaf2: 0x3f9a3a, flat: ['#7cc456', '#4f9a3a'] },
    spring: { grass: '#7cc45a', speck: ['#6bb54c55', '#a2dc7a44'], flowers: ['#ffb7c9ee', '#ffffffdd', '#ffd1e0ee', '#fff2a0dd'], land: 0x5fa83f, hill: 0x6fb04a, leaf: 0xf3a6c0, leaf2: 0x5fae45, flat: ['#8fd468', '#5aa843'] },
    autumn: { grass: '#9aa845', speck: ['#b8873a55', '#c7a24a55'], flowers: ['#d9822bdd', '#c4502add', '#e3b04bdd', '#8a5a2acc'], land: 0x7d8a3a, hill: 0x8f8a3e, leaf: 0xc4602a, leaf2: 0xd9a03a, flat: ['#a8b552', '#7f8c38'] },
    winter: { grass: '#e6edf2', speck: ['#c9d6e255', '#ffffff66'], flowers: ['#ffffffee', '#dfe9f2dd', '#cfdceadd', '#ffffffcc'], land: 0xdde6ec, hill: 0xe8eef2, leaf: 0x2f5d3a, leaf2: 0xe6eef4, flat: ['#eef3f6', '#cfdbe4'] },
  };
  const season = () => SEASON[D()?.season] || SEASON.summer;
  // 🐕 coats (#2498): main colour, chest / blaze colour, leg length
  const BREED_COL = { collie: [0x1f1f22, 0xf4f1ea, 1], corgi: [0xd9822b, 0xf7efe2, 0.72], golden: [0xd9a54a, 0xeccb8a, 1], husky: [0x6b7280, 0xf4f1ea, 1.05], aussie: [0x6d7d99, 0xf4f1ea, 1], shiba: [0xc8602a, 0xf3e6cf, 0.92] };
  const BREED_CSS = { collie: ['#2b2b2b', '#f3f0ea'], corgi: ['#d9822b', '#f7efe2'], golden: ['#d9a54a', '#eccb8a'], husky: ['#6b7280', '#f3f0ea'], aussie: ['#6d7d99', '#f3f0ea'], shiba: ['#c8602a', '#f3e6cf'] };   // sheep kinds (server KIND): 1 ram, 2 bellwether, 3 lamb, 4 goat, 5 mega-sheep
  // camera: behind my pen, a wide view of the whole meadow from the long side, or straight down (#2480)
  const CAMS = ['behind', 'wide', 'top'], CAM_LABEL = { behind: '📐 <span class="dg-lbl">Behind</span>', wide: '📐 <span class="dg-lbl">Wide</span>', top: '📐 <span class="dg-lbl">Top</span>' };
  let camMode = (() => { try { const m = localStorage.getItem('sheepdog.cam'); return CAMS.includes(m) ? m : localStorage.getItem('sheepdog.top') === '1' ? 'top' : 'behind'; } catch { return 'behind'; } })();
  // 🕹️ thumb-pad steering (#2479): drag anywhere and the dog runs that way, like a joystick, instead of to the finger
  let padOn = (() => { try { return localStorage.getItem('sheepdog.pad') === '1'; } catch { return false; } })();
  // 🐕 my dog's coat (#2498) and 🎶 the music (#2516) are remembered on this device
  let myBreed = (() => { try { return localStorage.getItem('sheepdog.breed') || 'collie'; } catch { return 'collie'; } })();
  let musicOn = (() => { try { return localStorage.getItem('sheepdog.music') === '1'; } catch { return false; } })();
  let charge = 0, beatAt = 0, beatN = 0, breedSent = '', fxAt = {}, weather = [], fireflies = [], skidAt = [], turnPrev = [], bonePrev = null;
  const BREED_LABEL = { collie: '🐕 Border collie', corgi: '🦊 Corgi', golden: '🌟 Golden retriever', husky: '🐺 Husky', aussie: '🌀 Aussie', shiba: '🍁 Shiba' };
  let pad = null, follow = null, barkHover = false, rushN = 0, rushAt = 0, goldSeen = new Map(), lastBaa = 0, duskRung = false, wasFirst = false, threatUntil = 0, sideHinted = false, goUntil = 0, cdMin = 99, goSaid = false;

  function mount(main, side) {
    probe.jumps = 0; probe.prevOwn = null; probe.gaps.length = 0; probe.pulls.length = 0;
    S = null; net = null; own = null; target = null; shown = new Map(); dogsShown = []; lastSeq = 0; prevSc = null; keys = new Set();
    cdAt = 0; tickAt = 0; lastFrame = 0; dragging = false; lastTap = 0; tapAt = [0, 0]; dirty = false; pausedAt = 0; seatsKey = ''; lastPhase = '';
    pad = null; follow = null; barkHover = false; rushN = 0; rushAt = 0; goldSeen = new Map(); lastBaa = 0; duskRung = false; wasFirst = false; threatUntil = 0; sideHinted = false; goUntil = 0; cdMin = 99; goSaid = false;
    hops = []; dustAt = []; barkFx = []; gl = null; flat = null; builtKey = ''; pfx.clear();
    charge = 0; beatAt = 0; beatN = 0; breedSent = ''; fxAt = {}; weather = []; fireflies = []; skidAt = []; turnPrev = []; bonePrev = null;
    main.innerHTML = `<div class="dg"><div class="dg-top"><span id="dgClock" class="dg-clock">⏱️</span><span id="dgMine" class="dg-mine"></span>
        <button id="dgCtrl" class="btn small dg-ctrl" type="button" aria-pressed="${padOn ? 'true' : 'false'}" title="Switch between direct touch/drag and virtual thumbstick">${padOn ? '🕹️ Stick' : '👆 Direct'}</button>
        <button id="dgCam" class="btn small dg-cam" type="button" hidden title="Camera (V)">${CAM_LABEL[camMode]}</button>
        <button id="dgDash" class="btn small dg-dash" type="button" hidden title="Dash (Shift)">💨 <span class="dg-lbl">Dash</span></button>
        <button id="dgWhistle" class="btn small dg-whistle" type="button" hidden title="Whistle (Q): calm sheep come to you">🎵</button>
        <button id="dgBark" class="primary dg-bark" type="button" title="Woof (Space) — hold for a 📣 mega woof">🗣️ Woof!</button></div>
      <div class="dg-stage" id="dgStage"><canvas id="dgFx" class="dg-fx"></canvas><div class="dg-banner" id="dgBanner" hidden></div><div class="dg-win" id="dgWin" hidden></div><div class="dg-title" id="dgTitle" hidden></div>
        <div class="dg-chips"><span id="dgEvt" class="dg-evt" hidden></span><span id="dgPw" class="dg-pw" hidden></span><span id="dgRush" class="dg-rush" hidden></span><span id="dgGold" class="dg-gold" hidden title="A golden sheep is out: worth 3">✨ Gold!</span></div>
        <div class="dg-threat" id="dgThreat" hidden></div><div class="dg-stick" id="dgStick" hidden><i></i></div>

        <div id="dgStand" class="dg-stand" hidden></div><span id="dgBest" class="dg-best" hidden></span></div></div>`;
    side.innerHTML = `<div class="panel"><div id="dgSeats"></div><div id="dgStats" class="dg-stats" hidden></div>
      <p class="hint left" id="dgHint"></p>
      <label class="dg-pad" id="dgPadRow"><input type="checkbox" id="dgPad" ${padOn ? 'checked' : ''}> 🕹️ Thumb-pad steering: drag anywhere and your dog runs that way</label>
      <p class="hint left" id="dgWatch" hidden>👁️ Tap a player to watch from their pen.</p>
      <div class="dg-opts" id="dgOpts"><label>🐕 Coat <select id="dgBreed">${Object.entries(BREED_LABEL).map(([k, v]) => `<option value="${k}"${k === myBreed ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <label class="dg-pad"><input type="checkbox" id="dgMusic" ${musicOn ? 'checked' : ''}> 🎶 Music (speeds up at dusk)</label></div></div>`;
    syncPadUi();
    const stage = $('dgStage');
    stage.style.touchAction = 'none';
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest?.('button')) return;
      barkHover = false;
      stage.setPointerCapture?.(e.pointerId); dragging = true;
      const now = performance.now();
      // a double-tap woofs only when both taps land close together (quick taps across the field just steer)
      if (now - lastTap < 280 && Math.hypot(e.clientX - tapAt[0], e.clientY - tapAt[1]) < 36) bark();
      lastTap = now; tapAt = [e.clientX, e.clientY];
      if (padOn) startPad(e); else point(e, true);
    });
    // a mouse steers only with a button held, like a finger (moving up to the buttons doesn't drag the dog along)
    stage.addEventListener('pointermove', (e) => { if (!(dragging || e.buttons)) return; if (pad) movePad(e); else if (!padOn) point(e); });
    stage.addEventListener('pointerup', (e) => { if (pad) { if (e.pointerId === pad.id) { endPad(); dragging = false; } } else if (dragging) { point(e, true); dragging = false; } });
    stage.addEventListener('pointercancel', (e) => { if (!pad || e.pointerId === pad.id) { endPad(); dragging = false; } });
    $('dgPad').addEventListener('change', (e) => setPadOn(e.target.checked));
    $('dgCtrl').addEventListener('click', () => setPadOn(!padOn, true));
    // hovering or focusing 🗣️ shows how far a woof reaches round your dog
    for (const [ev, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) $('dgBark').addEventListener(ev, () => { barkHover = on; });
    // a tap woofs; held 0.6 s it charges a 📣 mega woof (#2499): it goes off on release
    let barkDown = 0;
    $('dgBark').addEventListener('pointerdown', (e) => { e.preventDefault(); barkDown = performance.now(); startCharge(); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('dgBark').addEventListener(ev, () => { if (charge) releaseCharge(ev === 'pointerup'); });
    $('dgBark').addEventListener('click', () => { if (performance.now() - barkDown > 600 && !charge) bark(); });  // Enter / Space on the focused button
    $('dgWhistle').addEventListener('click', whistle);

    $('dgBreed').addEventListener('change', (e) => { myBreed = e.target.value; try { localStorage.setItem('sheepdog.breed', myBreed); } catch {} sendBreed(); });
    $('dgMusic').addEventListener('change', (e) => { musicOn = e.target.checked; try { localStorage.setItem('sheepdog.music', musicOn ? '1' : '0'); } catch {} });
    let dashDown = 0;
    $('dgDash').addEventListener('pointerdown', (e) => { e.preventDefault(); dashDown = performance.now(); dash(); });
    $('dgDash').addEventListener('click', () => { if (performance.now() - dashDown > 600) dash(); });
    onBlur = () => { keys.clear(); dragging = false; endPad(); charge = 0; };
    onVis = () => { if (document.hidden) onBlur(); };
    addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVis);
    $('dgCam').addEventListener('click', toggleCam);
    keyDown = (e) => {
      if (e.target?.closest?.('input,textarea')) return;
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) startCharge(); return; }
      if (e.code === 'KeyQ' && !e.repeat) { whistle(); return; }
      if (e.code === 'KeyE' && !e.repeat) { emote(); return; }
      if (e.code === 'KeyV' && !e.repeat && gl) { e.preventDefault(); toggleCam(); return; }
      if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) { dash(); return; }
      if (KEYS[e.code]) { keys.add(e.code); e.preventDefault(); }
    };
    keyUp = (e) => { keys.delete(e.code); if (e.code === 'Space' && charge) releaseCharge(true); };
    addEventListener('keydown', keyDown);
    addEventListener('keyup', keyUp);
    ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    if ($('arena')) { ro?.observe($('arena')); ro?.observe($('arena').parentElement); }
    const ready = window.GL3 ? GL3.load() : Promise.reject(new Error('no GL3'));
    ready.then(() => { threeOk = true; build(); }, () => { threeOk = false; build(); });
    cancelAnimationFrame(raf);   // (a mount without an unmount first must not leave a second loop running)
    raf = requestAnimationFrame(loop);
  }

  // (re)build the view once three.js has loaded (or failed) and the first state is in; a rematch with other
  // players (other pens) builds it again
  function build() {
    const stage = $('dgStage'), d = D();
    if (!stage?.isConnected || !d || threeOk === null) return;
    const key = `${d.seats.join()}|${d.me}|${JSON.stringify(d.pens)}|${d.meadow}|${d.season}`;   // (the cup moves pens and meadows)
    if (key === builtKey && (gl || flat)) return;
    builtKey = key;
    gl?.dispose(); gl = null; flat?.dispose(); flat = null;
    own = null; target = null; shown = new Map(); dogsShown = []; hops = []; pfx.clear();
    if (threeOk) gl = make3d(stage);
    if (!gl) flat = make2d(stage);
    after3d();
  }

  function after3d() {
    if ($('dgCam')) $('dgCam').hidden = !gl;
    if (gl && flat) { flat.dispose(); flat = null; }
    resize();
  }
  function lost(stage) {
    if (!stage.isConnected) return;
    gl?.dispose(); gl = make3d(stage);
    if (!gl) { flat ||= make2d(stage); }
    after3d();
  }

  function unmount() {
    cancelAnimationFrame(raf); ro?.disconnect(); window.Probe?.line('sheepdog', null);
    removeEventListener('keydown', keyDown); removeEventListener('keyup', keyUp);
    removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis);
    gl?.dispose(); gl = null; flat?.dispose(); flat = null;
  }

  function toggleCam() {
    camMode = CAMS[(CAMS.indexOf(camMode) + 1) % CAMS.length];
    try { localStorage.setItem('sheepdog.cam', camMode); } catch {}
    const b = $('dgCam'); if (b) { b.innerHTML = CAM_LABEL[camMode]; b.title = `Camera: ${camMode} (V)`; }
    if (gl) resize();
  }

  function syncPadUi() {
    const b = $('dgCtrl');
    if (b) { b.innerHTML = padOn ? '🕹️ <span class="dg-lbl">Stick</span>' : '👆 <span class="dg-lbl">Direct</span>'; b.setAttribute('aria-pressed', padOn ? 'true' : 'false'); }
    const cb = $('dgPad');
    if (cb) cb.checked = padOn;
    const h = $('dgHint');
    if (h) h.innerHTML = padOn
      ? 'Drag anywhere to steer with the <b>virtual thumbstick</b>. Get <b>behind</b> the sheep and push them into your pen. Double-tap, Space or 🗣️ to woof (hold it for a 📣 mega woof). Shift or 💨 dashes, Q or 🎵 whistles (when on). WASD / arrows work too.'
      : 'Hold or drag where your dog should run. Get <b>behind</b> the sheep and push them into your pen. Double-tap, Space or 🗣️ to woof (hold it for a 📣 mega woof). Shift or 💨 dashes, Q or 🎵 whistles (when on). WASD / arrows work too. In the countdown your dog can warm up by its gate.';
  }
  function setPadOn(on, toast) {
    padOn = !!on;
    try { localStorage.setItem('sheepdog.pad', padOn ? '1' : '0'); } catch {}
    endPad(); dragging = false;
    syncPadUi();
    if (toast) ctx?.toast?.(padOn ? '🕹️ Virtual thumbstick on' : '👆 Direct touch / drag on');
  }

  // 🕹️ thumb-pad (#2479): floating stick that follows your thumb beyond reach so reversing direction is instant
  const PAD_REACH = 44;
  function startPad(e) {
    if (!playing() || pad) return;
    const r = $('dgStage').getBoundingClientRect();
    pad = { id: e.pointerId, x: e.clientX, y: e.clientY, vx: 0, vy: 0 };
    const st = $('dgStick'); st.hidden = false; st.classList.remove('active');
    st.style.left = `${e.clientX - r.left}px`; st.style.top = `${e.clientY - r.top}px`;
    st.firstElementChild.style.transform = '';
    e.preventDefault?.();
  }
  function movePad(e) {
    if (!pad || e.pointerId !== pad.id) return;
    const r = $('dgStage').getBoundingClientRect();
    let dx = e.clientX - pad.x, dy = e.clientY - pad.y, len = Math.hypot(dx, dy);
    if (len > PAD_REACH) {
      pad.x += (dx / len) * (len - PAD_REACH);
      pad.y += (dy / len) * (len - PAD_REACH);
      dx = e.clientX - pad.x; dy = e.clientY - pad.y; len = Math.hypot(dx, dy);
    }
    const k = Math.min(1, len / PAD_REACH), active = len > 6;
    pad.vx = active ? (dx / len) * k : 0; pad.vy = active ? (dy / len) * k : 0;
    const st = $('dgStick');
    st.classList.toggle('active', active);
    st.style.left = `${pad.x - r.left}px`; st.style.top = `${pad.y - r.top}px`;
    st.firstElementChild.style.transform = `translate(${pad.vx * 30}px, ${pad.vy * 30}px)`;
    e.preventDefault?.();
  }
  function endPad() {
    if (!pad) return;
    pad = null;
    const st = $('dgStick'); if (st) { st.hidden = true; st.classList.remove('active'); }
    if (own && playing()) setTarget(own[0], own[1], true);  // let go: the dog stops
  }

  // ---------- shared helpers
  const D = () => S?.sheepdog;
  const playing = () => S?.phase === 'playing' && D()?.me != null && (net ? net.between == null : D()?.between == null);
  const colorOf = (i) => ctx.player(D().seats[i])?.color ?? '#888';
  const nameOf = (i) => (i === D().me ? 'You' : ctx.player(D().seats[i])?.name ?? '?');
  const calm = () => document.body.classList.contains('calm');
  // every player colour has its own shape (the shell's SHAPES), so pens and dogs never rest on colour alone (#2482)
  const emblem = (i) => { const c = String(colorOf(i) || '').toLowerCase(); return (typeof SHAPES !== 'undefined' && SHAPES[c]) || ''; };
  const low = () => (window.gfxLevel?.() === 'low');

  // where the n-th penned sheep stands inside pen k (a scatter over the half-disc), with a little idle drift
  function penSpot(k, j, t) {
    const d = D(), [px, py, nx, ny] = d.pens[k];
    const a = (((j * 0.618034) % 1) - 0.5) * Math.PI * 0.78, rr = d.pen * (0.3 + 0.5 * ((j * 0.377) % 1));
    const ca = Math.cos(a), sa = Math.sin(a);
    const dx = nx * ca - ny * sa, dy = ny * ca + nx * sa;
    const w = calm() ? 0 : Math.sin(t * 0.7 + j * 1.9) * d.pen * 0.05;
    return [px + dx * rr - ny * w, py + dy * rr + nx * w, Math.atan2(Math.cos(t * 0.4 + j) * 0.5 - dy, 0.3 + dx)];
  }

  function point(e, now) {
    const d = D();
    if (!d || !playing()) return;
    const yOff = e.pointerType === 'touch' ? 30 : 0;  // the dog runs just above the thumb
    const f = gl ? gl.pick(e.clientX, e.clientY - yOff) : flat?.pick(e.clientX, e.clientY - yOff);
    if (f) setTarget(f[0], f[1], now);
    e.preventDefault?.();
  }
  // targets go out at most every 33 ms; a skipped one is sent by loop() (sendTarget), and a tap or release at once
  function setTarget(x, y, force) {
    const d = D();
    target = [Math.min(d.W - d.dr, Math.max(d.dr, x)), Math.min(d.H - d.dr, Math.max(d.dr, y))];
    dirty = true;
    sendTarget(force);
  }
  function sendTarget(force) {
    const now = performance.now();
    if (!dirty || !target || (!force && now - sentAt <= 33)) return;
    sentAt = now; dirty = false;
    ctx.input({ x: +target[0].toFixed(4), y: +target[1].toFixed(4) });
  }
  function bark(mega = false) {
    const d = D();
    if (!d || !playing() || !d.barkOn) return;
    const bk = net ? net.bk : d.bk, at = net ? net.at : performance.now();
    if ((bk?.[d.me] ?? 0) - ((pausedAt || performance.now()) - at) / 1000 > 0.05) { ctx.toast('🗣️ Catching breath…'); return; }
    ctx.input(mega ? { bark: 1, mega: 1 } : { bark: 1 });
  }

  // 💨 a burst of speed (#2463)
  function dash() {
    const d = D();
    if (!d || !playing() || !d.dashOn) return;
    const ds = net ? net.ds : d.ds, at = net ? net.at : performance.now();
    if ((ds?.[d.me] ?? 0) - ((pausedAt || performance.now()) - at) / 1000 > 0.05) return;
    ctx.input({ dash: 1 });
  }
  // 📣 hold to charge: under 0.6 s it's an ordinary woof, longer a mega woof (wider, stronger, longer rest)
  function startCharge() {
    const d = D();
    if (!d || !d.barkOn || d.me == null || S.phase !== 'playing') return;
    charge = performance.now();
  }
  function releaseCharge(fire) {
    const held = performance.now() - charge;
    charge = 0;
    if (fire) bark(held >= 600);
  }
  function whistle() {
    const d = D();
    if (!d || !playing() || !d.whistleOn) return;
    const wh = net ? net.wh : d.wh, at = net ? net.at : performance.now();
    if ((wh?.[d.me] ?? 0) - ((pausedAt || performance.now()) - at) / 1000 > 0.05) return;
    ctx.input({ whistle: 1 });
  }
  // 🎉 a play-bow: sent in the countdown (everyone sees it); after the game my own dog bows on my screen
  function emote() {
    const d = D();
    if (!d || d.me == null) return;
    if (S.phase === 'playing') ctx.input({ emote: 'bow' });
    else { (gl || flat)?.hopDog?.(d.me, true); hearts(d.me); }
  }
  // how big to draw signs, emoji and particles: the meadow's width on screen (the canvas itself fills the window, so a
  // landscape canvas is much wider than the meadow)
  function unitOf(view) {
    if (view?.unit) return view.unit();
    const c = view?.canvas, cw = c?.clientWidth || 300, ch = c?.clientHeight || 300;
    return Math.min(cw, ch * 0.8);
  }
  function hearts(i) {
    const view = gl || flat, p = dogsShown[i];
    if (!view || !p) return;
    const [sx, sy] = view.toScreen(p.x, p.y, 1), w = unitOf(view);
    for (let k = 0; k < 5; k++) pfx.text(sx + (k - 2) * w * 0.03, sy - w * 0.02 - Math.abs(k - 2) * w * 0.01, k % 2 ? '⭐' : '❤️', { size: Math.max(12, w * 0.035), ms: 900 });
  }
  function sendBreed() {
    const d = D();
    if (!d || d.me == null || S.phase !== 'playing' || breedSent === myBreed) return;
    breedSent = myBreed;
    ctx.input({ breed: myBreed });
  }

  // teams (#2465): seat i plays for team D().team[i] (0 = A, 1 = B); null when it's everyone for themselves
  const teamOf = (i) => D()?.team?.[i] ?? null;
  const mate = (i) => D()?.me != null && i !== D().me && teamOf(i) != null && teamOf(i) === teamOf(D().me);

  function stageSize() {
    const stage = $('dgStage'), d = D();
    if (!stage || !d) return null;
    const land = document.body.classList.contains('land'), vh = window.visualViewport?.height || innerHeight;
    const top = stage.getBoundingClientRect().top + (window.scrollY || 0);   // (from the page's top, so a scroll doesn't change it)
    // the meadow fills the window: all the width, and the height from the stage's top to the bottom of the screen
    const avail = Math.max(220, vh - Math.max(0, top) - (land ? 8 : 10));
    const w = Math.max(140, stage.clientWidth || 320);
    return { w, h: gl ? avail : Math.min(avail, w * d.H / d.W), avail };
  }
  function resize() {
    const sz = stageSize();
    if (!sz) return;
    if (gl) {
      gl.resize(sz.w, sz.h);
    } else if (flat) flat.resize(sz);
    const fx = $('dgFx');
    if (fx) { const c = gl ? gl.canvas : flat?.canvas; if (c) Fx2D.fit(fx, parseFloat(c.style.width) || sz.w, parseFloat(c.style.height) || sz.h); }
  }

  // ---------- 3D
  function make3d(stage) {
    const T = window.THREE, d = D();
    if (!T || !d) return null;
    const renderer = GL3.renderer({}, { onLost: () => lost(stage) });
    if (!renderer) return null;
    renderer.domElement.className = 'dg-gl';
    stage.prepend(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(40, 1, 0.5, 900);
    const fieldW = d.W * SC, fieldH = d.H * SC;
    const st = GL3.stage(renderer, scene, {
      exposure: 1.05, hemi: [0xd6ecff, 0x4a6b2a, 0.85], key: { color: 0xfff1d6, i: 1.0, pos: [-9, 22, 12], area: 11, near: 2, far: 70, map: 1024 },
      env: false, sky: { top: 0x3f86d9, horizon: 0xbfe4ff, bottom: 0x8fc66b, band: 0.12 }, fog: [0x9fd0e8, 40, 160],
    });
    const dusk = GL3.sky(T, { top: 0x0b1030, horizon: 0xff8a4c, bottom: 0x2a3a2a, band: 0.1, stars: low() ? 0 : 260 });
    dusk.traverse((m) => { if (m.material) { m.material.transparent = true; m.material.opacity = 0; } });
    scene.add(dusk);
    const hemiDay = new T.Color(0xd6ecff), hemiNight = new T.Color(0x5a6cc0), groundDay = new T.Color(0x4a6b2a), groundNight = new T.Color(0x1a2030);
    const keyDay = new T.Color(0xfff1d6), keyEve = new T.Color(0xff9a5a), keyNight = new T.Color(0x8fa6ff);
    const fogDay = new T.Color(0x9fd0e8), fogEve = new T.Color(0xe09a70), fogNight = new T.Color(0x1d2440);
    const disposables = [];
    const mat = (o) => { const m = new T.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o }); disposables.push(m); return m; };
    const geo = (g) => { disposables.push(g); return g; };
    const shadowy = (m, cast = true, recv = false) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
    const wx = (x) => (x - d.W / 2) * SC, wz = (y) => (y - d.H / 2) * SC;

    // the meadow: a painted grass texture over the field (mown stripes, tufts, flowers, dusty pens), rolling land round it
    const tex = (() => {
      const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * d.H / d.W);
      const t = c.getContext('2d'); if (!t) return null;
      const u = c.width / d.W;
      const SE = season();
      t.fillStyle = SE.grass; t.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 10; i++) { t.fillStyle = i % 2 ? '#ffffff0d' : '#0000000b'; t.fillRect(0, (c.height / 10) * i, c.width, c.height / 10); }
      let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 1600; i++) { t.fillStyle = rnd() < 0.5 ? SE.speck[0] : SE.speck[1]; t.fillRect(rnd() * c.width, rnd() * c.height, 2, 3); }
      for (let i = 0; i < 90; i++) { t.fillStyle = SE.flowers[i % 4]; t.beginPath(); t.arc(rnd() * c.width, rnd() * c.height, 2.2, 0, 7); t.fill(); }
      d.pens.forEach(([px, py, nx, ny], i) => {
        const r = d.pen * u, ang = Math.atan2(ny, nx);
        t.save(); t.beginPath(); t.arc(px * u, py * u, r, ang - Math.PI / 2, ang + Math.PI / 2); t.closePath(); t.clip();
        t.fillStyle = '#cfa968'; t.fillRect(px * u - r, py * u - r, r * 2, r * 2);
        t.fillStyle = colorOf(i) + '44'; t.fillRect(px * u - r, py * u - r, r * 2, r * 2);
        for (let k = 0; k < 40; k++) { t.fillStyle = rnd() < 0.5 ? '#b8894a88' : '#e8c88a88'; t.fillRect(px * u + (rnd() - 0.5) * r * 2, py * u + (rnd() - 0.5) * r * 2, 3, 2); }
        if (emblem(i)) { t.font = `900 ${Math.round(r * 0.55)}px system-ui, sans-serif`; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = '#ffffff66'; t.fillText(emblem(i), px * u + nx * r * 0.5, py * u + ny * r * 0.5); }
        t.restore();
      });
      const tx = new T.CanvasTexture(c); tx.anisotropy = 4; disposables.push(tx); return tx;
    })();
    const field = shadowy(new T.Mesh(geo(new T.PlaneGeometry(fieldW, fieldH)), mat({ map: tex, color: 0xffffff, roughness: 1 })), false, true);
    field.rotation.x = -Math.PI / 2; scene.add(field);
    const land = new T.Mesh(geo(new T.CircleGeometry(200, 48)), mat({ color: season().land, roughness: 1 }));
    land.rotation.x = -Math.PI / 2; land.position.y = -0.02; land.receiveShadow = true; scene.add(land);
    // far hills
    const hillM = mat({ color: season().hill, roughness: 1, flatShading: true });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, r = 70 + (i % 3) * 18;
      const h = new T.Mesh(geo(new T.SphereGeometry(18 + (i % 4) * 6, 12, 8)), hillM);
      h.scale.y = 0.35; h.position.set(Math.cos(a) * r, -2, Math.sin(a) * r); scene.add(h);
    }
    // trees and bushes outside the fence
    const trunkM = mat({ color: 0x6b4423 }), leafM = mat({ color: season().leaf, flatShading: true }), leaf2M = mat({ color: season().leaf2, flatShading: true }), bushM = mat({ color: 0x3c8f37, flatShading: true });
    const trunkG = geo(new T.CylinderGeometry(0.18, 0.25, 1.4, 6)), coneG = geo(new T.ConeGeometry(1.1, 2.6, 7)), ballG = geo(new T.IcosahedronGeometry(1, 0));
    let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const nTrees = low() ? 14 : 30;
    // no trees between the camera and the meadow: the camera sits behind my pen (or the bottom fence on an upright phone)
    const camSides = [[0, 1]];
    if (d.me != null) camSides.push([-d.pens[d.me][2], -d.pens[d.me][3]]);
    const inView = (x, z) => camSides.some(([cx, cz]) => x * cx + z * cz > (cx ? fieldW : fieldH) / 2 - 1 && Math.abs(x * cz - z * cx) < (cx ? fieldH : fieldW) / 2 + 9);
    for (let i = 0; i < nTrees; i++) {
      let x, z, tries = 0;
      do { x = (rnd() - 0.5) * 60; z = (rnd() - 0.5) * 60; } while (((Math.abs(x) < fieldW / 2 + 2 && Math.abs(z) < fieldH / 2 + 2) || inView(x, z)) && ++tries < 50);
      if (tries >= 50) continue;
      const g = new T.Group(), s = 0.8 + rnd() * 0.9;
      g.add(shadowy(new T.Mesh(trunkG, trunkM))); g.children[0].position.y = 0.7;
      if (rnd() < 0.55) { const c = shadowy(new T.Mesh(coneG, leafM)); c.position.y = 2.6; g.add(c); }
      else { for (const [ox, oy, oz, rr] of [[0, 2.3, 0, 1.2], [0.6, 2.0, 0.3, 0.8], [-0.5, 2.1, -0.3, 0.85]]) { const b = shadowy(new T.Mesh(ballG, leaf2M)); b.position.set(ox, oy, oz); b.scale.setScalar(rr); g.add(b); } }
      g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rnd() * 6; scene.add(g);
    }
    for (let i = 0; i < (low() ? 6 : 14); i++) {
      const side = i % 4, along = rnd() - 0.5;
      const x = side < 2 ? along * fieldW : (side === 2 ? -1 : 1) * (fieldW / 2 + 1.1), z = side < 2 ? (side ? -1 : 1) * (fieldH / 2 + 1.1) : along * fieldH;
      if (inView(x * 3, z * 3)) continue;  // (bushes hug the fence: the camera-side ones would hide my pen)
      const b = shadowy(new T.Mesh(ballG, bushM)); b.position.set(x, 0.18, z); b.scale.set(0.45, 0.32, 0.45); scene.add(b);
    }
    // the fence: posts and two rails round the meadow
    const woodM = mat({ color: 0x8a5a32, roughness: 0.9 }), postG = geo(new T.BoxGeometry(0.16, 0.9, 0.16)), railG = geo(new T.BoxGeometry(1, 0.08, 0.06));
    const fence = new T.Group(); scene.add(fence);
    const rail = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(z2 - z1, x2 - x1);
      for (const h of [0.35, 0.7]) { const r = shadowy(new T.Mesh(railG, woodM)); r.scale.x = len; r.position.set((x1 + x2) / 2, h, (z1 + z2) / 2); r.rotation.y = -a; fence.add(r); }
    };
    const post = (x, z, m = woodM) => { const p = shadowy(new T.Mesh(postG, m)); p.position.set(x, 0.45, z); fence.add(p); return p; };
    const hw = fieldW / 2, hh = fieldH / 2;
    for (const [x1, z1, x2, z2] of [[-hw, -hh, hw, -hh], [hw, -hh, hw, hh], [hw, hh, -hw, hh], [-hw, hh, -hw, -hh]]) {
      const n = Math.round(Math.hypot(x2 - x1, z2 - z1) / 1.3);
      for (let k = 0; k < n; k++) post(x1 + (x2 - x1) * (k / n), z1 + (z2 - z1) * (k / n));
      rail(x1, z1, x2, z2);
    }
    // pens: a curved fence with a gate gap facing the meadow, a flag in the owner's colour, a lantern for dusk
    const lanterns = [], glows = [];
    const penMark = new T.Mesh(geo(new T.RingGeometry(d.pen * SC * 0.98, d.pen * SC * 1.12, 40, 1, 0, Math.PI)), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
    disposables.push(penMark.material);
    penMark.rotation.x = -Math.PI / 2; penMark.position.y = 0.03; scene.add(penMark);
    const penParts = d.pens.map(() => ({ posts: [], pole: null, k: 0 }));   // shaken when a sheep hops in (#2502)
    d.pens.forEach(([px, py, nx, ny], i) => {
      const cx = wx(px), cz = wz(py), r = d.pen * SC, ang = Math.atan2(ny, nx), col = new T.Color(colorOf(i));
      const capM = mat({ color: col, roughness: 0.6 });
      for (const [a0, a1] of [[-0.5, -0.27], [0.27, 0.5]]) {
        const steps = 3;
        let prev = null;
        for (let k = 0; k <= steps; k++) {
          const a = ang + (a0 + (a1 - a0) * (k / steps)) * Math.PI, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
          const p = post(x, z); const cap = new T.Mesh(geo(new T.BoxGeometry(0.2, 0.08, 0.2)), capM); cap.position.y = 0.48; p.add(cap);
          if (prev) rail(prev[0], prev[1], x, z);
          prev = [x, z];
        }
      }
      // gate posts: taller, with a lantern on one
      const ga = 0.27 * Math.PI;
      for (const s of [-1, 1]) {
        const a = ang + s * ga, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        const p = post(x, z); p.scale.y = 1.5; p.position.y = 0.68; penParts[i].posts.push(p);
        if (s > 0) {
          const lm = new T.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffb347, emissiveIntensity: 0 }); disposables.push(lm);
          const l = new T.Mesh(geo(new T.SphereGeometry(0.13, 10, 8)), lm); l.position.set(x, 1.5, z); scene.add(l); lanterns.push(lm);
          glows.push([x, z]);
        }
      }
      // flag: a pole on the outer fence behind the pen and a banner with the owner's name
      const pole = shadowy(new T.Mesh(geo(new T.CylinderGeometry(0.04, 0.05, 2.6, 6)), mat({ color: 0xdddddd, metalness: 0.3, roughness: 0.4 })));
      pole.position.set(cx - nx * 0.25, 1.3, cz - ny * 0.25); scene.add(pole);
      const fc = document.createElement('canvas'); fc.width = 256; fc.height = 96;
      const fg = fc.getContext('2d');
      if (fg) {
        fg.fillStyle = colorOf(i); fg.fillRect(0, 0, 256, 96);
        fg.fillStyle = '#0003'; fg.fillRect(0, 80, 256, 16);
        fg.font = '900 44px system-ui, sans-serif'; fg.textAlign = 'center'; fg.textBaseline = 'middle';
        fg.lineWidth = 6; fg.strokeStyle = '#0007'; const nm = `${teamOf(i) != null ? 'AB'[teamOf(i)] + ' ' : ''}${emblem(i) ? emblem(i) + ' ' : ''}${nameOf(i).slice(0, 9)}`;
        const fw = fg.measureText(nm).width; if (fw > 236) fg.font = `900 ${Math.floor(44 * 236 / fw)}px system-ui, sans-serif`;
        fg.strokeText(nm, 128, 44); fg.fillStyle = '#fff'; fg.fillText(nm, 128, 44);
      }
      const ft = new T.CanvasTexture(fc); disposables.push(ft);
      const flag = new T.Mesh(geo(new T.PlaneGeometry(1.3, 0.5, 8, 1)), mat({ map: ft, side: T.DoubleSide, roughness: 0.9 }));
      flag.position.set(0.66, 0.95, 0); flag.userData.base = flag.geometry.attributes.position.array.slice();
      pole.add(flag);
      pole.userData.flag = flag;
      pole.userData.seat = i; penParts[i].pole = pole;
      lanterns.flags = (lanterns.flags || []).concat(pole);
    });

    // the meadow layout (#2464): round hay bales, or a duck pond with reeds, a lily pad and a duck
    const duck = new T.Group();
    for (const [ox, oy, orad, kind] of d.obs || []) {
      const x = wx(ox), z = wz(oy), r = orad * SC;
      if (kind === 'pond') {
        const shore = new T.Mesh(geo(new T.CircleGeometry(r * 1.12, 40)), mat({ color: 0xcdb27a, roughness: 1 })); shore.rotation.x = -Math.PI / 2; shore.position.set(x, 0.015, z); shore.receiveShadow = true; scene.add(shore);
        const water = new T.Mesh(geo(new T.CircleGeometry(r, 40)), mat({ color: 0x3f8fc4, roughness: 0.15, metalness: 0.1, emissive: 0x0d2a40, emissiveIntensity: 0.3 })); water.rotation.x = -Math.PI / 2; water.position.set(x, 0.03, z); scene.add(water);
        const reedM = mat({ color: 0x5f8a2e }), reedG = geo(new T.CylinderGeometry(0.015, 0.025, 0.7, 4)), tipM = mat({ color: 0x6b4423 }), tipG = geo(new T.CylinderGeometry(0.04, 0.04, 0.16, 6));
        for (let k = 0; k < 14; k++) {
          const a = k * 2.4 + 0.3, rr = r * (0.97 + (k % 3) * 0.04), h = 0.5 + (k % 4) * 0.12;
          const rd = new T.Mesh(reedG, reedM); rd.scale.y = h / 0.7; rd.position.set(x + Math.cos(a) * rr, h / 2, z + Math.sin(a) * rr); rd.rotation.z = (k % 2 ? 1 : -1) * 0.12; scene.add(rd);
          if (k % 2) { const tp = new T.Mesh(tipG, tipM); tp.position.set(rd.position.x, h, rd.position.z); scene.add(tp); }
        }
        const pad = new T.Mesh(geo(new T.CircleGeometry(0.3, 16, 0.3, Math.PI * 1.8)), mat({ color: 0x4f9a3a })); pad.rotation.x = -Math.PI / 2; pad.position.set(x - r * 0.4, 0.04, z + r * 0.3); scene.add(pad);
        const yel = mat({ color: 0xffd23a, roughness: 0.6 }), beakM = mat({ color: 0xff8a1f });
        const body = shadowy(new T.Mesh(geo(new T.SphereGeometry(0.2, 12, 8)), yel)); body.scale.set(1.3, 0.8, 1); duck.add(body);
        const hd = new T.Mesh(geo(new T.SphereGeometry(0.12, 10, 8)), yel); hd.position.set(0.2, 0.2, 0); duck.add(hd);
        const bk = new T.Mesh(geo(new T.ConeGeometry(0.05, 0.14, 6)), beakM); bk.rotation.z = -Math.PI / 2; bk.position.set(0.36, 0.18, 0); duck.add(bk);
        duck.userData = { x, z, r: r * 0.55 }; duck.position.set(x, 0.1, z); scene.add(duck);
      } else {
        const hayM = mat({ color: 0xd8b04c, roughness: 1 }), endM = mat({ color: 0xc49a3a, roughness: 1 });
        const bale = shadowy(new T.Mesh(geo(new T.CylinderGeometry(r, r, 0.9, 20)), [hayM, endM, endM]), true, true); bale.position.set(x, 0.45, z); scene.add(bale);
        const band = new T.Mesh(geo(new T.TorusGeometry(r * 1.005, 0.025, 4, 24)), mat({ color: 0x9a7a2a })); band.rotation.x = Math.PI / 2;
        for (const h of [0.25, 0.65]) { const b2 = band.clone(); b2.position.set(x, h, z); scene.add(b2); }
      }
    }

    // sheep: instanced woolly bodies, dark heads and legs (moving sheep, golden ones, and the ones milling in pens)
    const MAXS = 200;
    const woolG = geo((() => {
      const g = new T.IcosahedronGeometry(0.24, 1), pa = g.attributes.position;
      for (let k = 0; k < pa.count; k++) { const s = 1 + Math.sin(pa.getX(k) * 41 + pa.getY(k) * 29 + pa.getZ(k) * 17) * 0.09; pa.setXYZ(k, pa.getX(k) * s * 1.25, pa.getY(k) * s * 0.9, pa.getZ(k) * s); }
      g.computeVertexNormals(); return g;
    })());
    const headG = geo(new T.SphereGeometry(0.11, 10, 8)), legG = geo(new T.CylinderGeometry(0.035, 0.03, 0.22, 5)), earG = geo(new T.SphereGeometry(0.05, 6, 4));
    const woolM = mat({ color: 0xffffff, roughness: 1, flatShading: true }), darkM = mat({ color: 0x2d2622, roughness: 0.9 });
    const wool = new T.InstancedMesh(woolG, woolM, MAXS), heads = new T.InstancedMesh(headG, darkM, MAXS), legs = new T.InstancedMesh(legG, darkM, MAXS * 4), ears = new T.InstancedMesh(earG, darkM, MAXS * 2);
    for (const m of [wool, heads, legs, ears]) { m.castShadow = true; m.instanceMatrix.setUsage?.(T.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); }
    const white = new T.Color(0xf6f2e8), gold = new T.Color(0xffcf3a), penTint = new T.Color(0xece6d8);
    for (let k = 0; k < MAXS; k++) wool.setColorAt(k, white);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      if (g) { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, '#fff6c0ff'); gr.addColorStop(0.4, '#ffd16688'); gr.addColorStop(1, '#ffd16600'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
      const t = new T.CanvasTexture(c); disposables.push(t); return t;
    })(), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    disposables.push(halo.material); halo.scale.setScalar(1.3); halo.visible = false; scene.add(halo);
    // 🐏 curled horns for the ram, 🔔 a brass bell for the bellwether (#2466): one of them is out at a time
    const ram = new T.Group(), hornM = mat({ color: 0xb59a6a, roughness: 0.6 });
    for (const sd of [-1, 1]) { const h = new T.Mesh(geo(new T.TorusGeometry(0.09, 0.035, 6, 14, Math.PI * 1.5)), hornM); h.position.set(0.3, 0.1, sd * 0.11); h.rotation.set(0, 0, -0.6); ram.add(h); }
    const bell = new T.Group(), brassM = mat({ color: 0xd9a531, roughness: 0.3, metalness: 0.7 });
    { const b = new T.Mesh(geo(new T.ConeGeometry(0.07, 0.12, 10)), brassM); b.position.set(0.22, -0.1, 0); bell.add(b); const st = new T.Mesh(geo(new T.TorusGeometry(0.11, 0.015, 4, 16)), mat({ color: 0xb23a2a })); st.position.set(0.22, 0.02, 0); st.rotation.y = Math.PI / 2; bell.add(st); }
    ram.visible = bell.visible = false; scene.add(ram, bell);
    const ramCol = new T.Color(0x8d8379), goatCol = new T.Color(0xa07d56), lambCol = new T.Color(0xfffdf6);
    // 🐐 the barn goat: short straight horns and a beard (#2489)
    const goat = new T.Group();
    for (const sd of [-1, 1]) { const h = new T.Mesh(geo(new T.ConeGeometry(0.03, 0.18, 6)), hornM); h.position.set(0.26, 0.2, sd * 0.05); h.rotation.z = -0.5; goat.add(h); }
    { const b = new T.Mesh(geo(new T.ConeGeometry(0.035, 0.12, 6)), darkM); b.position.set(0.36, -0.08, 0); b.rotation.z = Math.PI; goat.add(b); }
    goat.visible = false; scene.add(goat);
    // eyes: white with a dark pupil, wide when a dog comes close (#2512)
    const eyeG = geo(new T.SphereGeometry(0.034, 8, 6)), pupG = geo(new T.SphereGeometry(0.018, 6, 5));
    const eyes = new T.InstancedMesh(eyeG, mat({ color: 0xffffff, roughness: 0.3 }), MAXS * 2), pupils = new T.InstancedMesh(pupG, mat({ color: 0x111111, roughness: 0.2 }), MAXS * 2);
    for (const im of [eyes, pupils]) { im.instanceMatrix.setUsage?.(T.DynamicDrawUsage); im.frustumCulled = false; scene.add(im); }
    let nE = 0;
    // 🌙 the moon rises over the far side of the meadow at dusk (#2496)
    const moonM = new T.MeshBasicMaterial({ color: 0xfff4cf, transparent: true, opacity: 0, fog: false }); disposables.push(moonM);
    const moon = new T.Mesh(geo(new T.SphereGeometry(3.2, 20, 14)), moonM); moon.visible = false; scene.add(moon);
    const moonGlow = new T.Sprite(new T.SpriteMaterial({ map: halo.material.map, color: 0xfff0b0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    disposables.push(moonGlow.material); moonGlow.scale.setScalar(16); scene.add(moonGlow);
    // 🟫 mud puddles and 🍀 clover patches (#2495), the 🍀 clover-bloom patch of a meadow event (#2492)
    const mudM = mat({ color: 0x5a3e24, roughness: 0.35, metalness: 0.05 }), cloverM = new T.MeshBasicMaterial({ color: 0x6fe36f, transparent: true, opacity: 0.75, depthWrite: false });
    disposables.push(cloverM);
    const patchG = geo(new T.CircleGeometry(1, 28));
    const patchMeshes = [];
    const bloom = new T.Mesh(patchG, new T.MeshBasicMaterial({ color: 0x9be36b, transparent: true, opacity: 0.45, depthWrite: false })); disposables.push(bloom.material);
    bloom.rotation.x = -Math.PI / 2; bloom.position.y = 0.03; bloom.scale.setScalar(1.2); bloom.visible = false; scene.add(bloom);
    // lantern glows for dusk: soft light pools on the grass and a halo round each lantern
    const glowM = new T.SpriteMaterial({ map: halo.material.map, color: 0xffb347, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 });
    const poolM = new T.MeshBasicMaterial({ map: halo.material.map, color: 0xffa040, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 });
    disposables.push(glowM, poolM);
    const poolG = geo(new T.PlaneGeometry(1, 1));
    for (const [x, z] of glows) {
      const sp = new T.Sprite(glowM); sp.position.set(x, 1.5, z); sp.scale.setScalar(1.4); scene.add(sp);
      const pool = new T.Mesh(poolG, poolM); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.04, z); pool.scale.setScalar(3.2); scene.add(pool);
    }
    const m4 = new T.Matrix4(), q = new T.Quaternion(), lq = new T.Quaternion(), v = new T.Vector3(), sv = new T.Vector3(), up = new T.Vector3(0, 1, 0), e3 = new T.Euler();
    let nS = 0;
    function putSheep(x, y, h, yaw, run, t, id, col, scale = 1, tilt = 0, eye = 1) {
      if (nS >= MAXS) return;
      scale *= 1.2;
      const k = nS++, bob = run ? Math.abs(Math.sin(t * 16 + id)) * 0.08 : 0;
      e3.set(0, yaw, tilt); q.setFromEuler(e3);
      const X = wx(x), Z = wz(y), Y = h + 0.3 + bob;
      sv.set(scale, scale, scale);
      m4.compose(v.set(X, Y, Z), q, sv); wool.setMatrixAt(k, m4); wool.setColorAt(k, col);
      const off = (lx, ly, lz) => v.set(lx, ly, lz).multiplyScalar(scale).applyQuaternion(q).add(sv.set(X, Y, Z));
      m4.compose(off(0.3, 0.06, 0), q, sv.set(scale, scale, scale)); heads.setMatrixAt(k, m4);
      for (const s of [-1, 1]) { m4.compose(off(0.33, 0.12, s * 0.09), q, sv.set(scale, scale * 0.7, scale * 1.2)); ears.setMatrixAt(k * 2 + (s > 0 ? 1 : 0), m4); }
      const sw = run ? Math.sin(t * 16 + id) * 0.5 : 0;
      [[0.14, 0.1, sw], [0.14, -0.1, -sw], [-0.14, 0.1, -sw], [-0.14, -0.1, sw]].forEach(([lx, lz, a], j) => {
        e3.set(0, yaw, tilt + a); lq.setFromEuler(e3);
        m4.compose(off(lx, -0.22, lz), lq, sv.set(scale, scale, scale)); legs.setMatrixAt(k * 4 + j, m4);
      });
      if (eye > 0 && nE < MAXS * 2 - 1) for (const sd of [-1, 1]) {
        const e = eye * scale;
        m4.compose(off(0.37, 0.1, sd * 0.055), q, sv.set(e, e, e)); eyes.setMatrixAt(nE, m4);
        m4.compose(off(0.395, 0.1 + (eye > 1.2 ? 0.006 : 0), sd * 0.058), q, sv.set(scale / Math.max(1, eye * 0.8), scale / Math.max(1, eye * 0.8), scale / Math.max(1, eye * 0.8))); pupils.setMatrixAt(nE, m4);
        nE++;
      }
    }

    // where I'm steering (#2474), a woof's reach while 🗣️ is hovered, a beam over a new golden sheep (#2476)
    const flatRing = (r0, r1, op, col = 0xffffff, seg = 32) => {
      const mm = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false }); disposables.push(mm);
      const o = new T.Mesh(geo(new T.RingGeometry(r0, r1, seg)), mm); o.rotation.x = -Math.PI / 2; o.position.y = 0.05; o.visible = false; scene.add(o); return o;
    };
    const ret = flatRing(0.22, 0.34, 0.85), reach = flatRing(d.barkR * SC * 0.95, d.barkR * SC, 0.4, 0xffffff, 56);
    const beamM = new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }); disposables.push(beamM);
    const beam = new T.Mesh(geo(new T.CylinderGeometry(0.3, 0.55, 14, 16, 1, true)), beamM); beam.visible = false; scene.add(beam);
    // YOUR PEN: a sign over my pen and arrows walking in through the gate, in the countdown and the first seconds (#2477)
    const sign = (() => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 80; const t = c.getContext('2d');
      if (t) { t.fillStyle = '#000b'; t.beginPath(); t.roundRect?.(8, 8, 240, 64, 32); t.fill(); t.font = '900 36px system-ui, sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = '#fff'; t.fillText('YOUR PEN ▼', 128, 42); }
      const tt = new T.CanvasTexture(c); disposables.push(tt);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tt, transparent: true, depthWrite: false, depthTest: false })); disposables.push(sp.material);
      sp.scale.set(2.6, 0.8, 1); sp.visible = false; scene.add(sp); return sp;
    })();
    const arrowG = geo(new T.ShapeGeometry(new T.Shape([new T.Vector2(0.28, 0), new T.Vector2(-0.18, 0.24), new T.Vector2(-0.06, 0), new T.Vector2(-0.18, -0.24)])));
    const arrowM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }); disposables.push(arrowM);
    const arrows = [0, 1, 2].map(() => { const g = new T.Group(), a = new T.Mesh(arrowG, arrowM); a.rotation.x = -Math.PI / 2; g.add(a); g.position.y = 0.06; scene.add(g); return g; });

    // dogs: a black-and-white collie in each player's collar colour, a coloured ring on the grass, a name tag over rivals
    const dogs = d.seats.map((_, i) => {
      const g = new T.Group(), col = new T.Color(colorOf(i));
      const blackM = mat({ color: 0x1f1f22, roughness: 0.7 }), whiteM = mat({ color: 0xf4f1ea, roughness: 0.8 }), collarM = mat({ color: col, roughness: 0.4, emissive: col, emissiveIntensity: 0.25 });
      const body = shadowy(new T.Mesh(geo(new T.SphereGeometry(0.26, 14, 10)), blackM)); body.scale.set(1.5, 0.85, 0.85); body.position.y = 0.42; g.add(body);
      const chest = shadowy(new T.Mesh(geo(new T.SphereGeometry(0.2, 12, 8)), whiteM)); chest.position.set(0.26, 0.42, 0); chest.scale.set(0.8, 1, 1); g.add(chest);
      const head = new T.Group(); head.position.set(0.44, 0.66, 0); g.add(head);
      head.add(shadowy(new T.Mesh(geo(new T.SphereGeometry(0.16, 12, 10)), blackM)));
      const blaze = new T.Mesh(geo(new T.SphereGeometry(0.1, 10, 8)), whiteM); blaze.position.set(0.12, -0.03, 0); blaze.scale.set(1.3, 0.7, 0.8); head.add(blaze);
      const nose = new T.Mesh(geo(new T.SphereGeometry(0.035, 8, 6)), darkM); nose.position.set(0.25, -0.02, 0); head.add(nose);
      for (const s of [-1, 1]) {
        const ear = new T.Mesh(geo(new T.ConeGeometry(0.06, 0.15, 6)), blackM); ear.position.set(-0.02, 0.15, s * 0.09); ear.rotation.x = s * 0.3; head.add(ear);
        const eye = new T.Mesh(geo(new T.SphereGeometry(0.025, 6, 5)), mat({ color: 0x3a2a1a, roughness: 0.2 })); eye.position.set(0.13, 0.04, s * 0.07); head.add(eye);
      }
      const collar = new T.Mesh(geo(new T.TorusGeometry(0.15, 0.035, 6, 14)), collarM); collar.position.set(0.32, 0.55, 0); collar.rotation.y = Math.PI / 2; collar.rotation.x = 0.5; g.add(collar);
      const tail = new T.Group(); tail.position.set(-0.36, 0.48, 0); g.add(tail);
      const tm = shadowy(new T.Mesh(geo(new T.CylinderGeometry(0.04, 0.06, 0.34, 6)), blackM)); tm.position.y = 0.15; tm.rotation.z = 0.2; tail.add(tm);
      const tip = new T.Mesh(geo(new T.SphereGeometry(0.05, 6, 5)), whiteM); tip.position.y = 0.32; tail.add(tip);
      tail.rotation.z = -0.9;
      const legsD = [];
      for (const [lx, lz] of [[0.22, 0.11], [0.22, -0.11], [-0.22, 0.11], [-0.22, -0.11]]) {
        const lg = new T.Group(); lg.position.set(lx, 0.3, lz); g.add(lg);
        const m = shadowy(new T.Mesh(geo(new T.CylinderGeometry(0.045, 0.04, 0.3, 6)), Math.abs(lx) > 0.2 && lx > 0 ? whiteM : blackM)); m.position.y = -0.15; lg.add(m);
        legsD.push(lg);
      }
      const ringM = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, depthWrite: false }); disposables.push(ringM);
      const ring = new T.Mesh(geo(new T.RingGeometry(0.42, 0.52, 28)), ringM); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025;
      let tag = null;
      if (i !== d.me) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 64; const t = c.getContext('2d');
        if (t) {
          t.font = '800 34px system-ui, sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle';
          const nm = `${mate(i) ? '🤝 ' : ''}${emblem(i) ? emblem(i) + ' ' : ''}${nameOf(i).slice(0, 12)}`, w = Math.min(250, t.measureText(nm).width + 30);
          t.fillStyle = '#000a'; t.beginPath(); t.roundRect?.(128 - w / 2, 8, w, 48, 24); t.fill();
          t.fillStyle = colorOf(i); t.fillText(nm, 128, 33);
        }
        const tt = new T.CanvasTexture(c); disposables.push(tt);
        tag = new T.Sprite(new T.SpriteMaterial({ map: tt, transparent: true, depthWrite: false })); disposables.push(tag.material);
        tag.scale.set(1.6, 0.4, 1);
      }
      const holder = new T.Group(); holder.add(g, ring); g.scale.setScalar(1.3); ring.scale.setScalar(1.15); if (tag) { tag.position.y = 1.25; holder.add(tag); }
      scene.add(holder);
      return { holder, g, head, tail, legs: legsD, ring, yaw: 0, hop: 0, spin: 0, blackM, whiteM, breed: 'collie' };
    });

    // a woof: a ring of air that spreads over the grass
    const barkG = geo(new T.RingGeometry(0.9, 1, 40));
    const rings = [];
    const wedgeG = geo(new T.CircleGeometry(1, 24, -0.55, 1.1));
    function woof(x, y, col, mine, head, R = d.barkR, mega = false) {
      const m = new T.MeshBasicMaterial({ color: new T.Color(col), transparent: true, opacity: 0.8, depthWrite: false, side: T.DoubleSide });
      const r = new T.Mesh(barkG, m); r.rotation.x = -Math.PI / 2; r.position.set(wx(x), 0.06, wz(y)); scene.add(r);
      rings.push({ r, t: 0, max: R * SC });
      if (head != null) {  // the woof carries furthest straight ahead: a wedge of air in front of the dog (#2471)
        const cm = new T.MeshBasicMaterial({ color: new T.Color(col), transparent: true, opacity: 0.45, depthWrite: false, side: T.DoubleSide });
        const c = new T.Mesh(wedgeG, cm); c.rotation.set(-Math.PI / 2, 0, -head); c.position.set(wx(x), 0.07, wz(y)); scene.add(c);
        rings.push({ r: c, t: 0, max: R * SC * 1.35, cone: true });
      }
      if (mine && !calm()) GL3.shake(camera, mega ? 0.35 : 0.18);
    }

    // camera: behind my pen (looking across the meadow), fitted so the whole field shows
    let focus = null;   // 🏆 the win show's camera target: { x, z, a0, ang, at }
    const look = new T.Vector3();
    let az = 0, used = 1, camGoal = new T.Vector3(), camAt = new T.Vector3(), lookAt = new T.Vector3(), aimed = false, w0 = 1, h0 = 1;
    function aim() {
      const dd = D(); if (!dd) return;
      const seat = dd.me ?? follow;  // a spectator can follow a player (#2484)
      let n = seat != null && camMode !== 'wide' ? dd.pens[seat] : [0, 0, 0, -1];
      if (n[2] !== 0 && w0 / h0 < 1) n = [0, 0, 0, -1];   // a side pen on an upright phone: keep the long side upright
      az = Math.atan2(-n[3], -n[2]);  // the direction from the field centre toward my pen (in x/z)
      // an upright phone: look down more steeply, so the long meadow stands tall and fills the screen
      const tall = w0 / h0 < 0.8;
      const tilt = camMode === 'top' ? 1.42 : camMode === 'wide' ? (tall ? 1.3 : 1.12) : (tall ? 1.18 : 0.92), dir = new T.Vector3(Math.cos(az) * Math.cos(tilt), Math.sin(tilt), Math.sin(az) * Math.cos(tilt));
      camera.clearViewOffset(); camera.aspect = w0 / h0; camera.updateProjectionMatrix();
      lookAt.set(Math.cos(az) * 0.6, 0, Math.sin(az) * 0.6);
      const mg = tall ? 0.12 : 0.4, corners = [[-hw - mg, -hh - mg], [hw + mg, -hh - mg], [hw + mg, hh + mg], [-hw - mg, hh + mg]];
      let dist = 8;
      for (let k = 0; k < 80; k++) {
        camera.position.copy(dir).multiplyScalar(dist).add(lookAt); camera.lookAt(lookAt); camera.updateMatrixWorld();
        const ok = corners.every(([x, z]) => { v.set(x, 0, z).project(camera); return Math.abs(v.x) < (tall ? 0.99 : 0.97) && v.y < 0.9 && v.y > -0.97 && v.z < 1; });
        if (ok) break;
        dist *= tall ? 1.02 : 1.05;
      }
      // how much of the canvas height the field uses (with room for the far flags): resize() trims the rest
      let y0 = 1, y1 = -1;
      for (const [x, z] of corners) for (const h of [0, 2.2]) { v.set(x, h, z).project(camera); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      used = Math.min(1, (Math.min(1, y1) - Math.max(-1, y0)) / 2);
      // the canvas fills the window: a tall one shows the meadow in the middle, with grass and hills round it
      const mid = (Math.min(1, y1) + Math.max(-1, y0)) / 2;
      if (Math.abs(mid) > 0.02) camera.setViewOffset(w0, h0, 0, -mid * h0 / 2, w0, h0);
      camGoal.copy(camera.position);
      if (!aimed) { camAt.copy(camGoal); aimed = true; }
    }
    function resize3(w, h) {
      w0 = w; h0 = h;
      renderer.setSize(w, h);
      aim();
    }
    const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3(), ndc = new T.Vector2();
    function pick(cx, cy) {
      const r = renderer.domElement.getBoundingClientRect();
      if (!r.width) return null;
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (!ray.ray.intersectPlane(ground, hit)) return null;
      return [hit.x / SC + d.W / 2, hit.z / SC + d.H / 2];
    }
    function toScreen(x, y, h = 0) {
      v.set(wx(x), h, wz(y)).project(camera);
      const c = renderer.domElement;
      return [(v.x + 1) / 2 * c.clientWidth, (1 - v.y) / 2 * c.clientHeight];
    }
    // keyboard: screen "up" is away from the camera
    const axes = () => ({ right: [-Math.sin(az), Math.cos(az)].map((k) => -k), fwd: [-Math.cos(az), -Math.sin(az)] });

    let tPrev = 0, over = 0;
    function draw(m, now) {
      const t = now / 1000, dt = Math.min(0.05, tPrev ? t - tPrev : 0.016); tPrev = t;
      const dd = D();
      // light: day → golden hour → night over the dusk stretch
      const k = m.duskK;
      st.key.color.copy(keyDay).lerp(k < 0.5 ? keyEve : keyNight, k < 0.5 ? k * 2 : 1); if (k >= 0.5) st.key.color.copy(keyEve).lerp(keyNight, (k - 0.5) * 2);
      st.key.intensity = 1.0 - 0.68 * k; st.hemi.intensity = 0.85 - 0.5 * k;
      st.hemi.color.copy(hemiDay).lerp(hemiNight, k); st.hemi.groundColor.copy(groundDay).lerp(groundNight, k);
      glowM.opacity = Math.min(1, k * 1.6) * (0.85 + (calm() ? 0 : Math.sin(t * 7) * 0.1)); poolM.opacity = Math.min(0.8, k * 1.2);
      scene.fog.color.copy(fogDay).lerp(k < 0.5 ? fogEve : fogNight, k < 0.5 ? k * 2 : 1); if (k >= 0.5) scene.fog.color.copy(fogEve).lerp(fogNight, (k - 0.5) * 2);
      dusk.traverse((o) => { if (o.material) o.material.opacity = Math.min(1, k * 1.4); });
      for (const lm of lanterns) lm.emissiveIntensity = k * 2.2 + (k ? Math.sin(t * 9 + lm.id) * 0.15 : 0);
      for (const p of lanterns.flags || []) {  // flags flutter
        const f = p.userData.flag, pa = f.geometry.attributes.position, b = f.userData.base;
        if (!calm()) { for (let j = 0; j < pa.count; j++) { const x = b[j * 3]; pa.setZ(j, Math.sin(t * 5 + x * 4 + p.userData.seat) * 0.08 * (x + 0.65)); } pa.needsUpdate = true; }
      }
      // my pen pulses during the countdown (and softly whenever you're not dragging, early on)
      if (dd.me != null) {
        const [px, py, nx, ny] = dd.pens[dd.me];
        penMark.position.x = wx(px); penMark.position.z = wz(py);
        penMark.rotation.z = -Math.atan2(ny, nx) - Math.PI / 2;
        penMark.material.color.set(colorOf(dd.me));
        // steady coloured rim so my pen is easy to spot without flashing
        penMark.material.opacity = m.cd > 0 ? 0.65 : Math.max(0.22, penMark.material.opacity - dt * 0.8);
        const show = m.cd > 0;
        sign.visible = false;
        arrowM.opacity = show ? 0.75 : 0;
        arrowM.color.set(colorOf(dd.me));
        arrows.forEach((g, k) => {
          const f = calm() ? k / 3 : ((t * 0.9 + k / 3) % 1), dist = (1 - f) * 2.2 + 0.4;  // walking in toward the gate
          g.visible = show; g.position.set(wx(px) + nx * dist, 0.06, wz(py) + ny * dist); g.rotation.y = -Math.atan2(-ny, -nx);
        });
      } else { sign.visible = false; arrows.forEach((g) => { g.visible = false; }); }
      // my steering point, and a woof's reach while 🗣️ is hovered
      ret.visible = !!m.target; if (m.target) { ret.position.set(wx(m.target[0]), 0.05, wz(m.target[1])); ret.material.color.set(colorOf(dd.me)); }
      const meDog = dd.me != null ? m.dogs[dd.me] : null;
      reach.visible = !!(m.preview && meDog); if (reach.visible) { reach.position.set(wx(meDog.x), 0.05, wz(meDog.y)); reach.scale.setScalar(1 + ((dd.megaK || 1.5) - 1) * m.chargeK); }
      // 🟫 🍀 patches, 🍀 the clover bloom, 🌙 the moon
      (m.pt || []).forEach(([x, y, r, k, on], j) => {
        let pm = patchMeshes[j];
        if (!pm) { pm = new T.Mesh(patchG, k === 'mud' ? mudM : cloverM); pm.rotation.x = -Math.PI / 2; pm.receiveShadow = k === 'mud'; scene.add(pm); patchMeshes[j] = pm; }
        pm.visible = !!on; pm.position.set(wx(x), k === 'mud' ? 0.02 : 0.035, wz(y)); pm.scale.setScalar(r * SC * (k === 'clover' && !calm() ? 1 + Math.sin(t * 4 + j) * 0.06 : 1));
      });
      bloom.visible = m.evt?.[0] === 'clover'; if (bloom.visible) { bloom.position.set(wx(m.evt[2][0]), 0.03, wz(m.evt[2][1])); bloom.scale.setScalar(1.2 + (calm() ? 0 : Math.sin(t * 3) * 0.1)); }
      moon.visible = m.duskK > 0;
      if (moon.visible) {
        const far = new T.Vector3(lookAt.x - camGoal.x, 0, lookAt.z - camGoal.z).normalize().multiplyScalar(110);
        moon.position.set(far.x + 20, -8 + m.duskK * 40, far.z); moonM.opacity = Math.min(1, m.duskK * 1.6);
        moonGlow.position.copy(moon.position); moonGlow.material.opacity = Math.min(0.7, m.duskK);
      } else moonGlow.material.opacity = 0;
      // gates rattle and flags puff for a moment after a sheep hops in
      for (const pp of penParts) {
        if (pp.k <= 0) continue;
        pp.k = Math.max(0, pp.k - dt * 2.5);
        const wob = calm() ? 0 : Math.sin(t * 45) * 0.16 * pp.k;
        for (const p of pp.posts) p.rotation.z = wob;
        if (pp.pole?.userData.flag) pp.pole.userData.flag.scale.set(1 + pp.k * 0.25, 1 + pp.k * 0.25, 1);
      }
      // sheep in the meadow
      nS = 0;
      let goldAt = null;
      ram.visible = bell.visible = goat.visible = false; nE = 0;
      for (const s of m.sheep) {
        const run = Math.hypot(s.vx, s.vy) > 0.12 && !s.nap, sc = KSCALE[s.kind] || 1;
        let yaw = -Math.atan2(s.hy, s.hx);
        const sp = s.spin ? (now - s.spin) / 450 : 1;   // woofed: one quick spin (#2512)
        if (sp < 1 && !calm()) yaw += sp * Math.PI * 2;
        const col = s.gold ? gold : s.kind === 1 ? ramCol : s.kind === 4 ? goatCol : s.kind === 3 ? lambCol : white;
        const eye = s.nap ? 0 : s.scared || s.near < 0.12 ? 1.7 : s.near < 0.22 ? 1.3 : 1;
        // 💤 a napping sheep lies low in the grass, rocking gently
        putSheep(s.x, s.y, s.nap ? -0.13 : 0, yaw, run, t, s.id, col, s.grow * sc, s.nap && !calm() ? Math.sin(t * 1.5 + s.id) * 0.06 : 0, eye);
        if (s.gold) goldAt = s;
        if (s.kind === 1 || s.kind === 2 || s.kind === 4) {
          const o = s.kind === 1 ? ram : s.kind === 4 ? goat : bell, k = 1.2 * sc * s.grow;
          o.visible = true; o.position.set(wx(s.x), 0.3 + (run ? Math.abs(Math.sin(t * 16 + s.id)) * 0.08 : 0), wz(s.y)); o.rotation.y = yaw; o.scale.setScalar(k);
          if (o === bell && run && !calm()) bell.children[0].rotation.x = Math.sin(t * 20) * 0.5;
        }
      }
      if (duck.userData.r) { const a = calm() ? 0.6 : t * 0.25; duck.position.set(duck.userData.x + Math.cos(a) * duck.userData.r, 0.1 + (calm() ? 0 : Math.sin(t * 2) * 0.02), duck.userData.z + Math.sin(a) * duck.userData.r); duck.rotation.y = -a - Math.PI / 2; }
      halo.visible = !!goldAt;
      if (goldAt) halo.position.set(wx(goldAt.x), 0.55 + Math.sin(t * 4) * 0.05, wz(goldAt.y));
      const bk = goldAt ? goldAt.age : 9;  // a beam of light for the first 2.5 s of a new golden sheep
      beam.visible = bk < 2.5; if (beam.visible) { beam.position.set(wx(goldAt.x), 7, wz(goldAt.y)); beamM.opacity = 0.5 * Math.min(1, bk * 4) * Math.max(0, 1 - (bk - 1.5)); }
      // sheep hopping into a pen, then the ones milling about in each pen
      for (const h of m.hops) {
        const f = Math.min(1, h.f), [ex, ey] = penSpot(h.k, h.j, t);
        putSheep(h.x + (ex - h.x) * f, h.y + (ey - h.y) * f, Math.sin(f * Math.PI) * 0.9, -Math.atan2(ey - h.y, ex - h.x), true, t, h.j, h.gold ? gold : h.kind === 1 ? ramCol : h.kind === 4 ? goatCol : white, KSCALE[h.kind] || 1, -Math.cos(f * Math.PI) * 0.5);
      }
      // penned golden sheep stay golden: trophies in the pen (#2473)
      m.penned.forEach((n, kk) => { const gk = m.golds?.[kk] ?? 0; for (let j = 0; j < n; j++) { const [x, y, a] = penSpot(kk, j, t); putSheep(x, y, 0, a, false, t, j, j < gk ? gold : penTint, 0.85); } });
      wool.count = heads.count = nS; legs.count = nS * 4; ears.count = nS * 2; eyes.count = pupils.count = nE;
      for (const im of [wool, heads, legs, ears, eyes, pupils]) im.instanceMatrix.needsUpdate = true;
      if (wool.instanceColor) wool.instanceColor.needsUpdate = true;
      // dogs
      m.dogs.forEach((p, i) => {
        const o = dogs[i]; if (!o || !p) return;
        o.holder.visible = !p.gone;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > 0.03) { const want = -Math.atan2(p.vy, p.vx); let dlt = want - o.yaw; dlt = Math.atan2(Math.sin(dlt), Math.cos(dlt)); o.yaw += dlt * Math.min(1, dt * 12); }
        o.hop = Math.max(0, o.hop - dt * 3);
        o.spin = Math.max(0, o.spin - dt * 1.6);
        const br = m.breeds?.[i];
        if (br && br !== o.breed && BREED_COL[br]) {  // 🐕 a new coat
          o.breed = br; const [c1, c2, legK] = BREED_COL[br];
          o.blackM.color.setHex(c1); o.whiteM.color.setHex(c2); o.legs.forEach((lg) => { lg.scale.y = legK; });
        }
        o.holder.position.set(wx(p.x), Math.sin(o.hop * Math.PI) * 0.35, wz(p.y));
        o.g.rotation.y = o.yaw + (o.spin > 0 && !calm() ? (1 - o.spin) * Math.PI * 2 : 0);   // 🎉 zoomies: a spin
        const run = Math.min(1, sp / 0.4), ph = t * 18;
        o.legs.forEach((lg, j) => { lg.rotation.z = Math.sin(ph + (j === 0 || j === 3 ? 0 : Math.PI)) * 0.7 * run; });
        o.g.position.y = Math.abs(Math.sin(ph)) * 0.05 * run;
        o.tail.rotation.x = Math.sin(t * (run ? 22 : 10)) * 0.6;
        o.head.rotation.z = run * -0.15;
        o.ring.material.opacity = i === dd.me ? (calm() ? 0.8 : 0.7 + Math.sin(t * 5) * 0.2) : 0.45;
      });
      for (let j = rings.length - 1; j >= 0; j--) {
        const R = rings[j]; R.t += dt / 0.45;
        const s = 0.2 + R.max * Math.sqrt(R.t); R.r.scale.set(s, s, 1); R.r.material.opacity = Math.max(0, (R.cone ? 0.45 : 0.85) * (1 - R.t));
        if (R.t >= 1) { scene.remove(R.r); R.r.material.dispose(); rings.splice(j, 1); }
      }
      // camera: glide to its spot; after the game, a slow turn round the meadow
      if (S.phase === 'over' && !calm()) {
        over += dt * 0.12;
        const r = Math.hypot(camGoal.x - lookAt.x, camGoal.z - lookAt.z);
        camAt.set(lookAt.x + Math.cos(az + over) * r, camGoal.y, lookAt.z + Math.sin(az + over) * r);
      } else { over = 0; camAt.lerp(camGoal, Math.min(1, dt * 3)); }
      look.copy(lookAt);
      if (focus && !calm()) {   // 🏆 swoop down to the winning pen, circle it, then back out
        const el = (performance.now() - focus.at) / 1000, tot = focus.ms / 1000;
        const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
        const wgt = el < 1.1 ? sm(el / 1.1) : sm((tot + 1.2 - el) / 1.2);
        if (wgt <= 0 && el > tot) focus = null;
        else {
          focus.ang += dt * 0.45;
          const R = Math.hypot(camGoal.x - lookAt.x, camGoal.z - lookAt.z) * 0.42, a0 = focus.a0 + focus.ang;
          v.set(focus.x + Math.cos(a0) * R, camGoal.y * 0.42 + 1.2, focus.z + Math.sin(a0) * R);
          camAt.lerp(v, wgt);
          look.set(lookAt.x + (focus.x - lookAt.x) * wgt, 0.5 * wgt, lookAt.z + (focus.z - lookAt.z) * wgt);
        }
      }
      camera.position.copy(camAt); camera.lookAt(look);
      GL3.tickShake(camera, dt);
      st.follow(camera);
      dusk.position.copy(camera.position);
      renderer.render(scene, camera);
    }
    function dispose() {
      st.dispose();
      dusk.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      for (const R of rings) R.r.material.dispose();
      for (const x of disposables) x.dispose?.();
      for (const o of dogs) o.holder.traverse((c) => { if (c.isSprite) c.material.map?.dispose(); });
      renderer.dispose(); renderer.domElement.remove();
    }
    return { canvas: renderer.domElement, draw, resize: resize3, used: () => used, pick, toScreen, dispose, woof, aim, axes, hopDog: (i, spin) => { if (dogs[i]) { dogs[i].hop = 1; if (spin) dogs[i].spin = 1; } },
      rattle: (k) => { if (penParts[k]) penParts[k].k = 1; }, coat: () => {},
      celebrate: (k, ms = WIN_MS) => {
        const p = D()?.pens[k]; if (!p) return;
        const x = wx(p[0] + p[2] * 0.1), z = wz(p[1] + p[3] * 0.1);
        focus = { x, z, a0: Math.atan2(camAt.z - z, camAt.x - x), ang: 0, at: performance.now(), ms };
      } };
  }

  // ---------- 2D (no WebGL): the meadow from above, turned so your pen is at the bottom when it's on the top fence
  function make2d(stage) {
    const canvas = document.createElement('canvas');
    canvas.id = 'dgCanvas'; canvas.className = 'dg-flat';
    stage.prepend(canvas);
    const g2 = canvas.getContext('2d');
    if (!g2) { stage.append('Your browser cannot draw this game.'); return { canvas, draw() {}, resize() {}, pick: () => null, toScreen: () => [0, 0], dispose() { canvas.remove(); } }; }
    let field = null, fieldKey = '';
    const flip = () => { const d = D(); return d && d.me != null && d.pens[d.me][3] === 1; };
    // the canvas fills the window; the meadow (fw × fh device px) sits in the middle of it at (ox, oy), grass round it
    let fw = 1, fh = 1, ox = 0, oy = 0;
    const dpr = () => canvas.width / (canvas.clientWidth || canvas.width || 1);
    const toScreen = (x, y) => {
      const d = D(), r = dpr(), k = fw / r / d.W;
      return flip() ? [ox / r + (d.W - x) * k, oy / r + (d.H - y) * k] : [ox / r + x * k, oy / r + y * k];
    };
    const px = (x, y) => { const d = D(), k = fw / d.W; return flip() ? [ox + (d.W - x) * k, oy + (d.H - y) * k] : [ox + x * k, oy + y * k]; };
    function resize2(sz) {
      const d = D(), ratio = d.H / d.W;
      Fx2D.fit(canvas, sz.w, sz.avail);
      const pad = Math.round(8 * dpr());
      fw = Math.max(40, Math.min(canvas.width - pad * 2, (canvas.height - pad * 2) / ratio)); fh = fw * ratio;
      ox = Math.round((canvas.width - fw) / 2); oy = Math.round((canvas.height - fh) / 2);
      field = null;
    }
    function pick(cx, cy) {
      const d = D(), r = canvas.getBoundingClientRect(), q = dpr();
      if (!r.width) return null;
      let x = ((cx - r.left) * q - ox) / fw * d.W, y = ((cy - r.top) * q - oy) / fw * d.W;
      if (flip()) { x = d.W - x; y = d.H - y; }
      return [x, y];
    }
    function drawField() {
      const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
      const t = c.getContext('2d'); if (!t) return null;
      // round the meadow: darker rough grass to the edges of the window, and a wooden rail along the meadow's edge
      t.fillStyle = season().flat[1]; t.fillRect(0, 0, c.width, c.height);
      t.fillStyle = '#00000026'; t.fillRect(0, 0, c.width, c.height);
      t.strokeStyle = '#6b4423'; t.lineWidth = Math.max(3, fw * 0.012); t.strokeRect(ox - t.lineWidth / 2, oy - t.lineWidth / 2, fw + t.lineWidth, fh + t.lineWidth);
      t.save(); t.translate(ox, oy); t.beginPath(); t.rect(0, 0, fw, fh); t.clip();
      const d = D(), w = fw, h = fh, u = w / d.W;
      const fpx = (x, y) => { const q = px(x, y); return [q[0] - ox, q[1] - oy]; };   // (this canvas is already moved to the meadow)
      const bg = t.createRadialGradient(w / 2, h / 2, u * 0.1, w / 2, h / 2, u * 0.95);
      bg.addColorStop(0, season().flat[0]); bg.addColorStop(1, season().flat[1]);
      t.fillStyle = bg; t.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { t.fillStyle = i % 2 ? '#ffffff08' : '#00000008'; t.fillRect(0, (h / 9) * i, w, h / 9); }
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 220; i++) {
        const x = rnd() * w, y = rnd() * h;
        if (i % 11 === 0) { t.fillStyle = ['#fff6', '#ffd16699', '#ff8fab88'][i % 3]; t.beginPath(); t.arc(x, y, u * 0.006, 0, 7); t.fill(); continue; }
        t.strokeStyle = '#2e6b2466'; t.lineWidth = u * 0.003;
        t.beginPath(); t.moveTo(x, y); t.lineTo(x - u * 0.006, y - u * 0.014); t.moveTo(x, y); t.lineTo(x + u * 0.005, y - u * 0.013); t.stroke();
      }
      d.pens.forEach(([qx, qy, nx, ny], i) => {
        const [sx, sy] = fpx(qx, qy), r = d.pen * u, col = colorOf(i);
        const ang = Math.atan2(flip() ? -ny : ny, flip() ? -nx : nx);
        t.save(); t.beginPath(); t.arc(sx, sy, r, ang - Math.PI / 2, ang + Math.PI / 2); t.closePath(); t.clip();
        t.fillStyle = '#d9b77a'; t.fillRect(sx - r, sy - r, r * 2, r * 2);
        t.fillStyle = col + '55'; t.fillRect(sx - r, sy - r, r * 2, r * 2);
        t.restore();
        t.save(); t.strokeStyle = '#7a4f2a'; t.lineWidth = u * 0.012; t.setLineDash([u * 0.03, u * 0.012]);
        for (const [a0, a1] of [[-0.5, -0.28], [0.28, 0.5]]) { t.beginPath(); t.arc(sx, sy, r, ang + a0 * Math.PI, ang + a1 * Math.PI); t.stroke(); }
        t.setLineDash([]); t.strokeStyle = col; t.lineWidth = u * 0.006; t.beginPath(); t.arc(sx, sy, r * 1.06, ang - Math.PI / 2, ang + Math.PI / 2); t.stroke();
        t.restore();
        t.font = Fx2D.font(800, Math.max(10, u * 0.03)); t.textAlign = 'center'; t.textBaseline = 'middle';
        const lx = sx + Math.cos(ang) * r * 1.25, ly = sy + Math.sin(ang) * r * 1.25, nm = `${teamOf(i) != null ? 'AB'[teamOf(i)] + ' ' : ''}${emblem(i) ? emblem(i) + ' ' : ''}${nameOf(i).slice(0, 10)}`;
        t.lineWidth = 3; t.strokeStyle = '#0008'; t.strokeText(nm, lx, ly); t.fillStyle = '#fff'; t.fillText(nm, lx, ly);
      });
      for (const [ox, oy, orad, kind] of d.obs || []) {  // hay bales or the duck pond (#2464)
        const [sx, sy] = fpx(ox, oy), r = orad * u;
        if (kind === 'pond') {
          t.fillStyle = '#cdb27a'; t.beginPath(); t.arc(sx, sy, r * 1.12, 0, 7); t.fill();
          const wg = t.createRadialGradient(sx - r * 0.3, sy - r * 0.3, r * 0.1, sx, sy, r);
          wg.addColorStop(0, '#6fb8e6'); wg.addColorStop(1, '#2f78ad'); t.fillStyle = wg; t.beginPath(); t.arc(sx, sy, r, 0, 7); t.fill();
          t.strokeStyle = '#ffffff55'; t.lineWidth = u * 0.003;
          for (const k of [0.45, 0.7]) { t.beginPath(); t.arc(sx + r * 0.1, sy + r * 0.05, r * k, 3.6, 4.6); t.stroke(); }
          t.fillStyle = '#4f9a3a'; t.beginPath(); t.moveTo(sx - r * 0.4, sy + r * 0.3); t.arc(sx - r * 0.4, sy + r * 0.3, r * 0.14, 0.3, 6); t.fill();
          t.strokeStyle = '#5f8a2e'; t.lineWidth = u * 0.004;
          for (let k = 0; k < 14; k++) { const a = k * 2.4 + 0.3, ex = sx + Math.cos(a) * r, ey = sy + Math.sin(a) * r; t.beginPath(); t.moveTo(ex, ey); t.lineTo(ex + u * 0.004, ey - u * 0.02); t.stroke(); }
        } else {
          t.fillStyle = '#0003'; t.beginPath(); t.ellipse(sx + r * 0.15, sy + r * 0.18, r, r, 0, 0, 7); t.fill();
          t.fillStyle = '#d8b04c'; t.beginPath(); t.arc(sx, sy, r, 0, 7); t.fill();
          t.strokeStyle = '#b08a32'; t.lineWidth = u * 0.003;
          for (let k = 1; k < 4; k++) { t.beginPath(); t.arc(sx, sy, r * k / 4, 0, 7); t.stroke(); }
          t.strokeStyle = '#8a6a22'; t.lineWidth = u * 0.005; t.beginPath(); t.arc(sx, sy, r, 0, 7); t.stroke();
        }
      }
      t.strokeStyle = '#7a4f2a'; t.lineWidth = u * 0.014; t.strokeRect(u * 0.007, u * 0.007, w - u * 0.014, h - u * 0.014);
      t.restore();
      return c;
    }
    function sheep(x, y, hx, hy, gold, u, t, id, scale = 1, run = false, kind = 0, st = null) {
      const d = D(), r = d.sr * u * scale * (KSCALE[kind] || 1);
      let a = Math.atan2(hy, hx); if (flip()) a += Math.PI;
      if (st?.spin && now2d - st.spin < 450 && !calm()) a += (now2d - st.spin) / 450 * Math.PI * 2;   // woofed: a spin
      const bob = run && !calm() ? Math.sin(t * 22 + id) * r * 0.12 : 0;
      g2.save(); g2.translate(x, y + bob); g2.rotate(a);
      g2.fillStyle = '#0003'; g2.beginPath(); g2.ellipse(r * 0.1, r * 0.35, r * 1.25, r * 0.95, 0, 0, 7); g2.fill();
      if (gold) { g2.shadowColor = '#ffd166'; g2.shadowBlur = r * 1.6; }
      g2.fillStyle = gold ? '#ffd84d' : kind === 1 ? '#9d9389' : kind === 4 ? '#a07d56' : '#f7f4ec';
      for (const [ox, oy, rr] of [[-0.45, -0.35, 0.62], [-0.45, 0.35, 0.62], [0.15, -0.42, 0.6], [0.15, 0.42, 0.6], [-0.1, 0, 0.8], [-0.85, 0, 0.5]]) { g2.beginPath(); g2.arc(ox * r, oy * r, rr * r, 0, 7); g2.fill(); }
      g2.shadowBlur = 0;
      if (st?.nap) {  // 💤 curled up: head tucked against the wool, eyes shut
        g2.fillStyle = '#3a3330'; g2.beginPath(); g2.ellipse(r * 0.55, r * 0.25, r * 0.36, r * 0.3, 0.6, 0, 7); g2.fill();
        g2.strokeStyle = '#fff'; g2.lineWidth = r * 0.07; g2.beginPath(); g2.arc(r * 0.62, r * 0.2, r * 0.1, 0.2, 2.4); g2.stroke();
        g2.restore(); return;
      }
      g2.fillStyle = '#3a3330'; g2.beginPath(); g2.ellipse(r * 0.85, 0, r * 0.45, r * 0.36, 0, 0, 7); g2.fill();
      g2.fillStyle = '#2a2420'; g2.beginPath(); g2.ellipse(r * 0.7, -r * 0.38, r * 0.18, r * 0.1, -0.5, 0, 7); g2.ellipse(r * 0.7, r * 0.38, r * 0.18, r * 0.1, 0.5, 0, 7); g2.fill();
      if (kind === 1) {  // 🐏 curled horns
        g2.strokeStyle = '#c9ae7c'; g2.lineWidth = r * 0.22; g2.lineCap = 'round';
        for (const sd of [-1, 1]) { g2.beginPath(); g2.arc(r * 0.72, sd * r * 0.42, r * 0.26, sd > 0 ? -0.5 : -4.2, sd > 0 ? 3.6 : 0.5); g2.stroke(); }
      } else if (kind === 2) {  // 🔔 a brass bell on a red collar
        g2.strokeStyle = '#b23a2a'; g2.lineWidth = r * 0.16; g2.beginPath(); g2.moveTo(r * 0.55, -r * 0.4); g2.lineTo(r * 0.55, r * 0.4); g2.stroke();
        g2.fillStyle = '#e0b040'; g2.beginPath(); g2.arc(r * 0.62, 0, r * 0.24, 0, 7); g2.fill();
      } else if (kind === 4) {  // 🐐 short horns and a beard
        g2.strokeStyle = '#c9ae7c'; g2.lineWidth = r * 0.14; g2.lineCap = 'round';
        for (const sd of [-1, 1]) { g2.beginPath(); g2.moveTo(r * 0.8, sd * r * 0.15); g2.lineTo(r * 0.5, sd * r * 0.32); g2.stroke(); }
        g2.fillStyle = '#5a4630'; g2.beginPath(); g2.moveTo(r * 1.2, 0); g2.lineTo(r * 1.45, r * 0.08); g2.lineTo(r * 1.45, -r * 0.08); g2.fill();
      }
      // eyes, wider when a dog is close or a woof just hit (#2512)
      const e = st ? (st.scared || st.near < 0.12 ? 1.6 : st.near < 0.22 ? 1.25 : 1) : 1;
      for (const sd of [-1, 1]) {
        g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(r * 1.0, sd * r * 0.17, r * 0.12 * e, 0, 7); g2.fill();
        g2.fillStyle = '#111'; g2.beginPath(); g2.arc(r * 1.05, sd * r * 0.17, r * 0.06, 0, 7); g2.fill();
      }
      g2.restore();
    }
    function dog(x, y, vx, vy, col, u, me, t, hopK, mark, breed = 'collie', spin = 0) {
      const r = D().dr * u * (1 + hopK * 0.25), [c1, c2] = BREED_CSS[breed] || BREED_CSS.collie;
      let a = Math.atan2(vy, vx); if (flip()) a += Math.PI;
      if (spin > 0 && !calm()) a += (1 - spin) * Math.PI * 2;   // 🎉 zoomies
      const run = Math.hypot(vx, vy) > 0.05;
      g2.save(); g2.translate(x, y);
      g2.strokeStyle = me ? '#fffc' : col; g2.lineWidth = r * 0.14; g2.beginPath(); g2.arc(0, 0, r * 1.55, 0, 7); g2.stroke();
      if (mark) {  // the player's shape on the ring, so dogs never rest on colour alone
        g2.font = Fx2D.font(900, Math.max(9, r * 0.9)); g2.textAlign = 'center'; g2.textBaseline = 'middle';
        g2.lineWidth = 3; g2.strokeStyle = '#000a'; g2.strokeText(mark, 0, -r * 1.75); g2.fillStyle = col; g2.fillText(mark, 0, -r * 1.75);
      }
      g2.rotate(a);
      g2.fillStyle = '#0004'; g2.beginPath(); g2.ellipse(r * 0.1, r * 0.3, r * 1.3, r * 0.8, 0, 0, 7); g2.fill();
      const wag = Math.sin(t * (run ? 26 : 10)) * 0.5;
      g2.strokeStyle = c1; g2.lineWidth = r * 0.28; g2.lineCap = 'round';
      g2.beginPath(); g2.moveTo(-r * 0.9, 0); g2.lineTo(-r * 1.5, Math.sin(wag) * r * 0.6); g2.stroke();
      g2.fillStyle = c1; g2.beginPath(); g2.ellipse(0, 0, r * 1.05, r * 0.62, 0, 0, 7); g2.fill();
      g2.fillStyle = c2; g2.beginPath(); g2.ellipse(r * 0.55, 0, r * 0.38, r * 0.55, 0, 0, 7); g2.fill();
      g2.fillStyle = col; g2.fillRect(r * 0.35, -r * 0.5, r * 0.16, r);
      g2.fillStyle = c1; g2.beginPath(); g2.ellipse(r * 0.95, 0, r * 0.42, r * 0.36, 0, 0, 7); g2.fill();
      g2.fillStyle = c2; g2.beginPath(); g2.ellipse(r * 1.3, 0, r * 0.2, r * 0.14, 0, 0, 7); g2.fill();
      g2.fillStyle = '#111'; g2.beginPath(); g2.arc(r * 1.45, 0, r * 0.08, 0, 7); g2.fill();
      g2.fillStyle = '#1a1a1a'; g2.beginPath(); g2.ellipse(r * 0.8, -r * 0.38, r * 0.22, r * 0.12, -0.6, 0, 7); g2.ellipse(r * 0.8, r * 0.38, r * 0.22, r * 0.12, 0.6, 0, 7); g2.fill();
      g2.restore();
    }
    const rings = [];
    const hopK = [], spinK = [], shakeK = [];
    let now2d = 0;
    function draw(m, now) {
      if (!canvas.width) return;
      now2d = now;
      const d = D(), u = fw / d.W, t = now / 1000;
      const key = `${canvas.width}x${canvas.height}|${d.me}|${d.seats.map((id) => ctx.player(id)?.color).join()}|${JSON.stringify(d.pens)}|${d.meadow}|${d.season}`;
      if (key !== fieldKey) { fieldKey = key; field = null; }
      if (!field) field = drawField();
      g2.clearRect(0, 0, canvas.width, canvas.height);
      if (field) g2.drawImage(field, 0, 0);
      g2.save(); g2.beginPath(); g2.rect(ox, oy, fw, fh); g2.clip();   // everything moving stays on the meadow
      if (d.me != null && m.cd > 0) {  // steady highlight on your pen during the countdown
        const [sx, sy] = px(d.pens[d.me][0], d.pens[d.me][1]);
        g2.strokeStyle = 'rgba(255,255,255,0.65)'; g2.lineWidth = u * 0.012;
        g2.beginPath(); g2.arc(sx, sy, d.pen * u * 1.2, 0, 7); g2.stroke();
      }
      // 🟫 mud and 🍀 clover patches, the 🍀 clover bloom
      for (const [x, y, r, k, on] of m.pt || []) {
        if (!on) continue;
        const [sx, sy] = px(x, y);
        if (k === 'mud') { g2.fillStyle = '#5a3e24cc'; g2.beginPath(); g2.ellipse(sx, sy, r * u, r * u * 0.85, 0.3, 0, 7); g2.fill(); g2.fillStyle = '#ffffff22'; g2.beginPath(); g2.ellipse(sx - r * u * 0.3, sy - r * u * 0.25, r * u * 0.3, r * u * 0.15, 0.3, 0, 7); g2.fill(); }
        else { g2.fillStyle = '#6fe36faa'; g2.beginPath(); g2.arc(sx, sy, r * u * (calm() ? 1 : 1 + Math.sin(t * 4) * 0.06), 0, 7); g2.fill(); g2.font = Fx2D.font(800, r * u * 1.1); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('🍀', sx, sy); }
      }
      if (m.evt?.[0] === 'clover') { const [sx, sy] = px(m.evt[2][0], m.evt[2][1]); g2.fillStyle = '#9be36b55'; g2.beginPath(); g2.arc(sx, sy, u * 0.12, 0, 7); g2.fill(); }
      // gates rattle after a sheep hops in (#2502)
      d.pens.forEach(([qx, qy, nx, ny], k) => {
        shakeK[k] = Math.max(0, (shakeK[k] || 0) - (m.dt ?? 0.016) * 2.5);
        if (!shakeK[k]) return;
        const ang = Math.atan2(ny, nx), wob = calm() ? 0 : Math.sin(t * 45) * u * 0.006 * shakeK[k];
        for (const sg of [-1, 1]) { const a = ang + sg * 0.27 * Math.PI, [gx, gy] = px(qx + Math.cos(a) * d.pen, qy + Math.sin(a) * d.pen); g2.fillStyle = '#7a4f2a'; g2.fillRect(gx - u * 0.008 + wob, gy - u * 0.008, u * 0.016, u * 0.016); }
      });
      m.penned.forEach((n, k) => { const gk = m.golds?.[k] ?? 0; for (let j = 0; j < n; j++) { const [x, y, a] = penSpot(k, j, t); const [sx, sy] = px(x, y); sheep(sx, sy, Math.cos(a), -Math.sin(a), j < gk, u, t, j, 0.8); } });
      for (const h of m.hops) {
        const f = Math.min(1, h.f), [ex, ey] = penSpot(h.k, h.j, t);
        const [sx, sy] = px(h.x + (ex - h.x) * f, h.y + (ey - h.y) * f);
        sheep(sx, sy - Math.sin(f * Math.PI) * u * 0.05, ex - h.x, ey - h.y, h.gold, u, t, h.j, 1 + Math.sin(f * Math.PI) * 0.3, false, h.kind);
      }
      for (const s of m.sheep) {
        const [sx, sy] = px(s.x, s.y);
        if (s.gold) {  // a pulsing ring round the golden sheep, bright when it's new (#2476)
          const pulse = calm() ? 0.5 : 0.5 + Math.sin(t * 6) * 0.3, big = s.age < 2.5 ? 1 + (2.5 - s.age) * 0.8 : 1;
          g2.strokeStyle = `rgba(255,209,102,${pulse})`; g2.lineWidth = u * 0.006; g2.beginPath(); g2.arc(sx, sy, u * d.sr * 2.4 * big, 0, 7); g2.stroke();
        }
        g2.save(); g2.globalAlpha = s.grow; sheep(sx, sy, s.hx, s.hy, s.gold, u * (0.5 + s.grow * 0.5), t, s.id, 1, Math.hypot(s.vx, s.vy) > 0.12 && !s.nap, s.kind, s); g2.restore();
      }
      m.dogs.forEach((p, i) => {
        if (!p || p.gone) return;
        hopK[i] = Math.max(0, (hopK[i] || 0) - (m.dt ?? 0.016) * 3);
        spinK[i] = Math.max(0, (spinK[i] || 0) - (m.dt ?? 0.016) * 1.6);
        const [sx, sy] = px(p.x, p.y);
        dog(sx, sy, Math.abs(p.vx) + Math.abs(p.vy) > 0.02 ? p.vx : 0.001, p.vy, colorOf(i), u, i === d.me, t, Math.sin((hopK[i] || 0) * Math.PI), emblem(i), m.breeds?.[i] || 'collie', spinK[i]);
      });
      for (let j = rings.length - 1; j >= 0; j--) {
        const R = rings[j]; R.t += (m.dt ?? 0.016) / 0.45;
        const [sx, sy] = px(R.x, R.y);
        g2.strokeStyle = R.col; g2.globalAlpha = Math.max(0, 1 - R.t); g2.lineWidth = u * 0.01;
        g2.lineWidth = u * (R.mega ? 0.018 : 0.01);
        g2.beginPath(); g2.arc(sx, sy, u * (R.R || d.barkR) * Math.sqrt(R.t), 0, 7); g2.stroke();
        if (R.head != null) {  // the forward wedge: a woof carries furthest straight ahead (#2471)
          const h = R.head + (flip() ? Math.PI : 0), rr = u * (R.R || d.barkR) * 1.35 * Math.sqrt(R.t);
          g2.fillStyle = R.col; g2.globalAlpha = Math.max(0, 0.35 * (1 - R.t));
          g2.beginPath(); g2.moveTo(sx, sy); g2.arc(sx, sy, rr, h - 0.55, h + 0.55); g2.closePath(); g2.fill();
        }
        g2.globalAlpha = 1;
        if (R.t >= 1) rings.splice(j, 1);
      }
      const meDog = d.me != null ? m.dogs[d.me] : null;
      if (m.preview && meDog) { const [sx, sy] = px(meDog.x, meDog.y); g2.strokeStyle = '#ffffff77'; g2.lineWidth = u * 0.004; g2.setLineDash([u * 0.012, u * 0.01]); g2.beginPath(); g2.arc(sx, sy, u * d.barkR * (1 + ((d.megaK || 1.5) - 1) * m.chargeK), 0, 7); g2.stroke(); g2.setLineDash([]); }
      if (d.me != null && m.cd > 0) {  // gate arrows during countdown only (no flashing YOUR PEN text)
        const [qx, qy, nx, ny] = d.pens[d.me];
        g2.save();
        g2.fillStyle = colorOf(d.me);
        for (let k = 0; k < 3; k++) {
          const f = calm() ? k / 3 : ((t * 0.9 + k / 3) % 1), dist = d.pen * (1.6 - f * 1.2);
          const [ax, ay] = px(qx + nx * dist, qy + ny * dist), ang = Math.atan2(flip() ? ny : -ny, flip() ? nx : -nx), cs = u * 0.022;
          g2.save(); g2.translate(ax, ay); g2.rotate(ang); g2.beginPath(); g2.moveTo(cs, 0); g2.lineTo(-cs * 0.6, cs * 0.8); g2.lineTo(-cs * 0.2, 0); g2.lineTo(-cs * 0.6, -cs * 0.8); g2.closePath(); g2.fill(); g2.restore();
        }
        g2.restore();
      }
      if (m.target) { const [tx, ty] = px(m.target[0], m.target[1]); g2.strokeStyle = '#ffffff88'; g2.lineWidth = 2; g2.beginPath(); g2.arc(tx, ty, u * 0.015, 0, 7); g2.stroke(); }
      if (m.duskK > 0) {
        const k = m.duskK;
        g2.fillStyle = `rgba(${Math.round(255 - 200 * k)},${Math.round(140 - 90 * k)},${Math.round(60 + 60 * k)},${0.08 + 0.22 * k})`;
        g2.fillRect(0, 0, canvas.width, canvas.height);
        // lanterns on the pen gates: warm pools of light, so the pens stay easy to read at night (#2478)
        g2.save(); g2.globalCompositeOperation = 'lighter';
        d.pens.forEach(([qx, qy, nx, ny]) => {
          for (const sg of [-1, 1]) {
            const a = Math.atan2(ny, nx) + sg * 0.27 * Math.PI, [lx, ly] = px(qx + Math.cos(a) * d.pen, qy + Math.sin(a) * d.pen);
            const r = u * 0.12 * (calm() ? 1 : 1 + Math.sin(t * 7 + sg) * 0.05), gr = g2.createRadialGradient(lx, ly, 0, lx, ly, r);
            gr.addColorStop(0, `rgba(255,190,90,${0.55 * k})`); gr.addColorStop(1, 'rgba(255,150,60,0)');
            g2.fillStyle = gr; g2.beginPath(); g2.arc(lx, ly, r, 0, 7); g2.fill();
          }
        });
        g2.restore();
      }
      g2.restore();
    }
    return { canvas, draw, resize: resize2, pick, toScreen, dispose: () => canvas.remove(),
      woof: (x, y, col, mine, head, R, mega) => rings.push({ x, y, col, t: 0, head, R, mega }), hopDog: (i, spin) => { hopK[i] = 1; if (spin) spinK[i] = 1; },
      rattle: (k) => { shakeK[k] = 1; }, coat: () => {}, unit: () => fw / dpr(), box: () => { const r = dpr(); return [ox / r, oy / r, fw / r, fh / r]; },
      axes: () => (flip() ? { right: [-1, 0], fwd: [0, 1] } : { right: [1, 0], fwd: [0, -1] }) };
  }

  // ---------- the frame: advance the shared model, then let the view draw it
  // 🏆 the win show: the camera swoops to the winning pen, the winner's dog does zoomies, fireworks and confetti,
  // and a big banner — then the game-over card (held back by overDelay)
  function startWin(s) {
    const d = s.sheepdog, sc = d.tot || d.score, best = Math.max(...sc);
    let wins = d.seats.map((_, i) => i).filter((i) => sc[i] === best && best > 0);
    let text;
    if (d.team) {
      const ts = [0, 1].map((t) => d.seats.reduce((a, _, i) => a + (d.team[i] === t ? sc[i] : 0), 0));
      const wt = ts[0] === ts[1] ? null : ts[0] > ts[1] ? 0 : 1;
      wins = wt == null ? [] : d.seats.map((_, i) => i).filter((i) => d.team[i] === wt);
      text = wt == null ? '🤝 A draw!' : d.me != null && d.team[d.me] === wt ? '🏆 Your team wins!' : `🏆 Team ${'AB'[wt]} wins!`;
    } else if (!wins.length) text = '🌙 Game over';
    else if (wins.length > 1) text = wins.includes(d.me) ? '🤝 You share the win!' : '🤝 A tie!';
    else text = wins[0] === d.me ? '🏆 You win!' : `🏆 ${ctx.player(d.seats[wins[0]])?.name ?? 'They'} wins!`;
    startShow({ ms: WIN_MS, wins, text, final: true, sfx: wins.includes(d.me) ? 'fanfare' : 'cheer' });
  }
  // 🏆 a cup round won (#1 of the plan): a shorter show over the round winner's pen, then the standings card
  const ROUND_MS = 2800;
  function startRound(n, wins) {
    const d = D(); if (!d) return;
    wins = (wins || []).filter((i) => i < d.seats.length);
    const nm = (i) => (i === d.me ? 'you' : ctx.player(d.seats[i])?.name ?? '?');
    const text = !wins.length ? `🌙 Round ${n}: nobody scored` : wins.length > 1 ? `🤝 Round ${n}: a tie!` : wins[0] === d.me ? `🏆 Round ${n} is yours!` : `🏆 Round ${n}: ${nm(wins[0])}!`;
    startShow({ ms: ROUND_MS, wins, text, final: false, sfx: wins.includes(d.me) ? 'cheer' : 'dgchime', round: n });
  }
  function startShow({ ms, wins, text, final, sfx, round = null }) {
    const d = D();
    winShow = { at: performance.now(), ms, wins, text, final, round, next: 0, hop: 0, conf: !final };   // (confetti only for the cup's end)
    const wb = $('dgWin');
    if (wb) { wb.textContent = text; wb.hidden = false; wb.classList.toggle('mine', wins.includes(d?.me)); wb.classList.toggle('small', !final); }
    if (wins.length) (gl || flat)?.celebrate?.(wins[0], ms);
    if (sfx) ctx.sfx(sfx);
  }
  function stepWin(now, view) {
    if (!winShow) return;
    const d = D(), el = now - winShow.at, wb = $('dgWin');
    if (el > winShow.ms) { if (wb) wb.hidden = true; if (!winShow.final) winShow = null; return; }
    if (calm() || !winShow.wins.length) return;
    const w = unitOf(view);
    if (!winShow.conf && el > 250) {   // 🎊 confetti across the top of the meadow
      winShow.conf = true;
      const farY = view.toScreen(d.W / 2, 0.02, 2)[1] < view.toScreen(d.W / 2, d.H - 0.02, 2)[1] ? 0.02 : d.H - 0.02;   // the meadow's far edge on screen
      for (let k = 0; k < 6; k++) { const [cx, cy] = view.toScreen(d.W * (k + 0.5) / 6, farY, 2); pfx.burst(cx, cy, 10, { colors: ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#fff'], speed: [w * 0.15, w * 0.45], gravity: w * 0.9, size: w * 0.012, life: [1.2, 2.0] }); }
    }
    if (now >= winShow.next) {   // 🎆 fireworks over the winning pen(s)
      winShow.next = now + (low() ? 700 : 380);
      for (const i of winShow.wins) {
        const [px, py, nx, ny] = d.pens[i];
        const [sx, sy] = view.toScreen(px + nx * 0.08, py + ny * 0.08, 1.6);
        const fx = sx + (Math.random() - 0.5) * w * 0.25, fy = sy - w * (0.08 + Math.random() * 0.12);
        pfx.spark(fx, fy, low() ? 10 : 20, { color: Math.random() < 0.5 ? colorOf(i) : '#ffd166', speed: [w * 0.08, w * 0.3], size: [w * 0.006, w * 0.012], life: [0.6, 1.1] });
        pfx.ring(fx, fy, { r0: w * 0.01, r1: w * 0.09, color: colorOf(i), width: Math.max(2, w * 0.006), life: 0.5 });
      }
    }
    if (now >= winShow.hop) {   // 🐕 the winner's zoomies: hops and spins
      winShow.hop = now + 650;
      for (const i of winShow.wins) { view.hopDog?.(i, true); hearts(i); }
    }
  }

  function probeFrame(now, gap, pull) {
    const P = probe, cut = now - 2000;
    P.gaps.push([now, gap]); P.pulls.push([now, pull]);
    for (const a of [P.gaps, P.pulls]) while (a.length && a[0][0] < cut) a.shift();
    if (now - P.shownAt < 250) return;
    P.shownAt = now;
    const gapMax = Math.max(0, ...P.gaps.map((x) => x[1])), pullPerSec = P.pulls.reduce((p, q) => p + q[1], 0) / 2;
    const bad = window.Probe.bad;
    window.__dgProbe = { gap, gapMax, pullPerSec, jumps: P.jumps };
    window.Probe.line('sheepdog', `dog off server ${(gap * 1000).toFixed(0)}/${bad(gapMax > 0.07, (gapMax * 1000).toFixed(0))} ‰  pulled ${(pullPerSec * 1000).toFixed(0)} ‰/s  jumps ${bad(P.jumps > 0, P.jumps)}`);
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    // one clock for everything: packets are stamped with performance.now() when they land, which can be later than
    // this frame's rAF timestamp; mixing the two made "time since the packet" negative, so a finished countdown read
    // as 0.01 s left (the 1 / Herd! banner flashed), cooldown labels flickered, and sheep and dogs jumped back
    const now = performance.now();
    const d = D(), view = gl || flat;
    if (!d || !view) return;
    // ⏸ paused: the server stops, so the clock, cooldowns and my dog's prediction stop here too
    const paused = !!S.paused && S.phase === 'playing';
    if (paused && !pausedAt) pausedAt = now;
    else if (!paused && pausedAt) { if (net) net.at += now - pausedAt; pausedAt = 0; }
    const tnow = paused ? pausedAt : now;
    const src = net || { sh: d.sh, dg: d.dg, at: now, cd: d.cd ?? 0, left: d.left, pn: d.pn, bk: d.bk };
    const since0 = Math.max(0, (tnow - src.at) / 1000);   // seconds since that packet (never below 0)
    // packets come ~30/s but in bunches on a busy host: carry everything on along its velocity for a while
    const age = Math.min(0.25, since0);
    // moveDt: the real time this frame took (a slow frame at dusk must still move my dog as far as the server did,
    // or the server drags it forward with a jerk); frameDt: the same, capped, for effects and animation
    const moveDt = Math.min(0.25, (now - lastFrame) / 1000 || 0.016); lastFrame = now;
    const frameDt = Math.min(0.05, moveDt);
    if (!paused) sendTarget();

    if (pad && (pad.vx || pad.vy) && playing() && !paused && own && view.axes) {  // 🕹️ thumb-pad: run along the stick
      const { right, fwd } = view.axes(), mx = right[0] * pad.vx - fwd[0] * pad.vy, my = right[1] * pad.vx - fwd[1] * pad.vy;
      setTarget(own[0] + mx * 0.2, own[1] + my * 0.2);
    }
    if (keys.size && playing() && !paused && own && view.axes) {  // keyboard: run toward a point ahead of the dog (relative to the view)
      let kx = 0, ky = 0; for (const k of keys) { kx += KEYS[k][0]; ky += KEYS[k][1]; }
      if (kx || ky) {
        const { right, fwd } = view.axes(), mx = right[0] * kx - fwd[0] * ky, my = right[1] * kx - fwd[1] * ky, m = Math.hypot(mx, my) || 1;
        setTarget(own[0] + (mx / m) * 0.15, own[1] + (my / m) * 0.15);
      }
    }
    if (d.me != null && src.dg[d.me]) {  // my dog: same speed as the server, nudged toward the server's position
      const server = src.dg[d.me];
      if (!own) own = [...server];
      const warm = src.cd - since0 > 0;  // the countdown: my dog can run round my pen mouth (#2522)
      if (target && !paused && playing()) {
        const dashing = (src.dx?.[d.me] ?? 0) - since0 > 0;  // 💨 the server runs my dog faster now
        const pw = src.pw?.[d.me], inMud = (src.pt || []).some(([x, y, r, k, on]) => on && k === 'mud' && Math.hypot(own[0] - x, own[1] - y) < r);
        const k = (dashing ? d.dashK || 1 : 1) * (pw?.[0] === 'turbo' ? 1.3 : pw?.[0] === 'clover' ? 1.4 : 1) * (inMud ? 0.55 : 1);
        let [tx, ty] = target;
        const [hx, hy, hnx, hny] = d.pens[d.me], home = [hx + hnx * 0.2, hy + hny * 0.2];
        if (warm) { const e = Math.hypot(tx - home[0], ty - home[1]); if (e > 0.1) { tx = home[0] + (tx - home[0]) / e * 0.1; ty = home[1] + (ty - home[1]) / e * 0.1; } }
        const dx = tx - own[0], dy = ty - own[1], dd = Math.hypot(dx, dy), stp = Math.min(dd, d.speed * k * moveDt);
        if (dd > 1e-6) {
          let nx = own[0] + (dx / dd) * stp, ny = own[1] + (dy / dd) * stp;
          for (const [ox, oy, r] of d.obs || []) {  // run round a bale or the pond, the way the server does
            const ex = nx - ox, ey = ny - oy, e = Math.hypot(ex, ey) || 1e-6;
            if (e < r + d.dr) {
              let sx = -ey / e, sy = ex / e; if (sx * dx + sy * dy < 0) { sx = -sx; sy = -sy; }
              nx = ox + ex / e * (r + d.dr) + sx * stp * 0.5; ny = oy + ey / e * (r + d.dr) + sy * stp * 0.5;
            }
          }
          if (warm) { const e = Math.hypot(nx - home[0], ny - home[1]); if (e > 0.1) { nx = home[0] + (nx - home[0]) / e * 0.1; ny = home[1] + (ny - home[1]) / e * 0.1; } }
          own[0] = Math.min(d.W - d.dr, Math.max(d.dr, nx)); own[1] = Math.min(d.H - d.dr, Math.max(d.dr, ny));
        }
      }
      // reconcile with the server (carried on by its velocity): a small gap is lag, so ease it out slowly; a big one
      // (a shove, a bale) quickly; a huge one (a respawn, a new round) at once
      const sv = src.dv?.[d.me] || [0, 0], sx = server[0] + sv[0] * age, sy = server[1] + sv[1] * age;
      const gap = Math.hypot(sx - own[0], sy - own[1]);
      const kk = gap > 0.3 ? 1 : 1 - Math.exp(-moveDt * (2 + gap * 80));   // (the bigger the gap, the quicker — no sudden change of pace)
      own[0] += (sx - own[0]) * kk; own[1] += (sy - own[1]) * kk;
      if (probeOn()) {   // 🔬 a "jump": my dog moved much further this frame than it can run (a snap to the server)
        const po = probe.prevOwn, mv = po ? Math.hypot(own[0] - po[0], own[1] - po[1]) : 0;
        if (po && S.phase === 'playing' && mv > d.speed * 2.6 * moveDt + 0.01) probe.jumps++;
        probe.prevOwn = [own[0], own[1]];
        probeFrame(now, gap, gap * kk);
      }
    }
    const seen = new Set(), sheep = [];
    let pops = 0;
    for (const [id, x, y, vx, vy, gold, scared, kind] of src.sh) {
      seen.add(id);
      const ex = x + vx * age, ey = y + vy * age;
      let s = shown.get(id);
      if (!s) { s = { id, x: ex, y: ey, vx, vy, hx: vx || 1, hy: vy, born: now, gold }; shown.set(id, s); }
      if (S.phase !== 'over') {   // (over: mill() moves them)
        const kk = Math.hypot(ex - s.x, ey - s.y) > 0.25 ? 1 : 1 - Math.exp(-moveDt * 18);
        s.x += (ex - s.x) * kk; s.y += (ey - s.y) * kk; s.vx = vx; s.vy = vy;
      }
      s.gold = gold; s.kind = kind || 0;
      if (gold) { if (!goldSeen.has(id)) goldSeen.set(id, now); s.age = (now - goldSeen.get(id)) / 1000; }
      // bits from the server: 1 a woof hit it, 2 asleep, 4 in a stampede, 8 lured by a whistle
      if ((scared & 1) && !s.scared) s.spin = now;   // a woofed sheep spins round once (#2512)
      s.scared = !!(scared & 1); s.nap = !!(scared & 2); s.stamp = !!(scared & 4); s.lure = !!(scared & 8);
      if (Math.hypot(vx, vy) > 0.02) { s.hx += (vx - s.hx) * 0.15; s.hy += (vy - s.hy) * 0.15; }  // a sheep turns gently
      s.grow = Math.min(1, (now - s.born) / 350);
      s.near = 9; for (const g of src.dg) { const e = Math.hypot(g[0] - s.x, g[1] - s.y); if (e < s.near) s.near = e; }
      sheep.push(s);
    }
    for (const id of shown.keys()) if (!seen.has(id)) shown.delete(id);
    const dogs = src.dg.map((p, i) => {
      const mine = i === d.me && own, v = src.dv?.[i] || [0, 0], pos = mine ? own : [p[0] + v[0] * age, p[1] + v[1] * age];
      const prev = dogsShown[i] || { x: pos[0], y: pos[1], vx: 0, vy: 0 };
      const kd = Math.hypot(pos[0] - prev.x, pos[1] - prev.y) > 0.3 ? 1 : 1 - Math.exp(-moveDt * 18);
      const nx = mine ? pos[0] : prev.x + (pos[0] - prev.x) * kd, ny = mine ? pos[1] : prev.y + (pos[1] - prev.y) * kd;
      const vx = (nx - prev.x) / moveDt, vy = (ny - prev.y) / moveDt;   // (true speed, so the dog's heading doesn't twitch on a slow frame)
      const sm = { x: nx, y: ny, vx: prev.vx * 0.8 + vx * 0.2, vy: prev.vy * 0.8 + vy * 0.2, gone: !ctx.player(d.seats[i]) };
      dogsShown[i] = sm;
      // dust kicked up by a running dog
      if (Math.hypot(sm.vx, sm.vy) > 0.35 && !low() && now - (dustAt[i] || 0) > 90 && S.phase === 'playing') {
        dustAt[i] = now;
        const [sx, sy] = view.toScreen(sm.x, sm.y), w = unitOf(view);
        pfx.smoke(sx, sy, 1, { color: '#d9c49a', size: [w * 0.008, w * 0.014], speed: [w * 0.01, w * 0.03], life: [0.4, 0.7], rise: w * 0.02 });
      }
      return sm;
    });
    // hops: a penned sheep jumps the last bit into its pen
    for (const h of hops) h.f += frameDt / HOP;
    hops = hops.filter((h) => h.f < 1);
    const pn = (src.pn || d.pn || []).map((n, k) => Math.max(0, Math.min(PEN_SHOW, n) - hops.filter((h) => h.k === k).length));
    const left = Math.max(0, (src.left ?? d.left) - ((src.cd ?? 0) > 0 ? 0 : since0));
    const duskK = S.phase === 'playing' || S.phase === 'over' ? Math.max(0, Math.min(1, 1 - left / d.dusk)) : 0;
    const rnow = src.round ?? d.round ?? 1;
    if (rnow !== cdRound) { cdRound = rnow; if (S.phase === 'playing') { cdAt = 0; cdMin = 99; goSaid = false; goUntil = 0; } }   // 🏆 each cup round counts down again
    const cd = goSaid ? 0 : (src.cd ?? 0) - since0;   // (once "Herd!" is said, the countdown can't come back this round)
    const since = S.phase === 'playing' ? (cd <= 0 ? d.secs - left : 0) : 99;  // seconds of herding so far (never flash YOUR PEN after game over)
    if (S.phase === 'over' && !calm()) mill(sheep, frameDt);   // after the game the flock keeps grazing (#2521)
    const chargeK = charge ? Math.min(1, (now - charge) / 600) : 0;
    const m = { sheep, dogs, hops, penned: pn, golds: src.gd || d.gd, duskK, dt: frameDt, since, preview: (barkHover || chargeK > 0) && playing(),
      cd: S.phase === 'playing' ? cd : 0, target: target && playing() && (dragging || keys.size || pad) ? target : null,
      chargeK, breeds: src.br || d.br || [], pt: src.pt || d.pt || [], bone: src.bone ?? d.bone, evt: src.evt ?? d.evt, spot: src.spot ?? d.spot,
      pw: src.pw || d.pw || [], ud: src.ud || d.ud || [], score: src.sc || d.score, season: d.season || 'summer' };
    view.draw(m, now);
    stepWin(now, view);
    hud(now, { left, cd, sheep, dogs, src, view, paused });

    const fx = $('dgFx'), fg = fx?.getContext?.('2d');
    if (fg) {
      fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fx.width, fx.height);
      const r = fx.width / (fx.clientWidth || fx.width);
      pfx.step(frameDt); fg.setTransform(r, 0, 0, r, 0, 0);
      const bx = view.box?.(); fg.save(); if (bx) { fg.beginPath(); fg.rect(...bx); fg.clip(); }   // flat view: effects stay on the meadow
      pfx.begin(fg); pfx.draw(fg); pfx.end(fg);
      overlay(fg, m, view, now, { left, cd, paused });
      fg.restore();
    }
    if (!paused) ambience(m, view, now, { left, cd });

    if (S.phase === 'playing' && !paused && cd > 0) {
      const n = Math.ceil(cd);
      if (n < cdMin) { cdMin = n; cdAt = n; ctx.sfx('tick'); }
    } else if (S.phase === 'playing' && !paused && cd <= 0 && cdAt > 0 && !goSaid) {
      cdAt = 0; goSaid = true; goUntil = now + 650; ctx.sfx('good');
    }
    const banner = $('dgBanner');
    banner.hidden = !(S.phase === 'playing' && (cd > 0 || now < goUntil));
    const tc = $('dgTitle');   // 🏆 the cup: "Round 2 of 3 · 🌾 hay bales" over each round's countdown
    if (tc) {
      const showT = S.phase === 'playing' && d.cup && d.rounds && cd > 0;
      tc.hidden = !showT;
      if (showT) { const tt = `Round ${rnow} of ${d.rounds} · ${d.roundNames?.[rnow] ?? ''}`; if (tc.textContent !== tt) tc.textContent = tt; }
    }
    const bt = cd > 0 ? String(Math.ceil(cd)) : 'Herd! 🐕';
    if (banner.textContent !== bt) banner.textContent = bt;
    const clock = $('dgClock');
    if (clock) {
      const ot = src.ot ?? d.ot, rnd = src.round ?? d.round;
      clock.textContent = `${ot ? '⚡ OT' : left <= d.dusk ? '🌙' : '⏱️'} ${Math.ceil(left)}s${rnd ? ` · R${rnd}/${d.rounds}` : ''}`;
      clock.classList.toggle('dusk', left <= d.dusk && S.phase === 'playing');
      $('dgStage')?.classList.toggle('dg-final', S.phase === 'playing' && left <= 5 && left > 0);
      if (S.phase === 'playing' && !paused && left <= 5 && left > 0) {
        const n = Math.ceil(left);
        if (!tickAt || n < tickAt) { tickAt = n; ctx.sfx('tickfast'); }
      }
    }
    const btn = $('dgBark');
    if (btn && d.me != null) {
      const cool = Math.max(0, (src.bk?.[d.me] ?? 0) - since0);
      btn.disabled = !playing() || !d.barkOn || cool > 0.05;
      const lbl = chargeK > 0 ? (chargeK >= 1 ? '📣 MEGA!' : `📣 ${'▮'.repeat(Math.ceil(chargeK * 4))}`) : cool > 0.05 ? `🗣️ ${cool.toFixed(1)}s` : '🗣️ Woof!';
      if (btn.textContent !== lbl) btn.textContent = lbl;
      btn.style.setProperty('--cd', String(cool / d.barkCd));
      btn.classList.toggle('ready', cool <= 0.05 && playing());
    }
    const wb = $('dgWhistle');
    if (wb && d.me != null) {
      const cool = Math.max(0, (src.wh?.[d.me] ?? 0) - since0);
      wb.hidden = !d.whistleOn; wb.disabled = !playing() || cool > 0.05;
      const lbl = cool > 0.05 ? `🎵 ${cool.toFixed(0)}` : '🎵';
      if (wb.textContent !== lbl) wb.textContent = lbl;
    }

    if (musicOn && S.phase === 'playing' && !paused && cd <= 0 && left > 0) {  // 🎶 a light pastoral beat, quicker at dusk and in the last 10 s
      const bpm = left <= 10 ? 168 : left <= d.dusk ? 136 : 104;
      if (!beatAt || now - beatAt > 400) beatAt = now;   // (a fresh start, or the tab slept)
      if (now >= beatAt) { beatAt += 60000 / bpm / 2; ctx.sfx('dgbeat', beatN++); }
    } else beatAt = 0;
    if (S.phase === 'playing') sendBreed();
    const db = $('dgDash');
    if (db && d.me != null) {
      const cool = Math.max(0, (src.ds?.[d.me] ?? 0) - since0);
      db.disabled = !playing() || cool > 0.05;
      const lbl = cool > 0.05 ? `💨 ${cool.toFixed(1)}` : '💨 <span class="dg-lbl">Dash</span>';
      if (db.innerHTML !== lbl) db.innerHTML = lbl;
    }
  }

  // ---------- after the game: the flock grazes on, slowly (#2521)
  function mill(sheep, dt) {
    const d = D();
    for (const s of sheep) {
      if (s.nap) { s.vx = s.vy = 0; continue; }
      s.wd = (s.wd ?? Math.random() * 6.28) + (Math.random() - 0.5) * dt * 3;
      const go = Math.sin(performance.now() / 1700 + s.id) > 0.2 ? 0.035 : 0;   // graze a while, amble a while
      s.vx = Math.cos(s.wd) * go; s.vy = Math.sin(s.wd) * go;
      s.x = Math.min(d.W - 0.05, Math.max(0.05, s.x + s.vx * dt)); s.y = Math.min(d.H - 0.05, Math.max(0.05, s.y + s.vy * dt));
      if (go) { s.hx += (s.vx - s.hx) * 0.1; s.hy += (s.vy - s.hy) * 0.1; }
    }
  }

  // ---------- particles that come and go: weather, fireflies, butterflies, skids, stampede dust (#2493, #2496, #2511, #2518)
  function ambience(m, view, now, { left, cd }) {
    const d = D(), w = view.canvas.clientWidth || 300, h = view.canvas.clientHeight || 300, dt = m.dt, busy = low() || calm();
    // 🍂 🌸 ❄️ the season: leaves, petals or snow drifting down the screen
    const kind = { autumn: 'leaf', spring: 'petal', winter: 'snow' }[m.season];
    if (kind && !calm()) {
      const want = low() ? 10 : kind === 'snow' ? 46 : 18;
      while (weather.length < want) weather.push({ x: Math.random() * w, y: Math.random() * -h, vy: (kind === 'snow' ? 18 : 26) + Math.random() * 20, sw: Math.random() * 6, r: Math.random() * 6, kind });
      for (const p of weather) { p.y += p.vy * dt; p.x += Math.sin(now / 900 + p.sw) * 12 * dt; p.r += dt * 2; if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; } }
    } else weather = [];
    // 🌙 fireflies over the grass at dusk
    if (m.duskK > 0.15 && !busy) {
      while (fireflies.length < 22) fireflies.push({ x: Math.random() * d.W, y: Math.random() * d.H, a: Math.random() * 6.28, ph: Math.random() * 6.28 });
      for (const f of fireflies) { f.a += (Math.random() - 0.5) * dt * 3; f.x = Math.min(d.W, Math.max(0, f.x + Math.cos(f.a) * 0.03 * dt)); f.y = Math.min(d.H, Math.max(0, f.y + Math.sin(f.a) * 0.03 * dt)); }
    } else fireflies = [];
    if (S.phase !== 'playing' || cd > 0 || busy) return;
    m.dogs.forEach((p, i) => {
      if (!p || p.gone) return;
      const sp = Math.hypot(p.vx, p.vy), hd = Math.atan2(p.vy, p.vx);
      // 🐾 a sharp turn at speed: a skid puff and a pair of pawprints
      if (sp > 0.3 && turnPrev[i] != null) {
        let dh = hd - turnPrev[i]; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
        if (Math.abs(dh) > 0.12 && now - (skidAt[i] || 0) > 260) {
          skidAt[i] = now;
          const [sx, sy] = view.toScreen(p.x, p.y);
          pfx.smoke(sx, sy, 3, { color: m.season === 'winter' ? '#ffffff' : '#cfe3a0', size: [w * 0.006, w * 0.012], speed: [w * 0.02, w * 0.06], life: [0.3, 0.5] });
          if (i === d.me) pfx.text(sx, sy, '🐾', { size: Math.max(9, w * 0.022), ms: 900, rise: 0 });
        }
      }
      turnPrev[i] = sp > 0.1 ? hd : turnPrev[i];
      // 🦋 a dog dashing through the flowers flushes a butterfly now and then
      if (sp > 0.3 && Math.random() < dt * 0.35 && m.season !== 'winter') {
        const [sx, sy] = view.toScreen(p.x, p.y, 0.3);
        pfx.text(sx + (Math.random() - 0.5) * w * 0.05, sy, m.season === 'autumn' ? '🍂' : '🦋', { size: Math.max(10, w * 0.026), ms: 1400 });
      }
    });
    // 🐂 dust boiling up round a stampede
    for (const s of m.sheep) if (s.stamp && Math.random() < dt * 6) {
      const [sx, sy] = view.toScreen(s.x, s.y);
      pfx.smoke(sx, sy, 1, { color: '#c9b48a', size: [w * 0.012, w * 0.024], speed: [w * 0.01, w * 0.04], life: [0.5, 0.9], rise: w * 0.03 });
    }
  }

  // ---------- drawn over the meadow: pen score signs, 💤, ♪, the spotlight pen, the herding hint, weather, fireflies
  function overlay(g, m, view, now, { left, cd }) {
    const d = D(), w = unitOf(view), t = now / 1000, u = w / 300;
    g.save();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    // 🌙 fireflies
    for (const f of fireflies) {
      const [x, y] = view.toScreen(f.x, f.y, 0.5), a = Math.max(0, Math.sin(t * 2.4 + f.ph)) * m.duskK;
      if (a < 0.05) continue;
      const gr = g.createRadialGradient(x, y, 0, x, y, 6 * u); gr.addColorStop(0, `rgba(255,240,140,${a})`); gr.addColorStop(1, 'rgba(255,220,80,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 6 * u, 0, 7); g.fill();
    }
    // 🌙 a moon rising in the corner of the flat view (the 3D sky has its own)
    if (!gl && m.duskK > 0) {
      const mx = w * 0.86, my = 30 * u + (1 - m.duskK) * 30 * u;
      g.globalAlpha = Math.min(1, m.duskK * 1.5); g.fillStyle = '#fff6d0'; g.shadowColor = '#fff3b0'; g.shadowBlur = 18 * u;
      g.beginPath(); g.arc(mx, my, 13 * u, 0, 7); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#e8dcae'; g.beginPath(); g.arc(mx - 4 * u, my - 3 * u, 2.5 * u, 0, 7); g.arc(mx + 4 * u, my + 4 * u, 1.8 * u, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    // pen signboards with the live score (#2513), the 🎵 spotlight / 🔥 hot pen
    d.pens.forEach(([px, py, nx, ny], i) => {
      // (3D: on a post behind the pen; flat: just inside the meadow, in front of the gate)
      const [x, y] = gl ? view.toScreen(px - nx * 0.02, py - ny * 0.02, 1.15) : view.toScreen(px + nx * (d.pen + 0.045), py + ny * (d.pen + 0.045)), sc = m.score?.[i] ?? 0;
      const lit = m.spot === i && d.events === 'spotlight', hot = m.evt?.[0] === 'hot' && m.evt[2][0] === i;
      if (lit || hot) {
        const [cx, cy] = view.toScreen(px, py, 0), pulse = calm() ? 0.6 : 0.5 + Math.sin(t * 6) * 0.25;
        g.strokeStyle = hot ? `rgba(255,110,60,${pulse})` : `rgba(255,220,90,${pulse})`; g.lineWidth = 4 * u;
        g.beginPath(); g.arc(cx, cy, d.pen * w * 0.9, 0, 7); g.stroke();
      }
      const label = `${sc}${lit ? ' ×2' : ''}${hot ? ' 🔥' : ''}`;
      g.font = `900 ${Math.round(11 * u + 3)}px system-ui, sans-serif`;
      const bw = (g.measureText?.(label)?.width ?? label.length * 7 * u) + 12 * u, bh = 16 * u + 2;
      g.fillStyle = '#7a4f2a'; g.fillRect(x - 1.2 * u, y, 2.4 * u, 9 * u);   // the post
      g.fillStyle = '#a87445'; g.strokeStyle = '#5b3a1e'; g.lineWidth = 1.5 * u;
      g.beginPath(); g.roundRect?.(x - bw / 2, y - bh / 2, bw, bh, 3 * u); g.fill(); g.stroke();
      g.fillStyle = colorOf(i); g.fillRect(x - bw / 2, y + bh / 2 - 3 * u, bw, 3 * u);
      g.fillStyle = '#fff8e8'; g.fillText(label, x, y);
    });
    // 💤 over napping sheep, ♪ over lured ones, 🏮 over an underdog's dog
    g.font = `800 ${Math.round(9 * u + 3)}px system-ui, sans-serif`;
    for (const s of m.sheep) {
      if (s.nap) { const [x, y] = view.toScreen(s.x, s.y, 0.7), k = (t * 0.8 + s.id * 0.37) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#ffffff'; g.fillText('z', x + k * 8 * u, y - k * 14 * u); g.font = `800 ${Math.round(6 * u + 3)}px system-ui`; g.fillText('z', x + 5 * u + k * 6 * u, y - 6 * u - k * 10 * u); g.font = `800 ${Math.round(9 * u + 3)}px system-ui, sans-serif`; g.globalAlpha = 1; }
      if (s.lure) { const [x, y] = view.toScreen(s.x, s.y, 0.8); g.fillStyle = '#fff'; g.fillText('♪', x + Math.sin(t * 5 + s.id) * 4 * u, y - 4 * u); }
    }
    m.dogs.forEach((p, i) => { if (p && !p.gone && m.ud?.[i]) { const [x, y] = view.toScreen(p.x, p.y, 1.3); g.fillText('🏮', x, y - 6 * u); } });
    // 🦴 the bone (a glowing treat), 🍀 the clover-bloom patch
    if (m.bone) { const [x, y] = view.toScreen(m.bone[0], m.bone[1], 0.3); g.shadowColor = '#fff2a0'; g.shadowBlur = calm() ? 8 : 8 + Math.sin(t * 6) * 6; g.font = `${Math.round(14 * u + 4)}px system-ui`; g.fillText('🦴', x, y - Math.abs(Math.sin(t * 3)) * 3 * u); g.shadowBlur = 0; }
    // 💡 the herding hint (#2517): loop round behind the nearest sheep, then drive it home (first 10 s, hints on)
    if (S.hintsOk && d.me != null && S.phase === 'playing' && cd <= 0 && m.since < 10 && m.dogs[d.me]) {
      const me = m.dogs[d.me], [px, py, nx, ny] = d.pens[d.me];
      const s = m.sheep.filter((q) => !q.nap && q.kind !== 4).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
      if (s) {
        const ux = s.x - px, uy = s.y - py, ul = Math.hypot(ux, uy) || 1, bx = s.x + ux / ul * 0.1, by = s.y + uy / ul * 0.1;
        const side = (me.x - s.x) * -uy / ul + (me.y - s.y) * ux / ul > 0 ? 1 : -1, cxp = s.x - uy / ul * 0.16 * side, cyp = s.y + ux / ul * 0.16 * side;
        const P = (x, y) => view.toScreen(x, y, 0.05), a0 = P(me.x, me.y), a1 = P(cxp, cyp), a2 = P(bx, by), b1 = P(px + nx * 0.03, py + ny * 0.03);
        g.globalAlpha = Math.min(1, (10 - m.since) / 3) * 0.85; g.setLineDash([5 * u, 5 * u]); g.lineDashOffset = calm() ? 0 : -t * 20;
        g.strokeStyle = '#ffffff'; g.lineWidth = 2.2 * u;
        g.beginPath(); g.moveTo(...a0); g.quadraticCurveTo(...a1, ...a2); g.stroke();
        g.strokeStyle = colorOf(d.me); g.beginPath(); g.moveTo(...a2); g.lineTo(...b1); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#fff'; g.font = `800 ${Math.round(8 * u + 4)}px system-ui, sans-serif`; g.fillText('get behind ↻', a2[0], a2[1] - 12 * u);
        g.globalAlpha = 1;
      }
    }
    // 🌬️ gusty wind: streaks blowing across the meadow
    if (m.evt?.[0] === 'wind' && !calm()) {
      const [wx_, wy_] = m.evt[2];
      g.strokeStyle = '#ffffff55'; g.lineWidth = 1.5 * u;
      for (let k = 0; k < 9; k++) {
        const ph = ((t * 0.5 + k * 0.37) % 1), bx = ((k * 0.61) % 1) * d.W, by = ((k * 0.29) % 1) * d.H;
        const x0 = bx + wx_ * (ph - 0.5) * 0.6, y0 = by + wy_ * (ph - 0.5) * 0.6;
        const a0 = view.toScreen(x0, y0, 0.4), a1 = view.toScreen(x0 + wx_ * 0.08, y0 + wy_ * 0.08, 0.4);
        g.globalAlpha = Math.sin(ph * Math.PI); g.beginPath(); g.moveTo(...a0); g.lineTo(...a1); g.stroke();
      }
      g.globalAlpha = 1;
    }
    // 🍂 🌸 ❄️ weather
    for (const p of weather) {
      g.save(); g.translate(p.x, p.y); g.rotate(p.r);
      if (p.kind === 'snow') { g.fillStyle = '#ffffffd8'; g.beginPath(); g.arc(0, 0, 1.6 * u, 0, 7); g.fill(); }
      else { g.fillStyle = p.kind === 'leaf' ? ['#d9822b', '#c4502a', '#e3b04b'][Math.floor(p.sw) % 3] : '#ffb7c9'; g.beginPath(); g.ellipse(0, 0, 3.2 * u, 1.7 * u, 0, 0, 7); g.fill(); }
      g.restore();
    }
    g.restore();
  }

  // ---------- the top bar extras: rush pill, golden badge, dusk bell, pen-threat edge, side-pen hint
  function hud(now, { left, cd, sheep, dogs, src, view, paused }) {
    const d = D(), live = S.phase === 'playing' && cd <= 0 && !paused;
    const rush = $('dgRush');
    if (rush) {  // 🐑 ×3 RUSH! while my pens keep coming within the flock window, draining as it runs out
      const k = 1 - (now - rushAt) / 1600;
      rush.hidden = !(rushN >= 2 && k > 0 && S.phase === 'playing');
      if (!rush.hidden) { rush.textContent = `🐑 ×${rushN} RUSH!`; rush.style.setProperty('--left', String(Math.max(0, k))); }
    }
    const gb = $('dgGold'); if (gb) gb.hidden = !(S.phase === 'playing' && sheep.some((s) => s.gold));
    // 🎲 the meadow event or 🎵 the spotlight pen, and my 🦴 / 🍀 power, as chips over the meadow
    const ev = $('dgEvt'), evt = src.evt ?? d.evt, spot = src.spot ?? d.spot;
    if (ev) {
      let txt = '';
      if (S.phase === 'playing' && evt) txt = { clover: '🍀 Clover bloom', wind: '🌬️ Gusty wind', hot: `🔥 Hot pen: ${nameOf(evt[2][0])}` }[evt[0]] + ` ${Math.ceil(evt[1])}s`;
      else if (S.phase === 'playing' && d.events === 'spotlight' && spot != null) txt = `🎵 ×2: ${spot === d.me ? 'YOUR pen' : nameOf(spot)}${src.spotIn != null && src.spotIn <= 3 ? ' — moving!' : ''}`;
      ev.hidden = !txt; if (txt && ev.textContent !== txt) ev.textContent = txt;
      ev.classList.toggle('mine', spot === d.me && d.events === 'spotlight');
    }
    const pwc = $('dgPw'), pw = d.me != null ? (src.pw || d.pw || [])[d.me] : null;
    if (pwc) {
      const txt = S.phase === 'playing' && pw ? `${{ turbo: '🦴 Turbo paws', boom: '🦴 Booming bark', tight: '🦴 Tight flock', clover: '🍀 Clover speed' }[pw[0]]} ${Math.ceil(pw[1])}s` : '';
      pwc.hidden = !txt; if (txt && pwc.textContent !== txt) pwc.textContent = txt;
    }
    // 🏆 my best at these rules on this device (#2510)
    const bb = $('dgBest');
    if (bb) {
      let label = '';
      if (d.me != null && S.roundRecord) {   // (looked up once per record, not every frame)
        if (bestFor !== S.roundRecord) { bestFor = S.roundRecord; try { bestText = Profile.bestLabel('sheepdog', S.roundRecord) || ''; } catch { bestText = ''; } }
        label = bestText;
      }
      bb.hidden = !label || S.phase !== 'playing'; if (label && bb.textContent !== `🏆 Best ${label}`) bb.textContent = `🏆 Best ${label}`;
    }
    // 🏆 the cup: standings between rounds
    const st = $('dgStand'), between = src.between ?? d.between;
    if (st) {
      const leftBreak = between == null ? 0 : between - (src.between != null ? Math.max(0, (now - src.at) / 1000) : 0);
      const show = S.phase === 'playing' && between != null && d.standings && leftBreak < (d.cupBreak || 8) - ROUND_MS / 1000 - 0.2;   // (after the round's show)
      st.hidden = !show;
      if (show && st.dataset.round !== String(d.round)) {
        st.dataset.round = String(d.round);
        standingsCard(st, d.standings, { title: `🏆 After round ${d.round} of ${d.rounds}`, note: d.round + 1 === d.rounds ? 'Next: 🌙 the dusk frenzy — every sheep doubles!' : 'Next pasture in a moment… (pens move round)' });
      }
    }
    if (S.phase === 'playing' && left <= d.dusk && left > 0 && !duskRung) { duskRung = true; ctx.sfx('dgchime'); }
    if (S.phase !== 'playing') duskRung = false;
    // side pen on an upright screen: say where it is once, at the countdown (#2480)
    if (S.phase === 'playing' && cd > 0 && !sideHinted && d.me != null) {
      sideHinted = true;
      const [px, py, nx] = d.pens[d.me];
      if (nx !== 0) {
        const [sx] = view.toScreen(px, py, 0), cw = view.canvas.clientWidth || 300;
        if (sx < cw * 0.3) Kit.callout('Your pen is on the left ⬅️', 'cool', { ms: 2000, placement: 'dg-note' });
        else if (sx > cw * 0.7) Kit.callout('Your pen is on the right ➡️', 'cool', { ms: 2000, placement: 'dg-note' });
      }
    }
    // ⚠️ a rival herding at my pen's mouth, or taking the lead from me at dusk: a pulse on that edge (#2485)
    const th = $('dgThreat');
    if (th && d.me != null) {
      let side = null;
      if (live) {
        const [px, py] = d.pens[d.me];
        const near = sheep.filter((s) => Math.hypot(s.x - px, s.y - py) < 0.3).length;
        dogs.forEach((g, i) => {
          if (i === d.me || !g || g.gone || side || !near || Math.hypot(g.x - px, g.y - py) > 0.28) return;
          const [sx, sy] = view.toScreen(g.x, g.y, 0), cw = view.canvas.clientWidth || 300, ch = view.canvas.clientHeight || 300;
          const ox = sx / cw - 0.5, oy = sy / ch - 0.5;
          side = Math.abs(ox) > Math.abs(oy) ? (ox < 0 ? 'left' : 'right') : (oy < 0 ? 'top' : 'bottom');
        });
        const sc = src.sc || d.score, first = sc[d.me] >= Math.max(...sc) && sc[d.me] > 0;
        if (wasFirst && !first && left <= d.dusk) { threatUntil = now + 1500; ctx.buzz?.([30, 40, 30]); }
        wasFirst = first;
      }
      if (!side && now < threatUntil) side = 'all';
      th.hidden = !side;
      if (side) th.dataset.side = side;
    }
  }

  // ---------- the fast channel: positions, scores, and numbered events (pens, woofs, golden sheep)
  function fast(data) {
    const d = D();
    const previousRound = net?.round ?? d?.round;
    if ((data.between != null && net?.between == null) ||
        (data.round != null && previousRound != null && data.round !== previousRound)) {
      target = null; dirty = false;
    }
    if (data.round != null && previousRound != null && data.round !== previousRound) {
      own = null; dogsShown = [];
    }
    net = { ...data, at: performance.now() };
    const view = gl || flat;
    if (!d || !view) { if (d) renderSeats(data.tot || data.sc, data.pn); return; }
    const w = unitOf(view);
    const top = Math.max(0, ...(data.ev || []).map((e) => e[0]));
    if (top < lastSeq) lastSeq = 0;  // a rematch numbers its events from 1 again
    // sheep penned in the same packet: the last one takes the pen's newest spot, the ones before it the spots below
    const later = {};
    for (const [seq, kind, k] of data.ev || []) if (seq > lastSeq && kind === 'pen') later[k] = (later[k] || 0) + 1;
    const soundOk = S.phase === 'playing' && !S.paused;
    for (const [seq, kind, ...a] of data.ev || []) {
      if (seq <= lastSeq) continue;
      const fresh = lastSeq > 0 || seq <= 1;  // a page opened mid-game doesn't replay old events
      lastSeq = seq;
      if (!fresh) continue;
      if (kind === 'pen') {
        const [k, x, y, worth, code] = a, [sx, sy] = view.toScreen(x, y, 0.5), gold = code === 1;
        later[k] = (later[k] || 1) - 1;
        hops.push({ k, x, y, gold, kind: code > 1 ? code - 1 : 0, f: 0, j: Math.max(0, Math.min(PEN_SHOW, (data.pn?.[k] ?? 1) - later[k]) - 1) });
        if (k === d.me || gold) pfx.text(sx, sy - w * 0.03, `+${worth}`, { kind: gold ? 'gold' : 'good', size: Math.max(14, w * (gold ? 0.06 : 0.042)) });
        pfx.smoke(sx, sy, 5, { color: '#fffdf5', size: [w * 0.01, w * 0.02], speed: [w * 0.04, w * 0.12] });
        if (gold) pfx.spark(sx, sy, 24, { color: '#ffd166', speed: [w * 0.1, w * 0.45], size: [w * 0.005, w * 0.01] });
        view.rattle?.(k);   // the gate rattles and the flag puffs (#2502)
        if (code === 6 || gold) { view.hopDog?.(k, true); hearts(k); }   // zoomies on a big play (#2503)
        if (k === d.me) {
          const t = performance.now();
          rushN = t - rushAt < 1600 ? rushN + 1 : 1; rushAt = t;   // the server's FLOCK_WINDOW (#2468)
          if (rushN === 4) { view.hopDog?.(k, true); hearts(k); }
          if (soundOk) { ctx.sfx(gold ? 'pickup' : 'dgpen', rushN); ctx.buzz?.(20); }
        }
      } else if (kind === 'bark') {
        const [k, x, y, hit, head, mega, R] = a, [sx, sy] = view.toScreen(x, y, 1.2);
        view.woof?.(x, y, k === d.me ? '#ffffff' : colorOf(k), k === d.me, head, R || d.barkR, !!mega);
        if (mega) { pfx.text(sx, sy - w * 0.07, '📣', { size: Math.max(18, w * 0.06), ms: 700 }); if (soundOk) ctx.sfx('dgmega'); }
        // wool tufts fly off the sheep a woof hits (#2518)
        if (hit > 0 && !low()) for (const s of shown.values()) if (Math.hypot(s.x - x, s.y - y) < (R || d.barkR) && Math.random() < 0.5) {
          const [qx, qy] = view.toScreen(s.x, s.y, 0.5);
          pfx.smoke(qx, qy, 1, { color: s.gold ? '#ffd166' : '#ffffff', size: [w * 0.005, w * 0.01], speed: [w * 0.04, w * 0.1], life: [0.4, 0.8] });
        }
        view.hopDog?.(k);
        if (hit > 0 && !low()) pfx.smoke(sx, sy, Math.min(8, 2 + hit), { color: '#fffdf5', size: [w * 0.008, w * 0.016], speed: [w * 0.05, w * 0.16], life: [0.35, 0.7] });
        if (k === d.me) {
          pfx.text(sx, sy - w * 0.03, 'WOOF!', { color: '#fff', size: Math.max(12, w * 0.034), ms: 550 });
          if (soundOk) { ctx.sfx('dgwoof', k); ctx.buzz?.(35); }
        }
      } else if (kind === 'bump') {  // two dogs jostle (#2472)
        const [i, j, x, y] = a, [sx, sy] = view.toScreen(x, y, 0.4);
        pfx.smoke(sx, sy, 4, { color: '#d9c49a', size: [w * 0.008, w * 0.016], speed: [w * 0.03, w * 0.09] });
        if (i === d.me || j === d.me) {
          if (soundOk) { ctx.sfx('puck', 1); ctx.buzz?.(25); }
        }
      } else if (kind === 'dash') {  // 💨 a burst of dust behind the dog
        const [k, x, y] = a, [sx, sy] = view.toScreen(x, y, 0.2);
        pfx.smoke(sx, sy, 7, { color: '#e6d3a8', size: [w * 0.01, w * 0.02], speed: [w * 0.04, w * 0.12], life: [0.3, 0.6] });
        if (k === d.me && soundOk) { ctx.sfx('whoosh'); ctx.buzz?.(15); }
      } else if (kind === 'special') {
        const sp = a[0] || S?.settings?.special;
        Kit.callout(sp === 'bell' ? '🔔 The bellwether is back' : sp === 'goat' ? '🐐 The goat is back — keep it away from your pen!' : '🐏 The ram is back: worth 2', 'cool', { ms: 1300, placement: 'dg-note' });
        if (sp === 'goat' && soundOk) ctx.sfx('dggoat');
      } else if (kind === 'out') {  // 🐐 / 🦝 sheep jump back out of a pen
        const [k, n] = a, [px, py] = d.pens[k], [sx, sy] = view.toScreen(px, py, 0.6);
        pfx.text(sx, sy - w * 0.04, `-${n} 🐑`, { kind: 'bad', size: Math.max(14, w * 0.045) });
        pfx.smoke(sx, sy, 6, { color: '#fffdf5', size: [w * 0.01, w * 0.02], speed: [w * 0.05, w * 0.14] });
        view.rattle?.(k);
        if (soundOk) ctx.sfx(a[2] === -1 ? 'dggoat' : 'dgbaa');
        if (k === d.me) ctx.buzz?.([40, 30, 40]);
      } else if (kind === 'whistle') {
        const [k, x, y] = a, [sx, sy] = view.toScreen(x, y, 1.1);
        for (let j = 0; j < 3; j++) pfx.text(sx + (j - 1) * w * 0.03, sy - w * 0.02, j === 1 ? '♫' : '♪', { color: '#fff', size: Math.max(12, w * 0.035), ms: 800 });
        if (soundOk && (k === d.me || Math.hypot(x - (dogsShown[d.me]?.x ?? 9), y - (dogsShown[d.me]?.y ?? 9)) < 0.5)) ctx.sfx('dgwhistle');
      } else if (kind === 'stampede') {
        const [x, y, n] = a, [sx, sy] = view.toScreen(x, y, 0.3);
        Kit.callout(`🐂 STAMPEDE! ${n} sheep thunder across the meadow`, 'gold', { ms: 1500, placement: 'dg-note' });
        pfx.smoke(sx, sy, 12, { color: '#c9b48a', size: [w * 0.015, w * 0.03], speed: [w * 0.05, w * 0.15], life: [0.6, 1.1] });
        pfx.shake?.(4);
        if (soundOk) ctx.sfx('dgrumble');
        ctx.buzz?.([20, 20, 20, 20, 20]);
      } else if (kind === 'wake') {
        const s = shown.get(a[0]);
        if (s) { const [sx, sy] = view.toScreen(s.x, s.y, 0.8); pfx.text(sx, sy - w * 0.02, '❗', { size: Math.max(12, w * 0.035), ms: 600 }); }
      } else if (kind === 'mega') {
        if (soundOk) ctx.sfx('dgrumble');
      } else if (kind === 'evt') {
        if (a[0] && soundOk) ctx.sfx('dgchime');
      } else if (kind === 'spotwarn') {
        Kit.callout('🎵 The ×2 pen moves in 3…', 'cool', { ms: 1400, placement: 'dg-note' });
        if (soundOk) ctx.sfx('dgchime');
      } else if (kind === 'spot') {
        const [k] = a;
        Kit.callout(k === d.me ? '🎵 YOUR pen counts ×2 now!' : `🎵 ×2 now: ${nameOf(k)}'s pen`, k === d.me ? 'gold' : 'cool', { ms: 1400, placement: 'dg-note' });
      } else if (kind === 'bone') {
        if (soundOk) ctx.sfx('tag');
      } else if (kind === 'treat') {
        const [k, what] = a, p = dogsShown[k];
        if (p) { const [sx, sy] = view.toScreen(p.x, p.y, 1); pfx.spark(sx, sy, 14, { color: '#fff2a0', speed: [w * 0.05, w * 0.2], size: [w * 0.004, w * 0.009] }); }
        if (k === d.me) { Kit.callout({ turbo: '🦴 Turbo paws! +30% speed', boom: '🦴 Booming bark! Woof ready, extra wide', tight: '🦴 Tight flock! Sheep near you bunch up' }[what], 'gold', { ms: 1500, placement: 'dg-note' }); if (soundOk) ctx.sfx('dgtreat'); }
      } else if (kind === 'clover') {
        const [k, x, y] = a, [sx, sy] = view.toScreen(x, y, 0.2);
        pfx.spark(sx, sy, 12, { color: '#7be07b', speed: [w * 0.04, w * 0.14], size: [w * 0.004, w * 0.009] });
        if (k === d.me) { pfx.text(sx, sy - w * 0.04, '🍀 Speed!', { color: '#9cf09c', size: Math.max(12, w * 0.04) }); if (soundOk) ctx.sfx('pickup'); }
      } else if (kind === 'mud') {
        const [k, x, y] = a, [sx, sy] = view.toScreen(x, y, 0.1);
        pfx.smoke(sx, sy, 2, { color: '#6b4a2a', size: [w * 0.006, w * 0.012], speed: [w * 0.03, w * 0.08], life: [0.3, 0.6] });
      } else if (kind === 'ot') {
        Kit.callout('⚡ GOLDEN OVERTIME! First to pen the golden sheep wins', 'gold', { ms: 2200, placement: 'dg-note' });
        if (soundOk) ctx.sfx('dgchime');
      } else if (kind === 'round') {
        if (soundOk) startRound(a[0], a[1]);
      } else if (kind === 'emote') {
        view.hopDog?.(a[0], true); hearts(a[0]);
      } else if (kind === 'breed') {
        view.coat?.(a[0], a[1]);
      } else if (kind === 'gold') {
        Kit.callout('✨ A golden sheep! Worth 3', 'gold', { ms: 1300, placement: 'dg-note' });
        if (soundOk) ctx.sfx('tag');
      }
    }
    renderSeats(data.tot || data.sc, data.pn);
  }

  function renderSeats(sc, pn) {
    const d = D(), box = $('dgSeats'); if (!box) return;
    const key = JSON.stringify([sc, pn, d.seats, d.me, d.seats.map((id) => ctx.player(id)?.name ?? '')]);
    if (key === seatsKey) return;  // the fast channel sends scores ~30 times a second: rebuild only on a change
    seatsKey = key;
    box.innerHTML = '';
    const ts = d.team ? [0, 1].map((t) => d.seats.reduce((a, _, i) => a + (d.team[i] === t ? sc[i] : 0), 0)) : null;
    const order = d.seats.map((_, i) => i).sort((a, b) => (ts ? ts[d.team[b]] - ts[d.team[a]] || d.team[a] - d.team[b] : 0) || sc[b] - sc[a]);
    const best = Math.max(...sc);
    let lastTeam = null;
    for (const i of order) {
      if (ts && d.team[i] !== lastTeam) {  // 👥 a header with the team's total (#2465)
        lastTeam = d.team[i];
        const t = lastTeam, hd = ctx.el('div', 'dg-team' + (d.me != null && d.team[d.me] === t ? ' dg-me' : ''));
        hd.append(ctx.el('span', 'grow', `${ts[t] > ts[1 - t] ? '👑 ' : ''}👥 Team ${'AB'[t]}${d.me != null && d.team[d.me] === t ? ' (yours)' : ''}`), ctx.el('b', 'dg-num', String(ts[t])));
        box.append(hd);
      }
      const p = ctx.player(d.seats[i]);
      const row = ctx.el('div', 'seat-row' + (i === d.me ? ' dg-me' : ''));
      const dot = ctx.el('span', 'mini-disc'); dot.style.background = p?.color ?? '#888';
      const slam = prevSc && sc[i] > (prevSc[i] ?? 0);
      row.append(dot, ctx.el('span', 'grow', `${!ts && sc[i] === best && best > 0 ? '👑 ' : ''}${p?.name ?? 'left'}${i === d.me ? ' (you)' : ''}`),
        ctx.el('span', 'dg-pn', `🐑×${pn?.[i] ?? 0}`), ctx.el('b', 'dg-num' + (slam ? ' slam' : ''), String(sc[i])));
      if (d.me == null) {  // 👁️ a spectator taps a player to watch from their pen (#2484)
        row.classList.add('dg-follow'); row.classList.toggle('dg-me', i === follow);
        row.tabIndex = 0; row.setAttribute('role', 'button');
        const pick = () => { follow = follow === i ? null : i; seatsKey = ''; renderSeats(sc, pn); if (gl) resize(); };
        row.onclick = pick; row.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
      }
      box.append(row);
    }
    const mine = $('dgMine');
    if (mine) {
      const lead = order[0];
      let gap = '';
      if (!ts && d.me != null && d.seats.length > 1 && best > 0) {
        const my = sc[d.me], second = order[1] != null ? sc[order[1]] : 0;
        if (my === best && my > second) gap = ` 👑 +${my - second}`;
        else if (my < best) gap = ` 🎯 -${best - my}`;
      }
      mine.textContent = ts ? (d.me != null ? `${'AB'[d.team[d.me]]} ${ts[d.team[d.me]]}·${'AB'[1 - d.team[d.me]]} ${ts[1 - d.team[d.me]]}` : `A ${ts[0]}·B ${ts[1]}`)
        : d.me != null ? `🐑 ${sc[d.me]}${gap}`
        : follow != null ? `👁️ Watching ${ctx.player(d.seats[follow])?.name ?? '?'} · ${sc[follow]}`
        : best > 0 ? `👑 ${ctx.player(d.seats[lead])?.name ?? '?'} ${best}` : '👁️ Watching';
      if (prevSc && d.me != null && sc[d.me] > prevSc[d.me]) { mine.classList.remove('bump'); void mine.offsetWidth; mine.classList.add('bump'); }
    }
    prevSc = [...sc];
  }

  function render(s, c) {
    const first = !S;
    const endedNow = s.phase === 'over' && lastPhase === 'playing';
    if (s.phase === 'playing' && lastPhase && lastPhase !== 'playing') {
      cdAt = 0; cdMin = 99; goSaid = false; tickAt = 0; goUntil = 0; net = null; lastSeq = 0; rushN = 0; rushAt = 0; sideHinted = false; wasFirst = false; threatUntil = 0;
    }  // a rematch
    lastPhase = s.phase;
    S = s; ctx = c;
    build();
    if (first) resize();
    if (endedNow) startWin(s);
    if (s.phase !== 'over' && winShow?.final) { winShow = null; const wb = $('dgWin'); if (wb) wb.hidden = true; }
    if (endedNow && !calm()) {  // 🏮 celebratory rising lanterns over the winning pen at nightfall (#2525)
      const d = s.sheepdog, view = gl || flat, sc = d.tot || d.score;
      const best = Math.max(...sc), w = view?.canvas?.clientWidth || 300;
      if (view && best > 0) {
        d.pens.forEach(([px, py], i) => {
          if (sc[i] !== best) return;
          const [sx, sy] = view.toScreen(px, py, 0.8);
          pfx.spark(sx, sy, 22, { color: colorOf(i), speed: [w * 0.06, w * 0.24], size: [w * 0.006, w * 0.013], life: [0.8, 1.5] });
          pfx.smoke(sx, sy, 8, { color: '#ffd166', size: [w * 0.01, w * 0.02], speed: [w * 0.03, w * 0.09], life: [1.0, 1.8], rise: w * 0.08 });
          view.hopDog?.(i);
        });
      }
    }
    renderSeats(net ? net.tot || net.sc : s.sheepdog.tot || s.sheepdog.score, net ? net.pn : s.sheepdog.pn);
    $('dgHint').hidden = s.sheepdog.me == null;
    $('dgPadRow').hidden = s.sheepdog.me == null;
    const ctrl = $('dgCtrl'); if (ctrl) ctrl.hidden = s.sheepdog.me == null;
    $('dgWatch').hidden = s.sheepdog.me != null || s.phase !== 'playing';
    renderStats(s);
    const btn = $('dgBark'); if (btn) btn.hidden = s.sheepdog.me == null || !s.sheepdog.barkOn;
    const db = $('dgDash'); if (db) db.hidden = s.sheepdog.me == null || !s.sheepdog.dashOn;
  }

  // 📊 after the game: everyone's herding in numbers (#2483)
  function renderStats(s) {
    const box = $('dgStats'), d = s.sheepdog;
    if (!box) return;
    box.hidden = s.phase !== 'over' || !d.stats;
    if (box.hidden) return;
    const tot = d.tot || d.score;
    const rows = d.seats.map((id, i) => ({ i, name: ctx.player(id)?.name ?? 'left', ...d.stats[i] })).sort((a, b) => tot[b.i] - tot[a.i]);
    const top = (k) => Math.max(...rows.map((r) => r[k]));
    const cell = (r, k) => `<td${r[k] && r[k] === top(k) ? ' class="best"' : ''}>${r[k]}</td>`;
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const awards = [];  // 🏅 funny end-of-match superlatives (#2520)
    const pickTop = (k, minVal, label) => {
      const mx = Math.max(...rows.map((r) => r[k] || 0));
      if (mx >= minVal) { const w = rows.find((r) => (r[k] || 0) === mx); if (w) awards.push(`${label}: ${esc(w.name)}`); }
    };
    pickTop('rush', 3, '🌪️ Rush Master');
    pickTop('golds', 1, '✨ Golden Magnet');
    pickTop('scared', 4, '🗣️ Loudest Barker');
    pickTop('steals', 1, '🦊 Top Pickpocket');
    pickTop('own', 1, '🙈 Accidental Helper');
    pickTop('run', 2, '🐕 Zoomie Champion');
    pickTop('raids', 1, '🦝 Sneakiest Raider');
    pickTop('whistles', 3, '🎵 Pied Piper');
    box.innerHTML = `<h3>📊 Herding stats</h3><table><thead><tr><th></th><th title="Sheep penned">🐑</th><th title="Golden sheep">✨</th><th title="Best rush">🌪️</th><th title="Woofs">🗣️</th><th title="Sheep scattered by woofs">💨</th></tr></thead><tbody>${
      rows.map((r) => `<tr${r.i === d.me ? ' class="dg-me"' : ''}><th>${esc(r.name)}</th>${cell(r, 'penned')}${cell(r, 'golds')}${cell(r, 'rush')}${cell(r, 'barks')}${cell(r, 'scared')}</tr>`).join('')}</tbody></table>${
      awards.length ? `<div class="dg-awards">${awards.map((a) => `<span>${a}</span>`).join('')}</div>` : ''}
      <p class="hint left">🔀 Rematch and the pens get shuffled. 🎉 Press E for a play-bow while the flock grazes.</p>`;
  }

  const turnText = (s) => (s.phase === 'playing' ? `🐑 Herd them home! ${s.sheepdog.me != null ? `You: ${(net?.sc ?? s.sheepdog.score)[s.sheepdog.me]}` : ''}` : null);
  const myMove = (s) => s.phase === 'playing' && s.sheepdog.me != null;
  const calloutPlacement = () => 'dg-note';

  return { mount, render, unmount, fast, turnText, myMove, calloutPlacement, ownSounds: true, focus: true, overDelay: WIN_MS - 200 };
})();
