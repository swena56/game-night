var D = Object.defineProperty;
var P = (h, e, t) => e in h ? D(h, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : h[e] = t;
var g = (h, e, t) => P(h, typeof e != "symbol" ? e + "" : e, t);
<<<<<<<< HEAD:static/games/torchworn-chunk-runtime-BLtvf_RG.js
import { ea as v, eb as E, ec as k } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
import { g as H, c as L, p as x, a as V, s as R, b as S } from "./torchworn-chunk-combatFoley-ohgoc8Ot.js";
import { M as G } from "./torchworn-chunk-combatAnim-DFSre-TC.js";
========
import { ea as v, eb as E, ec as k } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
import { g as H, c as L, p as x, a as V, s as R, b as S } from "./shattered-chunk-combatFoley-ohgoc8Ot.js";
import { M as G } from "./shattered-chunk-combatAnim-DFSre-TC.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-runtime-DROMdqca.js
const z = {
  /** Wet and slow. */
  mire_sovereign: { wave: "sine", root: 92, climb: 370, noise: { type: "lowpass", freq: 420, to: 1100, gain: 0.16 } },
  /** A blade drawn in a quiet room. */
  razor_phantom: { wave: "triangle", root: 196, climb: 988, noise: { type: "highpass", freq: 3200, to: 5200, gain: 0.07 } },
  /** Pistons and pressure. */
  ironclad_colossus: { wave: "square", root: 65, climb: 330, noise: { type: "bandpass", freq: 900, to: 2400, gain: 0.12 } },
  /** Cracked bells. */
  sovereign_auric: { wave: "triangle", root: 131, climb: 622, noise: { type: "bandpass", freq: 2100, to: 1500, gain: 0.05 } },
  /** Two notes that don't agree. */
  vaelor: { wave: "sawtooth", root: 73, climb: 466, noise: { type: "bandpass", freq: 500, to: 1800, gain: 0.09 } }
}, N = { slam: 0.75, swell: 0.7, charge: 0.85, vent: 1, throw: 1.25, aim: 1.3, cast: 1.05, gaze: 0.9, snuff: 1.15, command: 0.95 };
function U(h, e, t = "slam") {
  const s = z[h];
  if (!s) return null;
  const n = N[t], i = (r, c, o, u, m, f = s.wave) => ({ at: r, dur: c, from: o, to: u, gain: m, wave: f }), a = (r, c, o = 1, u = !1) => ({ at: r, dur: c, type: s.noise.type, freq: u ? s.noise.to : s.noise.freq, to: u ? s.noise.freq : s.noise.to, gain: s.noise.gain * o });
  switch (e) {
    case "enter":
      return { notes: [i(0, 1.3, s.root, s.root * 0.94, 0.13), i(0.35, 0.9, s.root * 2.12, s.root * 2, 0.05)], hiss: [a(0, 0.9), a(0.7, 0.6, 0.6, !0)] };
    case "warn":
      return { notes: [i(0, 0.42 / n, s.climb * n * 0.6, s.climb * n, 0.12), i(0.16 / n, 0.36 / n, s.climb * n * 0.9, s.climb * n * 1.5, 0.08)], hiss: [a(0, 0.4 / n)] };
    case "hold":
      return { notes: [i(0, 0.14, s.climb * n, s.climb * n, 0.07), i(0.17, 0.14, s.climb * n, s.climb * n * 1.06, 0.07)], hiss: [] };
    case "land":
      return { notes: [i(0, 0.34, s.root * 2.4, s.root * 0.8, 0.17)], hiss: [a(0, 0.3, 1.2, !0)] };
    case "broken":
      return { notes: [i(0, 0.4, s.climb * n, s.climb * n * 0.4, 0.12), i(0.12, 0.35, s.climb * n * 0.75, s.climb * n * 0.3, 0.08)], hiss: [a(0, 0.25, 0.8, !0)] };
    case "stage":
      return { notes: [i(0, 0.9, s.root, s.root * 1.5, 0.12), i(0.12, 0.8, s.root * 1.5, s.root * 2.24, 0.08)], hiss: [a(0, 0.8, 1.1)] };
    case "snuff":
      return { notes: [], hiss: [{ at: 0, dur: 0.35, type: "bandpass", freq: 2600, to: 500, gain: 0.1 }] };
    case "fall":
      return { notes: [i(0, 1.8, s.root * 2, s.root * 0.5, 0.15), i(0.3, 1.5, s.climb, s.climb * 0.35, 0.06), i(1.9, 1.6, 523, 523, 0.045, "sine"), i(2.15, 1.5, 784, 784, 0.03, "sine")], hiss: [a(0, 1.4, 1, !0)] };
  }
}
const K = { bog_chanter: "croak", bell_ringer: "clang" };
function W(h) {
  const e = K[h];
  return e || (/rat|bat|swarm/.test(h) ? "squeak" : /crab|scorpio|spinner|silt/.test(h) ? "click" : /skeleton|ghoul/.test(h) ? "rattle" : /golem|colossus|automaton|bulwark|ward/.test(h) ? "grind" : /phantom|shade|eye|vaelor|succubus|herald|warden/.test(h) ? "whisper" : /slime|mire/.test(h) ? "gurgle" : "growl");
}
const l = -1, O = {
  /** Drops into deep water: single high plinks, far apart, that come back off the walls. D. */
  sewers: {
    caption: "water drops, echoing",
    scale: [587.33, 698.46, 783.99, 880, 1046.5, 1174.66],
    bars: [
      [3, l, l, l, l, l, 1, l, l, l, l, 0, l, l, l, l],
      [5, l, l, l, l, l, l, 3, l, l, l, l, l, l, l, l],
      [2, l, l, l, l, 4, l, l, l, l, l, 1, l, l, l, l],
      [3, l, l, l, l, l, l, l, l, 0, l, l, l, l, l, l]
    ],
    tempoMs: 310,
    wave: "sine",
    bassHz: 73.42,
    cutoffHz: 3400,
    voice: { gain: 0.1, ring: 1.6, attack: 8e-3, slide: 0.62, echo: { steps: 2, times: 3, keep: 0.45 } }
  },
  /** A chain gang: hammer, chain, and a low tune hummed on the beat. A. */
  prison: {
    caption: "hammer blows and a low work song",
    scale: [110, 130.81, 146.83, 164.81, 196, 220],
    bars: [
      [0, l, 0, l, l, l, 2, l, 3, l, l, l, 2, l, l, l],
      [0, l, 0, l, l, l, 2, l, 1, l, l, l, 0, l, l, l],
      [3, l, 3, l, l, l, 5, l, 4, l, l, l, 3, l, l, l],
      [2, l, 1, l, l, l, 1, l, 0, l, l, l, l, l, l, l]
    ],
    tempoMs: 290,
    wave: "triangle",
    bassHz: 55,
    cutoffHz: 1500,
    voice: { gain: 0.1, ring: 1.9, attack: 0.05, slide: 0.94, partials: [[2, 0.4], [3, 0.22]] },
    beat: { thud: [0, 8], anvil: [4, 12], chain: [6, 14, 15] }
  },
  /** Glass bells, quick and high, one ringing into the next. E, with the bright fourth. */
  caves: {
    caption: "quick glass bells",
    scale: [659.25, 739.99, 830.61, 987.77, 1108.73, 1318.51, 1661.22],
    bars: [
      [0, 2, 3, 5, 3, 2, 4, l, 0, 2, 3, 6, 3, 2, 1, l],
      [0, 2, 3, 5, 3, 2, 4, l, 1, 2, 4, 5, 4, l, l, l],
      [2, 3, 5, 6, 5, 3, 4, l, 2, 3, 5, 6, 4, 3, 2, l],
      [1, 2, 4, l, 3, l, 2, l, 0, l, l, l, l, l, l, l]
    ],
    tempoMs: 175,
    wave: "sine",
    bassHz: 164.81,
    cutoffHz: 7e3,
    voice: { gain: 0.028, ring: 6, attack: 4e-3, partials: [[2.76, 0.32], [5.4, 0.12]] }
  },
  /** The court dances: a waltz, one-two-three, on plucked strings. A minor. Twelve steps are two turns of the floor. */
  metropolis: {
    caption: "a court waltz on plucked strings",
    scale: [440, 493.88, 523.25, 587.33, 659.25, 698.46, 830.61, 880],
    bars: [
      [4, l, 5, 4, 3, 2, 3, l, 4, 3, 2, 1],
      [2, l, 3, 2, 1, 0, 1, l, 6, l, 4, l],
      [7, l, 6, 7, 5, 4, 5, l, 4, 5, 3, 2],
      [3, l, 2, 1, 6, 1, 0, l, l, l, l, l]
    ],
    tempoMs: 205,
    wave: "sawtooth",
    bassHz: 110,
    cutoffHz: 2600,
    voice: { gain: 0.05, ring: 1.7, attack: 4e-3, partials: [[2, 0.35]] },
    chords: {
      style: "strum",
      on: [2, 4, 8, 10],
      gain: 0.02,
      bars: [[220, 261.63, 329.63], [220, 261.63, 329.63], [220, 293.66, 349.23], [207.65, 246.94, 329.63]]
    }
  },
  /** A choir behind a wall: no tune at all, long chords that swell and sink, over a heart. F sharp. */
  halls: {
    caption: "a slow, dark choir over a heartbeat",
    scale: [185, 196, 220, 246.94, 277.18, 293.66],
    bars: [
      [l, l, l, l, l, l, l, l, l, l, l, l, l, l, l, l],
      [l, l, l, l, l, l, l, l, 4, l, l, l, 3, l, l, l],
      [l, l, l, l, l, l, l, l, l, l, l, l, l, l, l, l],
      [l, l, l, l, 5, l, l, l, 4, l, l, l, 2, l, l, l]
    ],
    tempoMs: 320,
    wave: "sawtooth",
    bassHz: 46.25,
    cutoffHz: 780,
    voice: { gain: 0.03, ring: 5, attack: 0.5 },
    beat: { heart: [0, 1, 8, 9] },
    chords: {
      style: "swell",
      gain: 0.043,
      bars: [[92.5, 138.59, 220], [98, 146.83, 246.94], [92.5, 138.59, 185], [87.31, 138.59, 207.65]]
    }
  }
}, X = 50;
function Z(h, e) {
  const t = h.bars[0].length * h.tempoMs / 1e3, s = Math.max(1, Math.round(X / t / 4)) * 4;
  return e % s === s - 1;
}
function Q(h, e, t, s, n, i = 1) {
  const a = e.tempoMs / 1e3, r = e.voice, c = t % e.bars.length, o = e.bars[c][s];
  if (o >= 0) {
    const p = e.scale[o], d = a * r.ring;
    for (let y = 0; y <= (r.echo?.times ?? 0); y++) {
      const T = r.gain * i * (r.echo ? r.echo.keep ** y : 1), b = n + y * (r.echo?.steps ?? 0) * a;
      h.note({ freq: p, wave: e.wave, gain: T, dur: d, at: b, attack: r.attack ?? 0.02, slide: r.slide });
      for (const [A, q] of r.partials ?? []) h.note({ freq: p * A, wave: e.wave, gain: T * q, dur: d / Math.sqrt(A), at: b, attack: r.attack ?? 0.02, slide: r.slide });
    }
  }
  const u = e.beat;
  if (u?.thud?.includes(s) && (h.note({ freq: 48, wave: "sine", gain: 0.17 * i, dur: 0.34, at: n, attack: 4e-3, slide: 2.4 }), h.noise({ type: "lowpass", freq: 240, gain: 0.05 * i, dur: 0.12, at: n })), u?.anvil?.includes(s)) {
    for (const [p, d] of [[1, 1], [2.76, 0.6], [4.07, 0.35]]) h.note({ freq: 988 * p, wave: "triangle", gain: 0.034 * d * i, dur: 0.5 / p + 0.12, at: n, attack: 2e-3 });
    h.noise({ type: "highpass", freq: 3800, gain: 0.03 * i, dur: 0.05, at: n });
  }
  if (u?.chain?.includes(s)) for (const [p, d] of [3100, 4300, 3600].entries()) h.noise({ type: "bandpass", freq: d, q: 6, gain: 0.05 * i, dur: 0.05, at: n + p * 0.055 });
  u?.heart?.includes(s) && h.note({ freq: 41, wave: "sine", gain: (s % 8 === 0 ? 0.17 : 0.11) * i, dur: 0.3, at: n, attack: 8e-3, slide: 1.5 });
  const m = e.chords;
  if (!m) return;
  const f = m.bars[c];
  if (m.style === "strum" && m.on?.includes(s)) for (const [p, d] of f.entries()) h.note({ freq: d, wave: "triangle", gain: m.gain * i, dur: 0.22, at: n + p * 8e-3, attack: 4e-3 });
  if (m.style === "swell" && s === 0) {
    const p = e.bars[0].length * a;
    for (const d of f) for (const y of [0.9965, 1.0035]) h.note({ freq: d * y, wave: e.wave, gain: m.gain / 1.6 * i, dur: p * 1.15, at: n, attack: p * 0.45 });
  }
}
const Y = 28, $ = 0.03, j = 48, J = 1.8;
function ee() {
  const e = new Float32Array(new ArrayBuffer(4096));
  for (let t = 0; t < 1024; t++) {
    const s = t * 2 / 1023 - 1;
    e[t] = Math.tanh(s * 1.15) * 0.95;
  }
  return e;
}
function te(h, e, t = !1) {
  return t || h === "halls" ? "lava" : h === "caves" ? "cavern" : e >= 0.42 || h === "metropolis" ? "large_chamber" : "small_stone";
}
function se(h, e, t, s = !1) {
  if (s || h === "halls") return "lava";
  if (h === "caves") return "cavern";
  const n = (t ?? "").toLowerCase();
  return n.includes("cistern") || h === "sewers" && e >= 0.48 ? "cistern" : n.includes("grand_hall") || n.includes("hall") || h === "metropolis" || e >= 0.58 ? "grand_hall" : n.includes("gaol") || n.includes("corridor") || h === "prison" && e < 0.35 || e < 0.24 ? "gaol_corridor" : "standard_room";
}
class ie {
  constructor(e) {
    g(this, "ctx");
    g(this, "buffers");
    g(this, "masterGain");
    g(this, "masterHpf");
    g(this, "compressor");
    g(this, "limiterShaper");
    g(this, "analyser");
    g(this, "analyserData");
    g(this, "buses");
    g(this, "reverbConvolver", null);
    g(this, "reverbSend");
    g(this, "reverbReturn");
    g(this, "reverbFilter");
    g(this, "biome", "small_stone");
    g(this, "acousticZone", "standard_room");
    g(this, "region", "sewers");
    g(this, "space", 0.3);
    g(this, "wetGain", 0.16);
    g(this, "reverbCutoff", 3400);
    g(this, "duckFactor", 1);
    g(this, "duckUntil", 0);
    g(this, "volumes", {
      muted: !1,
      masterVolume: 1,
      sfxVolume: 0.6,
      musicVolume: 0.25,
      ambienceVolume: 0.3,
      uiVolume: 0.5
    });
    g(this, "voices", []);
    g(this, "sharedRoutes", /* @__PURE__ */ new Map());
    g(this, "strips", []);
    g(this, "nextVoiceId", 1);
    g(this, "pendingCues", /* @__PURE__ */ new Map());
    g(this, "clipCount", 0);
    g(this, "peakDb", -96);
    this.ctx = e, this.buffers = H(e), this.masterGain = e.createGain(), this.masterHpf = e.createBiquadFilter(), this.masterHpf.type = "highpass", this.masterHpf.frequency.value = 28, this.masterHpf.Q.value = 0.707, this.compressor = e.createDynamicsCompressor(), this.compressor.threshold.value = -8, this.compressor.knee.value = 12, this.compressor.ratio.value = 4, this.compressor.attack.value = 3e-3, this.compressor.release.value = 0.14, this.limiterShaper = e.createWaveShaper(), this.limiterShaper.curve = ee(), this.limiterShaper.oversample = "2x", this.analyser = e.createAnalyser(), this.analyser.fftSize = 1024, this.analyserData = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4)), this.masterGain.connect(this.masterHpf).connect(this.compressor).connect(this.limiterShaper).connect(this.analyser).connect(e.destination);
    const t = () => {
      const s = e.createGain();
      return s.connect(this.masterGain), s;
    };
    this.buses = {
      playerCombat: t(),
      enemyCombat: t(),
      magic: t(),
      enemyVoice: t(),
      ambience: t(),
      music: t(),
      ui: t()
    }, this.buses.playerCombat.gain.value = 1, this.buses.enemyCombat.gain.value = 0.85, this.reverbSend = e.createGain(), this.reverbSend.gain.value = 0.18, this.reverbFilter = e.createBiquadFilter(), this.reverbFilter.type = "lowpass", this.reverbFilter.frequency.value = 3400, this.reverbReturn = e.createGain(), this.reverbReturn.gain.value = 0.32, typeof e.createConvolver == "function" ? (this.reverbConvolver = e.createConvolver(), this.reverbConvolver.buffer = this.buffers.irByBiome[this.biome], this.reverbSend.connect(this.reverbFilter).connect(this.reverbConvolver).connect(this.reverbReturn).connect(this.masterGain)) : this.reverbSend.connect(this.reverbFilter).connect(this.reverbReturn).connect(this.masterGain), this.applyVolumes();
  }
  getContext() {
    return this.ctx;
  }
  getBuffers() {
    return this.buffers;
  }
  getBus(e) {
    return this.buses[e];
  }
  setVolumes(e) {
    this.volumes = { ...e }, this.applyVolumes();
  }
  applyVolumes() {
    const e = this.ctx.currentTime, s = this.volumes.muted ? 0 : Math.max(0, Math.min(1, this.volumes.masterVolume)), n = Math.max(0, Math.min(1, this.volumes.sfxVolume)), i = Math.max(0, Math.min(1, this.volumes.musicVolume)), a = Math.max(0, Math.min(1, this.volumes.ambienceVolume)), r = Math.max(0, Math.min(1, this.volumes.uiVolume)), c = this.ctx.currentTime < this.duckUntil ? this.duckFactor : 1;
    this.masterGain.gain.setTargetAtTime(s * J, e, 0.015), this.buses.playerCombat.gain.setTargetAtTime(n, e, 0.015), this.buses.enemyCombat.gain.setTargetAtTime(n * 0.85, e, 0.015), this.buses.magic.gain.setTargetAtTime(n * 0.95, e, 0.015), this.buses.enemyVoice.gain.setTargetAtTime(n * 0.8, e, 0.015), this.buses.ambience.gain.setTargetAtTime(a * (0.5 + 0.5 * c), e, 0.04), this.buses.music.gain.setTargetAtTime(i * c, e, 0.03), this.buses.ui.gain.setTargetAtTime(r, e, 0.015);
  }
  setAcoustics(e, t, s = !1, n) {
    this.region = e, this.space = Math.max(0, Math.min(1, t));
    const i = se(e, this.space, n, s);
    this.acousticZone = i;
    const a = i === "grand_hall" || i === "cistern" ? Math.max(this.space, 0.6) : this.space, r = te(e, a, s);
    r !== this.biome && (this.biome = r, this.reverbConvolver && (this.reverbConvolver.buffer = this.buffers.irByBiome[this.biome]));
    const c = this.ctx.currentTime, o = {
      gaol_corridor: { wet: 0.06 + this.space * 0.04, cutoff: 2400 },
      standard_room: { wet: 0.14 + this.space * 0.08, cutoff: 3600 },
      grand_hall: { wet: 0.34 + this.space * 0.12, cutoff: 3200 },
      cistern: { wet: 0.38 + this.space * 0.12, cutoff: 3900 },
      cavern: { wet: 0.28 + this.space * 0.12, cutoff: 3600 },
      lava: { wet: 0.18 + this.space * 0.08, cutoff: 1450 }
    }, { wet: u, cutoff: m } = o[i];
    this.wetGain = u, this.reverbCutoff = m, this.reverbReturn.gain.setTargetAtTime(u, c, 0.2), this.reverbFilter.frequency.setTargetAtTime(m, c, 0.2);
  }
  getAcousticProfile() {
    return {
      biome: this.biome,
      zone: this.acousticZone,
      wetGain: this.wetGain,
      cutoffHz: this.reverbCutoff,
      space: this.space
    };
  }
  /** Sidechain duck music and ambience briefly on heavy combat impacts. */
  duck(e = 0.38, t = 220) {
    const s = this.ctx.currentTime, n = Math.max(0.15, Math.min(1, e));
    this.duckFactor = n, this.duckUntil = s + t / 1e3;
    const i = this.volumes.musicVolume, a = this.volumes.ambienceVolume, r = this.buses.music.gain, c = this.buses.ambience.gain;
    r.cancelScheduledValues(s), r.setValueAtTime(r.value, s), r.linearRampToValueAtTime(i * n, s + 0.015), r.linearRampToValueAtTime(i, s + t / 1e3 + 0.14), c.cancelScheduledValues(s), c.setValueAtTime(c.value, s), c.linearRampToValueAtTime(a * (0.5 + 0.5 * n), s + 0.02), c.linearRampToValueAtTime(a, s + t / 1e3 + 0.16);
  }
  /**
   * Create a spatialized output node routed to the target bus (and optionally the biome reverb send).
   * Player attacks keep minimal distance attenuation so they stay prominent regardless of camera.
   */
  route(e) {
    const t = this.buses[e.bus], s = Math.max(0, e.distance ?? 0), n = e.isPlayer ? 1 : 1 / (1 + s * 0.14), i = this.ctx.createGain();
    i.gain.value = n;
    const a = Math.max(-1, Math.min(1, e.pan ?? 0));
    if (a !== 0 && typeof this.ctx.createStereoPanner == "function") {
      const c = this.ctx.createStereoPanner();
      c.pan.value = e.isPlayer ? a * 0.45 : a, i.connect(c).connect(t);
    } else
      i.connect(t);
    const r = e.reverbSend ?? (e.bus === "ui" ? 0 : e.isPlayer ? 0.35 : 0.65);
    if (r > 0.01) {
      const c = this.ctx.createGain();
      c.gain.value = r, i.connect(c).connect(this.reverbSend);
    }
    return i;
  }
  /**
   * `route`, but sounds from the same place through the same bus share one set of nodes. For callers that only connect
   * to it: changing a shared route would change every sound on it.
   */
  sharedRoute(e) {
    const t = (a, r) => a === void 0 ? void 0 : Math.round(a / r) * r, s = { ...e, pan: t(e.pan, 0.02), distance: t(e.distance, 0.1), reverbSend: t(e.reverbSend, 0.01) }, n = `${s.bus}|${s.pan?.toFixed(2)}|${s.distance?.toFixed(1)}|${!!s.isPlayer}|${s.reverbSend?.toFixed(2)}`;
    let i = this.sharedRoutes.get(n);
    return i || (i = this.route(s), this.sharedRoutes.size >= j && this.sharedRoutes.delete(this.sharedRoutes.keys().next().value), this.sharedRoutes.set(n, i)), i;
  }
  /** A strip that leads to `out`, for a sound that ends at `endTime`: one whose sound is over, or else a new one. */
  takeStrip(e, t, s) {
    const n = this.ctx.currentTime;
    let i;
    for (const a of this.strips)
      if (!(a.freeAt > n || !!a.filter !== e) && (i = a, a.out === t))
        break;
    if (i)
      i.gain.gain.cancelScheduledValues(0), i.filter?.frequency.cancelScheduledValues(0), i.out !== t && (i.gain.disconnect(), i.gain.connect(t), i.out = t);
    else {
      const a = this.ctx.createGain(), r = e ? this.ctx.createBiquadFilter() : null;
      r?.connect(a), a.connect(t), i = { filter: r, gain: a, out: t, freeAt: 0 }, this.strips.push(i);
    }
    return i.freeAt = s, i;
  }
  /**
   * Take a place for a sound before building it, or get null when every place is held by something that matters as much.
   * A crowd's turn asks for about 50 at once and only 28 play, so building first meant making nodes to throw away.
   * A sound that matters less gives way; an equal gives way only once it has been heard.
   */
  claimVoice(e, t, s, n) {
    const i = this.ctx.currentTime;
    if (this.voices = this.voices.filter((r) => r.endTime > i), this.voices.length >= Y) {
      let r = -1;
      for (let o = 0; o < this.voices.length; o++) {
        const u = this.voices[o];
        (u.priority < n || u.priority === n && u.startTime < i - $) && (r === -1 || u.priority < this.voices[r].priority || u.priority === this.voices[r].priority && u.endTime < this.voices[r].endTime) && (r = o);
      }
      if (r === -1) return null;
      const [c] = this.voices.splice(r, 1);
      try {
        c.stop();
      } catch {
      }
    }
    const a = { id: this.nextVoiceId++, bus: e, startTime: t, endTime: s, priority: n, stop: () => {
    } };
    return this.voices.push(a), a;
  }
  /** Register a cancellable scheduled cue (e.g. tied to an actor ID or floor). */
  registerCue(e, t) {
    let s = this.pendingCues.get(e);
    s || (s = /* @__PURE__ */ new Set(), this.pendingCues.set(e, s)), s.add(t);
  }
  cancelCues(e) {
    if (e) {
      const t = this.pendingCues.get(e);
      if (!t) return;
      for (const s of t) s();
      this.pendingCues.delete(e);
      return;
    }
    for (const t of this.pendingCues.values())
      for (const s of t) s();
    this.pendingCues.clear();
  }
  stopAllActiveVoices() {
    this.cancelCues();
    for (const e of this.voices)
      try {
        e.stop();
      } catch {
      }
    this.voices = [];
  }
  /** Sample real-time analyser for peak dBFS and clipping diagnostics. */
  sampleDiagnostics(e) {
    const t = this.ctx.currentTime;
    if (this.voices = this.voices.filter((s) => s.endTime > t), typeof this.analyser.getFloatTimeDomainData == "function") {
      this.analyser.getFloatTimeDomainData(this.analyserData);
      let s = 0;
      for (let n = 0; n < this.analyserData.length; n++) {
        const i = Math.abs(this.analyserData[n]);
        i > s && (s = i);
      }
      s >= 0.99 && this.clipCount++, this.peakDb = s > 1e-5 ? 20 * Math.log10(s) : -96;
    }
    return {
      contextState: this.ctx.state,
      sampleRate: this.ctx.sampleRate,
      activeVoices: this.voices.length,
      peakDb: Math.round(this.peakDb * 10) / 10,
      clipCount: this.clipCount,
      biome: this.biome,
      acousticZone: this.acousticZone,
      region: this.region,
      muted: e
    };
  }
  resetDiagnostics() {
    this.clipCount = 0, this.peakDb = -96;
  }
  dispose() {
    this.stopAllActiveVoices();
    try {
      this.masterGain.disconnect(), this.reverbSend.disconnect(), this.reverbReturn.disconnect();
    } catch {
    }
  }
}
function ne(h) {
  const e = h.toLowerCase();
  return e.includes("fire") || e.includes("blaz") || e.includes("ember") || e.includes("cinder") ? "fire" : e.includes("frost") || e.includes("ice") || e.includes("chill") ? "ice" : e.includes("light") || e.includes("shock") || e.includes("spark") || e.includes("storm") ? "lightning" : e.includes("poison") || e.includes("venom") || e.includes("corros") || e.includes("regrowth") ? "poison" : e.includes("corrupt") || e.includes("dark") || e.includes("shadow") || e.includes("disinteg") ? "dark" : e.includes("holy") || e.includes("ward") || e.includes("radiant") || e.includes("sun") ? "holy" : e.includes("blast") || e.includes("earth") ? "earth" : e.includes("tides") ? "ice" : e.includes("dawn") ? "holy" : e.includes("hush") ? "dark" : "arcane";
}
function w(h, e, t = {}) {
  const s = h.getContext(), n = h.getBuffers(), i = L(s, s.currentTime + Math.max(0, t.delay ?? 0)), a = Math.max(0.5, Math.min(2, t.intensity ?? 1)), r = 1 + (Math.random() * 2 - 1) * 0.05, c = h.sharedRoute({
    bus: "magic",
    pan: t.pan,
    distance: t.distance,
    isPlayer: t.isPlayer ?? !0,
    reverbSend: 0.55
  });
  switch (e) {
    case "fire": {
      x(h, s, n.pinkNoise, {
        bus: "magic",
        type: "lowpass",
        freq: 420 * r,
        sweepTo: 2200 * r,
        q: 0.9,
        gain: 0.16 * a,
        dur: 0.28,
        attack: 0.025,
        at: i,
        out: c
      }), x(h, s, n.brownNoise, {
        bus: "magic",
        type: "lowpass",
        freq: 620 * r,
        sweepTo: 180 * r,
        q: 0.8,
        gain: 0.18 * a,
        dur: 0.42,
        attack: 0.04,
        at: i + 0.04,
        out: c
      }), x(h, s, n.crackle, {
        bus: "magic",
        type: "bandpass",
        freq: 3200 * r,
        q: 2,
        gain: 0.09 * a,
        dur: 0.36,
        attack: 0.03,
        at: i + 0.06,
        out: c
      });
      break;
    }
    case "ice": {
      x(h, s, n.whiteNoise, {
        bus: "magic",
        type: "highpass",
        freq: 3800 * r,
        sweepTo: 1900 * r,
        q: 1.4,
        gain: 0.09 * a,
        dur: 0.28,
        attack: 0.015,
        at: i,
        out: c
      });
      for (const [o, u, m] of [[1568, 0, 0.34], [2349, 0.02, 0.28], [3136, 0.045, 0.22]])
        V(h, s, {
          bus: "magic",
          type: "sine",
          f0: o * r,
          f1: o * 0.992 * r,
          gain: 0.045 * a,
          dur: m,
          attack: 3e-3,
          at: i + u,
          out: c
        });
      x(h, s, n.crackle, {
        bus: "magic",
        type: "highpass",
        freq: 4200 * r,
        q: 2.5,
        gain: 0.1 * a,
        dur: 0.16,
        attack: 2e-3,
        at: i + 0.05,
        out: c
      });
      break;
    }
    case "lightning": {
      V(h, s, {
        bus: "magic",
        type: "sawtooth",
        f0: 260 * r,
        f1: 1180 * r,
        gain: 0.05 * a,
        dur: 0.045,
        attack: 4e-3,
        at: i,
        out: c
      }), x(h, s, n.whiteNoise, {
        bus: "magic",
        type: "highpass",
        freq: 1900 * r,
        sweepTo: 700 * r,
        q: 1.1,
        gain: 0.22 * a,
        dur: 0.18,
        attack: 2e-3,
        at: i + 0.035,
        out: c
      }), V(h, s, {
        bus: "magic",
        type: "sawtooth",
        f0: 1420 * r,
        f1: 145 * r,
        gain: 0.08 * a,
        dur: 0.16,
        attack: 2e-3,
        at: i + 0.035,
        out: c
      }), x(h, s, n.crackle, {
        bus: "magic",
        type: "bandpass",
        freq: 3600 * r,
        q: 3,
        gain: 0.08 * a,
        dur: 0.22,
        attack: 0.01,
        at: i + 0.09,
        out: c
      });
      break;
    }
    case "poison": {
      x(h, s, n.pinkNoise, {
        bus: "magic",
        type: "bandpass",
        freq: 1450 * r,
        sweepTo: 820 * r,
        q: 2.2,
        gain: 0.11 * a,
        dur: 0.34,
        attack: 0.025,
        at: i,
        out: c
      });
      for (let o = 0; o < 4; o++)
        V(h, s, {
          bus: "magic",
          type: "sine",
          f0: (240 + o * 75) * r,
          f1: (480 + o * 90) * r,
          gain: 0.045 * a,
          dur: 0.065,
          attack: 4e-3,
          at: i + 0.04 + o * 0.055,
          out: c
        });
      break;
    }
    case "dark": {
      V(h, s, {
        bus: "magic",
        type: "sawtooth",
        f0: 82.4 * r,
        f1: 68 * r,
        gain: 0.085 * a,
        dur: 0.42,
        attack: 0.04,
        at: i,
        out: c
      }), V(h, s, {
        bus: "magic",
        type: "sine",
        f0: 116.5 * r,
        f1: 110 * r,
        gain: 0.06 * a,
        dur: 0.42,
        attack: 0.05,
        at: i,
        out: c
      }), x(h, s, n.pinkNoise, {
        bus: "magic",
        type: "bandpass",
        freq: 920 * r,
        sweepTo: 420 * r,
        q: 4,
        gain: 0.075 * a,
        dur: 0.38,
        attack: 0.06,
        at: i,
        out: c
      });
      break;
    }
    case "holy": {
      for (const [o, u] of [[440, 0.065], [659.25, 0.045], [880, 0.032], [1318.5, 0.018]])
        V(h, s, {
          bus: "magic",
          type: "sine",
          f0: o * r,
          gain: u * a,
          dur: 0.45,
          attack: 0.025,
          at: i,
          out: c
        });
      x(h, s, n.whiteNoise, {
        bus: "magic",
        type: "highpass",
        freq: 4600 * r,
        q: 1.2,
        gain: 0.035 * a,
        dur: 0.28,
        attack: 0.03,
        at: i,
        out: c
      });
      break;
    }
    case "earth": {
      x(h, s, n.brownNoise, {
        bus: "magic",
        type: "lowpass",
        freq: 550 * r,
        sweepTo: 110 * r,
        q: 1,
        gain: 0.22 * a,
        dur: 0.32,
        attack: 4e-3,
        at: i,
        out: c
      }), V(h, s, {
        bus: "magic",
        type: "sine",
        f0: 130 * r,
        f1: 38 * r,
        gain: 0.2 * a,
        dur: 0.26,
        attack: 3e-3,
        at: i,
        out: c
      });
      break;
    }
    default: {
      x(h, s, n.pinkNoise, {
        bus: "magic",
        type: "bandpass",
        freq: 1400 * r,
        sweepTo: 2800 * r,
        q: 2.8,
        gain: 0.09 * a,
        dur: 0.22,
        attack: 0.015,
        at: i,
        out: c
      }), V(h, s, {
        bus: "magic",
        type: "triangle",
        f0: 523.25 * r,
        f1: 784 * r,
        gain: 0.055 * a,
        dur: 0.22,
        attack: 0.01,
        at: i,
        out: c
      });
      break;
    }
  }
}
const B = (h) => h.tempoMs / 1e3, ae = 0.25, re = 60;
function I(h) {
  const e = (h ?? "").toLowerCase();
  return /\b(charge|dash|rush|bull|lunge|ram)\b/.test(e) ? "charge" : /\b(slam|crush|crushing|smash|cleave|stomp|quake)\b/.test(e) ? "slam" : /\b(leap|pounce|jump|dive)\b/.test(e) ? "leap" : /\b(spell|cast|arcane|bolt|hex|curse|ritual)\b/.test(e) ? "spell" : /\b(breath|fire|flame|frost|acid|spit|cone)\b/.test(e) ? "breath" : /\b(snipe|sniper|aim|shot|arrow|mark|lock)\b/.test(e) ? "snipe" : /\b(spin|whirl|whirlwind|sweep|flurry)\b/.test(e) ? "spin" : /\b(summon|call|raise|beckon)\b/.test(e) ? "summon" : "generic";
}
function oe(h) {
  if (typeof h == "number") return Math.max(0, Math.min(5, Math.round(h)));
  switch (h) {
    case "common":
      return 0;
    case "uncommon":
      return 1;
    case "rare":
      return 2;
    case "epic":
      return 3;
    case "legendary":
      return 4;
    case "mythic":
      return 5;
  }
}
const F = {
  quartermaster: { notes: [392, 587.33, 783.99], type: "sine", dur: 0.6, step: 0.13, over: 1568 },
  armorer: { notes: [293.66, 293.66, 440], type: "triangle", dur: 0.32, step: 0.16, over: 2349 },
  // hammer, hammer, ring
  alchemist: { notes: [523.25, 659.25, 622.25], type: "sine", dur: 0.35, step: 0.1, over: 1318.5 },
  arcanist: { notes: [493.88, 739.99, 987.77], type: "sine", dur: 0.9, step: 0.18, over: 1975.5 },
  curio: { notes: [466.16, 554.37, 830.61], type: "triangle", dur: 0.4, step: 0.11, over: 1661.2 },
  peddler: { notes: [587.33, 783.99, 880], type: "triangle", dur: 0.28, step: 0.09, over: 1760 },
  archivist: { notes: [349.23, 440, 523.25], type: "sine", dur: 0.8, step: 0.2, over: 1046.5 },
  lampless: { notes: [220, 207.65, 155.56], type: "sine", dur: 1.4, step: 0.34, over: 311.13 }
};
class pe {
  constructor() {
    g(this, "torchFuelFraction", null);
    g(this, "torchBurning", !1);
    g(this, "ctx", null);
    g(this, "mixer", null);
    g(this, "settings", {
      muted: !1,
      masterVolume: 1,
      sfxVolume: 0.6,
      musicVolume: 0.25,
      ambienceVolume: 0.3,
      uiVolume: 0.5,
      accessibilityCuesEnabled: !1,
      unsettlingVolume: 0.7
    });
    g(this, "ambTimer", null);
    g(this, "musicTimer", null);
    g(this, "region", "sewers");
    g(this, "musicStep", 0);
    /** AudioContext time of the next music step; 0 until the first step is queued. */
    g(this, "nextMusicTime", 0);
    g(this, "combatIntensity", 0);
    g(this, "targetCombatIntensity", 0);
    g(this, "combatTier", "ambient");
    g(this, "accessibilityCooldown", /* @__PURE__ */ new Map());
    g(this, "guardianTheme", null);
    g(this, "guardianStage", 1);
    g(this, "themeHint", null);
    // ---- Buses, noise and panning ----
    g(this, "musicBus", null);
    g(this, "sfxBus", null);
    g(this, "noiseBuf", null);
    g(this, "lastWaterStep", -1);
    g(this, "lastSplashAt", -1);
    g(this, "lastVoiceAt", 0);
    g(this, "gearToneAt", 0);
    // ---- Layered environmental soundscape ----
    g(this, "echoIn", null);
    g(this, "echoDelay", null);
    g(this, "echoFb", null);
    g(this, "windSrc", null);
    g(this, "windFilter", null);
    g(this, "windGain", null);
    g(this, "surroundings", { torch: 0, torchPan: 0, water: 0, theme: "plain", space: 0.3 });
    g(this, "crackleTimer", null);
    g(this, "recentCues", []);
    g(this, "cueCooldown", /* @__PURE__ */ new Map());
    g(this, "floorDepth", 1);
    // ---- World building: landmark beds and discoveries ----
    g(this, "lmSrc", null);
    g(this, "lmFilter", null);
    g(this, "lmPan", null);
    g(this, "lmGain", null);
    g(this, "lmLfo", null);
    g(this, "lmLfoGain", null);
    g(this, "lmVoices", []);
    g(this, "lmKind", "");
    /**
     * The rarer layer: distant sounds chosen for the place, never the same one twice running and each with its own
     * cool-down, so long sessions don't settle into a loop. Deeper regions lean toward the unsettling.
     */
    g(this, "lastPsyche", { kind: "", at: -99 });
  }
  /** Track the local torch independently of nearby sconces. Warn once on crossing 20%. */
  setTorchFuel(e, t) {
    const s = this.torchFuelFraction;
    this.torchFuelFraction = e === null ? null : Math.max(0, Math.min(1, e)), this.torchBurning = t && this.torchFuelFraction !== null && this.torchFuelFraction > 0;
    const n = this.torchFuelFraction;
    if (s !== null && n !== null && n > 0 && this.torchBurning && [0.2, 0.13, 0.08, 0.055, 0.035, 0.02, 0.01].some((i) => s > i && n <= i)) {
      const i = this.ensureContext();
      i && this.settings.ambienceVolume > 0 && (this.noiseBurst(i, { type: "bandpass", freq: 2400, sweepTo: 550, q: 1.2, gain: 0.08 * this.settings.ambienceVolume, dur: 0.5 }), this.noiseBurst(i, { type: "highpass", freq: 1900, gain: 0.05 * this.settings.ambienceVolume, dur: 0.12, at: i.currentTime + 0.2 }));
    }
  }
  setInCombat(e, t) {
    if (!e) {
      this.setCombatIntensityTier("ambient");
      return;
    }
    this.setCombatIntensityTier(t ?? "boss");
  }
  /** Set adaptive music intensity tier: ambient drones crossfade into percussion & strings for elites/bosses (#71). */
  setCombatIntensityTier(e) {
    switch (this.combatTier = e, e) {
      case "ambient":
        this.targetCombatIntensity = 0;
        break;
      case "skirmish":
        this.targetCombatIntensity = 0.45;
        break;
      case "elite":
        this.targetCombatIntensity = 0.8;
        break;
      case "boss":
        this.targetCombatIntensity = 1;
        break;
    }
  }
  /** The guardian whose theme takes the place of the region's music (null: none), and the stage it has reached. */
  setGuardianTheme(e, t = 1) {
    const s = e && v[e] || null;
    this.guardianStage = t, s !== this.guardianTheme && (this.guardianTheme = s, this.musicStep = 0);
  }
  /** The guardian whose theme is hinted at on this floor. */
  setThemeHint(e) {
    this.themeHint = e && v[e] || null;
  }
  regionTheme() {
    return O[this.region] ?? O.sewers;
  }
  torchIsOut() {
    return this.torchFuelFraction !== null && !this.torchBurning;
  }
  /** Inspect current adaptive music layer mix gains for UI/diagnostics/tests (#71). */
  getMusicLayerState() {
    const e = this.combatIntensity;
    return {
      tier: this.combatTier,
      combatIntensity: e,
      targetCombatIntensity: this.targetCombatIntensity,
      droneGain: Math.max(0.25, 1 - e * 0.55),
      percussionGain: e > 0.05 ? e : 0,
      stringsGain: e >= 0.35 ? Math.min(1, (e - 0.35) / 0.65) : 0
    };
  }
  setSettings(e) {
    const t = this.settings.muted;
    this.settings = { ...this.settings, ...e }, this.syncMixerVolumes(), this.ctx && (this.settings.muted && !t ? (this.mixer?.cancelCues(), this.ctx.state === "running" && this.ctx.suspend().catch(() => {
    })) : !this.settings.muted && t && this.ctx.state === "suspended" && this.ctx.resume().catch(() => {
    }));
  }
  getSettings() {
    return { ...this.settings };
  }
  /** Explicit user-gesture unlock for browser autoplay policies. */
  unlock() {
    this.ensureContext();
  }
  /** Handle tab visibility changes cleanly so music/cues never burst on return. */
  onVisibilityChange(e) {
    this.ctx && (e ? (this.nextMusicTime = 0, this.ctx.state === "running" && this.ctx.suspend().catch(() => {
    })) : !this.settings.muted && this.ctx.state === "suspended" && (this.nextMusicTime = 0, this.ctx.resume().catch(() => {
    })));
  }
  syncMixerVolumes() {
    this.mixer && this.mixer.setVolumes({
      muted: this.settings.muted,
      masterVolume: this.settings.masterVolume ?? 1,
      sfxVolume: this.settings.sfxVolume,
      musicVolume: this.settings.musicVolume,
      ambienceVolume: this.settings.ambienceVolume,
      uiVolume: this.settings.uiVolume
    });
  }
  ensureContext() {
    if (this.settings.muted) return null;
    if (!this.ctx) {
      if (typeof window > "u") return null;
      const e = window.AudioContext || window.webkitAudioContext;
      if (!e) return null;
      this.ctx = new e(), this.mixer = new ie(this.ctx), this.syncMixerVolumes(), this.mixer.setAcoustics(this.region, this.surroundings.space, this.region === "halls");
    }
    return this.ctx.state === "suspended" && this.ctx.resume().catch(() => {
    }), this.ctx;
  }
  /** Music goes through the mixer's dedicated music bus so big hits can duck it. */
  musicOut(e) {
    return this.mixer && this.mixer.getContext() === e ? this.mixer.getBus("music") : ((!this.musicBus || this.musicBus.context !== e) && (this.musicBus = e.createGain(), this.musicBus.connect(e.destination)), this.musicBus);
  }
  sfxOut(e) {
    return this.mixer && this.mixer.getContext() === e ? this.mixer.getBus("playerCombat") : ((!this.sfxBus || this.sfxBus.context !== e) && (this.sfxBus = e.createGain(), this.sfxBus.connect(e.destination)), this.sfxBus);
  }
  /** A stereo panner into the sfx bus; pan -1 (left) .. 1 (right) from the source's screen x. */
  panOut(e, t = 0) {
    if (!t || typeof e.createStereoPanner != "function") return this.sfxOut(e);
    const s = e.createStereoPanner();
    return s.pan.value = Math.max(-1, Math.min(1, t)), s.connect(this.sfxOut(e)), s;
  }
  noise(e) {
    if (!this.noiseBuf || this.noiseBuf.sampleRate !== e.sampleRate) {
      const t = Math.floor(e.sampleRate * 1);
      this.noiseBuf = e.createBuffer(1, t, e.sampleRate);
      const s = this.noiseBuf.getChannelData(0);
      for (let n = 0; n < t; n++) s[n] = Math.random() * 2 - 1;
    }
    return this.noiseBuf;
  }
  /**
   * A filtered noise burst: the texture under footsteps, impacts and ambience. No audio files needed.
   * `attack`/`dur` in seconds; `type` is the biquad filter shape.
   */
  noiseBurst(e, t) {
    const s = t.at ?? e.currentTime, n = e.createBufferSource();
    n.buffer = this.noise(e);
    const i = e.createBiquadFilter();
    i.type = t.type, i.frequency.setValueAtTime(t.freq, s), t.sweepTo && i.frequency.exponentialRampToValueAtTime(t.sweepTo, s + t.dur), i.Q.value = t.q ?? 1;
    const a = e.createGain(), r = t.attack ?? 4e-3;
    a.gain.setValueAtTime(1e-4, s), a.gain.linearRampToValueAtTime(t.gain, s + r), a.gain.exponentialRampToValueAtTime(1e-4, s + t.dur), n.connect(i).connect(a).connect(t.out ?? this.panOut(e, t.pan)), n.start(s, Math.random() * 0.5), n.stop(s + t.dur + 0.02);
  }
  /** Dip the music & ambience for ~200 ms under a big hit. */
  duck(e = 0.35, t = 200) {
    if (this.mixer) {
      this.mixer.duck(e, t);
      return;
    }
    const s = this.ctx;
    if (!s || !this.musicBus) return;
    const n = s.currentTime, i = this.musicBus.gain;
    i.cancelScheduledValues(n), i.setValueAtTime(i.value, n), i.linearRampToValueAtTime(e, n + 0.02), i.linearRampToValueAtTime(1, n + t / 1e3 + 0.12);
  }
  startAmbience() {
    this.ambTimer !== null || typeof window > "u" || (this.startCrackle(), this.ambTimer = window.setInterval(() => {
      if (this.settings.muted || this.settings.ambienceVolume <= 0.01) {
        this.windGain && this.ctx && this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
        return;
      }
      !this.ctx || this.ctx.state !== "running" || (this.updateWind(), !this.hushed() && (Math.random() < 0.45 ? this.playAmbientCue() : Math.random() < 0.22 && this.playDistantCue()));
    }, 2800));
  }
  playAmbientCue() {
    const e = this.ctx;
    if (!e) return;
    const t = this.settings.ambienceVolume, s = Math.random() * 1.6 - 0.8;
    switch (this.region) {
      case "sewers":
        this.playDrip(), Math.random() < 0.35 && this.noiseBurst(e, { type: "lowpass", freq: 500, gain: 0.03 * t, dur: 1.4, attack: 0.5, pan: s });
        break;
      case "prison": {
        const n = e.currentTime;
        for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++)
          this.noiseBurst(e, { type: "bandpass", freq: 2600 + Math.random() * 1400, q: 14, gain: 0.05 * t, dur: 0.12, pan: s, at: n + i * 0.11 });
        break;
      }
      case "caves": {
        const n = e.currentTime, i = [523.25, 659.25, 783.99][Math.floor(Math.random() * 3)];
        for (const a of [1, 1.501]) {
          const r = e.createOscillator(), c = e.createGain();
          r.type = "sine", r.frequency.setValueAtTime(i * a, n), c.gain.setValueAtTime(1e-4, n), c.gain.linearRampToValueAtTime(0.025 * t, n + 0.6), c.gain.exponentialRampToValueAtTime(1e-4, n + 2.6), r.connect(c).connect(this.panOut(e, s)), r.start(n), r.stop(n + 2.7);
        }
        break;
      }
      case "metropolis":
        this.noiseBurst(e, { type: "bandpass", freq: 380, sweepTo: 900, q: 0.8, gain: 0.045 * t, dur: 2.6, attack: 1.1, pan: s });
        break;
      case "halls":
        this.noiseBurst(e, { type: "lowpass", freq: 260, q: 0.7, gain: 0.07 * t, dur: 2.2, attack: 0.6, pan: s });
        break;
    }
  }
  stopAmbience() {
    this.crackleTimer !== null && (window.clearInterval(this.crackleTimer), this.crackleTimer = null), this.windGain && this.ctx && this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3), this.ambTimer !== null && (window.clearInterval(this.ambTimer), this.ambTimer = null);
  }
  setRegion(e, t) {
    if (typeof t == "number" && (this.floorDepth = t), this.mixer?.cancelCues(), this.region === e) {
      this.mixer?.setAcoustics(e, this.surroundings.space, e === "halls");
      return;
    }
    this.region = e, this.mixer?.setAcoustics(e, this.surroundings.space, e === "halls"), this.musicStep = 0, this.nextMusicTime = 0, this.musicTimer !== null && (this.stopMusic(), this.startMusic());
  }
  startMusic() {
    this.musicTimer !== null || typeof window > "u" || (this.nextMusicTime = 0, this.musicTimer = window.setInterval(() => this.scheduleMusic(), re));
  }
  stopMusic() {
    this.musicTimer !== null && (window.clearInterval(this.musicTimer), this.musicTimer = null), this.nextMusicTime = 0;
  }
  scheduleMusic() {
    const e = this.ctx;
    if (!e || e.state !== "running") {
      this.nextMusicTime = 0;
      return;
    }
    const t = B(this.guardianTheme ?? this.regionTheme());
    (this.nextMusicTime === 0 || this.nextMusicTime < e.currentTime - t) && (this.nextMusicTime = e.currentTime + 0.05);
    let s = 0;
    for (; this.nextMusicTime < e.currentTime + ae && s++ < 8; )
      this.playMusicStep(this.nextMusicTime), this.nextMusicTime += t;
  }
  playMusicStep(e) {
    if (this.settings.muted || this.settings.musicVolume <= 0.01 || !this.ctx || this.ctx.state !== "running") return;
    const t = this.ctx, s = this.guardianTheme, n = this.regionTheme(), i = s ?? n, a = s ? s.pattern.length : n.bars[0].length, r = this.musicStep % a, c = Math.floor(this.musicStep / a);
    this.musicStep++, this.targetCombatIntensity > this.combatIntensity ? this.combatIntensity = Math.min(this.targetCombatIntensity, this.combatIntensity + 0.25) : this.targetCombatIntensity < this.combatIntensity && (this.combatIntensity = Math.max(this.targetCombatIntensity, this.combatIntensity - 0.12));
    const o = Math.max(e, t.currentTime), u = Math.max(0.25, 1 - this.combatIntensity * 0.55);
    if (this.combatIntensity > 0.05) {
      const p = this.combatIntensity * this.settings.musicVolume;
      if (r % 4 === 0) {
        const d = t.createOscillator(), y = t.createGain();
        d.type = "sine", d.frequency.setValueAtTime(115, o), d.frequency.exponentialRampToValueAtTime(42, o + 0.14), y.gain.setValueAtTime(1e-4, o), y.gain.linearRampToValueAtTime(0.12 * p, o + 0.01), y.gain.exponentialRampToValueAtTime(1e-4, o + 0.18), d.connect(y).connect(this.musicOut(t)), d.start(o), d.stop(o + 0.2);
      } else if (this.combatIntensity >= 0.55 && r % 8 === 4)
        this.noiseBurst(t, {
          type: "bandpass",
          freq: 1650,
          q: 1.8,
          gain: 0.065 * p,
          dur: 0.11,
          attack: 3e-3,
          at: o,
          out: this.musicOut(t)
        });
      else if (r % 2 === 1) {
        const d = t.createOscillator(), y = t.createBiquadFilter(), T = t.createGain();
        d.type = "triangle", d.frequency.setValueAtTime(420, o), y.type = "highpass", y.frequency.setValueAtTime(900, o), T.gain.setValueAtTime(1e-4, o), T.gain.linearRampToValueAtTime(0.035 * p, o + 6e-3), T.gain.exponentialRampToValueAtTime(1e-4, o + 0.07), d.connect(y).connect(T).connect(this.musicOut(t)), d.start(o), d.stop(o + 0.08);
      }
    }
    if (this.combatIntensity >= 0.35) {
      const p = Math.min(1, (this.combatIntensity - 0.35) / 0.65), d = p * this.settings.musicVolume, y = t.createBiquadFilter();
      y.type = "lowpass", y.frequency.setValueAtTime(1100 + p * 1200, o), y.connect(this.musicOut(t));
      let T = i.scale[(r % 4 === 0 ? 0 : r % 2 === 0 ? 2 : 4) % i.scale.length] * 0.5;
      for (; T > 400; ) T /= 2;
      const b = Math.min(0.32, i.tempoMs / 1e3 * 0.72), A = t.createOscillator(), q = t.createGain();
      if (A.type = "sawtooth", A.frequency.setValueAtTime(T, o), q.gain.setValueAtTime(1e-4, o), q.gain.linearRampToValueAtTime(0.045 * d, o + 0.025), q.gain.exponentialRampToValueAtTime(1e-4, o + b), A.connect(q).connect(y), A.start(o), A.stop(o + b + 0.03), this.combatIntensity >= 0.75 && r % 2 === 0) {
        const M = t.createOscillator(), C = t.createGain();
        M.type = "sawtooth", M.frequency.setValueAtTime(T * 2, o), C.gain.setValueAtTime(1e-4, o), C.gain.linearRampToValueAtTime(0.025 * d, o + 0.015), C.gain.exponentialRampToValueAtTime(1e-4, o + b * 0.75), M.connect(C).connect(y), M.start(o), M.stop(o + b + 0.02);
      }
    }
    const m = t.createBiquadFilter();
    if (m.type = "lowpass", m.frequency.setValueAtTime(i.cutoffHz, o), m.connect(this.musicOut(t)), r % 8 === 0) {
      const p = t.createOscillator(), d = t.createGain();
      p.type = "sine", p.frequency.setValueAtTime(i.bassHz, o), d.gain.setValueAtTime(1e-4, o), d.gain.linearRampToValueAtTime(0.08 * this.settings.musicVolume * u, o + 0.25), d.gain.exponentialRampToValueAtTime(1e-4, o + 2.4), p.connect(d).connect(m), p.start(o), p.stop(o + 2.45);
    }
    if (s) {
      this.playThemeNote(t, s, (c % 4 < 2 ? s.pattern : s.answer)[r], r, o, m);
      return;
    }
    if (this.torchIsOut()) return;
    const f = this.themeHint;
    if (f && Z(n, c)) {
      r === 0 && E(f).forEach((p, d) => {
        p && this.musicNote(t, { freq: p, wave: f.wave, gain: 0.055 * u, dur: B(f) * Math.min(2, f.ring), at: o + d * B(f), out: m, slide: f.slide });
      });
      return;
    }
    Q({
      note: (p) => this.musicNote(t, { ...p, out: m }),
      noise: (p) => this.noiseBurst(t, { ...p, gain: p.gain * this.settings.musicVolume, attack: 3e-3, out: this.musicOut(t) })
    }, n, c, r, o, u);
  }
  /**
   * One step of a guardian's theme: the tune, a second voice from stage 2 and a running line from stage 3. The tune leaves
   * with the light, as a region's does, but the stage's own voices stay: they say how far the fight has gone.
   */
  playThemeNote(e, t, s, n, i, a) {
    const r = B(t);
    if (s >= 0) {
      const c = t.scale[s], o = r * t.ring, u = !this.torchIsOut();
      u && this.musicNote(e, { freq: c, wave: t.wave, gain: 0.1, dur: o, at: i, out: a, slide: t.slide, attack: t.attack }), u && t.overtone && this.musicNote(e, { freq: c * t.overtone.ratio, wave: t.wave, gain: 0.1 * t.overtone.gain, dur: o * 0.7, at: i, out: a, attack: t.attack }), this.guardianStage >= 2 && this.musicNote(e, { freq: c * t.second, wave: "triangle", gain: 0.06, dur: o, at: i, out: a, attack: t.attack });
    }
    this.guardianStage >= 3 && this.musicNote(e, { freq: t.scale[t.run[n % 4]] * 2, wave: "triangle", gain: 0.035, dur: r * 0.45, at: i + r / 2, out: a });
  }
  musicNote(e, t) {
    const s = e.createOscillator(), n = e.createGain();
    s.type = t.wave, s.frequency.setValueAtTime(t.freq * (t.slide ?? 1), t.at), t.slide && s.frequency.exponentialRampToValueAtTime(t.freq, t.at + Math.min(0.18, t.attack && t.attack < 0.02 ? 0.07 : t.dur * 0.4)), n.gain.setValueAtTime(1e-4, t.at), n.gain.linearRampToValueAtTime(t.gain * this.settings.musicVolume, t.at + (t.attack ?? Math.min(0.04, t.dur / 4))), n.gain.exponentialRampToValueAtTime(1e-4, t.at + t.dur), s.connect(n).connect(t.out), s.start(t.at), s.stop(t.at + t.dur + 0.04);
  }
  playDrip() {
    const e = this.ensureContext();
    if (!e) return;
    const t = e.currentTime, s = e.createOscillator(), n = e.createGain();
    s.type = "sine";
    const i = 750 + Math.random() * 450;
    s.frequency.setValueAtTime(i, t), s.frequency.exponentialRampToValueAtTime(i * 1.6, t + 0.08), n.gain.setValueAtTime(1e-4, t), n.gain.linearRampToValueAtTime(0.06 * this.settings.ambienceVolume, t + 0.01), n.gain.exponentialRampToValueAtTime(1e-4, t + 0.14), s.connect(n).connect(this.sfxOut(e)), s.start(t), s.stop(t + 0.15);
  }
  playFootstep(e, t = 0, s = 1, n = "medium") {
    const i = this.ensureContext();
    if (!i || this.settings.sfxVolume <= 0) return;
    const a = i.currentTime, r = n === "heavy" ? 1.25 : n === "light" ? 0.78 : 1, c = this.settings.sfxVolume * s * r, o = e === "stone" || e === "metal" || e === "grate" || e === "marble" ? this.echoSend(i, t) : this.panOut(i, t);
    if (e === "water") {
      this.waterStep(i, a, c, n === "heavy" ? 1 : n === "light" ? 0 : 0.5, o);
      return;
    } else e === "grass" ? this.noiseBurst(i, { type: "highpass", freq: 3200, gain: 0.05 * c, dur: 0.14, attack: 0.02, out: o }) : e === "metal" ? this.noiseBurst(i, { type: "bandpass", freq: 3400, q: 9, gain: 0.06 * c, dur: 0.16, out: o }) : e === "grate" ? (this.noiseBurst(i, { type: "bandpass", freq: 720 + Math.random() * 80, q: 8.5, gain: 0.065 * c, dur: 0.18, out: o }), this.noiseBurst(i, { type: "bandpass", freq: 2800, q: 10, gain: 0.035 * c, dur: 0.12, out: o })) : e === "marble" ? (this.noiseBurst(i, { type: "bandpass", freq: 2600 + Math.random() * 250, q: 3.4, gain: 0.06 * c, dur: 0.055, out: o }), this.noiseBurst(i, { type: "bandpass", freq: 1200, q: 2, gain: 0.035 * c, dur: 0.12, at: a + 0.015, out: o })) : e === "wood" ? this.noiseBurst(i, { type: "bandpass", freq: 650 + Math.random() * 80, q: 3.5, gain: 0.07 * c, dur: 0.09, out: o }) : e === "gravel" ? (this.noiseBurst(i, { type: "highpass", freq: 2300, gain: 0.05 * c, dur: 0.07, out: o }), this.noiseBurst(i, { type: "bandpass", freq: 1100 + Math.random() * 400, q: 1.2, gain: 0.035 * c, dur: 0.09, attack: 0.03, out: o })) : this.noiseBurst(i, { type: "bandpass", freq: 1700 + Math.random() * 300, q: 2.2, gain: 0.05 * c, dur: 0.05, out: o });
    n === "heavy" ? this.noiseBurst(i, { type: "bandpass", freq: 2400 + Math.random() * 300, q: 6.5, gain: 0.032 * c, dur: 0.08, at: a + 0.015, out: o }) : n === "medium" && this.noiseBurst(i, { type: "bandpass", freq: 1500, q: 2.5, gain: 0.016 * c, dur: 0.055, at: a + 0.015, out: o });
    const u = e === "metal" || e === "marble" ? "stone" : e, m = i.createOscillator(), f = i.createGain();
    if (u === "grass")
      m.type = "triangle", m.frequency.setValueAtTime(190, a), m.frequency.exponentialRampToValueAtTime(90, a + 0.06);
    else if (u === "wood")
      m.type = "triangle", m.frequency.setValueAtTime(115, a), m.frequency.exponentialRampToValueAtTime(70, a + 0.08);
    else if (u === "grate")
      m.type = "triangle", m.frequency.setValueAtTime(195, a), m.frequency.exponentialRampToValueAtTime(88, a + 0.11);
    else {
      const p = n === "heavy" ? 115 : n === "light" ? 165 : 140;
      m.type = "triangle", m.frequency.setValueAtTime(p + Math.random() * 25, a), m.frequency.exponentialRampToValueAtTime(55, a + 0.055);
    }
    f.gain.setValueAtTime(0.11 * c, a), f.gain.exponentialRampToValueAtTime(1e-4, a + 0.085), m.connect(f).connect(o), m.start(a), m.stop(a + 0.095);
  }
  /**
   * One wading step, drawn from four gaits (a plunge, a slosh, a drag, a light patter) and never the same one twice
   * running, each with its own pitch and length. At most three short voices.
   */
  waterStep(e, t, s, n, i) {
    let a = Math.floor(Math.random() * 4);
    a === this.lastWaterStep && (a = (a + 1) % 4), this.lastWaterStep = a;
    const r = (1.12 - n * 0.24) * (0.9 + Math.random() * 0.2), c = (o, u, m, f, p, d, y = 0, T = 1) => this.noiseBurst(e, { type: o, freq: u * r, sweepTo: m * r, q: T, gain: f * s, dur: p * (0.9 + Math.random() * 0.25), attack: d, at: t + y, out: i });
    switch (a) {
      case 0:
        c("lowpass", 1300, 380, 0.1, 0.2, 8e-3), c("bandpass", 2300, 1e3, 0.032, 0.1, 0.01, 0.06, 1.8);
        break;
      case 1:
        c("lowpass", 780, 1250, 0.075, 0.26, 0.07), c("bandpass", 1700, 800, 0.03, 0.13, 0.02, 0.13, 1.6);
        break;
      case 2:
        c("bandpass", 620, 980, 0.085, 0.3, 0.1, 0, 0.9);
        break;
      default:
        c("lowpass", 1700, 620, 0.07, 0.13, 6e-3), c("bandpass", 2700, 1500, 0.022, 0.07, 6e-3, 0.05 + Math.random() * 0.05, 2.4);
    }
    this.bloop(e, t + 0.01, (210 + Math.random() * 130) * r, 1.7, (0.012 + Math.random() * 0.04) * s, 0.08, i);
  }
  /** An air pocket closing under water: a short sine gliding up. */
  bloop(e, t, s, n, i, a, r) {
    const c = e.createOscillator(), o = e.createGain();
    c.type = "sine", c.frequency.setValueAtTime(s, t), c.frequency.exponentialRampToValueAtTime(s * n, t + a), o.gain.setValueAtTime(1e-4, t), o.gain.linearRampToValueAtTime(i, t + a * 0.12), o.gain.exponentialRampToValueAtTime(1e-4, t + a), c.connect(o).connect(r), c.start(t), c.stop(t + a + 0.02);
  }
  /** Something hits the water: `weight` 0..1 from an arrow to a falling body. Bursts of cues collapse into one splash. */
  playSplashAt(e, t) {
    const s = this.ctx;
    if (!s || s.state !== "running" || this.settings.muted || this.settings.sfxVolume <= 0) return;
    const n = s.currentTime;
    if (n - this.lastSplashAt < 0.11) return;
    this.lastSplashAt = n;
    const i = Math.max(0, Math.min(1, t));
    if (i < 0.04) return;
    const a = this.settings.sfxVolume, r = (1.25 - i * 0.5) * (0.88 + Math.random() * 0.24), c = this.echoSend(s, e);
    this.noiseBurst(s, { type: "lowpass", freq: 1900 * r, sweepTo: 340 * r, gain: (0.04 + 0.1 * i) * a, dur: 0.16 + i * 0.26, attack: 6e-3, out: c }), i > 0.35 && this.noiseBurst(s, { type: "bandpass", freq: 2600 * r, sweepTo: 1500 * r, q: 1.3, gain: 0.028 * i * a, dur: 0.22, attack: 0.05, at: n + 0.12 + Math.random() * 0.06, out: c }), this.bloop(s, n + 0.02, (260 - 130 * i) * r, 1.6, 0.06 * i * a, 0.12, c);
  }
  /** Marsh gas breaking the surface: two or three soft bubbles. */
  playBubbleAt(e, t) {
    const s = this.ctx;
    if (!s || s.state !== "running" || this.settings.muted) return;
    const n = this.settings.ambienceVolume * t;
    if (n <= 5e-3) return;
    const i = this.panOut(s, e), a = 2 + Math.floor(Math.random() * 2);
    for (let r = 0; r < a; r++) this.bloop(s, s.currentTime + r * (0.07 + Math.random() * 0.06), 150 + Math.random() * 160, 1.9, 0.035 * n, 0.07 + Math.random() * 0.04, i);
  }
  /** Legacy single-oscillator hit for A/B comparison in the developer audio laboratory. */
  playLegacyHit(e = !1, t = 0, s = !1) {
    const n = this.ensureContext();
    if (!n || this.settings.sfxVolume <= 0) return;
    const i = n.currentTime;
    this.noiseBurst(n, { type: "lowpass", freq: e ? 1800 : 1200, sweepTo: 300, gain: (e ? 0.22 : 0.14) * this.settings.sfxVolume, dur: e ? 0.2 : 0.12, pan: t }), (e || s) && this.duck(0.35, 200);
    const a = n.createOscillator(), r = n.createGain();
    a.type = e ? "sawtooth" : "square", a.frequency.setValueAtTime(e ? 320 : 210, i), a.frequency.exponentialRampToValueAtTime(55, i + (e ? 0.16 : 0.1)), r.gain.setValueAtTime((e ? 0.24 : 0.16) * this.settings.sfxVolume, i), r.gain.exponentialRampToValueAtTime(1e-4, i + (e ? 0.17 : 0.11)), a.connect(r).connect(this.sfxOut(n)), a.start(i), a.stop(i + 0.18);
  }
  playHit(e = !1, t = 0, s = !1, n) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || R(this.mixer, {
      weaponCategory: "sword",
      material: "flesh",
      outcome: e ? "crit" : "hit",
      crit: e,
      pan: t,
      intensity: s ? 1.3 : 1,
      ...n
    });
  }
  playMiss(e = 0, t) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || R(this.mixer, {
      weaponCategory: t?.weaponCategory ?? "sword",
      outcome: t?.outcome ?? "miss",
      pan: e,
      ...t
    });
  }
  playCombatSwing(e) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || S(this.mixer, e);
  }
  playCombatImpact(e) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || R(this.mixer, e);
  }
  playMagic(e, t) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || w(this.mixer, e, t);
  }
  cancelPendingCues(e) {
    this.mixer?.cancelCues(e);
  }
  getDiagnostics() {
    return this.mixer ? this.mixer.sampleDiagnostics(this.settings.muted) : {
      contextState: this.ctx ? this.ctx.state : "uninitialized",
      sampleRate: this.ctx ? this.ctx.sampleRate : 0,
      activeVoices: 0,
      peakDb: -96,
      clipCount: 0,
      biome: this.region === "halls" ? "lava" : this.region === "caves" ? "cavern" : "small_stone",
      region: this.region,
      muted: this.settings.muted
    };
  }
  resetDiagnostics() {
    this.mixer?.resetDiagnostics();
  }
  setAcoustics(e, t, s = !1, n) {
    this.region = e, this.surroundings = { ...this.surroundings, space: t, ...n ? { theme: n } : {} }, this.mixer?.setAcoustics(e, t, s, n);
  }
  getAcousticProfile() {
    return this.mixer?.getAcousticProfile() ?? null;
  }
  // ---------------------------------------------------------------- Phase 3: weapons, bodies, creatures
  tone(e, t) {
    const s = e.createOscillator(), n = e.createGain();
    s.type = t.type, s.frequency.setValueAtTime(t.f0, t.at), t.f1 && s.frequency.exponentialRampToValueAtTime(t.f1, t.at + t.dur), n.gain.setValueAtTime(1e-4, t.at), n.gain.linearRampToValueAtTime(t.gain, t.at + (t.attack ?? 4e-3)), n.gain.exponentialRampToValueAtTime(1e-4, t.at + t.dur), s.connect(n).connect(t.out), s.start(t.at), s.stop(t.at + t.dur + 0.02);
  }
  /**
   * Layered weapon swing synchronized to animation timing.
   */
  playSwing(e, t = 0, s = 0, n = 1, i) {
    if (!this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0) return;
    const r = e === "smash" ? "hammer" : e === "thrust" ? "spear" : e === "jab2" ? "dagger" : e === "draw" ? "bow" : e === "flick" || e === "cast" ? "wand" : e === "bite" ? "natural" : "sword";
    S(this.mixer, {
      weaponCategory: i?.weaponCategory ?? r,
      pan: t,
      delay: s,
      gainScale: n,
      isPlayer: i?.isPlayer ?? n >= 0.9,
      ...i
    });
  }
  /** Layered material-aware combat impact synchronized to strike frame. */
  playImpact(e, t = !1, s = 0, n = 0, i = !1, a) {
    if (!this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0) return;
    const o = {
      shield: "shield",
      metal: "metal",
      bone: "bone",
      stone: "stone",
      ooze: "ooze",
      spirit: "spirit",
      chitin: "chitin",
      leather: "leather",
      barrier: "barrier",
      wood: "wood",
      env: "env"
    }[e] ?? "flesh", u = a?.outcome ?? (o === "shield" ? "block" : t ? "crit" : "hit");
    R(this.mixer, {
      material: o,
      outcome: u,
      crit: t,
      pan: s,
      delay: n,
      intensity: i ? 1.3 : 1,
      ...a
    });
  }
  /** A short creature voice as it attacks (rate-limited so a pack doesn't become a choir). */
  playCreature(e, t = 0, s = 0, n = 1) {
    const i = this.ensureContext();
    if (!i || this.settings.sfxVolume <= 0 || i.currentTime - this.lastVoiceAt < 0.6) return;
    this.lastVoiceAt = i.currentTime;
    const a = this.settings.sfxVolume * 0.8 * n, r = i.currentTime + Math.max(0, s), c = this.panOut(i, t);
    switch (W(e)) {
      case "squeak":
        this.tone(i, { type: "triangle", f0: 1700 + Math.random() * 400, f1: 2400, at: r, dur: 0.07, gain: 0.035 * a, out: c });
        break;
      case "click":
        for (let u = 0; u < 3; u++) this.noiseBurst(i, { type: "bandpass", freq: 3e3, q: 8, gain: 0.05 * a, dur: 0.02, at: r + u * 0.035, out: c });
        break;
      case "rattle":
        for (let u = 0; u < 4; u++) this.noiseBurst(i, { type: "bandpass", freq: 1800 + u * 150, q: 5, gain: 0.04 * a, dur: 0.025, at: r + u * 0.03, out: c });
        break;
      case "grind":
        this.noiseBurst(i, { type: "lowpass", freq: 400, gain: 0.07 * a, dur: 0.25, attack: 0.05, at: r, out: c }), this.tone(i, { type: "sawtooth", f0: 55, f1: 48, at: r, dur: 0.25, gain: 0.03 * a, attack: 0.05, out: c });
        break;
      case "whisper":
        this.noiseBurst(i, { type: "bandpass", freq: 2200, sweepTo: 1300, q: 4, gain: 0.04 * a, dur: 0.3, attack: 0.08, at: r, out: c });
        break;
      case "croak":
        this.tone(i, { type: "square", f0: 140, f1: 90, at: r, dur: 0.12, gain: 0.03 * a, out: c }), this.tone(i, { type: "square", f0: 150, f1: 95, at: r + 0.16, dur: 0.14, gain: 0.03 * a, out: c });
        break;
      case "clang":
        for (const [u, m] of [[880, 0.05], [1320 * 1.07, 0.03], [2210, 0.018]])
          this.tone(i, { type: "sine", f0: u, f1: u * 0.995, at: r, dur: 1.1, gain: m * a * 2, out: c }), this.tone(i, { type: "sine", f0: u, f1: u * 0.995, at: r + 0.32, dur: 1, gain: m * a * 1.6, out: c });
        break;
      case "gurgle":
        this.tone(i, { type: "sine", f0: 110, f1: 210, at: r, dur: 0.14, gain: 0.06 * a, out: c }), this.tone(i, { type: "sine", f0: 130, f1: 240, at: r + 0.1, dur: 0.1, gain: 0.04 * a, out: c });
        break;
      default: {
        const u = i.createBiquadFilter();
        u.type = "lowpass", u.frequency.setValueAtTime(700, r), u.frequency.exponentialRampToValueAtTime(260, r + 0.22), u.connect(c), this.tone(i, { type: "sawtooth", f0: 92 + Math.random() * 20, f1: 70, at: r, dur: 0.22, gain: 0.05 * a, attack: 0.03, out: u });
      }
    }
  }
  /** Quaffing / eating: a glug or a crunch, so using an item is heard as well as seen. */
  playConsume(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const n = this.settings.sfxVolume, i = s.currentTime, a = this.panOut(s, t);
    if (e === "drink")
      for (let r = 0; r < 3; r++) this.tone(s, { type: "sine", f0: 240 + r * 30, f1: 420 + r * 40, at: i + r * 0.11, dur: 0.08, gain: 0.06 * n, out: a });
    else if (e === "eat")
      for (let r = 0; r < 3; r++) this.noiseBurst(s, { type: "bandpass", freq: 1400 + Math.random() * 600, q: 2, gain: 0.07 * n, dur: 0.05, at: i + r * 0.13, out: a });
    else
      this.noiseBurst(s, { type: "highpass", freq: 3600, sweepTo: 1800, gain: 0.04 * n, dur: 0.25, attack: 0.05, at: i, out: a }), this.tone(s, { type: "sine", f0: 523, f1: 784, at: i + 0.12, dur: 0.3, gain: 0.04 * n, attack: 0.05, out: a });
  }
  /** Phase 4: a sconce catching: a soft whoomp of air and a crackle as the old wood takes. */
  playIgnite(e = 0) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = this.settings.sfxVolume, n = t.currentTime, i = this.panOut(t, e);
    this.noiseBurst(t, { type: "lowpass", freq: 900, sweepTo: 2400, gain: 0.09 * s, dur: 0.32, attack: 0.04, at: n, out: i });
    for (let a = 0; a < 4; a++)
      this.noiseBurst(t, { type: "bandpass", freq: 2600 + Math.random() * 1800, q: 3, gain: 0.035 * s, dur: 0.03, at: n + 0.18 + a * (0.06 + Math.random() * 0.05), out: i });
  }
  /**
   * The torch gutters out: a wet hiss that falls away, a soft low gasp as the flame collapses, a last few crackles,
   * then a faint cold draught. Synthesized like every other cue, no audio files.
   */
  playExtinguish(e = 0) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = this.settings.sfxVolume, n = t.currentTime, i = this.panOut(t, e);
    this.noiseBurst(t, { type: "lowpass", freq: 520, sweepTo: 140, q: 0.9, gain: 0.11 * s, dur: 0.5, attack: 0.02, at: n, out: i }), this.noiseBurst(t, { type: "highpass", freq: 5200, sweepTo: 1400, q: 0.6, gain: 0.05 * s, dur: 1.3, attack: 0.06, at: n + 0.04, out: i });
    for (let a = 0; a < 5; a++)
      this.noiseBurst(t, { type: "bandpass", freq: 2200 + Math.random() * 2e3, q: 3, gain: (0.035 - a * 6e-3) * s, dur: 0.025, at: n + 0.12 + a * (0.12 + a * 0.05), out: i });
    this.noiseBurst(t, { type: "bandpass", freq: 320, sweepTo: 520, q: 0.7, gain: 0.03 * s, dur: 2.4, attack: 0.9, at: n + 0.5, out: i });
  }
  playDoor(e = 0) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = t.currentTime, n = this.settings.sfxVolume;
    this.creak(t, s + 0.05, 0.045 * n, e, 0.45 + Math.random() * 0.25);
    const i = t.createOscillator(), a = t.createGain();
    i.type = "triangle", i.frequency.setValueAtTime(620, s), i.frequency.exponentialRampToValueAtTime(190, s + 0.032), a.gain.setValueAtTime(0.11 * n, s), a.gain.exponentialRampToValueAtTime(1e-4, s + 0.035), i.connect(a).connect(this.sfxOut(t)), i.start(s), i.stop(s + 0.04);
    const r = t.createBiquadFilter();
    r.type = "bandpass", r.frequency.setValueAtTime(340, s + 0.025), r.frequency.linearRampToValueAtTime(520, s + 0.14), r.frequency.linearRampToValueAtTime(280, s + 0.24), r.Q.value = 3.2, r.connect(this.sfxOut(t));
    const c = t.createOscillator(), o = t.createGain();
    c.type = "sawtooth", c.frequency.setValueAtTime(98, s + 0.025), c.frequency.linearRampToValueAtTime(132, s + 0.11), c.frequency.linearRampToValueAtTime(86, s + 0.23), o.gain.setValueAtTime(1e-4, s + 0.025), o.gain.linearRampToValueAtTime(0.08 * n, s + 0.06), o.gain.linearRampToValueAtTime(0.045 * n, s + 0.15), o.gain.exponentialRampToValueAtTime(1e-4, s + 0.25), c.connect(o).connect(r), c.start(s + 0.025), c.stop(s + 0.26);
  }
  playBleedTick() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    const t = e.currentTime, s = e.createOscillator(), n = e.createGain();
    s.type = "sine", s.frequency.setValueAtTime(135, t), s.frequency.exponentialRampToValueAtTime(58, t + 0.14), n.gain.setValueAtTime(0.14 * this.settings.sfxVolume, t), n.gain.exponentialRampToValueAtTime(1e-4, t + 0.15), s.connect(n).connect(this.sfxOut(e)), s.start(t), s.stop(t + 0.16);
  }
  playHeartbeat() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    const t = e.currentTime, s = this.settings.sfxVolume;
    [0, 0.18].forEach((n, i) => {
      const a = t + n, r = e.createOscillator(), c = e.createGain();
      r.type = "sine", r.frequency.setValueAtTime(i === 0 ? 74 : 62, a), r.frequency.exponentialRampToValueAtTime(34, a + 0.12), c.gain.setValueAtTime((i === 0 ? 0.2 : 0.14) * s, a), c.gain.exponentialRampToValueAtTime(1e-4, a + 0.14), r.connect(c).connect(this.sfxOut(e)), r.start(a), r.stop(a + 0.15);
    });
  }
  playBossIntro(e) {
    this.playBossChamberStinger(e), e && this.playGuardian(e, "enter");
  }
  /** A guardian's own voice (guardianVoices.ts). False when this creature has none, so the caller can use a plain cue. */
  playGuardian(e, t, s, n = 0) {
    const i = U(e, t, s);
    if (!i) return !1;
    const a = this.ensureContext();
    if (!a || this.settings.sfxVolume <= 0) return !0;
    const r = a.currentTime, c = this.settings.sfxVolume, o = this.mixer ? this.mixer.route({ bus: "enemyCombat", pan: n, distance: 0, isPlayer: !1, reverbSend: 0.4 }) : this.panOut(a, n);
    for (const u of i.notes) {
      const m = a.createOscillator(), f = a.createGain(), p = r + u.at;
      m.type = u.wave, m.frequency.setValueAtTime(Math.max(20, u.from), p), m.frequency.exponentialRampToValueAtTime(Math.max(20, u.to), p + u.dur), f.gain.setValueAtTime(1e-4, p), f.gain.linearRampToValueAtTime(u.gain * c, p + Math.min(0.05, u.dur / 3)), f.gain.exponentialRampToValueAtTime(1e-4, p + u.dur), m.connect(f).connect(o), m.start(p), m.stop(p + u.dur + 0.03);
    }
    for (const u of i.hiss) this.noiseBurst(a, { type: u.type, freq: u.freq, sweepTo: u.to, gain: u.gain * c, dur: u.dur, at: r + u.at, out: o });
    return !0;
  }
  /**
   * Dramatic brass & percussion stinger when entering a boss chamber (#78).
   */
  playBossChamberStinger(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const n = s.currentTime, i = this.settings.sfxVolume, a = this.mixer ? this.mixer.route({ bus: "music", pan: t, isPlayer: !0, reverbSend: 0.55 }) : this.panOut(s, t), r = s.createBiquadFilter();
    r.type = "lowpass", r.frequency.setValueAtTime(280, n), r.frequency.exponentialRampToValueAtTime(1600, n + 0.28), r.frequency.exponentialRampToValueAtTime(620, n + 1.3), r.connect(a);
    const c = e && /warden|lich|king/i.test(e) ? 65.41 : 73.42;
    [c, c * 1.5, c * 2, c * 2.12].forEach((m, f) => {
      const p = s.createOscillator(), d = s.createGain();
      p.type = "sawtooth", p.frequency.setValueAtTime(m, n), d.gain.setValueAtTime(1e-4, n), d.gain.linearRampToValueAtTime((f === 3 ? 0.05 : 0.095) * i, n + 0.09), d.gain.exponentialRampToValueAtTime(1e-4, n + 1.35), p.connect(d).connect(r), p.start(n), p.stop(n + 1.4);
    });
    const o = s.createOscillator(), u = s.createGain();
    o.type = "sine", o.frequency.setValueAtTime(135, n), o.frequency.exponentialRampToValueAtTime(42, n + 0.35), u.gain.setValueAtTime(1e-4, n), u.gain.linearRampToValueAtTime(0.24 * i, n + 0.01), u.gain.exponentialRampToValueAtTime(1e-4, n + 0.55), o.connect(u).connect(a), o.start(n), o.stop(n + 0.58), this.noiseBurst(s, { type: "highpass", freq: 1800, gain: 0.09 * i, dur: 0.45, attack: 5e-3, at: n, out: a });
  }
  /**
   * Escalating brass & percussion stinger when a boss triggers a phase shift (#78).
   */
  playBossPhaseTransition(e = 2, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const n = s.currentTime, i = this.settings.sfxVolume, a = this.mixer ? this.mixer.route({ bus: "music", pan: t, isPlayer: !0, reverbSend: 0.6 }) : this.panOut(s, t), c = 73.42 * (1 + (Math.max(1, Math.min(4, e)) - 1) * 0.12), o = s.createBiquadFilter();
    o.type = "lowpass", o.frequency.setValueAtTime(400, n), o.frequency.exponentialRampToValueAtTime(2200, n + 0.22), o.connect(a);
    for (let u = 0; u < 2; u++) {
      const m = n + u * 0.14, f = s.createOscillator(), p = s.createGain();
      f.type = "sine", f.frequency.setValueAtTime(150 + u * 20, m), f.frequency.exponentialRampToValueAtTime(44, m + 0.28), p.gain.setValueAtTime(1e-4, m), p.gain.linearRampToValueAtTime(0.22 * i, m + 8e-3), p.gain.exponentialRampToValueAtTime(1e-4, m + 0.38), f.connect(p).connect(a), f.start(m), f.stop(m + 0.4);
    }
    [c, c * 1.25, c * 1.5, c * 2].forEach((u, m) => {
      const f = n + m * 0.07, p = s.createOscillator(), d = s.createGain();
      p.type = "sawtooth", p.frequency.setValueAtTime(u, f), d.gain.setValueAtTime(1e-4, f), d.gain.linearRampToValueAtTime(0.095 * i, f + 0.04), d.gain.exponentialRampToValueAtTime(1e-4, f + 0.75), p.connect(d).connect(o), p.start(f), p.stop(f + 0.78);
    }), this.noiseBurst(s, { type: "bandpass", freq: 2400, q: 1.5, gain: 0.08 * i, dur: 0.35, attack: 4e-3, at: n + 0.14, out: a });
  }
  playDeath(e = !1) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = t.currentTime, n = this.settings.sfxVolume;
    if (e)
      [246.94, 220, 185, 130.81].forEach((a, r) => {
        const c = s + r * 0.12, o = t.createOscillator(), u = t.createGain();
        o.type = "triangle", o.frequency.setValueAtTime(a, c), u.gain.setValueAtTime(0.16 * n, c), u.gain.exponentialRampToValueAtTime(1e-4, c + 0.35), o.connect(u).connect(this.sfxOut(t)), o.start(c), o.stop(c + 0.36);
      });
    else {
      const i = t.createOscillator(), a = t.createGain();
      i.type = "triangle", i.frequency.setValueAtTime(175, s), i.frequency.exponentialRampToValueAtTime(48, s + 0.22), a.gain.setValueAtTime(0.16 * n, s), a.gain.exponentialRampToValueAtTime(1e-4, s + 0.24), i.connect(a).connect(this.sfxOut(t)), i.start(s), i.stop(s + 0.25);
    }
  }
  playPickup() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    const t = e.currentTime, s = e.createOscillator(), n = e.createGain();
    s.type = "triangle", s.frequency.setValueAtTime(520, t), s.frequency.setValueAtTime(780, t + 0.05), n.gain.setValueAtTime(0.12 * this.settings.sfxVolume, t), n.gain.exponentialRampToValueAtTime(1e-4, t + 0.15), s.connect(n).connect(this.sfxOut(e)), s.start(t), s.stop(t + 0.16);
  }
  /**
   * Inventory overhaul: a rare find. Restrained: Rare gets a soft two-note lift, Epic a third note, Legendary and
   * Mythic a low bell under it. Rank 0–1 use the plain pickup.
   */
  playRareFind(e) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = e >= 4 ? [523.25, 783.99, 1046.5, 1318.5] : e >= 3 ? [587.33, 880, 1174.66] : [659.25, 987.77], n = (e >= 4 ? 0.13 : 0.1) * this.settings.sfxVolume;
    if (s.forEach((i, a) => {
      const r = t.currentTime + a * 0.07, c = t.createOscillator(), o = t.createGain();
      c.type = "sine", c.frequency.setValueAtTime(i, r), o.gain.setValueAtTime(n, r), o.gain.exponentialRampToValueAtTime(1e-4, r + 0.4), c.connect(o).connect(this.sfxOut(t)), c.start(r), c.stop(r + 0.42);
    }), e >= 4) {
      const i = t.currentTime, a = t.createOscillator(), r = t.createGain();
      a.type = "triangle", a.frequency.setValueAtTime(e >= 5 ? 130.81 : 174.61, i), r.gain.setValueAtTime(0.09 * this.settings.sfxVolume, i), r.gain.exponentialRampToValueAtTime(1e-4, i + 1.1), a.connect(r).connect(this.sfxOut(t)), a.start(i), a.stop(i + 1.15);
    }
  }
  playLevelUp() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    const t = [440, 554.37, 659.25, 880, 1108.73];
    t.forEach((s, n) => {
      const i = e.currentTime + n * 0.065, a = e.createOscillator(), r = e.createGain();
      a.type = n === t.length - 1 ? "sine" : "triangle", a.frequency.setValueAtTime(s, i), r.gain.setValueAtTime(0.14 * this.settings.sfxVolume, i), r.gain.exponentialRampToValueAtTime(1e-4, i + 0.3), a.connect(r).connect(this.sfxOut(e)), a.start(i), a.stop(i + 0.32);
    });
  }
  playUpgradeChime() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    [587.33, 880, 1174.66].forEach((s, n) => {
      const i = e.currentTime + n * 0.06, a = e.createOscillator(), r = e.createGain();
      a.type = "sine", a.frequency.setValueAtTime(s, i), r.gain.setValueAtTime(0.15 * this.settings.sfxVolume, i), r.gain.exponentialRampToValueAtTime(1e-4, i + 0.35), a.connect(r).connect(this.sfxOut(e)), a.start(i), a.stop(i + 0.36);
    });
  }
  playWandZap(e, t = 0) {
    if (!this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0) return;
    const n = ne(e);
    w(this.mixer, n, { pan: t, isPlayer: !0, intensity: 1.05 });
  }
  playRegionEnter() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    [220, 277.18, 329.63].forEach((s, n) => {
      const i = e.currentTime + n * 0.08, a = e.createOscillator(), r = e.createGain();
      a.type = "triangle", a.frequency.setValueAtTime(s, i), r.gain.setValueAtTime(0.09 * this.settings.sfxVolume, i), r.gain.exponentialRampToValueAtTime(1e-4, i + 0.75), a.connect(r).connect(this.sfxOut(e)), a.start(i), a.stop(i + 0.78);
    });
  }
  playBossTelegraph(e = 0, t, s = 0) {
    this.playEnemyWindup(t ? I(t) : "generic", e, s);
  }
  /**
   * Directional, recognizable wind-up signatures for major enemy telegraphs (#73).
   */
  playEnemyWindup(e, t = 0, s = 0) {
    const n = this.ensureContext();
    if (!n || this.settings.sfxVolume <= 0) return;
    const i = e === "charge" || e === "slam" || e === "leap" || e === "spell" || e === "breath" || e === "snipe" || e === "spin" || e === "summon" || e === "generic" ? e : I(e), a = n.currentTime, r = this.settings.sfxVolume, c = this.mixer ? this.mixer.route({ bus: "enemyCombat", pan: t, distance: s, isPlayer: !1, reverbSend: 0.45 }) : this.panOut(n, t);
    switch (i) {
      case "charge": {
        const o = n.createOscillator(), u = n.createGain();
        o.type = "sawtooth", o.frequency.setValueAtTime(85, a), o.frequency.exponentialRampToValueAtTime(240, a + 0.34), u.gain.setValueAtTime(1e-4, a), u.gain.linearRampToValueAtTime(0.14 * r, a + 0.06), u.gain.exponentialRampToValueAtTime(1e-4, a + 0.36), o.connect(u).connect(c), o.start(a), o.stop(a + 0.38), this.noiseBurst(n, { type: "bandpass", freq: 520, sweepTo: 1800, q: 2.2, gain: 0.1 * r, dur: 0.32, attack: 0.04, at: a, out: c });
        break;
      }
      case "slam": {
        const o = n.createOscillator(), u = n.createGain();
        o.type = "triangle", o.frequency.setValueAtTime(140, a), o.frequency.exponentialRampToValueAtTime(52, a + 0.38), u.gain.setValueAtTime(1e-4, a), u.gain.linearRampToValueAtTime(0.18 * r, a + 0.08), u.gain.exponentialRampToValueAtTime(1e-4, a + 0.4), o.connect(u).connect(c), o.start(a), o.stop(a + 0.42), this.noiseBurst(n, { type: "lowpass", freq: 380, gain: 0.12 * r, dur: 0.25, attack: 0.05, at: a, out: c });
        break;
      }
      case "leap": {
        const o = n.createOscillator(), u = n.createGain();
        o.type = "sine", o.frequency.setValueAtTime(260, a), o.frequency.exponentialRampToValueAtTime(780, a + 0.24), u.gain.setValueAtTime(1e-4, a), u.gain.linearRampToValueAtTime(0.14 * r, a + 0.03), u.gain.exponentialRampToValueAtTime(1e-4, a + 0.26), o.connect(u).connect(c), o.start(a), o.stop(a + 0.28);
        break;
      }
      case "spell": {
        [440, 659.25, 880].forEach((o, u) => {
          const m = n.createOscillator(), f = n.createGain();
          m.type = "sine", m.frequency.setValueAtTime(o, a + u * 0.04), m.frequency.exponentialRampToValueAtTime(o * 1.25, a + 0.32), f.gain.setValueAtTime(1e-4, a + u * 0.04), f.gain.linearRampToValueAtTime(0.08 * r, a + u * 0.04 + 0.04), f.gain.exponentialRampToValueAtTime(1e-4, a + 0.36), m.connect(f).connect(c), m.start(a + u * 0.04), m.stop(a + 0.38);
        });
        break;
      }
      case "breath": {
        this.noiseBurst(n, { type: "bandpass", freq: 420, sweepTo: 2400, q: 2.8, gain: 0.14 * r, dur: 0.42, attack: 0.12, at: a, out: c });
        break;
      }
      case "snipe": {
        const o = n.createOscillator(), u = n.createGain();
        o.type = "triangle", o.frequency.setValueAtTime(1180, a), o.frequency.exponentialRampToValueAtTime(1760, a + 0.18), u.gain.setValueAtTime(1e-4, a), u.gain.linearRampToValueAtTime(0.11 * r, a + 0.015), u.gain.exponentialRampToValueAtTime(1e-4, a + 0.24), o.connect(u).connect(c), o.start(a), o.stop(a + 0.26);
        break;
      }
      case "spin": {
        for (let o = 0; o < 3; o++)
          this.noiseBurst(n, { type: "bandpass", freq: 900 + o * 240, q: 2, gain: 0.09 * r, dur: 0.09, attack: 0.01, at: a + o * 0.09, out: c });
        break;
      }
      case "summon": {
        [196, 293.66].forEach((o) => {
          const u = n.createOscillator(), m = n.createGain();
          u.type = "triangle", u.frequency.setValueAtTime(o, a), m.gain.setValueAtTime(1e-4, a), m.gain.linearRampToValueAtTime(0.09 * r, a + 0.1), m.gain.exponentialRampToValueAtTime(1e-4, a + 0.48), u.connect(m).connect(c), u.start(a), u.stop(a + 0.5);
        });
        break;
      }
      default: {
        const o = n.createOscillator(), u = n.createGain();
        o.type = "sawtooth", o.frequency.setValueAtTime(95, a), o.frequency.linearRampToValueAtTime(60, a + 0.32), u.gain.setValueAtTime(0.16 * r, a), u.gain.exponentialRampToValueAtTime(1e-4, a + 0.34), o.connect(u).connect(c), o.start(a), o.stop(a + 0.35);
        break;
      }
    }
  }
  // ---- Event sounds added in the polish pass: every SimEvent that matters now makes a sound ----
  /** A short run of oscillator notes, `step` seconds apart; the base of most stings below. */
  notes(e, t = {}) {
    const s = this.ensureContext(), n = t.vol ?? this.settings.sfxVolume;
    if (!s || n <= 0) return;
    const i = this.panOut(s, t.pan);
    e.forEach((a, r) => {
      const c = s.currentTime + r * (t.step ?? 0.07), o = t.dur ?? 0.2, u = s.createOscillator(), m = s.createGain();
      u.type = t.type ?? "triangle", u.frequency.setValueAtTime(a, c), t.glideTo && u.frequency.exponentialRampToValueAtTime(t.glideTo, c + o), m.gain.setValueAtTime(1e-4, c), m.gain.linearRampToValueAtTime((t.gain ?? 0.12) * n, c + 8e-3), m.gain.exponentialRampToValueAtTime(1e-4, c + o), u.connect(m).connect(i), u.start(c), u.stop(c + o + 0.02);
    });
  }
  playTrap(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const n = this.settings.sfxVolume;
    this.noiseBurst(s, { type: "highpass", freq: 2400, gain: 0.22 * n, dur: 0.05, pan: t }), e === "fire" ? this.noiseBurst(s, { type: "lowpass", freq: 900, sweepTo: 3e3, gain: 0.3 * n, dur: 0.5, attack: 0.03, pan: t }) : e === "alarm" ? this.notes([880, 660, 880, 660], { type: "square", dur: 0.12, step: 0.14, gain: 0.08, pan: t }) : e === "chilling" ? this.notes([1500, 1200], { type: "sine", dur: 0.35, step: 0.05, gain: 0.08, pan: t }) : e === "toxic_vent" ? this.noiseBurst(s, { type: "bandpass", freq: 500, q: 0.8, gain: 0.25 * n, dur: 0.7, attack: 0.08, pan: t }) : this.notes([300], { type: "sawtooth", dur: 0.12, glideTo: 120, gain: 0.1, pan: t });
  }
  /** The regions' own mechanics (core/regionMechanics.ts): water taking hold, a gate, a crystal, a bell, a breath of fire. */
  playWorks(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const n = this.settings.sfxVolume;
    e === "sweep" ? this.noiseBurst(s, { type: "bandpass", freq: 520, sweepTo: 260, q: 0.7, gain: 0.16 * n, dur: 0.55, attack: 0.12, pan: t }) : e === "gate_down" ? (this.noiseBurst(s, { type: "highpass", freq: 1900, gain: 0.14 * n, dur: 0.22, pan: t }), this.noiseBurst(s, { type: "lowpass", freq: 700, sweepTo: 90, gain: 0.45 * n, dur: 0.5, pan: t, at: s.currentTime + 0.2 }), this.notes([196, 131], { type: "triangle", dur: 0.5, step: 0.2, gain: 0.12, pan: t })) : e === "gate_up" ? this.noiseBurst(s, { type: "bandpass", freq: 900, sweepTo: 1300, q: 5, gain: 0.12 * n, dur: 0.7, attack: 0.1, pan: t }) : e === "gate_broken" ? this.playImpact("metal", !0, t, 0, !0) : e === "crystal" ? this.notes([1318.5, 1975.5], { type: "sine", dur: 0.9, step: 0.08, gain: 0.035, pan: t }) : e === "odd" ? (this.noiseBurst(s, { type: "lowpass", freq: 220, sweepTo: 70, gain: 0.2 * n, dur: 1.6, attack: 0.5, pan: t }), this.notes([98, 92.5], { type: "sine", dur: 1.8, step: 0.3, gain: 0.07, pan: t })) : e === "watcher" ? this.notes([392, 392, 370], { type: "triangle", dur: 1.3, step: 0.42, gain: 0.12, pan: t }) : this.noiseBurst(s, { type: "lowpass", freq: 500, sweepTo: 2200, gain: 0.2 * n, dur: 0.45, attack: 0.05, pan: t });
  }
  playExplosion(e = 0, t = !1) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const n = this.settings.sfxVolume;
    this.noiseBurst(s, { type: "lowpass", freq: 1800, sweepTo: 120, gain: (t ? 0.55 : 0.42) * n, dur: t ? 0.9 : 0.6, attack: 6e-3, pan: e }), this.notes([90], { type: "sine", dur: 0.5, glideTo: 35, gain: 0.3, pan: e }), this.duck(0.3, 300);
  }
  playChestOpen() {
    const e = this.ensureContext();
    !e || this.settings.sfxVolume <= 0 || (this.noiseBurst(e, { type: "bandpass", freq: 700, sweepTo: 400, q: 3, gain: 0.14 * this.settings.sfxVolume, dur: 0.22 }), this.notes([659.25, 830.61, 987.77, 1318.5], { type: "sine", dur: 0.32, step: 0.05, gain: 0.08 }));
  }
  /** A foe spotted you: a sharp two-note "!" so you hear danger before you see it. */
  playAlert(e = 0) {
    this.notes([740, 988], { type: "square", dur: 0.09, step: 0.07, gain: 0.06, pan: e });
  }
  /** A foe caught something but isn't sure: one soft, low note, well under the alarm of being spotted. */
  playGlimpse(e = 0) {
    this.notes([330], { type: "triangle", dur: 0.12, step: 0.07, gain: 0.035, pan: e });
  }
  playStairs(e = !0) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = this.settings.sfxVolume;
    for (let n = 0; n < 4; n++)
      this.noiseBurst(t, { type: "lowpass", freq: 500 - n * 60, gain: 0.16 * s, dur: 0.09, at: t.currentTime + n * 0.11 });
    this.notes(e ? [392, 329.63, 261.63] : [261.63, 329.63, 392], { type: "triangle", dur: 0.5, step: 0.12, gain: 0.07 });
  }
  playHeal(e = 0) {
    this.notes([523.25, 659.25, 783.99], { type: "sine", dur: 0.4, step: 0.06, gain: 0.08, pan: e });
  }
  playThrow(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const n = this.settings.sfxVolume;
    e === "arrow" ? this.noiseBurst(s, { type: "highpass", freq: 3e3, sweepTo: 1200, gain: 0.12 * n, dur: 0.18, pan: t }) : e === "fire" ? this.noiseBurst(s, { type: "lowpass", freq: 1200, sweepTo: 400, gain: 0.2 * n, dur: 0.3, pan: t }) : this.noiseBurst(s, { type: "bandpass", freq: 1400, sweepTo: 600, q: 1.2, gain: 0.14 * n, dur: 0.2, pan: t });
  }
  playLightning(e = 0) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || w(this.mixer, "lightning", { pan: e, intensity: 1.15 });
  }
  playSearch(e) {
    this.notes(e > 0 ? [440, 660, 880] : [440], { type: "sine", dur: e > 0 ? 0.3 : 0.18, step: 0.07, gain: 0.05 });
  }
  /** Worn gear answering: two soft notes, pitched by its theme, and never more than one of them a third of a second. */
  playGearTrigger(e) {
    const t = performance.now();
    if (t - this.gearToneAt < 350) return;
    this.gearToneAt = t;
    const s = { light: 523, dark: 196, heavy: 147, precision: 784, defence: 294, elemental: 622, consumable: 440, mind: 233, resource: 392 }[e] ?? 392;
    this.notes([s, s * 1.5], { type: "triangle", dur: 0.16, step: 0.05, gain: 0.028 });
  }
  playStatus(e, t = 0) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || (e === "poison" || e === "corrosion" ? w(this.mixer, "poison", { pan: t, intensity: 0.7 }) : e === "burning" ? w(this.mixer, "fire", { pan: t, intensity: 0.65 }) : e === "slow" || e === "crippled" || e === "rooted" ? w(this.mixer, "ice", { pan: t, intensity: 0.6 }) : e === "paralysis" ? w(this.mixer, "lightning", { pan: t, intensity: 0.6 }) : e === "weakness" || e === "vulnerable" || e === "terror" ? w(this.mixer, "dark", { pan: t, intensity: 0.6 }) : e === "haste" || e === "barkskin" || e === "shielding" || e === "invisibility" ? w(this.mixer, "holy", { pan: t, intensity: 0.55 }) : w(this.mixer, "arcane", { pan: t, intensity: 0.5 }));
  }
  /** Coins picked up: a small pile clinks twice, a hoard spills. */
  playCoins(e = 30, t = !1) {
    const s = [1568, 2093, 1760, 2349, 1976, 2637, 2217, 2794], n = t ? 8 : e >= 60 ? 5 : e >= 25 ? 3 : 2;
    this.notes(s.slice(0, n), { type: "triangle", dur: 0.12, step: 0.045, gain: 0.06 }), t && this.notes([523.25, 783.99], { type: "sine", dur: 0.5, step: 0.12, gain: 0.05 });
  }
  /** Coin across the counter: out (falling clinks and a soft knock), in (rising), or paid for work (a hammer tap). */
  playTrade(e) {
    const t = e === "sell" ? [1318.5, 1760, 2093] : e === "buy" ? [2093, 1568] : [1760, 1318.5];
    this.notes(t, { type: "triangle", dur: 0.1, step: 0.05, gain: 0.05 }), e !== "sell" && this.notes([e === "service" ? 392 : 165], { type: "sine", dur: 0.16, gain: 0.06 });
  }
  /** A merchant found: a warm two-note greeting over a soft bell. */
  playMerchantMet(e = "quartermaster") {
    const t = F[e] ?? F.quartermaster;
    this.notes(t.notes, { type: t.type, dur: t.dur, step: t.step, gain: 0.07 }), this.notes([t.over], { type: "triangle", dur: 0.4, gain: 0.03 });
  }
  /** Run won: a bright rising fanfare over the music. */
  playVictorySting() {
    this.notes([523.25, 659.25, 783.99, 1046.5], { type: "triangle", dur: 0.5, step: 0.14, gain: 0.14 }), this.notes([261.63, 392, 523.25], { type: "sine", dur: 1.4, step: 0.14, gain: 0.08 });
  }
  /** A run that ended well: a phrase for each way it can (endings.ts moods), slow enough to read over. */
  playEnding(e) {
    const t = {
      dawn: { line: [261.63, 329.63, 392, 523.25, 659.25, 783.99], bass: [130.81, 196], step: 0.42, type: "triangle" },
      night: { line: [293.66, 277.18, 220, 207.65, 146.83], bass: [73.42, 69.3], step: 0.75, type: "sine" },
      still: { line: [440, 392, 349.23, 392, 293.66, 261.63], bass: [87.31, 130.81], step: 0.6, type: "sine" },
      ember: { line: [220, 261.63, 246.94, 329.63, 293.66], bass: [110, 98], step: 0.58, type: "sine" },
      gold: { line: [392, 493.88, 587.33, 783.99, 739.99, 783.99], bass: [196, 146.83], step: 0.34, type: "triangle" }
    }[e];
    e === "night" && this.playExtinguish(), this.notes(t.line, { type: t.type, dur: 1.5, step: t.step, gain: 0.09 }), this.notes(t.bass, { type: "sine", dur: 3.4, step: t.step * 2.5, gain: 0.08 });
  }
  /** Run lost: a falling minor line, low and slow. */
  playDefeatSting() {
    this.notes([392, 349.23, 311.13, 261.63], { type: "sine", dur: 0.7, step: 0.32, gain: 0.12 }), this.notes([98], { type: "triangle", dur: 2, gain: 0.08 });
  }
  playUI() {
    this.playSpatialUI(0, "confirm");
  }
  /**
   * Spatialized UI feedback chime routed through the UI bus with stereo panning (#76).
   */
  playSpatialUI(e = 0, t = "confirm") {
    const s = this.ensureContext();
    if (!s || this.settings.uiVolume <= 0) return;
    const n = s.currentTime, i = this.settings.uiVolume, a = this.mixer ? this.mixer.route({ bus: "ui", pan: e, isPlayer: !0, reverbSend: 0 }) : this.panOut(s, e), r = {
      hover: { freqs: [780], dur: 0.03, gain: 0.045, type: "sine" },
      confirm: { freqs: [640, 880], dur: 0.045, gain: 0.065, type: "sine" },
      alert: { freqs: [880, 1174.66], dur: 0.08, gain: 0.08, type: "triangle" },
      back: { freqs: [520, 390], dur: 0.045, gain: 0.055, type: "sine" }
    }[t];
    r.freqs.forEach((c, o) => {
      const u = n + o * 0.035, m = s.createOscillator(), f = s.createGain();
      m.type = r.type, m.frequency.setValueAtTime(c, u), f.gain.setValueAtTime(r.gain * i, u), f.gain.exponentialRampToValueAtTime(1e-4, u + r.dur), m.connect(f).connect(a), m.start(u), m.stop(u + r.dur + 0.01);
    });
  }
  /**
   * Spatialized loot drop chime when items hit the floor, differentiating Common vs. Rare vs. Mythic (#76).
   */
  playLootDrop(e, t = 0, s = 0) {
    const n = this.ensureContext();
    if (!n || this.settings.sfxVolume <= 0) return;
    const i = oe(e), a = n.currentTime, r = this.settings.sfxVolume, c = this.mixer ? this.mixer.route({ bus: "ui", pan: t, distance: s, isPlayer: !1, reverbSend: i >= 2 ? 0.35 : 0.1 }) : this.panOut(n, t);
    if (i === 0) {
      const p = n.createOscillator(), d = n.createGain();
      p.type = "triangle", p.frequency.setValueAtTime(480, a), p.frequency.exponentialRampToValueAtTime(340, a + 0.06), d.gain.setValueAtTime(0.065 * r, a), d.gain.exponentialRampToValueAtTime(1e-4, a + 0.08), p.connect(d).connect(c), p.start(a), p.stop(a + 0.09);
      return;
    }
    const o = {
      1: [587.33, 880],
      // Uncommon
      2: [659.25, 987.77, 1318.51],
      // Rare
      3: [587.33, 880, 1174.66, 1760],
      // Epic
      4: [523.25, 783.99, 1046.5, 1318.51, 1567.98],
      // Legendary
      5: [523.25, 783.99, 1046.5, 1318.51, 1567.98, 2093]
      // Mythic
    }, u = o[i] ?? o[2], m = i >= 4 ? 0.055 : 0.065, f = (i >= 4 ? 0.11 : i >= 2 ? 0.085 : 0.07) * r;
    if (u.forEach((p, d) => {
      const y = a + d * m, T = n.createOscillator(), b = n.createGain();
      T.type = "sine", T.frequency.setValueAtTime(p, y), b.gain.setValueAtTime(1e-4, y), b.gain.linearRampToValueAtTime(f, y + 8e-3), b.gain.exponentialRampToValueAtTime(1e-4, y + (i >= 4 ? 0.55 : 0.32)), T.connect(b).connect(c), T.start(y), T.stop(y + (i >= 4 ? 0.58 : 0.35));
    }), i >= 4) {
      const p = n.createOscillator(), d = n.createGain();
      p.type = "triangle", p.frequency.setValueAtTime(i >= 5 ? 130.81 : 174.61, a), d.gain.setValueAtTime(1e-4, a), d.gain.linearRampToValueAtTime(0.095 * r, a + 0.015), d.gain.exponentialRampToValueAtTime(1e-4, a + 0.95), p.connect(d).connect(c), p.start(a), p.stop(a + 1);
    }
  }
  /**
   * Optional audio-only stereo panning accessibility cues for nearby doors, stairs, and hazards (#79).
   */
  playAccessibilityCue(e, t = 0, s = 1) {
    if (!this.settings.accessibilityCuesEnabled) return;
    const n = this.ensureContext();
    if (!n || this.settings.uiVolume <= 0) return;
    const i = n.currentTime, a = this.settings.uiVolume, r = this.mixer ? this.mixer.route({ bus: "ui", pan: t, distance: Math.max(0, s - 1), isPlayer: !1, reverbSend: 0 }) : this.panOut(n, t);
    e === "door" ? [0, 0.08].forEach((c) => {
      const o = i + c, u = n.createOscillator(), m = n.createGain();
      u.type = "triangle", u.frequency.setValueAtTime(320, o), u.frequency.exponentialRampToValueAtTime(160, o + 0.05), m.gain.setValueAtTime(0.08 * a, o), m.gain.exponentialRampToValueAtTime(1e-4, o + 0.06), u.connect(m).connect(r), u.start(o), u.stop(o + 0.07);
    }) : e === "stairs_down" || e === "stairs_up" || e === "exit" ? (e === "stairs_down" ? [659.25, 523.25, 392] : [392, 523.25, 659.25]).forEach((o, u) => {
      const m = i + u * 0.065, f = n.createOscillator(), p = n.createGain();
      f.type = "sine", f.frequency.setValueAtTime(o, m), p.gain.setValueAtTime(0.065 * a, m), p.gain.exponentialRampToValueAtTime(1e-4, m + 0.12), f.connect(p).connect(r), f.start(m), f.stop(m + 0.13);
    }) : [0, 0.11].forEach((c) => {
      const o = i + c, u = n.createOscillator(), m = n.createGain();
      u.type = "sawtooth", u.frequency.setValueAtTime(e === "lava" ? 240 : 480, o), m.gain.setValueAtTime(0.055 * a, o), m.gain.exponentialRampToValueAtTime(1e-4, o + 0.075), u.connect(m).connect(r), u.start(o), u.stop(o + 0.085);
    });
  }
  /** Batch-trigger nearby accessibility cues with per-kind cooldown throttling (#79). */
  playNearbyAccessibilityCues(e, t = 1400) {
    if (!this.settings.accessibilityCuesEnabled) return;
    const s = Date.now();
    for (const n of e) {
      const i = `${n.kind}:${Math.round(n.pan * 2)}`, a = this.accessibilityCooldown.get(i) ?? 0;
      s - a < t || (this.accessibilityCooldown.set(i, s), this.playAccessibilityCue(n.kind, n.pan, n.distance));
    }
  }
  /** The renderer's picture of the hero's surroundings: drives crackle, echo, wind, biome reverb and distant cues. */
  setSurroundings(e) {
    this.surroundings = e;
    const t = this.ctx;
    if (!t || t.state !== "running") return;
    this.mixer?.setAcoustics(this.region, e.space, e.theme === "lava" || this.region === "halls", e.theme);
    const s = t.currentTime, n = e.theme === "gaol_corridor" || this.region === "prison" && e.space < 0.35, i = n ? 0.055 : 0.07 + e.space * 0.13, a = n ? 0.1 : 0.18 + e.space * 0.24, r = n ? 0.09 : 0.16 + e.space * 0.26;
    this.echoDelay && this.echoFb && this.echoIn && (this.echoDelay.delayTime.setTargetAtTime(i, s, 0.4), this.echoFb.gain.setTargetAtTime(a, s, 0.4), this.echoIn.gain.setTargetAtTime(r, s, 0.4)), this.updateWind(), this.updateLandmarkBed();
  }
  hushed() {
    return this.surroundings.landmark === "hush" && (this.surroundings.landmarkNear ?? 0) > 0.25;
  }
  /**
   * A found landmark's own sound while the hero is near it: falling water, wind through iron, the slow breath behind
   * the Heart Gate, a held choir note. Chimes and the drowned bell sound now and then instead of looping. Only what
   * has been found plays, so a sound never gives away a place before it is seen.
   */
  updateLandmarkBed() {
    const e = this.ctx;
    if (!e || e.state !== "running") return;
    const t = this.surroundings, s = this.settings.muted ? 0 : this.settings.ambienceVolume, n = t.landmark ? t.landmarkNear ?? 0 : 0, i = n > 0 ? t.landmark ?? "" : "", a = e.currentTime, r = i === "falls" || i === "wind" || i === "breath" || i === "choir";
    if (r && i !== this.lmKind && this.stopLandmarkBed(), r && !this.lmGain) {
      if (this.lmGain = e.createGain(), this.lmGain.gain.value = 0, this.lmPan = e.createStereoPanner(), this.lmFilter = e.createBiquadFilter(), this.lmFilter.connect(this.lmGain).connect(this.lmPan).connect(this.sfxOut(e)), i === "choir") {
        this.lmFilter.type = "bandpass", this.lmFilter.frequency.value = 620, this.lmFilter.Q.value = 2.2;
        for (const c of [146.8, 147.5, 220.2]) {
          const o = e.createOscillator();
          o.type = "sawtooth", o.frequency.value = c, o.connect(this.lmFilter), o.start(), this.lmVoices.push(o);
        }
      } else
        this.lmSrc = e.createBufferSource(), this.lmSrc.buffer = this.noise(e), this.lmSrc.loop = !0, this.lmFilter.type = i === "falls" ? "lowpass" : i === "wind" ? "bandpass" : "lowpass", this.lmFilter.frequency.value = i === "falls" ? 1400 : i === "wind" ? 540 : 240, this.lmFilter.Q.value = i === "wind" ? 6 : 0.7, this.lmSrc.connect(this.lmFilter), this.lmSrc.start(), i === "breath" && (this.lmLfo = e.createOscillator(), this.lmLfo.frequency.value = 0.11, this.lmLfoGain = e.createGain(), this.lmLfoGain.gain.value = 0, this.lmLfo.connect(this.lmLfoGain).connect(this.lmGain.gain), this.lmLfo.start());
      this.lmKind = i;
    }
    if (this.lmGain && this.lmPan) {
      const c = { falls: 0.09, wind: 0.035, breath: 0.07, choir: 0.012 }[this.lmKind] ?? 0, o = r ? c * s * n * n : 0;
      this.lmGain.gain.setTargetAtTime(this.lmKind === "breath" ? o * 0.5 : o, a, 0.8), this.lmLfoGain && this.lmLfoGain.gain.setTargetAtTime(o * 0.5, a, 0.8), this.lmPan.pan.setTargetAtTime(Math.max(-1, Math.min(1, t.landmarkPan ?? 0)), a, 0.3), !r && this.lmGain.gain.value < 5e-4 && this.stopLandmarkBed();
    }
    if (i === "chime" && Math.random() < 0.25 * n) {
      const c = [1568, 1760, 2093, 2349][Math.floor(Math.random() * 4)];
      this.notes([c, c * 1.5], { type: "sine", dur: 1.4, step: 0.18, gain: 0.03 * n, pan: t.landmarkPan, vol: s });
    }
    i === "bell" && Math.random() < 0.05 * n && this.notes([82.4, 164.8], { type: "sine", dur: 3.2, step: 0, gain: 0.05 * n, pan: t.landmarkPan, vol: s });
  }
  stopLandmarkBed() {
    for (const e of [this.lmSrc, this.lmLfo, ...this.lmVoices])
      try {
        e?.stop();
      } catch {
      }
    this.lmGain?.disconnect(), this.lmSrc = null, this.lmLfo = null, this.lmLfoGain = null, this.lmVoices = [], this.lmGain = null, this.lmPan = null, this.lmFilter = null, this.lmKind = "";
  }
  /** Something found: a landmark gets a low swell; a journal entry a soft two-note pluck. */
  playDiscovery(e) {
    const t = this.ensureContext();
    if (!t || this.settings.muted) return;
    const s = Math.max(this.settings.sfxVolume, this.settings.ambienceVolume);
    if (e) {
      const n = t.currentTime;
      for (const [i, a] of [[110, 0.05], [164.8, 0.035], [329.6, 0.012]]) {
        const r = t.createOscillator();
        r.type = "sine", r.frequency.value = i;
        const c = t.createGain();
        c.gain.setValueAtTime(1e-4, n), c.gain.linearRampToValueAtTime(a * s, n + 1.4), c.gain.exponentialRampToValueAtTime(1e-4, n + 4.2), r.connect(c).connect(this.sfxOut(t)), r.start(n), r.stop(n + 4.3);
      }
    } else
      this.notes([523.25, 784], { type: "triangle", dur: 0.9, step: 0.16, gain: 0.045, vol: s });
  }
  /** A moment the stone kept: a held breath of a chord, and as many soft steps as there are people in it (0: none). */
  playEcho(e, t) {
    const s = this.settings.unsettlingVolume ?? 0.7, n = this.ensureContext();
    if (!n || this.settings.muted || s <= 0.01) return;
    const i = n.currentTime;
    for (const [r, c] of [[220, 0.022], [277.2, 0.012], [415.3, 7e-3]]) {
      const o = n.createOscillator();
      o.type = "sine", o.frequency.value = r;
      const u = n.createGain();
      u.gain.setValueAtTime(1e-4, i), u.gain.linearRampToValueAtTime(c * s, i + 0.7), u.gain.exponentialRampToValueAtTime(1e-4, i + (t ? 3.4 : 1.9)), o.connect(u).connect(this.echoSend(n, e)), o.start(i), o.stop(i + 3.5);
    }
    const a = this.echoSend(n, e);
    for (let r = 0; r < Math.min(9, t * 2); r++) this.noiseBurst(n, { type: "lowpass", freq: 340 + Math.random() * 120, q: 1.2, gain: 0.03 * s, dur: 0.1, at: i + 0.4 + r * 0.29 + Math.random() * 0.08, out: a });
  }
  /** Footsteps and scrapes go out dry and into a short echo. */
  echoSend(e, t = 0) {
    if (!this.echoIn || this.echoIn.context !== e) {
      this.echoIn = e.createGain(), this.echoIn.gain.value = 0.25, this.echoDelay = e.createDelay(0.6), this.echoDelay.delayTime.value = 0.12, this.echoFb = e.createGain(), this.echoFb.gain.value = 0.28;
      const n = e.createBiquadFilter();
      n.type = "lowpass", n.frequency.value = 1700, this.echoIn.connect(this.echoDelay).connect(n).connect(this.echoFb).connect(this.echoDelay), n.connect(this.sfxOut(e));
    }
    const s = e.createGain();
    return s.connect(this.panOut(e, t)), s.connect(this.echoIn), s;
  }
  /** A slow, breathing underground draught: looped noise through a wandering band-pass. */
  updateWind() {
    const e = this.ctx;
    if (!e || e.state !== "running") return;
    const t = this.settings.muted ? 0 : this.settings.ambienceVolume;
    if (!this.windSrc || this.windSrc.context !== e) {
      const o = e.sampleRate * 4, u = e.createBuffer(1, o, e.sampleRate), m = u.getChannelData(0);
      let f = 0;
      for (let p = 0; p < o; p++)
        f = (f + 0.02 * (Math.random() * 2 - 1)) / 1.02, m[p] = f * 3.2;
      this.windSrc = e.createBufferSource(), this.windSrc.buffer = u, this.windSrc.loop = !0, this.windFilter = e.createBiquadFilter(), this.windFilter.type = "bandpass", this.windFilter.Q.value = 0.9, this.windFilter.frequency.value = 320, this.windGain = e.createGain(), this.windGain.gain.value = 0, this.windSrc.connect(this.windFilter).connect(this.windGain).connect(this.sfxOut(e)), this.windSrc.start();
    }
    const s = e.currentTime, n = { sewers: 0.6, prison: 0.75, caves: 0.9, metropolis: 0.8, halls: 1.1 }, i = this.surroundings.landmark === "hush" ? 1 - (this.surroundings.landmarkNear ?? 0) * 0.7 : 1, a = (n[this.region] ?? 0.7) * 0.05 * t * (0.6 + this.surroundings.space * 0.6) * i, r = 0.55 + Math.random() * 0.9;
    this.windGain.gain.setTargetAtTime(a * r, s, 1.6);
    const c = (this.region === "halls" ? 210 : this.region === "caves" ? 260 : 330) * (0.8 + Math.random() * 0.5);
    this.windFilter.frequency.setTargetAtTime(c, s, 2.2);
  }
  /** Torch crackle: quick pops from the nearest flame, denser the closer it burns. */
  startCrackle() {
    this.crackleTimer !== null || typeof window > "u" || (this.crackleTimer = window.setInterval(() => {
      const e = this.ctx;
      if (!e || e.state !== "running" || this.settings.muted) return;
      const t = this.surroundings, s = this.settings.ambienceVolume;
      if (t.torch <= 0.05 || s <= 0.01 || Math.random() > 0.25 + t.torch * 0.5) return;
      const n = e.currentTime + Math.random() * 0.1, i = Math.random() < 0.3 ? 2 + Math.floor(Math.random() * 3) : 1;
      for (let a = 0; a < i; a++) {
        const r = this.torchBurning && this.torchFuelFraction !== null ? 0.65 + 0.35 * this.torchFuelFraction : 1;
        this.noiseBurst(e, { type: "highpass", freq: (2200 + Math.random() * 3500) * r, q: 0.7, gain: (0.02 + Math.random() * 0.03) * t.torch * s, dur: 0.012 + Math.random() * 0.02, pan: t.torchPan, at: n + a * (0.015 + Math.random() * 0.04) });
      }
      t.torch > 0.6 && Math.random() < 0.15 && this.noiseBurst(e, { type: "lowpass", freq: 420, gain: 0.02 * t.torch * s, dur: 0.9, attack: 0.3, pan: t.torchPan, at: n });
    }, 140));
  }
  /** A drop landing somewhere in view (from the renderer), panned and scaled by distance. */
  playDripAt(e, t) {
    const s = this.ctx;
    if (!s || s.state !== "running" || this.settings.muted) return;
    const n = this.settings.ambienceVolume * t;
    if (n <= 5e-3) return;
    const i = s.currentTime, a = s.createOscillator(), r = s.createGain();
    a.type = "sine";
    const c = 520 + Math.pow(Math.random(), 1.4) * 1150;
    a.frequency.setValueAtTime(c, i), a.frequency.exponentialRampToValueAtTime(c * (1.35 + Math.random() * 0.6), i + 0.045 + Math.random() * 0.035), r.gain.setValueAtTime(1e-4, i), r.gain.linearRampToValueAtTime(0.07 * n, i + 6e-3), r.gain.exponentialRampToValueAtTime(1e-4, i + 0.12), a.connect(r).connect(this.echoSend(s, e)), a.start(i), a.stop(i + 0.13);
  }
  /** A hinge or timber groaning: stick-slip pulses through a resonant band. */
  creak(e, t, s, n, i) {
    const a = e.createOscillator();
    a.type = "sawtooth";
    const r = 28 + Math.random() * 18;
    a.frequency.setValueAtTime(r, t), a.frequency.linearRampToValueAtTime(r * (1.6 + Math.random() * 0.8), t + i * 0.45), a.frequency.linearRampToValueAtTime(r * 0.9, t + i);
    const c = e.createBiquadFilter();
    c.type = "bandpass", c.frequency.setValueAtTime(700 + Math.random() * 500, t), c.Q.value = 7;
    const o = e.createGain();
    o.gain.setValueAtTime(1e-4, t), o.gain.linearRampToValueAtTime(s, t + 0.05), o.gain.setValueAtTime(s * 0.8, t + i * 0.7), o.gain.exponentialRampToValueAtTime(1e-4, t + i), a.connect(c).connect(o).connect(this.panOut(e, n)), a.start(t), a.stop(t + i + 0.02);
  }
  /**
   * What the mind makes up in the dark (core/psyche.ts). Quiet, from a side, through the room's own echo, on its own
   * volume; never twice in four seconds, and held back while music says a fight is on.
   */
  playPsyche(e, t, s, n = "stone") {
    const i = this.settings.unsettlingVolume ?? 0.7;
    if (this.settings.muted || i <= 0.01 || this.combatIntensity > 0.5) return;
    const a = this.ensureContext();
    if (!a) return;
    const r = a.currentTime;
    if (r - this.lastPsyche.at < 4) return;
    this.lastPsyche = { kind: e, at: r };
    const c = i * (0.55 + 0.15 * Math.max(0, s - 1)), o = Math.max(-0.9, Math.min(0.9, t || (Math.random() < 0.5 ? -0.7 : 0.7)));
    switch (e) {
      case "whisper": {
        const u = 2 + (s >= 3 ? 1 : 0);
        for (let m = 0; m < u; m++)
          this.noiseBurst(a, { type: "bandpass", freq: 850 + Math.random() * 500, sweepTo: 1500 + Math.random() * 900, q: 7, gain: 0.03 * c, dur: 0.38 + Math.random() * 0.3, attack: 0.12, pan: o, at: r + m * (0.3 + Math.random() * 0.22) });
        break;
      }
      case "footsteps": {
        const u = this.echoSend(a, o), m = 2 + Math.floor(Math.random() * 2), f = n === "water" ? 900 : 420;
        for (let p = 0; p < m; p++) this.noiseBurst(a, { type: "lowpass", freq: f + Math.random() * 120, q: 1.4, gain: 0.06 * c * (1 - p * 0.18), dur: 0.11, at: r + 0.25 + p * (0.46 + Math.random() * 0.06), out: u });
        break;
      }
      case "creak":
        this.creak(a, r, 0.022 * c, o, 0.7 + Math.random() * 0.5);
        break;
      case "breath":
        this.noiseBurst(a, { type: "bandpass", freq: 480, sweepTo: 760, q: 1.6, gain: 0.03 * c, dur: 0.9, attack: 0.4, pan: o }), this.noiseBurst(a, { type: "bandpass", freq: 640, sweepTo: 340, q: 1.6, gain: 0.034 * c, dur: 1.2, attack: 0.3, pan: o, at: r + 1.05 });
        break;
      default:
        this.noiseBurst(a, { type: "lowpass", freq: 210, sweepTo: 120, q: 0.9, gain: 0.055 * c, dur: 1.5, attack: 0.55, pan: o });
    }
  }
  /** The Hollow itself, which is real, so it plays on the ordinary effects channel: it comes, turns on you, or lets go. */
  playHollow(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const n = this.settings.sfxVolume;
    if (s.currentTime, e === "fade") {
      this.noiseBurst(s, { type: "bandpass", freq: 900, sweepTo: 2600, q: 1.2, gain: 0.05 * n, dur: 1.1, attack: 0.15, pan: t });
      return;
    }
    this.noiseBurst(s, { type: "lowpass", freq: 150, sweepTo: e === "hunt" ? 320 : 90, q: 1.2, gain: (e === "hunt" ? 0.16 : 0.1) * n, dur: 1.4, attack: 0.35, pan: t }), this.notes(e === "hunt" ? [87.3, 92.5] : [73.4], { type: "sine", dur: 1.5, step: 0, gain: 0.05, pan: t, vol: n });
  }
  playDistantCue() {
    const e = this.ctx;
    if (!e) return;
    const t = this.settings.ambienceVolume, s = this.surroundings, n = { sewers: 0, prison: 1, caves: 2, metropolis: 3, halls: 4 }[this.region] ?? 0, i = [
      // name, weight, cool-down seconds
      ["scrape", 1.2, 25],
      ["creature", 0.6 + n * 0.25, 30],
      ["knock", 0.3 + n * 0.15, 45],
      ["creak", s.theme === "storage" || s.theme === "guardpost" ? 1.2 : 0.5, 20],
      ["water", s.water > 0.1 || s.theme === "flooded" || this.region === "sewers" ? 1.4 : 0.2, 12],
      ["whisper", n >= 2 ? 0.2 + n * 0.12 + (this.floorDepth >= 21 ? 0.25 : 0) : s.theme === "burial" || s.theme === "shrine" ? 0.25 : 0, 90],
      ["stones", s.theme === "collapsed" ? 1.5 : 0.4, 18],
      // each region's own far-off sounds: chains in the Gaol, crystal ringing in the Warren, a bell in the Underhold,
      // the deep rumble of the Sanctum (intensifying as the expedition nears the end)
      ["chains", this.region === "prison" ? 1.3 : 0, 22],
      ["crystal", this.region === "caves" ? 1.2 : 0, 20],
      ["farbell", this.region === "metropolis" ? 0.7 : 0, 60],
      ["rumble", this.region === "halls" ? 1.1 + Math.max(0, this.floorDepth - 21) * 0.18 : this.region === "metropolis" && this.floorDepth >= 18 ? 0.55 : 0, 25]
    ], a = e.currentTime, r = i.filter(([f, p, d]) => p > 0 && !this.recentCues.includes(f) && (this.cueCooldown.get(f) ?? 0) <= a - d);
    if (r.length === 0) return;
    let c = Math.random() * r.reduce((f, [, p]) => f + p, 0), o = r[0][0];
    for (const [f, p] of r)
      if (c -= p, c <= 0) {
        o = f;
        break;
      }
    this.recentCues.push(o), this.recentCues.length > 2 && this.recentCues.shift(), this.cueCooldown.set(o, a);
    const u = Math.random() * 1.8 - 0.9, m = { type: "lowpass" };
    switch (o) {
      case "scrape":
        this.noiseBurst(e, { ...m, type: "bandpass", freq: 240, sweepTo: 420, q: 3, gain: 0.05 * t, dur: 1.4 + Math.random(), attack: 0.4, pan: u });
        break;
      case "creature": {
        const f = e.createOscillator();
        f.type = "sawtooth";
        const p = 55 + Math.random() * 40 - n * 4;
        f.frequency.setValueAtTime(p, a), f.frequency.linearRampToValueAtTime(p * (1.25 + Math.random() * 0.3), a + 0.7), f.frequency.linearRampToValueAtTime(p * 0.8, a + 1.8);
        const d = e.createBiquadFilter();
        d.type = "lowpass", d.frequency.value = 260;
        const y = e.createGain();
        y.gain.setValueAtTime(1e-4, a), y.gain.linearRampToValueAtTime(0.05 * t, a + 0.5), y.gain.exponentialRampToValueAtTime(1e-4, a + 1.9), f.connect(d).connect(y).connect(this.echoSend(e, u)), f.start(a), f.stop(a + 2);
        break;
      }
      case "knock": {
        const f = 2 + Math.floor(Math.random() * 3);
        for (let p = 0; p < f; p++) this.noiseBurst(e, { type: "lowpass", freq: 180, q: 2, gain: 0.08 * t, dur: 0.12, pan: u, at: a + p * (0.32 + Math.random() * 0.12) });
        break;
      }
      case "creak":
        this.creak(e, a, 0.025 * t, u, 0.8 + Math.random() * 0.6);
        break;
      case "water":
        for (let f = 0, p = a; f < 2 + Math.floor(Math.random() * 3); f++, p += 0.32 + Math.random() * 0.3)
          this.noiseBurst(e, { type: "lowpass", freq: 520 + Math.random() * 480, sweepTo: 420 + Math.random() * 300, gain: (0.016 + Math.random() * 0.012) * t, dur: 0.4 + Math.random() * 0.3, attack: 0.18, pan: u + (Math.random() - 0.5) * 0.2, at: p });
        break;
      case "whisper": {
        for (let f = 0; f < 2; f++) this.noiseBurst(e, { type: "bandpass", freq: 900 + Math.random() * 400, sweepTo: 1800 + Math.random() * 600, q: 8, gain: 0.03 * t, dur: 0.7, attack: 0.25, pan: u * 0.6, at: a + f * 0.6 });
        break;
      }
      case "chains":
        for (let f = 0; f < 3 + Math.floor(Math.random() * 3); f++) this.noiseBurst(e, { type: "bandpass", freq: 2600 + Math.random() * 1800, q: 12, gain: 0.025 * t, dur: 0.09, pan: u, at: a + f * (0.08 + Math.random() * 0.1) });
        break;
      case "crystal":
        this.notes([1760 + Math.random() * 600], { type: "sine", dur: 1.6, gain: 0.025, pan: u, vol: t });
        break;
      case "farbell":
        this.notes([196, 392], { type: "sine", dur: 3.5, step: 0, gain: 0.025, pan: u, vol: t });
        break;
      case "rumble":
        this.noiseBurst(e, { type: "lowpass", freq: 90, q: 0.8, gain: 0.09 * t, dur: 2.4, attack: 0.8, pan: u * 0.4 });
        break;
      case "stones":
        for (let f = 0; f < 4 + Math.floor(Math.random() * 4); f++) this.noiseBurst(e, { type: "bandpass", freq: 1400 + Math.random() * 1600, q: 5, gain: 0.03 * t, dur: 0.04, pan: u, at: a + f * (0.05 + Math.random() * 0.09) });
        break;
    }
  }
  dispose() {
    this.crackleTimer !== null && (window.clearInterval(this.crackleTimer), this.crackleTimer = null);
    try {
      this.windSrc?.stop();
    } catch {
    }
    this.windSrc = null, this.stopLandmarkBed(), this.stopAmbience(), this.stopMusic(), this.mixer?.dispose(), this.mixer = null, this.musicBus = null, this.sfxBus = null, this.ctx && (this.ctx.close().catch(() => {
    }), this.ctx = null);
  }
}
const _ = G.kick.duration * G.kick.impactAt;
function fe(h, e, t) {
  switch (e.type) {
    case "actor_moved":
      if (t.isHero(e.actorId)) {
        const s = e.actorId === t.heroId || e.actorId === "hero";
        h.playFootstep(t.footSurface(e.toX, e.toY), s ? 0 : t.pan(e.toX, e.toY), s ? 1 : 0.6);
      }
      return;
    case "attack": {
      const s = t.pan(e.x, e.y), n = e.hit && e.defenderId === t.heroId && e.damage >= Math.max(8, t.heroMaxHp * 0.18), i = t.describeAttack?.(e);
      if (!i) {
        e.hit ? h.playHit(e.crit || e.surprise, s, n) : h.playMiss(s);
        return;
      }
      const a = (c, o, u) => {
        t.scheduleAttackCue?.(c, () => o(0), u) || o(c);
      }, r = {
        weaponCategory: i.weaponCategory,
        damageType: i.damageType,
        weight: i.weight,
        upgradeLevel: i.upgradeLevel,
        rarityRank: i.rarityRank,
        isLegendary: i.isLegendary,
        enchant: i.enchant,
        distance: i.distance,
        killingBlow: i.killingBlow,
        defenderKind: i.defenderKind,
        isPlayer: !i.attackerIsEnemy,
        intensity: n ? 1.3 : e.graze ? 0.65 : 1
      };
      if (a(i.swingDelay, (c) => h.playSwing(i.move, s, c, i.attackerIsEnemy ? 0.75 : 1, r), e.attackerId), i.attackerIsEnemy && i.attackerKind && Math.random() < 0.45 && h.playCreature(i.attackerKind, s, 0), e.hit)
        if (e.damage <= 0) {
          const c = i.defenderIsHero || i.defenderMaterial === "metal" ? "shield" : i.defenderMaterial;
          a(
            i.impactDelay,
            (o) => h.playImpact(c, !1, s, o, !1, { ...r, outcome: i.outcome ?? "block" }),
            e.defenderId
          );
        } else {
          const c = i.outcome ?? (i.killingBlow ? "killing_blow" : e.crit || e.surprise ? "crit" : e.graze ? "graze" : "hit");
          a(
            i.impactDelay,
            (o) => h.playImpact(i.defenderMaterial, e.crit || e.surprise, s, o, n, { ...r, outcome: c }),
            e.defenderId
          );
        }
      else {
        const c = i.defenderIsHero ? "dodge" : "miss";
        a(i.impactDelay, (o) => h.playMiss(s, { ...r, delay: o, outcome: c }), e.defenderId);
      }
      return;
    }
    case "kick": {
      const s = t.pan(e.x, e.y);
      if (h.playSwing("unarmed", s, 0, 0.8), !e.targetId) return;
      const n = (i) => h.playImpact("flesh", !1, s, i, !0);
      t.scheduleAttackCue?.(_, () => n(0), e.targetId) || n(_);
      return;
    }
    case "door_toggled":
      h.playDoor(t.pan(e.x, e.y));
      return;
    case "region_fx":
      h.playWorks(e.kind, t.pan(e.x, e.y));
      return;
    case "door_battered":
      e.broken ? h.playImpact("wood", !0, t.pan(e.x, e.y), 0, !0) : h.playDoor(t.pan(e.x, e.y));
      return;
    case "item_pickup":
      /\bgold\b/i.test(e.itemName) ? h.playCoins(e.gold, e.hoard) : (e.rarity ?? 0) >= 2 ? h.playRareFind(e.rarity ?? 2) : h.playPickup();
      return;
    case "transaction":
      h.playTrade(e.kind);
      return;
    case "merchant_met":
      h.playMerchantMet(e.kind);
      return;
    case "level_up":
      h.playLevelUp();
      return;
    case "zap_fx":
      h.playWandZap(e.wandKind, t.pan(e.toX, e.toY));
      return;
    case "gear_trigger":
      e.heroId === t.heroId && h.playGearTrigger(e.theme);
      return;
    case "combo_assist":
      (e.attackerId === t.heroId || e.setterId === t.heroId) && h.playGearTrigger("spark");
      return;
    case "item_upgraded":
      h.playUpgradeChime();
      return;
    case "region_enter":
      h.playRegionEnter();
      return;
    case "boss_attack":
      e.kind && h.playGuardian?.(e.kind, e.result === "broken" ? "broken" : "land", e.pose, t.pan(e.x, e.y));
      return;
    case "boss_fallen":
      h.playGuardian?.(e.kind, "fall", void 0, t.pan(e.x, e.y));
      return;
    case "sconce_snuffed":
      h.playGuardian?.("razor_phantom", "snuff", void 0, t.pan(e.x, e.y));
      return;
    case "boss_telegraph":
      if (e.kind && e.pose && h.playGuardian?.(e.kind, e.stage === 2 ? "hold" : "warn", e.pose, t.pan(e.x, e.y))) return;
      h.playBossTelegraph(t.pan(e.x, e.y), e.label);
      return;
    case "boss_phase":
      e.kind && h.playGuardian?.(e.kind, "stage", void 0, t.pan(e.x, e.y)), typeof h.playBossPhaseTransition == "function" ? h.playBossPhaseTransition(e.phase, t.pan(e.x, e.y)) : h.playBossTelegraph(t.pan(e.x, e.y), e.name);
      return;
    case "boss_ward_broken":
      h.playExplosion(t.pan(e.x, e.y), !0);
      return;
    case "damage":
      (e.source || "").toLowerCase().includes("bleed") && h.playBleedTick();
      return;
    case "death":
      h.cancelPendingCues?.(e.actorId), h.playDeath(e.isHero);
      return;
    case "trap_triggered":
      h.playTrap(e.kind, t.pan(e.x, e.y));
      return;
    case "explosion": {
      const s = () => h.playExplosion(t.pan(e.x, e.y), e.radius >= 2), n = t.blastWait?.(e) ?? 0;
      (n <= 0 || !t.scheduleAttackCue?.(n, s)) && s();
      return;
    }
    case "barrel_rolled":
      h.playImpact("wood", !1, t.pan(e.fromX, e.fromY));
      return;
    case "chest_opened":
      h.playChestOpen();
      return;
    case "enemy_alert":
      e.state === "alert" ? h.playAlert(t.pan(e.x, e.y)) : e.state === "suspicious" && h.playGlimpse?.(t.pan(e.x, e.y));
      return;
    case "floor_changed":
      h.cancelPendingCues?.(), h.playStairs(!t.ascending);
      return;
    case "heal":
      e.amount >= 3 && e.targetId === t.heroId && h.playHeal(t.pan(e.x, e.y));
      return;
    case "projectile":
      if (e.style && t.heroPos && e.fromX === t.heroPos.x && e.fromY === t.heroPos.y) return;
      e.style === "lightning" ? h.playLightning(t.pan(e.toX, e.toY)) : h.playThrow(e.style, t.pan(e.fromX, e.fromY));
      return;
    case "distant_sound":
      h.playCreature(e.kind, t.pan(e.x, e.y), 0, 0.45);
      return;
    case "psyche":
      e.heroId === t.heroId && h.playPsyche(e.cue, t.pan(e.x, e.y), e.tier, t.heroPos ? t.footSurface(t.heroPos.x, t.heroPos.y) : "stone");
      return;
    case "hollow_stir":
      h.playHollow(e.phase, t.pan(e.x, e.y));
      return;
    case "echo":
      h.playEcho(t.pan(e.x, e.y), e.figures.length);
      return;
    case "echo_replay":
      h.playEcho(t.pan(e.x, e.y), 1);
      return;
    case "veil_parted":
      h.playEcho(t.pan(e.x, e.y), 0);
      return;
    case "way_sensed":
      h.playEcho(t.pan(e.x, e.y), 0);
      return;
    case "way_opened":
      h.playSearch(1);
      return;
    case "meeting_answered":
      h.playEcho(t.pan(e.x, e.y), 1);
      return;
    case "sign_read":
    case "spectral_read":
      h.playSearch(1);
      return;
    case "lightning_arc": {
      const s = e.points[e.points.length - 1];
      h.playLightning(s ? t.pan(s.x, s.y) : 0);
      return;
    }
    case "search_pulse":
      h.playSearch(e.found);
      return;
    case "sconce_lit":
      h.playIgnite(t.pan(e.wx, e.wy));
      return;
    case "status_applied":
      h.playStatus(e.kind, t.pan(e.x, e.y));
      return;
    default:
      return;
  }
}
const ce = {
  [k.DoorClosed]: "door",
  [k.DoorLocked]: "door",
  [k.StairsUp]: "stairs_up",
  [k.StairsDown]: "stairs_down",
  [k.TrapRevealed]: "trap",
  [k.Lava]: "lava"
};
function ge(h, e, t, s = 4) {
  const n = /* @__PURE__ */ new Map();
  for (let i = Math.max(0, e.y - s); i <= Math.min(h.height - 1, e.y + s); i++)
    for (let a = Math.max(0, e.x - s); a <= Math.min(h.width - 1, e.x + s); a++) {
      const r = h.tiles[i * h.width + a];
      if (!r.visible || a === e.x && i === e.y) continue;
      const c = ce[r.type] ?? (r.fire > 0 ? "hazard" : void 0);
      if (!c) continue;
      const o = Math.max(Math.abs(a - e.x), Math.abs(i - e.y));
      o < (n.get(c)?.distance ?? 1 / 0) && n.set(c, { kind: c, pan: t(a, i), distance: o });
    }
  return [...n.values()];
}
export {
  pe as DungeonAudio,
  ge as nearbyAudioCues,
  fe as playEventSound
};
