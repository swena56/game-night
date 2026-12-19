// ---------- sound (tiny WebAudio blips, no files)
let audio, bus;
// every sound goes through one output: the volume setting, a gentle low-pass that takes the shrill
// edge off, and a soft compressor so stacked sounds don't spike (#57)
function out() {
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  if (!bus) {
    const lp = audio.createBiquadFilter(), comp = audio.createDynamicsCompressor();
    lp.type = 'lowpass'; lp.frequency.value = 6000; lp.Q.value = 0.5;
    comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.15;
    bus = audio.createGain();
    bus.connect(lp).connect(comp).connect(audio.destination);
  }
  bus.gain.value = Math.max(0, Math.min(100, prefs.volume ?? 70)) / 100;
  return bus;
}
// each lobby group has its own "your turn" chime, so a glance isn't needed to know which game is calling
const TURN_CHIMES = {
  strategy: [[523, 784], 'sine'], classic: [[660, 880], 'triangle'], cards: [[587, 740, 880], 'triangle'],
  dice: [[440, 554, 659], 'triangle'], words: [[784, 988], 'sine'], party: [[523, 659, 784], 'triangle'], action: [[880, 1175], 'sine'],
};
function blip(kind) {
  if (!prefs.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const chime = kind === 'turn' ? TURN_CHIMES[S && gameInfo()?.category] : null;
    const notes = chime ? chime[0] : { turn: [660, 880], chat: [520], win: [523, 659, 784, 1047], lose: [392, 330], draw: [523, 523] }[kind];
    notes.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.11;
      o.frequency.value = f; o.type = chime ? chime[1] : 'triangle';
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(out()); o.start(t); o.stop(t + 0.2);
    });
  } catch {}
}

// a card slapped onto a pile: a short burst of filtered noise
function slap() {
  if (!prefs.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const len = Math.floor(audio.sampleRate * 0.08), buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.7; g.gain.value = 0.5;
    src.connect(f).connect(g).connect(out()); src.start();
  } catch {}
}

