// Lucky Letters: a game-show studio (lucky3d.js; a flat SVG wheel without WebGL), a lit phrase board you solve on
// directly, and one keypad for calling, typing and seeing what has gone.
// The server picks where the wheel stops; every client animates the same spin to it.
UI.lucky = (() => {
  let S, ctx, gfx = null, raf = 0, resizeObs = null, keyHandler = null;
  let rest = 0, anim = null, drag = null, coast = null, seenSpin = 0, spinDir = 1;
  let prevBoard = '', boardKey = '', tiles = [], flipAt = {}, flipTimers = [], cheered = '', prevBank = null, prevTotal = null;
  let ptr = { a: 0, v: 0 }, lastFrame = 0, lastDraw = 0, landed = 0, lastPeg = null, dirty = true;
  let lastRound = null, turnWasMine = null, heard = null, podKey = '', seenStats = '', prevStage = '', prevCalled = [], lastClockSec = 0, seenCall = 0;
  let sv = null;           // solving on the board: { key, fill: { tile: letter }, cur, open }
  let charge = null;       // the Spin button held down: when it started
  const clearFlips = () => { flipTimers.forEach(clearTimeout); flipTimers = []; };
  // broadcast-style synthesized WebAudio (uses the app's master out() bus directly so it always plays when sound is on)
  const CHIME_NOTES = [523.25, 659.25, 783.99, 987.77, 1046.5, 1174.66, 1318.51];
  let _nbuf = null;
  function withAudio(fn) {
    if (typeof prefs !== 'undefined' && (!prefs.sound || !prefs.moves)) return false;
    if (document.hidden || typeof window.out !== 'function') return false;
    try {
      const dst = window.out(), A = dst.context;
      if (A.state === 'suspended') A.resume();
      if (!_nbuf || _nbuf.sampleRate !== A.sampleRate) {
        _nbuf = A.createBuffer(1, Math.floor(A.sampleRate * 0.5), A.sampleRate);
        const d = _nbuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      fn(A, dst, A.currentTime + 0.004);
      return true;
    } catch { return false; }
  }
  const lkTone = (A, dst, t, f0, f1, dur, vol, type = 'sine') => {
    const o = A.createOscillator(), g = A.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(25, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.008, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dst); o.start(t); o.stop(t + dur + 0.02);
  };
  const lkNoise = (A, dst, t, f0, f1, q, dur, vol) => {
    const s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain();
    s.buffer = _nbuf; fl.type = 'bandpass'; fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(dst); s.start(t, Math.random() * 0.15); s.stop(t + dur + 0.02);
  };
  const lkSfx = {
    spinStart(power = 0.5) {
      const p = Math.max(0, Math.min(1, power));
      if (!withAudio((A, dst, t) => {
        // weighty studio wheel launch whoosh + crisp initial peg engagement
        lkNoise(A, dst, t, 240, 900 + p * 600, 1.4, 0.22 + p * 0.1, 0.18 + p * 0.08);
        lkTone(A, dst, t, 150 + p * 40, 260 + p * 120, 0.14, 0.1, 'triangle');
      })) ctx?.sfx?.('whoosh');
    },
    peg(speed) {
      const s = Math.max(0, Math.min(1, speed));
      if (!withAudio((A, dst, t) => {
        // iconic crisp Wheel-of-Fortune plastic/wood flapper click on each peg
        const j = 0.96 + Math.random() * 0.08;
        lkNoise(A, dst, t, (1650 + s * 950) * j, 700, 2.8, 0.026, 0.26 + s * 0.08);
        lkTone(A, dst, t, (780 + s * 320) * j, 340 * j, 0.032, 0.18 + s * 0.05, 'triangle');
      })) ctx?.sfx?.('tick');
    },
    chime(step) {
      const f = CHIME_NOTES[Math.min(step, CHIME_NOTES.length - 1)];
      if (!withAudio((A, dst, t) => {
        lkTone(A, dst, t, f, f, 0.42, 0.18, 'sine');
        lkTone(A, dst, t, f * 2, f * 2, 0.22, 0.06, 'sine');
      })) ctx?.sfx?.('flip');
    },
    miss() {
      if (!withAudio((A, dst, t) => {
        lkTone(A, dst, t, 196, 175, 0.14, 0.16, 'triangle');
        lkTone(A, dst, t + 0.1, 155, 138, 0.2, 0.18, 'triangle');
      })) ctx?.sfx?.('bad');
    },
    bust() {
      if (!withAudio((A, dst, t) => {
        // classic Wheel of Fortune Bankrupt slide-whistle drop
        lkTone(A, dst, t, 420, 92, 0.72, 0.2, 'sawtooth');
        lkTone(A, dst, t, 210, 56, 0.76, 0.16, 'triangle');
      })) ctx?.sfx?.('wrong');
    },
    fanfare() {
      if (!withAudio((A, dst, t) => {
        [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => {
          lkTone(A, dst, t + i * 0.065, f, f, 0.48, 0.15, 'sine');
          lkTone(A, dst, t + i * 0.065, f * 2, f * 2, 0.24, 0.05, 'triangle');
        });
      })) ctx?.sfx?.('fanfare');
    },
    sparkle() {
      if (!withAudio((A, dst, t) => {
        [659.25, 880, 1174.66].forEach((f, i) => lkTone(A, dst, t + i * 0.05, f, f, 0.28, 0.13, 'sine'));
      })) ctx?.sfx?.('power');
    },
    vacation() {
      if (!withAudio((A, dst, t) => {
        [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) => {
          lkTone(A, dst, t + i * 0.055, f, f, 0.3, 0.15, 'triangle');
          lkTone(A, dst, t + i * 0.055, f * 2, f * 2, 0.15, 0.05, 'sine');
        });
      })) ctx?.sfx?.('fanfare');
    },
    tap() {
      if (!withAudio((A, dst, t) => {
        lkTone(A, dst, t, 820, 620, 0.025, 0.09, 'triangle');
      })) ctx?.sfx?.('tick');
    },
    countdown() {
      withAudio((A, dst, t) => {
        lkTone(A, dst, t, 880, 880, 0.05, 0.08, 'sine');
      });
    },
  };
  let N = 24, SLICE = (Math.PI * 2) / N, wedgeKey = '';
  const TAU = Math.PI * 2;
  // #2161.19 wheel themes, unlocked on this device by solving and winning; each lights the studio its own way
  const THEMES = {
    classic: { name: '🎡 Classic', colors: ['#d62839', '#f97316', '#10b981', '#2563eb', '#eab308', '#8b5cf6', '#ec4899', '#0891b2'], need: null, bulbs: ['#ffe3a0', '#ff85b3'], back: ['#4a3296', '#1b0f3e'], line: '#f7d788' },
    neon: { name: '🌈 Neon', colors: ['#ff2a6d', '#05d9e8', '#d1f7ff', '#7700ff', '#01ff89', '#ff9f1c', '#ff00e4', '#3d5afe'], need: ['solves', 3], bulbs: ['#05d9e8', '#ff2a6d'], back: ['#0a5f8a', '#1c0b45'], line: '#d1f7ff' },
    candy: { name: '🍬 Candy', colors: ['#ffafcc', '#bde0fe', '#cdb4db', '#ffc8dd', '#a2d2ff', '#f9dcc4', '#caffbf', '#fdffb6'], need: ['solves', 8], bulbs: ['#ffffff', '#ff8fc0'], back: ['#a34d86', '#3f2465'], line: '#ffffff' },
    gold: { name: '🏆 Gold', colors: ['#b8860b', '#3b2a12', '#daa520', '#5a3e1b', '#ffd700', '#8b5a2b', '#f0c040', '#2c1e0e'], need: ['wins', 2], bulbs: ['#ffd700', '#fff2b8'], back: ['#7a5310', '#241604'], line: '#fff0b0' },
  };
  const lkStats = () => { try { return JSON.parse(localStorage.getItem('lk.stats') || '{}'); } catch { return {}; } };
  const themeOK = (k) => { const n = THEMES[k]?.need; return !n || (lkStats()[n[0]] || 0) >= n[1]; };
  let theme = (() => { try { const t = localStorage.getItem('lk.theme'); return THEMES[t] && themeOK(t) ? t : 'classic'; } catch { return 'classic'; } })();
  let COLORS = THEMES[theme].colors;
  const SPECIAL = { bankrupt: '#120e1a', bust: '#120e1a', skip: '#475569', wild: '#7c3aed', steal: '#ea580c', jackpot: '#f59e0b', vacation: '#0ea5e9', vowel: '#0ea5e9', freespin: '#059669', freeplay: '#059669', mystery: '#3730a3', buzz: '#e11d48' };
  const GUIDE = { number: 'Call a consonant: that much for each one on the board. Top Dollar climbs each round (2,500 → 3,500 → 5,000)!', bankrupt: 'BANKRUPT: lose this round\'s bank, unclaimed Vacation prizes, and your turn.', bust: 'BANKRUPT: lose this round\'s bank, unclaimed Vacation prizes, and your turn.', skip: 'LOSE A TURN: your turn ends (unless you cash in a Free Spin token).', wild: 'A free letter turns over and pays 250 each.',
    steal: 'Call right: 300 a letter and take 500 from the leader.', jackpot: 'Call right to win the whole jackpot.', vacation: 'Call a consonant right to claim a dream Vacation prize (+1,550–2,500) — solve to keep it!', freespin: 'Call a consonant right to earn a 🎟️ Free Spin token (+500/letter). Cash it in later to keep your turn after a miss, Lose a Turn, or Bankrupt!', freeplay: 'Call a consonant right to earn a 🎟️ Free Spin token (+500/letter).',
    mystery: 'Call right, then take 500 or flip for +1,500 / −500 (two Mystery wedges in Round 2!).', buzz: 'Everyone may solve for 6 s, one guess each.' };
  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], VOW = 'AEIOU', MIND_READER = 500;   // #1663 (the server's MIND_READER)
  const $ = (id) => document.getElementById(id);
  const colorOf = (w, i) => SPECIAL[w.value] || COLORS[i % COLORS.length];
  const setN = (wedges) => { if (wedges?.length && wedges.length !== N) { N = wedges.length; SLICE = TAU / N; } };
  // dark text on the light wedges (yellow, sand, mint, orange, cyan, jackpot), white on the rest (#74)
  const inkOf = (hex) => {
    const lin = (i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * lin(1) + 0.7152 * lin(3) + 0.0722 * lin(5) > 0.3 ? '#111' : '#fff';
  };
  const textOf = (w) => (typeof w.value === 'number' ? num(w.value) : w.label);
  const num = (n) => Number(n || 0).toLocaleString();
  const set = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
  const show = (node, on) => { if (node && node.hidden === !!on) node.hidden = !on; };
  const motion = () => motionOK();

  // ---------- where to stop: same wedge on every client (a wheel you flicked backwards gets there backwards)
  function targetAngle(spin, from, dir = 1) {
    const jitter = ((((spin.id * 9301 + 49297) % 233280) / 233280) - 0.5) * SLICE * 0.7;
    const centre = (spin.wedge + 0.5) * SLICE + jitter;               // clockwise from the top
    const need = (((dir * (-centre - from)) % TAU) + TAU) % TAU;
    return from + dir * (spin.turns * TAU + need);
  }
  const ease = (t) => 1 - Math.pow(1 - t, 3.6);

  function currentAngle(now) {
    if (drag) return rest;
    if (anim) {
      const t = Math.min(1, (now - anim.start) / anim.dur);
      if (t >= 1) { rest = anim.to % TAU; anim = null; return rest; }
      return anim.from + (anim.to - anim.from) * ease(t);
    }
    // let go: the wheel keeps running at the speed of the flick until the server says where it stops
    if (coast) {
      const t = (now - coast.t0) / 1000, k = 1.1;
      const a = coast.from + (coast.v * (1 - Math.exp(-k * t))) / k;
      if (t > 4) { rest = a % TAU; coast = null; return rest; }
      return a;
    }
    return rest;
  }

  // ---------- SVG fallback wheel
  function buildSvg(wedges) {
    const r = 96, cx = 100, cy = 100, parts = [], pegs = [];
    wedges.forEach((w, i) => {
      const a0 = -Math.PI / 2 + i * SLICE, a1 = a0 + SLICE;
      const p = (a) => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
      parts.push(`<path d="M${cx},${cy} L${p(a0)} A${r},${r} 0 0,1 ${p(a1)} Z" fill="${colorOf(w, i)}" stroke="#ffe3a088" stroke-width="0.9"/>`);
      pegs.push(`<circle cx="${(cx + (r - 2.5) * Math.cos(a0)).toFixed(1)}" cy="${(cy + (r - 2.5) * Math.sin(a0)).toFixed(1)}" r="1.7" fill="#fff4c2" stroke="#8a5a00" stroke-width="0.5"/>`);
      const mid = ((a0 + SLICE / 2) * 180) / Math.PI;
      // #925: a long label gets smaller type (and a tighter run) so it stays inside its slice
      const label = w.value === 'bankrupt' || w.value === 'bust' ? 'BANKRUPT' : String(w.label);
      const fs = Math.max(5, Math.min(8.5, 54 / Math.max(1, [...label].length)));
      parts.push(`<text x="${cx - r * 0.88}" y="${cy}" transform="rotate(${mid + 180} ${cx} ${cy})" text-anchor="start" dominant-baseline="middle"
        font-size="${fs.toFixed(1)}" font-weight="800" fill="${inkOf(colorOf(w, i))}"${[...label].length > 6 ? ' textLength="58" lengthAdjust="spacingAndGlyphs"' : ''}>${label}</text>`);
    });
    return `<svg viewBox="0 0 200 200" class="lk-wheel"><defs>
      <radialGradient id="lkSvgSheen"><stop offset="0%" stop-color="#000" stop-opacity=".42"/><stop offset="48%" stop-color="#000" stop-opacity=".12"/><stop offset="86%" stop-color="#fff" stop-opacity=".14"/><stop offset="100%" stop-color="#000" stop-opacity=".22"/></radialGradient>
      <radialGradient id="lkSvgHub"><stop offset="0%" stop-color="#fff4c2"/><stop offset="65%" stop-color="#ffd166"/><stop offset="100%" stop-color="#b87d14"/></radialGradient>
    </defs><g id="lkSvgWheel"><circle cx="100" cy="100" r="99" fill="#1c1433" stroke="#ffd166" stroke-width="2"/>${parts.join('')}<circle cx="100" cy="100" r="${r}" fill="url(#lkSvgSheen)" pointer-events="none"/>${pegs.join('')}</g>
      <circle cx="100" cy="100" r="16" fill="url(#lkSvgHub)" stroke="#ffe8ad" stroke-width="1.5"/><circle cx="100" cy="100" r="7" fill="#1c1433" stroke="#ffd166" stroke-width="1"/></svg><div class="lk-pointer" id="lkSvgPtr">▼</div>`;
  }
  const drawSvg = () => { $('lkSvg').innerHTML = buildSvg(S.lucky.wedges); };

  // ---------- the 3D studio
  function build3d() {
    const stage = $('lkStage');
    gfx?.dispose(); gfx = null;
    if (!stage || !S || typeof Lucky3D === 'undefined') return null;
    gfx = Lucky3D.create(stage, {
      wedges: S.lucky.wedges, look: THEMES[theme], paint: { colorOf, inkOf, font: fontFamily() },
      onLost: () => { if ($('lkStage') === stage) revive(stage); },
    });
    if (gfx) { $('lkSvg').hidden = true; dirty = true; }
    return gfx;
  }
  const fontFamily = () => getComputedStyle(document.body).getPropertyValue('--font-display').trim() || 'system-ui, sans-serif';
  const revive = (stage) => GL3.revive(stage, { build: build3d, flat: () => { gfx?.dispose(); gfx = null; $('lkSvg').hidden = false; drawSvg(); } });

  // ---------- effects drawn over the stage: coins on a jackpot, sparks where the pointer stops
  let fx = null, fxCanvas = null, fxLive = false;
  function coins(count, colors) {
    if (!motion() || !fxCanvas?.clientWidth) return;
    fx ||= Fx2D.create({ cap: 160 });
    const r = Fx2D.fit(fxCanvas, $('lkStage').clientWidth, $('lkStage').clientHeight);
    fx.burst(fxCanvas.width / 2, fxCanvas.height * 0.2, count, { colors, speed: [120 * r, 420 * r], up: 160 * r, gravity: 760 * r, size: [4 * r, 9 * r], life: [0.8, 1.5] });
    fxLive = true;
  }
  function stepFx(dt) {
    if (!fxLive) return;
    const g = fxCanvas.getContext('2d');
    fxLive = !!fx.step(dt);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    if (fxLive) { fx.begin(g); fx.draw(g); fx.end(g); }
  }

  // ---------- the clock (#63, #926): a bar that empties while something is due, for everyone at the table
  let clockFrom = 0, clockLeft = null;
  function tickClock(now) {
    const bar = $('lkClock'), L = S?.lucky;
    if (!bar || !L) return;
    const due = S.phase === 'playing' && ['letter', 'vowel', 'freeplay', 'spin', 'mystery', 'buzz', 'risk', 'use_freespin', 'vote', 'wager', 'final'].includes(L.stage) && clockLeft != null;
    bar.classList.toggle('off', !due);
    if (due) {
      const left = Math.max(0, clockLeft - (now - clockFrom) / 1000), span = Math.max(clockMax, 1);
      bar.firstElementChild.style.transform = `scaleX(${Math.min(1, left / span)})`;
      bar.classList.toggle('last', left < 5);
      const sec = Math.ceil(left);
      set($('lkSecs'), `${sec}s`);
      if (sec > 0 && sec <= 5 && sec !== lastClockSec && ctx?.myTurn && ['letter', 'vowel', 'freeplay', 'spin', 'mystery', 'risk', 'use_freespin'].includes(L.stage)) {
        lastClockSec = sec; lkSfx.countdown();
      } else if (sec > 5) lastClockSec = 0;
    } else { set($('lkSecs'), ''); lastClockSec = 0; }
    // ⚡ the speed prize runs down between the server's ticks too
    if (L.speed && S.phase === 'playing') set($('lkPrize'), `⚡ ${num(Math.max(L.speed.min ?? 0, Math.floor((L.speed.value - ((now - clockFrom) / 1000) * (L.speed.drop ?? 0)) / 10) * 10))}`);
  }
  let clockMax = 1, clockStage = '';

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!S) return;
    tickClock(now);
    const dt = Math.min(0.05, lastFrame ? (now - lastFrame) / 1000 : 0.016); lastFrame = now;
    if (charge != null) {   // the Spin button held down: the power swings up and down until it's let go
      const t = ((now - charge) / 900) % 2, p = t < 1 ? t : 2 - t, b = $('lkSpin');
      b.style.setProperty('--pow', p);
      set(b.querySelector('small'), p < 0.34 ? 'Gentle' : p < 0.72 ? 'Firm' : 'Full power!');
    }
    const was = anim, endAt = anim ? anim.start + anim.dur : 0, a = currentAngle(now);
    const left = anim ? (endAt - now) / anim.dur : 0, moving = !!(anim || drag || coast);
    // a ratchet click each time a peg passes the pointer, and the wedge's own sound where it stops
    const peg = Math.floor(a / SLICE), passed = moving && lastPeg != null && peg !== lastPeg, dir = peg > lastPeg ? 1 : -1;
    if (passed) {
      const spd = anim ? Math.min(1, left * 1.4) : 0.65;
      lkSfx.peg(spd);
      ptr.v += dir * 7 * Math.min(1, anim ? (Math.abs(anim.to - anim.from) / anim.dur) * 60 : 0.6);
    }
    lastPeg = peg;
    // #923: a spin that ended while the tab was hidden lands quietly (no stale bust or jackpot cue later)
    if (was && !anim) { dirty = true; if (now - endAt < 800) { landed = now; land(was); } }
    // #920: the pointer is a damped pendulum: each peg kicks it, a spring brings it back
    ptr.v += (-90 * ptr.a - 7 * ptr.v) * dt; ptr.a = Math.max(-0.6, Math.min(0.6, ptr.a + ptr.v * dt));
    const swinging = Math.abs(ptr.a) > 0.002 || Math.abs(ptr.v) > 0.02;
    stepFx(dt);
    if (!gfx) {
      const g = $('lkSvgWheel'), pt = $('lkSvgPtr');
      if (g) g.setAttribute('transform', `rotate(${(a * 180) / Math.PI} 100 100)`);
      if (pt) pt.style.transform = `translateX(-50%) rotate(${(ptr.a * 180) / Math.PI}deg)`;   // #1671
      return;
    }
    // full speed only while something moves; otherwise the bulbs tick over at about 12 frames a second (on Low, or
    // with animations off, nothing is drawn until something changes)
    const calm = !motion(), busy = moving || swinging || dirty || gfxBusy;
    if (!busy && (gfx.low || calm || now - lastDraw < 82)) return;
    const L = S.lucky, wi = moving ? null : L.spin?.wedge;
    const near = anim ? Math.max(0, 1 - left / 0.32) : now - landed < 1300 ? 1 : 0;   // closing in on the last third of a spin
    const elapsed = Math.min(0.1, lastDraw ? (now - lastDraw) / 1000 : 0.016); lastDraw = now; dirty = false;
    gfxBusy = gfx.frame(now, elapsed, {
      angle: a, tilt: ptr.a, spinning: moving, near: anim || now - landed < 1300 ? near : 0, motion: !calm, still: !busy,
      pegHit: passed, stake: L.stake || 1,
      hue: wi != null && L.wedges[wi] ? colorOf(L.wedges[wi], wi) : null,                              // #1666
      spinner: L.stage === 'wheel' && L.spin?.by ? ctx.player?.(L.spin.by)?.color : null,              // #1676
    }) || (landed && now - landed < 1500);
  }
  let gfxBusy = false;

  // the wheel stops: every wedge has its own word, sound and light
  const LAND = { bankrupt: ['wrong', 'BANKRUPT', 'bad'], bust: ['wrong', 'BANKRUPT', 'bad'], jackpot: ['fanfare', '⚡ JACKPOT', 'gold'], steal: ['whoosh', '🦊 STEAL', 'gold'], skip: ['thud', '⛔ LOSE A TURN', 'bad'], wild: ['power', '🎁 WILD', 'gold'],
    vacation: ['fanfare', '🏝️ VACATION', 'gold'], vowel: ['tag', '✨ VOWEL', 'cool'], freespin: ['power', '🎟️ FREE SPIN', 'gold'], freeplay: ['power', '🎟️ FREE SPIN', 'gold'], mystery: ['power', '❓ MYSTERY', 'gold'], buzz: ['fanfare', '🔔 BUZZ: anyone can solve!', 'gold'] };
  function land(spin) {
    const w = spin.wedge;
    if (!w) return;
    const cue = LAND[w.value];
    if (!cue) {   // a cash wedge is only a chance: a neutral clack, the chime waits for a right letter
      ctx.sfx('place'); Kit.stamp($('lkMark'), num(w.value), 'gold', 900);
      return;
    }
    if (w.value === 'bankrupt' || w.value === 'bust') { lkSfx.bust(); gfx?.event('bust'); }
    else if (w.value === 'jackpot') { lkSfx.fanfare(); gfx?.event('win'); coins(46, ['#ffd166', '#ffb703', '#fff3c4']); }
    else if (w.value === 'vacation') { lkSfx.vacation(); gfx?.event('win'); coins(34, ['#06d6a0', '#00b4d8', '#ffd166', '#ff9f1c']); }
    else if (w.value === 'wild') { lkSfx.sparkle(); gfx?.event('win'); coins(24, ['#b983ff', '#ffd166', '#ffffff']); }
    else if (w.value === 'freespin' || w.value === 'freeplay') { lkSfx.sparkle(); gfx?.event('win'); coins(24, ['#06d6a0', '#ffd166', '#ffffff']); }
    else if (['vowel', 'mystery', 'buzz', 'steal'].includes(w.value)) { lkSfx.sparkle(); gfx?.event('cool'); }
    else ctx.sfx(cue[0]);
    Kit.stamp($('lkMark'), cue[1], cue[2], 1200);
  }
  // the game plays its own sounds (ownSounds), so the turn's outcome gets one clear cue here; the wedge's came with land()
  function outcomeSound() {
    const log = S.log || [], last = log.at(-1)?.id ?? 0, fresh = heard == null ? [] : log.filter((e) => e.id > heard);
    heard = last;
    const has = (re) => fresh.some((e) => re.test(e.text));
    if (has(/🔮 Mind reader/)) lkSfx.fanfare();   // (its callout is the server's moment)
    else if (has(/^🎉/)) lkSfx.fanfare();
    else if (has(/^❌/)) lkSfx.miss();
    else if (has(/^(🙅|🔁|⏰)/)) ctx.sfx('bad');
    else if (has(/^✅/)) ctx.sfx('good');
    else if (has(/^🔒/)) ctx.sfx('tag');
    if (has(/jackpot of/)) { lkSfx.fanfare(); gfx?.event('win'); coins(70, ['#ffd166', '#ffb703', '#fff3c4']); }
  }

  // ---------- mount
  function mount(main, side) {
    rest = 0; anim = drag = coast = null; seenSpin = 0; spinDir = 1; prevBoard = ''; boardKey = ''; tiles = []; flipAt = {}; cheered = ''; prevBank = prevTotal = null;
    lastRound = turnWasMine = heard = null; podKey = seenStats = prevStage = ''; prevCalled = []; lastClockSec = 0; seenCall = 0; sv = null; charge = null; wedgeKey = ''; landed = 0; lastDraw = 0; lastPeg = null; dirty = true; gfxBusy = false; clockStage = '';
    fx = null; fxLive = false;
    main.innerHTML = `<div class="lucky">
      <div id="lkStage" class="lk-stage"><div id="lkSvg"></div><canvas id="lkFx" class="lk-fx"></canvas><i id="lkMark" class="lk-mark"></i>
        <div id="lkResult" class="lk-result" hidden></div><div id="lkFlick" class="lk-flick" hidden>👆 Flick the wheel</div>
        <button id="lkInfo" class="lk-info" aria-label="What the wedges do" title="What the wedges do">ⓘ</button>
        <div id="lkStand" class="st-float" hidden></div></div>
      <div class="lk-strip"><div class="lk-cat" id="lkCat"></div><div class="lk-tags" id="lkTags"></div></div>
      <div class="lk-wall"><div id="lkBoard" class="lk-board" role="group"></div>
        <div id="lkVote" class="lk-over" hidden></div><div id="lkFinal" class="lk-over" hidden></div></div>
      <div class="lk-act">
        <div class="lk-say"><span id="lkStatus" aria-live="polite"></span><b id="lkPrize" hidden></b><small id="lkSecs"></small></div>
        <div id="lkClock" class="lk-clock off"><i></i></div>
        <div id="lkBtns" class="lk-btns">
          <button id="lkSpin" class="primary" hidden><span>🎡 SPIN</span><small>hold for power</small></button>
          <button id="lkBuy" hidden></button>
          <button id="lkSolveBtn" hidden>✍️ Solve</button>
          <button id="lkRiskGo" class="primary" hidden></button><button id="lkRiskNo" hidden>Pass</button>
          <button id="lkFsGo" class="primary" hidden>🎟️ Use Free Spin</button><button id="lkFsNo" hidden>Save token</button>
          <button id="lkTake" hidden></button><button id="lkFlip" class="primary" hidden></button>
          <button id="lkLock" hidden></button>
          <button id="lkCancel" hidden>✕ Not yet</button><button id="lkSubmit" class="primary" hidden disabled></button>
          <div id="lkNote" class="lk-note" hidden></div>
        </div>
      </div>
      <div id="lkKeys" class="lk-pad" role="group" aria-label="Letters"></div>
      <div id="lkPods" class="lk-pods"></div>
    </div>`;
    side.innerHTML = `<div class="panel">
      <div id="lkEnd" class="lk-end"></div>
      <details id="lkArchive" class="lk-archive" hidden><summary></summary><div id="lkArcList"></div></details>
      <details class="lk-more" id="lkGuideBox"><summary>🎡 Wheel guide, practice &amp; themes</summary><div id="lkGuide"></div><button id="lkPractice">🎡 Practice spin</button><p id="lkPracticeOut" class="hint left"></p><div id="lkThemes" class="lk-themes"></div></details>
      <details class="lk-more" id="lkDaily"><summary>📅 Daily puzzle</summary><div id="lkDailyBox"></div></details>
      <details class="lk-more"><summary>📝 Add a room puzzle</summary><p class="hint left">Type a phrase for the others to solve: it stays hidden (even from this screen) and turns up in the next game. You can't solve your own.</p>
        <form id="lkCustomForm" class="row"><input id="lkCustom" type="password" autocomplete="off" placeholder="Your phrase…" maxlength="40"><button>Add</button></form><small id="lkCustomN" class="hint left"></small></details></div>`;
    arcKey = ''; dailyKey = ''; guideKey = '';
    fxCanvas = $('lkFx');
    ROWS.forEach((row, r) => {
      const line = el('div', 'lk-row');
      for (const ch of row) {
        const b = el('button', 'lk-key' + (VOW.includes(ch) ? ' vowel' : ''), ch);
        b.dataset.ch = ch; b.disabled = true; b.onclick = () => press(ch); line.append(b);
      }
      if (r === 2) { const b = el('button', 'lk-back', '⌫'); b.id = 'lkBack'; b.hidden = true; b.ariaLabel = 'Delete a letter'; b.onclick = erase; line.append(b); }
      $('lkKeys').append(line);
    });
    const go = (id, fn) => { $(id).onclick = fn; };
    go('lkBuy', () => ctx.quiet(ctx.act('buy')));
    go('lkRiskGo', () => ctx.quiet(ctx.act('risk'))); go('lkRiskNo', () => ctx.quiet(ctx.act('pass')));
    go('lkFsGo', () => ctx.quiet(ctx.act('use_freespin'))); go('lkFsNo', () => ctx.quiet(ctx.act('pass_freespin')));
    go('lkTake', () => ctx.quiet(ctx.act('take'))); go('lkFlip', () => ctx.quiet(ctx.act('flip')));
    go('lkSolveBtn', openSolve); go('lkLock', openSolve); go('lkCancel', closeSolve); go('lkSubmit', submit);
    go('lkPractice', practiceSpin);
    go('lkInfo', () => { const d = $('lkGuideBox'); d.open = true; if (document.body.classList.contains('land')) setSideOpen(true); d.scrollIntoView?.({ block: 'nearest', behavior: motion() ? 'smooth' : 'auto' }); });
    $('lkCustomForm').onsubmit = (e) => { e.preventDefault(); const v = $('lkCustom').value.trim(); if (!v) return; ctx.act('custom', { phrase: v }).then(() => { $('lkCustom').value = ''; ctx.toast('📝 Added: it shows up in the next game.'); }).catch((err) => ctx.toast(err?.message || String(err))); };
    spinButton(); wheelByHand();
    keyHandler = onKey;
    addEventListener('keydown', keyHandler);
    resizeObs = window.ResizeObserver ? new ResizeObserver(() => { gfx?.resize(); dirty = true; layoutBoard(); }) : null;
    resizeObs?.observe($('lkStage')); resizeObs?.observe($('lkBoard'));
    raf = requestAnimationFrame(tick);
  }

  function unmount() {
    if (keyHandler) removeEventListener('keydown', keyHandler);
    keyHandler = null;
    cancelAnimationFrame(raf);
    resizeObs?.disconnect(); clearFlips();
    gfx?.dispose(); gfx = null; fx = null; fxCanvas = null; S = null;
  }

  // letters per word, e.g. "4 5 3", for the solve check (#671)
  const shape = (text) => String(text || '').toUpperCase().replace(/[-\u2013]/g, ' ').split(/\s+/).map((w) => w.replace(/[^A-Z_]/g, '').length).filter(Boolean).join(' ');


  // ---------- spinning: a tap, a held button or a flick of the wheel. Power only sets how long it turns.
  const canSpin = () => !!S && S.phase === 'playing' && ctx.myTurn && S.lucky.stage === 'spin' && S.lucky.consLeft !== false && !S.lucky.allShown && !anim && !sv?.open;
  let asked = 0;
  function spin(power) {
    const now = performance.now();
    if (!canSpin() || now - asked < 700) return;   // one tap, one spin, however slow the answer
    asked = now;
    lkSfx.spinStart(power);
    ctx.act('spin', { power: Math.round(Math.max(0, Math.min(1, power)) * 100) / 100 }).catch((e) => { asked = 0; if (coast) { rest = currentAngle(performance.now()) % TAU; coast = null; } ctx.toast(e?.message || String(e)); });
  }
  function spinButton() {
    const b = $('lkSpin');
    let held = null;
    const stop = () => { charge = null; b.classList.remove('charging'); set(b.querySelector('small'), 'hold for power'); };
    b.onpointerdown = (e) => { if (b.disabled || e.button) return; held = null; charge = performance.now(); b.classList.add('charging'); };
    b.onpointerup = () => { if (charge == null) return; const t = performance.now() - charge; held = t < 220 ? 0.5 : +b.style.getPropertyValue('--pow') || 0; stop(); };
    b.onpointercancel = b.onpointerleave = stop;
    b.oncontextmenu = (e) => e.preventDefault();   // a long press on a phone
    b.onclick = () => { spinDir = 1; spin(held ?? 0.5); held = null; };
  }
  function wheelByHand() {
    const st = $('lkStage');
    const mid = () => { if (gfx) return gfx.centre(); const r = st.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const at = (e, c) => Math.atan2(e.clientY - c[1], e.clientX - c[0]);
    const down = (e) => {
      if (e.button || !canSpin() || e.target.closest('button, .st-float')) return;
      rest = currentAngle(performance.now()); coast = null;
      const c = mid(); drag = { id: e.pointerId, c, last: at(e, c), trail: [[e.timeStamp, rest]] };   // the events' own times: a slow frame mustn't make a flick look slow
      try { st.setPointerCapture(e.pointerId); } catch {}
    };
    const move = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const a = at(e, drag.c); let d = a - drag.last;
      if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      rest += d; drag.last = a; dirty = true;
      const now = e.timeStamp; drag.trail.push([now, rest]);
      while (drag.trail.length > 2 && now - drag.trail[0][0] > 90) drag.trail.shift();
    };
    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const [t0, a0] = drag.trail[0], v = e.type === 'pointercancel' ? 0 : (rest - a0) / Math.max(0.016, (e.timeStamp - t0) / 1000);
      drag = null; dirty = true;
      if (Math.abs(v) < 1.2 || !canSpin()) return;   // set down gently: no spin
      spinDir = v < 0 ? -1 : 1; coast = { v: Math.max(-16, Math.min(16, v)), from: rest, t0: performance.now() };
      spin((Math.abs(v) - 1.2) / 12);
      try { const st0 = lkStats(); if ((st0.flicks || 0) < 2) { st0.flicks = (st0.flicks || 0) + 1; localStorage.setItem('lk.stats', JSON.stringify(st0)); } } catch {}   // the hint goes after two
    };
    st.addEventListener('pointerdown', down); st.addEventListener('pointermove', move); st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  }

  // ---------- the board
  const maskOf = (L) => L.final?.mask || (L.stage === 'vote' || L.stage === 'wager' ? '' : L.board);
  function buildBoard(mask) {
    const box = $('lkBoard'); box.innerHTML = ''; tiles = [];
    for (const [k, ch] of [...mask].entries()) {
      if (ch === ' ') continue;
      const t = el('span', 'lk-tile'); t.dataset.k = k; t.append(el('i', ''));
      t.onclick = () => { if (sv?.open && sv.slots.includes(k)) { sv.cur = k; paintBoard(); } };
      tiles[k] = t;
    }
    layoutBoard();
  }
  // break the words into the rows that give the biggest tiles for the space there is
  function layoutBoard() {
    const box = $('lkBoard');
    if (!box || !tiles.length) return;
    const W = box.clientWidth - 20, H = box.clientHeight - 16, words = [];
    let word = [];
    for (let k = 0; k <= tiles.length; k++) { if (tiles[k]) word.push(tiles[k]); else if (word.length) { words.push(word); word = []; } }
    if (W < 40 || H < 20 || !words.length) { if (!box.children.length) place([words]); return; }
    let best = null;
    const longest = Math.max(...words.map((w) => w.length)), total = words.reduce((n, w) => n + w.length + 1, -1);
    for (let cols = longest; cols <= total; cols++) {
      const rows = [[]]; let used = 0;
      for (const w of words) { if (used && used + 1 + w.length > cols) { rows.push([]); used = 0; } used += (used ? 1 : 0) + w.length; rows.at(-1).push(w); }
      const wide = Math.max(...rows.map((r) => r.reduce((n, w) => n + w.length, 0) + (r.length - 1) * 0.55));
      const size = Math.min(W / (wide * 1.09), H / (rows.length * 1.34), 84);
      if (!best || size > best.size + 0.01) best = { size, rows };
    }
    box.style.setProperty('--tw', `${Math.floor(best.size * 10) / 10}px`);
    place(best.rows);
  }
  function place(rows) {
    const box = $('lkBoard'), key = rows.map((r) => r.map((w) => w.length).join('.')).join('/');
    if (box.dataset.rows === key && box.children.length) return;
    box.dataset.rows = key; box.innerHTML = '';
    for (const r of rows) { const line = el('div', 'lk-line'); for (const w of r) { const d = el('div', 'lk-word'); d.append(...w); line.append(d); } box.append(line); }
  }
  // newly found letters light up, then turn over one after another, each with a click, like a host turning tiles
  function paintBoard() {
    const L = S.lucky, mask = maskOf(L), now = performance.now(), done = L.stage === 'solved' || S.phase !== 'playing';
    const key = `${L.gameNo}:${L.round}:${L.final ? 'F' : ''}:${mask.replace(/[A-Z_]/g, '_')}`;
    if (key !== boardKey) { boardKey = key; prevBoard = ''; flipAt = {}; clearFlips(); $('lkBoard').dataset.rows = ''; buildBoard(mask); }
    let turned = 0;
    for (const [k, ch] of [...mask].entries()) {
      const t = tiles[k]; if (!t) continue;
      const on = ch !== '_', fresh = on && prevBoard && prevBoard[k] === '_';
      if (fresh && motion()) {
        const step = turned++, at = step * (done ? 0.05 : 0.32);
        flipAt[k] = now + at * 1000; t.style.animationDelay = `${at}s`;
        t.classList.add('flip');
        if (!done) flipTimers.push(setTimeout(() => lkSfx.chime(step), at * 1000 + 250));
        flipTimers.push(setTimeout(() => t.classList.remove('flip'), at * 1000 + 900));
      }
      const typed = !on && sv?.open ? sv.fill[k] : '', slot = !on && !!sv?.open;
      t.classList.toggle('on', on); t.classList.toggle('slot', slot); t.classList.toggle('cur', slot && sv.cur === k);
      t.classList.toggle('wild', !!(on && L.wild && ch === L.wild)); t.classList.toggle('sign', !/[A-Z_]/.test(ch));
      set(t.firstChild, on ? ch : typed || '');
    }
    prevBoard = mask;
    $('lkBoard').classList.toggle('won', L.stage === 'solved' && !!L.last?.by && L.last.by !== 'nobody');
    $('lkBoard').ariaLabel = mask ? `Phrase: ${mask.split(' ').map((w) => [...w].map((c) => (c === '_' ? 'blank' : c)).join(' ')).join(', ')}` : 'Phrase board';
    return turned;
  }

  // ---------- solving on the board: on your turn, in a buzz or speed round, for the final, or 🔒 locked in while you wait
  function solveKind(L = S.lucky) {
    const me = S.me?.id;
    if (S.phase !== 'playing' || L.author || !L.seats.includes(me)) return null;
    if (L.stage === 'final') return L.final?.guessed?.includes(me) ? null : 'final';
    if (L.stage === 'speed') return L.speed?.locked?.includes(me) ? null : 'solve';
    if (L.stage === 'buzz') return L.buzzLocked?.includes(me) ? null : 'solve';
    if (ctx.myTurn) return L.stage === 'spin' ? 'solve' : null;
    return L.locks?.can ? 'lock' : null;
  }
  function openSolve() {
    if (!solveKind()) return;
    if (sv?.key !== boardKey) sv = { key: boardKey, fill: {}, cur: null };
    sv.open = true; syncSolve(); sv.cur = sv.slots.find((k) => !sv.fill[k]) ?? sv.slots.at(-1);
    draw();
  }
  function closeSolve() { if (sv) sv.open = false; draw(); }
  // keep what's typed in step with the board: a letter that has turned over leaves its slot, a new puzzle starts clean
  function syncSolve() {
    if (!sv) return;
    if (sv.key !== boardKey) { sv = null; return; }
    if (!solveKind()) sv.open = false;
    const mask = maskOf(S.lucky);
    sv.slots = [...mask].map((c, k) => (c === '_' ? k : -1)).filter((k) => k >= 0);
    for (const k of Object.keys(sv.fill)) if (mask[k] !== '_') delete sv.fill[k];
    if (sv.open && !sv.slots.includes(sv.cur)) sv.cur = sv.slots.find((k) => !sv.fill[k]) ?? sv.slots.at(-1);
  }
  const full = () => !!sv?.open && sv.slots.every((k) => sv.fill[k]);
  function type(ch) {
    sv.fill[sv.cur] = ch;
    const at = sv.slots.indexOf(sv.cur), next = [...sv.slots.slice(at + 1), ...sv.slots.slice(0, at)].find((k) => !sv.fill[k]);
    sv.cur = next ?? sv.slots[Math.min(at + 1, sv.slots.length - 1)];
    lkSfx.tap(); draw();
  }
  function erase() {
    if (!sv?.open) return;
    if (!sv.fill[sv.cur]) sv.cur = sv.slots[Math.max(0, sv.slots.indexOf(sv.cur) - 1)];
    delete sv.fill[sv.cur]; draw();
  }
  let sending = false;
  function submit() {
    const kind = solveKind();
    if (!full() || !kind || sending) return;
    const guess = [...maskOf(S.lucky)].map((c, k) => (c === '_' ? sv.fill[k] : c)).join(''), mine = sv;
    sending = true;
    ctx.act(kind, { guess }).then(() => { if (sv === mine) { sv = null; draw(); } }, (e) => {   // #933: a repeat says so, and keeps the turn
      ctx.toast(e?.message || String(e)); $('lkBoard')?.classList.add('no'); setTimeout(() => $('lkBoard')?.classList.remove('no'), 500);
    }).finally(() => { sending = false; });
  }

  // ---------- the keypad: calls a letter when one is due, picks bonus letters in Final, types while solving, and always shows what has gone
  const finalPickLeft = (L = S?.lucky) => {
    if (!L || S.phase !== 'playing' || L.stage !== 'final' || !L.final || L.final.guessed?.includes(S.me?.id) || !L.seats.includes(S.me?.id)) return { c: 0, v: 0 };
    const pk = L.final.picks || { c: [], v: [] };
    return { c: Math.max(0, 3 - pk.c.length), v: Math.max(0, 1 - pk.v.length) };
  };
  const finalKnown = (L = S?.lucky) => new Set([...'RSTLNE', ...(L?.final?.picks?.c || []), ...(L?.final?.picks?.v || [])]);
  function press(ch) {
    const L = S.lucky;
    if (sv?.open) return canType(ch) ? type(ch) : ctx.toast(`${ch} has been called: it isn't in the blanks.`);
    if (L.stage === 'final') {
      const rem = finalPickLeft(L);
      if ((VOW.includes(ch) ? rem.v : rem.c) > 0 && !finalKnown(L).has(ch)) return ctx.quiet(ctx.act('final_pick', { letter: ch }));
      return;
    }
    if (!ctx.myTurn || !(L.stage === 'letter' || L.stage === 'vowel' || L.stage === 'freeplay')) return;
    if (L.stage !== 'freeplay' && VOW.includes(ch) !== (L.stage === 'vowel')) return ctx.toast(L.stage === 'vowel' ? 'Call a vowel: A E I O U.' : 'Call a consonant.');
    if (L.called.includes(ch)) return ctx.toast(`${ch} has been called.`);
    ctx.quiet(ctx.act('letter', { letter: ch }));
  }
  // a called letter can't be under a blank; the final puzzle has RSTLNE + your own bonus picks
  const canType = (ch) => (S.lucky.stage === 'final' ? !finalKnown(S.lucky).has(ch) : !S.lucky.called.includes(ch));
  function paintKeys() {
    const L = S.lucky, typing = !!sv?.open, due = ctx.myTurn && S.phase === 'playing' && (L.stage === 'letter' || L.stage === 'vowel' || L.stage === 'freeplay');
    const rem = finalPickLeft(L), pickingFinal = !typing && (rem.c > 0 || rem.v > 0);
    const mask = maskOf(L), freshMiss = L.stage !== 'solved' && prevCalled.length ? L.called.filter((c) => !prevCalled.includes(c) && !mask.includes(c)) : [];
    for (const b of $('lkKeys').querySelectorAll('.lk-key')) {
      const ch = b.dataset.ch, gone = typing || L.stage === 'final' ? !canType(ch) : L.called.includes(ch), hit = gone && mask.includes(ch);
      const live = typing ? !gone : pickingFinal ? (!gone && (VOW.includes(ch) ? rem.v > 0 : rem.c > 0)) : due && !gone && (L.stage === 'freeplay' || VOW.includes(ch) === (L.stage === 'vowel'));
      b.disabled = !live; b.classList.toggle('live', live); b.classList.toggle('gone', gone && !hit); b.classList.toggle('hit', hit);
      if (freshMiss.includes(ch)) { b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss'); flipTimers.push(setTimeout(() => b.classList.remove('miss'), 550)); }
      b.ariaLabel = `${ch}${hit ? ', on the board' : gone ? ', called, not there' : ''}`;
    }
    prevCalled = [...L.called];
    $('lkKeys').classList.toggle('typing', typing); show($('lkBack'), typing);
  }
  function onKey(e) {
    const L = S?.lucky;
    if (!L || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, dialog, .modal')) return;
    const btn = e.target.closest?.('button, a, summary'), ch = e.key.length === 1 ? e.key.toUpperCase() : '';
    if (sv?.open) {
      if (/^[A-Z]$/.test(ch)) press(ch);
      else if (e.key === 'Backspace') erase();
      else if (e.key === 'Enter' && (!btn || btn.closest('#lkKeys, #lkBtns')) && btn?.id !== 'lkCancel') submit();
      else if (e.key === 'Escape') closeSolve();
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') {
        const dir = e.key === 'ArrowLeft' || (e.key === 'Tab' && e.shiftKey) ? -1 : 1;
        const at = (sv.slots.indexOf(sv.cur) + dir + sv.slots.length) % sv.slots.length;
        if (sv.slots[at] != null) { sv.cur = sv.slots[at]; paintBoard(); }
      }
      else return;
      e.preventDefault(); return;
    }
    if (e.repeat) return;
    // #1660: Space spins on your turn (not when a button has focus: that press belongs to the button)
    if (e.code === 'Space' && canSpin() && !btn) { e.preventDefault(); spinDir = 1; spin(0.5); return; }
    // quick shortcuts on your turn before spinning: S to solve, B to buy a vowel
    if (!btn && S.phase === 'playing' && ctx.myTurn && L.stage === 'spin') {
      if (ch === 'S' && solveKind(L)) { e.preventDefault(); openSolve(); return; }
      if (ch === 'B' && L.buy && !$('lkBuy')?.disabled) { e.preventDefault(); ctx.quiet(ctx.act('buy')); return; }
    }
    // #671: type a letter to call it when a letter is due (or pick bonus letters in the Final round)
    if (/^[A-Z]$/.test(ch) && ((ctx.myTurn && (L.stage === 'letter' || L.stage === 'vowel' || L.stage === 'freeplay')) || (L.stage === 'final' && (finalPickLeft(L).c > 0 || finalPickLeft(L).v > 0)))) { e.preventDefault(); press(ch); }
  }

  // ---------- render
  function render(s, c) {
    S = s; ctx = c;
    const L = S.lucky;
    setN(L.wedges);
    const wk = L.wedges.map((w) => `${w.value}:${w.label}`).join();
    if (wk !== wedgeKey) {   // the first look at the wheel, and again whenever the stakes rise
      const first = !wedgeKey; wedgeKey = wk;
      if (!gfx) drawSvg();
      if (first) {
        const stage = $('lkStage');
        GL3.load().then(() => { if ($('lkStage') === stage && stage?.isConnected && !gfx) revive(stage); }).catch(() => {});
        document.fonts?.load?.(`800 40px ${fontFamily()}`).then(() => { gfx?.repaint(); dirty = true; }).catch(() => {});
      } else { gfx?.setWedges(L.wedges); dirty = true; }
    }
    // start (or join) the spin animation when the server reports a new spin
    if (L.spin && L.spin.id !== seenSpin) {
      seenSpin = L.spin.id;
      const now = performance.now(), from = currentAngle(now), dur = L.spin.secs * 1000, dir = L.spin.by === S.me?.id ? spinDir : 1;
      drag = coast = null;
      if (L.spin.left > 0) {
        anim = { from, to: targetAngle(L.spin, from, dir), start: now - (dur - L.spin.left * 1000), dur, wedge: L.wedges[L.spin.wedge] };
        if (L.spin.by !== S.me?.id) lkSfx.spinStart(0.5);
      } else { rest = targetAngle(L.spin, from) % TAU; anim = null; }
      dirty = true; spinDir = 1;
    }
    if (L.stage !== prevStage) { prevStage = L.stage; dirty = true; }
    standingsCard($('lkStand'), L.standings, { title: `After puzzle ${L.round} of ${L.rounds}`, fmt: num });
    outcomeSound();
    if (L.stage === 'solved' && L.last && cheered !== `${L.gameNo}:${L.round}`) {
      cheered = `${L.gameNo}:${L.round}`;
      if (L.last.by !== 'nobody') { ctx.confetti?.(); gfx?.event('solve'); }
    }
    const newRound = lastRound !== L.round; lastRound = L.round;
    clockFrom = performance.now(); clockLeft = S.timeLeft ?? null;
    const ck = `${L.stage}:${S.turn}:${L.round}:${L.called.length}`;
    if (ck !== clockStage || (clockLeft ?? 0) > clockMax) { clockStage = ck; clockMax = L.stage === 'letter' || L.stage === 'vowel' || L.stage === 'freeplay' ? Math.max(L.clock || 0, clockLeft || 0) : clockLeft || 1; }
    const turned = draw();
    // synchronized letter-call feedback over the board
    const lc = L.lastCall;
    if (lc && lc.seq !== seenCall) {
      const firstView = seenCall === 0;
      seenCall = lc.seq;
      if (!firstView && !newRound) {
        if (lc.n > 0) {
          const wall = $('lkBoard')?.parentElement;
          if (wall) { wall.classList.remove('hit-glow'); void wall.offsetWidth; wall.classList.add('hit-glow'); flipTimers.push(setTimeout(() => wall.classList.remove('hit-glow'), 950)); }
          if (lc.kind === 'vacation' && lc.prize) {
            lkSfx.vacation(); gfx?.event('win'); coins(54, ['#06d6a0', '#00b4d8', '#ffd166', '#ff9f1c']);
          }
          const label = lc.kind === 'vacation' && lc.prize ? `${lc.prize.icon} ${lc.prize.name}! (+${num(lc.prize.value)} if solved)`
            : lc.kind === 'freespin' ? `🎟️ Free Spin token! +${num(lc.gain)}`
            : lc.kind === 'wild' ? `🎁 ${lc.n}×${lc.ch} +${num(lc.gain)}`
            : lc.kind === 'freeplay' ? `🎟️ ${lc.n}×${lc.ch}${lc.gain > 0 ? ` +${num(lc.gain)}` : ' (free)'}`
            : lc.gain > 0 ? `${lc.n}×${lc.ch} +${num(lc.gain)}` : `${lc.n}×${lc.ch}`;
          flipTimers.push(setTimeout(() => Kit.flyText($('lkBoard'), label, 'gold'), Math.min(turned, 5) * 280));
        } else {
          Kit.flyText($('lkBoard'), lc.kind === 'freeplay_miss' ? `🎟️ No ${lc.ch} — keep turn!` : `No ${lc.ch}`, lc.kind === 'freeplay_miss' ? 'gold' : 'bad');
        }
      }
    } else if (prevBank && S.turn && !newRound && !lc) {
      const gain = (L.bank[S.turn] ?? 0) - (prevBank[S.turn] ?? 0);
      if (gain > 0) flipTimers.push(setTimeout(() => Kit.flyText($('lkBoard'), `+${num(gain)}`, 'gold'), Math.min(turned, 6) * 320));
    }
    // #1674: when the turn comes round to you, a soft chime and a pulse on the spin button
    const mine = !!ctx.myTurn;
    if (mine && turnWasMine === false) { ctx.sfx('place'); const b = $('lkSpin'); b.classList.remove('lk-cue'); void b.offsetWidth; b.classList.add('lk-cue'); }
    turnWasMine = mine;
    pods(L, newRound);
    vote(L); finalPanel(L); endCard(L); guide(L); daily(L); stats(L); archive(L);
    set($('lkCustomN'), L.custom ? `${L.custom} room puzzle${L.custom > 1 ? 's' : ''} waiting.` : '');
    prevBank = { ...L.bank }; prevTotal = { ...L.total };
  }

  // what changes with a tap as well as with news from the server: the board, the keypad, the buttons and the line above them
  function draw() {
    if (!S) return 0;
    const L = S.lucky;
    const turned = paintBoardAndSolve();
    paintKeys(); strip(L); actions(L);
    return turned;
  }
  function paintBoardAndSolve() {
    const L = S.lucky, mask = maskOf(L), key = `${L.gameNo}:${L.round}:${L.final ? 'F' : ''}:${mask.replace(/[A-Z_]/g, '_')}`;
    if (key !== boardKey && sv) sv = null;   // #1665: a new puzzle starts with clean slots
    if (key === boardKey) syncSolve();
    return paintBoard();
  }

  function strip(L) {
    const rt = L.roundTheme;
    set($('lkCat'), L.stage === 'vote' ? `Puzzle ${L.round}/${L.rounds} · 🗳 vote` : L.final ? `🏁 Bonus Round · ${L.final.category}` : `R${L.round}/${L.rounds} · ${L.category}`);
    const mask = maskOf(L), blanks = (mask.match(/_/g) || []).length, shown = (mask.match(/[A-Z]/g) || []).length;
    const tags = [];
    if (!L.final && rt?.kind === 'mystery') tags.push(['❓ Mystery Round', 'hot', rt.desc]);
    else if (!L.final && rt?.kind === 'prize' && L.roundPrize) tags.push([`${L.roundPrize.icon} Prize Puzzle +${num(L.roundPrize.value)}`, 'hot', `Solve this puzzle to win ${L.roundPrize.name} (+${num(L.roundPrize.value)})!`]);
    else if (!L.final && rt?.kind === 'champ') tags.push(['🏆 Top 5,000', 'hot', rt.desc]);
    if (L.stakes && !L.final) tags.push([`📈 ×${L.stake}`, L.stake > 1 ? 'hot' : '', `Cash wedges pay ×${L.stake} in this puzzle (${L.stakes.map((x) => '×' + x).join(', ')})`]);
    if (!L.final) tags.push([`⚡ ${num(L.jackpot)}`, '', `The jackpot grows ${num(L.jackpotStep || 100)} with every spin that misses it, and goes back to ${num(L.jackpotBase || 1000)} once won`]);   // #932
    if (!L.final && L.vacationSpot && rt?.kind !== 'prize') tags.push([`${L.vacationSpot.icon} +${num(L.vacationSpot.value)}`, 'hot', `Vacation prize on the wheel: ${L.vacationSpot.name} — ${L.vacationSpot.note} (+${num(L.vacationSpot.value)} if you solve)`]);
    if (blanks && blanks * 2 >= blanks + shown && !L.final && S.phase === 'playing') tags.push([`🔮 +${MIND_READER}`, '', `Mind reader: ${blanks} of ${blanks + shown} letters are hidden, so solving now pays ${MIND_READER} more`]);   // #1663
    if (L.streak?.n >= 2) tags.push([`🔥 ${ctx.player(L.streak.by)?.name ?? ''} ×${L.streak.n}`, 'hot', 'Solves in a row']);
    if (L.vowelsOnly && S.phase === 'playing' && L.stage !== 'solved' && !L.final) tags.push(['🔤 No more consonants', 'warn', 'Every consonant in the phrase is up: buy a vowel or solve']);   // #936
    const box = $('lkTags'), key = JSON.stringify(tags);
    if (box.dataset.k === key) return;
    box.dataset.k = key; box.innerHTML = '';
    for (const [text, cls, title] of tags) { const t = ctx.el('span', 'lk-tag ' + cls, text); t.title = title; box.append(t); }
  }

  function actions(L) {
    const me = S.me?.id, mine = ctx.myTurn, stage = L.stage, playing = S.phase === 'playing', who = ctx.player(S.turn)?.name ?? '';
    const kind = solveKind(L), typing = !!sv?.open, bank = L.bank[me] ?? 0, spinNow = playing && mine && stage === 'spin' && !typing;
    const guessed = ' You had your guess.';
    const rem = finalPickLeft(L);
    const finalPrompt = rem.c || rem.v
      ? `🏁 Pick ${rem.c ? `${rem.c} consonant${rem.c > 1 ? 's' : ''}` : ''}${rem.c && rem.v ? ' + ' : ''}${rem.v ? '1 vowel' : ''}, or solve now!`
      : 'One guess at the final puzzle.';
    const say = !playing ? `Answer: ${L.board}`
      : typing ? (kind === 'lock' ? 'Fill in the blanks. A wrong one costs nothing.' : kind === 'final' ? 'Your one guess: fill in the blanks.' : 'Fill in the blanks.')
      : stage === 'vote' ? 'Vote for the next category.'
      : stage === 'speed' ? `Speed round: anyone can solve.${kind ? '' : guessed}`
      : stage === 'buzz' ? `🔔 Anyone can solve!${kind ? '' : guessed}`
      : stage === 'use_freespin' ? (mine ? '🎟️ Use your Free Spin token to keep your turn?' : `🎟️ ${who} may use a Free Spin token…`)
      : stage === 'risk' ? (mine ? `You're behind: pay ${num(L.risk)} for one more spin?` : `${who} may pay ${num(L.risk)} for another spin…`)
      : stage === 'mystery' ? (mine ? '❓ Take the sure thing, or flip for it?' : `❓ ${who}: take it, or flip?`)
      : stage === 'wager' ? 'Place your wager.'
      : stage === 'final' ? (kind ? finalPrompt : 'Guess in: waiting for the others…')
      : stage === 'solved' ? (L.last?.by === 'nobody' ? 'Nobody got it. Next puzzle coming up…' : `🎉 ${L.last?.by ?? ''} +${num(L.last?.won)}`)
      : stage === 'wheel' ? `${mine ? 'Round it goes' : `${who} is spinning`}…`
      : !mine ? (stage === 'letter' ? `${who} is calling a consonant…` : stage === 'vowel' ? `${who} is calling a vowel…` : `${who}'s turn.`)
      : stage === 'letter' ? (L.wedge === 'mystery' ? 'Call a consonant to open the ❓ mystery.' : L.wedge === 'freespin' ? `🎟️ Call a consonant right to claim a Free Spin token + ${num(L.value)} each!` : L.wedge === 'vacation' && L.vacationSpot ? `🏝️ Call a consonant for ${L.vacationSpot.icon} ${L.vacationSpot.name} (+${num(L.vacationSpot.value)} if solved) + ${num(L.value)} each!` : `Call a consonant: ${num(L.value)} each${L.wedge === 'jackpot' ? ` + ⚡ ${num(L.jackpot)}` : L.wedge === 'steal' ? ' + 🦊 steal' : ''}.`)
      : stage === 'vowel' ? (L.wedge === 'bought' ? 'Call the vowel you bought.' : `Call a vowel: ${num(L.value)} each.`)
      : L.allShown ? 'All letters are up — solve to bank your winnings!'
      : L.consLeft === false ? 'No more consonants: buy a vowel or solve!' : 'Your turn: spin or solve.';
    set($('lkStatus'), say);
    show($('lkPrize'), playing && !!L.speed);
    const spinB = $('lkSpin'); show(spinB, spinNow); spinB.disabled = L.consLeft === false || !!L.allShown;
    const vowelsLeft = [...VOW].some((v) => !L.called.includes(v)), buy = $('lkBuy');
    show(buy, spinNow && !!L.buy && !L.allShown); buy.disabled = bank < (L.buy ?? 0) || !vowelsLeft;
    set(buy, vowelsLeft ? `💰 Vowel ${num(L.buy)}` : '💰 No vowels'); buy.title = !vowelsLeft ? 'Every vowel has been called.' : bank < (L.buy ?? 0) ? `You need ${num(L.buy)} in this round's bank.` : 'Buy a vowel from your round bank';
    show($('lkSolveBtn'), !typing && !!kind && kind !== 'lock');
    $('lkSolveBtn').classList.toggle('primary', !!kind && (!spinNow || !!L.allShown));
    show($('lkRiskGo'), playing && mine && stage === 'risk'); show($('lkRiskNo'), playing && mine && stage === 'risk'); set($('lkRiskGo'), `🎲 Risk ${num(L.risk)}`);
    show($('lkFsGo'), playing && mine && stage === 'use_freespin'); show($('lkFsNo'), playing && mine && stage === 'use_freespin');
    const [win, lose, safe] = L.mystery || [], myst = playing && mine && stage === 'mystery';
    show($('lkTake'), myst); show($('lkFlip'), myst); set($('lkTake'), `💵 Take ${num(safe)}`); set($('lkFlip'), `🪙 Flip: +${num(win)} / −${num(lose)}`);
    show($('lkLock'), !typing && kind === 'lock'); set($('lkLock'), `🔒 I know it: lock in for +${num(L.locks?.bonus)}`);
    show($('lkCancel'), typing); show($('lkSubmit'), typing); $('lkSubmit').disabled = !full();
    const leftSlots = typing ? sv.slots.filter((k) => !sv.fill[k]).length : 0;
    set($('lkSubmit'), kind === 'lock' ? (leftSlots ? `🔒 Lock (${leftSlots} left)` : `🔒 Lock in +${num(L.locks?.bonus)}`) : (leftSlots ? `✅ Solve (${leftSlots} left)` : '✅ Solve'));
    // the row's quiet uses: how the win adds up (#931), the trivia fact, or the answer you have locked in
    const note = $('lkNote'), parts = playing && stage === 'solved' && L.last ? [...(L.last.parts?.length > 1 ? L.last.parts : []), ...(L.last.locks || []).map((k) => [`🔒 ${k.name}`, k.won])] : [];
    const fact = playing && stage === 'solved' && L.fact ? L.fact : '';
    const lock = playing && !typing && L.locks?.mine && stage !== 'solved' ? `🔒 Your answer is in: ${L.locks.mine.guess} (+${num(L.locks.mine.bonus)} if it's right and someone else solves)` : '';
    const nk = JSON.stringify([parts, fact, spinNow ? '' : lock]);
    if (note.dataset.k !== nk) {
      note.dataset.k = nk; note.innerHTML = '';
      for (const [label, n] of parts) note.append(ctx.el('span', 'lk-tag', `${label} ${n >= 0 ? '+' : ''}${num(n)}`));
      if (fact) note.append(ctx.el('span', 'lk-fact-inline', `💡 ${fact}`));
      if (!parts.length && !fact && lock && !spinNow) note.append(ctx.el('span', '', lock));
      show(note, !!note.childNodes.length);
    }
    const st = $('lkStage'), can = canSpin(); st.classList.toggle('can-spin', can);
    let flicked = false; try { flicked = (lkStats().flicks || 0) > 1; } catch {}
    show($('lkFlick'), can && !flicked);
    // the wedge it stopped on stays named on the stage while it matters
    const w = L.spin && L.wedge != null && ['letter', 'vowel', 'freeplay', 'buzz', 'mystery'].includes(stage) && L.wedge !== 'bought' ? L.wedges[L.spin.wedge] : null;
    show($('lkResult'), !!w && playing); if (w) set($('lkResult'), textOf(w));
  }

  // ---------- the contestants: round bank big, total under it
  function pods(L, newRound) {
    const box = $('lkPods'), seats = L.seats.filter((id) => ctx.player(id)), key = seats.join();
    if (key !== podKey) {
      podKey = key; box.innerHTML = ''; box.style.setProperty('--n', seats.length); box.classList.toggle('many', seats.length > 3);
      for (const id of seats) { const d = ctx.el('div', 'lk-pod'); d.dataset.id = id; d.append(ctx.el('span', 'lk-pn'), ctx.el('b', 'lk-pb'), ctx.el('small', 'lk-pt')); box.append(d); }
      prevBank = prevTotal = null;
    }
    const best = Math.max(...seats.map((id) => L.total[id] ?? 0));
    const lastLog = S.log?.at(-1), steal = /stole \d/.test(lastLog?.text || '');
    for (const d of box.children) {
      const id = d.dataset.id, p = ctx.player(id), bank = L.bank[id] ?? 0, total = L.total[id] ?? 0, b0 = prevBank?.[id], t0 = prevTotal?.[id];
      d.style.setProperty('--pc', p.color);
      d.classList.toggle('now', id === S.turn); d.classList.toggle('out', !!p.eliminated); d.classList.toggle('me', id === S.me?.id);
      const [nm, bk, tt] = d.children;
      const myPrizes = L.prizes?.[id] || [], prizeIcons = myPrizes.length ? ' ' + myPrizes.map((pr) => pr.icon).join('') : '';
      const fs = L.freeSpins?.[id] || 0, fsIcon = fs ? ` 🎟️${fs > 1 ? '×' + fs : ''}` : '';
      set(nm, `${L.teams ? ['🅰', '🅱', '🅲'][L.teams[id]] + ' ' : best > 0 && total === best ? '👑 ' : ''}${p.name}${fsIcon}${prizeIcons}${L.locks?.in?.includes(id) ? ' 🔒' : ''}`);
      // #1673: a new round resets the banks: a plain reset, not a countdown that looks like a bust
      if (b0 != null && b0 !== bank && !(newRound && bank === 0)) Kit.tally(bk, b0, bank, 700); else if (b0 !== bank) set(bk, num(bank));
      if (t0 != null && t0 !== total) { tt.textContent = ''; const n = ctx.el('span'); tt.append('Σ ', n); Kit.tally(n, t0, total, 900); } else if (t0 == null) set(tt, `Σ ${num(total)}`);
      const prizeTip = myPrizes.length ? ` · Holding ${myPrizes.map((pr) => `${pr.icon} ${pr.name} (+${num(pr.value)})`).join(', ')}` : '';
      const fsTip = fs ? ` · ${fs} Free Spin token${fs > 1 ? 's' : ''}` : '';
      d.title = `${p.name}: ${num(bank)} this puzzle, ${num(total)} in all${fsTip}${prizeTip}`;
      // #1672: a Steal flashes the victim's loss and the thief's gain
      const flash = steal && t0 > total ? 'loss' : steal && b0 < bank ? 'gain' : '';
      if (flash) { d.classList.add(flash); setTimeout(() => d.classList.remove(flash), 1500); }
    }
    let row = box.nextElementSibling;
    if (L.teams) {
      if (!row) { row = ctx.el('div', 'lk-teams'); box.after(row); }
      const tt = {}; for (const id of L.seats) tt[L.teams[id]] = (tt[L.teams[id]] || 0) + (L.total[id] || 0);
      set(row, '👥 ' + Object.entries(tt).map(([t, v]) => `${['🅰', '🅱', '🅲'][t]} ${num(v)}`).join(' · '));
    }
  }

  // #2161.1 the category vote
  function vote(L) {
    const box = $('lkVote'); show(box, L.stage === 'vote' && !!L.vote);
    if (box.hidden) return;
    box.innerHTML = '';
    box.append(ctx.el('b', '', '🗳 Next category'));
    const mineV = L.vote.votes[S.me?.id];
    for (const c of L.vote.opts) {
      const n = Object.values(L.vote.votes).filter((v) => v === c).length;
      const b = ctx.el('button', 'lk-vbtn' + (mineV === c ? ' on' : ''), `${c}${n ? ` · ${n}` : ''}`);
      b.disabled = !L.seats.includes(S.me?.id);
      b.onclick = () => ctx.quiet(ctx.act('vote', { category: c }));
      box.append(b);
    }
  }
  // #2161.16 the final wager (its puzzle is solved on the board like any other)
  function finalPanel(L) {
    const box = $('lkFinal'), F = L.final; show(box, F?.stage === 'wager' && S.phase === 'playing');
    if (box.hidden) return;
    const me = S.me?.id, key = `${F.stage}:${F.wagered.length}:${F.mine}`;
    if (box.dataset.k === key) return; box.dataset.k = key; box.innerHTML = '';
    const max = Math.max(0, L.total[me] || 0);
    box.append(ctx.el('b', '', `🏁 Wager on “${F.category}” (0 to ${num(max)})`));
    if (F.wagered.includes(me) || !L.seats.includes(me)) { box.append(ctx.el('p', 'hint', F.wagered.includes(me) ? `Wagered ${num(F.mine)}. Waiting for the others…` : 'The players are placing their wagers…')); return; }
    const inp = ctx.el('input'); inp.type = 'range'; inp.min = 0; inp.max = max; inp.step = 50; inp.value = Math.round(max / 2 / 50) * 50; inp.ariaLabel = 'Your wager';
    const out = ctx.el('span', 'lk-tag hot', num(inp.value)); inp.oninput = () => { out.textContent = num(inp.value); };
    const go = ctx.el('button', 'primary', 'Lock it in'); go.onclick = () => ctx.quiet(ctx.act('wager', { amount: +inp.value }));
    box.append(inp, out, go);
  }
  // #2161.14 the fact, #2161.20 report, #2161.18 the deciding spin, and end-of-match highlights
  function endCard(L) {
    const box = $('lkEnd'), show = (L.stage === 'solved' || S.phase !== 'playing') && (L.last || L.deciding || L.highlights?.length);
    const key = show ? `${L.round}:${S.phase}:${L.last?.answer}:${L.highlights?.length || 0}` : '';
    if (box.dataset.k === key) return; box.dataset.k = key; box.innerHTML = '';
    if (!show) return;
    if (S.phase !== 'playing' && L.highlights?.length) {
      const wrap = ctx.el('div', 'lk-awards');
      wrap.append(ctx.el('div', 'lk-arc-h', '🏆 Match highlights'));
      for (const h of L.highlights) {
        const row = ctx.el('div', 'lk-award');
        row.append(ctx.el('span', 'lk-aw-i', h.icon), ctx.el('b', '', `${h.title}: ${h.who}`), ctx.el('small', '', h.detail));
        wrap.append(row);
      }
      box.append(wrap);
    }
    if (L.fact && L.last?.answer) box.append(ctx.el('p', 'lk-fact', `💡 ${L.fact}`));
    if (L.last?.answer) {
      const rep = ctx.el('button', 'btn small', '🚩 Report this phrase');
      rep.title = 'Unclear, misspelt or could be read two ways? Tell us.';
      rep.onclick = () => {
        rep.disabled = true;
        (window.api ? window.api : api)('/api/feedback', { kind: 'bug', text: `Lucky Letters: the phrase “${L.last.answer}” (${L.last.category}) is ambiguous or wrong.`, name: S.me?.name || '', context: { game: 'lucky', phrase: L.last.answer, category: L.last.category } })
          .then(() => ctx.toast('🚩 Thanks: reported.')).catch((e) => { rep.disabled = false; ctx.toast(e?.message || String(e)); });
      };
      box.append(rep);
    }
    if (S.phase !== 'playing' && L.deciding) {
      const d = L.deciding, was = d.label ?? textOf(L.wedges[d.wedge]);   // as the wedge read then: the stakes change
      const b = ctx.el('button', 'btn small', `🎬 Replay the deciding spin`);
      b.title = `${d.name}: ${was}${d.letter ? `, ${d.n} × ${d.letter}` : ''} = +${num(d.gain)}`;
      b.onclick = () => {
        const now = performance.now(), from = currentAngle(now);
        anim = { from, to: targetAngle({ id: d.id, wedge: d.wedge, turns: d.turns }, from), start: now, dur: 4000 }; dirty = true;
        flipTimers.push(setTimeout(() => Kit.callout(`🎬 ${d.name}: ${was}${d.letter ? ` · ${d.n}×${d.letter}` : ''} → +${num(d.gain)}`, 'gold', { ms: 2600 }), 4000));
      };
      box.append(ctx.el('p', 'hint left', `🎬 The deciding spin: ${d.name} landed ${was} for +${num(d.gain)}.`), b);
    }
  }
  // #2161.6 the wheel guide and a practice spin, #2161.19 themes
  let guideKey = '';
  function guide(L) {
    const key = L.wedges.map((w) => `${w.value}:${w.label}`).join(',') + theme + JSON.stringify(lkStats());
    if (key === guideKey) return; guideKey = key;
    const box = $('lkGuide'); box.innerHTML = '';
    const seen = new Set();
    L.wedges.forEach((w, i) => {
      const k = typeof w.value === 'number' ? 'number' : w.value; if (seen.has(k)) return; seen.add(k);
      const row = ctx.el('div', 'lk-grow'), sw = ctx.el('i'); sw.style.background = colorOf(w, i);
      row.append(sw, ctx.el('b', '', k === 'number' ? '💰 Cash' : w.label), ctx.el('small', '', GUIDE[k] || ''));
      box.append(row);
    });
    const th = $('lkThemes'); th.innerHTML = ''; th.append(ctx.el('b', '', 'Wheel theme: '));
    for (const [k, t] of Object.entries(THEMES)) {
      const ok = themeOK(k), b = ctx.el('button', 'btn small' + (k === theme ? ' on' : ''), ok ? t.name : `🔒 ${t.name}`);
      b.disabled = !ok; b.title = ok ? '' : `Unlock: ${t.need[1]} ${t.need[0]}`;
      b.onclick = () => { theme = k; COLORS = t.colors; try { localStorage.setItem('lk.theme', k); } catch {} rebuildWheel(); guideKey = ''; guide(S.lucky); };
      th.append(b);
    }
  }
  function rebuildWheel() { if (gfx) gfx.setLook(THEMES[theme]); else drawSvg(); dirty = true; }
  function practiceSpin() {
    const L = S?.lucky; if (!L || anim) return;
    const idx = Math.floor(Math.random() * L.wedges.length), w = L.wedges[idx], now = performance.now(), from = currentAngle(now);
    anim = { from, to: targetAngle({ id: Math.floor(Math.random() * 1e6), wedge: idx, turns: 3 }, from), start: now, dur: 3000 };
    $('lkPracticeOut').textContent = '…';
    flipTimers.push(setTimeout(() => { if ($('lkPracticeOut')) $('lkPracticeOut').textContent = `Practice: ${typeof w.value === 'number' ? `💰 ${num(w.value)}` : w.label}. ${GUIDE[typeof w.value === 'number' ? 'number' : w.value] || ''}`; }, 3000));
  }
  // #2161.17 the daily puzzle (the same one for everybody today; the result you share gives nothing away)
  let dailyKey = '';
  function daily(L) {
    const D = L.daily; if (!D) return;
    const key = JSON.stringify(D); if (key === dailyKey) return; dailyKey = key;
    const box = $('lkDailyBox'); box.innerHTML = '';
    box.append(ctx.el('small', '', `${D.day} · ${D.category} · RSTLNE shown · 3 tries`));
    const b = ctx.el('div', 'lk-board lk-mini');
    for (const word of (D.answer || D.mask).split(' ')) { const wEl = ctx.el('div', 'lk-word'); for (const ch of word) wEl.append(ctx.el('span', 'lk-tile' + (ch !== '_' ? ' on' : ''), ch === '_' ? '' : ch)); b.append(wEl); }
    box.append(b);
    if (D.answer) {
      const share = `🔡 Lucky Letters daily ${D.day}: ${D.ok ? `✅ in ${D.tries} ${D.tries === 1 ? 'try' : 'tries'}` : '❌ not today'} ${'🟨'.repeat(D.tries - (D.ok ? 1 : 0))}${D.ok ? '🟩' : ''}`;
      const c = ctx.el('button', 'btn small', '📋 Copy result (no spoilers)');
      c.onclick = () => navigator.clipboard?.writeText(share).then(() => ctx.toast('Copied!'), () => ctx.toast(share));
      box.append(ctx.el('p', '', share), c);
      return;
    }
    const f = ctx.el('form', 'row'), inp = ctx.el('input'); inp.placeholder = `Your guess (${3 - D.tries} left)`; inp.autocomplete = 'off';
    f.append(inp, ctx.el('button', '', 'Guess'));
    f.onsubmit = (e) => { e.preventDefault(); if (!inp.value.trim()) return; ctx.act('daily', { guess: inp.value }).catch((err) => ctx.toast(err?.message || String(err))); };
    box.append(f);
  }
  // counts for the theme unlocks
  function stats(L) {
    if (S.phase === 'playing' && L.stage !== 'solved') return;
    const me = S.me?.name, k = `${L.gameNo}:${L.round}:${S.phase}`;
    if (!me || k === seenStats) return;
    seenStats = k;
    const st = lkStats();
    if (L.last?.by === me && L.stage === 'solved') st.solves = (st.solves || 0) + 1;
    if (S.phase !== 'playing' && S.winner === S.me?.id) st.wins = (st.wins || 0) + 1;
    try { localStorage.setItem('lk.stats', JSON.stringify(st)); } catch {}
  }

  // 📚 the puzzle archive: solved phrases only (the server leaves out the one on the board), newest first
  let arcKey = '';
  function archive(L) {
    const box = $('lkArchive'), list = L.archive || [];
    box.hidden = !list.length;
    const key = `${list.length}:${list[list.length - 1]?.answer ?? ''}:${S.phase}`;
    if (key === arcKey) return;
    if (arcKey === '' || S.phase !== 'playing') box.open = S.phase !== 'playing';  // open itself at the end
    arcKey = key;
    box.querySelector('summary').textContent = `📚 Puzzle archive (${list.length})`;
    const out = $('lkArcList'); out.innerHTML = '';
    const groups = [['This game', list.filter((e) => e.game === L.gameNo)], ['Earlier games', list.filter((e) => e.game !== L.gameNo)]];
    for (const [title, items] of groups) {
      if (!items.length) continue;
      if (groups[1][1].length) out.append(ctx.el('div', 'lk-arc-h', title));
      for (const e of [...items].reverse()) {
        const row = ctx.el('div', 'lk-arc');
        row.append(ctx.el('small', '', `${e.game === L.gameNo ? `Puzzle ${e.round}/${e.rounds} · ` : ''}${e.category}`), ctx.el('b', '', e.answer));
        const who = ctx.el('span', 'lk-arc-by', `${e.by} +${num(e.won)}${e.mind ? ' 🔮' : ''}`);
        if (e.color) who.style.color = e.color;
        row.append(who);
        out.append(row);
      }
    }
  }

  const turnText = (s) => s.phase !== 'playing' ? null
    : ({ wheel: '🎡 Spinning…', solved: '🎉 Solved!', vote: '🗳 Vote!', speed: '⚡ Speed round', buzz: '🔔 Anyone can solve!', wager: '🏁 Final wager', final: '🏁 Final puzzle' })[s.lucky.stage] ?? null;
  const ownTimer = (s) => s.lucky.stage === 'solved';  // the reveal pause isn't anyone's turn clock
  return { mount, render, unmount, turnText, ownTimer, ownSounds: true, _test: { gfx: () => gfx, flips: () => flipTimers.length, angle: () => currentAngle(performance.now()), solving: () => sv } };
})();
