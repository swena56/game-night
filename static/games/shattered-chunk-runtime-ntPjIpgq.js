var D = Object.defineProperty;
var P = (u, e, t) => e in u ? D(u, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : u[e] = t;
var f = (u, e, t) => P(u, typeof e != "symbol" ? e + "" : e, t);
import { g as H, c as E, p as x, a as w, s as v, b as S } from "./shattered-chunk-combatFoley-DEnuS5d9.js";
import { dQ as q } from "./shattered-chunk-gameNightEntry-BdjR7EFX.js";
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
}, L = { slam: 0.75, swell: 0.7, charge: 0.85, vent: 1, throw: 1.25, aim: 1.3, cast: 1.05, gaze: 0.9, snuff: 1.15, command: 0.95 };
function N(u, e, t = "slam") {
  const s = z[u];
  if (!s) return null;
  const i = L[t], n = (o, r, c, l, h, m = s.wave) => ({ at: o, dur: r, from: c, to: l, gain: h, wave: m }), a = (o, r, c = 1, l = !1) => ({ at: o, dur: r, type: s.noise.type, freq: l ? s.noise.to : s.noise.freq, to: l ? s.noise.freq : s.noise.to, gain: s.noise.gain * c });
  switch (e) {
    case "enter":
      return { notes: [n(0, 1.3, s.root, s.root * 0.94, 0.13), n(0.35, 0.9, s.root * 2.12, s.root * 2, 0.05)], hiss: [a(0, 0.9), a(0.7, 0.6, 0.6, !0)] };
    case "warn":
      return { notes: [n(0, 0.42 / i, s.climb * i * 0.6, s.climb * i, 0.12), n(0.16 / i, 0.36 / i, s.climb * i * 0.9, s.climb * i * 1.5, 0.08)], hiss: [a(0, 0.4 / i)] };
    case "hold":
      return { notes: [n(0, 0.14, s.climb * i, s.climb * i, 0.07), n(0.17, 0.14, s.climb * i, s.climb * i * 1.06, 0.07)], hiss: [] };
    case "land":
      return { notes: [n(0, 0.34, s.root * 2.4, s.root * 0.8, 0.17)], hiss: [a(0, 0.3, 1.2, !0)] };
    case "broken":
      return { notes: [n(0, 0.4, s.climb * i, s.climb * i * 0.4, 0.12), n(0.12, 0.35, s.climb * i * 0.75, s.climb * i * 0.3, 0.08)], hiss: [a(0, 0.25, 0.8, !0)] };
    case "stage":
      return { notes: [n(0, 0.9, s.root, s.root * 1.5, 0.12), n(0.12, 0.8, s.root * 1.5, s.root * 2.24, 0.08)], hiss: [a(0, 0.8, 1.1)] };
    case "snuff":
      return { notes: [], hiss: [{ at: 0, dur: 0.35, type: "bandpass", freq: 2600, to: 500, gain: 0.1 }] };
    case "fall":
      return { notes: [n(0, 1.8, s.root * 2, s.root * 0.5, 0.15), n(0.3, 1.5, s.climb, s.climb * 0.35, 0.06), n(1.9, 1.6, 523, 523, 0.045, "sine"), n(2.15, 1.5, 784, 784, 0.03, "sine")], hiss: [a(0, 1.4, 1, !0)] };
  }
}
const U = { bog_chanter: "croak", bell_ringer: "clang" };
function K(u) {
  const e = U[u];
  return e || (/rat|bat|swarm/.test(u) ? "squeak" : /crab|scorpio|spinner|silt/.test(u) ? "click" : /skeleton|ghoul/.test(u) ? "rattle" : /golem|colossus|automaton|bulwark|ward/.test(u) ? "grind" : /phantom|shade|eye|vaelor|succubus|herald|warden/.test(u) ? "whisper" : /slime|mire/.test(u) ? "gurgle" : "growl");
}
const O = {
  /** Slow and wet: it lurches in threes and every note is dragged up out of the water. F sharp. */
  mire_sovereign: {
    title: "What the Water Kept",
    caption: "slow, dragging notes",
    scale: [185, 196, 220, 246.94, 277.18, 293.66],
    pattern: [0, -1, -1, 1, -1, -1, 0, -1, 3, -1, -1, 2, -1, -1, 1, -1],
    answer: [0, -1, -1, 4, -1, -1, 3, -1, 2, -1, -1, 1, -1, -1, 0, -1],
    tempoMs: 330,
    wave: "sine",
    bassHz: 46.25,
    cutoffHz: 1100,
    ring: 2.6,
    slide: 0.84,
    second: 0.5,
    run: [0, 1, 0, 2]
  },
  /** A blade in a quiet room: high, few, and never quite where the beat is. G. */
  razor_phantom: {
    title: "The Quiet Blade",
    caption: "thin high notes and long silences",
    scale: [392, 466.16, 523.25, 587.33, 739.99, 783.99],
    pattern: [0, -1, -1, 4, 5, -1, -1, -1, -1, 3, -1, -1, 4, -1, -1, -1],
    answer: [5, 4, -1, -1, 1, -1, -1, -1, -1, 2, -1, 1, 0, -1, -1, -1],
    tempoMs: 230,
    wave: "triangle",
    bassHz: 98,
    cutoffHz: 3200,
    ring: 1.8,
    second: 1.5,
    run: [5, 4, 5, 3]
  },
  /** Pistons: two blows, a breath, a blow. C. */
  ironclad_colossus: {
    title: "Pressure",
    caption: "a pounding machine rhythm",
    scale: [130.81, 155.56, 174.61, 185, 196, 233.08],
    pattern: [0, 0, -1, 0, 3, -1, 2, -1, 0, 0, -1, 0, 1, -1, -1, -1],
    answer: [0, 0, -1, 0, 5, -1, 4, -1, 3, 3, -1, 2, 0, -1, -1, -1],
    tempoMs: 240,
    wave: "square",
    bassHz: 65.41,
    cutoffHz: 750,
    ring: 0.8,
    second: 2,
    run: [0, 0, 1, 0]
  },
  /** A coronation on cracked bells: a proud climb that lands on the wrong note. C. */
  sovereign_auric: {
    title: "The Cracked Crown",
    caption: "a stately tune on cracked bells",
    scale: [261.63, 293.66, 311.13, 392, 415.3, 493.88],
    pattern: [0, -1, 2, -1, 3, -1, -1, 3, 4, -1, 3, -1, 5, -1, -1, -1],
    answer: [5, -1, 4, -1, 3, -1, -1, 2, 3, -1, 1, -1, 0, -1, -1, -1],
    tempoMs: 290,
    wave: "triangle",
    bassHz: 65.41,
    cutoffHz: 2600,
    ring: 3,
    overtone: { ratio: 2.76, gain: 0.3 },
    second: 0.75,
    run: [0, 2, 3, 2]
  },
  /** Two notes that don't agree, and neither gives way. D. */
  vaelor: {
    title: "Neither Gives Way",
    caption: "two notes grinding against each other",
    scale: [146.83, 155.56, 174.61, 220, 233.08, 277.18],
    pattern: [0, -1, 1, 0, -1, -1, 3, -1, 0, -1, 1, 0, -1, -1, 4, -1],
    answer: [5, -1, 4, 5, -1, -1, 3, -1, 2, -1, 1, 2, -1, -1, 0, -1],
    tempoMs: 260,
    wave: "sawtooth",
    bassHz: 73.42,
    cutoffHz: 1200,
    ring: 1.6,
    overtone: { ratio: 1.0595, gain: 0.45 },
    second: 2,
    run: [0, 1, 0, 1]
  }
};
function W(u) {
  return u.pattern.slice(0, 8).map((e) => e < 0 ? 0 : u.scale[e]);
}
const Q = 28, X = 1.8;
function Z() {
  const e = new Float32Array(new ArrayBuffer(4096));
  for (let t = 0; t < 1024; t++) {
    const s = t * 2 / 1023 - 1;
    e[t] = Math.tanh(s * 1.15) * 0.95;
  }
  return e;
}
function Y(u, e, t = !1) {
  return t || u === "halls" ? "lava" : u === "caves" ? "cavern" : e >= 0.42 || u === "metropolis" ? "large_chamber" : "small_stone";
}
function j(u, e, t, s = !1) {
  if (s || u === "halls") return "lava";
  if (u === "caves") return "cavern";
  const i = (t ?? "").toLowerCase();
  return i.includes("cistern") || u === "sewers" && e >= 0.48 ? "cistern" : i.includes("grand_hall") || i.includes("hall") || u === "metropolis" || e >= 0.58 ? "grand_hall" : i.includes("gaol") || i.includes("corridor") || u === "prison" && e < 0.35 || e < 0.24 ? "gaol_corridor" : "standard_room";
}
class $ {
  constructor(e) {
    f(this, "ctx");
    f(this, "buffers");
    f(this, "masterGain");
    f(this, "masterHpf");
    f(this, "compressor");
    f(this, "limiterShaper");
    f(this, "analyser");
    f(this, "analyserData");
    f(this, "buses");
    f(this, "reverbConvolver", null);
    f(this, "reverbSend");
    f(this, "reverbReturn");
    f(this, "reverbFilter");
    f(this, "biome", "small_stone");
    f(this, "acousticZone", "standard_room");
    f(this, "region", "sewers");
    f(this, "space", 0.3);
    f(this, "wetGain", 0.16);
    f(this, "reverbCutoff", 3400);
    f(this, "duckFactor", 1);
    f(this, "duckUntil", 0);
    f(this, "volumes", {
      muted: !1,
      masterVolume: 1,
      sfxVolume: 0.6,
      musicVolume: 0.25,
      ambienceVolume: 0.3,
      uiVolume: 0.5
    });
    f(this, "voices", []);
    f(this, "nextVoiceId", 1);
    f(this, "pendingCues", /* @__PURE__ */ new Map());
    f(this, "clipCount", 0);
    f(this, "peakDb", -96);
    this.ctx = e, this.buffers = H(e), this.masterGain = e.createGain(), this.masterHpf = e.createBiquadFilter(), this.masterHpf.type = "highpass", this.masterHpf.frequency.value = 28, this.masterHpf.Q.value = 0.707, this.compressor = e.createDynamicsCompressor(), this.compressor.threshold.value = -8, this.compressor.knee.value = 12, this.compressor.ratio.value = 4, this.compressor.attack.value = 3e-3, this.compressor.release.value = 0.14, this.limiterShaper = e.createWaveShaper(), this.limiterShaper.curve = Z(), this.limiterShaper.oversample = "2x", this.analyser = e.createAnalyser(), this.analyser.fftSize = 1024, this.analyserData = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4)), this.masterGain.connect(this.masterHpf).connect(this.compressor).connect(this.limiterShaper).connect(this.analyser).connect(e.destination);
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
    const e = this.ctx.currentTime, s = this.volumes.muted ? 0 : Math.max(0, Math.min(1, this.volumes.masterVolume)), i = Math.max(0, Math.min(1, this.volumes.sfxVolume)), n = Math.max(0, Math.min(1, this.volumes.musicVolume)), a = Math.max(0, Math.min(1, this.volumes.ambienceVolume)), o = Math.max(0, Math.min(1, this.volumes.uiVolume)), r = this.ctx.currentTime < this.duckUntil ? this.duckFactor : 1;
    this.masterGain.gain.setTargetAtTime(s * X, e, 0.015), this.buses.playerCombat.gain.setTargetAtTime(i, e, 0.015), this.buses.enemyCombat.gain.setTargetAtTime(i * 0.85, e, 0.015), this.buses.magic.gain.setTargetAtTime(i * 0.95, e, 0.015), this.buses.enemyVoice.gain.setTargetAtTime(i * 0.8, e, 0.015), this.buses.ambience.gain.setTargetAtTime(a * (0.5 + 0.5 * r), e, 0.04), this.buses.music.gain.setTargetAtTime(n * r, e, 0.03), this.buses.ui.gain.setTargetAtTime(o, e, 0.015);
  }
  setAcoustics(e, t, s = !1, i) {
    this.region = e, this.space = Math.max(0, Math.min(1, t));
    const n = j(e, this.space, i, s);
    this.acousticZone = n;
    const a = n === "grand_hall" || n === "cistern" ? Math.max(this.space, 0.6) : this.space, o = Y(e, a, s);
    o !== this.biome && (this.biome = o, this.reverbConvolver && (this.reverbConvolver.buffer = this.buffers.irByBiome[this.biome]));
    const r = this.ctx.currentTime, c = {
      gaol_corridor: { wet: 0.06 + this.space * 0.04, cutoff: 2400 },
      standard_room: { wet: 0.14 + this.space * 0.08, cutoff: 3600 },
      grand_hall: { wet: 0.34 + this.space * 0.12, cutoff: 3200 },
      cistern: { wet: 0.38 + this.space * 0.12, cutoff: 3900 },
      cavern: { wet: 0.28 + this.space * 0.12, cutoff: 3600 },
      lava: { wet: 0.18 + this.space * 0.08, cutoff: 1450 }
    }, { wet: l, cutoff: h } = c[n];
    this.wetGain = l, this.reverbCutoff = h, this.reverbReturn.gain.setTargetAtTime(l, r, 0.2), this.reverbFilter.frequency.setTargetAtTime(h, r, 0.2);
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
    const s = this.ctx.currentTime, i = Math.max(0.15, Math.min(1, e));
    this.duckFactor = i, this.duckUntil = s + t / 1e3;
    const n = this.volumes.musicVolume, a = this.volumes.ambienceVolume, o = this.buses.music.gain, r = this.buses.ambience.gain;
    o.cancelScheduledValues(s), o.setValueAtTime(o.value, s), o.linearRampToValueAtTime(n * i, s + 0.015), o.linearRampToValueAtTime(n, s + t / 1e3 + 0.14), r.cancelScheduledValues(s), r.setValueAtTime(r.value, s), r.linearRampToValueAtTime(a * (0.5 + 0.5 * i), s + 0.02), r.linearRampToValueAtTime(a, s + t / 1e3 + 0.16);
  }
  /**
   * Create a spatialized output node routed to the target bus (and optionally the biome reverb send).
   * Player attacks keep minimal distance attenuation so they stay prominent regardless of camera.
   */
  route(e) {
    const t = this.buses[e.bus], s = Math.max(0, e.distance ?? 0), i = e.isPlayer ? 1 : 1 / (1 + s * 0.14), n = this.ctx.createGain();
    n.gain.value = i;
    const a = Math.max(-1, Math.min(1, e.pan ?? 0));
    if (a !== 0 && typeof this.ctx.createStereoPanner == "function") {
      const r = this.ctx.createStereoPanner();
      r.pan.value = e.isPlayer ? a * 0.45 : a, n.connect(r).connect(t);
    } else
      n.connect(t);
    const o = e.reverbSend ?? (e.bus === "ui" ? 0 : e.isPlayer ? 0.35 : 0.65);
    if (o > 0.01) {
      const r = this.ctx.createGain();
      r.gain.value = o, n.connect(r).connect(this.reverbSend);
    }
    return n;
  }
  /** Register a voice for polyphony capping and clean lifecycle disposal. */
  trackVoice(e, t, s, i) {
    const n = this.ctx.currentTime;
    if (this.voices = this.voices.filter((a) => a.endTime > n), this.voices.length >= Q) {
      let a = -1;
      for (let r = 0; r < this.voices.length; r++) {
        const c = this.voices[r];
        c.priority <= s && (a === -1 || c.priority < this.voices[a].priority || c.endTime < this.voices[a].endTime) && (a = r);
      }
      if (a === -1) return !1;
      const [o] = this.voices.splice(a, 1);
      try {
        o.stop();
      } catch {
      }
    }
    return this.voices.push({
      id: this.nextVoiceId++,
      bus: e,
      endTime: t,
      priority: s,
      stop: i
    }), !0;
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
      for (let i = 0; i < this.analyserData.length; i++) {
        const n = Math.abs(this.analyserData[i]);
        n > s && (s = n);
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
function J(u) {
  const e = u.toLowerCase();
  return e.includes("fire") || e.includes("blaz") || e.includes("ember") || e.includes("cinder") ? "fire" : e.includes("frost") || e.includes("ice") || e.includes("chill") ? "ice" : e.includes("light") || e.includes("shock") || e.includes("spark") || e.includes("storm") ? "lightning" : e.includes("poison") || e.includes("venom") || e.includes("corros") || e.includes("regrowth") ? "poison" : e.includes("corrupt") || e.includes("dark") || e.includes("shadow") || e.includes("disinteg") ? "dark" : e.includes("holy") || e.includes("ward") || e.includes("radiant") || e.includes("sun") ? "holy" : e.includes("blast") || e.includes("earth") ? "earth" : e.includes("tides") ? "ice" : e.includes("dawn") ? "holy" : e.includes("hush") ? "dark" : "arcane";
}
function V(u, e, t = {}) {
  const s = u.getContext(), i = u.getBuffers(), n = E(s, s.currentTime + Math.max(0, t.delay ?? 0)), a = Math.max(0.5, Math.min(2, t.intensity ?? 1)), o = 1 + (Math.random() * 2 - 1) * 0.05, r = u.route({
    bus: "magic",
    pan: t.pan,
    distance: t.distance,
    isPlayer: t.isPlayer ?? !0,
    reverbSend: 0.55
  });
  switch (e) {
    case "fire": {
      x(u, s, i.pinkNoise, {
        bus: "magic",
        type: "lowpass",
        freq: 420 * o,
        sweepTo: 2200 * o,
        q: 0.9,
        gain: 0.16 * a,
        dur: 0.28,
        attack: 0.025,
        at: n,
        out: r
      }), x(u, s, i.brownNoise, {
        bus: "magic",
        type: "lowpass",
        freq: 620 * o,
        sweepTo: 180 * o,
        q: 0.8,
        gain: 0.18 * a,
        dur: 0.42,
        attack: 0.04,
        at: n + 0.04,
        out: r
      }), x(u, s, i.crackle, {
        bus: "magic",
        type: "bandpass",
        freq: 3200 * o,
        q: 2,
        gain: 0.09 * a,
        dur: 0.36,
        attack: 0.03,
        at: n + 0.06,
        out: r
      });
      break;
    }
    case "ice": {
      x(u, s, i.whiteNoise, {
        bus: "magic",
        type: "highpass",
        freq: 3800 * o,
        sweepTo: 1900 * o,
        q: 1.4,
        gain: 0.09 * a,
        dur: 0.28,
        attack: 0.015,
        at: n,
        out: r
      });
      for (const [c, l, h] of [[1568, 0, 0.34], [2349, 0.02, 0.28], [3136, 0.045, 0.22]])
        w(u, s, {
          bus: "magic",
          type: "sine",
          f0: c * o,
          f1: c * 0.992 * o,
          gain: 0.045 * a,
          dur: h,
          attack: 3e-3,
          at: n + l,
          out: r
        });
      x(u, s, i.crackle, {
        bus: "magic",
        type: "highpass",
        freq: 4200 * o,
        q: 2.5,
        gain: 0.1 * a,
        dur: 0.16,
        attack: 2e-3,
        at: n + 0.05,
        out: r
      });
      break;
    }
    case "lightning": {
      w(u, s, {
        bus: "magic",
        type: "sawtooth",
        f0: 260 * o,
        f1: 1180 * o,
        gain: 0.05 * a,
        dur: 0.045,
        attack: 4e-3,
        at: n,
        out: r
      }), x(u, s, i.whiteNoise, {
        bus: "magic",
        type: "highpass",
        freq: 1900 * o,
        sweepTo: 700 * o,
        q: 1.1,
        gain: 0.22 * a,
        dur: 0.18,
        attack: 2e-3,
        at: n + 0.035,
        out: r
      }), w(u, s, {
        bus: "magic",
        type: "sawtooth",
        f0: 1420 * o,
        f1: 145 * o,
        gain: 0.08 * a,
        dur: 0.16,
        attack: 2e-3,
        at: n + 0.035,
        out: r
      }), x(u, s, i.crackle, {
        bus: "magic",
        type: "bandpass",
        freq: 3600 * o,
        q: 3,
        gain: 0.08 * a,
        dur: 0.22,
        attack: 0.01,
        at: n + 0.09,
        out: r
      });
      break;
    }
    case "poison": {
      x(u, s, i.pinkNoise, {
        bus: "magic",
        type: "bandpass",
        freq: 1450 * o,
        sweepTo: 820 * o,
        q: 2.2,
        gain: 0.11 * a,
        dur: 0.34,
        attack: 0.025,
        at: n,
        out: r
      });
      for (let c = 0; c < 4; c++)
        w(u, s, {
          bus: "magic",
          type: "sine",
          f0: (240 + c * 75) * o,
          f1: (480 + c * 90) * o,
          gain: 0.045 * a,
          dur: 0.065,
          attack: 4e-3,
          at: n + 0.04 + c * 0.055,
          out: r
        });
      break;
    }
    case "dark": {
      w(u, s, {
        bus: "magic",
        type: "sawtooth",
        f0: 82.4 * o,
        f1: 68 * o,
        gain: 0.085 * a,
        dur: 0.42,
        attack: 0.04,
        at: n,
        out: r
      }), w(u, s, {
        bus: "magic",
        type: "sine",
        f0: 116.5 * o,
        f1: 110 * o,
        gain: 0.06 * a,
        dur: 0.42,
        attack: 0.05,
        at: n,
        out: r
      }), x(u, s, i.pinkNoise, {
        bus: "magic",
        type: "bandpass",
        freq: 920 * o,
        sweepTo: 420 * o,
        q: 4,
        gain: 0.075 * a,
        dur: 0.38,
        attack: 0.06,
        at: n,
        out: r
      });
      break;
    }
    case "holy": {
      for (const [c, l] of [[440, 0.065], [659.25, 0.045], [880, 0.032], [1318.5, 0.018]])
        w(u, s, {
          bus: "magic",
          type: "sine",
          f0: c * o,
          gain: l * a,
          dur: 0.45,
          attack: 0.025,
          at: n,
          out: r
        });
      x(u, s, i.whiteNoise, {
        bus: "magic",
        type: "highpass",
        freq: 4600 * o,
        q: 1.2,
        gain: 0.035 * a,
        dur: 0.28,
        attack: 0.03,
        at: n,
        out: r
      });
      break;
    }
    case "earth": {
      x(u, s, i.brownNoise, {
        bus: "magic",
        type: "lowpass",
        freq: 550 * o,
        sweepTo: 110 * o,
        q: 1,
        gain: 0.22 * a,
        dur: 0.32,
        attack: 4e-3,
        at: n,
        out: r
      }), w(u, s, {
        bus: "magic",
        type: "sine",
        f0: 130 * o,
        f1: 38 * o,
        gain: 0.2 * a,
        dur: 0.26,
        attack: 3e-3,
        at: n,
        out: r
      });
      break;
    }
    default: {
      x(u, s, i.pinkNoise, {
        bus: "magic",
        type: "bandpass",
        freq: 1400 * o,
        sweepTo: 2800 * o,
        q: 2.8,
        gain: 0.09 * a,
        dur: 0.22,
        attack: 0.015,
        at: n,
        out: r
      }), w(u, s, {
        bus: "magic",
        type: "triangle",
        f0: 523.25 * o,
        f1: 784 * o,
        gain: 0.055 * a,
        dur: 0.22,
        attack: 0.01,
        at: n,
        out: r
      });
      break;
    }
  }
}
const I = {
  sewers: {
    scale: [293.66, 329.63, 349.23, 440, 523.25, 587.33],
    // D minor
    pattern: [0, 2, 3, -1, 4, 3, 2, -1, 0, 3, 5, -1, 4, 2, 1, -1],
    tempoMs: 780,
    wave: "sine",
    bassHz: 73.42,
    cutoffHz: 1600
  },
  prison: {
    scale: [261.63, 293.66, 311.13, 392, 440, 466.16],
    // C dorian
    pattern: [0, -1, 2, 3, 2, -1, 5, 3, 0, 1, 2, -1, 4, 3, 1, -1],
    tempoMs: 720,
    wave: "triangle",
    bassHz: 65.41,
    cutoffHz: 1400
  },
  caves: {
    scale: [329.63, 349.23, 392, 440, 493.88, 523.25],
    // E phrygian
    pattern: [0, 1, -1, 4, 3, -1, 2, 1, 0, -1, 5, 4, -1, 3, 1, -1],
    tempoMs: 860,
    wave: "sine",
    bassHz: 82.41,
    cutoffHz: 1300
  },
  metropolis: {
    scale: [220, 246.94, 261.63, 329.63, 349.23, 415.3],
    // A harmonic minor
    pattern: [0, 2, 3, 5, 4, 3, 2, -1, 0, 3, 4, 5, 3, 2, 1, -1],
    tempoMs: 680,
    wave: "triangle",
    bassHz: 110,
    cutoffHz: 1700
  },
  halls: {
    scale: [185, 196, 220, 246.94, 261.63, 311.13],
    // F# dark ominous
    pattern: [0, 1, -1, 4, 0, -1, 5, 4, 2, 1, -1, 3, 1, -1, 0, -1],
    tempoMs: 640,
    wave: "sawtooth",
    bassHz: 92.5,
    cutoffHz: 850
  }
};
function ee(u, e) {
  const t = (e % 4 + 4) % 4;
  if (t < 2) return u;
  if (t === 2) {
    const s = u.length;
    return u.map((i, n) => {
      const a = u[(n + s / 4) % s];
      return a < 0 ? -1 : a + 1;
    });
  }
  return u.map((s, i) => i === u.length - 2 ? 0 : i % 4 === 0 || i % 4 === 2 && s >= 0 ? s : -1);
}
const G = (u) => u.tempoMs / 1e3, te = 0.25, se = 60;
function _(u) {
  const e = (u ?? "").toLowerCase();
  return /\b(charge|dash|rush|bull|lunge|ram)\b/.test(e) ? "charge" : /\b(slam|crush|crushing|smash|cleave|stomp|quake)\b/.test(e) ? "slam" : /\b(leap|pounce|jump|dive)\b/.test(e) ? "leap" : /\b(spell|cast|arcane|bolt|hex|curse|ritual)\b/.test(e) ? "spell" : /\b(breath|fire|flame|frost|acid|spit|cone)\b/.test(e) ? "breath" : /\b(snipe|sniper|aim|shot|arrow|mark|lock)\b/.test(e) ? "snipe" : /\b(spin|whirl|whirlwind|sweep|flurry)\b/.test(e) ? "spin" : /\b(summon|call|raise|beckon)\b/.test(e) ? "summon" : "generic";
}
function ie(u) {
  if (typeof u == "number") return Math.max(0, Math.min(5, Math.round(u)));
  switch (u) {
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
class ce {
  constructor() {
    f(this, "torchFuelFraction", null);
    f(this, "torchBurning", !1);
    f(this, "ctx", null);
    f(this, "mixer", null);
    f(this, "settings", {
      muted: !1,
      masterVolume: 1,
      sfxVolume: 0.6,
      musicVolume: 0.25,
      ambienceVolume: 0.3,
      uiVolume: 0.5,
      accessibilityCuesEnabled: !1,
      unsettlingVolume: 0.7
    });
    f(this, "ambTimer", null);
    f(this, "musicTimer", null);
    f(this, "region", "sewers");
    f(this, "musicStep", 0);
    /** AudioContext time of the next music step; 0 until the first step is queued. */
    f(this, "nextMusicTime", 0);
    f(this, "combatIntensity", 0);
    f(this, "targetCombatIntensity", 0);
    f(this, "combatTier", "ambient");
    f(this, "accessibilityCooldown", /* @__PURE__ */ new Map());
    f(this, "guardianTheme", null);
    f(this, "guardianStage", 1);
    f(this, "themeHint", null);
    // ---- Buses, noise and panning ----
    f(this, "musicBus", null);
    f(this, "sfxBus", null);
    f(this, "noiseBuf", null);
    f(this, "lastWaterStep", -1);
    f(this, "lastSplashAt", -1);
    f(this, "lastVoiceAt", 0);
    f(this, "gearToneAt", 0);
    // ---- Layered environmental soundscape ----
    f(this, "echoIn", null);
    f(this, "echoDelay", null);
    f(this, "echoFb", null);
    f(this, "windSrc", null);
    f(this, "windFilter", null);
    f(this, "windGain", null);
    f(this, "surroundings", { torch: 0, torchPan: 0, water: 0, theme: "plain", space: 0.3 });
    f(this, "crackleTimer", null);
    f(this, "recentCues", []);
    f(this, "cueCooldown", /* @__PURE__ */ new Map());
    f(this, "floorDepth", 1);
    // ---- World building: landmark beds and discoveries ----
    f(this, "lmSrc", null);
    f(this, "lmFilter", null);
    f(this, "lmPan", null);
    f(this, "lmGain", null);
    f(this, "lmLfo", null);
    f(this, "lmLfoGain", null);
    f(this, "lmVoices", []);
    f(this, "lmKind", "");
    /**
     * The rarer layer: distant sounds chosen for the place, never the same one twice running and each with its own
     * cool-down, so long sessions don't settle into a loop. Deeper regions lean toward the unsettling.
     */
    f(this, "lastPsyche", { kind: "", at: -99 });
  }
  /** Track the local torch independently of nearby sconces. Warn once on crossing 20%. */
  setTorchFuel(e, t) {
    const s = this.torchFuelFraction;
    this.torchFuelFraction = e === null ? null : Math.max(0, Math.min(1, e)), this.torchBurning = t && this.torchFuelFraction !== null && this.torchFuelFraction > 0;
    const i = this.torchFuelFraction;
    if (s !== null && i !== null && i > 0 && this.torchBurning && [0.2, 0.13, 0.08, 0.055, 0.035, 0.02, 0.01].some((n) => s > n && i <= n)) {
      const n = this.ensureContext();
      n && this.settings.ambienceVolume > 0 && (this.noiseBurst(n, { type: "bandpass", freq: 2400, sweepTo: 550, q: 1.2, gain: 0.08 * this.settings.ambienceVolume, dur: 0.5 }), this.noiseBurst(n, { type: "highpass", freq: 1900, gain: 0.05 * this.settings.ambienceVolume, dur: 0.12, at: n.currentTime + 0.2 }));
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
    const s = e && O[e] || null;
    this.guardianStage = t, s !== this.guardianTheme && (this.guardianTheme = s, this.musicStep = 0);
  }
  /** The guardian whose theme is hinted at on this floor. */
  setThemeHint(e) {
    this.themeHint = e && O[e] || null;
  }
  musicTheme() {
    return this.guardianTheme ?? I[this.region] ?? I.sewers;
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
      this.ctx = new e(), this.mixer = new $(this.ctx), this.syncMixerVolumes(), this.mixer.setAcoustics(this.region, this.surroundings.space, this.region === "halls");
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
      for (let i = 0; i < t; i++) s[i] = Math.random() * 2 - 1;
    }
    return this.noiseBuf;
  }
  /**
   * A filtered noise burst: the texture under footsteps, impacts and ambience. No audio files needed.
   * `attack`/`dur` in seconds; `type` is the biquad filter shape.
   */
  noiseBurst(e, t) {
    const s = t.at ?? e.currentTime, i = e.createBufferSource();
    i.buffer = this.noise(e);
    const n = e.createBiquadFilter();
    n.type = t.type, n.frequency.setValueAtTime(t.freq, s), t.sweepTo && n.frequency.exponentialRampToValueAtTime(t.sweepTo, s + t.dur), n.Q.value = t.q ?? 1;
    const a = e.createGain(), o = t.attack ?? 4e-3;
    a.gain.setValueAtTime(1e-4, s), a.gain.linearRampToValueAtTime(t.gain, s + o), a.gain.exponentialRampToValueAtTime(1e-4, s + t.dur), i.connect(n).connect(a).connect(t.out ?? this.panOut(e, t.pan)), i.start(s, Math.random() * 0.5), i.stop(s + t.dur + 0.02);
  }
  /** Dip the music & ambience for ~200 ms under a big hit. */
  duck(e = 0.35, t = 200) {
    if (this.mixer) {
      this.mixer.duck(e, t);
      return;
    }
    const s = this.ctx;
    if (!s || !this.musicBus) return;
    const i = s.currentTime, n = this.musicBus.gain;
    n.cancelScheduledValues(i), n.setValueAtTime(n.value, i), n.linearRampToValueAtTime(e, i + 0.02), n.linearRampToValueAtTime(1, i + t / 1e3 + 0.12);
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
        const i = e.currentTime;
        for (let n = 0; n < 3 + Math.floor(Math.random() * 3); n++)
          this.noiseBurst(e, { type: "bandpass", freq: 2600 + Math.random() * 1400, q: 14, gain: 0.05 * t, dur: 0.12, pan: s, at: i + n * 0.11 });
        break;
      }
      case "caves": {
        const i = e.currentTime, n = [523.25, 659.25, 783.99][Math.floor(Math.random() * 3)];
        for (const a of [1, 1.501]) {
          const o = e.createOscillator(), r = e.createGain();
          o.type = "sine", o.frequency.setValueAtTime(n * a, i), r.gain.setValueAtTime(1e-4, i), r.gain.linearRampToValueAtTime(0.025 * t, i + 0.6), r.gain.exponentialRampToValueAtTime(1e-4, i + 2.6), o.connect(r).connect(this.panOut(e, s)), o.start(i), o.stop(i + 2.7);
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
    this.musicTimer !== null || typeof window > "u" || (this.nextMusicTime = 0, this.musicTimer = window.setInterval(() => this.scheduleMusic(), se));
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
    const t = G(this.musicTheme());
    (this.nextMusicTime === 0 || this.nextMusicTime < e.currentTime - t) && (this.nextMusicTime = e.currentTime + 0.05);
    let s = 0;
    for (; this.nextMusicTime < e.currentTime + te && s++ < 8; )
      this.playMusicStep(this.nextMusicTime), this.nextMusicTime += t;
  }
  playMusicStep(e) {
    if (this.settings.muted || this.settings.musicVolume <= 0.01 || !this.ctx || this.ctx.state !== "running") return;
    const t = this.ctx, s = this.guardianTheme, i = this.musicTheme(), n = this.musicStep % i.pattern.length, a = Math.floor(this.musicStep / i.pattern.length), o = s ? a % 4 < 2 ? s.pattern : s.answer : ee(i.pattern, a);
    this.musicStep++, this.targetCombatIntensity > this.combatIntensity ? this.combatIntensity = Math.min(this.targetCombatIntensity, this.combatIntensity + 0.25) : this.targetCombatIntensity < this.combatIntensity && (this.combatIntensity = Math.max(this.targetCombatIntensity, this.combatIntensity - 0.12));
    const r = Math.max(e, t.currentTime), c = Math.max(0.25, 1 - this.combatIntensity * 0.55);
    if (this.combatIntensity > 0.05) {
      const y = this.combatIntensity * this.settings.musicVolume;
      if (n % 4 === 0) {
        const d = t.createOscillator(), b = t.createGain();
        d.type = "sine", d.frequency.setValueAtTime(115, r), d.frequency.exponentialRampToValueAtTime(42, r + 0.14), b.gain.setValueAtTime(1e-4, r), b.gain.linearRampToValueAtTime(0.12 * y, r + 0.01), b.gain.exponentialRampToValueAtTime(1e-4, r + 0.18), d.connect(b).connect(this.musicOut(t)), d.start(r), d.stop(r + 0.2);
      } else if (this.combatIntensity >= 0.55 && n % 8 === 4)
        this.noiseBurst(t, {
          type: "bandpass",
          freq: 1650,
          q: 1.8,
          gain: 0.065 * y,
          dur: 0.11,
          attack: 3e-3,
          at: r,
          out: this.musicOut(t)
        });
      else if (n % 2 === 1) {
        const d = t.createOscillator(), b = t.createBiquadFilter(), A = t.createGain();
        d.type = "triangle", d.frequency.setValueAtTime(420, r), b.type = "highpass", b.frequency.setValueAtTime(900, r), A.gain.setValueAtTime(1e-4, r), A.gain.linearRampToValueAtTime(0.035 * y, r + 6e-3), A.gain.exponentialRampToValueAtTime(1e-4, r + 0.07), d.connect(b).connect(A).connect(this.musicOut(t)), d.start(r), d.stop(r + 0.08);
      }
    }
    if (this.combatIntensity >= 0.35) {
      const y = Math.min(1, (this.combatIntensity - 0.35) / 0.65), d = y * this.settings.musicVolume, b = t.createBiquadFilter();
      b.type = "lowpass", b.frequency.setValueAtTime(1100 + y * 1200, r), b.connect(this.musicOut(t));
      const A = i.scale[(n % 4 === 0 ? 0 : n % 2 === 0 ? 2 : 4) % i.scale.length] * 0.5, C = Math.min(0.32, i.tempoMs / 1e3 * 0.72), M = t.createOscillator(), R = t.createGain();
      if (M.type = "sawtooth", M.frequency.setValueAtTime(A, r), R.gain.setValueAtTime(1e-4, r), R.gain.linearRampToValueAtTime(0.045 * d, r + 0.025), R.gain.exponentialRampToValueAtTime(1e-4, r + C), M.connect(R).connect(b), M.start(r), M.stop(r + C + 0.03), this.combatIntensity >= 0.75 && n % 2 === 0) {
        const k = t.createOscillator(), B = t.createGain();
        k.type = "sawtooth", k.frequency.setValueAtTime(A * 2, r), B.gain.setValueAtTime(1e-4, r), B.gain.linearRampToValueAtTime(0.025 * d, r + 0.015), B.gain.exponentialRampToValueAtTime(1e-4, r + C * 0.75), k.connect(B).connect(b), k.start(r), k.stop(r + C + 0.02);
      }
    }
    const l = o[n], h = t.createBiquadFilter();
    if (h.type = "lowpass", h.frequency.setValueAtTime(i.cutoffHz, r), h.connect(this.musicOut(t)), n % 8 === 0) {
      const y = t.createOscillator(), d = t.createGain();
      y.type = "sine", y.frequency.setValueAtTime(i.bassHz, r), d.gain.setValueAtTime(1e-4, r), d.gain.linearRampToValueAtTime(0.08 * this.settings.musicVolume * c, r + 0.25), d.gain.exponentialRampToValueAtTime(1e-4, r + 2.4), y.connect(d).connect(h), y.start(r), y.stop(r + 2.45);
    }
    if (s) {
      this.playThemeNote(t, s, l, n, r, h);
      return;
    }
    if (this.themeHint && a % 4 === 3 && n >= i.pattern.length / 2) {
      const y = W(this.themeHint)[n - i.pattern.length / 2];
      y && this.musicNote(t, { freq: y, wave: this.themeHint.wave, gain: 0.05 * c, dur: G(i) * 1.6, at: r, out: h, slide: this.themeHint.slide });
      return;
    }
    if (l < 0 || this.torchIsOut()) return;
    const m = i.scale[l % i.scale.length], p = t.createOscillator(), g = t.createGain();
    p.type = i.wave, p.frequency.setValueAtTime(m, r);
    const T = i.tempoMs / 1e3 * 1.45;
    g.gain.setValueAtTime(1e-4, r), g.gain.linearRampToValueAtTime(0.065 * this.settings.musicVolume * c, r + 0.06), g.gain.exponentialRampToValueAtTime(1e-4, r + T), p.connect(g).connect(h), p.start(r), p.stop(r + T + 0.04);
  }
  /** One step of a guardian's theme: the tune, a second voice from stage 2 and a running line from stage 3. */
  playThemeNote(e, t, s, i, n, a) {
    const o = G(t);
    if (s >= 0) {
      const r = t.scale[s], c = o * t.ring;
      this.musicNote(e, { freq: r, wave: t.wave, gain: 0.1, dur: c, at: n, out: a, slide: t.slide }), t.overtone && this.musicNote(e, { freq: r * t.overtone.ratio, wave: t.wave, gain: 0.1 * t.overtone.gain, dur: c * 0.7, at: n, out: a }), this.guardianStage >= 2 && this.musicNote(e, { freq: r * t.second, wave: "triangle", gain: 0.06, dur: c, at: n, out: a });
    }
    this.guardianStage >= 3 && this.musicNote(e, { freq: t.scale[t.run[i % 4]] * 2, wave: "triangle", gain: 0.035, dur: o * 0.45, at: n + o / 2, out: a });
  }
  musicNote(e, t) {
    const s = e.createOscillator(), i = e.createGain();
    s.type = t.wave, s.frequency.setValueAtTime(t.freq * (t.slide ?? 1), t.at), t.slide && s.frequency.exponentialRampToValueAtTime(t.freq, t.at + Math.min(0.18, t.dur * 0.4)), i.gain.setValueAtTime(1e-4, t.at), i.gain.linearRampToValueAtTime(t.gain * this.settings.musicVolume, t.at + Math.min(0.04, t.dur / 4)), i.gain.exponentialRampToValueAtTime(1e-4, t.at + t.dur), s.connect(i).connect(t.out), s.start(t.at), s.stop(t.at + t.dur + 0.04);
  }
  playDrip() {
    const e = this.ensureContext();
    if (!e) return;
    const t = e.currentTime, s = e.createOscillator(), i = e.createGain();
    s.type = "sine";
    const n = 750 + Math.random() * 450;
    s.frequency.setValueAtTime(n, t), s.frequency.exponentialRampToValueAtTime(n * 1.6, t + 0.08), i.gain.setValueAtTime(1e-4, t), i.gain.linearRampToValueAtTime(0.06 * this.settings.ambienceVolume, t + 0.01), i.gain.exponentialRampToValueAtTime(1e-4, t + 0.14), s.connect(i).connect(this.sfxOut(e)), s.start(t), s.stop(t + 0.15);
  }
  playFootstep(e, t = 0, s = 1, i = "medium") {
    const n = this.ensureContext();
    if (!n || this.settings.sfxVolume <= 0) return;
    const a = n.currentTime, o = i === "heavy" ? 1.25 : i === "light" ? 0.78 : 1, r = this.settings.sfxVolume * s * o, c = e === "stone" || e === "metal" || e === "grate" || e === "marble" ? this.echoSend(n, t) : this.panOut(n, t);
    if (e === "water") {
      this.waterStep(n, a, r, i === "heavy" ? 1 : i === "light" ? 0 : 0.5, c);
      return;
    } else e === "grass" ? this.noiseBurst(n, { type: "highpass", freq: 3200, gain: 0.05 * r, dur: 0.14, attack: 0.02, out: c }) : e === "metal" ? this.noiseBurst(n, { type: "bandpass", freq: 3400, q: 9, gain: 0.06 * r, dur: 0.16, out: c }) : e === "grate" ? (this.noiseBurst(n, { type: "bandpass", freq: 720 + Math.random() * 80, q: 8.5, gain: 0.065 * r, dur: 0.18, out: c }), this.noiseBurst(n, { type: "bandpass", freq: 2800, q: 10, gain: 0.035 * r, dur: 0.12, out: c })) : e === "marble" ? (this.noiseBurst(n, { type: "bandpass", freq: 2600 + Math.random() * 250, q: 3.4, gain: 0.06 * r, dur: 0.055, out: c }), this.noiseBurst(n, { type: "bandpass", freq: 1200, q: 2, gain: 0.035 * r, dur: 0.12, at: a + 0.015, out: c })) : e === "wood" ? this.noiseBurst(n, { type: "bandpass", freq: 650 + Math.random() * 80, q: 3.5, gain: 0.07 * r, dur: 0.09, out: c }) : e === "gravel" ? (this.noiseBurst(n, { type: "highpass", freq: 2300, gain: 0.05 * r, dur: 0.07, out: c }), this.noiseBurst(n, { type: "bandpass", freq: 1100 + Math.random() * 400, q: 1.2, gain: 0.035 * r, dur: 0.09, attack: 0.03, out: c })) : this.noiseBurst(n, { type: "bandpass", freq: 1700 + Math.random() * 300, q: 2.2, gain: 0.05 * r, dur: 0.05, out: c });
    i === "heavy" ? this.noiseBurst(n, { type: "bandpass", freq: 2400 + Math.random() * 300, q: 6.5, gain: 0.032 * r, dur: 0.08, at: a + 0.015, out: c }) : i === "medium" && this.noiseBurst(n, { type: "bandpass", freq: 1500, q: 2.5, gain: 0.016 * r, dur: 0.055, at: a + 0.015, out: c });
    const l = e === "metal" || e === "marble" ? "stone" : e, h = n.createOscillator(), m = n.createGain();
    if (l === "grass")
      h.type = "triangle", h.frequency.setValueAtTime(190, a), h.frequency.exponentialRampToValueAtTime(90, a + 0.06);
    else if (l === "wood")
      h.type = "triangle", h.frequency.setValueAtTime(115, a), h.frequency.exponentialRampToValueAtTime(70, a + 0.08);
    else if (l === "grate")
      h.type = "triangle", h.frequency.setValueAtTime(195, a), h.frequency.exponentialRampToValueAtTime(88, a + 0.11);
    else {
      const p = i === "heavy" ? 115 : i === "light" ? 165 : 140;
      h.type = "triangle", h.frequency.setValueAtTime(p + Math.random() * 25, a), h.frequency.exponentialRampToValueAtTime(55, a + 0.055);
    }
    m.gain.setValueAtTime(0.11 * r, a), m.gain.exponentialRampToValueAtTime(1e-4, a + 0.085), h.connect(m).connect(c), h.start(a), h.stop(a + 0.095);
  }
  /**
   * One wading step, drawn from four gaits (a plunge, a slosh, a drag, a light patter) and never the same one twice
   * running, each with its own pitch and length. At most three short voices.
   */
  waterStep(e, t, s, i, n) {
    let a = Math.floor(Math.random() * 4);
    a === this.lastWaterStep && (a = (a + 1) % 4), this.lastWaterStep = a;
    const o = (1.12 - i * 0.24) * (0.9 + Math.random() * 0.2), r = (c, l, h, m, p, g, T = 0, y = 1) => this.noiseBurst(e, { type: c, freq: l * o, sweepTo: h * o, q: y, gain: m * s, dur: p * (0.9 + Math.random() * 0.25), attack: g, at: t + T, out: n });
    switch (a) {
      case 0:
        r("lowpass", 1300, 380, 0.1, 0.2, 8e-3), r("bandpass", 2300, 1e3, 0.032, 0.1, 0.01, 0.06, 1.8);
        break;
      case 1:
        r("lowpass", 780, 1250, 0.075, 0.26, 0.07), r("bandpass", 1700, 800, 0.03, 0.13, 0.02, 0.13, 1.6);
        break;
      case 2:
        r("bandpass", 620, 980, 0.085, 0.3, 0.1, 0, 0.9);
        break;
      default:
        r("lowpass", 1700, 620, 0.07, 0.13, 6e-3), r("bandpass", 2700, 1500, 0.022, 0.07, 6e-3, 0.05 + Math.random() * 0.05, 2.4);
    }
    this.bloop(e, t + 0.01, (210 + Math.random() * 130) * o, 1.7, (0.012 + Math.random() * 0.04) * s, 0.08, n);
  }
  /** An air pocket closing under water: a short sine gliding up. */
  bloop(e, t, s, i, n, a, o) {
    const r = e.createOscillator(), c = e.createGain();
    r.type = "sine", r.frequency.setValueAtTime(s, t), r.frequency.exponentialRampToValueAtTime(s * i, t + a), c.gain.setValueAtTime(1e-4, t), c.gain.linearRampToValueAtTime(n, t + a * 0.12), c.gain.exponentialRampToValueAtTime(1e-4, t + a), r.connect(c).connect(o), r.start(t), r.stop(t + a + 0.02);
  }
  /** Something hits the water: `weight` 0..1 from an arrow to a falling body. Bursts of cues collapse into one splash. */
  playSplashAt(e, t) {
    const s = this.ctx;
    if (!s || s.state !== "running" || this.settings.muted || this.settings.sfxVolume <= 0) return;
    const i = s.currentTime;
    if (i - this.lastSplashAt < 0.11) return;
    this.lastSplashAt = i;
    const n = Math.max(0, Math.min(1, t));
    if (n < 0.04) return;
    const a = this.settings.sfxVolume, o = (1.25 - n * 0.5) * (0.88 + Math.random() * 0.24), r = this.echoSend(s, e);
    this.noiseBurst(s, { type: "lowpass", freq: 1900 * o, sweepTo: 340 * o, gain: (0.04 + 0.1 * n) * a, dur: 0.16 + n * 0.26, attack: 6e-3, out: r }), n > 0.35 && this.noiseBurst(s, { type: "bandpass", freq: 2600 * o, sweepTo: 1500 * o, q: 1.3, gain: 0.028 * n * a, dur: 0.22, attack: 0.05, at: i + 0.12 + Math.random() * 0.06, out: r }), this.bloop(s, i + 0.02, (260 - 130 * n) * o, 1.6, 0.06 * n * a, 0.12, r);
  }
  /** Marsh gas breaking the surface: two or three soft bubbles. */
  playBubbleAt(e, t) {
    const s = this.ctx;
    if (!s || s.state !== "running" || this.settings.muted) return;
    const i = this.settings.ambienceVolume * t;
    if (i <= 5e-3) return;
    const n = this.panOut(s, e), a = 2 + Math.floor(Math.random() * 2);
    for (let o = 0; o < a; o++) this.bloop(s, s.currentTime + o * (0.07 + Math.random() * 0.06), 150 + Math.random() * 160, 1.9, 0.035 * i, 0.07 + Math.random() * 0.04, n);
  }
  /** Legacy single-oscillator hit for A/B comparison in the developer audio laboratory. */
  playLegacyHit(e = !1, t = 0, s = !1) {
    const i = this.ensureContext();
    if (!i || this.settings.sfxVolume <= 0) return;
    const n = i.currentTime;
    this.noiseBurst(i, { type: "lowpass", freq: e ? 1800 : 1200, sweepTo: 300, gain: (e ? 0.22 : 0.14) * this.settings.sfxVolume, dur: e ? 0.2 : 0.12, pan: t }), (e || s) && this.duck(0.35, 200);
    const a = i.createOscillator(), o = i.createGain();
    a.type = e ? "sawtooth" : "square", a.frequency.setValueAtTime(e ? 320 : 210, n), a.frequency.exponentialRampToValueAtTime(55, n + (e ? 0.16 : 0.1)), o.gain.setValueAtTime((e ? 0.24 : 0.16) * this.settings.sfxVolume, n), o.gain.exponentialRampToValueAtTime(1e-4, n + (e ? 0.17 : 0.11)), a.connect(o).connect(this.sfxOut(i)), a.start(n), a.stop(n + 0.18);
  }
  playHit(e = !1, t = 0, s = !1, i) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || v(this.mixer, {
      weaponCategory: "sword",
      material: "flesh",
      outcome: e ? "crit" : "hit",
      crit: e,
      pan: t,
      intensity: s ? 1.3 : 1,
      ...i
    });
  }
  playMiss(e = 0, t) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || v(this.mixer, {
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
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || v(this.mixer, e);
  }
  playMagic(e, t) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || V(this.mixer, e, t);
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
  setAcoustics(e, t, s = !1, i) {
    this.region = e, this.surroundings = { ...this.surroundings, space: t, ...i ? { theme: i } : {} }, this.mixer?.setAcoustics(e, t, s, i);
  }
  getAcousticProfile() {
    return this.mixer?.getAcousticProfile() ?? null;
  }
  // ---------------------------------------------------------------- Phase 3: weapons, bodies, creatures
  tone(e, t) {
    const s = e.createOscillator(), i = e.createGain();
    s.type = t.type, s.frequency.setValueAtTime(t.f0, t.at), t.f1 && s.frequency.exponentialRampToValueAtTime(t.f1, t.at + t.dur), i.gain.setValueAtTime(1e-4, t.at), i.gain.linearRampToValueAtTime(t.gain, t.at + (t.attack ?? 4e-3)), i.gain.exponentialRampToValueAtTime(1e-4, t.at + t.dur), s.connect(i).connect(t.out), s.start(t.at), s.stop(t.at + t.dur + 0.02);
  }
  /**
   * Layered weapon swing synchronized to animation timing.
   */
  playSwing(e, t = 0, s = 0, i = 1, n) {
    if (!this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0) return;
    const o = e === "smash" ? "hammer" : e === "thrust" ? "spear" : e === "jab2" ? "dagger" : e === "draw" ? "bow" : e === "flick" || e === "cast" ? "wand" : e === "bite" ? "natural" : "sword";
    S(this.mixer, {
      weaponCategory: n?.weaponCategory ?? o,
      pan: t,
      delay: s,
      gainScale: i,
      isPlayer: n?.isPlayer ?? i >= 0.9,
      ...n
    });
  }
  /** Layered material-aware combat impact synchronized to strike frame. */
  playImpact(e, t = !1, s = 0, i = 0, n = !1, a) {
    if (!this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0) return;
    const c = {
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
    }[e] ?? "flesh", l = a?.outcome ?? (c === "shield" ? "block" : t ? "crit" : "hit");
    v(this.mixer, {
      material: c,
      outcome: l,
      crit: t,
      pan: s,
      delay: i,
      intensity: n ? 1.3 : 1,
      ...a
    });
  }
  /** A short creature voice as it attacks (rate-limited so a pack doesn't become a choir). */
  playCreature(e, t = 0, s = 0, i = 1) {
    const n = this.ensureContext();
    if (!n || this.settings.sfxVolume <= 0 || n.currentTime - this.lastVoiceAt < 0.6) return;
    this.lastVoiceAt = n.currentTime;
    const a = this.settings.sfxVolume * 0.8 * i, o = n.currentTime + Math.max(0, s), r = this.panOut(n, t);
    switch (K(e)) {
      case "squeak":
        this.tone(n, { type: "triangle", f0: 1700 + Math.random() * 400, f1: 2400, at: o, dur: 0.07, gain: 0.035 * a, out: r });
        break;
      case "click":
        for (let l = 0; l < 3; l++) this.noiseBurst(n, { type: "bandpass", freq: 3e3, q: 8, gain: 0.05 * a, dur: 0.02, at: o + l * 0.035, out: r });
        break;
      case "rattle":
        for (let l = 0; l < 4; l++) this.noiseBurst(n, { type: "bandpass", freq: 1800 + l * 150, q: 5, gain: 0.04 * a, dur: 0.025, at: o + l * 0.03, out: r });
        break;
      case "grind":
        this.noiseBurst(n, { type: "lowpass", freq: 400, gain: 0.07 * a, dur: 0.25, attack: 0.05, at: o, out: r }), this.tone(n, { type: "sawtooth", f0: 55, f1: 48, at: o, dur: 0.25, gain: 0.03 * a, attack: 0.05, out: r });
        break;
      case "whisper":
        this.noiseBurst(n, { type: "bandpass", freq: 2200, sweepTo: 1300, q: 4, gain: 0.04 * a, dur: 0.3, attack: 0.08, at: o, out: r });
        break;
      case "croak":
        this.tone(n, { type: "square", f0: 140, f1: 90, at: o, dur: 0.12, gain: 0.03 * a, out: r }), this.tone(n, { type: "square", f0: 150, f1: 95, at: o + 0.16, dur: 0.14, gain: 0.03 * a, out: r });
        break;
      case "clang":
        for (const [l, h] of [[880, 0.05], [1320 * 1.07, 0.03], [2210, 0.018]])
          this.tone(n, { type: "sine", f0: l, f1: l * 0.995, at: o, dur: 1.1, gain: h * a * 2, out: r }), this.tone(n, { type: "sine", f0: l, f1: l * 0.995, at: o + 0.32, dur: 1, gain: h * a * 1.6, out: r });
        break;
      case "gurgle":
        this.tone(n, { type: "sine", f0: 110, f1: 210, at: o, dur: 0.14, gain: 0.06 * a, out: r }), this.tone(n, { type: "sine", f0: 130, f1: 240, at: o + 0.1, dur: 0.1, gain: 0.04 * a, out: r });
        break;
      default: {
        const l = n.createBiquadFilter();
        l.type = "lowpass", l.frequency.setValueAtTime(700, o), l.frequency.exponentialRampToValueAtTime(260, o + 0.22), l.connect(r), this.tone(n, { type: "sawtooth", f0: 92 + Math.random() * 20, f1: 70, at: o, dur: 0.22, gain: 0.05 * a, attack: 0.03, out: l });
      }
    }
  }
  /** Quaffing / eating: a glug or a crunch, so using an item is heard as well as seen. */
  playConsume(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const i = this.settings.sfxVolume, n = s.currentTime, a = this.panOut(s, t);
    if (e === "drink")
      for (let o = 0; o < 3; o++) this.tone(s, { type: "sine", f0: 240 + o * 30, f1: 420 + o * 40, at: n + o * 0.11, dur: 0.08, gain: 0.06 * i, out: a });
    else if (e === "eat")
      for (let o = 0; o < 3; o++) this.noiseBurst(s, { type: "bandpass", freq: 1400 + Math.random() * 600, q: 2, gain: 0.07 * i, dur: 0.05, at: n + o * 0.13, out: a });
    else
      this.noiseBurst(s, { type: "highpass", freq: 3600, sweepTo: 1800, gain: 0.04 * i, dur: 0.25, attack: 0.05, at: n, out: a }), this.tone(s, { type: "sine", f0: 523, f1: 784, at: n + 0.12, dur: 0.3, gain: 0.04 * i, attack: 0.05, out: a });
  }
  /** Phase 4: a sconce catching: a soft whoomp of air and a crackle as the old wood takes. */
  playIgnite(e = 0) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = this.settings.sfxVolume, i = t.currentTime, n = this.panOut(t, e);
    this.noiseBurst(t, { type: "lowpass", freq: 900, sweepTo: 2400, gain: 0.09 * s, dur: 0.32, attack: 0.04, at: i, out: n });
    for (let a = 0; a < 4; a++)
      this.noiseBurst(t, { type: "bandpass", freq: 2600 + Math.random() * 1800, q: 3, gain: 0.035 * s, dur: 0.03, at: i + 0.18 + a * (0.06 + Math.random() * 0.05), out: n });
  }
  /**
   * The torch gutters out: a wet hiss that falls away, a soft low gasp as the flame collapses, a last few crackles,
   * then a faint cold draught. Synthesized like every other cue, no audio files.
   */
  playExtinguish(e = 0) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = this.settings.sfxVolume, i = t.currentTime, n = this.panOut(t, e);
    this.noiseBurst(t, { type: "lowpass", freq: 520, sweepTo: 140, q: 0.9, gain: 0.11 * s, dur: 0.5, attack: 0.02, at: i, out: n }), this.noiseBurst(t, { type: "highpass", freq: 5200, sweepTo: 1400, q: 0.6, gain: 0.05 * s, dur: 1.3, attack: 0.06, at: i + 0.04, out: n });
    for (let a = 0; a < 5; a++)
      this.noiseBurst(t, { type: "bandpass", freq: 2200 + Math.random() * 2e3, q: 3, gain: (0.035 - a * 6e-3) * s, dur: 0.025, at: i + 0.12 + a * (0.12 + a * 0.05), out: n });
    this.noiseBurst(t, { type: "bandpass", freq: 320, sweepTo: 520, q: 0.7, gain: 0.03 * s, dur: 2.4, attack: 0.9, at: i + 0.5, out: n });
  }
  playDoor(e = 0) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = t.currentTime, i = this.settings.sfxVolume;
    this.creak(t, s + 0.05, 0.045 * i, e, 0.45 + Math.random() * 0.25);
    const n = t.createOscillator(), a = t.createGain();
    n.type = "triangle", n.frequency.setValueAtTime(620, s), n.frequency.exponentialRampToValueAtTime(190, s + 0.032), a.gain.setValueAtTime(0.11 * i, s), a.gain.exponentialRampToValueAtTime(1e-4, s + 0.035), n.connect(a).connect(this.sfxOut(t)), n.start(s), n.stop(s + 0.04);
    const o = t.createBiquadFilter();
    o.type = "bandpass", o.frequency.setValueAtTime(340, s + 0.025), o.frequency.linearRampToValueAtTime(520, s + 0.14), o.frequency.linearRampToValueAtTime(280, s + 0.24), o.Q.value = 3.2, o.connect(this.sfxOut(t));
    const r = t.createOscillator(), c = t.createGain();
    r.type = "sawtooth", r.frequency.setValueAtTime(98, s + 0.025), r.frequency.linearRampToValueAtTime(132, s + 0.11), r.frequency.linearRampToValueAtTime(86, s + 0.23), c.gain.setValueAtTime(1e-4, s + 0.025), c.gain.linearRampToValueAtTime(0.08 * i, s + 0.06), c.gain.linearRampToValueAtTime(0.045 * i, s + 0.15), c.gain.exponentialRampToValueAtTime(1e-4, s + 0.25), r.connect(c).connect(o), r.start(s + 0.025), r.stop(s + 0.26);
  }
  playBleedTick() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    const t = e.currentTime, s = e.createOscillator(), i = e.createGain();
    s.type = "sine", s.frequency.setValueAtTime(135, t), s.frequency.exponentialRampToValueAtTime(58, t + 0.14), i.gain.setValueAtTime(0.14 * this.settings.sfxVolume, t), i.gain.exponentialRampToValueAtTime(1e-4, t + 0.15), s.connect(i).connect(this.sfxOut(e)), s.start(t), s.stop(t + 0.16);
  }
  playHeartbeat() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    const t = e.currentTime, s = this.settings.sfxVolume;
    [0, 0.18].forEach((i, n) => {
      const a = t + i, o = e.createOscillator(), r = e.createGain();
      o.type = "sine", o.frequency.setValueAtTime(n === 0 ? 74 : 62, a), o.frequency.exponentialRampToValueAtTime(34, a + 0.12), r.gain.setValueAtTime((n === 0 ? 0.2 : 0.14) * s, a), r.gain.exponentialRampToValueAtTime(1e-4, a + 0.14), o.connect(r).connect(this.sfxOut(e)), o.start(a), o.stop(a + 0.15);
    });
  }
  playBossIntro(e) {
    this.playBossChamberStinger(e), e && this.playGuardian(e, "enter");
  }
  /** A guardian's own voice (guardianVoices.ts). False when this creature has none, so the caller can use a plain cue. */
  playGuardian(e, t, s, i = 0) {
    const n = N(e, t, s);
    if (!n) return !1;
    const a = this.ensureContext();
    if (!a || this.settings.sfxVolume <= 0) return !0;
    const o = a.currentTime, r = this.settings.sfxVolume, c = this.mixer ? this.mixer.route({ bus: "enemyCombat", pan: i, distance: 0, isPlayer: !1, reverbSend: 0.4 }) : this.panOut(a, i);
    for (const l of n.notes) {
      const h = a.createOscillator(), m = a.createGain(), p = o + l.at;
      h.type = l.wave, h.frequency.setValueAtTime(Math.max(20, l.from), p), h.frequency.exponentialRampToValueAtTime(Math.max(20, l.to), p + l.dur), m.gain.setValueAtTime(1e-4, p), m.gain.linearRampToValueAtTime(l.gain * r, p + Math.min(0.05, l.dur / 3)), m.gain.exponentialRampToValueAtTime(1e-4, p + l.dur), h.connect(m).connect(c), h.start(p), h.stop(p + l.dur + 0.03);
    }
    for (const l of n.hiss) this.noiseBurst(a, { type: l.type, freq: l.freq, sweepTo: l.to, gain: l.gain * r, dur: l.dur, at: o + l.at, out: c });
    return !0;
  }
  /**
   * Dramatic brass & percussion stinger when entering a boss chamber (#78).
   */
  playBossChamberStinger(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const i = s.currentTime, n = this.settings.sfxVolume, a = this.mixer ? this.mixer.route({ bus: "music", pan: t, isPlayer: !0, reverbSend: 0.55 }) : this.panOut(s, t), o = s.createBiquadFilter();
    o.type = "lowpass", o.frequency.setValueAtTime(280, i), o.frequency.exponentialRampToValueAtTime(1600, i + 0.28), o.frequency.exponentialRampToValueAtTime(620, i + 1.3), o.connect(a);
    const r = e && /warden|lich|king/i.test(e) ? 65.41 : 73.42;
    [r, r * 1.5, r * 2, r * 2.12].forEach((h, m) => {
      const p = s.createOscillator(), g = s.createGain();
      p.type = "sawtooth", p.frequency.setValueAtTime(h, i), g.gain.setValueAtTime(1e-4, i), g.gain.linearRampToValueAtTime((m === 3 ? 0.05 : 0.095) * n, i + 0.09), g.gain.exponentialRampToValueAtTime(1e-4, i + 1.35), p.connect(g).connect(o), p.start(i), p.stop(i + 1.4);
    });
    const c = s.createOscillator(), l = s.createGain();
    c.type = "sine", c.frequency.setValueAtTime(135, i), c.frequency.exponentialRampToValueAtTime(42, i + 0.35), l.gain.setValueAtTime(1e-4, i), l.gain.linearRampToValueAtTime(0.24 * n, i + 0.01), l.gain.exponentialRampToValueAtTime(1e-4, i + 0.55), c.connect(l).connect(a), c.start(i), c.stop(i + 0.58), this.noiseBurst(s, { type: "highpass", freq: 1800, gain: 0.09 * n, dur: 0.45, attack: 5e-3, at: i, out: a });
  }
  /**
   * Escalating brass & percussion stinger when a boss triggers a phase shift (#78).
   */
  playBossPhaseTransition(e = 2, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const i = s.currentTime, n = this.settings.sfxVolume, a = this.mixer ? this.mixer.route({ bus: "music", pan: t, isPlayer: !0, reverbSend: 0.6 }) : this.panOut(s, t), r = 73.42 * (1 + (Math.max(1, Math.min(4, e)) - 1) * 0.12), c = s.createBiquadFilter();
    c.type = "lowpass", c.frequency.setValueAtTime(400, i), c.frequency.exponentialRampToValueAtTime(2200, i + 0.22), c.connect(a);
    for (let l = 0; l < 2; l++) {
      const h = i + l * 0.14, m = s.createOscillator(), p = s.createGain();
      m.type = "sine", m.frequency.setValueAtTime(150 + l * 20, h), m.frequency.exponentialRampToValueAtTime(44, h + 0.28), p.gain.setValueAtTime(1e-4, h), p.gain.linearRampToValueAtTime(0.22 * n, h + 8e-3), p.gain.exponentialRampToValueAtTime(1e-4, h + 0.38), m.connect(p).connect(a), m.start(h), m.stop(h + 0.4);
    }
    [r, r * 1.25, r * 1.5, r * 2].forEach((l, h) => {
      const m = i + h * 0.07, p = s.createOscillator(), g = s.createGain();
      p.type = "sawtooth", p.frequency.setValueAtTime(l, m), g.gain.setValueAtTime(1e-4, m), g.gain.linearRampToValueAtTime(0.095 * n, m + 0.04), g.gain.exponentialRampToValueAtTime(1e-4, m + 0.75), p.connect(g).connect(c), p.start(m), p.stop(m + 0.78);
    }), this.noiseBurst(s, { type: "bandpass", freq: 2400, q: 1.5, gain: 0.08 * n, dur: 0.35, attack: 4e-3, at: i + 0.14, out: a });
  }
  playDeath(e = !1) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = t.currentTime, i = this.settings.sfxVolume;
    if (e)
      [246.94, 220, 185, 130.81].forEach((a, o) => {
        const r = s + o * 0.12, c = t.createOscillator(), l = t.createGain();
        c.type = "triangle", c.frequency.setValueAtTime(a, r), l.gain.setValueAtTime(0.16 * i, r), l.gain.exponentialRampToValueAtTime(1e-4, r + 0.35), c.connect(l).connect(this.sfxOut(t)), c.start(r), c.stop(r + 0.36);
      });
    else {
      const n = t.createOscillator(), a = t.createGain();
      n.type = "triangle", n.frequency.setValueAtTime(175, s), n.frequency.exponentialRampToValueAtTime(48, s + 0.22), a.gain.setValueAtTime(0.16 * i, s), a.gain.exponentialRampToValueAtTime(1e-4, s + 0.24), n.connect(a).connect(this.sfxOut(t)), n.start(s), n.stop(s + 0.25);
    }
  }
  playPickup() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    const t = e.currentTime, s = e.createOscillator(), i = e.createGain();
    s.type = "triangle", s.frequency.setValueAtTime(520, t), s.frequency.setValueAtTime(780, t + 0.05), i.gain.setValueAtTime(0.12 * this.settings.sfxVolume, t), i.gain.exponentialRampToValueAtTime(1e-4, t + 0.15), s.connect(i).connect(this.sfxOut(e)), s.start(t), s.stop(t + 0.16);
  }
  /**
   * Inventory overhaul: a rare find. Restrained: Rare gets a soft two-note lift, Epic a third note, Legendary and
   * Mythic a low bell under it. Rank 0–1 use the plain pickup.
   */
  playRareFind(e) {
    const t = this.ensureContext();
    if (!t || this.settings.sfxVolume <= 0) return;
    const s = e >= 4 ? [523.25, 783.99, 1046.5, 1318.5] : e >= 3 ? [587.33, 880, 1174.66] : [659.25, 987.77], i = (e >= 4 ? 0.13 : 0.1) * this.settings.sfxVolume;
    if (s.forEach((n, a) => {
      const o = t.currentTime + a * 0.07, r = t.createOscillator(), c = t.createGain();
      r.type = "sine", r.frequency.setValueAtTime(n, o), c.gain.setValueAtTime(i, o), c.gain.exponentialRampToValueAtTime(1e-4, o + 0.4), r.connect(c).connect(this.sfxOut(t)), r.start(o), r.stop(o + 0.42);
    }), e >= 4) {
      const n = t.currentTime, a = t.createOscillator(), o = t.createGain();
      a.type = "triangle", a.frequency.setValueAtTime(e >= 5 ? 130.81 : 174.61, n), o.gain.setValueAtTime(0.09 * this.settings.sfxVolume, n), o.gain.exponentialRampToValueAtTime(1e-4, n + 1.1), a.connect(o).connect(this.sfxOut(t)), a.start(n), a.stop(n + 1.15);
    }
  }
  playLevelUp() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    const t = [440, 554.37, 659.25, 880, 1108.73];
    t.forEach((s, i) => {
      const n = e.currentTime + i * 0.065, a = e.createOscillator(), o = e.createGain();
      a.type = i === t.length - 1 ? "sine" : "triangle", a.frequency.setValueAtTime(s, n), o.gain.setValueAtTime(0.14 * this.settings.sfxVolume, n), o.gain.exponentialRampToValueAtTime(1e-4, n + 0.3), a.connect(o).connect(this.sfxOut(e)), a.start(n), a.stop(n + 0.32);
    });
  }
  playUpgradeChime() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    [587.33, 880, 1174.66].forEach((s, i) => {
      const n = e.currentTime + i * 0.06, a = e.createOscillator(), o = e.createGain();
      a.type = "sine", a.frequency.setValueAtTime(s, n), o.gain.setValueAtTime(0.15 * this.settings.sfxVolume, n), o.gain.exponentialRampToValueAtTime(1e-4, n + 0.35), a.connect(o).connect(this.sfxOut(e)), a.start(n), a.stop(n + 0.36);
    });
  }
  playWandZap(e, t = 0) {
    if (!this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0) return;
    const i = J(e);
    V(this.mixer, i, { pan: t, isPlayer: !0, intensity: 1.05 });
  }
  playRegionEnter() {
    const e = this.ensureContext();
    if (!e || this.settings.sfxVolume <= 0) return;
    [220, 277.18, 329.63].forEach((s, i) => {
      const n = e.currentTime + i * 0.08, a = e.createOscillator(), o = e.createGain();
      a.type = "triangle", a.frequency.setValueAtTime(s, n), o.gain.setValueAtTime(0.09 * this.settings.sfxVolume, n), o.gain.exponentialRampToValueAtTime(1e-4, n + 0.75), a.connect(o).connect(this.sfxOut(e)), a.start(n), a.stop(n + 0.78);
    });
  }
  playBossTelegraph(e = 0, t, s = 0) {
    this.playEnemyWindup(t ? _(t) : "generic", e, s);
  }
  /**
   * Directional, recognizable wind-up signatures for major enemy telegraphs (#73).
   */
  playEnemyWindup(e, t = 0, s = 0) {
    const i = this.ensureContext();
    if (!i || this.settings.sfxVolume <= 0) return;
    const n = e === "charge" || e === "slam" || e === "leap" || e === "spell" || e === "breath" || e === "snipe" || e === "spin" || e === "summon" || e === "generic" ? e : _(e), a = i.currentTime, o = this.settings.sfxVolume, r = this.mixer ? this.mixer.route({ bus: "enemyCombat", pan: t, distance: s, isPlayer: !1, reverbSend: 0.45 }) : this.panOut(i, t);
    switch (n) {
      case "charge": {
        const c = i.createOscillator(), l = i.createGain();
        c.type = "sawtooth", c.frequency.setValueAtTime(85, a), c.frequency.exponentialRampToValueAtTime(240, a + 0.34), l.gain.setValueAtTime(1e-4, a), l.gain.linearRampToValueAtTime(0.14 * o, a + 0.06), l.gain.exponentialRampToValueAtTime(1e-4, a + 0.36), c.connect(l).connect(r), c.start(a), c.stop(a + 0.38), this.noiseBurst(i, { type: "bandpass", freq: 520, sweepTo: 1800, q: 2.2, gain: 0.1 * o, dur: 0.32, attack: 0.04, at: a, out: r });
        break;
      }
      case "slam": {
        const c = i.createOscillator(), l = i.createGain();
        c.type = "triangle", c.frequency.setValueAtTime(140, a), c.frequency.exponentialRampToValueAtTime(52, a + 0.38), l.gain.setValueAtTime(1e-4, a), l.gain.linearRampToValueAtTime(0.18 * o, a + 0.08), l.gain.exponentialRampToValueAtTime(1e-4, a + 0.4), c.connect(l).connect(r), c.start(a), c.stop(a + 0.42), this.noiseBurst(i, { type: "lowpass", freq: 380, gain: 0.12 * o, dur: 0.25, attack: 0.05, at: a, out: r });
        break;
      }
      case "leap": {
        const c = i.createOscillator(), l = i.createGain();
        c.type = "sine", c.frequency.setValueAtTime(260, a), c.frequency.exponentialRampToValueAtTime(780, a + 0.24), l.gain.setValueAtTime(1e-4, a), l.gain.linearRampToValueAtTime(0.14 * o, a + 0.03), l.gain.exponentialRampToValueAtTime(1e-4, a + 0.26), c.connect(l).connect(r), c.start(a), c.stop(a + 0.28);
        break;
      }
      case "spell": {
        [440, 659.25, 880].forEach((c, l) => {
          const h = i.createOscillator(), m = i.createGain();
          h.type = "sine", h.frequency.setValueAtTime(c, a + l * 0.04), h.frequency.exponentialRampToValueAtTime(c * 1.25, a + 0.32), m.gain.setValueAtTime(1e-4, a + l * 0.04), m.gain.linearRampToValueAtTime(0.08 * o, a + l * 0.04 + 0.04), m.gain.exponentialRampToValueAtTime(1e-4, a + 0.36), h.connect(m).connect(r), h.start(a + l * 0.04), h.stop(a + 0.38);
        });
        break;
      }
      case "breath": {
        this.noiseBurst(i, { type: "bandpass", freq: 420, sweepTo: 2400, q: 2.8, gain: 0.14 * o, dur: 0.42, attack: 0.12, at: a, out: r });
        break;
      }
      case "snipe": {
        const c = i.createOscillator(), l = i.createGain();
        c.type = "triangle", c.frequency.setValueAtTime(1180, a), c.frequency.exponentialRampToValueAtTime(1760, a + 0.18), l.gain.setValueAtTime(1e-4, a), l.gain.linearRampToValueAtTime(0.11 * o, a + 0.015), l.gain.exponentialRampToValueAtTime(1e-4, a + 0.24), c.connect(l).connect(r), c.start(a), c.stop(a + 0.26);
        break;
      }
      case "spin": {
        for (let c = 0; c < 3; c++)
          this.noiseBurst(i, { type: "bandpass", freq: 900 + c * 240, q: 2, gain: 0.09 * o, dur: 0.09, attack: 0.01, at: a + c * 0.09, out: r });
        break;
      }
      case "summon": {
        [196, 293.66].forEach((c) => {
          const l = i.createOscillator(), h = i.createGain();
          l.type = "triangle", l.frequency.setValueAtTime(c, a), h.gain.setValueAtTime(1e-4, a), h.gain.linearRampToValueAtTime(0.09 * o, a + 0.1), h.gain.exponentialRampToValueAtTime(1e-4, a + 0.48), l.connect(h).connect(r), l.start(a), l.stop(a + 0.5);
        });
        break;
      }
      default: {
        const c = i.createOscillator(), l = i.createGain();
        c.type = "sawtooth", c.frequency.setValueAtTime(95, a), c.frequency.linearRampToValueAtTime(60, a + 0.32), l.gain.setValueAtTime(0.16 * o, a), l.gain.exponentialRampToValueAtTime(1e-4, a + 0.34), c.connect(l).connect(r), c.start(a), c.stop(a + 0.35);
        break;
      }
    }
  }
  // ---- Event sounds added in the polish pass: every SimEvent that matters now makes a sound ----
  /** A short run of oscillator notes, `step` seconds apart; the base of most stings below. */
  notes(e, t = {}) {
    const s = this.ensureContext(), i = t.vol ?? this.settings.sfxVolume;
    if (!s || i <= 0) return;
    const n = this.panOut(s, t.pan);
    e.forEach((a, o) => {
      const r = s.currentTime + o * (t.step ?? 0.07), c = t.dur ?? 0.2, l = s.createOscillator(), h = s.createGain();
      l.type = t.type ?? "triangle", l.frequency.setValueAtTime(a, r), t.glideTo && l.frequency.exponentialRampToValueAtTime(t.glideTo, r + c), h.gain.setValueAtTime(1e-4, r), h.gain.linearRampToValueAtTime((t.gain ?? 0.12) * i, r + 8e-3), h.gain.exponentialRampToValueAtTime(1e-4, r + c), l.connect(h).connect(n), l.start(r), l.stop(r + c + 0.02);
    });
  }
  playTrap(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const i = this.settings.sfxVolume;
    this.noiseBurst(s, { type: "highpass", freq: 2400, gain: 0.22 * i, dur: 0.05, pan: t }), e === "fire" ? this.noiseBurst(s, { type: "lowpass", freq: 900, sweepTo: 3e3, gain: 0.3 * i, dur: 0.5, attack: 0.03, pan: t }) : e === "alarm" ? this.notes([880, 660, 880, 660], { type: "square", dur: 0.12, step: 0.14, gain: 0.08, pan: t }) : e === "chilling" ? this.notes([1500, 1200], { type: "sine", dur: 0.35, step: 0.05, gain: 0.08, pan: t }) : e === "toxic_vent" ? this.noiseBurst(s, { type: "bandpass", freq: 500, q: 0.8, gain: 0.25 * i, dur: 0.7, attack: 0.08, pan: t }) : this.notes([300], { type: "sawtooth", dur: 0.12, glideTo: 120, gain: 0.1, pan: t });
  }
  /** The regions' own mechanics (core/regionMechanics.ts): water taking hold, a gate, a crystal, a bell, a breath of fire. */
  playWorks(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const i = this.settings.sfxVolume;
    e === "sweep" ? this.noiseBurst(s, { type: "bandpass", freq: 520, sweepTo: 260, q: 0.7, gain: 0.16 * i, dur: 0.55, attack: 0.12, pan: t }) : e === "gate_down" ? (this.noiseBurst(s, { type: "highpass", freq: 1900, gain: 0.14 * i, dur: 0.22, pan: t }), this.noiseBurst(s, { type: "lowpass", freq: 700, sweepTo: 90, gain: 0.45 * i, dur: 0.5, pan: t, at: s.currentTime + 0.2 }), this.notes([196, 131], { type: "triangle", dur: 0.5, step: 0.2, gain: 0.12, pan: t })) : e === "gate_up" ? this.noiseBurst(s, { type: "bandpass", freq: 900, sweepTo: 1300, q: 5, gain: 0.12 * i, dur: 0.7, attack: 0.1, pan: t }) : e === "gate_broken" ? this.playImpact("metal", !0, t, 0, !0) : e === "crystal" ? this.notes([1318.5, 1975.5], { type: "sine", dur: 0.9, step: 0.08, gain: 0.035, pan: t }) : e === "odd" ? (this.noiseBurst(s, { type: "lowpass", freq: 220, sweepTo: 70, gain: 0.2 * i, dur: 1.6, attack: 0.5, pan: t }), this.notes([98, 92.5], { type: "sine", dur: 1.8, step: 0.3, gain: 0.07, pan: t })) : e === "watcher" ? this.notes([392, 392, 370], { type: "triangle", dur: 1.3, step: 0.42, gain: 0.12, pan: t }) : this.noiseBurst(s, { type: "lowpass", freq: 500, sweepTo: 2200, gain: 0.2 * i, dur: 0.45, attack: 0.05, pan: t });
  }
  playExplosion(e = 0, t = !1) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const i = this.settings.sfxVolume;
    this.noiseBurst(s, { type: "lowpass", freq: 1800, sweepTo: 120, gain: (t ? 0.55 : 0.42) * i, dur: t ? 0.9 : 0.6, attack: 6e-3, pan: e }), this.notes([90], { type: "sine", dur: 0.5, glideTo: 35, gain: 0.3, pan: e }), this.duck(0.3, 300);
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
    for (let i = 0; i < 4; i++)
      this.noiseBurst(t, { type: "lowpass", freq: 500 - i * 60, gain: 0.16 * s, dur: 0.09, at: t.currentTime + i * 0.11 });
    this.notes(e ? [392, 329.63, 261.63] : [261.63, 329.63, 392], { type: "triangle", dur: 0.5, step: 0.12, gain: 0.07 });
  }
  playHeal(e = 0) {
    this.notes([523.25, 659.25, 783.99], { type: "sine", dur: 0.4, step: 0.06, gain: 0.08, pan: e });
  }
  playThrow(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const i = this.settings.sfxVolume;
    e === "arrow" ? this.noiseBurst(s, { type: "highpass", freq: 3e3, sweepTo: 1200, gain: 0.12 * i, dur: 0.18, pan: t }) : e === "fire" ? this.noiseBurst(s, { type: "lowpass", freq: 1200, sweepTo: 400, gain: 0.2 * i, dur: 0.3, pan: t }) : this.noiseBurst(s, { type: "bandpass", freq: 1400, sweepTo: 600, q: 1.2, gain: 0.14 * i, dur: 0.2, pan: t });
  }
  playLightning(e = 0) {
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || V(this.mixer, "lightning", { pan: e, intensity: 1.15 });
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
    !this.ensureContext() || !this.mixer || this.settings.sfxVolume <= 0 || (e === "poison" || e === "corrosion" ? V(this.mixer, "poison", { pan: t, intensity: 0.7 }) : e === "burning" ? V(this.mixer, "fire", { pan: t, intensity: 0.65 }) : e === "slow" || e === "crippled" || e === "rooted" ? V(this.mixer, "ice", { pan: t, intensity: 0.6 }) : e === "paralysis" ? V(this.mixer, "lightning", { pan: t, intensity: 0.6 }) : e === "weakness" || e === "vulnerable" || e === "terror" ? V(this.mixer, "dark", { pan: t, intensity: 0.6 }) : e === "haste" || e === "barkskin" || e === "shielding" || e === "invisibility" ? V(this.mixer, "holy", { pan: t, intensity: 0.55 }) : V(this.mixer, "arcane", { pan: t, intensity: 0.5 }));
  }
  /** Coins picked up: a small pile clinks twice, a hoard spills. */
  playCoins(e = 30, t = !1) {
    const s = [1568, 2093, 1760, 2349, 1976, 2637, 2217, 2794], i = t ? 8 : e >= 60 ? 5 : e >= 25 ? 3 : 2;
    this.notes(s.slice(0, i), { type: "triangle", dur: 0.12, step: 0.045, gain: 0.06 }), t && this.notes([523.25, 783.99], { type: "sine", dur: 0.5, step: 0.12, gain: 0.05 });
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
    const i = s.currentTime, n = this.settings.uiVolume, a = this.mixer ? this.mixer.route({ bus: "ui", pan: e, isPlayer: !0, reverbSend: 0 }) : this.panOut(s, e), o = {
      hover: { freqs: [780], dur: 0.03, gain: 0.045, type: "sine" },
      confirm: { freqs: [640, 880], dur: 0.045, gain: 0.065, type: "sine" },
      alert: { freqs: [880, 1174.66], dur: 0.08, gain: 0.08, type: "triangle" },
      back: { freqs: [520, 390], dur: 0.045, gain: 0.055, type: "sine" }
    }[t];
    o.freqs.forEach((r, c) => {
      const l = i + c * 0.035, h = s.createOscillator(), m = s.createGain();
      h.type = o.type, h.frequency.setValueAtTime(r, l), m.gain.setValueAtTime(o.gain * n, l), m.gain.exponentialRampToValueAtTime(1e-4, l + o.dur), h.connect(m).connect(a), h.start(l), h.stop(l + o.dur + 0.01);
    });
  }
  /**
   * Spatialized loot drop chime when items hit the floor, differentiating Common vs. Rare vs. Mythic (#76).
   */
  playLootDrop(e, t = 0, s = 0) {
    const i = this.ensureContext();
    if (!i || this.settings.sfxVolume <= 0) return;
    const n = ie(e), a = i.currentTime, o = this.settings.sfxVolume, r = this.mixer ? this.mixer.route({ bus: "ui", pan: t, distance: s, isPlayer: !1, reverbSend: n >= 2 ? 0.35 : 0.1 }) : this.panOut(i, t);
    if (n === 0) {
      const p = i.createOscillator(), g = i.createGain();
      p.type = "triangle", p.frequency.setValueAtTime(480, a), p.frequency.exponentialRampToValueAtTime(340, a + 0.06), g.gain.setValueAtTime(0.065 * o, a), g.gain.exponentialRampToValueAtTime(1e-4, a + 0.08), p.connect(g).connect(r), p.start(a), p.stop(a + 0.09);
      return;
    }
    const c = {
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
    }, l = c[n] ?? c[2], h = n >= 4 ? 0.055 : 0.065, m = (n >= 4 ? 0.11 : n >= 2 ? 0.085 : 0.07) * o;
    if (l.forEach((p, g) => {
      const T = a + g * h, y = i.createOscillator(), d = i.createGain();
      y.type = "sine", y.frequency.setValueAtTime(p, T), d.gain.setValueAtTime(1e-4, T), d.gain.linearRampToValueAtTime(m, T + 8e-3), d.gain.exponentialRampToValueAtTime(1e-4, T + (n >= 4 ? 0.55 : 0.32)), y.connect(d).connect(r), y.start(T), y.stop(T + (n >= 4 ? 0.58 : 0.35));
    }), n >= 4) {
      const p = i.createOscillator(), g = i.createGain();
      p.type = "triangle", p.frequency.setValueAtTime(n >= 5 ? 130.81 : 174.61, a), g.gain.setValueAtTime(1e-4, a), g.gain.linearRampToValueAtTime(0.095 * o, a + 0.015), g.gain.exponentialRampToValueAtTime(1e-4, a + 0.95), p.connect(g).connect(r), p.start(a), p.stop(a + 1);
    }
  }
  /**
   * Optional audio-only stereo panning accessibility cues for nearby doors, stairs, and hazards (#79).
   */
  playAccessibilityCue(e, t = 0, s = 1) {
    if (!this.settings.accessibilityCuesEnabled) return;
    const i = this.ensureContext();
    if (!i || this.settings.uiVolume <= 0) return;
    const n = i.currentTime, a = this.settings.uiVolume, o = this.mixer ? this.mixer.route({ bus: "ui", pan: t, distance: Math.max(0, s - 1), isPlayer: !1, reverbSend: 0 }) : this.panOut(i, t);
    e === "door" ? [0, 0.08].forEach((r) => {
      const c = n + r, l = i.createOscillator(), h = i.createGain();
      l.type = "triangle", l.frequency.setValueAtTime(320, c), l.frequency.exponentialRampToValueAtTime(160, c + 0.05), h.gain.setValueAtTime(0.08 * a, c), h.gain.exponentialRampToValueAtTime(1e-4, c + 0.06), l.connect(h).connect(o), l.start(c), l.stop(c + 0.07);
    }) : e === "stairs_down" || e === "stairs_up" || e === "exit" ? (e === "stairs_down" ? [659.25, 523.25, 392] : [392, 523.25, 659.25]).forEach((c, l) => {
      const h = n + l * 0.065, m = i.createOscillator(), p = i.createGain();
      m.type = "sine", m.frequency.setValueAtTime(c, h), p.gain.setValueAtTime(0.065 * a, h), p.gain.exponentialRampToValueAtTime(1e-4, h + 0.12), m.connect(p).connect(o), m.start(h), m.stop(h + 0.13);
    }) : [0, 0.11].forEach((r) => {
      const c = n + r, l = i.createOscillator(), h = i.createGain();
      l.type = "sawtooth", l.frequency.setValueAtTime(e === "lava" ? 240 : 480, c), h.gain.setValueAtTime(0.055 * a, c), h.gain.exponentialRampToValueAtTime(1e-4, c + 0.075), l.connect(h).connect(o), l.start(c), l.stop(c + 0.085);
    });
  }
  /** Batch-trigger nearby accessibility cues with per-kind cooldown throttling (#79). */
  playNearbyAccessibilityCues(e, t = 1400) {
    if (!this.settings.accessibilityCuesEnabled) return;
    const s = Date.now();
    for (const i of e) {
      const n = `${i.kind}:${Math.round(i.pan * 2)}`, a = this.accessibilityCooldown.get(n) ?? 0;
      s - a < t || (this.accessibilityCooldown.set(n, s), this.playAccessibilityCue(i.kind, i.pan, i.distance));
    }
  }
  /** The renderer's picture of the hero's surroundings: drives crackle, echo, wind, biome reverb and distant cues. */
  setSurroundings(e) {
    this.surroundings = e;
    const t = this.ctx;
    if (!t || t.state !== "running") return;
    this.mixer?.setAcoustics(this.region, e.space, e.theme === "lava" || this.region === "halls", e.theme);
    const s = t.currentTime, i = e.theme === "gaol_corridor" || this.region === "prison" && e.space < 0.35, n = i ? 0.055 : 0.07 + e.space * 0.13, a = i ? 0.1 : 0.18 + e.space * 0.24, o = i ? 0.09 : 0.16 + e.space * 0.26;
    this.echoDelay && this.echoFb && this.echoIn && (this.echoDelay.delayTime.setTargetAtTime(n, s, 0.4), this.echoFb.gain.setTargetAtTime(a, s, 0.4), this.echoIn.gain.setTargetAtTime(o, s, 0.4)), this.updateWind(), this.updateLandmarkBed();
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
    const t = this.surroundings, s = this.settings.muted ? 0 : this.settings.ambienceVolume, i = t.landmark ? t.landmarkNear ?? 0 : 0, n = i > 0 ? t.landmark ?? "" : "", a = e.currentTime, o = n === "falls" || n === "wind" || n === "breath" || n === "choir";
    if (o && n !== this.lmKind && this.stopLandmarkBed(), o && !this.lmGain) {
      if (this.lmGain = e.createGain(), this.lmGain.gain.value = 0, this.lmPan = e.createStereoPanner(), this.lmFilter = e.createBiquadFilter(), this.lmFilter.connect(this.lmGain).connect(this.lmPan).connect(this.sfxOut(e)), n === "choir") {
        this.lmFilter.type = "bandpass", this.lmFilter.frequency.value = 620, this.lmFilter.Q.value = 2.2;
        for (const r of [146.8, 147.5, 220.2]) {
          const c = e.createOscillator();
          c.type = "sawtooth", c.frequency.value = r, c.connect(this.lmFilter), c.start(), this.lmVoices.push(c);
        }
      } else
        this.lmSrc = e.createBufferSource(), this.lmSrc.buffer = this.noise(e), this.lmSrc.loop = !0, this.lmFilter.type = n === "falls" ? "lowpass" : n === "wind" ? "bandpass" : "lowpass", this.lmFilter.frequency.value = n === "falls" ? 1400 : n === "wind" ? 540 : 240, this.lmFilter.Q.value = n === "wind" ? 6 : 0.7, this.lmSrc.connect(this.lmFilter), this.lmSrc.start(), n === "breath" && (this.lmLfo = e.createOscillator(), this.lmLfo.frequency.value = 0.11, this.lmLfoGain = e.createGain(), this.lmLfoGain.gain.value = 0, this.lmLfo.connect(this.lmLfoGain).connect(this.lmGain.gain), this.lmLfo.start());
      this.lmKind = n;
    }
    if (this.lmGain && this.lmPan) {
      const r = { falls: 0.09, wind: 0.035, breath: 0.07, choir: 0.012 }[this.lmKind] ?? 0, c = o ? r * s * i * i : 0;
      this.lmGain.gain.setTargetAtTime(this.lmKind === "breath" ? c * 0.5 : c, a, 0.8), this.lmLfoGain && this.lmLfoGain.gain.setTargetAtTime(c * 0.5, a, 0.8), this.lmPan.pan.setTargetAtTime(Math.max(-1, Math.min(1, t.landmarkPan ?? 0)), a, 0.3), !o && this.lmGain.gain.value < 5e-4 && this.stopLandmarkBed();
    }
    if (n === "chime" && Math.random() < 0.25 * i) {
      const r = [1568, 1760, 2093, 2349][Math.floor(Math.random() * 4)];
      this.notes([r, r * 1.5], { type: "sine", dur: 1.4, step: 0.18, gain: 0.03 * i, pan: t.landmarkPan, vol: s });
    }
    n === "bell" && Math.random() < 0.05 * i && this.notes([82.4, 164.8], { type: "sine", dur: 3.2, step: 0, gain: 0.05 * i, pan: t.landmarkPan, vol: s });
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
      const i = t.currentTime;
      for (const [n, a] of [[110, 0.05], [164.8, 0.035], [329.6, 0.012]]) {
        const o = t.createOscillator();
        o.type = "sine", o.frequency.value = n;
        const r = t.createGain();
        r.gain.setValueAtTime(1e-4, i), r.gain.linearRampToValueAtTime(a * s, i + 1.4), r.gain.exponentialRampToValueAtTime(1e-4, i + 4.2), o.connect(r).connect(this.sfxOut(t)), o.start(i), o.stop(i + 4.3);
      }
    } else
      this.notes([523.25, 784], { type: "triangle", dur: 0.9, step: 0.16, gain: 0.045, vol: s });
  }
  /** A moment the stone kept: a held breath of a chord, and as many soft steps as there are people in it (0: none). */
  playEcho(e, t) {
    const s = this.settings.unsettlingVolume ?? 0.7, i = this.ensureContext();
    if (!i || this.settings.muted || s <= 0.01) return;
    const n = i.currentTime;
    for (const [o, r] of [[220, 0.022], [277.2, 0.012], [415.3, 7e-3]]) {
      const c = i.createOscillator();
      c.type = "sine", c.frequency.value = o;
      const l = i.createGain();
      l.gain.setValueAtTime(1e-4, n), l.gain.linearRampToValueAtTime(r * s, n + 0.7), l.gain.exponentialRampToValueAtTime(1e-4, n + (t ? 3.4 : 1.9)), c.connect(l).connect(this.echoSend(i, e)), c.start(n), c.stop(n + 3.5);
    }
    const a = this.echoSend(i, e);
    for (let o = 0; o < Math.min(9, t * 2); o++) this.noiseBurst(i, { type: "lowpass", freq: 340 + Math.random() * 120, q: 1.2, gain: 0.03 * s, dur: 0.1, at: n + 0.4 + o * 0.29 + Math.random() * 0.08, out: a });
  }
  /** Footsteps and scrapes go out dry and into a short echo. */
  echoSend(e, t = 0) {
    if (!this.echoIn || this.echoIn.context !== e) {
      this.echoIn = e.createGain(), this.echoIn.gain.value = 0.25, this.echoDelay = e.createDelay(0.6), this.echoDelay.delayTime.value = 0.12, this.echoFb = e.createGain(), this.echoFb.gain.value = 0.28;
      const i = e.createBiquadFilter();
      i.type = "lowpass", i.frequency.value = 1700, this.echoIn.connect(this.echoDelay).connect(i).connect(this.echoFb).connect(this.echoDelay), i.connect(this.sfxOut(e));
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
      const c = e.sampleRate * 4, l = e.createBuffer(1, c, e.sampleRate), h = l.getChannelData(0);
      let m = 0;
      for (let p = 0; p < c; p++)
        m = (m + 0.02 * (Math.random() * 2 - 1)) / 1.02, h[p] = m * 3.2;
      this.windSrc = e.createBufferSource(), this.windSrc.buffer = l, this.windSrc.loop = !0, this.windFilter = e.createBiquadFilter(), this.windFilter.type = "bandpass", this.windFilter.Q.value = 0.9, this.windFilter.frequency.value = 320, this.windGain = e.createGain(), this.windGain.gain.value = 0, this.windSrc.connect(this.windFilter).connect(this.windGain).connect(this.sfxOut(e)), this.windSrc.start();
    }
    const s = e.currentTime, i = { sewers: 0.6, prison: 0.75, caves: 0.9, metropolis: 0.8, halls: 1.1 }, n = this.surroundings.landmark === "hush" ? 1 - (this.surroundings.landmarkNear ?? 0) * 0.7 : 1, a = (i[this.region] ?? 0.7) * 0.05 * t * (0.6 + this.surroundings.space * 0.6) * n, o = 0.55 + Math.random() * 0.9;
    this.windGain.gain.setTargetAtTime(a * o, s, 1.6);
    const r = (this.region === "halls" ? 210 : this.region === "caves" ? 260 : 330) * (0.8 + Math.random() * 0.5);
    this.windFilter.frequency.setTargetAtTime(r, s, 2.2);
  }
  /** Torch crackle: quick pops from the nearest flame, denser the closer it burns. */
  startCrackle() {
    this.crackleTimer !== null || typeof window > "u" || (this.crackleTimer = window.setInterval(() => {
      const e = this.ctx;
      if (!e || e.state !== "running" || this.settings.muted) return;
      const t = this.surroundings, s = this.settings.ambienceVolume;
      if (t.torch <= 0.05 || s <= 0.01 || Math.random() > 0.25 + t.torch * 0.5) return;
      const i = e.currentTime + Math.random() * 0.1, n = Math.random() < 0.3 ? 2 + Math.floor(Math.random() * 3) : 1;
      for (let a = 0; a < n; a++) {
        const o = this.torchBurning && this.torchFuelFraction !== null ? 0.65 + 0.35 * this.torchFuelFraction : 1;
        this.noiseBurst(e, { type: "highpass", freq: (2200 + Math.random() * 3500) * o, q: 0.7, gain: (0.02 + Math.random() * 0.03) * t.torch * s, dur: 0.012 + Math.random() * 0.02, pan: t.torchPan, at: i + a * (0.015 + Math.random() * 0.04) });
      }
      t.torch > 0.6 && Math.random() < 0.15 && this.noiseBurst(e, { type: "lowpass", freq: 420, gain: 0.02 * t.torch * s, dur: 0.9, attack: 0.3, pan: t.torchPan, at: i });
    }, 140));
  }
  /** A drop landing somewhere in view (from the renderer), panned and scaled by distance. */
  playDripAt(e, t) {
    const s = this.ctx;
    if (!s || s.state !== "running" || this.settings.muted) return;
    const i = this.settings.ambienceVolume * t;
    if (i <= 5e-3) return;
    const n = s.currentTime, a = s.createOscillator(), o = s.createGain();
    a.type = "sine";
    const r = 520 + Math.pow(Math.random(), 1.4) * 1150;
    a.frequency.setValueAtTime(r, n), a.frequency.exponentialRampToValueAtTime(r * (1.35 + Math.random() * 0.6), n + 0.045 + Math.random() * 0.035), o.gain.setValueAtTime(1e-4, n), o.gain.linearRampToValueAtTime(0.07 * i, n + 6e-3), o.gain.exponentialRampToValueAtTime(1e-4, n + 0.12), a.connect(o).connect(this.echoSend(s, e)), a.start(n), a.stop(n + 0.13);
  }
  /** A hinge or timber groaning: stick-slip pulses through a resonant band. */
  creak(e, t, s, i, n) {
    const a = e.createOscillator();
    a.type = "sawtooth";
    const o = 28 + Math.random() * 18;
    a.frequency.setValueAtTime(o, t), a.frequency.linearRampToValueAtTime(o * (1.6 + Math.random() * 0.8), t + n * 0.45), a.frequency.linearRampToValueAtTime(o * 0.9, t + n);
    const r = e.createBiquadFilter();
    r.type = "bandpass", r.frequency.setValueAtTime(700 + Math.random() * 500, t), r.Q.value = 7;
    const c = e.createGain();
    c.gain.setValueAtTime(1e-4, t), c.gain.linearRampToValueAtTime(s, t + 0.05), c.gain.setValueAtTime(s * 0.8, t + n * 0.7), c.gain.exponentialRampToValueAtTime(1e-4, t + n), a.connect(r).connect(c).connect(this.panOut(e, i)), a.start(t), a.stop(t + n + 0.02);
  }
  /**
   * What the mind makes up in the dark (core/psyche.ts). Quiet, from a side, through the room's own echo, on its own
   * volume; never twice in four seconds, and held back while music says a fight is on.
   */
  playPsyche(e, t, s, i = "stone") {
    const n = this.settings.unsettlingVolume ?? 0.7;
    if (this.settings.muted || n <= 0.01 || this.combatIntensity > 0.5) return;
    const a = this.ensureContext();
    if (!a) return;
    const o = a.currentTime;
    if (o - this.lastPsyche.at < 4) return;
    this.lastPsyche = { kind: e, at: o };
    const r = n * (0.55 + 0.15 * Math.max(0, s - 1)), c = Math.max(-0.9, Math.min(0.9, t || (Math.random() < 0.5 ? -0.7 : 0.7)));
    switch (e) {
      case "whisper": {
        const l = 2 + (s >= 3 ? 1 : 0);
        for (let h = 0; h < l; h++)
          this.noiseBurst(a, { type: "bandpass", freq: 850 + Math.random() * 500, sweepTo: 1500 + Math.random() * 900, q: 7, gain: 0.03 * r, dur: 0.38 + Math.random() * 0.3, attack: 0.12, pan: c, at: o + h * (0.3 + Math.random() * 0.22) });
        break;
      }
      case "footsteps": {
        const l = this.echoSend(a, c), h = 2 + Math.floor(Math.random() * 2), m = i === "water" ? 900 : 420;
        for (let p = 0; p < h; p++) this.noiseBurst(a, { type: "lowpass", freq: m + Math.random() * 120, q: 1.4, gain: 0.06 * r * (1 - p * 0.18), dur: 0.11, at: o + 0.25 + p * (0.46 + Math.random() * 0.06), out: l });
        break;
      }
      case "creak":
        this.creak(a, o, 0.022 * r, c, 0.7 + Math.random() * 0.5);
        break;
      case "breath":
        this.noiseBurst(a, { type: "bandpass", freq: 480, sweepTo: 760, q: 1.6, gain: 0.03 * r, dur: 0.9, attack: 0.4, pan: c }), this.noiseBurst(a, { type: "bandpass", freq: 640, sweepTo: 340, q: 1.6, gain: 0.034 * r, dur: 1.2, attack: 0.3, pan: c, at: o + 1.05 });
        break;
      default:
        this.noiseBurst(a, { type: "lowpass", freq: 210, sweepTo: 120, q: 0.9, gain: 0.055 * r, dur: 1.5, attack: 0.55, pan: c });
    }
  }
  /** The Hollow itself, which is real, so it plays on the ordinary effects channel: it comes, turns on you, or lets go. */
  playHollow(e, t = 0) {
    const s = this.ensureContext();
    if (!s || this.settings.sfxVolume <= 0) return;
    const i = this.settings.sfxVolume;
    if (s.currentTime, e === "fade") {
      this.noiseBurst(s, { type: "bandpass", freq: 900, sweepTo: 2600, q: 1.2, gain: 0.05 * i, dur: 1.1, attack: 0.15, pan: t });
      return;
    }
    this.noiseBurst(s, { type: "lowpass", freq: 150, sweepTo: e === "hunt" ? 320 : 90, q: 1.2, gain: (e === "hunt" ? 0.16 : 0.1) * i, dur: 1.4, attack: 0.35, pan: t }), this.notes(e === "hunt" ? [87.3, 92.5] : [73.4], { type: "sine", dur: 1.5, step: 0, gain: 0.05, pan: t, vol: i });
  }
  playDistantCue() {
    const e = this.ctx;
    if (!e) return;
    const t = this.settings.ambienceVolume, s = this.surroundings, i = { sewers: 0, prison: 1, caves: 2, metropolis: 3, halls: 4 }[this.region] ?? 0, n = [
      // name, weight, cool-down seconds
      ["scrape", 1.2, 25],
      ["creature", 0.6 + i * 0.25, 30],
      ["knock", 0.3 + i * 0.15, 45],
      ["creak", s.theme === "storage" || s.theme === "guardpost" ? 1.2 : 0.5, 20],
      ["water", s.water > 0.1 || s.theme === "flooded" || this.region === "sewers" ? 1.4 : 0.2, 12],
      ["whisper", i >= 2 ? 0.2 + i * 0.12 + (this.floorDepth >= 21 ? 0.25 : 0) : s.theme === "burial" || s.theme === "shrine" ? 0.25 : 0, 90],
      ["stones", s.theme === "collapsed" ? 1.5 : 0.4, 18],
      // each region's own far-off sounds: chains in the Gaol, crystal ringing in the Warren, a bell in the Underhold,
      // the deep rumble of the Sanctum (intensifying as the expedition nears the end)
      ["chains", this.region === "prison" ? 1.3 : 0, 22],
      ["crystal", this.region === "caves" ? 1.2 : 0, 20],
      ["farbell", this.region === "metropolis" ? 0.7 : 0, 60],
      ["rumble", this.region === "halls" ? 1.1 + Math.max(0, this.floorDepth - 21) * 0.18 : this.region === "metropolis" && this.floorDepth >= 18 ? 0.55 : 0, 25]
    ], a = e.currentTime, o = n.filter(([m, p, g]) => p > 0 && !this.recentCues.includes(m) && (this.cueCooldown.get(m) ?? 0) <= a - g);
    if (o.length === 0) return;
    let r = Math.random() * o.reduce((m, [, p]) => m + p, 0), c = o[0][0];
    for (const [m, p] of o)
      if (r -= p, r <= 0) {
        c = m;
        break;
      }
    this.recentCues.push(c), this.recentCues.length > 2 && this.recentCues.shift(), this.cueCooldown.set(c, a);
    const l = Math.random() * 1.8 - 0.9, h = { type: "lowpass" };
    switch (c) {
      case "scrape":
        this.noiseBurst(e, { ...h, type: "bandpass", freq: 240, sweepTo: 420, q: 3, gain: 0.05 * t, dur: 1.4 + Math.random(), attack: 0.4, pan: l });
        break;
      case "creature": {
        const m = e.createOscillator();
        m.type = "sawtooth";
        const p = 55 + Math.random() * 40 - i * 4;
        m.frequency.setValueAtTime(p, a), m.frequency.linearRampToValueAtTime(p * (1.25 + Math.random() * 0.3), a + 0.7), m.frequency.linearRampToValueAtTime(p * 0.8, a + 1.8);
        const g = e.createBiquadFilter();
        g.type = "lowpass", g.frequency.value = 260;
        const T = e.createGain();
        T.gain.setValueAtTime(1e-4, a), T.gain.linearRampToValueAtTime(0.05 * t, a + 0.5), T.gain.exponentialRampToValueAtTime(1e-4, a + 1.9), m.connect(g).connect(T).connect(this.echoSend(e, l)), m.start(a), m.stop(a + 2);
        break;
      }
      case "knock": {
        const m = 2 + Math.floor(Math.random() * 3);
        for (let p = 0; p < m; p++) this.noiseBurst(e, { type: "lowpass", freq: 180, q: 2, gain: 0.08 * t, dur: 0.12, pan: l, at: a + p * (0.32 + Math.random() * 0.12) });
        break;
      }
      case "creak":
        this.creak(e, a, 0.025 * t, l, 0.8 + Math.random() * 0.6);
        break;
      case "water":
        for (let m = 0, p = a; m < 2 + Math.floor(Math.random() * 3); m++, p += 0.32 + Math.random() * 0.3)
          this.noiseBurst(e, { type: "lowpass", freq: 520 + Math.random() * 480, sweepTo: 420 + Math.random() * 300, gain: (0.016 + Math.random() * 0.012) * t, dur: 0.4 + Math.random() * 0.3, attack: 0.18, pan: l + (Math.random() - 0.5) * 0.2, at: p });
        break;
      case "whisper": {
        for (let m = 0; m < 2; m++) this.noiseBurst(e, { type: "bandpass", freq: 900 + Math.random() * 400, sweepTo: 1800 + Math.random() * 600, q: 8, gain: 0.03 * t, dur: 0.7, attack: 0.25, pan: l * 0.6, at: a + m * 0.6 });
        break;
      }
      case "chains":
        for (let m = 0; m < 3 + Math.floor(Math.random() * 3); m++) this.noiseBurst(e, { type: "bandpass", freq: 2600 + Math.random() * 1800, q: 12, gain: 0.025 * t, dur: 0.09, pan: l, at: a + m * (0.08 + Math.random() * 0.1) });
        break;
      case "crystal":
        this.notes([1760 + Math.random() * 600], { type: "sine", dur: 1.6, gain: 0.025, pan: l, vol: t });
        break;
      case "farbell":
        this.notes([196, 392], { type: "sine", dur: 3.5, step: 0, gain: 0.025, pan: l, vol: t });
        break;
      case "rumble":
        this.noiseBurst(e, { type: "lowpass", freq: 90, q: 0.8, gain: 0.09 * t, dur: 2.4, attack: 0.8, pan: l * 0.4 });
        break;
      case "stones":
        for (let m = 0; m < 4 + Math.floor(Math.random() * 4); m++) this.noiseBurst(e, { type: "bandpass", freq: 1400 + Math.random() * 1600, q: 5, gain: 0.03 * t, dur: 0.04, pan: l, at: a + m * (0.05 + Math.random() * 0.09) });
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
function le(u, e, t) {
  switch (e.type) {
    case "actor_moved":
      if (t.isHero(e.actorId)) {
        const s = e.actorId === t.heroId || e.actorId === "hero";
        u.playFootstep(t.footSurface(e.toX, e.toY), s ? 0 : t.pan(e.toX, e.toY), s ? 1 : 0.6);
      }
      return;
    case "attack": {
      const s = t.pan(e.x, e.y), i = e.hit && e.defenderId === t.heroId && e.damage >= Math.max(8, t.heroMaxHp * 0.18), n = t.describeAttack?.(e);
      if (!n) {
        e.hit ? u.playHit(e.crit || e.surprise, s, i) : u.playMiss(s);
        return;
      }
      const a = (r, c, l) => {
        t.scheduleAttackCue?.(r, () => c(0), l) || c(r);
      }, o = {
        weaponCategory: n.weaponCategory,
        damageType: n.damageType,
        weight: n.weight,
        upgradeLevel: n.upgradeLevel,
        rarityRank: n.rarityRank,
        isLegendary: n.isLegendary,
        enchant: n.enchant,
        distance: n.distance,
        killingBlow: n.killingBlow,
        defenderKind: n.defenderKind,
        isPlayer: !n.attackerIsEnemy,
        intensity: i ? 1.3 : e.graze ? 0.65 : 1
      };
      if (a(n.swingDelay, (r) => u.playSwing(n.move, s, r, n.attackerIsEnemy ? 0.75 : 1, o), e.attackerId), n.attackerIsEnemy && n.attackerKind && Math.random() < 0.45 && u.playCreature(n.attackerKind, s, 0), e.hit)
        if (e.damage <= 0) {
          const r = n.defenderIsHero || n.defenderMaterial === "metal" ? "shield" : n.defenderMaterial;
          a(
            n.impactDelay,
            (c) => u.playImpact(r, !1, s, c, !1, { ...o, outcome: n.outcome ?? "block" }),
            e.defenderId
          );
        } else {
          const r = n.outcome ?? (n.killingBlow ? "killing_blow" : e.crit || e.surprise ? "crit" : e.graze ? "graze" : "hit");
          a(
            n.impactDelay,
            (c) => u.playImpact(n.defenderMaterial, e.crit || e.surprise, s, c, i, { ...o, outcome: r }),
            e.defenderId
          );
        }
      else {
        const r = n.defenderIsHero ? "dodge" : "miss";
        a(n.impactDelay, (c) => u.playMiss(s, { ...o, delay: c, outcome: r }), e.defenderId);
      }
      return;
    }
    case "door_toggled":
      u.playDoor(t.pan(e.x, e.y));
      return;
    case "region_fx":
      u.playWorks(e.kind, t.pan(e.x, e.y));
      return;
    case "door_battered":
      e.broken ? u.playImpact("wood", !0, t.pan(e.x, e.y), 0, !0) : u.playDoor(t.pan(e.x, e.y));
      return;
    case "item_pickup":
      /\bgold\b/i.test(e.itemName) ? u.playCoins(e.gold, e.hoard) : (e.rarity ?? 0) >= 2 ? u.playRareFind(e.rarity ?? 2) : u.playPickup();
      return;
    case "transaction":
      u.playTrade(e.kind);
      return;
    case "merchant_met":
      u.playMerchantMet(e.kind);
      return;
    case "level_up":
      u.playLevelUp();
      return;
    case "zap_fx":
      u.playWandZap(e.wandKind, t.pan(e.toX, e.toY));
      return;
    case "gear_trigger":
      e.heroId === t.heroId && u.playGearTrigger(e.theme);
      return;
    case "combo_assist":
      (e.attackerId === t.heroId || e.setterId === t.heroId) && u.playGearTrigger("spark");
      return;
    case "item_upgraded":
      u.playUpgradeChime();
      return;
    case "region_enter":
      u.playRegionEnter();
      return;
    case "boss_attack":
      e.kind && u.playGuardian?.(e.kind, e.result === "broken" ? "broken" : "land", e.pose, t.pan(e.x, e.y));
      return;
    case "boss_fallen":
      u.playGuardian?.(e.kind, "fall", void 0, t.pan(e.x, e.y));
      return;
    case "sconce_snuffed":
      u.playGuardian?.("razor_phantom", "snuff", void 0, t.pan(e.x, e.y));
      return;
    case "boss_telegraph":
      if (e.kind && e.pose && u.playGuardian?.(e.kind, e.stage === 2 ? "hold" : "warn", e.pose, t.pan(e.x, e.y))) return;
      u.playBossTelegraph(t.pan(e.x, e.y), e.label);
      return;
    case "boss_phase":
      e.kind && u.playGuardian?.(e.kind, "stage", void 0, t.pan(e.x, e.y)), typeof u.playBossPhaseTransition == "function" ? u.playBossPhaseTransition(e.phase, t.pan(e.x, e.y)) : u.playBossTelegraph(t.pan(e.x, e.y), e.name);
      return;
    case "boss_ward_broken":
      u.playExplosion(t.pan(e.x, e.y), !0);
      return;
    case "damage":
      (e.source || "").toLowerCase().includes("bleed") && u.playBleedTick();
      return;
    case "death":
      u.cancelPendingCues?.(e.actorId), u.playDeath(e.isHero);
      return;
    case "trap_triggered":
      u.playTrap(e.kind, t.pan(e.x, e.y));
      return;
    case "explosion": {
      const s = () => u.playExplosion(t.pan(e.x, e.y), e.radius >= 2), i = t.blastWait?.(e) ?? 0;
      (i <= 0 || !t.scheduleAttackCue?.(i, s)) && s();
      return;
    }
    case "barrel_rolled":
      u.playImpact("wood", !1, t.pan(e.fromX, e.fromY));
      return;
    case "chest_opened":
      u.playChestOpen();
      return;
    case "enemy_alert":
      e.state === "alert" ? u.playAlert(t.pan(e.x, e.y)) : e.state === "suspicious" && u.playGlimpse?.(t.pan(e.x, e.y));
      return;
    case "floor_changed":
      u.cancelPendingCues?.(), u.playStairs(!t.ascending);
      return;
    case "heal":
      e.amount >= 3 && e.targetId === t.heroId && u.playHeal(t.pan(e.x, e.y));
      return;
    case "projectile":
      if (e.style && t.heroPos && e.fromX === t.heroPos.x && e.fromY === t.heroPos.y) return;
      e.style === "lightning" ? u.playLightning(t.pan(e.toX, e.toY)) : u.playThrow(e.style, t.pan(e.fromX, e.fromY));
      return;
    case "distant_sound":
      u.playCreature(e.kind, t.pan(e.x, e.y), 0, 0.45);
      return;
    case "psyche":
      e.heroId === t.heroId && u.playPsyche(e.cue, t.pan(e.x, e.y), e.tier, t.heroPos ? t.footSurface(t.heroPos.x, t.heroPos.y) : "stone");
      return;
    case "hollow_stir":
      u.playHollow(e.phase, t.pan(e.x, e.y));
      return;
    case "echo":
      u.playEcho(t.pan(e.x, e.y), e.figures.length);
      return;
    case "echo_replay":
      u.playEcho(t.pan(e.x, e.y), 1);
      return;
    case "veil_parted":
      u.playEcho(t.pan(e.x, e.y), 0);
      return;
    case "way_sensed":
      u.playEcho(t.pan(e.x, e.y), 0);
      return;
    case "way_opened":
      u.playSearch(1);
      return;
    case "meeting_answered":
      u.playEcho(t.pan(e.x, e.y), 1);
      return;
    case "sign_read":
    case "spectral_read":
      u.playSearch(1);
      return;
    case "lightning_arc": {
      const s = e.points[e.points.length - 1];
      u.playLightning(s ? t.pan(s.x, s.y) : 0);
      return;
    }
    case "search_pulse":
      u.playSearch(e.found);
      return;
    case "sconce_lit":
      u.playIgnite(t.pan(e.wx, e.wy));
      return;
    case "status_applied":
      u.playStatus(e.kind, t.pan(e.x, e.y));
      return;
    default:
      return;
  }
}
const ne = {
  [q.DoorClosed]: "door",
  [q.DoorLocked]: "door",
  [q.StairsUp]: "stairs_up",
  [q.StairsDown]: "stairs_down",
  [q.TrapRevealed]: "trap",
  [q.Lava]: "lava"
};
function ue(u, e, t, s = 4) {
  const i = /* @__PURE__ */ new Map();
  for (let n = Math.max(0, e.y - s); n <= Math.min(u.height - 1, e.y + s); n++)
    for (let a = Math.max(0, e.x - s); a <= Math.min(u.width - 1, e.x + s); a++) {
      const o = u.tiles[n * u.width + a];
      if (!o.visible || a === e.x && n === e.y) continue;
      const r = ne[o.type] ?? (o.fire > 0 ? "hazard" : void 0);
      if (!r) continue;
      const c = Math.max(Math.abs(a - e.x), Math.abs(n - e.y));
      c < (i.get(r)?.distance ?? 1 / 0) && i.set(r, { kind: r, pan: t(a, n), distance: c });
    }
  return [...i.values()];
}
export {
  ce as DungeonAudio,
  ue as nearbyAudioCues,
  le as playEventSound
};