// Move sounds: every game gets a short sound for each move (a new log line), chosen by its lobby group,
// and game modules can ask for one with ctx.sfx(kind). All synthesized, no files.
function tone(f0, f1, dur, type = 'sine', vol = 0.12, at = 0) {
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out()); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, freq, q, vol, at = 0) {
  const len = Math.max(1, Math.floor(audio.sampleRate * dur)), buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  src.connect(f).connect(g).connect(out()); src.start(audio.currentTime + at);
}
const SFX = {
  place: () => { tone(320, 180, 0.09, 'sine', 0.16); noise(0.03, 2400, 1.2, 0.25); },          // a piece set down
  capture: () => { tone(260, 120, 0.14, 'triangle', 0.16); noise(0.05, 1500, 0.8, 0.35, 0.02); },
  card: () => noise(0.07, 1300, 0.8, 0.3),
  dice: () => { for (let i = 0; i < 5; i++) noise(0.025, 2600 + Math.random() * 1600, 2, 0.35, i * 0.045 + Math.random() * 0.02); },
  pop: () => tone(520, 880, 0.09, 'sine', 0.1),
  tick: () => tone(1100, 1100, 0.03, 'triangle', 0.04),
  sglaser: () => tone(960, 520, 0.055, 'triangle', 0.035),
  sgimpact: () => { tone(320, 170, 0.07, 'triangle', 0.055); noise(0.025, 1800, 1.2, 0.1); },
  good: () => [659, 880].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.1, i * 0.09)),
  bad: () => tone(300, 150, 0.25, 'triangle', 0.08),
  // Paint Blast (#6): a bomb set down, a paint blast, a power-up, catching a rival
  drop: () => { tone(200, 120, 0.08, 'sine', 0.14); noise(0.02, 900, 1, 0.2); },
  boom: () => { noise(0.32, 240, 0.6, 0.9); tone(120, 45, 0.28, 'sine', 0.22); noise(0.1, 2600, 0.8, 0.22, 0.02); },
  pickup: () => [880, 1320].forEach((f, i) => tone(f, f, 0.09, 'triangle', 0.09, i * 0.06)),
  sdbull: () => [1047, 1568, 2093].forEach((f, i) => { tone(f, f, 0.14, 'sine', 0.08, i * 0.05); tone(f * 1.5, f * 1.5, 0.08, 'triangle', 0.025, i * 0.05); }),   // Sky Drop dead centre (#1996)
  sdready: () => tone(1320, 1760, 0.07, 'sine', 0.045),   // Sky Drop boost ready again (#1997)
  tag: () => [784, 988, 1319].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.1, i * 0.07)),
  // the shared kit (static/kit.js) and the games' big moments
  deal: () => { noise(0.05, 1800, 0.9, 0.22); noise(0.04, 1000, 0.7, 0.14, 0.03); },              // a card skimming out
  flip: () => { noise(0.03, 2200, 1.2, 0.2); tone(600, 760, 0.05, 'sine', 0.04, 0.01); },         // a card or tile turned over
  // clay chips: short muted clacks with a little body, not pings
  chip: () => [0, 0.06, 0.11].forEach((t) => { noise(0.02, 2000 + Math.random() * 500, 2.5, 0.22, t); tone(900, 700, 0.03, 'triangle', 0.035, t); }),
  settle: () => { tone(180, 120, 0.06, 'sine', 0.14); noise(0.02, 3200, 2, 0.2); },               // dice come to rest
  whoosh: () => noise(0.22, 900, 0.5, 0.35),
  sweep: () => { noise(0.18, 1600, 0.6, 0.35); tone(400, 700, 0.15, 'sine', 0.04); },             // a trick swept up
  thud: () => { tone(110, 50, 0.22, 'sine', 0.3); noise(0.06, 400, 0.8, 0.4); },
  splash: () => { noise(0.3, 700, 0.4, 0.5); tone(500, 200, 0.2, 'sine', 0.05, 0.03); },
  crack: () => { noise(0.08, 2600, 0.6, 0.4); tone(800, 300, 0.1, 'triangle', 0.06); },
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, i > 3 ? 0.3 : 0.14, 'triangle', 0.11, i * 0.1)),
  alarm: () => [0, 0.22, 0.44].forEach((t) => tone(880, 620, 0.2, 'triangle', 0.08, t)),
  tickfast: () => tone(1300, 1300, 0.025, 'triangle', 0.05),
  // 🐑 Sheepdog Scramble (#2481): a bark pitched per dog, a sheep's baa, the dusk bell, a pen that climbs with the rush
  dgwoof: (seat = 0) => { const f = 230 + (seat % 6) * 28; tone(f * 1.5, f, 0.09, 'sawtooth', 0.07); tone(f * 1.2, f * 0.8, 0.12, 'square', 0.05, 0.07); noise(0.05, 900, 1, 0.25); },
  dgbaa: () => { const f = 320 + Math.random() * 60; tone(f, f * 0.94, 0.14, 'triangle', 0.02); },
  dgchime: () => [523, 784, 659].forEach((f, i) => { tone(f, f, 0.9, 'sine', 0.07, i * 0.22); tone(f * 2, f * 2, 0.5, 'sine', 0.02, i * 0.22); }),
  // Sheepdog (#2516, #2481): a soft pastoral beat (bass on the 1, a pluck on the off-beats), a stampede rumble,
  // a whistle, a goat's bleat, a treat crunch, the mega woof
  dgbeat: (n = 0) => { const k = n % 8, scale = [392, 440, 494, 587, 659], f = scale[(n * 3 + (n >> 3)) % 5];
    if (k % 4 === 0) tone(98, 82, 0.18, 'sine', 0.06); if (k % 2 === 1) tone(f, f, 0.12, 'triangle', 0.025); if (k === 6) noise(0.03, 5000, 1, 0.05); },
  dgrumble: () => { noise(0.8, 160, 0.6, 0.25); tone(60, 45, 0.7, 'sine', 0.08); },
  dgwhistle: () => { tone(1500, 2100, 0.18, 'sine', 0.06); tone(2100, 1700, 0.22, 'sine', 0.05, 0.2); },
  dggoat: () => { for (let i = 0; i < 6; i++) tone(520 + (i % 2) * 70, 500 + (i % 2) * 90, 0.05, 'sawtooth', 0.03, i * 0.045); },
  dgtreat: () => { noise(0.06, 2500, 1, 0.2); tone(660, 990, 0.12, 'triangle', 0.06, 0.05); },
  dgmega: () => { tone(180, 90, 0.35, 'sawtooth', 0.09); noise(0.25, 600, 0.8, 0.3); },
  dgpen: (n = 1) => { const f = 520 * 2 ** (Math.min(n - 1, 8) / 12 * 2); tone(f, f * 1.6, 0.09, 'sine', 0.1); },
  // a rising note for combos and streaks: sfx('rise', n) climbs a step with each n
  rise: (n = 0) => { const f = 440 * 2 ** (Math.min(n, 12) / 12 * 1.5); tone(f, f * 1.5, 0.12, 'triangle', 0.1); },
  lock: () => { tone(1000, 1000, 0.03, 'triangle', 0.06); tone(520, 520, 0.05, 'triangle', 0.06, 0.03); },
  wrong: () => { tone(220, 160, 0.18, 'triangle', 0.08); tone(208, 150, 0.18, 'triangle', 0.07, 0.02); },
  // air hockey: a hard plastic puck clack (louder for a harder hit), a dull rail knock, a crowd swell and a groan
  bbpad: (k = 0) => { noise(0.025, 3200 + 2200 * k, 2.2, 0.26); tone(1200 + 1100 * k, 800 + 900 * k, 0.04, 'square', 0.028); },   // #795: climbs with chain and speed
  bbwarn: () => { tone(880, 880, 0.07, 'triangle', 0.07); tone(660, 660, 0.09, 'triangle', 0.07, 0.11); },   // #795: a power-up about to end
  puck: (hard = 0) => { noise(0.025, 3400, 2.2, 0.28 + hard * 0.2); tone(1500, 900, 0.03, 'square', 0.025 + hard * 0.02); },
  // pinball: a pop bumper's bright electric boing (pitch by bumper), a slingshot's rubber thwack
  pbumper: (n = 0) => { const f = (640 + (n % 100 % 3) * 150) * 2 ** (Math.max(0, Math.min(8, Math.floor(n / 100)) - 1) / 12); tone(f * 1.8, f, 0.11, 'square', 0.04); tone(f * 2.7, f * 1.5, 0.07, 'triangle', 0.05, 0.01); noise(0.02, 3000, 1.5, 0.15); },
  psling: () => { noise(0.04, 1200, 1.2, 0.35); tone(300, 140, 0.07, 'sawtooth', 0.05); },
  // pinball: a spinner's ratchet flick, a ramp's rising whoosh, a jackpot's bell run, a kickback's solenoid punch
  pspin: () => { tone(1700, 1300, 0.03, 'triangle', 0.05); noise(0.012, 4200, 2, 0.12); },
  pramp: () => { noise(0.35, 700, 0.6, 0.3); tone(300, 900, 0.3, 'sine', 0.07); tone(900, 1350, 0.12, 'triangle', 0.06, 0.28); },
  pjackpot: () => { [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => { tone(f, f, 0.2, 'triangle', 0.09, i * 0.07); tone(f * 2, f * 2, 0.12, 'sine', 0.03, i * 0.07); }); noise(0.5, 2200, 0.4, 0.14); },
  // pinball: the replay knocker (a deep thump) with a bell flourish, and the drop-target bank's rising reset chime
  pknock: () => { tone(90, 50, 0.12, 'square', 0.14); noise(0.04, 400, 1, 0.5); [1047, 1319, 1568].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.07, 0.1 + i * 0.06)); },
  pbank: () => [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.08, 'triangle', 0.06, i * 0.05)),
  pkick: () => { tone(160, 60, 0.12, 'square', 0.08); noise(0.05, 700, 1, 0.4); },
  pflip: () => { tone(190, 90, 0.05, 'square', 0.07); noise(0.025, 1500, 1.2, 0.3); },
  pflipup: () => { tone(130, 90, 0.03, 'triangle', 0.04); noise(0.015, 1000, 1, 0.12); },
  plaunch: () => { tone(120, 380, 0.14, 'sawtooth', 0.05); noise(0.08, 1800, 0.8, 0.3); tone(380, 200, 0.1, 'sine', 0.05, 0.1); },
  pspring: (t = 0) => { const f = 190 + t * 240; tone(f, f * 1.12, 0.028, 'triangle', 0.032); noise(0.014, 1600 + t * 1400, 2, 0.07); },
  pband: () => { tone(1047, 1319, 0.06, 'sine', 0.055); },
  psave: () => [523, 784, 1047].forEach((f, i) => tone(f, f * 1.02, 0.14, 'sine', 0.08, i * 0.07)),
  pskill: () => { [880, 1175, 1568, 2093].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.07, i * 0.05)); noise(0.2, 5000, 0.8, 0.1, 0.1); },
  // pinball lane rollovers climb the scale left to right; target bank hits are a dull woody knock; countdown tick
  plane: (n = 0) => { const f = 740 * 2 ** ([0, 4, 7][n % 3] / 12); tone(f, f, 0.12, 'sine', 0.08); tone(f * 2, f * 2, 0.08, 'triangle', 0.025, 0.01); },
  ptarget: (n = 0) => { tone(260 + n * 40, 150 + n * 20, 0.07, 'triangle', 0.09); noise(0.03, 1400, 1.5, 0.3); },
  ptick: () => { tone(1500, 1500, 0.03, 'square', 0.04); },
  // #1682: sfx('rail', v) scales with the knock (v 0..1; a bare call is the full knock, as before)
  rail: (v = 1) => { const k = Math.max(0.2, Math.min(1, v)); noise(0.04, 900, 1.4, 0.22 * k); tone(240, 180, 0.05, 'sine', 0.06 * k); },
  // Hidden Banner (#737): a spyglass shimmer, a scout's dash, the assassin's dragonslay, a banner taken
  hbspy: () => { tone(1200, 1800, 0.18, 'sine', 0.05); tone(1800, 2400, 0.12, 'sine', 0.03, 0.1); },
  hbdash: () => { noise(0.18, 2200, 0.7, 0.3); tone(500, 900, 0.14, 'triangle', 0.04); },
  hbslay: () => { noise(0.08, 3800, 1.4, 0.4); tone(1400, 300, 0.22, 'sawtooth', 0.05, 0.02); [392, 311].forEach((f, i) => tone(f, f, 0.25, 'triangle', 0.07, 0.18 + i * 0.12)); },
  hbclash: () => { noise(0.06, 4200, 1.6, 0.35); [1760, 2350].forEach((f, i) => tone(f, f * 0.97, 0.3, 'square', 0.025, i * 0.012)); tone(220, 110, 0.12, 'triangle', 0.06); },   // #2207: swords meet
  hbbanner: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.1, i * 0.09)); noise(0.4, 1800, 0.4, 0.15, 0.3); },
  cheer: () => { noise(0.9, 1400, 0.35, 0.18); [659, 784, 988].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.08, 0.12 + i * 0.09)); },
  groan: () => { tone(330, 196, 0.5, 'triangle', 0.07); tone(262, 165, 0.5, 'triangle', 0.05, 0.04); },
  react: (e) => {
    const map = {
      '😂': () => [660, 880, 740, 988].forEach((f, i) => tone(f, f * 1.06, 0.07, 'triangle', 0.07, i * 0.05)),
      '😱': () => { tone(440, 880, 0.18, 'sine', 0.09); tone(880, 620, 0.14, 'sine', 0.06, 0.16); },
      '🤔': () => tone(360, 460, 0.16, 'sine', 0.07),
      '😏': () => { tone(520, 660, 0.09, 'triangle', 0.06); tone(660, 780, 0.09, 'triangle', 0.06, 0.09); },
      '🔥': () => { noise(0.18, 1200, 0.6, 0.28); tone(300, 640, 0.16, 'sawtooth', 0.04); },
      '👀': () => { tone(700, 1050, 0.06, 'sine', 0.07); tone(700, 1050, 0.06, 'sine', 0.07, 0.08); },
      '🙈': () => tone(480, 240, 0.14, 'triangle', 0.08),
      '🎉': () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.11, 'triangle', 0.08, i * 0.05)),
    };
    if (map[e]) return map[e]();
    tone(560, 840, 0.1, 'triangle', 0.07);
  },
};
const CATEGORY_SFX = { strategy: 'place', classic: 'place', cards: 'card', dice: 'dice', words: 'pop', party: 'pop' };
function sfx(kind, arg) {
  if (!prefs.sound || !prefs.moves || !SFX[kind] || document.hidden) return;
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); SFX[kind](arg); } catch {}
}
