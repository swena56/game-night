function Y(t, r, o) {
  return { roll: Math.PI / 2.2, breath: o ? 0 : Math.sin(t * 1.8 + r) * 0.025 };
}
const I = {
  lunge: { duration: 0.3, impactAt: 0.42, reach: 0.34 },
  arc: { duration: 0.34, impactAt: 0.46, reach: 0.28 },
  thrust: { duration: 0.3, impactAt: 0.4, reach: 0.46 },
  smash: { duration: 0.44, impactAt: 0.56, reach: 0.22 },
  jab2: { duration: 0.31, impactAt: 0.3, reach: 0.24 },
  unarmed: { duration: 0.29, impactAt: 0.38, reach: 0.26 },
  draw: { duration: 0.34, impactAt: 0.52, reach: 0.12 },
  flick: { duration: 0.28, impactAt: 0.38, reach: 0.14 },
  bite: { duration: 0.26, impactAt: 0.4, reach: 0.4 },
  kick: { duration: 0.42, impactAt: 0.36, reach: 0.2 },
  cast: { duration: 0.4, impactAt: 0.52, reach: 0.08 }
}, A = (t) => t < 0 ? 0 : t > 1 ? 1 : t, Z = (t) => 1 - Math.pow(1 - t, 3), _ = (t) => -(Math.cos(Math.PI * t) - 1) / 2, U = 0.38;
function H(t) {
  return { ...L(t, I[t].impactAt), reach: 0, twist: 0, lift: 0 };
}
function L(t, r, o = !1) {
  r = A(r);
  const { impactAt: s } = I[t], a = s * 0.72, u = o ? 1.35 : 1, h = o ? 0.28 : 0.16, p = s + (1 - s) * h;
  let c, i, e;
  if (r < a)
    i = "windup", c = -0.28 * Z(r / a), e = 0;
  else if (r < s) {
    i = "strike";
    const f = _((r - a) / (s - a));
    c = -0.28 + (u + 0.28) * f, e = f;
  } else if (r < p) {
    i = "contact";
    const f = (r - s) / (1 - s);
    c = u, e = 1 - _(f);
  } else {
    i = "recover";
    const f = (r - s) / (1 - s);
    c = u * (1 - _((f - h) / (1 - h))), e = 1 - _(f);
  }
  let l = 0, k = 0, d = 0, x = 0, b = 0, M = 0, m = 0, w = 0, g = 0, S = 0;
  const n = i === "windup" ? Z(r / a) : i === "strike" ? 1 - e : 0, P = i === "contact" || i === "recover";
  switch (t) {
    case "arc":
      d = 0.55 * (n + e), x = 1.65 * n - 1.75 * e, l = 0.12 * e - 0.08 * n, m = -0.34 * n + 0.42 * e, w = -0.22 * n + 0.34 * e, b = 0.22 * n - 0.15 * e, M = 0.25 * n - 0.3 * e;
      break;
    case "smash":
      {
        const f = P ? Math.sin(Math.PI * (r - s) / (1 - s)) : 0;
        d = -2.1 * n + 1.72 * e + 0.32 * f, l = -0.24 * n + 0.32 * e + 0.08 * f, k = 0.08 * n - 0.03 * f, m = -0.14 * n + 0.1 * e + 0.04 * f, w = -0.16 * n + 0.28 * e + 0.06 * f, b = 0.35 * n - 0.2 * e, M = -0.2 * e;
      }
      break;
    case "thrust":
      d = -0.38 * n + 1.52 * e, l = 0.16 * e - 0.07 * n, m = -0.18 * n + 0.16 * e, w = -0.18 * n + 0.44 * e, b = 0.18 * n, M = -0.28 * e;
      break;
    case "jab2": {
      g = P ? Math.sin(A((r - s) / (1 - s) / 0.6) * Math.PI) : 0, d = 1.15 * Math.max(e, g) - 0.32 * n, x = -0.35 * e + 0.35 * g, l = 0.11 * Math.max(e, g), m = 0.22 * Math.max(e, g) - 0.14 * n, w = 0.26 * Math.max(e, g) - 0.12 * n, b = 0.28 * e, M = 0.22 * g, P && (c = Math.max(c, g * u));
      break;
    }
    case "unarmed": {
      const f = P ? Math.sin(Math.PI * (r - s) / (1 - s)) * 0.4 : 0;
      d = -0.45 * n + 1.35 * e + 0.2 * f, x = 0.25 * n - 0.38 * e, l = -0.06 * n + 0.18 * e, m = -0.32 * n + 0.48 * e + 0.1 * f, w = -0.2 * n + 0.38 * e, b = 0.42 * e, M = 0.36 * e;
      break;
    }
    case "draw":
      d = -0.62 * n + 0.22 * e, x = -0.18 * n, l = -0.09 * n + 0.04 * e, c *= 0.4, m = -0.28 * n + 0.1 * e, w = -0.16 * n + 0.08 * e, b = -0.3 * n + 0.12 * e, M = 0.25 * n;
      break;
    case "flick":
      d = -0.58 * n + 1.65 * e, x = 0.22 * n - 0.28 * e, l = -0.05 * n + 0.09 * e, k = 0.03 * n, m = -0.18 * n + 0.24 * e, b = 0.15 * n;
      break;
    case "bite":
      l = -0.22 * n + 0.44 * e, k = -0.045 * e, w = -0.12 * n + 0.32 * e;
      break;
    case "kick":
      S = -0.55 * n + 1.5 * e, l = 0.08 * n - 0.26 * e, m = -0.16 * n + 0.22 * e, w = 0.12 * e, d = -0.3 * e, x = 0.4 * e, b = 0.3 * e;
      break;
    case "cast":
      d = -0.95 * n + 0.85 * e, l = -0.22 * n + 0.14 * e, k = 0.11 * n + 0.04 * e, c *= 0.5, m = -0.1 * n + 0.14 * e, b = -0.45 * n + 0.3 * e, M = -0.2 * n + 0.2 * e;
      break;
    default:
      d = 1.35 * e - 0.4 * n, l = -0.14 * n + 0.22 * e, w = -0.15 * n + 0.3 * e;
  }
  return { reach: c, pitch: l, lift: k, twist: m, stance: w, weaponX: d, weaponZ: x, offhandX: b, offhandY: M, wind: n, strike: e, second: g, kick: S, phase: i };
}
function q(t, r, o) {
  return r ? o ? "draw" : "flick" : t === "unarmed" || t === "fist" ? "unarmed" : t === "sword" || t === "rapier" ? "arc" : t === "spear" || t === "glaive" ? "thrust" : t === "axe" || t === "mace" || t === "hammer" || t === "greatsword" ? "smash" : t === "dagger" ? "jab2" : "lunge";
}
const T = /* @__PURE__ */ new Set(["rat", "albino_rat", "fetid_rat", "swarm", "bat", "crab", "silt_lurker", "spinner", "mimic", "scorpio", "gnoll", "dwarf_ghoul", "slime", "scavenger"]), y = /* @__PURE__ */ new Set(["brute", "golem", "ironclad_colossus", "gaol_bulwark", "burning_fist", "mire_sovereign"]), R = /* @__PURE__ */ new Set([
  "shaman",
  "dwarf_warlock",
  "evil_eye",
  "arcane_ward",
  "shard_caller",
  "cinder_herald",
  "brimstone_warden",
  "succubus",
  "gilded_chaplain",
  "spark_automaton",
  "vaelor",
  "sovereign_auric",
  "cultist_acolyte",
  "clockwork_repairer",
  "necromancer"
]), C = /* @__PURE__ */ new Set(["skeleton", "shade_duelist", "razor_phantom"]), K = /* @__PURE__ */ new Set(["prison_guard", "chain_binder"]), O = /* @__PURE__ */ new Set(["thief", "monk_enemy"]);
function F(t, r) {
  return r ? R.has(t) ? "cast" : "draw" : T.has(t) ? "bite" : y.has(t) ? "smash" : C.has(t) ? "arc" : K.has(t) ? "thrust" : O.has(t) ? "jab2" : "lunge";
}
const B = {
  skeleton: "bone",
  dwarf_ghoul: "bone",
  golem: "stone",
  gaol_bulwark: "stone",
  arcane_ward: "stone",
  shard_caller: "stone",
  ironclad_colossus: "metal",
  spark_automaton: "metal",
  prison_guard: "metal",
  mimic: "metal",
  clockwork_repairer: "metal",
  slime: "ooze",
  mire_sovereign: "ooze",
  fetid_rat: "flesh",
  hollow: "spirit",
  razor_phantom: "spirit",
  shade_duelist: "spirit",
  evil_eye: "spirit",
  vaelor: "spirit",
  succubus: "spirit",
  cinder_herald: "spirit",
  brimstone_warden: "spirit",
  burning_fist: "spirit",
  crab: "chitin",
  scorpio: "chitin",
  spinner: "chitin",
  swarm: "chitin",
  silt_lurker: "chitin"
};
function z(t) {
  return B[t] ?? "flesh";
}
function N(t) {
  switch (t) {
    case "bone":
      return { color: 14274488, shape: "chip", count: 7, surface: "stone" };
    case "stone":
      return { color: 10130570, shape: "chip", count: 8, surface: "stone" };
    case "metal":
      return { color: 16765562, shape: "spark", count: 9, surface: "metal" };
    case "ooze":
      return { color: 7319119, shape: "splash", count: 8, surface: null };
    case "spirit":
      return { color: 12167136, shape: "wisp", count: 8, surface: "crystal" };
    case "chitin":
      return { color: 9075279, shape: "chip", count: 6, surface: "wood" };
    default:
      return { color: 9379101, shape: "blood", count: 6, surface: null };
  }
}
const E = {
  rat: 1.5,
  albino_rat: 1.5,
  fetid_rat: 1.5,
  gnoll: 1.5,
  mimic: 1.35,
  crab: 2.95,
  spinner: 2.9,
  scorpio: 2.95,
  bat: 2.8
};
function j(t) {
  const r = t.toLowerCase(), o = z(t);
  return o === "bone" || r.includes("skeleton") || r.includes("bone") ? { style: "crumble", particleKind: "bone_scatter" } : r === "spark_automaton" || r === "ironclad_colossus" || r.includes("automaton") || r.includes("clockwork") || r.includes("dm") ? { style: "crumble", particleKind: "spark_short" } : o === "spirit" || r.includes("shadow") || r.includes("wraith") || r.includes("phantom") || r.includes("shade") || r.includes("void") ? { style: "dissolve", particleKind: "shadow_wisp" } : o === "stone" ? { style: "crumble", particleKind: "crumble" } : r in E ? { style: "keel", particleKind: r.endsWith("rat") || r === "bat" || r === "spinner" ? "slime_pool" : "topple" } : o === "ooze" || r === "swarm" || r === "silt_lurker" ? { style: "collapse", particleKind: "slime_pool" } : { style: "topple", particleKind: "topple" };
}
function V(t) {
  return j(t).style;
}
function G(t, r) {
  return E[t] ?? (t === "ironclad_colossus" ? 0.3 : Math.PI / 2);
}
function Q(t, r, o, s = { turn: Math.PI / 2, rest: -0.1, thick: 0.34 }) {
  r = A(r);
  const a = (c, i) => A((r - c) / (i - c)), u = (c) => Math.sin(Math.PI * c) ** 2, h = 0.22 * _(a(0, 0.3)), p = a(0.76, 1) ** 1.6 * (s.thick + 0.1);
  switch (t) {
    case "keel": {
      const c = u(a(0, 0.42)), i = a(0.06, 0.42) ** 1.7, e = u(a(0.42, 0.6));
      return { pitch: -0.1 * c, roll: o * (s.turn * i - 0.14 * e), sink: 0.12 * c + s.rest * i - p, scaleXZ: 1, scaleY: 1, slide: h, spin: 0.3 * o * i };
    }
    case "collapse": {
      const c = a(0.04, 0.4) ** 1.6, i = u(a(0, 0.4)), e = u(a(0.38, 0.56)), l = _(a(0.78, 1));
      return { pitch: -0.12 * i, roll: 0.12 * o * i, sink: 0.1 * i - 0.02 * c, scaleXZ: 1 + 0.35 * c + 0.08 * e, scaleY: (1 - 0.7 * c - 0.08 * e) * (1 - 0.95 * l), slide: h * 0.8, spin: 0.35 * o * c };
    }
    case "crumble": {
      const c = Math.sin(r * 90) * 0.05 * a(0, 0.06) * (1 - a(0.2, 0.32)), i = a(0.12, 0.3) ** 2, e = a(0.28, 0.56) ** 2.4, l = u(a(0.56, 0.68));
      return { pitch: -0.14 * i * (1 - e) - s.turn * e + 0.07 * l, roll: c + o * 0.16 * e, sink: -0.07 * i * (1 - e) + s.rest * e + 0.03 * l - p, scaleXZ: 1, scaleY: 1, slide: h * 0.3, spin: 0.15 * o * e };
    }
    case "dissolve": {
      const c = _(r), i = u(a(0, 0.7));
      return { pitch: -0.2 * c, roll: 0.06 * o * i, sink: 0.3 * c, scaleXZ: 1 - 0.9 * c, scaleY: 1 + 0.28 * i - 0.55 * c * c, slide: h * 0.6, spin: 2.2 * c * c };
    }
    default: {
      const c = u(a(0, 0.24)), i = a(0.14, 0.5) ** 2.2, e = u(a(0.5, 0.64));
      return { pitch: -0.16 * c - s.turn * i + 0.13 * e, roll: o * (0.05 * c + 0.25 * i), sink: -0.03 * c + s.rest * i - p, scaleXZ: 1, scaleY: 1, slide: h, spin: 0.25 * o * i };
    }
  }
}
function J(t) {
  return t === "collapse" ? 0.4 : t === "keel" ? 0.42 : t === "crumble" ? 0.56 : 0.5;
}
function $(t, r) {
  const o = t === "dissolve" ? 0.9 : t === "crumble" ? 1.05 : t === "collapse" ? 0.85 : t === "keel" ? 1 : 1.15;
  return r ? o * 1.5 : o;
}
function tt(t, r, o = !1) {
  return t.hit ? t.damage <= 0 || r && o && t.damage <= 1 ? "block" : t.crit ? "crit" : "hit" : r ? "dodge" : "miss";
}
const X = { perTile: 0.2, down: 0.24, height: 0.3 };
function et(t, r, o, s) {
  const a = t.thrown && t.thrown.age <= 0 ? t.thrown : { fromX: t.curX, fromZ: t.curZ, toX: r, toZ: o, age: -s, fly: 0 };
  a.toX = r, a.toZ = o, a.fly = X.perTile * Math.max(1, Math.hypot(r - a.fromX, o - a.fromZ)), t.thrown = a, t.vel = 0;
}
function rt(t, r, o = !1) {
  const s = t.thrown;
  if (!s) return null;
  if (s.age += r, s.age >= s.fly + X.down)
    return t.curX = s.toX, t.curZ = s.toZ, t.thrown = void 0, null;
  if (s.age <= 0) return { lift: 0, tilt: 0 };
  const a = Math.min(1, s.age / s.fly), u = o ? 1 : Z(a);
  if (t.curX = s.fromX + (s.toX - s.fromX) * u, t.curZ = s.fromZ + (s.toZ - s.fromZ) * u, o) return { lift: 0, tilt: 0 };
  const h = A((s.age - s.fly) / X.down);
  return { lift: Math.sin(Math.PI * a) * X.height, tilt: a < 1 ? Math.min(1, a * 3) : 1 - _(h) };
}
const v = { cruise: 10, accel: 62, brake: 78, snapDist: 4.2 }, D = 1.5;
function at(t, r, o) {
  return r ? t : o && t === 1 ? 1.2 : t * D;
}
function nt(t, r, o = 1, s = !1) {
  const a = t.targetX - t.curX, u = t.targetZ - t.curZ, h = Math.hypot(a, u);
  if (h < 1e-4 || s || h > v.snapDist)
    return t.curX = t.targetX, t.curZ = t.targetZ, t.vel = 0, 0;
  const p = Math.max(0.5, o), c = Math.max(v.cruise * p, h * 12 * p), i = v.brake * p * p, e = Math.min(c, Math.sqrt(2 * i * h) + 0.6 * p);
  let l = t.vel ?? 0;
  const k = e - l;
  l += k > 0 ? Math.min(k, v.accel * p * p * r) : Math.max(k, -i * r), l = Math.max(0, l);
  let d = l * r;
  return d >= h ? (d = h, t.curX = t.targetX, t.curZ = t.targetZ) : (t.curX += a / h * d, t.curZ += u / h * d), t.vel = l, t.stride = ((t.stride ?? 0) + d * Math.PI) % (Math.PI * 2), d;
}
function st(t, r = 1) {
  return A((t ?? 0) / (v.cruise * Math.max(0.5, r) * 0.55));
}
function ot(t, r, o, s) {
  const a = Math.sin(t) * Math.max(0, Math.min(1, r));
  return !o || s ? { left: a * 0.5, right: -a * 0.5 } : { left: a > 0 ? a * 0.82 : a * 0.34, right: a < 0 ? -a * 0.82 : -a * 0.34 };
}
function ct(t, r, o, s) {
  let a = r - t;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const u = s * o, h = Math.abs(a) <= u ? a : Math.sign(a) * Math.max(u, Math.abs(a) * Math.min(1, o * 14));
  return t + h;
}
const W = {
  poison: { text: "Poisoned", color: "#a3e635" },
  burning: { text: "Burning", color: "#fb923c" },
  bleeding: { text: "Bleeding", color: "#f87171" },
  paralysis: { text: "Paralysed", color: "#fde68a" },
  blindness: { text: "Blinded", color: "#cbd5e1" },
  crippled: { text: "Crippled", color: "#d6b98c" },
  slow: { text: "Slowed", color: "#93c5fd" },
  haste: { text: "Hasted", color: "#fde047" },
  weakness: { text: "Weakened", color: "#c4b5fd" },
  vulnerable: { text: "Vulnerable", color: "#fca5a5" },
  shielding: { text: "Warded", color: "#99f6e4" },
  corrosion: { text: "Corroding", color: "#bef264" },
  terror: { text: "Terrified", color: "#e9d5ff" },
  charm: { text: "Charmed", color: "#f9a8d4" },
  barkskin: { text: "Barkskin", color: "#bbf7d0" },
  rooted: { text: "Rooted", color: "#a3a380" },
  levitation: { text: "Levitating", color: "#e0f2fe" },
  invisibility: { text: "Unseen", color: "#e2e8f0" },
  magic_immunity: { text: "Spellproof", color: "#ddd6fe" }
};
function it(t) {
  return W[t] ?? null;
}
function lt(t) {
  return t.isAlly ? "calm" : t.aiState === "sleeping" ? "sleeping" : t.aiState === "fleeing" ? "fleeing" : t.maxHp > 0 && t.hp / t.maxHp < 0.35 ? "hurt" : t.aiState === "hunting" ? "hunting" : "calm";
}
function ut(t) {
  switch (t) {
    case "hunting":
      return { lean: 0.07, crouch: 0.02, breathRate: 1.25, breathAmp: 1.1 };
    case "hurt":
      return { lean: 0.11, crouch: 0.07, breathRate: 1.9, breathAmp: 2.2 };
    case "fleeing":
      return { lean: -0.14, crouch: 0.1, breathRate: 2.2, breathAmp: 1.8 };
    case "sleeping":
      return { lean: 0.05, crouch: 0.09, breathRate: 0.55, breathAmp: 1.6 };
    default:
      return { lean: 0, crouch: 0, breathRate: 1, breathAmp: 1 };
  }
}
function ht(t) {
  return Math.sin(Math.PI * A(t));
}
export {
  I as M,
  U as S,
  tt as a,
  $ as b,
  Q as c,
  V as d,
  G as e,
  nt as f,
  st as g,
  at as h,
  L as i,
  H as j,
  ht as k,
  it as l,
  ut as m,
  F as n,
  q as o,
  z as p,
  et as q,
  j as r,
  rt as s,
  ct as t,
  lt as u,
  Y as v,
  ot as w,
  J as x,
  N as y
};
