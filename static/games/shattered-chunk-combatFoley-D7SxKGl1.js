var Y = Object.defineProperty;
var H = (t, e, a) => e in t ? Y(t, e, { enumerable: !0, configurable: !0, writable: !0, value: a }) : t[e] = a;
var Q = (t, e, a) => H(t, typeof e != "symbol" ? e + "" : e, a);
class I {
  constructor(e) {
    Q(this, "items");
    Q(this, "bag", []);
    Q(this, "last");
    this.items = e;
  }
  next() {
    if (this.items.length === 0)
      throw new Error("ShuffleBag requires at least one item");
    if (this.items.length === 1) return this.items[0];
    if (this.bag.length === 0) {
      this.bag = [...this.items];
      for (let a = this.bag.length - 1; a > 0; a--) {
        const n = Math.floor(Math.random() * (a + 1));
        [this.bag[a], this.bag[n]] = [this.bag[n], this.bag[a]];
      }
      if (this.bag[this.bag.length - 1] === this.last) {
        const a = Math.floor(Math.random() * (this.bag.length - 1));
        [this.bag[this.bag.length - 1], this.bag[a]] = [this.bag[a], this.bag[this.bag.length - 1]];
      }
    }
    const e = this.bag.pop();
    return this.last = e, e;
  }
}
function v(t) {
  let e = t >>> 0;
  return () => {
    e |= 0, e = e + 1831565813 | 0;
    let a = Math.imul(e ^ e >>> 15, 1 | e);
    return a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a, ((a ^ a >>> 14) >>> 0) / 4294967296;
  };
}
function J(t, e) {
  const a = Math.floor(t.sampleRate * e), n = t.createBuffer(1, a, t.sampleRate), r = n.getChannelData(0), g = v(5351393);
  for (let c = 0; c < a; c++) r[c] = g() * 2 - 1;
  return n;
}
function U(t, e) {
  const a = Math.floor(t.sampleRate * e), n = t.createBuffer(1, a, t.sampleRate), r = n.getChannelData(0), g = v(2654435769);
  let c = 0, s = 0, o = 0, d = 0, i = 0, h = 0, b = 0;
  for (let l = 0; l < a; l++) {
    const u = g() * 2 - 1;
    c = 0.99886 * c + u * 0.0555179, s = 0.99332 * s + u * 0.0750759, o = 0.969 * o + u * 0.153852, d = 0.8665 * d + u * 0.3104856, i = 0.55 * i + u * 0.5329522, h = -0.7616 * h - u * 0.016898, r[l] = (c + s + o + d + i + h + b + u * 0.5362) * 0.11, b = u * 0.115926;
  }
  return n;
}
function X(t, e) {
  const a = Math.floor(t.sampleRate * e), n = t.createBuffer(1, a, t.sampleRate), r = n.getChannelData(0), g = v(608135816);
  let c = 0;
  for (let s = 0; s < a; s++)
    c = (c + 0.02 * (g() * 2 - 1)) / 1.02, r[s] = Math.max(-1, Math.min(1, c * 3.2));
  return n;
}
function Z(t, e) {
  const a = Math.floor(t.sampleRate * e), n = t.createBuffer(1, a, t.sampleRate), r = n.getChannelData(0), g = v(3084996962);
  let c = 0;
  for (let s = 0; s < a; s++)
    g() < 8e-3 && (c = (g() * 0.7 + 0.3) * (g() < 0.5 ? 1 : -1)), r[s] = c, c *= 0.92;
  return n;
}
function V(t, e) {
  const a = t.sampleRate, n = {
    small_stone: { dur: 0.22, decay: 5.5, lpCoeff: 0.35, echoes: [0.012, 0.023, 0.041], echoGain: 0.45 },
    large_chamber: { dur: 0.65, decay: 3.2, lpCoeff: 0.55, echoes: [0.028, 0.055, 0.092, 0.14], echoGain: 0.35 },
    cavern: { dur: 0.85, decay: 2.6, lpCoeff: 0.48, echoes: [0.045, 0.11, 0.19, 0.29], echoGain: 0.5 },
    lava: { dur: 0.52, decay: 3.6, lpCoeff: 0.78, echoes: [0.02, 0.048, 0.088], echoGain: 0.32 }
  }[e], r = Math.floor(a * n.dur), g = t.createBuffer(2, r, a), c = v(e.charCodeAt(0) * 1337 + e.length * 97);
  for (let s = 0; s < 2; s++) {
    const o = g.getChannelData(s);
    let d = 0;
    for (let i = 0; i < r; i++) {
      const h = i / a, b = Math.exp(-n.decay * h), l = (c() * 2 - 1) * b;
      d = d * n.lpCoeff + l * (1 - n.lpCoeff), o[i] = d * 0.45;
    }
    for (let i = 0; i < n.echoes.length; i++) {
      const h = Math.floor((n.echoes[i] + (s === 1 ? 4e-3 : 0)) * a);
      h < r && (o[h] += n.echoGain * Math.pow(0.65, i));
    }
  }
  return g;
}
const O = /* @__PURE__ */ new WeakMap();
function te(t) {
  const e = O.get(t);
  if (e && e.sampleRate === t.sampleRate)
    return e;
  const a = {
    sampleRate: t.sampleRate,
    whiteNoise: J(t, 2),
    pinkNoise: U(t, 2),
    brownNoise: X(t, 4),
    crackle: Z(t, 1.5),
    irByBiome: {
      small_stone: V(t, "small_stone"),
      large_chamber: V(t, "large_chamber"),
      cavern: V(t, "cavern"),
      lava: V(t, "lava")
    }
  };
  return O.set(t, a), a;
}
const j = {
  anticipation: !0,
  swing: !0,
  contact: !0,
  impactBody: !0,
  materialResponse: !0,
  resonance: !0,
  decay: !0
}, G = {
  dagger: {
    category: "dagger",
    weight: "light",
    damageType: "piercing",
    swingFreqs: [2400, 2750, 3100, 2600],
    swingQ: 2.4,
    swingDur: 0.065,
    bodyF0: 230,
    bodyF1: 85,
    bodyDur: 0.065,
    contactFreq: 4200,
    ringFreqs: [2850, 4120],
    anticipation: "leather"
  },
  rapier: {
    category: "rapier",
    weight: "light",
    damageType: "piercing",
    swingFreqs: [2100, 2500, 2850, 2300],
    swingQ: 2.8,
    swingDur: 0.075,
    bodyF0: 210,
    bodyF1: 78,
    bodyDur: 0.075,
    contactFreq: 3800,
    ringFreqs: [2400, 3650, 5100],
    anticipation: "metal"
  },
  sword: {
    category: "sword",
    weight: "medium",
    damageType: "slashing",
    swingFreqs: [1250, 1480, 1650, 1380],
    swingQ: 1.7,
    swingDur: 0.115,
    bodyF0: 175,
    bodyF1: 58,
    bodyDur: 0.11,
    contactFreq: 2900,
    ringFreqs: [1680, 2620, 3890],
    anticipation: "metal"
  },
  greatsword: {
    category: "greatsword",
    weight: "heavy",
    damageType: "slashing",
    swingFreqs: [680, 790, 860, 740],
    swingQ: 1.3,
    swingDur: 0.19,
    bodyF0: 125,
    bodyF1: 38,
    bodyDur: 0.17,
    contactFreq: 2100,
    ringFreqs: [980, 1540, 2410],
    anticipation: "metal"
  },
  axe: {
    category: "axe",
    weight: "heavy",
    damageType: "slashing",
    swingFreqs: [620, 720, 800, 660],
    swingQ: 1.2,
    swingDur: 0.175,
    bodyF0: 135,
    bodyF1: 40,
    bodyDur: 0.16,
    contactFreq: 1950,
    ringFreqs: [1120, 1890],
    anticipation: "wood"
  },
  hammer: {
    category: "hammer",
    weight: "heavy",
    damageType: "crushing",
    swingFreqs: [420, 490, 540, 450],
    swingQ: 1,
    swingDur: 0.21,
    bodyF0: 105,
    bodyF1: 32,
    bodyDur: 0.2,
    contactFreq: 1400,
    ringFreqs: [640, 1080],
    anticipation: "wood"
  },
  mace: {
    category: "mace",
    weight: "heavy",
    damageType: "crushing",
    swingFreqs: [520, 600, 660, 560],
    swingQ: 1.15,
    swingDur: 0.17,
    bodyF0: 120,
    bodyF1: 36,
    bodyDur: 0.17,
    contactFreq: 1650,
    ringFreqs: [840, 1420],
    anticipation: "leather"
  },
  spear: {
    category: "spear",
    weight: "medium",
    damageType: "piercing",
    swingFreqs: [1750, 2050, 2250, 1900],
    swingQ: 2.1,
    swingDur: 0.085,
    bodyF0: 185,
    bodyF1: 62,
    bodyDur: 0.1,
    contactFreq: 3100,
    ringFreqs: [1920, 3050],
    anticipation: "wood"
  },
  glaive: {
    category: "glaive",
    weight: "heavy",
    damageType: "slashing",
    swingFreqs: [880, 1020, 1140, 940],
    swingQ: 1.5,
    swingDur: 0.16,
    bodyF0: 140,
    bodyF1: 44,
    bodyDur: 0.15,
    contactFreq: 2350,
    ringFreqs: [1340, 2180],
    anticipation: "wood"
  },
  staff: {
    category: "staff",
    weight: "medium",
    damageType: "crushing",
    swingFreqs: [920, 1080, 1180, 990],
    swingQ: 1.4,
    swingDur: 0.125,
    bodyF0: 155,
    bodyF1: 52,
    bodyDur: 0.12,
    contactFreq: 1750,
    ringFreqs: [520, 780],
    anticipation: "wood"
  },
  bow: {
    category: "bow",
    weight: "light",
    damageType: "ranged",
    swingFreqs: [2600, 3e3, 3300, 2800],
    swingQ: 1.8,
    swingDur: 0.09,
    bodyF0: 195,
    bodyF1: 72,
    bodyDur: 0.07,
    contactFreq: 3600,
    ringFreqs: [420, 640],
    anticipation: "bow"
  },
  wand: {
    category: "wand",
    weight: "light",
    damageType: "magic",
    swingFreqs: [1600, 1900, 2100, 1750],
    swingQ: 2.6,
    swingDur: 0.1,
    bodyF0: 180,
    bodyF1: 65,
    bodyDur: 0.1,
    contactFreq: 2800,
    ringFreqs: [880, 1320],
    anticipation: "magic"
  },
  fist: {
    category: "fist",
    weight: "light",
    damageType: "crushing",
    swingFreqs: [1500, 1750, 1900, 1620],
    swingQ: 1.5,
    swingDur: 0.07,
    bodyF0: 170,
    bodyF1: 55,
    bodyDur: 0.09,
    contactFreq: 2200,
    ringFreqs: [],
    anticipation: "leather"
  },
  natural: {
    category: "natural",
    weight: "medium",
    damageType: "slashing",
    swingFreqs: [1400, 1650, 1850, 1520],
    swingQ: 1.6,
    swingDur: 0.09,
    bodyF0: 165,
    bodyF1: 54,
    bodyDur: 0.1,
    contactFreq: 2600,
    ringFreqs: [],
    anticipation: "claw"
  }
};
function ne(t) {
  if (!t) return "fist";
  const e = t.toLowerCase();
  return e.includes("wand") ? "wand" : e.includes("bow") ? "bow" : e.includes("staff") || e.includes("rod") ? "staff" : e.includes("dagger") || e.includes("dirk") || e.includes("sai") || e.includes("shiv") ? "dagger" : e.includes("rapier") || e.includes("foil") || e.includes("sabre") ? "rapier" : e.includes("greatsword") || e.includes("claymore") ? "greatsword" : e.includes("axe") || e.includes("halberd") || e.includes("cleaver") ? "axe" : e.includes("hammer") || e.includes("maul") ? "hammer" : e.includes("mace") || e.includes("flail") || e.includes("cudgel") || e.includes("morningstar") ? "mace" : e.includes("glaive") ? "glaive" : e.includes("spear") || e.includes("lance") || e.includes("pike") ? "spear" : e.includes("glove") || e.includes("knuckle") || e.includes("fist") ? "fist" : "sword";
}
const $ = new I([0, 1, 2, 3]), x = new I([0, 1, 2]);
function S(t, e, a) {
  return a !== void 0 ? t * a : t * (1 + (Math.random() * 2 - 1) * e);
}
const C = 3.2;
function ie(t, e) {
  const a = t.getContext(), n = t.getBuffers(), r = e.weaponCategory ?? "sword", g = G[r] ?? G.sword, c = { ...j, ...e.layers }, s = $.next(), o = S(1, 0.06, e.pitchScale), d = S(1, 0.1, e.gainScale), i = e.isPlayer ?? !0, h = a.currentTime + Math.max(0, e.delay ?? 0), b = t.route({
    bus: i ? "playerCombat" : "enemyCombat",
    pan: e.pan,
    distance: e.distance,
    isPlayer: i,
    reverbSend: c.decay ? i ? 0.25 : 0.45 : 0
  });
  if (c.anticipation) {
    const l = Math.max(a.currentTime, h - 0.035), u = 0.045 * d * C;
    g.anticipation === "bow" ? f(t, a, n.pinkNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: 420 * o,
      sweepTo: 680 * o,
      q: 3.5,
      gain: u * 1.1,
      dur: 0.09,
      attack: 0.02,
      at: l,
      out: b
    }) : g.anticipation === "metal" ? f(t, a, n.whiteNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: 3400 * o,
      sweepTo: 4800 * o,
      q: 6,
      gain: u * 0.6,
      dur: 0.055,
      attack: 0.01,
      at: l,
      out: b
    }) : g.anticipation === "magic" ? m(t, a, {
      bus: "magic",
      type: "sine",
      f0: 360 * o,
      f1: 620 * o,
      gain: u * 0.7,
      dur: 0.09,
      attack: 0.03,
      at: l,
      out: b
    }) : f(t, a, n.pinkNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: 820 * o,
      sweepTo: 540 * o,
      q: 1.8,
      gain: u * 0.85,
      dur: 0.06,
      attack: 0.015,
      at: l,
      out: b
    });
  }
  if (c.swing) {
    const l = g.swingFreqs[s % g.swingFreqs.length] * o, u = g.weight === "heavy" ? 0.55 : g.weight === "light" ? 1.55 : 1.75, D = (g.weight === "heavy" ? 0.14 : g.weight === "light" ? 0.08 : 0.11) * d * C;
    f(t, a, n.pinkNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: l,
      sweepTo: Math.max(120, l * u),
      q: g.swingQ,
      gain: D,
      dur: g.swingDur,
      attack: g.weight === "heavy" ? 0.04 : 0.015,
      at: h,
      out: b
    }), (r === "dagger" || r === "fist") && f(t, a, n.pinkNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: l * 1.12,
      sweepTo: l * 1.7,
      q: g.swingQ,
      gain: D * 0.72,
      dur: g.swingDur * 0.85,
      attack: 0.01,
      at: h + 0.075,
      out: b
    }), r === "bow" && m(t, a, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "triangle",
      f0: 210 * o,
      f1: 95 * o,
      gain: 0.085 * d,
      dur: 0.09,
      attack: 3e-3,
      at: h,
      out: b
    });
  }
}
function se(t, e) {
  const a = t.getContext(), n = t.getBuffers(), r = e.outcome ?? (e.crit ? "crit" : "hit"), g = e.weaponCategory ?? "sword", c = G[g] ?? G.sword, s = e.material ?? "flesh", o = { ...j, ...e.layers }, d = e.isPlayer ?? !0, i = S(1, 0.055, e.pitchScale), h = S(1, 0.09, e.gainScale), b = Math.max(0.4, Math.min(2, e.intensity ?? 1)), l = a.currentTime + Math.max(0, e.delay ?? 0) + (Math.random() - 0.5) * 4e-3, u = d ? "playerCombat" : "enemyCombat", D = e.surface === "marble" ? 0.16 : e.surface === "grate" ? 0.1 : 0, y = t.route({
    bus: u,
    pan: e.pan,
    distance: e.distance,
    isPlayer: d,
    reverbSend: o.decay ? Math.min(1, (d ? 0.35 : 0.6) + D) : 0
  });
  if (r === "miss") {
    o.swing && f(t, a, n.pinkNoise, {
      bus: u,
      type: "bandpass",
      freq: c.swingFreqs[0] * 0.9 * i,
      sweepTo: c.swingFreqs[0] * 0.55 * i,
      q: 1.4,
      gain: 0.075 * h * C,
      dur: c.swingDur * 1.15,
      attack: 0.02,
      at: l,
      out: y
    });
    return;
  }
  if (r === "dodge") {
    o.swing && (f(t, a, n.pinkNoise, {
      bus: u,
      type: "highpass",
      freq: 1400 * i,
      sweepTo: 600 * i,
      q: 1.1,
      gain: 0.065 * h * C,
      dur: 0.09,
      attack: 8e-3,
      at: l,
      out: y
    }), f(t, a, n.whiteNoise, {
      bus: u,
      type: "bandpass",
      freq: 950 * i,
      q: 2.2,
      gain: 0.045 * h * C,
      dur: 0.055,
      attack: 5e-3,
      at: l + 0.03,
      out: y
    }));
    return;
  }
  const w = r === "crit" || !!e.crit, N = r === "killing_blow" || !!e.killingBlow, R = r === "block", q = r === "parry", P = r === "armor_absorb", F = r === "resistant", E = r === "vulnerable", _ = r === "graze", T = e.damageType ?? c.damageType, B = e.weight ?? c.weight, K = B === "heavy" ? 1.32 : B === "light" ? 0.78 : 1, p = (w ? 1.35 : N ? 1.25 : E ? 1.15 : F ? 0.68 : _ ? 0.6 : P ? 0.78 : 1) * b * h;
  if (o.contact) {
    const k = x.next(), M = c.contactFreq * i * (w ? 1.22 : F ? 0.6 : 1), A = (_ ? 0.06 : w ? 0.22 : 0.14) * p;
    f(t, a, k === 0 ? n.crackle : n.whiteNoise, {
      bus: u,
      type: T === "crushing" ? "bandpass" : "highpass",
      freq: M,
      q: T === "piercing" ? 3 : 1.4,
      gain: A,
      dur: w ? 0.028 : 0.016,
      attack: 1e-3,
      at: l,
      out: y
    });
  }
  if (o.impactBody && !q && !_) {
    const k = c.bodyF0 * i * (w ? 1.15 : 1), M = c.bodyF1 * i * (w ? 0.8 : 1), A = c.bodyDur * (w ? 1.3 : 1), L = (F ? 0.09 : P ? 0.11 : 0.18) * K * p;
    m(t, a, {
      bus: u,
      type: "triangle",
      f0: k,
      f1: M,
      gain: Math.min(0.32, L),
      dur: A,
      attack: 2e-3,
      at: l,
      out: y
    }), (B === "heavy" || w || N) && m(t, a, {
      bus: u,
      type: "sine",
      f0: w ? 115 * i : 88 * i,
      f1: 32 * i,
      gain: Math.min(0.28, (w ? 0.22 : 0.15) * p),
      dur: w ? 0.21 : 0.15,
      attack: 2e-3,
      at: l,
      out: y
    });
  }
  if (o.impactBody && !q && !R && f(t, a, n.whiteNoise, {
    bus: u,
    type: "bandpass",
    freq: (T === "crushing" ? 1250 : 1900) * i,
    sweepTo: (T === "crushing" ? 700 : 1100) * i,
    q: 0.9,
    gain: Math.min(0.5, 0.3 * p),
    dur: w ? 0.11 : 0.08,
    attack: 2e-3,
    at: l,
    out: y
  }), o.materialResponse && (ee(t, a, n, {
    bus: u,
    material: R ? "shield" : q ? "metal" : P ? "leather" : s,
    dmgType: T,
    pitch: i,
    gain: p * (F ? 0.65 : 1),
    at: l,
    out: y,
    isParry: q,
    isCrit: w
  }), e.armorWeight === "heavy" ? (f(t, a, n.whiteNoise, {
    bus: u,
    type: "bandpass",
    freq: 2150 * i,
    q: 5.5,
    gain: 0.048 * p,
    dur: 0.11,
    attack: 2e-3,
    at: l + 4e-3,
    out: y
  }), m(t, a, {
    bus: u,
    type: "triangle",
    f0: 430 * i,
    f1: 310 * i,
    gain: 0.04 * p,
    dur: 0.12,
    attack: 2e-3,
    at: l + 4e-3,
    out: y
  })) : e.armorWeight === "medium" ? f(t, a, n.pinkNoise, {
    bus: u,
    type: "bandpass",
    freq: 1450 * i,
    q: 3,
    gain: 0.032 * p,
    dur: 0.075,
    attack: 2e-3,
    at: l + 4e-3,
    out: y
  }) : e.armorWeight === "light" && f(t, a, n.pinkNoise, {
    bus: u,
    type: "highpass",
    freq: 2600 * i,
    q: 1,
    gain: 0.028 * p,
    dur: 0.055,
    attack: 2e-3,
    at: l + 3e-3,
    out: y
  }), e.surface === "water" ? f(t, a, n.pinkNoise, {
    bus: u,
    type: "lowpass",
    freq: 1350 * i,
    sweepTo: 460 * i,
    q: 1.2,
    gain: 0.05 * p,
    dur: 0.14,
    attack: 5e-3,
    at: l + 0.01,
    out: y
  }) : e.surface === "gravel" ? f(t, a, n.whiteNoise, {
    bus: u,
    type: "highpass",
    freq: 2300 * i,
    q: 1.4,
    gain: 0.038 * p,
    dur: 0.08,
    attack: 3e-3,
    at: l + 8e-3,
    out: y
  }) : e.surface === "grate" ? f(t, a, n.whiteNoise, {
    bus: u,
    type: "bandpass",
    freq: 680 * i,
    q: 7.5,
    gain: 0.046 * p,
    dur: 0.16,
    attack: 2e-3,
    at: l + 6e-3,
    out: y
  }) : e.surface === "marble" && f(t, a, n.whiteNoise, {
    bus: u,
    type: "bandpass",
    freq: 2800 * i,
    q: 3.2,
    gain: 0.036 * p,
    dur: 0.12,
    attack: 2e-3,
    at: l + 4e-3,
    out: y
  })), o.resonance) {
    const k = Math.min(10, e.upgradeLevel ?? 0), M = e.rarityRank ?? 0;
    if (c.ringFreqs.length > 0 && (s === "metal" || s === "shield" || s === "stone" || q || R || M >= 2 || k >= 2)) {
      const L = (q || R || s === "metal" || s === "shield" ? 0.055 : 0.018 + k * 2e-3) * p;
      c.ringFreqs.forEach((z, W) => {
        m(t, a, {
          bus: u,
          type: "sine",
          f0: z * i * (q ? 1.18 : 1),
          f1: z * i * 0.985,
          gain: L / (W + 1),
          dur: (q ? 0.34 : 0.18) / (W * 0.4 + 1),
          attack: 2e-3,
          at: l,
          out: y
        });
      });
    }
    e.isLegendary && !F && (m(t, a, {
      bus: "magic",
      type: "sine",
      f0: 587.33 * i,
      f1: 584 * i,
      gain: 0.032 * p,
      dur: 0.28,
      attack: 8e-3,
      at: l + 0.01,
      out: y
    }), m(t, a, {
      bus: "magic",
      type: "sine",
      f0: 880 * i,
      gain: 0.02 * p,
      dur: 0.24,
      attack: 0.012,
      at: l + 0.015,
      out: y
    })), E && f(t, a, n.crackle, {
      bus: u,
      type: "bandpass",
      freq: 2800 * i,
      q: 2.2,
      gain: 0.08 * p,
      dur: 0.09,
      attack: 3e-3,
      at: l + 0.012,
      out: y
    });
  }
  N && f(t, a, n.brownNoise, {
    bus: u,
    type: "lowpass",
    freq: 360 * i,
    sweepTo: 120 * i,
    q: 0.9,
    gain: 0.12 * p,
    dur: 0.22,
    attack: 0.015,
    at: l + 0.07,
    out: y
  }), (w || N || B === "heavy" && b >= 1.15) && t.duck(w ? 0.35 : 0.45, w ? 240 : 180);
}
function ee(t, e, a, n) {
  const { bus: r, material: g, dmgType: c, pitch: s, gain: o, at: d, out: i } = n;
  switch (g) {
    case "shield":
    case "metal": {
      const h = g === "shield" ? 920 : 1180;
      f(t, e, a.whiteNoise, {
        bus: r,
        type: "bandpass",
        freq: (n.isParry ? 3800 : 2800) * s,
        q: 5.5,
        gain: 0.095 * o,
        dur: n.isParry ? 0.16 : 0.09,
        attack: 2e-3,
        at: d,
        out: i
      });
      for (const [b, l] of [[1, 0.065], [1.53, 0.04], [2.41, 0.024]])
        m(t, e, {
          bus: r,
          type: "triangle",
          f0: h * b * s * (n.isParry ? 1.2 : 1),
          f1: h * b * 0.985 * s,
          gain: l * o,
          dur: n.isParry ? 0.28 : 0.16,
          attack: 2e-3,
          at: d,
          out: i
        });
      break;
    }
    case "bone": {
      f(t, e, a.crackle, {
        bus: r,
        type: "bandpass",
        freq: 2400 * s,
        q: 3.8,
        gain: 0.13 * o,
        dur: 0.065,
        attack: 1e-3,
        at: d,
        out: i
      }), m(t, e, {
        bus: r,
        type: "triangle",
        f0: 520 * s,
        f1: 280 * s,
        gain: 0.09 * o,
        dur: 0.06,
        attack: 2e-3,
        at: d,
        out: i
      });
      break;
    }
    case "leather": {
      f(t, e, a.pinkNoise, {
        bus: r,
        type: "lowpass",
        freq: 680 * s,
        sweepTo: 240 * s,
        q: 1,
        gain: 0.13 * o,
        dur: 0.095,
        attack: 4e-3,
        at: d,
        out: i
      });
      break;
    }
    case "stone": {
      f(t, e, a.brownNoise, {
        bus: r,
        type: "lowpass",
        freq: 950 * s,
        sweepTo: 260 * s,
        q: 1.1,
        gain: 0.16 * o,
        dur: 0.12,
        attack: 2e-3,
        at: d,
        out: i
      }), f(t, e, a.crackle, {
        bus: r,
        type: "bandpass",
        freq: 1900 * s,
        q: 2.2,
        gain: 0.075 * o,
        dur: 0.1,
        attack: 0.015,
        at: d + 0.02,
        out: i
      });
      break;
    }
    case "ooze": {
      m(t, e, {
        bus: r,
        type: "sine",
        f0: 135 * s,
        f1: 340 * s,
        gain: 0.11 * o,
        dur: 0.13,
        attack: 5e-3,
        at: d,
        out: i
      }), f(t, e, a.pinkNoise, {
        bus: r,
        type: "bandpass",
        freq: 650 * s,
        sweepTo: 1350 * s,
        q: 3.2,
        gain: 0.095 * o,
        dur: 0.12,
        attack: 8e-3,
        at: d,
        out: i
      });
      break;
    }
    case "spirit": {
      f(t, e, a.pinkNoise, {
        bus: r,
        type: "bandpass",
        freq: 2600 * s,
        sweepTo: 820 * s,
        q: 3.8,
        gain: 0.085 * o,
        dur: 0.22,
        attack: 0.015,
        at: d,
        out: i
      }), m(t, e, {
        bus: r,
        type: "sine",
        f0: 660 * s,
        f1: 320 * s,
        gain: 0.045 * o,
        dur: 0.2,
        attack: 0.01,
        at: d,
        out: i
      });
      break;
    }
    case "chitin": {
      f(t, e, a.crackle, {
        bus: r,
        type: "bandpass",
        freq: 1750 * s,
        q: 2.8,
        gain: 0.12 * o,
        dur: 0.055,
        attack: 2e-3,
        at: d,
        out: i
      }), f(t, e, a.whiteNoise, {
        bus: r,
        type: "bandpass",
        freq: 2550 * s,
        q: 3.4,
        gain: 0.075 * o,
        dur: 0.045,
        attack: 2e-3,
        at: d + 0.025,
        out: i
      });
      break;
    }
    case "barrier": {
      f(t, e, a.whiteNoise, {
        bus: r,
        type: "highpass",
        freq: 3200 * s,
        q: 2,
        gain: 0.08 * o,
        dur: 0.11,
        attack: 2e-3,
        at: d,
        out: i
      });
      for (const h of [740, 1110, 1665])
        m(t, e, {
          bus: r,
          type: "sine",
          f0: h * s,
          f1: h * 0.96 * s,
          gain: 0.035 * o,
          dur: 0.2,
          attack: 4e-3,
          at: d,
          out: i
        });
      break;
    }
    case "wood":
    case "env": {
      f(t, e, a.pinkNoise, {
        bus: r,
        type: "bandpass",
        freq: 540 * s,
        sweepTo: 280 * s,
        q: 2.6,
        gain: 0.13 * o,
        dur: 0.09,
        attack: 2e-3,
        at: d,
        out: i
      }), m(t, e, {
        bus: r,
        type: "triangle",
        f0: 210 * s,
        f1: 110 * s,
        gain: 0.09 * o,
        dur: 0.08,
        attack: 2e-3,
        at: d,
        out: i
      });
      break;
    }
    default: {
      f(t, e, a.pinkNoise, {
        bus: r,
        type: "lowpass",
        freq: (c === "slashing" ? 1600 : 1050) * s,
        sweepTo: 230 * s,
        q: 1,
        gain: 0.14 * o,
        dur: n.isCrit ? 0.15 : 0.1,
        attack: 3e-3,
        at: d,
        out: i
      });
      break;
    }
  }
}
function f(t, e, a, n) {
  const r = e.createBufferSource();
  r.buffer = a;
  const g = e.createBiquadFilter();
  g.type = n.type, g.frequency.setValueAtTime(Math.max(30, n.freq), n.at), n.sweepTo && g.frequency.exponentialRampToValueAtTime(Math.max(30, n.sweepTo), n.at + n.dur), g.Q.value = n.q ?? 1;
  const c = e.createGain(), s = Math.min(n.dur * 0.5, n.attack ?? 4e-3);
  c.gain.setValueAtTime(1e-4, n.at), c.gain.linearRampToValueAtTime(Math.max(2e-4, n.gain), n.at + s), c.gain.exponentialRampToValueAtTime(1e-4, n.at + n.dur), r.connect(g).connect(c).connect(n.out);
  const o = n.at + n.dur + 0.025;
  t.trackVoice(n.bus, o, n.bus === "playerCombat" ? 3 : 2, () => {
    try {
      r.stop();
    } catch {
    }
  }) && (r.start(n.at, Math.random() * Math.max(0, a.duration - n.dur - 0.05)), r.stop(o));
}
function m(t, e, a) {
  const n = e.createOscillator();
  n.type = a.type, n.frequency.setValueAtTime(Math.max(20, a.f0), a.at), a.f1 && n.frequency.exponentialRampToValueAtTime(Math.max(20, a.f1), a.at + a.dur);
  const r = e.createGain(), g = Math.min(a.dur * 0.5, a.attack ?? 3e-3);
  r.gain.setValueAtTime(1e-4, a.at), r.gain.linearRampToValueAtTime(Math.max(2e-4, a.gain), a.at + g), r.gain.exponentialRampToValueAtTime(1e-4, a.at + a.dur), n.connect(r).connect(a.out);
  const c = a.at + a.dur + 0.025;
  t.trackVoice(a.bus, c, a.bus === "playerCombat" ? 3 : 2, () => {
    try {
      n.stop();
    } catch {
    }
  }) && (n.start(a.at), n.stop(c));
}
export {
  m as a,
  ie as b,
  te as g,
  f as p,
  se as s,
  ne as w
};
