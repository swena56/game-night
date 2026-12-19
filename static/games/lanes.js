// Lane Night: your own lane in 3D (three.js), with your rivals bowling on the lanes either side, or a flat
// top-down lane. Set where you stand and the hook, then drag back anywhere on the lane and let go: the drag
// sets the line (sideways) and the speed (how far back). The server rolls the ball; this plays it back.
UI.lanes = (() => {
  let still = false;
  let S, ctx, gl = null, flat = null, raf = 0, ro = null;
  const timers = new Set();  // #1638: scheduled sounds and words, cleared when the game leaves the screen
  // 🧑 the animated bowler (a toggle, remembered): walks up, swings and releases; rivals throw on their own lanes
  // 🎨 my ball's pattern (cosmetic, kept on this device): the shell texture is repainted in place
  const BALLS = ['🌀 Swirl', '🦓 Stripes', '⭐ Stars', '🔮 Pearl', '🏁 Checks', '🌈 Marble'];
  let ballStyle = (() => { try { return (+localStorage.getItem('ln.ball') || 0) % BALLS.length; } catch { return 0; } })();
  const WTS = ['🪶 Light 10 lb', '⚖️ Medium 14 lb', '🪨 Heavy 16 lb'];   // ⚖️ ball weight: light is quick and hooks more, heavy plows pins but is slower and hooks less
  let weight = (() => { try { const w = +localStorage.getItem('ln.wt'); return w >= 0 && w <= 2 ? w : 1; } catch { return 1; } })();
  let repaintBall = null;
  function paintBall(g, w, h, style) {
    let z = 7; const rnd = () => ((z = (z * 16807) % 2147483647) / 2147483647);
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    if (style === 0) {
      for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(0,0,0,${0.08 + rnd() * 0.12})`; g.lineWidth = 6 + rnd() * 10; g.beginPath(); g.moveTo(rnd() * w, 0); g.bezierCurveTo(rnd() * w, h / 3, rnd() * w, h * 2 / 3, rnd() * w, h); g.stroke(); }
    } else if (style === 1) {
      for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, 0, 16, h); }
    } else if (style === 2) {
      g.fillStyle = 'rgba(0,0,40,.3)'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,255,255,.95)'; g.font = `${14 + rnd() * 22}px sans-serif`; g.fillText('★', rnd() * w, 14 + rnd() * h); }
    } else if (style === 3) {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(0,0,0,.25)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    } else if (style === 4) {
      for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) if (((x + y) / 16) % 2) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y, 16, 16); }
    } else {
      for (let i = 0; i < 9; i++) { g.fillStyle = `hsla(${i * 40},90%,${45 + rnd() * 25}%,.35)`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 50, 10 + rnd() * 25, rnd() * 3, 0, 7); g.fill(); }
    }
  }
  let bowlerOn = (() => { try { return localStorage.getItem('ln.bowler') !== '0'; } catch { return true; } })();
  const LEAD = 0.8;  // seconds of approach before the ball leaves the hand
  let keyAim = false, keyHandler = null;
  let anim = null, seen = 0, primed = false, drag = null, rolledAt = 0, lastDraw = 0, holdUntil = 0, settleAt = 0, settled = true;
  let start = 0.2, spin = 0.5, saver = false, coach = '';
  // ideas #898–#917: the aim line shows a moment after A/D/Q/E, a two-step saver on a big leave, sounds once a frame
  let aimShowUntil = 0, saverAsk = false, cosmicSaid = -1, lastShotId = 0;
  // #2174: soft cosmic lighting, bonus scoring explained once, the personal best saved for this game
  let softCosmic = (() => { try { return localStorage.getItem('ln.soft') === '1'; } catch { return false; } })();
  const told = new Set();
  let bestSaved = false;  // coach: what the last ball did at the rack, and how to fix it
  const $ = (id) => document.getElementById(id);
  const FPS = 30;
  const MAXA = 0.12;
  const lerp = (a, b, k) => a + (b - a) * k;
  const colorOf = (id) => ctx?.player(id)?.color ?? '#ccc';
  const L = () => S.lanes;
  const myRow = () => L().rows.find((r) => r.id === S.me?.id);
  // the server works out "wait" when it sends the view; the pins settling needs no new message (#105/#108),
  // so that one wait clears here once its time is up
  const SETTLE = 'Wait for the pins to settle.';
  const waiting = () => { const w = L().wait; return w && !(w === SETTLE && performance.now() >= settleAt) ? w : null; };
  const canBowl = () => S?.phase === 'playing' && !S.paused && L().me != null && !waiting() && !anim && performance.now() > holdUntil;
  // after the roll (in frames at FPS, from the shot's last frame): the pinsetter lifts any pins left standing, the
  // sweep bar drops, sweeps the fallen pins into the pit and lifts, then a fresh rack is lowered or the spare leave
  // set back down (#118). It all fits inside the server's 1.2 s settle.
  const POST = 34, BAR = { drop: [0, 6], sweep: [6, 16], lift: [16, 22] }, SET = [19, 31];
  const RETURN_MS = 2300;  // the ball's ride back from the pit to the hood
  let ret = null;  // my ball on the ball return: { t0 } while it rolls back, { rest: true } once it sits on the hood

  // ---------- sound (#116 #133): built on the shared Snd kit (static/sfx.js) in a bowling-alley hall. The
  // ball's roll is a deep rumble bed that follows its speed (hollow in the gutter), each pin is a maple
  // "tock" with real wooden resonances panned to where it stands, the rack crash is layered by how many go
  // down, then the pit, the pinsetter and the ball return. (Never name a helper out, sfx, tone or noise.)
  const sndOn = () => !!window.Snd?.on();
  const snd = (fn, delay) => window.Snd?.play(fn, delay);
  const panX = (x) => Math.max(-0.8, Math.min(0.8, (x || 0) / 0.55));
  const HALL = { room: 'hall', send: 0.4 };
  const rollBed = (K, dst) => {
    const A = K.ctx, src = K.loopSrc('brown'), lpf = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), og = A.createGain();
    const ticks = K.loopSrc('white'), bp = A.createBiquadFilter(), tg = A.createGain(), lfo = A.createOscillator(), lg = A.createGain();
    lpf.type = 'lowpass'; lpf.frequency.value = 300; lpf.Q.value = 1.1;
    o.type = 'sine'; o.frequency.value = 50; og.gain.value = 0; g.gain.value = 0;
    // the boards' seams: a faint ticking whose rate follows the ball
    bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 1.2; tg.gain.value = 0;
    lfo.frequency.value = 18; lg.gain.value = 0.006; lfo.connect(lg).connect(tg.gain);
    src.connect(lpf).connect(g); o.connect(og).connect(g); ticks.connect(bp).connect(tg).connect(g);
    const room = K.at({ ...HALL, send: 0.35 });
    g.connect(room); o.start(); lfo.start();
    return {
      set(level, hollow) {
        const t = A.currentTime, on = level > 0;
        g.gain.setTargetAtTime(on ? 0.05 + 0.11 * level : 0, t, on ? 0.08 : 0.15);
        lpf.frequency.setTargetAtTime(hollow ? 150 : 220 + 320 * level, t, 0.08);
        o.frequency.setTargetAtTime(hollow ? 34 : 42 + 18 * level, t, 0.1);
        lfo.frequency.setTargetAtTime(8 + 22 * level, t, 0.1);
        tg.gain.setTargetAtTime(0, t, 0.1);
      },
      stop() { try { src.stop(); o.stop(); ticks.stop(); lfo.stop(); } catch {} },
    };
  };
  let hum = null;
  function rumble(level, hollow) {  // level 0..1 is the ball's speed; hollow: it's in the gutter
    if (!(level > 0.02) && !hum) return;
    hum = level > 0.02;
    window.Snd?.bed('lanes.roll', rollBed).set(level > 0.02 ? level : 0, hollow);
  }
  // one pin: a hollow maple tock, its pitch set by the pin (each one a little different), panned to its spot
  const PIN_F = [610, 680, 560, 720, 640, 590, 750, 700, 620, 660];
  const tock = (v = 1, at = 0, k = -1, x = 0) => snd((t, K) => {
    const dst = K.at({ room: 'hall', send: 0.18, pan: panX(x), vol: 0.55 + 0.45 * v }), f = K.vary(k >= 0 ? PIN_F[k] : K.R(560, 760), 0.06);
    // contact: a very short bright click, then the pin's dry maple ring dying in a few ms (a pin is hollow-ish and small)
    K.burst(dst, t, { type: 'bandpass', f: K.R(2600, 4200), q: 2.2, vol: 0.2 * v, tau: 0.0014 });
    K.mode(dst, t, f * 1.9, 0.1 * v, 0.011); K.mode(dst, t, f * 3.3, 0.05 * v, 0.006); K.mode(dst, t, f * 0.62, 0.07 * v, 0.02);
    if (Math.random() < 0.45) {  // the quick second knock as the two pins rebound off each other
      const dt = K.R(0.012, 0.03); K.burst(dst, t + dt, { type: 'bandpass', f: K.R(2200, 3600), q: 2, vol: 0.09 * v, tau: 0.0012 }); K.mode(dst, t + dt, f * 2.2, 0.05 * v, 0.008);
    }
  }, at);
  // the ball reaching the rack: a heavy thump of the ball into the head pin, and for a big hit a clatter of
  // pins on the deck and against the kickbacks that grows with how many go
  const crash = (n, x = 0) => snd((t, K) => {
    const dst = K.at({ ...HALL, pan: panX(x), send: 0.5 }), big = Math.min(1, n / 10);
    // impact: a hard wooden crack (bright snap + body of the pin + ball thud), loud and instant
    K.burst(dst, t, { type: 'highpass', f: 1800, q: 0.7, vol: 0.4, tau: 0.006 });
    K.burst(dst, t, { type: 'bandpass', f: 3200, q: 0.8, vol: 0.3, tau: 0.012 });
    K.mode(dst, t, 700, 0.14, 0.05); K.mode(dst, t, 1700, 0.07, 0.025); K.mode(dst, t, 105, 0.14, 0.06, { f1: 65 });
    // the scatter: dense overlapping knocks, loud at first and thinning out, pitches from low bonks to high clacks
    const cnt = Math.round(4 + n * 4.5), span = 0.35 + big * 0.7;
    for (let i = 0; i < cnt; i++) {
      const u = i / cnt, dt = 0.015 + Math.pow(u, 1.3) * span + K.R(0, 0.025), fade = 1 - u * 0.65;
      const d2 = K.at({ ...HALL, pan: K.R(-0.7, 0.7), vol: K.R(0.4, 0.8) * fade }), f = K.vary(PIN_F[i % 10] * K.R(0.7, 1.25), 0.05);
      K.burst(d2, t + dt, { type: 'bandpass', f: K.R(1800, 4200), q: 1.5, vol: K.R(0.08, 0.2), tau: 0.0035 });
      K.mode(d2, t + dt, f, K.R(0.06, 0.13), K.R(0.02, 0.045)); K.mode(d2, t + dt, f * 2.41, 0.035, 0.012);
    }
    // pins sliding and tumbling on the deck, then bouncing off the back cushion
    if (n >= 3) K.burst(dst, t + 0.06, { type: 'bandpass', f: 900, f1: 450, q: 0.5, vol: 0.018 * n, tau: 0.15, dur: 0.3 + big * 0.6, attack: 0.03 });
    if (n >= 4) for (let i = 0; i < Math.min(4, n - 2); i++) {
      const dt = 0.12 + i * K.R(0.05, 0.11), d3 = K.at({ ...HALL, pan: K.R(-0.4, 0.4), vol: 0.6 });
      K.mode(d3, t + dt, K.R(140, 220), 0.12, 0.05); K.burst(d3, t + dt, { type: 'lowpass', f: 700, q: 0.7, vol: 0.14, tau: 0.02, buf: 'brown' });
    }
  });
  const SND = {
    // #916: a shimmering chord when a cosmic frame starts, and a hollow two-note "uh-oh" for a split leave
    cosmic: () => snd((t, K) => { const d = K.at({ room: 'hall', send: 0.5 }); [523, 659, 784, 1047].forEach((f, n) => K.mode(d, t + n * 0.06, f, 0.05, 0.9)); }),
    split: () => snd((t, K) => { const d = K.at(HALL); K.mode(d, t, 330, 0.07, 0.25); K.mode(d, t + 0.18, 247, 0.07, 0.35); }),
    // the ball leaving the hand and landing on the boards past the foul line
    release: () => snd((t, K) => {
      const d = K.at(HALL);
      K.burst(d, t, { type: 'bandpass', f: 600, f1: 300, q: 0.5, vol: 0.12, tau: 0.04, dur: 0.18, attack: 0.04 });
      K.mode(d, t + 0.14, 85, 0.3, 0.06, { f1: 55 }); K.burst(d, t + 0.14, { type: 'lowpass', f: 700, q: 0.7, vol: 0.4, tau: 0.02 });
      K.mode(d, t + 0.14, 230, 0.06, 0.03);
    }),
    gutter: () => snd((t, K) => { const d = K.at(HALL); K.mode(d, t, 170, 0.18, 0.04, { f1: 120 }); K.burst(d, t, { type: 'bandpass', f: 450, q: 0.9, vol: 0.3, tau: 0.02 }); K.mode(d, t, 420, 0.05, 0.02); }),
    // the ball dropping off the deck into the pit: a padded thump and the curtain swaying
    pit: (hit) => snd((t, K) => {
      const d = K.at(HALL);
      K.mode(d, t + 0.05, 75, 0.3, 0.08, { f1: 45 }); K.burst(d, t + 0.05, { type: 'lowpass', f: 380, q: 0.7, vol: hit ? 0.25 : 0.45, tau: 0.04, buf: 'brown' });
      if (!hit) K.burst(d, t + 0.1, { type: 'bandpass', f: 600, f1: 250, q: 0.5, vol: 0.12, tau: 0.08, dur: 0.35 });
    }),
    // the sweep bar dropping and raking the deck
    sweep: () => snd((t, K) => {
      const d = K.at({ ...HALL, send: 0.6 });
      K.mode(d, t, 140, 0.08, 0.04); K.burst(d, t, { type: 'bandpass', f: 1800, q: 1.5, vol: 0.08, tau: 0.01 });
      K.burst(d, t + 0.2, { type: 'bandpass', f: 800, f1: 450, q: 0.6, vol: 0.12, tau: 0.06, dur: 0.4, attack: 0.05 });
    }),
    // the rack lowered: a motor whine, then ten pins set on the deck in a quick ripple of wooden clicks
    setter: () => snd((t, K) => {
      const d = K.at({ ...HALL, send: 0.6 });
      // #1652: the spotting table's servo starts first: a low hum that rises as the table lowers, then the pins drop
      K.sweep(d, t, { f0: 90, f1: 130, dur: 0.34, vol: 0.05, type: 'sawtooth', attack: 0.05 });
      for (let i = 0; i < 10; i++) {
        const dt = 0.36 + i * K.R(0.008, 0.016), d2 = K.at({ ...HALL, pan: K.R(-0.5, 0.5), vol: 0.45 });
        K.burst(d2, t + dt, { type: 'bandpass', f: K.R(2200, 3200), q: 1.6, vol: 0.1, tau: 0.003 });
        K.mode(d2, t + dt, K.vary(PIN_F[i], 0.04), 0.03, 0.02);
      }
    }),
    // the ball's ride back under the lanes: a long low whirr and rumble
    whirr: () => snd((t, K) => {
      const d = K.at({ ...HALL, send: 0.4 });
      K.burst(d, t, { type: 'lowpass', f: 260, f1: 420, q: 0.8, vol: 0.18, tau: 0.25, dur: 1.7, attack: 0.5, buf: 'brown' });
    }),
    // and up the hood: a knock as it meets the balls already there
    clunk: () => snd((t, K) => {
      const d = K.at({ ...HALL, pan: 0.5 });
      K.mode(d, t, 210, 0.2, 0.035); K.mode(d, t, 610, 0.06, 0.015); K.burst(d, t, { type: 'bandpass', f: 1600, q: 1.2, vol: 0.22, tau: 0.006 });
      K.mode(d, t + 0.11, 180, 0.09, 0.03); K.burst(d, t + 0.11, { type: 'bandpass', f: 1800, q: 1.2, vol: 0.1, tau: 0.005 });
    }),
    // a rival's lane: the same crash, far off to the side and mostly room
    far: (n) => snd((t, K) => {
      const d = K.at({ room: 'hall', send: 1.4, pan: K.R(-0.9, 0.9), vol: 0.22 });
      K.mode(d, t, 85, 0.2, 0.06);
      for (let i = 0; i < Math.min(n, 7); i++) { const dt = 0.03 + i * K.R(0.02, 0.045); K.burst(d, t + dt, { type: 'bandpass', f: K.R(1800, 3400), q: 1.3, vol: 0.14, tau: 0.004 }); K.mode(d, t + dt, K.R(560, 760), 0.05, 0.025); }
    }),
  };
  // where the timeline of a phase is: 0 before, 1 after, smoothly between
  const ph = (u, [a, b]) => { const t = Math.min(1, Math.max(0, (u - a) / (b - a))); return t * t * (3 - 2 * t); };
  const powerCss = (t, a = 1) => `hsla(${((1 - Math.min(1, Math.max(0, t))) * 120).toFixed(0)}, 90%, 55%, ${a})`;

  function mount(main, side) {
    gl = null; flat = null; anim = null; seen = 0; primed = false; drag = null; holdUntil = 0; rolledAt = 0; saver = false;
    main.innerHTML = `<div class="ln"><div class="ln-hud"><span id="lnFrame"></span><span id="lnTotal"></span></div>
      <div class="ln-rivals" id="lnRivals"></div>
      <div class="ln-stage" id="lnStage"><div class="ln-word" id="lnWord" hidden></div><div class="ln-speed" id="lnSpeed" hidden></div><div class="ln-armed" id="lnArmed" hidden>🎯 Saver armed</div><div class="ln-power" id="lnPower" hidden><span></span></div><div class="ln-drag" id="lnDrag" hidden></div><div class="ln-coach" id="lnCoach" hidden></div></div>
      <div class="ln-ctl">
        <details class="ln-manual"><summary>Set aim and power</summary>
          <div class="ln-row"><label for="lnAim">Aim</label><span class="ln-end">L</span><input type="range" id="lnAim" min="-100" max="100" value="0"><span class="ln-end">R</span></div>
          <div class="ln-row"><label for="lnManualPower">Power</label><input type="range" id="lnManualPower" min="0" max="100" value="65">
          <button class="btn primary" type="button" id="lnRoll">Roll</button></div>
        </details>
        <div class="ln-row"><span class="ln-lbl">🧍 Stand</span>
          <div class="ln-dial"><button data-st="-1" aria-label="Stand further left">◀</button><b id="lnStart"></b><button data-st="1" aria-label="Stand further right">▶</button></div>
          <button class="ln-saver ghost-btn" id="lnSpare" hidden title="Stand where the leave is easiest, with no hook">💡 Spare spot</button>
          <button class="ln-saver ghost-btn" id="lnWt" title="Ball weight: light is fast and hooks more, heavy hits harder but is slower and hooks less">⚖️ Weight</button>
          <button class="ln-saver ghost-btn ln-gearbtn" id="lnGear" aria-label="Looks" aria-expanded="false" title="Ball pattern and bowler">⚙️</button>
          <span class="ln-cos" id="lnCos"><button class="ln-saver ghost-btn" id="lnBall" title="Change your ball's pattern (just for you)">🎨 Ball</button><button class="ln-saver ghost-btn" id="lnBowler" title="Show an animated bowler on every lane">🧑 Bowler</button></span>
          <button class="ln-saver ghost-btn" id="lnSoft" title="Cosmic frame lighting: full black light, or a softer glow that keeps the lane easy to read">🌙 Soft cosmic</button>
          <button class="ln-saver ghost-btn" id="lnSaver" hidden title="If this ball leaves exactly one pin, it falls too (once a game)">🎯 Spare saver</button>
        </div>
        <div class="ln-row"><span class="ln-lbl">🌀 Hook</span><span class="ln-end">⟲</span>
          <input type="range" id="lnSpin" min="-100" max="100" step="5" aria-label="Hook: left to right"><span class="ln-end">⟳</span><b id="lnSpinV" class="ln-spinv"></b></div>
      </div>
      <div class="ln-row ln-practice" id="lnPractice" hidden><span class="ln-lbl">🧪 Leave</span><select id="lnLeave"></select>
        <button class="ln-saver ghost-btn" type="button" id="lnRack">Set up</button><button class="ln-saver ghost-btn" type="button" id="lnDone">Finish</button></div>
      <p id="lnHint" class="hint"></p><p id="lnKeys" class="hint ln-keys"></p></div>`;
    side.innerHTML = '<div class="panel"><h3>Scoresheet</h3><div id="lnSheet" class="ln-sheet"></div></div>';
    $('lnSpin').value = Math.round(-spin * 100);
    $('lnRoll').addEventListener('click', () => { if (canBowl()) bowl(manualAim()); });
    main.querySelector('.ln-ctl').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.st) start = Math.max(-0.4, Math.min(0.4, Math.round((start + +b.dataset.st * 0.04) * 100) / 100));
      else if (b.id === 'lnSaver') {
        // #909: the saver only helps when one pin is left: on a big leave, ask before arming it
        const n = L().standing.length;
        if (!saver && n >= 4 && !saverAsk) { saverAsk = true; coach = `🎯 ${n} pins standing: the saver only saves a ball that leaves exactly one. Tap again to arm it anyway.`; }
        else { saver = !saver; saverAsk = false; }
      }
      else if (b.id === 'lnGear') { const open = !$('lnCos').classList.contains('open'); $('lnCos').classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); }
      else if (b.id === 'lnSpare') {
        const sp = L().lane.spots, xs = L().standing.map((k) => sp[k][0]), avg = xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
        start = Math.max(-0.4, Math.min(0.4, Math.round((-avg * 1.7) / 0.04) * 0.04)); spin = 0;
        $('lnSpin').value = 0; coach = `💡 Standing ${start === 0 ? 'in the middle' : (start < 0 ? 'left' : 'right')} with no hook: now drag straight at ${xs.length === 1 ? 'the pin' : 'the leave'}.`;
        // #910: and the aim points from there at the middle of the leave
        const ys = L().standing.map((k) => sp[k][1]), ay = ys.reduce((a, b) => a + b, 0) / (ys.length || 1);
        $('lnAim').value = String(clamp(Math.round((Math.atan2(avg - start, ay) / MAXA) * 100), -100, 100));
        aimShowUntil = performance.now() + 2500;
      }
      else if (b.id === 'lnBall') { ballStyle = (ballStyle + 1) % BALLS.length; try { localStorage.setItem('ln.ball', String(ballStyle)); } catch {} repaintBall?.(); }
      else if (b.id === 'lnWt') { weight = (weight + 1) % 3; try { localStorage.setItem('ln.wt', String(weight)); } catch {} }
      else if (b.id === 'lnBowler') { bowlerOn = !bowlerOn; try { localStorage.setItem('ln.bowler', bowlerOn ? '1' : '0'); } catch {} }
      else if (b.id === 'lnSoft') { softCosmic = !softCosmic; try { localStorage.setItem('ln.soft', softCosmic ? '1' : '0'); } catch {} }
      else if (b.id === 'lnRack') { ctx.quiet(ctx.act('rack', { leave: $('lnLeave').value })); }
      else if (b.id === 'lnDone') { ctx.quiet(ctx.act('done', {})); }
      controls(); hint();
    });
    $('lnSpin').addEventListener('input', (e) => { spin = -e.target.value / 100; controls(); });
    const stage = $('lnStage');
    Kit.fit(stage);  // landscape: the stage takes the window's height
    stage.style.touchAction = 'none';
    stage.addEventListener('pointerdown', (e) => {
      if (drag || e.button !== 0 || !canBowl()) return;
      try { stage.setPointerCapture(e.pointerId); } catch {}
      keyAim = false;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
    });
    stage.addEventListener('pointermove', (e) => {
      if (drag && drag.id === e.pointerId) { drag.x = e.clientX; drag.y = e.clientY; }
    });
    const endDrag = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      drag.x = e.clientX; drag.y = e.clientY;
      const r = e.type === 'pointerup' && aimed();
      drag = null;
      $('lnPower').hidden = true;
      if (r && r.speed > 0.08 && canBowl()) bowl(r);
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(event, endDrag);
    keyAim = false;
    keyHandler = (e) => onKey(e);
    addEventListener('keydown', keyHandler);
    keyText();
    ro = window.ResizeObserver ? new ResizeObserver(() => (gl || flat)?.resize()) : null;
    ro?.observe(stage);
    GL3.load().then(() => { if (stage.isConnected && !gl) GL3.revive(stage, { build: () => (gl = make3d(stage)), flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }); })
      .catch(() => { if (stage.isConnected && !gl && !flat) flat = make2d(stage); });
    raf = requestAnimationFrame(loop);
  }

  // ⌨️ (#289) bowling from the keyboard. It sets the same aim and power sliders as "Set aim and power", and the
  // aim line shows on the lane while you adjust them.
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !S || S.phase !== 'playing' || S.paused) return;
    if (e.target?.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('#modal:not([hidden])') || !$('lnStage')) return;
    const roll = e.code === 'Space' || e.code === 'Enter';
    if (roll && e.target?.closest?.('button, summary, a')) return;   // that press belongs to the button
    const nudge = (id, by) => { const el = $(id); el.value = String(clamp(+el.value + by, +el.min, +el.max)); keyAim = true; };
    const stand = (by) => { start = clamp(Math.round((start + by) * 100) / 100, -0.4, 0.4); };
    const hook = (by) => { const el = $('lnSpin'); el.value = String(clamp(+el.value + by, -100, 100)); spin = -el.value / 100; };
    const fine = e.shiftKey ? 1 : 4;
    if (e.code === 'ArrowLeft') nudge('lnAim', -fine);
    else if (e.code === 'ArrowRight') nudge('lnAim', fine);
    else if (e.code === 'ArrowUp') nudge('lnManualPower', fine);
    else if (e.code === 'ArrowDown') nudge('lnManualPower', -fine);
    else if (e.code === 'KeyA') { stand(-0.04); aimShowUntil = performance.now() + 1500; }
    else if (e.code === 'KeyD') { stand(0.04); aimShowUntil = performance.now() + 1500; }
    else if (e.code === 'KeyQ') { hook(-5); aimShowUntil = performance.now() + 1500; }
    else if (e.code === 'KeyE') { hook(5); aimShowUntil = performance.now() + 1500; }
    // #1645: the side buttons from the keyboard: S spare spot, G spare saver, W ball weight (when they're showing)
    else if (e.code === 'KeyS' || e.code === 'KeyG' || e.code === 'KeyW') {
      const id = { KeyS: 'lnSpare', KeyG: 'lnSaver', KeyW: 'lnWt' }[e.code], b = $(id);
      if (!b || b.hidden || b.disabled || e.repeat) return;
      e.preventDefault(); b.click(); keyText(); return;
    }
    else if (roll) {
      if (e.repeat || !canBowl()) return;
      e.preventDefault();
      const r = manualAim(); keyAim = false; bowl(r); keyText();
      return;
    } else return;
    e.preventDefault();
    controls(); hint(); keyText();
  }
  function keyText() {
    const el = $('lnKeys'); if (!el) return;
    const aim = +$('lnAim').value;
    el.textContent = keyAim ? `⌨️ Aim ${aim ? `${aim < 0 ? 'left' : 'right'} ${Math.abs(aim)}` : 'straight'} · power ${$('lnManualPower').value}% · Space to roll`
      : '⌨️ A / D stand · ← → aim · ↑ ↓ power · Q / E hook · S spare spot · G saver · W weight · Space roll (Shift: finer)';
  }

  function unmount() { for (const t of timers) clearTimeout(t); timers.clear(); removeEventListener('keydown', keyHandler); cancelAnimationFrame(raf); raf = 0; rumble(0); hum = null; ro?.disconnect(); gl?.dispose(); gl = null; flat?.dispose?.(); flat = null; ret = null; }

  const manualAim = () => ({ angle: +$('lnAim').value * MAXA / 100, speed: +$('lnManualPower').value / 100 });

  // the drag: back = faster, sideways = the line (slingshot: drag left to send it right)
  function aimed() {
    if (!drag) return null;
    const st = $('lnStage'), h = st.clientHeight || 400, w = st.clientWidth || 300;
    const pull = drag.y - drag.y0, side = drag.x0 - drag.x;
    if (pull < 8) return null;
    // #1653: the drag's reach is capped, so a tall screen still reaches full speed on a short drag
    return { speed: Math.min(1, pull / Math.min(150, Math.max(90, h * 0.38))), angle: Math.max(-MAXA, Math.min(MAXA, (side / Math.max(120, w * 0.6)) * MAXA)) };
  }

  // #131 the ball speed, as the alley's screen would show it
  const KMH = (sp) => (5.5 + 4 * sp) * [1.06, 1, 0.95][weight] * 3.6;
  function showSpeed(kmh, top) {
    const el = $('lnSpeed'); if (!el || !kmh) return;
    el.innerHTML = `<b>${Math.round(kmh / 1.609)}</b> mph <i>${Math.round(kmh)} km/h</i> <small>${['10 lb', '14 lb', '16 lb'][weight]}</small>${top ? ' <em>⭐ top</em>' : ''}`;  // #1642: the ball's weight
    el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }
  function bowl(r) {
    rolledAt = performance.now(); coach = ''; saverAsk = false;
    holdUntil = rolledAt + 600;
    showSpeed(KMH(r.speed), KMH(r.speed) > (myRow()?.top || 0) + 0.05 && (myRow()?.top || 0) > 0);
    if (bowlerOn) { const t = setTimeout(() => { timers.delete(t); SND.release(); }, LEAD * 1000); timers.add(t); } else SND.release();  // #1638
    ctx.buzz?.(18);
    ret = null;  // picked up off the return
    const arm = saver && L().spare && L().saver;
    saver = false;
    ctx.quiet(ctx.act('bowl', { start: +start.toFixed(3), angle: +r.angle.toFixed(4), speed: +r.speed.toFixed(3), spin: +spin.toFixed(2), weight, saver: !!arm }));
  }

  function controls() {
    $('lnStart').textContent = start === 0 ? 'centre' : `${start < 0 ? '◀' : '▶'} ${Math.round(Math.abs(start) * 100)}`;
    $('lnSpinV').textContent = Math.abs(spin) < 0.05 ? 'straight' : `${Math.round(Math.abs(spin) * 100)}% ${spin > 0 ? '⟲' : '⟳'}`;
    const sv = $('lnSaver'); $('lnArmed').hidden = !saver;  // #1648: the stage says when the saver is on
    sv.hidden = !(L().spare && L().saver && L().me != null);
    sv.classList.toggle('on', saver);
    const sb = $('lnSpare'); if (sb) sb.hidden = !(S.hintsOk && L().me != null && L().standing.length && L().standing.length < 10 && canBowl());
    const bl = $('lnBall'); if (bl) bl.textContent = `🎨 ${BALLS[ballStyle]}`;
    const wb = $('lnWt'); if (wb) wb.textContent = WTS[weight];
    const so = $('lnSoft'); if (so) { so.classList.toggle('on', softCosmic); so.setAttribute('aria-pressed', String(softCosmic)); }
    const pr = $('lnPractice'), v_ = L();
    if (pr) {
      pr.hidden = v_.mode !== 'practice' || v_.me == null || S.phase !== 'playing';
      const sel = $('lnLeave');
      if (!pr.hidden && !sel.options.length) sel.innerHTML = '<option value="full">Full rack</option>' + Object.keys(v_.leaveNames || {}).map((k) => `<option value="${k}">${k}</option>`).join('');
    }
    const bb = $('lnBowler'); if (bb) { bb.classList.toggle('on', bowlerOn); bb.setAttribute('aria-pressed', bowlerOn ? 'true' : 'false'); bb.textContent = bowlerOn ? '🧑 Bowler: on' : '🧑 Bowler: off'; }
  }

  // a frame's boxes on the scoresheet: X for a strike, / for a spare, - for a miss
  function marks(fr, last) {
    const out = [];
    let pinsUp = 10, fresh = true;  // (a gutter first ball leaves ten up, but the next ball is still ball 2)
    fr.forEach((n) => {
      if (fresh && n === 10) { out.push('X'); pinsUp = 10; fresh = true; }
      else if (!fresh && n === pinsUp) { out.push('/'); pinsUp = 10; fresh = true; }
      else { out.push(n === 0 ? '-' : String(n)); pinsUp = fresh ? 10 - n : 10; fresh = !fresh; }
    });
    return out;
  }

  const rollCount = (row) => row.frames.reduce((n, f) => n + f.length, 0);
  function render(s, c) {
    S = s; ctx = c;
    const v = L();
    settleAt = performance.now() + (v.busyIn || 0) * 1000; settled = !v.wait;
    if (!primed) { primed = true; seen = v.shot?.id ?? 0; lastTold = seen; }
    if (v.shot && v.shot.id !== seen) {
      seen = v.shot.id;
      // after the roll: a fresh rack if the frame is over (and I'm still bowling), else the leave set back down
      const done = myRow()?.done;
      ret = null;  // (an automatic roll never went through bowl())
      keyAim = false;  // #1641: an automatic roll ends any keyboard aim, so no stale aim line lingers
      const lead = bowlerOn && performance.now() - rolledAt < 4000;
      anim = { shot: v.shot, lead, spin, t0: lead ? Math.max(performance.now(), rolledAt + LEAD * 1000) : performance.now(), hi: 0, said: false, hits: 0, gut: false, pit: false, post: 0,
        reset: !done && v.standing.length === 10, keep: done || v.standing.length === 10 ? new Set() : new Set(v.standing) };
    }
    const me = myRow();
    if (me && v.shot && v.shot.id === seen && v.shot.id !== lastTold) moreFun(v, me);
    if (me && v.mode !== 'game' && !v.rolloff) {
      $('lnFrame').textContent = me.done ? '🏁 Challenge done' : v.mode === 'spares' ? `🎯 Leave ${Math.min(me.frame + 1, (v.leaves || []).length)} of ${(v.leaves || []).length}: ${me.leave}` : `🧪 Practice: ${me.leave || 'full rack'}`;
      $('lnTotal').textContent = `${v.mode === 'spares' ? 'Score' : 'Converted'} ${v.mode === 'spares' ? me.total : `${me.drills.filter((d) => d[2]).length}/${me.drills.filter((d) => d[0] !== 'full').length}`}`;
    } else if (me && v.rolloff && v.rolloff.pids.includes(me.id)) {
      $('lnFrame').textContent = me.done ? `⚔️ Roll-off: ${v.rolloff.pins[me.id] ?? '?'} pins, waiting…` : '⚔️ Roll-off: one ball at a full rack, most pins wins';
      $('lnTotal').textContent = `Score ${me.total}`;
    } else if (me) {
      const done = me.done, f = Math.min(me.frame, v.nframes - 1);
      $('lnFrame').textContent = done ? '🏁 All frames bowled' : `🎳 Frame ${f + 1} of ${v.nframes} · ball ${me.ball + 1}${f === v.cosmic ? ' · 🌟 COSMIC' : ''}`;
      $('lnFrame').classList.toggle('ln-cosmic', f === v.cosmic && !done);
      if (f === v.cosmic && !done && me.ball === 0 && cosmicSaid !== f && S.phase === 'playing') { cosmicSaid = f; SND.cosmic(); }
      $('lnTotal').textContent = `Score ${me.total}${me.stats?.marks >= 2 ? ` · 🔥×${me.stats.marks}` : ''}`;   // #2174.10 marks in a row
    } else { $('lnFrame').textContent = '👀 Watching'; $('lnTotal').textContent = ''; }
    renderRivals(); renderSheet(); controls(); hint();
  }

  // #2174.15 what a strike or spare is worth, the first time one happens; #2174.17 a split conversion celebrated
  let lastTold = 0;
  function moreFun(v, me) {
    lastTold = v.shot.id;
    const w = v.shot.word;
    if (v.mode === 'game' && (w === 'strike' || w === 'spare') && !told.has(w)) {
      told.add(w);
      ctx.toast?.(w === 'strike' ? '🎳 Strike: this frame scores 10 plus your next two balls, so the next frame counts twice.' : '🎳 Spare: this frame scores 10 plus your next ball.');
    }
    if (v.shot.split) { const t = setTimeout(() => { timers.delete(t); word('🪓 SPLIT CONVERTED!', 'gold', 2200); ctx.sfx?.('fanfare'); }, Math.max(0, (v.shot.frames || 60) / 30 * 1000 - 200)); timers.add(t); }  // #1638
  }
  // #2174.20 my best score and spare conversions on this device, for each kind of game
  function personalBest(v, me) {
    if (bestSaved || S.phase !== 'over' || !me) return null;
    bestSaved = true;
    const key = `ln.best.${v.mode}`, was = (() => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } })();
    const conv = me.stats?.conv || [0, 0], pct = conv[1] ? Math.round((conv[0] / conv[1]) * 100) : null;
    const now = { score: Math.max(was.score || 0, me.total), conv: Math.max(was.conv || 0, pct ?? 0), games: (was.games || 0) + 1 };
    try { localStorage.setItem(key, JSON.stringify(now)); } catch {}
    return { was, now, newScore: me.total > (was.score || 0) && was.games, pct };
  }

  // 📖 the score, frame by frame, in words: how each frame's points came about (strike/spare bonuses, the last
  // frame's bonus balls, splits, the saver, the cosmic +10). `pts` per frame always adds up to the server's total.
  function explain(row, nframes, cosmic) {
    const flat = row.frames.flat(), out = [];
    let i = 0, run = 0;
    row.frames.forEach((fr, f) => {
      const last = f === nframes - 1, at = i, cum = row.cum[f];
      const tag = [row.splits?.includes(at) ? '🪓 split left' : '', row.saved?.some((q) => q >= at && q < at + fr.length) ? '🎯 saver' : ''].filter(Boolean).join(' · ');
      let text, base = null, mark = false;
      if (last) {
        const done = fr.length === 3 || (fr.length === 2 && fr[0] + fr[1] < 10);
        mark = fr[0] === 10 || fr[0] + fr[1] === 10;
        text = `${fr.join(' + ')}${fr.length > 1 ? ' = ' + fr.reduce((a, b) => a + b, 0) : ''}${mark ? ` (${fr[0] === 10 ? 'a strike' : 'a spare'} earns bonus balls here, each counted once)` : ''}`;
        base = done ? fr.reduce((a, b) => a + b, 0) : null;
        i += fr.length;
      } else if (fr[0] === 10) {
        const n = flat.slice(at + 1, at + 3); mark = true;
        text = `Strike: 10 + next two balls (${n.length ? n.join(' + ') : '?'})`;
        base = n.length === 2 ? 10 + n[0] + n[1] : null; i += 1;
      } else if (fr.length === 2 && fr[0] + fr[1] === 10) {
        const n = flat.slice(at + 2, at + 3); mark = true;
        text = `Spare: 10 + next ball (${n.length ? n[0] : '?'})`;
        base = n.length ? 10 + n[0] : null; i += 2;
      } else {
        text = fr.length === 2 ? `${fr[0]} + ${fr[1]}, open frame` : `${fr[0]}, second ball to come`;
        base = fr.length === 2 ? fr[0] + fr[1] : null; i += fr.length;
      }
      const bonus = base != null && f === cosmic && mark ? 10 : 0, pts = base == null ? null : base + bonus;
      if (pts != null) run += pts;
      out.push({ f, text: text + (bonus ? ' + 🌟 10 cosmic' : '') + (tag ? ` (${tag})` : ''), pts, total: pts == null ? null : run, cum });
    });
    return out;
  }

  function hint() {
    const v = L();
    let t = '';
    if (S.phase === 'playing' && v.me != null) {
      if (v.wait && v.wait !== SETTLE) t = v.wait;
      else if (canBowl()) t = gl || flat ? (coach ? coach + ' ' : '') + 'Drag back from anywhere on the lane and let go. Sideways sets the line; further back is faster.' : '';
    }
    if ($('lnHint').textContent !== t) $('lnHint').textContent = t;
  }

  function renderRivals() {
    const v = L(), box = $('lnRivals'); box.innerHTML = '';
    for (const r of v.rows) {
      if (r.id === S.me?.id) continue;
      const chip = ctx.el('span', 'ln-rival');
      chip.style.setProperty('--c', colorOf(r.id));
      chip.append(ctx.el('b', '', ctx.player(r.id)?.name ?? '?'), ctx.el('span', '', r.done ? `🏁 ${r.total}` : `F${r.frame + 1} · ${r.total}`));
      if (r.last && Date.now() / 1000 - r.last.at < 4) chip.append(ctx.el('em', 'ln-pop', r.last.word === 'strike' ? 'X' : r.last.word === 'spare' ? '/' : String(r.last.n)));
      // #1657: a rival's first-ball splits, so the tough leaves they left show across the alley
      const sp = r.splits?.length || 0;
      if (sp) chip.append(ctx.el('small', 'ln-split', `🪓${sp > 1 ? ` ×${sp}` : ''}`));
      box.append(chip);
    }
  }

  function renderSheet() {
    const v = L(), box = $('lnSheet'), wasOpen = box.querySelector('details.ln-why')?.open, me = myRow(); box.innerHTML = '';
    const t = ctx.el('table', 'ln-tab');
    const head = ctx.el('tr'); head.append(ctx.el('th', '', ''));
    for (let f = 0; f < v.nframes; f++) head.append(ctx.el('th', f === v.cosmic ? 'ln-cos' : '', f === v.cosmic ? `🌟${f + 1}` : String(f + 1)));
    head.append(ctx.el('th', '', 'Σ'));
    t.append(head);
    for (const r of v.rows) {
      const tr = ctx.el('tr', r.id === S.me?.id ? 'me' : '');
      const nm = ctx.el('td', 'ln-nm', ctx.player(r.id)?.name ?? '?'); nm.style.color = colorOf(r.id);
      tr.append(nm);
      for (let f = 0; f < v.nframes; f++) {
        const td = ctx.el('td', 'ln-f' + (f === r.frame && !r.done ? ' now' : ''));
        const fr = r.frames[f];
        const m = fr ? marks(fr, f === v.nframes - 1) : [];
        if (m[0] === 'X') td.classList.add('ln-fx'); else if (m.includes('/')) td.classList.add('ln-fsp');   // a strike or spare frame lights up its box
        const balls = ctx.el('div', 'ln-balls');
        const first = r.frames.slice(0, f).reduce((n, q) => n + q.length, 0), splits = new Set(r.splits || []);
        (m.length ? m : [' ']).forEach((x, bi) => {
          const sp = ctx.el('span', (x === 'X' ? 'ln-x' : x === '/' ? 'ln-sp' : x === '-' ? 'ln-miss' : '') + (splits.has(first + bi) ? ' ln-split' : ''), x);
          if (splits.has(first + bi)) sp.title = 'Split';
          balls.append(sp);
        });
        td.append(balls, ctx.el('div', 'ln-cum', r.cum[f] != null ? String(r.cum[f]) : ' '));
        tr.append(td);
      }
      tr.append(ctx.el('td', 'ln-tot', String(r.total)));
      if (r.top) tr.title = `Top ball speed ${Math.round(r.top / 1.609)} mph`;
      t.append(tr);
    }
    if (v.mode === 'game') box.append(t);
    // #1644: on a narrow screen the sheet slides to the frame that's being bowled, so it stays in view
    if (v.mode === 'game' && me) {
      const cur = Math.max(0, Math.min(v.nframes - 1, me.frame ?? 0));  // the frame being bowled (0-based, as the server counts)
      const th = t.querySelectorAll('tr:first-child th')[cur + 1];
      if (th && box.scrollWidth > box.clientWidth) box.scrollLeft = th.offsetLeft - box.clientWidth / 2 + th.offsetWidth / 2;
    }
    if (me && v.mode === 'game') {
      const det = ctx.el('details', 'ln-why'); det.append(ctx.el('summary', '', '📖 How my score adds up'));
      if (wasOpen) det.open = true;
      const ol = ctx.el('div', 'ln-whylist');
      for (const x of explain(me, v.nframes, v.cosmic)) ol.append(ctx.el('p', 'hint left', `F${x.f + 1}: ${x.text}${x.pts == null ? ' …waiting for the bonus' : ` → ${x.pts} (total ${x.total})`}`));
      det.append(ol); box.append(det);
    }
    // #2174.6 first-ball average, 🔥 marks in a row, spares made; ⚔️ frames won in match play; 🎯 the challenge's leaves
    const st = ctx.el('table', 'ln-tab ln-stats'), sh = ctx.el('tr');
    for (const h of ['', 'First ball', 'Spares', '🔥', ...(v.match ? ['⚔️ Frames'] : [])]) sh.append(ctx.el('th', '', h));
    st.append(sh);
    for (const r of v.rows) {
      const s_ = r.stats || {}, tr = ctx.el('tr', r.id === S.me?.id ? 'me' : ''), nm = ctx.el('td', 'ln-nm', ctx.player(r.id)?.name ?? '?');
      nm.style.color = colorOf(r.id);
      tr.append(nm, ctx.el('td', '', String(s_.fba ?? 0)), ctx.el('td', '', s_.conv ? `${s_.conv[0]}/${s_.conv[1]}` : '-'), ctx.el('td', '', String(s_.marks ?? 0)),
        ...(v.match ? [ctx.el('td', '', String(v.fw?.[r.id] ?? 0))] : []));
      st.append(tr);
    }
    if (v.mode === 'game') box.append(st);
    if (v.mode !== 'game') {
      for (const r of v.rows) {
        if (!r.drills?.length) continue;
        box.append(ctx.el('p', 'hint left', `${ctx.player(r.id)?.name ?? '?'}: ${r.drills.map(([n, k, ok]) => `${ok ? '✅' : '❌'} ${n} (${k})`).join(' · ')}`));
      }
      if (v.mode === 'spares') box.append(ctx.el('p', 'hint left', `🎯 ${v.day ? `📅 Today's leaves (${v.day})` : 'Leaves'}: ${(v.leaves || []).join(', ')}. 10 a conversion, 1 a pin.`));
    }
    if (v.rolloff) box.append(ctx.el('p', 'hint left', `⚔️ Roll-off ${v.rolloff.n}: ${v.rolloff.pids.map((id) => `${ctx.player(id)?.name ?? '?'} ${v.rolloff.pins[id] ?? '…'}`).join(' vs ')}`));
    if (v.bumpers) box.append(ctx.el('p', 'hint left', '🛡️ Bumpers are up: no gutter balls.'));
    const pb = personalBest(v, me);
    if (pb || S.phase === 'over') {
      const was = (() => { try { return JSON.parse(localStorage.getItem(`ln.best.${v.mode}`)) || {}; } catch { return {}; } })();
      box.append(ctx.el('p', 'hint left', `${pb?.newScore ? '⭐ New personal best! ' : ''}🏅 Your best: ${was.score || 0}${was.conv ? ` · spares ${was.conv}%` : ''} over ${was.games || 0} game${was.games === 1 ? '' : 's'}`));
    }
    if (v.mode === 'game') box.append(ctx.el('p', 'hint left', `🌟 Frame ${v.cosmic + 1} is cosmic: a strike or spare in it scores +10 more.`));
    if (me?.top) box.append(ctx.el('p', 'hint left', `🚀 Your fastest ball: ${Math.round(me.top / 1.609)} mph (${Math.round(me.top)} km/h).`));
    box.append(ctx.el('p', 'hint left', `🛢️ The faint sheen down the middle is the oil: the ball skids on it and only hooks once it reaches the dry boards. Your lane's oil is ${v.oil} m long` + (v.oil0 - v.oil >= 0.05 ? ` (📉 down from ${v.oil0}: it breaks down as you bowl, so the hook starts earlier — ease the spin or aim a little right of where you did).` : '.')));
  }

  // where the ball, my pins, the sweep bar and the pinsetter are right now
  function scene(now) {
    const v = L();
    if (!anim) {
      return { ball: null, pins: v.standing.map((k) => ({ k, x: v.lane.spots[k][0], y: v.lane.spots[k][1], fall: 0 })), bar: null, setter: null };
    }
    const st = rolling(now, v), sh = anim.shot, u = ((now - anim.t0) / 1000) * FPS - sh.frames;
    if (u < 0) return { ...st, bar: null, setter: null };
    // the sweep bar: down in front of the head pin, back to the pit, up again
    const front = v.lane.head - 0.32, back = v.lane.pit + 0.12;
    const bar = { h: 0.95 - 0.85 * ph(u, BAR.drop) + 0.85 * ph(u, BAR.lift), y: front + (back - front) * ph(u, BAR.sweep) };
    const lift = 0.5 * ph(u, BAR.drop) - 0.5 * ph(u, [BAR.lift[0], BAR.lift[1] + 4]);  // the setter holding the spare leave up
    const pins = [];
    for (const p of st.pins) {
      if (anim.keep.has(p.k) && !p.gone && p.fall < 0.5) { pins.push({ ...p, fall: 0, dx: 0, dy: 1, lift }); continue; }
      if (p.gone) continue;
      if (u > BAR.drop[1]) p.y = Math.max(p.y, bar.y + 0.08);  // pushed along in front of the bar
      if (p.y < v.lane.pit + 0.05) pins.push(p);
    }
    // a fresh rack comes down from the masking unit
    let setter = null;
    if (anim.reset && u >= SET[0]) {
      const drop = 0.75 * (1 - ph(u, SET));
      setter = { h: drop + 0.4 + 0.45 * ph(u, [SET[1], POST]) };
      pins.length = 0;  // (the old rack is all in the pit by now: the bar reached the back at BAR.sweep's end)
      for (let k = 0; k < 10; k++) pins.push({ k, x: v.lane.spots[k][0], y: v.lane.spots[k][1], fall: 0, lift: drop });
    }
    return { ball: st.ball, pins, bar: bar.h < 0.94 ? bar : null, setter };
  }

  // the roll itself, played back from the server's tracks
  function rolling(now, v) {
    const sh = anim.shot, f = ((now - anim.t0) / 1000) * FPS;
    const bf = sh.tracks.ball, bi = Math.min(bf.length - 1, Math.max(0, Math.floor(f)));
    const next = bf[Math.min(bi + 1, bf.length - 1)], blend = Math.max(0, Math.min(1, f - bi));
    const ball = f < bf.length + 2 ? { x: lerp(bf[bi][0], next[0], blend), y: lerp(bf[bi][1], next[1], blend), f } : null;
    const tr = new Map(sh.tracks.pins.map((t) => [t.k, t]));
    const pins = sh.before.map((k) => {
      const t = tr.get(k);
      const p = { k, x: v.lane.spots[k][0], y: v.lane.spots[k][1], fall: 0, dx: 0, dy: 1 };
      if (t) {
        const i = Math.floor(f - t.s);
        if (i >= 0) {
          const a = t.f[Math.min(t.f.length - 1, i)], b = t.f[Math.min(t.f.length - 1, i + 3)];
          p.x = a[0]; p.y = a[1]; p.dx = b[0] - t.f[0][0]; p.dy = b[1] - t.f[0][1];
          p.fall = Math.min(1, (i + 1) / 7);
          if (t.out && i >= t.f.length - 1) p.gone = true;
        }
      }
      if (sh.saved === k && f > sh.frames - 6) { p.fall = Math.min(1, (f - sh.frames + 6) / 7); p.dx = 0.3; p.dy = 0.5; }
      return p;
    });
    return { ball, pins };
  }

  function loop(now) {
    if (!$('lnStage')) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    if (!S?.lanes) return;
    if (anim) {
      const f = ((now - anim.t0) / 1000) * FPS, sh = anim.shot, ln = L().lane, bf = sh.tracks.ball;
      // the ball's rumble follows its speed down the lane, hollow in the gutter, and stops in the pit
      const bi = Math.floor(f);
      if (bi >= 1 && bi < bf.length) {
        const [x0, y0] = bf[bi - 1], [x1, y1] = bf[bi], inGut = Math.abs(x1) > ln.w / 2 + 0.02;
        if (inGut && !anim.gut) { anim.gut = true; SND.gutter(); }
        rumble(y1 < ln.pit ? Math.min(1, Math.hypot(x1 - x0, y1 - y0) / 0.3) : 0, inGut);
      } else rumble(0);
      if (!anim.pit && bi >= bf.length - 1) { anim.pit = true; SND.pit(sh.knocked.length > 0); }
      // each pin tocks as it's hit, after a thump for the ball meeting the rack
      const hits = sh.tracks.pins.map((t) => t.s).sort((a, b) => a - b);
      if (anim.hi === 0 && hits.length && f >= hits[0]) { anim.hi = 1; crash(sh.knocked.length, bf[Math.min(bf.length - 1, bi)]?.[0]); if (sh.knocked.length >= 7) gl?.shake(); }
      if (!anim.order) anim.order = sh.tracks.pins.slice().sort((a, b) => a.s - b.s);
      while (anim.hits < hits.length && f >= hits[anim.hits]) {
        const pt = anim.order[anim.hits], px = pt?.f?.[0]?.[0] ?? 0;
        tock(Math.max(0.35, 1 - anim.hits * 0.06), 0, pt?.k ?? -1, px);
        if (anim.hits % 3 === 1) tock(0.4, 0.03 + Math.random() * 0.05, -1, px);
        anim.hits++;
      }
      if (!anim.said && f >= sh.frames) {
        anim.said = true;
        const w = sh.word === 'strike' ? 'STRIKE!' : sh.word === 'spare' ? 'SPARE!' : sh.gutter && !sh.knocked.length ? 'Gutter…' : `${sh.knocked.length}`;
        word(w, sh.word);
        {  // where the ball met the rack, and what to change
          const hd = L().lane.head, b = sh.tracks.ball, i = b.findIndex((q) => q[1] >= hd - 0.05), dx = i >= 0 ? b[i][0] : null;
          if (dx == null || sh.gutter && !sh.knocked.length) coach = sh.gutter ? '🪣 Into the gutter: aim a little more toward the middle, or ease the hook.' : '';
          else if (Math.abs(dx) < 0.03) coach = '🎯 Dead centre on the head pin: a hit like that can leave a split. Try the pocket, a hand to one side.';
          else if (Math.abs(dx) < 0.1) coach = '🎯 In the pocket!';
          else coach = `${Math.abs(dx) < 0.2 ? '↔️ Hit' : '↔️ Way'} ${dx < 0 ? 'left' : 'right'} of the pocket: ${dx < 0 ? 'stand or aim a bit further right' : 'stand or aim a bit further left'}.`;
        }
        const mine = myRow();
        if (mine?.done) { const t = setTimeout(() => { timers.delete(t); if ($('lnWord')) word(`🏁 ${mine.total}`, 'final', 2600); }, 1300); timers.add(t); }  // the final score, before the game ends (#130); #1638
        if (sh.word === 'strike') { ctx.sfx?.('fanfare'); ctx.confetti?.(); } else if (sh.word === 'spare') ctx.sfx?.('good');
        else if (mine && (mine.splits || []).includes(rollCount(mine) - 1)) { SND.split(); coach = `🪓 Split! ${coach}`; }
      }
      // the pinsetter, then the ball coming back up the return
      const u = f - sh.frames;
      if (anim.post === 0 && u >= BAR.drop[0]) { anim.post = 1; SND.sweep(); }
      if (anim.post === 1 && anim.reset && u >= SET[0]) { anim.post = 2; SND.setter(); }
      if (!ret && u >= 4 && gl) { ret = { t0: now }; SND.whirr(); }
      if (u >= POST) { anim = null; holdUntil = now + 250; controls(); hint(); }
    }
    if (ret?.t0 && now - ret.t0 > RETURN_MS) { ret = { rest: true }; SND.clunk(); }
    if (!settled && !anim && now >= settleAt && now > holdUntil) { settled = true; controls(); hint(); }
    const ready = canBowl(), rollButton = $('lnRoll');
    if (rollButton.disabled === ready) rollButton.disabled = !ready;
    const r = aimed() || (ready && (keyAim || rollButton.closest('details').open || now < aimShowUntil) ? manualAim() : null), bar = $('lnPower');
    // #906: while dragging, the speed it would go, or how to call it off
    const dt = $('lnDrag');
    if (drag) {
      const txt = r && r.speed > 0.08 ? `${Math.round(KMH(r.speed) / 1.609)} mph · let go to roll` : '↩ Release here to cancel';
      if (dt.textContent !== txt) dt.textContent = txt;
      dt.hidden = false; dt.classList.toggle('cancel', !(r && r.speed > 0.08));
    } else if (!dt.hidden) dt.hidden = true;
    // #917: the last shot's coaching stays on the lane until the next roll
    const cc = $('lnCoach'), ctxt = coach && !anim ? coach : '';
    if (cc.textContent !== ctxt) { cc.textContent = ctxt; cc.hidden = !ctxt; }
    bar.hidden = !r;
    if (r) { const fill = bar.firstElementChild; fill.style.height = `${r.speed * 100}%`; fill.style.background = powerCss(r.speed); }
    const idle = !anim && !drag && !(gl?.moving?.());
    if (idle && now - lastDraw < 66) return;
    lastDraw = now;
    still = idle;  // idle redraws are drawn sharp and kept out of the frame-rate watch (#107/#109)
    (gl || flat)?.draw(now, scene(now), r);
  }

  function word(text, kind, ms = 1500) {
    const w = $('lnWord'); if (!w) return;
    w.textContent = text; w.className = `ln-word ${kind || ''}`; w.hidden = false;
    w.style.animationDuration = `${ms}ms`;
    clearTimeout(word.t); word.t = setTimeout(() => { w.hidden = true; }, ms);
  }

  // ---------- three.js: world x = lane x, world z = -lane y, y up. My lane at x = 0, rivals either side.
  function canvasTex(T, w, h, paint) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); if (g) paint(g, w, h);
    const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  }

  function make3d(stage) {
    const T = window.THREE;
    const renderer = GL3.renderer({}, { onLost: () => GL3.revive(stage, { build: () => { gl?.dispose(); gl = null; return (gl = make3d(stage)); }, flat: () => { flat ||= make2d(stage); }, unflat: () => { flat?.dispose?.(); flat = null; } }) });
    if (!renderer) return null;
    stage.prepend(renderer.domElement);
    const v0 = L(), ln = v0.lane, W = ln.w, HEAD = ln.head, PIT = ln.pit, PITCH = W + 0.75, R = ln.ballR;
    const scene = new T.Scene(); scene.background = new T.Color(0x0e0a1c);
    const camera = new T.PerspectiveCamera(30, 1, 0.05, 120);
    const stg = GL3.stage(renderer, scene, {
      exposure: 1.05, hemi: [0xfff1e0, 0x24163a, 0.75],
      key: { i: 0.75, pos: [1.5, 8, -HEAD + 3], area: 2.2, near: 1, far: 20 },
      env: { walls: 0x1a1030, lamp: 0xfff4e6, accent: 0xffd9b0, floor: 0x3a2412 },  // (a pink accent read as a pink patch in the oil, #132)
      sky: { top: 0x07040f, horizon: 0x2b1650, bottom: 0x0e0a1c, band: 0.1 },
    });
    stg.key.target.position.set(0, 0, -HEAD);
    const low = stg.low;
    const len = PIT + 3, zMid = -(len / 2 - 1.5);
    const disposables = [];
    // #117 the lane: maple boards at the front and on the pin deck, pine down the middle, each board its own
    // shade with a fine grain; the arrows, dots, range finders and pin spots; a clear coat that's glossy where it's
    // oiled (the front two thirds) and duller on the dry back end
    const TW = low ? 128 : 256, TH = low ? 2048 : 4096;
    // #137 the oil pattern for this game's Oil setting: heaviest down the middle boards, tapering to the edges
    // and ending earlier out there (a "Christmas tree"), out to the setting's oil length. 0..1 by board and
    // distance from the foul line. The clear coat is glossy where it's oiled, duller on the dry back end.
    const OILL = v0.oil0 || v0.oil || 12;
    const oilAt = (b, d) => {
      const c = 1 - Math.min(1, Math.abs(b - 19) / 19.5), end = OILL * (0.55 + 0.45 * c);
      if (d < 0 || d > end + 0.8) return 0;
      return (0.35 + 0.65 * c) * (d < end ? 1 : 1 - (d - end) / 0.8);
    };
    const wood = canvasTex(T, TW, TH, (g, w, h) => {
      const boards = 39, bw = w / boards, Y = (y) => h - ((y + 1.5) / len) * h;
      const pine = [Y(HEAD - 0.6), Y(4.6)];  // (canvas y runs the other way)
      for (let b = 0; b < boards; b++) {
        const tone = Math.random() * 8;
        g.fillStyle = `hsl(33, 52%, ${64 + tone}%)`; g.fillRect(b * bw, 0, bw, h);
        g.fillStyle = `hsl(27, 50%, ${55 + tone}%)`; g.fillRect(b * bw, pine[0], bw, pine[1] - pine[0]);
        g.fillStyle = 'rgba(80,45,15,.22)'; g.fillRect(b * bw, 0, Math.max(0.6, bw * 0.08), h);
        for (let i = 0; i < (low ? 40 : 110); i++) {
          g.fillStyle = `rgba(${110 + Math.random() * 30},${60 + Math.random() * 20},25,${0.04 + Math.random() * 0.1})`;
          g.fillRect(b * bw + Math.random() * bw, Math.random() * h, 0.5 + Math.random() * 0.6, 30 + Math.random() * 120);
        }
        // the joins where the boards are butted end to end
        for (let j = 0; j < 3; j++) { g.fillStyle = 'rgba(70,40,15,.25)'; g.fillRect(b * bw, Math.random() * h, bw, 1); }
      }
      g.fillStyle = 'rgba(70,35,10,.35)'; g.fillRect(0, pine[0] - 1, w, 2); g.fillRect(0, pine[1] - 1, w, 2);
      g.fillStyle = '#3a1d0e';
      const sc = w / 128;
      for (const bd of [5, 10, 15, 20, 25, 30, 35]) {  // the arrows, about 4.5 m out
        const x = (bd / boards) * w, y = Y(4.5 + Math.abs(bd - 20) * 0.08);
        g.beginPath(); g.moveTo(x, y - 14 * sc); g.lineTo(x - 2.4 * sc, y + 4 * sc); g.lineTo(x + 2.4 * sc, y + 4 * sc); g.closePath(); g.fill();
      }
      for (const bd of [3, 5, 8, 11, 14, 25, 28, 31, 34, 36]) { g.beginPath(); g.arc((bd / boards) * w, Y(2.1), 1.4 * sc, 0, 7); g.fill(); }
      for (const bd of [10, 30]) g.fillRect((bd / boards) * w - sc, Y(12.2), 2 * sc, 18 * sc);  // range finders
      g.fillStyle = 'rgba(30,18,10,.7)'; g.fillRect(0, Y(0) - 1.5 * sc, w, 3 * sc);  // the foul line (#134), and a mesh strip over it
      // the oil: a faint cool sheen you can just make out, strongest down the middle (#137)
      for (let b = 0; b < boards; b++) for (let d = 0; d < OILL + 1; d += 0.25) {
        const o = oilAt(b + 0.5, d); if (o <= 0) continue;
        g.fillStyle = `rgba(235,245,255,${(0.07 * o).toFixed(3)})`; g.fillRect(b * bw, Y(d + 0.25), bw, Y(d) - Y(d + 0.25) + 0.5);
      }
      g.fillStyle = 'rgba(60,30,10,.35)'; for (const [sx, sy] of ln.spots) { g.beginPath(); g.arc(w / 2 + (sx / W) * w, Y(sy), 3 * sc, 0, 7); g.fill(); }
    });
    const laneMat = new T.MeshStandardMaterial({ map: wood, roughness: low ? 0.2 : 1, metalness: 0, emissive: 0x000000, envMapIntensity: 0.9 });
    if (!low) {
      laneMat.roughnessMap = canvasTex(T, 39, 256, (g, w, h) => {
        for (let y = 0; y < h; y++) {
          const d = (1 - y / h) * len - 1.5;  // distance from the foul line
          for (let b = 0; b < w; b++) {
            const r = d < 0 ? 0.4 : 0.3 - 0.24 * oilAt(b + 0.5, d);
            g.fillStyle = `rgb(0,${Math.round(r * 255)},0)`; g.fillRect(b, y, 1, 1);
          }
        }
      });
    }
    const gutterMat = new T.MeshStandardMaterial({ color: 0x3f3d4e, roughness: 0.34, metalness: 0.7, side: T.DoubleSide, envMapIntensity: 1.2 });
    const capMat = new T.MeshStandardMaterial({ color: 0x23212b, roughness: 0.4, metalness: 0.2 });  // (was purple: with its pink edge it read as part of the lane, #132)
    const glowMats = [0x9b6bff, 0x4cc9f0].map((c) => new T.MeshBasicMaterial({ color: c, toneMapped: false }));
    // #136 a tenpin's turned profile (radius, height in m): the base, the belly at 11 cm, the neck at 25 cm, the head
    const PH = 0.381;
    const pinGeo = (() => {
      const pr = [[0, 0], [0.025, 0], [0.033, 0.004], [0.044, 0.022], [0.054, 0.05], [0.0595, 0.085], [0.0605, 0.114], [0.0585, 0.145],
        [0.051, 0.178], [0.04, 0.207], [0.03, 0.23], [0.0235, 0.25], [0.0228, 0.265], [0.025, 0.285], [0.029, 0.31], [0.0318, 0.333],
        [0.0315, 0.35], [0.0275, 0.366], [0.019, 0.376], [0.008, 0.3805], [0, PH]];
      const geo = new T.LatheGeometry(pr.map(([x, y]) => new T.Vector2(x, y)), low ? 16 : 32);
      // (a lathe's v runs by profile point, not height: the stripes used to land on the head. Map v to height.)
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / PH);
      return geo;
    })();
    const pinTex = canvasTex(T, 64, 256, (g, w, h) => {
      const at = (y) => h * (1 - y / PH);  // canvas y for a height on the pin (the texture's flipped: top is the head)
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fffefb'); gr.addColorStop(1, '#f1ede4');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#c0262d'; g.fillRect(0, at(0.262), w, at(0.252) - at(0.262)); g.fillRect(0, at(0.245), w, at(0.235) - at(0.245));
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, at(0.006), w, h - at(0.006));  // the scuffed base
    });
    const pinMat = new T.MeshPhysicalMaterial ? new T.MeshPhysicalMaterial({ map: pinTex, roughness: 0.3, clearcoat: low ? 0 : 0.8, clearcoatRoughness: 0.12, metalness: 0, emissive: 0x000000 })
      : new T.MeshStandardMaterial({ map: pinTex, roughness: 0.22, metalness: 0, emissive: 0x000000 });
    // shared pieces of every lane
    const deckGeo = new T.PlaneGeometry(W, len);
    const gutGeo = new T.CylinderGeometry(0.12, 0.12, len, 12, 1, true, 0, Math.PI);
    const divW = PITCH - W - 0.48, divGeo = new T.BoxGeometry(divW, 0.07, len);
    const edgeGeo = new T.BoxGeometry(0.012, 0.006, len);
    const pitGeo = new T.BoxGeometry(PITCH, 0.9, 0.2), pitMat = new T.MeshStandardMaterial({ color: 0x0d0816, roughness: 0.95 });
    const maskGeo = new T.BoxGeometry(PITCH, 0.62, 1.2), maskMat = new T.MeshStandardMaterial({ color: 0x17313b, roughness: 0.5 });
    const faceGeo = new T.PlaneGeometry(PITCH - 0.02, 0.6);
    const stripGeo = new T.BoxGeometry(PITCH - 0.12, 0.025, 0.025), stripMat = new T.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false });
    const barGeo = new T.BoxGeometry(W + 0.36, 0.17, 0.05), barMat = new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.4,
      map: canvasTex(T, 256, 32, (g, w, h) => {  // brushed steel with a black-and-amber band along the bottom
        g.fillStyle = '#9b9ca6'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`; g.fillRect(0, Math.random() * h, w, 1); }
        for (let x = -h; x < w; x += 16) { g.fillStyle = '#f2b705'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 8, h); g.lineTo(x + 8 + 10, h * 0.55); g.lineTo(x + 10, h * 0.55); g.fill(); }
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h * 0.55, w, 1);
      }) });
    const setGeo = new T.BoxGeometry(W + 0.1, 0.05, 1.05), setMat = new T.MeshStandardMaterial({ color: 0x55525e, roughness: 0.5, metalness: 0.5 });
    const deckZ = -(ln.spots.reduce((a, s) => a + s[1], 0) / ln.spots.length);
    // #145 the pinsetter in more detail. The sweep bar: the steel beam with a black rubber pad along its face, carried on
    // two arms that rise to pivots in the masking unit. The spotting table: a plate with ten pin cups under it in the
    // rack's triangle, a frame round its edge and four guide rods it rides down on.
    const armMat = new T.MeshStandardMaterial({ color: 0x3a3b44, roughness: 0.45, metalness: 0.6 });
    const padMat = new T.MeshStandardMaterial({ color: 0x111114, roughness: 0.9 });
    const padGeo = new T.BoxGeometry(W + 0.3, 0.08, 0.025), armGeo = new T.BoxGeometry(0.05, 1.0, 0.05), pivotGeo = new T.CylinderGeometry(0.045, 0.045, 0.09, 12);
    pivotGeo.rotateZ(Math.PI / 2);
    function makeBar() {
      const g = new T.Group(), beam = new T.Mesh(barGeo, barMat); beam.castShadow = !low; g.add(beam);
      const pad = new T.Mesh(padGeo, padMat); pad.position.set(0, -0.045, 0.035); g.add(pad);
      for (const sx of [-1, 1]) {
        const arm = new T.Mesh(armGeo, armMat); arm.position.set(sx * (W / 2 + 0.2), 0.5, -0.01); g.add(arm);
        const piv = new T.Mesh(pivotGeo, armMat); piv.position.set(sx * (W / 2 + 0.2), 0.98, -0.01); g.add(piv);
        const brace = new T.Mesh(new T.BoxGeometry(0.03, 0.03, 0.22), armMat); brace.position.set(sx * (W / 2 + 0.2), 0.12, -0.12); brace.rotation.x = 0.5; g.add(brace);
      }
      return g;
    }
    const cupGeo = new T.CylinderGeometry(0.07, 0.06, 0.07, low ? 8 : 16, 1, true), cupMat = new T.MeshStandardMaterial({ color: 0x8a8c96, roughness: 0.35, metalness: 0.7, side: T.DoubleSide });
    const rodGeo = new T.CylinderGeometry(0.016, 0.016, 1.2, 8), rimGeo = new T.BoxGeometry(W + 0.14, 0.035, 0.035), rimGeo2 = new T.BoxGeometry(0.035, 0.035, 1.07);
    function makeSetter() {
      const g = new T.Group(), plate = new T.Mesh(setGeo, setMat); plate.castShadow = !low; g.add(plate);
      for (const [px, py] of ln.spots) { const c = new T.Mesh(cupGeo, cupMat); c.position.set(px, -0.06, -py - deckZ); g.add(c); }
      for (const sz of [-1, 1]) { const r = new T.Mesh(rimGeo, armMat); r.position.set(0, 0.03, sz * 0.52); g.add(r); }
      for (const sx of [-1, 1]) { const r = new T.Mesh(rimGeo2, armMat); r.position.set(sx * (W / 2 + 0.05), 0.03, 0); g.add(r); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const rod = new T.Mesh(rodGeo, armMat); rod.position.set(sx * (W / 2 - 0.05), 0.62, sz * 0.45); g.add(rod); }
      return g;
    }
    // The pinsetter panels repeat the stepped brass trim from the back wall.
    const fascia = (num) => {
      const t = canvasTex(T, 512, 160, (g, w, h) => {
        const enamel = g.createLinearGradient(0, 0, 0, h);
        enamel.addColorStop(0, '#21505b');
        enamel.addColorStop(1, '#101f31');
        g.fillStyle = enamel; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#ce9d59'; g.lineWidth = 3;
        g.strokeRect(8, 8, w - 16, h - 16);
        g.strokeStyle = '#edca8b';
        for (const side of [-1, 1]) {
          for (let step = 0; step < 3; step++) {
            const x = w / 2 + side * (86 + step * 13), y = 53 + step * 13;
            g.beginPath(); g.moveTo(x, y); g.lineTo(w / 2 + side * 222, y); g.stroke();
          }
        }
        g.font = '800 94px system-ui, sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff1c8';
        g.fillText(String(num), w / 2, h / 2 + 4);
      });
      t.colorSpace = T.SRGBColorSpace;
      disposables.push(t);
      return new T.MeshBasicMaterial({ map: t, toneMapped: false });
    };
    const kickMat = new T.MeshStandardMaterial({ color: 0x1d1830, roughness: 0.22, metalness: 0.5 });
    const curtainMat = new T.MeshStandardMaterial({ color: 0x0b0714, roughness: 1, side: T.DoubleSide });
    const lanes = [];  // [{x, grp, pins: [mesh x10], bar, setter, id}]
    // how high the ball's middle is: on the boards, falling over the edge, then riding the channel's curve
    const LOW = R - 0.118;   // resting on the bottom of the 12 cm half pipe
    function ballHeight(x) {
      const over = Math.abs(x) - W / 2, u = over - 0.12;
      if (over <= 0) return R;
      return u < 0 ? R + (LOW - R) * Math.sin((over / 0.12) * Math.PI / 2) : LOW + Math.min(0.05, (u / 0.05) ** 2 * 0.04);
    }
    // bright steel lips along both edges of each channel, so its shape shows
    const gutLipGeo = new T.BoxGeometry(0.014, 0.01, len), gutLipMat = new T.MeshStandardMaterial({ color: 0xc9cbd6, roughness: 0.25, metalness: 0.85, envMapIntensity: 1.5 });
    function buildLane(x, empty) {
      const grp = new T.Group(); grp.position.x = x;
      // #1651: only your own lane (x = 0) takes the cosmic glow; rivals' lanes get their own materials
      const mineLane = x === 0, laneM = mineLane ? laneMat : laneMat.clone(), pinM = mineLane ? pinMat : pinMat.clone();
      const deck = new T.Mesh(deckGeo, laneM); deck.rotation.x = -Math.PI / 2; deck.position.z = zMid; deck.receiveShadow = true; grp.add(deck);
      for (const sx of [-1, 1]) {
        const gut = new T.Mesh(gutGeo, gutterMat);
        gut.rotation.set(Math.PI / 2, 0, -Math.PI / 2, 'ZYX');  // a half pipe along the lane, open side up
        gut.position.set(sx * (W / 2 + 0.12), 0, zMid); grp.add(gut);
        for (const edge of [0.004, 0.236]) { const lip = new T.Mesh(gutLipGeo, gutLipMat); lip.position.set(sx * (W / 2 + edge), 0.002, zMid); grp.add(lip); }
        if (x === 0 && L().bumpers) {   // #2174.8 🛡️ bumpers over my gutters
          const bump = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, len, 10), new T.MeshStandardMaterial({ color: 0xff5d8f, emissive: 0x7a1030, roughness: 0.5 }));
          bump.rotation.x = Math.PI / 2; bump.position.set(sx * (W / 2 + 0.06), 0.06, zMid); grp.add(bump);
        }
      }
      // the capping between this lane and the next on the right (and on my lane's left too), with neon edges
      for (const dx of x === 0 ? [-1, 1] : [1]) {
        const div = new T.Mesh(divGeo, capMat); div.position.set(dx * PITCH / 2, 0.035, zMid); grp.add(div);
        if (!low) for (const sx of [-1, 1]) { const e = new T.Mesh(edgeGeo, glowMats[(Math.round(x / PITCH) + 9 + (dx < 0 ? 1 : 0)) % 2]); e.position.set(dx * PITCH / 2 + sx * (divW / 2 - 0.01), 0.072, zMid); grp.add(e); }
      }
      const pit = new T.Mesh(pitGeo, pitMat); pit.position.set(0, 0.45, -PIT - 0.4); grp.add(pit);
      // the masking unit over the pins, its fascia facing the bowler, and the pin-deck light under it
      const mask = new T.Mesh(maskGeo, maskMat); mask.position.set(0, 1.05, -PIT + 0.2); grp.add(mask);
      if (!low || x === 0) { const f = new T.Mesh(faceGeo, fascia(12 + Math.round(x / PITCH))); f.position.set(0, 1.05, -PIT + 0.805); grp.add(f); }
      // the kickbacks: glossy side panels that flank the pin deck, and a dark curtain across the pit
      for (const sx of [-1, 1]) {
        const kb = new T.Mesh(new T.BoxGeometry(0.06, 0.5, 1.5), kickMat); kb.position.set(sx * (W / 2 + 0.2), 0.25, -PIT + 0.55); grp.add(kb);
      }
      const curtain = new T.Mesh(new T.PlaneGeometry(W + 0.5, 0.5), curtainMat); curtain.position.set(0, 0.28, -PIT - 0.28); grp.add(curtain);
      const strip = new T.Mesh(stripGeo, stripMat); strip.position.set(0, 0.73, -PIT + 0.8); grp.add(strip);
      let pins;
      if (empty) {  // a lane nobody's on: a still rack, one draw call
        const im = new T.InstancedMesh(pinGeo, pinM, 10), m4 = new T.Matrix4(); im.castShadow = false;
        ln.spots.forEach(([px, py], k) => im.setMatrixAt(k, m4.makeTranslation(px, 0, -py)));
        grp.add(im); pins = [];
      } else {
        pins = ln.spots.map(([px, py]) => { const m = new T.Mesh(pinGeo, pinM); m.position.set(px, 0, -py); m.castShadow = !low; m.receiveShadow = !low; grp.add(m); return m; });
      }
      const bar = empty ? null : makeBar(), setter = empty ? null : makeSetter();
      if (bar) { bar.visible = false; grp.add(bar); }
      if (setter) { setter.visible = false; setter.position.z = deckZ; grp.add(setter); }
      scene.add(grp);
      return { x, grp, pins, bar, setter, empty, ev: null };
    }
    lanes.push(buildLane(0));
    // #134 the foul line: a red strip right across the lane and gutters, lit a touch so it reads from the
    // approach, and the foul-light posts on the cappings either side
    {
      const fl = new T.Mesh(new T.BoxGeometry(W + 0.5, 0.004, 0.012), new T.MeshStandardMaterial({ color: 0x24160c, roughness: 0.6 }));
      fl.position.set(0, 0.002, 0); scene.add(fl);
      const postMat = new T.MeshStandardMaterial({ color: 0x1b1426, roughness: 0.4, metalness: 0.4 }), eye = new T.MeshBasicMaterial({ color: 0xff2a3a, toneMapped: false });
      for (const sx of [-1, 1]) {
        const post = new T.Mesh(new T.BoxGeometry(0.05, 0.09, 0.05), postMat); post.position.set(sx * PITCH / 2, 0.115, 0); scene.add(post);
        const e = new T.Mesh(new T.BoxGeometry(0.052, 0.014, 0.02), eye); e.position.set(sx * PITCH / 2, 0.14, 0.016); scene.add(e);
      }
      scene.userData.foulEye = eye;  // #1643: lit by whether it's your turn to bowl
    }
    // soft contact shadows under my standing pins (all the shadow there is on Low graphics)
    const blobTex = canvasTex(T, 64, 64, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const blobMat = new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: low ? 1 : 0.6 });
    // #898: the oil as it is now: a sheen over the lane out to your current oil length, with a bright line where
    // it ends (the breakpoint moves toward you as the oil wears)
    const oilTex = canvasTex(T, 8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(210,235,255,0)'); gr.addColorStop(0.12, 'rgba(210,235,255,.9)'); gr.addColorStop(1, 'rgba(210,235,255,.7)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const oilGeo = new T.PlaneGeometry(W * 0.78, 1); oilGeo.translate(0, 0.5, 0);
    const oilSheen = new T.Mesh(oilGeo, new T.MeshBasicMaterial({ map: oilTex, transparent: true, opacity: 0.1, depthWrite: false, blending: T.AdditiveBlending }));
    oilSheen.rotation.x = -Math.PI / 2; oilSheen.position.set(0, 0.004, 0); scene.add(oilSheen);
    const oilEnd = new T.Mesh(new T.PlaneGeometry(W * 0.78, 0.03), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.45, depthWrite: false }));
    oilEnd.rotation.x = -Math.PI / 2; scene.add(oilEnd);
    // #1655: a small breakpoint tick on each side capping, at the oil's current length, so the wear reads from the rails
    const tickMat = new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.7, depthWrite: false });
    const ticks = [-1, 1].map((sx) => { const t = new T.Mesh(new T.BoxGeometry(0.05, 0.012, 0.18), tickMat); t.position.set(sx * PITCH / 2, 0.075, -12); scene.add(t); return t; });
    // #909: rings round the standing pins while the spare saver is armed
    const saveRingGeo = new T.RingGeometry(0.08, 0.11, 24), saveRingMat = new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.8, depthWrite: false });
    const saveRings = ln.spots.map(([px, py]) => { const m = new T.Mesh(saveRingGeo, saveRingMat); m.rotation.x = -Math.PI / 2; m.position.set(px, 0.006, -py); m.visible = false; scene.add(m); return m; });
    const blobs = ln.spots.map(([px, py]) => { const b = new T.Mesh(new T.PlaneGeometry(0.2, 0.2), blobMat); b.rotation.x = -Math.PI / 2; b.position.set(px, 0.003, -py); scene.add(b); return b; });
    // #137 reflections (fine graphics): a mirrored copy of my pins and ball, drawn faintly only where the lane's
    // finish shows (a stencil: the lane deck marks its pixels, the pins and ball unmark theirs)
    let mirror = null;
    const stencil = (m, ref, func, op) => Object.assign(m, { stencilWrite: true, stencilRef: ref, stencilFunc: func, stencilZPass: op, stencilFail: T.KeepStencilOp, stencilZFail: T.KeepStencilOp });
    if (!low) {
      stencil(laneMat, 1, T.AlwaysStencilFunc, T.ReplaceStencilOp);
      stencil(pinMat, 0, T.AlwaysStencilFunc, T.ReplaceStencilOp);
      const grp = new T.Group(); grp.scale.y = -1; scene.add(grp);
      const ghost = (map, color) => stencil(new T.MeshBasicMaterial({ map, color, transparent: true, opacity: 0.2, depthTest: false, depthWrite: false }), 1, T.EqualStencilFunc, T.KeepStencilOp);
      const mMat = ghost(pinTex, 0xffffff);
      const pins = ln.spots.map(() => { const m = new T.Mesh(pinGeo, mMat); m.renderOrder = 2; grp.add(m); return m; });
      mirror = { grp, pins, ball: null, ghost };
    }
    // my lane's pin deck gets its own light, so the rack pops against the dark pit
    if (!low) { const dl = new T.PointLight(0xfff0d8, 1.1, 3.2, 2); dl.position.set(0, 0.72, -HEAD + 0.25); scene.add(dl); }
    // the room: dark carpet, a glowing approach, a back wall over the masking units with the sign, a ceiling of
    // can lights over the cappings, and neon stripes down the side walls
    const SPAN = PITCH * 5.5;
    const floor = new T.Mesh(new T.PlaneGeometry(SPAN * 2, len + 20), new T.MeshStandardMaterial({ color: 0x140e22, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.135, -(len / 2)); scene.add(floor);   // under the channels: at -0.01 it covered them (#291)
    const apTex = canvasTex(T, 512, 512, (g, w, h) => {  // (#226) the approach is the same maple boards as the lane, running on behind the foul line
      const boards = 39, bw = w / boards;
      for (let b = 0; b < boards; b++) {
        const tone = Math.random() * 8;
        g.fillStyle = `hsl(33, 52%, ${60 + tone}%)`; g.fillRect(b * bw, 0, bw, h);
        g.fillStyle = 'rgba(80,45,15,.22)'; g.fillRect(b * bw, 0, Math.max(0.6, bw * 0.08), h);
        for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${110 + Math.random() * 30},${60 + Math.random() * 20},25,${0.04 + Math.random() * 0.1})`; g.fillRect(b * bw + Math.random() * bw, Math.random() * h, 0.5 + Math.random() * 0.6, 30 + Math.random() * 120); }
        for (let j = 0; j < 2; j++) { g.fillStyle = 'rgba(70,40,15,.25)'; g.fillRect(b * bw, Math.random() * h, bw, 1); }
      }
    });
    apTex.wrapS = apTex.wrapT = T.RepeatWrapping; apTex.repeat.set(SPAN * 2 / W, 4.5 / 4.5);
    const approach = new T.Mesh(new T.PlaneGeometry(SPAN * 2, 4.5), new T.MeshStandardMaterial({ map: apTex, color: 0xe6d8c8, roughness: low ? 0.5 : 0.3, metalness: 0 }));
    approach.rotation.x = -Math.PI / 2; approach.position.set(0, 0.001, 2.2); scene.add(approach);
    const wallMat = new T.MeshStandardMaterial({ color: 0x10252e, roughness: 0.85 });
    const backTex = canvasTex(T, 1024, 512, (g, w, h) => {
      const wall = g.createLinearGradient(0, 0, 0, h);
      wall.addColorStop(0, '#0d1927');
      wall.addColorStop(0.65, '#17313d');
      wall.addColorStop(1, '#28535a');
      g.fillStyle = wall; g.fillRect(0, 0, w, h);
      const bay = w / 11;
      for (let i = 0; i < 11; i++) {
        const x = (i + 0.5) * bay;
        const wash = g.createRadialGradient(x, h * 0.63, 1, x, h * 0.63, bay * 0.78);
        wash.addColorStop(0, '#e5ac5c66');
        wash.addColorStop(1, '#e5ac5c00');
        g.fillStyle = wash; g.fillRect(x - bay / 2, 0, bay, h);
        g.fillStyle = '#0a1820';
        g.fillRect(i * bay, 0, 5, h);
        g.strokeStyle = '#af824e'; g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x - bay * 0.33, h); g.lineTo(x - bay * 0.33, h * 0.38);
        g.lineTo(x, h * 0.23); g.lineTo(x + bay * 0.33, h * 0.38);
        g.lineTo(x + bay * 0.33, h); g.stroke();
        g.fillStyle = '#f4cb8c'; g.fillRect(x - 1.5, h * 0.57, 3, h * 0.16);
      }
    });
    backTex.colorSpace = T.SRGBColorSpace;
    const back = new T.Mesh(new T.PlaneGeometry(SPAN * 2, 6), new T.MeshBasicMaterial({ map: backTex, toneMapped: false }));
    back.position.set(0, 3, -PIT - 0.62); scene.add(back);
    const neonTex = canvasTex(T, 768, 132, (g, w, h) => {
      g.fillStyle = '#10252e'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ce9d59'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
      g.strokeStyle = '#527d7d'; g.lineWidth = 2; g.strokeRect(15, 15, w - 30, h - 30);
      g.font = '700 76px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#ffe3a9'; g.fillText('LANE NIGHT', w / 2, h / 2 + 3);
    });
    neonTex.colorSpace = T.SRGBColorSpace;
    const neon = new T.Mesh(new T.PlaneGeometry(4.4, 0.76), new T.MeshBasicMaterial({ map: neonTex, toneMapped: false }));
    neon.position.set(0, 2.1, -PIT - 0.6); scene.add(neon);
    if (!low) {
      const ceil = new T.Mesh(new T.PlaneGeometry(SPAN * 2, len + 6), wallMat); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.2, -(len / 2)); scene.add(ceil);
      const nCan = 11 * 7, cans = new T.InstancedMesh(new T.CylinderGeometry(0.11, 0.11, 0.03, 16), new T.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false }), nCan), m4 = new T.Matrix4();
      let c = 0;
      for (let i = -5; i <= 5; i++) for (let j = 0; j < 7; j++) cans.setMatrixAt(c++, m4.makeTranslation(i * PITCH + PITCH / 2, 3.18, 1 - j * 3.2));
      scene.add(cans);
      for (const sx of [-1, 1]) {
        const wall = new T.Mesh(new T.PlaneGeometry(len + 6, 3.2), wallMat); wall.rotation.y = -sx * Math.PI / 2; wall.position.set(sx * SPAN, 1.6, -(len / 2)); scene.add(wall);
        [0.55, 2.4].forEach((y, i) => { const s = new T.Mesh(new T.BoxGeometry(0.04, 0.05, len + 6), glowMats[i]); s.position.set(sx * (SPAN - 0.03), y, -(len / 2)); scene.add(s); });
      }
    }
    // the ball, and the ball return on the capping to my right: a hood the ball rolls up into (#118)
    const ballTex = canvasTex(T, 256, 128, (g, w, h) => paintBall(g, w, h, ballStyle));
    repaintBall = () => { const c = ballTex.image, g = c.getContext('2d'); paintBall(g, c.width, c.height, ballStyle); ballTex.needsUpdate = true; };
    const ballMat = new T.MeshStandardMaterial({ map: ballTex, color: new T.Color(colorOf(S.me?.id)), roughness: 0.08, metalness: 0.15 });
    const ballGeo = new T.SphereGeometry(R, 40, 28);
    // real finger holes: a thumb hole and two finger holes, each a dark disc sunk into the shell with a glossy lip ring
    const holeMat = new T.MeshBasicMaterial({ color: 0x030303 }), lipMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.2, transparent: true, opacity: 0.35 });
    function addHoles(m) {
      for (const [dx, dy, rad] of [[0, -0.30, 0.2], [-0.2, 0.3, 0.17], [0.2, 0.3, 0.17]]) {
        const r = R * rad, n = new T.Vector3(dx, 1, dy).normalize(), d = Math.sqrt(R * R - r * r);
        const hole = new T.Mesh(new T.CircleGeometry(r, 20), holeMat), lip = new T.Mesh(new T.RingGeometry(r, r * 1.3, 20), lipMat);
        for (const o of [hole, lip]) { o.position.copy(n).multiplyScalar(d * (o === hole ? 0.998 : 1.0015)); o.lookAt(n.clone().multiplyScalar(10)); m.add(o); }
      }
      return m;
    }
    const ball = addHoles(new T.Mesh(ballGeo, ballMat)); ball.castShadow = !low; scene.add(ball);
    const retBall = addHoles(new T.Mesh(ballGeo, ballMat)); retBall.visible = false; scene.add(retBall);
    if (mirror) {
      stencil(ballMat, 0, T.AlwaysStencilFunc, T.ReplaceStencilOp);
      mirror.ball = new T.Mesh(ballGeo, mirror.ghost(ballTex, ballMat.color)); mirror.ball.renderOrder = 2; mirror.grp.add(mirror.ball);
    }
    // ---------- the bowler: a low-poly figure posed by code (no skinning), right-handed, facing down the lane
    const SKINS = [0xf1c9a5, 0xd9a47c, 0xa8744f, 0x7a4f33], shoeMat = new T.MeshStandardMaterial({ color: 0xe8e8ee, roughness: 0.5 }), legMat = new T.MeshStandardMaterial({ color: 0x2b2f4a, roughness: 0.7 });
    function makeBowler(shirtCss, ix) {
      const g = new T.Group(), skin = new T.MeshStandardMaterial({ color: SKINS[ix % 4], roughness: 0.7 }), top = new T.MeshStandardMaterial({ color: new T.Color(shirtCss), roughness: 0.6 });
      const hip = new T.Group(); g.add(hip);
      const limb = (r0, r1, len, mat) => { const m = new T.Mesh(new T.CylinderGeometry(r0, r1, len, 10), mat); m.position.y = -len / 2; return m; };
      const M = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); return m; };
      const HAIR = [0x2b1b12, 0x5a3a1e, 0xc9a24a, 0x1a1a1f], hair = new T.MeshStandardMaterial({ color: HAIR[(ix * 3 + 1) % 4], roughness: 0.85 });
      const belt = new T.MeshStandardMaterial({ color: 0x15151c, roughness: 0.5 }), sole = new T.MeshStandardMaterial({ color: 0xc23a3a, roughness: 0.6 }), trim = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
      // legs: tapered trousers with a knee, bowling shoes with a red sole and a toe cap
      const legs = [-1, 1].map((sx) => {
        const l = new T.Group(); l.position.set(sx * 0.09, 0, 0);
        l.add(limb(0.082, 0.062, 0.42, legMat)); const sh = limb(0.062, 0.05, 0.34, legMat); sh.position.y = -0.42 - 0.17; l.add(sh);   // (#233) shorter legs
        l.add(M(new T.SphereGeometry(0.062, 10, 8), legMat, 0, -0.42, 0));
        l.add(M(new T.BoxGeometry(0.1, 0.07, 0.27), shoeMat, 0, -0.745, -0.06));
        l.add(M(new T.BoxGeometry(0.105, 0.025, 0.28), sole, 0, -0.785, -0.06));
        l.add(M(new T.SphereGeometry(0.052, 10, 8), shoeMat, 0, -0.745, -0.18));
        hip.add(l); return l;
      });
      hip.add(M(new T.CylinderGeometry(0.165, 0.17, 0.07, 16), belt, 0, 0.02, 0));
      const torso = new T.Group(); hip.add(torso);
      // a V-shaped torso: broad chest tapering to the waist, shoulders, a collar and neck
      const chest = M(new T.CylinderGeometry(0.2, 0.15, 0.36, 16), top, 0, 0.42, 0); chest.scale.z = 0.72; torso.add(chest);
      const waist = M(new T.CylinderGeometry(0.15, 0.14, 0.26, 16), top, 0, 0.14, 0); waist.scale.z = 0.72; torso.add(waist);
      const yoke = M(new T.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), top, 0, 0.6, 0); yoke.scale.set(1, 0.35, 0.72); torso.add(yoke);
      torso.add(M(new T.BoxGeometry(0.09, 0.3, 0.012), trim, 0, 0.4, 0.138));   // a stripe down the back of the shirt
      torso.add(M(new T.CylinderGeometry(0.058, 0.07, 0.1, 10), skin, 0, 0.68, 0));
      const collar = M(new T.TorusGeometry(0.075, 0.022, 8, 14), top, 0, 0.64, 0); collar.rotation.x = Math.PI / 2; torso.add(collar);
      const head = M(new T.SphereGeometry(0.115, 20, 14), skin, 0, 0.8, 0); head.scale.set(0.92, 1.05, 1); torso.add(head);
      torso.add(M(new T.SphereGeometry(0.123, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hair, 0, 0.805, 0.012));   // hair, covering the back and top of the head
      for (const sx of [-1, 1]) torso.add(M(new T.SphereGeometry(0.026, 8, 6), skin, sx * 0.107, 0.79, 0));          // ears
      torso.add(M(new T.SphereGeometry(0.018, 8, 6), skin, 0, 0.78, -0.112));                                          // nose
      for (const sx of [-1, 1]) torso.add(M(new T.SphereGeometry(0.012, 6, 4), belt, sx * 0.04, 0.815, -0.103));       // eyes
      const arms = [-1, 1].map((sx) => {
        const a = new T.Group(); a.position.set(sx * 0.235, 0.56, 0);
        a.add(M(new T.SphereGeometry(0.066, 12, 8), top, 0, 0, 0));                                                    // shoulder
        a.add(limb(0.044, 0.036, 0.46, skin)); const sl = limb(0.062, 0.054, 0.2, top); a.add(sl);                   // forearm and a short sleeve
        const hand = new T.Mesh(new T.SphereGeometry(0.052, 12, 8), skin); hand.scale.set(0.85, 1.15, 0.8); hand.position.y = -0.5; a.add(hand); a.userData.hand = hand;
        torso.add(a); return a;
      });
      g.traverse((o) => { if (o.isMesh) o.castShadow = !low; });
      g.visible = false; g.userData = { hip, legs, torso, arms };
      return g;
    }
    // t is seconds from the release: the walk, a slide into a lunge with the backswing, the swing, then the follow-through
    function poseBowler(g, t, hx) {
      const { hip, legs, torso, arms } = g.userData;
      const w = ph(t, [-LEAD, -0.3]), sl = ph(t, [-0.3, -0.02]), fo = ph(t, [0, 0.7]);
      const step = Math.sin(Math.max(0, t + LEAD) * Math.PI * 2 * 1.4) * (1 - sl) * 0.5;
      g.position.set(hx - 0.22, 0, 2.3 - 1.0 * w - 0.75 * sl);
      hip.position.y = 0.81 - 0.37 * sl + 0.1 * fo;
      legs[0].rotation.x = step + (0.9 - step) * sl;
      legs[1].rotation.x = -step + (-0.9 + step) * sl;
      const lean = 0.08 + 0.62 * sl - 0.35 * fo;
      torso.rotation.x = -lean;
      let th;  // the ball arm's angle from hanging (positive = forward)
      if (t < -0.3) th = 0.75;
      else if (t < -0.14) th = lerp(0.75, -1.0, ph(t, [-0.3, -0.14]));
      else if (t < 0) th = lerp(-1.0, 0.35, ph(t, [-0.14, 0]));
      else th = lerp(0.35, 2.5, ph(t, [0, 0.3]));
      arms[1].rotation.x = th + lean;
      arms[0].rotation.x = -Math.sin(Math.max(0, t + LEAD) * Math.PI * 2 * 1.4) * (1 - sl) * 0.5 + 0.15;
      arms[0].rotation.z = -0.8 * sl;
    }
    const handAt = (g, v3) => { (g.parent || g).updateMatrixWorld(true); return g.userData.arms[1].userData.hand.getWorldPosition(v3); };
    const hv = new T.Vector3();
    const myBow = makeBowler(colorOf(S.me?.id), 1); scene.add(myBow);
    // (the ball rides the capping back, goes in under the hood and comes out onto the rack in front of it)
    const HX = PITCH / 2, HZ = 0.2, RACK = 0.22, RACKZ = HZ + 0.42;
    const hood = new T.Group(); hood.position.set(HX, 0, HZ); scene.add(hood);
    {
      const body = new T.Mesh(new T.BoxGeometry(0.42, 0.26, 0.6), capMat); body.position.y = 0.13; hood.add(body);
      const dome = new T.Mesh(new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x4a2f7a, roughness: 0.3, metalness: 0.2 }));
      dome.scale.set(0.21, 0.14, 0.3); dome.position.y = 0.26; hood.add(dome);
      const rails = new T.Mesh(new T.BoxGeometry(0.24, RACK, 0.3), new T.MeshStandardMaterial({ color: 0xc8c8d0, roughness: 0.25, metalness: 0.9 }));
      rails.position.set(0, RACK / 2, 0.42); hood.add(rails);
      if (!low) { const g = new T.Mesh(new T.BoxGeometry(0.43, 0.02, 0.61), glowMats[1]); g.position.y = 0.04; hood.add(g); }
    }
    // the aim: a glowing strip along the line, as long as the roll is fast
    const stripeTex = canvasTex(T, 8, 64, (g, w, h) => { g.fillStyle = '#fff'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 9); });
    stripeTex.wrapT = T.RepeatWrapping;
    // #901: the aim line is a ribbon along the ball's predicted path: straight through the oil, then hooking the way
    // the hook is set (the same rule as the server's roll, gutters aside)
    const AIM_N = 48, aimPos = new Float32Array((AIM_N + 1) * 2 * 3), aimUv = new Float32Array((AIM_N + 1) * 2 * 2), aimIdx = [];
    for (let i = 0; i < AIM_N; i++) { const a = i * 2; aimIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const aimGeo = new T.BufferGeometry();
    aimGeo.setAttribute('position', new T.BufferAttribute(aimPos, 3)); aimGeo.setAttribute('uv', new T.BufferAttribute(aimUv, 2)); aimGeo.setIndex(aimIdx);
    const aimLine = new T.Mesh(aimGeo, new T.MeshBasicMaterial({ map: stripeTex, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }));
    aimLine.frustumCulled = false;
    scene.add(aimLine);
    // #2174.13 in practice and the spare challenge: where the last ball went, faintly, while you line up the next
    const pathGeo = new T.BufferGeometry(); pathGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(400 * 3), 3));
    const lastPath = new T.Line(pathGeo, new T.LineBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.55, depthWrite: false }));
    lastPath.frustumCulled = false; lastPath.visible = false; scene.add(lastPath);
    let pathFor = 0;
    function aimPath(r) {
      const WT = [[1.06, 1.25], [1, 1], [0.95, 0.8]][weight] || [1, 1], oil = L().oil;
      let x = start, y = 0, v = (5.5 + 4 * r.speed) * WT[0], vx = v * Math.sin(r.angle), vy = v * Math.cos(r.angle);
      const pts = [[x, y]], dtp = 1 / 60;
      for (let n = 0; n < 400 && y < HEAD && Math.abs(x) < W / 2 + 0.05; n++) {
        if (y > oil) vx -= spin * 2.2 * WT[1] * dtp * Math.min(1, (y - oil) / 2 + 0.3);
        x += vx * dtp; y += vy * dtp;
        if (n % 6 === 5) pts.push([x, y]);
      }
      pts.push([x, y]);
      const out = [];
      for (let i = 0; i <= AIM_N; i++) { const t = (i / AIM_N) * (pts.length - 1), a = Math.floor(t), b = Math.min(pts.length - 1, a + 1), f = t - a; out.push([lerp(pts[a][0], pts[b][0], f), lerp(pts[a][1], pts[b][1], f)]); }
      return out;
    }

    // rivals on the lanes either side, then (fine graphics) a couple of empty lanes beyond them, so the alley
    // feels like a big room
    let rivalKey;
    function syncRivals() {
      const others = L().rows.filter((r) => r.id !== S.me?.id);
      const key = others.map((r) => r.id).join(',');
      if (key === rivalKey) return;
      rivalKey = key;
      // #1640: a lane that leaves frees every material it had (plain colours too), not only the textured ones
      while (lanes.length > 1) { const l = lanes.pop(); scene.remove(l.grp); l.grp.traverse((o) => { for (const m of [].concat(o.material || [])) { if (m.map && m.map !== wood && m.map !== pinTex) m.map.dispose(); if (m.map !== wood && m.map !== pinTex) m.dispose?.(); } }); }
      const used = new Set([0]);
      others.forEach((r, i) => { const side = i % 2 ? 1 : -1, n = Math.floor(i / 2) + 1; const l = buildLane(side * n * PITCH); l.id = r.id; lanes.push(l);
        l.bw = makeBowler(colorOf(r.id), i + 2); l.grp.add(l.bw);
        l.ball = addHoles(new T.Mesh(ballGeo, new T.MeshStandardMaterial({ color: new T.Color(colorOf(r.id)), roughness: 0.1, metalness: 0.15 }))); l.ball.visible = false; l.grp.add(l.ball); used.add(side * n); });
      const edge = low ? 1 : Math.min(3, Math.max(...[...used].map(Math.abs)) + 2);
      for (let n = -edge; n <= edge; n++) if (!used.has(n)) lanes.push(buildLane(n * PITCH, true));
    }
    // a rival lane: when their pins change, the ones that went down tip over, the sweep bar clears them and, if the
    // frame is over, a fresh rack is lowered (#118)
    function drawRival(l, now) {
      const r = L().rows.find((x) => x.id === l.id);
      if (!r) return;
      const up = new Set(r.standing), at = r.last?.at ?? 0;
      if (l.at === undefined) { l.at = at; l.up = up; }
      const startEv = (e0, now0) => { l.ev = { t: now0, ...e0 }; if (e0.down.size) SND.far(e0.down.size); };
      // (#225) a rival's next result can arrive while their ball is still on its way: let that ball reach the pins
      // (speeded up) and handle the new result afterwards, so pins never fall on a lane with no ball
      if (at !== l.at && l.throw && !l.throw.go) l.throw.t0 = Math.min(l.throw.t0, now - ((bowlerOn ? LEAD : 0) + 0.3) * 1000);
      if (at !== l.at && !(l.throw && !l.throw.go)) {
        const reset = up.size === 10 && !r.done;
        const down = [...l.up].filter((k) => reset || r.done || !up.has(k));
        const evd = { down: new Set(down), reset, dir: down.map(() => Math.random() * Math.PI * 2) };
        l.throw = { t0: now, evd, before: l.up, go: false };
        l.at = at; l.up = up;
      }
      // a rival's turn: the walk-up and swing, the ball down the lane, and only then do the pins go
      let shown = up;
      if (l.throw) {
        const tb = (now - l.throw.t0) / 1000 - (bowlerOn ? LEAD : 0);
        if (!l.throw.go) shown = l.throw.before;
        if (!l.throw.go && tb >= 0.5) { l.throw.go = true; startEv(l.throw.evd, now); }
        if (tb > 1.6) l.throw = null;
        else {
          l.bw.visible = bowlerOn; if (bowlerOn) poseBowler(l.bw, tb, 0);
          l.ball.visible = tb >= 0 || bowlerOn; l.ball.visible = l.ball.visible && tb < 0.5;
          if (tb < 0) { if (bowlerOn) handAt(l.bw, hv), l.ball.position.copy(l.grp.worldToLocal(hv)).y -= 0.05; }
          else {
            // #904: down the lane toward the middle of the pins it knocks (or off into a gutter if none fall)
            const dn = [...(l.throw.evd?.down || [])], tx = dn.length ? dn.reduce((a, k) => a + ln.spots[k][0], 0) / dn.length : (l.id.charCodeAt(0) % 2 ? 1 : -1) * (W / 2 + 0.1);
            const u = tb / 0.5;
            l.ball.position.set(lerp(0, tx, u * u), R - (dn.length ? 0 : 0.05 * u), lerp(0.16, -HEAD, u)); l.ball.rotation.x = -tb * 30;
          }
        }
      }
      if (!l.throw) { l.bw.visible = false; l.ball.visible = false; }
      const ev = l.ev, e = ev ? (now - ev.t) / 1000 : 9;
      if (ev && e > 1.7) l.ev = null;
      const u = e * FPS - 14;  // the bar's timeline starts once the pins have tipped
      const front = HEAD - 0.32, back = PIT + 0.12;
      const barY = front + (back - front) * ph(u, BAR.sweep), barH = 0.95 - 0.85 * ph(u, BAR.drop) + 0.85 * ph(u, BAR.lift);
      l.bar.visible = !!ev && u > 0 && barH < 0.94;
      l.bar.position.set(0, barH, -barY);
      const drop = ev?.reset ? 0.75 * (1 - ph(u, SET)) : 0;
      l.setter.visible = !!ev?.reset && u >= SET[0] && u < POST;
      l.setter.position.y = drop + 0.4 + 0.45 * ph(u, [SET[1], POST]);
      let di = 0;
      l.pins.forEach((m, k) => {
        const [px, py] = ln.spots[k];
        m.position.set(px, 0, -py); m.rotation.set(0, 0, 0);
        if (ev && ev.down.has(k) && !(ev.reset && u >= SET[0])) {
          const p = Math.min(1, e / 0.5), a = ev.dir[di++] ?? 0;
          m.rotation.set(Math.cos(a) * p * 1.5, 0, Math.sin(a) * p * 1.5);
          const y = u > BAR.drop[1] ? Math.max(py, barY + 0.08) : py;
          m.position.z = -y; m.visible = y < PIT + 0.05; return;
        }
        if (ev?.reset) { m.visible = u >= SET[0]; m.position.y = drop; return; }
        m.visible = shown.has(k);
      });
    }

    const cam = { pos: new T.Vector3(0, 1.4, 2.4), look: new T.Vector3(0, 0, -HEAD), tp: new T.Vector3(), tl: new T.Vector3(), fov: 24, tf: 24, moving: true };
    let cosmicK = 0, lastT = 0, spinA = 0, retSpin = 0, handoff = null, handoffFor = null;  // #1650: the ball's glide from the rack
    const rollAxis = new T.Vector3(), rollQ = new T.Quaternion();
    function draw(now, st, r) {
      const dt = Math.min(0.1, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
      syncRivals();
      const v = L(), me = myRow(), tall = camera.aspect < 0.8;
      // 🌟 cosmic frame: black light
      const cosmic = me && !me.done && Math.min(me.frame, v.nframes - 1) === v.cosmic;
      cosmicK += ((cosmic ? (softCosmic ? 0.35 : 1) : 0) - cosmicK) * Math.min(1, dt * 2);   // #2174.18 soft: a gentler glow
      stg.hemi.intensity = 0.75 - 0.45 * cosmicK; stg.key.intensity = 0.75 - 0.45 * cosmicK;
      laneMat.emissive.setRGB(0.12 * cosmicK, 0.02 * cosmicK, 0.3 * cosmicK);
      pinMat.emissive.setRGB(0.25 * cosmicK, 0.1 * cosmicK, 0.45 * cosmicK);
      // my pins, the sweep bar and the pinsetter
      const lane = lanes[0];
      const byK = new Map(st.pins.map((p) => [p.k, p]));
      lane.pins.forEach((m, k) => {
        const p = byK.get(k);
        if (!p || p.gone) { m.visible = false; return; }
        m.visible = true;
        m.position.set(p.x, 0, -p.y);
        const a = Math.atan2(p.dx || 0, p.dy || 1);
        // #900: a knocked pin also twists as it goes and kicks up a little before it lands
        const twist = p.fall * (((k * 7) % 5) - 2) * 0.9;
        m.rotation.set(-Math.cos(a) * p.fall * 1.45, twist, Math.sin(a) * p.fall * 1.45);
        m.position.y = p.lift ?? (p.fall * 0.04 + Math.sin(Math.min(1, p.fall) * Math.PI) * 0.07);
      });
      // #1649: a shadow sits under its pin where the pin is now, and follows it while it slides
      blobs.forEach((b, k) => { const p = byK.get(k); b.visible = !!p && !p.gone && p.fall < 0.3 && !p.lift; if (p && b.visible) b.position.set(p.x, 0.003, -p.y); });
      if (mirror) lane.pins.forEach((m, k) => { const c = mirror.pins[k]; c.visible = m.visible; c.position.copy(m.position); c.rotation.copy(m.rotation); });
      lane.bar.visible = !!st.bar;
      if (st.bar) lane.bar.position.set(0, st.bar.h, -st.bar.y);
      lane.setter.visible = !!st.setter;
      if (st.setter) lane.setter.position.y = st.setter.h;
      for (let i = 1; i < lanes.length; i++) if (!lanes[i].empty) drawRival(lanes[i], now);
      // the ball: rolling along its track while it plays; on the foul line when you can bowl; otherwise it rides the
      // return back to the hood and waits there
      const ready = canBowl();
      if (st.ball) {
        ball.visible = st.ball.y < PIT;
        const prev = ball.position.clone();
        ball.position.set(st.ball.x, ballHeight(st.ball.x), -st.ball.y);
        // #1642: the weight shows in the finish: a light ball is glossier, a heavy one duller (the rolled ball's look)
        ballMat.roughness = [0.05, 0.08, 0.14][weight] ?? 0.08;
        if (scene.userData.foulEye) scene.userData.foulEye.color.setHex(canBowl() ? 0x5ce1a0 : waiting() ? 0xffb020 : 0xff2a3a);  // #1643: green = your turn, amber = wait, red = idle
        // #899: roll about the axis square to its travel, tipped by the hook so it also turns on its spin axis
        const mx = ball.position.x - prev.x, mz = ball.position.z - prev.z, d = Math.hypot(mx, mz);
        if (d > 1e-5 && d < 1) {
          rollAxis.set(mz / d, -(anim?.spin ?? spin) * 0.6, -mx / d).normalize();
          rollQ.setFromAxisAngle(rollAxis, d / R); ball.quaternion.premultiply(rollQ);
        }
      } else {
        ball.visible = !!me && !me.done && (ready || !ret);
        // #1650: when your turn starts the ball glides from the rack to the foul line, instead of jumping there
        if (ready && ret?.rest && handoffFor !== ret) { handoffFor = ret; handoff = { t0: now, from: new T.Vector3(HX, RACK + R, RACKZ) }; }
        const target = new T.Vector3(start, R, 0.16);  // (on the approach, behind the foul line)
        if (handoff) { const k = Math.min(1, (now - handoff.t0) / 380), e = k * k * (3 - 2 * k); ball.position.lerpVectors(handoff.from, target, e); if (k >= 1) handoff = null; }
        else ball.position.copy(target);
        if (!anim) ball.rotation.set(-spinA, 0, 0);
      }
      // 🧑 my bowler: approach and swing, the ball in his hand until it's let go
      let bt = null;
      if (bowlerOn && myRow() && !myRow().done) {
        if (anim?.lead) bt = (now - anim.t0) / 1000;
        else if (!anim && now - rolledAt < LEAD * 1000 + 1700 && rolledAt) bt = Math.min(-0.02, (now - rolledAt - LEAD * 1000) / 1000);
      }
      myBow.visible = bt != null && bt < 1.6;
      if (myBow.visible) {
        poseBowler(myBow, bt, start);
        // #902: a left-hand hook (hooking right to left the other way) is bowled from the other side, mirrored
        const lefty = (anim?.spin ?? spin) < 0;
        myBow.scale.x = lefty ? -1 : 1;
        if (lefty) myBow.position.x = start + 0.22;
        if (lefty && !myBow.userData.both) { myBow.userData.both = true; myBow.traverse((o) => { if (o.material) o.material.side = T.DoubleSide; }); }
        if (bt < 0) { ball.visible = true; handAt(myBow, hv); ball.position.set(hv.x, Math.max(R, hv.y - 0.05), hv.z); }
      }
      if (mirror) { mirror.ball.visible = ball.visible; mirror.ball.position.copy(ball.position); mirror.ball.rotation.copy(ball.rotation); }
      retBall.visible = !!ret && !(ret.rest && ready) && !st.ball;
      if (ret?.t0) {
        const t = Math.min(1, (now - ret.t0) / RETURN_MS), e = t * t * (3 - 2 * t), zFrom = -PIT, zTo = RACKZ;
        const z = zFrom + (zTo - zFrom) * e, up = Math.max(0, (t - 0.85) / 0.15);
        const prev = retBall.position.z;
        retBall.position.set(HX, 0.07 + R + (RACK - 0.07) * up, z);
        retSpin += Math.abs(z - prev) / R; retBall.rotation.set(retSpin, 0, 0);
      } else if (ret?.rest) retBall.position.set(HX, RACK + R, RACKZ);
      const shotNow = v.mode !== 'game' && !anim ? v.shot : null;
      lastPath.visible = !!shotNow?.tracks?.ball?.length;
      if (lastPath.visible && pathFor !== shotNow.id) {
        pathFor = shotNow.id;
        const pts = shotNow.tracks.ball.slice(0, 400), arr = pathGeo.attributes.position.array;
        pts.forEach(([x, y], i) => arr.set([x, 0.015, -y], i * 3));
        pathGeo.setDrawRange(0, pts.length); pathGeo.attributes.position.needsUpdate = true; pathGeo.computeBoundingSphere();
      }
      aimLine.visible = !!r;
      if (r) {
        const path = aimPath(r);
        let dist = 0;
        for (let i = 0; i <= AIM_N; i++) {
          const [x, y] = path[i], [nx, ny] = path[Math.min(AIM_N, i + 1)], [px, py] = path[Math.max(0, i - 1)];
          const tx = nx - px, ty = ny - py, tl = Math.hypot(tx, ty) || 1, ox = (ty / tl) * 0.025, oy = (-tx / tl) * 0.025;
          if (i) dist += Math.hypot(x - path[i - 1][0], y - path[i - 1][1]);
          aimPos.set([x + ox, 0.012, -(y + oy), x - ox, 0.012, -(y - oy)], i * 6);
          aimUv.set([0, dist / 0.5, 1, dist / 0.5], i * 4);
        }
        aimGeo.attributes.position.needsUpdate = true; aimGeo.attributes.uv.needsUpdate = true; aimGeo.computeBoundingSphere();
        stripeTex.repeat.set(1, 1); stripeTex.offset.y = -now / 900;
        aimLine.material.color.setStyle(powerCss(r.speed));
        aimLine.material.opacity = 0.9;
      }
      // #898 the oil now, #909 the saver's rings
      const oilNow = Math.max(0.5, v.oil || 12);
      oilSheen.scale.y = oilNow; oilEnd.position.set(0, 0.005, -oilNow);
      oilEnd.material.opacity = 0.3 + 0.2 * Math.sin(now / 500);
      ticks.forEach((t) => { t.position.z = -oilNow; });  // #1655
      const armed = saver && v.spare && v.saver && !anim;
      saveRings.forEach((m, k) => { m.visible = armed && v.standing.includes(k); if (m.visible) m.scale.setScalar(1 + 0.15 * Math.sin(now / 200)); });
      // camera: behind the foul line, then riding the ball, then looking at the pins (and the pinsetter)
      if (myBow.visible && bt < 0.35) { cam.tp.set(start * 0.5, 1.5, 4.5); cam.tl.set(start * 0.3, 0.5, -1.2); cam.tf = tall ? 46 : 38; }
      else if (st.ball && st.ball.y < HEAD - 7) { cam.tp.set(st.ball.x * 0.5, 0.75, -st.ball.y + 2.2); cam.tl.set(st.ball.x * 0.5, 0.1, -st.ball.y - 6); cam.tf = 34; }
      else if (st.ball && st.ball.y < HEAD - 1) {
        // #903: from riding the ball to the pin-deck view, smoothly, over the last few metres
        const u = (st.ball.y - (HEAD - 7)) / 6, e = u * u * (3 - 2 * u), by = HEAD - 7;
        cam.tp.set(lerp(st.ball.x * 0.5, 0, e), lerp(0.75, 1.05, e), lerp(-by + 2.2, -HEAD + 3.6, e));
        cam.tl.set(lerp(st.ball.x * 0.5, 0, e), lerp(0.1, 0.2, e), lerp(-by - 6, -HEAD - 0.35, e));
        cam.tf = lerp(34, tall ? 34 : 28, e);
      }
      else if (anim) { cam.tp.set(0, 1.05, -HEAD + 3.6); cam.tl.set(0, 0.2, -HEAD - 0.35); cam.tf = tall ? 34 : 28; }
      else { cam.tp.set(start * 0.7, 1.25, 3.4); cam.tl.set(start * 0.2, 0, -6.5); cam.tf = tall ? 49 : 38; }  // (the foul line and approach in view, #134)
      const k = 1 - Math.exp(-dt * (anim ? 5 : 3));
      cam.pos.lerp(cam.tp, k); cam.look.lerp(cam.tl, k); cam.fov += (cam.tf - cam.fov) * k;
      cam.moving = cam.pos.distanceTo(cam.tp) > 0.01 || cam.look.distanceTo(cam.tl) > 0.01 || cosmicK % 1 > 0.01 && cosmicK < 0.99;
      // (#291) closer in a wide view, except while following the ball: zoomed there, it ran off the bottom of the picture
      const following = st.ball && st.ball.y < HEAD - 1;
      const fov = cam.fov * (camera.aspect > 1.5 && !following ? Math.max(0.84, Math.sqrt(1.5 / camera.aspect)) : 1);
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      camera.position.copy(cam.pos); camera.lookAt(cam.look);
      GL3.tickShake(camera, dt);
      stg.follow(camera);
      (still && renderer.renderStill ? renderer.renderStill : renderer.render)(scene, camera);
    }
    function resize() {
      const w = stage.clientWidth || 320, h = stage.clientHeight || 400;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    resize();
    function dispose() {
      stg.dispose(); renderer.dispose(); renderer.domElement.remove();
      const seen = new Set();
      scene.traverse((o) => {
        for (const x of [o.geometry, ...[].concat(o.material || [])]) if (x && !seen.has(x)) { seen.add(x); x.map?.dispose?.(); x.roughnessMap?.dispose?.(); x.dispose?.(); }
      });
      disposables.forEach((t) => t.dispose());
      // #905: and the pieces that may be out of the scene right now (the aim ribbon, the ball on the return, the
      // reflections, the oil overlay), each once
      for (const x of [aimGeo, aimLine.material, stripeTex, retBall.material, oilGeo, oilTex, oilSheen.material, oilEnd.geometry, oilEnd.material, saveRingGeo, saveRingMat, ...(mirror ? [mirror.ball?.material, mirror.ball?.material?.map] : [])]) if (x && !seen.has(x)) { seen.add(x); x.dispose?.(); }
    }
    // (rival lanes animate on their own clock, and my ball rides the return: both need frames even when I'm idle)
    const moving = () => cam.moving || !!ret?.t0 || lanes.some((l) => l.ev);
    return { draw, resize, dispose, shake: () => { if (!low) GL3.shake(camera, 0.12); }, moving };
  }

  // ---------- flat fallback: the lane from above, foul line at the bottom, pins at the top
  function make2d(stage) {
    const canvas = document.createElement('canvas'); stage.prepend(canvas);
    const g = canvas.getContext('2d');
    if (!g) { stage.append('Your browser cannot draw this game.'); return null; }
    let k = 20;
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = stage.clientWidth || 320, h = stage.clientHeight || 400;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      k = canvas.height / (L().lane.pit + 1.5);
    }
    function draw(now, st, r) {
      const ln = L().lane, X = (x) => canvas.width / 2 + x * k * 2.2, Y = (y) => canvas.height - (y + 0.8) * k;
      g.fillStyle = '#140e22'; g.fillRect(0, 0, canvas.width, canvas.height);
      const spacing = ln.w + 0.75;
      g.fillStyle = '#a17c59';
      for (const side of [-1, 1]) {
        const x = side * spacing;
        g.fillRect(X(x - ln.w / 2), Y(ln.pit), X(x + ln.w / 2) - X(x - ln.w / 2), Y(-0.8) - Y(ln.pit));
      }
      // #915: the gutters either side, the oil out to its current length, and a cosmic glow
      g.fillStyle = '#2a2230'; g.fillRect(X(-ln.w / 2) - 0.12 * k * 2.2, Y(ln.pit), ln.w * k * 2.2 + 0.24 * k * 2.2, Y(-0.8) - Y(ln.pit));
      g.fillStyle = '#d7a86e'; g.fillRect(X(-ln.w / 2), Y(ln.pit), ln.w * k * 2.2, Y(-0.8) - Y(ln.pit));
      const oil = L().oil || 12;
      g.fillStyle = 'rgba(200,230,255,.22)'; g.fillRect(X(-ln.w * 0.39), Y(oil), ln.w * 0.78 * k * 2.2, Y(0) - Y(oil));
      g.fillStyle = 'rgba(159,216,255,.8)'; g.fillRect(X(-ln.w * 0.39), Y(oil) - 1, ln.w * 0.78 * k * 2.2, 2);
      const me2 = myRow();
      if (me2 && !me2.done && Math.min(me2.frame, L().nframes - 1) === L().cosmic) {
        g.save(); g.shadowColor = '#b44dff'; g.shadowBlur = 24; g.strokeStyle = `rgba(190,90,255,${0.5 + 0.3 * Math.sin(now / 300)})`; g.lineWidth = 4;
        g.strokeRect(X(-ln.w / 2), Y(ln.pit), ln.w * k * 2.2, Y(-0.8) - Y(ln.pit)); g.restore();
      }
      g.fillStyle = '#3a2412'; g.fillRect(X(-ln.w / 2) - 6, Y(0) - 2, ln.w * k * 2.2 + 12, 4);
      for (const p of st.pins) {
        if (p.gone) continue;
        g.globalAlpha = 1 - p.fall * 0.6;
        g.fillStyle = '#fff'; g.beginPath(); g.arc(X(p.x), Y(p.y), Math.max(3, ln.pinR * k * 2.2), 0, 7); g.fill();
        g.fillStyle = '#c0262d'; g.beginPath(); g.arc(X(p.x), Y(p.y), Math.max(1.5, ln.pinR * k), 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      const b = st.ball || { x: start, y: 0 };
      g.fillStyle = colorOf(S.me?.id); g.beginPath(); g.arc(X(b.x), Y(b.y), Math.max(4, ln.ballR * k * 2.2), 0, 7); g.fill();
      if (r) {
        g.strokeStyle = powerCss(r.speed); g.lineWidth = 3; g.setLineDash([6, 6]);
        g.beginPath(); g.moveTo(X(start), Y(0)); g.lineTo(X(start + Math.sin(r.angle) * 16), Y(Math.cos(r.angle) * 16)); g.stroke(); g.setLineDash([]);
      }
    }
    resize();
    return { draw, resize, dispose() { canvas.remove(); } };  // #1639: no orphan 2D canvas after a revive or exit
  }

  const turnText = (s) => {
    const me = s.lanes?.rows.find((r) => r.id === s.me?.id);
    return s.phase === 'playing' && me ? (me.done ? '🎳 Waiting for the others' : `🎳 Frame ${Math.min(me.frame, s.lanes.nframes - 1) + 1}`) : null;
  };
  const myMove = (s) => s.phase === 'playing' && s.lanes?.me != null && !s.lanes.wait;

  return { mount, render, unmount, turnText, myMove, explain, focus: true, _test: { gl: () => gl, coach: () => coach, saver: () => saver } };
})();
