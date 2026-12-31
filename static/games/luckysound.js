// The sound of Lucky Letters: a small studio band, the effects and an audience. All of it is made on the spot with Snd
// (static/sfx.js): no files, and nothing plays with sound off or the tab hidden. Three volumes, kept on this device.
//   LuckySound.mood(name)          what the band plays: theme play think spin solve fast final win (it changes on the beat)
//   LuckySound.cue(name, data)     one effect; the big ones push the band down for a moment
//   LuckySound.peg(speed, tense)   a peg passing the flapper
//   LuckySound.crowd(kind, n)      clap cheer aww ooh
const LuckySound = (() => {
  const mix = { music: 0.5, fx: 0.9, crowd: 0.7 };
  try { const m = JSON.parse(localStorage.getItem('lk.mix') || '{}'); for (const k in mix) if (Number.isFinite(m[k])) mix[k] = Math.max(0, Math.min(1, m[k])); } catch {}
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);   // from a midi note

  // ---------- the band: sixteen steps to a bar, chords as midi notes, one small arrangement for each mood
  const SONGS = {
    // I vi ii V with a bounce: the tune everybody hums on the way home
    theme: { bpm: 126, chords: [[48, 64, 67, 72], [45, 64, 69, 72], [50, 65, 69, 74], [43, 65, 71, 74]], bass: 'x..x..x.x..x..x.', stab: '....x..x....x..x', hat: 'x.x.x.x.x.x.x.x.', kick: 'x.......x.......', snap: '....x.......x...', vol: 1,
      lead: ['76...79.84..83.79', '81..79.76..72....', '77..81.86..84.81', '83..79.77..74.71.'] },
    play: { bpm: 108, chords: [[48, 64, 67, 71], [45, 60, 67, 72], [50, 65, 69, 72], [43, 65, 69, 74]], bass: 'x.....x...x.....', stab: '......x.........', hat: '..x...x...x...x.', kick: 'x.......x.......', snap: '....x.......x...', vol: 0.5, lead: ['', '', '....79..76......', ''] },
    think: { bpm: 108, chords: [[45, 57, 60, 64], [45, 57, 60, 65], [43, 55, 59, 62], [40, 56, 59, 64]], bass: 'x...x...x...x...', stab: '', hat: '', tick: 'x...x...x...x...', pluck: 'x.x.x.x.x.x.x.x.', vol: 0.5 },
    spin: { bpm: 138, chords: [[45, 57, 60, 64], [48, 60, 64, 67], [50, 62, 65, 69], [52, 64, 68, 71]], bass: 'x.x.x.x.x.x.x.x.', stab: '', hat: 'x.x.x.x.x.x.x.x.', kick: 'x...x...x...x...', pluck: 'xxxxxxxxxxxxxxxx', vol: 0.6 },
    solve: { bpm: 84, chords: [[38, 50, 53, 57], [38, 50, 53, 58]], bass: 'x..x....x..x....', stab: '', hat: '', pad: 1, vol: 0.75 },
    fast: { bpm: 132, chords: [[48, 60, 64, 67], [46, 58, 62, 65], [41, 57, 60, 65], [43, 59, 62, 67]], bass: 'x..x..x.x..x..x.', stab: 'x.....x...x.....', hat: 'x.xxx.xxx.xxx.xx', kick: 'x...x...x...x...', snap: '....x.......x...', vol: 0.5 },
    final: { bpm: 96, chords: [[45, 57, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [40, 56, 59, 64]], bass: 'x.......x.......', stab: '', hat: '', tick: 'x...x...x...x...', pluck: 'x..x..x.x..x..x.', pad: 1, vol: 0.65 },
    win: { bpm: 126, chords: [[48, 64, 67, 72], [53, 65, 69, 72], [55, 67, 71, 74], [48, 64, 67, 76]], bass: 'x..x..x.x..x..x.', stab: 'x..x..x.x..x..x.', hat: 'x.x.x.x.x.x.x.x.', kick: 'x...x...x...x...', snap: '....x.......x...', vol: 0.8, lead: ['84..84..88..91..', '89..88..86..84..', '86..86..89..93..', '91......96......'] },
  };
  let song = null, want = null, step = 0, next = 0, timer = 0, bus = null, duckTill = 0, paused = false;
  const notes = (text) => (text.match(/\d\d|\./g) || []);
  function level(K, t) {
    if (!bus || bus.context !== K.ctx) { bus = K.at({ room: 'hall', send: 0.22, vol: 0 }); bus.gain.value = 0; }
    const v = paused ? 0 : 0.46 * mix.music * (SONGS[song]?.vol ?? 0.5) * (t < duckTill ? 0.22 : 1);
    bus.gain.setTargetAtTime(v, t, t < duckTill ? 0.05 : 0.25);
  }
  function bar(K, t, s16, i, beat) {
    const s = SONGS[song], n = Math.floor(i / 16), at = i % 16, ch = s.chords[n % s.chords.length], hit = (p) => p && p[at] === 'x';
    if (hit(s.kick)) K.sweep(bus, t, { f0: 118, f1: 46, dur: 0.13, vol: 0.5, attack: 0.002 });
    if (hit(s.hat)) K.burst(bus, t, { type: 'highpass', f: 7200, q: 0.5, vol: at % 4 === 2 ? 0.09 : 0.045, tau: 0.014 });
    if (hit(s.snap)) { K.burst(bus, t, { f: 1900, q: 0.9, vol: 0.26, tau: 0.03 }); K.burst(bus, t + 0.011, { f: 2300, q: 1.2, vol: 0.14, tau: 0.02 }); }
    if (hit(s.tick)) K.mode(bus, t, at % 8 ? 1320 : 1760, 0.1, 0.02, { detune: 0 });
    if (hit(s.bass)) { const f = hz(ch[0] + (at % 8 === 6 ? 7 : at === 14 ? 12 : 0)); K.mode(bus, t, f, 0.4, s.pad ? 0.16 : 0.1, { type: 'triangle', detune: 0 }); K.mode(bus, t, f * 2, 0.08, 0.05, { type: 'sawtooth', detune: 0 }); }
    if (hit(s.stab)) for (const m of ch.slice(1)) K.mode(bus, t, hz(m), 0.075, 0.075, { type: 'sawtooth', detune: 0.004 });
    if (hit(s.pluck)) { const m = ch[1 + ((at >> (s.bpm > 130 ? 0 : 1)) % (ch.length - 1))] + (at >= 8 ? 12 : 0); K.mode(bus, t, hz(m), 0.11, 0.055, { type: 'triangle', detune: 0.002 }); }
    if (s.pad && at === 0) for (const m of ch.slice(1)) K.sweep(bus, t, { f0: hz(m), f1: hz(m), dur: s16 * 16, vol: 0.05, type: 'sawtooth', attack: s16 * 5 });
    const line = s.lead && notes(s.lead[n % s.lead.length]), m = line && line[at];
    if (m && m !== '.' && !(beat > 64 && n % 8 < 4)) { K.mode(bus, t, hz(+m), 0.2, 0.14, { detune: 0.002 }); K.mode(bus, t, hz(+m) * 2, 0.05, 0.06, { detune: 0.002 }); K.mode(bus, t, hz(+m) * 4, 0.03, 0.02, { detune: 0 }); }
  }
  function pump() {
    if (!(mix.music > 0) || (!song && !want)) return;
    Snd.play((t, K) => {
      if (paused) { if (next) level(K, t); next = 0; return; }   // fades out, and starts afresh afterwards
      if (next < t - 0.4 || next > t + 3) { next = t + 0.06; step = 0; }
      while (next < t + 0.32) {
        if (want !== song && step % 4 === 0) { song = want; step = 0; }   // the band turns the page on a beat
        if (!song) return;
        const s16 = 60 / SONGS[song].bpm / 4; level(K, next);
        bar(K, next + (step % 2 ? s16 * 0.1 : 0), s16, step, step / 4); step++; next += s16;
      }
    });
  }
  function mood(name, { quiet = false } = {}) {
    paused = quiet; want = SONGS[name] ? name : null; if (holdTheme > performance.now() && want === 'fast') want = 'theme';
    if (!timer) timer = setInterval(pump, 120);
  }
  let holdTheme = 0;
  const duck = (s) => Snd.play((t) => { duckTill = Math.max(duckTill, t + s); });

  // ---------- the effects
  const to = (K, vol = 1, o = {}) => K.at({ room: 'hall', send: 0.3, ...o, vol: vol * mix.fx });
  const chord = (K, d, t, list, { gap = 0, vol = 0.12, tau = 0.16, type = 'triangle' } = {}) => list.forEach((m, i) => { K.mode(d, t + i * gap, hz(m), vol, tau, { type, detune: 0.003 }); K.mode(d, t + i * gap, hz(m) * 2, vol * 0.3, tau * 0.5, { detune: 0.003 }); });
  const brass = (K, d, t, list, dur, vol = 0.07) => { for (const m of list) for (const k of [0.997, 1.004]) K.sweep(d, t, { f0: hz(m) * k, f1: hz(m) * k, dur, vol, type: 'sawtooth', attack: 0.02 }); };
  const CUES = {
    peg: (K, t, o) => { const d = to(K, o.vol, { room: 'room', send: 0.2 }); K.burst(d, t, { f: 2700, q: 1.6, vol: 1.7, tau: 0.008 }); K.mode(d, t, 830 * (o.tense ? 0.86 : 1), 0.55, 0.014, { type: 'triangle' }); },
    spin: (K, t) => { const d = to(K); K.burst(d, t, { f: 420, f1: 1900, q: 0.8, vol: 0.28, dur: 0.42, tau: 0.09, attack: 0.09 }); K.sweep(d, t, { f0: 160, f1: 420, dur: 0.36, vol: 0.07, type: 'triangle' }); },
    suspense: (K, t) => { const d = to(K, 0.9); for (let i = 0; i < 13; i++) K.mode(d, t + i * 0.055, 82 + i * 1.6, 0.1 + i * 0.017, 0.05, { type: 'triangle' }); },
    land: (K, t) => { const d = to(K); K.burst(d, t, { f: 1500, q: 1, vol: 0.32, tau: 0.018 }); K.mode(d, t, 196, 0.3, 0.06, { type: 'triangle' }); chord(K, d, t + 0.05, [79, 86], { gap: 0.07, vol: 0.1 }); },
    special: (K, t) => { const d = to(K); chord(K, d, t, [72, 76, 79, 84, 88], { gap: 0.055, vol: 0.12 }); K.burst(d, t, { type: 'highpass', f: 6500, vol: 0.09, tau: 0.12 }); },
    skip: (K, t) => { const d = to(K); K.mode(d, t, 130, 0.45, 0.08, { type: 'triangle' }); K.burst(d, t, { f: 300, vol: 0.4, tau: 0.03 }); K.sweep(d, t + 0.1, { f0: 330, f1: 230, dur: 0.28, vol: 0.1, type: 'triangle' }); },
    bust: (K, t) => { const d = to(K, 1.05); K.sweep(d, t, { f0: 980, f1: 92, dur: 0.95, vol: 0.18, type: 'triangle', attack: 0.02 }); K.sweep(d, t, { f0: 990, f1: 96, dur: 0.95, vol: 0.08, type: 'sawtooth', attack: 0.02 }); K.sweep(d, t + 0.9, { f0: 95, f1: 34, dur: 0.6, vol: 0.46, attack: 0.004 }); K.burst(d, t + 0.9, { type: 'lowpass', f: 460, vol: 0.5, tau: 0.14 }); },
    jackpot: (K, t) => { const d = to(K); for (let r = 0; r < 3; r++) chord(K, d, t + r * 0.3, [72, 76, 79, 84], { gap: 0.05, vol: 0.11 }); brass(K, d, t + 0.9, [60, 67, 72, 76], 1.0, 0.055); for (let i = 0; i < 12; i++) K.mode(d, t + 0.2 + i * 0.1, 1900 + 180 * (i % 4), 0.05, 0.05); },
    found: (K, t, o) => { const scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96], m = scale[Math.min(scale.length - 1, o.i ?? 0)], d = to(K, 1, { pan: ((o.i ?? 0) / Math.max(1, (o.n ?? 1) - 1) - 0.5) * 0.7 }); K.mode(d, t, hz(m), 0.2, 0.16, { detune: 0.002 }); K.mode(d, t, hz(m) * 2.76, 0.05, 0.05); K.burst(d, t + 0.4, { f: 2100, vol: 0.12, tau: 0.01 }); },
    type: (K, t) => K.burst(to(K, 1, { room: 'room' }), t, { f: 1700, q: 2, vol: 0.55, tau: 0.009 }),
    press: (K, t) => { const d = to(K, 1, { room: 'room' }); K.mode(d, t, 240, 0.35, 0.03, { type: 'triangle' }); K.burst(d, t, { f: 900, vol: 0.4, tau: 0.014 }); },
    no: (K, t) => { const d = to(K, 0.8, { room: 'room' }); for (const k of [0, 0.12]) K.mode(d, t + k, 175, 0.24, 0.045, { type: 'triangle' }); },
    second: (K, t, o) => K.mode(to(K, 0.8), t, o.n <= 2 ? 1480 : 1110, 0.18, 0.03, { detune: 0 }),
    yours: (K, t) => chord(K, to(K), t, [76, 83], { gap: 0.11, vol: 0.15 }),
    buzz: (K, t) => { const d = to(K); for (const f of [148, 151, 297]) K.sweep(d, t, { f0: f, f1: f, dur: 0.42, vol: 0.13, type: 'square', attack: 0.004 }); K.burst(d, t, { f: 1300, vol: 0.3, tau: 0.02 }); },
    open: (K, t) => { const d = to(K); for (let i = 0; i < 5; i++) { K.mode(d, t + i * 0.085, 1568, 0.16, 0.12, { detune: 0 }); K.mode(d, t + i * 0.085, 1568 * 2.7, 0.05, 0.05); } },
    miss: (K, t) => { const d = to(K, 0.9); K.sweep(d, t, { f0: 262, f1: 247, dur: 0.2, vol: 0.26, type: 'triangle' }); K.sweep(d, t + 0.19, { f0: 208, f1: 180, dur: 0.36, vol: 0.3, type: 'triangle' }); },
    wrong: (K, t) => { const d = to(K); for (const [k, f] of [[0, 196], [0.2, 185], [0.4, 165]]) brass(K, d, t + k, [12 * Math.log2(f / 440) + 69], k === 0.4 ? 0.5 : 0.18, 0.13); },
    nobody: (K, t) => { const d = to(K); [67, 66, 65, 64].forEach((m, i) => brass(K, d, t + i * 0.24, [m - 12], i === 3 ? 0.8 : 0.22, 0.125)); },
    ticket: (K, t) => chord(K, to(K), t, [79, 83, 86, 91], { gap: 0.06, vol: 0.12 }),
    coin: (K, t) => { const d = to(K); K.mode(d, t, 1318, 0.16, 0.05, { detune: 0 }); K.mode(d, t + 0.07, 1976, 0.18, 0.16, { detune: 0 }); },
    buy: (K, t) => { const d = to(K, 1, { room: 'room' }); K.burst(d, t, { f: 3400, q: 1.4, vol: 0.3, tau: 0.02 }); K.burst(d, t + 0.09, { f: 1200, vol: 0.3, tau: 0.03 }); K.mode(d, t + 0.14, 2093, 0.16, 0.14, { detune: 0 }); K.mode(d, t + 0.14, 2637, 0.1, 0.12, { detune: 0 }); },
    hot: (K, t) => { const d = to(K); chord(K, d, t, [72, 75, 79, 82, 84], { gap: 0.045, vol: 0.12, type: 'sawtooth', tau: 0.09 }); K.burst(d, t, { f: 500, f1: 3000, vol: 0.16, dur: 0.4, tau: 0.09, attack: 0.1 }); },
    attempt: (K, t) => { const d = to(K); K.sweep(d, t, { f0: 70, f1: 55, dur: 1.3, vol: 0.19, attack: 0.02 }); brass(K, d, t, [50, 57, 61], 1.1, 0.035); },
    lock: (K, t) => { const d = to(K, 0.9, { room: 'room' }); K.burst(d, t, { f: 2600, q: 2, vol: 0.4, tau: 0.01 }); K.burst(d, t + 0.09, { f: 1100, q: 2, vol: 0.5, tau: 0.02 }); K.mode(d, t + 0.09, 380, 0.15, 0.04); },
    card: (K, t) => { const d = to(K); K.burst(d, t, { f: 700, f1: 2600, vol: 0.18, dur: 0.24, tau: 0.05, attack: 0.05 }); chord(K, d, t + 0.18, [67, 72, 76], { gap: 0.05, vol: 0.11 }); },
    solve: (K, t) => { const d = to(K, 1.05); [[0, [67, 71, 74]], [0.14, [67, 72, 76]], [0.28, [69, 74, 77]], [0.44, [72, 76, 79, 84]]].forEach(([k, c], i) => brass(K, d, t + k, c, i === 3 ? 1.1 : 0.13, 0.055)); chord(K, d, t + 0.44, [84, 88, 91, 96, 100], { gap: 0.06, vol: 0.09 }); K.sweep(d, t + 0.44, { f0: 130, f1: 48, dur: 0.3, vol: 0.4, attack: 0.003 }); },
    win: (K, t) => { const d = to(K, 1.05); [[0, [60, 67, 72]], [0.2, [60, 67, 72]], [0.3, [60, 67, 72]], [0.42, [65, 72, 77]], [0.72, [67, 74, 79]], [1.02, [72, 76, 79, 84]]].forEach(([k, c], i) => brass(K, d, t + k, c, i === 5 ? 1.6 : 0.2, 0.055)); for (let i = 0; i < 10; i++) K.mode(d, t + 1.02 + i * 0.07, hz([84, 88, 91, 96][i % 4]), 0.07, 0.1); },
    theme: (K, t) => { const d = to(K, 0.9); K.burst(d, t, { type: 'highpass', f: 4200, vol: 0.16, dur: 0.9, tau: 0.25, attack: 0.5 }); brass(K, d, t + 0.62, [60, 64, 67, 72], 0.8, 0.045); },
  };
  const DUCK = { solve: 2, win: 3, jackpot: 1.9, bust: 1.5, nobody: 1.6, wrong: 1.1, attempt: 0.6 }, GAP = { peg: 34, found: 40, type: 30, miss: 250, no: 220 };
  const last = {};
  function cue(name, data = {}) {
    if (name === 'theme') holdTheme = performance.now() + 4200;
    const now = performance.now();
    if (!(mix.fx > 0) || !CUES[name] || now - (last[name] || -1e9) < (GAP[name] ?? 120)) return;   // the same sound never piles up on itself
    last[name] = now; if (DUCK[name]) duck(DUCK[name]);
    Snd.play((t, K) => CUES[name](K, t, data));
  }
  const peg = (speed, tense) => cue('peg', { vol: Math.min(0.85, 0.34 + speed * 0.035), tense });
  const land = (v) => cue(typeof v === 'number' ? 'land' : v === 'bust' ? 'bust' : v === 'skip' ? 'skip' : v === 'jackpot' ? 'jackpot' : 'special');

  // ---------- the audience: a recording made once (two hundred people's hands), and voices on top
  let hands = null;
  function applause(K) {
    if (hands?.ctx === K.ctx) return hands.buf;
    const sr = K.ctx.sampleRate, len = Math.floor(sr * 3), buf = K.ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < 330; i++) {
        const at = Math.floor(Math.random() * (len - 900)), a = 0.05 + Math.random() * 0.16, ring = 0.11 + Math.random() * 0.2, fade = 90 + Math.random() * 190; let p = 0;
        for (let k = 0; k < 900; k++) { p += ring * ((Math.random() * 2 - 1) - p); d[at + k] += p * a * Math.exp(-k / fade) * 5; }
      }
    }
    hands = { ctx: K.ctx, buf }; return buf;
  }
  function voices(K, d, t, { f0, f1, dur, formants, n = 6, vol = 0.05 }) {
    const g = K.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.16); g.gain.setTargetAtTime(0, t + dur * 0.55, dur * 0.2);
    for (const [f, q, v] of formants) { const b = K.ctx.createBiquadFilter(), bg = K.ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; bg.gain.value = v; g.connect(b).connect(bg).connect(d); }
    for (let i = 0; i < n; i++) {
      const o = K.ctx.createOscillator(), k = (i % 2 ? 1 : 1.9) * K.R(0.88, 1.14); o.type = 'sawtooth'; const s = t + K.R(0, 0.14);
      o.frequency.setValueAtTime(f0 * k, s); o.frequency.exponentialRampToValueAtTime(f1 * k, s + dur); o.connect(g); o.start(s); o.stop(t + dur * 1.5);
    }
  }
  function crowd(kind, n = 1) {
    const now = performance.now(), soft = kind === 'clap';
    if (!(mix.crowd > 0) || now - (last.crowd || -1e9) < (soft ? 1500 : 500)) return;
    last.crowd = now;
    Snd.play((t, K) => {
      const d = K.at({ room: 'hall', send: 0.5, vol: mix.crowd * 0.8 });
      if (soft || kind === 'cheer') {
        const s = K.ctx.createBufferSource(), g = K.ctx.createGain(), dur = soft ? 0.9 + 0.25 * Math.min(3, n) : 2.7, v = soft ? 0.5 : 0.62;
        s.buffer = applause(K); s.playbackRate.value = K.R(0.94, 1.06); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setTargetAtTime(0, t + dur * 0.55, dur * 0.18);
        s.connect(g).connect(d); s.start(t, K.R(0, 0.25)); s.stop(t + Math.min(2.7, dur * 1.4));
      }
      if (kind === 'cheer') { voices(K, d, t + 0.05, { f0: 250, f1: 330, dur: 1.4, formants: [[740, 5, 1], [1250, 6, 0.7], [2500, 7, 0.25]], n: 8, vol: 0.13 }); if (n >= 3) K.sweep(d, t + 0.4, { f0: 1900, f1: 2700, dur: 0.35, vol: 0.022, attack: 0.05 }); }
      if (kind === 'aww') voices(K, d, t, { f0: 270, f1: 165, dur: 1.3, formants: [[590, 5, 1], [880, 6, 0.8], [2450, 8, 0.12]], n: 8, vol: 0.17 });
      if (kind === 'ooh') voices(K, d, t, { f0: 200, f1: 300, dur: 1.1, formants: [[320, 5, 1], [820, 7, 0.5]], n: 8, vol: 0.2 });
    });
  }

  return {
    mood, cue, peg, land, crowd, mix, cues: Object.keys(CUES), songs: Object.keys(SONGS), playing: () => song,
    set(k, v) { mix[k] = Math.max(0, Math.min(1, v)); try { localStorage.setItem('lk.mix', JSON.stringify(mix)); } catch {} if (k === 'music' && !(v > 0) && bus) { try { bus.gain.value = 0; } catch {} } },
    stop() { clearInterval(timer); timer = 0; song = want = null; if (bus) { try { bus.gain.setTargetAtTime(0, bus.context.currentTime, 0.08); } catch {} } bus = null; Snd.stopAll(); },
  };
})();
