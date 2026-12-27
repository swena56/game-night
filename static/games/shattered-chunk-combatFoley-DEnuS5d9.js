var H = Object.defineProperty;
var J = (t, e, a) => e in t ? H(t, e, { enumerable: !0, configurable: !0, writable: !0, value: a }) : t[e] = a;
var Q = (t, e, a) => J(t, typeof e != "symbol" ? e + "" : e, a);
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
function U(t, e) {
  const a = Math.floor(t.sampleRate * e), n = t.createBuffer(1, a, t.sampleRate), r = n.getChannelData(0), c = v(5351393);
  for (let g = 0; g < a; g++) r[g] = c() * 2 - 1;
  return n;
}
function X(t, e) {
  const a = Math.floor(t.sampleRate * e), n = t.createBuffer(1, a, t.sampleRate), r = n.getChannelData(0), c = v(2654435769);
  let g = 0, s = 0, o = 0, u = 0, i = 0, h = 0, p = 0;
  for (let l = 0; l < a; l++) {
    const d = c() * 2 - 1;
    g = 0.99886 * g + d * 0.0555179, s = 0.99332 * s + d * 0.0750759, o = 0.969 * o + d * 0.153852, u = 0.8665 * u + d * 0.3104856, i = 0.55 * i + d * 0.5329522, h = -0.7616 * h - d * 0.016898, r[l] = (g + s + o + u + i + h + p + d * 0.5362) * 0.11, p = d * 0.115926;
  }
  return n;
}
function Z(t, e) {
  const a = Math.floor(t.sampleRate * e), n = t.createBuffer(1, a, t.sampleRate), r = n.getChannelData(0), c = v(608135816);
  let g = 0;
  for (let s = 0; s < a; s++)
    g = (g + 0.02 * (c() * 2 - 1)) / 1.02, r[s] = Math.max(-1, Math.min(1, g * 3.2));
  return n;
}
function $(t, e) {
  const a = Math.floor(t.sampleRate * e), n = t.createBuffer(1, a, t.sampleRate), r = n.getChannelData(0), c = v(3084996962);
  let g = 0;
  for (let s = 0; s < a; s++)
    c() < 8e-3 && (g = (c() * 0.7 + 0.3) * (c() < 0.5 ? 1 : -1)), r[s] = g, g *= 0.92;
  return n;
}
function V(t, e) {
  const a = t.sampleRate, n = {
    small_stone: { dur: 0.22, decay: 5.5, lpCoeff: 0.35, echoes: [0.012, 0.023, 0.041], echoGain: 0.45 },
    large_chamber: { dur: 0.65, decay: 3.2, lpCoeff: 0.55, echoes: [0.028, 0.055, 0.092, 0.14], echoGain: 0.35 },
    cavern: { dur: 0.85, decay: 2.6, lpCoeff: 0.48, echoes: [0.045, 0.11, 0.19, 0.29], echoGain: 0.5 },
    lava: { dur: 0.52, decay: 3.6, lpCoeff: 0.78, echoes: [0.02, 0.048, 0.088], echoGain: 0.32 }
  }[e], r = Math.floor(a * n.dur), c = t.createBuffer(2, r, a), g = v(e.charCodeAt(0) * 1337 + e.length * 97);
  for (let s = 0; s < 2; s++) {
    const o = c.getChannelData(s);
    let u = 0;
    for (let i = 0; i < r; i++) {
      const h = i / a, p = Math.exp(-n.decay * h), l = (g() * 2 - 1) * p;
      u = u * n.lpCoeff + l * (1 - n.lpCoeff), o[i] = u * 0.45;
    }
    for (let i = 0; i < n.echoes.length; i++) {
      const h = Math.floor((n.echoes[i] + (s === 1 ? 4e-3 : 0)) * a);
      h < r && (o[h] += n.echoGain * Math.pow(0.65, i));
    }
  }
  return c;
}
const O = /* @__PURE__ */ new WeakMap();
function ne(t) {
  const e = O.get(t);
  if (e && e.sampleRate === t.sampleRate)
    return e;
  const a = {
    sampleRate: t.sampleRate,
    whiteNoise: U(t, 2),
    pinkNoise: X(t, 2),
    brownNoise: Z(t, 4),
    crackle: $(t, 1.5),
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
function ie(t) {
  if (!t) return "fist";
  const e = t.toLowerCase();
  return e.includes("wand") ? "wand" : e.includes("bow") ? "bow" : e.includes("staff") || e.includes("rod") ? "staff" : e.includes("dagger") || e.includes("dirk") || e.includes("sai") || e.includes("shiv") ? "dagger" : e.includes("rapier") || e.includes("foil") || e.includes("sabre") ? "rapier" : e.includes("greatsword") || e.includes("claymore") ? "greatsword" : e.includes("axe") || e.includes("halberd") || e.includes("cleaver") ? "axe" : e.includes("hammer") || e.includes("maul") ? "hammer" : e.includes("mace") || e.includes("flail") || e.includes("cudgel") || e.includes("morningstar") ? "mace" : e.includes("glaive") ? "glaive" : e.includes("spear") || e.includes("lance") || e.includes("pike") ? "spear" : e.includes("glove") || e.includes("knuckle") || e.includes("fist") ? "fist" : "sword";
}
const x = new I([0, 1, 2, 3]), ee = new I([0, 1, 2]);
function S(t, e, a) {
  return a !== void 0 ? t * a : t * (1 + (Math.random() * 2 - 1) * e);
}
const C = 3.2;
function se(t, e) {
  const a = t.getContext(), n = t.getBuffers(), r = e.weaponCategory ?? "sword", c = G[r] ?? G.sword, g = { ...j, ...e.layers }, s = x.next(), o = S(1, 0.06, e.pitchScale), u = S(1, 0.1, e.gainScale), i = e.isPlayer ?? !0, h = a.currentTime + Math.max(0, e.delay ?? 0), p = t.route({
    bus: i ? "playerCombat" : "enemyCombat",
    pan: e.pan,
    distance: e.distance,
    isPlayer: i,
    reverbSend: g.decay ? i ? 0.25 : 0.45 : 0
  });
  if (g.anticipation) {
    const l = Math.max(a.currentTime, h - 0.035), d = 0.045 * u * C;
    c.anticipation === "bow" ? f(t, a, n.pinkNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: 420 * o,
      sweepTo: 680 * o,
      q: 3.5,
      gain: d * 1.1,
      dur: 0.09,
      attack: 0.02,
      at: l,
      out: p
    }) : c.anticipation === "metal" ? f(t, a, n.whiteNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: 3400 * o,
      sweepTo: 4800 * o,
      q: 6,
      gain: d * 0.6,
      dur: 0.055,
      attack: 0.01,
      at: l,
      out: p
    }) : c.anticipation === "magic" ? m(t, a, {
      bus: "magic",
      type: "sine",
      f0: 360 * o,
      f1: 620 * o,
      gain: d * 0.7,
      dur: 0.09,
      attack: 0.03,
      at: l,
      out: p
    }) : f(t, a, n.pinkNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: 820 * o,
      sweepTo: 540 * o,
      q: 1.8,
      gain: d * 0.85,
      dur: 0.06,
      attack: 0.015,
      at: l,
      out: p
    });
  }
  if (g.swing) {
    const l = c.swingFreqs[s % c.swingFreqs.length] * o, d = c.weight === "heavy" ? 0.55 : c.weight === "light" ? 1.55 : 1.75, D = (c.weight === "heavy" ? 0.14 : c.weight === "light" ? 0.08 : 0.11) * u * C;
    f(t, a, n.pinkNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: l,
      sweepTo: Math.max(120, l * d),
      q: c.swingQ,
      gain: D,
      dur: c.swingDur,
      attack: c.weight === "heavy" ? 0.04 : 0.015,
      at: h,
      out: p
    }), (r === "dagger" || r === "fist") && f(t, a, n.pinkNoise, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "bandpass",
      freq: l * 1.12,
      sweepTo: l * 1.7,
      q: c.swingQ,
      gain: D * 0.72,
      dur: c.swingDur * 0.85,
      attack: 0.01,
      at: h + 0.075,
      out: p
    }), r === "bow" && m(t, a, {
      bus: i ? "playerCombat" : "enemyCombat",
      type: "triangle",
      f0: 210 * o,
      f1: 95 * o,
      gain: 0.085 * u,
      dur: 0.09,
      attack: 3e-3,
      at: h,
      out: p
    });
  }
}
function re(t, e) {
  const a = t.getContext(), n = t.getBuffers(), r = e.outcome ?? (e.crit ? "crit" : "hit"), c = e.weaponCategory ?? "sword", g = G[c] ?? G.sword, s = e.material ?? "flesh", o = { ...j, ...e.layers }, u = e.isPlayer ?? !0, i = S(1, 0.055, e.pitchScale), h = S(1, 0.09, e.gainScale), p = Math.max(0.4, Math.min(2, e.intensity ?? 1)), l = Math.max(0, a.currentTime + Math.max(0, e.delay ?? 0) + (Math.random() - 0.5) * 4e-3), d = u ? "playerCombat" : "enemyCombat", D = e.surface === "marble" ? 0.16 : e.surface === "grate" ? 0.1 : 0, y = t.route({
    bus: d,
    pan: e.pan,
    distance: e.distance,
    isPlayer: u,
    reverbSend: o.decay ? Math.min(1, (u ? 0.35 : 0.6) + D) : 0
  });
  if (r === "miss") {
    o.swing && f(t, a, n.pinkNoise, {
      bus: d,
      type: "bandpass",
      freq: g.swingFreqs[0] * 0.9 * i,
      sweepTo: g.swingFreqs[0] * 0.55 * i,
      q: 1.4,
      gain: 0.075 * h * C,
      dur: g.swingDur * 1.15,
      attack: 0.02,
      at: l,
      out: y
    });
    return;
  }
  if (r === "dodge") {
    o.swing && (f(t, a, n.pinkNoise, {
      bus: d,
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
      bus: d,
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
  const w = r === "crit" || !!e.crit, N = r === "killing_blow" || !!e.killingBlow, R = r === "block", q = r === "parry", P = r === "armor_absorb", F = r === "resistant", E = r === "vulnerable", _ = r === "graze", T = e.damageType ?? g.damageType, B = e.weight ?? g.weight, Y = B === "heavy" ? 1.32 : B === "light" ? 0.78 : 1, b = (w ? 1.35 : N ? 1.25 : E ? 1.15 : F ? 0.68 : _ ? 0.6 : P ? 0.78 : 1) * p * h;
  if (o.contact) {
    const k = ee.next(), M = g.contactFreq * i * (w ? 1.22 : F ? 0.6 : 1), A = (_ ? 0.06 : w ? 0.22 : 0.14) * b;
    f(t, a, k === 0 ? n.crackle : n.whiteNoise, {
      bus: d,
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
    const k = g.bodyF0 * i * (w ? 1.15 : 1), M = g.bodyF1 * i * (w ? 0.8 : 1), A = g.bodyDur * (w ? 1.3 : 1), L = (F ? 0.09 : P ? 0.11 : 0.18) * Y * b;
    m(t, a, {
      bus: d,
      type: "triangle",
      f0: k,
      f1: M,
      gain: Math.min(0.32, L),
      dur: A,
      attack: 2e-3,
      at: l,
      out: y
    }), (B === "heavy" || w || N) && m(t, a, {
      bus: d,
      type: "sine",
      f0: w ? 115 * i : 88 * i,
      f1: 32 * i,
      gain: Math.min(0.28, (w ? 0.22 : 0.15) * b),
      dur: w ? 0.21 : 0.15,
      attack: 2e-3,
      at: l,
      out: y
    });
  }
  if (o.impactBody && !q && !R && f(t, a, n.whiteNoise, {
    bus: d,
    type: "bandpass",
    freq: (T === "crushing" ? 1250 : 1900) * i,
    sweepTo: (T === "crushing" ? 700 : 1100) * i,
    q: 0.9,
    gain: Math.min(0.5, 0.3 * b),
    dur: w ? 0.11 : 0.08,
    attack: 2e-3,
    at: l,
    out: y
  }), o.materialResponse && (ae(t, a, n, {
    bus: d,
    material: R ? "shield" : q ? "metal" : P ? "leather" : s,
    dmgType: T,
    pitch: i,
    gain: b * (F ? 0.65 : 1),
    at: l,
    out: y,
    isParry: q,
    isCrit: w
  }), e.armorWeight === "heavy" ? (f(t, a, n.whiteNoise, {
    bus: d,
    type: "bandpass",
    freq: 2150 * i,
    q: 5.5,
    gain: 0.048 * b,
    dur: 0.11,
    attack: 2e-3,
    at: l + 4e-3,
    out: y
  }), m(t, a, {
    bus: d,
    type: "triangle",
    f0: 430 * i,
    f1: 310 * i,
    gain: 0.04 * b,
    dur: 0.12,
    attack: 2e-3,
    at: l + 4e-3,
    out: y
  })) : e.armorWeight === "medium" ? f(t, a, n.pinkNoise, {
    bus: d,
    type: "bandpass",
    freq: 1450 * i,
    q: 3,
    gain: 0.032 * b,
    dur: 0.075,
    attack: 2e-3,
    at: l + 4e-3,
    out: y
  }) : e.armorWeight === "light" && f(t, a, n.pinkNoise, {
    bus: d,
    type: "highpass",
    freq: 2600 * i,
    q: 1,
    gain: 0.028 * b,
    dur: 0.055,
    attack: 2e-3,
    at: l + 3e-3,
    out: y
  }), e.surface === "water" ? f(t, a, n.pinkNoise, {
    bus: d,
    type: "lowpass",
    freq: 1350 * i,
    sweepTo: 460 * i,
    q: 1.2,
    gain: 0.05 * b,
    dur: 0.14,
    attack: 5e-3,
    at: l + 0.01,
    out: y
  }) : e.surface === "gravel" ? f(t, a, n.whiteNoise, {
    bus: d,
    type: "highpass",
    freq: 2300 * i,
    q: 1.4,
    gain: 0.038 * b,
    dur: 0.08,
    attack: 3e-3,
    at: l + 8e-3,
    out: y
  }) : e.surface === "grate" ? f(t, a, n.whiteNoise, {
    bus: d,
    type: "bandpass",
    freq: 680 * i,
    q: 7.5,
    gain: 0.046 * b,
    dur: 0.16,
    attack: 2e-3,
    at: l + 6e-3,
    out: y
  }) : e.surface === "marble" && f(t, a, n.whiteNoise, {
    bus: d,
    type: "bandpass",
    freq: 2800 * i,
    q: 3.2,
    gain: 0.036 * b,
    dur: 0.12,
    attack: 2e-3,
    at: l + 4e-3,
    out: y
  })), o.resonance) {
    const k = Math.min(10, e.upgradeLevel ?? 0), M = e.rarityRank ?? 0;
    if (g.ringFreqs.length > 0 && (s === "metal" || s === "shield" || s === "stone" || q || R || M >= 2 || k >= 2)) {
      const L = (q || R || s === "metal" || s === "shield" ? 0.055 : 0.018 + k * 2e-3) * b;
      g.ringFreqs.forEach((z, W) => {
        m(t, a, {
          bus: d,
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
      gain: 0.032 * b,
      dur: 0.28,
      attack: 8e-3,
      at: l + 0.01,
      out: y
    }), m(t, a, {
      bus: "magic",
      type: "sine",
      f0: 880 * i,
      gain: 0.02 * b,
      dur: 0.24,
      attack: 0.012,
      at: l + 0.015,
      out: y
    })), E && f(t, a, n.crackle, {
      bus: d,
      type: "bandpass",
      freq: 2800 * i,
      q: 2.2,
      gain: 0.08 * b,
      dur: 0.09,
      attack: 3e-3,
      at: l + 0.012,
      out: y
    });
  }
  N && f(t, a, n.brownNoise, {
    bus: d,
    type: "lowpass",
    freq: 360 * i,
    sweepTo: 120 * i,
    q: 0.9,
    gain: 0.12 * b,
    dur: 0.22,
    attack: 0.015,
    at: l + 0.07,
    out: y
  }), (w || N || B === "heavy" && p >= 1.15) && t.duck(w ? 0.35 : 0.45, w ? 240 : 180);
}
function ae(t, e, a, n) {
  const { bus: r, material: c, dmgType: g, pitch: s, gain: o, at: u, out: i } = n;
  switch (c) {
    case "shield":
    case "metal": {
      const h = c === "shield" ? 920 : 1180;
      f(t, e, a.whiteNoise, {
        bus: r,
        type: "bandpass",
        freq: (n.isParry ? 3800 : 2800) * s,
        q: 5.5,
        gain: 0.095 * o,
        dur: n.isParry ? 0.16 : 0.09,
        attack: 2e-3,
        at: u,
        out: i
      });
      for (const [p, l] of [[1, 0.065], [1.53, 0.04], [2.41, 0.024]])
        m(t, e, {
          bus: r,
          type: "triangle",
          f0: h * p * s * (n.isParry ? 1.2 : 1),
          f1: h * p * 0.985 * s,
          gain: l * o,
          dur: n.isParry ? 0.28 : 0.16,
          attack: 2e-3,
          at: u,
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
        at: u,
        out: i
      }), m(t, e, {
        bus: r,
        type: "triangle",
        f0: 520 * s,
        f1: 280 * s,
        gain: 0.09 * o,
        dur: 0.06,
        attack: 2e-3,
        at: u,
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
        at: u,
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
        at: u,
        out: i
      }), f(t, e, a.crackle, {
        bus: r,
        type: "bandpass",
        freq: 1900 * s,
        q: 2.2,
        gain: 0.075 * o,
        dur: 0.1,
        attack: 0.015,
        at: u + 0.02,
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
        at: u,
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
        at: u,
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
        at: u,
        out: i
      }), m(t, e, {
        bus: r,
        type: "sine",
        f0: 660 * s,
        f1: 320 * s,
        gain: 0.045 * o,
        dur: 0.2,
        attack: 0.01,
        at: u,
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
        at: u,
        out: i
      }), f(t, e, a.whiteNoise, {
        bus: r,
        type: "bandpass",
        freq: 2550 * s,
        q: 3.4,
        gain: 0.075 * o,
        dur: 0.045,
        attack: 2e-3,
        at: u + 0.025,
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
        at: u,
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
          at: u,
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
        at: u,
        out: i
      }), m(t, e, {
        bus: r,
        type: "triangle",
        f0: 210 * s,
        f1: 110 * s,
        gain: 0.09 * o,
        dur: 0.08,
        attack: 2e-3,
        at: u,
        out: i
      });
      break;
    }
    default: {
      f(t, e, a.pinkNoise, {
        bus: r,
        type: "lowpass",
        freq: (g === "slashing" ? 1600 : 1050) * s,
        sweepTo: 230 * s,
        q: 1,
        gain: 0.14 * o,
        dur: n.isCrit ? 0.15 : 0.1,
        attack: 3e-3,
        at: u,
        out: i
      });
      break;
    }
  }
}
function K(t, e) {
  const a = Number.isFinite(e) ? e : t.currentTime;
  return Math.max(0, a);
}
function f(t, e, a, n) {
  const r = K(e, n.at), c = e.createBufferSource();
  c.buffer = a;
  const g = e.createBiquadFilter();
  g.type = n.type, g.frequency.setValueAtTime(Math.max(30, n.freq), r), n.sweepTo && g.frequency.exponentialRampToValueAtTime(Math.max(30, n.sweepTo), r + n.dur), g.Q.value = n.q ?? 1;
  const s = e.createGain(), o = Math.min(n.dur * 0.5, n.attack ?? 4e-3);
  s.gain.setValueAtTime(1e-4, r), s.gain.linearRampToValueAtTime(Math.max(2e-4, n.gain), r + o), s.gain.exponentialRampToValueAtTime(1e-4, r + n.dur), c.connect(g).connect(s).connect(n.out);
  const u = r + n.dur + 0.025;
  t.trackVoice(n.bus, u, n.bus === "playerCombat" ? 3 : 2, () => {
    try {
      c.stop();
    } catch {
    }
  }) && (c.start(r, Math.random() * Math.max(0, a.duration - n.dur - 0.05)), c.stop(u));
}
function m(t, e, a) {
  const n = K(e, a.at), r = e.createOscillator();
  r.type = a.type, r.frequency.setValueAtTime(Math.max(20, a.f0), n), a.f1 && r.frequency.exponentialRampToValueAtTime(Math.max(20, a.f1), n + a.dur);
  const c = e.createGain(), g = Math.min(a.dur * 0.5, a.attack ?? 3e-3);
  c.gain.setValueAtTime(1e-4, n), c.gain.linearRampToValueAtTime(Math.max(2e-4, a.gain), n + g), c.gain.exponentialRampToValueAtTime(1e-4, n + a.dur), r.connect(c).connect(a.out);
  const s = n + a.dur + 0.025;
  t.trackVoice(a.bus, s, a.bus === "playerCombat" ? 3 : 2, () => {
    try {
      r.stop();
    } catch {
    }
  }) && (r.start(n), r.stop(s));
}
export {
  m as a,
  se as b,
  K as c,
  ne as g,
  f as p,
  re as s,
  ie as w
};
