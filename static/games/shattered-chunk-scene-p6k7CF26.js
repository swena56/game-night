var i0 = Object.defineProperty;
var o0 = (i, t, e) => t in i ? i0(i, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : i[t] = e;
var b = (i, t, e) => o0(i, typeof t != "symbol" ? t + "" : t, e);
import { M as be, a as a0, m as n0, s as dt, b as Nt, B as V, S as Q, f as se, c as Ga, p as S, d as Ut, e as Z, g as ut, l as Ht, h as ot, r as xs, i as Oi, j as Fa, k as Ba, n as Ct, o as La, q as Qe, t as de, u as Ce, v as r0, w as l0, x as no, y as h0, z as c0, A as Ps, C as ro, D as d0, E as u0, F as p0, G as f0, H as m0, I as g0, J as w0, K as y0, L as M0, N as x0, O as b0, P as S0, Q as v0, R as P0, T as k0, U as I0, V as T0, W as C0, X as _0, Y as z0, Z as A0, _ as lo, $ as R0, a0 as D0, a1 as G0, a2 as F0, a3 as B0, a4 as ho, a5 as L0, a6 as E0, a7 as co, a8 as O0, a9 as W0, aa as V0, ab as $0, ac as N0, ad as U0, ae as H0, af as j0, ag as X0, ah as uo, ai as po, aj as Y0, ak as K0, al as q0, am as Z0, an as Q0, ao as J0, ap as fo, aq as tn, ar as mo, as as en, at as sn, au as on, av as ks, aw as go, ax as an, ay as nn, az as rn, aA as ln, aB as hn, aC as cn, aD as dn, aE as un, aF as pn, aG as fn, aH as oi, aI as mn, aJ as gn, aK as wn, aL as yn, aM as Mn, aN as xn, aO as bn, aP as Sn, aQ as vn } from "./shattered-chunk-models-BGTeM9l2.js";
import { dy as F, dM as ms, dN as Wi, f as $s, dO as Pn, dP as kn, dQ as In, dR as Le, dS as Tn, dT as Cn, dt as _n, dU as Ea, a7 as zn, dV as Is, dW as wo, dX as An, dY as Oa, dZ as Rn, d_ as Dn, d0 as Gn, aI as Fn, aH as Bn, d$ as Ln, e0 as En, e1 as On, e2 as Wa, e3 as Wn, dj as Vn, h as $n, c as Nn, e4 as Un, e5 as Hn, e6 as jn, e7 as Xn, e8 as Yn, e9 as Kn, ea as qn, eb as Zn, ds as Qn, ec as Jn, du as tr, ed as yo, ee as Ee, ef as er } from "./shattered-chunk-gameNightEntry-l-Ntkts-.js";
import * as h from "./shattered-three.js";
import { Mesh as sr, OrthographicCamera as ir, BufferGeometry as or, Float32BufferAttribute as Mo, ShaderMaterial as Ne, UniformsUtils as Qs, Vector2 as ce, WebGLRenderTarget as Ns, HalfFloatType as Us, NoBlending as ar, Clock as nr, Color as Js, Vector3 as Je, AdditiveBlending as rr, MeshBasicMaterial as lr, RawShaderMaterial as hr, ColorManagement as cr, SRGBTransfer as dr, LinearToneMapping as ur, ReinhardToneMapping as pr, CineonToneMapping as fr, ACESFilmicToneMapping as mr, AgXToneMapping as gr, NeutralToneMapping as wr, CustomToneMapping as yr } from "./shattered-three.js";
import { G as Mr, s as xr, r as br } from "./shattered-chunk-graphicsQuality-Bi4RJu7i.js";
import { w as Sr } from "./shattered-chunk-combatFoley-D7SxKGl1.js";
import { s as vr } from "./shattered-chunk-benchmark-B6dxeczD.js";
const Pr = 0.11, kr = 0.55, Ir = 40;
class Tr {
  constructor() {
    b(this, "slots", /* @__PURE__ */ new WeakMap());
    b(this, "count", 0);
    b(this, "lastAt", -1 / 0);
    b(this, "lastAttacker", "");
  }
  /** The same event always gets the same slot: the sound and the picture both ask. */
  slotFor(t, e, s, o) {
    const a = this.slots.get(t);
    if (a) return a;
    e - this.lastAt > Ir && (this.count = 0, this.lastAttacker = "");
    const r = { delay: o ? 0 : Math.min(this.count * Pr, kr) / Math.max(0.1, s), again: this.count > 0 && this.lastAttacker === t.attackerId };
    return this.slots.set(t, r), this.count++, this.lastAt = e, this.lastAttacker = t.attackerId, r;
  }
}
function Hs(i) {
  if (!i.hit || i.reducedMotion || !Number.isFinite(i.speed) || i.speed > 2.5) return 0;
  const t = i.maxHp ?? 0, e = t > 0 ? Math.min(1, Math.max(0, i.damage) / t) : 0;
  return i.crit ? Number((0.04 + e * 0.02).toFixed(4)) : i.isBoss && i.isKill ? 0.06 : i.defenderIsHero && i.damage >= Math.max(8, t * 0.18) ? 0.045 : i.surprise ? 0.04 : 0;
}
function xo(i, t) {
  const e = Number.isFinite(t.speed) && t.speed > 0 ? t.speed : 1, s = be[t.move], o = s.duration / e, a = t.reducedMotion || e > 2.5, n = a0(i, t.defenderIsHero, t.shielded);
  return {
    duration: o,
    swingDelay: a ? 0 : s.impactAt * o * 0.7,
    impactDelay: a ? 0 : t.ranged ? Ci(t.projectileDuration, e, t.reducedMotion) : s.impactAt * o,
    outcome: n,
    hitStopSec: Hs({
      hit: n === "hit" || n === "crit",
      crit: n === "crit",
      damage: i.damage,
      maxHp: t.maxHp,
      defenderIsHero: t.defenderIsHero,
      surprise: i.surprise,
      speed: e,
      reducedMotion: t.reducedMotion
    })
  };
}
function Ci(i, t, e) {
  const s = Number.isFinite(t) && t > 0 ? t : 1;
  return e || s > 2.5 ? 0 : Math.max(0, i) / s;
}
function Ts(i, t) {
  const e = Number.isFinite(i) ? Math.max(0.5, i) : 1, s = t === "lightning" ? 0.78 : t === "arrow" || t === "bolt" ? 0.88 : 1, o = (0.16 + e * 0.032) * s;
  return Math.max(0.18, Math.min(0.46, o));
}
let ai = null, ni = null, ri = null, li = null, hi = null, ci = null, di = null;
const ts = /* @__PURE__ */ new Map(), es = /* @__PURE__ */ new Map(), ss = /* @__PURE__ */ new Map(), is = /* @__PURE__ */ new Map();
function ee(i) {
  return i.userData.shared = !0, i;
}
function Cr(i, t) {
  const e = t === "arrow" || t === "bolt" || t === "lightning";
  e && !ai && (ai = ee(new h.CylinderGeometry(0.035, 0.055, 0.42, 6).rotateX(Math.PI / 2))), !e && !ni && (ni = ee(new h.SphereGeometry(0.11, 8, 8)));
  let s = ts.get(i);
  if (!s) {
    if (ts.size >= 64) {
      for (const o of ts.values()) o.dispose();
      ts.clear();
    }
    s = ee(new h.MeshBasicMaterial({ color: i })), ts.set(i, s);
  }
  return new h.Mesh(e ? ai : ni, s);
}
function _r(i, t, e, s, o) {
  const a = Math.max(0, Math.min(1, s));
  i.position.lerpVectors(t, e, a);
  const n = o === "lightning" || o === "disintegration" ? 0.04 : o === "fire" || o === "blast" ? 0.22 : o === "arrow" || o === "bolt" ? 0.35 : 0.32;
  i.position.y += Math.sin(a * Math.PI) * n;
}
function zr(i, t) {
  let e = es.get(i);
  if (!e) {
    if (es.size >= 48) {
      for (const o of es.values()) o.dispose();
      es.clear();
    }
    const s = {
      color: i,
      transparent: !0,
      opacity: 0.88,
      blending: h.AdditiveBlending,
      depthWrite: !1
    };
    t && (s.map = t), e = ee(new h.SpriteMaterial(s)), es.set(i, e);
  }
  return e;
}
function ue(i) {
  let t = ss.get(i);
  if (!t) {
    if (ss.size >= 48) {
      for (const e of ss.values()) e.dispose();
      ss.clear();
    }
    t = ee(new h.MeshBasicMaterial({ color: i })), ss.set(i, t);
  }
  return t;
}
function os(i) {
  let t = is.get(i);
  if (!t) {
    if (is.size >= 48) {
      for (const e of is.values()) e.dispose();
      is.clear();
    }
    t = ee(new h.MeshBasicMaterial({
      color: i,
      transparent: !0,
      opacity: 0.42,
      blending: h.AdditiveBlending,
      depthWrite: !1
    })), is.set(i, t);
  }
  return t;
}
function Cs(i, t = 0.45) {
  return new h.Color(i).lerp(new h.Color(16777215), t).getHex();
}
function ui() {
  return ci || (ci = ee(new h.TorusGeometry(0.16, 0.022, 6, 16))), ci;
}
function bo() {
  return hi || (hi = ee(new h.IcosahedronGeometry(0.17, 0))), hi;
}
function So() {
  return di || (di = ee(new h.OctahedronGeometry(0.13, 0).scale(0.85, 0.85, 1.45))), di;
}
function Ar(i, t, e, s) {
  if (!e || e === "arrow" || e === "bolt") return;
  const o = e === "shadow" || e === "corruption" ? 12616956 : t, a = new h.Sprite(zr(o, s));
  a.name = "halo";
  const n = e === "fire" ? 1.05 : e === "lightning" ? 0.9 : e === "shadow" || e === "corruption" ? 1.05 : e === "holy" ? 1 : 0.9;
  if (a.scale.setScalar(n), a.userData.base = n, i.add(a), e === "frost") {
    ri || (ri = ee(new h.OctahedronGeometry(0.11, 0).scale(0.72, 0.72, 2))), i.geometry = ri, i.material = ue(Cs(t, 0.55));
    const r = new h.Mesh(So(), os(12248829));
    r.name = "shell", i.add(r);
  } else if (e === "fire") {
    i.material = ue(16774084), i.scale.setScalar(0.88);
    const r = new h.Mesh(bo(), os(16347926));
    r.name = "shell", i.add(r);
  } else if (e === "shadow" || e === "corruption") {
    i.material = ue(1181212), i.scale.setScalar(1.05);
    const r = new h.Mesh(ui(), ue(14239471));
    r.name = "edgeRing", i.add(r);
  } else if (e === "poison") {
    i.material = ue(14285213), i.scale.setScalar(0.85);
    const r = new h.Mesh(bo(), os(6660877));
    r.name = "shell", i.add(r);
  } else if (e === "holy") {
    i.geometry = So(), i.material = ue(16777215);
    const r = new h.Mesh(ui(), os(16638023));
    r.name = "edgeRing", i.add(r);
  } else if (e === "blast" || e === "disintegration") {
    i.material = ue(Cs(t, 0.6)), i.scale.setScalar(0.92);
    const r = new h.Mesh(ui(), os(t));
    r.name = "edgeRing", i.add(r);
  } else if (i.material = ue(Cs(t, 0.5)), i.scale.setScalar(e === "lightning" ? 1 : 0.8), e !== "lightning") {
    li || (li = ee(new h.SphereGeometry(0.038, 6, 6)));
    for (let r = 0; r < 3; r++) {
      const l = new h.Mesh(li, ue(Cs(t, 0.65)));
      l.name = "mote", l.userData.phase = r / 3 * Math.PI * 2, i.add(l);
    }
  }
}
function Rr(i, t, e, s) {
  if (!t || t === "arrow" || t === "bolt") return;
  const o = i.getObjectByName("halo"), a = o?.userData.base ?? 0.5;
  if (s) return;
  const n = i.getObjectByName("shell"), r = i.getObjectByName("edgeRing");
  if (t === "fire") {
    if (o && o.scale.setScalar(a * (0.88 + Math.sin(e * 41) * 0.09 + Math.sin(e * 23) * 0.06)), n) {
      n.rotation.y = e * 8, n.rotation.x = e * 5;
      const l = 1 + Math.sin(e * 31) * 0.14;
      n.scale.setScalar(l);
    }
  } else if (t === "frost")
    i.rotation.z = e * 12, n && (n.rotation.z = -e * 16);
  else if (t === "lightning")
    o && o.scale.setScalar(a * (0.72 + Math.random() * 0.58)), i.position.x += (Math.random() - 0.5) * 0.07, i.position.y += (Math.random() - 0.5) * 0.07;
  else if (t === "poison") {
    const l = 1 + Math.sin(e * 19) * 0.15;
    n && (n.scale.set(l, 2 - l, l), n.rotation.y = e * 4), o && o.scale.setScalar(a * (0.9 + Math.sin(e * 13) * 0.12));
  } else if (t === "shadow" || t === "corruption")
    o && o.scale.setScalar(a * (0.92 + Math.sin(e * 9) * 0.1)), r && (r.rotation.x = e * 7, r.rotation.y = e * 11);
  else if (t === "holy" || t === "blast" || t === "disintegration") {
    if (r) {
      r.rotation.z = e * 10;
      const l = 0.95 + Math.sin(e * 18) * 0.15;
      r.scale.setScalar(l);
    }
    o && o.scale.setScalar(a * (0.95 + Math.sin(e * 16) * 0.1));
  } else {
    let l = 0;
    for (const c of i.children) {
      if (c.name !== "mote") continue;
      const d = e * 14 + c.userData.phase;
      c.position.set(Math.cos(d) * 0.17, Math.sin(d) * 0.17, Math.sin(d * 0.5 + l) * 0.05), l++;
    }
    o && o.scale.setScalar(a * (0.92 + Math.sin(e * 15) * 0.08));
  }
}
function Dr(i, t) {
  switch (i) {
    case "fire":
      return { color: Math.random() < 0.5 ? 16757575 : t, size: 0.12, life: 0.34, rise: 0.75, gravity: -1.6, shape: "soft", spread: 0.38, every: 0.016 };
    case "frost":
      return { color: 14677247, size: 0.065, life: 0.42, rise: 0.05, gravity: 2.5, shape: "shard", spread: 0.25, every: 0.022 };
    case "lightning":
      return { color: 15791871, size: 0.055, life: 0.15, rise: 0, gravity: 0, shape: "spark", spread: 0.9, every: 0.012 };
    case "shadow":
    case "corruption":
      return { color: 4857182, size: 0.14, life: 0.5, rise: 0.2, gravity: -0.4, shape: "soft", spread: 0.22, every: 0.02 };
    case "poison":
      return { color: 8702998, size: 0.13, life: 0.55, rise: 0.28, gravity: -0.35, shape: "soft", spread: 0.28, every: 0.02 };
    case "holy":
      return { color: 16707722, size: 0.075, life: 0.38, rise: 0.35, gravity: -0.3, shape: "spark", spread: 0.25, every: 0.018 };
    case "blast":
    case "disintegration":
      return { color: t, size: 0.085, life: 0.28, rise: 0.1, gravity: 0, shape: "spark", spread: 0.45, every: 0.016 };
    case "arcane":
    case "magic":
      return { color: t, size: 0.075, life: 0.36, rise: 0.15, gravity: 0, shape: "soft", spread: 0.3, every: 0.018 };
    default:
      return { color: t, size: 0.09, life: 0.24, rise: 0.3, gravity: 7.5, shape: "soft", spread: 0.4, every: 0.028 };
  }
}
const vo = {
  blazing: 16347926,
  chilling: 6809849,
  shocking: 16707722,
  venomous: 8702998,
  vampiric: 14753096,
  lucky: 16638023,
  grim: 11032055,
  corrupting: 11032055,
  elastic: 3718648
};
function Po(i, t = !1, e = !1) {
  return i && vo[i] !== void 0 ? vo[i] : t ? 15909997 : e ? 11041132 : 13814717;
}
function ko(i, t = 0.72, e = 0.075, s = 0.55) {
  const a = new Float32Array(42), n = new Float32Array(42), r = [], l = new h.Color(i);
  for (let u = 0; u <= 6; u++) {
    const p = u / 6, g = -p * t, M = e * 0.5 * (1 - p * 0.85), m = Math.pow(1 - p, 1.4), x = u * 2;
    if (a[x * 3] = -M, a[x * 3 + 1] = 0, a[x * 3 + 2] = g, a[(x + 1) * 3] = M, a[(x + 1) * 3 + 1] = 0, a[(x + 1) * 3 + 2] = g, n[x * 3] = l.r * m, n[x * 3 + 1] = l.g * m, n[x * 3 + 2] = l.b * m, n[(x + 1) * 3] = l.r * m, n[(x + 1) * 3 + 1] = l.g * m, n[(x + 1) * 3 + 2] = l.b * m, u < 6) {
      const v = x, y = x + 1, T = x + 2, L = x + 3;
      r.push(v, T, y, y, T, L);
    }
  }
  const c = new h.BufferGeometry();
  c.setAttribute("position", new h.BufferAttribute(a, 3)), c.setAttribute("color", new h.BufferAttribute(n, 3)), c.setIndex(r);
  const d = new h.MeshBasicMaterial({
    vertexColors: !0,
    transparent: !0,
    opacity: s,
    depthWrite: !1,
    side: h.DoubleSide,
    blending: h.AdditiveBlending
  });
  return new h.Mesh(c, d);
}
class Gr {
  constructor(t, e = 3) {
    b(this, "lights", []);
    b(this, "active", 0);
    this.parent = t, this.maxLights = e, this.setMaxLights(e);
  }
  setMaxLights(t) {
    for (this.maxLights = Math.max(0, t); this.lights.length > this.maxLights; ) {
      const e = this.lights.pop();
      this.parent.remove(e.light), e.light.dispose();
    }
    for (; this.lights.length < this.maxLights; ) {
      const e = new h.PointLight(16777215, 0, 3, 2);
      e.position.set(0, -20, 0), this.parent.add(e), this.lights.push({ light: e, age: 1, life: 1, peak: 0 });
    }
  }
  spawn(t, e, s, o, a, n, r) {
    if (this.maxLights <= 0 || r <= 0) return null;
    this.lights.length < this.maxLights && this.setMaxLights(this.maxLights);
    let l = this.lights.find((c) => c.age >= c.life);
    return l || (l = this.lights.reduce((c, d) => c.age / c.life > d.age / d.life ? c : d)), l.light.color.setHex(o), l.light.distance = n, l.light.position.set(t, e, s), l.light.intensity = a, l.age = 0, l.life = r, l.peak = a, this.active = Math.min(this.maxLights, this.active + 1), l.light;
  }
  step(t) {
    for (const e of this.lights) {
      if (e.age >= e.life) {
        e.light.intensity = 0;
        continue;
      }
      e.age += t;
      const s = Math.min(1, e.age / e.life);
      e.light.intensity = e.peak * Math.pow(1 - s, 1.6);
    }
  }
  /**
   * Put every light out. Also puts back any light the caller swept out of the parent group with the old floor's
   * effects: a missing light changes NUM_POINT_LIGHTS, which recompiles every lit material on the next frame.
   */
  clear() {
    for (const t of this.lights)
      t.age = t.life, t.light.intensity = 0, t.light.parent !== this.parent && this.parent.add(t.light);
  }
  dispose() {
    for (const t of this.lights)
      this.parent.remove(t.light), t.light.dispose();
    this.lights.length = 0;
  }
}
class Fr {
  constructor() {
    b(this, "free", /* @__PURE__ */ new Map());
  }
  key(t, e) {
    return `${e ?? "default"}:${t}`;
  }
  acquire(t, e, s) {
    const o = this.key(t, e), n = this.free.get(o)?.pop();
    if (n)
      return n.visible = !0, n.scale.setScalar(
        e === "fire" ? 0.88 : e === "shadow" || e === "corruption" ? 1.05 : e === "poison" ? 0.85 : e === "blast" || e === "disintegration" ? 0.92 : e === "arcane" || e === "magic" ? 0.8 : 1
      ), n.rotation.set(0, 0, 0), n;
    const r = Cr(t, e);
    return Ar(r, t, e, s), r.userData.poolKey = o, r;
  }
  release(t) {
    t.visible = !1;
    const e = t.userData.poolKey;
    if (!e) return;
    let s = this.free.get(e);
    s || (s = [], this.free.set(e, s)), s.length < 12 && s.push(t);
  }
  clear() {
    this.free.clear();
  }
}
class Br {
  constructor() {
    b(this, "now", 0);
    // A stalled renderer or a burst of turns must not build an unbounded backlog.
    b(this, "capacity", 128);
    b(this, "entries", []);
  }
  enqueue(t, e, s) {
    if (!Number.isFinite(t) || t <= 1e-3) {
      s();
      return;
    }
    for (; this.entries.length >= this.capacity; ) this.entries.shift().fn();
    this.entries.push({ due: this.now + t, actorId: e, fn: s }), this.entries.sort((o, a) => o.due - a.due);
  }
  remaining(t) {
    let e = 0;
    for (const s of this.entries) s.actorId === t && (e = Math.max(e, s.due - this.now));
    return e;
  }
  advance(t) {
    Number.isFinite(t) && (this.now += Math.max(0, t)), this.flush(!1);
  }
  flush(t) {
    for (; this.entries.length && (t || this.entries[0].due <= this.now); ) this.entries.shift().fn();
  }
  clear() {
    this.entries.length = 0;
  }
  cancelActor(t) {
    this.entries = this.entries.filter((e) => e.actorId !== t);
  }
  /** Immediately resolve all queued cues for a specific actor (e.g. before floor transition or death). */
  flushActor(t) {
    const e = [], s = [];
    for (const o of this.entries)
      o.actorId === t ? s.push(o) : e.push(o);
    this.entries = e;
    for (const o of s) o.fn();
  }
  hasPending() {
    return this.entries.length > 0;
  }
  get length() {
    return this.entries.length;
  }
}
function Lr(i, t, e) {
  for (const s of i.children) {
    const o = s.userData.sway;
    if (typeof o != "number" || !Number.isFinite(o)) continue;
    const a = typeof s.userData.swayBase == "number" ? s.userData.swayBase : 0;
    s.rotation.z = a + (e ? 0 : Math.sin(t * 2.4 + o) * 0.12);
  }
}
function Er(i, t, e) {
  const s = new h.Group(), o = (i * 73856093 ^ t * 19349663) >>> 0, a = new h.Mesh(e.moss, e.grasses[2]);
  a.scale.set(1.45, 0.38, 1.35), a.position.set(i + (o % 7 - 3) * 0.02, 0.03, t + ((o >> 3) % 7 - 3) * 0.02), s.add(a);
  const n = [];
  for (let l = 0; l < 7; l++) {
    const c = o + l * 2654435761 >>> 0, d = l / 7 * Math.PI * 2 + c % 100 / 100 * 0.55, u = 0.06 + (c >> 4) % 10 * 0.026, p = 0.65 + (c >> 8) % 10 * 0.085, g = new h.Object3D();
    g.scale.set(0.85 + (c >> 12) % 4 * 0.15, p, 1), g.position.set(i + Math.cos(d) * u, 0.2 * p, t + Math.sin(d) * u), g.rotation.set(Math.sin(d) * 0.32, d, -Math.cos(d) * 0.32), n.push({ pose: g, phase: l * 1.15 + i * 0.7 + t * 0.9, material: (l + (c & 3)) % e.grasses.length });
  }
  const r = [];
  for (let l = 0; l < e.grasses.length; l++) {
    const c = n.filter((u) => u.material === l);
    if (!c.length) continue;
    const d = new h.InstancedMesh(e.blade, e.grasses[l], c.length);
    d.instanceMatrix.setUsage(h.DynamicDrawUsage), c.forEach(({ pose: u, phase: p }, g) => {
      u.updateMatrix(), d.setMatrixAt(g, u.matrix), r.push({ mesh: d, index: g, pose: u, phase: p, baseZ: u.rotation.z, height: u.scale.y });
    }), d.instanceMatrix.needsUpdate = !0, d.computeBoundingSphere(), d.boundingSphere && (d.boundingSphere.radius += 0.1), s.add(d);
  }
  if (o % 3 === 0) {
    const l = i + ((o >> 5) % 5 - 2) * 0.07, c = t + ((o >> 9) % 5 - 2) * 0.07, d = new h.Mesh(e.mushroomStem, e.mushroomStemMaterial), u = new h.Mesh(e.mushroomCap, e.mushroomCapMaterial);
    d.position.set(l, 0.045, c), u.position.set(l, 0.085, c), s.add(d, u);
  }
  return s.userData.swayGroup = !0, s.userData.grassTile = { x: i, y: t }, s.userData.instancedGrassBlades = r, s;
}
const Or = 0.62;
function Wr(i, t, e, s) {
  const o = Math.sin(s), a = Math.cos(s);
  return e.some((n) => {
    const r = i - n.x, l = t - n.y, c = r * o + l * a, d = r * a - l * o;
    return c > -0.6 && c < 1.5 && Math.abs(d) < 0.8;
  });
}
function Vr(i, t, e, s) {
  const o = i.userData.parted ?? 0, a = t ? 1 : 0;
  i.userData.parted = s || Math.abs(a - o) < 0.01 ? a : o + (a - o) * Math.min(1, e * 7);
}
function $r(i, t, e) {
  const s = i.userData.instancedGrassBlades;
  if (!s) return !1;
  const o = 1 - Or * (i.userData.parted ?? 0);
  for (const a of s)
    a.pose.scale.y = a.height * o, a.pose.position.y = 0.2 * a.height * o, a.pose.rotation.z = a.baseZ + (e ? 0 : Math.sin(t * 2.4 + a.phase) * 0.12), a.pose.updateMatrix(), a.mesh.setMatrixAt(a.index, a.pose.matrix), a.mesh.instanceMatrix.needsUpdate = !0;
  return !0;
}
function Te(i) {
  return (t) => {
    const e = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return e - Math.floor(e);
  };
}
function bt(i, t, e, s = Math.min(i, t, e) * 0.2, o = 1, a = 0) {
  const n = [i / 2, t / 2, e / 2], r = [], l = [], c = [], d = new h.Vector3(), u = new h.Vector3(), p = new h.Vector3(), g = new h.Vector3(), M = (v) => {
    const y = v.map(([w, _, I]) => new h.Vector3(w * (1 + (o - 1) * (0.5 - _ / t)), _, I));
    g.set(0, 0, 0);
    for (const w of y) g.add(w);
    p.crossVectors(d.subVectors(y[1], y[0]), u.subVectors(y[2], y[0])).normalize(), p.dot(g) < 0 && (y.reverse(), p.negate());
    const T = Math.abs(p.x), L = Math.abs(p.y), W = Math.abs(p.z);
    for (let w = 1; w < y.length - 1; w++)
      for (const _ of [y[0], y[w], y[w + 1]])
        r.push(_.x, _.y, _.z), l.push(p.x, p.y, p.z), L > T && L > W ? c.push(_.x + a * 0.37, _.z + a * 0.61) : T > W ? c.push(_.z + a * 0.37, _.y + a * 0.61) : c.push(_.x + a * 0.37, _.y + a * 0.61);
  }, m = (v, y, T, L) => {
    const W = [0, 0, 0];
    return W[v] = y * n[v], W[(v + 1) % 3] = T * (n[(v + 1) % 3] - s), W[(v + 2) % 3] = L * (n[(v + 2) % 3] - s), W;
  };
  for (let v = 0; v < 3; v++)
    for (const y of [-1, 1]) {
      M([m(v, y, -1, -1), m(v, y, 1, -1), m(v, y, 1, 1), m(v, y, -1, 1)]);
      for (const T of [-1, 1]) M([m(v, y, T, -1), m(v, y, T, 1), m((v + 1) % 3, T, 1, y), m((v + 1) % 3, T, -1, y)]);
    }
  for (const v of [-1, 1]) for (const y of [-1, 1]) for (const T of [-1, 1]) M([m(0, v, y, T), m(1, y, T, v), m(2, T, v, y)]);
  const x = new h.BufferGeometry();
  return x.setAttribute("position", new h.Float32BufferAttribute(r, 3)), x.setAttribute("normal", new h.Float32BufferAttribute(l, 3)), x.setAttribute("uv", new h.Float32BufferAttribute(c, 2)), x;
}
class Ie {
  constructor() {
    b(this, "parts", []);
  }
  add(t, e, s = [0, 0, 0]) {
    const o = t.index ? t.toNonIndexed() : t;
    return o !== t && t.dispose(), o.applyMatrix4(new h.Matrix4().makeRotationFromEuler(new h.Euler(...s)).setPosition(...e)), this.parts.push(o), this;
  }
  /** Tint everything added since the last call (for materials with vertex colours). */
  tint(t, e) {
    const s = new h.Color(e);
    for (const o of this.parts.slice(t)) {
      const a = o.attributes.position.count, n = new Float32Array(a * 3);
      for (let r = 0; r < a; r++) s.toArray(n, r * 3);
      o.setAttribute("color", new h.BufferAttribute(n, 3));
    }
    return this;
  }
  /** Add parts in one colour (for materials with vertex colours). */
  paint(t, e) {
    const s = this.parts.length;
    return e(this), this.tint(s, t);
  }
  get count() {
    return this.parts.length;
  }
  done() {
    const t = n0(this.parts, !1);
    t.userData.shared = !0, t.userData.parts = this.parts.length;
    for (const e of this.parts) e.dispose();
    return t;
  }
}
const Io = /* @__PURE__ */ new Map();
function Yt(i, t) {
  let e = Io.get(i);
  if (!e) {
    const s = new Ie();
    t(s), Io.set(i, e = s.done());
  }
  return e;
}
const Va = (i, t, e, s) => {
  const o = Nt(i, t, 16777215, { roughness: e, metalness: s });
  return o.vertexColors = !0, o;
}, fs = () => Va("floor_iron", "metal", 0.72, 0.4), Nr = () => Va("floor_stone", "stone", 0.94, 0.02), Ur = () => dt("floor_plain", () => new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.92 })), pi = Ur, Hr = () => dt("floor_fungus", () => new h.MeshStandardMaterial({ vertexColors: !0, emissive: 1740672, emissiveIntensity: 0.4, roughness: 0.65 })), kt = (i, t, e) => new h.BoxGeometry(i, t, e), To = () => Yt("grate", (i) => {
  i.paint(460810, (t) => t.add(kt(0.46, 0.012, 0.46), [0, 1e-3, 0])), i.paint(5914672, (t) => {
    for (const e of [-1, 1])
      t.add(bt(0.56, 0.034, 0.066, 8e-3), [0, 0.01, e * 0.247]), t.add(bt(0.066, 0.034, 0.43, 8e-3), [e * 0.247, 0.01, 0]);
  }), i.paint(4930096, (t) => {
    for (let e = -2; e <= 2; e++) t.add(kt(0.03, 0.02, 0.45), [e * 0.083, 0.011, 0], [0, e === 1 ? 0.13 : 0, 0]);
    t.add(kt(0.45, 0.014, 0.03), [0, 0.014, 0.05]);
  }), i.paint(8018498, (t) => {
    for (const e of [-1, 1]) for (const s of [-1, 1]) t.add(new h.CylinderGeometry(0.016, 0.02, 0.014, 6), [e * 0.247, 0.032, s * 0.247]);
  });
}), jr = () => Yt("pipe", (i) => {
  const t = [Math.PI / 2, 0, 0];
  i.paint(7029810, (e) => e.add(new h.CylinderGeometry(0.08, 0.08, 0.24, 10, 1, !0), [0, 0, 0.02], t)), i.paint(8213824, (e) => {
    e.add(new h.CylinderGeometry(0.125, 0.125, 0.035, 10), [0, 0, -0.035], t), e.add(new h.TorusGeometry(0.082, 0.017, 5, 10), [0, 0, 0.14]);
  }), i.paint(4863275, (e) => {
    for (let s = 0; s < 4; s++) e.add(kt(0.026, 0.026, 0.03), [Math.cos(s * 1.571 + 0.785) * 0.104, Math.sin(s * 1.571 + 0.785) * 0.104, -0.01]);
  }), i.paint(460810, (e) => e.add(new h.CircleGeometry(0.078, 10), [0, 0, 0.125])), i.paint(5582879, (e) => e.add(kt(0.05, 0.16, 0.012), [0.012, -0.17, -0.05]));
}), Xr = () => Yt("moss", (i) => {
  const t = Te(4);
  for (let e = 0; e < 5; e++) {
    const s = e * 1.35, o = e ? 0.09 : 0;
    i.paint(e % 2 ? 5012037 : 3892036, (a) => a.add(new h.IcosahedronGeometry(e ? 0.05 + t(e) * 0.025 : 0.1, 0).scale(1, 0.55, 1), [Math.cos(s) * o, 0, Math.sin(s) * o], [0, t(e + 7) * 3, 0]));
  }
}), Co = (i) => Yt(`mushroom${i}`, (t) => {
  [[0, 0, 1], [0.085, 0.035, 0.72], [-0.05, 0.07, 0.55]].forEach(([s, o, a], n) => {
    const r = (n - 1) * 0.14;
    t.paint(i ? 10471869 : 13616040, (l) => l.add(new h.CylinderGeometry(0.014 * a, 0.022 * a, 0.09 * a, 5), [s, 0.045 * a, o], [0, 0, r])), t.paint(i ? 6220500 : 10111794, (l) => l.add(new h.SphereGeometry(0.062 * a, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.8, 1), [s - r * 0.06, 0.082 * a, o], [0, n, r])), t.paint(i ? 3116932 : 12167564, (l) => l.add(new h.CircleGeometry(0.06 * a, 8), [s - r * 0.06, 0.083 * a, o], [Math.PI / 2, 0, 0]));
  });
}), Yr = () => Yt("bones", (i) => {
  i.paint(14275524, (t) => {
    for (const [e, s, o, a] of [[-0.08, 0.06, 0.6, 0.024], [0.09, -0.04, -0.7, 0.03], [0.03, 0.12, 1.4, 0.046]]) {
      t.add(new h.CylinderGeometry(0.017, 0.017, 0.27, 6), [e, a, s], [0, o, Math.PI / 2]);
      for (const n of [-1, 1]) t.add(new h.IcosahedronGeometry(0.031, 0), [e + n * Math.cos(o) * 0.14, a + 4e-3, s - n * Math.sin(o) * 0.14]);
    }
    for (let e = 0; e < 3; e++) t.add(new h.TorusGeometry(0.07, 0.01, 4, 6, Math.PI * 0.8), [0.15 + e * 0.045, 0, 0.09 - e * 0.02], [0, 1.2, 0]);
  }), i.paint(15196884, (t) => {
    t.add(new h.IcosahedronGeometry(0.082, 1).scale(0.92, 0.95, 1.1), [-0.1, 0.085, -0.1], [0, 0.5, 0]), t.add(bt(0.075, 0.05, 0.06, 0.012), [-0.068, 0.035, -0.037], [0, 0.5, 0]);
  }), i.paint(1709844, (t) => {
    for (const e of [-1, 1]) t.add(new h.OctahedronGeometry(0.021, 0), [-0.062 + e * 0.03, 0.09, -0.024 - e * 0.016]);
  });
}), ve = (i) => new h.Color(i, i, i).getHex(h.LinearSRGBColorSpace), $a = new h.Color(0.42, 0.55, 0.85).getHex(h.LinearSRGBColorSpace), Kr = () => Yt("cask", (i) => {
  const t = Te(17), e = 12, s = [[0.142, 0], [0.166, 0.11], [0.175, 0.22], [0.166, 0.33], [0.142, 0.44]];
  for (let o = 0; o < e; o++)
    i.paint(ve(0.74 + t(o) * 0.26), (a) => {
      a.add(new h.LatheGeometry(s.map(([n, r]) => new h.Vector2(n, r)), 1, o / e * Math.PI * 2, Math.PI * 2 / e), [0, 0, 0]);
    });
  i.paint($a, (o) => {
    for (const [a, n, r] of [[0.035, 0.152, 0.157], [0.125, 0.171, 0.174], [0.315, 0.174, 0.171], [0.405, 0.157, 0.152]]) o.add(new h.CylinderGeometry(r, n, 0.034, e, 1, !0), [0, a, 0]);
  }), i.paint(ve(0.42), (o) => o.add(new h.CircleGeometry(0.14, e), [0, 0.422, 0], [-Math.PI / 2, 0, 0])), i.paint(ve(0.85), (o) => {
    for (let a = -1; a < 2; a++) o.add(kt(0.072, 8e-3, a ? 0.21 : 0.265), [a * 0.077, 0.424, 0]);
    o.add(new h.CylinderGeometry(0.02, 0.024, 0.02, 6), [0, 0.22, 0.177], [Math.PI / 2, 0, 0]);
  });
}), qr = () => Yt("storecrate", (i) => {
  const t = Te(29);
  i.paint(ve(0.14), (e) => e.add(kt(0.88, 0.9, 0.88), [0, 0.48, 0]));
  for (let e = 0; e < 4; e++) {
    const s = e * Math.PI / 2, o = Math.sin(s), a = Math.cos(s), n = (r, l, c, d, u = 0) => {
      u && r.rotateZ(u), i.add(r, [a * l + o * d, c, -o * l + a * d], [0, s, 0]);
    };
    for (let r = 0; r < 4; r++) i.paint(ve(0.72 + t(e * 4 + r) * 0.28), () => n(kt(0.84, 0.17, 0.05), 0, 0.2 + r * 0.2, 0.445));
    i.paint(ve(0.56), () => {
      for (const r of [0.075, 0.925]) n(kt(0.84, 0.13, 0.05), 0, r, 0.468);
      n(kt(0.98, 0.1, 0.035), 0, 0.5, 0.472, (e % 2 ? 1 : -1) * 0.72), n(kt(0.13, 1, 0.13), 0.432, 0.5, 0.432);
    }), i.paint($a, () => {
      for (const r of [0.09, 0.91]) n(kt(0.17, 0.1, 0.17), 0.425, r, 0.425);
    });
  }
  for (let e = 0; e < 5; e++) i.paint(ve(0.74 + t(e + 40) * 0.26), (s) => s.add(kt(0.178, 0.05, 0.98), [(e - 2) * 0.19, 1 + t(e + 50) * 0.012, 0]));
  i.paint(ve(0.56), (e) => {
    for (const s of [-0.3, 0.3]) e.add(kt(0.96, 0.035, 0.11), [0, 1.035, s]);
  });
}), Na = 0.95, Zr = (i) => Yt(`chasm${i}`, (t) => {
  const e = Te(i * 31 + 8), s = [5130821, 3486255, 2039325, 855568], o = Na / s.length;
  s.forEach((n, r) => t.paint(n, (l) => l.add(kt(1, o, 0.04), [0, -0.012 - o * (r + 0.5), -0.5])));
  let a = -0.5;
  for (let n = 0; n < 4; n++) {
    const r = n === 3 ? 0.5 - a : 0.2 + e(n) * 0.09, l = 0.06 + e(n + 5) * 0.09, c = 0.1 + e(n + 9) * 0.05;
    t.paint(n % 2 ? 8354417 : 7170401, (d) => d.add(bt(r - 0.012, c, l + 0.04, 0.016, 1, n), [a + r / 2, -0.012 - c / 2, -0.52 + (l + 0.04) / 2], [e(n + 13) * 0.09, (e(n + 17) - 0.5) * 0.12, 0])), a += r;
  }
  for (let n = 0; n < 5; n++) {
    const r = -0.24 - n * 0.12;
    t.paint(s[Math.min(3, 1 + (n >> 1))], (l) => l.add(bt(0.2 + e(n + 20) * 0.16, 0.09, 0.07 + e(n + 25) * 0.05, 0.014), [(e(n + 30) - 0.5) * 0.66, r, -0.465]));
  }
}), _o = 3;
function Qr(i, t) {
  const e = [];
  for (const { x: s, y: o } of i) for (const [a, n] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) t(s + a, o + n) === !1 && e.push({ x: s, y: o, dx: a, dy: n });
  return e;
}
function Jr(i) {
  const t = new h.Group(), e = Array.from({ length: _o }, () => []);
  for (const o of i) e[(o.x * 7 + o.y * 13 + o.dx * 3 + o.dy * 5 + 80) % _o].push(o);
  const s = new h.Matrix4();
  return e.forEach((o, a) => {
    if (!o.length) return;
    const n = new h.InstancedMesh(Zr(a), Nr(), o.length);
    o.forEach((r, l) => n.setMatrixAt(l, s.makeRotationY(Math.atan2(-r.dx, -r.dy)).setPosition(r.x, 0, r.y))), n.instanceMatrix.needsUpdate = !0, n.computeBoundingSphere(), t.add(n);
  }), t;
}
const tl = (i) => Yt(`crack${i}`, (t) => {
  const e = Te(i * 11 + 2), s = (a, n, r) => {
    const l = [];
    for (let d = 0; d < a.length - 1; d++) {
      const [u, p] = a[d], [g, M] = a[d + 1], m = Math.hypot(g - u, M - p), x = -(M - p) / m, v = (g - u) / m, y = n + (r - n) * d / (a.length - 1), T = n + (r - n) * (d + 1) / (a.length - 1);
      l.push(u - x * y, p - v * y, 0, g - x * T, M - v * T, 0, g + x * T, M + v * T, 0), l.push(u - x * y, p - v * y, 0, g + x * T, M + v * T, 0, u + x * y, p + v * y, 0);
    }
    const c = new h.BufferGeometry();
    c.setAttribute("position", new h.Float32BufferAttribute(l, 3)), c.computeVertexNormals(), t.add(c, [0, 0, 0]);
  }, o = [];
  for (let a = 0; a <= 7; a++) o.push([(a % 2 ? 1 : -1) * (0.02 + e(a) * 0.045) + (a - 3.5) * 0.018, -0.38 + a * 0.108]);
  s(o, 0.017, 6e-3), s([o[2], [o[2][0] - 0.1, o[2][1] + 0.07], [o[2][0] - 0.13, o[2][1] + 0.17]], 0.01, 3e-3), s([o[4], [o[4][0] + 0.09, o[4][1] + 0.05], [o[4][0] + 0.15, o[4][1] + 0.03]], 9e-3, 3e-3);
}), el = () => Yt("spikes", (i) => {
  const t = Te(6);
  for (let e = 0; e < 8; e++) {
    const s = e / 8 * Math.PI * 2, o = 0.26 + t(e) * 0.12, a = Math.cos(s) * 0.46, n = Math.sin(s) * 0.46;
    i.paint(4866118, (r) => r.add(new h.ConeGeometry(0.036, o, 4), [a, o / 2, n], [Math.sin(s) * 0.22, s, -Math.cos(s) * 0.22])), i.paint(3024939, (r) => r.add(bt(0.1, 0.05, 0.1, 0.014), [a, 0.022, n], [0, s, 0]));
  }
}), zo = {
  poison_dart: [8843180, 1483594],
  fire: [16347926, 15357964],
  alarm: [16096779, 14251782],
  chilling: [3718648, 165063],
  toxic_vent: [4906624, 1483594],
  gripping: [15680580, 12131356]
};
function sl(i, t) {
  const e = [Math.PI / 2, 0, 0], s = (o, a) => i.add(new h.TorusGeometry(o, a, 4, 16), [0, 0.048, 0], e);
  if (t === "poison_dart")
    for (const [o, a] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]]) i.add(new h.ConeGeometry(0.021, 0.06, 5), [o, 0.17, a]);
  else if (t === "fire") {
    s(0.25, 0.017);
    for (let o = 0; o < 3; o++) {
      const a = o * Math.PI * 2 / 3;
      i.add(new h.OctahedronGeometry(0.05, 0).scale(0.8, 0.45, 2), [Math.sin(a) * 0.13, 0.05, Math.cos(a) * 0.13], [0, a, 0]);
    }
  } else if (t === "chilling") {
    s(0.25, 0.013);
    for (let o = 0; o < 3; o++) i.add(kt(0.03, 0.016, 0.4), [0, 0.05, 0], [0, o * Math.PI / 3, 0]);
    for (let o = 0; o < 6; o++) i.add(new h.OctahedronGeometry(0.03, 0).scale(1, 1.9, 1), [Math.sin(o * Math.PI / 3) * 0.19, 0.07, Math.cos(o * Math.PI / 3) * 0.19]);
  } else if (t === "toxic_vent")
    for (let o = -2; o <= 2; o++) i.add(kt(0.04, 8e-3, 0.36 - Math.abs(o) * 0.06), [o * 0.085, 0.04, 0]);
  else t === "alarm" ? (s(0.25, 0.014), i.add(new h.IcosahedronGeometry(0.036, 0), [0, 0.19, 0])) : i.add(new h.CylinderGeometry(0.055, 0.06, 0.02, 8), [0, 0.056, 0]);
}
function il(i, t) {
  i.paint(4869458, (s) => {
    for (const o of [-1, 1])
      s.add(bt(0.68, 0.046, 0.085, 0.01), [0, 0.018, o * 0.2975]), s.add(bt(0.085, 0.046, 0.51, 0.01), [o * 0.2975, 0.018, 0]);
  });
  const e = t === "fire" ? 2761248 : t === "chilling" ? 3885653 : t === "toxic_vent" ? 1318938 : 3948614;
  i.paint(e, (s) => s.add(kt(0.52, 0.03, 0.52), [0, 0.016, 0])), i.paint(7041664, (s) => {
    if (t === "poison_dart")
      for (const [o, a] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]])
        s.add(new h.CylinderGeometry(0.012, 0.02, 0.12, 5), [o, 0.085, a]), s.add(new h.CylinderGeometry(0.05, 0.056, 0.016, 8), [o, 0.036, a]);
    else if (t === "toxic_vent") {
      for (const o of [-1, 1]) s.add(kt(0.48, 0.026, 0.035), [0, 0.046, o * 0.12]);
      for (let o = -2; o <= 3; o++) s.add(bt(0.036, 0.034, 0.48, 6e-3), [o * 0.085 - 0.0425, 0.046, 0]);
    } else if (t === "gripping") {
      s.add(kt(0.5, 0.022, 0.05), [0, 0.04, 0]);
      for (const o of [-1, 1]) {
        s.add(new h.TorusGeometry(0.21, 0.018, 4, 9, Math.PI), [0, 0.05, o * 0.012], [o * 1.25, 0, 0]);
        for (let a = 1; a < 7; a++) {
          const n = a / 7 * Math.PI;
          s.add(new h.ConeGeometry(0.021, 0.085, 4), [Math.cos(n) * 0.205, 0.095 + Math.sin(n) * 0.065, o * Math.sin(n) * 0.2], [o * -0.35, 0, 0]);
        }
        s.add(new h.CylinderGeometry(0.034, 0.034, 0.05, 6), [o * 0.225, 0.05, 0]);
      }
    } else t === "fire" && s.add(new h.CylinderGeometry(0.06, 0.085, 0.04, 8), [0, 0.045, 0]);
  }), t === "alarm" && i.paint(11828024, (s) => {
    s.add(new h.CylinderGeometry(0.035, 0.06, 0.06, 10), [0, 0.14, 0]), s.add(new h.CylinderGeometry(0.06, 0.105, 0.075, 10), [0, 0.075, 0]);
    for (const o of [-1, 1]) s.add(kt(0.44, 0.012, 0.022), [0, 0.038, 0], [0, o * 0.785, 0]);
  }), i.paint(10122304, (s) => {
    for (const o of [-1, 1]) for (const a of [-1, 1]) s.add(bt(0.05, 0.03, 0.05, 0.01), [o * 0.2975, 0.045, a * 0.2975]);
  });
}
function Ao(i) {
  const t = i && i in zo ? i : "poison_dart", [e, s] = zo[t], o = new h.Group();
  return o.add(
    new h.Mesh(Yt(`trap_${t}`, (a) => il(a, t)), fs()),
    new h.Mesh(Yt(`trapglow_${t}`, (a) => sl(a, t)), dt(`trap_glow_${t}`, () => new h.MeshStandardMaterial({ color: e, emissive: s, emissiveIntensity: 0.72, roughness: 0.35 })))
  ), o;
}
function ol(i, t, e) {
  const s = new h.InstancedMesh(t, e, i.length), o = new h.Matrix4();
  return i.forEach(({ x: a, y: n }, r) => {
    s.setMatrixAt(r, o.makeTranslation(a, -Na, n));
  }), s.instanceMatrix.needsUpdate = !0, s.computeBoundingSphere(), s;
}
const ei = 0.45, Ms = 1.5, Vi = 1.7, _i = 0.5;
function al(i) {
  const t = Math.max(1, i), e = t >= 3;
  return { remaining: t, peak: Math.max(3, t), level: e ? 0 : Ua(t, 3), age: e ? 0 : ei, outAge: -1 };
}
function Ua(i, t) {
  if (i <= 0) return 0;
  const e = Math.max(3, t), s = Math.min(1, Math.max(0, (i - 1) / Math.max(1, e - 1)));
  return _i + (1 - _i) * s;
}
function nl(i, t) {
  t > 0 && i.outAge >= 0 && (i.outAge = -1, i.age = Math.min(i.age, ei * 0.5)), i.remaining = Math.max(0, t), t > i.peak && (i.peak = t);
}
function rl(i) {
  i.outAge < 0 && (i.outAge = 0, i.remaining = 0);
}
function ll(i) {
  return i.outAge >= 0 ? i.outAge < Ms ? "embers" : i.outAge < Ms + Vi ? "smoke" : "out" : i.age < ei ? "ignition" : i.remaining / Math.max(3, i.peak) >= 0.6 ? "burning" : "diminishing";
}
const _s = (i) => {
  const t = Math.min(1, Math.max(0, i));
  return t * t * (3 - 2 * t);
};
function hl(i, t) {
  i.age += t, i.outAge >= 0 && (i.outAge += t);
  const e = i.outAge >= 0 ? 0 : Ua(i.remaining, i.peak), s = 1 - Math.exp(-t * (e > i.level ? 9 : 4.5));
  i.level += (e - i.level) * s;
  const o = ll(i), a = i.level;
  switch (o) {
    case "ignition": {
      const n = i.age / ei, r = Math.sin(Math.PI * Math.min(1, n)) * 0.35, l = _s(n * 1.6);
      return { stage: o, flame: Math.max(a, l) * (1 + r), glowScale: 0.6 + 0.7 * l + r, glowOpacity: Math.min(1, 0.4 + l * 0.8), ember: l, scorch: l, sparkRate: 14 * (1 - n) + 2, smokeRate: 0.5 };
    }
    case "burning":
    case "diminishing":
      return { stage: o, flame: a, glowScale: 0.55 + 0.55 * a, glowOpacity: 0.35 + 0.65 * a, ember: 0.7 + 0.3 * a, scorch: 1, sparkRate: 2.5 * a * a, smokeRate: 1.2 + 1.2 * (1 - a) };
    case "embers": {
      const n = i.outAge / Ms, r = Math.max(0, 1 - n * 4) * Math.min(a + 0.15, _i) * 0.6;
      return { stage: o, flame: r, glowScale: 0.55 - 0.15 * n, glowOpacity: 0.32 * (1 - _s(n)), ember: 0.75 * (1 - _s(n)) + 0.08, scorch: 1, sparkRate: 0.9 * (1 - n), smokeRate: 2.2 };
    }
    case "smoke": {
      const n = (i.outAge - Ms) / Vi;
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0.08 * (1 - n), scorch: 1 - 0.45 * _s(n), sparkRate: 0, smokeRate: 1.4 * (1 - n) };
    }
    default:
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0, scorch: 0.55, sparkRate: 0, smokeRate: 0 };
  }
}
const cl = Ms + Vi, as = ["low", "medium", "high"], dl = {
  windowSec: 3,
  downFps: 40,
  upFps: 56,
  downWindows: 2,
  upWindows: 6,
  cooldownSec: 15,
  retryAfterSec: 180
};
class gs {
  constructor(t, e = dl) {
    b(this, "level");
    b(this, "ceiling");
    b(this, "frames", 0);
    b(this, "time", 0);
    b(this, "slow", 0);
    b(this, "fast", 0);
    b(this, "lastChangeAt", -1 / 0);
    /** Seconds at which each level was last dropped from. */
    b(this, "droppedAt", as.map(() => -1 / 0));
    b(this, "lastFps", 0);
    b(this, "windows", 0);
    this.cfg = e, this.level = gs.indexOf(t), this.ceiling = as.length - 1;
  }
  static indexOf(t) {
    return t === "ultra" ? as.length - 1 : Math.max(0, as.indexOf(t));
  }
  get quality() {
    return as[this.level];
  }
  /** Never climb above this (after a GPU context loss, for example). Lowers the current level if needed. */
  capAt(t) {
    this.ceiling = gs.indexOf(t), this.level > this.ceiling && (this.level = this.ceiling);
  }
  /** Follow an outside change (benchmark, recovery) without counting it as the governor's own. */
  sync(t, e) {
    this.level = Math.min(this.ceiling, gs.indexOf(t)), this.lastChangeAt = e, this.resetWindow(), this.slow = this.fast = 0;
  }
  /** Feed one frame interval. Returns a change to apply, or null. */
  sample(t, e, s) {
    if (!s || !(t > 1e-3) || t > 0.25 || (this.frames++, this.time += t, this.time < this.cfg.windowSec)) return null;
    const o = this.frames / this.time;
    if (this.lastFps = Math.round(o), this.windows++, this.resetWindow(), o < this.cfg.downFps ? (this.slow++, this.fast = 0) : o >= this.cfg.upFps ? (this.fast++, this.slow = 0) : this.slow = this.fast = 0, e - this.lastChangeAt < this.cfg.cooldownSec) return null;
    const a = this.quality;
    if (this.slow >= this.cfg.downWindows && this.level > 0)
      return this.droppedAt[this.level] = e, this.level--, this.changed(a, o, "down", e);
    const n = this.level + 1;
    return this.fast >= this.cfg.upWindows && n <= this.ceiling && e - this.droppedAt[n] >= this.cfg.retryAfterSec ? (this.level = n, this.changed(a, o, "up", e)) : null;
  }
  changed(t, e, s, o) {
    return this.lastChangeAt = o, this.slow = this.fast = 0, { quality: this.quality, from: t, fps: Math.round(e), direction: s };
  }
  resetWindow() {
    this.frames = 0, this.time = 0;
  }
}
const js = {
  name: "CopyShader",
  uniforms: {
    tDiffuse: { value: null },
    opacity: { value: 1 }
  },
  vertexShader: (
    /* glsl */
    `

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`
  ),
  fragmentShader: (
    /* glsl */
    `

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`
  )
};
class Xe {
  /**
   * Constructs a new pass.
   */
  constructor() {
    this.isPass = !0, this.enabled = !0, this.needsSwap = !0, this.clear = !1, this.renderToScreen = !1;
  }
  /**
   * Sets the size of the pass.
   *
   * @abstract
   * @param {number} width - The width to set.
   * @param {number} height - The width to set.
   */
  setSize() {
  }
  /**
   * This method holds the render logic of a pass. It must be implemented in all derived classes.
   *
   * @abstract
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} writeBuffer - The write buffer. This buffer is intended as the rendering
   * destination for the pass.
   * @param {WebGLRenderTarget} readBuffer - The read buffer. The pass can access the result from the
   * previous pass from this buffer.
   * @param {number} deltaTime - The delta time in seconds.
   * @param {boolean} maskActive - Whether masking is active or not.
   */
  render() {
    console.error("THREE.Pass: .render() must be implemented in derived pass.");
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   *
   * @abstract
   */
  dispose() {
  }
}
const ul = new ir(-1, 1, 1, -1, 0, 1);
class pl extends or {
  constructor() {
    super(), this.setAttribute("position", new Mo([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), this.setAttribute("uv", new Mo([0, 2, 0, 0, 2, 0], 2));
  }
}
const fl = new pl();
class $i {
  /**
   * Constructs a new full screen quad.
   *
   * @param {?Material} material - The material to render te full screen quad with.
   */
  constructor(t) {
    this._mesh = new sr(fl, t);
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the instance is no longer used in your app.
   */
  dispose() {
    this._mesh.geometry.dispose();
  }
  /**
   * Renders the full screen quad.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   */
  render(t) {
    t.render(this._mesh, ul);
  }
  /**
   * The quad's material.
   *
   * @type {?Material}
   */
  get material() {
    return this._mesh.material;
  }
  set material(t) {
    this._mesh.material = t;
  }
}
class ml extends Xe {
  /**
   * Constructs a new shader pass.
   *
   * @param {Object|ShaderMaterial} [shader] - A shader object holding vertex and fragment shader as well as
   * defines and uniforms. It's also valid to pass a custom shader material.
   * @param {string} [textureID='tDiffuse'] - The name of the texture uniform that should sample
   * the read buffer.
   */
  constructor(t, e = "tDiffuse") {
    super(), this.textureID = e, this.uniforms = null, this.material = null, t instanceof Ne ? (this.uniforms = t.uniforms, this.material = t) : t && (this.uniforms = Qs.clone(t.uniforms), this.material = new Ne({
      name: t.name !== void 0 ? t.name : "unspecified",
      defines: Object.assign({}, t.defines),
      uniforms: this.uniforms,
      vertexShader: t.vertexShader,
      fragmentShader: t.fragmentShader
    })), this._fsQuad = new $i(this.material);
  }
  /**
   * Performs the shader pass.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} writeBuffer - The write buffer. This buffer is intended as the rendering
   * destination for the pass.
   * @param {WebGLRenderTarget} readBuffer - The read buffer. The pass can access the result from the
   * previous pass from this buffer.
   * @param {number} deltaTime - The delta time in seconds.
   * @param {boolean} maskActive - Whether masking is active or not.
   */
  render(t, e, s) {
    this.uniforms[this.textureID] && (this.uniforms[this.textureID].value = s.texture), this._fsQuad.material = this.material, this.renderToScreen ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(e), this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), this._fsQuad.render(t));
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   */
  dispose() {
    this.material.dispose(), this._fsQuad.dispose();
  }
}
class Ro extends Xe {
  /**
   * Constructs a new mask pass.
   *
   * @param {Scene} scene - The 3D objects in this scene will define the mask.
   * @param {Camera} camera - The camera.
   */
  constructor(t, e) {
    super(), this.scene = t, this.camera = e, this.clear = !0, this.needsSwap = !1, this.inverse = !1;
  }
  /**
   * Performs a mask pass with the configured scene and camera.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} writeBuffer - The write buffer. This buffer is intended as the rendering
   * destination for the pass.
   * @param {WebGLRenderTarget} readBuffer - The read buffer. The pass can access the result from the
   * previous pass from this buffer.
   * @param {number} deltaTime - The delta time in seconds.
   * @param {boolean} maskActive - Whether masking is active or not.
   */
  render(t, e, s) {
    const o = t.getContext(), a = t.state;
    a.buffers.color.setMask(!1), a.buffers.depth.setMask(!1), a.buffers.color.setLocked(!0), a.buffers.depth.setLocked(!0);
    let n, r;
    this.inverse ? (n = 0, r = 1) : (n = 1, r = 0), a.buffers.stencil.setTest(!0), a.buffers.stencil.setOp(o.REPLACE, o.REPLACE, o.REPLACE), a.buffers.stencil.setFunc(o.ALWAYS, n, 4294967295), a.buffers.stencil.setClear(r), a.buffers.stencil.setLocked(!0), t.setRenderTarget(s), this.clear && t.clear(), t.render(this.scene, this.camera), t.setRenderTarget(e), this.clear && t.clear(), t.render(this.scene, this.camera), a.buffers.color.setLocked(!1), a.buffers.depth.setLocked(!1), a.buffers.color.setMask(!0), a.buffers.depth.setMask(!0), a.buffers.stencil.setLocked(!1), a.buffers.stencil.setFunc(o.EQUAL, 1, 4294967295), a.buffers.stencil.setOp(o.KEEP, o.KEEP, o.KEEP), a.buffers.stencil.setLocked(!0);
  }
}
class gl extends Xe {
  /**
   * Constructs a new clear mask pass.
   */
  constructor() {
    super(), this.needsSwap = !1;
  }
  /**
   * Performs the clear of the currently defined mask.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} writeBuffer - The write buffer. This buffer is intended as the rendering
   * destination for the pass.
   * @param {WebGLRenderTarget} readBuffer - The read buffer. The pass can access the result from the
   * previous pass from this buffer.
   * @param {number} deltaTime - The delta time in seconds.
   * @param {boolean} maskActive - Whether masking is active or not.
   */
  render(t) {
    t.state.buffers.stencil.setLocked(!1), t.state.buffers.stencil.setTest(!1);
  }
}
class wl {
  /**
   * Constructs a new effect composer.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} [renderTarget] - This render target and a clone will
   * be used as the internal read and write buffers. If not given, the composer creates
   * the buffers automatically.
   */
  constructor(t, e) {
    if (this.renderer = t, this._pixelRatio = t.getPixelRatio(), e === void 0) {
      const s = t.getSize(new ce());
      this._width = s.width, this._height = s.height, e = new Ns(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: Us }), e.texture.name = "EffectComposer.rt1";
    } else
      this._width = e.width, this._height = e.height;
    this.renderTarget1 = e, this.renderTarget2 = e.clone(), this.renderTarget2.texture.name = "EffectComposer.rt2", this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2, this.renderToScreen = !0, this.passes = [], this.copyPass = new ml(js), this.copyPass.material.blending = ar, this.clock = new nr();
  }
  /**
   * Swaps the internal read/write buffers.
   */
  swapBuffers() {
    const t = this.readBuffer;
    this.readBuffer = this.writeBuffer, this.writeBuffer = t;
  }
  /**
   * Adds the given pass to the pass chain.
   *
   * @param {Pass} pass - The pass to add.
   */
  addPass(t) {
    this.passes.push(t), t.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
  }
  /**
   * Inserts the given pass at a given index.
   *
   * @param {Pass} pass - The pass to insert.
   * @param {number} index - The index into the pass chain.
   */
  insertPass(t, e) {
    this.passes.splice(e, 0, t), t.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
  }
  /**
   * Removes the given pass from the pass chain.
   *
   * @param {Pass} pass - The pass to remove.
   */
  removePass(t) {
    const e = this.passes.indexOf(t);
    e !== -1 && this.passes.splice(e, 1);
  }
  /**
   * Returns `true` if the pass for the given index is the last enabled pass in the pass chain.
   *
   * @param {number} passIndex - The pass index.
   * @return {boolean} Whether the the pass for the given index is the last pass in the pass chain.
   */
  isLastEnabledPass(t) {
    for (let e = t + 1; e < this.passes.length; e++)
      if (this.passes[e].enabled)
        return !1;
    return !0;
  }
  /**
   * Executes all enabled post-processing passes in order to produce the final frame.
   *
   * @param {number} deltaTime - The delta time in seconds. If not given, the composer computes
   * its own time delta value.
   */
  render(t) {
    t === void 0 && (t = this.clock.getDelta());
    const e = this.renderer.getRenderTarget();
    let s = !1;
    for (let o = 0, a = this.passes.length; o < a; o++) {
      const n = this.passes[o];
      if (n.enabled !== !1) {
        if (n.renderToScreen = this.renderToScreen && this.isLastEnabledPass(o), n.render(this.renderer, this.writeBuffer, this.readBuffer, t, s), n.needsSwap) {
          if (s) {
            const r = this.renderer.getContext(), l = this.renderer.state.buffers.stencil;
            l.setFunc(r.NOTEQUAL, 1, 4294967295), this.copyPass.render(this.renderer, this.writeBuffer, this.readBuffer, t), l.setFunc(r.EQUAL, 1, 4294967295);
          }
          this.swapBuffers();
        }
        Ro !== void 0 && (n instanceof Ro ? s = !0 : n instanceof gl && (s = !1));
      }
    }
    this.renderer.setRenderTarget(e);
  }
  /**
   * Resets the internal state of the EffectComposer.
   *
   * @param {WebGLRenderTarget} [renderTarget] - This render target has the same purpose like
   * the one from the constructor. If set, it is used to setup the read and write buffers.
   */
  reset(t) {
    if (t === void 0) {
      const e = this.renderer.getSize(new ce());
      this._pixelRatio = this.renderer.getPixelRatio(), this._width = e.width, this._height = e.height, t = this.renderTarget1.clone(), t.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
    }
    this.renderTarget1.dispose(), this.renderTarget2.dispose(), this.renderTarget1 = t, this.renderTarget2 = t.clone(), this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2;
  }
  /**
   * Resizes the internal read and write buffers as well as all passes. Similar to {@link WebGLRenderer#setSize},
   * this method honors the current pixel ration.
   *
   * @param {number} width - The width in logical pixels.
   * @param {number} height - The height in logical pixels.
   */
  setSize(t, e) {
    this._width = t, this._height = e;
    const s = this._width * this._pixelRatio, o = this._height * this._pixelRatio;
    this.renderTarget1.setSize(s, o), this.renderTarget2.setSize(s, o);
    for (let a = 0; a < this.passes.length; a++)
      this.passes[a].setSize(s, o);
  }
  /**
   * Sets device pixel ratio. This is usually used for HiDPI device to prevent blurring output.
   * Setting the pixel ratio will automatically resize the composer.
   *
   * @param {number} pixelRatio - The pixel ratio to set.
   */
  setPixelRatio(t) {
    this._pixelRatio = t, this.setSize(this._width, this._height);
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the composer is no longer used in your app.
   */
  dispose() {
    this.renderTarget1.dispose(), this.renderTarget2.dispose(), this.copyPass.dispose();
  }
}
class yl extends Xe {
  /**
   * Constructs a new render pass.
   *
   * @param {Scene} scene - The scene to render.
   * @param {Camera} camera - The camera.
   * @param {?Material} [overrideMaterial=null] - The override material. If set, this material is used
   * for all objects in the scene.
   * @param {?(number|Color|string)} [clearColor=null] - The clear color of the render pass.
   * @param {?number} [clearAlpha=null] - The clear alpha of the render pass.
   */
  constructor(t, e, s = null, o = null, a = null) {
    super(), this.scene = t, this.camera = e, this.overrideMaterial = s, this.clearColor = o, this.clearAlpha = a, this.clear = !0, this.clearDepth = !1, this.needsSwap = !1, this._oldClearColor = new Js();
  }
  /**
   * Performs a beauty pass with the configured scene and camera.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} writeBuffer - The write buffer. This buffer is intended as the rendering
   * destination for the pass.
   * @param {WebGLRenderTarget} readBuffer - The read buffer. The pass can access the result from the
   * previous pass from this buffer.
   * @param {number} deltaTime - The delta time in seconds.
   * @param {boolean} maskActive - Whether masking is active or not.
   */
  render(t, e, s) {
    const o = t.autoClear;
    t.autoClear = !1;
    let a, n;
    this.overrideMaterial !== null && (n = this.scene.overrideMaterial, this.scene.overrideMaterial = this.overrideMaterial), this.clearColor !== null && (t.getClearColor(this._oldClearColor), t.setClearColor(this.clearColor, t.getClearAlpha())), this.clearAlpha !== null && (a = t.getClearAlpha(), t.setClearAlpha(this.clearAlpha)), this.clearDepth == !0 && t.clearDepth(), t.setRenderTarget(this.renderToScreen ? null : s), this.clear === !0 && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), t.render(this.scene, this.camera), this.clearColor !== null && t.setClearColor(this._oldClearColor), this.clearAlpha !== null && t.setClearAlpha(a), this.overrideMaterial !== null && (this.scene.overrideMaterial = n), t.autoClear = o;
  }
}
const Ml = {
  uniforms: {
    tDiffuse: { value: null },
    luminosityThreshold: { value: 1 },
    smoothWidth: { value: 1 },
    defaultColor: { value: new Js(0) },
    defaultOpacity: { value: 0 }
  },
  vertexShader: (
    /* glsl */
    `

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`
  ),
  fragmentShader: (
    /* glsl */
    `

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`
  )
};
class De extends Xe {
  /**
   * Constructs a new Unreal Bloom pass.
   *
   * @param {Vector2} [resolution] - The effect's resolution.
   * @param {number} [strength=1] - The Bloom strength.
   * @param {number} radius - The Bloom radius.
   * @param {number} threshold - The luminance threshold limits which bright areas contribute to the Bloom effect.
   */
  constructor(t, e = 1, s, o) {
    super(), this.strength = e, this.radius = s, this.threshold = o, this.resolution = t !== void 0 ? new ce(t.x, t.y) : new ce(256, 256), this.clearColor = new Js(0, 0, 0), this.needsSwap = !1, this.renderTargetsHorizontal = [], this.renderTargetsVertical = [], this.nMips = 5;
    let a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    this.renderTargetBright = new Ns(a, n, { type: Us }), this.renderTargetBright.texture.name = "UnrealBloomPass.bright", this.renderTargetBright.texture.generateMipmaps = !1;
    for (let d = 0; d < this.nMips; d++) {
      const u = new Ns(a, n, { type: Us });
      u.texture.name = "UnrealBloomPass.h" + d, u.texture.generateMipmaps = !1, this.renderTargetsHorizontal.push(u);
      const p = new Ns(a, n, { type: Us });
      p.texture.name = "UnrealBloomPass.v" + d, p.texture.generateMipmaps = !1, this.renderTargetsVertical.push(p), a = Math.round(a / 2), n = Math.round(n / 2);
    }
    const r = Ml;
    this.highPassUniforms = Qs.clone(r.uniforms), this.highPassUniforms.luminosityThreshold.value = o, this.highPassUniforms.smoothWidth.value = 0.01, this.materialHighPassFilter = new Ne({
      uniforms: this.highPassUniforms,
      vertexShader: r.vertexShader,
      fragmentShader: r.fragmentShader
    }), this.separableBlurMaterials = [];
    const l = [3, 5, 7, 9, 11];
    a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    for (let d = 0; d < this.nMips; d++)
      this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[d])), this.separableBlurMaterials[d].uniforms.invSize.value = new ce(1 / a, 1 / n), a = Math.round(a / 2), n = Math.round(n / 2);
    this.compositeMaterial = this._getCompositeMaterial(this.nMips), this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture, this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture, this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture, this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture, this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture, this.compositeMaterial.uniforms.bloomStrength.value = e, this.compositeMaterial.uniforms.bloomRadius.value = 0.1;
    const c = [1, 0.8, 0.6, 0.4, 0.2];
    this.compositeMaterial.uniforms.bloomFactors.value = c, this.bloomTintColors = [new Je(1, 1, 1), new Je(1, 1, 1), new Je(1, 1, 1), new Je(1, 1, 1), new Je(1, 1, 1)], this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, this.copyUniforms = Qs.clone(js.uniforms), this.blendMaterial = new Ne({
      uniforms: this.copyUniforms,
      vertexShader: js.vertexShader,
      fragmentShader: js.fragmentShader,
      blending: rr,
      depthTest: !1,
      depthWrite: !1,
      transparent: !0
    }), this._oldClearColor = new Js(), this._oldClearAlpha = 1, this._basic = new lr(), this._fsQuad = new $i(null);
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   */
  dispose() {
    for (let t = 0; t < this.renderTargetsHorizontal.length; t++)
      this.renderTargetsHorizontal[t].dispose();
    for (let t = 0; t < this.renderTargetsVertical.length; t++)
      this.renderTargetsVertical[t].dispose();
    this.renderTargetBright.dispose();
    for (let t = 0; t < this.separableBlurMaterials.length; t++)
      this.separableBlurMaterials[t].dispose();
    this.compositeMaterial.dispose(), this.blendMaterial.dispose(), this._basic.dispose(), this._fsQuad.dispose();
  }
  /**
   * Sets the size of the pass.
   *
   * @param {number} width - The width to set.
   * @param {number} height - The width to set.
   */
  setSize(t, e) {
    let s = Math.round(t / 2), o = Math.round(e / 2);
    this.renderTargetBright.setSize(s, o);
    for (let a = 0; a < this.nMips; a++)
      this.renderTargetsHorizontal[a].setSize(s, o), this.renderTargetsVertical[a].setSize(s, o), this.separableBlurMaterials[a].uniforms.invSize.value = new ce(1 / s, 1 / o), s = Math.round(s / 2), o = Math.round(o / 2);
  }
  /**
   * Performs the Bloom pass.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} writeBuffer - The write buffer. This buffer is intended as the rendering
   * destination for the pass.
   * @param {WebGLRenderTarget} readBuffer - The read buffer. The pass can access the result from the
   * previous pass from this buffer.
   * @param {number} deltaTime - The delta time in seconds.
   * @param {boolean} maskActive - Whether masking is active or not.
   */
  render(t, e, s, o, a) {
    t.getClearColor(this._oldClearColor), this._oldClearAlpha = t.getClearAlpha();
    const n = t.autoClear;
    t.autoClear = !1, t.setClearColor(this.clearColor, 0), a && t.state.buffers.stencil.setTest(!1), this.renderToScreen && (this._fsQuad.material = this._basic, this._basic.map = s.texture, t.setRenderTarget(null), t.clear(), this._fsQuad.render(t)), this.highPassUniforms.tDiffuse.value = s.texture, this.highPassUniforms.luminosityThreshold.value = this.threshold, this._fsQuad.material = this.materialHighPassFilter, t.setRenderTarget(this.renderTargetBright), t.clear(), this._fsQuad.render(t);
    let r = this.renderTargetBright;
    for (let l = 0; l < this.nMips; l++)
      this._fsQuad.material = this.separableBlurMaterials[l], this.separableBlurMaterials[l].uniforms.colorTexture.value = r.texture, this.separableBlurMaterials[l].uniforms.direction.value = De.BlurDirectionX, t.setRenderTarget(this.renderTargetsHorizontal[l]), t.clear(), this._fsQuad.render(t), this.separableBlurMaterials[l].uniforms.colorTexture.value = this.renderTargetsHorizontal[l].texture, this.separableBlurMaterials[l].uniforms.direction.value = De.BlurDirectionY, t.setRenderTarget(this.renderTargetsVertical[l]), t.clear(), this._fsQuad.render(t), r = this.renderTargetsVertical[l];
    this._fsQuad.material = this.compositeMaterial, this.compositeMaterial.uniforms.bloomStrength.value = this.strength, this.compositeMaterial.uniforms.bloomRadius.value = this.radius, this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, t.setRenderTarget(this.renderTargetsHorizontal[0]), t.clear(), this._fsQuad.render(t), this._fsQuad.material = this.blendMaterial, this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture, a && t.state.buffers.stencil.setTest(!0), this.renderToScreen ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(s), this._fsQuad.render(t)), t.setClearColor(this._oldClearColor, this._oldClearAlpha), t.autoClear = n;
  }
  // internals
  _getSeparableBlurMaterial(t) {
    const e = [];
    for (let s = 0; s < t; s++)
      e.push(0.39894 * Math.exp(-0.5 * s * s / (t * t)) / t);
    return new Ne({
      defines: {
        KERNEL_RADIUS: t
      },
      uniforms: {
        colorTexture: { value: null },
        invSize: { value: new ce(0.5, 0.5) },
        // inverse texture size
        direction: { value: new ce(0.5, 0.5) },
        gaussianCoefficients: { value: e }
        // precomputed Gaussian coefficients
      },
      vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
      fragmentShader: `#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`
    });
  }
  _getCompositeMaterial(t) {
    return new Ne({
      defines: {
        NUM_MIPS: t
      },
      uniforms: {
        blurTexture1: { value: null },
        blurTexture2: { value: null },
        blurTexture3: { value: null },
        blurTexture4: { value: null },
        blurTexture5: { value: null },
        bloomStrength: { value: 1 },
        bloomFactors: { value: null },
        bloomTintColors: { value: null },
        bloomRadius: { value: 0 }
      },
      vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
      fragmentShader: `varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`
    });
  }
}
De.BlurDirectionX = new ce(1, 0);
De.BlurDirectionY = new ce(0, 1);
const zs = {
  name: "OutputShader",
  uniforms: {
    tDiffuse: { value: null },
    toneMappingExposure: { value: 1 }
  },
  vertexShader: (
    /* glsl */
    `
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`
  ),
  fragmentShader: (
    /* glsl */
    `

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`
  )
};
class xl extends Xe {
  /**
   * Constructs a new output pass.
   */
  constructor() {
    super(), this.uniforms = Qs.clone(zs.uniforms), this.material = new hr({
      name: zs.name,
      uniforms: this.uniforms,
      vertexShader: zs.vertexShader,
      fragmentShader: zs.fragmentShader
    }), this._fsQuad = new $i(this.material), this._outputColorSpace = null, this._toneMapping = null;
  }
  /**
   * Performs the output pass.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} writeBuffer - The write buffer. This buffer is intended as the rendering
   * destination for the pass.
   * @param {WebGLRenderTarget} readBuffer - The read buffer. The pass can access the result from the
   * previous pass from this buffer.
   * @param {number} deltaTime - The delta time in seconds.
   * @param {boolean} maskActive - Whether masking is active or not.
   */
  render(t, e, s) {
    this.uniforms.tDiffuse.value = s.texture, this.uniforms.toneMappingExposure.value = t.toneMappingExposure, (this._outputColorSpace !== t.outputColorSpace || this._toneMapping !== t.toneMapping) && (this._outputColorSpace = t.outputColorSpace, this._toneMapping = t.toneMapping, this.material.defines = {}, cr.getTransfer(this._outputColorSpace) === dr && (this.material.defines.SRGB_TRANSFER = ""), this._toneMapping === ur ? this.material.defines.LINEAR_TONE_MAPPING = "" : this._toneMapping === pr ? this.material.defines.REINHARD_TONE_MAPPING = "" : this._toneMapping === fr ? this.material.defines.CINEON_TONE_MAPPING = "" : this._toneMapping === mr ? this.material.defines.ACES_FILMIC_TONE_MAPPING = "" : this._toneMapping === gr ? this.material.defines.AGX_TONE_MAPPING = "" : this._toneMapping === wr ? this.material.defines.NEUTRAL_TONE_MAPPING = "" : this._toneMapping === yr && (this.material.defines.CUSTOM_TONE_MAPPING = ""), this.material.needsUpdate = !0), this.renderToScreen === !0 ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(e), this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), this._fsQuad.render(t));
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   */
  dispose() {
    this.material.dispose(), this._fsQuad.dispose();
  }
}
function ti(i) {
  return i !== F.HighGrass && ms(i);
}
function Ha(i) {
  return i === F.Wall || i === F.DoorSecret || i === F.DoorClosed || i === F.DoorLocked || i === F.BossExitLocked || i === F.SealedDoor;
}
function zi(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  for (let e = 0; e < t.length; e++) {
    const s = i.tiles[e];
    s?.explored ? s.visible && (t[e] = Ha(s.type) ? 3 : ti(s.type) ? 2 : 1) : t[e] = 0;
  }
}
function Ni(i) {
  return !i.visible || ti(i.type);
}
function Do(i, t, e) {
  return e ? 0 : Math.sin(i * 9 + t) * 0.5 + Math.cos(i * 15.3 + t * 1.3) * 0.24 - Math.max(0, Math.sin(i * 0.9 + t * 0.7) - 0.92) * 9;
}
const bl = 12, Sl = 6.5;
function vl(i, t, e) {
  if (e && e.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const s = [];
  for (let a = 0; a < i.tiles.length; a++) (e ? e[a] !== 1 : Ni(i.tiles[a])) && s.push(a);
  const o = t.map(({ x: a, y: n }) => {
    const r = a >= 0 && n >= 0 && a < i.width && n < i.height;
    return `${a},${n},${r && i.tiles[n * i.width + a]?.visible ? 1 : 0}`;
  });
  return `${i.width}x${i.height}|${s.join(",")}|${o.join(";")}`;
}
function Pl(i, t, e = 5.5, s) {
  if (s && s.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const o = new Float32Array(i.tiles.length), a = t.map(({ x: n, y: r }) => {
    if (n < 0 || r < 0 || n >= i.width || r >= i.height || !i.tiles[r * i.width + n]?.visible)
      return /* @__PURE__ */ new Set();
    const l = Wi(i, n, r, Math.ceil(e), (c, d, u) => s ? s[u * i.width + d] !== 1 : Ni(c));
    for (const c of l) {
      const d = Math.hypot(c % i.width - n, Math.floor(c / i.width) - r), u = Math.pow(Math.max(0, 1 - d / (e + 0.45)), 1.65);
      u > o[c] && (o[c] = u);
    }
    return l;
  });
  return { strength: o, visibleTiles: a };
}
function kl(i) {
  return [
    ...(i.sconces ?? []).filter((t) => t.lit).map((t) => ({ x: t.fx, y: t.fy })),
    ...(i.flares ?? []).filter((t) => t.turns > 0).map((t) => ({ x: t.x, y: t.y })),
    ...(i.campfires ?? []).map((t) => ({ x: t.x, y: t.y })),
    ...(i.stations ?? []).filter((t) => t.kind === "brazier" && !t.used).map((t) => ({ x: t.x, y: t.y }))
  ];
}
function Il(i, t, e) {
  let s = !1;
  for (const o of i)
    o.torch < 0 || t[o.torch]?.flame.visible || (e.delete(o.torch), o.torch = -1, o.level = 0, o.light.intensity = 0, s = !0);
  return s;
}
const Go = { bright: 1, low: 0.62, doused: 0.22, out: 0.05 }, Fo = 2.2;
function Tl(i, t) {
  const e = t.guttering ? Go.out : Go[t.stance], s = Math.max(0, Math.min(0.1, t.dt));
  i.heroId !== t.heroId && (i.heroId = t.heroId, i.glow = e, i.outTimer = 0, i.wasOut = t.guttering, i.emberAcc = i.smokeAcc = 0), t.guttering && !i.wasOut && (i.outTimer = Fo), t.guttering || (i.outTimer = 0), i.wasOut = t.guttering;
  const o = i.outTimer > 0, a = i.glow < e ? 3.2 : o ? 1.05 : 2.4;
  i.glow += (e - i.glow) * Math.min(1, s * a), i.outTimer = Math.max(0, i.outTimer - s);
  const n = t.time, r = !t.guttering && t.fuel > 0 && t.fuel <= t.dimAt ? 1 - t.fuel / t.dimAt : 0, l = o ? 1 - i.outTimer / Fo : 0;
  let c = 0, d = 1;
  if (!t.reducedMotion) {
    const M = 0.7 + 0.3 * Math.sin(n * 0.83 + 1.1) * Math.sin(n * 0.31) + 0.25 * Math.sin(n * 2.17 + Math.sin(n * 0.57) * 2.4);
    c = (Math.sin(n * 6.4) * 0.26 + Math.cos(n * 11.7) * 0.13 + Math.sin(n * 19.1 + 0.6) * 0.06 * (1 + r)) * M * (1 + r * 1.6 + l * 2);
    const m = Math.max(0, Math.sin(n * 17.3) * Math.sin(n * 5.9 + 1.7)), x = o ? 0.35 + 0.55 * l : r * 0.45;
    d = Math.max(0.12, 1 - x * Math.pow(m, o ? 0.6 : 1.4));
  }
  const u = Math.max(0, Math.min(1, (0.4 - i.glow) / 0.35));
  let p = 0, g = 0;
  if (!t.reducedMotion) {
    const M = o ? 16 * (1 - l) + 2 : r > 0 ? 0.4 + 2.2 * r : 0, m = o ? 3 + 8 * l : t.guttering ? 0.7 : 0;
    i.emberAcc += M * s, i.smokeAcc += m * s, p = Math.floor(i.emberAcc), g = Math.floor(i.smokeAcc), i.emberAcc -= p, i.smokeAcc -= g;
  }
  return { glow: i.glow, flicker: c, sputter: d, dark: u, embers: p, smoke: g, visionFade: o ? 0.7 : 1.6 };
}
function Zt(i, t, e = {}) {
  const s = document.createElement("canvas");
  s.width = i, s.height = i;
  const o = s.getContext("2d");
  o.imageSmoothingEnabled = !1, t(o, i);
  const a = new h.CanvasTexture(s);
  return a.magFilter = h.NearestFilter, a.minFilter = h.NearestMipmapLinearFilter, e.srgb !== !1 && (a.colorSpace = h.SRGBColorSpace), e.repeat && (a.wrapS = h.RepeatWrapping, a.wrapT = h.RepeatWrapping), a.needsUpdate = !0, a;
}
function Cl(i) {
  let t = i >>> 0;
  const e = () => (t = t * 1664525 + 1013904223 >>> 0, t / 4294967296), s = [], o = [];
  let a = 13 + Math.floor(e() * 6);
  for (let n = 3; n < 30; n++)
    if (s.push([a, n]), e() < 0.45 && (a += e() < 0.5 ? -1 : 1), a = Math.max(6, Math.min(25, a)), (n === 9 || n === 19) && o.length < 2) {
      const r = o.length === 0 ? -1 : 1, l = [];
      let c = a, d = n;
      for (let u = 0; u < 6 + Math.floor(e() * 4); u++)
        c += r, e() < 0.55 && (d += 1), l.push([c, d]);
      o.push(l);
    }
  return Zt(32, (n) => {
    n.fillStyle = "#000000", n.fillRect(0, 0, 32, 32), n.fillStyle = "#0a2a3a";
    for (const [r, l] of s) n.fillRect(r - 2, l, 7, 1);
    for (const r of o) for (const [l, c] of r) n.fillRect(l - 1, c - 1, 3, 3);
    n.fillStyle = "#0f6f9c";
    for (const [r, l] of s) n.fillRect(r - 1, l, 5, 1);
    for (const r of o) for (const [l, c] of r) n.fillRect(l, c, 2, 1);
    n.fillStyle = "#1fa6d8";
    for (const [r, l] of s) n.fillRect(r, l, 3, 1);
    n.fillStyle = "#8fe3ff";
    for (let r = 0; r < 3; r++) {
      const [l, c] = s[Math.floor(e() * s.length)];
      n.fillRect(l + 1, c, 1, 2);
    }
  }, { repeat: !0 });
}
function Bo(i, t = 2.6) {
  const e = i.image, s = e.width, a = e.getContext("2d").getImageData(0, 0, s, s).data, n = (m, x) => {
    const v = (m % s + s) % s, T = ((x % s + s) % s * s + v) * 4;
    return (a[T] * 0.299 + a[T + 1] * 0.587 + a[T + 2] * 0.114) / 255;
  }, r = document.createElement("canvas");
  r.width = s, r.height = s;
  const l = r.getContext("2d"), c = l.createImageData(s, s), d = document.createElement("canvas");
  d.width = s, d.height = s;
  const u = d.getContext("2d"), p = u.createImageData(s, s);
  for (let m = 0; m < s; m++)
    for (let x = 0; x < s; x++) {
      const v = n(x - 1, m), y = n(x + 1, m), T = n(x, m - 1), L = n(x, m + 1), W = (v - y) * t, w = (T - L) * t, _ = 1, I = Math.hypot(W, w, _) || 1, A = (m * s + x) * 4;
      c.data[A] = Math.round((W / I * 0.5 + 0.5) * 255), c.data[A + 1] = Math.round((w / I * 0.5 + 0.5) * 255), c.data[A + 2] = Math.round((_ / I * 0.5 + 0.5) * 255), c.data[A + 3] = 255;
      const D = n(x, m), X = Math.max(154, Math.min(248, Math.round(248 - D * 92)));
      p.data[A] = X, p.data[A + 1] = X, p.data[A + 2] = X, p.data[A + 3] = 255;
    }
  l.putImageData(c, 0, 0), u.putImageData(p, 0, 0);
  const g = new h.CanvasTexture(r);
  g.magFilter = h.LinearFilter, g.minFilter = h.LinearMipmapLinearFilter, g.needsUpdate = !0;
  const M = new h.CanvasTexture(d);
  return M.magFilter = h.LinearFilter, M.minFilter = h.LinearMipmapLinearFilter, M.needsUpdate = !0, { normal: g, roughness: M };
}
let _l = null;
function zl() {
  const t = document.createElement("canvas");
  t.width = t.height = 128;
  const e = t.getContext("2d"), s = e.createImageData(128, 128);
  let o = 90173;
  const a = () => (o = o * 16807 % 2147483647) / 2147483647, n = Array.from({ length: 18 }, (c, d) => {
    const u = d * 2.399963 + a() * 0.5, p = 2 + d * 0.55 + a(), g = Math.round(Math.cos(u) * p), M = Math.round(Math.sin(u) * p);
    return { fx: g || (M ? 0 : 1), fy: M, phase: a() * Math.PI * 2, amp: 1.5 / (2 + d * 0.55) };
  }), r = new Float32Array(16384);
  for (let c = 0; c < 128; c++) for (let d = 0; d < 128; d++) {
    let u = 0;
    for (const p of n) {
      const g = Math.sin((d * p.fx + c * p.fy) / 128 * Math.PI * 2 + p.phase);
      u += p.amp * (g + 0.25 * g * g);
    }
    r[c * 128 + d] = u;
  }
  const l = (c, d) => r[(d + 128) % 128 * 128 + (c + 128) % 128];
  for (let c = 0; c < 128; c++) for (let d = 0; d < 128; d++) {
    const u = (l(d - 1, c) - l(d + 1, c)) * 1.5, p = (l(d, c - 1) - l(d, c + 1)) * 1.5, g = Math.hypot(u, p, 1), M = (c * 128 + d) * 4;
    s.data[M] = Math.round((u / g * 0.5 + 0.5) * 255), s.data[M + 1] = Math.round((p / g * 0.5 + 0.5) * 255), s.data[M + 2] = Math.round((1 / g * 0.5 + 0.5) * 255), s.data[M + 3] = 255;
  }
  return e.putImageData(s, 0, 0), t;
}
function Al() {
  const i = new h.CanvasTexture(_l ?? (_l = zl()));
  return i.wrapS = i.wrapT = h.RepeatWrapping, i.magFilter = h.LinearFilter, i.minFilter = h.LinearMipmapLinearFilter, i.colorSpace = h.NoColorSpace, i.needsUpdate = !0, i;
}
function Lo(i = "sewers") {
  const t = $s[i], e = Zt(64, (y) => {
    y.fillStyle = t.wallBase, y.fillRect(0, 0, 64, 64);
    let T = i.charCodeAt(0) * 1291 + 47 >>> 0;
    const L = () => (T = T * 1664525 + 1013904223 >>> 0, T / 4294967296), W = [0, 16, 32, 48];
    for (let _ = 0; _ < W.length; _++) {
      const I = W[_], A = _ % 2 === 0 ? 0 : 16;
      for (let D = A - 32; D < 64; D += 32) {
        const X = Math.max(0, D), O = Math.min(64, D + 32) - X;
        if (O <= 0) continue;
        const j = (L() - 0.45) * 0.16;
        y.fillStyle = j >= 0 ? `rgba(235,240,248,${j.toFixed(3)})` : `rgba(8,12,18,${(-j).toFixed(3)})`, y.fillRect(X + 1, I + 1, Math.max(0, O - 2), 14), y.fillStyle = "rgba(255,252,244,0.05)", y.fillRect(X + 3, I + 3, Math.max(0, O - 6), 8);
      }
      y.fillStyle = "rgba(240,246,255,0.14)", y.fillRect(0, I + 2, 64, 1), y.fillStyle = "rgba(240,246,255,0.06)", y.fillRect(0, I + 3, 64, 1), y.fillStyle = "rgba(6,9,14,0.46)", y.fillRect(0, I + 14, 64, 2);
      for (let D = A; D < 64; D += 32)
        y.fillStyle = "rgba(6,9,14,0.48)", y.fillRect(D, I, 2, 16), y.fillStyle = "rgba(240,246,255,0.10)", y.fillRect(D + 2, I + 2, 1, 11);
    }
    for (let _ = 0; _ < 85; _++) {
      const I = Math.floor(L() * 62) + 1, A = Math.floor(L() * 62) + 1, D = L() < 0.72 ? 1 : 2;
      y.fillStyle = L() < 0.5 ? "rgba(6,9,14,0.20)" : "rgba(230,238,248,0.09)", y.fillRect(I, A, D, D);
    }
    if (y.fillStyle = "rgba(6,9,14,0.34)", y.fillRect(12, 8, 4, 2), y.fillRect(42, 22, 5, 2), y.fillRect(22, 38, 4, 3), y.fillRect(50, 52, 4, 2), i === "sewers")
      y.fillStyle = "rgba(42, 84, 58, 0.50)", y.fillRect(4, 36, 10, 8), y.fillRect(8, 44, 4, 10), y.fillRect(42, 48, 12, 8), y.fillStyle = "rgba(84, 142, 92, 0.42)", y.fillRect(6, 38, 6, 4), y.fillRect(44, 50, 6, 4);
    else if (i === "prison") {
      y.fillStyle = "#1b2028", y.fillRect(20, 20, 24, 10), y.fillStyle = "#8b99ad";
      for (let _ = 24; _ <= 40; _ += 6) y.fillRect(_, 20, 2, 10);
    } else if (i === "caves")
      y.fillStyle = "rgba(94, 178, 212, 0.42)", y.fillRect(10, 20, 4, 6), y.fillRect(46, 6, 4, 6), y.fillStyle = "rgba(204, 242, 255, 0.42)", y.fillRect(11, 22, 2, 2);
    else if (i === "metropolis")
      y.fillStyle = t.wallAccent, y.fillRect(0, 0, 64, 5), y.fillRect(0, 55, 64, 5), y.fillStyle = "#fde68a", y.fillRect(0, 2, 64, 2), y.fillRect(0, 57, 64, 2);
    else if (i === "halls") {
      y.fillStyle = "rgba(18, 14, 13, 0.55)", y.fillRect(24, 20, 16, 4), y.fillRect(30, 16, 4, 16), y.fillRect(24, 28, 16, 4), y.fillStyle = "rgba(170, 160, 150, 0.16)", y.fillRect(24, 20, 16, 1), y.fillRect(24, 28, 16, 1);
      const _ = y.createLinearGradient(0, 40, 0, 64);
      _.addColorStop(0, "rgba(120, 52, 24, 0)"), _.addColorStop(1, "rgba(120, 52, 24, 0.16)"), y.fillStyle = _, y.fillRect(0, 40, 64, 24);
    }
    y.fillStyle = "rgba(220,234,248,0.12)", y.fillRect(0, 0, 64, 2);
    const w = y.createLinearGradient(0, 50, 0, 64);
    w.addColorStop(0, "rgba(0,0,0,0)"), w.addColorStop(1, "rgba(4,7,12,0.38)"), y.fillStyle = w, y.fillRect(0, 50, 64, 14);
  }), s = Zt(
    32,
    (y) => {
      y.fillStyle = "#c8c8c8", y.fillRect(0, 0, 32, 32);
      const T = [0, 8, 16, 24];
      for (let L = 0; L < T.length; L++) {
        const W = T[L];
        y.fillStyle = "#282828", y.fillRect(0, W + 7, 32, 1);
        const w = L % 2 === 0 ? 0 : 8;
        for (let _ = w; _ < 32; _ += 16)
          y.fillRect(_, W, 1, 8);
      }
    },
    { srgb: !1 }
  ), o = Zt(64, (y) => {
    y.fillStyle = t.wallBase, y.fillRect(0, 0, 64, 64), y.fillStyle = "rgba(255,255,255,0.09)", y.fillRect(2, 2, 60, 10), y.fillRect(2, 52, 60, 10), y.fillRect(2, 12, 10, 40), y.fillRect(52, 12, 10, 40), y.fillStyle = "rgba(0,0,0,0.38)";
    for (const L of [0, 62])
      y.fillRect(0, L, 64, 2), y.fillRect(L, 0, 2, 64);
    y.fillRect(12, 12, 40, 2), y.fillRect(12, 50, 40, 2), y.fillRect(12, 12, 2, 40), y.fillRect(50, 12, 2, 40);
    for (const L of [20, 42])
      y.fillRect(L, 0, 2, 12), y.fillRect(L + 4, 52, 2, 12), y.fillRect(0, L + 2, 12, 2), y.fillRect(52, L - 2, 12, 2);
    y.fillStyle = "rgba(0,0,0,0.16)", y.fillRect(14, 14, 36, 36);
    const T = [
      [16, 16, 15, 14],
      [33, 16, 15, 16],
      [16, 32, 17, 16],
      [35, 34, 13, 14]
    ];
    for (const [L, W, w, _] of T)
      y.fillStyle = "rgba(255,255,255,0.06)", y.fillRect(L, W, w, _), y.fillStyle = "rgba(0,0,0,0.22)", y.fillRect(L, W + _ - 1, w, 1), y.fillRect(L + w - 1, W, 1, _);
    y.fillStyle = t.wallAccent, y.globalAlpha = 0.45, y.fillRect(4, 4, 7, 5), y.fillRect(51, 53, 8, 6), y.globalAlpha = 1;
  }, { repeat: !0 }), a = (y) => Zt(64, (T) => {
    T.fillStyle = t.floorBase, T.fillRect(0, 0, 64, 64);
    let L = i.charCodeAt(0) * 977 + 131 + y * 7919 >>> 0;
    const W = () => (L = L * 1664525 + 1013904223 >>> 0, L / 4294967296), w = [
      [
        { x: 1, y: 1, w: 30, h: 29 },
        { x: 33, y: 1, w: 30, h: 33 },
        { x: 1, y: 32, w: 27, h: 31 },
        { x: 30, y: 36, w: 33, h: 27 }
      ],
      [
        { x: 1, y: 1, w: 40, h: 28 },
        { x: 43, y: 1, w: 20, h: 28 },
        { x: 1, y: 31, w: 22, h: 32 },
        { x: 25, y: 31, w: 38, h: 32 }
      ],
      [
        { x: 1, y: 1, w: 28, h: 42 },
        { x: 31, y: 1, w: 32, h: 22 },
        { x: 31, y: 25, w: 32, h: 38 },
        { x: 1, y: 45, w: 28, h: 18 }
      ],
      [
        { x: 1, y: 1, w: 62, h: 20 },
        { x: 1, y: 23, w: 30, h: 20 },
        { x: 33, y: 23, w: 30, h: 20 },
        { x: 1, y: 45, w: 42, h: 18 },
        { x: 45, y: 45, w: 18, h: 18 }
      ],
      [
        { x: 1, y: 1, w: 20, h: 20 },
        { x: 23, y: 1, w: 20, h: 20 },
        { x: 45, y: 1, w: 18, h: 30 },
        { x: 1, y: 23, w: 42, h: 20 },
        { x: 1, y: 45, w: 28, h: 18 },
        { x: 31, y: 45, w: 32, h: 18 }
      ],
      [
        { x: 1, y: 1, w: 34, h: 34 },
        { x: 37, y: 1, w: 26, h: 16 },
        { x: 37, y: 19, w: 26, h: 16 },
        { x: 1, y: 37, w: 18, h: 26 },
        { x: 21, y: 37, w: 42, h: 26 }
      ],
      [
        { x: 1, y: 1, w: 46, h: 46 },
        { x: 49, y: 1, w: 14, h: 22 },
        { x: 49, y: 25, w: 14, h: 22 },
        { x: 1, y: 49, w: 30, h: 14 },
        { x: 33, y: 49, w: 30, h: 14 }
      ],
      [
        { x: 1, y: 1, w: 24, h: 30 },
        { x: 27, y: 1, w: 36, h: 30 },
        { x: 1, y: 33, w: 36, h: 30 },
        { x: 39, y: 33, w: 24, h: 30 }
      ]
    ], _ = w[y % w.length];
    for (const I of _) {
      const A = (W() - 0.44) * 0.14;
      T.fillStyle = A >= 0 ? `rgba(242,248,255,${A.toFixed(3)})` : `rgba(8,12,18,${(-A).toFixed(3)})`, T.fillRect(I.x, I.y, I.w, I.h), I.w > 12 && I.h > 12 && (T.fillStyle = "rgba(255,250,242,0.045)", T.fillRect(I.x + 3, I.y + 3, I.w - 6, I.h - 6)), T.fillStyle = "rgba(235,244,255,0.11)", T.fillRect(I.x, I.y, I.w, 1), T.fillRect(I.x, I.y, 1, I.h), T.fillStyle = "rgba(6,10,16,0.28)", T.fillRect(I.x, I.y + I.h, I.w + 1, 1), T.fillRect(I.x + I.w, I.y, 1, I.h + 1);
    }
    for (let I = 0; I < 80; I++) {
      const A = Math.floor(W() * 62) + 1, D = Math.floor(W() * 62) + 1, X = W() < 0.72 ? 1 : 2;
      T.fillStyle = W() < 0.5 ? "rgba(6,10,16,0.16)" : "rgba(235,242,250,0.08)", T.fillRect(A, D, X, X);
    }
    if (y === 1 || y === 5) {
      T.fillStyle = "rgba(0,0,0,0.34)";
      let I = 12 + Math.floor(W() * 24), A = 8 + Math.floor(W() * 16);
      for (let D = 0; D < 20; D++)
        T.fillRect(I, A, 1, 1), I += W() < 0.65 ? 1 : 0, A += W() < 0.55 ? 1 : -1;
    }
    if (y === 2 || y === 6) {
      T.fillStyle = i === "sewers" ? "rgba(62,118,74,0.42)" : "rgba(72,96,68,0.28)";
      for (let I = 0; I < 4; I++) {
        const A = Math.floor(W() * 48) + 4, D = Math.floor(W() * 48) + 4;
        T.fillRect(A, D, 5 + Math.floor(W() * 6), 3 + Math.floor(W() * 4));
      }
    }
    if (y === 3 || y === 7) {
      T.fillStyle = "rgba(18,32,38,0.22)";
      const I = 10 + Math.floor(W() * 22), A = 10 + Math.floor(W() * 22);
      T.fillRect(I, A, 18, 14), T.fillStyle = "rgba(180,220,215,0.06)", T.fillRect(I + 3, A + 2, 8, 3);
    }
    if (y === 4 && (T.fillStyle = i === "halls" ? "rgba(150,142,134,0.2)" : "rgba(84,72,56,0.24)", T.fillRect(2, 42, 22, 20), T.fillRect(10, 36, 14, 10)), i === "halls") {
      for (const I of _) {
        T.fillStyle = "rgba(160,152,144,0.13)", T.fillRect(I.x, I.y + I.h, I.w + 1, 1), T.fillRect(I.x + I.w, I.y, 1, I.h + 1);
        const A = W();
        if (A < 0.22) {
          const D = T.createRadialGradient(I.x + I.w * 0.5, I.y + I.h * 0.5, 1, I.x + I.w * 0.5, I.y + I.h * 0.5, Math.max(I.w, I.h) * 0.6);
          D.addColorStop(0, "rgba(10,8,7,0.34)"), D.addColorStop(1, "rgba(10,8,7,0)"), T.fillStyle = D, T.fillRect(I.x, I.y, I.w, I.h);
        } else if (A < 0.36) {
          const D = T.createRadialGradient(I.x + I.w * 0.4, I.y + I.h * 0.6, 1, I.x + I.w * 0.4, I.y + I.h * 0.6, Math.max(I.w, I.h) * 0.55);
          D.addColorStop(0, "rgba(128,62,30,0.2)"), D.addColorStop(1, "rgba(128,62,30,0)"), T.fillStyle = D, T.fillRect(I.x, I.y, I.w, I.h);
        }
      }
      for (let I = 0; I < 46; I++) {
        const A = Math.floor(W() * 62) + 1, D = Math.floor(W() * 62) + 1;
        T.fillStyle = W() < 0.6 ? "rgba(6,5,5,0.3)" : "rgba(176,168,160,0.12)", T.fillRect(A, D, 1, 1);
      }
    } else {
      const A = {
        // silt and slime in the joints, damp-dark slabs, algae blooms, pale lime flecks
        sewers: { joint: "rgba(34,58,40,0.22)", stains: [[0.24, "rgba(10,22,24,0.3)"], [0.14, "rgba(46,86,50,0.22)"]], grain: ["rgba(4,10,10,0.26)", "rgba(200,214,196,0.1)"] },
        // grime in the joints, rust blooms and old dark stains; slabs worn pale down the middle where feet go
        prison: {
          joint: "rgba(8,8,10,0.3)",
          stains: [[0.16, "rgba(112,54,24,0.22)"], [0.12, "rgba(26,16,13,0.28)"]],
          grain: ["rgba(6,6,8,0.28)", "rgba(196,192,186,0.1)"],
          extra: (D) => {
            W() < 0.3 && D.w > 14 && D.h > 14 && (T.fillStyle = "rgba(220,214,204,0.06)", T.fillRect(D.x + D.w * 0.3, D.y + 2, D.w * 0.4, D.h - 4));
          }
        },
        // uneven cave stone: ochre mineral blooms, cold dark hollows, crystal glints in the grain
        caves: {
          joint: "rgba(14,12,18,0.3)",
          stains: [[0.18, "rgba(126,90,44,0.22)"], [0.2, "rgba(10,10,20,0.3)"]],
          grain: ["rgba(8,8,12,0.28)", "rgba(170,210,240,0.16)"]
        },
        // gold dust in the joints, pale marble veins across the slabs, soot where braziers stood
        metropolis: {
          joint: "rgba(196,158,72,0.2)",
          stains: [[0.14, "rgba(12,10,8,0.3)"], [0.1, "rgba(160,120,50,0.14)"]],
          grain: ["rgba(8,6,6,0.24)", "rgba(240,226,200,0.1)"],
          extra: (D) => {
            if (W() < 0.45) {
              T.strokeStyle = "rgba(236,228,214,0.13)", T.lineWidth = 0.7, T.beginPath();
              let X = D.x + W() * D.w * 0.3, O = D.y + W() * D.h;
              T.moveTo(X, O);
              for (let j = 0; j < 4; j++)
                X += D.w * (0.15 + W() * 0.2), O += (W() - 0.5) * D.h * 0.4, T.lineTo(Math.min(D.x + D.w, X), Math.max(D.y, Math.min(D.y + D.h, O)));
              T.stroke();
            }
          }
        }
      }[i];
      if (A) {
        for (const D of _) {
          T.fillStyle = A.joint, T.fillRect(D.x, D.y + D.h, D.w + 1, 1), T.fillRect(D.x + D.w, D.y, 1, D.h + 1);
          let X = W();
          for (const [O, j] of A.stains) {
            if (X < O) {
              const Y = D.x + D.w * (0.3 + W() * 0.4), k = D.y + D.h * (0.3 + W() * 0.4), f = T.createRadialGradient(Y, k, 1, Y, k, Math.max(D.w, D.h) * 0.6);
              f.addColorStop(0, j), f.addColorStop(1, j.replace(/[\d.]+\)$/, "0)")), T.fillStyle = f, T.fillRect(D.x, D.y, D.w, D.h);
              break;
            }
            X -= O;
          }
          A.extra?.(D);
        }
        for (let D = 0; D < 46; D++) {
          const X = Math.floor(W() * 62) + 1, O = Math.floor(W() * 62) + 1;
          T.fillStyle = W() < 0.6 ? A.grain[0] : A.grain[1], T.fillRect(X, O, 1, 1);
        }
      }
    }
  }, { repeat: !0 }), n = Array.from({ length: 8 }, (y, T) => a(T)), r = n[0], l = Zt(
    64,
    (y) => {
      y.fillStyle = "#c4c4c4", y.fillRect(0, 0, 64, 64), y.fillStyle = "#2a2a2a", y.fillRect(0, 0, 64, 2), y.fillRect(0, 0, 2, 64), y.fillRect(32, 0, 2, 34), y.fillRect(28, 30, 2, 34), y.fillRect(0, 30, 32, 2), y.fillRect(30, 34, 34, 2), y.fillRect(10, 12, 8, 1), y.fillRect(17, 13, 4, 2), y.fillRect(42, 46, 9, 1);
    },
    { srgb: !1 }
  ), c = Al(), d = Zt(
    32,
    (y) => {
      y.fillStyle = "#991b1b", y.fillRect(0, 0, 32, 32), y.fillStyle = "#ea580c", y.fillRect(2, 4, 14, 5), y.fillRect(16, 16, 14, 6), y.fillRect(4, 24, 12, 4), y.fillStyle = "#facc15", y.fillRect(5, 6, 7, 2), y.fillRect(19, 18, 8, 2), y.fillRect(7, 25, 5, 1);
    },
    { repeat: !0 }
  ), u = Zt(32, (y) => {
    y.fillStyle = "#9c663a", y.fillRect(0, 0, 32, 32), y.fillStyle = "#b47a49";
    for (let T = 2; T < 32; T += 6) y.fillRect(T, 0, 3, 32);
    y.fillStyle = "#633c1e";
    for (let T = 0; T < 32; T += 6) y.fillRect(T, 0, 1, 32);
    y.fillStyle = "#47515e", y.fillRect(0, 6, 32, 3), y.fillRect(0, 22, 32, 3), y.fillStyle = "#7b8a9c", y.fillRect(0, 6, 32, 1), y.fillRect(0, 22, 32, 1), y.fillStyle = "#fbbf24", y.fillRect(23, 14, 4, 4);
  }), p = Zt(32, (y) => {
    y.fillStyle = "#5c6675", y.fillRect(0, 0, 32, 32), y.fillStyle = "#363e4a", y.fillRect(0, 0, 32, 3), y.fillRect(0, 29, 32, 3), y.fillRect(4, 3, 3, 26), y.fillRect(25, 3, 3, 26), y.fillStyle = "#7c8899", y.fillRect(7, 4, 18, 2), y.fillStyle = "#fbbf24", y.fillRect(14, 12, 4, 8);
  }), g = Zt(32, (y) => {
    y.fillStyle = "#242022", y.fillRect(0, 0, 32, 32), y.fillStyle = "#3d2a26", y.fillRect(4, 4, 24, 24), y.fillStyle = "#f97316", y.fillRect(8, 10, 4, 3), y.fillRect(19, 20, 4, 2);
  }), M = Zt(32, (y) => {
    y.fillStyle = "#524e46", y.fillRect(0, 0, 32, 32), y.fillStyle = "#8f836a", y.fillRect(3, 3, 26, 26), y.fillStyle = "#d4b464", y.fillRect(7, 7, 18, 18);
  }), m = i === "caves" ? Cl(7) : null, x = Bo(e, 3), v = n.map((y) => Bo(y, 2.2));
  return {
    wall: e,
    wallTop: o,
    wallBump: s,
    wallNormal: x.normal,
    wallRoughness: x.roughness,
    floor: r,
    floorVariants: n,
    floorBump: l,
    floorNormal: v[0].normal,
    floorRoughness: v[0].roughness,
    floorNormalVariants: v.map((y) => y.normal),
    floorRoughnessVariants: v.map((y) => y.roughness),
    waterNormal: c,
    lava: d,
    doorWood: u,
    doorLocked: p,
    embers: g,
    pedestal: M,
    veins: m,
    dispose() {
      m?.dispose(), e.dispose(), o.dispose(), s.dispose(), x.normal.dispose(), x.roughness.dispose(), r.dispose();
      for (let y = 1; y < n.length; y++) n[y].dispose();
      l.dispose();
      for (const y of v)
        y.normal.dispose(), y.roughness.dispose();
      c.dispose(), d.dispose(), u.dispose(), p.dispose(), g.dispose(), M.dispose();
    }
  };
}
const Ai = {
  sewers: { floorRough: 0.72, floorMetal: 0.04, wallRough: 0.84, wallMetal: 0.02, capColor: 6451325, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9346219, stain: [0.8, 1.04, 0.95] },
  prison: { floorRough: 0.84, floorMetal: 0.02, wallRough: 0.85, wallMetal: 0.06, capColor: 5858677, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9411240, stain: [0.86, 0.94, 1.12] },
  caves: { floorRough: 0.82, floorMetal: 0.02, wallRough: 0.78, wallMetal: 0.04, capColor: 7038072, capMetal: 0, wallVeins: !0, floorVeins: !1, rim: 9086132, stain: [0.95, 0.88, 1.2] },
  metropolis: { floorRough: 0.7, floorMetal: 0.08, wallRough: 0.76, wallMetal: 0.12, capColor: 13214282, capMetal: 0.55, wallVeins: !1, floorVeins: !1, rim: 10726588, stain: [1.2, 1.04, 0.74] },
  // basalt is darker than other regions' stone: remembered tiles and the cool fill are lifted so explored halls
  // still read with a guttering torch, without touching how bright lit stone looks
  halls: { floorRough: 0.86, floorMetal: 0.02, wallRough: 0.9, wallMetal: 0.02, capColor: 4867138, capMetal: 0, wallVeins: !1, floorVeins: !1, memoryLift: 1.6, hemi: 1.1, rim: 9345712, stain: [1.14, 0.78, 0.66] }
}, fi = ["sewers", "prison", "caves", "metropolis", "halls"], Rl = 15;
function Dl(i) {
  const t = fi.indexOf(i.region), e = i.depth % 5 === 4 && t < fi.length - 1, s = i.depth % 5 === 1 && i.depth > 1 && t > 0;
  if (i.plainSenses || !e && !s) return null;
  const o = e ? i.exit : i.entrance, a = e ? 0.85 : 0.65;
  return {
    stain: Ai[fi[t + (e ? 1 : -1)]].stain,
    at: (n, r) => {
      const l = 1 - Math.hypot(n - o.x, r - o.y) / Rl;
      if (l <= 0) return 0;
      const c = ((n * 73856093 ^ r * 19349663) >>> 0) % 100;
      return a * Math.min(1, l * (0.75 + c / 160));
    }
  };
}
const Xs = 2;
function Gl(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = h.LinearFilter, s.minFilter = h.LinearFilter, s.generateMipmaps = !1, s.wrapS = h.ClampToEdgeWrapping, s.wrapT = h.ClampToEdgeWrapping, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, set: new Uint8Array(i * t), texture: s };
}
function Fl(i) {
  i.set.fill(0);
}
function Bl(i, t, e, s = 0) {
  const o = t * 4;
  i.data[o] = Math.max(0, Math.min(255, Math.round(e.r / Xs * 255))), i.data[o + 1] = Math.max(0, Math.min(255, Math.round(e.g / Xs * 255))), i.data[o + 2] = Math.max(0, Math.min(255, Math.round(e.b / Xs * 255))), i.data[o + 3] = Math.round(Math.max(0, Math.min(1, s)) * 255), i.set[t] = 1;
}
function Ll(i) {
  const { width: t, height: e, data: s, set: o } = i;
  for (let a = 0; a < e; a++)
    for (let n = 0; n < t; n++) {
      const r = a * t + n;
      if (o[r]) continue;
      let l = 0, c = 0, d = 0, u = 0, p = 0;
      for (let M = -1; M <= 1; M++)
        for (let m = -1; m <= 1; m++) {
          const x = n + m, v = a + M;
          if (x < 0 || v < 0 || x >= t || v >= e) continue;
          const y = v * t + x;
          o[y] && (l += s[y * 4], c += s[y * 4 + 1], d += s[y * 4 + 2], u += s[y * 4 + 3], p++);
        }
      const g = r * 4;
      p > 0 ? (s[g] = Math.round(l / p), s[g + 1] = Math.round(c / p), s[g + 2] = Math.round(d / p), s[g + 3] = Math.round(u / p)) : s[g] = s[g + 1] = s[g + 2] = s[g + 3] = 0;
    }
  i.texture.needsUpdate = !0;
}
function Ui(i, t, e) {
  i.userData.tileLight = !0, i.onBeforeCompile = (s) => {
    s.uniforms.uTileLight = t.uTileLight, s.uniforms.uTileSize = t.uTileSize, e && (s.uniforms.uWallOcclusion = e.uWallOcclusion, s.uniforms.uWallOcclusionStrength = e.uWallOcclusionStrength), s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
uniform vec2 uTileSize;
varying vec2 vTileUv;`).replace(
      "#include <project_vertex>",
      `#include <project_vertex>
        {
          vec4 tlw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            tlw = instanceMatrix * tlw;
          #endif
          tlw = modelMatrix * tlw;
          vTileUv = (tlw.xz + 0.5) / uTileSize;
        }`
    ), s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D uTileLight;
varying vec2 vTileUv;`).replace(
      "#include <color_fragment>",
      `#include <color_fragment>
  diffuseColor.rgb *= texture2D(uTileLight, vTileUv).rgb * ${Xs.toFixed(1)};`
    ), e && (s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
          uniform sampler2D uWallOcclusion;
          uniform float uWallOcclusionStrength;
          uniform vec2 uTileSize;`).replace("#include <aomap_fragment>", `#include <aomap_fragment>
          if (uWallOcclusionStrength > 0.0) {
            vec2 wallAoWorld = vTileUv * uTileSize - 0.5;
            vec2 wallAoCell = floor(wallAoWorld + 0.5);
            vec2 wallAoLocal = fract(wallAoWorld + 0.5);
            vec4 wallAoEdges = texture2D(uWallOcclusion, (wallAoCell + 0.5) / uTileSize);
            vec4 wallAoFalloff = 1.0 - smoothstep(vec4(0.0), vec4(0.28),
              vec4(wallAoLocal.x, 1.0 - wallAoLocal.x, wallAoLocal.y, 1.0 - wallAoLocal.y));
            float wallAo = max(max(wallAoEdges.r * wallAoFalloff.r, wallAoEdges.g * wallAoFalloff.g),
                               max(wallAoEdges.b * wallAoFalloff.b, wallAoEdges.a * wallAoFalloff.a));
            reflectedLight.indirectDiffuse *= 1.0 - wallAo * uWallOcclusionStrength;
          }`));
  }, i.customProgramCacheKey = () => e ? "tileLight-wallAO-v1" : "tileLight";
}
function El(i) {
  const t = new Float32Array(i * i), e = [
    [0.5, 0.5, 0.46, 0.65],
    [0.34, 0.4, 0.3, 0.42],
    [0.66, 0.58, 0.3, 0.42]
  ];
  for (let s = 0; s < i; s++)
    for (let o = 0; o < i; o++) {
      const a = (o + 0.5) / i, n = (s + 0.5) / i;
      let r = 0;
      for (const [d, u, p, g] of e) {
        const M = Math.hypot(a - d, n - u) / p;
        if (M < 1) {
          const m = 1 - M;
          r = r + g * m * m * (1 - r);
        }
      }
      const l = Math.hypot(a - 0.5, n - 0.5) * 2, c = l >= 1 ? 0 : 1 - l * l * (3 - 2 * l);
      t[s * i + o] = r * c;
    }
  return t;
}
function Ol(i, t) {
  const e = new Float32Array(i * t);
  for (let s = 0; s < t; s++) {
    const o = (s + 0.5) / t, a = Math.max(0, 1 - o / 0.95);
    for (let n = 0; n < i; n++) {
      const r = (n + 0.5) / i, l = Math.min(r, 1 - r) / 0.12, c = l >= 1 ? 1 : l * l * (3 - 2 * l);
      e[s * i + n] = a * a * c;
    }
  }
  return e;
}
function mi(i, t, e, s) {
  const o = new Uint8Array(t * e * 4);
  for (let n = 0; n < t * e; n++) {
    const r = Math.round(Math.max(0, Math.min(1, i[n])) * 255);
    o[n * 4] = o[n * 4 + 1] = o[n * 4 + 2] = s ? r : 255, o[n * 4 + 3] = s ? 255 : r;
  }
  const a = new h.DataTexture(o, t, e, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = h.LinearFilter, a.minFilter = h.LinearFilter, a.generateMipmaps = !1, a.needsUpdate = !0, a;
}
const we = 4, Hi = 0.75, ji = 3, As = 3;
var me = /* @__PURE__ */ ((i) => (i[i.Unknown = 0] = "Unknown", i[i.Ground = 1] = "Ground", i[i.Solid = 2] = "Solid", i[i.Wall = 3] = "Wall", i[i.Water = 4] = "Water", i))(me || {});
function Wl(i, t) {
  const e = i * we, s = t * we, o = new Uint8Array(e * s * 4), a = new h.DataTexture(o, e, s, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = a.minFilter = h.LinearFilter, a.wrapS = a.wrapT = h.ClampToEdgeWrapping, a.generateMipmaps = !1, a.colorSpace = h.NoColorSpace, a.needsUpdate = !0, { width: i, height: t, kinds: new Uint8Array(i * t), presets: new Uint8Array(i * t).fill(255), data: o, texture: a, baked: !1 };
}
const Eo = (i) => Math.max(0, Math.min(255, Math.round((i + Hi) / ji * 255))), Oo = (i, t, e, s) => Math.hypot(Math.max(0, Math.abs(i - e) - 0.5), Math.max(0, Math.abs(t - s) - 0.5));
function Vl(i, t, e) {
  const { width: s, height: o, kinds: a, data: n } = i;
  let r = !i.baked;
  for (let u = 0; u < a.length; u++) {
    const p = t(u);
    a[u] !== p && (a[u] = p, r = !0), i.presets[u] !== e[u] && (i.presets[u] = e[u], r = !0);
  }
  if (!r) return !1;
  i.baked = !0;
  const l = [], c = [], d = s * we * 4;
  for (let u = 0; u < o; u++) for (let p = 0; p < s; p++) {
    const g = a[u * s + p];
    l.length = c.length = 0;
    let M = g === 4;
    for (let v = -1; !M && v <= 1; v++) for (let y = -1; y <= 1; y++) {
      const T = p + y, L = u + v;
      T >= 0 && L >= 0 && T < s && L < o && a[L * s + T] === 4 && (M = !0);
    }
    const m = g === 3 ? 255 : 0, x = g === 1 || g === 2 || g === 3;
    if (M)
      for (let v = -As; v <= As; v++) for (let y = -As; y <= As; y++) {
        const T = p + y, L = u + v;
        if (T < 0 || L < 0 || T >= s || L >= o) continue;
        const W = L * s + T, w = a[W];
        w === 4 ? Math.abs(y) <= 1 && Math.abs(v) <= 1 && c.push(T, L, i.presets[W]) : w !== 0 && l.push(T, L, w);
      }
    for (let v = 0; v < we; v++) for (let y = 0; y < we; y++) {
      const T = (u * we + v) * d + (p * we + y) * 4;
      if (!M) {
        n[T] = n[T + 1] = 0, n[T + 2] = m, n[T + 3] = 0;
        continue;
      }
      const L = p - 0.5 + (y + 0.5) / we, W = u - 0.5 + (v + 0.5) / we;
      let w = 1 / 0, _ = 0;
      for (let D = 0; D < c.length; D += 3) {
        const X = Oo(L, W, c[D], c[D + 1]);
        X < w && (w = X, _ = c[D + 2]);
      }
      let I = ji - Hi, A = I;
      for (let D = 0; D < l.length; D += 3) {
        const X = Oo(L, W, l[D], l[D + 1]);
        X < I && (I = X), l[D + 2] === 1 && X < A && (A = X);
      }
      x && (I = -w), g === 1 && (A = -w), n[T] = Eo(I), n[T + 1] = Eo(A), n[T + 2] = m, n[T + 3] = Math.round((Math.min(7, _) + 0.5) / 8 * 255);
    }
  }
  return i.texture.needsUpdate = !0, !0;
}
const Pe = 16;
class $l {
  constructor() {
    b(this, "uniforms", {
      uWaterRings: { value: Array.from({ length: Pe }, () => new h.Vector4()) },
      uWaterRingDirs: { value: Array.from({ length: Pe }, () => new h.Vector4()) },
      uWaterRingCount: { value: 0 }
    });
    b(this, "life", new Float32Array(Pe));
  }
  get count() {
    return this.uniforms.uWaterRingCount.value;
  }
  /** `strength` 0.1 a drip, 0.4 a footstep, 1 a heavy body. When full, the ring nearest its end makes way. */
  add(t, e, s, o = 0, a = 0) {
    if (!(s > 0) || !Number.isFinite(t + e)) return;
    const n = Math.min(1.4, s), r = this.uniforms.uWaterRings.value;
    let l = this.count;
    if (l >= Pe) {
      l = 0;
      for (let u = 1; u < Pe; u++) r[u].w * (1 - r[u].z) < r[l].w * (1 - r[l].z) && (l = u);
    } else this.uniforms.uWaterRingCount.value++;
    r[l].set(t, e, 0, n);
    const c = Math.hypot(o, a), d = c > 1e-4 ? 0.8 / c : 0;
    this.uniforms.uWaterRingDirs.value[l].set(o * d, a * d, 0.3 + n * 1.05, 0), this.life[l] = 1.1 + n * 1.3;
  }
  step(t) {
    const e = this.uniforms.uWaterRings.value, s = this.uniforms.uWaterRingDirs.value;
    for (let o = 0; o < this.count; o++) {
      if (e[o].z += t / this.life[o], e[o].z < 1) continue;
      const a = --this.uniforms.uWaterRingCount.value;
      e[o].copy(e[a]), s[o].copy(s[a]), this.life[o] = this.life[a], o--;
    }
  }
  /** Drop rings the viewer may no longer see. */
  keep(t) {
    const e = this.uniforms.uWaterRings.value;
    for (let s = 0; s < this.count; s++) t(e[s].x, e[s].y) || (e[s].z = 1);
    this.step(0);
  }
  clear() {
    this.uniforms.uWaterRingCount.value = 0;
  }
}
const si = ["sewer", "crypt", "spring", "flooded", "deep", "corrupt"], ja = {
  sewer: {
    label: "Murky sewer water",
    deep: 1849903,
    film: 3883048,
    filmCover: 0.42,
    turbidity: 6.5,
    opacity: 0.4,
    wave: 0.62,
    speed: 0.75,
    roughness: 0.24,
    caustics: 0.1,
    sheen: 0.8,
    foam: 0.5,
    glow: 0,
    glowColor: 0,
    drips: 0.35,
    bubbles: 0.3,
    splash: 6714986
  },
  crypt: {
    label: "Stagnant crypt water",
    deep: 1452077,
    film: 3421999,
    filmCover: 0.55,
    turbidity: 8,
    opacity: 0.5,
    wave: 0.3,
    speed: 0.35,
    roughness: 0.18,
    caustics: 0,
    sheen: 1,
    foam: 0.12,
    glow: 0,
    glowColor: 0,
    drips: 0.22,
    bubbles: 0.08,
    splash: 6253164
  },
  spring: {
    label: "Clear underground spring",
    deep: 1393999,
    film: 0,
    filmCover: 0,
    turbidity: 2.4,
    opacity: 0.1,
    wave: 0.8,
    speed: 1,
    roughness: 0.14,
    caustics: 0.7,
    sheen: 0.9,
    foam: 0.45,
    glow: 0,
    glowColor: 0,
    drips: 0.3,
    bubbles: 0.05,
    splash: 9678258
  },
  flooded: {
    label: "Flooded chamber",
    deep: 2242874,
    film: 3617834,
    filmCover: 0.24,
    turbidity: 5,
    opacity: 0.3,
    wave: 0.7,
    speed: 0.8,
    roughness: 0.2,
    caustics: 0.18,
    sheen: 0.9,
    foam: 0.4,
    glow: 0,
    glowColor: 0,
    drips: 0.75,
    bubbles: 0.1,
    splash: 7766911
  },
  deep: {
    label: "Deep subterranean pool",
    deep: 665401,
    film: 0,
    filmCover: 0,
    turbidity: 4.6,
    opacity: 0.25,
    wave: 0.5,
    speed: 0.5,
    roughness: 0.12,
    caustics: 0.22,
    sheen: 1.15,
    foam: 0.25,
    glow: 0,
    glowColor: 0,
    drips: 0.3,
    bubbles: 0.03,
    splash: 7770272
  },
  corrupt: {
    label: "Corrupted water",
    deep: 2824258,
    film: 3350586,
    filmCover: 0.34,
    turbidity: 7.5,
    opacity: 0.5,
    wave: 0.75,
    speed: 0.55,
    roughness: 0.22,
    caustics: 0,
    sheen: 0.9,
    foam: 0.2,
    glow: 0.055,
    glowColor: 6963098,
    drips: 0.15,
    bubbles: 0.6,
    splash: 8021648
  }
}, Nl = 26;
function Ul(i, t, e, s) {
  return i.eclipse || i.region === "halls" || s === "ritual" || e?.feature === "ritual" || e?.kind === "cursed_vault" ? "corrupt" : e?.kind === "garden" || e?.feature === "sanctuary" ? "spring" : s === "burial" || e?.feature === "crypt" ? "crypt" : i.modifier === "flooded" || e?.feature === "flooded" ? "flooded" : i.region === "sewers" ? "sewer" : t >= Nl ? "deep" : i.region === "prison" ? "crypt" : i.region === "caves" ? "spring" : "deep";
}
function Hl(i, t, e) {
  const { width: s, height: o, tiles: a } = i, n = new Uint8Array(s * o).fill(255), r = [], l = [];
  for (let c = 0; c < a.length; c++) {
    if (n[c] !== 255 || !t(c)) continue;
    l.length = 0, r.push(c), n[c] = 254;
    const d = /* @__PURE__ */ new Map();
    for (; r.length; ) {
      const m = r.pop();
      l.push(m);
      const x = a[m].roomId;
      x >= 0 && d.set(x, (d.get(x) ?? 0) + 1);
      const v = m % s, y = m / s | 0;
      for (let T = -1; T <= 1; T++) for (let L = -1; L <= 1; L++) {
        const W = v + L, w = y + T;
        if (W < 0 || w < 0 || W >= s || w >= o) continue;
        const _ = w * s + W;
        n[_] !== 255 || !t(_) || (n[_] = 254, r.push(_));
      }
    }
    let u = -1, p = 0;
    for (const [m, x] of d) x > p && (p = x, u = m);
    const g = u >= 0 ? i.rooms.find((m) => m.id === u) : void 0, M = si.indexOf(Ul(i, l.length, g, e?.get(u)));
    for (const m of l) n[m] = M;
  }
  return n;
}
const Wo = /* @__PURE__ */ new Set([F.Statue, F.Pillar, F.Crystal, F.Mirror]);
function Vo(i, t, e) {
  if (!Wo.has(i(t, e))) return !1;
  let s = 0;
  for (const [o, a] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = i(t + o, e + a);
    if (n === F.Water) s++;
    else if (n >= 0 && n !== F.Wall && n !== F.DoorSecret && !Wo.has(n)) return !1;
  }
  return s >= 2;
}
function jl() {
  const i = new h.Color(), t = si.map((e) => ja[e]);
  return {
    uWpDeep: { value: t.map((e) => (i.setHex(e.deep), new h.Vector4(i.r, i.g, i.b, e.turbidity))) },
    uWpFilm: { value: t.map((e) => (i.setHex(e.film), new h.Vector4(i.r, i.g, i.b, e.filmCover))) },
    uWpMotion: { value: t.map((e) => new h.Vector4(e.wave, e.speed, e.roughness, e.caustics)) },
    uWpLook: { value: t.map((e) => new h.Vector4(e.opacity, e.sheen, e.foam, e.glow)) },
    uWpGlow: { value: t.map((e) => (i.setHex(e.glowColor), new h.Vector3(i.r, i.g, i.b))) }
  };
}
const Qt = -0.085;
function Xl(i) {
  return {
    ...i,
    uWaterTime: { value: 0 },
    uWaterDetail: { value: 2 },
    uWaterReflection: { value: 1 },
    uWaterField: { value: null },
    uWaterSize: { value: new h.Vector2(1, 1) },
    uWaterNormal: { value: null },
    uWaterBed: { value: null },
    uWaterSwell: { value: 1 }
  };
}
const Xi = (
  /* glsl */
  `
  float wtHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float wtNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(wtHash(i), wtHash(i + vec2(1.0, 0.0)), u.x), mix(wtHash(i + vec2(0.0, 1.0)), wtHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }`
), Ri = `* ${ji.toFixed(1)} - ${Hi.toFixed(2)}`;
function Yl(i, t, e) {
  const s = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.2, metalness: 0 });
  Ui(s, t, e);
  const o = s.onBeforeCompile, a = jl(), n = si.length;
  return s.onBeforeCompile = (r, l) => {
    o.call(s, r, l), Object.assign(r.uniforms, i, a), r.vertexShader = r.vertexShader.replace("#include <common>", `#include <common>
uniform float uWaterTime;
uniform float uWaterSwell;
varying vec3 vWaterWorld;`).replace("#include <begin_vertex>", `#include <begin_vertex>
        {
          vec4 waterWorld = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            waterWorld = instanceMatrix * waterWorld;
          #endif
          waterWorld = modelMatrix * waterWorld;
          // a slow swell shared by every tile, so the waterline breathes against stone and legs alike
          transformed.y += uWaterSwell * (sin(waterWorld.x * 1.7 + uWaterTime * 0.9) + sin(waterWorld.z * 2.1 - uWaterTime * 0.7)) * 0.005;
          waterWorld.y += transformed.y - position.y;
          vWaterWorld = waterWorld.xyz;
        }`), r.fragmentShader = r.fragmentShader.replace("#include <common>", `#include <common>
        uniform float uWaterTime;
        uniform float uWaterDetail;
        uniform float uWaterReflection;
        uniform sampler2D uWaterField;
        uniform vec2 uWaterSize;
        uniform sampler2D uWaterNormal;
        uniform sampler2D uWaterBed;
        uniform vec4 uWaterRings[${Pe}];
        uniform vec4 uWaterRingDirs[${Pe}];
        uniform int uWaterRingCount;
        uniform vec4 uWpDeep[${n}];
        uniform vec4 uWpFilm[${n}];
        uniform vec4 uWpMotion[${n}];
        uniform vec4 uWpLook[${n}];
        uniform vec3 uWpGlow[${n}];
        varying vec3 vWaterWorld;
        ${Xi}
        vec2 wtSlope(vec2 uv) { return texture2D(uWaterNormal, uv).xy * 2.0 - 1.0; }
        // expanding rings: xy = surface slope, z = crest height
        vec3 waterRings(vec2 p) {
          vec3 sum = vec3(0.0);
          for (int i = 0; i < ${Pe}; i++) {
            if (i >= uWaterRingCount) break;
            vec4 ring = uWaterRings[i], lean = uWaterRingDirs[i];
            vec2 d = p - ring.xy;
            float r = length(d);
            if (r > lean.z + 0.2) continue;
            float k = clamp(ring.z, 0.0, 1.0);
            float front = lean.z * (1.0 - (1.0 - k) * (1.0 - k));
            float width = 0.05 + 0.05 * ring.w + 0.05 * k;
            float x = (r - front) / width;
            vec2 dir = d / max(r, 0.02);
            // two crests trail the front; the whole packet sinks away as it spreads
            float amp = ring.w * pow(1.0 - k, 1.5) * (1.0 - 0.5 * exp(-r * 9.0)) * exp(-x * x * 0.35) * max(0.15, 1.0 + dot(dir, lean.xy));
            sum.xy -= dir * cos(x * 2.4) * amp;
            sum.z += max(0.0, sin(x * 2.4 + 1.2)) * amp;
          }
          return sum;
        }
        vec3 wtView, wtUp, wtLight, wtGlowOut;
        vec4 wtLook;
        float wtRough, wtFilm, wtFoam, wtRing, wtRelief;`).replace("#include <color_fragment>", `#include <color_fragment>
        {
          vec2 wp = vWaterWorld.xz;
          vec4 field = texture2D(uWaterField, (wp + 0.5) / uWaterSize);
          float edge = field.r ${Ri};
          float bank = field.g ${Ri};
          int kind = int(clamp(floor(field.a * 8.0), 0.0, ${(n - 1).toFixed(1)}));
          vec4 deep = uWpDeep[kind], film = uWpFilm[kind], motion = uWpMotion[kind];
          wtLook = uWpLook[kind];
          vec4 lightTexel = texture2D(uTileLight, vTileUv);
          wtLight = lightTexel.rgb * 2.0;
          wtView = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(cameraPosition - vWaterWorld);
          float t = uWaterTime * motion.y;

          // waves: a broad slow swell, a crossing chop, and fine ripples; none of the scales or headings divide the grid
          // each layer is drawn out along its crests: round blobs read as fog, long crossing crests as water
          vec2 slope = wtSlope(mat2(0.88, 0.47, -0.47, 0.88) * wp * 0.23 + vec2(t * 0.011, t * 0.007)) * 0.4;
          vec2 chop = wtSlope(mat2(0.92, -0.39, 0.39, 0.92) * wp * vec2(0.3, 0.8) + vec2(-t * 0.012, t * 0.03)) * 0.5;
          if (uWaterDetail > 0.5) chop += wtSlope(mat2(0.87, 0.5, -0.5, 0.87) * wp * vec2(0.47, 1.35) + vec2(t * 0.02, t * 0.036)) * 0.42;
          slope = (slope + chop) * motion.x;
          // draughts cross the vault: ripples stand up in slow-moving patches and lie nearly flat between them
          float gust = smoothstep(0.25, 0.8, wtNoise(wp * 0.62 + vec2(t * 0.06, -t * 0.045)));
          wtRelief = dot(chop, vec2(0.62, -0.78)) * (0.35 + 0.65 * motion.x) * (0.35 + 0.75 * gust);
          vec3 rings = waterRings(wp);
          float rough01 = uWaterDetail > 1.5 ? wtNoise(wp * 2.7) * 0.65 + wtNoise(wp * 6.1 + 9.0) * 0.35 : wtNoise(wp * 2.7);

          // drifting film: algae, silt or scum, thickest where nothing stirs it and torn open by rings
          float drift = wtNoise(wp * 1.3 + vec2(t * 0.02, -t * 0.014)) * 0.45 + wtNoise(wp * 3.7 - vec2(t * 0.016, t * 0.022) + slope * 0.3) * 0.35 + rough01 * 0.2;
          float gather = 0.16 * (1.0 - smoothstep(0.0, 0.5, edge));
          wtFilm = film.w > 0.0 ? smoothstep(0.86 - film.w * 0.6, 1.0 - film.w * 0.6, drift + gather) : 0.0;
          wtFilm *= clamp(1.0 - rings.z * 2.5, 0.0, 1.0);
          slope *= 1.0 - wtFilm * 0.55;
          slope += rings.xy * 1.1;
          wtUp = normalize(vec3(-slope.x, 1.9, -slope.y));

          // depth: shelving out from the banks along an uneven line, deeper where the tiles say so
          float shelf = smoothstep(-0.05, 1.5, bank + (rough01 - 0.5) * 0.34);
          float depth = clamp(shelf * 0.72 + lightTexel.a * 0.34 * smoothstep(0.05, 0.7, bank), 0.0, 1.0);
          float column = 0.05 + depth * 0.62;

          // the bed, seen through the surface: turned and scaled off the grid so no flagstone joints line up with tiles
          vec2 bedAt = wp - wtView.xz / max(wtView.y, 0.35) * column + slope * (0.03 + 0.05 * depth);
          vec3 stone = texture2D(uWaterBed, mat2(0.82, 0.57, -0.57, 0.82) * bedAt * 0.47).rgb;
          float silt = 0.55 + 0.6 * wtNoise(bedAt * 1.9 + 4.0);
          vec3 bed = mix(stone, vec3(dot(stone, vec3(0.33))), 0.45) * silt * 0.95;
          if (uWaterDetail > 1.5 && motion.w > 0.0) {
            // two drifting slopes agree along thin wandering lines: a cheap caustic net, light on the bed and nothing more
            float a = wtSlope(bedAt * 0.52 + vec2(t * 0.02, t * 0.013)).x, b = wtSlope(bedAt.yx * 0.47 - vec2(t * 0.017, t * 0.02)).y;
            float net = pow(clamp(1.0 - abs(a - b) * 1.6, 0.0, 1.0), 7.0);
            bed *= 1.0 + net * motion.w * 1.6 * (1.0 - depth);
          }
          float absorb = max(1.0 - exp(-column * deep.w), wtLook.x);
          vec3 body = mix(bed * mix(vec3(1.0), deep.rgb * 6.0 + 0.35, 0.55), deep.rgb, absorb);
          body = mix(body, film.rgb * (0.75 + 0.5 * rough01), wtFilm * 0.6);

          // the waterline: a contact shadow under the bank, and a thin broken line of foam that laps in and out
          body *= 1.0 - 0.4 * exp(-max(edge, 0.0) * 16.0);
          body *= 1.0 - min(0.45, max(0.0, -dot(rings.xy, vec2(0.62, -0.78))));
          float lap = 0.075 + 0.03 * sin(uWaterTime * 1.1 + wp.x * 2.3 - wp.y * 1.9) + (rough01 - 0.5) * 0.12;
          wtFoam = (1.0 - smoothstep(0.0, 0.055, abs(edge - lap))) * smoothstep(0.42, 0.72, wtNoise(wp * 5.3 + vec2(t * 0.12, -t * 0.09))) * wtLook.z;
          wtFoam = clamp(wtFoam + rings.z * 0.16, 0.0, 0.5);
          body = mix(body, vec3(0.34, 0.37, 0.35), wtFoam * 0.5);
          wtRough = mix(motion.z, 0.72, clamp(wtFilm * 0.8 + wtFoam, 0.0, 1.0));
          wtRing = rings.z;
          wtRelief = wtRelief * (1.0 - 0.6 * wtFilm) + dot(rings.xy, vec2(0.62, -0.78)) * 1.5;

          // light on the water is the light on the floor: nothing glows in the dark
          diffuseColor.rgb = body * wtLight;
          wtGlowOut = vec3(0.0);
          if (wtLook.w > 0.0) {
            float vein = wtNoise(wp * 0.9 + slope * 0.9 + vec2(t * 0.05, -t * 0.04)) - wtNoise(wp * 1.05 - vec2(t * 0.04, t * 0.03) + 7.0);
            wtGlowOut = uWpGlow[kind] * wtLook.w * pow(1.0 - min(abs(vein) * 2.0, 1.0), 4.0) * (0.35 + 0.65 * depth);
          }
        }`).replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = wtRough;`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        normal = normalize((viewMatrix * vec4(wtUp, 0.0)).xyz);`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += wtGlowOut;`).replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        {
          // glints of nearby flames and spells: broken streaks, rolled off so none of them flares
          vec3 glint = reflectedLight.directSpecular * 0.42 * wtLook.y;
          reflectedLight.directSpecular = glint / (1.0 + dot(glint, vec3(0.45)));
          // the light really falling here (torch, spells, vault), read back from what it did to the body colour, so
          // everything mirrored below brightens with a flame and dies with it
          vec3 falling = min((reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / max(diffuseColor.rgb, vec3(1e-3)), vec3(3.0));
          float open = 1.0 - 0.7 * wtFilm;
          // the dim vault above, broken up by the waves: this is what makes the surface read as a surface
          float facing = clamp(dot(wtUp, wtView), 0.0, 1.0);
          float fresnel = pow(1.0 - facing, 5.0);
          float crest = max(0.0, wtRelief);
          float shimmer = 0.3 + min(crest * 1.3 + crest * crest * 1.6, 2.2) + wtRing * 4.5;
          vec3 mirrored = falling * wtLight * vec3(0.045, 0.058, 0.062) * shimmer * (1.0 + 8.0 * fresnel * uWaterReflection);
          if (uWaterReflection > 0.5 && uWaterDetail > 1.5) {
            // a wall behind the pool, found by stepping along the reflected view through the shore field: only walls
            // this viewer knows are in it, and they are lit by what this viewer knows of their light
            vec3 away = reflect(-wtView, normalize(mix(vec3(0.0, 1.0, 0.0), wtUp, 0.55)));
            float run = max(length(away.xz), 0.05);
            vec2 heading = away.xz / run;
            float climb = max(away.y, 0.05) / run, seen = 0.0, height = 0.0;
            vec2 at = vec2(0.0);
            for (int i = 1; i <= 7; i++) {
              float along = float(i) * 0.2;
              if (along * climb > 1.15) break;
              vec2 probe = (vWaterWorld.xz + heading * along + 0.5) / uWaterSize;
              float wall = texture2D(uWaterField, probe).b;
              if (wall > seen) { seen = wall; at = probe; height = along * climb; }
              if (wall > 0.95) break;
            }
            seen = smoothstep(0.2, 0.9, seen) * (1.0 - smoothstep(0.35, 1.15, height));
            float course = 0.85 + 0.15 * smoothstep(0.03, 0.12, abs(fract(height * 3.6) - 0.5));
            vec3 masonry = vec3(0.2, 0.19, 0.172) * course * falling * texture2D(uTileLight, at).rgb * 2.0;
            mirrored = mix(mirrored, masonry * (0.6 + 0.6 * clamp(shimmer, 0.0, 1.0)), seen * 0.75);
          }
          reflectedLight.indirectSpecular += mirrored * wtLook.y * open;
        }`);
  }, s.customProgramCacheKey = () => `${e ? "tileLight-water-wallAO" : "tileLight-water"}-v5`, s;
}
function Kl(i, t) {
  const e = i.onBeforeCompile, s = i.customProgramCacheKey();
  i.onBeforeCompile = (o, a) => {
    e.call(i, o, a), o.uniforms.uWaterField = t.uWaterField, o.uniforms.uWaterReflection = t.uWaterReflection, o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
        uniform sampler2D uWaterField;
        uniform float uWaterReflection;
        float wtWet;
        ${Xi}`).replace("#include <color_fragment>", `#include <color_fragment>
        {
          float dry = -(texture2D(uWaterField, vTileUv).r ${Ri});
          wtWet = 0.0;
          if (dry < 0.5) {
            // vTileUv counts in tiles once scaled by the lightmap's size; the noise only needs to be steady
            vec2 at = vTileUv * vec2(textureSize(uTileLight, 0));
            wtWet = 1.0 - smoothstep(0.02, 0.36, dry + (wtNoise(at * 5.7) - 0.5) * 0.22);
            diffuseColor.rgb *= 1.0 - 0.5 * wtWet;
          }
        }`).replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.3, wtWet * (0.45 + 0.4 * uWaterReflection));`);
  }, i.customProgramCacheKey = () => `${s}-wet-v1`;
}
const Rs = 7;
function ql() {
  const i = [], t = [], e = [], s = [[-0.03, -6e-3, 0], [0, -0.016, 1], [0.025, -0.24, 1]];
  for (const [n, r, l] of s) for (let c = 0; c <= Rs; c++)
    i.push((c / Rs - 0.5) * 1.1, r, n), t.push(l);
  const o = Rs + 1;
  for (let n = 0; n < 2; n++) for (let r = 0; r < Rs; r++) {
    const l = n * o + r, c = l + 1, d = l + o, u = d + 1;
    e.push(l, d, c, c, d, u);
  }
  const a = new h.BufferGeometry();
  return a.setAttribute("position", new h.Float32BufferAttribute(i, 3)), a.setAttribute("bankReach", new h.Float32BufferAttribute(t, 1)), a.setIndex(e), a.computeVertexNormals(), a.boundingSphere = new h.Sphere(new h.Vector3(0, -0.1, 0.05), 0.65), a;
}
function Zl(i, t) {
  const e = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.5, metalness: 0, flatShading: !0 });
  Ui(e, t);
  const s = e.onBeforeCompile, o = { value: i };
  return e.onBeforeCompile = (a, n) => {
    s.call(e, a, n), a.uniforms.uBankStone = o, a.vertexShader = a.vertexShader.replace("#include <common>", `#include <common>
        attribute float bankReach;
        varying vec3 vBankAt;
        ${Xi}`).replace("#include <begin_vertex>", `#include <begin_vertex>
        {
          vec4 bankWorld = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            bankWorld = instanceMatrix * bankWorld;
          #endif
          vec2 at = bankWorld.xz;
          float jut = wtNoise(at * 3.3) * 0.62 + wtNoise(at * 7.9 + 5.0) * 0.38;
          transformed.z += bankReach * (0.015 + 0.17 * jut * jut);
          transformed.y -= bankReach * 0.03 * wtNoise(at * 5.1 + 2.0) * step(-0.1, position.y);
          #ifdef USE_INSTANCING
            vBankAt = (instanceMatrix * vec4(transformed, 1.0)).xyz;
          #else
            vBankAt = transformed;
          #endif
        }`), a.fragmentShader = a.fragmentShader.replace("#include <common>", `#include <common>
        uniform sampler2D uBankStone;
        varying vec3 vBankAt;`).replace("#include <color_fragment>", `#include <color_fragment>
        {
          vec3 stone = texture2D(uBankStone, mat2(0.8, 0.6, -0.6, 0.8) * (vBankAt.xz + vBankAt.y * vec2(0.7, 0.4)) * 0.7).rgb;
          // soaked at the waterline, only damp on top
          diffuseColor.rgb *= stone * mix(0.3, 0.62, smoothstep(${(Qt - 0.01).toFixed(3)}, -0.01, vBankAt.y));
        }`);
  }, e.customProgramCacheKey = () => "water-bank-v1", e;
}
function Ql(i, t) {
  i.onBeforeCompile = (e) => {
    e.uniforms.uWaterTime = t, e.vertexShader = e.vertexShader.replace("#include <common>", `#include <common>
varying vec2 vFoamXZ;`).replace("#include <project_vertex>", `#include <project_vertex>
        {
          vec4 fw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            fw = instanceMatrix * fw;
          #endif
          vFoamXZ = (modelMatrix * fw).xz;
        }`), e.fragmentShader = e.fragmentShader.replace("#include <common>", `#include <common>
uniform float uWaterTime;
varying vec2 vFoamXZ;`).replace("#include <alphamap_fragment>", `#include <alphamap_fragment>
        float foamLap = sin(dot(vFoamXZ, vec2(7.3, 5.1)) + uWaterTime * 1.3) * sin(dot(vFoamXZ, vec2(-4.7, 9.2)) - uWaterTime * 0.9);
        diffuseColor.a *= smoothstep(-0.35, 0.6, foamLap);`);
  }, i.customProgramCacheKey = () => "shore-lapping-foam-v1";
}
let pe = null, _e = null;
function $o() {
  if (pe) return pe;
  const i = 64, t = new Uint8Array(i * i * 4), e = [[8, 0, 22], [19, 30, 26], [31, 8, 16], [40, 40, 20], [53, 18, 28]];
  for (let s = 0; s < i; s++) for (let o = 0; o < i; o++) {
    let a = 0;
    for (const [r, l, c] of e) {
      const d = (s - l + i) % i;
      if (d > c) continue;
      const u = Math.sin(s / i * Math.PI * 2) * 1.6;
      a = Math.max(a, Math.max(0, 1 - Math.abs(o - r - u) / 2) * Math.sin(d / c * Math.PI));
    }
    const n = (s * i + o) * 4;
    t[n] = t[n + 1] = t[n + 2] = 255, t[n + 3] = Math.round(a * 255);
  }
  return pe = new h.DataTexture(t, i, i), pe.wrapS = pe.wrapT = h.RepeatWrapping, pe.magFilter = pe.minFilter = h.LinearFilter, pe.needsUpdate = !0, pe;
}
function Xa() {
  if (_e) return _e;
  const i = 64, t = new Uint8Array(i * i * 4);
  for (let e = 0; e < i; e++) for (let s = 0; s < i; s++) {
    const o = Math.hypot(s - 31.5, e - 31.5) / 32, a = (e * i + s) * 4;
    t[a] = t[a + 1] = t[a + 2] = 255, t[a + 3] = Math.round(Math.max(0, 1 - o) ** 2 * 255);
  }
  return _e = new h.DataTexture(t, i, i), _e.magFilter = _e.minFilter = h.LinearFilter, _e.needsUpdate = !0, _e;
}
function Jl(i, t, e) {
  const s = new h.Group();
  s.add(Ga());
  const o = dt("watcher_gilt", () => new h.MeshStandardMaterial({ color: 14263868, emissive: 5913096, emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.34 })), a = dt(`watcher_eye_${e}`, () => new h.MeshBasicMaterial({ color: e ? 4930076 : 16773296 })), n = new h.Box3().setFromObject(s).max.y, r = new h.Group(), l = new h.Mesh(new V(0.26, 0.3, 0.09), o);
  l.position.z = 0.15;
  const c = new h.Mesh(new h.TorusGeometry(0.19, 0.022, 6, 20), o);
  c.position.set(0, 0.1, -0.02), r.add(l, c);
  for (const d of [-1, 1]) {
    const u = new h.Mesh(new V(0.065, 0.035, 0.03), a);
    u.position.set(d * 0.062, 0.035, 0.205), r.add(u);
  }
  return r.position.y = n - 0.14, s.add(r), s.rotation.y = Math.atan2(i, t), se(s);
}
const Ys = (i, t) => new h.PlaneGeometry(i, t).rotateX(-Math.PI / 2);
class th {
  constructor() {
    b(this, "group", new h.Group());
    b(this, "sig", "");
    b(this, "foamMat", null);
    b(this, "haloMat", null);
    b(this, "gazeMat", null);
  }
  clear() {
    for (const t of [...this.group.children]) {
      this.group.remove(t);
      const e = t;
      e.geometry.dispose(), e.material.dispose(), e.dispose();
    }
    this.sig = "", this.foamMat = this.haloMat = this.gazeMat = null;
  }
  sync(t) {
    const e = t.works;
    if (!e) {
      this.sig && this.clear();
      return;
    }
    const s = t.width, o = (u) => t.tiles[u]?.explored, a = (e.flow ?? []).filter(([u]) => t.tiles[u]?.visible && Pn(t, u % s, Math.floor(u / s))), n = kn(t).filter(o), r = n.length ? t.tiles.reduce((u, p, g) => p.visible ? u * 31 + g | 0 : u, 7) : 0, l = [...new Set((e.watchers ?? []).filter((u) => u.seen && !u.rest).flatMap((u) => In(t, u)))].filter((u) => t.tiles[u].visible), c = `${t.seed}:${t.depth}|${a.map(([u, p]) => `${u}>${p}`).join()}|${n.join()}:${r}|${l.join()}`;
    if (c === this.sig) return;
    this.clear(), this.sig = c;
    const d = new h.Object3D();
    if (a.length) {
      this.foamMat = new h.MeshBasicMaterial({ map: $o(), color: 12902107, transparent: !0, opacity: 0.34, depthWrite: !1 });
      const u = new h.InstancedMesh(Ys(1, 1), this.foamMat, a.length);
      a.forEach(([p, g], M) => {
        d.position.set(p % s, Qt + 0.012, Math.floor(p / s)), d.rotation.y = Math.atan2(-(g % s - p % s), -(Math.floor(g / s) - Math.floor(p / s))), d.scale.setScalar(1), d.updateMatrix(), u.setMatrixAt(M, d.matrix);
      }), this.add(u, "flow");
    }
    if (n.length) {
      const u = /* @__PURE__ */ new Map();
      for (const p of n) {
        const g = p % s, M = Math.floor(p / s);
        for (let m = Math.max(0, M - Le); m <= Math.min(t.height - 1, M + Le); m++)
          for (let x = Math.max(0, g - Le); x <= Math.min(s - 1, g + Le); x++) {
            const v = m * s + x, y = 1 - Math.hypot(x - g, m - M) / (Le + 0.5);
            y <= 0 || !t.tiles[v].visible || Tn(t.tiles[v].type) || !Cn(t, g, M, x, m, Le + 1) || u.set(v, Math.max(u.get(v) ?? 0, y));
          }
      }
      if (u.size) {
        this.haloMat = new h.MeshBasicMaterial({ map: Xa(), transparent: !0, opacity: 0.4, depthWrite: !1, blending: h.AdditiveBlending });
        const p = new h.InstancedMesh(Ys(1.9, 1.9), this.haloMat, u.size), g = new h.Color();
        let M = 0;
        for (const [m, x] of u)
          d.position.set(m % s, 0.035, Math.floor(m / s)), d.rotation.y = 0, d.updateMatrix(), p.setMatrixAt(M, d.matrix), p.setColorAt(M++, g.setHex(6012904).multiplyScalar(x));
        this.add(p, "glow");
      }
    }
    if (l.length) {
      this.gazeMat = new h.MeshBasicMaterial({ color: 16106577, transparent: !0, opacity: 0.24, depthWrite: !1 });
      const u = new h.InstancedMesh(Ys(0.86, 0.86), this.gazeMat, l.length);
      l.forEach((p, g) => {
        d.position.set(p % s, 0.03, Math.floor(p / s)), d.rotation.y = 0, d.updateMatrix(), u.setMatrixAt(g, d.matrix);
      }), this.add(u, "gaze");
    }
  }
  add(t, e) {
    t.name = `works_${e}`, t.frustumCulled = !1, t.renderOrder = 2, this.group.add(t);
  }
  tick(t, e) {
    e || (this.foamMat && ($o().offset.y = t * 0.45 % 1), this.haloMat && (this.haloMat.opacity = 0.4 + Math.sin(t * 1.7) * 0.07), this.gazeMat && (this.gazeMat.opacity = 0.24 + Math.sin(t * 2.1) * 0.06));
  }
}
const ws = () => dt("gate_iron", () => new h.MeshStandardMaterial({ color: 4937059, metalness: 0.75, roughness: 0.46 })), No = () => dt("winch_oak", () => new h.MeshStandardMaterial({ color: 5979428, roughness: 0.86 }));
function eh(i) {
  const t = new h.Group();
  for (const n of [-1, 1]) {
    const r = new h.Mesh(new V(0.1, 0.62, 0.3), No());
    r.position.set(n * 0.26, 0.31, 0), t.add(r);
  }
  const e = new h.Mesh(new Q(i === "ready" ? 0.17 : 0.11, i === "ready" ? 0.17 : 0.11, 0.42, 12), ws());
  e.rotation.z = Math.PI / 2, e.position.y = 0.5;
  const s = new h.Mesh(new V(0.05, 0.3, 0.05), ws());
  s.position.set(0.36, i === "ready" ? 0.62 : 0.38, 0);
  const o = new h.Mesh(new Q(0.03, 0.03, 0.16, 8), No());
  o.rotation.z = Math.PI / 2, o.position.set(0.43, i === "ready" ? 0.76 : 0.24, 0);
  const a = new h.Mesh(new V(0.12, 0.2, 0.02), dt(`winch_rag_${i === "ready"}`, () => new h.MeshStandardMaterial({ color: i === "ready" ? 11813167 : 5722958, roughness: 0.95 })));
  return a.position.set(-0.26, 0.56, 0.17), t.add(e, s, o, a), se(t);
}
function sh(i) {
  const t = new h.Group(), e = i ? 0 : 1.02;
  for (let s = -2; s <= 2; s++) {
    const o = new h.Mesh(new V(0.055, i ? 1.12 : 0.2, 0.055), ws());
    o.position.set(s * 0.19, i ? 0.56 : e + 0.1, 0);
    const a = new h.Mesh(new h.ConeGeometry(0.045, 0.12, 4).rotateX(Math.PI), ws());
    a.position.set(s * 0.19, i ? 0.02 : e - 0.04, 0), t.add(o, a);
  }
  for (const s of i ? [0.3, 0.66, 1.02] : [e + 0.12]) {
    const o = new h.Mesh(new V(0.94, 0.06, 0.08), ws());
    o.position.y = s, t.add(o);
  }
  return se(t);
}
function ih(i, t, e) {
  const s = new h.Group(), o = t ? 0 : i === 1 ? 2 : i === 2 ? 1 : 0, a = dt("vent_lip", () => new h.MeshStandardMaterial({ color: 1643539, roughness: 0.95 })), n = dt(`vent_core_${t ? "ice" : o}`, () => new h.MeshBasicMaterial({ color: t ? 13626108 : [4855306, 12730636, 16747050][o] }));
  let r = -0.5, l = (e * 7 % 5 - 2) * 0.05;
  for (let c = 0; c < 7; c++) {
    const d = r + 0.14285714285714285, u = (e * (c + 3) * 13 % 7 - 3) * 0.04, p = Math.hypot(d - r, u - l) + 0.04, g = -Math.atan2(u - l, d - r);
    for (const [M, m, x] of [[a, 0.13, 0.012], [n, 0.035 + o * 0.012, 0.018]]) {
      const v = new h.Mesh(new h.BoxGeometry(p, 0.012, m), M);
      v.position.set((r + d) / 2, x, (l + u) / 2), v.rotation.y = g, s.add(v);
    }
    r = d, l = u;
  }
  if (o) {
    const c = new h.Mesh(Ys(1.5, 1.5), dt(`vent_glow_${o}`, () => new h.MeshBasicMaterial({ map: Xa(), color: 16738847, transparent: !0, opacity: o === 2 ? 0.85 : 0.45, depthWrite: !1, blending: h.AdditiveBlending })));
    c.position.y = 0.04, s.add(c);
  }
  return s;
}
function oh(i, t, e) {
  const s = (o, a) => {
    const n = i.tiles[a * i.width + o]?.type;
    return n === F.Wall || n === F.IronBars || n === F.Pillar || n === F.Void;
  };
  return s(t - 1, e) || s(t + 1, e);
}
const je = (i) => i === F.Ice ? F.Water : i;
function ns(i) {
  return i === F.Wall || i === F.DoorSecret ? 1 : i === F.Water || i === F.Ice ? 2 : i === F.Lava ? 4 : i === F.Void || i === F.Chasm || i < 0 ? 0 : 8;
}
function ah(i, t) {
  if (!i || typeof i != "object") return [];
  const e = i;
  if (e.version !== 1 || e.runSeed !== t.config.seed || e.viewerId !== t.hero.id || !Array.isArray(e.floors)) return [];
  const s = [], o = /* @__PURE__ */ new Set();
  for (const a of e.floors) {
    if (!a || !Number.isInteger(a.depth) || o.has(a.depth)) continue;
    const n = t.floors[a.depth];
    if (!n || n.seed !== a.seed || n.width !== a.width || n.height !== a.height || !Number.isInteger(n.width) || !Number.isInteger(n.height) || n.width <= 0 || n.height <= 0 || !Array.isArray(n.tiles) || n.tiles.length !== n.width * n.height || !Array.isArray(a.types) || a.types.length !== n.tiles.length) continue;
    const r = Array.from(a.types, (p, g) => n.tiles[g]?.explored && Number.isInteger(p) && p > 0 && p <= F.SealedDoor + 1 ? p : 0), l = [], c = /* @__PURE__ */ new Set();
    if (Array.isArray(a.depths) && a.depths.length <= n.tiles.length) for (const p of a.depths) {
      if (!Array.isArray(p) || p.length !== 2) continue;
      const [g, M] = p;
      !Number.isInteger(g) || g < 0 || g >= r.length || c.has(g) || r[g] !== F.Water + 1 || typeof M != "number" || !Number.isFinite(M) || M < 0 || M > 1 || (c.add(g), l.push([g, M]));
    }
    const d = [], u = /* @__PURE__ */ new Set();
    if (Array.isArray(a.shores) && a.shores.length <= n.tiles.length * 4) for (const p of a.shores) {
      if (!Array.isArray(p) || p.length !== 3) continue;
      const [g, M, m] = p;
      if (!Number.isInteger(g) || !Number.isInteger(M) || g < 0 || M < 0 || g >= r.length || M >= r.length || !r[g] || !r[M] || typeof m != "boolean" || Math.abs(g % n.width - M % n.width) + Math.abs(Math.floor(g / n.width) - Math.floor(M / n.width)) !== 1) continue;
      const x = `${g}:${M}`;
      u.has(x) || (u.add(x), d.push([g, M, m]));
    }
    s.push({ depth: n.depth, seed: n.seed, width: n.width, height: n.height, types: r, depths: l, shores: d }), o.add(a.depth);
  }
  return s;
}
function nh(i, t, e) {
  if (!i?.explored || !t?.explored) return !1;
  const s = je(i.type) === F.Water || i.type === F.Lava, o = je(t.type) !== F.Water && t.type !== F.Lava && t.type !== F.Wall && t.type !== F.DoorSecret && t.type !== F.Void;
  return i.visible && !s || t.visible && !o ? !1 : !i.visible || !t.visible ? e : s && o;
}
function rh(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Water observation dimensions do not match the floor");
  for (let e = 0; e < t.length; e++) {
    const s = i.tiles[e];
    s?.explored ? s.visible && (t[e] = je(s.type) === F.Water ? 2 : 1) : t[e] = 0;
  }
}
const lh = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function hh(i, t, e, s, o) {
  let a = 0;
  for (const [n, r] of lh) {
    const l = s + n, c = o + r;
    l >= 0 && c >= 0 && l < t && c < e && i[c * t + l] === 2 && a++;
  }
  return a >= 4 ? 1 : a === 3 ? 0.6 : a === 2 ? 0.2 : 0;
}
function ch(i, t, e = 0) {
  return i?.explored ? i.visible ? i.waterDepth === void 0 ? Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 0 : typeof i.waterDepth == "number" && Number.isFinite(i.waterDepth) && i.waterDepth > 1 ? 1 : 0 : t : 0;
}
class Uo {
  constructor(t) {
    b(this, "ext");
    b(this, "active", null);
    b(this, "pending", []);
    b(this, "values", []);
    b(this, "lastStart", -1 / 0);
    b(this, "lastPoll", -1 / 0);
    this.gl = t, this.ext = t.getExtension("EXT_disjoint_timer_query_webgl2");
  }
  get supported() {
    return this.ext !== null;
  }
  get averageMs() {
    return this.values.length ? this.values.reduce((t, e) => t + e, 0) / this.values.length : null;
  }
  /** Poll without waiting for the GPU, and start at most four bounded queries per second. */
  begin(t) {
    if (!this.ext || (t - this.lastPoll >= 250 && (this.poll(), this.lastPoll = t), this.active || this.pending.length >= 4 || t - this.lastStart < 250)) return;
    const e = this.gl.createQuery();
    e && (this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, e), this.active = e, this.lastStart = t);
  }
  end() {
    !this.ext || !this.active || (this.gl.endQuery(this.ext.TIME_ELAPSED_EXT), this.pending.push(this.active), this.active = null);
  }
  poll() {
    if (!this.ext) return;
    if (this.gl.getParameter(this.ext.GPU_DISJOINT_EXT)) {
      for (const e of this.pending) this.gl.deleteQuery(e);
      this.pending = [], this.values = [];
      return;
    }
    const t = [];
    for (const e of this.pending) {
      if (!this.gl.getQueryParameter(e, this.gl.QUERY_RESULT_AVAILABLE)) {
        t.push(e);
        continue;
      }
      const s = Number(this.gl.getQueryParameter(e, this.gl.QUERY_RESULT));
      this.gl.deleteQuery(e), Number.isFinite(s) && s >= 0 && this.values.push(s / 1e6);
    }
    this.pending = t, this.values.length > 30 && this.values.splice(0, this.values.length - 30);
  }
  /** Discard old samples when the workload changes or a context is lost. */
  reset() {
    this.active && this.ext && (this.gl.endQuery(this.ext.TIME_ELAPSED_EXT), this.gl.deleteQuery(this.active), this.active = null);
    for (const t of this.pending) this.gl.deleteQuery(t);
    this.pending = [], this.values = [], this.lastStart = this.lastPoll = -1 / 0;
  }
  dispose() {
    this.reset();
  }
}
const Ya = 10;
function dh(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = s.minFilter = h.NearestFilter, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.generateMipmaps = !1, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, texture: s };
}
function uh(i, t, e, s) {
  if (s && s.length !== t.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  i.data.fill(0), e.slice(0, Ya).forEach((o, a) => {
    if (!o || o.x < 0 || o.y < 0 || o.x >= t.width || o.y >= t.height) return;
    const n = a < 2 ? 11 : 9, r = Wi(t, o.x, o.y, n, (d, u, p) => s ? s[p * t.width + u] !== 1 : Ni(d)), l = Math.floor(a / 8), c = 1 << a % 8;
    for (const d of r) i.data[d * 4 + l] |= c;
  }), i.texture.needsUpdate = !0;
}
const Di = /* @__PURE__ */ new WeakMap(), Ho = /* @__PURE__ */ new WeakMap();
function ph(i, t, e) {
  if (!i.isMeshStandardMaterial) return;
  const s = Ho.get(i);
  if (s && i.onBeforeCompile === s.compile && i.onBeforeRender === s.beforeRender) return;
  const o = s && i.onBeforeCompile === s.compile ? s.originalCompile : i.onBeforeCompile, a = s && i.onBeforeRender === s.beforeRender ? s.originalRender : i.onBeforeRender, n = i.customProgramCacheKey(), r = s && n === `${s.originalKey}|point-mask-v2` ? s.originalKey : n, l = {
    uPointMask: { value: null },
    uPointMaskSize: { value: new h.Vector2(1, 1) },
    uPointMaskEnabled: { value: 0 },
    uVision: { value: null },
    uVisionEnabled: { value: 0 },
    uMemTint: { value: new h.Vector3(0.16, 0.18, 0.21) },
    uVoidColor: { value: new h.Color(856858) }
  }, c = (p, g) => {
    const M = Di.get(p), m = M?.scene === g && !!M.texture;
    l.uPointMask.value = m ? M.texture : null, m && l.uPointMaskSize.value.copy(M.size), l.uPointMaskEnabled.value = m ? 1 : 0;
    const x = m ? M.vision : null;
    l.uVision.value = x?.texture ?? null, l.uVisionEnabled.value = x?.texture ? 1 : 0, x?.texture && (l.uMemTint.value.copy(x.memTint), l.uVoidColor.value.copy(x.voidColor));
  }, d = function(p, g) {
    if (o.call(i, p, g), Object.assign(p.uniforms, l), p.vertexShader.includes("vPointMaskWorld")) return;
    p.vertexShader = p.vertexShader.replace("#include <common>", `#include <common>
varying vec2 vPointMaskWorld;`).replace("#include <project_vertex>", `#include <project_vertex>
        vec4 pointMaskWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pointMaskWorld = instanceMatrix * pointMaskWorld;
        #endif
        vPointMaskWorld = (modelMatrix * pointMaskWorld).xz;`);
    const M = h.ShaderChunk.lights_fragment_begin.replace(
      "getPointLightInfo( pointLight, geometryPosition, directLight );",
      `getPointLightInfo( pointLight, geometryPosition, directLight );
      #if UNROLLED_LOOP_INDEX < ${Ya}
        if (uPointMaskEnabled > 0.5 && directLight.visible) directLight.color *= pointMaskVisibility(float(UNROLLED_LOOP_INDEX));
      #endif`
    );
    p.fragmentShader = p.fragmentShader.replace("#include <common>", `#include <common>
        uniform sampler2D uPointMask;
        uniform vec2 uPointMaskSize;
        uniform float uPointMaskEnabled;
        varying vec2 vPointMaskWorld;
        float pointMaskVisibility(float slot) {
          vec2 tile = floor(vPointMaskWorld + 0.5);
          if (tile.x < 0.0 || tile.y < 0.0 || tile.x >= uPointMaskSize.x || tile.y >= uPointMaskSize.y) return 0.0;
          vec4 maskBits = texture2D(uPointMask, (tile + 0.5) / uPointMaskSize);
          float packed = (slot < 8.0 ? maskBits.r : maskBits.g) * 255.0;
          return mod(floor((packed + 0.5) / exp2(mod(slot, 8.0))), 2.0);
        }
        uniform sampler2D uVision;
        uniform float uVisionEnabled;
        uniform vec3 uMemTint;
        uniform vec3 uVoidColor;`).replace("#include <lights_fragment_begin>", M).replace("#include <opaque_fragment>", `if (uVisionEnabled > 0.5) {
          // bilinear between tile centres, then eased, so sight and memory fade across tiles instead of stepping
          vec2 visionField = texture2D(uVision, (vPointMaskWorld + 0.5) / uPointMaskSize).rg;
          float visionSeen = smoothstep(0.0, 1.0, visionField.r);
          float visionKnown = smoothstep(0.0, 1.0, visionField.g);
          // memory is the surface's own albedo, desaturated and cool, plus a little of whatever light still lands
          // there, so remembered halls read the same whichever lights happen to be near
          float visionAlbedo = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          float visionLit = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
          vec3 visionMemory = uMemTint * (visionAlbedo + min(visionLit, 0.5) * 0.3);
          outgoingLight = mix(visionMemory, outgoingLight, visionSeen);
          outgoingLight = mix(uVoidColor, outgoingLight, visionKnown);
        }
        #include <opaque_fragment>`);
  }, u = function(p, g, M, m, x, v) {
    a.call(i, p, g, M, m, x, v), c(p, g);
  };
  i.onBeforeCompile = d, i.onBeforeRender = u, i.customProgramCacheKey = () => `${r}|point-mask-v2`, Ho.set(i, { compile: d, beforeRender: u, originalCompile: o, originalRender: a, originalKey: r }), c(t, e), i.needsUpdate = !0;
}
class fh {
  /** onMaterial runs for every material drawn in this scene, before the mask patch (e.g. metal reflections). */
  constructor(t, e, s) {
    b(this, "mask", null);
    b(this, "key", "");
    b(this, "context");
    b(this, "originalRender");
    this.renderer = t, this.context = { scene: e, texture: null, size: new h.Vector2(1, 1), vision: { texture: null, memTint: new h.Vector3(0.16, 0.18, 0.21), voidColor: new h.Color(856858) } }, Di.set(t, this.context), this.originalRender = t.renderBufferDirect;
    const o = this.originalRender;
    t.renderBufferDirect = function(a, n, r, l, c, d) {
      n === e && (s?.(l), ph(l, t, e)), o.call(t, a, n, r, l, c, d);
    };
  }
  update(t, e, s, o, a) {
    const n = `${o}|${e.x},${e.y}|${s.map((r) => r ? `${r.x},${r.y}` : "-").join(";")}`;
    this.key === n && this.mask || ((!this.mask || this.mask.width !== t.width || this.mask.height !== t.height) && (this.mask?.texture.dispose(), this.mask = dh(t.width, t.height), this.context.texture = this.mask.texture, this.context.size.set(t.width, t.height)), this.key = n, uh(this.mask, t, [e, e, ...s], a));
  }
  /** Hand the vision field (or null to switch it off) and its look to every patched material. */
  setVision(t, e, s) {
    this.context.vision.texture = t, e && this.context.vision.memTint.copy(e), s && this.context.vision.voidColor.copy(s);
  }
  dispose() {
    this.renderer.renderBufferDirect = this.originalRender, Di.delete(this.renderer), this.mask?.texture.dispose(), this.mask = null;
  }
}
const jo = 7, Ds = 8;
function mh(i) {
  const { hero: t, floor: e, foes: s, maxLean: o } = i;
  if (o <= 0) return { x: 0, z: 0 };
  const a = (p, g) => p >= 0 && g >= 0 && p < e.width && g < e.height && !!e.tiles[g * e.width + p]?.visible;
  let n = 0, r = 0, l = 0;
  for (const p of s) {
    if (p.hp <= 0 || p.isAlly || p.aiState === "sleeping") continue;
    const g = Math.max(Math.abs(p.x - t.x), Math.abs(p.y - t.y));
    g === 0 || g > jo || !a(p.x, p.y) || (n += p.x - t.x, r += p.y - t.y, l++);
  }
  let c, d;
  if (l > 0)
    c = n / l * 0.5, d = r / l * 0.5;
  else if (i.rangedTarget && a(i.rangedTarget.x, i.rangedTarget.y)) {
    const p = i.rangedTarget.x - t.x, g = i.rangedTarget.y - t.y, M = Math.hypot(p, g);
    M > 0 && M <= jo + 4 ? (c = p * 0.28, d = g * 0.28) : (c = 0, d = 0);
  } else {
    let p = t.x, g = t.x, M = t.y, m = t.y;
    for (let v = t.y - Ds; v <= t.y + Ds; v++)
      for (let y = t.x - Ds; y <= t.x + Ds; y++) {
        if (!a(y, v)) continue;
        const T = e.tiles[v * e.width + y];
        i.solid.has(T.type) || (y < p && (p = y), y > g && (g = y), v < M && (M = v), v > m && (m = v));
      }
    if (c = ((p + g) / 2 - t.x) * 0.4, d = ((M + m) / 2 - t.y) * 0.4, i.doorTypes && i.doorTypes.size > 0) {
      let v = 0, y = 0, T = 0;
      for (let L = t.y - 2; L <= t.y + 2; L++)
        for (let W = t.x - 2; W <= t.x + 2; W++) {
          if (W === t.x && L === t.y || !a(W, L)) continue;
          const w = e.tiles[L * e.width + W];
          i.doorTypes.has(w.type) && (v += W - t.x, y += L - t.y, T++);
        }
      T > 0 && (c += v / T * 0.22, d += y / T * 0.22);
    }
    const x = (i.points ?? []).filter((v) => a(v.x, v.y) && Math.max(Math.abs(v.x - t.x), Math.abs(v.y - t.y)) <= 5);
    if (x.length) {
      let v = 0, y = 0;
      for (const T of x)
        v += T.x - t.x, y += T.y - t.y;
      c += v / x.length * 0.15, d += y / x.length * 0.15;
    }
  }
  const u = Math.hypot(c, d);
  return u > o && (c *= o / u, d *= o / u), { x: Math.round(c * 4) / 4, z: Math.round(d * 4) / 4 };
}
const gi = { reveal: 5, fade: 1.6, remember: 2.5 }, Xo = [0.5, 0.82];
function gh(i, t) {
  const e = i * t, s = new Uint8Array(e * 4), o = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return o.magFilter = h.LinearFilter, o.minFilter = h.LinearFilter, o.generateMipmaps = !1, o.wrapS = o.wrapT = h.ClampToEdgeWrapping, o.colorSpace = h.NoColorSpace, o.needsUpdate = !0, {
    width: i,
    height: t,
    data: s,
    texture: o,
    settled: !0,
    vis: new Float32Array(e),
    mem: new Float32Array(e),
    visTarget: new Float32Array(e),
    memTarget: new Float32Array(e)
  };
}
function wh(i, t, e, s = [], o = !1) {
  const { width: a, height: n, visTarget: r, memTarget: l } = i;
  if (t.width !== a || t.height !== n || e.length !== a * n) throw new Error("Vision field dimensions do not match the floor");
  const c = a * n;
  for (let p = 0; p < c; p++) {
    const g = t.tiles[p];
    l[p] = g?.explored ? 1 : 0, r[p] = g?.visible ? 1 : 0;
  }
  const d = (p) => e[p] !== 2 && e[p] !== 3, u = new Uint8Array(c);
  for (let p = 0; p < n; p++) for (let g = 0; g < a; g++) {
    const M = p * a + g;
    !r[M] || !d(M) || (g > 0 && !r[M - 1] && d(M - 1) || g < a - 1 && !r[M + 1] && d(M + 1) || p > 0 && !r[M - a] && d(M - a) || p < n - 1 && !r[M + a] && d(M + a)) && (u[M] = 1);
  }
  for (let p = 0; p < n; p++) for (let g = 0; g < a; g++) {
    const M = p * a + g;
    u[M] || !r[M] || !d(M) || (g > 0 && u[M - 1] === 1 || g < a - 1 && u[M + 1] === 1 || p > 0 && u[M - a] === 1 || p < n - 1 && u[M + a] === 1) && (u[M] = 2);
  }
  for (let p = 0; p < c; p++) u[p] && (r[p] = Xo[u[p] - 1]);
  for (let p = 0; p < n; p++) for (let g = 0; g < a; g++) {
    const M = p * a + g;
    if (!r[M] || d(M)) continue;
    let m = 0, x = !1;
    const v = (y) => {
      r[y] && d(y) && (x = !0, m = Math.max(m, u[y] ? Xo[u[y] - 1] : 1));
    };
    g > 0 && v(M - 1), g < a - 1 && v(M + 1), p > 0 && v(M - a), p < n - 1 && v(M + a), x && (r[M] = m);
  }
  for (const p of s) p >= 0 && p < c && t.tiles[p]?.visible && (r[p] = 1);
  if (o) {
    i.vis.set(r), i.mem.set(l), Ka(i), i.settled = !0;
    return;
  }
  i.settled = !1;
}
function yh(i, t, e = gi.fade) {
  if (i.settled) return !1;
  const { vis: s, mem: o, visTarget: a, memTarget: n } = i, r = gi.reveal * t, l = e * t, c = gi.remember * t;
  let d = !1;
  for (let u = 0; u < s.length; u++) {
    const p = a[u];
    let g = s[u];
    g !== p && (g = g < p ? Math.min(p, g + r) : Math.max(p, g - l), s[u] = g, g !== p && (d = !0));
    const M = n[u];
    let m = o[u];
    m !== M && (m = m < M ? Math.min(M, m + c) : M, o[u] = m, m !== M && (d = !0));
  }
  return Ka(i), i.settled = !d, !0;
}
function Ka(i) {
  const { vis: t, mem: e, data: s } = i;
  for (let o = 0; o < t.length; o++) {
    const a = o * 4;
    s[a] = Math.round(t[o] * 255), s[a + 1] = Math.round(e[o] * 255);
  }
  i.texture.needsUpdate = !0;
}
function Mh(i, t = new h.Vector3()) {
  const e = 0.2 * i;
  return t.set(0.78 * e, 0.88 * e, 1.06 * e);
}
const xh = 0.5, bh = 0.42, Sh = [118, 86, 54], Yo = [66, 62, 60], Ko = [20, 24, 31], vh = [9, 11, 15];
function Ph(i) {
  const t = Math.max(-1, Math.min(1, i)), e = (s, o, a) => [
    Math.round(s[0] + (o[0] - s[0]) * a),
    Math.round(s[1] + (o[1] - s[1]) * a),
    Math.round(s[2] + (o[2] - s[2]) * a)
  ];
  return t >= 0.35 ? e(Yo, Sh, (t - 0.35) / 0.65) : t >= -0.15 ? e(Ko, Yo, (t + 0.15) / 0.5) : e(vh, Ko, (t + 1) / 0.85);
}
const Me = 16;
function kh() {
  if (typeof document > "u") return null;
  const i = [];
  for (let e = 0; e < 6; e++) {
    const s = document.createElement("canvas");
    s.width = s.height = Me;
    const o = s.getContext("2d");
    if (!o) return null;
    const a = o.createImageData(Me, Me);
    for (let n = 0; n < Me; n++)
      for (let r = 0; r < Me; r++) {
        const l = (r + 0.5) / Me * 2 - 1, c = 1 - (n + 0.5) / Me * 2, d = e === 2 ? [l, 1, -c] : e === 3 ? [l, -1, c] : [1, c, l], u = d[1] / Math.hypot(d[0], d[1], d[2]), p = Ph(u), g = (n * Me + r) * 4;
        a.data[g] = p[0], a.data[g + 1] = p[1], a.data[g + 2] = p[2], a.data[g + 3] = 255;
      }
    o.putImageData(a, 0, 0), i.push(s);
  }
  const t = new h.CubeTexture(i);
  return t.colorSpace = h.SRGBColorSpace, t.needsUpdate = !0, t;
}
let wi;
function Ih() {
  return wi === void 0 && (wi = kh()), wi;
}
class Th {
  constructor(t = Ih) {
    b(this, "owned", /* @__PURE__ */ new WeakSet());
    b(this, "enabled", !0);
    this.texture = t;
  }
  /** Cheap enough to call for every draw: one comparison for non-metals, a WeakSet lookup otherwise. */
  apply(t) {
    const e = t;
    if (!e.isMeshStandardMaterial || e.metalness < xh || e.envMap && !this.owned.has(e)) return;
    const s = this.enabled ? this.texture() : null;
    e.envMap !== s && (e.envMap = s, e.envMapIntensity = bh, e.needsUpdate = !0, this.owned.add(e));
  }
}
const qo = 7, Ch = 0.07, _h = { low: 3, medium: 1.5, high: 1, ultra: 0 }, Zo = new h.Sphere(), Gs = new h.Vector3(), zh = new h.Vector3(), Ah = new h.Quaternion();
function Rh(i) {
  if (i.isInstancedMesh || i.userData.lodKeep) return 0;
  const t = Array.isArray(i.material) ? i.material : [i.material];
  for (const o of t) {
    if (!o || o.transparent) return 0;
    const a = o.emissive;
    if (a && o.emissiveIntensity > 0 && a.r + a.g + a.b > 0.02) return 0;
  }
  const e = i.geometry;
  if (!e) return 0;
  e.boundingSphere || e.computeBoundingSphere(), Zo.copy(e.boundingSphere), i.matrixWorld.decompose(zh, Ah, Gs);
  const s = Zo.radius * Math.max(Math.abs(Gs.x), Math.abs(Gs.y), Math.abs(Gs.z));
  return s > 0 && s <= Ch ? s : 0;
}
function Dh(i, t, e) {
  let s = 0;
  return i.traverse((o) => {
    const a = o;
    if (!a.isMesh) return;
    const n = a.layers.isEnabled(qo) && !a.layers.isEnabled(0), r = e > 0 ? Rh(a) : 0;
    r > 0 && r * 2 * t < e ? (n || a.layers.set(qo), s++) : n && a.layers.set(0);
  }), s;
}
function Gh(i, t, e) {
  const s = i;
  if (s.isOrthographicCamera) return e / Math.max(1e-6, (s.top - s.bottom) / s.zoom);
  const o = i, a = Math.max(0.01, o.position.distanceTo(t));
  return e / (2 * Math.tan(h.MathUtils.degToRad(o.fov / 2)) * a / o.zoom);
}
function Fh(i) {
  const t = i.format === h.RedFormat ? 1 : i.format === h.RGFormat ? 2 : 4, e = i.type === h.FloatType ? 4 : i.type === h.HalfFloatType ? 2 : 1;
  return t * e;
}
function Bh(i) {
  const t = i;
  return t ? [t.width ?? t.videoWidth ?? 0, t.height ?? t.videoHeight ?? 0] : [0, 0];
}
function Lh(i) {
  const t = i.isCubeTexture, e = t ? i.image?.[0] : i.image, [s, o] = Bh(e);
  if (!s || !o) return 0;
  const a = i.generateMipmaps && i.minFilter !== h.NearestFilter && i.minFilter !== h.LinearFilter ? 4 / 3 : 1;
  return Math.round(s * o * Fh(i) * a * (t ? 6 : 1));
}
function Eh(i) {
  let t = i.index ? i.index.array.byteLength : 0;
  for (const e in i.attributes) {
    const s = i.attributes[e];
    t += s.isInterleavedBufferAttribute ? s.data.array.byteLength : s.array.byteLength;
  }
  return t;
}
const Oh = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "bumpMap", "envMap", "lightMap", "displacementMap"];
function Qo(i, t = []) {
  const e = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
  let o = 0;
  const a = (l) => {
    const c = l;
    for (const u of Oh) {
      const p = c[u];
      p?.isTexture && e.add(p);
    }
    const d = l.uniforms;
    if (d) for (const u in d) {
      const p = d[u]?.value;
      p?.isTexture && e.add(p);
    }
  };
  i.traverse((l) => {
    const c = l;
    c.geometry?.isBufferGeometry && s.add(c.geometry);
    const d = l;
    d.isInstancedMesh && (o += d.instanceMatrix.array.byteLength + (d.instanceColor?.array.byteLength ?? 0));
    const u = c.material;
    Array.isArray(u) ? u.forEach(a) : u && a(u);
  });
  for (const l of t) l?.isTexture && e.add(l);
  let n = 0, r = o;
  for (const l of e) n += Lh(l);
  for (const l of s) r += Eh(l);
  return { textureBytes: n, geometryBytes: r, textures: e.size, geometries: s.size };
}
function Wh(i, t = 4) {
  if (!i) return 0;
  const e = Math.max(1, i.samples || 1);
  return i.width * i.height * t * e;
}
function Vh(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = s.minFilter = h.NearestFilter, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.generateMipmaps = !1, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, observed: new Uint8Array(i * t), texture: s };
}
function Jo(i, t, e) {
  if (i.width !== t.width || i.height !== t.height || e && e.length !== t.tiles.length) throw new Error("Wall occlusion dimensions do not match the floor");
  e || zi(t, i.observed);
  const s = e ?? i.observed;
  let o = !1;
  const a = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let n = 0; n < t.height; n++) for (let r = 0; r < t.width; r++) {
    const l = t.tiles[n * t.width + r], c = !!(l?.visible || l?.explored);
    for (let d = 0; d < 4; d++) {
      const u = r + a[d][0], p = n + a[d][1], g = c && u >= 0 && p >= 0 && u < t.width && p < t.height && s[p * t.width + u] === 3 ? 255 : 0, M = (n * t.width + r) * 4 + d;
      i.data[M] !== g && (i.data[M] = g, o = !0);
    }
  }
  return o && (i.texture.needsUpdate = !0), o;
}
class $h {
  constructor(t, e) {
    b(this, "points");
    b(this, "material");
    b(this, "geo", new h.BufferGeometry());
    b(this, "cap", 0);
    b(this, "staticCount", 0);
    b(this, "next", 0);
    b(this, "pos");
    b(this, "col");
    b(this, "size");
    b(this, "alpha");
    b(this, "vel");
    b(this, "age");
    b(this, "life");
    b(this, "grav");
    b(this, "baseSize");
    b(this, "baseAlpha");
    b(this, "turbulence");
    b(this, "expanding");
    b(this, "shape");
    b(this, "tmp", new h.Color());
    this.material = new h.ShaderMaterial({
      uniforms: { uScale: { value: 40 } },
      vertexShader: `
        attribute float size;
        attribute float alpha;
        attribute float shape;
        attribute vec3 color;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vShape;
        void main() {
          vShape = shape;
          vColor = color;
          vAlpha = alpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = alpha > 0.0 ? max(1.0, size * uScale) : 0.0;
        }`,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vShape;
        void main() {
          if (vAlpha <= 0.0) discard;
          // A radial falloff avoids square borders around ambient motes and embers.
          vec2 d = abs(gl_PointCoord - 0.5) * 2.0;
          float radius = length(d);
          float a = 1.0 - smoothstep(0.15, 1.0, radius);
          if (vShape > 0.5 && vShape < 1.5) {
            // Faceted diamond, for crystalline chips.
            a = 1.0 - smoothstep(0.72, 1.0, d.x * 1.25 + d.y * 0.8);
          } else if (vShape > 1.5 && vShape < 2.5) {
            // Fine cross-shaped glint rather than a round flash.
            float crossShape = min(max(d.x * 2.8, d.y), max(d.y * 2.8, d.x));
            a = 1.0 - smoothstep(0.45, 1.0, crossShape);
          } else if (vShape > 2.5 && vShape < 3.5) {
            // Narrow droplets read differently from smoke at small scales.
            a = 1.0 - smoothstep(0.5, 1.0, length(vec2(d.x * 1.6, d.y * 0.8)));
          }
          else if (vShape > 3.5 && vShape < 4.5) {
            // Broad, uneven stone chip.
            a = 1.0 - smoothstep(0.75, 0.95, max(d.x * 0.9, d.y * 1.1));
          } else if (vShape > 4.5) {
            // Long, thin wood splinter.
            a = 1.0 - smoothstep(0.65, 0.95, max(d.x * 3.0, d.y));
          }
          float core = 1.0 - smoothstep(0.0, 0.42, radius);
          gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.2), a * vAlpha);
        }`,
      transparent: !0,
      depthWrite: !1
    }), this.points = new h.Points(this.geo, this.material), this.points.frustumCulled = !1, this.points.renderOrder = 4, this.resize(t, e);
  }
  get capacity() {
    return this.cap;
  }
  /** Live (visible) particles, for the perf panel and tests. */
  get live() {
    let t = 0;
    for (let e = 0; e < this.cap; e++) this.alpha[e] > 0 && t++;
    return t;
  }
  resize(t, e) {
    this.geo.dispose(), this.cap = Math.max(e + 8, t), this.staticCount = e, this.next = e, this.pos = new Float32Array(this.cap * 3), this.col = new Float32Array(this.cap * 3), this.size = new Float32Array(this.cap), this.alpha = new Float32Array(this.cap), this.vel = new Float32Array(this.cap * 3), this.age = new Float32Array(this.cap), this.life = new Float32Array(this.cap), this.grav = new Float32Array(this.cap), this.baseSize = new Float32Array(this.cap), this.baseAlpha = new Float32Array(this.cap), this.turbulence = new Float32Array(this.cap), this.expanding = new Uint8Array(this.cap), this.shape = new Float32Array(this.cap), this.geo.setAttribute("position", new h.BufferAttribute(this.pos, 3).setUsage(h.DynamicDrawUsage)), this.geo.setAttribute("color", new h.BufferAttribute(this.col, 3).setUsage(h.DynamicDrawUsage)), this.geo.setAttribute("size", new h.BufferAttribute(this.size, 1).setUsage(h.DynamicDrawUsage)), this.geo.setAttribute("alpha", new h.BufferAttribute(this.alpha, 1).setUsage(h.DynamicDrawUsage)), this.geo.setAttribute("shape", new h.BufferAttribute(this.shape, 1).setUsage(h.DynamicDrawUsage));
  }
  /** A moving particle: velocity, gravity, life in seconds; it shrinks and fades out over its life. */
  emit(t, e, s, o, a, n, r, l, c, d = 7.5, u) {
    const p = Math.max(0, Math.min(1, u?.opacity ?? 1));
    if (p <= 0 || c <= 0 || l <= 0) return;
    const g = this.next;
    this.next = this.next + 1 >= this.cap ? this.staticCount : this.next + 1, this.pos[g * 3] = t, this.pos[g * 3 + 1] = e, this.pos[g * 3 + 2] = s, this.vel[g * 3] = o, this.vel[g * 3 + 1] = a, this.vel[g * 3 + 2] = n, this.tmp.setHex(r), this.col[g * 3] = this.tmp.r, this.col[g * 3 + 1] = this.tmp.g, this.col[g * 3 + 2] = this.tmp.b, this.baseSize[g] = l, this.size[g] = l, this.alpha[g] = p, this.baseAlpha[g] = p, this.turbulence[g] = u?.turbulence ?? 0, this.expanding[g] = u?.sizeCurve === "expand" ? 1 : 0, this.shape[g] = u?.shape === "shard" ? 1 : u?.shape === "spark" ? 2 : u?.shape === "drop" ? 3 : u?.shape === "chip" ? 4 : u?.shape === "splinter" ? 5 : 0, this.age[g] = 0, this.life[g] = c, this.grav[g] = d;
  }
  /** The old box-debris burst: count chips flung up and out from a point. */
  burst(t, e, s, o, a) {
    for (let n = 0; n < a; n++)
      this.emit(t, e, s, (Math.random() - 0.5) * 3.2, 1.6 + Math.random() * 2.2, (Math.random() - 0.5) * 3.2, o, 0.09, 0.45 + Math.random() * 0.25);
  }
  /** Place (or hide, with alpha 0) one of the reserved persistent slots. */
  setStatic(t, e, s, o, a, n, r) {
    t < 0 || t >= this.staticCount || (this.pos[t * 3] = e, this.pos[t * 3 + 1] = s, this.pos[t * 3 + 2] = o, this.tmp.setHex(a), this.col[t * 3] = this.tmp.r, this.col[t * 3 + 1] = this.tmp.g, this.col[t * 3 + 2] = this.tmp.b, this.size[t] = n, this.alpha[t] = r);
  }
  update(t, e, s) {
    for (let o = this.staticCount; o < this.cap; o++) {
      if (this.alpha[o] <= 0) continue;
      if (this.age[o] += t, this.age[o] >= this.life[o]) {
        this.alpha[o] = 0;
        continue;
      }
      const a = this.turbulence[o];
      if (this.pos[o * 3] += (this.vel[o * 3] + (a ? Math.sin(this.age[o] * 3.1 + o * 1.7) * a : 0)) * t, this.pos[o * 3 + 1] += this.vel[o * 3 + 1] * t - 0.5 * this.grav[o] * t * t, this.vel[o * 3 + 1] -= this.grav[o] * t, this.pos[o * 3 + 2] += (this.vel[o * 3 + 2] + (a ? Math.cos(this.age[o] * 2.3 + o * 2.1) * a : 0)) * t, s) {
        const r = Math.round(this.pos[o * 3]), l = Math.round(this.pos[o * 3 + 2]);
        if (r < 0 || l < 0 || r >= s.width || l >= s.height || !s.tiles[l * s.width + r]?.visible) {
          this.alpha[o] = 0;
          continue;
        }
      }
      const n = 1 - this.age[o] / this.life[o];
      this.size[o] = this.baseSize[o] * (this.expanding[o] ? 0.65 + (1 - n) * 1.1 : n), this.alpha[o] = this.baseAlpha[o] * Math.min(1, n * 1.6);
    }
    for (const o of ["position", "color", "size", "alpha", "shape"]) this.geo.getAttribute(o).needsUpdate = !0;
    this.material.uniforms.uScale.value = e;
  }
  /** Remove hidden particles immediately, including persistent motes, before any out-of-band render. */
  cullInvisible(t) {
    let e = !1;
    for (let s = 0; s < this.cap; s++) {
      if (this.alpha[s] <= 0) continue;
      const o = Math.round(this.pos[s * 3]), a = Math.round(this.pos[s * 3 + 2]);
      (o < 0 || a < 0 || o >= t.width || a >= t.height || !t.tiles[a * t.width + o]?.visible) && (this.alpha[s] = 0, e = !0);
    }
    e && (this.geo.getAttribute("alpha").needsUpdate = !0);
  }
  clear(t = !1) {
    this.alpha.fill(0, t ? 0 : this.staticCount), this.geo.getAttribute("alpha").needsUpdate = !0;
  }
  dispose() {
    this.geo.dispose(), this.material.dispose();
  }
}
const yi = { low: 150, medium: 400, high: 1e3, ultra: 1400 };
function Nh(i, t) {
  if (i === "low") return { dustMotes: 0, ashEmbers: 0 };
  const e = i === "ultra" ? 30 : i === "high" ? 24 : 12, s = i === "ultra" ? 34 : i === "high" ? 28 : 14;
  return {
    dustMotes: t ? Math.floor(e * 0.5) : e,
    ashEmbers: t ? Math.floor(s * 0.5) : s
  };
}
const yt = (i) => ({ count: 8, color: 11905688, speed: 1, spread: 1, gravity: 7, size: 0.07, life: 0.5, height: 0.5, rise: 0.8, radius: 0, opacity: 1, turbulence: 0, sizeCurve: "shrink", shape: "soft", ...i }), Uh = {
  impact: { label: "Physical impact", category: "combat", layers: [yt({ speed: 1.5, spread: 0.75, gravity: 8 })] },
  stoneImpact: { label: "Stone chips", category: "combat", layers: [yt({ shape: "chip", size: 0.09, speed: 1.5, spread: 0.55, gravity: 8 })] },
  woodImpact: { label: "Wood splinters", category: "combat", layers: [yt({ shape: "splinter", size: 0.09, speed: 1.5, spread: 0.7, gravity: 8 })] },
  crystalImpact: { label: "Crystal fragments", category: "combat", layers: [yt({ shape: "shard", size: 0.055, speed: 1.5, spread: 0.85, gravity: 8 })] },
  block: { label: "Shield block", category: "combat", layers: [yt({ color: 16767388, count: 7, speed: 2.2, gravity: 9, size: 0.045, life: 0.26, shape: "spark" })] },
  critical: { label: "Critical impact", category: "combat", layers: [yt({ color: 13088929, count: 10, speed: 1.8 }), yt({ color: 15980442, count: 6, speed: 2.8, spread: 0.5, gravity: 6, size: 0.045, life: 0.25, shape: "spark" })] },
  dust: { label: "Dust", category: "environment", layers: [yt({ color: 9076592, count: 6, height: 0.06, radius: 0.12, speed: 0.9, gravity: 1.4, size: 0.09, rise: 0.4 })] },
  fire: { label: "Fire embers and smoke", category: "environment", layers: [yt({ color: 14056504, count: 9, height: 0.15, radius: 0.18, speed: 0.25, gravity: -0.25, size: 0.055, life: 0.9, rise: 0.9 }), yt({ color: 7235680, count: 5, height: 0.4, radius: 0.15, speed: 0.2, gravity: -0.1, size: 0.13, life: 1.1, rise: 0.5, opacity: 0.35, turbulence: 0.14, sizeCurve: "expand" })] },
  water: { label: "Water splash", category: "environment", layers: [yt({ color: 7904155, count: 9, height: 0.05, speed: 0.9, gravity: 4, size: 0.05, life: 0.55, shape: "drop" })] },
  frost: { label: "Frost fragments", category: "magic", layers: [yt({ color: 11060676, speed: 1.3, gravity: 3, size: 0.055, life: 0.65, shape: "shard" })] },
  lightning: { label: "Lightning sparks", category: "magic", layers: [yt({ color: 14210469, count: 12, speed: 2.5, gravity: 1, size: 0.04, life: 0.18, shape: "spark" })] },
  poison: { label: "Poison vapor", category: "magic", layers: [yt({ color: 7832666, count: 8, speed: 0.2, gravity: -0.1, radius: 0.25, size: 0.11, life: 1.1, rise: 0.45, opacity: 0.5, turbulence: 0.12, sizeCurve: "expand" })] },
  arcane: { label: "Arcane motes", category: "magic", layers: [yt({ color: 10063028, speed: 0.4, gravity: -0.2, size: 0.06, life: 0.8, rise: 0.6 })] },
  holy: { label: "Holy motes", category: "magic", layers: [yt({ color: 14141329, speed: 0.25, gravity: -0.2, size: 0.05, life: 0.9, rise: 0.8 })] },
  shadow: { label: "Shadow wisps", category: "magic", layers: [yt({ color: 6642547, speed: 0.25, gravity: -0.2, size: 0.1, life: 1, rise: 0.6, opacity: 0.5, turbulence: 0.14, sizeCurve: "expand" })] },
  // Gameplay events that used the scene's ad-hoc spray/wisp emitters (overhaul brief §9). Parameters match the old calls.
  bleed: { label: "Bleeding", category: "combat", layers: [yt({ count: 6, color: 9379101, speed: 0.9, spread: 1, gravity: 7.5, size: 0.07, life: 0.42, height: 0.5, rise: 1.1, shape: "drop" })] },
  impactSparks: { label: "Metal sparks", category: "combat", layers: [yt({ count: 8, color: 16765562, speed: 2.4, spread: 0.9, gravity: 9, size: 0.05, life: 0.3, height: 0.55, rise: 0.5, shape: "spark" })] },
  impactWisps: { label: "Spectral hit", category: "combat", layers: [yt({ count: 6, color: 10135495, speed: 1.2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  heroDeath: { label: "Hero falls", category: "combat", layers: [yt({ count: 10, color: 8001046, speed: 1.2, spread: 1, gravity: 8, size: 0.08, life: 0.42, height: 0.45, rise: 1, shape: "drop" })] },
  deathFall: { label: "Death: falls away", category: "combat", layers: [yt({ count: 9, color: 9379101, speed: 1.3, spread: 0.8, gravity: 8, size: 0.075, life: 0.42, height: 0.45, rise: 1, shape: "drop" })] },
  deathCrumble: { label: "Death: crumbles", category: "combat", layers: [yt({ count: 10, color: 10129796, speed: 1.2, spread: 1, gravity: 9, size: 0.08, life: 0.42, height: 0.5, rise: 1, shape: "chip" })] },
  deathCollapse: { label: "Death: slumps", category: "combat", layers: [yt({ count: 8, color: 8215100, speed: 1, spread: 1, gravity: 9, size: 0.07, life: 0.42, height: 0.3, rise: 1 })] },
  deathDissolve: { label: "Death: dissolves", category: "magic", layers: [yt({ count: 12, color: 11056336, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  statusWisps: { label: "Status motes", category: "magic", layers: [yt({ count: 6, color: 13222580, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  sconceSparks: { label: "Sconce catches", category: "environment", layers: [yt({ count: 8, color: 16761963, speed: 0.7, spread: 1.2, gravity: 3, size: 0.04, life: 0.6, height: 1.08, rise: 1.3, shape: "spark" })] },
  doorDust: { label: "Door frame dust", category: "environment", layers: [yt({ count: 4, color: 9273971, speed: 0.4, spread: 1, gravity: 5, size: 0.05, life: 0.6, height: 1.05, rise: 2 })] },
  // gold catching the light as the lid lifts: a few sparks out of the box, then slow motes that drift and fade
  chestGlint: { label: "Chest glints", category: "environment", layers: [
    yt({ count: 7, color: 15779960, speed: 0.8, spread: 0.55, gravity: 3.2, size: 0.045, life: 0.75, height: 0.3, radius: 0.16, rise: 1, shape: "spark" }),
    yt({ count: 6, color: 15252842, speed: 0.25, spread: 0.6, gravity: -0.15, size: 0.035, life: 1.5, height: 0.33, radius: 0.18, rise: 0.38, opacity: 0.7, turbulence: 0.05, shape: "spark" })
  ] },
  pickupGlint: { label: "Pickup glints", category: "environment", layers: [yt({ count: 5, color: 15129803, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand", shape: "spark" })] },
  trapSparks: { label: "Trap fires", category: "environment", layers: [yt({ count: 6, color: 13358561, speed: 1.6, spread: 0.6, gravity: 9, size: 0.05, life: 0.42, height: 0.4, rise: 0.8, shape: "spark" })] },
  trapChill: { label: "Chilling trap", category: "environment", layers: [yt({ count: 10, color: 10473702, speed: 1.2, spread: 1, gravity: 3, size: 0.06, life: 0.8, height: 0.3, rise: 0.9, shape: "shard" })] },
  trapFumes: { label: "Trap fumes", category: "environment", layers: [yt({ count: 12, color: 7049018, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.08, life: 1.1, height: 0.45, radius: 0.25, rise: 0.62, opacity: 0.7, turbulence: 0.12, sizeCurve: "expand" })] },
  trapFlames: { label: "Fire trap", category: "environment", layers: [yt({ count: 10, color: 15764028, speed: 2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.8, height: 0.45, radius: 0.2, rise: 0.62, opacity: 0.85, sizeCurve: "shrink" })] }
};
function st(i, t, e) {
  const s = e.random ?? Math.random, o = (u) => Number.isFinite(u) ? Math.max(0, u) : 1, a = o(e.scale), n = o(e.intensity), r = o(e.speedMultiplier), l = o(e.spreadMultiplier), c = o(e.lifeMultiplier), d = o(e.gravityMultiplier);
  for (const u of Uh[t].layers) {
    const p = { opacity: u.opacity, turbulence: u.turbulence * a, sizeCurve: u.sizeCurve, shape: u.shape };
    for (let g = 0; g < Math.min(1e3, Math.round(u.count * n)); g++) {
      const M = s() * Math.PI * 2, m = s() * u.spread * l * u.speed * r * 0.6, x = s() * u.radius * a;
      i.emit(
        e.x + Math.cos(M) * x,
        (e.y ?? 0) + u.height * a,
        e.z + Math.sin(M) * x,
        ((e.dx ?? 0) * u.speed * r + Math.cos(M) * m) * a,
        u.rise * r * (0.75 + s() * 0.5) * a,
        ((e.dz ?? 0) * u.speed * r + Math.sin(M) * m) * a,
        e.color ?? u.color,
        u.size * a * (0.7 + s() * 0.6),
        u.life * c * (0.75 + s() * 0.5),
        u.gravity * d * a,
        p
      );
    }
  }
}
const Yi = {
  burning: "flame",
  poison: "drop",
  corrosion: "thorn",
  bleeding: "drop",
  paralysis: "bolt",
  slow: "diamond",
  crippled: "diamond",
  healing: "cross",
  shielding: "ward",
  magic_immunity: "ward",
  barkskin: "ward",
  invisibility: "wisp",
  levitation: "wisp",
  terror: "thorn",
  blindness: "thorn",
  weakness: "thorn",
  vulnerable: "thorn",
  charm: "wisp",
  haste: "bolt",
  rooted: "thorn",
  rallied: "bolt",
  sundered: "thorn",
  braced: "ward"
};
Object.freeze(Object.keys(Yi));
function Hh(i) {
  const t = { burning: 0, bleeding: 1, poison: 2, corrosion: 3, paralysis: 4, slow: 5, crippled: 6 };
  return [...new Set(i.filter((s) => s.duration > 0).map((s) => s.kind))].sort((s, o) => (t[s] ?? 10) - (t[o] ?? 10) || s.localeCompare(o)).slice(0, 4).map((s) => ({ kind: s, shape: Yi[s], color: Number.parseInt(_n[s].color.slice(1), 16) }));
}
const jh = new Map(Object.keys(Yi).map((i, t) => [i, 2 ** t])), Xh = {
  flame: [[0, 1, -0.7, -0.8, 0.7, -0.8]],
  drop: [[0, 1, -0.65, -0.1, 0, -0.9], [0, 1, 0, -0.9, 0.65, -0.1]],
  diamond: [[0, 1, -0.8, 0, 0, -1], [0, 1, 0, -1, 0.8, 0]],
  bolt: [[-0.3, 1, -0.8, -0.1, 0, -0.1], [0, 0.15, 0.75, 0.15, 0.15, -1]],
  cross: [[-0.23, 1, 0.23, 1, 0.23, -1], [-0.23, 1, 0.23, -1, -0.23, -1], [-0.85, 0.22, 0.85, 0.22, 0.85, -0.22], [-0.85, 0.22, 0.85, -0.22, -0.85, -0.22]],
  ward: [[-0.8, 0.75, 0.8, 0.75, 0, -1]],
  wisp: [[-0.7, -0.8, 0.15, -0.45, 0.7, 0.8], [-0.7, -0.8, 0.7, 0.8, -0.2, 0.45]],
  thorn: [[0, 1, -0.65, -1, 0, -0.35], [0, 1, 0, -0.35, 0.65, -1]]
};
function Mi(i, t) {
  let e = 0;
  for (const l of t) l.duration > 0 && (e |= jh.get(l.kind) ?? 0);
  let s = i.userData.statusMarks;
  if (s && s.userData.membership === e) return;
  const o = Hh(t), a = o.map((l) => l.kind).join("|");
  if (!s && !o.length || (s || (s = new h.Mesh(new h.BufferGeometry(), new h.MeshBasicMaterial({ vertexColors: !0, transparent: !0, opacity: 0.8, depthWrite: !1, side: h.DoubleSide })), s.renderOrder = 3, s.frustumCulled = !1, i.add(s), i.userData.statusMarks = s), s.visible = o.length > 0, s.userData.membership = e, s.userData.signature === a)) return;
  s.userData.signature = a;
  const n = [], r = [];
  for (let l = 0; l < o.length; l++) {
    const c = l * Math.PI / 2 + Math.PI / 4, d = Math.cos(c) * 0.39, u = Math.sin(c) * 0.39, p = new h.Color(o[l].color);
    for (const g of Xh[o[l].shape]) for (let M = 0; M < 3; M++)
      n.push(d + g[M * 2] * 0.075, 0.72, u + g[M * 2 + 1] * 0.075), r.push(p.r, p.g, p.b);
  }
  s.geometry.dispose(), s.geometry.setAttribute("position", new h.Float32BufferAttribute(n, 3)), s.geometry.setAttribute("color", new h.Float32BufferAttribute(r, 3)), s.geometry.computeBoundingSphere();
}
function ft(i, t, e) {
  return !Number.isInteger(t) || !Number.isInteger(e) || t < 0 || e < 0 || t >= i.width || e >= i.height ? !1 : i.tiles[e * i.width + t]?.visible === !0;
}
function rs(i, t, e, s) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || !Number.isFinite(s) || s < 0 || s > Math.max(i.width, i.height)) return !1;
  const o = Math.ceil(t - s - 0.5), a = Math.floor(t + s + 0.5), n = Math.ceil(e - s - 0.5), r = Math.floor(e + s + 0.5);
  for (let l = n; l <= r; l++) for (let c = o; c <= a; c++) {
    const d = Math.max(0, Math.abs(t - c) - 0.5), u = Math.max(0, Math.abs(e - l) - 0.5);
    if (d * d + u * u <= s * s && !ft(i, c, l)) return !1;
  }
  return !0;
}
function Ue(i, t, e, s, o) {
  const [a, n, r, l] = [t, e, s, o].map(Math.round);
  return !ft(i, a, n) || !ft(i, r, l) ? !1 : Ea(a, n, r, l).every(({ x: c, y: d }) => ft(i, c, d));
}
function Yh(i, t) {
  switch (t.type) {
    case "projectile":
    case "zap_fx":
      return Ue(i, t.fromX, t.fromY, t.toX, t.toY);
    case "lightning_arc":
      return t.points.every((e, s) => ft(i, e.x, e.y) && (s === 0 || Ue(i, t.points[s - 1].x, t.points[s - 1].y, e.x, e.y)));
    case "attack":
    case "damage":
    case "heal":
    case "death":
    case "status_applied":
    case "boss_telegraph":
    case "boss_awake":
    case "boss_phase":
    case "boss_warded":
    case "boss_ward_broken":
    case "enemy_alert":
    case "explosion":
    case "door_toggled":
    case "ice_changed":
    case "chest_opened":
    case "gesture":
    case "brewed":
    case "trap_triggered":
    case "item_pickup":
    case "item_upgraded":
    case "gear_trigger":
    case "combo_assist":
    case "level_up":
    case "search_pulse":
    case "sconce_lit":
    case "hollow_stir":
    case "spectral_read":
    case "sign_read":
    case "strange_used":
    case "way_sensed":
    case "way_opened":
    case "meeting_answered":
    case "echo":
    case "echo_replay":
      return ft(i, t.x, t.y);
    case "region_fx":
      return t.kind === "gate_down" || t.kind === "gate_broken" || t.kind === "watcher" || ft(i, t.x, t.y);
    case "psyche":
      return t.cue === "silhouette" || t.cue === "shadow" ? ft(i, t.x, t.y) : !0;
    default:
      return !0;
  }
}
function Kh(i, t) {
  const e = (r) => Math.hypot(r[0].x - r[1].x, r[0].y - r[1].y), s = e(i), o = e(t), a = (r) => Math.atan2(r[1].y - r[0].y, r[1].x - r[0].x);
  let n = s > 4 && o > 4 ? a(t) - a(i) : 0;
  return n > Math.PI ? n -= Math.PI * 2 : n < -Math.PI && (n += Math.PI * 2), {
    dx: (t[0].x + t[1].x - i[0].x - i[1].x) / 2,
    dy: (t[0].y + t[1].y - i[0].y - i[1].y) / 2,
    zoomFactor: s > 4 && o > 4 ? s / o : 1,
    rotation: n === 0 ? 0 : n
    // never -0, so a still gesture compares equal to 0
  };
}
const ta = { lights: 16761963, exit: 8176872, chest: 13936428 };
function qh(i, t, e, s, o, a) {
  const n = new h.Group(), r = new h.MeshStandardMaterial({ color: 7037529, roughness: 0.9 }), l = new h.MeshStandardMaterial({ color: 3817286, metalness: 0.7, roughness: 0.42 }), c = new h.MeshStandardMaterial({
    color: ta[i],
    emissive: ta[i],
    emissiveIntensity: e ? 1.4 : s ? 0.35 : 0.03,
    roughness: 0.25
  }), d = (p, g, M, m, x, v = 0) => {
    const y = new h.Mesh(p, g);
    y.position.set(M, m, x), v && (y.rotation.x = v), y.castShadow = !0, y.receiveShadow = !0, n.add(y);
  };
  d(new h.BoxGeometry(0.5, 0.72, 0.06), r, 0, 0.72, 0.03), d(new h.CylinderGeometry(0.16, 0.18, 0.06, 20), l, 0, 0.8, 0.08, Math.PI / 2), d(new h.SphereGeometry(0.105, 18, 12), c, 0, 0.8, 0.09);
  for (const p of [0.42, 1.02]) for (const g of [-0.2, 0.2]) d(new h.CylinderGeometry(0.022, 0.022, 0.03, 8), l, g, p, 0.07, Math.PI / 2);
  for (let p = 0; p < t; p++) d(new h.BoxGeometry(0.06, 0.1, 0.03), c, (p - (t - 1) / 2) * 0.1, 0.52, 0.075);
  i === "chest" && (d(new h.BoxGeometry(0.36, 0.24, 0.16), l, 0, 0.2, 0.09), e ? d(new h.BoxGeometry(0.32, 0.02, 0.18), r, 0, 0.09, 0.25) : d(new h.BoxGeometry(0.05, 0.07, 0.02), c, 0, 0.2, 0.18)), n.rotation.y = Math.atan2(o, a), n.position.set(o * 0.5, 0, a * 0.5);
  const u = new h.Group();
  return u.add(n), u;
}
const Ks = 0.17, ii = () => ({
  light: Nt("cover_stone", "stone", 9079430, { roughness: 0.92 }),
  dark: Nt("cover_stone_dark", "stone", 5987680, { roughness: 0.96 })
}), qa = () => Nt("cover_iron", "metal", 4936284, { metalness: 0.7, roughness: 0.46 }), Ki = () => dt("cover_moss", () => new h.MeshStandardMaterial({ color: 4874036, roughness: 1 }));
function Ge(i) {
  return (t) => {
    const e = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return e - Math.floor(e);
  };
}
function Zh(i = 0, t = !1) {
  const e = new h.Group(), s = Ge(i), o = Nt("crate_wood", "wood", 8876111, { roughness: 0.9 }), a = Nt("crate_wood_pale", "wood", 10521190, { roughness: 0.88 }), n = Nt("crate_wood_dark", "wood", 5719343, { roughness: 0.93 }), r = dt("crate_gap", () => new h.MeshStandardMaterial({ color: 1380363, roughness: 1 })), l = qa(), c = 0.7, d = 0.62, u = c / 2;
  e.add(S(new h.BoxGeometry(c - 0.07, d - 0.06, c - 0.07), r, [0, d / 2 + 0.02, 0]));
  for (let p = 0; p < 4; p++) {
    const g = p * Math.PI / 2, M = (x, v, y, T, L, W = 0) => {
      e.add(S(x, v, [Math.cos(g) * y + Math.sin(g) * L, T, -Math.sin(g) * y + Math.cos(g) * L], [0, g, W]));
    };
    for (let x = 0; x < 4; x++) {
      const v = p * 4 + x, y = 0.112 + s(v) * 0.012;
      M(new V(c - 0.08, y, 0.03), s(v + 20) > 0.6 ? a : o, 0, 0.12 + x * 0.132, u - 0.03, (s(v + 40) - 0.5) * 0.02);
    }
    for (const x of [0.075, d - 0.035]) M(new V(c - 0.1, 0.075, 0.035), n, 0, x, u - 8e-3);
    const m = Math.atan2(d - 0.22, c - 0.2) * (p % 2 ? 1 : -1);
    M(new V(Math.hypot(d - 0.22, c - 0.2), 0.07, 0.024), n, 0, d / 2 + 0.02, u - 4e-3, m);
    for (const x of [-1, 1]) M(new Z(0.013, 8, 6), l, x * 0.21, d / 2 + 0.02 + x * Math.tan(m) * 0.21, u + 9e-3);
    M(new V(0.085, d + 0.01, 0.085), n, u - 0.03, d / 2 + 0.01, u - 0.03);
    for (const x of [0.075, d - 0.05]) M(new V(0.1, 0.1, 0.1), l, u - 0.03, x, u - 0.03);
  }
  for (let p = 0; p < 5; p++)
    e.add(S(new V(0.142, 0.035, c + 0.02), s(p + 60) > 0.5 ? a : o, [(p - 2) * 0.146, d + 0.032 + s(p + 70) * 6e-3, 0], [0, (s(p + 80) - 0.5) * 0.03, 0]));
  for (const p of [-0.22, 0.22]) {
    e.add(S(new V(c, 0.026, 0.08), n, [0, d + 0.06, p]));
    for (let g = 0; g < 5; g++) e.add(S(new Z(0.012, 8, 6), l, [(g - 2) * 0.146, d + 0.074, p]));
  }
  if (t) {
    const p = dt("crate_mimic_seam", () => new h.MeshStandardMaterial({ color: 6033167, emissive: 10425878, emissiveIntensity: 0.75, roughness: 0.4 }));
    e.add(S(new h.BoxGeometry(c - 0.02, 0.014, c - 0.02), p, [0, d + 0.01, 0]));
  }
  return Ut(e), e.rotation.y = (s(99) - 0.5) * 0.24, e;
}
function Qh(i = 0, t = ii()) {
  const e = new h.Group(), s = Ge(i);
  e.add(S(new V(0.74, 0.1, 0.74), t.dark, [0, 0.05, 0])), e.add(S(new V(0.64, 0.07, 0.64), t.light, [0, 0.135, 0])), e.add(S(new ut(0.245, 0.04, 8, 24), t.light, [0, 0.2, 0], [Math.PI / 2, 0, 0]));
  const o = new h.CylinderGeometry(0.215, 0.245, 0.74, 48, 4), a = o.attributes.position;
  for (let n = 0; n < a.count; n++) {
    const r = a.getX(n), l = a.getZ(n), c = 1 - 0.05 * (1 + Math.cos(Math.atan2(l, r) * 12));
    a.setX(n, r * c), a.setZ(n, l * c);
  }
  o.computeVertexNormals(), e.add(S(o, t.light, [0, 0.57, 0])), e.add(S(new Q(0.226, 0.23, 0.018, 24), t.dark, [0, 0.5 + s(1) * 0.12, 0])), e.add(S(new ut(0.215, 0.026, 8, 24), t.dark, [0, 0.93, 0], [Math.PI / 2, 0, 0])), e.add(S(Ht([[0.2, 0], [0.22, 0.03], [0.29, 0.08], [0.3, 0.1], [0, 0.1]], 24), t.light, [0, 0.935, 0])), e.add(S(new V(0.64, 0.085, 0.64), t.light, [0, 1.075, 0], [0, (s(2) - 0.5) * 0.06, 0]));
  for (let n = 0; n < 4; n++) {
    const r = s(n + 10) * Math.PI * 2, l = 0.36 + s(n + 20) * 0.08;
    e.add(S(new h.DodecahedronGeometry(0.03 + s(n + 30) * 0.035, 0), n % 2 ? t.dark : t.light, [Math.cos(r) * l, 0.025, Math.sin(r) * l], [r, r * 2, 0]));
  }
  return Ut(e), e;
}
const Jh = 0.56;
function tc(i = 0) {
  const t = new h.Group(), e = Ge(i), s = qa(), o = dt("brazier_coal", () => new h.MeshStandardMaterial({ color: 1840402, roughness: 1 })), a = dt("brazier_hot", () => new h.MeshStandardMaterial({ color: 14239759, emissive: 16081679, emissiveIntensity: 1.3, roughness: 0.8 }));
  t.add(S(Ht([[0, 0], [0.1, 0.01], [0.2, 0.06], [0.27, 0.15], [0.29, 0.2], [0.265, 0.2], [0.24, 0.14], [0, 0.1]], 28), s, [0, 0.36, 0])), t.add(S(new ut(0.28, 0.018, 8, 28), s, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 3; n++) {
    const r = n / 3 * Math.PI * 2 + 0.4, l = (c, d) => [Math.cos(r) * c, d, Math.sin(r) * c];
    t.add(ot(s, l(0.3, 0.02), l(0.15, 0.26), 0.02, 0.022)), t.add(ot(s, l(0.15, 0.26), l(0.27, 0.5), 0.022, 0.018)), t.add(S(new Z(0.034, 12, 8), s, l(0.3, 0.03))), t.add(S(new Z(0.028, 12, 8), s, l(0.292, 0.58)));
  }
  t.add(S(new ut(0.17, 0.013, 8, 24), s, [0, 0.24, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 16; n++) {
    const r = n * 2.4, l = 0.055 * Math.sqrt(n), c = 0.045 + e(n) * 0.02;
    t.add(S(new h.DodecahedronGeometry(c, 0), n % 3 === 0 ? o : a, [Math.cos(r) * l, 0.575 - l * 0.22, Math.sin(r) * l], [r, n, 0]));
  }
  return Ut(t), t;
}
function ec(i = ii()) {
  const t = new h.Group(), e = Nt("mirror_bronze", "metal", 9728058, { metalness: 0.76, roughness: 0.36 }), s = dt("mirror_glass", () => new h.MeshStandardMaterial({
    color: 13622760,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 8246268,
    emissiveIntensity: 0.14
  }));
  t.add(S(new V(0.68, 0.1, 0.68), i.dark, [0, 0.05, 0])), t.add(S(new h.CylinderGeometry(0.29, 0.33, 0.08, 8), i.light, [0, 0.14, 0], [0, Math.PI / 8, 0]));
  const o = new h.CylinderGeometry(0.235, 0.235, 0.84, 8, 1).toNonIndexed();
  o.computeVertexNormals(), t.add(S(o, s, [0, 0.6, 0], [0, Math.PI / 8, 0]));
  for (let a = 0; a < 8; a++) {
    const n = (a + 0.5) / 8 * Math.PI * 2;
    t.add(S(new V(0.034, 0.86, 0.034), e, [Math.cos(n) * 0.237, 0.6, Math.sin(n) * 0.237], [0, -n, 0]));
  }
  for (const a of [0.2, 0.6, 1.02]) {
    const n = a === 0.6 ? 0.245 : 0.27;
    t.add(S(new h.CylinderGeometry(n, n, a === 0.6 ? 0.03 : 0.055, 8), e, [0, a, 0], [0, Math.PI / 8, 0]));
  }
  return t.add(S(Ht([[0.24, 0], [0.2, 0.05], [0.07, 0.1], [0.05, 0.13], [0, 0.13]], 24), e, [0, 1.045, 0])), t.add(S(new Z(0.055, 14, 10), s, [0, 1.21, 0])), Ut(t), t;
}
function sc(i = 0, t = ii()) {
  const e = new h.Group(), s = Ge(i), o = 0.055;
  for (const l of [-0.24, 0.24]) {
    const c = (l < 0 ? -0.12 : 0.14) + (s(l < 0 ? 1 : 2) - 0.5) * 0.12;
    for (const [d, u] of [[-0.46, c - 8e-3], [c + 8e-3, 0.46]])
      e.add(S(new V(u - d, Ks - o, 0.44), t.dark, [(d + u) / 2, (Ks - o) / 2, l]));
  }
  const a = new h.Group(), n = (s(3) - 0.5) * 0.2, r = (l, c, d, u, p) => {
    const g = s(p + 10) * 0.01;
    a.add(S(
      new V(c - l - 0.014, o, u - d - 0.014),
      s(p + 20) > 0.7 ? t.dark : t.light,
      [(l + c) / 2, Ks - o / 2 - g, (d + u) / 2],
      [(s(p + 30) - 0.5) * 0.014, 0, (s(p + 40) - 0.5) * 0.014]
    ));
  };
  r(-0.485, 0.485, -0.485, -0.02, 0), r(-0.485, n, -0.02, 0.485, 1), r(n, 0.485, -0.02, 0.485, 2), Ut(a), a.rotation.y = Math.floor(s(4) * 4) * (Math.PI / 2), e.add(a);
  for (let l = 0; l < 6; l++) {
    const c = s(l + 50) * Math.PI * 2, d = 0.47 / Math.max(Math.abs(Math.cos(c)), Math.abs(Math.sin(c))), u = [Math.cos(c) * d, 0.02, Math.sin(c) * d];
    l < 3 ? e.add(S(new h.DodecahedronGeometry(0.026 + s(l + 60) * 0.022, 0), t.light, u, [c, l, 0])) : e.add(S(new Z(0.07 + s(l + 60) * 0.03, 10, 6), Ki(), u, [0, c, 0], [1.2, 0.35, 0.9]));
  }
  return Ut(e), e;
}
function ic(i = 0, t = ii()) {
  const e = new h.Group(), s = Ge(i), o = dt("basin_water", () => new h.MeshStandardMaterial({ color: 1785161, roughness: 0.12, metalness: 0.25 })), a = dt("basin_deep", () => new h.MeshBasicMaterial({ color: 330511, transparent: !0, opacity: 0.55, depthWrite: !1 }));
  e.add(S(new h.CircleGeometry(0.37, 32), o, [0, 0.014, 0], [-Math.PI / 2, 0, 0])), e.add(S(new h.CircleGeometry(0.23, 28), a, [0, 0.018, 0], [-Math.PI / 2, 0, 0]));
  const n = 11;
  for (let r = 0; r < n; r++) {
    const l = r / n * Math.PI * 2, c = 0.21 + s(r) * 0.025;
    e.add(S(new V(c, 0.05 + s(r + 20) * 0.014, 0.1), s(r + 40) > 0.65 ? t.dark : t.light, [Math.sin(l) * 0.405, 0.022, Math.cos(l) * 0.405], [0, l + (s(r + 60) - 0.5) * 0.08, 0]));
  }
  for (let r = 0; r < 3; r++) {
    const l = s(r + 80) * Math.PI * 2;
    e.add(S(new Z(0.05, 10, 6), Ki(), [Math.cos(l) * 0.4, 0.045, Math.sin(l) * 0.4], [0, l, 0], [1.4, 0.35, 0.9]));
  }
  return Ut(e), e;
}
function oc(i, t, e, s, o, a, n, r) {
  const l = s + Math.cos(r) * a * 0.18, c = o + Math.sin(r) * a * 0.18;
  i.add(ot(e, [s, 0, o], [l, a, c], n * 0.3, n * 0.2, 8));
  const d = [Math.sin(r) * 0.22, 0, -Math.cos(r) * 0.22];
  i.add(S(Ht([[n * 0.2, 0], [n * 0.92, -n * 0.1], [n, 0], [n * 0.88, n * 0.32], [n * 0.5, n * 0.6], [0, n * 0.7]], 16), t, [l, a, c], d));
}
function ac(i = 0) {
  const t = new h.Group(), e = Ge(i), s = dt("fungus_cap", () => new h.MeshStandardMaterial({ color: 3844541, emissive: 2282478, emissiveIntensity: 0.62, roughness: 0.5 })), o = dt("fungus_stem", () => new h.MeshStandardMaterial({ color: 11127238, emissive: 1400437, emissiveIntensity: 0.4, roughness: 0.8 }));
  for (let a = 0; a < 7; a++) {
    const n = a * 2.4 + i, r = 0.075 * Math.sqrt(a);
    oc(t, s, o, Math.cos(n) * r, Math.sin(n) * r, 0.24 - a * 0.024 + e(a) * 0.05, 0.085 - a * 6e-3 + e(a + 9) * 0.015, n);
  }
  for (let a = 0; a < 3; a++) t.add(S(new Z(0.09, 10, 6), Ki(), [Math.cos(a * 2.1 + i) * 0.12, 8e-3, Math.sin(a * 2.1 + i) * 0.12], void 0, [1.3, 0.3, 1]));
  return Ut(t), t;
}
function nc(i = 0) {
  const t = new h.Group(), e = Ge(i), s = dt("puff_sac", () => new h.MeshStandardMaterial({ color: 14271626, emissive: 12158232, emissiveIntensity: 0.26, roughness: 0.75 })), o = dt("puff_wart", () => new h.MeshStandardMaterial({ color: 9399092, roughness: 0.9 })), a = dt("puff_vent", () => new h.MeshStandardMaterial({ color: 3088656, roughness: 1 })), n = [[0, 0, 0.17], [0.2, 0.09, 0.105], [-0.14, 0.17, 0.09], [0.04, -0.2, 0.075]];
  for (const [r, [l, c, d]] of n.entries()) {
    const u = d * (0.92 + e(r) * 0.16);
    t.add(S(Ht([[0, 0], [u * 0.45, 0], [u * 0.6, u * 0.25], [u, u * 0.85], [u * 0.9, u * 1.35], [u * 0.5, u * 1.7], [u * 0.2, u * 1.76]], 20), s, [l, 0, c])), t.add(S(new Q(u * 0.24, u * 0.2, u * 0.1, 12), a, [l, u * 1.75, c]));
    const p = d > 0.1 ? 9 : 5;
    for (let g = 0; g < p; g++) {
      const M = g / p * Math.PI * 2 + r, m = g % 2 ? 1.3 : 0.95, x = u * (g % 2 ? 0.9 : 0.98);
      t.add(S(new Z(u * 0.12, 8, 6), o, [l + Math.cos(M) * x, u * m, c + Math.sin(M) * x]));
    }
  }
  return Ut(t), t;
}
const rc = -0.44, ea = Math.PI * 0.48, xi = 3, Fs = 1.02, ls = 0.86;
function lc(i, t) {
  const e = new Ie(), s = t ? 0.33 : 0.29;
  for (const o of [-1, 1]) {
    e.add(bt(0.18, 0.13, s + 0.05, 0.02, 1, o + 2), [o * 0.455, 0.065, 0]);
    let a = 0.13;
    const n = [0.3 + i(o + 3) * 0.05, 0.3 + i(o + 7) * 0.05];
    [n[0], n[1], 0.93 - n[0] - n[1]].forEach((l, c) => {
      e.add(bt(0.13 + c % 2 * 0.018, l - 8e-3, s - (c % 2 ? 0 : 0.02), 0.016, 1, c + o * 5 + 9), [o * (0.47 - c % 2 * 4e-3), a + l / 2, 0]), a += l;
    });
  }
  e.add(new h.BoxGeometry(1.02, 0.13, s - 0.05), [0, 1.135, 0]);
  for (const o of [-2, -1, 1, 2])
    e.add(bt(0.205, 0.18, s, 0.016, 0.9, o + 20), [o * 0.205 + Math.sign(o) * 0.012, 1.145 + i(o + 30) * 6e-3, 0], [0, 0, -o * 0.055]);
  return e.add(bt(0.17, 0.25, s + 0.05, 0.02, 0.76, 31), [0, 1.165, 0]), e.done();
}
function hc(i, t) {
  const e = Te(t * 17 + (i === "boss" ? 5 : i === "locked" ? 11 : 0)), s = i === "boss", o = new Ie(), a = new Ie(), n = Fs / 2 + 0.02, r = 0.44;
  o.add(new h.BoxGeometry(ls - 0.02, Fs - 0.03, 0.03), [r, n, 0]);
  const l = Array.from({ length: 5 }, (x, v) => 1 + (e(v) - 0.5) * 0.36), c = l.reduce((x, v) => x + v, 0);
  let d = r - ls / 2;
  l.forEach((x, v) => {
    const y = x / c * ls, T = e(v + 10) * 0.022;
    o.add(bt(y - 8e-3, Fs - T, 0.074 + e(v + 20) * 0.012, 0.012, 1, v * 3 + t), [d + y / 2, n + T / 2, 0]), d += y;
  });
  for (const x of [0.16, 0.9]) o.add(bt(ls - 0.05, 0.085, 0.118, 0.012, 1, x * 10), [r, x, 0], [0, 0, (e(x * 50) - 0.5) * 0.012]);
  const u = 0.58, p = ls - 0.16;
  o.add(bt(Math.hypot(u, p), 0.07, 0.106, 0.012, 1, 40), [r, 0.53, 0], [0, 0, Math.atan2(u, p)]);
  const g = s ? [0.27, 0.53, 0.79] : [0.29, 0.77], M = s ? 0.085 : 0.06;
  for (const x of g) {
    a.add(bt(0.68, M, 0.132, 8e-3), [0.36, x, 0]), a.add(bt(M * 0.95, M * 0.95, 0.13, 8e-3), [0.71, x, 0], [0, 0, Math.PI / 4]), a.add(new h.CylinderGeometry(0.026, 0.026, M + 0.05, 6), [0, x, 0.04]);
    for (const v of [0.14, 0.38, 0.62])
      for (const y of [-1, 1]) a.add(new h.ConeGeometry(0.021, 0.018, 4), [v, x, y * 0.073], [y * Math.PI / 2, 0, 0]);
  }
  if (a.add(bt(0.085, 0.16, 0.128, 0.01), [0.77, 0.53, 0]), i === "wood") for (const x of [-1, 1]) a.add(new h.TorusGeometry(0.044, 0.01, 5, 10), [0.77, 0.5, x * 0.078], [x * -0.16, 0, 0]);
  let m = null;
  if (i === "locked") {
    a.add(bt(0.84, 0.07, 0.17, 0.01), [r, 0.53, 0]);
    for (const x of [-1, 1]) a.add(new h.TorusGeometry(0.05, 0.013, 5, 6, Math.PI), [r, 0.55, x * 0.105]);
    m = new Ie(), m.add(bt(0.165, 0.15, 0.26, 0.022), [r, 0.475, 0]);
    for (const x of [-1, 1]) a.add(new h.BoxGeometry(0.034, 0.062, 0.012), [r, 0.468, x * 0.132]);
  } else if (s) {
    a.add(bt(0.07, Fs - 0.06, 0.126, 0.01), [r, n, 0]), m = new Ie();
    for (const x of [-1, 1])
      a.add(new h.CylinderGeometry(0.18, 0.2, 0.03, 8), [r, 0.53, x * 0.078], [x * Math.PI / 2, 0, 0]), m.add(new h.OctahedronGeometry(0.115, 0).scale(1, 1.3, 0.4), [r, 0.53, x * 0.1]);
  }
  return { frame: lc(e, s), wood: o.done(), iron: a.done(), lock: m?.done() ?? null };
}
const sa = /* @__PURE__ */ new Map();
function cc(i, t) {
  const e = Te(t * 23 + 3), s = new Ie();
  for (const o of [-1, 1]) {
    const a = o * 0.145;
    if (i === "sewers") {
      for (let n = 0; n < 5; n++) s.add(new h.ConeGeometry(0.035 + e(n) * 0.02, 0.1 + e(n + 9) * 0.12, 5, 1, !0), [-0.42 + n * 0.2 + e(n + 4) * 0.06, 1.05, a], [Math.PI, 0, 0]);
      for (const n of [-1, 1]) s.add(new h.IcosahedronGeometry(0.08, 0).scale(1, 0.6, 0.6), [n * 0.45, 0.13, o * 0.165]);
    } else if (i === "prison") {
      for (const n of [-1, 1]) for (const r of [0.36, 0.82]) s.add(new h.BoxGeometry(0.15, 0.045, 0.03), [n * 0.465, r, o * 0.15]);
      for (let n = 0; n < 2; n++) s.add(new h.TorusGeometry(0.034, 0.01, 3, 4), [0.465, 0.77 - n * 0.055, o * 0.175], [0, n % 2 ? Math.PI / 2 : 0, 0]);
    } else if (i === "caves")
      [[-0.47, 0.2, 0], [0.46, 0.9, 0], [0.3, 1.2, 0]].forEach(([r, l], c) => {
        for (let d = -1; d <= 1; d++) s.add(new h.OctahedronGeometry(0.035, 0).scale(0.8, 2.1 - Math.abs(d) * 0.7 + e(c * 3 + d + 5) * 0.4, 0.8), [r + d * 0.035, l + 0.03, o * 0.15], [o * 0.5, 0, -d * 0.45]);
      });
    else if (i === "metropolis") {
      for (const n of [-1, 1]) for (const r of [0.17, 0.98]) s.add(new h.BoxGeometry(0.17, 0.04, 0.03), [n * 0.465, r, o * 0.15]);
      s.add(new h.OctahedronGeometry(0.06, 0).scale(1, 1.2, 0.4), [0, 1.175, o * 0.175]);
    } else
      [[-0.47, 0.3, 0.3], [-0.45, 0.42, -0.5], [0.47, 0.62, -0.25], [0.45, 0.75, 0.55], [0.2, 1.15, 0.9]].forEach(([r, l, c], d) => s.add(new h.OctahedronGeometry(0.05, 0).scale(0.2, 1.5 + e(d) * 0.5, 0.2), [r, l, o * 0.146], [0, 0, c]));
  }
  return s.done();
}
const ia = /* @__PURE__ */ new Map(), dc = (i) => dt(`door_dressing_${i}`, () => i === "sewers" ? new h.MeshStandardMaterial({ color: 5073717, roughness: 1 }) : i === "prison" ? new h.MeshStandardMaterial({ color: 9062954, roughness: 0.85, metalness: 0.3 }) : i === "caves" ? new h.MeshStandardMaterial({ color: 9141232, emissive: 5981656, emissiveIntensity: 0.55, roughness: 0.25 }) : i === "metropolis" ? new h.MeshStandardMaterial({ color: 14199103, roughness: 0.35, metalness: 0.6, emissive: 7031312, emissiveIntensity: 0.25 }) : new h.MeshStandardMaterial({ color: 16742954, emissive: 16730640, emissiveIntensity: 1.2, roughness: 0.6 }));
function uc(i, t = 0, e, s) {
  const o = (Math.floor(t) % xi + xi) % xi, a = `${i}${o}`;
  let n = sa.get(a);
  n || sa.set(a, n = hc(i, o));
  const r = i === "boss", l = r ? Nt("door_wood_boss", "wood", 7034188, { roughness: 0.78, emissive: 2364948, emissiveIntensity: 0.26 }) : i === "locked" ? Nt("door_wood_locked", "wood", 9662024, { roughness: 0.8, emissive: 2234126, emissiveIntensity: 0.22 }) : Nt("door_wood", "wood", 11043416, { roughness: 0.8, emissive: 2497040, emissiveIntensity: 0.24 }), c = Nt("door_iron", "metal", 7699850, { metalness: 0.52, roughness: 0.44, emissive: 1777704, emissiveIntensity: 0.22 }), d = new h.Group();
  if (d.add(new h.Mesh(n.frame, e ?? Nt("door_stone", "stone", 10462120, { roughness: 0.85, emissive: 1580066, emissiveIntensity: 0.2 }))), s) {
    const p = `${s}${o}`;
    let g = ia.get(p);
    g || ia.set(p, g = cc(s, o)), d.add(new h.Mesh(g, dc(s)));
  }
  const u = new h.Group();
  if (u.position.x = rc, u.add(new h.Mesh(n.wood, l), new h.Mesh(n.iron, c)), n.lock) {
    const p = r ? dt("door_seal", () => new h.MeshStandardMaterial({ color: 16281969, emissive: 14427686, emissiveIntensity: 1.1, roughness: 0.3 })) : dt("door_brass", () => new h.MeshStandardMaterial({ color: 14724424, emissive: 11817737, emissiveIntensity: 0.4, metalness: 0.55, roughness: 0.36 }));
    u.add(new h.Mesh(n.lock, p));
  }
  return d.add(u), { root: d, hinge: u };
}
function pc() {
  const i = new Ie();
  i.add(new h.BoxGeometry(0.32, 0.46, 0.03), [0, 0.01, 0.02]).tint(0, 1316634);
  let t = i.count;
  for (const s of [-1, 1])
    i.add(bt(0.075, 0.23, 0.115, 0.012), [s * 0.192, -0.125, 0]), i.add(bt(0.085, 0.2, 0.115, 0.012), [s * 0.19, 0.095, 0]), i.add(bt(0.1, 0.15, 0.115, 0.012), [s * 0.142, 0.235, 0], [0, 0, s * 0.72]);
  i.add(bt(0.11, 0.13, 0.135, 0.014, 0.8), [0, 0.285, 0]), i.add(bt(0.5, 0.075, 0.17, 0.014), [0, -0.265, 0.02]), i.tint(t, 9278102), t = i.count, i.add(new h.CylinderGeometry(0.022, 0.026, 0.11, 7), [0.06, -0.175, 0.07]), i.add(new h.CylinderGeometry(0.03, 0.05, 0.018, 7), [0.06, -0.222, 0.06]), i.tint(t, 12168588);
  const e = i.done();
  return e.userData.shared = !1, e;
}
function H(i, t, e = 0.85, s = 0, o = {}) {
  return dt(`npc_${i}`, () => Fa(new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s, ...o }), 11056320, 0.26));
}
function Wt(i, t, e = 1.6) {
  return dt(`npc_glow_${i}`, () => {
    const s = new h.MeshStandardMaterial({ color: t, emissive: t, emissiveIntensity: e, roughness: 0.4 });
    return s.userData.noAo = !0, s;
  });
}
function ie(i) {
  const t = new h.Group(), e = i.h ?? 0.62, s = i.w ?? 0.15, o = i.hem ?? 0.22, a = i.hunch ?? 0, n = i.sleeve ?? i.coat;
  t.add(
    S(
      xs(
        [
          [o, 0],
          [o * 0.93, 0.08],
          [s * 1.08, e * 0.5],
          [s * 1.02, e * 0.8],
          [s * 0.95, e],
          [0.055, e + 0.05]
        ],
        i.folds ?? 8,
        0.03
      ),
      i.coat,
      [0, 0, -a * 0.3]
    )
  ), t.add(S(new Z(s * 0.98, 16, 10), i.coat, [0, e - 0.03, -a * 0.2], void 0, [1.05, 0.45, 0.78]));
  const r = e + 0.14;
  t.add(S(new Z(0.092, 16, 12), i.skin, [0, r, a], void 0, [0.92, 1.05, 0.96]));
  const l = [s + 0.01, e - 0.04, 0], c = i.raiseR ? [s + 0.07, e - 0.14, 0.1] : [s + 0.04, e - 0.22, 0.05], d = i.raiseR ? [s + 0.08, e - 0.08, 0.2] : [s + 0.02, e - 0.34, 0.15], u = [-s - 0.01, e - 0.04, 0], p = [-s - 0.04, e - 0.22, 0.05], g = [-s - 0.02, e - 0.34, 0.15];
  return t.add(ot(n, l, c, 0.048, 0.042), ot(n, c, d, 0.042, 0.05)), t.add(ot(n, u, p, 0.048, 0.042), ot(n, p, g, 0.042, 0.05)), t.add(S(new Z(0.034, 10, 8), i.skin, d), S(new Z(0.034, 10, 8), i.skin, g)), { body: t, headY: r, handR: d, handL: g };
}
function Fe(i, t, e, s, o = 0.034, a = 0.012) {
  i.add(S(new Z(a, 8, 6), s, [o, t, e]), S(new Z(a, 8, 6), s, [-o, t, e]));
}
function oa(i, t, e, s = 8e-3) {
  return ot(i, t, e, s, s * 0.4, 5);
}
function Vt(i, t, e = [], s = 0.62) {
  const o = new h.Group();
  return o.name = `npc:${i}`, o.add(Ba(s)), Ut(t.body, e), o.add(t.body), o.userData.idle = !0, se(o);
}
function qi(i, t) {
  i.userData.glow = t, i.userData.glowBaseScale = t.scale.clone();
}
function fc(i, t) {
  const e = i.userData.glow, s = i.userData.glowBaseScale;
  e && s && e.scale.copy(s).multiplyScalar(t);
}
function Za() {
  const i = H("drowned_coat", 2502703, 0.62), t = H("drowned_skin", 8227974, 0.55), e = ie({ coat: i, skin: t, h: 0.6, w: 0.14, hem: 0.2, hunch: 0.05, raiseR: !0, folds: 6 }), s = e.body, o = e.headY, a = H("drowned_hat", 1711902, 0.55);
  s.add(S(Ht([[0.2, -0.02], [0.17, 0], [0.1, 0.012], [0.085, 0.02]], 22), a, [0, o + 0.07, 0.05], [0.12, 0, 0])), s.add(S(Ht([[0.085, 0], [0.08, 0.07], [0.06, 0.1], [1e-3, 0.105]], 18), a, [0, o + 0.08, 0.04], [0.12, 0, 0])), Fe(s, o + 0, 0.13, Wt("drowned_eye", 10477768, 1.3), 0.03, 0.01);
  const n = H("drowned_weed", 3099184, 0.7);
  for (let M = 0; M < 7; M++) {
    const m = -1.2 + M * 0.4, x = Math.sin(m) * 0.18, v = Math.cos(m) * 0.18 + 0.04;
    s.add(oa(n, [x, o + 0.06, v], [x * 1.05, o - 0.08 - M % 3 * 0.05, v * 1.04]));
  }
  for (let M = 0; M < 5; M++) {
    const m = -0.14 + M * 0.07;
    s.add(oa(n, [m, 0.56, -0.06 - Math.abs(m) * 0.3], [m * 1.1, 0.36 - M % 2 * 0.08, -0.1]));
  }
  s.add(S(new ut(0.15, 0.014, 6, 24), H("drowned_rope", 5917236, 0.95), [0, 0.32, 0], [Math.PI / 2, 0, 0], [1, 0.88, 1]));
  const r = H("drowned_pole", 3812642, 0.9), [l, , c] = e.handR;
  s.add(ot(r, [l, 0.02, c], [l, 1.18, c], 0.017, 0.013));
  const d = H("drowned_iron", 3947062, 0.5, 0.65);
  s.add(S(new ut(0.06, 9e-3, 6, 14, Math.PI * 1.2), d, [l + 0.055, 1.17, c], [0, 0, Math.PI * 0.85]));
  const u = new h.Group();
  u.position.set(l + 0.11, 1, c);
  for (const M of Oi(d, [0, 0.17, 0], [0, 0.08, 0], 0.012, 3e-3)) u.add(M);
  u.add(S(new Ct(0.055, 0.04, 6), d, [0, 0.07, 0])), u.add(S(new Q(0.05, 0.045, 0.012, 6), d, [0, -0.045, 0]));
  for (let M = 0; M < 4; M++) {
    const m = M / 4 * Math.PI * 2 + Math.PI / 4;
    u.add(ot(d, [Math.cos(m) * 0.045, -0.04, Math.sin(m) * 0.045], [Math.cos(m) * 0.048, 0.05, Math.sin(m) * 0.048], 5e-3));
  }
  u.add(
    S(
      new Q(0.04, 0.038, 0.085, 10),
      dt("npc_drowned_glass", () => {
        const M = new h.MeshStandardMaterial({ color: 12568736, transparent: !0, opacity: 0.35, roughness: 0.15, depthWrite: !1 });
        return M.userData.noAo = !0, M;
      }),
      [0, 0, 0]
    )
  );
  const p = S(new Z(0.022, 10, 8), Wt("drowned_flame", 14205040, 2.4), [0, -5e-3, 0], void 0, [1, 1.5, 1]);
  u.add(p), s.add(u);
  const g = Vt("Drowned Lamplighter", e, [u]);
  return qi(g, p), g.add(
    S(
      new h.CircleGeometry(0.3, 20),
      dt("npc_drowned_puddle", () => {
        const M = new h.MeshStandardMaterial({ color: 1712678, transparent: !0, opacity: 0.5, roughness: 0.05, metalness: 0.2, depthWrite: !1 });
        return M.userData.noAo = !0, M;
      }),
      [0.03, 6e-3, 0.04],
      [-Math.PI / 2, 0, 0],
      [1.2, 0.85, 1]
    )
  ), g;
}
function mc() {
  const i = H("rod_robe", 3814214, 0.88), t = H("rod_skin", 12098176, 0.75), e = ie({ coat: i, skin: t, h: 0.64, w: 0.14, hem: 0.21, folds: 9 }), s = e.body, o = e.headY;
  s.add(S(new Z(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), i, [0, o + 0.02, -0.02], [-0.35, 0, 0], [1, 1.1, 1.1])), s.add(S(new Ct(0.05, 0.12, 10), i, [0, o + 0.1, -0.12], [-1.1, 0, 0])), Fe(s, o + 5e-3, 0.08, H("rod_eye", 1118481, 0.3), 0.03, 9e-3), s.add(S(new Ct(0.05, 0.12, 10), H("rod_beard", 9210244, 0.95), [0, o - 0.08, 0.07], [Math.PI + 0.25, 0, 0]));
  const a = H("rod_leather", 4863012, 0.8);
  s.add(S(new V(0.03, 0.5, 0.02), a, [0, 0.47, 0.11], [0.2, 0, 0.62])), s.add(S(new Q(0.05, 0.045, 0.32, 12), a, [0.04, 0.56, -0.16], [0.25, 0, -0.35])), [12730636, 959977, 8141549, 6660877].forEach((M, m) => {
    const x = 0.04 + (m - 1.5) * 0.018;
    s.add(ot(H("rod_wood", 5980976, 0.7), [x + 0.02, 0.66, -0.2], [x + 0.1, 0.86, -0.25], 7e-3, 6e-3)), s.add(S(new Z(0.012, 8, 6), Wt(`rod_tip_${m}`, M, 0.9), [x + 0.1, 0.865, -0.25]));
  });
  const [r, l, c] = e.handR;
  s.add(ot(H("rod_wood", 5980976, 0.7), [r - 0.02, l - 0.02, c - 0.02], [r + 0.05, l + 0.2, c + 0.1], 9e-3, 7e-3)), s.add(S(new Z(0.018, 10, 8), Wt("rod_live", 9684477, 1.8), [r + 0.05, l + 0.21, c + 0.1]));
  const d = H("rod_iron", 4934479, 0.45, 0.75), [u, p, g] = e.handL;
  s.add(S(new ut(0.04, 0.012, 6, 14), d, [u, p + 0.05, g - 0.03], [Math.PI / 2 - 0.4, 0, 0]));
  for (const M of Oi(d, [u, p + 0.02, g - 0.03], [u - 0.02, p - 0.12, g - 0.02], 0.016, 4e-3)) s.add(M);
  return Vt("Exiled Rodwright", e);
}
function gc() {
  const i = new h.Group(), t = H("ogre_skin", 7305813, 0.78), e = H("ogre_apron", 4861984, 0.82), s = H("ogre_cloth", 3947059, 0.95);
  i.add(ot(s, [0.11, 0, 0], [0.12, 0.32, 0], 0.075, 0.08), ot(s, [-0.11, 0, 0], [-0.12, 0.32, 0], 0.075, 0.08)), i.add(S(new V(0.13, 0.06, 0.18), H("ogre_boot", 2760986, 0.8), [0.11, 0.03, 0.03]), S(new V(0.13, 0.06, 0.18), H("ogre_boot", 2760986, 0.8), [-0.11, 0.03, 0.03])), i.add(S(new Z(0.26, 20, 14), t, [0, 0.55, 0.02], void 0, [1.05, 1, 0.9])), i.add(S(new Z(0.22, 18, 12), t, [0, 0.78, -0.02], void 0, [1.25, 0.8, 0.9])), i.add(S(Ht([[0.27, 0], [0.275, 0.2], [0.25, 0.42], [0.18, 0.55]], 24, -Math.PI * 0.42, Math.PI * 0.84), e, [0, 0.33, 0.03])), i.add(S(new V(0.12, 0.08, 0.02), H("ogre_soot", 2365972, 0.9), [0.06, 0.45, 0.28], [-0.15, 0, 0]));
  const o = 0.98;
  i.add(S(new Z(0.12, 16, 12), t, [0, o, 0.08], void 0, [1.05, 0.95, 1])), i.add(S(new V(0.2, 0.04, 0.08), t, [0, o + 0.04, 0.16], [0.25, 0, 0])), Fe(i, o + 0.01, 0.19, Wt("ogre_eye", 16757575, 0.6), 0.045, 0.012);
  const a = H("ogre_tusk", 15260864, 0.45);
  i.add(S(new Ct(0.018, 0.07, 8), a, [0.045, o - 0.06, 0.18], [-0.3, 0, -0.2]), S(new Ct(0.018, 0.07, 8), a, [-0.045, o - 0.06, 0.18], [-0.3, 0, 0.2])), i.add(ot(t, [0.28, 0.84, 0], [0.36, 0.6, 0.06], 0.085, 0.07), ot(t, [0.36, 0.6, 0.06], [0.3, 0.5, 0.2], 0.07, 0.065)), i.add(ot(t, [-0.28, 0.84, 0], [-0.36, 0.6, 0.04], 0.085, 0.07), ot(t, [-0.36, 0.6, 0.04], [-0.38, 0.4, 0.1], 0.07, 0.065)), i.add(S(new Z(0.07, 12, 10), t, [0.3, 0.5, 0.2]), S(new Z(0.07, 12, 10), t, [-0.38, 0.38, 0.1]));
  const n = H("ogre_haft", 4863782, 0.85), r = H("ogre_steel", 5592924, 0.4, 0.8);
  i.add(ot(n, [0.3, 0.42, 0.22], [0.3, 0.92, 0], 0.022, 0.02)), i.add(S(new V(0.22, 0.11, 0.11), r, [0.3, 0.96, -0.02], [0.45, 0, 0])), i.add(S(new Q(0.075, 0.08, 0.1, 14), e, [-0.37, 0.47, 0.08], [0.2, 0, -0.1]));
  const l = new h.Group();
  l.position.set(-0.42, 0, 0.32), l.add(S(new V(0.16, 0.12, 0.12), r, [0, 0.06, 0])), l.add(S(new V(0.09, 0.1, 0.07), r, [0, 0.16, 0])), l.add(S(new V(0.26, 0.07, 0.12), r, [0.02, 0.24, 0])), l.add(S(new Ct(0.05, 0.12, 10), r, [0.2, 0.24, 0], [0, 0, -Math.PI / 2])), l.add(S(new Z(0.014, 6, 5), Wt("ogre_ember", 16742954, 2.2), [-0.03, 0.28, 0.02])), l.add(S(new Z(0.01, 6, 5), Wt("ogre_ember", 16742954, 2.2), [0.04, 0.28, -0.02])), i.add(l);
  const c = Vt("Ogre Smith", { body: i }, [l], 0.9);
  return c.userData.glow = null, c;
}
function wc() {
  const i = H("broker_coat", 2824748, 0.6), t = H("broker_skin", 10259066, 0.7), e = ie({ coat: i, skin: t, h: 0.7, w: 0.13, hem: 0.17, folds: 5 }), s = e.body, o = e.headY, a = H("broker_gold", 13214282, 0.3, 0.85);
  s.add(S(new V(0.012, 0.6, 0.012), a, [0.035, 0.36, 0.125], [0.12, 0, 0])), s.add(S(new V(0.012, 0.6, 0.012), a, [-0.035, 0.36, 0.125], [0.12, 0, 0])), s.add(S(new V(0.07, 0.22, 0.02), H("broker_vest", 7020330, 0.55), [0, 0.56, 0.125]));
  const n = H("broker_mask", 15327958, 0.25);
  s.add(S(new Z(0.088, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), n, [0, o, 0.018], [Math.PI / 2 - 0.1, 0, 0], [0.98, 0.6, 1.08]));
  const r = H("broker_ink", 1708050, 0.4);
  s.add(S(new ut(0.04, 7e-3, 6, 16, Math.PI * 0.9), r, [0, o - 0.022, 0.085], [0, 0, Math.PI * 1.05], [1.2, 0.8, 1])), s.add(S(new V(0.03, 6e-3, 0.01), r, [0.033, o + 0.025, 0.088], [0, 0, -0.25]), S(new V(0.03, 6e-3, 0.01), r, [-0.033, o + 0.025, 0.088], [0, 0, 0.25]));
  const l = H("broker_hat", 1380373, 0.5);
  s.add(S(new Q(0.13, 0.13, 0.012, 22), l, [0, o + 0.08, 0])), s.add(S(new Q(0.078, 0.072, 0.17, 20), l, [0, o + 0.17, 0])), s.add(S(new Q(0.074, 0.074, 0.025, 20), a, [0, o + 0.105, 0]));
  const [c, d, u] = e.handR;
  s.add(ot(H("broker_cane", 1709078, 0.35, 0.2), [c + 0.02, 0, u + 0.06], [c, d + 0.02, u], 9e-3, 0.011)), s.add(S(new Z(0.026, 12, 10), a, [c, d + 0.04, u])), s.add(S(new Z(0.05, 12, 10), H("broker_purse", 4864546, 0.8), [-0.15, 0.32, 0.06], void 0, [1, 1.2, 0.8])), s.add(S(new Z(0.014, 8, 6), a, [-0.15, 0.38, 0.1]));
  const [p, g, M] = e.handL;
  return s.add(S(new Q(0.02, 0.02, 4e-3, 14), a, [p, g + 0.04, M + 0.02], [Math.PI / 2, 0, 0.3])), Vt("Grinning Broker", e);
}
function yc() {
  const i = H("sluice_oilskin", 4147758, 0.42), t = H("sluice_skin", 12753532, 0.75), e = ie({ coat: i, skin: t, h: 0.58, w: 0.17, hem: 0.23, folds: 5 }), s = e.body, o = e.headY;
  s.add(S(Ht([[0.1, 0], [0.098, 0.05], [0.075, 0.09], [1e-3, 0.1]], 18), i, [0, o + 0.04, -0.01], [-0.12, 0, 0])), s.add(S(Ht([[0.19, -0.035], [0.15, -0.012], [0.1, 0], [0.09, 5e-3]], 22), i, [0, o + 0.045, -0.04], [-0.28, 0, 0], [1, 1, 1.18])), Fe(s, o + 5e-3, 0.086, H("sluice_eye", 1118481, 0.3), 0.032, 9e-3), s.add(S(new Z(0.06, 12, 8), H("sluice_beard", 7031346, 0.95), [0, o - 0.06, 0.06], void 0, [1.1, 0.8, 0.8]));
  const a = H("sluice_rubber", 2040609, 0.35);
  s.add(S(new Q(0.24, 0.235, 0.14, 24), a, [0, 0.07, 0])), s.add(S(new ut(0.175, 0.02, 6, 24), H("sluice_belt", 3811868, 0.7), [0, 0.34, 0], [Math.PI / 2, 0, 0])), s.add(S(new V(0.05, 0.04, 0.02), H("sluice_brass", 11897402, 0.35, 0.8), [0, 0.34, 0.18]));
  const n = H("sluice_iron", 4867136, 0.5, 0.7), [r, l, c] = e.handR;
  return s.add(ot(n, [r, l, c], [r - 0.08, l + 0.5, c - 0.3], 0.016)), s.add(ot(n, [r - 0.16, l + 0.5, c - 0.3], [r + 0, l + 0.5, c - 0.3], 0.014)), s.add(S(new V(0.05, 0.05, 0.05), n, [r + 5e-3, l - 0.03, c + 0.02])), s.add(S(new ut(0.035, 6e-3, 6, 14), n, [-0.17, 0.3, 0.08], [0, 1.2, 0])), Vt("Sluice Warden", e);
}
function Mc() {
  const i = H("widow_dress", 1512474, 0.7), t = H("widow_skin", 13351080, 0.7), e = ie({ coat: i, skin: t, h: 0.6, w: 0.12, hem: 0.24, folds: 11 }), s = e.body, o = e.headY, a = dt("npc_widow_veil", () => Fa(new h.MeshStandardMaterial({ color: 854799, transparent: !0, opacity: 0.78, depthWrite: !1, roughness: 0.9, side: h.DoubleSide }), 11056320, 0.2));
  s.add(S(xs([[0.16, o - 0.2], [0.12, o - 0.05], [0.1, o + 0.06], [0.04, o + 0.11]], 9, 0.012, 22), a)), s.add(S(new Q(0.06, 0.07, 0.03, 16), i, [0, o + 0.1, 0])), s.add(S(new ut(0.075, 0.012, 6, 20), H("widow_lace", 4867664, 0.95), [0, 0.6, 0.01], [Math.PI / 2, 0, 0])), s.add(S(new Z(0.016, 10, 8), H("widow_cameo", 14207152, 0.4), [0, 0.55, 0.12], void 0, [1, 1.2, 0.5]));
  const n = H("widow_iron", 5985356, 0.45, 0.75);
  s.add(S(new ut(0.05, 7e-3, 6, 16), n, [-0.13, 0.32, 0.12], [0.3, 0.6, 0]));
  for (let p = 0; p < 3; p++) s.add(S(new V(0.012, 0.07, 6e-3), n, [-0.13 + (p - 1) * 0.03, 0.26, 0.15], [0, 0, (p - 1) * 0.3]));
  const [r, l, c] = e.handR;
  s.add(S(new Q(0.04, 0.035, 0.012, 14), n, [r - 0.06, l + 0.02, c + 0.04])), s.add(S(new Q(0.014, 0.016, 0.06, 10), H("widow_wax", 15261896, 0.6), [r - 0.06, l + 0.055, c + 0.04]));
  const d = S(new Z(0.012, 8, 6), Wt("widow_flame", 16760944, 2.6), [r - 0.06, l + 0.1, c + 0.04], void 0, [1, 1.7, 1]);
  s.add(d);
  const u = Vt("Turnkey's Widow", e, [d]);
  return qi(u, d), u;
}
function xc() {
  const i = H("carto_coat", 4864554, 0.88), t = H("carto_skin", 13149318, 0.75), e = ie({ coat: i, skin: t, h: 0.58, w: 0.14, hem: 0.19, hunch: 0.06, folds: 7 }), s = e.body, o = e.headY;
  s.add(S(Ht([[0.1, 0], [0.095, 0.04], [0.06, 0.07], [1e-3, 0.075]], 18), H("carto_cap", 2898490, 0.9), [0, o + 0.05, 0.05], [0.15, 0, 0.1])), s.add(ot(H("carto_quill", 15262416, 0.6), [0.07, o + 0.08, 0.02], [0.16, o + 0.24, -0.08], 6e-3, 0.014, 6));
  const a = H("carto_brass", 11570506, 0.35, 0.8);
  s.add(S(new ut(0.02, 4e-3, 6, 14), a, [0.03, o + 0.01, 0.14]), S(new ut(0.02, 4e-3, 6, 14), a, [-0.03, o + 0.01, 0.14])), s.add(S(new Z(0.07, 12, 8), H("carto_hair", 11841188, 0.95), [0, o - 0.02, 0], void 0, [1.3, 0.55, 1.1]));
  const n = H("carto_leather", 6177064, 0.8);
  s.add(S(new V(0.24, 0.26, 0.12), n, [0, 0.5, -0.17], [0.15, 0, 0]));
  for (let g = 0; g < 3; g++) s.add(S(new Q(0.03, 0.03, 0.32, 12), H("carto_case", 3812386, 0.6), [-0.07 + g * 0.07, 0.72, -0.2], [0.2, 0, 0.12 * (g - 1)]));
  s.add(S(new V(0.03, 0.4, 0.015), n, [0.09, 0.48, 0.05], [0.1, 0, 0]), S(new V(0.03, 0.4, 0.015), n, [-0.09, 0.48, 0.05], [0.1, 0, 0]));
  const r = H("carto_paper", 14207136, 0.9, 0, { side: h.DoubleSide }), [l, c, d] = e.handR, [u, , p] = e.handL;
  return s.add(S(new h.PlaneGeometry(Math.abs(l - u) + 0.04, 0.16), r, [(l + u) / 2, c + 0.03, (d + p) / 2 + 0.03], [-0.9, 0, 0])), s.add(S(new Q(0.018, 0.018, 0.17, 10), r, [l + 0.02, c + 0.03, d + 0.03], [0.67, 0, 0])), s.add(S(new V(0.05, 4e-3, 0.04), H("carto_ink", 7027242, 0.9), [l - 0.08, c + 0.05, d + 0.05], [-0.9, 0, 0.3])), Vt("Lost Cartographer", e);
}
function bc() {
  const i = H("fencer_coat", 5919824, 0.75), t = H("fencer_skin", 11049616, 0.7), e = ie({ coat: i, skin: t, h: 0.66, w: 0.13, hem: 0.18, folds: 6, raiseR: !0 }), s = e.body, o = e.headY, a = H("fencer_hair", 14209736, 0.9);
  s.add(S(new Z(0.096, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [0, o + 0.02, -0.02], [-0.5, 0, 0], [1.05, 1, 1.15])), s.add(ot(a, [0, o + 0.02, -0.09], [0, o - 0.16, -0.13], 0.03, 0.012, 8));
  for (const d of [-0.05, 0.05]) s.add(ot(a, [d, o + 0.06, 0.03], [d * 1.6, o - 0.04, 0.02], 0.016, 6e-3, 6));
  s.add(S(new V(6e-3, 0.05, 4e-3), H("fencer_scar", 7023146, 0.7), [0.046, o - 0.04, 0.077], [0, 0, 0.3])), Fe(s, o + 5e-3, 0.085, Wt("fencer_eye", 16752736, 0.5), 0.03, 9e-3), s.add(S(xs([[0.16, 0.3], [0.15, 0.45], [0.13, 0.62]], 5, 0.02, 18), H("fencer_cape", 2761762, 0.85), [-0.04, 0, -0.03], [0, 0.4, 0], [0.8, 1, 0.9]));
  for (let d = 0; d < 5; d++) {
    const u = 1.6 + d * 0.35;
    s.add(S(new Z(9e-3, 6, 5), Wt("fencer_ember", 16738858, 2), [-0.04 + Math.cos(u) * 0.13, 0.3, Math.sin(u) * -0.12]));
  }
  s.add(S(new Q(0.07, 0.085, 0.07, 18, 1, !0), i, [0, 0.69, 0])), s.add(S(new ut(0.14, 0.018, 6, 24), H("fencer_sash", 8003359, 0.7), [0, 0.38, 0], [Math.PI / 2 + 0.15, 0, 0]));
  const n = H("fencer_steel", 13159634, 0.22, 0.9), [r, l, c] = e.handR;
  return s.add(S(new ut(0.035, 5e-3, 6, 14, Math.PI * 1.3), n, [r, l + 0.02, c + 0.02], [0, Math.PI / 2, 0])), s.add(ot(n, [r, l + 0.02, c + 0.02], [r - 0.08, l + 0.62, c + 0.28], 6e-3, 3e-3, 6)), s.add(S(new Z(0.016, 8, 6), n, [r + 5e-3, l - 0.04, c - 0.01])), Vt("Ashen Fencing Master", e);
}
function Sc() {
  const i = H("lamp_coat", 3881562, 0.62), t = H("lamp_skin", 10519664, 0.7), e = ie({ coat: i, skin: t, h: 0.6, w: 0.135, hem: 0.18, folds: 6 }), s = e.body, o = e.headY, a = H("lamp_brass", 11569726, 0.35, 0.8);
  s.add(S(new V(0.03, 0.5, 0.012), a, [0, 0.4, 0.13], [0.1, 0, 0.6])), s.add(S(new Q(0.1, 0.09, 0.05, 18), H("lamp_collar", 2763072, 0.6), [0, o - 0.08, 0])), s.add(S(new Z(0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), H("lamp_cap", 2302522, 0.7), [0, o + 0.03, -0.01], [-0.25, 0, 0])), s.add(S(new Q(0.018, 0.018, 6e-3, 12), a, [0, o + 0.07, 0.075], [Math.PI / 2 - 0.3, 0, 0]));
  const [n, r, l] = e.handR, c = H("lamp_pole", 3811868, 0.6);
  s.add(ot(c, [n + 0.02, 0, l + 0.02], [n - 0.03, r + 0.55, l - 0.04], 8e-3, 7e-3)), s.add(S(new Q(4e-3, 0.026, 0.05, 12), a, [n - 0.033, r + 0.58, l - 0.045]));
  const [d, u, p] = e.handL;
  return s.add(S(new V(0.07, 0.09, 0.07), H("lamp_glass", 1844528, 0.15, 0.1), [d, u - 0.07, p + 0.02])), s.add(S(new Q(0.045, 0.045, 0.012, 12), a, [d, u - 0.02, p + 0.02])), s.add(S(new Q(0.045, 0.045, 0.012, 12), a, [d, u - 0.12, p + 0.02])), s.add(S(new ut(0.022, 4e-3, 6, 12), a, [d, u, p + 0.02])), Vt("Court Lamplighter", e);
}
function vc() {
  const i = H("scribe_robe", 4867136, 0.8), t = H("scribe_skin", 9402472, 0.7), e = ie({ coat: i, skin: t, h: 0.64, w: 0.13, hem: 0.2, folds: 7 }), s = e.body, o = e.headY, a = H("scribe_ember", 16747066, 0.4, 0, { emissive: 16738842, emissiveIntensity: 1.2 });
  s.add(S(new ut(0.09, 0.03, 8, 16), H("scribe_hood", 3617327, 0.85), [0, o - 0.06, -0.03], [Math.PI / 2 + 0.3, 0, 0])), s.add(S(new Q(0.2, 0.2, 0.02, 20), H("scribe_ash", 2762018, 0.95), [0, 0.03, 0])), s.add(ot(H("scribe_quill", 15261904, 0.6), [0.07, o + 0.02, -0.01], [0.11, o + 0.13, -0.05], 4e-3, 0.012, 6));
  const [n, r, l] = e.handR, [c, , d] = e.handL, u = (n + c) / 2, p = Math.max(l, d) + 0.05, g = H("scribe_cover", 3808788, 0.7), M = H("scribe_page", 14207920, 0.9);
  return s.add(S(new V(0.12, 0.012, 0.15), g, [u - 0.06, r, p], [0, 0, 0.25])), s.add(S(new V(0.12, 0.012, 0.15), g, [u + 0.06, r, p], [0, 0, -0.25])), s.add(S(new V(0.1, 0.01, 0.13), M, [u - 0.055, r + 0.012, p], [0, 0, 0.25])), s.add(S(new V(0.1, 0.01, 0.13), M, [u + 0.055, r + 0.012, p], [0, 0, -0.25])), s.add(S(new V(6e-3, 6e-3, 0.13), a, [u + 0.1, r + 0.035, p], [0, 0, -0.25])), Vt("Ember Scribe", e);
}
const Pc = {
  "Court Lamplighter": Sc,
  "Ember Scribe": vc,
  "Drowned Lamplighter": Za,
  "Exiled Rodwright": mc,
  "Ogre Smith": gc,
  "Grinning Broker": wc,
  "Sluice Warden": yc,
  "Turnkey's Widow": Mc,
  "Lost Cartographer": xc,
  "Ashen Fencing Master": bc
};
function kc(i) {
  return (Pc[i] ?? Za)();
}
function Ic() {
  const i = new h.Group(), t = H("prisoner_rags", 7036492, 0.95), e = H("prisoner_skin", 12163710, 0.8), s = H("prisoner_iron", 4671050, 0.45, 0.75);
  i.add(ot(t, [0.08, 0.04, -0.12], [0.08, 0.05, 0.08], 0.045), ot(t, [-0.08, 0.04, -0.12], [-0.08, 0.05, 0.08], 0.045)), i.add(ot(t, [0.08, 0.06, 0.08], [0.06, 0.24, -0.02], 0.05, 0.055), ot(t, [-0.08, 0.06, 0.08], [-0.06, 0.24, -0.02], 0.05, 0.055)), i.add(S(xs([[0.13, 0.2], [0.12, 0.3], [0.1, 0.44], [0.05, 0.48]], 6, 0.02, 18), t, [0, 0, 0.02], [0.35, 0, 0])), i.add(S(new Z(0.08, 14, 10), e, [0, 0.52, 0.16], void 0, [0.92, 1.05, 0.96])), i.add(S(new Z(0.08, 12, 8), H("prisoner_hair", 3024416, 0.95), [0, 0.55, 0.14], void 0, [1.05, 0.8, 1.05])), i.add(ot(e, [0.1, 0.42, 0.1], [0.04, 0.27, 0.2], 0.032, 0.028), ot(e, [-0.1, 0.42, 0.1], [-0.04, 0.27, 0.2], 0.032, 0.028)), i.add(S(new ut(0.034, 0.012, 6, 14), s, [0.035, 0.27, 0.2], [0, Math.PI / 2, 0]), S(new ut(0.034, 0.012, 6, 14), s, [-0.035, 0.27, 0.2], [0, Math.PI / 2, 0])), i.add(S(new Q(0.05, 0.06, 0.03, 12), s, [0, 0.015, 0.36])), i.add(S(new ut(0.04, 0.01, 6, 14), s, [0, 0.05, 0.36], [0, 0, 0]));
  for (const a of Oi(s, [0, 0.06, 0.34], [0, 0.25, 0.21], 0.018, 5e-3)) i.add(a);
  const o = Vt("prisoner", { body: i }, [], 0.5);
  return o.userData.idle = !1, o;
}
function Tc() {
  const i = new h.Group(), t = H("explorer_cloth", 5991246, 0.92), e = H("explorer_leather", 7031342, 0.85), s = H("explorer_skin", 13148803, 0.8), o = H("explorer_bandage", 12143176, 0.9);
  i.add(ot(t, [0.08, 0.05, 0], [0.09, 0.05, 0.3], 0.05, 0.045), ot(t, [-0.08, 0.05, 0], [-0.06, 0.2, 0.16], 0.05, 0.045)), i.add(ot(t, [-0.06, 0.2, 0.16], [-0.06, 0.04, 0.3], 0.045, 0.04)), i.add(S(new ut(0.052, 0.018, 6, 12), o, [0.085, 0.05, 0.16], [0, 0, Math.PI / 2])), i.add(S(xs([[0.13, 0.04], [0.13, 0.16], [0.11, 0.32], [0.05, 0.38]], 6, 0.02, 16), e, [0, 0, -0.04], [-0.3, 0, 0])), i.add(S(new V(0.26, 0.22, 0.14), H("explorer_pack", 4864552, 0.9), [0, 0.16, -0.2], [-0.2, 0, 0])), i.add(S(new Z(0.075, 14, 10), s, [0, 0.44, -0.1], void 0, [0.92, 1.05, 0.96])), i.add(S(new Z(0.08, 12, 8), H("explorer_hood", 4147767, 0.95), [0, 0.47, -0.12], void 0, [1.1, 0.9, 1.1])), i.add(ot(s, [0.11, 0.32, -0.02], [0.09, 0.12, 0.14], 0.03, 0.026), ot(s, [-0.11, 0.32, -0.02], [-0.2, 0.08, 0.06], 0.03, 0.026));
  const a = H("explorer_lamp", 9071931, 0.5, 0.6);
  i.add(S(new Q(0.04, 0.05, 0.1, 8), a, [0.28, 0.05, 0.08])), i.add(S(new Z(0.03, 8, 6), new h.MeshBasicMaterial({ color: 16761963 }), [0.28, 0.12, 0.08]));
  const n = Vt("explorer", { body: i }, [], 0.5);
  return n.userData.idle = !1, n;
}
const aa = {
  quartermaster: { coat: 5913898, sleeve: 8017460, apron: 9071172, beard: 9077880, hat: 3811870, band: 9054750, feather: 13123626, ledger: 5971738, bearded: !0, head: "hat", tool: "ledger", lamp: 16761963, glow: 1.8 },
  armorer: { coat: 3879728, sleeve: 9267794, apron: 2826523, beard: 3810328, hat: 2761762, band: 14251839, feather: 14251839, ledger: 4868688, bearded: !0, head: "bald", tool: "hammer", lamp: 16747068, glow: 2.1 },
  alchemist: { coat: 3099194, sleeve: 4154192, apron: 12170382, beard: 14210244, hat: 2504749, band: 7319164, feather: 7319164, ledger: 3099194, bearded: !1, head: "cap", tool: "flask", lamp: 10350760, glow: 1.6 },
  arcanist: { coat: 3813212, sleeve: 5325692, apron: 2761284, beard: 13618144, hat: 2761284, band: 13938794, feather: 9404374, ledger: 3813212, bearded: !0, head: "circlet", tool: "orb", lamp: 12166911, glow: 1.9 },
  curio: { coat: 7221043, sleeve: 9192e3, apron: 11568958, beard: 2760214, hat: 13214286, band: 4161414, feather: 4161414, ledger: 7221043, bearded: !0, head: "turban", tool: "idol", lamp: 16765562, glow: 1.8 },
  peddler: { coat: 7036741, sleeve: 8220754, apron: 5529663, beard: 10721926, hat: 4999733, band: 5529663, feather: 10135646, ledger: 5529663, bearded: !0, head: "hood", tool: "staff", lamp: 16761963, glow: 1.6 },
  archivist: { coat: 3360602, sleeve: 4612216, apron: 2766658, beard: 14867920, hat: 2766658, band: 13219978, feather: 15260864, ledger: 3360602, bearded: !1, head: "cap", tool: "scroll", lamp: 16769710, glow: 2 },
  lampless: { coat: 1512735, sleeve: 2038826, apron: 1052438, beard: 1512735, hat: 1183769, band: 2893888, feather: 2893888, ledger: 1052438, bearded: !1, head: "hood", tool: "none", lamp: 7301808, glow: 0.5 }
};
function Cc(i, t, e, s) {
  const o = H(`merchant_hat_${e}`, t.hat, 0.85), a = H(`merchant_band_${e}`, t.band, 0.5);
  switch (t.head) {
    case "cap":
      i.add(S(new Q(0.075, 0.1, 0.07, 18), o, [0, s + 0.085, -5e-3])), i.add(S(new ut(0.098, 0.01, 6, 22), a, [0, s + 0.055, 0], [Math.PI / 2, 0, 0]));
      break;
    case "hood":
      i.add(S(new Z(0.125, 16, 12), o, [0, s + 0.03, -0.035], void 0, [1, 1.12, 0.95])), i.add(S(new ut(0.1, 0.018, 8, 22), o, [0, s + 0.01, 0.045]));
      break;
    case "circlet":
      i.add(S(new ut(0.095, 9e-3, 6, 24), H("merchant_circlet", t.band, 0.3, 0.85), [0, s + 0.05, 0], [Math.PI / 2, 0, 0])), i.add(S(new Z(0.017, 10, 8), Wt("merchant_circlet_gem", t.lamp, 1.2), [0, s + 0.055, 0.095]));
      break;
    case "turban":
      for (const [n, r] of [[0.06, 0.092], [0.09, 0.08], [0.115, 0.055]]) i.add(S(new ut(r, 0.028, 8, 24), o, [0, s + n, 0], [Math.PI / 2 + 0.12, 0, 0]));
      i.add(S(new Z(0.02, 10, 8), a, [0, s + 0.09, 0.105]));
      break;
    default:
      i.add(S(new ut(0.093, 0.013, 6, 22), a, [0, s + 0.045, 0], [Math.PI / 2, 0, 0]));
  }
}
function _c(i, t, e, s, o) {
  const a = H("merchant_wood", 5914664, 0.85), n = H("merchant_steel", 9146264, 0.35, 0.8), r = H("merchant_gold", 13936188, 0.3, 0.85);
  switch (t) {
    case "hammer":
      i.add(ot(a, [e, s - 0.06, o], [e, s + 0.14, o + 0.03], 0.011)), i.add(S(new V(0.11, 0.055, 0.055), n, [e, s + 0.15, o + 0.03], [0.15, 0.3, 0]));
      break;
    case "flask":
      i.add(S(new Z(0.045, 14, 10), Wt("merchant_flask", 8380556, 0.7), [e, s + 0.02, o + 0.03])), i.add(S(new Q(0.014, 0.018, 0.05, 10), H("merchant_glass", 13625564, 0.2), [e, s + 0.075, o + 0.03])), i.add(S(new Q(0.017, 0.017, 0.018, 8), a, [e, s + 0.105, o + 0.03]));
      break;
    case "orb":
      i.add(S(new ut(0.04, 7e-3, 6, 20), r, [e, s + 0.015, o + 0.03], [Math.PI / 2, 0, 0])), i.add(S(new Z(0.042, 16, 12), Wt("merchant_orb", 10521855, 1.1), [e, s + 0.05, o + 0.03]));
      break;
    case "idol":
      i.add(S(new V(0.05, 0.02, 0.05), a, [e, s + 0.01, o + 0.03])), i.add(S(new Q(0.014, 0.028, 0.08, 10), r, [e, s + 0.055, o + 0.03])), i.add(S(new Z(0.02, 10, 8), r, [e, s + 0.11, o + 0.03]));
      break;
    case "staff":
      i.add(ot(a, [e, 0.02, o + 0.02], [e, s + 0.3, o + 0.02], 0.012)), i.add(S(new Z(0.05, 12, 10), H("merchant_bundle", 9071172, 0.9), [e, s + 0.26, o - 0.03], void 0, [1.1, 0.85, 1]));
      break;
    case "scroll":
      i.add(S(new V(0.12, 4e-3, 0.13), H("merchant_page", 15260864, 0.9), [e + 0.04, s + 0.03, o + 0.03], [0.5, 0, 0.05]));
      for (const l of [-0.065, 0.065]) i.add(S(new Q(0.011, 0.011, 0.15, 8), a, [e + 0.04, s + 0.033 - l * 0.48, o + 0.03 + l * 0.88], [0, 0, Math.PI / 2]));
      break;
  }
}
function zc(i = "quartermaster") {
  const t = aa[i] ?? aa.quartermaster, e = H(`merchant_coat_${i}`, t.coat, 0.82), s = H("merchant_skin", 12884602, 0.75), o = ie({ coat: e, skin: s, h: 0.6, w: 0.17, hem: 0.24, folds: 7, sleeve: H(`merchant_sleeve_${i}`, t.sleeve, 0.85) }), a = o.body, n = o.headY, r = H(`merchant_apron_${i}`, t.apron, 0.7);
  a.add(S(new V(0.2, 0.34, 0.02), r, [0, 0.3, 0.2], [0.18, 0, 0])), a.add(S(new V(0.1, 0.06, 0.02), H("merchant_pocket", 7032624, 0.75), [0, 0.24, 0.225], [0.18, 0, 0])), a.add(S(new ut(0.19, 0.018, 6, 26), H("merchant_belt", 3022872, 0.6), [0, 0.44, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]));
  const l = H("merchant_gold", 13936188, 0.3, 0.85);
  a.add(S(new Z(0.016, 8, 6), l, [0, 0.44, 0.17])), a.add(S(new Z(0.055, 12, 10), H("merchant_purse", 4863522, 0.85), [0.18, 0.36, 0.04], void 0, [1, 1.25, 0.85]));
  const c = H(`merchant_beard_${i}`, t.beard, 0.95);
  if (t.bearded && a.add(S(new Z(0.07, 12, 10), c, [0, n - 0.06, 0.05], void 0, [1.1, 1.05, 0.8])), a.add(S(new Z(0.022, 8, 6), s, [0, n, 0.09])), Fe(a, n + 0.025, 0.08, H("merchant_eye", 1709072, 0.4), 0.032, 0.01), t.head === "hat") {
    const T = H(`merchant_hat_${i}`, t.hat, 0.8);
    a.add(S(new Q(0.17, 0.17, 0.014, 24), T, [0, n + 0.07, 0])), a.add(S(new Q(0.08, 0.095, 0.09, 20), T, [0, n + 0.12, 0])), a.add(S(new Q(0.097, 0.097, 0.02, 20), H(`merchant_band_${i}`, t.band, 0.6), [0, n + 0.09, 0])), a.add(ot(H(`merchant_feather_${i}`, t.feather, 0.7), [-0.08, n + 0.1, -0.02], [-0.16, n + 0.26, -0.1], 0.016, 4e-3, 6));
  } else Cc(a, t, i, n);
  const [d, u, p] = o.handL;
  t.tool === "ledger" ? (a.add(S(new V(0.12, 0.016, 0.09), H(`merchant_ledger_${i}`, t.ledger, 0.7), [d + 0.04, u + 0.03, p + 0.03], [0.5, 0, 0.1])), a.add(S(new V(0.11, 8e-3, 0.08), H("merchant_page", 15260864, 0.9), [d + 0.04, u + 0.042, p + 0.03], [0.5, 0, 0.1]))) : _c(a, t.tool, d, u, p);
  const [g, M, m] = o.handR, x = H("merchant_brass", 10517050, 0.4, 0.7);
  a.add(ot(x, [g, M, m], [g, M - 0.08, m], 4e-3)), a.add(S(new Q(0.035, 0.04, 0.012, 10), x, [g, M - 0.08, m])), a.add(S(new Q(0.04, 0.04, 0.012, 10), x, [g, M - 0.17, m]));
  const v = S(new Q(0.03, 0.034, 0.075, 10), Wt(`merchant_lamp_${i}`, t.lamp, t.glow), [g, M - 0.125, m]), y = Vt(zn[i]?.name ?? "Dungeon Merchant", o, [v], 0.7);
  return o.body.add(v), qi(y, v), y;
}
const na = /* @__PURE__ */ new Map();
function Ac(i, t) {
  if (typeof document > "u") return null;
  const e = `${i}:${t ?? ""}`, s = na.get(e);
  if (s) return s;
  const o = document.createElement("canvas");
  o.width = 128, o.height = 64;
  const a = o.getContext("2d");
  if (!a) return null;
  a.fillStyle = t ? "#f2d27a" : "#e9dcbc", a.fillRect(0, 0, 128, 64), a.strokeStyle = "#5b3a1e", a.lineWidth = 5, a.strokeRect(3, 3, 122, 58), a.fillStyle = "#2a1a0e", a.textAlign = "center", a.textBaseline = "middle", a.font = "bold 34px sans-serif", t ? (a.fillText(`${i}g`, 64, 40), a.font = "bold 18px sans-serif", a.fillStyle = "#8a2a1e", a.fillText(`${t}g`, 64, 15), a.fillRect(40, 14, 48, 3)) : a.fillText(`${i}g`, 64, 34);
  const n = new h.CanvasTexture(o);
  return n.colorSpace = h.SRGBColorSpace, na.set(e, n), n;
}
function Gi(i) {
  const t = { "Old Brigid": [5200710, 13223099], Tallow: [7031348, 3811870], "Brother Corin": [5919048, 8018488], Mirella: [4867683, 2103322] }[i] ?? [5919048, 3811870], e = H(`camper_cloak_${t[0]}`, t[0], 0.92), s = H("camper_skin", 12424308, 0.78), o = ie({ coat: e, skin: s, h: 0.55, w: 0.14, hem: 0.21, folds: 9, hunch: 0.05 }), a = o.body, n = o.headY;
  a.add(S(new Z(0.096, 14, 10), H(`camper_hair_${t[1]}`, t[1], 0.95), [0, n + 0.025, 0.025], void 0, [1.02, 0.92, 0.95])), a.add(S(new ut(0.1, 0.035, 8, 20), e, [0, n - 0.1, 0.01], [Math.PI / 2.3, 0, 0], [1.15, 1, 1])), a.add(S(new Q(0.075, 0.075, 0.32, 12), H("camper_roll", 8219212, 0.95), [0, 0.44, -0.16], [0, 0, Math.PI / 2]));
  for (const r of [-0.09, 0.09]) a.add(S(new ut(0.077, 0.01, 6, 16), H("camper_strap", 3351834, 0.8), [r, 0.44, -0.16], [0, Math.PI / 2, 0]));
  return Fe(a, n + 0.012, 0.135, H("camper_eye", 1709330, 0.4)), Vt(`camper ${i}`, o);
}
const Jt = 0.34;
function Rc(i, t, e = 0, s = !1) {
  const o = new h.Group();
  o.name = "shop:stall";
  const a = H("stall_wood", 7031342, 0.88), n = H("stall_wood_dark", 4862496, 0.9), r = [8006186, 2771562, 3824170, 6965786], l = s ? H("stall_cloth_show", 3809098, 0.8) : H(`stall_cloth_${e % r.length}`, r[e % r.length], 0.95);
  if (s) {
    const d = H("stall_gilt", 13936970, 0.35);
    o.add(S(new V(0.56, 0.01, 0.56), d, [0, Jt + 1e-3, 0]), S(new V(0.52, 0.02, 0.016), d, [0, Jt - 0.115, 0.258]));
  }
  o.add(S(new V(0.7, 0.05, 0.56), a, [0, Jt - 0.025, 0]));
  for (const d of [-1, 1]) for (const u of [-1, 1]) o.add(S(new V(0.05, Jt - 0.05, 0.05), n, [d * 0.3, (Jt - 0.05) / 2, u * 0.22]));
  o.add(S(new V(0.62, 0.02, 0.05), n, [0, 0.1, 0.22]), S(new V(0.62, 0.02, 0.05), n, [0, 0.1, -0.22])), o.add(S(new V(0.5, 0.012, 0.5), l, [0, Jt + 4e-3, 0], void 0, i === void 0 ? [0.85, 1, 0.7] : void 0)), o.add(S(new V(0.5, 0.12, 0.012), l, [0, Jt - 0.06, 0.255]));
  const c = i !== void 0 ? Ac(i, t) : null;
  if (c) {
    const d = new h.Mesh(new h.PlaneGeometry(0.34, 0.17), new h.MeshBasicMaterial({ map: c }));
    d.position.set(0.14, Jt + 0.09, 0.2), d.rotation.x = -0.5, o.add(d), o.add(S(new V(0.02, 0.1, 0.015), n, [0.14, Jt + 0.04, 0.17], [-0.5, 0, 0]));
  }
  return o;
}
function Dc(i, t) {
  const e = new h.Group();
  e.name = "shop:rug";
  const s = H("shop_rug", 5907490, 0.98), o = H("shop_rug_trim", 11569722, 0.9);
  return e.add(S(new V(i, 0.012, t), s, [0, 8e-3, 0])), e.add(S(new V(i - 0.2, 0.014, t - 0.2), o, [0, 9e-3, 0])), e.add(S(new V(i - 0.3, 0.016, t - 0.3), s, [0, 0.01, 0])), e;
}
const ra = {
  sewers: { rubble: 0.1, moss: 0.2, damp: 0.16, puddle: 0.05, roots: 0.06, web: 0.25, shackle: 0, bones: 0.02, mossHex: 4151860, rootHex: 3877920, stoneHex: 6975606 },
  prison: { rubble: 0.12, moss: 0.05, damp: 0.12, puddle: 0.03, roots: 0.02, web: 0.45, shackle: 0.07, bones: 0.05, mossHex: 4280634, rootHex: 3483935, stoneHex: 6581108 },
  caves: { rubble: 0.2, moss: 0.12, damp: 0.1, puddle: 0.04, roots: 0.1, web: 0.2, shackle: 0, bones: 0.03, mossHex: 4743226, rootHex: 4075042, stoneHex: 7235165 },
  metropolis: { rubble: 0.1, moss: 0.03, damp: 0.05, puddle: 0.02, roots: 0.02, web: 0.35, shackle: 0, bones: 0.02, mossHex: 4871744, rootHex: 3812642, stoneHex: 6973042 },
  halls: { rubble: 0.15, moss: 0, damp: 0, puddle: 0, roots: 0.07, web: 0.3, shackle: 0.02, bones: 0.06, mossHex: 3815984, rootHex: 1840402, stoneHex: 5914950 }
};
function Lt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
let ys = null;
function Gc() {
  if (ys) return ys;
  try {
    return Fc();
  } catch {
    return null;
  }
}
function Fc() {
  if (typeof document > "u") return null;
  const i = document.createElement("canvas");
  i.width = i.height = 128;
  const t = i.getContext("2d");
  if (!t) return null;
  t.clearRect(0, 0, 128, 128), t.strokeStyle = "rgba(225,228,232,0.85)", t.lineWidth = 1;
  const e = 2, s = 126, o = 7, a = [];
  for (let n = 0; n < o; n++) a.push(-Math.PI / 2 * (n / (o - 1)) + (n % 2 ? 0.03 : -0.02));
  for (const n of a)
    t.beginPath(), t.moveTo(e, s), t.lineTo(e + Math.cos(n) * 128, s + Math.sin(n) * 128), t.stroke();
  t.lineWidth = 0.8;
  for (let n = 14; n < 120; n += 11 + n % 3) {
    t.beginPath();
    for (let r = 0; r < o - 1; r++) {
      if ((n * 7 + r * 13) % 17 === 0) continue;
      const l = a[r], c = a[r + 1], d = e + Math.cos(l) * n, u = s + Math.sin(l) * n, p = e + Math.cos(c) * n, g = s + Math.sin(c) * n, M = e + Math.cos((l + c) / 2) * n * 0.9, m = s + Math.sin((l + c) / 2) * n * 0.9;
      t.moveTo(d, u), t.quadraticCurveTo(M, m, p, g);
    }
    t.stroke();
  }
  return ys = new h.CanvasTexture(i), ys.colorSpace = h.SRGBColorSpace, ys;
}
function Bc() {
  const i = document.createElement("canvas");
  i.width = 8, i.height = 64;
  const t = i.getContext("2d");
  if (!t) return null;
  const e = t.createLinearGradient(0, 0, 0, 64);
  return e.addColorStop(0, "#fff"), e.addColorStop(0.55, "#999"), e.addColorStop(1, "#000"), t.fillStyle = e, t.fillRect(0, 0, 8, 64), new h.CanvasTexture(i);
}
function Lc() {
  const i = new h.TubeGeometry(
    new h.CatmullRomCurve3([
      new h.Vector3(0, 0.02, -0.02),
      new h.Vector3(0.04, -0.12, 0.02),
      new h.Vector3(-0.03, -0.3, 0.03),
      new h.Vector3(0.05, -0.48, 0.02),
      new h.Vector3(0.01, -0.62, 0.05)
    ]),
    14,
    0.02,
    5,
    !1
  ), t = new h.TubeGeometry(
    new h.CatmullRomCurve3([
      new h.Vector3(-0.02, -0.22, 0.03),
      new h.Vector3(-0.1, -0.3, 0.04),
      new h.Vector3(-0.13, -0.42, 0.05)
    ]),
    6,
    0.011,
    4,
    !1
  ), e = Ec(i, t);
  return i.dispose(), t.dispose(), e;
}
function Ec(i, t) {
  const e = i.index ? i.toNonIndexed() : i, s = t.index ? t.toNonIndexed() : t, o = new h.BufferGeometry();
  for (const a of ["position", "normal", "uv"]) {
    const n = e.getAttribute(a), r = s.getAttribute(a), l = new Float32Array(n.array.length + r.array.length);
    l.set(n.array, 0), l.set(r.array, n.array.length), o.setAttribute(a, new h.BufferAttribute(l, n.itemSize));
  }
  return e !== i && e.dispose(), s !== t && s.dispose(), o;
}
const Bs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function Oc(i, t) {
  const e = ra[i.region] ?? ra.sewers, s = i.width, o = i.height, a = i.depth, n = /* @__PURE__ */ new Map();
  t.forEach((I, A) => n.set(I.y * s + I.x, A));
  const r = (I, A) => I < 0 || A < 0 || I >= s || A >= o ? null : i.tiles[A * s + I].type, l = (I, A) => {
    const D = r(I, A);
    return D === F.Wall || D === F.DoorSecret;
  }, c = (I, A) => {
    for (let D = -2; D <= 2; D++) for (let X = -2; X <= 2; X++) if (r(I + X, A + D) === F.Water) return !0;
    return !1;
  }, d = new h.Object3D(), u = () => (d.updateMatrix(), d.matrix.clone()), p = new h.Color(e.stoneHex), g = (I, A, D, X, O = 0.22) => I.clone().multiplyScalar(1 - O / 2 + Lt(A, D, a, X) * O), M = [], m = [], x = [], v = [], y = [], T = [], L = [], W = [];
  for (let I = 0; I < o; I++)
    for (let A = 0; A < s; A++) {
      const D = i.tiles[I * s + A].type;
      if (D !== F.Floor && D !== F.Grass) continue;
      const X = I * s + A, O = c(A, I);
      for (let j = 0; j < 4; j++) {
        const [Y, k] = Bs[j];
        if (!l(A + Y, I + k)) continue;
        const f = n.get((I + k) * s + (A + Y));
        if (f === void 0) continue;
        const G = t[f], $ = Math.atan2(Y, k), C = A + Y * 0.5, P = I + k * 0.5, R = (E) => [-k * E, Y * E], B = (E) => Lt(A, I, a, j * 31 + E);
        if (B(1) < e.rubble * (G.h < 1 ? 3 : 1)) {
          const E = 3 + Math.floor(B(2) * 4);
          for (let z = 0; z < E; z++) {
            const [N, K] = R((B(10 + z) - 0.5) * 0.8), J = 0.08 + B(20 + z) * 0.22, lt = 0.45 + B(30 + z) * 0.75 * (z === 0 ? 1.4 : 1);
            d.position.set(C + N - Y * J, 0.035 * lt, P + K - k * J), d.rotation.set(B(40 + z) * 3, B(50 + z) * 6.28, B(60 + z) * 3), d.scale.set(lt, lt * (0.55 + B(70 + z) * 0.4), lt * (0.8 + B(80 + z) * 0.4)), M.push({ idx: X, m: u(), col: g(p, A + z, I, 90 + j) });
          }
        }
        if (B(3) < e.bones)
          for (let E = 0; E < 3; E++) {
            const [z, N] = R((B(110 + E) - 0.5) * 0.7), K = 0.12 + B(120 + E) * 0.25;
            d.position.set(C + z - Y * K, 0.018, P + N - k * K), d.rotation.set(Math.PI / 2, 0, B(130 + E) * 6.28);
            const J = 0.7 + B(140 + E) * 0.5;
            d.scale.set(J, J, J), W.push({ idx: X, m: u(), col: g(new h.Color(13616814), A, I + E, 150) });
          }
        if (B(4) < e.moss * (O ? 2.2 : 1)) {
          const [E, z] = R((B(160) - 0.5) * 0.5);
          d.position.set(C + E - Y * 0.015, 0.05, P + z - k * 0.015), d.rotation.set(0, $, 0);
          const N = 0.8 + B(161) * 0.6;
          d.scale.set(0.42 * N, 0.2 * N * (0.7 + B(162) * 0.8), 0.07), m.push({ idx: X, m: u(), cut: [f], col: g(new h.Color(e.mossHex), A, I, 163, 0.35) }), d.position.set(C + E - Y * 0.1, 8e-3, P + z - k * 0.1), d.scale.set(0.3 * N, 0.03, 0.14 * N), m.push({ idx: X, m: u(), col: g(new h.Color(e.mossHex), A, I, 164, 0.35) });
        }
        if (B(5) < e.damp * (O ? 2.5 : 1)) {
          const [E, z] = R((B(170) - 0.5) * 0.6), N = 0.45 + B(171) * 0.5;
          d.position.set(C + E - Y * 0.012, G.h - N / 2 - 0.02, P + z - k * 0.012), d.rotation.set(0, $ + Math.PI, 0), d.scale.set(0.12 + B(172) * 0.18, N, 1), x.push({ idx: X, m: u(), cut: [f] });
        }
        if (B(6) < e.roots) {
          const E = 1 + Math.floor(B(180) * 3);
          for (let z = 0; z < E; z++) {
            const [N, K] = R((B(181 + z) - 0.5) * 0.7);
            d.position.set(C + N - Y * 0.03, G.h - 0.02 - B(185 + z) * 0.15, P + K - k * 0.03), d.rotation.set(0, $ + Math.PI + (B(188 + z) - 0.5) * 0.5, 0);
            const J = 0.7 + B(190 + z) * 0.6;
            d.scale.set(B(193 + z) < 0.5 ? -J : J, J, J), y.push({ idx: X, m: u(), cut: [f], col: g(new h.Color(e.rootHex), A + z, I, 196, 0.3) });
          }
        }
        if (B(7) < e.shackle) {
          const [E, z] = R((B(200) - 0.5) * 0.5);
          for (let N = 0; N < 2; N++)
            d.position.set(C + E + (N ? -k * 0.16 : 0) - Y * 0.03, 0.55 - N * 0.04, P + z + (N ? Y * 0.16 : 0) - k * 0.03), d.rotation.set(0.25, $, 0), d.scale.set(1, 1, 1), L.push({ idx: X, m: u(), cut: [f] });
        }
      }
      if (e.puddle > 0 && Lt(A, I, a, 300) < e.puddle * (c(A, I) ? 3 : 1)) {
        d.position.set(A + (Lt(A, I, a, 301) - 0.5) * 0.5, 4e-3, I + (Lt(A, I, a, 302) - 0.5) * 0.5), d.rotation.set(-Math.PI / 2, 0, Lt(A, I, a, 303) * 6.28);
        const j = 0.18 + Lt(A, I, a, 304) * 0.22;
        d.scale.set(j, j * (0.55 + Lt(A, I, a, 305) * 0.4), 1), v.push({ idx: X, m: u() });
      }
      for (let j = 0; j < 4; j++) {
        const [Y, k] = Bs[j], [f, G] = Bs[(j + 1) % 4];
        if (!l(A + Y, I + k) || !l(A + f, I + G) || Lt(A, I, a, 400 + j) >= e.web) continue;
        const $ = n.get((I + k) * s + (A + Y)), C = n.get((I + G) * s + (A + f));
        if ($ === void 0 || C === void 0) continue;
        const P = Math.min(t[$].h, t[C].h) - 0.04, R = A + (Y + f) * 0.5, B = I + (k + G) * 0.5;
        d.position.set(R - (Y + f) * 0.01, P, B - (k + G) * 0.01), d.rotation.set(0, 0, 0);
        const E = -(Y + f), z = -(k + G);
        d.rotation.y = E > 0 && z > 0 ? 0 : E < 0 && z > 0 ? -Math.PI / 2 : E < 0 && z < 0 ? Math.PI : Math.PI / 2;
        const N = 0.6 + Lt(A, I, a, 410 + j) * 0.55;
        d.scale.set(N, N, N), T.push({ idx: X, m: u(), cut: [$, C] });
      }
    }
  e.moss > 0 && t.forEach((I, A) => {
    if (Lt(I.x, I.y, a, 500) >= e.moss * 0.5) return;
    let D = -1;
    for (const [O, j] of Bs) {
      const Y = r(I.x + O, I.y + j);
      if (Y !== null && Y !== F.Wall && Y !== F.DoorSecret && Y !== F.Void) {
        D = (I.y + j) * s + (I.x + O);
        break;
      }
    }
    if (D < 0) return;
    d.position.set(I.x + (Lt(I.x, I.y, a, 501) - 0.5) * 0.6, I.h + 0.072, I.y + (Lt(I.x, I.y, a, 502) - 0.5) * 0.6), d.rotation.set(0, Lt(I.x, I.y, a, 503) * 6.28, 0);
    const X = 0.8 + Lt(I.x, I.y, a, 504) * 0.9;
    d.scale.set(0.36 * X, 0.035, 0.26 * X), m.push({ idx: D, m: u(), cut: [A], col: g(new h.Color(e.mossHex), I.x, I.y, 505, 0.35) });
  });
  const w = [], _ = (I, A, D, X = !1) => {
    if (D.length === 0) {
      I.dispose();
      const Y = A.alphaMap;
      Y?.userData.ownedByMaterial && Y.dispose(), A.dispose();
      return;
    }
    const O = new h.InstancedMesh(I, A, D.length);
    O.castShadow = X, O.receiveShadow = !0, O.instanceMatrix.setUsage(h.DynamicDrawUsage);
    const j = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
    D.forEach((Y, k) => {
      O.setMatrixAt(k, j), Y.col && O.setColorAt(k, Y.col);
    }), w.push({ inst: O, items: D });
  };
  _(new h.DodecahedronGeometry(0.095, 0), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.92, metalness: 0.02 }), M, !0), _(new h.CapsuleGeometry(0.012, 0.11, 2, 5), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.8 }), W), _(new h.SphereGeometry(0.5, 10, 6), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.97, metalness: 0 }), m);
  {
    const I = new h.PlaneGeometry(1, 1);
    _(
      I,
      new h.MeshStandardMaterial({
        color: 395274,
        transparent: !0,
        opacity: 0.42,
        roughness: 0.25,
        metalness: 0.1,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -2,
        alphaMap: (() => {
          if (typeof document > "u") return null;
          try {
            const A = Bc();
            return A && (A.userData.ownedByMaterial = !0), A;
          } catch {
            return null;
          }
        })()
      }),
      x
    );
  }
  _(
    new h.CircleGeometry(1, 18),
    new h.MeshStandardMaterial({
      color: 1844008,
      transparent: !0,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0.1,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2
    }),
    v
  ), _(Lc(), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.9 }), y, !0);
  {
    const I = new h.BufferGeometry();
    I.setAttribute("position", new h.BufferAttribute(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, -0.5, 0]), 3)), I.setAttribute("uv", new h.BufferAttribute(new Float32Array([1, 0.5, 0.5, 1, 0, 0]), 2)), I.computeVertexNormals();
    const A = Gc();
    _(
      I,
      new h.MeshStandardMaterial({
        color: 14080476,
        map: A,
        transparent: !0,
        opacity: A ? 0.55 : 0.12,
        side: h.DoubleSide,
        // a flat sheet has no back half to sort behind its front: two passes would only rebuild the program twice a frame
        forceSinglePass: !0,
        depthWrite: !1,
        roughness: 1
      }),
      T
    );
  }
  return _(new h.TorusGeometry(0.05, 0.011, 6, 14), new h.MeshStandardMaterial({ color: 4865590, roughness: 0.55, metalness: 0.7 }), L), w;
}
const Ye = (i, t, e = 0.9, s = 0) => dt(`station_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), he = (i, t, e = 1) => dt(`station_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: e < 1, opacity: e, depthWrite: e >= 1 })), Se = () => Ye("wood", 6045993, 0.86), Ls = () => Ye("steel", 6119783, 0.42, 0.7), ze = () => Ye("iron", 3750720, 0.55, 0.6), Zi = () => Ye("stone", 7037786, 0.94), He = () => Ye("soot", 1446415, 1), Es = () => Ye("copper", 11035450, 0.35, 0.75);
function qs(i, t, e) {
  Ut(i);
  const s = new h.Group();
  return s.name = e, s.add(Ba(t), i), se(s);
}
function Wc(i, t) {
  const e = new h.Group();
  if (i === "anvil") {
    e.add(S(new Q(0.24, 0.28, 0.3, 14), Se(), [0, 0.15, 0]));
    for (const o of [0.07, 0.24]) e.add(S(new ut(0.262 - o * 0.06, 0.014, 6, 24), ze(), [0, o, 0], [Math.PI / 2, 0, 0]));
    return e.add(S(new V(0.3, 0.07, 0.2), Ls(), [0, 0.335, 0])), e.add(S(new V(0.16, 0.12, 0.12), Ls(), [0, 0.42, 0])), e.add(S(new V(0.42, 0.11, 0.19), Ls(), [-0.02, 0.53, 0])), e.add(S(new Ct(0.075, 0.24, 14), Ls(), [0.3, 0.545, 0], [0, 0, -Math.PI / 2])), t ? (e.add(S(new V(0.012, 0.012, 0.17), He(), [-0.06, 0.586, 0], [0, 0.5, 0])), e.add(ot(Se(), [0.2, 0.03, 0.3], [0.42, 0.03, 0.16], 0.016), S(new V(0.07, 0.07, 0.13), ze(), [0.2, 0.04, 0.3], [0, -0.6, 0]))) : (e.add(ot(Se(), [-0.18, 0.61, 0.09], [0.1, 0.61, -0.05], 0.015), S(new V(0.07, 0.07, 0.13), ze(), [0.09, 0.625, -0.045], [0, 0.46, 0])), e.add(S(new V(0.09, 8e-3, 0.05), he("hot", 16747060), [-0.12, 0.589, -0.04]))), qs(e, 0.8, "station:anvil");
  }
  if (i === "brazier") {
    for (let o = 0; o < 3; o++) {
      const a = o / 3 * Math.PI * 2 + 0.5, n = Math.cos(a), r = Math.sin(a);
      e.add(ot(ze(), [n * 0.29, 0.02, r * 0.29], [n * 0.15, 0.4, r * 0.15], 0.026, 0.02), S(new Z(0.036, 8, 6), ze(), [n * 0.29, 0.03, r * 0.29]));
    }
    e.add(S(new ut(0.2, 0.012, 6, 24), ze(), [0, 0.2, 0], [Math.PI / 2, 0, 0])), e.add(S(Ht([[0.03, 0.38], [0.16, 0.41], [0.26, 0.5], [0.29, 0.58], [0.26, 0.58], [0.22, 0.52], [0, 0.49]], 24), Es()));
    for (let o = 0; o < 8; o++) {
      const a = o / 8 * Math.PI * 2;
      e.add(S(new V(0.035, 0.05, 0.012), t ? He() : he("rune", 12033023), [Math.sin(a) * 0.277, 0.53, Math.cos(a) * 0.277], [0.35, a, 0]));
    }
    for (let o = 0; o < 7; o++) {
      const a = o * 0.9;
      e.add(S(new Z(0.055, 8, 6), t ? He() : o % 2 ? he("coal", 9268223) : ze(), [Math.cos(a) * 0.12 * (o ? 1 : 0), 0.54, Math.sin(a) * 0.12 * (o ? 1 : 0)], [o, o, 0], [1, 0.7, 1.1]));
    }
    return qs(e, 0.75, "station:brazier");
  }
  e.add(S(new V(0.82, 0.05, 0.44), Se(), [0, 0.4, 0]));
  for (const o of [-0.35, 0.35]) for (const a of [-0.16, 0.16]) e.add(S(new V(0.055, 0.38, 0.055), Se(), [o, 0.19, a]));
  e.add(S(new V(0.7, 0.03, 0.05), Se(), [0, 0.12, 0])), e.add(S(new Q(0.13, 0.15, 0.06, 16), Zi(), [-0.2, 0.455, 0])), e.add(S(Ht([[0.06, 0], [0.13, 0.04], [0.145, 0.11], [0.1, 0.19], [0.04, 0.24], [0.035, 0.32], [0.05, 0.34], [0, 0.36]], 20), Es(), [-0.2, 0.485, 0])), e.add(ot(Es(), [-0.19, 0.8, 0], [0.1, 0.74, 0], 0.022, 0.016), ot(Es(), [0.1, 0.74, 0], [0.2, 0.6, 0], 0.016, 0.012));
  const s = he("glass", 12572892, 0.38);
  if (e.add(S(new Z(0.075, 14, 10), s, [0.21, 0.5, 0]), S(new Q(0.024, 0.03, 0.07, 12), s, [0.21, 0.58, 0])), t) e.add(S(new V(0.1, 6e-3, 0.12), He(), [0.02, 0.43, 0.1], [0, 0.4, 0]));
  else {
    e.add(S(new Z(0.06, 12, 8), he("elixir", 5887648), [0.21, 0.485, 0], void 0, [1, 0.72, 1]));
    for (const [o, a] of [[0.05, 13916762], [0.34, 5935060]])
      e.add(S(new Q(0.03, 0.034, 0.08, 10), he(`vial_${a}`, a), [o, 0.465, 0.14]), S(new Q(0.014, 0.014, 0.03, 8), Se(), [o, 0.52, 0.14]));
    e.add(S(new Ct(0.03, 0.05, 8), he("burner", 16752700), [-0.2, 0.45, 0.12]));
  }
  return qs(e, 0.95, "station:distillation");
}
function Vc() {
  const i = new h.Group();
  for (let t = 0; t < 9; t++) {
    const e = t / 9 * Math.PI * 2;
    i.add(S(new Z(0.07, 8, 6), Zi(), [Math.cos(e) * 0.28, 0.035, Math.sin(e) * 0.28], [0, t * 1.7, 0], [1.15, 0.75, 0.9]));
  }
  i.add(S(new Q(0.22, 0.22, 0.012, 18), He(), [0, 0.012, 0]));
  for (let t = 0; t < 4; t++) {
    const e = t / 4 * Math.PI * 2 + 0.4;
    i.add(ot(Se(), [Math.cos(e) * 0.22, 0.03, Math.sin(e) * 0.22], [-Math.cos(e) * 0.03, 0.17, -Math.sin(e) * 0.03], 0.034, 0.026));
  }
  for (let t = 0; t < 5; t++) i.add(S(new Z(0.028, 7, 5), he("ember", 16742954), [Math.cos(t * 1.3) * 0.09, 0.035, Math.sin(t * 1.3) * 0.09]));
  return qs(i, 0.8, "campfire");
}
function $c(i) {
  const t = new h.Group(), e = he("flame_out", 16747052, 0.55), s = he("flame_in", 16769696);
  for (const [o, a, n] of [[0, 0, 1], [0.07, 0.04, 0.66], [-0.06, 0.05, 0.58]])
    t.add(S(new Ct(0.09 * n, 0.36 * n, 10), e, [o, 0.08 + 0.18 * n, a])), t.add(S(new Ct(0.045 * n, 0.22 * n, 8), s, [o, 0.08 + 0.11 * n, a]));
  return Ut(t), t.userData.flicker = i, t;
}
function Nc(i) {
  const t = new h.Group();
  t.name = "weakwall";
  const e = [
    [[-0.06, 0.02], [0.04, 0.2], [-0.05, 0.38], [0.09, 0.56], [0.02, 0.74], [0.11, 0.9]],
    [[-0.05, 0.38], [-0.2, 0.47], [-0.27, 0.64]],
    [[0.09, 0.56], [0.24, 0.6], [0.31, 0.49]]
  ];
  for (const s of i) {
    const o = new h.Group();
    e.forEach((a, n) => {
      for (let r = 1; r < a.length; r++) {
        const [l, c] = a[r - 1], [d, u] = a[r], p = Math.hypot(d - l, u - c);
        o.add(S(new V((n ? 0.016 : 0.03) * (1 - r * 0.09), p + 0.012, 0.014), He(), [(l + d) / 2, (c + u) / 2, 0.012], [0, 0, -Math.atan2(d - l, u - c)]));
      }
    });
    for (const [a, n, r] of [[-0.16, 0.1, 1], [0.05, 0.14, 0.7], [0.2, 0.08, 0.85], [-0.02, 0.07, 0.5]]) o.add(S(new V(0.07 * r, 0.045 * r, 0.06 * r), Zi(), [a, 0.02 * r, n], [0, a * 9, 0]));
    Ut(o), o.rotation.y = Math.atan2(s.dx, s.dz), o.position.set(s.dx * 0.5, 0, s.dz * 0.5), t.add(o);
  }
  return se(t);
}
const _t = (i, t, e = 0.9, s = 0) => dt(`secret_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), tt = {
  stone: () => _t("stone", 7300957),
  dark: () => _t("dark", 1907225, 1),
  wood: () => _t("wood", 5914665, 0.86),
  iron: () => _t("iron", 4474959, 0.5, 0.6),
  brass: () => _t("brass", 10123320, 0.4, 0.7),
  wax: () => _t("wax", 12756326, 0.55),
  copper: () => _t("copper", 6259826, 0.6, 0.45),
  glass: () => _t("glass", 1053722, 0.08, 0.3),
  paper: () => _t("paper", 13483933, 0.95),
  cloth: () => _t("cloth", 4998744, 0.96),
  pale: () => _t("pale", 12169380, 0.7),
  gold: () => _t("gold", 13673800, 0.35, 0.8)
};
function Uc(i, t, e, s) {
  const o = new h.Group();
  switch (i) {
    case "wax_seam":
      o.add(S(new V(0.05, 1, 0.03), tt.wax(), [-0.26, 0.5, 0.02]), S(new V(0.05, 1, 0.03), tt.wax(), [0.26, 0.5, 0.02]), S(new V(0.56, 0.05, 0.03), tt.wax(), [0, 1, 0.02]));
      for (const [n, r, l] of [[-0.26, 0.3, 1], [0.27, 0.62, 0.8], [0.25, 0.14, 1.2]]) o.add(S(new Z(0.045 * l, 10, 8), tt.wax(), [n, r, 0.035], void 0, [0.8, t ? 2.2 : 1.4, 0.6]));
      break;
    case "fevered_door":
      o.add(S(new V(0.62, 1.02, 0.05), _t("hot_iron", t ? 4864566 : 6172450, 0.6, 0.5), [0, 0.51, 0.02]));
      for (const n of [0.2, 0.52, 0.84]) o.add(S(new V(0.64, 0.05, 0.03), tt.iron(), [0, n, 0.055]));
      break;
    case "dead_contact":
      for (const n of [-0.14, 0.14]) {
        o.add(S(new V(0.2, 0.42, 0.03), tt.copper(), [n, 0.62, 0.02]));
        for (const r of [0.46, 0.78]) o.add(S(new Z(0.018, 8, 6), tt.brass(), [n, r, 0.045]));
      }
      break;
    case "blind_glass":
      o.add(S(new V(0.5, 1, 0.02), tt.glass(), [0, 0.52, 0.02]));
      for (const n of [-0.27, 0.27]) o.add(S(new V(0.04, 1.04, 0.05), tt.stone(), [n, 0.52, 0.025]));
      break;
    case "night_door":
      o.add(S(new V(0.6, 1, 0.012), _t("unlit", 2894384, 1), [0, 0.5, 0.012]));
      break;
    case "hollow_wall":
      for (const [n, r, l, c] of [[-0.08, 0.6, 0.5, 0.42], [0.1, 0.42, -0.7, 0.3], [0.05, 0.8, 0.2, 0.26]]) o.add(S(new V(0.018, c, 0.012), tt.dark(), [n, r, 0.012], [0, 0, l]));
      o.add(S(new Ct(0.13, 0.05, 10), _t("dust", 7827562, 1), [0.04, 0.025, 0.12]));
      break;
  }
  o.rotation.y = Math.atan2(e, s), o.position.set(e * 0.5, 0, s * 0.5);
  const a = new h.Group();
  return a.add(o), se(a);
}
function bi(i, t, e, s, o) {
  i.add(S(new Ct(s * 0.27, s * 0.8, 14), o, [t, s * 0.4, e]), S(new Z(s * 0.13, 14, 10), o, [t, s * 0.86, e - 0.02], void 0, [1, 1.1, 1]), S(new Z(s * 0.09, 12, 8), tt.pale(), [t, s * 0.86, e + s * 0.06], void 0, [0.85, 1.1, 0.7]));
}
function Hc(i, t) {
  const e = new h.Group();
  switch (i) {
    case "chained_man":
      e.add(Gi("Brother Corin"));
      for (let s = 0; s < 6; s++) e.add(S(new ut(0.035, 0.01, 6, 12), tt.iron(), [0.2 + s * 0.05, 0.025, 0.12 + Math.sin(s) * 0.04], [Math.PI / 2, 0, s % 2 ? 0.8 : -0.4]));
      break;
    case "freed_man":
      e.add(Gi("Brother Corin"));
      break;
    case "cold_camp":
      e.add(S(new Q(0.26, 0.3, 0.06, 14), tt.stone(), [0, 0.03, 0]));
      for (let s = 0; s < 4; s++) e.add(S(new Q(0.03, 0.035, 0.42, 8), t ? tt.dark() : tt.wood(), [0, 0.12, 0], [Math.PI / 2.6, s * Math.PI / 2, 0]));
      break;
    case "procession":
      for (const [s, o, a] of [[-0.24, -0.2, 0.95], [0.24, -0.16, 1], [-0.22, 0.26, 0.9]]) bi(e, s, o, a, _t("shroud", 8357014, 0.95));
      break;
    case "counting_engine":
      e.add(S(new V(0.62, 0.7, 0.44), tt.wood(), [0, 0.35, 0]), S(new Q(0.15, 0.15, 0.5, 18), tt.brass(), [0, 0.8, 0.04], [0, 0, Math.PI / 2]), S(new Ct(0.13, 0.16, 14), tt.brass(), [-0.18, 1.02, -0.06], [Math.PI, 0, 0])), e.add(S(new V(0.22, 0.09, 0.02), t ? tt.dark() : tt.paper(), [0, 0.8, 0.19]), S(new ut(0.1, 0.014, 8, 20), tt.iron(), [0.37, 0.5, 0], [0, Math.PI / 2, 0]), S(new Q(0.014, 0.014, 0.12, 8), tt.iron(), [0.42, 0.6, 0], [0, 0, Math.PI / 2]));
      break;
    case "unpaid_table":
      e.add(S(new V(0.92, 0.05, 0.56), tt.wood(), [0, 0.46, 0]));
      for (const s of [-0.4, 0.4]) for (const o of [-0.22, 0.22]) e.add(S(new V(0.05, 0.44, 0.05), tt.wood(), [s, 0.22, o]));
      if (!t) for (let s = 0; s < 7; s++) e.add(S(new Ct(0.06, 0.06, 10), tt.gold(), [-0.36 + s * 0.12, 0.515, s % 2 ? 0.12 : -0.12]));
      break;
    case "blind_whelp":
    case "whelp_grown": {
      const s = i === "whelp_grown" ? 1.9 : 1, o = new h.Group();
      o.add(S(new Z(0.16, 16, 12), tt.pale(), [0, 0.16, -0.05], void 0, [0.9, 0.8, 1.35]), S(new Z(0.095, 14, 10), tt.pale(), [0, 0.2, 0.2], void 0, [0.9, 0.85, 1.2]));
      for (const a of [-0.1, 0.1]) for (const n of [-0.16, 0.1]) o.add(S(new Q(0.025, 0.035, 0.14, 8), tt.pale(), [a, 0.07, n]), S(new Ct(0.028, 0.08, 6), tt.dark(), [a, 0.02, n + 0.06], [Math.PI / 2, 0, 0]));
      o.scale.setScalar(s), e.add(o);
      break;
    }
    case "still_place":
      if (e.add(S(new Q(0.4, 0.46, 0.3, 18), tt.stone(), [0, 0.15, 0]), S(new Q(0.3, 0.3, 0.02, 18), tt.dark(), [0, 0.305, 0])), !t) for (let s = 0; s < 9; s++) e.add(S(new Z(0.012, 6, 4), tt.pale(), [Math.cos(s * 2.4) * 0.03 * s, 0.42 + s % 4 * 0.1, Math.sin(s * 2.4) * 0.03 * s]));
      break;
    case "collector":
      bi(e, 0, -0.16, 1.15, _t("clerk", 2499371, 0.95)), e.add(S(new V(0.5, 0.04, 0.3), tt.wood(), [0, 0.42, 0.18]), S(new V(0.26, 0.03, 0.18), tt.paper(), [0, 0.455, 0.18]));
      for (const s of [-0.21, 0.21]) e.add(S(new V(0.04, 0.4, 0.04), tt.wood(), [s, 0.2, 0.18]));
      break;
    case "lender":
    case "lender_back":
      bi(e, 0, -0.26, 0.9, _t("lender", 4865848, 0.95)), e.add(S(new V(0.5, 0.04, 0.32), tt.wood(), [0, 0.36, 0.08]), S(new V(0.44, 0.012, 0.28), _t("cloth", 5907760, 0.95), [0, 0.386, 0.08]));
      for (const s of [-0.21, 0.21]) e.add(S(new V(0.04, 0.34, 0.26), tt.wood(), [s, 0.17, 0.08]));
      e.add(S(new Q(0.11, 0.13, 0.2, 14), tt.wood(), [0, 0.1, 0.38])), i === "lender" && !t && e.add(S(new V(0.03, 0.02, 0.18), tt.iron(), [-0.14, 0.4, 0.08]), S(new Q(0.02, 0.025, 0.09, 8), tt.pale(), [0, 0.44, 0.08]), S(new Z(0.035, 12, 8), tt.brass(), [0.14, 0.42, 0.08]));
      break;
    case "thirsty_lamp":
      e.add(S(new Q(0.2, 0.26, 0.08, 16), tt.iron(), [0, 0.04, 0]), S(new Q(0.045, 0.06, 0.55, 10), tt.iron(), [0, 0.34, 0]), S(new Q(0.28, 0.13, 0.15, 18), tt.iron(), [0, 0.68, 0]), S(new Q(0.24, 0.24, 0.01, 18), t ? tt.gold() : tt.dark(), [0, 0.752, 0])), t && e.add(S(new Ct(0.05, 0.16, 10), tt.gold(), [0, 0.84, 0]));
      break;
    case "cage":
      e.add(S(new V(0.84, 0.05, 0.84), tt.iron(), [0, 0.025, 0]), S(new V(0.84, 0.05, 0.84), tt.iron(), [0, 1.05, 0]));
      for (let s = 0; s < 5; s++) for (const o of [-0.38, 0.38]) e.add(S(new Q(0.018, 0.018, 1, 8), tt.iron(), [-0.38 + s * 0.19, 0.53, o]), S(new Q(0.018, 0.018, 1, 8), tt.iron(), [o, 0.53, -0.38 + s * 0.19]));
      e.add(S(new Z(0.24, 16, 12), tt.dark(), [0, 0.32, -0.04], void 0, [1, 1.1, 0.9]), S(new V(0.09, 0.12, 0.05), tt.brass(), [0, 0.55, 0.42]));
      for (const s of [-0.06, 0.06]) e.add(S(new Z(0.02, 8, 6), tt.gold(), [s, 0.44, 0.16]));
      break;
    case "seventh_guest":
      e.add(S(new V(0.36, 0.04, 0.36), tt.wood(), [0, 0.36, 0]), S(new V(0.36, 0.5, 0.04), tt.wood(), [0, 0.62, -0.17]), S(new V(0.2, 0.09, 0.14), tt.paper(), [0, 0.43, 0]), S(new V(0.12, 0.08, 0.01), tt.paper(), [0, 0.52, 0.02], [-0.3, 0, 0]));
      for (const s of [-0.15, 0.15]) for (const o of [-0.15, 0.15]) e.add(S(new V(0.04, 0.35, 0.04), tt.wood(), [s, 0.17, o]));
      break;
  }
  return se(e);
}
const Bt = (i, t, e = 0.9, s = 0) => dt(`disc_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), le = (i, t, e = 1) => dt(`disc_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: e < 1, opacity: e, depthWrite: e >= 1 })), rt = {
  stone: () => Bt("stone", 7300957),
  dark: () => Bt("dark", 2367775, 1),
  wood: () => Bt("wood", 5914665, 0.86),
  iron: () => Bt("iron", 4474959, 0.5, 0.6),
  bronze: () => Bt("bronze", 9399350, 0.42, 0.7),
  cloth: () => Bt("cloth", 7158580, 0.95),
  paper: () => Bt("paper", 13483933, 0.95),
  soot: () => Bt("soot", 1315087, 1)
};
function Os(i, t, e, s, o) {
  i.add(S(new Z(0.06 * e, 10, 8), le(`core_${s}`, s), t, void 0, [1, 1.7, 1])), i.add(S(new Z(0.11 * e, 10, 8), le(`shell_${o}`, o, 0.4), [t[0], t[1] + 0.02 * e, t[2]], void 0, [1, 1.75, 1]));
}
function Si(i, t, e = 0.26) {
  i.add(S(new V(e * 2.4, 0.1, e * 2.4), rt.stone(), [0, 0.05, 0])), i.add(S(new Q(e * 0.72, e * 0.86, t - 0.18, 10), rt.stone(), [0, t / 2, 0])), i.add(S(new V(e * 2.1, 0.08, e * 2.1), rt.stone(), [0, t - 0.05, 0]));
}
function jc(i, t) {
  const e = new h.Group();
  switch (i) {
    case "wick_shrine": {
      Si(e, 0.62), e.add(S(new Q(0.3, 0.16, 0.16, 20), rt.bronze(), [0, 0.7, 0])), e.add(S(new Q(0.25, 0.25, 0.02, 20), t ? le("oil", 16756810) : rt.soot(), [0, 0.775, 0])), e.add(S(new ut(0.16, 0.016, 8, 26), rt.bronze(), [0, 0.38, 0.215])), t && Os(e, [0, 0.86, 0], 1.1, 16773314, 16752700);
      break;
    }
    case "peddlers_rest": {
      e.add(S(new V(0.84, 0.46, 0.4), rt.wood(), [0, 0.23, 0])), e.add(S(new V(0.92, 0.05, 0.5), rt.wood(), [0, 0.48, 0]));
      for (const s of [-0.41, 0.41]) e.add(S(new V(0.05, 0.72, 0.05), rt.wood(), [s, 0.84, -0.16]));
      e.add(S(new V(0.96, 0.05, 0.5), rt.cloth(), [0, 1.2, 0.02], [0.24, 0, 0])), e.add(S(new V(0.8, t ? 0.62 : 0.24, 0.03), rt.wood(), [0, t ? 0.84 : 1.02, -0.16])), e.add(S(new V(0.18, 0.13, 0.14), rt.iron(), [-0.27, 0.565, 0.04])), e.add(S(new V(0.2, 0.025, 0.16), rt.paper(), [0.28, 0.515, 0.06], [0, 0.3, 0])), t || e.add(S(new V(0.17, 0.12, 0.13), rt.paper(), [0.02, 0.56, 0.02], [0, 0.2, 0]));
      break;
    }
    case "sealed_grave": {
      e.add(S(new V(0.62, 0.34, 0.94), rt.stone(), [0, 0.17, 0])), e.add(S(new V(0.46, 0.02, 0.78), rt.soot(), [0, 0.345, 0]));
      const s = new h.Group();
      s.add(S(new V(0.68, 0.09, 1), rt.stone()), S(new V(0.08, 0.03, 0.62), rt.iron(), [0, 0.055, 0]), S(new V(0.34, 0.03, 0.08), rt.iron(), [0, 0.055, -0.14])), t ? (s.position.set(0.44, 0.24, 0.02), s.rotation.z = -1.1) : s.position.set(0, 0.4, 0), e.add(s);
      break;
    }
    case "glass_flame": {
      if (Si(e, 0.5), t) {
        for (let s = 0; s < 7; s++) e.add(S(new V(0.05, 0.012, 0.09), le("glass", 12572892, 0.4), [Math.cos(s * 0.9) * 0.17, 0.52, Math.sin(s * 0.9) * 0.17], [0.2, s, 0.3]));
        e.add(S(new Q(0.2, 0.2, 6e-3, 20), rt.soot(), [0, 0.505, 0]));
      } else
        Os(e, [0, 0.72, 0], 1.3, 16777215, 13624575), e.add(S(new Q(0.2, 0.2, 0.34, 20, 1, !0), le("glass", 12572892, 0.4), [0, 0.68, 0])), e.add(S(new Z(0.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), le("glass", 12572892, 0.4), [0, 0.85, 0])), e.add(S(new Z(0.035, 8, 6), rt.bronze(), [0, 1.07, 0]));
      break;
    }
    case "unlit_library": {
      e.add(S(new V(0.1, 0.62, 0.1), rt.wood(), [0, 0.31, 0]), S(new V(0.44, 0.07, 0.36), rt.wood(), [0, 0.035, 0]));
      const s = new h.Group();
      if (s.add(S(new V(0.72, 0.05, 0.5), rt.wood())), t) s.add(S(new V(0.3, 0.06, 0.36), rt.cloth(), [0, 0.055, 0], [0, 0.15, 0]));
      else for (const o of [-1, 1]) s.add(S(new V(0.27, 0.035, 0.34), rt.paper(), [o * 0.14, 0.045, 0], [0, 0, o * 0.09]));
      s.position.set(0, 0.68, 0), s.rotation.x = 0.34, e.add(s);
      break;
    }
    case "choir_circle": {
      e.add(S(new Q(0.34, 0.4, 0.3, 9), rt.stone(), [0, 0.15, 0]));
      const s = t ? le("choir", 14714474) : Bt("chalk", 12433062);
      e.add(S(new h.TorusGeometry(0.22, 0.016, 6, 30, t ? Math.PI * 2 : Math.PI * 1.7), s, [0, 0.305, 0], [-Math.PI / 2, 0, 0.45])), e.add(S(new Z(0.035, 8, 6), s, [0, 0.31, 0]));
      break;
    }
    case "black_hearth": {
      for (let s = 0; s < 9; s++) {
        const o = s / 9 * Math.PI * 2;
        e.add(S(new Z(0.12, 8, 6), rt.stone(), [Math.cos(o) * 0.33, 0.07, Math.sin(o) * 0.33], [0, o, 0], [1, 0.8, 1]));
      }
      for (let s = 0; s < 4; s++) e.add(S(new Q(0.04, 0.05, 0.5, 8), rt.soot(), [0, 0.13, 0], [1.25, s * Math.PI / 4, 0]));
      if (t) for (const [s, o, a] of [[0, 0, 2], [0.11, 0.05, 1.3], [-0.1, -0.04, 1.4]]) Os(e, [s, 0.24 + a * 0.05, o], a, 16773314, 16751162);
      else for (const [s, o, a] of [[0, 0, 2.1], [0.11, 0.05, 1.4], [-0.1, -0.04, 1.5]]) e.add(S(new Ct(0.1 * a, 0.32 * a, 10), le("blackfire", 722706, 0.86), [s, 0.12 + 0.16 * a, o]), S(new Ct(0.12 * a, 0.35 * a, 10), le("blackrim", 5982860, 0.22), [s, 0.12 + 0.17 * a, o]));
      break;
    }
    case "eternal_flame": {
      Si(e, 0.78, 0.22), e.add(S(new ut(0.24, 0.02, 8, 30), rt.bronze(), [0, 1.06, 0])), e.add(S(new Q(0.14, 0.08, 0.12, 16), rt.bronze(), [0, 0.84, 0])), t || Os(e, [0, 1.04, 0], 2, 16777215, 16761962);
      break;
    }
    case "singing_stone": {
      e.add(S(new V(0.5, 1.36, 0.34), rt.stone(), [0, 0.68, 0], [0, 0.2, 0.03])), e.add(S(new V(0.38, 0.22, 0.28), rt.stone(), [0.02, 1.42, 0], [0, 0.35, 0.12])), e.add(S(new Z(0.12, 14, 10), t ? le("voice", 11122904) : Bt("polished", 3947072, 0.25, 0.1), [0.035, 1.02, 0.165], [0, 0.2, 0], [1.2, 0.7, 0.3]));
      break;
    }
    case "tenth_camp": {
      e.add(S(new V(0.8, 0.14, 0.62), rt.stone(), [0, 0.07, 0], [0, 0.12, 0]));
      for (let s = 0; s < 3; s++) e.add(S(new V(0.42 - s * 0.07, 6e-3, 0.022), rt.dark(), [-0.05 + s * 0.02, 0.143, 0.1 + s * 0.07], [0, 0.12, 0]));
      t ? e.add(S(new V(0.3, 0.012, 0.24), rt.paper(), [0.05, 0.148, -0.12], [0, 0.4, 0])) : (e.add(S(new V(0.26, 0.17, 0.2), rt.paper(), [0.05, 0.225, -0.12], [0, 0.4, 0])), e.add(S(new V(0.27, 0.175, 0.025), rt.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0]), S(new V(0.025, 0.175, 0.21), rt.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0])));
      break;
    }
  }
  return se(e);
}
function Xc(i, t, e, s, o) {
  const a = new h.Group(), n = new h.MeshBasicMaterial({ color: 11450070, transparent: !0, opacity: t ? 0.12 : e ? 0.55 : 0.2, depthWrite: !1, fog: !1 }), r = (c, d) => {
    a.add(S(new V(0.05, d, 0.05), n, [-c / 2, d / 2, 0.03]), S(new V(0.05, d, 0.05), n, [c / 2, d / 2, 0.03]), S(new V(c + 0.05, 0.05, 0.05), n, [0, d, 0.03]));
  };
  if (i === "door")
    t || (r(0.62, 0.98), e && a.add(S(new V(0.54, 0.92, 0.03), rt.dark(), [0, 0.47, 0.02]), S(new Z(0.03, 8, 6), rt.bronze(), [0.18, 0.46, 0.05])));
  else if (i === "shrine") {
    if (r(0.56, 0.96), e || t) {
      a.add(S(new Z(0.17, 16, 12), Bt("faceless", 10130574, 0.7), [0, 0.7, 0.05], void 0, [0.85, 1.15, 0.5]));
      for (const c of [-1, 1]) a.add(S(new Z(0.08, 10, 8), Bt("faceless", 10130574, 0.7), [c * 0.07, 0.33, 0.12], void 0, [1, 0.45, 0.8]));
      t || a.add(S(new Ct(0.07, 0.06, 10), Bt("dust", 7828108, 1), [0, 0.38, 0.13]));
    }
  } else if (r(0.66, 1), e && !t) {
    a.add(S(new V(0.58, 0.96, 0.02), rt.soot(), [0, 0.49, 0.015]));
    const c = Bt("shawl", 4998744, 0.96);
    a.add(S(new Ct(0.2, 0.62, 14), c, [0.04, 0.31, 0.12]), S(new Z(0.12, 14, 10), c, [0.04, 0.68, 0.12])), a.add(S(new Z(0.085, 12, 8), Bt("unface", 12038312, 0.8), [0.04, 0.67, 0.18], void 0, [0.85, 1.05, 0.7])), a.add(S(new V(0.12, 0.12, 0.1), rt.wood(), [-0.17, 0.06, 0.16]));
  }
  a.rotation.y = Math.atan2(s, o), a.position.set(s * 0.5, 0, o * 0.5);
  const l = new h.Group();
  return l.add(a), se(l);
}
const Yc = { flame: 1511950, fire: 10194804, cold: 7309972, dark: 4867136, fray: 7170176 }, Kc = { flame: 14722136, fire: 15784352, cold: 11066602, dark: 11117513, fray: 12891624 };
function qc(i, t, e) {
  const s = new h.Group(), o = new h.MeshBasicMaterial({ color: t ? Kc[i] : Yc[i], transparent: !0, opacity: t ? 0.55 : 0.34, depthWrite: !1 });
  let a = e >>> 0;
  const n = () => ((a = Math.imul(a ^ a >>> 15, 2246822519) + 2654435769) >>> 0) / 4294967296;
  for (let r = 0; r < 4; r++)
    for (let l = -0.32; l < 0.3; ) {
      const c = 0.03 + n() * 0.08, d = new h.Mesh(new h.PlaneGeometry(c, 0.018 + n() * 0.05), o);
      d.rotation.set(-Math.PI / 2, 0, (n() - 0.5) * 0.35), d.position.set(l + c / 2, 0, -0.21 + r * 0.14 + (n() - 0.5) * 0.015), t || n() < 0.62 ? s.add(d) : d.geometry.dispose(), l += c + 0.025 + n() * 0.02;
    }
  return s.rotation.y = (n() - 0.5) * 0.5, s;
}
let fe = null;
function Zc() {
  if (fe) return fe;
  const i = La().image, t = new Uint8Array(i.data);
  for (let e = 0; e < i.height; e++) for (let s = 0; s < i.width; s++) {
    const o = (e * i.width + s) * 4, a = e / i.height;
    t.set([214, 224, 240, Math.round(t[o + 3] * (0.15 + 0.85 * Math.min(1, a / 0.55)))], o);
  }
  return fe = new h.DataTexture(t, i.width, i.height, h.RGBAFormat), fe.colorSpace = h.SRGBColorSpace, fe.magFilter = fe.minFilter = h.LinearFilter, fe.userData.shared = !0, fe.needsUpdate = !0, fe;
}
function Qc(i) {
  const t = new h.MeshBasicMaterial({ map: Zc(), transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, fog: !1 }), e = new h.PlaneGeometry(i ? 0.95 : 0.78, i ? 1.9 : 1.3);
  return e.translate(0, i ? 0.95 : 0.65, 0), new h.Mesh(e, t);
}
function Jc(i) {
  const t = new h.Group(), e = Bt("bone", 13221540, 0.82), s = new h.Group();
  s.add(S(new Z(0.1, 14, 10), e, [0, 0.08, 0.3], [0.5, 0.3, 0], [1.05, 0.95, 1.1]));
  for (const o of [-0.036, 0.036]) s.add(S(new Z(0.024, 8, 6), rt.soot(), [o + 0.02, 0.105, 0.39]));
  for (let o = 0; o < 4; o++) s.add(S(new ut(0.11 - o * 0.012, 0.014, 6, 16), e, [0, 0.04, 0.14 - o * 0.07], [0, 0, 0], [1, 0.6, 1]));
  for (const [o, a, n, r] of [[-0.09, -0.3, 0.12, 0.34], [0.09, -0.28, -0.2, 0.32], [-0.23, 0.08, 0.7, 0.26], [0.24, 0.12, -0.9, 0.24]])
    s.add(S(new Q(0.017, 0.021, r, 8), e, [o, 0.028, a], [Math.PI / 2, 0, n]));
  return s.add(S(new V(0.42, 0.012, 0.6), rt.cloth(), [0, 0.012, 0.02], [0, 0.2, 0])), s.add(S(new Q(0.022, 0.028, 0.36, 10), rt.wood(), [0.36, 0.035, 0.2], [Math.PI / 2, 0, 0.5])), s.add(S(new Z(0.05, 10, 8), rt.soot(), [0.27, 0.05, 0.36])), s.rotation.y = i % 628 / 100, t.add(s), se(t);
}
const Kt = 6177065, Ot = 4864040, It = 4606544, At = 10122296, Oe = 13214282, oe = 2038552, la = 10261893, ae = 13616294, td = 13615778, Ae = [12075322, 5216858, 4880576], Rt = Math.PI / 2;
function ha(i, t, e, s, o) {
  i.put("cone", t, e, [0, o * 0.4, 0], [0.5, o * 0.85, 0.44]), i.put("ball", t, e, [0, o * 0.62, 0], [0.36, 0.26, 0.28]), i.put("ball", t, e, [0, o * 0.86, -0.02], [0.25, 0.28, 0.26]), i.put("ball", t === "glass" ? "glass" : "clay", s, [0, o * 0.85, 0.05], [0.17, 0.2, 0.18]);
  for (const a of [-0.17, 0.17])
    i.put("cyl", t, e, [a, o * 0.5, 0.1], [0.09, 0.26, 0.09], [1, 0, a > 0 ? -0.3 : 0.3]), i.put("ball", t === "glass" ? "glass" : "clay", s, [a * 0.7, o * 0.42, 0.22], 0.07);
}
function ca(i, t, e, s) {
  for (const o of [-t, t]) for (const a of [-e, e]) i.put("slab", "wood", Ot, [o, s / 2, a], [0.05, s, 0.05]);
}
const ed = {
  cabinet(i, t, e) {
    i.put("box", "wood", Kt, [0, 0.5, -0.2], [0.72, 1, 0.36]);
    for (const s of [-0.17, 0.17])
      i.put("slab", "wood", Ot, [s, 0.5, -0.01], [0.31, 0.88, 0.02]), i.put("ball", "iron", At, [s * 0.35, 0.5, 0.015], 0.035);
    i.put("slab", "cloth", Ae[e % 3], [0.17, 0.8, 0.012], [0.16, 0.1, 0.01]), i.put("slab", "wood", Ot, [0, 1.02, -0.2], [0.8, 0.05, 0.42]);
  },
  gauge(i) {
    i.put("cyl", "iron", It, [0, 0.45, -0.3], [0.08, 0.9, 0.08]), i.put("cyl", "iron", At, [0, 0.98, -0.28], [0.42, 0.08, 0.42], [Rt, 0, 0]), i.put("cyl", "bone", ae, [0, 0.98, -0.235], [0.34, 0.02, 0.34], [Rt, 0, 0]), i.put("slab", "iron", oe, [0.05, 1.03, -0.22], [0.02, 0.16, 0.01], [0, 0, -0.8]);
    for (let t = 0; t < 4; t++) i.put("slab", "stone", 9416872, [0, 0.24 + t * 0.2, -0.47], [0.9, 0.015, 0.01]);
  },
  figure: (i) => ha(i, "cloth", 5654586, 11898220, 0.95),
  ghost: (i) => ha(i, "glass", 10470616, 14676730, 1.25),
  eggs(i, t) {
    i.put("cyl", "iron", It, [0, 0.3, 0], [0.05, 0.6, 0.05]), i.put("cone", "iron", At, [0, 0.62, 0], [0.42, 0.34, 0.42]);
    for (let e = 0; e < 5; e++) {
      const s = e * 1.26 + t;
      i.put("ball", "glass", 12574916, [Math.cos(s) * 0.14, 0.42 - e % 2 * 0.08, Math.sin(s) * 0.14], [0.13, 0.18, 0.13]), i.put("ball", "dark", oe, [Math.cos(s) * 0.14, 0.4 - e % 2 * 0.08, Math.sin(s) * 0.14], [0.04, 0.07, 0.04]);
    }
  },
  nameplates(i) {
    i.put("box", "stone", i.stone, [0, 0.55, -0.36], [0.92, 1.1, 0.16]);
    for (let t = 0; t < 6; t++) {
      const e = [t % 2 ? 0.21 : -0.21, 0.88 - Math.floor(t / 2) * 0.26, -0.275];
      i.put("slab", t === 5 ? "dark" : "iron", t === 5 ? oe : Oe, e, [0.34, 0.15, 0.015]);
    }
  },
  nameplate(i) {
    i.put("box", "iron", It, [0, 0.11, 0], [0.42, 0.2, 0.24]), i.put("slab", "iron", It, [0, 0.29, -0.15], [0.42, 0.22, 0.03], [-0.35, 0, 0]), i.put("slab", "iron", Oe, [0, 0.22, 0.02], [0.28, 0.02, 0.13]), i.put("cyl", "wood", Kt, [0.34, 0.03, 0.08], [0.035, 0.3, 0.035], [Rt, 0, 0.5]);
  },
  chart(i) {
    i.put("slab", "wood", Ot, [0, 0.8, -0.42], [0.86, 0.66, 0.04]), i.put("slab", "cloth", la, [0, 0.8, -0.395], [0.76, 0.56, 0.01]);
    for (let t = 0; t < 3; t++)
      i.put("ring", "iron", Ae[t], [-0.22 + t * 0.22, 0.86, -0.385], [0.07, 0.07, 0.03]), i.put("slab", "dark", oe, [-0.22 + t * 0.22, 0.68, -0.386], [0.012, 0.18, 6e-3]);
    for (const t of [-0.36, 0.36]) i.put("slab", "wood", Ot, [t, 0.25, -0.42], [0.05, 0.5, 0.05]);
  },
  valve(i, t, e) {
    i.put("cyl", "iron", It, [0, 0.3, 0], [0.16, 0.6, 0.16]);
    for (const s of [0.06, 0.5]) i.put("cyl", "iron", At, [0, s, 0], [0.24, 0.05, 0.24]);
    i.put("ring", "iron", Ae[e % 3], [0, 0.68, 0], [0.2, 0.2, 0.22], [Rt, 0, 0]);
    for (const s of [0, Rt]) i.put("slab", "iron", Ae[e % 3], [0, 0.68, 0], [0.36, 0.025, 0.035], [0, s, 0]);
  },
  oven(i) {
    i.put("box", "stone", i.stone, [0, 0.42, -0.18], [0.86, 0.84, 0.5]), i.put("box", "dark", oe, [0, 0.36, 0.06], [0.4, 0.34, 0.06]), i.put("slab", "iron", It, [0.32, 0.36, 0.14], [0.03, 0.36, 0.3]), i.put("box", "stone", i.stone, [0, 1.05, -0.28], [0.34, 0.5, 0.3]), i.put("ball", "clay", 11106623, [0, 0.24, 0.05], [0.24, 0.12, 0.12]);
  },
  booth(i) {
    i.put("slab", "wood", Ot, [0, 0.5, -0.1], [0.95, 0.06, 0.4]), i.put("slab", "wood", Kt, [0, 0.25, -0.1], [0.92, 0.5, 0.05]);
    for (let t = 0; t < 6; t++) i.put("cyl", "iron", It, [-0.4 + t * 0.16, 0.85, -0.1], [0.03, 0.64, 0.03]);
    i.put("slab", "iron", It, [0, 1.18, -0.1], [0.95, 0.05, 0.06]);
  },
  hooks(i, t, e) {
    i.put("slab", "wood", Ot, [0, 0.95, -0.42], [0.95, 0.1, 0.05]);
    for (let s = 0; s < 4; s++) {
      const o = -0.36 + s * 0.24;
      if (i.put("ring", "iron", At, [o, 0.9, -0.36], 0.05), e && s === 2) {
        i.put("slab", "cloth", la, [o, 0.78, -0.37], [0.08, 0.12, 0.01]);
        continue;
      }
      i.put(s % 2 ? "box" : "cone", s % 2 ? "cloth" : "iron", [7036747, It, 8014394, 5858411][(s + t) % 4], [o, 0.68, -0.36], [0.15, 0.3, 0.09]);
    }
  },
  target(i, t) {
    i.put("cyl", "wood", Kt, [0, 0.78, -0.3], [0.66, 0.08, 0.66], [Rt, 0, 0]), i.put("ring", "cloth", Ae[0], [0, 0.78, -0.25], [0.24, 0.24, 0.08]), i.put("cyl", "cloth", Ae[0], [0, 0.78, -0.255], [0.1, 0.02, 0.1], [Rt, 0, 0]), i.put("slab", "dark", oe, [0.08, 0.86, -0.25], [0.02, 0.42, 0.01], [0, 0, 0.5 + t % 3 * 0.3]);
    for (const e of [-0.2, 0.2]) i.put("slab", "wood", Ot, [e, 0.28, -0.32], [0.05, 0.56, 0.05]);
  },
  bench(i) {
    i.put("slab", "wood", Kt, [0, 0.34, 0], [0.95, 0.06, 0.32]), ca(i, 0.4, 0.1, 0.34);
    for (let t = 0; t < 9; t++) i.put("slab", "dark", oe, [-0.36 + t * 0.09, 0.372, 0.02], [0.012, 4e-3, 0.14]);
  },
  specimen(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.44, 0.6, 0.44]), i.put("rock", "glass", 14866175, [0, 0.74, 0], [0.18, 0.28, 0.18]), i.put("ball", "glass", 14674674, [0, 0.74, 0], [0.42, 0.44, 0.42]), i.put("cyl", "iron", At, [0, 0.61, 0], [0.48, 0.04, 0.48]);
  },
  tray(i, t, e) {
    i.put("slab", "wood", Kt, [0, 0.44, 0], [0.62, 0.05, 0.42]), ca(i, 0.26, 0.16, 0.44);
    for (let s = 0; s < 6; s++) i.put("rock", "glass", Ae[e % 3], [-0.2 + s % 3 * 0.2, 0.51, s < 3 ? -0.08 : 0.1], 0.11);
  },
  fossil(i, t, e) {
    if (i.put("box", "stone", i.stone, [0, 0.6, -0.4], [0.95, 1.05, 0.16]), e === 0) for (let s = 0; s < 4; s++) i.put("ring", "bone", ae, [s * 0.015, 0.62, -0.31], [0.32 - s * 0.075, 0.32 - s * 0.075, 0.1]);
    else if (e === 1) {
      for (let s = 0; s < 6; s++) i.put("slab", "bone", ae, [-0.3 + s * 0.12, 0.62 + Math.sin(s) * 0.05, -0.3], [0.1, 0.34 - s * 0.03, 0.03], [0, 0, 0.35]);
      i.put("cone", "bone", ae, [-0.38, 0.6, -0.3], [0.16, 0.22, 0.05], [0, 0, Rt]);
    } else {
      i.put("ball", "bone", ae, [0, 0.5, -0.3], [0.13, 0.2, 0.05]);
      for (const s of [-1, 1]) for (let o = 0; o < 3; o++) i.put("cyl", "bone", ae, [s * (0.2 + o * 0.03), 0.72 - o * 0.12, -0.3], [0.025, 0.38, 0.025], [0, 0, s * (0.9 + o * 0.25)]);
    }
  },
  lift(i) {
    i.put("slab", "wood", Ot, [0, 0.1, 0], [0.92, 0.08, 0.92], [0.05, 0, 0.09]);
    for (const t of [-0.42, 0.42]) for (const e of [-0.42, 0.42]) i.put("slab", "iron", It, [t, 0.66, e], [0.05, 1.15, 0.05], [0, 0, 0.09]);
    for (const t of [-0.42, 0.42]) i.put("slab", "iron", It, [-0.05, 1.24, t], [0.92, 0.05, 0.05], [0, 0, 0.09]);
    i.put("cyl", "cloth", 8022604, [-0.05, 1.7, 0], [0.03, 0.95, 0.03]);
  },
  glassroot(i, t) {
    for (let e = 0; e < 7; e++) {
      const s = e * 0.9 + t, o = 0.3 + (e * 37 + t) % 5 * 0.11;
      i.put("cone", "glass", e % 2 ? 10479861 : 13104383, [Math.cos(s) * 0.2, o / 2, Math.sin(s) * 0.2], [0.1, o, 0.1], [Math.sin(s) * 0.35, 0, -Math.cos(s) * 0.35]);
    }
  },
  limb(i, t) {
    for (const e of [-0.3, 0.3]) i.put("slab", "wood", Ot, [e, 0.14, -0.1], [0.07, 0.28, 0.4]);
    i.put("cyl", "iron", At, [-0.16, 0.36, -0.1], [0.2, 0.46, 0.2], [0, 0, Rt]), i.put("ball", "iron", It, [0.08, 0.36, -0.1], 0.24), i.put("cyl", "iron", At, [0.27, 0.36, -0.1], [0.16, 0.32, 0.16], [0, 0, Rt]);
    for (let e = 0; e < 3; e++) i.put("slab", "iron", It, [0.48, 0.36, -0.18 + e * 0.08], [0.18, 0.04, 0.05], [0, 0, (t % 2 ? 1 : -1) * 0.2]);
  },
  press(i, t, e) {
    i.put("box", "iron", It, [0, 0.25, -0.2], [0.6, 0.5, 0.42]);
    for (const s of [-0.24, 0.24]) i.put("cyl", "iron", It, [s, 0.8, -0.2], [0.07, 0.6, 0.07]);
    i.put("slab", "iron", It, [0, 1.1, -0.2], [0.62, 0.1, 0.24]), i.put("cyl", "iron", At, [0, 0.86, -0.2], [0.12, 0.42, 0.12]), i.put("cyl", "iron", Oe, [0, 0.53, -0.1], [0.24 - e * 0.03, 0.04, 0.24 - e * 0.03]), i.put("slab", "wood", Kt, [0, 1.18, -0.2], [0.8, 0.04, 0.05], [0, 0.4 + e * 0.5, 0]);
  },
  clock(i) {
    i.put("box", "wood", Kt, [0, 0.6, -0.32], [0.42, 1.2, 0.26]), i.put("cone", "wood", Ot, [0, 1.3, -0.32], [0.56, 0.22, 0.36]), i.put("cyl", "bone", ae, [0, 0.98, -0.18], [0.3, 0.02, 0.3], [Rt, 0, 0]), i.put("slab", "dark", oe, [-0.045, 1, -0.165], [0.02, 0.1, 0.01], [0, 0, 1.3]), i.put("slab", "dark", oe, [0.05, 1.02, -0.165], [0.015, 0.12, 0.01], [0, 0, -1.1]), i.put("cyl", "iron", At, [0, 0.46, -0.18], [0.14, 0.02, 0.14], [Rt, 0, 0]), i.put("slab", "iron", At, [0, 0.62, -0.18], [0.015, 0.3, 0.01]);
  },
  mirror(i) {
    i.put("cyl", "iron", It, [0, 0.3, 0], [0.07, 0.6, 0.07]), i.put("cyl", "iron", It, [0, 0.03, 0], [0.4, 0.06, 0.4]), i.put("cyl", "iron", At, [0, 0.8, 0], [0.76, 0.05, 0.76], [0.95, 0, 0]), i.put("cyl", "glass", 15266807, [0, 0.82, 0.02], [0.68, 0.05, 0.68], [0.95, 0, 0]);
  },
  fern(i, t) {
    i.put("cyl", "clay", 9067068, [0, 0.12, 0], [0.3, 0.24, 0.3]);
    for (let e = 0; e < 8; e++) {
      const s = e * 0.785 + t;
      i.put("cone", "cloth", e % 2 ? 10271114 : 8363892, [Math.cos(s) * 0.17, 0.38, Math.sin(s) * 0.17], [0.07, 0.42, 0.025], [Math.sin(s) * 0.75, 0, -Math.cos(s) * 0.75]);
    }
  },
  brazier(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "iron", It, [Math.cos(t * 2.1) * 0.16, 0.2, Math.sin(t * 2.1) * 0.16], [0.04, 0.42, 0.04]);
    i.put("cyl", "iron", It, [0, 0.42, 0], [0.5, 0.14, 0.5]), i.put("ring", "iron", At, [0, 0.49, 0], [0.26, 0.26, 0.3], [Rt, 0, 0]);
    for (let t = 0; t < 5; t++) i.put("rock", "glow", 16742954, [Math.cos(t * 1.3) * 0.12, 0.52, Math.sin(t * 1.3) * 0.12], 0.12);
    i.put("cone", "glow", 16752704, [0, 0.66, 0], [0.17, 0.3, 0.17]);
  },
  boat(i) {
    for (const t of [-1, 1]) for (let e = 0; e < 3; e++) i.put("slab", "wood", e % 2 ? Ot : Kt, [t * (0.1 + e * 0.07), 0.08 + e * 0.09, 0], [0.09, 0.03, 0.92 - e * 0.04], [0, 0, t * (0.5 + e * 0.25)]);
    for (const t of [-0.25, 0.2]) i.put("slab", "wood", Kt, [0, 0.24, t], [0.44, 0.03, 0.1]);
    i.put("cone", "wood", Ot, [0, 0.2, 0.52], [0.24, 0.24, 0.2], [Rt, 0, 0]);
  },
  mask(i, t, e) {
    i.put("box", "stone", i.stone, [0, 0.35, -0.2], [0.34, 0.7, 0.3]), i.put("ball", "glass", 2301995, [0, 0.95, -0.16], [0.32, 0.42, 0.16]);
    for (const s of [-0.07, 0.07]) (e !== 2 || s < 0) && i.put("slab", "bone", ae, [s, 1, -0.08], [0.07, e === 1 ? 0.012 : 0.035, 0.01]);
    i.put("slab", "bone", ae, [0, 0.86, -0.085], [0.08, e === 0 ? 0.08 : 0.015, 0.01]), i.put("slab", "iron", Oe, [0, 0.55, -0.045], [0.24, 0.07, 0.01]);
  },
  crown(i, t, e) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.42, 0.6, 0.42]);
    const s = e === 0 ? "iron" : e === 1 ? "glass" : "bone", o = e === 0 ? Oe : e === 1 ? 16770752 : ae;
    i.put("ring", s, o, [0, 0.67, 0], [0.17, 0.17, 0.24], [Rt + 0.12, 0, 0]);
    for (let a = 0; a < 5; a++) a !== e + 1 && i.put("cone", s, o, [Math.cos(a * 1.257) * 0.16, 0.76, Math.sin(a * 1.257) * 0.16], [0.06, 0.17, 0.06]);
  },
  plate(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.4, 0.6, 0.4]), i.put("cyl", "iron", At, [0, 0.65, 0.02], [0.66, 0.05, 0.66], [0.3, 0, 0]);
    for (let t = 0; t < 4; t++) i.put("slab", "dark", oe, [-0.12 + t % 2 * 0.24, 0.69 - (t > 1 ? 0.07 : 0), t > 1 ? 0.16 : -0.08], [0.16, 6e-3, 0.02], [0.3, t % 2 ? 0.5 : -0.3, 0]);
  },
  telescope(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "wood", Kt, [Math.cos(t * 2.1) * 0.14, 0.4, Math.sin(t * 2.1) * 0.14], [0.035, 0.84, 0.035], [-Math.sin(t * 2.1) * 0.3, 0, Math.cos(t * 2.1) * 0.3]);
    i.put("cyl", "iron", At, [0, 0.9, 0.05], [0.13, 0.62, 0.13], [Rt - 0.25, 0, 0]), i.put("cyl", "iron", At, [0, 0.98, 0.36], [0.17, 0.08, 0.17], [Rt - 0.25, 0, 0]), i.put("cyl", "glass", 13624558, [0, 0.99, 0.41], [0.14, 0.02, 0.14], [Rt - 0.25, 0, 0]);
  },
  mural(i, t) {
    i.put("slab", "stone", 10984582, [0, 0.78, -0.47], [0.92, 0.8, 0.03]), i.put("slab", "clay", 4086371, [0, 0.52, -0.45], [0.84, 0.2, 0.01]);
    for (let e = 0; e < 6; e++) {
      const s = -0.33 + e * 0.13;
      i.put("slab", "clay", [8014394, 5925706, 9071162][(e + t) % 3], [s, 0.7, -0.445], [0.07, 0.24, 0.01]), i.put("ball", "clay", 11898220, [s, 0.87, -0.445], [0.07, 0.07, 0.015]);
    }
    i.put("cone", "clay", 14197306, [0.02, 1.06, -0.445], [0.08, 0.13, 0.01]);
  },
  knots(i, t) {
    i.put("box", "stone", i.stone, [0, 0.4, -0.34], [0.26, 0.8, 0.2]), i.put("cyl", "cloth", 10521180, [0, 0.52, -0.21], [0.04, 0.5, 0.04]);
    for (let e = 0; e <= t % 3; e++) i.put("ball", "cloth", 11902056, [0, 0.64 - e * 0.14, -0.205], 0.09);
    i.put("ring", "cloth", 10521180, [0, 0.27, -0.2], [0.07, 0.07, 0.1]);
  },
  artwork(i, t) {
    i.put("cyl", "wood", Ot, [0, 0.22, 0], [0.46, 0.44, 0.46]), i.put("cyl", "iron", At, [0, 0.66, 0], [0.05, 0.44, 0.05]);
    for (let e = 0; e < 6; e++) {
      const s = e * 1.05 + t;
      i.put("cyl", "iron", At, [Math.cos(s) * 0.1, 0.8 + e % 3 * 0.06, Math.sin(s) * 0.1], [0.02, 0.26, 0.02], [Math.sin(s), 0, -Math.cos(s)]), i.put(e % 2 ? "ball" : "slab", e % 2 ? "glass" : "iron", e % 2 ? 12447479 : Oe, [Math.cos(s) * 0.22, 0.86 + e % 3 * 0.06, Math.sin(s) * 0.22], [0.06, 0.09, 0.03]);
    }
    i.put("ball", "clay", td, [0.16, 0.48, 0.1], 0.05);
  }
}, U = {
  bone: 13616294,
  boneOld: 11115904,
  wood: 6177065,
  woodOld: 4864040,
  char: 2038552,
  ash: 5591114,
  iron: 4606544,
  bronze: 10122296,
  gold: 13214282,
  cloth: 7036747,
  clothDark: 4603186,
  chalk: 14209988,
  wax: 13615778,
  water: 12575722,
  glassDark: 1711396,
  ember: 16742954,
  cyan: 9431295
};
function et(i, t) {
  return new h.Color(i).multiplyScalar(t).getHex();
}
function wt(i, t) {
  const e = Math.sin(i * 12.9898 + t * 78.233) * 43758.5453;
  return e - Math.floor(e);
}
function We(i, t, e = 0.11, s = 0) {
  const o = [s, 0, 0], a = (n, r, l) => Zs(t, o, n * e, r * e, l * e);
  i.put("ball", "bone", U.bone, t, [e * 1.15, e, e * 1.1], o), i.put("ball", "bone", U.boneOld, a(0, -0.35, 0.25), [e * 0.78, e * 0.42, e * 0.76], o);
  for (const n of [-1, 1])
    i.put("ball", "dark", U.char, a(n * 0.26, 0.02, 0.49), [e * 0.28, e * 0.3, e * 0.12], o), i.put("ball", "bone", U.bone, a(n * 0.4, -0.22, 0.35), [e * 0.24, e * 0.18, e * 0.3], o);
  i.put("ball", "dark", U.char, a(0, -0.2, 0.51), [e * 0.14, e * 0.18, e * 0.1], o), i.put("slab", "dark", U.char, a(0, -0.38, 0.52), [e * 0.46, e * 0.045, e * 0.06], o);
}
function Zs(i, t, e, s, o) {
  const a = new h.Vector3(e, s, o).applyEuler(new h.Euler(...t));
  return [i[0] + a.x, i[1] + a.y, i[2] + a.z];
}
function vi(i, t, e) {
  i.put("cyl", "bone", U.boneOld, Zs(t, e, 0, 0, -0.035), [0.025, 0.22, 0.025], e), i.put("cyl", "bone", U.bone, Zs(t, e, 0, 0, 0.055), [0.018, 0.16, 0.018], e);
  const s = new h.Euler().setFromQuaternion(
    new h.Quaternion().setFromEuler(new h.Euler(...e)).multiply(new h.Quaternion().setFromAxisAngle(new h.Vector3(1, 0, 0), Math.PI / 2))
  ), o = [s.x, s.y, s.z];
  for (let a = 0; a < 3; a++) {
    const n = 0.055 - a * 0.055, r = 0.18 - a * 0.015;
    i.put("ring", "bone", a === 1 ? U.boneOld : U.bone, Zs(t, e, 0, n, 5e-3), [r, 0.13, 0.13], o);
  }
}
function $t(i, t, e, s, o = U.bone) {
  i.put("cyl", "bone", o, t, [0.035, e, 0.035], s);
}
const da = {
  ...ed,
  grave_open(i, t) {
    i.put("box", "stone", et(i.stone, 0.85), [-0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", et(i.stone, 0.85), [0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", et(i.stone, 0.8), [0, 0.07, 0.4], [0.42, 0.14, 0.08]), i.put("box", "stone", et(i.stone, 0.8), [0, 0.07, -0.4], [0.42, 0.14, 0.08]), i.put("slab", "dark", U.char, [0, 0.03, 0], [0.4, 0.02, 0.74]), i.put("slab", "stone", i.stone, [0.37, 0.12, 0.02 + wt(t, 1) * 0.04], [0.42, 0.05, 0.84], [0, 0, -0.5]);
  },
  shield(i, t) {
    i.put("cyl", "iron", U.iron, [0, 0.32, 0], [0.52, 0.04, 0.52], [Math.PI / 2 - 0.14, 0, 0]), i.put("ball", "iron", U.bronze, [0, 0.33, 0.035], [0.13, 0.13, 0.08]), i.put("ring", "iron", U.bronze, [0, 0.32, 0.015], [0.5, 0.5, 0.5], [-0.14, 0, 0]), i.put("cyl", "wood", U.woodOld, [0.1, 0.26, -0.18], [0.035, 0.66, 0.035], [0.7, 0, 0.1 + wt(t, 1) * 0.2]);
  },
  machine(i, t) {
    i.put("box", "iron", U.iron, [0, 0.16, -0.12], [0.62, 0.3, 0.34]), i.put("cyl", "iron", U.bronze, [-0.14, 0.42, -0.12], [0.2, 0.36, 0.2], [0, 0, 0.2]), i.put("ring", "iron", U.iron, [0.22, 0.4, 0], [0.4, 0.4, 0.4], [0.3, 0.5, 0]), i.put("cyl", "iron", U.bronze, [0.2, 0.05, 0.24], [0.06, 0.44, 0.06], [Math.PI / 2, 0, 1 + wt(t, 1)]), i.put("box", "iron", et(U.iron, 0.7), [-0.24, 0.04, 0.22], [0.16, 0.05, 0.12], [0, wt(t, 2) * 3, 0]);
  },
  candle_heap(i, t) {
    for (let e = 0; e < 13; e++) {
      const s = wt(t, e) * Math.PI * 2, o = 0.05 + wt(t, e + 20) * 0.27, a = 0.05 + wt(t, e + 40) * 0.1;
      i.put("cyl", "wax", et(U.wax, 0.7 + wt(t, e + 60) * 0.3), [Math.cos(s) * o, a / 2 + (0.3 - o) * 0.25, Math.sin(s) * o], [0.05, a, 0.05], e % 4 === 0 ? [1.4, s, 0] : [0, 0, 0]);
    }
  },
  brazier_cold(i) {
    i.put("cyl", "iron", U.iron, [0, 0.16, 0], [0.06, 0.3, 0.06]), i.put("cyl", "iron", U.iron, [0, 0.02, 0], [0.24, 0.04, 0.24]), i.put("cyl", "iron", et(U.iron, 0.85), [0, 0.34, 0], [0.32, 0.12, 0.32]), i.put("ball", "stone", 9273444, [0, 0.39, 0], [0.27, 0.09, 0.27]);
  },
  portrait(i, t) {
    const e = [-0.2, 0, (wt(t, 1) - 0.5) * 0.12];
    i.put("box", "wood", U.gold, [0, 0.34, -0.3], [0.46, 0.62, 0.05], e), i.put("box", "wood", et(U.woodOld, 0.7), [0, 0.34, -0.272], [0.36, 0.52, 0.04], e), i.put("ball", "wood", et(U.wood, 1.35), [0, 0.4, -0.262], [0.16, 0.2, 0.03], e), i.put("box", "cloth", 4927290, [0, 0.2, -0.245], [0.26, 0.14, 0.03], e);
  },
  torch_stub(i, t) {
    const e = wt(t, 1) * 3;
    i.put("cyl", "wood", U.woodOld, [0, 0.035, 0], [0.05, 0.2, 0.05], [Math.PI / 2, 0, e]), i.put("ball", "dark", U.char, [Math.sin(-e) * 0.1, 0.04, Math.cos(e) * 0.1], [0.08, 0.07, 0.08]);
  },
  vigil_lamp(i, t, e) {
    i.put("cyl", "stone", i.stone, [0, 0.03, 0], [0.28, 0.06, 0.28]), i.put("cyl", "wood", U.wood, [0, 0.3, 0], [0.08, 0.52, 0.08]), i.put("cyl", "iron", U.bronze, [0, 0.6, 0], [0.2, 0.08, 0.2]), i.put("ball", "glow", 16762219, [0, 0.69, 0], [0.07, 0.13, 0.07]);
    for (let s = 0; s <= e; s++) i.put("ring", "bone", U.chalk, [0, 0.18 + s * 0.085, 0], [0.13, 0.13, 0.1], [Math.PI / 2, 0, 0]);
  },
  skeleton_sit(i, t) {
    i.put("ball", "bone", U.boneOld, [0, 0.07, -0.12], [0.18, 0.1, 0.14]), vi(i, [0, 0.24, -0.16], [-0.35, 0, 0]), We(i, [0.05, 0.44, -0.1], 0.1, 0.5 + wt(t, 1) * 0.3), $t(i, [-0.07, 0.05, 0.08], 0.36, [Math.PI / 2, 0, 0.15]), $t(i, [0.07, 0.05, 0.08], 0.34, [Math.PI / 2, 0, -0.2]), $t(i, [-0.15, 0.16, -0.06], 0.26, [0.6, 0, 0.5]), $t(i, [0.16, 0.1, 0], 0.24, [1.2, 0, -0.4]);
  },
  skeleton_lie(i, t) {
    We(i, [0, 0.07, 0.36], 0.1, -1.2), vi(i, [0, 0.07, 0.1], [-Math.PI / 2, 0, 0.2]), i.put("ball", "bone", U.boneOld, [0, 0.05, -0.14], [0.17, 0.08, 0.12]), $t(i, [-0.08, 0.03, -0.36], 0.36, [Math.PI / 2, 0, 0.1 + wt(t, 2) * 0.2]), $t(i, [0.08, 0.03, -0.34], 0.34, [Math.PI / 2, 0, -0.15]), $t(i, [-0.22, 0.03, 0.12], 0.28, [Math.PI / 2, 0, 0.9]), $t(i, [0.24, 0.03, 0.2], 0.26, [Math.PI / 2, 0, -1.3 + wt(t, 3)]);
  },
  skeleton_kneel(i) {
    $t(i, [-0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), $t(i, [0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), i.put("ball", "bone", U.boneOld, [0, 0.16, -0.18], [0.17, 0.1, 0.13]), vi(i, [0, 0.22, 0.02], [1, 0, 0]), We(i, [0, 0.12, 0.22], 0.1, 1.2), $t(i, [-0.12, 0.08, 0.16], 0.22, [1.4, 0, 0.2]), $t(i, [0.12, 0.08, 0.16], 0.22, [1.4, 0, -0.2]);
  },
  barricade(i, t) {
    i.put("slab", "wood", U.wood, [0, 0.26, -0.2], [0.86, 0.5, 0.06], [0.08, wt(t, 1) * 0.2 - 0.1, 0]), i.put("cyl", "wood", U.woodOld, [-0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]), i.put("cyl", "wood", U.woodOld, [0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]);
    for (let e = 0; e < 3; e++)
      i.put("slab", "wood", et(U.wood, 0.85 + e * 0.12), [0, 0.1 + e * 0.16, -0.16], [0.82, 0.145, 0.025], [0.08, 0, 0]);
    i.put("slab", "wood", U.woodOld, [0, 0.26, -0.135], [0.07, 0.48, 0.025], [0.08, 0, -0.65]), i.put("box", "wood", et(U.wood, 1.2), [0.25, 0.16, 0.12], 0.3, [0, 0.4, 0]), i.put("slab", "wood", U.woodOld, [-0.15, 0.02, 0.25], [0.7, 0.03, 0.09], [0, 0.6, 0]), i.put("slab", "wood", U.woodOld, [-0.05, 0.045, 0.32], [0.6, 0.03, 0.08], [0, -0.3, 0]);
  },
  candle_out(i, t) {
    const e = 0.06 + wt(t, 1) * 0.08;
    i.put("cyl", "clay", U.wax, [0, e / 2, 0], [0.04, e, 0.04]), i.put("cyl", "dark", U.char, [0, e + 0.012, 0], [6e-3, 0.025, 6e-3]), i.put("cyl", "clay", et(U.wax, 0.9), [0, 4e-3, 0], [0.08, 8e-3, 0.08]);
  },
  shrine_broken(i, t) {
    i.put("box", "stone", et(i.stone, 0.85), [0, 0.22, 0], [0.42, 0.44, 0.34]), i.put("rock", "stone", i.stone, [0.12, 0.5, 0.02], 0.14), i.put("rock", "stone", et(i.stone, 0.8), [0.3, 0.06, 0.24], 0.12), i.put("cone", "stone", et(i.stone, 1.1), [-0.26, 0.07, 0.24], [0.12, 0.3, 0.12], [0, 0, Math.PI / 2 + wt(t, 4) * 0.3]), i.put("ball", "stone", et(i.stone, 1.08), [-0.42, 0.075, 0.24], [0.11, 0.12, 0.11]), i.put("slab", "stone", et(i.stone, 0.7), [-0.16, 0.08, 0.24], [0.035, 0.13, 0.14]), i.put("ring", "stone", et(i.stone, 1.15), [0, 0.3, 0.18], [0.12, 0.12, 0.04]);
  },
  bedroll(i) {
    i.put("slab", "cloth", U.cloth, [0, 0.025, 0], [0.42, 0.05, 0.9]), i.put("slab", "cloth", et(U.cloth, 1.15), [0, 0.054, -0.23], [0.32, 0.02, 0.22]), i.put("cyl", "cloth", et(U.cloth, 0.8), [0, 0.07, 0.4], [0.12, 0.42, 0.12], [0, 0, Math.PI / 2]);
    for (const t of [-0.13, 0.13]) i.put("slab", "cloth", U.clothDark, [t, 0.13, 0.4], [0.035, 0.012, 0.13]);
  },
  cold_fire(i, t) {
    for (let e = 0; e < 7; e++) {
      const s = e / 7 * Math.PI * 2;
      i.put("rock", "stone", et(i.stone, 0.7 + wt(t, e) * 0.3), [Math.cos(s) * 0.24, 0.04, Math.sin(s) * 0.24], 0.1);
    }
    i.put("cyl", "dark", U.ash, [0, 6e-3, 0], [0.36, 0.012, 0.36]), i.put("cyl", "dark", U.char, [0, 0.05, 0], [0.04, 0.3, 0.04], [Math.PI / 2, 0.5, 0.3]), i.put("cyl", "dark", U.char, [0.02, 0.05, 0.02], [0.035, 0.26, 0.035], [Math.PI / 2, 2.1, -0.3]);
  },
  pack(i) {
    i.put("box", "cloth", U.clothDark, [0, 0.13, 0], [0.26, 0.26, 0.18], [0.2, 0, 0]), i.put("slab", "cloth", U.cloth, [0, 0.22, 0.1], [0.24, 0.1, 0.025], [0.2, 0, 0]);
    for (const t of [-0.075, 0.075])
      i.put("slab", "cloth", et(U.clothDark, 0.65), [t, 0.15, 0.115], [0.025, 0.19, 0.018]), i.put("slab", "iron", U.iron, [t, 0.12, 0.127], [0.035, 0.025, 8e-3]);
    i.put("cyl", "cloth", U.cloth, [0, 0.29, -0.015], [0.065, 0.24, 0.065], [0, 0, Math.PI / 2]);
  },
  page(i) {
    i.put("slab", "cloth", 9275256, [0, 6e-3, 0], [0.18, 0.01, 0.24], [0, 0.3, 0]), i.put("rock", "stone", i.stone, [0.04, 0.035, 0.03], 0.07);
  },
  chains(i) {
    for (let t = 0; t < 2; t++) {
      const e = t ? 0.16 : -0.16;
      i.put("ring", "iron", U.iron, [e, 0.55, -0.44], [0.08, 0.08, 0.08]);
      for (let s = 0; s < 4; s++) i.put("ring", "iron", et(U.iron, 0.9), [e * (1 - s * 0.2), 0.45 - s * 0.11, -0.44 + s * 0.03], [0.05, 0.05, 0.05], [0, s % 2 ? Math.PI / 2 : 0, 0]);
      i.put("ring", "iron", U.iron, [e * 0.3, 0.02, -0.3], [0.08, 0.08, 0.08], [Math.PI / 2, 0, 0]);
    }
  },
  tally(i) {
    i.put("ring", "bone", U.chalk, [0, 0.72, -0.49], [0.1, 0.1, 0.01]), i.put("cone", "bone", U.chalk, [0, 0.72, -0.488], [0.04, 0.1, 0.01]);
    for (let t = 0; t < 2; t++) for (let e = 0; e < 6; e++) i.put("slab", "bone", U.chalk, [-0.15 + e * 0.06, 0.5 - t * 0.09, -0.488], [0.012, 0.06, 5e-3], [0, 0, 0.2]);
  },
  pick(i, t) {
    i.put("cyl", "wood", U.wood, [0, 0.03, 0], [0.03, 0.6, 0.03], [Math.PI / 2, 0, 0]), i.put("box", "iron", U.iron, [0, 0.035, 0.27], [0.075, 0.055, 0.07]);
    for (const e of [-1, 1]) i.put("cone", "iron", U.iron, [e * 0.1, 0.035, 0.27], [0.055, 0.2, 0.045], [0, 0, -e * (Math.PI / 2 + wt(t, 1) * 0.1)]);
  },
  lantern_crushed(i) {
    i.put("slab", "iron", U.iron, [0, 0.025, 0], [0.17, 0.025, 0.16], [0, 0.4, 0.1]), i.put("slab", "iron", U.iron, [0.02, 0.1, 0], [0.15, 0.025, 0.14], [0.25, 0.4, 0.3]);
    for (const t of [-0.06, 0.06]) i.put("cyl", "iron", U.iron, [t, 0.06, 0.055], [0.012, 0.1, 0.012], [0.3, 0, t < 0 ? 0.3 : -0.35]);
    i.put("ring", "iron", U.iron, [0, 0.11, 0], [0.06, 0.06, 0.06]), i.put("ball", "glass", 14209200, [0.12, 0.01, 0.08], [0.04, 0.01, 0.03]), i.put("ball", "glass", 14209200, [-0.1, 0.01, 0.1], [0.03, 0.01, 0.04]);
  },
  rubble(i, t) {
    for (let e = 0; e < 6; e++) {
      const s = wt(t, e) * Math.PI * 2, o = wt(t, e + 9) * 0.3;
      i.put("rock", "stone", et(i.stone, 0.75 + wt(t, e + 3) * 0.3), [Math.cos(s) * o, 0.08 + (e < 2 ? 0.1 : 0), Math.sin(s) * o], 0.14 + wt(t, e + 5) * 0.12);
    }
  },
  alembic(i, t) {
    i.put("ball", "glass", 10135706, [0, 0.62, 0], [0.12, 0.12, 0.12]), i.put("cone", "glass", 10135706, [0, 0.72, 0], [0.04, 0.14, 0.04], [0, 0, 0.6 + wt(t, 1)]), i.put("cyl", "dark", 2893344, [0, 0.58, 0], [0.13, 0.03, 0.13]);
  },
  stain(i, t) {
    i.put("cyl", "dark", 2300953, [0, 3e-3, 0], [0.5 + wt(t, 1) * 0.3, 4e-3, 0.36 + wt(t, 2) * 0.2]);
  },
  crate_broken(i, t) {
    i.put("slab", "wood", U.woodOld, [0, 0.02, 0], [0.34, 0.04, 0.34]), i.put("slab", "wood", U.wood, [-0.15, 0.14, 0], [0.035, 0.25, 0.34], [0, 0, 0.06]), i.put("slab", "wood", et(U.wood, 1.1), [0, 0.14, -0.15], [0.34, 0.25, 0.035]), i.put("slab", "wood", U.woodOld, [0.13, 0.09, 0], [0.035, 0.14, 0.3], [0, 0, -0.2]);
    for (const e of [0.07, 0.2]) i.put("slab", "wood", U.woodOld, [0, e, -0.13], [0.32, 0.025, 0.015]);
    i.put("slab", "wood", U.woodOld, [0.25, 0.015, 0.2], [0.36, 0.025, 0.08], [0, wt(t, 2) * 3, 0]), i.put("slab", "wood", U.woodOld, [-0.22, 0.015, 0.26], [0.32, 0.025, 0.07], [0, wt(t, 3) * 3, 0]), i.put("slab", "wood", et(U.woodOld, 0.8), [-0.05, 0.31, 0.05], [0.34, 0.025, 0.1], [0.4, 0.3, 0]);
  },
  chalk_circle(i) {
    for (let e = 0; e < 16; e++) {
      if (e === 3 || e === 4) continue;
      const s = e / 16 * Math.PI * 2;
      i.put("slab", "bone", U.chalk, [Math.cos(s) * 0.95, 4e-3, Math.sin(s) * 0.95], [0.38, 6e-3, 0.035], [0, -s + Math.PI / 2, 0]);
    }
    i.put("cyl", "bone", U.chalk, [0, 4e-3, 0], [0.12, 6e-3, 0.12]);
  },
  bone_pile(i, t) {
    for (let e = 0; e < 9; e++) {
      const s = wt(t, e) * Math.PI * 2, o = wt(t, e + 20) * 0.28;
      $t(i, [Math.cos(s) * o, 0.03 + e % 3 * 0.03, Math.sin(s) * o], 0.2 + wt(t, e + 40) * 0.15, [Math.PI / 2, s, wt(t, e + 60) * 0.6], e % 2 ? U.bone : U.boneOld);
    }
    We(i, [0.05, 0.14, 0], 0.09, 0.8), We(i, [-0.18, 0.06, 0.15], 0.08, -0.6);
  },
  nest(i, t) {
    for (let e = 0; e < 14; e++) {
      const s = e / 14 * Math.PI * 2;
      i.put("cyl", "wood", et(7232058, 0.7 + wt(t, e) * 0.4), [Math.cos(s) * 0.3, 0.05, Math.sin(s) * 0.3], [0.025, 0.36, 0.025], [Math.PI / 2, -s + 0.4, 0.15]);
    }
    i.put("cyl", "cloth", 3945254, [0, 0.02, 0], [0.5, 0.03, 0.5]), We(i, [0.06, 0.07, -0.04], 0.07, 1.4);
  },
  lamp_pole(i) {
    i.put("cyl", "wood", U.wood, [0, 0.03, 0], [0.03, 0.95, 0.03], [Math.PI / 2, 0, 0]), i.put("ring", "iron", U.iron, [0, 0.04, 0.5], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "iron", U.bronze, [0.18, 0.01, -0.12], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]);
  },
  desk(i) {
    i.put("slab", "wood", U.wood, [0, 0.5, -0.2], [0.8, 0.05, 0.42]);
    for (const [t, e] of [[-0.36, -0.38], [0.36, -0.38], [-0.36, -0.02], [0.36, -0.02]]) i.put("slab", "wood", U.woodOld, [t, 0.25, e], [0.05, 0.5, 0.05]);
    i.put("slab", "cloth", 10261893, [0.05, 0.53, -0.2], [0.34, 6e-3, 0.26], [0, 0.15, 0]), i.put("cyl", "dark", U.char, [-0.28, 0.56, -0.28], [0.05, 0.07, 0.05]);
  },
  table_long(i) {
    i.put("slab", "wood", U.wood, [0, 0.5, 0], [1.6, 0.06, 0.62]);
    for (const t of [-0.72, 0.72]) for (const e of [-0.24, 0.24]) i.put("slab", "wood", U.woodOld, [t, 0.25, e], [0.06, 0.5, 0.06]);
    i.put("slab", "cloth", 5910058, [0, 0.535, 0], [1.4, 8e-3, 0.3]);
  },
  goblet(i) {
    i.put("cyl", "iron", U.gold, [0, 0.58, 0], [0.045, 0.08, 0.045]), i.put("cyl", "iron", U.gold, [0, 0.54, 0], [0.06, 0.01, 0.06]);
  },
  chair_turned(i) {
    i.put("slab", "wood", U.wood, [0, 0.3, 0], [0.4, 0.05, 0.4]), i.put("slab", "wood", U.wood, [0, 0.62, -0.18], [0.4, 0.6, 0.05]);
    for (const [t, e] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) i.put("slab", "wood", U.woodOld, [t, 0.15, e], [0.04, 0.3, 0.04]);
  },
  shoes(i, t) {
    for (const e of [-0.07, 0.07])
      i.put("box", "cloth", 3812642, [e, 0.04, 0], [0.1, 0.08, 0.22], [0, wt(t, e > 0 ? 1 : 2) * 0.2 - 0.1, 0]), i.put("cyl", "dark", U.ash, [e, 0.085, -0.03], [0.07, 0.01, 0.09]);
  }
};
function sd(i, t) {
  const e = t.width;
  for (const s of t.stories ?? [])
    [...s.props, ...s.room?.awayProp ? [s.room.awayProp] : []].forEach((o, a) => {
      const n = Math.round(o.x), r = Math.round(o.y), l = r * e + n, c = n * 31 + r * 17 + a;
      i.atPoint(o.x, o.y, o.r, l), da[o.k]?.(i, c, o.v ?? 0);
    });
  [...t.strange?.props ?? [], ...t.meeting?.props ?? []].forEach((s, o) => {
    const a = Math.round(s.x), n = Math.round(s.y);
    i.atPoint(s.x, s.y, s.r, n * e + a), da[s.k]?.(i, a * 31 + n * 17 + o, s.v ?? 0);
  });
}
function re(i, t) {
  const e = [];
  return i.rows.forEach((s, o) => [...s].forEach((a, n) => a === t && e.push({ x: i.x + n, y: i.y + o }))), e;
}
function id(i, t, e, s, o) {
  const a = t.landmark;
  if (!a) return;
  const n = t.width, r = a.x + (a.w - 1) / 2, l = a.y + (a.h - 1) / 2, c = Math.round(l) * n + Math.round(r), d = a.w >= a.h, u = d ? 0 : Math.PI / 2, p = re(a, "X");
  switch (a.id) {
    case "weeping_culvert": {
      const g = p[0], M = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, M), i.put("cyl", "stone", et(i.stone, 0.8), [0, 0.12, 0], [0.62, 0.24, 0.62]);
      for (let m = 0; m < 6; m++) i.put("cyl", "glass", U.water, [0, 0.35 + m * 0.22, 0], [0.26 - m * 0.012, 0.24, 0.2 - m * 0.01]);
      i.put("ring", "glass", 15398648, [0, 0.08, 0], [0.46, 0.46, 0.2], [Math.PI / 2, 0, 0]), i.put("ring", "glass", 15398648, [0, 0.05, 0], [0.7, 0.7, 0.14], [Math.PI / 2, 0, 0]), i.put("box", "stone", et(i.stone, 0.7), [0, 1.72, 0], [0.7, 0.26, 0.7]), i.put("ring", "dark", U.char, [0, 1.58, 0], [0.24, 0.24, 0.3], [Math.PI / 2, 0, 0]), i.put("slab", "dark", U.char, [0.42, 0.9, 0], [0.04, 1.3, 0.16]), s.push({ kind: "drip", x: g.x, y: 1.5, z: g.y, idx: M, color: U.water }), s.push({ kind: "drip", x: g.x + 0.12, y: 1.5, z: g.y - 0.08, idx: M, color: U.water }), e.push({ x: g.x, y: 0.4, z: g.y, idx: M, color: 10476774, size: 1.1, flick: 0.15 });
      for (const m of re(a, "~")) o.push({ x: m.x, z: m.y, idx: m.y * n + m.x, scale: 2.1 });
      break;
    }
    case "sunken_bell": {
      const g = p[0], M = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0.6, M), i.put("cone", "iron", U.bronze, [0, 0.3, 0], [0.9, 0.95, 0.9], [0, 0, 1.25]), i.put("ring", "iron", et(U.bronze, 0.85), [-0.42, 0.12, 0], [0.48, 0.48, 0.5], [0, Math.PI / 2, 0.3]), i.put("ring", "iron", et(U.bronze, 1.15), [0.05, 0.42, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]), i.put("ball", "iron", U.iron, [-0.48, 0.1, 0.12], 0.16);
      for (let m = 0; m < 5; m++) i.put("ring", "iron", U.iron, [-0.4 + m * 0.08, 0.06 + m % 2 * 0.02, 0.18 + m * 0.03], 0.06, [0, m % 2 ? Math.PI / 2 : 0, 0]);
      e.push({ x: g.x, y: 0.2, z: g.y, idx: M, color: 9425092, size: 0.7, flick: 0.05 });
      break;
    }
    case "warden_gate": {
      for (const M of p) {
        const m = M.y * n + M.x;
        i.atPoint(M.x, M.y, u, m), i.put("box", "stone", et(i.stone, 0.9), [0, 0.68, 0], [0.98, 1.36, 0.6]), i.put("slab", "stone", et(i.stone, 0.7), [0, 0.06, 0], [1, 0.12, 0.7]);
      }
      const g = re(a, "G")[0];
      if (g) {
        const M = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, M), i.put("slab", "stone", et(i.stone, 1.1), [0, 1.46, 0], [(a.w >= a.h, 5), 0.22, 0.72]), i.put("box", "iron", U.iron, [0, 0.62, 0.08], [0.22, 0.26, 0.08]), i.put("ring", "iron", U.iron, [0, 0.8, 0.08], [0.1, 0.1, 0.1]);
        for (const m of [-0.37, 0.37])
          i.put("ring", "iron", U.bronze, [-0.12, 1.46, m], [0.07, 0.07, 0.04]), i.put("slab", "iron", U.bronze, [0.04, 1.46, m], [0.24, 0.035, 0.02]);
      }
      break;
    }
    case "gaol_beacon": {
      const g = p[0], M = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, M), i.put("cyl", "stone", et(i.stone, 0.75), [0, 0.08, 0], [0.9, 0.16, 0.9]), i.put("cyl", "stone", et(i.stone, 0.95), [0, 0.95, 0], [0.42, 1.6, 0.42]);
      for (const m of [0.4, 1, 1.55]) i.put("ring", "iron", U.iron, [0, m, 0], [0.24, 0.24, 0.2], [Math.PI / 2, 0, 0]);
      i.put("cyl", "iron", U.iron, [0, 1.8, 0], [0.5, 0.06, 0.5]);
      for (let m = 0; m < 6; m++) {
        const x = m / 6 * Math.PI * 2;
        i.put("cyl", "iron", U.iron, [Math.cos(x) * 0.22, 2, Math.sin(x) * 0.22], [0.025, 0.38, 0.025]);
      }
      i.put("cone", "iron", et(U.iron, 0.8), [0, 2.3, 0], [0.56, 0.26, 0.56]), i.put("cyl", "dark", U.char, [0, 1.88, 0], [0.04, 0.08, 0.04]), i.put("cyl", "dark", U.ash, [0, 1.84, 0], [0.3, 0.02, 0.3]);
      break;
    }
    case "broken_span": {
      for (const M of re(a, "b")) {
        const m = M.y * n + M.x, x = d ? Math.sign(r - M.x) : 0, v = d ? 0 : Math.sign(l - M.y);
        i.atPoint(M.x, M.y, Math.atan2(x, v), m), i.put("slab", "stone", et(i.stone, 0.9), [0, -0.04, 0.55], [0.8, 0.16, 1.1]);
        for (const y of [-0.36, 0.36])
          i.put("slab", "stone", et(i.stone, 0.8), [y, 0.18, 0.4], [0.1, 0.3, 0.8]), i.put("cyl", "stone", et(i.stone, 0.7), [y, 0.2, 0.02], [0.14, 0.4, 0.14]);
        i.put("rock", "stone", et(i.stone, 0.7), [0.2, -0.02, 1.12], 0.2), i.put("rock", "stone", et(i.stone, 0.6), [-0.15, -0.08, 1.15], 0.16), i.put("rock", "stone", et(i.stone, 0.75), [0, -0.3, 1], 0.22);
      }
      const g = re(a, "b")[0];
      g && (i.atPoint(g.x, g.y, 0, g.y * n + g.x), i.put("ring", "stone", et(i.stone, 1.25), [0, 0.32, 0.03], [0.08, 0.08, 0.03], [Math.PI / 2, 0, 0]));
      break;
    }
    case "glimmer_garden": {
      const g = re(a, "*");
      for (const M of [...re(a, '"'), ...re(a, ",")]) {
        const m = M.y * n + M.x, x = g.reduce((y, T) => Math.hypot(T.x - M.x, T.y - M.y) < Math.hypot(y.x - M.x, y.y - M.y) ? T : y, g[0]), v = Math.atan2(x.x - M.x, x.y - M.y);
        for (let y = 0; y < 3; y++) {
          const T = (wt(m, y) - 0.5) * 0.6, L = (wt(m, y + 7) - 0.5) * 0.6;
          i.atPoint(M.x + T, M.y + L, v, m);
          const W = 0.3 + wt(m, y + 3) * 0.3;
          i.put("cyl", "bone", 12175552, [0, W / 2, 0.04], [0.02, W, 0.02], [0.35, 0, 0]), i.put("ball", "glow", 7327712, [0, W, 0.12], 0.06);
        }
      }
      for (const M of g) e.push({ x: M.x, y: 0.5, z: M.y, idx: M.y * n + M.x, color: U.cyan, size: 1.2, flick: 0.1 });
      s.push({ kind: "magic", x: r, y: 0.2, z: l, idx: c, color: U.cyan });
      break;
    }
    case "sovereign_likeness": {
      const g = p.reduce((y, T) => y + T.x, 0) / p.length, M = p.reduce((y, T) => y + T.y, 0) / p.length, m = Math.round(M) * n + Math.round(g), x = t.rooms[a.roomId], v = x ? Math.atan2(x.x + x.w / 2 - g, x.y + x.h / 2 - M) : 0;
      i.atPoint(g, M, v, m), i.put("box", "stone", et(i.stone, 0.75), [0, 0.22, 0], [1.7, 0.44, 1.7]), i.put("slab", "iron", U.gold, [0, 0.45, 0.86], [1.5, 0.05, 0.03]), i.put("cone", "stone", et(i.stone, 1.05), [0, 1.2, 0], [1, 1.55, 0.9]), i.put("ball", "stone", et(i.stone, 1.05), [0, 1.95, 0], [0.8, 0.35, 0.55]), i.put("ball", "stone", et(i.stone, 1.1), [0, 2.28, 0.02], [0.32, 0.36, 0.32]), i.put("rock", "stone", et(i.stone, 0.85), [0, 2.48, 0], [0.26, 0.1, 0.26]), i.put("cyl", "stone", et(i.stone, 1.05), [0.3, 1.85, 0.4], [0.12, 0.7, 0.12], [1.25, 0, -0.25]), i.put("box", "stone", et(i.stone, 1.1), [0.36, 1.72, 0.76], [0.2, 0.06, 0.24]), e.push({ x: g, y: 0.6, z: M, idx: m, color: 16764794, size: 0.9, flick: 0.5 });
      break;
    }
    case "quiet_library": {
      const g = re(a, "l")[0];
      if (g) {
        const M = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, M), i.put("cyl", "wood", U.wood, [0, 0.22, 0], [0.08, 0.44, 0.08]), i.put("slab", "wood", U.wood, [0, 0.46, 0], [0.42, 0.04, 0.32], [0.35, 0, 0]), i.put("slab", "cloth", 13221798, [0, 0.49, 0.01], [0.36, 0.01, 0.26], [0.35, 0, 0]), i.put("cyl", "clay", 6969928, [0.2, 0.05, -0.18], [0.1, 0.1, 0.1]), e.push({ x: g.x, y: 0.5, z: g.y, idx: M, color: 15260864, size: 0.5, flick: 0 });
      }
      s.push({ kind: "dust", x: r, y: 1.2, z: l, idx: c, color: 14209216 });
      break;
    }
    case "ember_choir": {
      const g = p.reduce((M, m) => Math.hypot(M.x - r, M.y - l) < Math.hypot(m.x - r, m.y - l) ? M : m, p[0]);
      for (const M of p) {
        const m = M.y * n + M.x;
        if (M === g) {
          i.atPoint(M.x, M.y, 0, m), i.put("cyl", "iron", U.iron, [0, 0.3, 0], [0.12, 0.6, 0.12]), i.put("cyl", "iron", et(U.iron, 0.85), [0, 0.66, 0], [0.62, 0.14, 0.62]), i.put("rock", "dark", U.ash, [0, 0.74, 0], [0.46, 0.08, 0.46]), i.put("rock", "dark", U.char, [0.1, 0.78, 0.05], 0.1);
          continue;
        }
        i.atPoint(M.x, M.y, Math.atan2(g.x - M.x, g.y - M.y), m), i.put("box", "stone", et(i.stone, 0.85), [0, 0.18, -0.05], [0.46, 0.36, 0.5]), i.put("cone", "stone", et(i.stone, 0.95), [0, 0.6, 0], [0.48, 0.62, 0.42]), i.put("ball", "stone", et(i.stone, 1), [0, 0.98, 0.05], 0.24), i.put("ball", "dark", U.char, [0, 0.94, 0.16], [0.07, 0.09, 0.04]), i.put("cyl", "dark", U.ash, [0, 5e-3, 0.25], [0.3, 0.01, 0.2]);
      }
      s.push({ kind: "ember", x: g.x, y: 0.8, z: g.y, idx: g.y * n + g.x, color: 16752736 }), e.push({ x: g.x, y: 0.78, z: g.y, idx: g.y * n + g.x, color: 16747082, size: 0.55, flick: 0.6 });
      break;
    }
    case "heart_gate": {
      const [g, M] = p;
      if (!g || !M) break;
      const m = (g.x + M.x) / 2, x = (g.y + M.y) / 2, v = Math.round(x) * n + Math.round(m), y = Math.hypot(M.x - g.x, M.y - g.y) / 2, T = Math.atan2(M.x - g.x, M.y - g.y) + Math.PI / 2;
      i.atPoint(m, x, T, v), i.put("ring", "iron", U.glassDark, [0, 0, 0], [y * 2, y * 2.3, 1.6]);
      for (const L of [-y, y]) i.put("box", "iron", U.glassDark, [L, 0.3, 0], [0.42, 0.6, 0.42]);
      for (let L = 0; L < 5; L++) {
        const W = 0.25 + L * 0.12;
        i.put("slab", "glow", U.ember, [Math.cos(Math.PI * W) * y * 1.06, Math.sin(Math.PI * W) * y * 1.13, 0.1], [0.06, 0.24, 0.02], [0, 0, Math.PI * W + (L % 2 ? 0.5 : -0.4)]);
      }
      e.push({ x: m, y: y * 1.1, z: x, idx: v, color: U.ember, size: 1.3, flick: 0.35 }), s.push({ kind: "ember", x: m, y: 0.3, z: x, idx: v, color: U.ember });
      break;
    }
  }
}
function od(i) {
  const t = /* @__PURE__ */ new Set();
  i.strange && t.add(i.strange.y * i.width + i.strange.x), i.meeting && t.add(i.meeting.y * i.width + i.meeting.x);
  const e = i.landmark;
  if (!e) return t;
  for (const s of re(e, "X")) t.add(s.y * i.width + s.x);
  return t;
}
const ua = {
  // camp = an expedition that got this far and no further; ritual = a chalk circle someone drew down here
  sewers: { flooded: 4, storage: 3, plain: 2, shrine: 1, guardpost: 1, collapsed: 1, burial: 0.5, camp: 1.2, ritual: 0.3 },
  prison: { cells: 4, guardpost: 3, plain: 2, storage: 1.5, burial: 1, collapsed: 1, flooded: 0.5, camp: 1, ritual: 0.6 },
  caves: { collapsed: 4, plain: 2, flooded: 1.5, burial: 1.5, storage: 1, shrine: 1, camp: 1.5, ritual: 0.8 },
  metropolis: { shrine: 3, burial: 2.5, plain: 2, storage: 1.5, guardpost: 1.5, collapsed: 1, camp: 0.8, ritual: 1.5 },
  halls: { burial: 3, shrine: 3, collapsed: 2.5, plain: 1.5, guardpost: 1, storage: 0.5, camp: 0.6, ritual: 2 }
}, ad = {
  sewers: 10479832,
  prison: 12109055,
  caves: 9433343,
  metropolis: 16767114,
  halls: 16743018
}, pa = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function Mt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function Qa(i) {
  const t = i.seed;
  return typeof t == "number" ? t >>> 0 : i.depth * 7919;
}
const nd = {
  treasure: "storage",
  shop: "storage",
  barricade_vault: "guardpost",
  chasm_vault: "collapsed",
  secret: "burial",
  puzzle_vault: "burial",
  elite_sanctum: "shrine",
  alchemy: "shrine",
  library: "shrine",
  exit: "shrine",
  boss: "shrine",
  garden: "flooded"
}, rd = {
  collapsed: "collapsed",
  armory: "guardpost",
  nest: "storage",
  ritual: "ritual",
  sanctuary: "shrine",
  crypt: "burial",
  cells: "cells",
  flooded: "flooded"
}, ld = /* @__PURE__ */ new Set(["standard", "trap", "statue", "timed_arena", "cursed_vault"]);
function hd(i) {
  const t = /* @__PURE__ */ new Map(), e = Qa(i), s = i.width;
  for (const o of i.rooms) {
    const a = nd[o.kind];
    if (a) {
      t.set(o.id, a);
      continue;
    }
    if (o.landmark || o.story) {
      t.set(o.id, "plain");
      continue;
    }
    const n = o.feature ? rd[o.feature] : void 0;
    if (n) {
      t.set(o.id, n);
      continue;
    }
    if (!ld.has(o.kind)) {
      t.set(o.id, "plain");
      continue;
    }
    let r = 0;
    for (let v = o.y; v < o.y + o.h; v++) for (let y = o.x; y < o.x + o.w; y++) i.tiles[v * s + y]?.type === F.Water && r++;
    if (r / (o.w * o.h) >= 0.18 && Mt(o.x, o.y, e, 7) < (i.region === "sewers" ? 0.85 : 0.5)) {
      t.set(o.id, "flooded");
      continue;
    }
    const c = ua[i.region] ?? ua.sewers, d = ((i.depth - 1) % 5 + 5) % 5 / 4, u = Object.entries(c).map(([v, y]) => [v, v === "collapsed" ? y * (1 + d * 0.7) : v === "plain" ? y * (1 - d * 0.4) : v === "camp" ? y * (1 + d * 0.5) : y]), p = o.w * o.h < 12, g = u.filter(([v]) => !(p && (v === "burial" || v === "shrine" || v === "ritual"))), M = g.reduce((v, [, y]) => v + y, 0);
    let m = Mt(o.x * 3 + o.w, o.y * 5 + o.h, e, i.depth) * M, x = "plain";
    for (const [v, y] of g)
      if (m -= y, m <= 0) {
        x = v;
        break;
      }
    t.set(o.id, x);
  }
  return t;
}
const cd = {
  box: () => new V(1, 1, 1),
  slab: () => new h.BoxGeometry(1, 1, 1),
  cyl: () => new h.CylinderGeometry(0.5, 0.5, 1, 12),
  ball: () => new h.SphereGeometry(0.5, 12, 8),
  rock: () => new h.DodecahedronGeometry(0.5, 0),
  ring: () => new h.TorusGeometry(0.5, 0.12, 6, 14),
  cone: () => new h.ConeGeometry(0.5, 1, 8),
  // whole props baked into one piece, standing on y = 0 (use with 'timber', which reads their painted shades)
  cask: Kr,
  crate: qr
}, dd = {
  // Casks and crates are baked from cutBox (already flat-faceted), so omit flatShading to share the
  // instanced vertexColors PBR program with niches and floor pieces.
  timber: () => new h.MeshStandardMaterial({ color: 16777215, vertexColors: !0, roughness: 0.84, metalness: 0.05 }),
  wood: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 0.86, metalness: 0 }),
  stone: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 0.93, metalness: 0.02, flatShading: !1 }),
  iron: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 0.5, metalness: 0.7 }),
  bone: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 0.75 }),
  cloth: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 1 }),
  wax: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 0.6, emissive: 3811858, emissiveIntensity: 0.6 }),
  dark: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 1, metalness: 0 }),
  clay: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 0.8 }),
  // world building: falling water and glassware, and the few things down here that shine by themselves
  glass: () => new h.MeshStandardMaterial({ color: 16777215, roughness: 0.15, metalness: 0.1, transparent: !0, opacity: 0.55, depthWrite: !1 }),
  glow: () => new h.MeshBasicMaterial({ color: 16777215, toneMapped: !1 })
}, at = {
  wood: 7031342,
  woodDark: 4862496,
  woodPale: 9071176,
  iron: 4935509,
  rust: 6964786,
  stoneDark: 5593180,
  bone: 13813933,
  cloth: 8220242,
  straw: 10126408,
  wax: 15326400,
  clay: 8148544,
  niche: 2369580
};
class ud {
  constructor(t) {
    b(this, "parts", []);
    b(this, "base", new h.Matrix4());
    b(this, "o", new h.Object3D());
    b(this, "idx", 0);
    b(this, "cut");
    this.stoneHex = t;
  }
  /** Anchor on the wall face of tile (x,y) whose wall lies in direction (dx,dy). */
  at(t, e, s, o, a, n) {
    return this.base.makeRotationY(Math.atan2(-s, -o)).setPosition(t + s * 0.5, 0, e + o * 0.5), this.idx = a, this.cut = n, this;
  }
  /** Anchor at a free point (yaw about y). */
  atPoint(t, e, s, o) {
    return this.base.makeRotationY(s).setPosition(t, 0, e), this.idx = o, this.cut = void 0, this;
  }
  put(t, e, s, o, a, n = [0, 0, 0], r = !1) {
    const l = this.o;
    l.position.set(o[0], o[1], o[2]), l.rotation.set(n[0], n[1], n[2]), typeof a == "number" ? l.scale.setScalar(a) : l.scale.set(a[0], a[1], a[2]), l.updateMatrix();
    const c = this.base.clone().multiply(l.matrix);
    this.parts.push({ geo: t, mat: e, m: c, col: new h.Color(s), idx: this.idx, cut: r ? this.cut : void 0 });
  }
  /** World position of a local point (for glows and emitters). */
  world(t) {
    return new h.Vector3(t[0], t[1], t[2]).applyMatrix4(this.base);
  }
  get stone() {
    return this.stoneHex;
  }
}
function pt(i, t, e = 0.2) {
  return new h.Color(i).multiplyScalar(1 - e / 2 + t * e).getHex();
}
function pd(i, t) {
  const e = 1 + Math.floor(t(1) * 3);
  let s = 0;
  for (let o = 0; o < e; o++) {
    const a = (o === 0 ? 0.38 : 0.3) + t(2 + o) * 0.06, n = (t(5 + o) - 0.5) * 0.3, r = pt(o % 2 ? at.woodPale : at.wood, t(9 + o));
    if (i.put("crate", "timber", r, [n, s, 0.06 + a / 2], a, [0, (t(12 + o) - 0.5) * 0.5, 0]), s += a * 1.05, t(20 + o) < 0.35) break;
  }
  t(30) < 0.5 && (i.put("slab", "wood", pt(at.woodPale, t(31)), [0.35, 0.012, 0.45], [0.4, 0.02, 0.08], [0, t(32) * 3, 0]), i.put("slab", "wood", pt(at.wood, t(33)), [0.3, 0.012, 0.36], [0.36, 0.02, 0.07], [0, t(34) * 3, 0]));
}
function fd(i, t) {
  const e = 2 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = (s - (e - 1) / 2) * 0.2 + (t(2 + s) - 0.5) * 0.06, a = 0.2 + t(6 + s) * 0.06, n = pt(at.cloth, t(9 + s), 0.3);
    i.put("ball", "cloth", n, [o, a * 0.42, 0.14 + t(12 + s) * 0.06], [a, a * 0.85, a * 0.9]), i.put("ball", "cloth", n, [o, a * 0.88, 0.14 + t(12 + s) * 0.06], [a * 0.35, a * 0.3, a * 0.35]);
  }
  t(20) < 0.5 && i.put("ball", "cloth", at.straw, [0.15, 0.01, 0.38], [0.32, 0.02, 0.2], [0, t(21) * 3, 0]);
}
function md(i, t) {
  const e = 1 + Math.floor(t(1) * 2);
  for (let s = 0; s < e; s++) {
    const o = (s - (e - 1) / 2) * 0.36, a = pt(at.woodDark, t(2 + s));
    if (s === 1 && t(5) < 0.5) {
      i.put("cask", "timber", a, [o, 0.17, 0.1], 1, [Math.PI / 2, 0, t(6) - 0.5]), i.put("slab", "wood", a, [o + 0.2, 0.01, 0.55], [0.06, 0.02, 0.36], [0, t(7) * 3, 0]);
      continue;
    }
    i.put("cask", "timber", a, [o, 0, 0.2], 1, [0, t(8 + s) * 6, 0]);
  }
  t(10) < 0.5 && i.put("ring", "cloth", 9074e3, [0.42, 0.02, 0.42], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function fa(i, t) {
  i.put("cyl", "iron", at.rust, [(t(1) - 0.5) * 0.4, 0.34, 0.06], [0.16, 0.18, 0.16], [Math.PI / 2, 0, 0], !0), i.put("ring", "iron", 5913130, [(t(1) - 0.5) * 0.4, 0.34, 0.15], [0.18, 0.18, 0.3], [0, 0, 0], !0), i.put("ball", "cloth", 3099186, [(t(1) - 0.5) * 0.4, 8e-3, 0.2], [0.3, 0.015, 0.22]);
}
function ma(i, t) {
  for (let e = 0; e < 4; e++)
    i.put("rock", "stone", pt(12104870, t(e)), [(t(4 + e) - 0.5) * 0.7, 0.02 + t(8 + e) * 0.35, 0.025], [0.12, 0.06 + t(12 + e) * 0.1, 0.04], [0, 0, t(16 + e)], !0);
}
function gd(i, t, e, s, o) {
  const a = i.stone;
  i.put("box", "stone", pt(a, t(1), 0.1), [0, 0.2, 0.22], [0.72, 0.4, 0.34]), i.put("box", "stone", pt(a, t(2), 0.1), [0, 0.43, 0.22], [0.84, 0.06, 0.42]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.462, 0.22], [0.26, 0.012, 0.44]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.3, 0.442], [0.26, 0.3, 8e-3]), i.put("cyl", "stone", pt(a, t(4), 0.1), [0, 0.6, 0.1], [0.16, 0.26, 0.14]), i.put("ball", "stone", pt(a, t(5), 0.1), [0, 0.78, 0.1], [0.12, 0.13, 0.12]), i.put("cone", "stone", pt(a, t(6), 0.1), [0, 0.84, 0.09], [0.16, 0.12, 0.15]), i.put("cyl", "iron", 6969914, [0, 0.49, 0.3], [0.16, 0.04, 0.16]);
  const n = 3 + Math.floor(t(7) * 3);
  for (let l = 0; l < n; l++) {
    const c = (l / (n - 1) - 0.5) * 0.68 + (t(8 + l) - 0.5) * 0.04, d = 0.05 + t(14 + l) * 0.1, u = 0.16 + l % 2 * 0.14;
    i.put("cyl", "wax", at.wax, [c, 0.465 + d / 2, u], [0.035, d, 0.035]);
    const p = i.world([c, 0.5 + d, u]);
    e.push({ x: p.x, y: p.y, z: p.z, idx: i.idx, color: 16757594, size: 0.55, flick: 0.9 });
  }
  const r = i.world([0, 0.9, 0.12]);
  s.push({ kind: "magic", x: r.x, y: r.y, z: r.z, idx: i.idx, color: o }), e.push({ x: r.x, y: 0.75, z: r.z, idx: i.idx, color: o, size: 1.1, flick: 0.15 });
  for (const l of [-0.22, 0.22]) i.put("cyl", "stone", pt(a, t(20), 0.15), [l, 0.02, 0.62], [0.2, 0.04, 0.16]);
}
function hs(i, t, e) {
  const s = 2 + Math.floor(t(1) * 4);
  for (let o = 0; o < s; o++) {
    const a = (t(2 + o) - 0.5) * 0.6, n = 0.06 + t(8 + o) * 0.16, r = 0.04 + t(14 + o) * 0.12;
    if (i.put("cyl", "wax", at.wax, [a, r / 2, n], [0.04, r, 0.04]), i.put("cyl", "wax", at.wax, [a, 3e-3, n], [0.09, 6e-3, 0.09]), t(20 + o) < 0.7) {
      const l = i.world([a, r + 0.03, n]);
      e.push({ x: l.x, y: l.y, z: l.z, idx: i.idx, color: 16757594, size: 0.5, flick: 1 });
    }
  }
}
function wd(i, t) {
  const e = (t(1) - 0.5) * 0.3;
  if (i.put("slab", "cloth", pt(6116416, t(2), 0.3), [0, 0.02, 0.3], [0.78, 0.04, 0.34], [0, e, 0]), i.put("cyl", "cloth", pt(7299656, t(3), 0.3), [-0.36, 0.07, 0.3], [0.12, 0.34, 0.12], [Math.PI / 2, e, 0]), i.put("box", "cloth", pt(5916208, t(4), 0.25), [0.42, 0.13, 0.12], [0.24, 0.26, 0.16], [0.12, (t(5) - 0.5) * 0.6, 0.05]), i.put("slab", "cloth", 4141346, [0.42, 0.27, 0.13], [0.24, 0.02, 0.17], [0.3, 0, 0]), t(6) < 0.6)
    for (let s = 0; s < 3; s++) i.put("slab", "wax", pt(13616035, t(7 + s), 0.2), [0.1 + t(10 + s) * 0.4, 6e-3, 0.45 + t(13 + s) * 0.12], [0.1, 4e-3, 0.13], [0, t(16 + s) * 3, 0]);
}
function yd(i, t) {
  i.put("cyl", "dark", 2762018, [0, 6e-3, 0.42], [0.32, 0.012, 0.32]);
  const s = 7;
  for (let o = 0; o < s; o++) {
    const a = o / s * Math.PI * 2 + t(1);
    i.put("rock", "stone", pt(at.stoneDark, t(2 + o)), [Math.cos(a) * 0.2, 0.035, 0.42 + Math.sin(a) * 0.2], [0.09, 0.07, 0.08], [t(9 + o), t(12 + o) * 3, 0]);
  }
  for (let o = 0; o < 3; o++) i.put("cyl", "dark", 1841174, [(t(20 + o) - 0.5) * 0.12, 0.025, 0.42 + (t(23 + o) - 0.5) * 0.12], [0.028, 0.26, 0.028], [Math.PI / 2, t(26 + o) * 3, 0.2]);
  t(30) < 0.6 && i.put("cyl", "iron", at.iron, [0.34, 0.07, 0.2], [0.16, 0.14, 0.16], [Math.PI / 2 - 0.2, t(31) * 3, 0]);
}
function Md(i, t) {
  i.put("box", "iron", at.iron, [-0.25, 0.09, 0.14], [0.11, 0.16, 0.11]), i.put("cone", "iron", at.iron, [-0.25, 0.2, 0.14], [0.08, 0.07, 0.08]), i.put("ring", "iron", at.rust, [-0.25, 0.25, 0.14], [0.05, 0.05, 0.05]), t(1) < 0.55 ? (i.put("slab", "iron", 9080468, [0.18, 0.18, 0.18], [0.05, 0.34, 0.012], [0, 0, (t(2) - 0.5) * 0.25]), i.put("slab", "iron", at.rust, [0.18, 0.36, 0.18], [0.18, 0.03, 0.03], [0, 0, (t(2) - 0.5) * 0.25]), i.put("cyl", "wood", at.woodDark, [0.18, 0.43, 0.18], [0.025, 0.12, 0.025])) : i.put("ring", "cloth", 9074e3, [0.2, 0.02, 0.3], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function xd(i, t, e, s, o) {
  i.put("ring", "bone", o, [0, 6e-3, 0], [e, e, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "bone", o, [0, 6e-3, 0], [e * 0.72, e * 0.72, 0.035], [Math.PI / 2, 0, 0]);
  const a = 5;
  for (let n = 0; n < a; n++) {
    const r = n / a * Math.PI * 2 + t(1), l = Math.cos(r) * e * 0.5, c = Math.sin(r) * e * 0.5, d = (n + 2) / a * Math.PI * 2 + t(1), u = Math.cos(d) * e * 0.5, p = Math.sin(d) * e * 0.5, g = Math.hypot(u - l, p - c);
    i.put("slab", "bone", o, [(l + u) / 2, 5e-3, (c + p) / 2], [g, 3e-3, 0.025], [0, -Math.atan2(p - c, u - l), 0]);
    const M = 0.03 + t(4 + n) * 0.05;
    if (i.put("cyl", "wax", at.wax, [l, M / 2, c], [0.035, M, 0.035]), t(10 + n) < 0.35) {
      const m = i.world([l, M + 0.025, c]);
      s.push({ x: m.x, y: m.y, z: m.z, idx: i.idx, color: 16755021, size: 0.42, flick: 1 });
    }
  }
}
function ga(i, t) {
  for (const s of [-0.3, 0.3]) i.put("box", "wood", at.woodDark, [s, 0.32, 0.1], [0.05, 0.64, 0.05]);
  i.put("box", "wood", at.woodDark, [0, 0.56, 0.1], [0.66, 0.05, 0.05]), i.put("box", "wood", at.woodDark, [0, 0.12, 0.1], [0.66, 0.04, 0.05]);
  const e = 1 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = -0.18 + s * 0.18, a = (t(2 + s) - 0.5) * 0.12;
    i.put("cyl", "wood", at.wood, [o, 0.44, 0.13], [0.024, 0.86, 0.024], [0.08, 0, a]), i.put("cone", "iron", at.iron, [o - a * 0.45, 0.92, 0.165], [0.045, 0.12, 0.03], [0.08, 0, a]);
  }
  t(9) < 0.6 && i.put("cyl", "wood", at.wood, [0.05, 0.02, 0.5], [0.024, 0.9, 0.024], [0, t(10) * 0.6 - 0.3, Math.PI / 2]);
}
function bd(i, t) {
  const e = (t(1) - 0.5) * 0.5;
  i.put("box", "wood", pt(at.wood, t(2)), [0, 0.26, 0.3], [0.78, 0.5, 0.05], [0, e, 0]);
  for (const s of [-0.3, 0.3])
    for (const o of [0.08, 0.44]) i.put("cyl", "wood", at.woodDark, [s, o, 0.12], [0.04, 0.34, 0.04], [Math.PI / 2, 0, 0]);
  i.put("cyl", "wood", at.woodPale, [0.4, 0.1, 0.58], [0.2, 0.04, 0.2], [Math.PI / 2, t(3), 0]), i.put("ball", "iron", at.iron, [-0.32, 0.05, 0.56], [0.16, 0.13, 0.17], [0.3, t(4) * 3, 0]), i.put("slab", "bone", at.bone, [-0.05, 0.015, 0.6], 0.03, [0, t(5), 0]), i.put("slab", "bone", at.bone, [0.02, 0.015, 0.64], 0.03, [0, t(6), 0]), i.put("cyl", "iron", 6971216, [0.15, 0.06, 0.52], [0.07, 0.11, 0.07], [Math.PI / 2, 0, t(7)]);
}
function wa(i, t, e, s, o) {
  for (let r = 0; r < 3; r++) {
    const l = r / 3 * Math.PI * 2;
    i.put("cyl", "iron", at.iron, [Math.cos(l) * 0.09, 0.2, 0.3 + Math.sin(l) * 0.09], [0.022, 0.42, 0.022], [Math.sin(l) * 0.25, 0, -Math.cos(l) * 0.25]);
  }
  i.put("cyl", "iron", 3816770, [0, 0.42, 0.3], [0.3, 0.09, 0.3]), i.put("ring", "iron", 3816770, [0, 0.46, 0.3], [0.3, 0.3, 0.25], [Math.PI / 2, 0, 0]);
  for (let r = 0; r < 4; r++) i.put("rock", "dark", o ? 5904904 : 2761760, [(t(1 + r) - 0.5) * 0.14, 0.48, 0.3 + (t(5 + r) - 0.5) * 0.14], 0.07);
  const n = i.world([0, 0.52, 0.3]);
  o ? (e.push({ x: n.x, y: n.y + 0.05, z: n.z, idx: i.idx, color: 16747050, size: 1.4, flick: 1 }), s.push({ kind: "ember", x: n.x, y: n.y, z: n.z, idx: i.idx, color: 16752704 })) : e.push({ x: n.x, y: n.y, z: n.z, idx: i.idx, color: 11024912, size: 0.45, flick: 0.4 });
}
function ya(i, t, e) {
  const s = i.stone, o = 8 + Math.floor(t(1) * 7);
  for (let n = 0; n < o; n++) {
    const r = t(2 + n) * Math.PI, l = Math.sqrt(t(30 + n)) * 0.5, c = 0.1 + t(60 + n) * 0.2 * (1 - l);
    i.put("rock", "stone", pt(s, t(90 + n), 0.3), [Math.cos(r) * l * 0.9, c * 0.35, 0.05 + Math.sin(r) * l * 0.75], [c, c * 0.7, c * 0.9], [t(120 + n) * 3, t(150 + n) * 6, 0]);
  }
  t(200) < 0.6 ? i.put("cyl", "stone", pt(s, t(201), 0.1), [(t(202) - 0.5) * 0.3, 0.16, 0.48], [0.32, 0.42, 0.32], [Math.PI / 2, 0, t(203) * 3]) : i.put("box", "wood", at.woodDark, [(t(204) - 0.5) * 0.3, 0.45, 0.32], [0.12, 1, 0.12], [0.62, 0, (t(205) - 0.5) * 0.4]);
  const a = i.world([0, 1.15, 0.3]);
  e.push({ kind: "dust", x: a.x, y: a.y, z: a.z, idx: i.idx, color: 12103064 });
}
function Sd(i, t) {
  const e = i.stone;
  i.put("box", "stone", pt(e, t(1), 0.1), [0, 0.18, 0.24], [0.9, 0.36, 0.4]), i.put("box", "stone", pt(e, t(1), 0.1), [0, 0.03, 0.24], [0.96, 0.06, 0.46]);
  const s = t(2) < 0.45;
  i.put("box", "stone", pt(e, t(3), 0.08), [s ? 0.14 : 0, 0.39, s ? 0.3 : 0.24], [0.94, 0.07, 0.46], [0, s ? 0.22 : 0, 0]), i.put("box", "stone", pt(e, t(4), 0.1), [s ? 0.14 : 0, 0.45, s ? 0.3 : 0.24], [0.6, 0.05, 0.16], [0, s ? 0.22 : 0, 0]), i.put("ball", "stone", pt(e, t(5), 0.1), [(s ? 0.14 : 0) - 0.32, 0.47, s ? 0.27 : 0.24], [0.1, 0.06, 0.12]), s && i.put("slab", "dark", at.niche, [-0.2, 0.425, 0.2], [0.5, 5e-3, 0.26]);
}
function vd(i, t) {
  for (let e = 0; e < 2; e++)
    for (let s = 0; s < 2; s++) {
      const o = (s - 0.5) * 0.44, a = 0.36 + e * 0.36;
      i.put("slab", "stone", pt(i.stone, t(40 + e * 2 + s), 0.1), [o, a - 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "stone", pt(i.stone, t(44 + e * 2 + s), 0.1), [o, a + 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "dark", at.niche, [o, a, 5e-3], [0.34, 0.19, 0.02], [0, 0, 0], !0), t(e * 2 + s) < 0.6 && (i.put("ball", "bone", at.bone, [o + (t(5 + s) - 0.5) * 0.1, a - 0.04, 0.04], [0.08, 0.075, 0.09], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + s) - 0.5) * 0.1 - 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + s) - 0.5) * 0.1 + 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0));
    }
}
function Ws(i, t) {
  const e = 1 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = (t(2 + s) - 0.5) * 0.6, a = 0.1 + t(6 + s) * 0.1;
    t(10 + s) < 0.3 ? (i.put("ball", "clay", pt(at.clay, t(14 + s)), [o, 0.06, a + 0.1], [0.2, 0.14, 0.17], [0, 0, Math.PI / 2]), i.put("slab", "clay", pt(at.clay, t(18 + s)), [o + 0.14, 8e-3, a + 0.22], [0.08, 0.012, 0.06], [0, t(22 + s) * 3, 0])) : (i.put("ball", "clay", pt(at.clay, t(14 + s)), [o, 0.12, a], [0.2, 0.22, 0.2]), i.put("cyl", "clay", pt(at.clay, t(14 + s)), [o, 0.25, a], [0.1, 0.06, 0.1]));
  }
  i.put("ball", "bone", at.bone, [0.2, 0.04, 0.42], [0.08, 0.075, 0.09], [0.3, t(30) * 3, 0]);
  for (let s = 0; s < 3; s++) i.put("cyl", "bone", pt(at.bone, t(31 + s)), [(t(34 + s) - 0.5) * 0.5, 0.012, 0.32 + t(37 + s) * 0.2], [0.022, 0.24, 0.022], [Math.PI / 2, 0, t(40 + s) * 3]);
}
function Pd(i, t) {
  for (let s = 0; s < 5; s++) i.put("ball", "cloth", pt(at.straw, t(s), 0.3), [(t(5 + s) - 0.5) * 0.6, 0.02, 0.22 + (t(10 + s) - 0.5) * 0.18], [0.3, 0.05, 0.22], [0, t(15 + s) * 3, 0]);
  t(20) < 0.6 && (i.put("cyl", "wood", at.woodDark, [0.35, 0.09, 0.12], [0.16, 0.18, 0.16]), i.put("ring", "iron", at.rust, [0.35, 0.17, 0.12], [0.16, 0.16, 0.2], [Math.PI / 2, 0, 0]));
  const e = (t(21) - 0.5) * 0.3;
  i.put("ring", "iron", at.rust, [e, 0.78, 0.03], [0.1, 0.1, 0.2], [0, 0, 0], !0);
  for (let s = 0; s < 4; s++)
    i.put("ring", "iron", at.iron, [e, 0.68 - s * 0.075, 0.04], [0.06, 0.09, 0.2], [0, s % 2 ? Math.PI / 2 : 0, 0], !0);
  i.put("ring", "iron", at.iron, [e + 0.02, 0.36, 0.06], [0.12, 0.12, 0.25], [1.2, 0, 0], !0);
}
function Ma(i, t) {
  const e = i.stone;
  i.put("box", "stone", pt(e, 0.4, 0.1), [0, 0.06, 0.06], [0.36, 0.12, 0.2], [0, 0, 0], !0), i.put("cyl", "stone", pt(e, 0.6, 0.1), [0, t / 2, 0.04], [0.24, t - 0.2, 0.24], [0, 0, 0], !0), i.put("box", "stone", pt(e, 0.5, 0.1), [0, t - 0.08, 0.06], [0.36, 0.1, 0.2], [0, 0, 0], !0);
}
function kd(i, t, e) {
  i.put("cyl", "wood", at.woodDark, [0, 0.98, 0.04], [0.025, 0.5, 0.025], [0, 0, Math.PI / 2], !0);
  const s = 0.5 + e(1) * 0.2;
  i.put("slab", "cloth", t, [0, 0.98 - s / 2, 0.035], [0.4, s, 0.012], [0.03, 0, 0], !0), i.put("cone", "cloth", t, [-0.1, 0.98 - s - 0.04, 0.035], [0.18, 0.1, 0.012], [Math.PI, 0, 0], !0), i.put("cone", "cloth", t, [0.1, 0.98 - s - 0.02, 0.035], [0.18, 0.06, 0.012], [Math.PI, 0, 0], !0);
}
const Id = {
  sewers: 3099194,
  prison: 3817295,
  caves: 3820122,
  metropolis: 8018458,
  halls: 5904922
}, xa = {
  sewers: 8028808,
  prison: 7568004,
  caves: 8287852,
  metropolis: 9077880,
  halls: 6179404
}, Td = /* @__PURE__ */ new Set([
  F.DoorClosed,
  F.DoorOpen,
  F.DoorLocked,
  F.BossExitLocked,
  F.SealedDoor,
  F.VaultGate
]), Vs = /* @__PURE__ */ new Set([
  F.Floor,
  F.Grass,
  F.TrapHidden,
  F.TrapRevealed,
  F.TrapTriggered
]);
function Cd(i, t, e) {
  const s = i.width, o = i.height, a = Qa(i), n = hd(i), r = i.region, l = new ud(xa[r] ?? xa.sewers), c = [], d = [], u = [], p = ad[r] ?? 12109055, g = new Set((i.ambushes ?? []).map((O) => O.roomId)), M = new Map((i.encounters ?? []).map((O) => [O.roomId, O.id])), m = /* @__PURE__ */ new Map();
  t.forEach((O, j) => m.set(O.y * s + O.x, j));
  const x = (O, j) => O < 0 || j < 0 || O >= s || j >= o ? null : i.tiles[j * s + O].type, v = (O, j) => {
    const Y = x(O, j);
    return Y === F.Wall || Y === F.DoorSecret;
  }, y = /* @__PURE__ */ new Set(), T = (O, j) => y.add(j * s + O);
  for (const O of i.chests ?? []) T(O.x, O.y);
  for (const O of i.shrines ?? []) T(O.x, O.y);
  for (const O of i.barrels ?? []) T(O.x, O.y);
  i.questNpc && T(i.questNpc.x, i.questNpc.y);
  for (const O of i.torches ?? []) T(O.x, O.y);
  T(i.entrance.x, i.entrance.y), T(i.exit.x, i.exit.y);
  const L = (O, j) => {
    for (let Y = -1; Y <= 1; Y++) for (let k = -1; k <= 1; k++) if (Td.has(x(O + k, j + Y))) return !0;
    return !1;
  }, W = (O) => {
    const j = [];
    for (let Y = O.y; Y < O.y + O.h; Y++)
      for (let k = O.x; k < O.x + O.w; k++) {
        const f = x(k, Y);
        if (f === null || !Vs.has(f)) continue;
        const G = Y * s + k;
        if (!(y.has(G) || L(k, Y)))
          for (const [$, C] of pa) {
            if (!v(k + $, Y + C)) continue;
            const P = m.get((Y + C) * s + (k + $));
            P !== void 0 && j.push({ x: k, y: Y, dx: $, dy: C, idx: G, wall: P });
          }
      }
    return j;
  };
  for (const O of i.rooms) {
    const j = n.get(O.id) ?? "plain", Y = W(O), k = (E, z) => (N) => Mt(E.x * 13 + E.dx + 7, E.y * 17 + E.dy + 11, a + z, N), f = /* @__PURE__ */ new Set(), G = (E) => f.has(E.idx) ? !1 : (f.add(E.idx), !0), $ = (E, z = !0) => l.at(E.x, E.y, E.dx, E.dy, E.idx, z ? [E.wall] : void 0), C = O.w * O.h;
    if ((O.kind === "boss" || O.kind === "elite_sanctum" || O.kind === "exit" || C >= 42) && O.kind !== "secret") {
      const E = O.kind === "boss" ? 2 : 3;
      for (const z of Y) {
        if ((z.dx === 0 ? z.x - O.x : z.y - O.y) % E !== 1 || z.dx === 0 && (z.x === O.x || z.x === O.x + O.w - 1) || z.dy === 0 && (z.y === O.y || z.y === O.y + O.h - 1)) continue;
        const K = t[z.wall]?.h ?? 1.1;
        $(z), Ma(l, Math.min(1.12, K)), f.add(z.idx);
      }
      if (O.kind === "boss" || r === "metropolis" || r === "halls")
        for (const z of Y)
          (z.dx === 0 ? z.x - O.x : z.y - O.y) % 3 !== 2 || f.has(z.idx) || Mt(z.x, z.y, a, 77) < 0.5 || ($(z), kd(l, Id[r], k(z, 8)));
    }
    if (O.kind === "entrance") {
      const E = Y.filter((z) => Mt(z.x, z.y, a, 31) < 0.35).slice(0, 2);
      for (const z of E)
        G(z) && ($(z, !1), wa(l, k(z, 3), c, d, !0));
      continue;
    }
    const R = (E, z) => Y.filter((N) => !f.has(N.idx) && Mt(N.x * 3 + N.dx, N.y * 3 + N.dy, a, z) < E);
    switch (j) {
      case "storage": {
        for (const E of R(0.42, 101)) {
          if (!G(E)) continue;
          $(E, !1);
          const z = Mt(E.x, E.y, a, 102);
          z < 0.4 ? pd(l, k(E, 1)) : z < 0.7 ? md(l, k(E, 2)) : fd(l, k(E, 3));
        }
        break;
      }
      case "flooded": {
        for (const E of R(0.22, 201))
          G(E) && ($(E), Mt(E.x, E.y, a, 202) < 0.45 ? fa(l, k(E, 1)) : ma(l, k(E, 2)));
        for (const E of R(0.3, 203)) {
          const z = t[E.wall]?.h ?? 1.1;
          d.push({ kind: "drip", x: E.x + E.dx * 0.38, y: z + 0.05, z: E.y + E.dy * 0.38, idx: E.idx, color: 11061464 });
        }
        for (let E = O.y; E < O.y + O.h; E++)
          for (let z = O.x; z < O.x + O.w; z++) {
            const N = x(z, E);
            N === null || N === F.Wall || N === F.Void || N === F.Chasm || Mt(z, E, a, 204) < 0.45 && u.push({ x: z + (Mt(z, E, a, 205) - 0.5) * 0.4, z: E + (Mt(z, E, a, 206) - 0.5) * 0.4, idx: E * s + z, scale: 1.7 + Mt(z, E, a, 207) * 0.9 });
          }
        break;
      }
      case "shrine": {
        const E = Y.filter((z) => !f.has(z.idx)).map((z) => {
          const N = z.dx === 0 ? z.x - (O.x + (O.w - 1) / 2) : z.y - (O.y + (O.h - 1) / 2), K = z.dx === 0 ? O.w : O.h;
          return { s: z, score: Math.abs(N) - K * 0.5 };
        }).sort((z, N) => z.score - N.score);
        if (E.length) {
          const z = E[0].s;
          G(z), $(z, !1), gd(l, k(z, 1), c, d, p);
        }
        for (const z of R(0.2, 301))
          G(z) && ($(z, !1), hs(l, k(z, 2), c));
        break;
      }
      case "guardpost": {
        let E = 0;
        for (const z of R(0.3, 401)) {
          if (!G(z)) continue;
          $(z, !1);
          const N = E++ % 3;
          N === 0 ? ga(l, k(z, 1)) : N === 1 ? bd(l, k(z, 2)) : wa(l, k(z, 3), c, d, Mt(z.x, z.y, a, 402) < 0.4);
        }
        break;
      }
      case "collapsed": {
        R(0.24, 501).slice(0, Math.max(1, Math.floor(C / 14))).forEach((z) => {
          G(z) && ($(z, !1), ya(l, k(z, 1), d));
        });
        break;
      }
      case "burial": {
        let E = 0;
        for (const z of R(0.36, 601)) {
          if (!G(z)) continue;
          const N = E++ % 3;
          N === 0 ? ($(z, !1), Sd(l, k(z, 1))) : N === 1 ? ($(z), vd(l, k(z, 2)), $(z, !1), Ws(l, k(z, 3))) : ($(z, !1), hs(l, k(z, 4), c));
        }
        break;
      }
      case "cells": {
        for (const E of R(0.26, 701))
          G(E) && ($(E), Pd(l, k(E, 1)));
        break;
      }
      case "camp": {
        R(0.5, 1001).slice(0, 3).forEach((z, N) => {
          G(z) && ($(z, !1), N === 0 ? wd(l, k(z, 1)) : N === 1 ? yd(l, k(z, 2)) : Md(l, k(z, 3)));
        });
        break;
      }
      case "ritual": {
        const E = Math.round(O.x + (O.w - 1) / 2), z = Math.round(O.y + (O.h - 1) / 2), N = x(E, z);
        if (N !== null && Vs.has(N)) {
          l.atPoint(O.x + (O.w - 1) / 2, O.y + (O.h - 1) / 2, Mt(E, z, a, 1101) * Math.PI, z * s + E);
          const J = Math.min(1.25, Math.max(0.7, Math.min(O.w, O.h) * 0.3));
          xd(l, (lt) => Mt(E, z, a + 1102, lt), J, c, r === "halls" ? 10111548 : 14209730), d.push({ kind: "magic", x: E, y: 0.3, z, idx: z * s + E, color: p });
        }
        let K = 0;
        for (const J of R(0.22, 1103))
          G(J) && ($(J, !1), K++ % 2 === 0 ? hs(l, k(J, 4), c) : Ws(l, k(J, 5)));
        break;
      }
    }
    if (g.has(O.id)) {
      let E = 0;
      for (const z of R(0.35, 930)) {
        if (E >= 2) break;
        G(z) && ($(z, !1), E % 2 === 0 ? Ws(l, k(z, 91)) : ya(l, k(z, 92), d), E++);
      }
    }
    const B = M.get(O.id);
    if (B) {
      for (const E of R(0.5, 940))
        if (G(E)) {
          $(E, !1), B === "shield_wall" || B === "war_band" || B === "stone_guard" ? ga(l, k(E, 93)) : B === "crypt_court" || B === "ember_choir" ? hs(l, k(E, 94), c) : Ws(l, k(E, 95));
          break;
        }
    }
    if (O.kind === "puzzle_vault")
      for (const E of i.puzzles ?? []) {
        if (E.roomId !== O.id) continue;
        const z = [
          [E.leverX, E.leverY],
          [E.plateX, E.plateY],
          [E.gateX, E.gateY]
        ];
        for (const [N, K] of z)
          N === void 0 || K === void 0 || N < 0 || K < 0 || N >= s || K >= o || d.push({ kind: "magic", x: N, y: 0.35, z: K, idx: K * s + N, color: p });
      }
  }
  for (let O = 0; O < o; O++)
    for (let j = 0; j < s; j++) {
      const Y = O * s + j, k = i.tiles[Y];
      if (!(!k || k.roomId !== -1 || !Vs.has(k.type) || y.has(Y) || L(j, O)) && !(Mt(j, O, a, 811) >= 0.08))
        for (const [f, G] of pa) {
          if (!v(j + f, O + G)) continue;
          const $ = m.get((O + G) * s + (j + f));
          if ($ === void 0) continue;
          const C = (R) => Mt(j * 13 + f + 7, O * 17 + G + 11, a + 813, R), P = Mt(j, O, a, 812);
          if (l.at(j, O, f, G, Y, [$]), (r === "sewers" || r === "prison") && P < 0.5)
            fa(l, C);
          else if (r === "caves" && P < 0.5)
            ma(l, C);
          else if ((r === "metropolis" || r === "halls") && P < 0.35)
            hs(l, C, c);
          else {
            const R = t[$]?.h ?? 1.1;
            Ma(l, Math.min(1.08, R));
          }
          break;
        }
    }
  const w = (O) => {
    const j = i.tiles[O]?.roomId;
    return j === void 0 || j < 0 ? "plain" : n.get(j) ?? "plain";
  }, _ = [], I = new h.Object3D();
  for (let O = 0; O < o; O++)
    for (let j = 0; j < s; j++) {
      const Y = x(j, O);
      if (Y === null || !Vs.has(Y)) continue;
      const k = O * s + j, f = w(k), G = f === "collapsed" ? 0.5 : f === "shrine" ? 0.04 : 0.13;
      if (Mt(j, O, a, 901) < G) {
        I.position.set(j + (Mt(j, O, a, 902) - 0.5) * 0.3, 3e-3, O + (Mt(j, O, a, 903) - 0.5) * 0.3), I.rotation.set(-Math.PI / 2, 0, Mt(j, O, a, 904) * 6.28);
        const $ = 0.55 + Mt(j, O, a, 905) * 0.5;
        I.scale.set($, $, 1), I.updateMatrix(), _.push({ idx: k, m: I.matrix.clone() });
      }
      if (Mt(j, O, a, 910) < (f === "collapsed" ? 0.25 : 0.05) && !L(j, O) && !y.has(k)) {
        const $ = (Mt(j, O, a, 911) - 0.5) * 0.6, C = (Mt(j, O, a, 912) - 0.5) * 0.6;
        l.atPoint(j + $, O + C, Mt(j, O, a, 913) * 6.28, k), l.put("slab", "stone", pt(new h.Color(l.stone).multiplyScalar(0.62).getHex(), Mt(j, O, a, 914), 0.25), [0, 6e-3, 0], [0.26, 0.03, 0.2], [0.07, 0, 0.04]), f === "collapsed" && l.put("rock", "stone", pt(l.stone, Mt(j, O, a, 915), 0.25), [0.16, 0.03, 0.05], 0.08);
      }
    }
  sd(l, i), id(l, i, c, d, u);
  const A = /* @__PURE__ */ new Map();
  for (const O of l.parts) {
    const j = `${O.geo}|${O.mat}`;
    let Y = A.get(j);
    Y || A.set(j, Y = []), Y.push(O);
  }
  const D = [], X = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
  for (const [O, j] of A) {
    const [Y, k] = O.split("|"), f = new h.InstancedMesh(cd[Y](), dd[k](), j.length);
    f.castShadow = Y !== "slab" && k !== "wax" && k !== "glass" && k !== "glow", f.receiveShadow = !0, f.instanceMatrix.setUsage(h.DynamicDrawUsage), f.name = `theme:${O}`;
    const G = j.map(($, C) => (f.setMatrixAt(C, X), f.setColorAt(C, $.col), { idx: $.idx, m: $.m, cut: $.cut, col: $.col }));
    D.push({ inst: f, items: G });
  }
  if (_.length) {
    const O = new h.PlaneGeometry(1, 1), j = _d(), Y = new h.MeshStandardMaterial({
      color: 789774,
      ...j ? { alphaMap: j } : {},
      transparent: !0,
      opacity: j ? 0.7 : 0,
      roughness: 1,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2
    }), k = new h.InstancedMesh(O, Y, _.length);
    k.name = "theme:cracks", k.receiveShadow = !0, k.renderOrder = 1, k.instanceMatrix.setUsage(h.DynamicDrawUsage), _.forEach((f, G) => k.setMatrixAt(G, X)), D.push({ inst: k, items: _ });
  }
  return { themes: n, insts: D, emitters: d, glows: c, mist: u };
}
let Ve;
function _d() {
  if (Ve !== void 0) return Ve;
  if (Ve = null, typeof document > "u") return null;
  try {
    const i = document.createElement("canvas");
    i.width = i.height = 128;
    const t = i.getContext("2d");
    if (!t || typeof t.fillRect != "function") return null;
    t.fillStyle = "#000", t.fillRect(0, 0, 128, 128), t.strokeStyle = "#fff", t.lineCap = "round";
    let e = 12345;
    const s = () => (e = e * 16807 % 2147483647) / 2147483647, o = (a, n, r, l, c, d) => {
      t.lineWidth = c, t.beginPath(), t.moveTo(a, n);
      for (let u = 0; u < l; u++)
        r += (s() - 0.5) * 0.9, a += Math.cos(r) * 4, n += Math.sin(r) * 4, t.lineTo(a, n), d < 2 && s() < 0.08 && (t.stroke(), o(a, n, r + (s() < 0.5 ? 0.9 : -0.9), l * 0.4, c * 0.6, d + 1), t.lineWidth = c, t.beginPath(), t.moveTo(a, n));
      t.stroke();
    };
    o(20, 64, -0.1, 24, 2.2, 0), o(64, 30, 1.6, 14, 1.6, 1), Ve = new h.CanvasTexture(i);
  } catch {
    Ve = null;
  }
  return Ve;
}
function zd(i) {
  switch (i) {
    case "block":
      return { attackerRecoil: 0.12, defenderTilt: -0.06, shieldTiltRad: 0.35, durationMs: 180, label: "Shield block" };
    case "parry":
      return { attackerRecoil: 0.22, defenderTilt: 0.1, shieldTiltRad: -0.45, durationMs: 210, label: "Parry deflect" };
    case "miss":
      return { attackerRecoil: 0.08, defenderTilt: 0, shieldTiltRad: 0, durationMs: 140, label: "Wide swing" };
    case "dodge":
      return { attackerRecoil: 0.04, defenderTilt: 0.28, shieldTiltRad: 0, durationMs: 170, label: "Sidestep dodge" };
    case "crit":
      return { attackerRecoil: 0.18, defenderTilt: -0.25, shieldTiltRad: 0, durationMs: 240, label: "Heavy impact" };
    default:
      return { attackerRecoil: 0.1, defenderTilt: -0.14, shieldTiltRad: 0, durationMs: 160, label: "Strike" };
  }
}
function Ad(i, t, e, s, o) {
  const a = t > 0 ? Math.min(1, Math.max(0, i) / t) : 0, n = e === "smash" ? 1.35 : e === "jab2" || e === "bite" ? 0.8 : 1, r = s === "stone" || s === "metal" ? 0.5 : s === "bone" ? 0.8 : 1;
  return Math.min(0.25, (0.07 + a * 0.16) * n * r * (o ? 1.3 : 1));
}
const Pi = { drink: 0.6, read: 0.65, eat: 0.55, pour: 0.5, open: 0.45, unlock: 0.45, help: 0.8, give: 0.5, land: 0.32 }, ke = (i) => i * i * (3 - 2 * i), cs = (i, t, e) => i < t ? ke(i / t) : i > 1 - e ? ke((1 - i) / e) : 1;
function Rd(i, t) {
  const e = Math.max(0, Math.min(1, t)), s = cs(e, 0.28, 0.24), o = [0.2, 0.42, 0.12], a = (r, l, c) => [o[0] + (r - o[0]) * s, o[1] + (l - o[1]) * s, o[2] + (c - o[2]) * s], n = { tilt: 0, roll: 0, open: 0, bend: 0, sink: 0 };
  switch (i) {
    case "drink":
      return { ...n, hand: a(0.05, 0.74, 0.19), tilt: -1.9 * cs(e, 0.45, 0.25), bend: -0.12 * s };
    case "eat": {
      const r = e > 0.28 && e < 0.76 ? Math.abs(Math.sin((e - 0.28) / 0.48 * Math.PI * 2)) : 0;
      return { ...n, hand: a(0.03, 0.69 + r * 0.03, 0.2 - r * 0.04), bend: 0.05 * s + r * 0.05 };
    }
    case "read":
      return { ...n, hand: a(0, 0.55 + 0.1 * ke(e), 0.27), tilt: -0.7, open: s, bend: 0.07 * s };
    case "pour":
      return { ...n, hand: a(-0.08, 0.72, 0.24), tilt: 2.1 * cs(e, 0.4, 0.25), bend: 0.04 * s };
    case "open":
      return { ...n, hand: a(0.12, 0.3 + 0.38 * ke(Math.max(0, (e - 0.35) / 0.65)), 0.38), bend: 0.32 * cs(e, 0.25, 0.5), sink: 0.06 * s };
    case "unlock":
      return { ...n, hand: a(0.07, 0.5, 0.3 + 0.12 * cs(e, 0.3, 0.25)), roll: 1.57 * ke(Math.max(0, Math.min(1, (e - 0.35) / 0.3))), bend: 0.12 * s };
    case "help":
      return { ...n, hand: a(0.1, 0.24, 0.42), bend: 0.36 * s, sink: 0.24 * s };
    case "give":
      return { ...n, hand: a(0.06, 0.52, 0.5), bend: 0.12 * s };
    case "land":
      return { ...n, hand: o, bend: 0.16 * (1 - ke(e)), sink: 0.17 * (1 - ke(e)) };
  }
}
function Dd(i, t, e, s) {
  const o = Math.hypot(e, s), a = Math.hypot(i, t);
  return o > 0.2 && o < 2.6 && a > 0 && (i * e + t * s) / (o * a) < -0.6;
}
function Gd(i, t = 0.55) {
  return ke(Math.max(0, Math.min(1, i / t)));
}
const Re = (i, t, e = 0.6, s = 0) => dt(`gesture_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), ba = /* @__PURE__ */ new Map();
function te(i, t) {
  let e = ba.get(i);
  return e || (e = t(), e.userData.shared = !0, ba.set(i, e)), e;
}
function Fd(i, t) {
  const e = new h.Group();
  if (e.name = `gesture:${i}`, i === "drink" || i === "pour") {
    const s = new h.Color(t ?? "#c0563b").getHex();
    e.add(S(te("flask", () => new Z(0.06, 10, 8)), Re(`flask_${s.toString(16)}`, s, 0.25), [0, 0, 0])), e.add(S(te("neck", () => new Q(0.018, 0.022, 0.07, 8)), Re("glass", 14214374, 0.2), [0, 0.075, 0]));
  } else if (i === "eat") {
    const s = new h.Color(t ?? "#b98a4a").getHex();
    e.add(S(te("bite", () => new V(0.11, 0.05, 0.08)), Re(`food_${s.toString(16)}`, s, 0.9), [0, 0, 0]));
  } else if (i === "read") {
    const s = S(te("sheet", () => new h.BoxGeometry(0.3, 0.2, 6e-3)), Re("paper", 14865840, 0.95), [0, 0, 0]);
    s.name = "sheet", e.add(s);
    for (const o of [-1, 1]) {
      const a = S(te("roll", () => new Q(0.02, 0.02, 0.24, 8)), Re("rod", 7030054, 0.7), [0, 0, 0]);
      a.name = o < 0 ? "rollL" : "rollR", e.add(a);
    }
  } else if (i === "unlock") {
    const s = Re("key", 10133672, 0.4, 0.7);
    e.add(S(te("shaft", () => new Q(0.011, 0.011, 0.15, 8)), s, [0, 0, 0.05], [Math.PI / 2, 0, 0])), e.add(S(te("bow", () => new ut(0.032, 0.01, 6, 12)), s, [0, 0, -0.05])), e.add(S(te("bit", () => new V(0.035, 0.012, 0.02)), s, [0.022, 0, 0.11]));
  } else if (i === "give")
    e.add(S(te("parcel", () => new V(0.13, 0.1, 0.1)), Re("parcel", 9071171, 0.9), [0, 0, 0]));
  else return null;
  return e;
}
function Bd(i, t) {
  i.position.set(t.hand[0], t.hand[1], t.hand[2]), i.rotation.set(t.tilt, 0, t.roll);
  const e = i.getObjectByName("sheet");
  e && (e.scale.x = Math.max(0.08, t.open), i.getObjectByName("rollL")?.position.setX(-0.15 * t.open - 0.012), i.getObjectByName("rollR")?.position.setX(0.15 * t.open + 0.012));
}
function Ld(i, t) {
  const e = new h.Group(), s = dt(`ward_wall_${i}`, () => new h.MeshBasicMaterial({ color: 11006928, transparent: !0, opacity: 0.08 + i * 0.022, side: h.DoubleSide, depthWrite: !1 })), o = dt("ward_line", () => new h.MeshBasicMaterial({ color: 13761253, transparent: !0, opacity: 0.8 }));
  for (const [a, n] of t) {
    const r = [0, a ? Math.PI / 2 : 0, 0];
    e.add(S(te("wardWall", () => new h.PlaneGeometry(1, 0.8)), s, [a * 0.5, 0.4, n * 0.5], r));
    for (const l of [0.025, 0.8]) e.add(S(te("wardLine", () => new h.BoxGeometry(1.02, 0.022, 0.022)), o, [a * 0.5, l, n * 0.5], r));
  }
  return e;
}
function Ed(i, t, e) {
  const s = (o, a) => {
    let n = 0;
    for (let r = -1; r <= 1; r++) for (let l = -1; l <= 1; l++) (l || r) && i(o + l, a + r) && n++;
    return n >= 5;
  };
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([o, a]) => !i(t + o, e + a) && !s(t + o, e + a));
}
const Ja = /* @__PURE__ */ new Set([F.Floor, F.Embers, F.Grass, F.TrapHidden, F.TrapRevealed, F.TrapTriggered, F.PressurePlate]), Sa = {
  caves: { type: F.Crystal, hex: 8369919, radius: 3.2, strength: 1.4 },
  sewers: { type: F.Water, hex: 6277560, radius: 1.8, strength: 0.45 }
};
function qt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function va(i, t, e = 4) {
  const { width: s, height: o, tiles: a } = i, n = new Uint8Array(s * o).fill(255);
  let r = [];
  for (let l = 0; l < a.length; l++) t(a[l].type) && (n[l] = 0, r.push(l));
  for (let l = 1; l <= e && r.length; l++) {
    const c = [];
    for (const d of r) {
      const u = d % s, p = d / s | 0;
      for (let g = -1; g <= 1; g++) for (let M = -1; M <= 1; M++) {
        const m = u + M, x = p + g;
        if (m < 0 || x < 0 || m >= s || x >= o) continue;
        const v = x * s + m;
        n[v] !== 255 || !Ja.has(a[v].type) || (n[v] = l, c.push(v));
      }
    }
    r = c;
  }
  return n;
}
const Od = {
  sewers: { rate: [0.4, 0.18, 0.08], featureRate: 0.4, feature: F.Water, wall: [3, 5, 1.5, 0], open: [3, 0, 4, 1.2], near: [5, 3, 1, 0], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.35, 0.4], [0, 0], [0, 0], [0, 0]] },
  prison: { rate: [0.4, 0.17, 0.08], wall: [5, 3, 1, 1.2], open: [1, 3, 4, 2.5], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0, 0], [0, 0], [0, 0], [0, 0]] },
  caves: { rate: [0.4, 0.18, 0.09], featureRate: 0.55, feature: F.Crystal, wall: [4, 1, 3, 2], open: [1.5, 1.5, 3, 4], near: [6, 4, 0.5, 0.5], round: /* @__PURE__ */ new Set([1, 3]), glow: [[0.8, 0.45], [0.45, 0.35], [0, 0], [0, 0]] },
  metropolis: { rate: [0.32, 0.16, 0.1], wall: [0, 3, 3, 4], open: [1.6, 3, 3, 2], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.3, 0.3], [0.18, 0.2], [0, 0], [0, 0]] }
};
function Wd(i, t) {
  const e = i.reduce((o, a) => o + a, 0);
  let s = 0;
  for (let o = 0; o < i.length; o++)
    if (s += i[o] / e, t < s) return o;
  return i.length - 1;
}
function Vd(i, t) {
  const e = Od[i.region];
  if (!e) return [];
  const { width: s, height: o, tiles: a } = i, n = (p) => p === F.Wall, r = va(i, n, 3), l = e.feature !== void 0 ? va(i, (p) => p === e.feature, 2) : null, c = /* @__PURE__ */ new Set();
  for (const p of i.rooms) c.add((p.y + (p.h >> 1)) * s + p.x + (p.w >> 1));
  const d = [], u = /* @__PURE__ */ new Set();
  for (let p = 0; p < o; p++) for (let g = 0; g < s; g++) {
    const M = p * s + g;
    if (!Ja.has(a[M].type)) continue;
    const m = r[M], x = l ? l[M] : 255, v = x <= 2, y = i.region === "metropolis" && c.has(M) && qt(g, p, t, 11) < 0.7;
    let T = m <= 1 ? e.rate[0] : m === 2 ? e.rate[1] : e.rate[2];
    if (v && e.featureRate && (T = Math.max(T, e.featureRate * (x <= 1 ? 1 : 0.6))), !y && qt(g, p, t, 1) >= T || !y && (u.has(M - 1) || u.has(M - s) || u.has(M - s - 1) || u.has(M - s + 1))) continue;
    u.add(M);
    const L = v && e.near ? e.near : m <= 1 ? e.wall : e.open, W = y ? 0 : Wd(L, qt(g, p, t, 9));
    let w = 0, _ = 0;
    const I = v ? (f) => f === e.feature : n;
    for (let f = -2; f <= 2; f++) for (let G = -2; G <= 2; G++) {
      const $ = g + G, C = p + f;
      if (!G && !f || $ < 0 || C < 0 || $ >= s || C >= o || !I(a[C * s + $].type)) continue;
      const P = 1 / (G * G + f * f);
      w -= G * P, _ -= f * P;
    }
    const A = e.round.has(W), D = !A && (w || _), X = D ? Math.atan2(_, w) + (qt(g, p, t, 2) - 0.5) * 0.7 : qt(g, p, t, 3) * Math.PI * 2, O = D && (m <= 1 || v) ? 0.32 : 0, j = 0.7 + qt(g, p, t, 6) * 0.4, [Y, k] = e.glow[W];
    d.push({
      idx: M,
      x: g - Math.cos(X) * O + (qt(g, p, t, 4) - 0.5) * (A ? 0.35 : 0.2),
      z: p - Math.sin(X) * O + (qt(g, p, t, 5) - 0.5) * (A ? 0.35 : 0.2),
      angle: X,
      len: y ? 1.35 : A ? j : j + 0.25,
      width: y ? 1.35 : A ? j * (0.85 + qt(g, p, t, 7) * 0.3) : 0.45 + qt(g, p, t, 7) * 0.3,
      heat: Y > 0 ? Y + qt(g, p, t, 8) * k * (v ? 1.3 : 1) : 0,
      variant: W
    });
  }
  return d;
}
function $d(i) {
  let t = i;
  return () => (t = t * 16807 % 2147483647) / 2147483647;
}
function ds(i, t, e, s, o, a, n, r = 0.26) {
  const l = [], c = (d, u, p, g, M, m) => {
    const x = p;
    let v = 0;
    for (let y = 0; y < g; y++) {
      v = v * 0.72 + (i() - 0.5) * 0.42, p = x + (p - x + v) * 0.9;
      const T = (3 + i() * 2.5) * (t / 128), L = d + Math.cos(p) * T, W = u + Math.sin(p) * T;
      if (L < 3 || W < 3 || L > t - 3 || W > t - 3) break;
      const w = 1 - y / g;
      if (l.push({ x0: d, y0: u, x1: L, y1: W, w: M * (0.15 + 0.85 * w * w) * (0.75 + i() * 0.5) }), d = L, u = W, m < 2 && i() < (m ? 0.12 : r)) {
        const _ = i() < 0.5 ? -1 : 1;
        c(d, u, p + _ * (0.6 + i() * 0.6), Math.floor((g - y) * (0.35 + i() * 0.3)), M * 0.5, m + 1);
      }
    }
  };
  return c(e, s, o, a, n, 0), l;
}
function Et(i, t, e, s, o, a = 0) {
  i.strokeStyle = e, i.lineCap = "round", i.lineJoin = "round";
  for (const n of t)
    n.w < a || (i.lineWidth = Math.max(0.6, n.w * s + o), i.beginPath(), i.moveTo(n.x0, n.y0), i.lineTo(n.x1, n.y1), i.stroke());
}
function xe(i, t, e, s, o, a, n = 9, r = 4) {
  i.save(), i.filter = `blur(${r}px)`, i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const c = t() * Math.PI * 2, d = t() * o * 0.55;
    i.beginPath(), i.ellipse(e + Math.cos(c) * d, s + Math.sin(c) * d, o * (0.3 + t() * 0.35), o * (0.22 + t() * 0.3), t() * Math.PI, 0, Math.PI * 2), i.fill();
  }
  i.restore();
}
function us(i, t, e, s, o, a, n, r) {
  i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const c = t() * Math.PI * 2, d = Math.sqrt(t()) * o;
    i.beginPath(), i.arc(e + Math.cos(c) * d, s + Math.sin(c) * d, r * (0.4 + t() * 0.8), 0, Math.PI * 2), i.fill();
  }
}
function Nd(i, t, e, s, o) {
  const a = e / 2;
  i.save(), i.filter = "blur(3px)", i.fillStyle = s, i.beginPath(), i.moveTo(4, a - e * 0.22);
  const n = e * (0.78 + t() * 0.16);
  i.bezierCurveTo(e * 0.35, a - e * 0.24, n * 0.8, a - e * (0.08 + t() * 0.08), n, a + (t() - 0.5) * e * 0.1), i.bezierCurveTo(n * 0.8, a + e * (0.08 + t() * 0.08), e * 0.35, a + e * 0.26, 4, a + e * 0.22), i.closePath(), i.fill();
  for (let r = 0; r < 4; r++) {
    const l = a + (t() - 0.5) * e * 0.3;
    i.beginPath(), i.ellipse(e * (0.5 + t() * 0.3), l, e * (0.12 + t() * 0.1), e * 0.03, (t() - 0.5) * 0.4, 0, Math.PI * 2), i.fill();
  }
  i.restore(), i.save(), i.strokeStyle = o, i.lineWidth = e / 90, i.filter = "blur(0.6px)", i.beginPath(), i.moveTo(6, a - e * 0.2), i.bezierCurveTo(e * 0.38, a - e * 0.23, n * 0.78, a - e * 0.1, n - 4, a), i.bezierCurveTo(n * 0.78, a + e * 0.1, e * 0.38, a + e * 0.24, 6, a + e * 0.2), i.stroke(), i.restore();
}
const Ud = {
  sewers: [
    // 0 algae: green-black slime, a few bioluminescent flecks
    (i, t, e, s) => {
      xe(i, e, s / 2, s / 2, s * 0.4, "rgba(26,48,30,0.42)", 10, s / 32), xe(i, e, s / 2, s / 2, s * 0.22, "rgba(38,70,40,0.5)", 7, s / 40), us(i, e, s / 2, s / 2, s * 0.36, "rgba(70,104,60,0.55)", 26, s / 70), t.save(), t.filter = `blur(${s / 100}px)`, us(t, e, s / 2, s / 2, s * 0.3, "rgb(60,200,170)", 9, s / 80), t.restore();
    },
    // 1 seep: a wet dark run out from the wall foot with a pale mineral rim
    (i, t, e, s) => Nd(i, e, s, "rgba(14,22,26,0.42)", "rgba(196,206,196,0.22)"),
    // 2 mossy crack
    (i, t, e, s) => {
      const o = ds(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 22);
      i.save(), i.filter = `blur(${s / 50}px)`, Et(i, o, "rgba(40,74,40,0.5)", 2.2, 3), i.restore(), Et(i, o, "rgba(10,12,10,0.9)", 0.9, 0.8);
    },
    // 3 drain grate: a round iron grille with a rust halo
    (i, t, e, s) => {
      const o = s / 2, a = s * 0.26;
      xe(i, e, o, o, s * 0.4, "rgba(70,40,20,0.28)", 8, s / 28), i.fillStyle = "rgba(8,9,10,0.95)", i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.fill(), i.strokeStyle = "rgba(58,56,54,1)", i.lineWidth = s / 26, i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.stroke(), i.lineWidth = s / 42;
      for (let n = -2; n <= 2; n++) {
        const r = n * a / 2.6, l = Math.sqrt(Math.max(0, a * a - r * r));
        i.beginPath(), i.moveTo(o + r, o - l), i.lineTo(o + r, o + l), i.stroke();
      }
      i.strokeStyle = "rgba(120,70,36,0.5)", i.lineWidth = s / 90, i.beginPath(), i.arc(o, o, a + s / 40, 0.3, 2.2), i.stroke();
    }
  ],
  prison: [
    // 0 rust bloom with drips
    (i, t, e, s) => {
      xe(i, e, s / 2, s / 2, s * 0.38, "rgba(96,46,18,0.36)", 10, s / 30), xe(i, e, s / 2, s / 2, s * 0.18, "rgba(120,58,22,0.45)", 6, s / 46), us(i, e, s / 2, s / 2, s * 0.42, "rgba(110,52,20,0.5)", 18, s / 80);
    },
    // 1 chain scrapes: parallel gouges with a bright worn edge
    (i, t, e, s) => {
      const o = 3 + Math.floor(e() * 3), a = (e() - 0.5) * s * 0.2;
      for (let n = 0; n < o; n++) {
        const r = s * 0.36 + n * s * 0.28 / o + (e() - 0.5) * 4, l = 6 + e() * s * 0.15, c = s * (0.7 + e() * 0.25);
        i.strokeStyle = "rgba(12,12,14,0.75)", i.lineWidth = s / 70, i.beginPath(), i.moveTo(l, r), i.quadraticCurveTo((l + c) / 2, r + a, c, r + a * 0.3), i.stroke(), i.strokeStyle = "rgba(200,196,186,0.32)", i.lineWidth = s / 160, i.beginPath(), i.moveTo(l, r + s / 90), i.quadraticCurveTo((l + c) / 2, r + a + s / 90, c, r + a * 0.3 + s / 90), i.stroke();
      }
    },
    // 2 impact crack: a star of cracks from a chipped point
    (i, t, e, s) => {
      const o = s / 2;
      i.fillStyle = "rgba(14,14,16,0.6)", i.beginPath(), i.arc(o, o, s / 30, 0, Math.PI * 2), i.fill();
      for (let a = 0; a < 5; a++) {
        const n = a / 5 * Math.PI * 2 + e() * 0.6, r = ds(e, s, o, o, n, 12 + Math.floor(e() * 10), s / 40, 0.15);
        Et(i, r, "rgba(10,10,12,0.9)", 0.9, 0.6);
      }
    },
    // 3 old stain: a dark splash with droplets
    (i, t, e, s) => {
      xe(i, e, s / 2, s / 2, s * 0.3, "rgba(38,20,15,0.42)", 9, s / 36), us(i, e, s / 2, s / 2, s * 0.45, "rgba(38,20,15,0.5)", 14, s / 60);
    }
  ],
  caves: [
    // 0 crystal vein: a branching crack whose core glows blue-violet
    (i, t, e, s) => {
      const o = ds(e, s, 5, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 34, s / 19);
      i.save(), i.filter = `blur(${s / 64}px)`, Et(i, o, "rgba(30,36,60,0.3)", 1.6, 3), i.restore(), Et(i, o, "rgba(14,16,26,0.95)", 1.1, 1), Et(i, o, "rgba(90,120,190,1)", 0.45, 0, s / 64), t.save(), t.filter = `blur(${s / 85}px)`, Et(t, o, "rgb(60,90,200)", 0.7, 0, s / 64), t.restore(), Et(t, o, "rgb(140,200,255)", 0.25, 0, s / 40), Et(t, o, "rgb(220,240,255)", 0.08, 0, s / 22);
    },
    // 1 shard glints: little angular crystal flakes catching the light
    (i, t, e, s) => {
      xe(i, e, s / 2, s / 2, s * 0.3, "rgba(24,26,36,0.12)", 7, s / 30);
      for (let o = 0; o < 9; o++) {
        const a = e() * Math.PI * 2, n = Math.sqrt(e()) * s * 0.3, r = s / 2 + Math.cos(a) * n, l = s / 2 + Math.sin(a) * n, c = s * (0.025 + e() * 0.045), d = e() * Math.PI, u = [0, 1, 2, 3].map((p) => [r + Math.cos(d + p * 1.57 + e() * 0.4) * c * (p % 2 ? 0.45 : 1), l + Math.sin(d + p * 1.57 + e() * 0.4) * c * (p % 2 ? 0.45 : 1)]);
        for (const [p, g] of [[i, "rgba(150,180,230,0.85)"], [t, "rgb(90,150,240)"]]) {
          p.fillStyle = g, p.beginPath(), p.moveTo(u[0][0], u[0][1]);
          for (const M of u.slice(1)) p.lineTo(M[0], M[1]);
          p.closePath(), p.fill();
        }
        i.strokeStyle = "rgba(20,24,40,0.8)", i.lineWidth = s / 200, i.stroke();
      }
    },
    // 2 mineral crack: ochre seepage along a fracture
    (i, t, e, s) => {
      const o = ds(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 24);
      i.save(), i.filter = `blur(${s / 40}px)`, Et(i, o, "rgba(120,84,40,0.4)", 2.6, 4), i.restore(), Et(i, o, "rgba(14,12,10,0.92)", 0.9, 0.8);
    },
    // 3 gravel: pebbles with a little shadow each
    (i, t, e, s) => {
      for (let o = 0; o < 26; o++) {
        const a = e() * Math.PI * 2, n = Math.sqrt(e()) * s * 0.36, r = s / 2 + Math.cos(a) * n, l = s / 2 + Math.sin(a) * n, c = s * (0.012 + e() * 0.03), d = e() * Math.PI;
        i.fillStyle = "rgba(8,8,10,0.55)", i.beginPath(), i.ellipse(r + c * 0.3, l + c * 0.35, c, c * 0.7, d, 0, Math.PI * 2), i.fill();
        const u = 70 + Math.floor(e() * 50);
        i.fillStyle = `rgba(${u},${u - 6},${u - 12},0.95)`, i.beginPath(), i.ellipse(r, l, c, c * 0.7, d, 0, Math.PI * 2), i.fill();
      }
    }
  ],
  metropolis: [
    // 0 worn rune circle: engraved rings and glyph ticks, gold in the grooves
    (i, t, e, s) => {
      const o = s / 2, a = s * 0.42;
      for (const [n, r, l] of [[i, "rgba(22,16,8,0.7)", s / 70], [i, "rgba(170,128,48,0.75)", s / 160], [t, "rgb(190,140,50)", s / 120]]) {
        n.strokeStyle = r, n.lineWidth = l;
        for (const c of [a, a * 0.82, a * 0.34]) {
          let d = e() * Math.PI * 2;
          const u = d + Math.PI * 2;
          for (; d < u; ) {
            const p = 0.5 + e() * 1.4;
            n.beginPath(), n.arc(o, o, c, d, Math.min(u, d + p)), n.stroke(), d += p + 0.08 + e() * 0.25;
          }
        }
        for (let c = 0; c < 12; c++) {
          const d = c / 12 * Math.PI * 2, u = a * 0.84, p = a * (0.92 + c % 3 * 0.02);
          n.beginPath(), n.moveTo(o + Math.cos(d) * u, o + Math.sin(d) * u), n.lineTo(o + Math.cos(d + 0.12) * p, o + Math.sin(d + 0.12) * p), n.lineTo(o + Math.cos(d + 0.22) * u, o + Math.sin(d + 0.22) * u), n.stroke();
        }
        n.beginPath();
        for (let c = 0; c < 3; c++) {
          const d = c / 3 * Math.PI * 2 - Math.PI / 2, u = [o + Math.cos(d) * a * 0.78, o + Math.sin(d) * a * 0.78];
          c ? n.lineTo(u[0], u[1]) : n.moveTo(u[0], u[1]);
        }
        n.closePath(), n.stroke();
      }
    },
    // 1 kintsugi crack: a fracture filled with gold
    (i, t, e, s) => {
      const o = ds(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 26, 0.2);
      Et(i, o, "rgba(16,12,8,0.85)", 1.2, 1), Et(i, o, "rgba(196,152,62,1)", 0.55, 0.4), Et(t, o, "rgb(150,105,30)", 0.5, 0.3);
    },
    // 2 inlay: a worn band of thin gilt lines with a diamond lozenge
    (i, t, e, s) => {
      const o = s / 2;
      i.lineWidth = s / 140;
      for (const [a, n] of [["rgba(20,16,10,0.55)", s / 200], ["rgba(170,134,64,0.6)", 0]]) {
        i.strokeStyle = a;
        for (const r of [-s * 0.14, s * 0.14]) {
          let l = 8;
          for (; l < s - 8; ) {
            const c = s * (0.1 + e() * 0.25);
            i.beginPath(), i.moveTo(l, o + r + n), i.lineTo(Math.min(s - 8, l + c), o + r + n), i.stroke(), l += c + s * (0.02 + e() * 0.06);
          }
        }
        i.beginPath(), i.moveTo(o - s * 0.12, o + n), i.lineTo(o, o - s * 0.1 + n), i.lineTo(o + s * 0.12, o + n), i.lineTo(o, o + s * 0.1 + n), i.closePath(), i.stroke();
      }
    },
    // 3 soot: a smoky scorch with ash flecks
    (i, t, e, s) => {
      xe(i, e, s / 2, s / 2, s * 0.38, "rgba(10,9,8,0.4)", 10, s / 24), us(i, e, s / 2, s / 2, s * 0.36, "rgba(150,142,130,0.3)", 16, s / 110);
    }
  ]
}, ki = /* @__PURE__ */ new Map();
function Hd(i) {
  if (ki.has(i)) return ki.get(i);
  const t = Ud[i];
  let e = null;
  if (t && typeof document < "u")
    try {
      const a = () => {
        const d = document.createElement("canvas");
        return d.width = d.height = 512, d;
      }, n = a(), r = a(), l = n.getContext("2d"), c = r.getContext("2d");
      if (l && c && typeof l.fillRect == "function") {
        l.clearRect(0, 0, 512, 512), c.fillStyle = "#000", c.fillRect(0, 0, 512, 512);
        const d = $d(4231 + i.length * 977);
        t.forEach((g, M) => {
          const m = M % 2 * 256, x = Math.floor(M / 2) * 256;
          for (const v of [l, c])
            v.save(), v.beginPath(), v.rect(m, x, 256, 256), v.clip(), v.translate(m, x);
          g(l, c, d, 256), l.restore(), c.restore();
        });
        const u = new h.CanvasTexture(n);
        u.colorSpace = h.SRGBColorSpace;
        const p = new h.CanvasTexture(r);
        p.colorSpace = h.SRGBColorSpace;
        for (const g of [u, p])
          g.magFilter = h.LinearFilter, g.minFilter = h.LinearMipmapLinearFilter, g.anisotropy = 4;
        e = { map: u, glow: p };
      }
    } catch {
      e = null;
    }
  return ki.set(i, e), e;
}
function jd(i, t, e) {
  const s = Hd(i.region);
  if (!s) return null;
  const o = Vd(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let p = 0; p < n.count; p++) n.setXY(p, n.getX(p) * 0.5, 0.5 + n.getY(p) * 0.5);
  const r = new h.MeshStandardMaterial({
    map: s.map,
    emissiveMap: s.glow,
    emissive: 16777215,
    emissiveIntensity: 1,
    transparent: !0,
    depthWrite: !1,
    roughness: i.region === "sewers" ? 0.55 : 0.9,
    metalness: i.region === "metropolis" ? 0.25 : 0,
    polygonOffset: !0,
    polygonOffsetFactor: -3
  });
  r.onBeforeCompile = (p) => {
    p.uniforms.uDetailPulse = e, p.vertexShader = p.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
      #if defined( USE_INSTANCING_COLOR ) && defined( USE_MAP )
        {
          float cell = floor(instanceColor.b * 3.0 + 0.5);
          vec2 cellOff = vec2(mod(cell, 2.0) * 0.5, cell < 2.0 ? 0.0 : -0.5);
          vMapUv += cellOff;
          #ifdef USE_EMISSIVEMAP
            vEmissiveMapUv += cellOff;
          #endif
        }
      #endif`), p.fragmentShader = p.fragmentShader.replace("#include <common>", `#include <common>
uniform float uDetailPulse;`).replace("#include <color_fragment>", `
        // soft hand-drawn marks: lift their coverage so they read at play zoom the way the fissures do
        diffuseColor.a = min(1.0, diffuseColor.a * 1.5);
        #if defined( USE_COLOR )
          diffuseColor.rgb *= vec3(vColor.r);
        #endif`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        #if defined( USE_COLOR )
          // glow from instance green; a remembered mark keeps only a faint trace
          totalEmissiveRadiance *= vColor.g * mix(0.1, 1.0, clamp(vColor.r * 2.0 - 1.0, 0.0, 1.0)) * uDetailPulse;
        #endif`);
  }, r.customProgramCacheKey = () => "ground-detail-v2";
  const l = new h.InstancedMesh(a, r, o.length);
  l.name = `ground-detail:${i.region}`, l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const c = new h.Object3D(), d = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((p, g) => {
    c.position.set(p.x, 3e-3, p.z), c.rotation.set(0, -p.angle, 0), c.scale.set(p.len, 1, p.width), c.updateMatrix();
    const M = new h.Color(1, p.heat, p.variant / 3);
    return l.setMatrixAt(g, d), l.setColorAt(g, M), { idx: p.idx, m: c.matrix.clone(), col: M };
  });
  return { inst: l, items: u };
}
const ps = -1;
class ge extends h.InstancedMesh {
  constructor(e, s, o) {
    super(e, s, o);
    b(this, "capacity");
    /** Instances drawn by the last pack (for the performance panel and tests). */
    b(this, "drawn", 0);
    b(this, "logicalMatrix");
    b(this, "logicalColor", null);
    b(this, "packedMatrix");
    b(this, "packedColor", null);
    /** Bounding radius of the geometry around the instance origin. */
    b(this, "radius");
    b(this, "lastMatrixVersion", -1);
    b(this, "lastColorVersion", -1);
    b(this, "lastVp", new Float64Array(16));
    b(this, "swapped", !1);
    b(this, "hiddenForDraw", !1);
    /** What each slot was last placed as; NaN = never placed. See place(). */
    b(this, "placed");
    b(this, "moved", !1);
    this.capacity = o, this.placed = new Float32Array(o).fill(NaN), this.logicalMatrix = this.instanceMatrix, this.packedMatrix = new h.InstancedBufferAttribute(new Float32Array(o * 16), 16), this.packedMatrix.setUsage(h.DynamicDrawUsage), e.boundingSphere || e.computeBoundingSphere();
    const a = e.boundingSphere;
    this.radius = a ? a.center.length() + a.radius : 1, this.frustumCulled = !1;
  }
  /**
   * Ask before composing slot `i`'s matrix. `key` stands for the placement (SLOT_HIDDEN, or any other number that fully
   * decides the matrix, such as a wall's height scale). False means the slot already holds it, so there is nothing to
   * write: a step reveals a few tiles, and rewriting every tile of the floor cost more than the rest of the turn.
   * A mesh that uses this must place every slot through it; finish with placedAll().
   */
  place(e, s) {
    const o = Math.fround(s);
    return this.placed[e] === o ? !1 : (this.placed[e] = o, this.moved = !0, !0);
  }
  /** place() let something through since the last placedAll(). */
  get placementsPending() {
    return this.moved;
  }
  /** Mark the matrices changed, if place() let any through since the last call. */
  placedAll() {
    this.moved && (this.moved = !1, this.instanceMatrix.needsUpdate = !0);
  }
  /**
   * Gather the shown instances whose bounds reach the view of `viewProj` (camera projection × view), widened by
   * `margin` (in NDC units, 0.2 = a tenth of the screen on each side) so shadow casters just off screen still cast.
   */
  pack(e, s = 0.2) {
    if (this.swapped) return;
    this.logicalColor = this.instanceColor;
    const o = e.elements, a = this.logicalColor ? this.logicalColor.version : -1;
    let n = !0;
    for (let m = 0; m < 16; m++) if (this.lastVp[m] !== o[m]) {
      n = !1;
      break;
    }
    if (n && this.lastMatrixVersion === this.logicalMatrix.version && this.lastColorVersion === a && (!this.logicalColor || this.packedColor)) return;
    this.lastVp.set(o), this.lastMatrixVersion = this.logicalMatrix.version, this.lastColorVersion = a;
    const r = this.logicalMatrix.array, l = this.packedMatrix.array, c = this.logicalColor ? this.logicalColor.array : null;
    c && (!this.packedColor || this.packedColor.array.length !== c.length) && (this.packedColor = new h.InstancedBufferAttribute(new Float32Array(c.length), 3), this.packedColor.setUsage(h.DynamicDrawUsage));
    const d = this.packedColor ? this.packedColor.array : null, u = Math.abs(o[0]) + Math.abs(o[4]) + Math.abs(o[8]), p = Math.abs(o[1]) + Math.abs(o[5]) + Math.abs(o[9]), g = Math.abs(o[3]) + Math.abs(o[7]) + Math.abs(o[11]);
    let M = 0;
    for (let m = 0; m < this.capacity; m++) {
      const x = m * 16, v = r[x] * r[x] + r[x + 1] * r[x + 1] + r[x + 2] * r[x + 2], y = r[x + 4] * r[x + 4] + r[x + 5] * r[x + 5] + r[x + 6] * r[x + 6], T = r[x + 8] * r[x + 8] + r[x + 9] * r[x + 9] + r[x + 10] * r[x + 10], L = r[x + 12], W = r[x + 13], w = r[x + 14];
      if (v < 1e-4 || y < 1e-4 || T < 1e-4 || W < -5) continue;
      const _ = this.radius * Math.sqrt(Math.max(v, y, T)), I = o[0] * L + o[4] * W + o[8] * w + o[12], A = o[1] * L + o[5] * W + o[9] * w + o[13], D = o[3] * L + o[7] * W + o[11] * w + o[15] + _ * g;
      if (D <= 0) continue;
      const X = D * (1 + s), O = _ * u, j = _ * p;
      if (I - O > X || I + O < -X || A - j > X || A + j < -X) continue;
      const Y = M * 16;
      for (let k = 0; k < 16; k++) l[Y + k] = r[x + k];
      c && d && (d[M * 3] = c[m * 3], d[M * 3 + 1] = c[m * 3 + 1], d[M * 3 + 2] = c[m * 3 + 2]), M++;
    }
    this.drawn = M, M > 0 && (this.packedMatrix.clearUpdateRanges(), this.packedMatrix.addUpdateRange(0, M * 16), this.packedMatrix.needsUpdate = !0, this.packedColor && (this.packedColor.clearUpdateRanges(), this.packedColor.addUpdateRange(0, M * 3), this.packedColor.needsUpdate = !0));
  }
  /** Draw the packed instances (call after pack(), right before rendering). */
  begin() {
    this.swapped || (this.swapped = !0, this.logicalColor = this.instanceColor, this.instanceMatrix = this.packedMatrix, this.logicalColor && (this.instanceColor = this.packedColor), this.count = this.drawn, this.hiddenForDraw = this.drawn === 0 && this.visible, this.hiddenForDraw && (this.visible = !1));
  }
  /** Back to one slot per tile, so game code and tests read logical indices. */
  end() {
    this.swapped && (this.swapped = !1, this.instanceMatrix = this.logicalMatrix, this.instanceColor = this.logicalColor, this.count = this.capacity, this.hiddenForDraw && (this.visible = !0), this.hiddenForDraw = !1);
  }
  dispose() {
    this.end();
    const e = this.instanceColor;
    return this.instanceMatrix = this.packedMatrix, this.instanceColor = this.packedColor ?? e, super.dispose(), this.instanceMatrix = this.logicalMatrix, this.instanceColor = e, this;
  }
}
const Ii = new h.Matrix4();
function Pa(i) {
  i.instanceMatrix.needsUpdate = !0, i.boundingSphere = null, i.boundingBox = null;
}
function ka(i, t, e) {
  t.updateMatrixWorld(), Ii.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), i.updateMatrixWorld(), Ta(i.matrixWorld) || Ii.multiply(i.matrixWorld);
  const s = [];
  for (const o of i.children)
    !(o instanceof ge) || !o.visible || Ta(o.matrix) && (o.pack(Ii, e), o.begin(), s.push(o));
  return s;
}
function Ia(i) {
  for (const t of i) t.end();
}
function Ta(i) {
  const t = i.elements;
  return t[0] === 1 && t[5] === 1 && t[10] === 1 && t[15] === 1 && t[1] === 0 && t[2] === 0 && t[3] === 0 && t[4] === 0 && t[6] === 0 && t[7] === 0 && t[8] === 0 && t[9] === 0 && t[11] === 0 && t[12] === 0 && t[13] === 0 && t[14] === 0;
}
const Ca = () => new h.MeshDepthMaterial({ depthPacking: h.RGBADepthPacking });
let _a = null, za = null;
function Xd(i) {
  i.traverse((t) => {
    t.isInstancedMesh && t0(t);
  });
}
function t0(i) {
  const t = i.customDepthMaterial;
  !i.castShadow || t && t !== _a && t !== za || (Array.isArray(i.material) ? i.material : [i.material]).some((s) => s.alphaTest > 0) || (i.customDepthMaterial = i.instanceColor ? za ?? (za = Ca()) : _a ?? (_a = Ca()));
}
function Yd(i) {
  i.traverseVisible((t) => {
    const e = t;
    e.isMesh && !Array.isArray(e.material) && Kd(e.material, e.geometry) && (e.material.forceSinglePass = !0);
  });
}
function Kd(i, t) {
  if (!i.transparent || i.forceSinglePass || i.side !== h.DoubleSide || i.depthWrite) return !1;
  const e = i;
  if (!e.isMeshBasicMaterial) return !1;
  const s = !e.map && !e.alphaMap && !e.vertexColors && !e.envMap, o = t.type === "PlaneGeometry" && t.attributes.position?.count === 4;
  return s || o || e.blending === h.AdditiveBlending;
}
class qd {
  constructor(t, e = 48) {
    b(this, "kept", /* @__PURE__ */ new Map());
    b(this, "keptMaterials", /* @__PURE__ */ new Set());
    this.renderer = t, this.limit = e;
  }
  /** Take `material` instead of disposing it; false means the caller should dispose it as usual. */
  retire(t) {
    const e = this.renderer.properties;
    if (this.keptMaterials.has(t)) return !0;
    if (!e.has?.(t)) return !1;
    const s = e.get(t);
    if (!s.programs) return !1;
    let o = null;
    for (const [a, n] of s.programs)
      if (n.usedTimes === 1) {
        o = a;
        break;
      }
    if (o === null) return !1;
    for (Qd(t, s.uniforms), this.kept.set(o, t), this.keptMaterials.add(t); this.kept.size > this.limit; ) {
      const a = this.kept.keys().next().value, n = this.kept.get(a);
      this.kept.delete(a), n && (this.keptMaterials.delete(n), n.dispose());
    }
    return !0;
  }
  get size() {
    return this.kept.size;
  }
  /**
   * Release all retained materials immediately (for example, when shadow maps or point-light count
   * change with a graphics preset so retained programs from the previous preset cannot be reused).
   */
  clear() {
    for (const t of this.keptMaterials) t.dispose();
    this.kept.clear(), this.keptMaterials.clear();
  }
  dispose() {
    this.clear();
  }
}
const Zd = [
  "map",
  "alphaMap",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "bumpMap",
  "lightMap",
  "specularMap",
  "displacementMap",
  "envMap",
  "matcap",
  "gradientMap"
];
function Qd(i, t) {
  const e = i;
  for (const s of Object.keys(e)) {
    const o = e[s];
    o && typeof o == "object" && o.isTexture && (e[s] = null);
  }
  if (!(!t || i.isShaderMaterial))
    for (const s of Zd) {
      const o = t[s];
      o && o.value?.isTexture && (o.value = null);
    }
}
const Fi = /* @__PURE__ */ new Set();
function Jd(i) {
  for (const t of Fi) if (t.retire(i)) return !0;
  return !1;
}
const Xt = class Xt {
  constructor(t = 0) {
    b(this, "frameStats", { drawn: 0, skipped: 0, idle: !1 });
    b(this, "modalPaused", !1);
    b(this, "wakePending", !1);
    b(this, "lastActivityAt", 0);
    b(this, "lastCamSig", "");
    b(this, "lastDrawTime", 0);
    b(this, "perf", {
      start: 0,
      frames: 0,
      fps: 0,
      browserFrames: 0,
      browserFps: 0,
      cpuMs: 0,
      cpuAcc: 0,
      frameTimes: [],
      lastDraw: 0,
      avgMs: 0,
      p95Ms: 0
    });
    this.lastDrawTime = t;
  }
  isModalPaused() {
    return this.modalPaused;
  }
  /**
   * Pause or resume rendering behind full-screen modals (Backpack, Shop, Settings, Journal).
   * Resets the perf window cleanly on pause/resume so auto-quality and FPS telemetry are not skewed,
   * and arms an immediate wake draw on resume so there is never a stale frame.
   */
  setModalPaused(t, e = typeof performance < "u" ? performance.now() : 0) {
    const s = !!t;
    return this.modalPaused === s ? !1 : (this.modalPaused = s, this.resetPerfWindow(), s ? (this.frameStats.idle = !0, !1) : (this.wakePending = !0, this.lastActivityAt = e, this.lastDrawTime = e, !0));
  }
  /** Mark the scene as active: full frame rate for ACTIVE_HOLD_MS. */
  poke(t = typeof performance < "u" ? performance.now() : 0) {
    this.lastActivityAt = t;
  }
  isRecentActivity(t) {
    return t - this.lastActivityAt < Xt.ACTIVE_HOLD_MS;
  }
  /** Returns true if camera parameters changed since the previous check (and refreshes activity). */
  checkCameraSignature(t, e) {
    return t !== this.lastCamSig ? (this.lastCamSig = t, this.lastActivityAt = e, !0) : !1;
  }
  /** Target idle FPS given time since last activity and reduced-motion preference. */
  targetIdleFps(t, e) {
    return t - this.lastActivityAt >= Xt.DEEP_IDLE_AFTER_MS ? e ? Xt.REDUCED_MOTION_DEEP_IDLE_FPS : Xt.DEEP_IDLE_FPS : Xt.IDLE_FPS;
  }
  resetPerfWindow() {
    this.perf.start = 0, this.perf.lastDraw = 0;
  }
  /** Track browser requestAnimationFrame cadence; resets window cleanly while suspended. */
  beginBrowserFrame(t, e) {
    const s = this.perf;
    if (e || this.modalPaused) {
      s.start = 0, s.lastDraw = 0;
      return;
    }
    s.start || (s.start = t, s.frames = 0, s.browserFrames = 0, s.cpuAcc = 0, s.frameTimes = []), s.browserFrames++;
  }
  /**
   * Decide whether this tick should perform a GPU render pass or skip it.
   * Updates frameStats.idle / drawn / skipped consistently.
   */
  shouldDraw(t, e) {
    if (e.hidden || e.contextLost)
      return { draw: !1, reason: "hidden" };
    if (this.modalPaused)
      return this.frameStats.idle = !0, this.frameStats.skipped++, { draw: !1, reason: "modal" };
    if (this.wakePending)
      return this.wakePending = !1, this.frameStats.idle = !1, this.frameStats.drawn++, { draw: !0, reason: "wake" };
    if (this.frameStats.idle = !e.busy, !e.busy) {
      const s = this.targetIdleFps(t, e.reduceMotion);
      if (t - this.lastDrawTime < 1e3 / s - 2)
        return this.frameStats.skipped++, { draw: !1, reason: "throttled" };
    }
    return this.frameStats.drawn++, { draw: !0, reason: "draw" };
  }
  /** Advance draw timestamp and return both wall frame interval and clamped simulation dt. */
  consumeFrameDelta(t) {
    const e = Math.max(0, (t - this.lastDrawTime) / 1e3), s = Math.min(0.05, e);
    return this.lastDrawTime = t, { frameSec: e, rawDt: s };
  }
  syncDrawTime(t) {
    this.lastDrawTime = t;
  }
  /** Record a completed frame's CPU time and roll the 1-second perf window when elapsed. */
  recordDrawnFrame(t, e) {
    const s = this.perf;
    if (s.start || (s.start = t, s.frames = 0, s.browserFrames = 0, s.cpuAcc = 0, s.frameTimes = []), s.frames++, s.lastDraw > 0 && t > s.lastDraw && s.frameTimes.push(t - s.lastDraw), s.lastDraw = t, s.cpuAcc += e, t - s.start >= 1e3) {
      s.fps = Math.round(s.frames * 1e3 / Math.max(1, t - s.start)), s.cpuMs = +(s.cpuAcc / Math.max(1, s.frames)).toFixed(1), s.browserFps = Math.round(s.browserFrames * 1e3 / Math.max(1, t - s.start));
      const o = s.frameTimes.sort((a, n) => a - n);
      s.avgMs = o.length ? +(o.reduce((a, n) => a + n, 0) / o.length).toFixed(1) : 0, s.p95Ms = o.length ? +o[Math.ceil(o.length * 0.95) - 1].toFixed(1) : 0, s.frameTimes = [], s.browserFrames = 0, s.start = t, s.frames = 0, s.cpuAcc = 0;
    }
  }
  getPerfSnapshot() {
    const t = this.perf;
    return {
      fps: t.fps,
      cpuMs: t.cpuMs,
      browserFps: t.browserFps,
      avgMs: t.avgMs,
      p95Ms: t.p95Ms
    };
  }
};
/** Hold full frame rate briefly after any input, camera movement, or engine event. */
b(Xt, "ACTIVE_HOLD_MS", 1200), /** Initial idle frame rate while ambient transitions settle. */
b(Xt, "IDLE_FPS", 30), /** Calm-dungeon deep-idle frame rate once nothing has moved for DEEP_IDLE_AFTER_MS. */
b(Xt, "DEEP_IDLE_FPS", 15), /** Further lowered deep-idle cadence when the user enabled reduced motion. */
b(Xt, "REDUCED_MOTION_DEEP_IDLE_FPS", 10), /** Milliseconds of calm after last activity before stepping down from IDLE_FPS to DEEP_IDLE_FPS. */
b(Xt, "DEEP_IDLE_AFTER_MS", 4e3);
let Bi = Xt;
const t1 = [
  "map",
  "alphaMap",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "bumpMap"
];
function Li(i) {
  const t = i;
  for (const e of t1) {
    const s = t[e];
    s?.isTexture && s.userData?.ownedByMaterial && s.dispose();
  }
  Jd(i) || i.dispose();
}
function Aa(i) {
  return i && (i.userData.ownedByMaterial = !0), i;
}
function Tt(i) {
  i.traverse((t) => {
    const e = t;
    t.isInstancedMesh && t.dispose(), t.isSkinnedMesh && t.skeleton.dispose(), e.geometry && !t.isSprite && !e.geometry.userData?.shared && e.geometry.dispose();
    const s = e.material;
    s && !Array.isArray(s) && s.userData?.fireClone ? s.dispose() : Array.isArray(s) ? s.forEach((a) => !a.userData?.shared && Li(a)) : s && !s.userData?.shared && Li(s);
    const o = t;
    o.isLight && o.dispose();
  });
}
function e1(i, t, e) {
  const s = new h.BoxGeometry(i, t, e), o = s.getIndex(), a = s.groups, n = [], r = [];
  for (const l of a) {
    const c = l.materialIndex === 2 ? r : l.materialIndex === 3 ? null : n;
    if (c)
      for (let d = l.start; d < l.start + l.count; d++) c.push(o.getX(d));
  }
  return s.setIndex([...n, ...r]), s.clearGroups(), s.addGroup(0, n.length, 0), s.addGroup(n.length, r.length, 1), s;
}
function s1(i, t) {
  const e = { value: 1 };
  return i.onBeforeCompile = (s) => {
    s.uniforms.uSeamMap = { value: t }, s.uniforms.uSeamPulse = e, s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
varying vec2 vSeamCell;`).replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
#ifdef USE_INSTANCING
  vSeamCell = floor(instanceMatrix[3].xz + 0.5);
#else
  vSeamCell = vec2(0.0);
#endif`
    ), s.fragmentShader = s.fragmentShader.replace(
      "#include <common>",
      `#include <common>
varying vec2 vSeamCell;
uniform sampler2D uSeamMap;
uniform float uSeamPulse;`
    ).replace(
      "#include <aomap_fragment>",
      `#include <aomap_fragment>
#ifdef USE_MAP
{
  float sh = fract(sin(dot(vSeamCell, vec2(12.9898, 78.233))) * 43758.5453);
  if (sh < 0.34) {
    vec2 suv = vMapUv;
    suv.x = (sh < 0.17 ? suv.x : 1.0 - suv.x) + floor(sh * 97.0) * 0.23;
    vec3 seam = texture2D(uSeamMap, suv).rgb;
    float lit = dot(reflectedLight.directDiffuse, vec3(0.299, 0.587, 0.114));
    // the seam is set into the stone: take the warm-lit stone out under it so the crystal keeps its colour
    float cut = clamp(seam.b * 1.8, 0.0, 0.9);
    reflectedLight.directDiffuse *= 1.0 - cut;
    reflectedLight.indirectDiffuse *= 1.0 - cut;
    reflectedLight.directSpecular *= 1.0 - cut * 0.6;
    totalEmissiveRadiance += seam * clamp(lit * 6.0, 0.0, 1.0) * uSeamPulse;
  }
}
#endif`
    );
  }, i.customProgramCacheKey = () => "crystal-seams", i.needsUpdate = !0, e;
}
function i1() {
  return { uLavaTime: { value: 0 }, uLavaDetail: { value: 2 }, uLavaMask: { value: null }, uLavaSize: { value: new h.Vector2(1, 1) } };
}
function o1(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = h.LinearFilter, s.minFilter = h.LinearFilter, s.generateMipmaps = !1, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { data: e, texture: s };
}
function a1(i, t, e) {
  let s = !1;
  for (let o = 0; o < t; o++) {
    const a = e(o) ? 255 : 0, n = o * 4;
    i.data[n] !== a && (i.data[n] = i.data[n + 1] = i.data[n + 2] = a, i.data[n + 3] = 255, s = !0);
  }
  return s && (i.texture.needsUpdate = !0), s;
}
const n1 = (
  /* glsl */
  `
  float lvHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec2 lvHash2(vec2 p) { float n = lvHash(p); return vec2(n, lvHash(p + n + 17.0)); }
  float lvNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(lvHash(i), lvHash(i + vec2(1.0, 0.0)), u.x), mix(lvHash(i + vec2(0.0, 1.0)), lvHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float lvFbm(vec2 p, float octaves) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= octaves) break;
      v += a * lvNoise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v / (1.0 - pow(0.5, octaves));
  }
  // x: distance to the nearest plate edge (F2 - F1), y: per-plate random
  vec2 lvVoronoi(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float f1 = 8.0, f2 = 8.0; vec2 id = vec2(0.0);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 r = g + lvHash2(i + g) * 0.85 + 0.075 - f;
      float d = dot(r, r);
      if (d < f1) { f2 = f1; f1 = d; id = i + g; } else if (d < f2) { f2 = d; }
    }
    return vec2(sqrt(max(f2, 0.0)) - sqrt(max(f1, 0.0)), lvHash(id));
  }
  vec3 lvRamp(float x) {
    vec3 c = mix(vec3(0.0), vec3(0.24, 0.035, 0.01), smoothstep(0.03, 0.24, x));
    c = mix(c, vec3(0.85, 0.2, 0.025), smoothstep(0.24, 0.52, x));
    c = mix(c, vec3(1.0, 0.45, 0.07), smoothstep(0.52, 0.78, x));
    return mix(c, vec3(1.0, 0.8, 0.42), smoothstep(0.8, 1.0, x));
  }
`
);
function r1(i) {
  const t = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.86, metalness: 0, emissive: 16777215 });
  return t.onBeforeCompile = (e) => {
    Object.assign(e.uniforms, i), e.vertexShader = e.vertexShader.replace("#include <common>", `#include <common>
varying vec3 vLavaWorld;`).replace("#include <project_vertex>", `#include <project_vertex>
        {
          vec4 lw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            lw = instanceMatrix * lw;
          #endif
          vLavaWorld = (modelMatrix * lw).xyz;
        }`), e.fragmentShader = e.fragmentShader.replace("#include <common>", `#include <common>
        uniform float uLavaTime;
        uniform float uLavaDetail;
        uniform sampler2D uLavaMask;
        uniform vec2 uLavaSize;
        varying vec3 vLavaWorld;
        ${n1}
        float lvTemp; float lvVis;`).replace("#include <color_fragment>", `
        vec2 lp = vLavaWorld.xz;
        float lt = uLavaTime;
        float oct = uLavaDetail >= 1.0 ? 4.0 : 2.0;
        #if defined( USE_COLOR )
          lvVis = vColor.r;
        #else
          lvVis = 1.0;
        #endif
        if (uLavaDetail >= 2.0) lp += vec2(sin(lp.y * 7.0 + lt * 2.1), cos(lp.x * 6.0 + lt * 1.7)) * 0.01;
        float bank = texture2D(uLavaMask, (lp + 0.5) / uLavaSize).r;
        vec2 flow = vec2(lt * 0.035, lt * 0.022);
        vec2 warp = vec2(lvFbm(lp * 0.42 + flow, oct), lvFbm(lp * 0.42 - flow.yx + 5.2, oct));
        vec2 q = lp * 0.9 + (warp - 0.5) * 1.7;
        float heat = lvFbm(q * 0.75 + vec2(0.0, -lt * 0.018), oct);
        vec2 vor = lvVoronoi(q * 2.3 + warp * 0.8);
        float seam = 1.0 - smoothstep(0.02, 0.09 + heat * 0.08, vor.x);
        float inner = smoothstep(0.55, 0.95, bank + (lvNoise(lp * 3.1) - 0.5) * 0.2);
        float crust = smoothstep(0.52, 0.74, (1.0 - heat) * 0.9 + vor.y * 0.16 + (1.0 - inner) * 0.42);
        // crust plates keep a dull red heat underneath; open melt runs orange to amber, white-hot only at the peaks
        float temp = mix(0.3 + heat * 0.58, max(0.1 + heat * 0.06, seam * (0.42 + heat * 0.42)), crust);
        if (uLavaDetail >= 2.0) {
          vec2 bc = floor(lp * 1.3);
          float br = lvHash(bc + 3.1);
          if (br > 0.7) {
            float ph = fract(lt * (0.16 + br * 0.18) + br * 7.0);
            vec2 bf = fract(lp * 1.3) - 0.5 - (lvHash2(bc) - 0.5) * 0.45;
            float d = length(bf), rad = ph * 0.2;
            float dome = smoothstep(rad + 0.02, 0.0, d) * ph * 0.35;
            float ring = smoothstep(0.035, 0.0, abs(d - rad)) * (1.0 - ph) * step(ph, 0.9) * 0.5;
            temp += (dome + ring) * inner * (1.0 - crust * 0.8);
          }
        }
        // an irregular basalt lip creeps 0.05-0.3 of a tile out over the melt, so banks never follow the tile grid
        float lip = 1.0 - smoothstep(0.52, 0.7, bank + (lvNoise(lp * 4.3 + 3.0) - 0.5) * 0.22 + (lvFbm(lp * 1.7, 2.0) - 0.5) * 0.2);
        temp = clamp(temp * (1.0 - lip), 0.0, 1.0);
        lvTemp = temp;
        // cooled crust is near-black basalt with a little ash; the bank lip is paler scorched rock
        vec3 crustCol = vec3(0.07, 0.06, 0.056) * (0.7 + vor.y * 0.5) * (0.85 + lvNoise(q * 9.0) * 0.3);
        vec3 lipCol = vec3(0.11, 0.098, 0.09) * (0.8 + lvNoise(lp * 5.0) * 0.4);
        float solid = max(crust * (1.0 - seam), lip);
        diffuseColor.rgb = mix(crustCol * 0.25, mix(crustCol, lipCol, lip), solid) * lvVis;
      `).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance = lvRamp(lvTemp) * (0.4 + 0.65 * lvTemp) * lvVis * lvVis;`);
  }, t.customProgramCacheKey = () => "volcanic-lava-v3", t;
}
function Ra(i, t, e = 2.6) {
  const { width: s, height: o } = i, a = new Float32Array(s * o), n = Math.ceil(e);
  for (let r = 0; r < o; r++) for (let l = 0; l < s; l++) {
    const c = r * s + l;
    if (t(c))
      for (let d = -n; d <= n; d++) for (let u = -n; u <= n; u++) {
        const p = l + u, g = r + d;
        if (p < 0 || g < 0 || p >= s || g >= o || !u && !d) continue;
        const M = Math.pow(Math.max(0, 1 - Math.hypot(u, d) / (e + 0.4)), 1.6), m = g * s + p;
        a[m] = 1 - (1 - a[m]) * (1 - M * 0.7);
      }
  }
  for (let r = 0; r < a.length; r++) t(r) && (a[r] = 0);
  return a;
}
const e0 = /* @__PURE__ */ new Set([F.Floor, F.Embers, F.Grass, F.TrapHidden, F.TrapRevealed, F.TrapTriggered, F.PressurePlate]);
function ne(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function l1(i, t = 4) {
  const { width: e, height: s, tiles: o } = i, a = new Uint8Array(e * s).fill(255);
  let n = [];
  for (let r = 0; r < o.length; r++) o[r].type === F.Lava && (a[r] = 0, n.push(r));
  for (let r = 1; r <= t && n.length; r++) {
    const l = [];
    for (const c of n) {
      const d = c % e, u = c / e | 0;
      for (let p = -1; p <= 1; p++) for (let g = -1; g <= 1; g++) {
        const M = d + g, m = u + p;
        if (M < 0 || m < 0 || M >= e || m >= s) continue;
        const x = m * e + M;
        a[x] !== 255 || !e0.has(o[x].type) || (a[x] = r, l.push(x));
      }
    }
    n = l;
  }
  return a;
}
function h1(i, t) {
  const { width: e, height: s, tiles: o } = i, a = l1(i, 4), n = [], r = /* @__PURE__ */ new Set(), l = [0, 0.26, 0.12, 0.05, 0.02];
  for (let c = 0; c < s; c++) for (let d = 0; d < e; d++) {
    const u = c * e + d;
    if (!e0.has(o[u].type)) continue;
    const p = a[u], g = p <= 4 ? l[p] : 8e-3;
    if (ne(d, c, t, 1) >= g || r.has(u - 1) || r.has(u - e) || r.has(u - e - 1) || r.has(u - e + 1)) continue;
    r.add(u);
    let M = 0, m = 0;
    if (p <= 4)
      for (let L = -3; L <= 3; L++) for (let W = -3; W <= 3; W++) {
        const w = d + W, _ = c + L;
        if (w < 0 || _ < 0 || w >= e || _ >= s || o[_ * e + w].type !== F.Lava) continue;
        const I = 1 / (W * W + L * L);
        M -= W * I, m -= L * I;
      }
    const x = (ne(d, c, t, 2) - 0.5) * 0.9, v = (M || m ? Math.atan2(m, M) : ne(d, c, t, 3) * Math.PI * 2) + x, y = p <= 4 ? 1 - (p - 1) / 4 : 0, T = p <= 2 ? 0.3 : 0;
    n.push({
      idx: u,
      x: d - Math.cos(v) * T + (ne(d, c, t, 4) - 0.5) * 0.2,
      z: c - Math.sin(v) * T + (ne(d, c, t, 5) - 0.5) * 0.2,
      angle: v,
      len: 0.85 + y * 0.45 + ne(d, c, t, 6) * 0.35,
      width: 0.45 + y * 0.25 + ne(d, c, t, 7) * 0.2,
      heat: p <= 4 ? Math.max(0.1, y * y * (0.55 + ne(d, c, t, 8) * 0.45)) : 0.05 + ne(d, c, t, 8) * 0.08,
      variant: Math.floor(ne(d, c, t, 9) * 4)
    });
  }
  return n;
}
let $e;
function c1() {
  if ($e !== void 0) return $e;
  if ($e = null, typeof document > "u") return null;
  try {
    const e = () => {
      const u = document.createElement("canvas");
      return u.width = u.height = 256, u;
    }, s = e(), o = e(), a = s.getContext("2d"), n = o.getContext("2d");
    if (!a || !n || typeof a.fillRect != "function") return null;
    a.clearRect(0, 0, 256, 256), n.fillStyle = "#000", n.fillRect(0, 0, 256, 256);
    let r = 9173;
    const l = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let u = 0; u < 4; u++) {
      const p = u % 2 * 128, g = Math.floor(u / 2) * 128, M = [], m = (v, y, T, L, W, w) => {
        let _ = 0;
        for (let I = 0; I < L; I++) {
          _ = _ * 0.72 + (l() - 0.5) * 0.42, T = (T + _) * 0.9;
          const A = 3 + l() * 2.5, D = v + Math.cos(T) * A, X = y + Math.sin(T) * A;
          if (D < 3 || X < 3 || D > 125 || X > 125) break;
          const O = 1 - I / L;
          if (M.push({ x0: v, y0: y, x1: D, y1: X, w: W * (0.12 + 0.88 * O * O) * (0.75 + l() * 0.5) }), v = D, y = X, w < 2 && l() < (w ? 0.12 : 0.26)) {
            const j = l() < 0.5 ? -1 : 1;
            m(v, y, T + j * (0.6 + l() * 0.6), Math.floor((L - I) * (0.35 + l() * 0.3)), W * 0.5, w + 1);
          }
        }
      };
      m(5, 128 / 2 + (l() - 0.5) * 20, (l() - 0.5) * 0.3, 34, 6 + l() * 2.5, 0);
      const x = (v, y, T, L, W = 0) => {
        v.strokeStyle = y, v.lineCap = "round", v.lineJoin = "round";
        for (const w of M)
          w.w < W || (v.lineWidth = Math.max(0.6, w.w * T + L), v.beginPath(), v.moveTo(p + w.x0, g + w.y0), v.lineTo(p + w.x1, g + w.y1), v.stroke());
      };
      a.save(), a.beginPath(), a.rect(p, g, 128, 128), a.clip(), a.filter = "blur(2px)", x(a, "rgba(14,9,7,0.26)", 1.5, 3), a.filter = "none", x(a, "rgba(8,5,4,0.95)", 1.15, 1.2), x(a, "rgba(46,14,6,1)", 0.55, 0, 2.2), a.restore(), n.save(), n.beginPath(), n.rect(p, g, 128, 128), n.clip(), n.filter = "blur(1.5px)", x(n, "rgb(120,36,6)", 0.6, 0, 2.6), n.filter = "blur(0.6px)", x(n, "rgb(230,110,24)", 0.28, 0, 3.6), n.filter = "none", x(n, "rgb(255,200,120)", 0.1, 0, 6.2), n.restore();
    }
    const c = new h.CanvasTexture(s);
    c.colorSpace = h.SRGBColorSpace;
    const d = new h.CanvasTexture(o);
    d.colorSpace = h.SRGBColorSpace;
    for (const u of [c, d])
      u.magFilter = h.LinearFilter, u.minFilter = h.LinearMipmapLinearFilter, u.anisotropy = 4;
    $e = { map: c, glow: d };
  } catch {
    $e = null;
  }
  return $e;
}
function d1(i, t, e) {
  const s = c1();
  if (!s) return null;
  const o = h1(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let p = 0; p < n.count; p++) n.setXY(p, n.getX(p) * 0.5, 0.5 + n.getY(p) * 0.5);
  const r = new h.MeshStandardMaterial({
    map: s.map,
    emissiveMap: s.glow,
    emissive: 16777215,
    emissiveIntensity: 1,
    transparent: !0,
    depthWrite: !1,
    roughness: 0.95,
    metalness: 0,
    polygonOffset: !0,
    polygonOffsetFactor: -3
  });
  r.onBeforeCompile = (p) => {
    p.uniforms.uFissurePulse = e, p.vertexShader = p.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
        #if defined( USE_INSTANCING_COLOR ) && defined( USE_MAP )
          {
            // instance colour blue picks the atlas cell (0, 1/3, 2/3, 1)
            float cell = floor(instanceColor.b * 3.0 + 0.5);
            vec2 cellOff = vec2(mod(cell, 2.0) * 0.5, cell < 2.0 ? 0.0 : -0.5);
            vMapUv += cellOff;
            #ifdef USE_EMISSIVEMAP
              vEmissiveMapUv += cellOff;
            #endif
          }
        #endif`), p.fragmentShader = p.fragmentShader.replace("#include <common>", `#include <common>
uniform float uFissurePulse;`).replace("#include <color_fragment>", `
        #if defined( USE_COLOR )
          diffuseColor.rgb *= vec3(vColor.r);
        #endif`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        #if defined( USE_COLOR )
          // heat from instance green; a remembered fissure (red halved) keeps only a dull ember
          totalEmissiveRadiance *= vColor.g * mix(0.12, 1.0, clamp(vColor.r * 2.0 - 1.0, 0.0, 1.0)) * uFissurePulse * 0.8;
        #endif`);
  }, r.customProgramCacheKey = () => "volcanic-fissure-v3";
  const l = new h.InstancedMesh(a, r, o.length);
  l.name = "volcanic:fissures", l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const c = new h.Object3D(), d = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((p, g) => {
    c.position.set(p.x, 4e-3, p.z), c.rotation.set(0, -p.angle, 0), c.scale.set(p.len, 1, p.width), c.updateMatrix();
    const M = new h.Color(1, p.heat, p.variant / 3);
    return l.setMatrixAt(g, d), l.setColorAt(g, M), { idx: p.idx, m: c.matrix.clone(), col: M };
  });
  return { inst: l, items: u };
}
const u1 = 2.8, p1 = 34, Ei = (i) => Math.max(u1, Math.min(p1, i));
function f1(i) {
  if (!i || typeof i != "object") return null;
  const t = i, e = (l) => typeof l == "number" && Number.isFinite(l) ? l : null, s = e(t.yaw), o = e(t.zoom);
  if (s === null || o === null) return null;
  const a = e(t.panX) ?? 0, n = e(t.panZ) ?? 0, r = (l) => Math.max(-60, Math.min(60, l));
  return { yaw: Math.atan2(Math.sin(s), Math.cos(s)), zoom: Ei(o), panX: r(a), panZ: r(n), follow: t.follow !== !1 };
}
const Ti = 44;
function m1(i) {
  switch (i) {
    case "melee":
    case "ranged":
    case "charge":
    case "pull":
    case "recover":
    case "stunned":
    case "flee":
      return i;
    case "windup":
      return "charge";
    // a foe's signature move winding up reads like any other charge
    default:
      return null;
  }
}
const ht = class ht {
  constructor(t, e, s) {
    b(this, "container");
    b(this, "engine");
    b(this, "callbacks");
    b(this, "renderer");
    b(this, "composer");
    b(this, "composerTarget");
    b(this, "bloomPass");
    b(this, "outputPass");
    b(this, "doorSwingAnims", /* @__PURE__ */ new Map());
    /** Chest lids swinging open, by tile "x,y"; the glints spill out once the lid has cracked (glinted). */
    b(this, "chestOpenAnims", /* @__PURE__ */ new Map());
    b(this, "fpsSampleFrames", 0);
    b(this, "fpsSampleTime", 0);
    b(this, "fpsAutoChecked", !1);
    /** Auto graphics (phase 6 §3): null when the player picked a preset themselves. */
    b(this, "autoGov", null);
    b(this, "autoHold", !1);
    b(this, "lastFrameBusy", !1);
    b(this, "isSoftwareRenderer", !1);
    b(this, "contextLossCount", 0);
    b(this, "scene");
    b(this, "camera");
    b(this, "textures");
    // Groups
    b(this, "worldGroup", new h.Group());
    b(this, "works", new th());
    /** The next region's stone showing through near the stairs to it. */
    b(this, "stain", null);
    /** Gates on their way down: tile key, seconds since. */
    b(this, "gateFalls", /* @__PURE__ */ new Map());
    b(this, "propsGroup", new h.Group());
    b(this, "actorsGroup", new h.Group());
    b(this, "fxGroup", new h.Group());
    b(this, "overlayGroup", new h.Group());
    b(this, "coopGroup", new h.Group());
    /** Phase 6 Relic Rush: relics on the ground and extraction gates (rebuilt with the overlay, spun in the loop). */
    b(this, "matchGroup", new h.Group());
    b(this, "matchSpin", []);
    /** The Last Flame: a shroud over the dark tiles and a pulsing red film over the soon-dark ones. */
    b(this, "flameGroup", new h.Group());
    b(this, "flameKey", "");
    b(this, "flameWarn", null);
    b(this, "allyVisuals", /* @__PURE__ */ new Map());
    // Instanced geometry for walls, floors, water & lava
    b(this, "wallInst", null);
    b(this, "wallPillarInst", null);
    /** A cap stone on each pillar, wider than the shaft, so pillar tops read as finished. */
    b(this, "wallPillarCapInst", null);
    b(this, "wallPillarCoords", []);
    b(this, "wallNicheInst", null);
    b(this, "wallNicheCoords", []);
    b(this, "floorInsts", []);
    b(this, "floorBuckets", []);
    b(this, "waterInst", null);
    /** Rings on the water, and everything the water, its banks and the wet stone beside it share (waterMaterial.ts). */
    b(this, "waterRings", new $l());
    b(this, "waterUniforms", Xl(this.waterRings.uniforms));
    /** Distance to the banks this viewer knows of, and the preset of each pool. */
    b(this, "waterField", null);
    b(this, "waterPresets", new Uint8Array(0));
    /** Props that may turn out to stand in a pool: they get a water tile (after waterCoords in the mesh) instead of a slab. */
    b(this, "wadingPropCoords", []);
    b(this, "inPool", new Uint8Array(0));
    /** Rough stone kerbs along every known edge of a pool. */
    b(this, "bankInst", null);
    b(this, "bankCoords", []);
    b(this, "metalReflections", new Th());
    /** Projected-size model LOD: threshold in device pixels (0 = full detail), refreshed four times a second. */
    b(this, "lodPixels", 0);
    b(this, "lodTimer", 0);
    b(this, "lodCulled", 0);
    b(this, "lodPoint", new h.Vector3());
    b(this, "lodBuffer", new h.Vector2());
    b(this, "memoryEstimate", null);
    b(this, "gpuTimer", null);
    b(this, "lightOcclusion");
    /** Phase 7: floor/water light (fog of war, torch pools, light leak) as a smooth per-tile lightmap, not stepped instance colours. */
    b(this, "tileLight", null);
    /** Sight + memory as one smooth per-tile field every lit material reads (visionField.ts); null = old instance-colour fog. */
    b(this, "vision", null);
    b(this, "visionInstant", !0);
    b(this, "wallOcclusion", null);
    b(this, "wallOcclusionUniforms", { uWallOcclusion: { value: null }, uWallOcclusionStrength: { value: 0.42 } });
    b(this, "tileLightUniforms", { uTileLight: { value: null }, uTileSize: { value: new h.Vector2(1, 1) } });
    b(this, "albedo", new h.Color());
    b(this, "lavaInst", null);
    /** Volcanic floors: shared magma shader uniforms, the known-lava bank mask and warm light it throws (render/volcanic.ts). */
    b(this, "lavaUniforms", i1());
    b(this, "lavaMask", null);
    b(this, "lavaBake", new Float32Array(0));
    b(this, "lavaTint", new h.Color(16747068));
    /** Known feature-glow tiles the current bake was made from (-1 = not baked yet). */
    b(this, "featureGlowKnown", -1);
    /** Branching fissures around the lava banks; their molten cores breathe with `fissurePulse`. */
    b(this, "fissures", null);
    b(this, "fissurePulse", { value: 1 });
    b(this, "lavaEmberTimer", 0);
    /** Shore strips (#2584 item 9): foam on water, a charred rim on lava, along every edge that meets dry ground. */
    b(this, "shoreInst", null);
    b(this, "shoreCoords", []);
    b(this, "waterDepthSeen", new Float32Array(0));
    b(this, "waterTileMemory", new Uint8Array(0));
    b(this, "visualTopology", new Uint8Array(0));
    /** Last observed terrain, encoded as type + 1; zero means unknown to this viewer. */
    b(this, "visualTileTypes", new Uint8Array(0));
    b(this, "builtTerrainMask", new Uint8Array(0));
    b(this, "visualViewerId", "");
    b(this, "terrainMemory", /* @__PURE__ */ new Map());
    b(this, "soloTerrainMemory", !0);
    b(this, "visualFloor", null);
    b(this, "shoreTex", null);
    b(this, "hiddenMatrix", new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0));
    /** h: weathered wall height; tint: per-block stone tone (damp walls darker); crumb: a broken-down wall top. */
    /** cw/cd/cox/coz: capstone size and offset, overhanging only the sides that face open floor (phase 7: no z-fighting). */
    b(this, "wallCoords", []);
    /** Capstone coping along every wall top (a beveled ledge with a shadow line), displaced on crumbled walls. */
    b(this, "wallCapInst", null);
    b(this, "wallScales", new Float32Array(0));
    b(this, "wallCutawayKey", "");
    b(this, "wallCutawaySettled", !1);
    b(this, "desiredTargetTmp", new h.Vector3());
    b(this, "perspTargetTmp", new h.Vector3());
    b(this, "perspDirTmp", new h.Vector3());
    b(this, "litSpanTmp", new h.Vector3());
    b(this, "composeSolidSet", /* @__PURE__ */ new Set([F.Wall, F.DoorSecret, F.Chasm]));
    b(this, "composeDoorSet", /* @__PURE__ */ new Set([F.DoorOpen]));
    b(this, "floorCoords", []);
    b(this, "waterCoords", []);
    b(this, "lavaCoords", []);
    /** Localized floor-hugging mist patches over damp water, room corners, and distant corridors. */
    b(this, "mistInst", null);
    b(this, "mistTex", null);
    b(this, "mistPatches", []);
    /** Global allowance keeps many burning tiles from emitting unbounded ambient smoke. */
    b(this, "fireSmokeAllowance", 0);
    b(this, "fireEmberAllowance", 0);
    /** Fires mid-transition (catching, dying down) this frame: the loop stays at full rate so the fades are smooth. */
    b(this, "fireTransitions", 0);
    /** Burning or dying fire tiles this frame, for their halos (x, z, glow 0..1, size). */
    b(this, "fireHalos", []);
    /** Tiles a seen fire burnt out on this floor: a faint scorch mark stays (cosmetic; never a hazard). */
    b(this, "scorchTiles", /* @__PURE__ */ new Set());
    b(this, "fireHaloCol", new h.Color(16742954).multiplyScalar(0.5));
    /** Region floor/wall storytelling instanced props gated by tile exploration so nothing floats in unexplored darkness. */
    /** placed: per instance, 0 = not written yet, 1 = hidden, 2 = shown; tint: the brightness its colour was written at. */
    b(this, "decorInsts", []);
    /** 1 where a wall is cut away in front of the hero this turn: props hung on it hide with it. */
    b(this, "wallCutNow", new Uint8Array(0));
    /** Room purposes on this floor (room id → theme) and what they give off: candle/brazier halos, drips, dust, motes. */
    b(this, "roomThemes", /* @__PURE__ */ new Map());
    /** Statue tiles a landmark draws itself (their stock statue mesh is skipped). */
    b(this, "landmarkBody", /* @__PURE__ */ new Set());
    b(this, "themeGlows", []);
    b(this, "themeEmitters", []);
    /** Pooled expanding rings for drips landing and water stirring (cosmetic only). */
    b(this, "ripples", []);
    b(this, "rippleTimer", 0);
    /** Where the ambience is coming from, refreshed a few times a second for the soundscape. */
    b(this, "ambientTimer", 0);
    b(this, "pendingDrips", []);
    b(this, "tmpV3", new h.Vector3());
    // Dynamic lights
    b(this, "hemiLight");
    b(this, "dirLight");
    b(this, "rimLight");
    b(this, "heroLight");
    /** Eased 0..1 share of the hero's torchlight for the current stance (phase 2). */
    b(this, "torchGlow", 1);
    /** Torch burn-out state (torchLighting.ts torchFrame): sputter timeline, ember/smoke timers, who it belongs to. */
    b(this, "torchState", { glow: 1, outTimer: 0, wasOut: !1, emberAcc: 0, smokeAcc: 0, heroId: "" });
    /** Region ambient as built; the cool dark fill is mixed in from these each frame. */
    b(this, "hemiBase", { sky: new h.Color(9280166), ground: new h.Color(3485223), intensity: 0.92 });
    /** Torchlight reflected off the flagstones: a low, soft warm fill that lifts wall bases and undersides near the hero. */
    b(this, "bounceLight");
    /** Every torch on the floor (flame + sconce/stick); `lit` is the set of tiles its light reaches without passing a wall. */
    b(this, "torchLights", []);
    b(this, "torchPool", []);
    b(this, "torchPoolTimer", 0);
    b(this, "torchWanted", /* @__PURE__ */ new Set());
    /** Baked warm torch light per tile (0..1), from a wall-stopping flood around each torch (#2584 item 3). */
    b(this, "torchBake", new Float32Array(0));
    // Additive glow halos that work on every preset (#2584 item 5): one Points draw call, radial falloff in the shader.
    b(this, "glowGeo", new h.BufferGeometry());
    b(this, "glowPoints");
    b(this, "glowMat");
    b(this, "glowStatic", []);
    b(this, "builtRegion", "sewers");
    // Actor visuals
    b(this, "heroVisual");
    b(this, "enemyVisuals", /* @__PURE__ */ new Map());
    b(this, "actorPositions", /* @__PURE__ */ new Map());
    // Overlay markers
    b(this, "hoverMarker");
    b(this, "hoverTarget");
    b(this, "hoverTile", null);
    /** Aiming a throw / wand / weapon art / kick: eligible foes get a sigil, a line shows where it will land. */
    b(this, "targeting", null);
    b(this, "aimRivals", []);
    b(this, "targetingGroup", new h.Group());
    b(this, "aimGroup", new h.Group());
    b(this, "aimKey", "");
    b(this, "pathMarkers", []);
    b(this, "previewPath", []);
    b(this, "telegraphGroup", new h.Group());
    b(this, "telegraphMeshes", []);
    // Camera state
    b(this, "frustumSize", 11.5);
    /** Close 3/4 view uses a true perspective camera (#2584 item 6); the orthographic one stays for the other modes. */
    b(this, "persp", new h.PerspectiveCamera(38, 1, 0.1, 300));
    /** Holds the last material of each compiled shader so floor rebuilds reuse programs instead of relinking them. */
    b(this, "programKeeper");
    b(this, "renderPass", null);
    b(this, "litSpanTick", 0);
    b(this, "camPitch", Math.atan2(21, 24));
    b(this, "camPitchTarget", Math.atan2(21, 24));
    b(this, "camModeZoom", 1);
    b(this, "camModeZoomTarget", 1);
    b(this, "photoMode", !1);
    b(this, "hudInsetTop", 0);
    b(this, "hudInsetBottom", 0);
    b(this, "camYaw", Math.PI / 4);
    b(this, "targetYaw", Math.PI / 4);
    b(this, "camTarget", new h.Vector3());
    b(this, "panOffset", new h.Vector3());
    b(this, "followHero", !0);
    /** level-up flare of the hero's light, 1 → 0 over 1.6 s */
    b(this, "levelGlow", 0);
    /** Camera composition lean (cameraComposition.ts): the goal for this turn and the eased value in use. */
    b(this, "composeGoal", new h.Vector3());
    b(this, "composeNow", new h.Vector3());
    b(this, "composeKey", "");
    /** World building: a newly seen landmark holds the camera's lean for a moment (world tiles, elapsed seconds). */
    b(this, "landmarkBeat", null);
    /** Uncapped seconds since the previous frame (camera catch-up on slow frames). */
    b(this, "lastFrameSec", 0);
    b(this, "shakeTime", 0);
    b(this, "shakeIntensity", 0);
    b(this, "trauma", 0);
    b(this, "hitStopTime", 0);
    b(this, "reduceMotion", !1);
    b(this, "combatShake", !0);
    b(this, "combatHitStop", !0);
    b(this, "combatParticles", !0);
    b(this, "combatFlashes", !0);
    b(this, "combatParticleIntensity", 1);
    // Input / Raycasting
    b(this, "raycaster", new h.Raycaster());
    b(this, "pointer", new h.Vector2());
    b(this, "groundPlane", new h.Plane(new h.Vector3(0, 1, 0), 0));
    b(this, "dragging", "none");
    b(this, "dragStart", { x: 0, y: 0 });
    b(this, "dragMoved", !1);
    b(this, "activeTouches", /* @__PURE__ */ new Map());
    b(this, "wasPinching", !1);
    /** Midpoint drift of the current two-finger gesture; it only pans (and stops following the hero) past a threshold. */
    b(this, "pinchDrift", { x: 0, y: 0 });
    b(this, "pinchPanning", !1);
    /** Twist of the current two-finger gesture (#2769); it only turns the view once past TWIST_START. */
    b(this, "pinchTwist", 0);
    b(this, "pinchTwisting", !1);
    b(this, "gfxQuality", "high");
    b(this, "graphicsOverrides", {});
    b(this, "effectiveGraphicsKey", "");
    b(this, "particleQuality", "high");
    b(this, "textureDetail", "detailed");
    b(this, "atmosphereEnabled", !0);
    b(this, "postEnabled", !0);
    // Animations & FX
    b(this, "projectiles", []);
    b(this, "projectilePool", new Fr());
    b(this, "lightPool");
    /** One pooled particle system for bursts, drips, trails, embers and region motes (#2584 item 10). */
    b(this, "pool");
    b(this, "emberHex", 16757575);
    b(this, "emberCol", new h.Color());
    b(this, "emberTint", new h.Color());
    b(this, "regionMote", { region: "", color: 13358561, size: 0.044, alpha: 0.3 });
    b(this, "slashes", []);
    b(this, "transientFx", []);
    b(this, "regionParticles", []);
    b(this, "floorSplats", []);
    b(this, "dyingActors", []);
    /** Ward flare when the hero's magical shield turns a blow (decays in the loop). */
    b(this, "shieldFlare", 0);
    b(this, "shieldFade", 0);
    b(this, "bleedDripAccum", 0);
    b(this, "heroDeathProgress", 0);
    b(this, "heroEquipSig", "");
    b(this, "regionSweepTimer", 0);
    b(this, "regionSweepYawBase", Math.PI / 4);
    b(this, "ambientMotes", []);
    b(this, "floaters", []);
    b(this, "floaterSeq", 1);
    b(this, "animSpeed", 1);
    // Loop
    b(this, "rafId", 0);
    b(this, "lastTime", 0);
    b(this, "elapsed", 0);
    b(this, "unsub", null);
    b(this, "builtDepth", -1);
    /** Foes already on this floor, so a new one can be shown arriving. */
    b(this, "knownFoes", /* @__PURE__ */ new Set());
    b(this, "knownDepth", -1);
    b(this, "builtFloorSeed", null);
    b(this, "snapAlliesOnNextOverlay", !1);
    b(this, "builtHeroClass", "");
    b(this, "resizeObserver");
    b(this, "tmpObj", new h.Object3D());
    b(this, "tmpColor", new h.Color());
    /** Board intent pips over awake foes (gameplay depth phase 1); a setting can hide them. */
    b(this, "intentPips", !0);
    /** Shapes on colour-coded threat tiles (✕ melee, ○ ranged, ◇ area), for colour-vision accessibility. */
    b(this, "shapeCues", !1);
    /** What a frayed mind sees, and whether the hero's flame holds still. Looks only: the rules never read these. */
    b(this, "mindEffects", "full");
    b(this, "steadyFlame", !1);
    /** Classic (angled), Top-down (clearest on phones) or Close (lower tilt, tighter framing) (#2584 item 6). */
    /** Half-size of the shadow box in tiles: tighter in the Close view, where it is seen up close (#2588 item 5). */
    b(this, "shadowBound", 14);
    b(this, "camMode", "classic");
    /** Materials whose emissive veins pulse (#2588 item 8). */
    b(this, "veinMats", []);
    /** Brightness multiplier for remembered (not visible) stone in regions with dark stone. */
    b(this, "memoryLift", 1);
    /** Pulse uniform of the Crystal Warren wall seams, which glow by the torchlight on them. */
    b(this, "seamPulse", null);
    b(this, "glowBufSize", new h.Vector2());
    b(this, "bossGlowCol", new h.Color(16726832).multiplyScalar(0.42));
    /** Enemy attacks of one turn play one after another (#2588 item 7), so you can see who hit you. */
    b(this, "staggerQueue", []);
    b(this, "batchAttacks", 0);
    b(this, "batchDelay", 0);
    b(this, "batchOpen", !1);
    // ---------------------------------------------------------------- Phase 3: combat presentation
    /** Cosmetic contact cues advance on the same clock as weapon poses and projectiles. */
    b(this, "pendingImpacts", new Br());
    /** Teammates' weapons (from the co-op overlay), so their swings match their gear like yours do. */
    b(this, "allyWeapons", /* @__PURE__ */ new Map());
    b(this, "attackSequence", new Tr());
    /** The shot most recently loosed and when it lands, so its attack result shows on arrival. */
    b(this, "lastShot", { x: NaN, y: NaN, at: -1 / 0, lands: 0 });
    /** A brief additive light bloom at a point (chest light, pickups, alarms), through the glow-halo channel. */
    b(this, "glowPulses", []);
    /** The colour the player chose for the hero's cloak, or null for the class's own. */
    b(this, "heroCloak", null);
    b(this, "mood", null);
    b(this, "moodIn", 0);
    b(this, "moodTint", new h.Color());
    /** Seconds of victory embers left, and the clock for the next volley. */
    b(this, "celebrateLeft", 0);
    b(this, "celebrateNext", 0);
    /** Names the current bake ('' = bake again). Short, because the light mask compares it every frame. */
    b(this, "lightKey", "");
    /** The blockers and sources that bake was made from: thousands of characters on a big floor. */
    b(this, "lightBakeKey", "");
    b(this, "lightBakes", 0);
    /** Explored tiles in a clear line from the hero, through ground this viewer knows is open (no radius limit). */
    b(this, "torchSightLine", /* @__PURE__ */ new Set());
    b(this, "torchTint", new h.Color(16752704));
    /** Per tile: 1 = a wall this viewer knows, bordering open floor they have explored. As of the last visibility pass. */
    b(this, "wallShown", new Uint8Array(0));
    /** Shared prop geometry/materials, built once per floor (#2588 item 1). Marked shared so disposeObject skips them. */
    b(this, "propRes", null);
    /** Live props by key ('door:3,4', 'item:<id>'), with the signature they were built from (#2588 item 1). */
    b(this, "propMap", /* @__PURE__ */ new Map());
    b(this, "propOriginIdx", -1);
    b(this, "propSeen", /* @__PURE__ */ new Set());
    /** Props built in the last rebuild (for the perf panel and tests). */
    b(this, "propStats", { built: 0, kept: 0, removed: 0 });
    b(this, "lastSplash", { x: 0, z: 0, at: -1 });
    /** What makes each guardian on the floor weak or strong now (bossConditions), for its aspect. */
    b(this, "bossMood", /* @__PURE__ */ new Map());
    b(this, "brews", []);
    /** The area marks each foe had out at the last sync. */
    b(this, "markedBy", /* @__PURE__ */ new Map());
    /** Frame pacing, modal pause, idle throttling, and rolling perf-window stats (framePacer.ts). */
    b(this, "pacer", new Bi());
    /** Frames actually drawn and frames skipped while idle or modal-paused, for the perf panel. */
    b(this, "frameStats", this.pacer.frameStats);
    b(this, "contextLost", !1);
    b(this, "contextLostTimer", 0);
    b(this, "recoveryBanner", new Zn());
    b(this, "moteSpawnAccum", 0);
    b(this, "onContextLost", (t) => {
      t.preventDefault();
      try {
        const e = this.renderer.info;
        console.error("[torchworn] WebGL context lost", JSON.stringify({
          quality: this.gfxQuality,
          overrides: this.graphicsOverrides,
          gpu: this.gpuNameCached,
          elapsed: Math.round(this.elapsed),
          programs: e.programs?.length ?? 0,
          textures: e.memory.textures,
          geometries: e.memory.geometries,
          calls: e.render.calls,
          triangles: e.render.triangles,
          particles: this.pool.live,
          lodCulled: this.lodCulled,
          floor: this.engine.getFloor().depth,
          events: this.recentEvents,
          memory: Qo(this.scene)
        }));
      } catch {
      }
      this.contextLost = !0, this.contextLossCount++, this.autoGov?.capAt("low"), this.gpuTimer?.dispose(), this.gpuTimer = null, this.recoveryBanner.show("Restoring dungeon view…"), this.callbacks.onContextLost?.(), this.armContextWatch();
    });
    b(this, "onContextRestored", () => {
      this.contextLost = !1, this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new Uo(this.renderer.getContext()) : null, window.clearTimeout(this.contextLostTimer), this.scene.traverse((o) => {
        const a = o.material, n = Array.isArray(a) ? a : a ? [a] : [];
        for (const r of n) {
          const l = r;
          for (const c of [l.map, l.normalMap, l.emissiveMap, l.roughnessMap, l.metalnessMap, l.alphaMap, l.aoMap, l.bumpMap])
            c && (c.needsUpdate = !0);
        }
      }), this.tileLight && (this.tileLight.texture.needsUpdate = !0), this.lavaMask && (this.lavaMask.texture.needsUpdate = !0), this.wallOcclusion && (this.wallOcclusion.texture.needsUpdate = !0), this.shoreTex && (this.shoreTex.needsUpdate = !0), this.waterField && (this.waterField.texture.needsUpdate = !0), this.textures.waterNormal.needsUpdate = !0, this.mistTex && (this.mistTex.needsUpdate = !0);
      const t = Math.max(1, this.container.clientWidth), e = Math.max(1, this.container.clientHeight), s = this.composerTarget.samples;
      this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(t, e, { samples: s }), this.bloomPass = new De(new h.Vector2(t, e), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.handleResize(), this.builtDepth = -1, this.rebuildFloor(), this.poke(), this.recoveryBanner.hide(), this.callbacks.onContextRestored?.();
    });
    b(this, "gpuNameCached", "");
    /** Self-healing (render crash): a frame or a sim event that throws must not kill the view (the loop would
     * throw every frame) nor the engine (EventBus listeners run inside engine actions). */
    b(this, "crashed", !1);
    b(this, "frameErrorTimes", []);
    b(this, "recoverySteps", 0);
    b(this, "lastFrameErrorAt", 0);
    /** Last few event types and when they arrived, for the context-loss report (GPU crashes leave no stack). */
    b(this, "recentEvents", []);
    b(this, "onSimEvent", (t) => {
      if (!this.crashed) {
        this.recentEvents.push(`${t.type}@${Math.round(this.elapsed * 10) / 10}`), this.recentEvents.length > 12 && this.recentEvents.shift();
        try {
          this.handleSimEvent(t);
        } catch (e) {
          this.onFrameError(e);
        }
      }
    });
    b(this, "loop", (t) => {
      if (this.rafId = requestAnimationFrame(this.loop), this.crashed) return;
      const e = typeof document < "u" && document.hidden;
      this.pacer.beginBrowserFrame(t, e || this.contextLost);
      try {
        this.frame(t);
      } catch (s) {
        this.onFrameError(s);
        return;
      }
      this.recoverySteps && t - this.lastFrameErrorAt > 3e4 && (this.recoverySteps = 0);
    });
    this.container = t, this.engine = e, this.callbacks = s, this.scene = new h.Scene(), this.scene.background = new h.Color(856858), this.scene.fog = new h.Fog(988960, 38, 62);
    const o = Math.max(1, t.clientWidth), a = Math.max(1, t.clientHeight), n = o / a;
    this.frustumSize = this.defaultFrustumFor(o, a), this.camera = new h.OrthographicCamera(
      -this.frustumSize * n / 2,
      this.frustumSize * n / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      120
    );
    const r = Is();
    this.renderer = new h.WebGLRenderer({ antialias: !r, powerPreference: "high-performance" }), this.lightOcclusion = new fh(this.renderer, this.scene, (x) => this.metalReflections.apply(x)), this.programKeeper = new qd(this.renderer), Fi.add(this.programKeeper);
    try {
      this.gpuName();
    } catch {
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, r ? 1 : 2)), this.renderer.setSize(o, a), this.renderer.shadowMap.enabled = !0, this.renderer.shadowMap.type = h.PCFSoftShadowMap, this.renderer.toneMapping = h.ACESFilmicToneMapping, this.renderer.toneMappingExposure = 1.18, this.renderer.info.autoReset = !1, this.renderer.domElement.addEventListener("webglcontextlost", this.onContextLost, !1), this.renderer.domElement.addEventListener("webglcontextrestored", this.onContextRestored, !1), t.appendChild(this.renderer.domElement);
    const l = this.renderer.getContext();
    this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new Uo(l) : null;
    const c = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(l.getParameter(l.MAX_SAMPLES)) || 0) : 0, d = l.getExtension("WEBGL_debug_renderer_info"), u = String(
      (d ? l.getParameter(d.UNMASKED_RENDERER_WEBGL) : l.getParameter(l.RENDERER)) || ""
    ), p = /SwiftShader|llvmpipe|Software/i.test(u);
    this.isSoftwareRenderer = p, p && (this.gfxQuality = "low", this.postEnabled = !1, this.renderer.shadowMap.enabled = !1);
    const g = p || r ? 0 : c;
    this.composerTarget = new h.WebGLRenderTarget(o, a, {
      samples: g
    }), this.bloomPass = new De(new h.Vector2(o, a), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.textures = Lo("sewers"), this.hemiLight = new h.HemisphereLight(9280166, 3485223, 0.92), this.scene.add(this.hemiLight), this.dirLight = new h.DirectionalLight(11121595, 0.6), this.dirLight.position.set(14, 24, 12), this.dirLight.castShadow = !0, this.dirLight.shadow.mapSize.set(1024, 1024), this.dirLight.shadow.camera.near = 2, this.dirLight.shadow.camera.far = 60;
    const M = 14;
    this.dirLight.shadow.camera.left = -M, this.dirLight.shadow.camera.right = M, this.dirLight.shadow.camera.top = M, this.dirLight.shadow.camera.bottom = -M, this.dirLight.shadow.bias = -8e-4, this.dirLight.shadow.normalBias = 0.025, this.dirLight.shadow.radius = 2.8, this.scene.add(this.dirLight, this.dirLight.target), this.rimLight = new h.DirectionalLight(9346219, 0.4), this.rimLight.position.set(-16, 10, -14), this.scene.add(this.rimLight, this.rimLight.target), this.pool = new $h(yi[this.gfxQuality], Ti), this.scene.add(this.pool.points), this.lightPool = new Gr(this.fxGroup, this.gfxQuality === "low" ? 0 : this.gfxQuality === "medium" ? 1 : 3);
    for (let x = 0; x < 18; x++)
      this.ambientMotes.push({
        slot: x,
        torchIdx: x % 6,
        offX: (Math.random() - 0.5) * 0.14,
        offZ: (Math.random() - 0.5) * 0.14,
        speed: 0.55 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    this.heroLight = new h.PointLight(16749616, 7.6, ht.HERO_LIGHT_RANGE + 1, 1.82), this.heroLight.position.set(0, 1.68, 0), this.scene.add(this.heroLight), this.bounceLight = new h.PointLight(14189386, 1.15, 4.2, 2), this.bounceLight.position.set(0, 0.22, 0), this.scene.add(this.bounceLight);
    const m = ht.GLOW_CAP;
    this.glowGeo.setAttribute("position", new h.BufferAttribute(new Float32Array(m * 3), 3)), this.glowGeo.setAttribute("color", new h.BufferAttribute(new Float32Array(m * 3), 3)), this.glowGeo.setAttribute("size", new h.BufferAttribute(new Float32Array(m), 1)), this.glowGeo.setDrawRange(0, 0), this.glowMat = new h.ShaderMaterial({
      uniforms: { uScale: { value: 40 }, uStrength: { value: 1 } },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        uniform float uScale;
        varying vec3 vColor;
        void main() {
          vColor = color;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * uScale;
        }`,
      fragmentShader: `
        uniform float uStrength;
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = 1.0 - smoothstep(0.0, 1.0, d);
          a *= a;
          gl_FragColor = vec4(vColor * a * uStrength, 1.0);
        }`,
      transparent: !0,
      depthWrite: !1,
      blending: h.AdditiveBlending
    }), this.glowPoints = new h.Points(this.glowGeo, this.glowMat), this.glowPoints.frustumCulled = !1, this.glowPoints.renderOrder = 5, this.scene.add(this.glowPoints), this.resizeTorchPool(Mr[this.gfxQuality].torches), this.scene.add(this.works.group, this.worldGroup, this.propsGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup), this.overlayGroup.add(this.telegraphGroup), this.overlayGroup.add(this.aimGroup), this.builtHeroClass = this.engine.state.hero.heroClass, this.heroVisual = Qe(this.engine.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.hoverMarker = de("hover", 15261649, 0.96, 0.5), this.hoverMarker.rotation.x = -Math.PI / 2, this.hoverMarker.position.y = 0.04, this.hoverMarker.visible = !1, this.hoverTarget = Ce("target", 13660239, 0.46, 0.85), this.hoverTarget.rotation.x = -Math.PI / 2, this.hoverTarget.visible = !1, this.overlayGroup.add(this.hoverTarget), this.overlayGroup.add(this.targetingGroup), this.overlayGroup.add(this.hoverMarker), this.bindEvents(), this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent), this.resizeObserver = new ResizeObserver(() => this.handleResize()), this.resizeObserver.observe(t), this.lastTime = performance.now(), this.pacer.syncDrawTime(this.lastTime), this.rafId = requestAnimationFrame(this.loop);
  }
  get viewCam() {
    return this.camMode === "close" && !this.photoMode ? this.persp : this.camera;
  }
  setIntentPips(t) {
    this.intentPips = t;
  }
  setShapeCues(t) {
    this.shapeCues !== t && (this.shapeCues = t, this.engine && this.syncEnemyTelegraphs());
  }
  setReduceMotion(t) {
    this.reduceMotion = t, t && (this.trauma = 0, this.shakeTime = 0, this.hitStopTime = 0);
  }
  setMindEffects(t, e) {
    this.mindEffects = t, this.steadyFlame = e;
  }
  /** A shape at the edge of sight: a soft-edged standing shadow that thickens, holds and thins away. */
  spawnFigment(t, e, s, o) {
    const a = new h.MeshBasicMaterial({ map: La(), color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, fog: !1 }), n = new h.Mesh(new h.PlaneGeometry(0.9, 1.5), a);
    n.position.set(t, 0.76, e), n.rotation.y = this.camYaw, this.fxGroup.add(n);
    const r = this.mindEffects === "reduced" ? 0.55 : 1;
    this.transientFx.push({ mesh: n, age: 0, life: s === "shadow" ? 1.1 : 1.9, kind: "figment", peak: (0.5 + o * 0.08) * r, spin: s === "shadow" ? t % 2 ? 0.9 : -0.9 : 0 });
  }
  /** A moment the stone kept (core/echoes.ts): pale figures walk their paths and are gone. The board plays on. */
  spawnEcho(t) {
    if (this.mindEffects === "off") return;
    const e = this.mindEffects === "reduced" ? 0.4 : 0.62;
    for (const s of t) {
      const o = this.reduceMotion ? [s.path[Math.floor(s.path.length / 2)]] : s.path, a = Qc(s.pose === "tall");
      a.position.set(o[0].x, 0, o[0].y), a.rotation.y = this.camYaw, this.fxGroup.add(a), this.transientFx.push({ mesh: a, age: -s.delay, life: s.secs, kind: "echo", peak: e, path: o, pose: s.pose });
    }
  }
  setCombatFeedback(t, e, s, o, a) {
    this.combatShake = t, this.combatHitStop = e, this.combatParticles = s, this.combatFlashes = o, this.combatParticleIntensity = Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 1, o || (this.shieldFlare = 0), t || (this.trauma = 0, this.shakeTime = 0), e || (this.hitStopTime = 0);
  }
  triggerImpact(t, e = 0) {
    this.reduceMotion || (this.combatShake && (this.trauma = Math.min(1, this.trauma + t)), this.combatHitStop && e > 0 && this.animSpeed <= 2.5 && (this.hitStopTime = Math.max(this.hitStopTime, e)));
  }
  setEngine(t) {
    this.unsub?.(), this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "", this.soloTerrainMemory = !0, this.engine = t, this.actorsGroup.remove(this.heroVisual.root), Tt(this.heroVisual.root), this.builtHeroClass = t.state.hero.heroClass, this.heroVisual = Qe(t.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent);
  }
  /**
   * Smoothly applies an authoritative server state update in Co-op mode without snapping
   * the camera or rebuilding static geometry unless the floor depth actually changed.
   */
  applyExternalState(t, e = []) {
    this.soloTerrainMemory && (this.soloTerrainMemory = !1, this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "\0");
    const s = this.builtDepth, o = this.builtFloorSeed, a = t.state.currentDepth, n = t.getFloor().seed, r = t.state.hero.heroClass, l = this.visualViewerId !== t.state.hero.id;
    this.engine = t, r !== this.builtHeroClass && (this.actorsGroup.remove(this.heroVisual.root), Tt(this.heroVisual.root), this.builtHeroClass = r, this.heroVisual = Qe(r), this.actorsGroup.add(this.heroVisual.root)), s !== a || o !== n ? (this.flushImpacts(0, !0), this.builtDepth = -1, this.builtFloorSeed = null, this.snapAlliesOnNextOverlay = !0, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0)) : (l && (this.snapAlliesOnNextOverlay = !0), this.syncEntities(l), this.updateTileVisibility(), l && this.recenter(!0));
    for (const d of e)
      d.type !== "state_updated" && d.type !== "floor_changed" && this.handleSimEvent(d);
    this.poke();
  }
  setAnimationSpeed(t) {
    this.animSpeed = Math.max(0.5, Math.min(20, t));
  }
  /** Turn Auto graphics on (from the current preset) or off. An outside preset change re-syncs it. */
  setAutoQuality(t) {
    if (!t) {
      this.autoGov = null;
      return;
    }
    const e = performance.now() / 1e3;
    this.autoGov ? this.autoGov.quality !== this.gfxQuality && this.autoGov.sync(this.gfxQuality, e) : (this.autoGov = new gs(this.gfxQuality), this.contextLossCount && this.autoGov.capAt("low"));
  }
  /** What Auto graphics is doing, for the perf panel and diagnostics. */
  autoQualityStatus() {
    return this.autoGov ? { enabled: !0, quality: this.autoGov.quality, lastFps: this.autoGov.lastFps, windows: this.autoGov.windows } : { enabled: !1 };
  }
  setGraphicsQuality(t, e) {
    e !== void 0 && (this.graphicsOverrides = xr(e));
    const s = this.renderer.getContext(), o = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(s.getParameter(s.MAX_SAMPLES)) || 0) : 0, a = br(t, this.graphicsOverrides, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: Is(),
      software: this.isSoftwareRenderer,
      maxSamples: o
    }), n = JSON.stringify([t, a]);
    if (this.gfxQuality = t, n === this.effectiveGraphicsKey) return;
    this.effectiveGraphicsKey = n, this.gpuTimer?.reset(), this.particleQuality = a.particleQuality, this.lightPool?.setMaxLights(this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    const r = this.textureDetail !== a.textureDetail;
    if (this.textureDetail = a.textureDetail, r) {
      for (const d of this.floorInsts) {
        const u = this.textureDetail === "detailed" ? d.userData.variantIdx : 0, p = d.material;
        p.normalMap = this.textures.floorNormalVariants[u], p.roughnessMap = this.textures.floorRoughnessVariants[u], p.needsUpdate = !0;
      }
      if (this.textureDetail === "shared")
        for (let d = 1; d < this.textures.floorNormalVariants.length; d++)
          this.textures.floorNormalVariants[d].dispose(), this.textures.floorRoughnessVariants[d].dispose();
    }
    this.atmosphereEnabled = a.atmosphere, this.metalReflections.enabled = a.reflections, this.lodPixels = a.modelDetail === "full" ? 0 : _h[t], this.lodTimer = 0, this.waterUniforms.uWaterReflection.value = a.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.memoryEstimate = null, this.postEnabled = a.postProcessing, this.wallOcclusionUniforms.uWallOcclusionStrength.value = a.ambientOcclusion ? 0.42 : 0, a.ambientOcclusion && this.wallOcclusion && Jo(this.wallOcclusion, this.engine.getFloor(), this.visualTopology), this.pool && this.pool.capacity !== Math.max(Ti + 8, yi[a.particleQuality]) && (this.pool.resize(yi[a.particleQuality], Ti), this.regionParticles = []);
    const l = this.renderer.shadowMap.enabled, c = this.torchPool.length;
    if (this.renderer.setPixelRatio(a.pixelRatio), this.renderer.shadowMap.enabled = a.shadowSize > 0, this.dirLight.castShadow = a.shadowSize > 0, a.shadowSize && this.dirLight.shadow.mapSize.x !== a.shadowSize && (this.dirLight.shadow.map?.dispose(), this.dirLight.shadow.map = null, this.dirLight.shadow.mapSize.set(a.shadowSize, a.shadowSize), this.dirLight.shadow.needsUpdate = !0), this.composerTarget.samples !== a.postSamples) {
      const d = Math.max(1, this.container.clientWidth), u = Math.max(1, this.container.clientHeight);
      this.composerTarget = new h.WebGLRenderTarget(d, u, { samples: a.postSamples }), this.outputPass.dispose(), this.composer.dispose(), this.composer = this.buildComposer(this.composerTarget);
    }
    this.handleResize(), this.resizeTorchPool(a.torchBudget), (this.renderer.shadowMap.enabled !== l || this.torchPool.length !== c) && this.programKeeper.clear(), this.mistInst && (this.mistInst.visible = a.atmosphere), this.glowMat.uniforms.uStrength.value = a.postProcessing ? 0.5 : 0.72, this.poke();
  }
  /** The hero's melee move from the equipped weapon's family (#2584 item 8). */
  heroAttackStyle() {
    const t = wo(this.engine.state.hero.equipment.weapon ?? null).family;
    return t === "sword" ? "arc" : t === "spear" ? "thrust" : t === "axe" || t === "mace" ? "smash" : t === "dagger" ? "jab2" : "lunge";
  }
  setShadowBound(t) {
    if (this.shadowBound === t) return;
    this.shadowBound = t;
    const e = this.dirLight.shadow.camera;
    e.left = -t, e.right = t, e.top = t, e.bottom = -t, e.updateProjectionMatrix();
  }
  /**
   * Follow the hero with the sun's shadow box, snapped to whole shadow-map texels in the light's own frame
   * (#2588 item 5). Moving it smoothly made shadow edges crawl while walking or panning.
   */
  placeShadowLight(t, e) {
    const s = 2 * this.shadowBound / this.dirLight.shadow.mapSize.x, o = new h.Vector3(t, 0, e), a = ht.SHADOW_RIGHT, n = ht.SHADOW_UP, r = ht.SHADOW_DIR, l = Math.round(o.dot(a) / s) * s, c = Math.round(o.dot(n) / s) * s, d = o.dot(r), u = new h.Vector3().addScaledVector(a, l).addScaledVector(n, c).addScaledVector(r, d);
    this.dirLight.target.position.copy(u), this.dirLight.position.copy(u).addScaledVector(r, Math.hypot(12, 22, 10));
  }
  setCameraMode(t) {
    const e = ht.CAM_MODES[t] ?? ht.CAM_MODES.classic;
    this.camMode = t, this.setShadowBound(t === "close" ? 8 : 14), this.photoMode || (this.camPitchTarget = e.pitch), this.camModeZoomTarget = e.zoom;
  }
  /** Photo mode (#2584 item 11): free tilt (0 = low, 1 = overhead); leaving it restores the camera mode's tilt. */
  setPhotoMode(t, e = 0.5) {
    this.photoMode = t, this.camPitchTarget = t ? 0.3 + Math.max(0, Math.min(1, e)) * 1.1 : ht.CAM_MODES[this.camMode].pitch;
  }
  /** Render a frame now and return it as a PNG data URL with a caption strip (seed · floor · class). */
  capturePng(t, e = "none") {
    this.syncPointLightOcclusion();
    const s = ka(this.worldGroup, this.viewCam);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.viewCam);
    } finally {
      Ia(s);
    }
    const o = this.renderer.domElement, a = document.createElement("canvas");
    a.width = o.width, a.height = o.height;
    const n = a.getContext("2d");
    if (!n) return o.toDataURL("image/png");
    n.filter = e, n.drawImage(o, 0, 0), n.filter = "none";
    const r = Math.round(a.height * 0.018), l = Math.max(12, Math.round(a.height * 0.026));
    n.font = `700 ${l}px system-ui, sans-serif`;
    const c = n.measureText(t).width;
    return n.fillStyle = "rgba(8, 10, 14, 0.62)", n.fillRect(r, a.height - l - r * 3, c + r * 2, l + r * 2), n.fillStyle = "#f5e6c8", n.textBaseline = "top", n.fillText(t, r * 2, a.height - l - r * 2), a.toDataURL("image/png");
  }
  /**
   * RenderPass + bloom + OutputPass. RenderPass draws into a linear render target, so without the OutputPass the
   * renderer's ACES tone mapping, exposure and sRGB conversion were skipped and High looked darker than Medium (#2584).
   */
  buildComposer(t) {
    const e = new wl(this.renderer, t);
    return this.renderPass = new yl(this.scene, this.camera), e.addPass(this.renderPass), e.addPass(this.bloomPass), this.outputPass = new xl(), e.addPass(this.outputPass), e;
  }
  /**
   * Torch light pool (#2584 items 2 and 4). A fixed set of point lights stays visible all the time (a change in the
   * number of visible lights recompiles every lit material, which hitched on entering rooms); each frame they go to
   * the visible torches nearest the hero, fading out before they move and back in after. The size changes only with
   * the graphics preset: Low 2, Medium 4, High 6.
   */
  resizeTorchPool(t) {
    for (; this.torchPool.length > t; ) {
      const s = this.torchPool.pop();
      this.scene.remove(s.light), s.light.dispose();
    }
    const e = $s[this.engine.getFloor().region]?.torchHex ?? 16751158;
    for (; this.torchPool.length < t; ) {
      const s = new h.PointLight(e, 0, 9.4, 1.8);
      s.position.set(0, -20, 0), this.scene.add(s), this.torchPool.push({ light: s, torch: -1, level: 0 });
    }
  }
  /**
   * The mask has one slot per point light, in the order the renderer meets them: hero, bounce, then wall torches and
   * the brief lights of spells and impacts. The torch pool grows and shrinks with the graphics setting, so spell
   * lights (in fxGroup) can fall before or after torches: read the order off the scene rather than assume it. (They
   * used to be left out, landed in an empty torch slot and lit nothing.)
   */
  syncPointLightOcclusion() {
    const t = this.engine.getFloor(), e = this.engine.state.hero, s = [];
    for (const o of this.scene.children)
      if (o === this.fxGroup)
        for (const a of o.children) {
          if (!a.isPointLight) continue;
          const n = a.intensity > 0;
          s.push(n ? { x: Math.round(a.position.x), y: Math.round(a.position.z) } : null);
        }
      else if (o.isPointLight && o !== this.heroLight && o !== this.bounceLight) {
        const a = this.torchPool.find((r) => r.light === o), n = a && a.torch >= 0 ? this.torchLights[a.torch] : void 0;
        s.push(n?.flame.visible ? { x: n.x, y: n.y } : null);
      }
    this.lightOcclusion.update(t, { x: e.x, y: e.y }, s, this.lightKey, this.visualTopology);
  }
  updateTorchPool(t) {
    if (this.torchPool.length === 0) return;
    const e = this.engine.state.hero;
    if (this.torchPoolTimer -= t, this.torchPoolTimer <= 0) {
      this.torchPoolTimer = 0.2;
      const a = this.torchLights.map((n, r) => ({ i: r, d: Math.hypot(n.x - e.x, n.y - e.y), vis: n.flame.visible })).filter((n) => n.vis).sort((n, r) => n.d - r.d).slice(0, this.torchPool.length).map((n) => n.i);
      this.torchWanted = new Set(a);
    }
    const s = new Set(this.torchPool.map((a) => a.torch)), o = Math.min(1, t * 4);
    for (const a of this.torchPool) {
      if (a.torch >= 0 && this.torchWanted.has(a.torch))
        a.level += (1 - a.level) * o;
      else if (a.level = Math.max(0, a.level - t * 4), a.level <= 0.01) {
        s.delete(a.torch), a.torch = -1;
        for (const l of this.torchWanted)
          if (this.torchLights[l]?.flame.visible && !s.has(l)) {
            a.torch = l, s.add(l);
            break;
          }
      }
      const r = a.torch >= 0 ? this.torchLights[a.torch] : null;
      if (r) {
        a.light.position.set(r.x, 1.18, r.y);
        const l = Do(this.elapsed, r.phase, this.reduceMotion);
        a.light.intensity = (bl + l) * a.level;
      } else
        a.light.intensity = 0;
    }
  }
  /** Fill the halo buffer: static sources from updateTileVisibility (flickered here) plus bosses where they stand. */
  updateGlow() {
    const t = this.glowGeo.getAttribute("position"), e = this.glowGeo.getAttribute("color"), s = this.glowGeo.getAttribute("size"), o = ht.GLOW_CAP;
    let a = 0;
    const n = (c, d, u, p, g, M) => {
      a >= o || (t.setXYZ(a, c, d, u), e.setXYZ(a, p.r * M, p.g * M, p.b * M), s.setX(a, g), a++);
    };
    for (let c = 0; c < this.glowStatic.length; c++) {
      const d = this.glowStatic[c], u = d.flick ? 1 + (Math.sin(this.elapsed * 9 + c * 1.7) * 0.14 + Math.cos(this.elapsed * 15 + c) * 0.07) * d.flick : 1;
      n(d.x, d.y, d.z, d.c, d.size * (0.94 + 0.06 * u), u);
    }
    const r = this.engine.getFloor();
    for (const c of r.enemies) {
      if (!c.isBoss) continue;
      const d = this.enemyVisuals.get(c.id);
      if (!d || !d.root.visible || !r.tiles[c.y * r.width + c.x]?.visible) continue;
      const u = d.root.position;
      n(u.x, 1.05, u.z, this.bossGlowCol, 2.4, 0.85 + 0.15 * Math.sin(this.elapsed * 3));
    }
    for (const c of this.fireHalos) c.k > 0.01 && n(c.x, 0.3, c.z, this.fireHaloCol, 2.1 * c.s, c.k);
    for (let c = this.glowPulses.length - 1; c >= 0; c--) {
      const d = this.glowPulses[c], u = (this.elapsed - d.born) / d.life;
      if (u >= 1 || u < 0 || !ft(r, Math.round(d.x), Math.round(d.z))) {
        this.glowPulses.splice(c, 1);
        continue;
      }
      const p = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
      n(d.x, d.y, d.z, d.c, d.size * (1 + 0.4 * u), p * p);
    }
    this.glowGeo.setDrawRange(0, a), a > 0 && (t.needsUpdate = !0, e.needsUpdate = !0, s.needsUpdate = !0), this.renderer.getDrawingBufferSize(this.glowBufSize);
    const l = (this.camera.top - this.camera.bottom) / this.camera.zoom;
    this.glowMat.uniforms.uScale.value = l > 0 ? this.glowBufSize.y / l : 40;
  }
  rotateBy(t) {
    this.targetYaw += t;
  }
  /** Screen space the HUD covers at the top and bottom, so the hero sits in the middle of the free area (#2586). */
  setHudInsets(t, e) {
    const s = Math.max(0, Math.round(t)), o = Math.max(0, Math.round(e));
    s === this.hudInsetTop && o === this.hudInsetBottom || (this.hudInsetTop = s, this.hudInsetBottom = o, this.handleResize());
  }
  zoomBy(t) {
    this.frustumSize = Ei(this.frustumSize + t), this.handleResize();
  }
  /** One key press of zoom, the same proportion at any distance. */
  zoomStep(t) {
    this.setZoom(this.frustumSize * (t ? 0.88 : 1 / 0.88));
  }
  setZoom(t) {
    this.frustumSize = Ei(t), this.handleResize();
  }
  panBy(t, e) {
    const s = this.frustumSize * this.camModeZoom / Math.max(1, this.renderer.domElement.clientHeight), o = new h.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw)), a = new h.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    this.panOffset.addScaledVector(o, -t * s), this.panOffset.addScaledVector(a, e * s * 1.4), this.followHero = !1;
  }
  /**
   * The player's own framing (turn, zoom, pan), saved with the run's checkpoint so a reload or a phone discarding
   * the tab comes back to the same view. Camera mode and tilt live in the settings.
   */
  exportCamera() {
    return {
      yaw: this.targetYaw,
      zoom: this.frustumSize,
      panX: this.panOffset.x,
      panZ: this.panOffset.z,
      follow: this.followHero
    };
  }
  /** Restore a saved framing instantly (no sweep), after setEngine has placed the hero. Bad values are ignored. */
  importCamera(t) {
    const e = f1(t);
    if (!e) return !1;
    this.targetYaw = this.camYaw = e.yaw, this.setZoom(e.zoom), this.followHero = e.follow, this.panOffset.set(e.follow ? 0 : e.panX, 0, e.follow ? 0 : e.panZ);
    const s = this.engine.state.hero;
    return this.camTarget.set(s.x + this.panOffset.x, 0, s.y + this.panOffset.z), !0;
  }
  recenter(t = !1) {
    this.followHero = !0, this.panOffset.set(0, 0, 0);
    const e = this.engine.state.hero;
    t && this.camTarget.set(e.x, 0, e.y);
  }
  setCoopOverlay(t, e, s, o, a) {
    const n = /* @__PURE__ */ new Set();
    for (const u of t) {
      if (u.dead) continue;
      n.add(u.id), this.allyWeapons.set(u.id, u.equipment?.weapon ?? null);
      let p = this.allyVisuals.get(u.id);
      p && p.kind !== u.heroClass && (this.actorsGroup.remove(p.root), Tt(p.root), this.allyVisuals.delete(u.id), p = void 0);
      const g = a !== void 0 && (u.team ?? 0) !== a;
      if (p) {
        const M = this.actorPositions.get(u.id);
        this.snapAlliesOnNextOverlay ? (M.curX = M.targetX = u.x, M.curZ = M.targetZ = u.y, p.root.position.set(u.x, 0, u.y)) : (M.targetX = u.x, M.targetZ = u.y);
      } else {
        p = Qe(u.heroClass), p.kind = u.heroClass;
        const M = Ce("ally", new h.Color(g ? "#ef4444" : u.color), g ? 0.56 : 0.48, 0.9);
        M.rotation.x = -Math.PI / 2, M.position.y = 0.035, p.root.add(M);
        const m = document.createElement("canvas");
        m.width = 256, m.height = 64;
        const x = m.getContext("2d"), v = `${g ? "⚔ " : ""}${u.playerName.slice(0, 14)}`;
        x.font = '600 24px Georgia, "Times New Roman", serif';
        const T = Math.min(200, x.measureText(v).width) + 46, L = 128 - T / 2;
        x.fillStyle = "rgba(10, 9, 8, 0.66)", x.beginPath(), x.roundRect(L, 14, T, 34, 8), x.fill(), x.fillStyle = g ? "#ef4444" : u.color, x.globalAlpha = 0.9, x.fillRect(L + 10, 44, T - 20, 2), x.beginPath(), x.arc(L + 16, 31, 5, 0, Math.PI * 2), x.fill(), x.globalAlpha = 1, x.fillStyle = "#ede4d3", x.textAlign = "left", x.textBaseline = "middle", x.fillText(v, L + 28, 31, 200);
        const W = Aa(new h.CanvasTexture(m));
        W.colorSpace = h.SRGBColorSpace;
        const w = new h.Sprite(new h.SpriteMaterial({ map: W, transparent: !0, depthTest: !1 }));
        w.position.set(0, 1.34, 0), w.scale.set(1, 0.25, 1), p.root.add(w), this.actorsGroup.add(p.root), this.allyVisuals.set(u.id, p), this.actorPositions.set(u.id, { curX: u.x, curZ: u.y, targetX: u.x, targetZ: u.y }), p.root.position.set(u.x, 0, u.y);
      }
      if (p.root.userData.downed = !!u.downed, p.body.rotation.z = u.downed ? Math.PI / 2.2 : 0, Mi(p.root, u.downed ? [] : u.statuses), p.statusRing) {
        const M = this.getPrimaryStatusColor(u.statuses);
        p.statusRing.visible = M !== null && !u.downed, M !== null && p.statusRing.material.color.setHex(M);
      }
    }
    for (const [u, p] of this.allyVisuals.entries())
      n.has(u) || (this.actorsGroup.remove(p.root), Tt(p.root), this.allyVisuals.delete(u), this.actorPositions.delete(u));
    this.clearGroup(this.coopGroup);
    const r = /* @__PURE__ */ new Map(), l = this.engine.state.hero;
    r.set(l.id, { x: l.x, y: l.y, color: "#38bdf8" });
    for (const u of t)
      r.set(u.id, { x: u.x, y: u.y, color: u.color });
    for (const u of Object.values(e)) {
      if (u.targetX === void 0 || u.targetY === void 0) continue;
      const p = u.confirmed ? 4906624 : 16436245, g = new h.Mesh(
        new h.RingGeometry(0.24, 0.36, 16),
        new h.MeshBasicMaterial({ color: p, side: h.DoubleSide, transparent: !0, opacity: 0.85 })
      );
      g.rotation.x = -Math.PI / 2, g.position.set(u.targetX, 0.08, u.targetY), this.coopGroup.add(g);
      const M = r.get(u.heroId);
      if (M && (M.x !== u.targetX || M.y !== u.targetY)) {
        const m = [
          new h.Vector3(M.x, 0.35, M.y),
          new h.Vector3(
            (M.x + u.targetX) * 0.5,
            0.55,
            (M.y + u.targetY) * 0.5
          ),
          new h.Vector3(u.targetX, 0.2, u.targetY)
        ], x = new h.QuadraticBezierCurve3(m[0], m[1], m[2]), v = new h.BufferGeometry().setFromPoints(x.getPoints(12)), y = new h.LineBasicMaterial({ color: p, transparent: !0, opacity: 0.85 });
        this.coopGroup.add(new h.Line(v, y));
        const T = new h.Mesh(
          new h.ConeGeometry(0.11, 0.24, 6),
          new h.MeshBasicMaterial({ color: p })
        );
        T.position.set(u.targetX, 0.22, u.targetY);
        const L = Math.atan2(u.targetX - M.x, u.targetY - M.y);
        T.rotation.x = Math.PI / 2, T.rotation.z = -L, this.coopGroup.add(T);
      }
    }
    const c = Date.now(), d = {
      danger: 15680580,
      loot: 16436245,
      gather: 3718648,
      help: 4906624,
      stack_here: 8490232,
      pull_back: 16347926,
      need_oil: 16096779,
      chest_trap: 15235577
    };
    for (const u of s) {
      if (u.depth !== o || c - u.createdAt > 6e3) continue;
      const p = new h.Mesh(
        new h.CylinderGeometry(0.08, 0.28, 1.4, 8, 1, !0),
        new h.MeshBasicMaterial({
          color: d[u.kind],
          side: h.DoubleSide,
          transparent: !0,
          opacity: 0.55
        })
      );
      p.position.set(u.x, 0.7, u.y), this.coopGroup.add(p);
    }
    this.snapAlliesOnNextOverlay = !1, this.poke();
  }
  /**
   * Phase 6 Relic Rush markers: relics the team knows of (a gem, bigger and hotter the more it is worth) and the
   * extraction gates (a ring of light — dim and red while sealed, teal once open).
   */
  setMatchMarkers(t) {
    this.clearGroup(this.matchGroup), this.matchSpin = [];
    for (const e of t) {
      if (e.kind === "hearth") {
        const s = new h.Mesh(
          new h.ConeGeometry(0.28, 0.9, 12, 1, !0),
          new h.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.85, depthWrite: !1, side: h.DoubleSide })
        );
        s.position.set(e.x, 0.55, e.y), s.userData.baseY = 0.55, this.matchGroup.add(s), this.matchSpin.push(s);
        const o = new h.Mesh(
          new h.CircleGeometry(1.1, 24),
          new h.MeshBasicMaterial({ color: 16747546, transparent: !0, opacity: 0.3, depthWrite: !1 })
        );
        o.rotation.x = -Math.PI / 2, o.position.set(e.x, 0.03, e.y), this.matchGroup.add(o);
        continue;
      }
      if (e.kind === "relic") {
        const s = e.value ?? 1, o = s >= 10 ? 0.32 : s >= 6 ? 0.26 : s >= 3 ? 0.2 : 0.15, a = s >= 10 ? 16436245 : s >= 6 ? 16738877 : s >= 3 ? 16765286 : 13218686, n = new h.Mesh(
          new h.OctahedronGeometry(o, 0),
          new h.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: s >= 3 ? 0.9 : 0.55, roughness: 0.3, metalness: 0.6 })
        );
        n.position.set(e.x, 0.42, e.y), n.userData.baseY = 0.42, this.matchGroup.add(n), this.matchSpin.push(n);
        const r = new h.Mesh(
          new h.CircleGeometry(o * 2.2, 18),
          new h.MeshBasicMaterial({ color: a, transparent: !0, opacity: 0.28, depthWrite: !1 })
        );
        r.rotation.x = -Math.PI / 2, r.position.set(e.x, 0.03, e.y), this.matchGroup.add(r);
      } else {
        const s = e.open ? 3003583 : 12131356, o = new h.Mesh(
          new h.RingGeometry(0.32, 0.46, 24),
          new h.MeshBasicMaterial({ color: s, side: h.DoubleSide, transparent: !0, opacity: 0.85, depthWrite: !1 })
        );
        o.rotation.x = -Math.PI / 2, o.position.set(e.x, 0.04, e.y), this.matchGroup.add(o);
        const a = new h.Mesh(
          new h.CylinderGeometry(0.3, 0.38, 1.8, 16, 1, !0),
          new h.MeshBasicMaterial({ color: s, side: h.DoubleSide, transparent: !0, opacity: e.open ? 0.22 : 0.1, depthWrite: !1 })
        );
        a.position.set(e.x, 0.9, e.y), this.matchGroup.add(a);
      }
    }
    this.poke();
  }
  /** The Last Flame: shroud the dark tiles, and lay a pulsing red film on those the dark takes next. */
  setFlameZones(t, e, s) {
    let o = 0;
    for (const r of e) o = (o + r * 31) % 1000003;
    for (const r of s) o = (o + r * 17) % 1000003;
    const a = `${t}|${e.length}|${s.length}|${o}`;
    if (a === this.flameKey) return;
    this.flameKey = a, this.clearGroup(this.flameGroup), this.flameWarn = null;
    const n = (r, l, c, d) => {
      if (!r.length) return null;
      const u = new h.PlaneGeometry(1, 1);
      u.rotateX(-Math.PI / 2);
      const p = new h.InstancedMesh(u, new h.MeshBasicMaterial({ color: l, transparent: !0, opacity: c, depthWrite: !1 }), r.length), g = new h.Matrix4();
      return r.forEach((M, m) => {
        g.makeTranslation(M % t, d, Math.floor(M / t)), p.setMatrixAt(m, g);
      }), p.instanceMatrix.needsUpdate = !0, p.renderOrder = 3, this.flameGroup.add(p), p;
    };
    n(e, 328458, 0.72, 0.06), this.flameWarn = n(s, 14427686, 0.3, 0.05), this.poke();
  }
  /** Enter/leave aiming (App's target mode). Presentation only; App still validates and dispatches the tap. */
  setTargeting(t) {
    this.targeting = t, this.aimKey = "", this.refreshTargeting(), this.showHover(this.hoverTile), this.poke();
  }
  setAimRivals(t) {
    this.aimRivals = t, this.targeting && (this.refreshTargeting(), this.aimKey = "", this.showHover(this.hoverTile), this.poke());
  }
  /**
   * Foes the current aim can take, from the same rule the action uses (Weapon Art reach, kick = adjacent). Line aims
   * (throws, wands) list every visible foe; they only snap when the tap itself landed on a wall.
   */
  aimTargets() {
    const t = this.targeting;
    if (!t) return [];
    const e = this.engine.getFloor(), s = this.engine.state.hero, o = e.enemies.filter((a) => a.hp > 0 && !a.isAlly && e.tiles[a.y * e.width + a.x]?.visible);
    return t.kind === "enemy" ? [...An(e, s, t.range ?? 1, o), ...this.aimRivals.filter((a) => !Oa(e, s, t.range ?? 1, a.x, a.y))] : t.kind === "adjacent" ? [...o, ...this.aimRivals].filter((a) => Math.max(Math.abs(a.x - s.x), Math.abs(a.y - s.y)) === 1) : [...o, ...this.aimRivals];
  }
  refreshTargeting() {
    if (this.clearGroup(this.targetingGroup), !!this.targeting) {
      if (this.targeting.kind !== "line") {
        const t = this.engine.getFloor(), e = this.engine.state.hero;
        for (const { x: s, y: o } of x1(t, e, this.targeting)) {
          const a = de("hover", 13214826, 0.94, 0.22);
          a.rotation.x = -Math.PI / 2, a.position.set(s, 0.043, o), a.userData.rangeRing = !0, this.targetingGroup.add(a);
        }
      }
      for (const t of this.aimTargets()) {
        const e = Ce("target", 13214826, t.isBoss ? 0.7 : 0.44, 0.6);
        if (e.rotation.x = -Math.PI / 2, e.position.set(t.x, 0.05, t.y), this.targetingGroup.add(e), this.targeting.kind === "line") continue;
        if (this.targeting.kind === "adjacent" && "hp" in t) {
          const a = this.engine.state.hero, n = Rn(this.engine.getFloor(), a.x, a.y, t);
          if (n.kind !== "heavy" && (n.x !== t.x || n.y !== t.y)) {
            const r = de(n.kind === "open" ? "hover" : "aoe", n.kind === "open" ? 15851444 : 13666890, 0.9, 0.75);
            r.rotation.x = -Math.PI / 2, r.position.set(n.x, 0.047, n.y), this.targetingGroup.add(r);
          }
        }
        const s = Ce("target", 15255946, t.isBoss ? 0.7 : 0.44, 0.35), o = s.material;
        o.depthTest = !1, s.renderOrder = 20, s.rotation.x = -Math.PI / 2, s.position.set(t.x, 0.06, t.y), this.targetingGroup.add(s);
      }
    }
  }
  /**
   * While aiming, a tap near a legal target takes it even when a wall or another model covers that spot (the ground
   * under the pointer is often a tile behind the wall). Measured in screen pixels against the foe's standing height.
   */
  snapAim(t, e, s) {
    const o = this.targeting;
    if (!o) return null;
    const a = this.engine.getFloor();
    if (o.kind === "line" && s) {
      const u = a.tiles[s.y * a.width + s.x];
      if (u && !ms(u.type) && u.explored) return null;
    }
    const n = this.renderer.domElement.getBoundingClientRect(), r = t - n.left, l = e - n.top, c = (u, p, g) => {
      const M = new h.Vector3(u, p, g).project(this.viewCam);
      return { x: (M.x + 1) / 2 * n.width, y: (1 - M.y) / 2 * n.height };
    };
    let d = null;
    for (const u of this.aimTargets()) {
      const p = c(u.x, 0, u.y), g = c(u.x, 1.1 * (u.scale ?? 1), u.y), M = c(u.x + 0.5, 0, u.y), m = Math.max(30, Math.hypot(M.x - p.x, M.y - p.y) * (u.isBoss ? 1.4 : 0.9)), x = M1(r, l, p.x, p.y, g.x, g.y);
      x <= m && (!d || x < d.d) && (d = { x: u.x, y: u.y, d: x });
    }
    return d ? { x: d.x, y: d.y } : null;
  }
  /** The nearest awake foe in sight, within `reach` tiles. */
  nearestThreat(t, e, s = 2) {
    const o = this.engine.getFloor();
    let a = null, n = s + 0.6;
    for (const r of o.enemies) {
      if (r.hp <= 0 || r.isAlly || r.aiState !== "hunting" || !o.tiles[r.y * o.width + r.x]?.visible) continue;
      const l = Math.max(Math.abs(r.x - t), Math.abs(r.y - e));
      l < n && (n = l, a = r);
    }
    return a;
  }
  /** Point the aim marker at a tile chosen with the keyboard or a gamepad. */
  showReticle(t) {
    this.showHover(t), this.poke();
  }
  showHover(t) {
    if (this.hoverTile = t, !t) {
      this.hoverMarker.visible = !1, this.hoverTarget.visible = !1, this.clearGroup(this.aimGroup), this.aimKey = "";
      return;
    }
    const e = this.engine.getFloor(), s = e.enemies.find((o) => o.x === t.x && o.y === t.y && o.hp > 0 && !o.isAlly && e.tiles[o.y * e.width + o.x]?.visible) ?? this.aimRivals.find((o) => o.x === t.x && o.y === t.y);
    s ? (this.hoverTarget.visible = !0, this.hoverTarget.position.set(s.x, 0.05, s.y), this.hoverTarget.scale.setScalar("isBoss" in s && s.isBoss ? 1.6 : 1), this.hoverMarker.visible = !1) : (this.hoverTarget.visible = !1, this.hoverMarker.visible = !0, this.hoverMarker.position.set(t.x, 0.04, t.y)), this.updateAim(t);
  }
  /** The aim line for throws and wands: pips along the flight, a bracket where it lands, the area it covers. */
  updateAim(t) {
    const e = this.targeting, s = this.engine.state.hero, o = e && e.kind === "line" ? `${s.x},${s.y}>${t.x},${t.y}|${e.aoe ?? 0}` : "";
    if (o === this.aimKey || (this.aimKey = o, this.clearGroup(this.aimGroup), !e || e.kind !== "line" || t.x === s.x && t.y === s.y)) return;
    const a = this.engine.getFloor(), n = Ea(s.x, s.y, t.x, t.y);
    let r = { x: s.x, y: s.y };
    for (let u = 1; u < n.length; u++) {
      const p = n[u], g = a.tiles[p.y * a.width + p.x];
      if (!g || Dn(g) || (r = p, a.enemies.some((M) => M.x === p.x && M.y === p.y && M.hp > 0) || this.aimRivals.some((M) => M.x === p.x && M.y === p.y))) break;
    }
    const l = 15391152;
    for (let u = 1; u < n.length; u++) {
      const p = n[u];
      if (p.x === r.x && p.y === r.y) break;
      const g = de("aim", l, 0.42, 0.55);
      g.rotation.x = -Math.PI / 2, g.position.set(p.x, 0.045, p.y), this.aimGroup.add(g);
    }
    const c = e.aoe ?? 0, d = [];
    for (let u = -c; u <= c; u++)
      for (let p = -c; p <= c; p++) {
        const g = r.x + p, M = r.y + u, m = a.tiles[M * a.width + g];
        if (!m || ms(m.type) || g < 0 || M < 0 || g >= a.width || M >= a.height) continue;
        const x = c > 0 && e.hurtsYou && g === s.x && M === s.y, v = de(c > 0 ? "aoe" : "hover", x ? 15680580 : c > 0 ? 11132159 : 15851444, 0.96, c > 0 ? 0.95 : 0.8);
        c > 0 && !x && d.push({ x: g, y: M }), v.rotation.x = -Math.PI / 2, v.position.set(g, 0.046, M), this.aimGroup.add(v);
      }
    if (d.length) {
      const u = new h.InstancedMesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 8176885, transparent: !0, opacity: 0.2, depthWrite: !1 }), d.length);
      d.forEach((p, g) => u.setMatrixAt(g, new h.Matrix4().makeTranslation(p.x, 0.044, p.y))), u.frustumCulled = !1, this.aimGroup.add(u);
    }
    if (c > 0) {
      const u = de("hover", 15851444, 0.96, 0.8);
      u.rotation.x = -Math.PI / 2, u.position.set(r.x, 0.048, r.y), this.aimGroup.add(u);
    }
  }
  /** #2596: Highlight a newly spotted enemy when auto-walk is interrupted. */
  highlightInterruptedTarget(t, e, s = "!") {
    const o = this.floorGlow(t, e, 15680580, 0.72, 0);
    this.transientFx.push({ mesh: o, age: 0, life: 1.4, kind: "glow", peak: 0.85 }), this.addFloater(s, "#f87171", t, 1.35, e, 1.15, "hurt"), this.poke();
  }
  setPreviewPath(t) {
    this.previewPath = t;
    for (const s of this.pathMarkers)
      this.overlayGroup.remove(s), s.geometry.dispose();
    this.pathMarkers = [];
    const e = new h.MeshBasicMaterial({ color: 15391152, transparent: !0, opacity: 0.4, depthWrite: !1 });
    for (let s = 0; s < t.length; s++) {
      const o = t[s], n = s === t.length - 1 ? Ce("target", 15851444, 0.36, 0.75) : new h.Mesh(new h.CircleGeometry(0.05, 10), e);
      n.rotation.x = -Math.PI / 2, n.position.set(o.x, 0.05, o.y), this.overlayGroup.add(n), this.pathMarkers.push(n);
    }
  }
  /** Default orthographic vertical frustum sized so rooms read well on desktop, landscape, and portrait phones. */
  defaultFrustumFor(t, e) {
    const s = t / Math.max(1, e);
    return t >= 1e3 && e >= 700 ? 9.5 : e < 500 && t > e * 1.5 ? 8 : s < 0.85 ? Math.min(18, Math.max(12.5, 8.2 / Math.max(0.42, s))) : 11.5;
  }
  handleResize() {
    this.poke();
    const t = Math.max(1, this.container.clientWidth), e = Math.max(1, this.container.clientHeight), s = t / e, o = this.frustumSize * this.camModeZoom;
    this.camera.left = -o * s / 2, this.camera.right = o * s / 2, this.camera.top = o / 2, this.camera.bottom = -o / 2;
    const a = Math.max(-e * 0.15, Math.min(e * 0.15, (this.hudInsetBottom - this.hudInsetTop) / 2));
    Math.abs(a) >= 2 ? this.camera.setViewOffset(t, e, 0, Math.round(a), t, e) : this.camera.clearViewOffset(), this.camera.updateProjectionMatrix(), this.renderer.setSize(t, e), this.composer.setPixelRatio(this.renderer.getPixelRatio()), this.composer.setSize(t, e);
  }
  bindEvents() {
    const t = this.renderer.domElement;
    t.style.touchAction = "none", t.addEventListener("contextmenu", (e) => e.preventDefault()), t.addEventListener("pointerdown", (e) => {
      if (this.poke(), e.pointerType === "touch") {
        try {
          t.setPointerCapture(e.pointerId);
        } catch {
        }
        if (this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY }), this.activeTouches.size === 2) {
          this.pinchDrift = { x: 0, y: 0 }, this.pinchPanning = !1, this.pinchTwist = 0, this.pinchTwisting = !1, this.wasPinching = !0, this.dragMoved = !0;
          return;
        }
      }
      this.dragStart = { x: e.clientX, y: e.clientY }, this.dragMoved = !1, e.button === 2 ? this.dragging = "rotate" : e.button === 1 || e.button === 0 && e.shiftKey ? (this.dragging = "pan", this.followHero = !1) : this.dragging = "none";
    }), t.addEventListener("pointermove", (e) => {
      if (this.poke(), e.pointerType === "touch" && this.activeTouches.has(e.pointerId)) {
        const n = [...this.activeTouches.values()];
        if (this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY }), this.activeTouches.size === 2) {
          const r = [...this.activeTouches.values()], l = Kh([n[0], n[1]], [r[0], r[1]]);
          this.pinchPanning ? this.panBy(l.dx, l.dy) : (this.pinchDrift.x += l.dx, this.pinchDrift.y += l.dy, Math.hypot(this.pinchDrift.x, this.pinchDrift.y) > 14 && (this.pinchPanning = !0, this.panBy(this.pinchDrift.x, this.pinchDrift.y))), l.zoomFactor !== 1 && this.setZoom(this.frustumSize * l.zoomFactor), this.pinchTwisting ? this.targetYaw += l.rotation : (this.pinchTwist += l.rotation, Math.abs(this.pinchTwist) > g1 && (this.pinchTwisting = !0, this.targetYaw += this.pinchTwist)), this.wasPinching = !0, this.dragMoved = !0;
          return;
        }
      }
      const s = e.clientX - this.dragStart.x, o = e.clientY - this.dragStart.y;
      if (Math.hypot(s, o) > 5 && (this.dragMoved = !0), this.dragging === "rotate") {
        this.targetYaw -= s * 8e-3, this.dragStart = { x: e.clientX, y: e.clientY };
        return;
      }
      if (this.dragging === "pan") {
        this.panBy(s, o), this.dragStart = { x: e.clientX, y: e.clientY };
        return;
      }
      const a = this.pickTile(e.clientX, e.clientY);
      this.showHover(a), a && this.callbacks.onTileHover(a.x, a.y);
    }), t.addEventListener("pointerup", (e) => {
      if (this.poke(), e.pointerType === "touch" && (this.activeTouches.delete(e.pointerId), this.wasPinching)) {
        this.activeTouches.size === 0 && (this.wasPinching = !1), this.dragging = "none";
        return;
      }
      const s = this.dragging !== "none" && this.dragMoved;
      if (this.dragging = "none", s || e.pointerType === "mouse" && e.button !== 0 || e.shiftKey) return;
      const o = this.pickTile(e.clientX, e.clientY);
      o || this.callbacks.onTapNowhere?.(), o && this.callbacks.onTileClick(o.x, o.y);
    }), t.addEventListener("pointercancel", (e) => {
      this.activeTouches.delete(e.pointerId), this.activeTouches.size === 0 && (this.wasPinching = !1);
    }), t.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault(), this.zoomBy(e.deltaY > 0 ? 1.1 : -1.1);
      },
      { passive: !1 }
    );
  }
  pickTile(t, e) {
    const s = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = (t - s.left) / s.width * 2 - 1, this.pointer.y = -((e - s.top) / s.height) * 2 + 1, this.raycaster.setFromCamera(this.pointer, this.viewCam);
    const o = this.raycaster.ray, a = new h.Vector3();
    if (!o.intersectPlane(this.groundPlane, a)) return null;
    const n = this.engine.getFloor(), r = Math.round(a.x), l = Math.round(a.z), c = r < 0 || l < 0 || r >= n.width || l >= n.height ? null : { x: r, y: l };
    if (this.targeting) {
      const p = this.snapAim(t, e, c);
      if (p) return p;
    }
    const d = this.wallCoords.map((p, g) => ({ x: p.x, y: p.y, h: p.h * (this.wallScales[g] ?? 1) })), u = y1(n, o.origin, o.direction, this.engine.getVisibleEnemies(), d);
    return u || c;
  }
  handleSimEvent(t) {
    this.poke(), this.batchOpen || (this.batchOpen = !0, queueMicrotask(() => {
      this.batchOpen = !1, this.batchAttacks = 0, this.batchDelay = 0;
    }));
    const e = this.engine.state.hero.id;
    if (t.type === "attack" && t.attackerId !== "hero" && t.attackerId !== e && !this.reduceMotion && this.animSpeed <= 2.5) {
      const a = this.batchAttacks++;
      this.batchDelay = Math.min(a, 5) * (70 / Math.max(1, this.animSpeed));
    }
    const o = t.type === "state_updated" || t.type === "actor_moved";
    if (this.batchDelay > 0 && !o) {
      this.staggerQueue.push({ due: performance.now() + this.batchDelay, ev: t });
      return;
    }
    this.applySimEvent(t);
  }
  flushStaggered(t, e = !1) {
    for (; this.staggerQueue.length && (e || this.staggerQueue[0].due <= t); )
      this.applySimEvent(this.staggerQueue.shift().ev);
  }
  applySimEvent(t) {
    if (Yh(this.engine.getFloor(), t))
      switch (t.type) {
        case "floor_changed":
          this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.clearGroup(this.fxGroup), this.projectiles.length = this.slashes.length = this.transientFx.length = this.floorSplats.length = 0, this.projectilePool.clear(), this.lightPool.clear();
          for (const e of this.dyingActors)
            this.actorsGroup.remove(e.root), Tt(e.root);
          this.dyingActors.length = this.floaters.length = this.glowPulses.length = 0, this.pool.clear(), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.arrivalFx();
          break;
        case "actor_moved": {
          const e = this.actorPositions.get(t.actorId);
          e && Math.max(Math.abs(t.toX - t.fromX), Math.abs(t.toY - t.fromY)) > 2 && (this.jumpFx(t.fromX, t.fromY, !1), this.jumpFx(t.toX, t.toY, !0)), e && (e.targetX = t.toX, e.targetZ = t.toY);
          break;
        }
        case "attack": {
          this.showAttack(t);
          break;
        }
        case "damage": {
          const e = (t.source || "").toLowerCase(), s = e.includes("bleed"), o = e.includes("poison") || e.includes("toxic") || e.includes("corros") || e.includes("caustic"), a = e.includes("burn") || e.includes("fire") || e.includes("lava");
          if (s || o || a || e.includes("trap") || e.includes("fall") || e.includes("starv")) {
            const r = t.targetId === this.engine.state.hero.id || t.targetId === "hero" ? this.heroVisual : this.enemyVisuals.get(t.targetId) ?? this.allyVisuals.get(t.targetId);
            r && (r.hitFlash = 0.85), s ? (this.addFloater(`-${t.amount}`, "#ef4444", t.x, 1.05, t.y, 0.9, "bleed"), st(this.pool, "bleed", { x: t.x, z: t.y }), (t.targetId === this.engine.state.hero.id || t.targetId === "hero") && this.triggerImpact(0.22, 0)) : o ? (this.addFloater(`-${t.amount}`, "#a3e635", t.x, 1.02, t.y, 0.9, "poison"), st(this.pool, "poison", { x: t.x, z: t.y, intensity: 0.65 })) : a ? (this.addFloater(`-${t.amount}`, "#fb923c", t.x, 1.02, t.y, 0.9, "burn"), st(this.pool, "fire", { x: t.x, z: t.y, intensity: 0.6 })) : (this.addFloater(`-${t.amount}`, "#f87171", t.x, 1, t.y, 1, "hurt"), this.spawnBurst(t.x, 0.45, t.y, 15680580, 6));
          }
          break;
        }
        case "heal":
          this.addFloater(`+${t.amount}`, "#86efac", t.x, 1, t.y, t.amount >= 3 ? 1 : 0.8, "heal"), st(this.pool, "holy", { x: t.x, z: t.y, intensity: t.amount >= 3 ? 0.9 : 0.25 });
          break;
        case "death": {
          const e = this.impactDueFor(t.actorId);
          e > 0 ? this.queueImpact(e + 0.01, void 0, () => this.showDeath(t)) : this.showDeath(t);
          break;
        }
        case "projectile": {
          const e = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), s = Ci(Ts(e, t.style), this.animSpeed, this.reduceMotion);
          if (s === 0) break;
          const o = this.engine.state.hero;
          let a = 0;
          const n = t.actorId ? this.visualFor(t.actorId) : t.fromX === o.x && t.fromY === o.y ? this.heroVisual : void 0;
          if (n && (t.toX !== t.fromX || t.toY !== t.fromY)) {
            const m = t.toX - t.fromX, x = t.toY - t.fromY, v = Math.hypot(m, x) || 1, y = n !== this.heroVisual && !this.allyVisuals.has(t.actorId ?? ""), T = t.style === "arrow" ? "draw" : y ? no(n.kind ?? "", !0) : "flick", L = be[T].duration / this.animSpeed;
            T === "draw" && (a = be.draw.impactAt * L), n.lunge.t <= 0 && !this.reduceMotion && (n.lunge = { dx: m / v * be[T].reach, dz: x / v * be[T].reach, t: 1, style: T, speed: 1 / L }, n.missed = !1), n.aim = { yaw: Math.atan2(m, x), hold: Math.max(n.aim?.hold ?? 0, L + 0.12) };
          }
          const r = new h.Color(t.color).getHex(), l = this.projectilePool.acquire(r, t.style, h0()), c = t.style && t.style !== "arrow" && t.style !== "bolt";
          if (!l.getObjectByName("flightRibbon")) {
            if (t.style === "arrow" || t.style === "bolt") {
              const m = this.engine.state.hero.equipment.weapon?.enchant, x = Po(m, !1, !1), v = ko(x);
              v.name = "flightRibbon", l.add(v);
            } else if (c) {
              const m = t.style === "shadow" || t.style === "corruption" ? 11032055 : r, x = ko(m, 0.58, 0.095, 0.48);
              x.name = "flightRibbon", l.add(x);
            }
          }
          const d = this.getProjectileOrigin(n, t.fromX, t.fromY, t.toX, t.toY), u = new h.Vector3(t.toX, 0.4, t.toY);
          l.position.copy(d), l.lookAt(u), this.fxGroup.add(l);
          const p = t.style === "shadow" || t.style === "corruption" ? 8141549 : r, g = c ? this.floorGlow(d.x, d.z, p, 0.65, 0.52) : void 0, M = c && this.combatFlashes ? this.lightPool.spawn(d.x, d.y + 0.15, d.z, p, 1.35, 3.2, s + 0.12) : null;
          this.projectiles.push({
            mesh: l,
            from: d,
            to: u,
            t: -a / s,
            duration: s,
            color: r,
            trailAccum: 0,
            style: t.style,
            glow: g,
            light: M
          }), l.visible = a === 0, this.lastShot = { x: t.toX, y: t.toY, at: performance.now(), lands: a + s };
          break;
        }
        case "zap_fx": {
          const e = new h.Color(t.color).getHex(), s = this.getProjectileOrigin(this.heroVisual, t.fromX, t.fromY, t.toX, t.toY), o = new h.Vector3(t.toX, 0.4, t.toY), a = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), n = t.wandKind === "wand_fireblast" ? "fire" : t.wandKind === "wand_frost" ? "frost" : t.wandKind === "wand_lightning" ? "lightning" : t.wandKind === "wand_corruption" || t.wandKind === "wand_hush" ? "shadow" : "arcane", r = Ci(Ts(a, n), this.animSpeed, this.reduceMotion);
          if (t.wandKind === "wand_fireblast") {
            const l = Math.max(1, s.distanceTo(o)), c = new h.Mesh(
              new h.ConeGeometry(0.75, l, 10, 1, !0),
              new h.MeshBasicMaterial({ color: 16347926, transparent: !0, opacity: 0.55, side: h.DoubleSide, depthWrite: !1, blending: h.AdditiveBlending })
            );
            c.position.copy(s).lerp(o, 0.5), c.lookAt(o), c.rotateX(-Math.PI / 2), c.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.36, kind: "cone" }), this.queueImpact(r, void 0, () => {
              ft(this.engine.getFloor(), t.toX, t.toY) && (st(this.pool, "fire", { x: t.toX, z: t.toY, intensity: 1.35 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.65, t.toY, 16347926, 1.8, 3.8, 0.45));
            });
          } else if (t.wandKind === "wand_frost")
            this.queueImpact(r, void 0, () => {
              if (!ft(this.engine.getFloor(), t.toX, t.toY)) return;
              const l = new h.Mesh(
                new h.CircleGeometry(0.9, 12),
                new h.MeshBasicMaterial({ color: 12248829, transparent: !0, opacity: 0.6, depthWrite: !1 })
              );
              l.rotation.x = -Math.PI / 2, l.position.set(t.toX, 0.045, t.toY), this.fxGroup.add(l), this.transientFx.push({ mesh: l, age: 0, life: 1.2, kind: "patch" }), st(this.pool, "frost", { x: t.toX, z: t.toY, intensity: 1.6 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.55, t.toY, 3718648, 1.5, 3.4, 0.35);
            });
          else if (t.wandKind === "wand_corruption")
            this.queueImpact(r, void 0, () => {
              ft(this.engine.getFloor(), t.toX, t.toY) && (st(this.pool, "shadow", { x: t.toX, z: t.toY, intensity: 1.6 }), this.spawnShockwaveRing(t.toX, t.toY, 11032055, 0.38), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 11032055, 1.4, 3.2, 0.35));
            });
          else if (t.wandKind === "wand_blast_wave")
            this.queueImpact(r, void 0, () => {
              ft(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 14870768, 0.42), this.spawnBurst(t.toX, 0.35, t.toY, 13358561, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 14870768, 1.6, 3.5, 0.28));
            });
          else if (t.wandKind === "wand_tides" || t.wandKind === "wand_briars" || t.wandKind === "wand_dawn" || t.wandKind === "wand_hush") {
            const l = t.wandKind;
            this.queueImpact(r, void 0, () => {
              ft(this.engine.getFloor(), t.toX, t.toY) && (st(this.pool, l === "wand_dawn" ? "holy" : l === "wand_tides" ? "frost" : l === "wand_briars" ? "poison" : "arcane", { x: t.toX, z: t.toY, color: e, intensity: l === "wand_hush" ? 0.7 : 1.3 }), (l === "wand_tides" || l === "wand_dawn") && this.spawnShockwaveRing(t.toX, t.toY, e, l === "wand_dawn" ? 1.1 : 0.7), l === "wand_dawn" && this.combatFlashes && this.lightPool.spawn(t.toX, 0.8, t.toY, e, 2, 4.5, 0.5));
            });
          } else if (t.wandKind === "wand_regrowth")
            this.queueImpact(r, void 0, () => {
              ft(this.engine.getFloor(), t.toX, t.toY) && (st(this.pool, "poison", { x: t.toX, z: t.toY, color: 2278750, intensity: 1.3 }), this.spawnBurst(t.toX, 0.45, t.toY, 12513892, 10));
            });
          else if (t.wandKind === "wand_warding")
            this.queueImpact(r, void 0, () => {
              ft(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 3003583, 0.55), st(this.pool, "arcane", { x: t.toX, z: t.toY, color: 3003583, intensity: 1.3 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 3003583, 1.4, 3.2, 0.38));
            });
          else if (t.wandKind === "wand_disintegration") {
            const l = Math.max(0.5, s.distanceTo(o)), c = new h.Mesh(
              new h.CylinderGeometry(0.08, 0.08, l, 8),
              new h.MeshBasicMaterial({ color: 15235577, transparent: !0, opacity: 0.9, depthWrite: !1, blending: h.AdditiveBlending })
            );
            c.position.copy(s).lerp(o, 0.5), c.lookAt(o), c.rotateX(Math.PI / 2), c.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.38, kind: "beam" }), this.queueImpact(r * 0.4, void 0, () => {
              ft(this.engine.getFloor(), t.toX, t.toY) && (this.spawnBurst(t.toX, 0.5, t.toY, 15235577, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 15235577, 1.6, 3.5, 0.32));
            });
          } else
            this.queueImpact(r, void 0, () => {
              ft(this.engine.getFloor(), t.toX, t.toY) && (st(this.pool, t.wandKind === "tome" ? "holy" : "arcane", { x: t.toX, z: t.toY, color: e, intensity: 1.2 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, e, 1.4, 3.2, 0.32));
            });
          break;
        }
        case "lightning_arc": {
          const e = t.points, s = new h.Color(t.color).getHex();
          for (let o = 0; o < e.length - 1; o++) {
            const a = new h.Vector3(e[o].x, 0.55, e[o].y), n = new h.Vector3(e[o + 1].x, 0.55, e[o + 1].y), r = [a], l = 5;
            for (let v = 1; v < l; v++) {
              const y = a.clone().lerp(n, v / l);
              y.x += (Math.random() - 0.5) * 0.28, y.y += (Math.random() - 0.5) * 0.2, y.z += (Math.random() - 0.5) * 0.28, r.push(y);
            }
            r.push(n);
            const c = new h.BufferGeometry().setFromPoints(r), d = new h.LineBasicMaterial({ color: s, transparent: !0, opacity: 1 }), u = new h.Line(c, d);
            u.userData.effectPath = [e[o].x, e[o].y, e[o + 1].x, e[o + 1].y], this.fxGroup.add(u), this.transientFx.push({ mesh: u, age: 0, life: 0.36, kind: "beam" });
            const p = r[Math.floor(r.length / 2)], g = p.clone().add(new h.Vector3((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.75)), M = p.clone().lerp(g, 0.5).add(new h.Vector3((Math.random() - 0.5) * 0.2, 0.08, (Math.random() - 0.5) * 0.2)), m = new h.BufferGeometry().setFromPoints([p, M, g]), x = new h.Line(m, new h.LineBasicMaterial({ color: 14742270, transparent: !0, opacity: 0.85 }));
            x.userData.effectPath = [e[o].x, e[o].y, e[o + 1].x, e[o + 1].y], this.fxGroup.add(x), this.transientFx.push({ mesh: x, age: 0, life: 0.24, kind: "beam" }), st(this.pool, "lightning", { x: e[o + 1].x, z: e[o + 1].y, intensity: 0.85 }), this.waterImpact(e[o + 1].x, e[o + 1].y, 0.6), this.combatFlashes && this.lightPool.spawn(e[o + 1].x, 0.75, e[o + 1].y, s, 1.7, 3.8, 0.22);
          }
          break;
        }
        case "enemy_alert": {
          const e = this.enemyVisuals.get(t.enemyId);
          e && e.alertSprite && (e.alertSprite.material.map = l0(t.state), e.alertSprite.material.needsUpdate = !0, e.alertSprite.visible = !0, e.alertKind = t.state, e.alertTimer = 1.6);
          break;
        }
        case "boss_awake": {
          const e = this.enemyVisuals.get(t.enemyId);
          e && (e.rising = 0), this.spawnShockwaveRing(t.x, t.y, 16486972, 0.9), this.triggerImpact(0.5, 0.05);
          break;
        }
        case "boss_phase": {
          this.addFloater(`Stage ${t.phase === 3 ? "III" : "II"}!`, "#f59e0b", t.x, 1.55, t.y), this.spawnShockwaveRing(t.x, t.y, 16096779, 0.65), this.spawnBurst(t.x, 0.6, t.y, 16096779, 24), this.triggerImpact(0.85, 0.08);
          break;
        }
        case "boss_warded":
          this.addFloater("Warded", "#93c5fd", t.x, 1.4, t.y);
          break;
        case "boss_ward_broken":
          this.addFloater("Ward broken!", "#facc15", t.x, 1.55, t.y), this.spawnShockwaveRing(t.x, t.y, 16639626, 0.6), this.spawnBurst(t.x, 0.7, t.y, 16639626, 26), this.triggerImpact(0.8, 0.08);
          break;
        case "psyche": {
          if (this.mindEffects === "off" || t.heroId !== this.engine.state.hero.id || t.cue !== "silhouette" && t.cue !== "shadow" || this.mindEffects === "reduced" && t.cue === "shadow") break;
          this.spawnFigment(t.x, t.y, t.cue, t.tier);
          break;
        }
        case "hollow_stir": {
          const e = this.reduceMotion ? 6 : t.phase === "hunt" ? 22 : 16;
          for (let s = 0; s < e; s++) {
            const o = s / e * Math.PI * 2;
            this.pool.emit(
              t.x + Math.cos(o) * 0.2,
              0.2 + Math.random() * 0.8,
              t.y + Math.sin(o) * 0.2,
              Math.cos(o) * 0.3,
              0.35 + Math.random() * 0.4,
              Math.sin(o) * 0.3,
              s % 5 === 0 ? 13095678 : 1775656,
              0.16,
              1.3,
              -0.1,
              { shape: "soft", sizeCurve: "expand", turbulence: 0.3, opacity: 0.55 }
            );
          }
          break;
        }
        case "spectral_read":
          this.spawnShockwaveRing(t.x, t.y, 12104959, 0.8), this.spawnBurst(t.x, 0.3, t.y, 12104959, 18);
          break;
        case "sign_read":
          this.transientFx.push({ mesh: this.floorGlow(t.x, t.y, 14207912, 1.1, 0), age: 0, life: 1.6, kind: "glow", peak: 0.4, grow: [0.7, 1.1] });
          break;
        case "veil_parted":
          this.transientFx.push({ mesh: this.floorGlow(t.x, t.y, 11450070, 1.3, 0), age: 0, life: 2, kind: "glow", peak: 0.35, grow: [0.5, 1.1] });
          break;
        case "combo_assist":
          this.addFloater(t.comboName, "#facc15", t.x, 1.6, t.y, 1.1, "info"), this.glowPulse(t.x, 0.7, t.y, 16436245, 1);
          break;
        case "way_sensed":
          this.transientFx.push({ mesh: this.floorGlow(t.x, t.y, 14207912, 1.1, 0), age: 0, life: 1.8, kind: "glow", peak: 0.3, grow: [0.5, 1.1] });
          break;
        case "way_opened":
          this.spawnBurst(t.x, 0.4, t.y, 10129278, t.forced ? 26 : 12);
          break;
        case "meeting_answered":
        case "strange_used":
          this.glowPulse(t.x, 0.8, t.y, 15784360, 1.2);
          break;
        case "echo":
          this.spawnEcho(t.figures);
          break;
        case "echo_replay":
          this.spawnEcho([{ pose: "walk", path: [{ x: t.x, y: t.y }, { x: t.trapX, y: t.trapY }], delay: 0, secs: 2.6 }]);
          break;
        case "region_enter": {
          this.reduceMotion || (this.regionSweepTimer = 1.4, this.regionSweepYawBase = this.targetYaw);
          break;
        }
        case "gear_trigger": {
          const e = new h.Color(Gn[t.theme].color).getHex();
          this.glowPulse(t.x, 0.7, t.y, e, 0.9), this.reduceMotion || this.spawnBurst(t.x, 0.5, t.y, e, 6);
          break;
        }
        case "item_upgraded": {
          const e = t.kind === "upgrade" ? 16436245 : 12616956;
          this.spawnShockwaveRing(t.x, t.y, e, 0.55), this.spawnBurst(t.x, 0.65, t.y, e, 22), this.addFloater(
            t.kind === "upgrade" ? `Upgraded to +${t.level}` : "Enchanted",
            t.kind === "upgrade" ? "#facc15" : "#e879f9",
            t.x,
            1.35,
            t.y
          );
          break;
        }
        case "explosion":
          this.spawnShockwaveRing(t.x, t.y, new h.Color(t.color).getHex(), 0.42), this.spawnBurst(t.x, 0.45, t.y, new h.Color(t.color).getHex(), 18), this.triggerImpact(0.7, 0.07);
          break;
        case "level_up": {
          this.addFloater(`Level ${t.level}`, "#facc15", t.x, 1.35, t.y, 1.25, "level"), t.statsText && this.addFloater(t.statsText, "#fef08a", t.x, 1.05, t.y), this.spawnRune(t.x, t.y, 15909997, 1.25, 1.9, 0.12, [0.35, 1.25], 0.85), this.spawnRune(t.x, t.y, 16769696, 0.62, 1.6, -0.22, [0.2, 0.95], 0.7);
          const e = this.floorGlow(t.x, t.y, 16103746, 1.9, 0);
          this.transientFx.push({ mesh: e, age: 0, life: 1.8, kind: "glow", peak: 0.55, grow: [0.6, 1.15] });
          const s = new h.Group();
          s.position.set(t.x, 0, t.y), this.fxGroup.add(s), this.transientFx.push({ mesh: s, age: 0, life: 1.2, kind: "embers", color: 16103746, left: this.reduceMotion ? 10 : 34 }), this.levelGlow = 1;
          break;
        }
        case "search_pulse":
          t.found > 0 && this.addFloater(`Found ${t.found}`, "#38bdf8", t.x, 1, t.y, 1, "info");
          break;
        case "discovery": {
          t.landmark && (this.landmarkBeat = { x: t.x, z: t.y, until: this.elapsed + (this.reduceMotion ? 1.2 : 2.6) }, this.glowPulse(t.x, 1.2, t.y, 16048824, 1.6));
          break;
        }
        case "sconce_lit": {
          const e = t.wx + (t.x - t.wx) * 0.7, s = t.wy + (t.y - t.wy) * 0.7;
          this.glowPulse(e, 1.08, s, 16757575, 1.1), st(this.pool, "sconceSparks", { x: e, z: s });
          break;
        }
        case "door_toggled":
          this.doorSwingAnims.set(`${t.x},${t.y}`, { age: 0, duration: 0.3 / Math.min(2.5, this.animSpeed), opening: !!t.open }), this.dustPuff(t.x, t.y, 5), st(this.pool, "doorDust", { x: t.x, z: t.y });
          break;
        case "door_battered":
          this.dustPuff(t.x, t.y, t.broken ? 9 : 5), this.spawnBurst(t.x, 0.6, t.y, 9132587, t.broken ? 20 : 6);
          break;
        case "region_fx":
          t.kind === "gate_down" ? (this.reduceMotion || this.gateFalls.set(`${t.x},${t.y}`, 0), this.dustPuff(t.x, t.y, 9), this.spawnBurst(t.x, 0.1, t.y, 16498468, 8)) : t.kind === "gate_up" ? this.dustPuff(t.x, t.y, 5) : t.kind === "gate_broken" ? (this.dustPuff(t.x, t.y, 12), this.spawnBurst(t.x, 0.6, t.y, 9741240, 22)) : t.kind === "crystal" ? this.spawnBurst(t.x, 0.5, t.y, 10873087, this.reduceMotion ? 3 : 8) : t.kind === "watcher" ? (this.spawnShockwaveRing(t.x, t.y, 16106577, 0.7), this.spawnBurst(t.x, 1.1, t.y, 16106577, 10)) : t.kind === "vent" ? this.spawnBurst(t.x, 0.3, t.y, 16747069, this.reduceMotion ? 3 : 9) : t.kind === "sweep" && !this.reduceMotion && st(this.pool, "water", { x: t.x, y: Qt, z: t.y, dx: 0, dz: 0, color: 12902107, intensity: 0.5, scale: 0.55 });
          break;
        case "ice_changed":
          this.reduceMotion || this.spawnBurst(t.x, 0.12, t.y, t.frozen ? 14412542 : 9684477, 4);
          break;
        case "brewed": {
          this.startGesture(t.actorId, "pour", { x: t.x, y: t.y, toX: t.x, toY: t.y, color: t.color }), this.brews.push({ x: t.x, y: t.y, parts: t.parts, color: new h.Color(t.color).getHex(), age: 0 });
          break;
        }
        case "gesture":
          this.startGesture(t.actorId, t.kind, t);
          break;
        case "chest_opened":
          this.reduceMotion ? this.chestGlintBurst(t.x, t.y) : this.chestOpenAnims.set(`${t.x},${t.y}`, { age: 0, speed: Math.min(2.5, this.animSpeed), glinted: !1 }), this.dustPuff(t.x, t.y, 6);
          break;
        case "item_pickup": {
          const e = /\bgold\b/i.test(t.itemName);
          t.gold && this.addFloater(`+${t.gold}`, "#f3cf74", t.x, 0.9, t.y, t.hoard ? 1.25 : 0.85), t.hoard && (this.spawnShockwaveRing(t.x, t.y, 15978356, 0.6), st(this.pool, "pickupGlint", { x: t.x, z: t.y, color: 16771496, intensity: 2 }));
          const s = t.rarity ?? 0, o = [15129803, 6280074, 6990335, 12946687, 16105546, 16743001][Math.min(5, s)], a = e ? 15978356 : o;
          st(this.pool, "pickupGlint", { x: t.x, z: t.y, color: a, intensity: e ? 1.2 : 0.8 + Math.max(0, s - 1) * 0.3 }), this.glowPulse(t.x, 0.3, t.y, a, 0.35 + Math.max(0, s - 1) * 0.12), s >= 2 && !e && (s >= 4 && this.spawnShockwaveRing(t.x, t.y, a, 0.5), this.addFloater(["", "", "Rare!", "Epic!", "Legendary!", "Mythic!"][s], `#${a.toString(16).padStart(6, "0")}`, t.x, 1.1, t.y, s >= 4 ? 1.1 : 0.9));
          break;
        }
        case "trap_triggered": {
          const s = { poison_dart: 8037194, fire: 15764028, alarm: 15123306, chilling: 10473702, toxic_vent: 7049018, gripping: 9141082 }[t.kind] ?? 13358561;
          this.spawnShockwaveRing(t.x, t.y, s, 0.35), this.dustPuff(t.x, t.y, 6), t.kind === "fire" ? st(this.pool, "trapFlames", { x: t.x, z: t.y, color: s }) : t.kind === "toxic_vent" ? st(this.pool, "trapFumes", { x: t.x, z: t.y, color: s }) : t.kind === "chilling" ? st(this.pool, "trapChill", { x: t.x, z: t.y, color: s }) : t.kind === "alarm" ? this.glowPulse(t.x, 0.6, t.y, s, 0.7) : st(this.pool, "trapSparks", { x: t.x, z: t.y, color: s }), this.triggerImpact(0.18, 0);
          break;
        }
        case "status_applied": {
          const e = r0(t.kind);
          if (!e) break;
          if (!this.floaters.some((o) => o.text === e.text && o.age < 0.6 && Math.abs(o.worldX - t.x) < 0.5 && Math.abs(o.worldZ - t.y) < 0.5) && (this.addFloater(e.text, e.color, t.x, 1.25, t.y, 0.72), !this.reduceMotion)) {
            const o = new h.Color(e.color).getHex(), a = this.particleQuality === "low" ? 0.35 : 0.7;
            t.kind === "burning" ? st(this.pool, "fire", { x: t.x, z: t.y, intensity: a }) : t.kind === "poison" || t.kind === "corrosion" ? st(this.pool, "poison", { x: t.x, z: t.y, intensity: a }) : t.kind === "paralysis" ? st(this.pool, "lightning", { x: t.x, z: t.y, intensity: a }) : t.kind === "slow" ? st(this.pool, "frost", { x: t.x, z: t.y, intensity: a }) : t.kind === "shielding" || t.kind === "magic_immunity" ? st(this.pool, "arcane", { x: t.x, z: t.y, intensity: a }) : t.kind === "invisibility" || t.kind === "terror" || t.kind === "blindness" ? st(this.pool, "shadow", { x: t.x, z: t.y, intensity: a }) : t.kind === "healing" ? st(this.pool, "holy", { x: t.x, z: t.y, intensity: a }) : t.kind === "bleeding" ? st(this.pool, "bleed", { x: t.x, z: t.y, y: -0.1, color: 10369076, intensity: this.particleQuality === "low" ? 0.5 : 0.85, scale: 0.7 }) : st(this.pool, "statusWisps", { x: t.x, z: t.y, color: o, intensity: this.particleQuality === "low" ? 0.5 : 1 });
          }
          break;
        }
        case "boss_attack": {
          const e = this.enemyVisuals.get(t.enemyId);
          e && t.pose && (e.release = { pose: t.pose, result: t.result, u: 0 }), t.result === "broken" ? (this.addFloater("Broken!", "#facc15", t.x, 1.5, t.y), this.spawnShockwaveRing(t.x, t.y, 16639626, 0.5), this.triggerImpact(0.6, 0.06)) : (t.pose === "slam" || t.pose === "swell" || t.pose === "charge") && (this.spawnShockwaveRing(t.x, t.y, 14078929, 0.7), this.triggerImpact(0.7, 0.06));
          break;
        }
        case "sconce_snuffed":
          st(this.pool, "shadow", { x: t.x, z: t.y, intensity: 0.8 });
          break;
        case "boss_fallen":
          this.spawnShockwaveRing(t.x, t.y, 16639626, 1.1), this.glowPulse(t.x, 0.8, t.y, 16767392, 1.6);
          break;
        case "boss_telegraph":
          if (t.pose && t.stage === 2) {
            this.addFloater(`${t.turns ?? 1}…`, "#fb923c", t.x, 1.4, t.y);
            break;
          }
          this.addFloater(t.label ? `${t.label}!` : t.stage === 2 ? "Smash!" : "Pumping up!", t.label ? "#fb923c" : "#39ff14", t.x, 1.4, t.y);
          break;
        case "state_updated":
          this.syncEntities(!1), this.updateTileVisibility();
          break;
      }
  }
  queueImpact(t, e, s) {
    this.pendingImpacts.enqueue(t, e, s);
  }
  /** Schedule presentation audio on the same clock as the visible strike. */
  scheduleAttackCue(t, e, s) {
    this.queueImpact(t, s, e);
  }
  /** When this attack's swing starts and its result shows, after its place in the exchange and any shot in the air. */
  attackTiming(t, e, s, o) {
    const a = performance.now();
    if (s) {
      const c = this.lastShot, d = a - c.at < 40 && Math.abs(c.x - t.x) < 0.5 && Math.abs(c.y - t.y) < 0.5;
      return { start: 0, from: 0, swingDelay: o.swingDelay, impactDelay: d ? c.lands : o.impactDelay };
    }
    const n = this.attackSequence.slotFor(t, a, this.animSpeed, this.reduceMotion || this.animSpeed > 2.5), r = n.again && n.delay > 0 ? be[e].impactAt * 0.72 : 0, l = r * be[e].duration / this.animSpeed;
    return { start: n.delay + l, from: r, swingDelay: o.swingDelay + n.delay, impactDelay: o.impactDelay + n.delay };
  }
  impactDueFor(t) {
    return this.pendingImpacts.remaining(t);
  }
  flushImpacts(t, e = !1) {
    this.pendingImpacts.flush(e);
  }
  /** A low puff of floor dust (sidesteps, whiffs, landings, doors). */
  dustPuff(t, e, s = 6, o = 9076592) {
    st(this.pool, "dust", { x: t, z: e, color: o, intensity: s / 6 });
  }
  visualFor(t) {
    const e = this.engine.state.hero.id;
    return t === "hero" || t === e ? this.heroVisual : this.allyVisuals.get(t) ?? this.enemyVisuals.get(t);
  }
  /** The authoritative tile of an actor (where the game says it is, not where its model has walked to yet). */
  tileOf(t, e) {
    const s = this.actorPositions.get(t === "hero" ? this.engine.state.hero.id : t);
    return s ? { x: s.targetX, z: s.targetZ } : e ? { x: e.root.position.x, z: e.root.position.z } : null;
  }
  isHeroId(t) {
    return t === "hero" || t === this.engine.state.hero.id || this.allyVisuals.has(t);
  }
  /** Resolve the world-space wand tip / bow nock / caster hand for projectile origination. */
  getProjectileOrigin(t, e, s, o, a) {
    if (t) {
      const n = o - e, r = a - s;
      (Math.abs(n) > 0.01 || Math.abs(r) > 0.01) && (t.body.rotation.y = Math.atan2(n, r)), t.root.updateMatrixWorld(!0);
      const l = t.body.getObjectByName("projectileTip") ?? t.body.getObjectByName("handTip");
      if (l) {
        const c = new h.Vector3();
        if (l.getWorldPosition(c), Number.isFinite(c.x) && Number.isFinite(c.y) && Number.isFinite(c.z))
          return c;
      }
      return new h.Vector3(t.root.position.x, t.root.position.y + 0.58, t.root.position.z);
    }
    return new h.Vector3(e, 0.58, s);
  }
  moveFor(t, e) {
    if (this.isHeroId(t)) {
      const a = t === "hero" || t === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(t) ?? null;
      if (!a && !e) return "unarmed";
      const n = /bow/i.test(a?.templateId ?? "");
      return c0(wo(a).family, e, n);
    }
    const s = this.enemyVisuals.get(t)?.kind ?? this.engine.getFloor().enemies.find((o) => o.id === t)?.kind ?? "";
    return no(s, e);
  }
  /**
   * How an attack event will be shown (move, timing, what was struck), so the sound layer can voice the same swing
   * at the same strike frame. Read-only; safe to call before or after the renderer handles the event.
   */
  describeAttack(t) {
    const e = this.visualFor(t.attackerId), s = this.visualFor(t.defenderId), o = this.tileOf(t.attackerId, e), a = this.tileOf(t.defenderId, s) ?? { x: t.x, z: t.y }, n = o ? Math.hypot(a.x - o.x, a.z - o.z) : 1, r = n > 1.6, l = this.moveFor(t.attackerId, r), c = this.isHeroId(t.defenderId), d = xo(t, { move: l, ranged: r, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: c, shielded: !1, projectileDuration: Ts(n) }), u = this.attackTiming(t, l, r, d), p = !this.isHeroId(t.attackerId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id, M = p ? null : g ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(t.attackerId) ?? null, m = p ? l === "bite" ? "natural" : l === "cast" ? "wand" : l === "draw" ? "bow" : l === "thrust" ? "spear" : l === "smash" ? "hammer" : "sword" : Sr(M?.templateId), x = c ? void 0 : this.engine.getFloor().enemies.find((L) => L.id === t.defenderId), v = c ? t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id ? this.engine.state.hero.hp : 1 : x?.hp ?? 1, y = t.hit && t.damage > 0 && v <= 0, T = M ? Fn(Bn(M)) : 0;
    return {
      move: l,
      ranged: r,
      impactDelay: u.impactDelay,
      swingDelay: u.swingDelay,
      defenderMaterial: c ? "flesh" : Ps(s?.kind ?? x?.kind ?? ""),
      defenderIsHero: c,
      attackerIsEnemy: p,
      attackerKind: p ? e?.kind ?? "" : "",
      weaponCategory: m,
      upgradeLevel: M?.level ?? 0,
      rarityRank: T,
      isLegendary: T >= 4,
      enchant: M?.enchant,
      distance: n,
      killingBlow: y,
      defenderKind: c ? void 0 : s?.kind ?? x?.kind
    };
  }
  /**
   * One authoritative attack, shown as a move: the attacker turns to the target, winds up, strikes and recovers; the
   * outcome the server/engine decided (hit, crit, block, miss, dodge) appears at the strike frame, never before.
   * Presentation only: nothing here waits on or feeds back into the game.
   */
  showAttack(t) {
    const e = this.visualFor(t.attackerId), s = this.tileOf(t.attackerId, e), o = s && ft(this.engine.getFloor(), s.x, s.z) ? e : void 0, a = this.visualFor(t.defenderId), n = t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id, r = this.isHeroId(t.defenderId), l = s, c = this.tileOf(t.defenderId, a) ?? { x: t.x, z: t.y };
    let d = 0, u = 0, p = 1;
    if (l) {
      const L = c.x - l.x, W = c.z - l.z;
      p = Math.hypot(L, W), p > 0.01 && (d = L / p, u = W / p);
    }
    const g = p > 1.6, M = this.moveFor(t.attackerId, g), m = be[M], x = n && this.engine.state.hero.shield > 0, v = xo(t, { move: M, ranged: g, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: r, shielded: x, projectileDuration: Ts(p) }), y = v.duration, T = this.attackTiming(t, M, g, v);
    if (o) {
      if (!this.reduceMotion) {
        const L = () => {
          o.lunge = { dx: d * m.reach, dz: u * m.reach, t: 1 - T.from, style: M, speed: 1 / y }, o.missed = !t.hit, o.jarred = !1;
        };
        T.start > 0 ? this.queueImpact(T.start, t.attackerId, L) : L();
      }
      if (o.aim = { yaw: Math.atan2(d, u), hold: T.start + y + 0.12 }, !g && !this.reduceMotion) {
        const W = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant;
        this.queueImpact(T.swingDelay, t.attackerId, () => {
          ft(this.engine.getFloor(), Math.round(o.root.position.x), Math.round(o.root.position.z)) && this.spawnTrail(o, d, u, M, v.outcome, r, W);
        });
      }
      if (o !== this.heroVisual && !this.allyVisuals.has(t.attackerId) && n && t.hit && t.damage > 0) {
        const L = o.root.position.x, W = o.root.position.z;
        this.queueImpact(T.impactDelay, void 0, () => {
          ft(this.engine.getFloor(), Math.round(L), Math.round(W)) && this.spawnShockwaveRing(L, W, 12080172, 0.3);
        });
      }
    }
    this.queueImpact(T.impactDelay, t.defenderId, () => this.showImpact(t, o, a, d, u, M, v.outcome, g, n));
  }
  showImpact(t, e, s, o, a, n, r, l, c) {
    if (!ft(this.engine.getFloor(), t.x, t.y)) return;
    const d = e ? this.tileOf(t.attackerId, e) : null;
    (!d || !ft(this.engine.getFloor(), d.x, d.z)) && (e = void 0, o = 0, a = 0), r !== "miss" && r !== "dodge" && this.waterImpact(t.x, t.y, r === "crit" ? 0.8 : r === "block" ? 0.35 : 0.5, o, a);
    const u = this.isHeroId(t.defenderId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant, M = zd(r), m = t.x - o * 0.28, x = t.y - a * 0.28;
    s && (!s.aim || s.aim.hold <= 0) && (s.aim = { yaw: Math.atan2(-o, -a), hold: 0.45 });
    const v = u ? "" : s?.kind ?? this.engine.getFloor().enemies.find((L) => L.id === t.defenderId)?.kind ?? "", y = u ? "flesh" : Ps(v), T = c ? this.engine.state.hero.maxHp : this.engine.getFloor().enemies.find((L) => L.id === t.defenderId)?.maxHp ?? 0;
    if (s && !u && !this.reduceMotion) {
      const L = r === "dodge" ? "miss" : r === "parry" ? "block" : r;
      s.react = { kind: L, t: 1, side: (Math.round(t.x * 3 + t.y) + t.defenderId.length) % 2 ? 1 : -1 };
    }
    if (e && !l && r === "block" && (e.jarred = !0), r === "hit" || r === "crit") {
      if (s) {
        s.hitFlash = 1;
        const w = Ad(t.damage, T, n, y, r === "crit"), _ = y === "stone" || y === "metal" ? 0.55 : 1;
        s.flinch = { dx: o * w, dz: a * w, t: 1, speed: r === "crit" ? 2.4 : 4.6, stagger: (r === "crit" ? 1.45 : 1) * _ }, s.lastHit = { x: o, z: a };
      }
      const L = fo(y), W = Math.round(L.count * (r === "crit" ? 1.6 : 1));
      if (this.combatParticles && L.shape === "spark") st(this.pool, "impactSparks", { x: m, z: x, dx: o, dz: a, color: L.color, intensity: W / 8 * this.combatParticleIntensity });
      else if (this.combatParticles && L.shape === "wisp") st(this.pool, "impactWisps", { x: t.x, z: t.y, color: L.color, intensity: W / 6 * this.combatParticleIntensity });
      else if (this.combatParticles && L.shape !== "spark" && L.shape !== "wisp") {
        const w = L.surface === "stone" ? "stoneImpact" : L.surface === "wood" ? "woodImpact" : L.surface === "crystal" ? "crystalImpact" : "impact";
        st(this.pool, w, { x: m, z: x, dx: o, dz: a, color: L.color, intensity: W / 8 * this.combatParticleIntensity });
      }
      if (this.combatParticles && !l && g) {
        const w = g === "blazing" ? "fire" : g === "chilling" ? "frost" : g === "shocking" ? "lightning" : g === "venomous" ? "poison" : g === "vampiric" ? "bleed" : g === "lucky" ? "holy" : null;
        w && st(this.pool, w, { x: m, z: x, dx: o, dz: a, intensity: 0.75 * this.combatParticleIntensity });
      }
      if ((L.shape === "blood" || L.shape === "splash") && this.spawnFloorSplat(t.x + o * 0.25, t.y + a * 0.25, L.shape === "splash" ? 4153130 : c ? 8001046 : 6231060), r === "crit") {
        this.combatParticles && st(this.pool, "critical", { x: m, y: 0.1, z: x, dx: o, dz: a, intensity: 0.55 * this.combatParticleIntensity }), this.spawnShockwaveRing(t.x, t.y, 16638023, 0.34), this.combatFlashes && this.lightPool.spawn(t.x, 0.65, t.y, 16638023, 1.5, 3.2, 0.24);
        const w = Hs({ hit: !0, crit: !0, damage: t.damage, maxHp: T, defenderIsHero: c, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.5, w);
      } else if (c) {
        const w = Hs({ hit: !0, crit: !1, damage: t.damage, maxHp: T, defenderIsHero: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.3, w);
      } else if (t.surprise) {
        const w = Hs({ hit: !0, crit: !1, damage: t.damage, maxHp: T, surprise: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.36, w);
      }
    } else if (r === "block")
      s && (s.blockT = 1, s.flinch = { dx: o * 0.06, dz: a * 0.06, t: 1, speed: 6 }), this.combatParticles && st(this.pool, "block", { x: m, y: 0.08, z: x, dx: -o, dz: -a, intensity: this.combatParticleIntensity }), this.combatFlashes && c && this.engine.state.hero.shield > 0 && (this.shieldFlare = 1);
    else {
      const L = (t.defenderId.length + Math.round(t.x * 3 + t.y)) % 2 ? 1 : -1;
      s && r === "dodge" ? s.dodge = { px: -a * L, pz: o * L, t: 1 } : s && M.defenderTilt === 0 && (s.dodge = { px: -a * L * 0.5, pz: o * L * 0.5, t: 1 }), this.combatParticles && this.dustPuff(t.x - a * L * 0.2, t.y + o * L * 0.2, 5 * this.combatParticleIntensity);
    }
    if (r === "dodge") this.addFloater("Dodged", "#9cc9e0", t.x, 0.95, t.y, 0.95, "miss");
    else if (r === "miss") this.addFloater("Miss", "#8f949c", t.x, 0.9, t.y, 0.85, "miss");
    else if (r === "block" && t.damage <= 0) this.addFloater(u ? "Blocked" : "No harm", u ? "#9cc9e0" : "#a8a29e", t.x, 0.95, t.y, 0.9, "block");
    else {
      const L = c ? this.engine.state.hero.maxHp : this.engine.getFloor()?.enemies.find((X) => X.id === t.defenderId)?.maxHp ?? 0, W = L > 0 ? Math.min(1, t.damage / L) : 0, w = (t.crit ? 1.45 : t.surprise ? 1.3 : 1) * (1 + W * 0.6);
      if (t.graze) {
        this.addFloater(`Graze ${t.damage}`, u ? "#d39a8f" : "#c9c2b4", t.x, 0.92, t.y, 0.82);
        return;
      }
      const _ = t.crit ? `Crit ${t.damage}!` : t.surprise ? `${t.damage}!` : `${t.damage}`, I = n === "cast" || l && n === "flick", A = u ? "#f87171" : t.crit ? "#fde047" : I ? "#c4b5fd" : t.surprise ? "#facc15" : "#f5efe6", D = t.crit ? "crit" : u ? "hurt" : I ? "magic" : "hit";
      this.addFloater(_, A, t.x, 0.95, t.y, w, D);
    }
  }
  /** A restrained weapon trail per move: a flat sweep for swords, a vertical arc for smashes, a streak for stabs. */
  spawnTrail(t, e, s, o, a, n, r) {
    if (o === "draw" || o === "flick" || o === "cast") return;
    const l = a === "crit", c = Po(r, l, n), d = a === "miss" || a === "dodge" ? 0.28 : l ? 0.72 : 0.5, u = t.root.position.x, p = t.root.position.z;
    let g;
    if (o === "arc" || o === "lunge")
      g = ro(c), g.position.set(u + e * 0.44, 0.55, p + s * 0.44), g.rotation.z = -Math.atan2(s, e);
    else if (o === "smash")
      g = ro(c), g.rotation.order = "YXZ", g.rotation.set(0, Math.atan2(-s, e), 0), g.position.set(u + e * 0.18, 0.5, p + s * 0.18);
    else if (o === "bite") {
      g = new h.Mesh(
        new h.PlaneGeometry(0.42, 0.035),
        new h.MeshBasicMaterial({ color: c, transparent: !0, opacity: d, depthWrite: !1, side: h.DoubleSide })
      );
      for (const x of [-0.09, 0.09]) {
        const v = new h.Mesh(g.geometry.clone(), g.material.clone());
        v.position.set(0, x, 0), g.add(v);
      }
      g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2 + 0.5, Math.atan2(e, s) + Math.PI / 2, 0), g.position.set(u + e * 0.62, 0.42, p + s * 0.62);
    } else
      g = new h.Mesh(
        new h.PlaneGeometry(0.62, 0.05),
        new h.MeshBasicMaterial({ color: c, transparent: !0, opacity: d, depthWrite: !1, side: h.DoubleSide })
      ), g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2, Math.atan2(e, s) + Math.PI / 2, 0), g.position.set(u + e * 0.6, 0.55, p + s * 0.6);
    g.material.opacity = d, this.fxGroup.add(g);
    const M = g.rotation.z, m = o === "arc" || o === "lunge" ? -0.65 : o === "smash" ? 0.35 : 0;
    this.slashes.push({ mesh: g, age: 0, duration: (o === "smash" ? 0.26 : 0.2) / Math.min(2.5, this.animSpeed), alpha: d, sweepBaseZ: M, sweepZ: m });
  }
  /** A death that matches the body: fall away from the killing blow, slump, crumble or fade. */
  showDeath(t) {
    if (!ft(this.engine.getFloor(), t.x, t.y)) return;
    if (this.waterImpact(t.x, t.y, t.isBoss ? 1.4 : 0.95), t.isHero) {
      this.combatParticles && st(this.pool, "heroDeath", { x: t.x, z: t.y, intensity: this.combatParticleIntensity }), this.triggerImpact(0.75, 0.075);
      return;
    }
    const e = this.enemyVisuals.get(t.actorId), s = e?.kind ?? this.engine.getFloor().enemies.find((l) => l.id === t.actorId)?.kind ?? "", o = d0(s), a = o.style, n = fo(Ps(s));
    let r = e?.lastHit;
    if (!r) {
      const l = this.heroVisual.root.position, c = t.x - l.x, d = t.y - l.z, u = Math.hypot(c, d) || 1;
      r = { x: c / u, z: d / u };
    }
    if (this.combatParticles)
      if (o.particleKind === "bone_scatter") {
        st(this.pool, "deathCrumble", { x: t.x, z: t.y, color: 15197668, intensity: (t.isBoss ? 1.8 : 1.1) * this.combatParticleIntensity });
        for (let l = 0; l < 8; l++) {
          const c = l / 8 * Math.PI * 2 + Math.random() * 0.4, d = 1.2 + Math.random() * 1.4;
          this.pool.emit(t.x, 0.38, t.y, Math.cos(c) * d, 1.4 + Math.random() * 1.1, Math.sin(c) * d, l % 2 === 0 ? 15197668 : 14078929, 0.055, 0.52, 9.2, { shape: "chip" });
        }
        this.dustPuff(t.x, t.y, 6 * this.combatParticleIntensity);
      } else if (o.particleKind === "spark_short") {
        st(this.pool, "deathCrumble", { x: t.x, z: t.y, color: 6583435, intensity: this.combatParticleIntensity });
        for (let l = 0; l < 10; l++) {
          const c = Math.random() * Math.PI * 2, d = 1.6 + Math.random() * 1.8;
          this.pool.emit(t.x, 0.45, t.y, Math.cos(c) * d, 1.2 + Math.random() * 1.4, Math.sin(c) * d, l % 2 === 0 ? 16707722 : 3718648, 0.05, 0.32, 4.5, { shape: "spark" });
        }
      } else if (o.particleKind === "shadow_wisp") {
        st(this.pool, "deathDissolve", { x: t.x, z: t.y, color: 4988309, intensity: (t.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity });
        for (let l = 0; l < 8; l++) {
          const c = l / 8 * Math.PI * 2;
          this.pool.emit(t.x + Math.cos(c) * 0.16, 0.25 + Math.random() * 0.35, t.y + Math.sin(c) * 0.16, Math.cos(c) * 0.22, 0.8 + Math.random() * 0.6, Math.sin(c) * 0.22, l % 2 === 0 ? 7153881 : 1973067, 0.11, 0.75, -0.6, { shape: "soft", sizeCurve: "expand", turbulence: 0.3, opacity: 0.65 });
        }
      } else a === "dissolve" ? st(this.pool, "deathDissolve", { x: t.x, z: t.y, color: n.color, intensity: (t.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity }) : a === "crumble" ? (st(this.pool, "deathCrumble", { x: t.x, z: t.y, color: n.color, intensity: (t.isBoss ? 1.8 : 1) * this.combatParticleIntensity }), this.dustPuff(t.x, t.y, 8 * this.combatParticleIntensity)) : a === "collapse" ? st(this.pool, "deathCollapse", { x: t.x, z: t.y, color: n.color, intensity: this.combatParticleIntensity }) : a === "topple" && st(this.pool, "deathFall", { x: t.x, z: t.y, dx: r.x, dz: r.z, color: n.color, intensity: (t.isBoss ? 2 : 1) * this.combatParticleIntensity });
    if (t.isBoss && this.spawnShockwaveRing(t.x, t.y, 12747834, 0.6), e) {
      this.enemyVisuals.delete(t.actorId), this.actorPositions.delete(t.actorId);
      for (const c of [e.hpBarBg, e.statusRing, e.sleepSprite, e.telegraphRing, e.alertSprite, e.intentSprite, e.windupOrb, e.eliteRing, e.allyRing])
        c && (c.visible = !1);
      const l = Math.atan2(r.x, r.z);
      e.root.rotation.order = "YXZ", this.dyingActors.push({
        root: e.root,
        body: e.body,
        joints: e.joints,
        baseScale: e.baseScale,
        age: 0,
        duration: u0(a, !!t.isBoss) / Math.min(2.5, this.animSpeed),
        fallDir: Math.random() < 0.5 ? 1 : -1,
        style: a,
        yaw: l,
        bodyYaw: e.body.rotation.y,
        startX: e.root.position.x,
        startZ: e.root.position.z,
        dust: a !== "dissolve",
        settled: !1
      });
    }
    this.triggerImpact(t.isBoss ? 0.9 : 0.3, t.isBoss ? 0.09 : 0.045);
  }
  /** The light and glints of a chest giving up its loot: brief, so an emptied chest is left dark. */
  chestGlintBurst(t, e) {
    this.glowPulse(t, 0.42, e, 15843965, 0.75), st(this.pool, "chestGlint", { x: t, z: e });
  }
  glowPulse(t, e, s, o, a) {
    this.glowPulses.length > 12 && this.glowPulses.shift(), this.glowPulses.push({ x: t, y: e, z: s, c: new h.Color(o), born: this.elapsed, life: 0.6, size: a }), this.poke();
  }
  /** Arriving on a new floor: a settle of dust around the hero's boots, so the cut reads as a step down. */
  arrivalFx() {
    const t = this.engine.state.hero;
    this.dustPuff(t.x, t.y, 8), this.startGesture(t.id, "land");
  }
  /** Begin something done with the hands. A new one replaces the last; nothing waits for it. */
  startGesture(t, e, s) {
    const o = t === this.engine.state.hero.id ? this.heroVisual : this.allyVisuals.get(t);
    if (!o) return;
    this.endGesture(o), s?.toX !== void 0 && s.toY !== void 0 && (s.toX !== s.x || s.toY !== s.y) && (o.aim = { yaw: Math.atan2(s.toX - s.x, s.toY - s.y), hold: Pi[e] });
    const a = Fd(e, s?.color);
    a && o.body.add(a), o.gesture = { kind: e, t: 0, prop: a ?? void 0 };
  }
  endGesture(t) {
    t.gesture?.prop?.removeFromParent(), t.gesture = void 0;
  }
  /** One end of a teleport, kept inside its own tile. */
  jumpFx(t, e, s) {
    ft(this.engine.getFloor(), t, e) && (s && (this.onWater(t, e) ? this.waterImpact(t, e, 0.8) : this.ripple(t, e, 0.42, 0.05)), st(this.pool, "arcane", { x: t, z: e, intensity: s ? 0.9 : 0.45, scale: s ? 0.7 : 0.45 }));
  }
  addFloater(t, e, s, o, a, n = 1, r = "info") {
    const l = this.floaters.filter((g) => g.age < 0.5 && Math.abs(g.worldX - s) < 0.5 && Math.abs(g.worldZ - a) < 0.5), c = l.length, d = t.length > 4 || l.some((g) => g.text.length > 4), u = c === 0 || d ? 0 : (c % 2 ? 1 : -1) * Math.ceil(c / 2) * 18, p = d ? Math.min(c, 4) * 22 : 0;
    this.floaters.push({
      id: this.floaterSeq++,
      text: t,
      color: e,
      worldX: s,
      worldY: o,
      worldZ: a,
      age: 0,
      duration: n > 1.3 ? 1.15 : 0.95,
      scale: n,
      drift: u,
      lift: p,
      kind: r
    });
  }
  spawnFloorSplat(t, e, s) {
    if (this.onWater(t, e)) return;
    if (this.floorSplats.length >= 24) {
      const n = this.floorSplats.shift();
      n && (this.fxGroup.remove(n.mesh), n.mesh.geometry.dispose(), n.mesh.material.dispose());
    }
    const o = 0.16 + Math.random() * 0.14, a = new h.Mesh(
      new h.CircleGeometry(o, 7),
      new h.MeshBasicMaterial({ color: s, transparent: !0, opacity: 0.55, depthWrite: !1 })
    );
    a.rotation.x = -Math.PI / 2, a.position.set(t + (Math.random() - 0.5) * 0.3, 0.018, e + (Math.random() - 0.5) * 0.3), this.fxGroup.add(a), this.floorSplats.push({ mesh: a, age: 0, life: 6 });
  }
  setHeroCloak(t) {
    this.heroCloak = t;
  }
  concludeMood(t) {
    this.mood = t, this.moodIn = t && this.reduceMotion ? 1 : 0;
  }
  applyMood(t) {
    if (!this.mood) return;
    const e = ht.MOODS[this.mood];
    this.moodIn = Math.min(1, this.moodIn + t / 3);
    const s = this.moodIn * this.moodIn * (3 - 2 * this.moodIn);
    this.hemiLight.color.lerp(this.moodTint.setHex(e.tint), s * e.by), this.hemiLight.intensity *= 1 + (e.hemi - 1) * s, this.heroLight.intensity *= 1 + (e.hero - 1) * s, this.bounceLight.intensity *= 1 + (Math.min(1, e.hero) - 1) * s;
  }
  /** Victory: a few seconds of gold/white ember volleys around the hero (polish plan phase 3 juice). */
  celebrate(t = 3.6) {
    if (this.reduceMotion) {
      const e = this.engine.state.hero;
      this.spawnBurst(e.x, 0.9, e.y, 16436245, 30);
      return;
    }
    this.celebrateLeft = t, this.celebrateNext = 0;
  }
  updateCelebration(t) {
    if (this.celebrateLeft <= 0 || (this.celebrateLeft -= t, this.celebrateNext -= t, this.celebrateNext > 0)) return;
    this.celebrateNext = 0.16;
    const e = this.engine.state.hero, s = [16436245, 16774092, 16347926, 16639626, 16777215];
    for (let o = 0; o < 2; o++) {
      const a = Math.random() * Math.PI * 2, n = 0.6 + Math.random() * 1.6;
      this.spawnBurst(e.x + Math.cos(a) * n, 1.1 + Math.random() * 1.2, e.y + Math.sin(a) * n, s[Math.random() * s.length | 0], 14);
    }
  }
  spawnBurst(t, e, s, o, a) {
    this.pool.burst(t, e, s, o, a);
  }
  /** Stone near a region's border has begun to take the other region's colour. Reads and writes tmpColor. */
  stainStone(t, e) {
    const s = this.stain?.at(t, e) ?? 0;
    if (s <= 0) return;
    const [o, a, n] = this.stain.stain;
    this.tmpColor.setRGB(this.tmpColor.r * (1 + (o - 1) * s), this.tmpColor.g * (1 + (a - 1) * s), this.tmpColor.b * (1 + (n - 1) * s));
  }
  clearGroup(t) {
    for (; t.children.length > 0; ) {
      const e = t.children[0];
      t.remove(e), Tt(e);
    }
  }
  captureTerrain() {
    if (!this.visualFloor || this.visualViewerId !== this.engine.state.hero.id || !this.visualTileTypes.length) return null;
    const t = [];
    for (let s = 0; s < this.waterCoords.length; s++) {
      const o = this.waterDepthSeen[s];
      o > 0 && t.push([this.waterCoords[s].idx, o]);
    }
    const e = this.shoreCoords.filter((s) => s.remembered).map((s) => [s.idx, s.neighbour, s.lava]);
    return { ...this.visualFloor, types: Array.from(this.visualTileTypes), depths: t, shores: e };
  }
  rememberTerrain() {
    if (!this.soloTerrainMemory) return;
    const t = this.captureTerrain();
    t && this.terrainMemory.set(t.depth, t);
  }
  /** A snapshot is saved only with the corresponding local solo checkpoint. */
  exportTerrainMemory(t) {
    return !this.soloTerrainMemory || this.engine !== t ? null : (this.rememberTerrain(), {
      version: 1,
      runSeed: this.engine.state.config.seed,
      viewerId: this.engine.state.hero.id,
      floors: Array.from(this.terrainMemory.values(), (e) => ({
        ...e,
        types: [...e.types],
        depths: e.depths?.map((s) => [...s]),
        shores: e.shores?.map((s) => [...s])
      }))
    });
  }
  importTerrainMemory(t) {
    if (!this.soloTerrainMemory) return;
    const e = ah(t, this.engine.state);
    this.terrainMemory.clear();
    for (const a of e) this.terrainMemory.set(a.depth, a);
    const s = this.engine.getFloor(), o = this.terrainMemory.get(s.depth);
    !o || o.seed !== s.seed || o.width !== s.width || o.height !== s.height || (this.visualFloor = null, this.builtDepth = -1, this.rebuildFloor(), this.poke());
  }
  /**
   * Builds instanced static dungeon geometry (walls, floors, water) for the current floor.
   */
  rebuildFloor() {
    const t = this.engine.getFloor();
    if (this.builtDepth === t.depth && this.builtFloorSeed === t.seed && this.wallInst) {
      this.updateTileVisibility();
      return;
    }
    const e = this.visualFloor?.depth === t.depth && this.visualFloor.seed === t.seed && this.visualFloor.width === t.width && this.visualFloor.height === t.height, s = e ? this.captureTerrain() : null;
    this.rememberTerrain(), this.builtDepth = t.depth, this.builtFloorSeed = t.seed, this.visualFloor = { depth: t.depth, seed: t.seed, width: t.width, height: t.height }, e || (this.resetProps(), this.scorchTiles.clear());
    const o = $s[t.region];
    this.builtRegion !== t.region && (this.textures.dispose(), this.textures = Lo(t.region), this.builtRegion = t.region);
    const a = t.depth >= 18 ? Math.min(1, (t.depth - 17) / 8) : 0, n = new h.Color(o.bgHex), r = new h.Color(o.fogHex);
    if (a > 0) {
      const P = new h.Color(2494476);
      n.lerp(P, a * 0.35), r.lerp(P, a * 0.4);
    }
    this.scene.background = n, this.scene.fog = new h.Fog(r.getHex(), 38, 62), this.hemiLight.color.setHex(o.ambientSky), this.hemiLight.groundColor.setHex(o.ambientGround), a > 0 && this.hemiLight.groundColor.lerp(new h.Color(5382676), a * 0.35), this.dirLight.color.setHex(o.dirHex), this.rimLight.color.setHex(Ai[t.region].rim), this.stain = Dl(t), this.clearGroup(this.worldGroup), this.torchLights = [], this.wallCoords = [], this.floorCoords = [], this.waterCoords = [], this.wadingPropCoords = [], this.inPool = new Uint8Array(t.tiles.length), this.waterDepthSeen = new Float32Array(0), this.waterTileMemory = new Uint8Array(t.tiles.length), this.visualTopology = new Uint8Array(t.tiles.length), this.visualTileTypes = new Uint8Array(t.tiles.length);
    const l = s ?? (this.soloTerrainMemory && this.visualViewerId === this.engine.state.hero.id ? this.terrainMemory.get(t.depth) : void 0), c = l && l.seed === t.seed && l.width === t.width && l.height === t.height ? l : void 0;
    if (c)
      for (let P = 0; P < t.tiles.length; P++) {
        const R = t.tiles[P].explored ? c.types[P] : 0;
        if (!R) continue;
        const B = R - 1;
        this.visualTileTypes[P] = R, this.visualTopology[P] = Ha(B) ? 3 : ti(B) ? 2 : 1, this.waterTileMemory[P] = B === F.Water ? 2 : 1;
      }
    this.lavaCoords = [], this.builtTerrainMask = new Uint8Array(t.tiles.length);
    for (let P = 0; P < t.height; P++)
      for (let R = 0; R < t.width; R++) {
        const B = P * t.width + R, E = t.tiles[B].type, z = ns(E) | ns((this.visualTileTypes[B] || 0) - 1);
        if (this.builtTerrainMask[B] = z, z & 1) {
          const N = (R * 2654435761 ^ P * 40503 ^ t.depth * 97) >>> 0;
          this.wallCoords.push({ x: R, y: P, idx: B, h: 1.12 * (0.965 + (N >>> 3) % 9 * 9e-3), tint: 0.9 + (N >>> 7) % 8 * 0.018, crumb: !1, cw: 1.05, cd: 1.05, cox: 0, coz: 0 });
        }
        z & 2 ? this.waterCoords.push({ x: R, y: P, idx: B }) : Vo((N, K) => t.tiles[K * t.width + N]?.type ?? -1, R, P) && this.wadingPropCoords.push({ x: R, y: P, idx: B }), z & 4 && this.lavaCoords.push({ x: R, y: P, idx: B }), z & 8 && this.floorCoords.push({ x: R, y: P, idx: B });
      }
    this.wallScales = new Float32Array(this.wallCoords.length).fill(1), this.wallCutawayKey = "", this.wallCutawaySettled = !1, this.ambientMotes.length > 0 && (this.emberHex = o.torchHex);
    const d = Ai[t.region];
    this.memoryLift = d.memoryLift ?? 1, this.hemiLight.intensity = d.hemi ?? 0.92, this.hemiBase.sky.copy(this.hemiLight.color), this.hemiBase.ground.copy(this.hemiLight.groundColor), this.hemiBase.intensity = this.hemiLight.intensity;
    const u = e1(1.005, 1.12, 1.005), p = new h.MeshStandardMaterial({
      map: this.textures.wall,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.95, 0.95),
      roughnessMap: this.textures.wallRoughness,
      roughness: d.wallRough,
      metalness: d.wallMetal
    });
    this.veinMats = [], this.seamPulse = null, d.wallVeins && this.textures.veins && (this.seamPulse = s1(p, this.textures.veins));
    const g = [
      p,
      // Recessed cut-stone cap darker than walkable floors so room boundaries and wall height pop cleanly.
      // Share wallRoughness so wall sides, caps, coping, and pilasters compile to one instanced PBR program.
      new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new h.Vector2(0.5, 0.5),
        roughnessMap: this.textures.wallRoughness,
        color: d.capColor,
        roughness: d.capMetal > 0 ? 0.48 : 0.96,
        metalness: d.capMetal
      })
    ];
    this.wallInst = new ge(u, g, Math.max(1, this.wallCoords.length)), this.wallInst.castShadow = !0, this.wallInst.receiveShadow = !0, this.wallInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallInst), this.wallPillarCoords = [], this.wallNicheCoords = [];
    const M = (P, R) => {
      if (P < 0 || R < 0 || P >= t.width || R >= t.height) return !0;
      const B = t.tiles[R * t.width + P].type;
      return B === F.Wall || B === F.DoorSecret;
    }, m = (P, R) => {
      if (P < 0 || R < 0 || P >= t.width || R >= t.height) return !1;
      const B = t.tiles[R * t.width + P].type;
      return B === F.DoorClosed || B === F.DoorOpen || B === F.DoorLocked;
    }, x = (P, R) => {
      if (P < 0 || R < 0 || P >= t.width || R >= t.height) return !1;
      const B = t.tiles[R * t.width + P].type;
      return B !== F.Wall && B !== F.DoorSecret && B !== F.Void && B !== F.Chasm;
    };
    for (const P of this.wallCoords) {
      const { x: R, y: B, idx: E } = P, z = M(R, B - 1), N = M(R, B + 1), K = M(R + 1, B), J = M(R - 1, B), lt = (z ? 1 : 0) + (N ? 1 : 0) + (K ? 1 : 0) + (J ? 1 : 0), vt = m(R, B - 1) || m(R, B + 1) || m(R + 1, B) || m(R - 1, B), ct = lt === 2 && !(z && N || K && J), mt = lt <= 1, gt = lt === 3;
      {
        const xt = (ye) => ye ? 0.5 : 0.525, Pt = xt(J), it = xt(K), Dt = xt(z), Gt = xt(N);
        P.cw = Pt + it, P.cd = Dt + Gt, P.cox = (it - Pt) / 2, P.coz = (Gt - Dt) / 2;
      }
      {
        const xt = (R * 19349663 ^ B * 83492791 ^ t.depth * 31) >>> 0;
        lt === 2 && !ct && !vt && xt % 9 === 0 && (P.crumb = !0, P.h = 1.12 * (0.8 + (xt >>> 5) % 4 * 0.035)), [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([it, Dt]) => {
          const Gt = R + it, ye = B + Dt;
          return Gt >= 0 && ye >= 0 && Gt < t.width && ye < t.height && je(t.tiles[ye * t.width + Gt].type) === F.Water;
        }) && (P.tint *= 0.84);
      }
      const St = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([xt, Pt]) => x(R + xt, B + Pt));
      (ct || mt || gt || vt) && St ? this.wallPillarCoords.push({ x: R, y: B, wx: R, wz: B, idx: E, top: P.h }) : lt === 2 && ((R * 73856093 ^ B * 19349663 ^ t.depth * 2654435761) >>> 0) % 7 === 0 && (K && J && x(R, B + 1) ? this.wallNicheCoords.push({ x: R, y: B, wx: R, wz: B + 0.48, idx: E, rotY: 0 }) : K && J && x(R, B - 1) ? this.wallNicheCoords.push({ x: R, y: B, wx: R, wz: B - 0.48, idx: E, rotY: Math.PI }) : z && N && x(R + 1, B) ? this.wallNicheCoords.push({ x: R, y: B, wx: R + 0.48, wz: B, idx: E, rotY: Math.PI / 2 }) : z && N && x(R - 1, B) && this.wallNicheCoords.push({ x: R, y: B, wx: R - 0.48, wz: B, idx: E, rotY: -Math.PI / 2 }));
    }
    const v = new h.MeshStandardMaterial({
      map: this.textures.wallTop,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.55, 0.55),
      roughnessMap: this.textures.wallRoughness,
      color: d.capMetal > 0 ? d.capColor : 10134688,
      roughness: d.capMetal > 0 ? 0.5 : 0.95,
      metalness: d.capMetal
    });
    {
      const P = new V(1.05, 0.075, 1.05), R = new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new h.Vector2(0.7, 0.7),
        roughnessMap: this.textures.wallRoughness,
        color: d.capMetal > 0 ? d.capColor : 9410194,
        roughness: d.capMetal > 0 ? 0.5 : 0.98,
        metalness: d.capMetal
      });
      this.wallCapInst = new ge(P, R, Math.max(1, this.wallCoords.length)), this.wallCapInst.castShadow = !0, this.wallCapInst.receiveShadow = !0, this.wallCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallCapInst);
    }
    if (this.wallPillarCoords.length > 0) {
      const P = new V(0.3, 1.3, 0.3);
      this.wallPillarInst = new ge(P, v, this.wallPillarCoords.length), this.wallPillarInst.castShadow = !0, this.wallPillarInst.receiveShadow = !0, this.wallPillarInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarInst), this.wallPillarCapInst = new ge(new V(0.38, 0.07, 0.38), v, this.wallPillarCoords.length), this.wallPillarCapInst.castShadow = !0, this.wallPillarCapInst.receiveShadow = !0, this.wallPillarCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarCapInst);
    } else
      this.wallPillarInst = null, this.wallPillarCapInst = null;
    if (this.wallNicheCoords.length > 0) {
      const P = pc(), R = new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.94, metalness: 0.03 });
      this.wallNicheInst = new ge(P, R, this.wallNicheCoords.length), this.wallNicheInst.receiveShadow = !0, this.wallNicheInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallNicheInst);
    } else
      this.wallNicheInst = null;
    const y = new h.BoxGeometry(1, 0.14, 1), T = new h.ExtrudeGeometry(
      (() => {
        const P = new h.Shape(), R = 0.485;
        return P.moveTo(-R, -R), P.lineTo(R, -R), P.lineTo(R, R), P.lineTo(-R, R), P.closePath(), P;
      })(),
      { depth: 0.11, bevelEnabled: !0, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 }
    );
    T.rotateX(Math.PI / 2), T.translate(0, 0.055, 0), y.dispose();
    const L = this.textures.floorVariants.length;
    this.floorBuckets = Array.from({ length: L }, () => []);
    for (const P of this.floorCoords) {
      const R = (P.x * 73856093 ^ P.y * 19349663 ^ t.depth * 83492791) >>> 0, B = R % L, E = (R >>> 4 & 3) * (Math.PI / 2), z = 0.93 + (R >>> 8 & 15) / 15 * 0.14;
      this.floorBuckets[B].push({ ...P, rot: E, tint: z });
    }
    this.floorInsts = [], this.tileLight?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.wallOcclusion = Vh(t.width, t.height), this.wallOcclusionUniforms.uWallOcclusion.value = this.wallOcclusion.texture, this.tileLight = Gl(t.width, t.height), this.vision?.texture.dispose(), this.vision = gh(t.width, t.height), this.visionInstant = !0, this.lightOcclusion.setVision(this.vision.texture, Mh(this.memoryLift), this.scene.background instanceof h.Color ? this.scene.background : void 0), this.tileLightUniforms.uTileLight.value = this.tileLight.texture, this.tileLightUniforms.uTileSize.value.set(t.width, t.height);
    for (let P = 0; P < L; P++) {
      const R = this.floorBuckets[P];
      if (R.length === 0) continue;
      const B = new h.MeshStandardMaterial({
        map: this.textures.floorVariants[P],
        normalMap: this.textures.floorNormalVariants[this.textureDetail === "detailed" ? P : 0],
        normalScale: new h.Vector2(0.75, 0.75),
        roughnessMap: this.textures.floorRoughnessVariants[this.textureDetail === "detailed" ? P : 0],
        roughness: d.floorRough,
        metalness: Math.min(0.1, d.floorMetal),
        // only some flagstones carry the glowing veins, so a whole floor doesn't read as one repeated texture
        ...d.floorVeins && this.textures.veins && P % 3 === 0 ? { emissiveMap: this.textures.veins, emissive: new h.Color(16777215), emissiveIntensity: 0.75 } : {}
      });
      d.floorVeins && this.textures.veins && P % 3 === 0 && this.veinMats.push(B), Ui(B, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length > 0 && Kl(B, this.waterUniforms);
      const E = new ge(T, B, R.length);
      E.receiveShadow = !0, E.userData.variantIdx = P, this.worldGroup.add(E), this.floorInsts.push(E);
    }
    this.waterDepthSeen = new Float32Array(this.waterCoords.length);
    const W = new Map(c?.depths ?? []);
    for (let P = 0; P < this.waterCoords.length; P++) this.waterDepthSeen[P] = W.get(this.waterCoords[P].idx) ?? 0;
    if (this.waterField?.texture.dispose(), this.waterField = null, this.waterUniforms.uWaterField.value = null, this.waterRings.clear(), this.bankCoords = [], this.bankInst = null, this.waterInst = null, this.waterCoords.length > 0) {
      this.waterField = Wl(t.width, t.height), this.waterUniforms.uWaterField.value = this.waterField.texture, this.waterUniforms.uWaterSize.value.set(t.width, t.height), this.waterUniforms.uWaterNormal.value = this.textures.waterNormal, this.waterUniforms.uWaterBed.value = this.textures.floorVariants[1] ?? null;
      const P = new h.PlaneGeometry(1, 1, 3, 3);
      P.rotateX(-Math.PI / 2), this.waterInst = new ge(P, Yl(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length + this.wadingPropCoords.length), this.waterInst.receiveShadow = !0, this.worldGroup.add(this.waterInst);
      for (const { x: R, y: B, idx: E } of [...this.waterCoords, ...this.wadingPropCoords])
        for (const [z, N] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const K = R + z, J = B + N;
          K < 0 || J < 0 || K >= t.width || J >= t.height || (this.tmpObj.position.set(R + z * 0.5, 0, B + N * 0.5), this.tmpObj.rotation.set(0, Math.atan2(-z, -N), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.bankCoords.push({ idx: E, neighbour: J * t.width + K, m: this.tmpObj.matrix.clone() }));
        }
      this.tmpObj.rotation.set(0, 0, 0), this.bankInst = new h.InstancedMesh(ql(), Zl(this.waterUniforms.uWaterBed.value, this.tileLightUniforms), this.bankCoords.length), this.bankInst.name = "water:banks", this.bankInst.count = 0, this.bankInst.frustumCulled = !1, this.bankInst.receiveShadow = !0, this.worldGroup.add(this.bankInst);
    }
    if (this.lavaMask?.texture.dispose(), this.lavaMask = null, this.lavaBake = new Float32Array(t.tiles.length), this.featureGlowKnown = -1, this.lavaTint.set(Sa[t.region]?.hex ?? 16747068), this.lavaCoords.length > 0 && (this.lavaMask = o1(t.width, t.height), this.lavaUniforms.uLavaMask.value = this.lavaMask.texture, this.lavaUniforms.uLavaSize.value.set(t.width, t.height)), this.lavaCoords.length > 0) {
      const P = new h.BoxGeometry(1, 0.08, 1), R = r1(this.lavaUniforms);
      this.lavaInst = new ge(P, R, this.lavaCoords.length), this.lavaInst.receiveShadow = !0, this.worldGroup.add(this.lavaInst);
    } else
      this.lavaInst = null;
    this.shoreCoords = [], this.shoreInst = null;
    const w = [], _ = new Map((c?.shores ?? []).map(([P, R, B]) => [`${P}:${R}`, B])), I = /* @__PURE__ */ new Set();
    for (const { x: P, y: R, idx: B } of [...this.waterCoords, ...this.lavaCoords]) {
      if (I.has(B)) continue;
      I.add(B);
      const E = this.visualTileTypes[B] ? this.visualTileTypes[B] === F.Lava + 1 : t.tiles[B].type === F.Lava;
      for (const z of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0]
      ]) {
        const N = P + z[0], K = R + z[1];
        if (N < 0 || K < 0 || N >= t.width || K >= t.height) continue;
        this.tmpObj.position.set(P + z[0] * 0.37, -0.012, R + z[1] * 0.37), this.tmpObj.rotation.set(0, Math.atan2(z[0], z[1]), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), w.push(this.tmpObj.matrix.clone());
        const J = K * t.width + N, lt = `${B}:${J}`;
        this.shoreCoords.push({ idx: B, neighbour: J, lava: _.get(lt) ?? E, m: w[w.length - 1], remembered: _.has(lt) });
      }
    }
    if (this.tmpObj.rotation.set(0, 0, 0), w.length > 0) {
      this.shoreTex || (this.shoreTex = mi(Ol(16, 32), 16, 32, !0));
      const P = new h.PlaneGeometry(1.2, 0.26);
      P.rotateX(-Math.PI / 2);
      const R = new h.MeshBasicMaterial({ color: 16777215, alphaMap: this.shoreTex, transparent: !0, depthWrite: !1 });
      Ql(R, this.waterUniforms.uWaterTime), this.shoreInst = new h.InstancedMesh(P, R, w.length);
      const B = new h.Color(0, 0, 0);
      this.shoreInst.setColorAt(0, B), this.shoreInst.count = 0, this.shoreInst.frustumCulled = !1, this.shoreInst.renderOrder = 2, this.worldGroup.add(this.shoreInst);
    }
    const A = new h.CylinderGeometry(0.038, 0.024, 0.34, 6), D = new h.MeshStandardMaterial({ color: 6045224, roughness: 0.82 }), X = new h.TorusGeometry(0.055, 0.016, 5, 8), O = new h.MeshStandardMaterial({ color: 3883597, metalness: 0.72, roughness: 0.42 }), j = new h.LatheGeometry([
      new h.Vector2(0, -0.09),
      new h.Vector2(0.057, -0.07),
      new h.Vector2(0.09, -0.015),
      new h.Vector2(0.08, 0.045),
      new h.Vector2(0.052, 0.11),
      new h.Vector2(0, 0.19)
    ], 7), Y = new h.LatheGeometry([
      new h.Vector2(0, -0.06),
      new h.Vector2(0.038, -0.035),
      new h.Vector2(0.047, 5e-3),
      new h.Vector2(0.027, 0.065),
      new h.Vector2(0, 0.12)
    ], 6), k = new h.ConeGeometry(0.035, 0.13, 5), f = new h.MeshBasicMaterial({
      color: o.torchHex,
      transparent: !0,
      opacity: 0.82,
      blending: h.AdditiveBlending,
      depthWrite: !1
    }), G = new h.MeshBasicMaterial({
      color: new h.Color(o.torchHex).lerp(new h.Color(16769696), 0.35),
      transparent: !0,
      opacity: 0.6,
      blending: h.AdditiveBlending,
      depthWrite: !1
    }), $ = new h.MeshBasicMaterial({ color: 16774092 });
    t.torches.forEach((P, R) => {
      const B = new h.Group();
      B.position.set(P.x, 0.72, P.y);
      const E = new h.Mesh(A, D);
      E.rotation.z = 0.22;
      const z = new h.Mesh(X, O);
      z.rotation.x = Math.PI / 2, z.position.set(-0.025, 0.09, 0), B.add(E, z);
      const N = new h.Group();
      N.position.set(P.x - 0.04, 0.93, P.y);
      const K = new h.Mesh(j, f);
      K.scale.set(0.9, 1.35, 0.9);
      const J = new h.Mesh(Y, $);
      J.position.y = -0.015, J.scale.set(0.85, 1.2, 0.85), J.renderOrder = 1;
      const lt = new h.Mesh(k, G);
      lt.position.y = 0.16, N.add(K, J, lt), this.worldGroup.add(B, N), this.torchLights.push({ x: P.x, y: P.y, stick: B, flame: N, phase: R * 1.7, lit: /* @__PURE__ */ new Set() });
    });
    for (const P of this.torchPool)
      P.light.color.setHex(o.torchHex), P.torch = -1, P.level = 0, P.light.intensity = 0;
    if (this.torchWanted = /* @__PURE__ */ new Set(), this.torchPoolTimer = 0, this.lightKey = "", this.torchTint.setHex(o.torchHex), this.decorInsts = [], t.region === "sewers") {
      const P = [], R = [], B = [];
      for (const z of t.rooms) {
        if (z.kind === "entrance" || z.kind === "exit") continue;
        const N = (z.x * 73856093 ^ z.y * 19349663 ^ t.depth * 2654435761) >>> 0, K = z.x + 1 + N % Math.max(1, z.w - 2), J = z.y + 1 + (N >>> 4) % Math.max(1, z.h - 2), lt = J * t.width + K, vt = t.tiles[lt];
        vt && vt.type === F.Floor && N % 3 !== 0 && P.push({ x: K, y: J, idx: lt });
        const ct = [
          { x: z.x, y: z.y, ox: -0.34, oz: -0.34 },
          { x: z.x + z.w - 1, y: z.y, ox: 0.34, oz: -0.34 },
          { x: z.x, y: z.y + z.h - 1, ox: -0.34, oz: 0.34 },
          { x: z.x + z.w - 1, y: z.y + z.h - 1, ox: 0.34, oz: 0.34 }
        ];
        for (let mt = 0; mt < ct.length; mt++) {
          const gt = ct[mt], St = gt.y * t.width + gt.x, xt = t.tiles[St];
          if (!xt || xt.type !== F.Floor) continue;
          const Pt = N + mt * 1013904223 >>> 0;
          Pt % 3 === 0 ? R.push({ x: gt.x + gt.ox, y: gt.y + gt.oz, idx: St, rot: Pt % 6 * 0.5, s: 0.75 + Pt % 4 * 0.12 }) : Pt % 5 === 1 && B.push({ x: gt.x, y: gt.y, idx: St, offX: gt.ox * 0.85, offZ: gt.oz * 0.85 });
        }
      }
      if (P.length > 0) {
        const z = new h.InstancedMesh(To(), fs(), P.length);
        z.receiveShadow = !0;
        const N = [];
        P.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.012, K.y), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), z.setMatrixAt(J, this.hiddenMatrix);
        }), z.instanceMatrix.needsUpdate = !0, this.worldGroup.add(z), this.decorInsts.push({ inst: z, items: N });
      }
      if (R.length > 0) {
        const z = new h.InstancedMesh(Xr(), pi(), R.length), N = [];
        R.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.015, K.y), this.tmpObj.rotation.set(0, K.rot, 0), this.tmpObj.scale.set(K.s, K.s, K.s), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), z.setMatrixAt(J, this.hiddenMatrix);
        }), z.instanceMatrix.needsUpdate = !0, this.worldGroup.add(z), this.decorInsts.push({ inst: z, items: N });
      }
      if (B.length > 0) {
        const z = new h.InstancedMesh(Co(!0), Hr(), B.length), N = [];
        B.forEach((K, J) => {
          this.tmpObj.position.set(K.x + K.offX, 0, K.y + K.offZ), this.tmpObj.rotation.set(0, J * 1.1, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), z.setMatrixAt(J, this.hiddenMatrix);
        }), z.instanceMatrix.needsUpdate = !0, this.worldGroup.add(z), this.decorInsts.push({ inst: z, items: N });
      }
      const E = [];
      for (const z of this.waterCoords)
        ((z.x * 73856093 ^ z.y * 19349663) >>> 0) % 5 === 0 && (z.y > 0 && t.tiles[(z.y - 1) * t.width + z.x]?.type === F.Wall ? E.push({ x: z.x, y: z.y - 0.44, idx: z.idx, rotY: 0 }) : z.x > 0 && t.tiles[z.y * t.width + (z.x - 1)]?.type === F.Wall && E.push({ x: z.x - 0.44, y: z.y, idx: z.idx, rotY: Math.PI / 2 }));
      if (E.length > 0) {
        const z = new h.InstancedMesh(jr(), fs(), E.length), N = [];
        E.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.32, K.y), this.tmpObj.rotation.set(0, K.rotY, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), z.setMatrixAt(J, this.hiddenMatrix);
        }), z.instanceMatrix.needsUpdate = !0, this.worldGroup.add(z), this.decorInsts.push({ inst: z, items: N });
      }
      this.tmpObj.rotation.set(0, 0, 0);
    }
    for (const P of Oc(t, this.wallCoords))
      this.worldGroup.add(P.inst), this.decorInsts.push(P);
    const C = Cd(t, this.wallCoords);
    this.landmarkBody = od(t);
    for (const P of C.insts)
      this.worldGroup.add(P.inst), this.decorInsts.push(P);
    this.fissures = $s[t.region].isLava ? d1(t, t.seed, this.fissurePulse) : jd(t, t.seed, this.fissurePulse), this.fissures && this.worldGroup.add(this.fissures.inst), this.roomThemes = C.themes, this.themeGlows = C.glows, this.themeEmitters = C.emitters.map((P, R) => ({ ...P, next: R * 0.37 % 2 }));
    for (const P of this.ripples) P.mesh.visible = !1;
    if (this.waterField) {
      const P = new Set(this.wadingPropCoords.map((B) => B.idx)), R = new Set(this.waterCoords.map((B) => B.idx));
      this.waterPresets = Hl(t, (B) => R.has(B) || P.has(B), this.roomThemes);
    }
    this.mistPatches = [], this.mistInst = null;
    for (const P of this.waterCoords) {
      const R = (P.x * 73856093 ^ P.y * 19349663 ^ t.depth * 83492791) >>> 0;
      R % 2 === 0 && this.mistPatches.push({
        x: P.x + ((R >> 4) % 7 - 3) * 0.08,
        z: P.y + ((R >> 8) % 7 - 3) * 0.08,
        idx: P.idx,
        scale: 1.8 + (R >> 12) % 7 * 0.16,
        phase: R % 628 / 100,
        speed: 0.24 + (R >> 16) % 5 * 0.05,
        baseY: 0.1 + (R >> 20) % 4 * 0.04,
        damp: !0
      });
    }
    for (const P of this.lavaCoords) {
      const R = (P.x * 73856093 ^ P.y * 19349663 ^ t.depth * 83492791) >>> 0;
      R % 3 === 0 && this.mistPatches.push({
        x: P.x + ((R >> 4) % 7 - 3) * 0.08,
        z: P.y + ((R >> 8) % 7 - 3) * 0.08,
        idx: P.idx,
        scale: 1.6 + (R >> 12) % 7 * 0.14,
        phase: R % 628 / 100,
        speed: 0.3 + (R >> 16) % 5 * 0.05,
        baseY: 0.22 + (R >> 20) % 4 * 0.05,
        damp: !1
      });
    }
    for (const P of C.mist) {
      const R = (P.idx * 2654435761 ^ t.depth * 97) >>> 0;
      this.mistPatches.push({
        x: P.x,
        z: P.z,
        idx: P.idx,
        scale: P.scale,
        phase: R % 628 / 100,
        speed: 0.16 + (R >> 9) % 5 * 0.03,
        baseY: 0.08 + (R >> 13) % 4 * 0.03,
        damp: !0
      });
    }
    if (this.mistPatches.length > 0) {
      this.mistTex || (this.mistTex = mi(El(64), 64, 64, !1));
      const P = {
        sewers: 10662570,
        prison: 10135973,
        caves: 10202540,
        metropolis: 12759704,
        halls: 4867136
      }, R = new h.PlaneGeometry(1, 1);
      R.rotateX(-Math.PI / 2);
      const B = new h.MeshBasicMaterial({
        map: this.mistTex ?? void 0,
        color: P[t.region] ?? 10077404,
        transparent: !0,
        // thin over open water: thicker, it hid the surface it is meant to rise from
        opacity: this.waterCoords.length ? 0.08 : 0.14,
        depthWrite: !1,
        fog: !0
      });
      this.mistInst = new h.InstancedMesh(R, B, this.mistPatches.length), this.mistInst.renderOrder = 3, this.mistInst.frustumCulled = !1, this.mistInst.visible = this.atmosphereEnabled;
      for (let E = 0; E < this.mistPatches.length; E++)
        this.mistInst.setMatrixAt(E, this.hiddenMatrix);
      this.mistInst.instanceMatrix.needsUpdate = !0, this.worldGroup.add(this.mistInst);
    }
    this.applySoakHide(), this.updateTileVisibility(), Xd(this.worldGroup);
  }
  /** GPU soak test (soakFlags.ts): park the suspect objects on a layer the camera never draws. */
  applySoakHide() {
    const t = (e, s) => {
      e && (s ? e.layers.set(yo) : e.layers.isEnabled(yo) && e.layers.set(0));
    };
    t(this.waterInst, Ee.water), t(this.bankInst, Ee.water), t(this.mistInst, Ee.water);
    for (const e of this.ripples) t(e.mesh, Ee.water);
    t(this.lavaInst, Ee.lava), t(this.fissures?.inst, Ee.lava);
  }
  /** One line of GPU-side numbers for the dev diagnostics heartbeat: the trend before a context loss. */
  diagSnapshot() {
    const t = this.getPerfStats(), e = this.renderer.info;
    let s = 0, o = 0, a = 0;
    const n = this.engine.getFloor();
    for (const r of n.tiles)
      r.visible && (je(r.type) === F.Water ? s++ : r.type === F.Lava && o++, r.fire > 0 && a++);
    return {
      floor: n.depth,
      region: n.region,
      quality: t.quality,
      overrides: this.graphicsOverrides,
      elapsed: Math.round(this.elapsed),
      lost: this.contextLost,
      fps: t.fps,
      avgMs: t.avgMs,
      p95Ms: t.p95Ms,
      cpuMs: t.cpuMs,
      gpuMs: t.gpuMs,
      res: t.resolution,
      calls: t.calls,
      tris: t.triangles,
      programs: t.programs,
      kept: this.programKeeper.size,
      geo: t.geometries,
      tex: t.textures,
      texMB: +(t.memory.textureBytes / 1e6).toFixed(1),
      geoMB: +(t.memory.geometryBytes / 1e6).toFixed(1),
      rtMB: +(t.memory.targetBytes / 1e6).toFixed(1),
      lights: t.lights,
      shadowLights: t.shadowLights,
      particles: t.particles,
      lodCulled: t.lodCulled,
      sceneObjs: this.scene.children.length,
      frames: e.render.frame,
      seen: { water: s, lava: o, fire: a }
    };
  }
  /** Set wall i's block and capstone for a cutaway scale s (1 = full height). */
  placeWall(t, e) {
    const s = this.wallCoords[t];
    if (!this.wallInst?.place(t, e)) return;
    const o = s.h * e;
    if (this.tmpObj.position.set(s.x, o / 2, s.y), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, o / 1.12, 1), this.tmpObj.updateMatrix(), this.wallInst.setMatrixAt(t, this.tmpObj.matrix), !this.wallCapInst) return;
    const a = (s.x * 7919 ^ s.y * 104729) >>> 0;
    if (s.crumb) {
      const n = (a % 7 - 3) * 0.05;
      this.tmpObj.position.set(s.x + n, o + 0.03, s.y - n * 0.6), this.tmpObj.rotation.set(((a >>> 3) % 5 - 2) * 0.07, a % 11 * 0.29, ((a >>> 6) % 5 - 2) * 0.08), this.tmpObj.scale.set(0.58, 1.1, 0.5);
    } else
      this.tmpObj.position.set(s.x + s.cox, o + 0.03, s.y + s.coz), this.tmpObj.rotation.set(((a >>> 2) % 5 - 2) * 4e-3, 0, ((a >>> 8) % 5 - 2) * 4e-3), this.tmpObj.scale.set(s.cw / 1.05, 1, s.cd / 1.05);
    this.tmpObj.updateMatrix(), this.wallCapInst.setMatrixAt(t, this.tmpObj.matrix), this.tmpObj.rotation.set(0, 0, 0);
  }
  /**
   * Baked torch light (#2584 item 3): each torch floods light over the tiles it can see within 6 tiles (same
   * line-of-sight rules as vision, so it stops at walls and closed doors). Recomputed when blockers or source visibility change.
   */
  rebakeTorchLight(t) {
    zi(t, this.visualTopology);
    const e = [...this.torchLights, ...kl(t)], s = vl(t, e, this.visualTopology);
    if (this.lightKey && s === this.lightBakeKey && this.torchBake.length === t.tiles.length) return;
    this.lightBakeKey = s, this.lightKey = `v${++this.lightBakes}`;
    const o = Pl(t, e, Sl, this.visualTopology);
    for (let a = 0; a < this.torchLights.length; a++) this.torchLights[a].lit = o.visibleTiles[a];
    this.torchBake = o.strength;
  }
  /**
   * Light that must not cross walls (#2584 item 3): a remembered tile that the hero's light or a pooled torch light
   * reaches only through a wall is gently dimmed to prevent light bleed while preserving fog-of-war legibility.
   */
  /** Standing height at a world point: 0 on the floor, the top of a ledge, the tread on a down-stairs tile (#2770). */
  groundYAt(t, e) {
    const s = this.engine.getFloor?.();
    if (!s) return 0;
    const o = Math.round(t), a = Math.round(e);
    if (o < 0 || a < 0 || o >= s.width || a >= s.height) return 0;
    const n = s.tiles[a * s.width + o].type;
    return n === F.Ledge ? Ks * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(e - a))) / 0.15) : n === F.Water ? (Qt + 0.02) * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(e - a))) / 0.18) : n !== F.StairsDown ? 0 : p0(e - a);
  }
  leakShade(t, e, s, o, a, n) {
    if (t.tiles[e].visible || this.vision) return 1;
    let r = 1;
    const l = ht.HERO_LIGHT_RANGE + ht.HERO_LIGHT_OFFSET, c = Math.hypot(s - a, o - n);
    c <= l && (r = Math.min(r, 1 - 0.34 * (1 - c / l)));
    for (const d of this.torchPool) {
      if (d.torch < 0 || d.level < 0.05) continue;
      const u = this.torchLights[d.torch];
      if (!u || u.lit.has(e)) continue;
      const p = Math.hypot(s - u.x, o - u.y);
      p <= 7 && (r = Math.min(r, 1 - 0.28 * d.level * (1 - p / 7)));
    }
    return r;
  }
  /**
   * Phase 7: split a tile's final colour (tmpColor) into its surface colour (albedo, per instance) and its light
   * (final / albedo, into the smooth lightmap), so light blends across tile borders instead of stepping tile by tile.
   * Without a lightmap (headless) the old flat instance colour is kept.
   */
  writeLight(t, e, s, o = 0) {
    if (!this.tileLight) {
      s.setColorAt(e, this.tmpColor);
      return;
    }
    const a = this.albedo;
    this.tmpColor.setRGB(this.tmpColor.r / Math.max(a.r, 1e-3), this.tmpColor.g / Math.max(a.g, 1e-3), this.tmpColor.b / Math.max(a.b, 1e-3)), Bl(this.tileLight, t, this.tmpColor, o), s.setColorAt(e, a);
  }
  updateTorchSightLine(t) {
    const e = this.engine.state.hero, s = this.visualTopology;
    s.length === t.tiles.length && zi(t, s), this.torchSightLine = this.torchLights.length && s.length === t.tiles.length ? Wi(t, e.x, e.y, 14, (o, a, n) => s[n * t.width + a] !== 1) : /* @__PURE__ */ new Set();
  }
  /**
   * A burning wall torch is a point of fire you can see from across a dark room, even when your own flame is out
   * (sight 2): it shows when its wall is explored and in a clear line of sight. It is static scenery, so this
   * reveals nothing new; its pooled light only reaches ground this viewer already knows (topology-masked), and the
   * vision field keeps that ground looking remembered, so no foe or unexplored tile is shown by it.
   */
  torchFlameSeen(t, e) {
    const s = e.y * t.width + e.x, o = t.tiles[s];
    return o?.explored ? o.visible || this.vision !== null && this.visualTileTypes[s] !== 0 && this.torchSightLine.has(s) : !1;
  }
  /**
   * With the vision field on, every surface keeps its seen colour and the shader decides how much of it shows
   * (seen / remembered / unknown), so the fog never darkens twice. Without it (headless) the old split stays.
   */
  seenLook(t) {
    return t || this.vision !== null;
  }
  /** Sight and memory targets for this viewer; the hero, visible foes and loot stay fully readable in the dark. */
  updateVisionTargets(t, e) {
    const s = this.vision;
    if (!s || s.width !== t.width || s.height !== t.height) return;
    const o = [], a = (r, l) => {
      r >= 0 && l >= 0 && r < t.width && l < t.height && o.push(l * t.width + r);
    }, n = this.engine.state.hero;
    a(n.x, n.y);
    for (const r of t.enemies) r.hp > 0 && a(r.x, r.y);
    for (const r of t.groundItems ?? []) a(r.x, r.y);
    for (const r of t.chests ?? []) a(r.x, r.y);
    for (const r of this.allyVisuals.values()) r.root.visible && a(Math.round(r.root.position.x), Math.round(r.root.position.z));
    wh(s, t, this.visualTopology, o, this.visionInstant || e), this.visionInstant = !1;
  }
  /** Heroes, foes and loot drawn on screen now, for the grass to part around. Hidden foes are never listed. */
  thingsInView() {
    const t = this.engine.getFloor(), e = [], s = (o) => {
      o.root.visible && e.push({ x: o.root.position.x, y: o.root.position.z });
    };
    s(this.heroVisual);
    for (const o of this.allyVisuals.values()) s(o);
    for (const o of t.enemies) {
      const a = this.enemyVisuals.get(o.id);
      a && o.hp > 0 && t.tiles[o.y * t.width + o.x]?.visible && s(a);
    }
    for (const o of t.groundItems) t.tiles[o.y * t.width + o.x]?.visible && e.push(o);
    return e;
  }
  /** Warm the colour by the baked torch light on this tile so torch pools glow amber against cool ambient shadows. */
  applyTorchBake(t, e) {
    const s = this.torchBake[t] ?? 0;
    if (s > 0) {
      const a = e ? 0.65 : 0.28;
      this.tmpColor.multiplyScalar(1 + s * a), this.tmpColor.lerp(this.torchTint, s * (e ? 0.3 : 0.14));
    }
    const o = (this.lavaBake[t] ?? 0) * (1 - s * 0.5);
    o > 0 && (this.tmpColor.multiplyScalar(1 + o * (e ? 0.5 : 0.22)), this.tmpColor.lerp(this.lavaTint, o * (e ? 0.26 : 0.12)));
  }
  /**
   * Updates fog-of-war colors, foreground wall cutaways, and dynamic tile props (doors, grass, traps, stairs, chests, items).
   */
  updateTileVisibility() {
    this.wallCutawaySettled = !1;
    const t = this.engine.getFloor(), e = this.engine.state.hero, s = this.floaters.length, o = this.visualViewerId !== "" && this.visualViewerId !== e.id;
    if (o) {
      this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.pendingDrips.length = 0, this.terrainMemory.clear(), this.doorSwingAnims.clear(), this.chestOpenAnims.clear(), this.resetProps(), this.glowPulses.length = 0, this.floaters.length = 0, this.pool.clear(!0);
      for (const m of [this.projectiles, this.slashes, this.transientFx, this.floorSplats]) {
        for (const x of m)
          this.fxGroup.remove(x.mesh), Tt(x.mesh);
        m.length = 0;
      }
      for (const m of this.dyingActors)
        this.actorsGroup.remove(m.root), Tt(m.root);
      this.dyingActors.length = 0;
      for (const m of this.ripples) m.mesh.visible = !1;
      this.waterRings.clear();
    }
    if (this.visualViewerId !== e.id) {
      this.visualViewerId = e.id, this.visualTopology.fill(0), this.visualTileTypes.fill(0), this.waterTileMemory.fill(0), this.waterDepthSeen.fill(0);
      for (const m of this.shoreCoords) m.remembered = !1;
      this.lightKey = "";
    }
    let a = !1;
    for (let m = 0; m < t.tiles.length; m++) {
      const x = t.tiles[m];
      if (!x?.explored) this.visualTileTypes[m] = 0;
      else if (x.visible) {
        this.visualTileTypes[m] = je(x.type) + 1;
        const v = ns(x.type);
        v && !(this.builtTerrainMask[m] & v) && (a = !0);
      }
    }
    if (a) {
      this.builtDepth = -1, this.rebuildFloor();
      return;
    }
    if (this.lavaMask) {
      const m = (x) => this.visualTileTypes[x] === F.Lava + 1;
      a1(this.lavaMask, t.tiles.length, m) && (this.lavaBake = Ra(t, m));
    } else {
      const m = Sa[t.region];
      if (m) {
        const x = m.type + 1;
        let v = 0;
        for (let y = 0; y < t.tiles.length; y++) this.visualTileTypes[y] === x && v++;
        if (v !== this.featureGlowKnown) {
          this.featureGlowKnown = v;
          const y = v ? Ra(t, (T) => this.visualTileTypes[T] === x, m.radius) : new Float32Array(t.tiles.length);
          if (m.strength !== 1) for (let T = 0; T < y.length; T++) y[T] *= m.strength;
          this.lavaBake = y;
        }
      }
    }
    for (const m of this.doorSwingAnims.keys()) {
      const [x, v] = m.split(",").map(Number);
      ft(t, x, v) || this.doorSwingAnims.delete(m);
    }
    for (const m of this.chestOpenAnims.keys()) {
      const [x, v] = m.split(",").map(Number);
      ft(t, x, v) || this.chestOpenAnims.delete(m);
    }
    for (let m = this.projectiles.length - 1; m >= 0; m--) {
      const x = this.projectiles[m];
      Ue(t, x.from.x, x.from.z, x.to.x, x.to.z) || (this.fxGroup.remove(x.mesh), Tt(x.mesh), this.projectiles.splice(m, 1));
    }
    for (let m = this.transientFx.length - 1; m >= 0; m--) {
      const x = this.transientFx[m], v = x.mesh.userData.effectPath, y = x.kind === "ring" ? 0.34 * x.mesh.scale.x : x.kind === "patch" ? 0.9 : 0;
      (v ? Ue(t, ...v) : rs(t, x.mesh.position.x, x.mesh.position.z, y)) || (this.fxGroup.remove(x.mesh), Tt(x.mesh), this.transientFx.splice(m, 1));
    }
    for (const m of [this.slashes, this.floorSplats])
      for (let x = m.length - 1; x >= 0; x--) {
        const v = m[x];
        ft(t, Math.round(v.mesh.position.x), Math.round(v.mesh.position.z)) || (this.fxGroup.remove(v.mesh), Tt(v.mesh), m.splice(x, 1));
      }
    for (const m of this.dyingActors)
      ft(t, Math.round(m.root.position.x), Math.round(m.root.position.z)) || (m.root.visible = !1);
    this.floaters = this.floaters.filter((m) => ft(t, Math.round(m.worldX), Math.round(m.worldZ))), this.floaters.length < s && this.callbacks.onFloatersUpdate?.([]), this.pendingDrips = this.pendingDrips.filter((m) => ft(t, Math.round(m.x), Math.round(m.z))), this.pool.cullInvisible(t);
    for (const m of this.ambientMotes) this.pool.setStatic(m.slot, 0, 0, 0, 0, 0, 0);
    this.pool.points.geometry.getAttribute("alpha").needsUpdate = !0;
    for (const m of this.ripples)
      m.mesh.visible && !rs(t, m.mesh.position.x, m.mesh.position.z, m.mesh.scale.x) && (m.mesh.visible = !1);
    this.updateTorchSightLine(t);
    for (const m of this.torchLights) m.flame.visible = this.torchFlameSeen(t, m);
    Il(this.torchPool, this.torchLights, this.torchWanted) && (this.torchPoolTimer = 0);
    const n = -Math.sin(this.camYaw), r = -Math.cos(this.camYaw);
    this.rebakeTorchLight(t), this.updateVisionTargets(t, o), this.wallOcclusion && this.wallOcclusionUniforms.uWallOcclusionStrength.value > 0 && Jo(this.wallOcclusion, t, this.visualTopology), this.updateWallShown(t), this.wallCutNow.length !== this.wallCoords.length ? this.wallCutNow = new Uint8Array(this.wallCoords.length) : this.wallCutNow.fill(0);
    const l = [];
    {
      const m = (x) => Math.max(Math.abs(x.x - e.x), Math.abs(x.y - e.y)) <= 8 && !!t.tiles[x.y * t.width + x.x]?.visible;
      for (const x of t.enemies) x.hp > 0 && m(x) && l.push(x);
      for (const x of t.chests) !x.opened && m(x) && l.push(x);
      for (const x of t.groundItems) m(x) && l.push(x);
    }
    if (this.wallInst) {
      for (let m = 0; m < this.wallCoords.length; m++) {
        const { x, y: v, idx: y } = this.wallCoords[m], T = t.tiles[y];
        if (!this.wallShown[y]) {
          this.wallInst.place(m, ps) && (this.wallInst.setMatrixAt(m, this.hiddenMatrix), this.wallCapInst?.setMatrixAt(m, this.hiddenMatrix));
          continue;
        }
        const L = x - e.x, W = v - e.y;
        let w = L * n + W * r < -0.2 && Math.hypot(L, W) < 5.2;
        for (let I = 0; !w && I < l.length; I++) {
          const A = x - l[I].x, D = v - l[I].y, X = A * n + D * r;
          X < -0.2 && X > -2.4 && Math.abs(A * r - D * n) < 0.95 && (w = !0);
        }
        const _ = w ? 0.22 : 1;
        w && (this.wallCutNow[m] = 1), this.placeWall(m, _), this.seenLook(T.visible) ? this.tmpColor.setHex(16119282) : this.tmpColor.setHex(6120300).multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.wallCoords[m].tint * this.leakShade(t, y, x, v, e.x, e.y)), this.stainStone(x, v), this.applyTorchBake(y, this.seenLook(T.visible)), this.wallInst.setColorAt(m, this.tmpColor), this.wallCapInst?.setColorAt(m, this.tmpColor);
      }
      this.flushWalls(), this.wallInst.instanceColor && (this.wallInst.instanceColor.needsUpdate = !0), this.wallCapInst && this.wallCapInst.instanceColor && (this.wallCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallPillarInst) {
      for (let m = 0; m < this.wallPillarCoords.length; m++) {
        const { x, y: v, wx: y, wz: T, idx: L, top: W } = this.wallPillarCoords[m], w = t.tiles[L];
        if (!(this.wallShown[L] === 1)) {
          this.wallPillarInst.setMatrixAt(m, this.hiddenMatrix), this.wallPillarCapInst?.setMatrixAt(m, this.hiddenMatrix);
          continue;
        }
        const I = x - e.x, A = v - e.y;
        let D = I * n + A * r < -0.2 && Math.hypot(I, A) < 5.2;
        for (let Y = 0; !D && Y < l.length; Y++) {
          const k = x - l[Y].x, f = v - l[Y].y, G = k * n + f * r;
          G < -0.2 && G > -2.4 && Math.abs(k * r - f * n) < 0.95 && (D = !0);
        }
        const O = W * (D ? 0.22 : 1) + 0.11;
        this.tmpObj.position.set(y, O / 2, T), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, O / 1.3, 1), this.tmpObj.updateMatrix(), this.wallPillarInst.setMatrixAt(m, this.tmpObj.matrix), this.wallPillarCapInst && (this.tmpObj.position.set(y, O + 0.025, T), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallPillarCapInst.setMatrixAt(m, this.tmpObj.matrix));
        const j = this.seenLook(w.visible);
        this.tmpColor.setHex(j ? 16119282 : 6120300), j || this.tmpColor.multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.leakShade(t, L, x, v, e.x, e.y)), this.applyTorchBake(L, j), this.wallPillarInst.setColorAt(m, this.tmpColor), this.wallPillarCapInst?.setColorAt(m, this.tmpColor);
      }
      this.wallPillarInst.instanceMatrix.needsUpdate = !0, this.wallPillarInst.instanceColor && (this.wallPillarInst.instanceColor.needsUpdate = !0), this.wallPillarCapInst && (this.wallPillarCapInst.instanceMatrix.needsUpdate = !0, this.wallPillarCapInst.instanceColor && (this.wallPillarCapInst.instanceColor.needsUpdate = !0));
    }
    if (this.wallNicheInst) {
      for (let m = 0; m < this.wallNicheCoords.length; m++) {
        const { x, y: v, wx: y, wz: T, idx: L, rotY: W } = this.wallNicheCoords[m], w = t.tiles[L], _ = this.wallShown[L] === 1, I = x - e.x, A = v - e.y;
        let D = I * n + A * r < -0.2 && Math.hypot(I, A) < 5.2;
        for (let X = 0; !D && X < l.length; X++) {
          const O = x - l[X].x, j = v - l[X].y, Y = O * n + j * r;
          Y < -0.2 && Y > -2.4 && Math.abs(O * r - j * n) < 0.95 && (D = !0);
        }
        if (!_ || D) {
          this.wallNicheInst.setMatrixAt(m, this.hiddenMatrix);
          continue;
        }
        this.tmpObj.position.set(y, 0.56, T), this.tmpObj.rotation.set(0, W, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallNicheInst.setMatrixAt(m, this.tmpObj.matrix), this.tmpColor.setHex(this.seenLook(w.visible) ? 15790317 : 5199197), this.wallNicheInst.setColorAt(m, this.tmpColor);
      }
      this.wallNicheInst.instanceMatrix.needsUpdate = !0, this.wallNicheInst.instanceColor && (this.wallNicheInst.instanceColor.needsUpdate = !0);
    }
    if (this.wadingPropCoords.length) {
      const m = (x, v) => x < 0 || v < 0 || x >= t.width || v >= t.height ? -1 : (this.visualTileTypes[v * t.width + x] || 0) - 1;
      for (const x of this.wadingPropCoords) this.inPool[x.idx] = Vo(m, x.x, x.y) ? 1 : 0;
    }
    this.tileLight && Fl(this.tileLight), this.waterCoords.length && rh(t, this.waterTileMemory);
    for (const m of this.floorInsts) {
      const x = this.floorBuckets[m.userData.variantIdx] ?? [];
      for (let v = 0; v < x.length; v++) {
        const { x: y, y: T, idx: L, rot: W, tint: w } = x[v], _ = t.tiles[L], I = (this.visualTileTypes[L] || 0) - 1;
        if (!_.explored || this.inPool[L] || ns(I) !== 8 || I === F.CollapsingBridge || I === F.StairsDown || _.type === F.StairsDown) {
          m.place(v, ps) && m.setMatrixAt(v, this.hiddenMatrix);
          continue;
        }
        m.place(v, 1) && (this.tmpObj.position.set(y, -0.07, T), this.tmpObj.rotation.set(0, W, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), m.setMatrixAt(v, this.tmpObj.matrix));
        const A = this.visualTileTypes[L] - 1, D = this.seenLook(_.visible);
        A === F.Embers ? (this.tmpColor.setHex(D ? 9066566 : 4600107), this.albedo.setHex(9066566)) : A === F.Grass ? (this.tmpColor.setHex(D ? 7251554 : 4152130), this.albedo.setHex(7251554)) : A === F.Pedestal ? (this.tmpColor.setHex(D ? 14730360 : 8155216), this.albedo.setHex(14730360)) : (this.tmpColor.setHex(D ? 15724782 : 6975867), D || this.tmpColor.multiplyScalar(this.memoryLift), this.albedo.setHex(15724782)), this.tmpColor.multiplyScalar(w * this.leakShade(t, L, y, T, e.x, e.y)), this.stainStone(y, T), this.applyTorchBake(L, D), this.albedo.multiplyScalar(w), this.writeLight(L, v, m);
      }
      m.placedAll(), m.instanceColor && (m.instanceColor.needsUpdate = !0);
    }
    if (this.tmpObj.rotation.set(0, 0, 0), this.waterInst) {
      for (let m = 0; m < this.waterCoords.length; m++) {
        const { x, y: v, idx: y } = this.waterCoords[m], T = t.tiles[y], L = T.visible && T.waterDepth === void 0 ? hh(this.waterTileMemory, t.width, t.height, x, v) : 0;
        if (this.waterDepthSeen[m] = ch(T, this.waterDepthSeen[m], L), !T.explored || this.visualTileTypes[y] !== F.Water + 1) {
          this.waterInst.place(m, ps) && this.waterInst.setMatrixAt(m, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(m, 1) && (this.tmpObj.position.set(x, Qt, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(m, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(T.visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(y, m, this.waterInst, this.waterDepthSeen[m]);
      }
      for (let m = 0; m < this.wadingPropCoords.length; m++) {
        const { x, y: v, idx: y } = this.wadingPropCoords[m], T = this.waterCoords.length + m;
        if (!this.inPool[y]) {
          this.waterInst.place(T, ps) && this.waterInst.setMatrixAt(T, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(T, 1) && (this.tmpObj.position.set(x, Qt, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(T, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(t.tiles[y].visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(y, T, this.waterInst, 0.5);
      }
      this.waterInst.placedAll(), this.waterInst.instanceColor && (this.waterInst.instanceColor.needsUpdate = !0);
    }
    if (this.tileLight && Ll(this.tileLight), this.waterField) {
      const m = (x) => {
        const v = (this.visualTileTypes[x] || 0) - 1;
        return v < 0 ? me.Unknown : v === F.Water || this.inPool[x] ? me.Water : v === F.Wall || v === F.DoorSecret ? me.Wall : ti(v) || v === F.Statue || v === F.Crystal ? me.Solid : me.Ground;
      };
      if (Vl(this.waterField, m, this.waterPresets) && this.bankInst) {
        const x = this.waterField.kinds;
        let v = 0;
        for (const y of this.bankCoords)
          x[y.idx] !== me.Water || x[y.neighbour] === me.Water || x[y.neighbour] === me.Unknown || this.bankInst.setMatrixAt(v++, y.m);
        this.bankInst.count = v, this.bankInst.instanceMatrix.needsUpdate = !0;
      }
      this.waterRings.keep((x, v) => ft(t, Math.round(x), Math.round(v)));
    }
    if (this.lavaInst) {
      for (let m = 0; m < this.lavaCoords.length; m++) {
        const { x, y: v, idx: y } = this.lavaCoords[m], T = t.tiles[y];
        if (!T.explored || this.visualTileTypes[y] !== F.Lava + 1) {
          this.lavaInst.place(m, ps) && this.lavaInst.setMatrixAt(m, this.hiddenMatrix);
          continue;
        }
        this.lavaInst.place(m, 1) && (this.tmpObj.position.set(x, -0.06, v), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.lavaInst.setMatrixAt(m, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(T.visible) ? 16777215 : 6184542), this.lavaInst.setColorAt(m, this.tmpColor);
      }
      this.lavaInst.placedAll(), this.lavaInst.instanceColor && (this.lavaInst.instanceColor.needsUpdate = !0);
    }
    if (this.shoreInst) {
      const m = new h.Color(1839632);
      let x = 0;
      for (const v of this.shoreCoords) {
        const y = t.tiles[v.idx], T = t.tiles[v.neighbour];
        v.remembered = nh(y, T, v.remembered), y?.visible && T?.visible && (v.lava = y.type === F.Lava), !(!v.remembered || !v.lava) && (this.shoreInst.setMatrixAt(x, v.m), this.tmpColor.copy(m).multiplyScalar(y.visible ? 1 : 0.8), this.shoreInst.setColorAt(x, this.tmpColor), x++);
      }
      this.shoreInst.count = x, this.shoreInst.instanceColor && (this.shoreInst.instanceColor.needsUpdate = !0), this.shoreInst.instanceMatrix.needsUpdate = !0;
    }
    for (const m of this.decorInsts) {
      let x = !1, v = !1;
      const y = m.placed ?? (m.placed = new Uint8Array(m.items.length)), T = m.tint ?? (m.tint = new Float32Array(m.items.length));
      for (let L = 0; L < m.items.length; L++) {
        const W = m.items[L], w = t.tiles[W.idx], _ = W.cut ? W.cut.some((D) => this.wallCutNow[D] === 1) : !1, I = !!w?.explored && this.visualTileTypes[W.idx] !== 0, A = I && !_ ? 2 : 1;
        if (y[L] !== A && (y[L] = A, m.inst.setMatrixAt(L, A === 2 ? W.m : this.hiddenMatrix), v = !0), W.col && I) {
          const D = this.seenLook(w.visible) ? 1 : 0.5;
          T[L] !== D && (T[L] = D, this.tmpColor.copy(W.col).multiplyScalar(D), m.inst.setColorAt(L, this.tmpColor), x = !0);
        }
      }
      v && Pa(m.inst), x && m.inst.instanceColor && (m.inst.instanceColor.needsUpdate = !0, t0(m.inst));
    }
    if (this.fissures) {
      const { inst: m, items: x } = this.fissures;
      for (let v = 0; v < x.length; v++) {
        const y = x[v], T = t.tiles[y.idx], L = !!T?.explored && ns((this.visualTileTypes[y.idx] || 0) - 1) === 8;
        m.setMatrixAt(v, L ? y.m : this.hiddenMatrix), L && m.setColorAt(v, this.tmpColor.setRGB(this.seenLook(T.visible) ? 1 : 0.5, y.col.g, y.col.b));
      }
      Pa(m), m.instanceColor && (m.instanceColor.needsUpdate = !0);
    }
    const c = this.glowStatic;
    c.length = 0;
    const d = new h.Color(this.torchTint).multiplyScalar(0.68), u = new h.Color(this.torchTint).multiplyScalar(0.22);
    this.torchLights.forEach((m) => {
      const v = !!t.tiles[m.y * t.width + m.x]?.explored && this.visualTileTypes[m.y * t.width + m.x] !== 0;
      m.stick.visible = v, m.flame.visible = this.torchFlameSeen(t, m), v && m.flame.visible && (c.push({ x: m.x - 0.04, y: 0.94, z: m.y, c: d, size: 1.55, flick: 1 }), c.push({ x: m.x - 0.04, y: 0.88, z: m.y, c: u, size: 3.1, flick: 0.65 }));
    });
    for (const m of t.sconces ?? []) {
      if (!m.lit || !t.tiles[m.fy * t.width + m.fx]?.visible) continue;
      const v = m.x + (m.fx - m.x) * 0.7, y = m.y + (m.fy - m.y) * 0.7;
      c.push({ x: v, y: 1.08, z: y, c: d, size: 1.5, flick: 1 }), c.push({ x: v, y: 1, z: y, c: u, size: 3.4, flick: 0.65 });
    }
    for (const m of t.flares ?? []) {
      if (m.turns <= 0 || !t.tiles[m.y * t.width + m.x]?.visible) continue;
      const x = m.turns <= (m.candle ? 8 : 2) ? 0.55 : 1, v = new h.Color(m.candle ? 16757854 : 16748346);
      c.push({ x: m.x, y: m.candle ? 0.5 : 0.42, z: m.y, c: v.clone().multiplyScalar(0.6 * x), size: 1.1, flick: 0.6 }), c.push({ x: m.x, y: 1, z: m.y, c: v.multiplyScalar(0.26 * x), size: 3.4, flick: 0.3 });
    }
    for (const m of t.rituals ?? [])
      m.done || !t.tiles[m.y * t.width + m.x]?.visible || c.push({ x: m.x, y: 0.7, z: m.y, c: new h.Color(8141549).multiplyScalar(0.35), size: 1.8, flick: 0.4 });
    for (const m of this.themeGlows) {
      const x = t.tiles[m.idx];
      if (!x?.explored || this.visualTileTypes[m.idx] === 0) continue;
      const v = new h.Color(m.color).multiplyScalar(x.visible ? 0.5 : 0.12);
      c.push({ x: m.x, y: m.y, z: m.z, c: v, size: x.visible ? m.size : m.size * 0.6, flick: m.flick });
    }
    const p = new h.Color(16742948).multiplyScalar(0.2), g = new h.Color(8246268).multiplyScalar(0.4), M = new h.Color(10980346).multiplyScalar(0.5);
    for (const { x: m, y: x, idx: v } of this.lavaCoords)
      t.tiles[v].visible && (m + x) % 2 === 0 && c.push({ x: m, y: 0.05, z: x, c: p, size: 1.7, flick: 0.3 });
    for (let m = 0; m < t.height; m++)
      for (let x = 0; x < t.width; x++) {
        const v = t.tiles[m * t.width + x];
        v.visible && (v.type === F.Crystal ? c.push({ x, y: 0.6, z: m, c: g, size: 1.6, flick: 0 }) : v.type === F.PylonActive && c.push({ x, y: 0.9, z: m, c: M, size: 1.8, flick: 0.5 }));
      }
    for (const m of t.groundItems) {
      if (!t.tiles[m.y * t.width + m.x]?.visible) continue;
      const x = new h.Color(this.engine.getItemDisplayColor(m.item)).multiplyScalar(0.3);
      c.push({ x: m.x, y: 0.2, z: m.y, c: x, size: 1, flick: 0 });
    }
    this.updateGlow(), this.rebuildProps(t), this.works.sync(t);
  }
  /** Matrices of the walls and their capstones, which are always placed together (placeWall). */
  flushWalls() {
    this.wallCapInst && this.wallInst?.placementsPending && (this.wallCapInst.instanceMatrix.needsUpdate = !0), this.wallInst?.placedAll();
  }
  updateWallShown(t) {
    const e = t.tiles.length;
    this.wallShown.length !== e && (this.wallShown = new Uint8Array(e));
    for (let s = 0; s < e; s++) {
      const o = t.tiles[s].explored && (this.visualTileTypes[s] === F.Wall + 1 || this.visualTileTypes[s] === F.DoorSecret + 1);
      this.wallShown[s] = o && this.hasExploredOpenNeighbor(t, s % t.width, Math.floor(s / t.width)) ? 1 : 0;
    }
  }
  hasExploredOpenNeighbor(t, e, s) {
    for (let o = -1; o <= 1; o++)
      for (let a = -1; a <= 1; a++) {
        if (a === 0 && o === 0) continue;
        const n = e + a, r = s + o;
        if (n < 0 || r < 0 || n >= t.width || r >= t.height) continue;
        const l = r * t.width + n, c = this.visualTileTypes[l];
        if (t.tiles[l].explored && c && c !== F.Wall + 1 && c !== F.DoorSecret + 1) return !0;
      }
    return !1;
  }
  sharedRes() {
    if (this.propRes) return this.propRes;
    const t = 32, e = new Float32Array(t * t);
    for (let a = 0; a < t; a++)
      for (let n = 0; n < t; n++) {
        const r = Math.hypot((n + 0.5) / t - 0.5, (a + 0.5) / t - 0.5) / 0.5, l = Math.max(0, 1 - r);
        e[a * t + n] = l * l;
      }
    const s = Aa(mi(e, t, t, !0)), o = {
      doorFrameMat: new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        color: 11845321,
        roughness: 0.82,
        metalness: 0.04,
        emissive: 1711652,
        emissiveIntensity: 0.22
      }),
      coverStoneMat: new h.MeshStandardMaterial({ map: this.textures.floorVariants[0], color: 15789282, roughness: 0.92 }),
      coverStoneDarkMat: new h.MeshStandardMaterial({ map: this.textures.floorVariants[0], color: 10724262, roughness: 0.95 }),
      grassGeo: new h.BoxGeometry(0.042, 0.42, 0.016),
      grassMat: new h.MeshStandardMaterial({ color: 3897922, roughness: 0.92 }),
      grassMatLight: new h.MeshStandardMaterial({ color: 5609038, roughness: 0.9 }),
      grassMatOlive: new h.MeshStandardMaterial({ color: 3039030, roughness: 0.94 }),
      mossGeo: new h.DodecahedronGeometry(0.11, 0),
      shroomStemGeo: new h.CylinderGeometry(0.018, 0.024, 0.09, 5),
      shroomCapGeo: new h.SphereGeometry(0.055, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.58),
      shroomStemMat: new h.MeshStandardMaterial({ color: 14077112, roughness: 0.88 }),
      shroomCapMat: new h.MeshStandardMaterial({ color: 10111794, roughness: 0.78 }),
      // fire (botwatch review 2026-12-09): smooth teardrop tongues in three additive layers over an ember bed,
      // replacing flat 5-sided cones that read as orange paper
      fireGeo: new h.LatheGeometry(
        [[0, 0], [0.15, 0.03], [0.21, 0.12], [0.2, 0.24], [0.14, 0.4], [0.07, 0.54], [0.025, 0.64], [0, 0.7]].map(([a, n]) => new h.Vector2(a, n)),
        14
      ),
      fireMat: new h.MeshBasicMaterial({ color: 16737304, transparent: !0, opacity: 0.62, blending: h.AdditiveBlending, depthWrite: !1 }),
      fireMidMat: new h.MeshBasicMaterial({ color: 16751146, transparent: !0, opacity: 0.6, blending: h.AdditiveBlending, depthWrite: !1 }),
      fireCoreGeo: new h.LatheGeometry(
        [[0, 0], [0.1, 0.03], [0.12, 0.1], [0.09, 0.2], [0.04, 0.3], [0, 0.36]].map(([a, n]) => new h.Vector2(a, n)),
        12
      ),
      fireCoreMat: new h.MeshBasicMaterial({ color: 16773304, transparent: !0, opacity: 0.85, blending: h.AdditiveBlending, depthWrite: !1 }),
      // soft radial scorch and glow, wider than a tile, so a burning patch reads as one fire rather than discs
      fireBedGeo: new h.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2),
      fireBedMat: new h.MeshBasicMaterial({ color: 1312772, alphaMap: s, transparent: !0, opacity: 0.6, depthWrite: !1 }),
      fireGlowMat: new h.MeshBasicMaterial({ color: 16738842, alphaMap: s, transparent: !0, opacity: 0.9, blending: h.AdditiveBlending, depthWrite: !1 }),
      // what a burnt-out fire leaves on bare floor: faint soot, plainly not alight
      scorchMat: new h.MeshBasicMaterial({ color: 788486, alphaMap: s, transparent: !0, opacity: 0.34, depthWrite: !1 }),
      emberGeo: new h.DodecahedronGeometry(0.035, 0),
      emberMat: new h.MeshBasicMaterial({ color: 16742948 }),
      rimGeo: new h.BoxGeometry(0.96, 0.16, 0.96),
      rimMat: new h.MeshBasicMaterial({ color: 329224 }),
      crackMat: new h.MeshBasicMaterial({ color: 724500, transparent: !0, opacity: 0.5, depthWrite: !1 }),
      draftGeo: new h.SphereGeometry(0.045, 5, 5),
      draftMat: new h.MeshBasicMaterial({ color: 13358561, transparent: !0, opacity: 0.35, depthWrite: !1 })
    };
    for (const a of Object.values(o)) a.userData.shared = !0;
    return this.propRes = o, o;
  }
  /** Drop every prop and the shared resources (new floor or new region textures). */
  resetProps() {
    if (this.clearGroup(this.propsGroup), this.propMap.clear(), this.propRes) {
      for (const t of Object.values(this.propRes))
        t.isMaterial ? Li(t) : t.dispose();
      this.propRes = null;
    }
  }
  static applyPropShadows(t, e) {
    const s = ht.SHADOW_CASTING_PROPS.has(e);
    t.traverse((o) => {
      const a = o;
      if (!a.isMesh) return;
      const n = Array.isArray(a.material) ? a.material[0] : a.material, r = !!n && n.isMeshStandardMaterial === !0 && !n.transparent;
      a.castShadow = s && r, r && (a.receiveShadow = !0);
    });
  }
  placeProp(t, e, s) {
    this.propSeen.add(t);
    const o = this.propMap.get(t);
    if (o && o.sig === e) {
      this.propStats.kept++;
      return;
    }
    o && (this.propsGroup.remove(o.obj), Tt(o.obj));
    const a = s();
    ht.applyPropShadows(a, t.slice(0, t.indexOf(":"))), this.propsGroup.add(a), this.propMap.set(t, { obj: a, sig: e, idx: this.propOriginIdx }), this.propStats.built++;
  }
  /**
   * Doors, grass, stairs, traps, fire, gas, chests, items and the rest. Called on every tile update, so it only
   * builds what is new or changed and keeps the rest (#2588 item 1): before, every prop on the floor was thrown
   * away and rebuilt, with new geometry and materials, each step.
   */
  rebuildProps(t) {
    const e = this.sharedRes(), s = (w) => e[w], o = (w) => e[w], a = () => ({ light: o("coverStoneMat"), dark: o("coverStoneDarkMat") }), n = (w, _, I) => (w.position.set(_, 0, I), w);
    this.propSeen.clear(), this.propStats = { built: 0, kept: 0, removed: 0 };
    let r = !1;
    try {
      const w = this.engine.getDotForecast();
      r = w.gas > 0 && w.lethal;
    } catch {
      r = !1;
    }
    const l = this.engine.state.hero, c = [], d = Ln(t, l), u = (w, _) => w < 0 || _ < 0 || w >= t.width || _ >= t.height ? -1 : (this.visualTileTypes[_ * t.width + w] || 0) - 1;
    for (let w = 0; w < t.height; w++)
      for (let _ = 0; _ < t.width; _++) {
        const I = w * t.width + _, A = t.tiles[I];
        if (!A.explored) continue;
        if (!A.visible) {
          (this.visualTileTypes[I] === F.Chasm + 1 || this.visualTileTypes[I] === F.CollapsingBridge + 1) && c.push({ x: _, y: w });
          continue;
        }
        this.propOriginIdx = I;
        const D = `${_},${w}`, X = this.inPool[I] === 1, O = (C) => (X && (C.position.y = Qt - 0.05), C);
        if (A.trail && A.type === F.Floor) {
          const C = A.trail / 12;
          let P = 0, R = 0;
          const B = l.x - _, E = l.y - w;
          if (A.trail >= 11 && Math.abs(B) <= 1 && Math.abs(E) <= 1 && (B !== 0 || E !== 0))
            P = B, R = E;
          else {
            let K = A.trail;
            for (let J = -1; J <= 1; J++)
              for (let lt = -1; lt <= 1; lt++) {
                if (lt === 0 && J === 0) continue;
                const vt = _ + lt, ct = w + J;
                if (vt < 0 || ct < 0 || vt >= t.width || ct >= t.height) continue;
                const mt = t.tiles[ct * t.width + vt].trail ?? 0;
                mt > K && (K = mt, P = lt, R = J);
              }
          }
          const z = P !== 0 || R !== 0 ? Math.atan2(-P, -R) : 0, N = Math.round(z / Math.PI * 4);
          this.placeProp(`trail:${D}`, `t${Math.ceil(A.trail / 3)}:${N}`, () => {
            const K = f0(16486972, 0.16 + 0.54 * C, z, (_ + w & 1) === 1);
            return K.position.set(_, 0.03, w), K;
          });
        }
        if (A.type === F.DoorClosed || A.type === F.DoorOpen || A.type === F.DoorLocked || A.type === F.BossExitLocked)
          this.placeProp(`door:${D}`, `${A.type}:${u(_ - 1, w) === F.Wall}`, () => {
            const C = _ > 0 && u(_ - 1, w) === F.Wall, P = A.type === F.DoorLocked ? "locked" : A.type === F.BossExitLocked ? "boss" : "wood", { root: R, hinge: B } = uc(P, _ * 7 + w * 13, o("doorFrameMat"), t.region);
            R.position.set(_, 0, w), R.rotation.y = C ? 0 : -Math.PI / 2;
            const E = this.doorSwingAnims.get(D);
            let z = A.type === F.DoorOpen ? 1 : A.ajar ? 0.32 : 0;
            if (E) {
              const N = Math.min(1, E.age / E.duration), K = 1 - Math.pow(1 - N, 3);
              z = E.opening ? K : 1 - K;
            }
            return B.rotation.y = z * ea, R.userData.doorKey = D, R.userData.doorHinge = B, R.userData.doorBaseYaw = 0, R;
          });
        else if (A.type === F.Chasm)
          c.push({ x: _, y: w });
        else if (A.type === F.HighGrass)
          this.placeProp(`grass:${D}`, "g", () => Er(_, w, {
            blade: s("grassGeo"),
            moss: s("mossGeo"),
            mushroomStem: s("shroomStemGeo"),
            mushroomCap: s("shroomCapGeo"),
            grasses: [o("grassMat"), o("grassMatLight"), o("grassMatOlive")],
            mushroomStemMaterial: o("shroomStemMat"),
            mushroomCapMaterial: o("shroomCapMat")
          }));
        else if (A.type === F.StairsDown || A.type === F.StairsUp) {
          const C = !!t.perilousStairs && t.perilousStairs.x === _ && t.perilousStairs.y === w;
          this.placeProp(`stairs:${D}`, `${A.type}:${C}:${t.region}`, () => {
            const P = m0(A.type === F.StairsDown, t.region);
            return P.position.set(_, 0, w), C && (g0(P), P.add(new h.Mesh(el(), fs()))), P;
          });
        } else if (A.type === F.AlchemyPot)
          this.placeProp(`pot:${D}`, "p", () => {
            const C = w0();
            return C.position.set(_, 0, w), C;
          });
        else if (A.type === F.Ledge)
          this.placeProp(`ledge:${D}`, "l", () => n(sc(I, a()), _, w));
        else if (A.type === F.Crate) {
          const C = t.mimicDisguises?.some((P) => P.x === _ && P.y === w) ?? !1;
          this.placeProp(`crate:${D}`, `c:${C}`, () => n(Zh(I, C), _, w));
        } else if (A.type === F.Pillar)
          this.placeProp(`pillar:${D}`, X ? "pl~" : "pl", () => O(n(Qh(I, a()), _, w)));
        else if (A.type === F.Brazier)
          this.placeProp(`brazier:${D}`, "br", () => {
            const C = tc(I), P = [];
            for (const [R, B, E, z] of [["fireGeo", "fireMat", 0.8, 0.55], ["fireCoreGeo", "fireCoreMat", 0.8, 0.7]]) {
              const N = new h.Mesh(s(R), o(B));
              N.position.y = Jh, N.scale.set(E, z, E), N.userData.base = [E, z], N.userData.ph = I + P.length * 1.7, N.renderOrder = 3, C.add(N), P.push(N);
            }
            return C.userData.fireLayers = P, n(C, _, w);
          });
        else if (A.type === F.Fungus)
          this.placeProp(`fungus:${D}`, "fg", () => n(ac(I), _, w));
        else if (A.type === F.PuffShroom)
          this.placeProp(`shroom:${D}`, "sh", () => n(nc(I), _, w));
        else if (A.type === F.Mirror)
          this.placeProp(`mirror:${D}`, X ? "mr~" : "mr", () => O(n(ec(a()), _, w)));
        else if (A.type === F.Basin)
          this.placeProp(`basin:${D}`, "p", () => n(ic(I, a()), _, w));
        else if (A.type === F.Barricade)
          this.placeProp(`bar:${D}`, "b", () => {
            const C = y0();
            return C.position.set(_, 0, w), C;
          });
        else if (A.type === F.Bookshelf)
          this.placeProp(`shelf:${D}`, "s", () => {
            const C = M0();
            return C.position.set(_, 0, w), C;
          });
        else if (A.type === F.IronBars && t.works?.gates?.some((C) => C.wx === _ && C.wy === w || C.x === _ && C.y === w)) {
          const C = t.works.gates.find((P) => P.wx === _ && P.wy === w);
          if (C) {
            const P = C.down ? "down" : C.winding ? "winding" : "ready";
            this.placeProp(`winch:${D}`, P, () => n(eh(P), _, w));
          }
        } else if (A.type === F.IronBars)
          this.placeProp(`bars:${D}`, "i", () => {
            const C = x0();
            return C.position.set(_, 0, w), C;
          });
        else if (A.type === F.Crystal) {
          const C = !!t.works?.glow?.[I];
          this.placeProp(`crys:${D}`, `${X ? "c~" : "c"}${C}`, () => {
            const P = b0(C);
            return P.position.set(_, 0, w), O(P);
          });
        } else if (A.type === F.Statue && !this.landmarkBody.has(w * t.width + _)) {
          const C = t.works?.watchers?.find((P) => P.x === _ && P.y === w);
          this.placeProp(`statue:${D}`, `${X ? "s~" : "s"}${C ? `w${!!C.rest}` : ""}`, () => {
            const P = C ? Jl(C.dx, C.dy, !!C.rest) : Ga();
            return P.position.set(_, 0, w), O(P);
          });
        } else if (A.type === F.PylonInactive || A.type === F.PylonActive)
          this.placeProp(`pylon:${D}`, `${A.type}`, () => {
            const C = S0(A.type === F.PylonActive);
            return C.position.set(_, 0, w), A.type === F.PylonActive && (C.userData.bob = _ + w), C;
          });
        else if (A.type === F.Floor && t.region === "sewers") {
          const C = (_ * 73856093 ^ w * 19349663) >>> 0, P = _ > 0 && u(_ - 1, w) === F.Water || _ + 1 < t.width && u(_ + 1, w) === F.Water || w > 0 && u(_, w - 1) === F.Water || w + 1 < t.height && u(_, w + 1) === F.Water, R = w > 0 && u(_, w - 1) === F.Wall;
          P && C % 7 === 0 ? this.placeProp(`grate:${D}`, "g", () => {
            const B = new h.Mesh(To(), fs());
            return B.position.set(_, 6e-3, w), B.scale.setScalar(0.84), B;
          }) : R && C % 11 === 0 && this.placeProp(`shroom:${D}`, "m", () => {
            const B = new h.Mesh(Co(!1), pi());
            return B.position.set(_ + (C % 5 - 2) * 0.12, 0, w - 0.38), B;
          });
        } else if (A.type === F.TrapRevealed) {
          const C = A.trap?.kind || "dart";
          this.placeProp(`trap:${D}`, `t:${C}`, () => {
            const P = Ao(C);
            return P.position.set(_, 0, w), P;
          });
        } else if (A.type === F.LeverOff || A.type === F.LeverOn) {
          const C = t.puzzles?.some((P) => P.kind === "sluice" && P.leverX === _ && P.leverY === w) || t.rooms.some((P) => P.kind === "boss" && P.id === A.roomId);
          this.placeProp(`lever:${D}`, `${A.type}:${C}`, () => {
            const P = C ? v0(A.type === F.LeverOn) : P0(A.type === F.LeverOn);
            return P.position.set(_, 0, w), P;
          });
        } else if (A.type === F.PressurePlate)
          this.placeProp(`plate:${D}`, "p", () => {
            const C = k0();
            return C.position.set(_, 0, w), C;
          });
        else if (A.type === F.PushBlock)
          this.placeProp(`push:${D}`, "p", () => {
            const C = I0();
            return C.position.set(_, 0, w), C;
          });
        else if (A.type === F.SealedDoor)
          this.placeProp(`seal:${D}`, `g:${u(_ - 1, w) === F.Wall}:${u(_ + 1, w) === F.Wall}`, () => {
            const C = _ > 0 && u(_ - 1, w) === F.Wall, P = _ < t.width - 1 && u(_ + 1, w) === F.Wall, R = T0();
            return R.position.set(_, 0, w), R.rotation.y = C || P ? 0 : Math.PI / 2, R;
          });
        else if (A.type === F.VaultGate) {
          const C = t.puzzles?.some((R) => R.kind === "sluice" && R.gateX === _ && R.gateY === w), P = u(_ - 1, w) === F.Wall || u(_ + 1, w) === F.Wall;
          this.placeProp(`gate:${D}`, `g:${C}:${P}`, () => {
            const R = C0(C);
            return R.position.set(_, 0, w), R.rotation.y = P ? 0 : Math.PI / 2, R;
          });
        } else A.type === F.CollapsingBridge && (c.push({ x: _, y: w }), this.placeProp(`plank:${D}`, "p", () => {
          const C = _0();
          C.position.set(_, 0, w);
          const P = (R, B) => R >= 0 && B >= 0 && R < t.width && B < t.height && u(R, B) === F.Chasm;
          return (P(_, w - 1) || P(_, w + 1)) && (C.rotation.y = Math.PI / 2), C;
        }));
        if (A.visible && A.bonePile && this.placeProp(`bone:${D}`, `b:${A.bonePile}`, () => {
          const C = new h.Mesh(Yr(), pi());
          return C.position.set(_, 0, w), C.rotation.y = (_ * 5 + w * 3) % 6, C;
        }), A.visible && A.fire > 0) {
          this.placeProp(`fire:${D}`, "f", () => {
            const P = new h.Group();
            P.position.set(_, 0, w);
            const R = _ * 7.31 + w * 3.17, B = (mt) => {
              const gt = o(mt).clone();
              return gt.userData = { fireClone: !0 }, gt;
            }, E = B("fireBedMat"), z = B("fireGlowMat"), N = B("emberMat");
            P.userData.fireMats = { bed: E, glow: z, ember: N }, P.userData.fireLife = al(A.fire), P.userData.fireKey = `fire:${D}`;
            const K = new h.Mesh(s("fireBedGeo"), E);
            K.position.y = 0.012;
            const J = new h.Mesh(s("fireBedGeo"), z);
            J.position.y = 0.016, J.scale.setScalar(1.1), P.userData.fireGlow = J, P.userData.firePhase = R, P.add(K, J);
            const lt = this.gfxQuality === "low" || Is();
            for (let mt = 0; mt < (lt ? 2 : 5); mt++) {
              const gt = R + mt * 1.26, St = new h.Mesh(s("emberGeo"), N);
              St.position.set(Math.cos(gt) * (0.12 + mt % 3 * 0.07), 0.02, Math.sin(gt) * (0.12 + mt % 3 * 0.07)), St.rotation.set(gt, gt * 2, 0), P.add(St);
            }
            const vt = [], ct = (mt, gt, St, xt, Pt, it) => {
              const Dt = new h.Mesh(s(mt), o(gt));
              Dt.position.set(St, 0.02, xt), Dt.scale.set(Pt, it, Pt), Dt.userData.base = [Pt, it], Dt.userData.ph = R + vt.length * 1.7, Dt.renderOrder = 3, P.add(Dt), vt.push(Dt);
            };
            if (ct("fireGeo", "fireMat", 0, 0, 1.05, 1), !lt) {
              for (let mt = 0; mt < 3; mt++) {
                const gt = R + mt * 2.09;
                ct("fireGeo", "fireMidMat", Math.cos(gt) * 0.12, Math.sin(gt) * 0.12, 0.6, 0.55 + mt * 37 % 3 * 0.12);
              }
              ct("fireGeo", "fireMidMat", 0, 0, 0.7, 0.85);
            }
            return ct("fireCoreGeo", "fireCoreMat", 0, 0, 1, 1), P.userData.fireLayers = vt, P;
          });
          const C = this.propMap.get(`fire:${D}`)?.obj.userData.fireLife;
          C && nl(C, A.fire), this.scorchTiles.delete(D);
        } else A.visible && this.scorchTiles.has(D) && A.type !== F.Water && !this.propMap.has(`fire:${D}`) && this.placeProp(`scorch:${D}`, "s", () => {
          const C = new h.Mesh(s("fireBedGeo"), o("scorchMat"));
          return C.position.set(_, 9e-3, w), C.rotation.y = (_ * 1.7 + w * 2.3) % Math.PI, C.scale.setScalar(0.85), C;
        });
        if (A.visible && A.toxicGas > 0.5) {
          const C = Math.min(10, Math.round(A.toxicGas)), P = r && Math.max(Math.abs(_ - l.x), Math.abs(w - l.y)) <= 2 && A.toxicGas > 0.8;
          this.placeProp(`gas:${D}`, `${C}:${P}`, () => {
            const R = z0(_ * 7 + w, A.toxicGas, P);
            return R.position.set(_, 0, w), R;
          });
        }
        if (A.visible && (A.steam ?? 0) > 0) {
          const C = A.steam ?? 0;
          this.placeProp(`steam:${D}`, `${C}`, () => {
            const P = A0(_ * 11 + w, C);
            return P.position.set(_, 0, w), P;
          });
        }
        if (A.visible && (A.ward ?? 0) > 0) {
          const C = Math.min(8, A.ward), P = Ed((R, B) => (t.tiles[B * t.width + R]?.ward ?? 0) > 0, _, w);
          this.placeProp(`ward:${D}`, `${C}:${P.join(";")}`, () => {
            const R = Ld(C, P);
            return R.position.set(_, 0, w), R;
          });
        }
        if (A.visible && A.type === F.Ice) {
          const C = (A.ice ?? 0) <= En;
          this.placeProp(`ice:${D}`, `${C}`, () => n(lo(I, C), _, w));
        }
        const j = t.works?.gates?.find((C) => C.x === _ && C.y === w);
        j && this.placeProp(`dropgate:${D}`, `${!!j.down}`, () => {
          const C = n(sh(!!j.down), _, w);
          return C.rotation.y = oh(t, _, w) ? 0 : Math.PI / 2, C;
        });
        const Y = t.works?.vents?.find((C) => C.x === _ && C.y === w);
        Y && this.placeProp(`vent:${D}`, `${A.heat ?? 0}:${!!Y.iced}`, () => n(ih(A.heat ?? 0, !!Y.iced, I), _, w));
        const k = A.visible ? t.seeps?.find((C) => C.x === _ && C.y === w) : void 0;
        if (k && this.placeProp(`seep:${D}`, k.state ?? "open", () => {
          const C = Ao("toxic_vent");
          return k.state === "iced" && C.add(lo(I, !1)), n(C, _, w);
        }), A.visible && (A.oil ?? 0) > 0) {
          const C = A.oil ?? 0;
          this.placeProp(`oil:${D}`, `${C}`, () => {
            const P = R0(_ * 13 + w, C);
            return P.position.set(_, 0, w), P;
          });
        }
        const f = t.flares?.find((C) => C.x === _ && C.y === w && C.turns > 0);
        A.visible && f && this.placeProp(`flare:${D}`, f.candle ? `candle${f.turns <= 8 ? ":low" : ""}` : `${f.turns}`, () => {
          const C = f.candle ? D0(f.turns <= 8) : G0(_ * 17 + w, f.turns);
          return C.position.set(_, 0, w), C;
        });
        const G = d.find((C) => C.x === _ && C.y === w);
        G && this.placeProp(`gloam:${D}`, G.kind, () => {
          const C = F0(G.kind);
          return C.position.set(_, 0.03, w), C;
        });
        const $ = t.signs?.find((C) => C.x === _ && C.y === w);
        if ($) {
          const C = On($.id)?.by ?? "flame";
          this.placeProp(`sign:${D}`, `${C}:${!!$.read}`, () => {
            const P = qc(C, !!$.read, _ * 7919 + w * 104729);
            return P.position.set(_, 0.026, w), P;
          });
        }
        if (A.type === F.DoorSecret) {
          const C = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 }
          ];
          for (const P of C) {
            const R = _ + P.dx, B = w + P.dz;
            if (R < 0 || B < 0 || R >= t.width || B >= t.height) continue;
            const E = t.tiles[B * t.width + R], z = u(R, B);
            if (!(!E || !E.explored || z < 0 || z === F.Wall || z === F.Void || z === F.DoorSecret)) {
              this.placeProp(`crack:${D}`, `${P.dx},${P.dz}`, () => {
                const N = new h.Mesh(tl((_ + w) % 3), o("crackMat"));
                return N.rotation.y = Math.atan2(P.dx, P.dz), N.position.set(_ + P.dx * 0.512, 0.52, w + P.dz * 0.512), N;
              }), E.visible && this.placeProp(`draft:${D}`, `${P.dx},${P.dz}`, () => {
                const N = o("draftMat").clone();
                N.userData.shared = !1;
                const K = new h.Mesh(s("draftGeo"), N);
                return K.position.set(_ + P.dx * 0.54, 0.42, w + P.dz * 0.54), K.userData.secretDraft = {
                  bx: _ + P.dx * 0.52,
                  bz: w + P.dz * 0.52,
                  dx: P.dx,
                  dz: P.dz,
                  phase: (_ * 1.7 + w * 2.3) % 6.28
                }, K;
              });
              break;
            }
          }
        }
      }
    if (this.propOriginIdx = -1, c.length) {
      const w = c.map(({ x: I, y: A }) => `${I},${A}`).join(";");
      this.placeProp("rim:batch", w, () => ol(c, s("rimGeo"), o("rimMat")));
      const _ = Qr(c, (I, A) => {
        const D = u(I, A);
        return D < 0 || D === F.Void ? null : D === F.Chasm || D === F.CollapsingBridge;
      });
      this.placeProp("rimedge:batch", _.map((I) => `${I.x},${I.y},${I.dx},${I.dy}`).join(";"), () => Jr(_));
    }
    for (const w of t.chests)
      !t.tiles[w.y * t.width + w.x]?.visible || w.opened && w.isMimic || (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`chest:${w.id}`, `${w.x},${w.y}:${w.opened}:${!!w.isMimic}:${!!w.cursed}`, () => {
        const I = B0(w.opened, !!w.isMimic), A = `${w.x},${w.y}`;
        I.userData.chestTile = A;
        const D = this.chestOpenAnims.get(A);
        if (D && w.opened && (I.userData.chestLid.rotation.x = ho(D.age * D.speed)), w.cursed && !w.opened) {
          const X = new h.Mesh(
            new h.RingGeometry(0.36, 0.44, 6),
            new h.MeshBasicMaterial({ color: 9133302, side: h.DoubleSide, transparent: !0, opacity: 0.55, depthWrite: !1 })
          );
          X.rotation.x = -Math.PI / 2, X.position.y = 0.025, I.add(X);
        }
        return I.position.set(w.x, 0, w.y), I;
      }));
    for (const w of t.shrines ?? [])
      t.tiles[w.y * t.width + w.x]?.visible && (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`shrine:${w.x},${w.y}`, `${w.kind}:${w.used}:${!!w.isMimic}`, () => {
        const I = L0(w.kind, w.used);
        if (!w.used && w.isMimic) {
          const A = new h.Mesh(
            new h.RingGeometry(0.32, 0.42, 24),
            new h.MeshBasicMaterial({ color: 15680580, side: h.DoubleSide, transparent: !0, opacity: 0.45, depthWrite: !1 })
          );
          A.rotation.x = -Math.PI / 2, A.position.y = 0.025, I.add(A);
        }
        return I.position.set(w.x, 0, w.y), I;
      }));
    for (const w of t.stations ?? []) {
      const _ = w.y * t.width + w.x;
      t.tiles[_]?.explored && (this.propOriginIdx = _, this.placeProp(`station:${w.id}`, `${w.kind}:${w.used}`, () => n(Wc(w.kind, w.used), w.x, w.y)));
    }
    for (const w of t.campfires ?? []) {
      const _ = w.y * t.width + w.x;
      !t.tiles[_]?.explored || t.strange?.x === w.x && t.strange.y === w.y || (this.propOriginIdx = _, this.placeProp(`campfire:${w.id}`, "", () => n(Vc(), w.x, w.y)), t.tiles[_].visible && (this.placeProp(`campflame:${w.id}`, "", () => n($c(w.x * 1.7 + w.y), w.x, w.y)), w.npc && !w.npc.traded && this.placeProp(`camper:${w.id}`, w.npc.name, () => {
        const I = Gi(w.npc.name);
        return I.position.set(w.x + 0.34, 0, w.y - 0.3), I.userData.phase = w.x + w.y, I;
      })));
    }
    for (const w of t.weakWalls ?? []) {
      if (w.breached || !w.seen) continue;
      const _ = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([I, A]) => {
        const D = t.tiles[(w.y + A) * t.width + w.x + I];
        return D?.explored && Wa(D.type);
      });
      _.length && (this.propOriginIdx = (w.y + _[0][1]) * t.width + w.x + _[0][0], this.placeProp(`weakwall:${w.x},${w.y}`, _.join(";"), () => n(Nc(_.map(([I, A]) => ({ dx: I, dz: A }))), w.x, w.y)));
    }
    for (const w of t.barrels ?? [])
      !w.intact || !t.tiles[w.y * t.width + w.x]?.visible || (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`barrel:${w.x},${w.y}`, `${w.kind}`, () => {
        const I = E0(w.kind);
        return I.position.set(w.x, 0, w.y), I;
      }));
    for (const w of t.groundItems) {
      if (!t.tiles[w.y * t.width + w.x]?.visible) continue;
      this.propOriginIdx = w.y * t.width + w.x;
      const I = this.engine.getItemDisplayColor(w.item);
      this.placeProp(`item:${w.item.id}`, `${w.x},${w.y}:${I}:${w.item.templateId}:${w.item.quantity}`, () => {
        const A = co(w.item, I);
        return A.position.set(w.x, 0, w.y), A.userData.bob = w.x * 2 + w.y, A;
      });
    }
    const p = /* @__PURE__ */ new Map();
    for (const w of t.shopItems) p.set(w.y * t.width + w.x, w);
    const g = t.merchant ? new Set(t.merchant.slots.map((w) => w.y * t.width + w.x)) : null;
    for (const w of t.rooms) {
      if (w.kind !== "shop" || t.merchant?.closed) continue;
      const _ = [];
      let I = !1;
      for (let X = w.y + 1; X < w.y + w.h - 1; X++)
        for (let O = w.x + 1; O < w.x + w.w - 1; O++) {
          const j = X * t.width + O;
          t.tiles[j]?.explored && this.visualTileTypes[j] !== 0 && (I = !0), t.tiles[j]?.type === F.Floor && (g ? g.has(j) : p.has(j)) && _.push(j);
        }
      if (!I) continue;
      this.propOriginIdx = -1, this.placeProp(`shop:rug:${w.id}`, `${w.x},${w.y},${w.w},${w.h}`, () => {
        const X = Dc(Math.max(1, w.w - 2.4), Math.max(1, w.h - 2.4));
        return X.position.set(w.x + (w.w - 1) / 2, 0, w.y + (w.h - 1) / 2), X;
      }), _.forEach((X, O) => {
        const j = X % t.width, Y = Math.floor(X / t.width), k = p.get(X);
        t.tiles[X]?.visible && (this.propOriginIdx = X, this.placeProp(`shop:stall:${X}`, k ? `${k.price}:${k.originalPrice ?? ""}:${k.showpiece ?? ""}` : "sold", () => {
          const f = Rc(k?.price, k?.isDeal ? k.originalPrice : void 0, O, k?.showpiece);
          return f.position.set(j, 0, Y), f;
        }));
      });
      const A = Wn(t, w), D = A ? A.y * t.width + A.x : -1;
      if (D >= 0 && t.tiles[D]?.visible) {
        this.propOriginIdx = D;
        const X = D % t.width, O = Math.floor(D / t.width), j = t.merchant?.kind;
        this.placeProp(`shop:merchant:${w.id}`, `${X},${O},${j ?? ""}`, () => {
          const Y = zc(j);
          return Y.position.set(X + 0.22, 0, O + 0.22), Y.userData.phase = X * 1.3 + O, Y;
        });
      }
    }
    for (const w of t.shopItems) {
      if (!t.tiles[w.y * t.width + w.x]?.visible) continue;
      this.propOriginIdx = w.y * t.width + w.x;
      const I = this.engine.getItemDisplayColor(w.item);
      this.placeProp(`shop:${w.item.id}`, `${w.x},${w.y}:${I}`, () => {
        const A = co(w.item, I);
        return A.position.set(w.x - 0.06, Jt + 0.04, w.y - 0.06), A.scale.setScalar(0.85), A.userData.bob = w.x + w.y, A.userData.bobBase = Jt + 0.04, A.userData.bobAmp = 0.03, A;
      });
    }
    if (t.questNpc && !t.questNpc.rewardClaimed) {
      const w = t.questNpc;
      t.tiles[w.y * t.width + w.x]?.visible && (this.propOriginIdx = w.y * t.width + w.x, this.placeProp("npc", `${w.x},${w.y}:${w.npcName}`, () => {
        const I = kc(w.npcName);
        return I.position.set(w.x, 0, w.y), I.userData.phase = w.x * 1.3 + w.y, I;
      }));
    }
    for (const w of t.sconces ?? [])
      t.tiles[w.fy * t.width + w.fx]?.visible && (this.propOriginIdx = w.fy * t.width + w.fx, this.placeProp(`sconce:${w.id}`, `${w.lit}`, () => {
        const I = O0(w.lit, w.fx - w.x, w.fy - w.y);
        return I.position.set(w.x, 0, w.y), I;
      }));
    const M = t.inscription;
    M?.seen && (this.propOriginIdx = M.fy * t.width + M.fx, this.placeProp("inscription", `${M.entry}:${!!M.read}:${M.x},${M.y}`, () => {
      const w = W0(Vn(M), !!M.read, M.fx - M.x, M.fy - M.y);
      return w.position.set(M.x, 0, M.y), w;
    }));
    const m = t.wayside;
    m && (t.tiles[m.fy * t.width + m.fx]?.visible || t.tiles[m.y * t.width + m.x]?.visible) && (this.propOriginIdx = m.fy * t.width + m.fx, this.placeProp(`wayside:${m.id}`, `${m.kind}:${!!m.used}`, () => {
      const w = V0(m.kind, !!m.used, m.fx - m.x, m.fy - m.y);
      return w.position.set(m.x, 0, m.y), w;
    }));
    const x = t.strange;
    x && t.tiles[x.y * t.width + x.x]?.explored && (this.propOriginIdx = x.y * t.width + x.x, this.placeProp(`strange:${x.id}`, `${!!x.done}`, () => {
      const w = jc(x.id, !!x.done);
      return w.position.set(x.x, 0, x.y), w;
    }));
    const v = t.legacy;
    v && t.tiles[v.y * t.width + v.x]?.explored && (this.propOriginIdx = v.y * t.width + v.x, this.placeProp(`legacy:${v.who.id}`, "", () => {
      const w = Jc($n(v.who.id));
      return w.position.set(v.x, 0, v.y), w;
    }));
    for (const w of t.ways ?? [])
      !w.seen || w.open || !t.tiles[w.fy * t.width + w.fx]?.explored || (this.propOriginIdx = w.fy * t.width + w.fx, this.placeProp(`way:${w.id}`, `${w.worked ?? 0}`, () => {
        const _ = Uc(w.id, (w.worked ?? 0) > 0, w.fx - w.x, w.fy - w.y);
        return _.position.set(w.x, 0, w.y), _;
      }));
    const y = t.meeting;
    y && !(y.done && Nn(y.id)?.leaves) && t.tiles[y.y * t.width + y.x]?.explored && (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`meeting:${y.id}`, `${!!y.done}`, () => {
      const w = Hc(y.id, !!y.done);
      return w.position.set(y.x, 0, y.y), w;
    }));
    const T = t.veiled;
    if (T?.seen && t.tiles[T.fy * t.width + T.fx]?.visible) {
      const w = Un(this.engine.state.hero);
      this.propOriginIdx = T.fy * t.width + T.fx, this.placeProp(`veiled:${T.kind}`, `${!!T.used}:${w}`, () => {
        const _ = Xc(T.kind, !!T.used, w, T.fx - T.x, T.fy - T.y);
        return _.position.set(T.x, 0, T.y), _;
      });
    }
    for (const w of t.power?.sockets ?? []) {
      if (!t.tiles[w.fy * t.width + w.fx]?.visible) continue;
      this.propOriginIdx = w.fy * t.width + w.fx;
      const _ = Hn[w.kind].cost, I = t.power.left >= _;
      this.placeProp(`socket:${w.kind}`, `${!!w.on}:${I}`, () => {
        const A = qh(w.kind, _, !!w.on, I, w.fx - w.x, w.fy - w.y);
        return A.position.set(w.x, 0, w.y), A;
      });
    }
    if (t.breathing) {
      const w = jn(t.breathing);
      for (const [_, I, A, D, X] of [
        ["now", w.now, "aoe", 11006928, 0.55],
        ["next", w.next, "hover", 16639626, w.inTurns <= 1 ? 0.95 : 0.6]
      ])
        t.tiles[I.y * t.width + I.x]?.visible && (this.propOriginIdx = I.y * t.width + I.x, this.placeProp(`breath:${_}`, `${I.x},${I.y}:${X}`, () => {
          const O = de(A, D, 2.9, X);
          return O.rotation.x = -Math.PI / 2, O.position.set(I.x, 0.05, I.y), O;
        }));
    }
    const L = t.explorer;
    L && L.state === "waiting" && t.tiles[L.y * t.width + L.x]?.visible && (this.propOriginIdx = L.y * t.width + L.x, this.placeProp("explorer", `${L.x},${L.y}`, () => {
      const w = Tc();
      return w.position.set(L.x, 0.02, L.y), w;
    }));
    const W = t.questNpc;
    if (W && W.prisonerX !== void 0 && W.prisonerY !== void 0 && !W.prisonerFreed) {
      const w = W.prisonerX, _ = W.prisonerY;
      t.tiles[_ * t.width + w]?.visible && (this.propOriginIdx = _ * t.width + w, this.placeProp("prisoner", `${w},${_}`, () => {
        const I = Ic();
        return I.position.set(w, 0.02, _), I;
      }));
    }
    for (const [w, _] of this.propMap) {
      if (this.propSeen.has(w)) continue;
      const I = t.tiles[_.idx];
      if (!(w.startsWith("fire:") || w.startsWith("gas:") || w.startsWith("draft:")) && I?.explored && !I.visible) continue;
      const D = _.obj.userData.fireLife;
      if (D && I?.visible && D.outAge < cl) {
        rl(D), this.propSeen.add(w);
        continue;
      }
      this.propsGroup.remove(_.obj), Tt(_.obj), this.propMap.delete(w), this.propStats.removed++;
    }
  }
  /** An additive pool of light lying on the floor (a spell's glow, the level-up's warmth); caller owns it. */
  floorGlow(t, e, s, o, a) {
    const n = Ce("glow", s, o, a), r = n.material;
    return r.blending = h.AdditiveBlending, r.depthWrite = !1, n.rotation.x = -Math.PI / 2, n.position.set(t, 0.035, e), n.renderOrder = 3, this.fxGroup.add(n), n;
  }
  /** A turning rune circle on the floor that spreads and fades (level-up). */
  spawnRune(t, e, s, o, a, n, r, l) {
    const c = Ce("rune", s, o, 0), d = c.material;
    d.blending = h.AdditiveBlending, c.rotation.x = -Math.PI / 2, c.position.set(t, 0.05, e), c.renderOrder = 4, this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: a, kind: "rune", spin: n, grow: r, peak: l });
  }
  spawnShockwaveRing(t, e, s, o = 0.45) {
    this.waterImpact(t, e, 0.9);
    const a = new h.Mesh(
      new h.RingGeometry(0.18, 0.34, 24),
      new h.MeshBasicMaterial({ color: s, side: h.DoubleSide, transparent: !0, opacity: 0.85, depthWrite: !1 })
    );
    a.rotation.x = -Math.PI / 2, a.position.set(t, 0.08, e), this.fxGroup.add(a), this.transientFx.push({ mesh: a, age: 0, life: o, kind: "ring" });
  }
  /** Screen pan -1..1 of a world point, for positional ambience. */
  panOf(t, e) {
    return this.tmpV3.set(t, 0.3, e).project(this.viewCam), Math.max(-1, Math.min(1, this.tmpV3.x));
  }
  /** The preset of the pool under a point this viewer can see, or null off the water. */
  onWater(t, e) {
    const s = this.engine.getFloor(), o = Math.round(t), a = Math.round(e);
    if (o < 0 || a < 0 || o >= s.width || a >= s.height) return null;
    const n = a * s.width + o, r = s.tiles[n];
    return !r?.visible || r.type !== F.Water ? null : ja[si[this.waterPresets[n]] ?? "sewer"];
  }
  /** One footfall in water: a ring that leans the way the body moves, and droplets kicked ahead of it. */
  wadeFx(t, e, s, o, a, n) {
    const r = this.onWater(e, s);
    if (!r) return;
    const l = t.root.userData.gait === "hover", c = Ps(t.kind ?? ""), d = Math.max(0.6, Math.min(2, t.baseScale)) * (c === "stone" || c === "metal" ? 1.4 : 1), u = d >= 1.3, p = Math.hypot(o, a) || 1, g = t.root.userData.waterFoot = (t.root.userData.waterFoot ?? 1) * -1;
    this.waterRings.add(e - a / p * 0.09 * g, s + o / p * 0.09 * g, (l ? 0.12 : 0.34 * d) * (n ? 1.5 : 1), o, a), !(l || this.particleQuality === "low") && (st(this.pool, "water", { x: e, y: Qt, z: s, dx: o / p * 0.7, dz: a / p * 0.7, color: r.splash, intensity: (n ? 0.8 : 0.4) * d, scale: 0.5 + 0.12 * d }), u && t !== this.heroVisual && this.splashCue(e, s, n ? 0.7 : 0.45));
  }
  /** Something struck or fell into water: a ring and a splash by its weight. Several cues for one blow count once. */
  waterImpact(t, e, s, o = 0, a = 0) {
    const n = this.onWater(t, e);
    if (!n || this.reduceMotion) return;
    const r = this.lastSplash;
    if (this.elapsed - r.at < 0.12 && Math.hypot(r.x - t, r.z - e) < 0.6) return;
    this.lastSplash = { x: t, z: e, at: this.elapsed }, this.waterRings.add(t, e, s, o, a);
    const l = Math.hypot(o, a) || 1;
    this.combatParticles && st(this.pool, "water", { x: t, y: Qt, z: e, dx: o / l * 0.5, dz: a / l * 0.5, color: n.splash, intensity: (0.5 + s) * this.combatParticleIntensity * (this.particleQuality === "low" ? 0.5 : 1), scale: 0.6 + s * 0.5 }), this.splashCue(t, e, Math.min(1, s));
  }
  splashCue(t, e, s) {
    const o = this.heroVisual.root.position, a = 1 - Math.hypot(t - o.x, e - o.z) / 10;
    a > 0 && this.callbacks.onAmbientCue?.("splash", this.panOf(t, e), s * a);
  }
  ripple(t, e, s, o = 0.012) {
    if (!rs(this.engine.getFloor(), t, e, 0.03)) return;
    let a = this.ripples.find((n) => !n.mesh.visible);
    if (!a) {
      if (this.ripples.length >= 12) return;
      const n = new h.RingGeometry(0.82, 1, 28);
      n.rotateX(-Math.PI / 2);
      const r = new h.MeshBasicMaterial({ color: 13624558, transparent: !0, opacity: 0, depthWrite: !1 }), l = new h.Mesh(n, r);
      l.renderOrder = 3, this.scene.add(l), a = { mesh: l, age: 0, life: 1, max: s }, this.ripples.push(a);
    }
    a.mesh.position.set(t, o, e), a.mesh.scale.setScalar(0.02), a.mesh.visible = !0, a.age = 0, a.life = 0.9 + s * 0.6, a.max = s;
  }
  /**
   * Cosmetic life in the rooms the hero can see. Purely visual: it reads the floor and never touches game state, so
   * it can't affect movement, bots or turns. Off on Low graphics and with reduced motion (rings still finish).
   */
  updateAmbientLife(t, e, s) {
    for (const a of this.ripples) {
      if (!a.mesh.visible) continue;
      const n = Math.round(a.mesh.position.x), r = Math.round(a.mesh.position.z);
      if (n < 0 || r < 0 || n >= e.width || r >= e.height || !e.tiles[r * e.width + n]?.visible) {
        a.mesh.visible = !1;
        continue;
      }
      a.age += t;
      const l = a.age / a.life;
      if (l >= 1) {
        a.mesh.visible = !1;
        continue;
      }
      const d = 0.03 + (1 - (1 - l) * (1 - l)) * a.max;
      if (!rs(e, a.mesh.position.x, a.mesh.position.z, d)) {
        a.mesh.visible = !1;
        continue;
      }
      a.mesh.scale.setScalar(d), a.mesh.material.opacity = 0.42 * (1 - l) * (1 - l);
    }
    if (this.ambientTimer -= t, this.ambientTimer <= 0 && this.callbacks.onAmbientField) {
      this.ambientTimer = 0.4;
      let a = 1 / 0, n = s.x, r = s.z;
      for (const v of this.torchLights) {
        if (!v.flame.visible) continue;
        const y = Math.hypot(v.x - s.x, v.y - s.z);
        y < a && (a = y, n = v.x, r = v.y);
      }
      for (const v of this.themeGlows) {
        if (v.flick < 0.9 || v.size < 1 || !e.tiles[v.idx]?.visible) continue;
        const y = Math.hypot(v.x - s.x, v.z - s.z);
        y < a && (a = y, n = v.x, r = v.z);
      }
      let l = 0;
      for (const v of this.waterCoords)
        Math.abs(v.x - s.x) > 5 || Math.abs(v.y - s.z) > 5 || e.tiles[v.idx].visible && l++;
      const c = Math.round(s.x), d = Math.round(s.z), u = e.tiles[d * e.width + c], p = u && u.roomId >= 0 ? e.rooms.find((v) => v.id === u.roomId) : void 0, g = e.landmark;
      let M, m = 0, x = 0;
      if (g?.found) {
        const v = g.x + (g.w - 1) / 2, y = g.y + (g.h - 1) / 2, T = Math.hypot(v - s.x, y - s.z);
        T < 10 && (M = Xn(g.id)?.sound, m = Math.max(0, 1 - T / 10), x = this.panOf(v, y));
      }
      this.callbacks.onAmbientField({
        landmark: M,
        landmarkNear: m,
        landmarkPan: x,
        torch: a === 1 / 0 ? 0 : Math.max(0, 1 - a / 7),
        torchPan: a === 1 / 0 ? 0 : this.panOf(n, r),
        water: Math.min(1, l / 10),
        theme: p ? this.roomThemes.get(p.id) ?? "plain" : "plain",
        space: p ? Math.min(1, p.w * p.h / 70) : 0.1
      });
    }
    for (let a = this.pendingDrips.length - 1; a >= 0; a--) {
      const n = this.pendingDrips[a];
      if (this.elapsed < n.at) continue;
      this.pendingDrips.splice(a, 1);
      const r = Math.round(n.x), l = Math.round(n.z);
      if ((r >= 0 && l >= 0 && r < e.width && l < e.height ? e.tiles[l * e.width + r] : void 0)?.visible) {
        const u = this.onWater(n.x, n.z);
        u ? this.waterRings.add(n.x, n.z, 0.2) : this.ripple(n.x, n.z, 0.22), st(this.pool, "water", { x: n.x, y: u ? Qt : 0, z: n.z, color: u?.splash, intensity: 0.25, scale: 0.45 });
      }
      const d = Math.hypot(n.x - s.x, n.z - s.z);
      d < 9 && this.callbacks.onAmbientCue?.("drip", this.panOf(n.x, n.z), 1 - d / 9);
    }
    if (!this.atmosphereEnabled || this.particleQuality === "low" || this.reduceMotion) return;
    const o = Nh(this.particleQuality, Is());
    if (this.moteSpawnAccum += t, this.moteSpawnAccum >= 0.35) {
      this.moteSpawnAccum = 0;
      const a = Math.round(s.x), n = Math.round(s.z), r = a >= 0 && n >= 0 && a < e.width && n < e.height ? e.tiles[n * e.width + a] : void 0, l = r && r.roomId >= 0 ? this.roomThemes.get(r.roomId) : void 0;
      if (this.builtRegion === "halls" && o.ashEmbers > 0) {
        const c = Math.max(1, Math.round(o.ashEmbers / 14));
        for (let d = 0; d < c; d++) {
          const u = s.x + (Math.random() - 0.5) * 9, p = s.z + (Math.random() - 0.5) * 9, g = Math.round(u), M = Math.round(p), m = g >= 0 && M >= 0 && g < e.width && M < e.height ? e.tiles[M * e.width + g] : void 0;
          if (!m?.visible || m.type === F.Wall || m.type === F.Chasm) continue;
          const x = d % 2 === 0;
          this.pool.emit(u, 0.12 + Math.random() * 0.4, p, (Math.random() - 0.5) * 0.18, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, x ? 7893356 : 16347926, x ? 0.045 : 0.036, 1.8 + Math.random() * 0.8, -0.18, { shape: "soft", turbulence: 0.22, opacity: x ? 0.42 : 0.72 });
        }
      } else if (o.dustMotes > 0 && (l === "collapsed" || l === "shrine" || this.builtRegion === "prison" || this.builtRegion === "metropolis")) {
        const c = Math.max(1, Math.round(o.dustMotes / 12));
        for (let d = 0; d < c; d++) {
          const u = s.x + (Math.random() - 0.5) * 7.5, p = s.z + (Math.random() - 0.5) * 7.5, g = Math.round(u), M = Math.round(p), m = g >= 0 && M >= 0 && g < e.width && M < e.height ? e.tiles[M * e.width + g] : void 0;
          !m?.visible || m.type === F.Wall || m.type === F.Chasm || this.pool.emit(u, 0.45 + Math.random() * 1.15, p, (Math.random() - 0.5) * 0.06, 0.04 + Math.random() * 0.06, (Math.random() - 0.5) * 0.06, 16708551, 0.032, 2.4 + Math.random() * 1, 0, { shape: "soft", turbulence: 0.15, opacity: 0.3 });
        }
      }
    }
    for (const a of this.themeEmitters)
      if (a.next -= t, !(a.next > 0)) {
        if (!e.tiles[a.idx]?.visible) {
          a.next = 0.6 + Math.random();
          continue;
        }
        switch (a.kind) {
          case "drip": {
            const r = Math.sqrt(2 * Math.max(0.1, a.y - 0.02) / 9);
            this.pool.emit(a.x, a.y, a.z, 0, 0, 0, a.color, 0.032, r + 0.02, 9), this.pendingDrips.push({ x: a.x, z: a.z, at: this.elapsed + r }), a.next = 1.6 + Math.random() * 3.6;
            break;
          }
          case "dust": {
            const n = 4 + Math.floor(Math.random() * 4);
            for (let r = 0; r < n; r++)
              this.pool.emit(a.x + (Math.random() - 0.5) * 0.4, a.y + Math.random() * 0.2, a.z + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.06, -0.15, (Math.random() - 0.5) * 0.06, a.color, 0.03 + Math.random() * 0.02, 1.6 + Math.random() * 0.8, 0.25);
            a.next = 3.5 + Math.random() * 6;
            break;
          }
          case "magic": {
            const n = Math.random() * 6.28;
            this.pool.emit(a.x + Math.cos(n) * 0.18, a.y - 0.2, a.z + Math.sin(n) * 0.18, -Math.cos(n) * 0.03, 0.16 + Math.random() * 0.08, -Math.sin(n) * 0.03, a.color, 0.04, 2.4, -0.03), a.next = 0.4 + Math.random() * 0.4;
            break;
          }
          case "ember": {
            this.pool.emit(a.x + (Math.random() - 0.5) * 0.12, a.y, a.z + (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.12, 0.45 + Math.random() * 0.35, (Math.random() - 0.5) * 0.12, a.color, 0.03, 1 + Math.random() * 0.5, -0.15), a.next = 0.22 + Math.random() * 0.4;
            break;
          }
        }
      }
    if (this.rippleTimer -= t, this.rippleTimer <= 0 && this.waterCoords.length > 0) {
      this.rippleTimer = 0.4 + Math.random() * 0.5;
      for (let a = 0; a < 6; a++) {
        const n = this.waterCoords[Math.floor(Math.random() * this.waterCoords.length)];
        if (Math.abs(n.x - s.x) > 7 || Math.abs(n.y - s.z) > 7) continue;
        const r = n.x + (Math.random() - 0.5) * 0.7, l = n.y + (Math.random() - 0.5) * 0.7, c = this.onWater(r, l);
        if (!c) continue;
        const d = Math.random();
        if (d < c.drips * 0.65) {
          const u = 1.7 + Math.random() * 0.4, p = Math.sqrt(2 * (u - Qt) / 9);
          this.pool.emit(r, u, l, 0, 0, 0, c.splash, 0.03, p + 0.02, 9), this.pendingDrips.push({ x: r, z: l, at: this.elapsed + p });
        } else if (d > 1 - c.bubbles * 0.65) {
          for (let u = 0; u < 2; u++) this.waterRings.add(r + (Math.random() - 0.5) * 0.12, l + (Math.random() - 0.5) * 0.12, 0.07 + Math.random() * 0.06);
          Math.random() < 0.25 && this.callbacks.onAmbientCue?.("bubble", this.panOf(r, l), 0.6 * Math.max(0, 1 - Math.hypot(r - s.x, l - s.z) / 9));
        }
        break;
      }
    }
    if (this.lavaEmberTimer -= t, this.lavaEmberTimer <= 0 && this.lavaCoords.length > 0 && this.atmosphereEnabled) {
      this.lavaEmberTimer = (this.particleQuality === "medium" ? 0.5 : 0.26) * (0.6 + Math.random() * 0.8);
      for (let a = 0; a < 6; a++) {
        const n = this.lavaCoords[Math.floor(Math.random() * this.lavaCoords.length)];
        if (Math.abs(n.x - s.x) > 7 || Math.abs(n.y - s.z) > 7 || !e.tiles[n.idx].visible) continue;
        const r = n.x + (Math.random() - 0.5) * 0.8, l = n.y + (Math.random() - 0.5) * 0.8;
        if (Math.random() < 0.82) {
          const c = Math.random() < 0.7 ? 16756810 : 16769184;
          this.pool.emit(r, 0.02, l, (Math.random() - 0.5) * 0.1, 0.4 + Math.random() * 0.45, (Math.random() - 0.5) * 0.1, c, 0.022 + Math.random() * 0.012, 1.4 + Math.random() * 1, -0.12, { turbulence: 0.22, shape: "spark", opacity: 0.85 });
        } else
          this.pool.emit(r, 0.15, l, (Math.random() - 0.5) * 0.05, 0.22 + Math.random() * 0.12, (Math.random() - 0.5) * 0.05, 2827811, 0.2, 2.6 + Math.random(), -0.02, { turbulence: 0.12, sizeCurve: "expand", opacity: 0.16 });
        break;
      }
    }
  }
  ensureRegionParticles() {
    const t = !this.atmosphereEnabled || this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 10 : 18;
    if (this.regionParticles.length === t && this.regionMote.region === this.builtRegion) return;
    for (const o of this.regionParticles) this.pool.setStatic(o.slot, 0, 0, 0, 0, 0, 0);
    this.regionParticles = [];
    const e = {
      sewers: 11844784,
      prison: 12894906,
      caves: 11589844,
      metropolis: 14863508,
      halls: 10130574
    }, s = this.builtDepth >= 21 ? 14256740 : this.builtDepth >= 18 ? 14726268 : void 0;
    this.regionMote = {
      region: this.builtRegion,
      color: s ?? e[this.builtRegion] ?? 12894906,
      size: 0.034,
      alpha: this.builtRegion === "halls" ? 0.28 + Math.min(0.12, Math.max(0, this.builtDepth - 20) * 0.03) : this.builtRegion === "metropolis" ? 0.26 : 0.18
    };
    for (let o = 0; o < t; o++)
      this.regionParticles.push({
        slot: 18 + o,
        offX: (Math.random() - 0.5) * 10,
        offZ: (Math.random() - 0.5) * 10,
        y: 0.25 + Math.random() * 1.4,
        speed: 0.28 + Math.random() * 0.45,
        phase: Math.random() * 6.28
      });
  }
  syncEntities(t) {
    const e = this.engine.getFloor(), s = this.engine.state.hero, o = $0(s);
    this.heroCloak && (o.hasCloak = !0);
    const a = s.equipment, n = `${s.heroClass}|${a.weapon?.templateId ?? ""}:${s.equipment.weapon?.level ?? 0}:${s.equipment.weapon?.enchant ?? ""}|${a.armor?.templateId ?? ""}:${s.equipment.armor?.tier ?? 1}:${s.equipment.armor?.level ?? 0}|${o.hasShield ? 1 : 0}:${o.hasHelm ? 1 : 0}:${o.hasCloak ? 1 : 0}:${o.hasLantern ? 1 : 0}:${o.lanternLit ? 1 : 0}|${this.heroCloak ?? ""}`;
    if (n !== this.heroEquipSig) {
      this.heroEquipSig = n;
      const c = this.heroVisual.root.position.clone(), d = this.heroVisual.body.rotation.y;
      if (this.actorsGroup.remove(this.heroVisual.root), Tt(this.heroVisual.root), this.heroVisual = Qe(s.heroClass, a, 3718648, o), this.heroCloak) {
        const u = this.heroCloak;
        this.heroVisual.root.traverse((p) => {
          (p.name === "heroCape" || p.name === "equippedCloak") && p.material.color.set(u);
        });
      }
      this.heroVisual.root.position.copy(c), this.heroVisual.body.rotation.y = d, this.actorsGroup.add(this.heroVisual.root);
    }
    let r = this.actorPositions.get(s.id);
    if (!r || t ? (r = { curX: s.x, curZ: s.y, targetX: s.x, targetZ: s.y }, this.actorPositions.set(s.id, r), this.heroVisual.root.position.set(s.x, 0, s.y)) : (r.targetX = s.x, r.targetZ = s.y), Mi(this.heroVisual.root, s.statuses), this.heroVisual.statusRing) {
      const c = this.getPrimaryStatusColor(s.statuses);
      this.heroVisual.statusRing.visible = c !== null, c !== null && this.heroVisual.statusRing.material.color.setHex(c);
    }
    this.knownDepth !== e.depth && (this.knownFoes = new Set(e.enemies.map((c) => c.id))), this.knownDepth = e.depth;
    const l = /* @__PURE__ */ new Set();
    for (const c of e.enemies) {
      if (c.hp <= 0) continue;
      l.add(c.id);
      let d = this.enemyVisuals.get(c.id);
      if (!d)
        d = N0(c), this.actorsGroup.add(d.root), this.enemyVisuals.set(c.id, d), this.knownDepth === e.depth && !this.knownFoes.has(c.id) && ft(e, c.x, c.y) && (d.rise = 0, this.jumpFx(c.x, c.y, !0)), this.knownFoes.add(c.id), this.actorPositions.set(c.id, { curX: c.x, curZ: c.y, targetX: c.x, targetZ: c.y }), d.root.position.set(c.x, 0, c.y);
      else {
        const g = this.actorPositions.get(c.id);
        t ? (g.curX = g.targetX = c.x, g.curZ = g.targetZ = c.y, d.root.position.set(c.x, 0, c.y)) : (g.targetX = c.x, g.targetZ = c.y);
      }
      const u = e.tiles[c.y * e.width + c.x];
      if (d.root.visible = !!u?.visible, d.wardenAura && (d.wardenAura.visible = !c.isAlly), d.root.userData.facing = c.facingX !== void 0 || c.facingY !== void 0 ? { x: c.facingX ?? 0, y: c.facingY ?? 0 } : null, d.hpBarBg && d.hpBarFill) {
        const g = Math.max(0.01, c.hp / c.maxHp), M = U0(c);
        d.hpBarBg.visible = M.visible, d.hpBarFill.material.color.setHex(M.color), d.hpBarFill.scale.x = g, d.hpBarFill.position.x = -(1 - g) * 0.29;
      }
      if (c.isBoss && d.stageWard && d.stageShards) {
        const g = c.bossPhase ?? 1;
        d.baseScale = c.scale * (1 + (g - 1) * 0.07), d.stageWard.visible = !!c.stageWard, d.stageShards.children.forEach((M, m) => M.visible = m < (g - 1) * 2);
      }
      if (c.isBoss && d.aspect && this.bossMood.set(c.id, Yn(e, c).map((g) => g.id)), d.telegraphRing && (d.telegraphRing.visible = c.pumpedUp > 0, d.telegraphRing.material.color.setHex(c.pumpedUp >= 2 ? 15680580 : 3800852)), Mi(d.root, c.statuses), d.root.userData.mood = H0(c), d.statusRing) {
        const g = this.getPrimaryStatusColor(c.statuses);
        d.statusRing.visible = g !== null, g !== null && d.statusRing.material.color.setHex(g);
      }
      d.sleepSprite && (d.sleepSprite.visible = c.aiState === "sleeping");
      const p = u?.visible && this.engine.state.status === "playing" ? Kn(c, e, this.engine.state.hero).kind : null;
      if (d.ready = p ? j0(p) : 0, d.aims = p === "ranged" || p === "pull", d.intentSprite) {
        const g = this.intentPips && p ? m1(p) : null;
        if (d.intentSprite.visible = g !== null, g) {
          const M = d.intentSprite.material, m = X0(g);
          M.map !== m && (M.map = m, M.needsUpdate = !0);
        }
      }
      d.allyRing && (d.allyRing.visible = !!c.isAlly);
    }
    for (const [c, d] of this.enemyVisuals.entries())
      if (l.has(c))
        d.root.userData.goneAt !== void 0 && delete d.root.userData.goneAt;
      else {
        if (t) {
          this.dropEnemyVisual(c, d);
          continue;
        }
        d.root.userData.goneAt === void 0 && (d.root.userData.goneAt = performance.now());
        for (const u of [d.hpBarBg, d.statusRing, d.sleepSprite, d.telegraphRing, d.alertSprite, d.intentSprite, d.windupOrb, d.eliteRing, d.allyRing])
          u && (u.visible = !1);
        d.alertTimer = 0;
      }
    this.syncEnemyTelegraphs(), this.targeting && (this.refreshTargeting(), this.aimKey = "", this.hoverTile && this.showHover(this.hoverTile));
  }
  dropEnemyVisual(t, e) {
    this.actorsGroup.remove(e.root), Tt(e.root), this.enemyVisuals.delete(t), this.actorPositions.delete(t);
  }
  /** Multi-stage bosses: a line on the floor from each visible ward source to the boss it protects. */
  addWardTethers(t) {
    for (const e of t.enemies) {
      if (!e.wardFor || e.hp <= 0) continue;
      const s = t.enemies.find((r) => r.id === e.wardFor && r.hp > 0);
      if (!s || !t.tiles[e.y * t.width + e.x]?.visible || !t.tiles[s.y * t.width + s.x]?.visible) continue;
      const o = s.x - e.x, a = s.y - e.y, n = new h.Mesh(
        new h.PlaneGeometry(Math.hypot(o, a), 0.07).rotateX(-Math.PI / 2),
        new h.MeshBasicMaterial({ color: new h.Color(s.accentColor), transparent: !0, opacity: 0.6, depthWrite: !1 })
      );
      n.position.set((e.x + s.x) / 2, 0.075, (e.y + s.y) / 2), n.rotation.y = -Math.atan2(a, o), this.telegraphGroup.add(n);
    }
  }
  /**
   * The edge of a guardian's marked ground, drawn as one line round the whole area: thin amber while it winds up, thick
   * red when it lands next. Unlit, so it reads the same in the dark. One draw call.
   */
  outlineGuardianMarks(t, e) {
    const s = t.enemies.find((p) => p.isBoss && p.hp > 0 && p.windup?.turns);
    if (!s) return;
    const o = e.filter((p) => p.sourceEnemyId === s.id), a = new Set(o.map((p) => p.y * t.width + p.x)), n = [];
    for (const p of o)
      for (const [g, M] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
        a.has((p.y + M) * t.width + p.x + g) || n.push({ x: p.x + g * 0.48, z: p.y + M * 0.48, across: M !== 0 });
    if (!n.length) return;
    const r = o.some((p) => p.severity === "critical"), l = s.windup?.pose === "command", c = new h.InstancedMesh(
      new h.PlaneGeometry(1, r ? 0.13 : 0.06).rotateX(-Math.PI / 2),
      new h.MeshBasicMaterial({ color: l ? 12891645 : r ? 16731453 : 16757575, transparent: !0, opacity: r ? 0.95 : 0.8, depthWrite: !1, toneMapped: !1 }),
      n.length
    ), d = new h.Matrix4(), u = new h.Matrix4().makeRotationY(Math.PI / 2);
    n.forEach((p, g) => {
      d.identity(), p.across || d.copy(u), d.setPosition(p.x, 0.05, p.z), c.setMatrixAt(g, d);
    }), c.renderOrder = 3, c.frustumCulled = !1, this.telegraphGroup.add(c);
  }
  syncEnemyTelegraphs() {
    for (const o of [...this.telegraphGroup.children])
      this.telegraphGroup.remove(o), o instanceof h.Mesh && (o.geometry.dispose(), o.material.dispose());
    this.telegraphMeshes = [];
    for (const o of this.enemyVisuals.values())
      o.windupKind = o.aims ? "ranged" : o.ready ? "melee" : "none";
    const t = this.engine.state.status === "playing", e = this.engine.getFloor();
    this.addWardTethers(e);
    const s = t ? qn(e, this.engine.state.hero) : [];
    if (this.fadeBrokenMarks(e, s), s.length !== 0) {
      this.outlineGuardianMarks(e, s);
      for (const o of s) {
        const a = this.enemyVisuals.get(o.sourceEnemyId);
        a && (o.severity === "critical" ? a.windupKind = "critical" : o.kind === "aoe" && a.windupKind !== "critical" ? a.windupKind = "aoe" : o.kind === "ranged" && a.windupKind === "none" ? a.windupKind = "ranged" : o.kind === "melee" && a.windupKind === "none" && (a.windupKind = "melee"));
        const n = o.kind === "aoe" ? o.severity === "critical" ? 14239534 : 12607791 : o.kind === "ranged" ? 12945978 : 11879727, r = o.severity === "critical" ? 0.92 : o.kind === "aoe" ? 0.78 : 0.68, l = o.kind === "ranged" ? "hazard_rune" : "hazard_cracked", c = de(l, n, o.kind === "ranged" ? 0.86 : 0.94, r);
        if (c.renderOrder = 2, c.rotation.x = -Math.PI / 2, c.position.set(o.x, 0.032, o.y), this.telegraphGroup.add(c), this.telegraphMeshes.push({
          mesh: c,
          baseOpacity: r,
          speed: o.severity === "critical" ? 4.2 : 2.2,
          phase: (o.x * 0.7 + o.y * 0.9) % 6.28
        }), this.shapeCues) {
          const d = new h.MeshBasicMaterial({ color: 16775149, transparent: !0, opacity: 0.85, depthWrite: !1, side: h.DoubleSide }), u = o.kind === "ranged" ? [{ geo: new h.RingGeometry(0.15, 0.21, 20), z: 0 }] : o.kind === "melee" ? [
            { geo: new h.PlaneGeometry(0.46, 0.065), z: Math.PI / 4 },
            { geo: new h.PlaneGeometry(0.46, 0.065), z: -Math.PI / 4 }
          ] : [{ geo: new h.RingGeometry(0.12, 0.19, 4), z: 0 }];
          for (const p of u) {
            const g = new h.Mesh(p.geo, d);
            g.rotation.x = -Math.PI / 2, g.rotation.z = p.z, g.position.set(o.x, 0.044, o.y), this.telegraphGroup.add(g);
          }
        }
      }
    }
  }
  /** #2726: the pot rises a step with each ingredient, then flares once in the colour of what came out and settles. */
  animateBrews(t) {
    for (let e = this.brews.length - 1; e >= 0; e--) {
      const s = this.brews[e], o = s.age;
      s.age += t * this.animSpeed;
      const a = this.engine.getFloor(), n = this.propMap.get(`pot:${s.y * a.width + s.x}`)?.obj.getObjectByName("potLiquid"), r = 0.16 * s.parts, l = s.age >= r + 0.9;
      if (n) {
        const c = Math.min(s.parts, Math.floor(s.age / 0.16) + 1), d = Math.max(0, Math.min(1, (s.age - r - 0.35) / 0.5));
        n.position.y = l || this.reduceMotion ? 0 : c / s.parts * 0.05 * (1 - d);
        const u = n.children[0].material, p = l ? 0 : Math.max(0, Math.min(1, (s.age - r) / 0.12)) * (1 - d);
        u.color.setHex(uo.color).lerp(new h.Color(s.color), p), u.emissive.setHex(uo.emissive).lerp(new h.Color(s.color), p * 0.8);
      }
      if (o < r && s.age >= r && a.tiles[s.y * a.width + s.x]?.visible) {
        if (this.combatParticles) for (let c = 0; c < 9; c++) this.pool.emit(s.x + (Math.random() - 0.5) * 0.3, 0.55, s.y + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.5, 0.9 + Math.random() * 0.6, (Math.random() - 0.5) * 0.5, s.color, 0.05, 0.6, 1.2, { shape: "soft" });
        this.combatFlashes && this.lightPool.spawn(s.x, 0.8, s.y, s.color, 1.1, 2.6, 0.5);
      }
      l && this.brews.splice(e, 1);
    }
  }
  /**
   * #2744: a blow that was marked and then broken (its owner staggered, stunned or killed) lets its marks go grey and
   * draw in to nothing. A blow that lands simply clears them, under its own impact.
   */
  fadeBrokenMarks(t, e) {
    const s = /* @__PURE__ */ new Map();
    for (const o of e) o.kind === "aoe" && s.set(o.sourceEnemyId, [...s.get(o.sourceEnemyId) ?? [], { x: o.x, y: o.y }]);
    for (const [o, a] of this.markedBy) {
      if (s.has(o)) continue;
      const n = t.enemies.find((l) => l.id === o);
      if (!(!(!n || n.hp <= 0 || n.statuses.some((l) => l.kind === "paralysis" || l.kind === "charm")) || this.reduceMotion))
        for (const { x: l, y: c } of a) {
          if (!t.tiles[c * t.width + l]?.visible) continue;
          const d = de("hazard_cracked", 9147297, 0.94, 0.6);
          d.rotation.x = -Math.PI / 2, d.position.set(l, 0.034, c), this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 0.45, kind: "rune", peak: 0.6, grow: [1, 0.35] });
        }
    }
    this.markedBy = s;
  }
  getPrimaryStatusColor(t) {
    if (!t || t.length === 0) return null;
    for (const e of t)
      if (e.kind === "burning") return 16347926;
    for (const e of t)
      if (e.kind === "bleeding") return 14427686;
    for (const e of t)
      if (e.kind === "poison" || e.kind === "corrosion") return 4906624;
    for (const e of t)
      if (e.kind === "paralysis") return 15381256;
    for (const e of t)
      if (e.kind === "slow" || e.kind === "crippled") return 3718648;
    for (const e of t)
      if (e.kind === "terror" || e.kind === "vulnerable" || e.kind === "blindness" || e.kind === "weakness")
        return 11032055;
    for (const e of t)
      if (e.kind === "invisibility" || e.kind === "levitation") return 9684477;
    return 12167034;
  }
  /**
   * Pause or resume GPU rendering behind full-screen modals (Backpack, Shop, Settings, Journal).
   * Resets perf-window telemetry and auto-quality cadence cleanly; resuming wakes immediately.
   */
  setModalPaused(t) {
    const e = performance.now(), s = this.pacer.setModalPaused(t, e);
    this.lastFrameBusy = !1, s && (this.lastTime = e);
  }
  isModalPaused() {
    return this.pacer.isModalPaused();
  }
  /** The GPU usually hands the context back in a moment; if it hasn't after a few visible seconds, give up on this
   * canvas and let the host build a new renderer (a hidden tab waits: browsers restore on return). */
  armContextWatch() {
    window.clearTimeout(this.contextLostTimer), this.contextLostTimer = window.setTimeout(() => {
      if (!(!this.contextLost || this.crashed)) {
        if (typeof document < "u" && document.hidden) return this.armContextWatch();
        this.giveUp(new Error("WebGL context was lost and not restored"));
      }
    }, 5e3);
  }
  /**
   * On-device benchmark (§16): for each preset, render continuously for `seconds` while the camera orbits the hero
   * and particle bursts stand in for combat, then report rendered-frame timing and load. Restores quality and
   * camera afterwards; automatic quality step-down is held off while it runs. Presentation only.
   */
  async runBenchmark(t, e, s) {
    const o = this.gfxQuality, a = { ...this.graphicsOverrides }, n = this.targetYaw, r = this.fpsAutoChecked, l = this.isModalPaused();
    l && this.setModalPaused(!1), this.fpsAutoChecked = !0, this.autoHold = !0;
    const c = [];
    try {
      for (let d = 0; d < t.length; d++) {
        const u = t[d];
        this.setGraphicsQuality(u, {}), await new Promise((L) => setTimeout(L, 1500));
        const p = [];
        let g = 0, M = 0, m = 0, x = 0, v = 0;
        const y = performance.now();
        await new Promise((L) => {
          const W = (w) => {
            x && p.push(w - x), x = w;
            const _ = (w - y) / 1e3;
            if (this.targetYaw = n + _ * 0.35, this.poke(), _ - v >= 0.5) {
              v = _;
              const A = this.engine.state.hero, D = _ * 3;
              st(this.pool, _ % 2 < 1 ? "impactSparks" : "fire", { x: A.x + Math.cos(D), z: A.y + Math.sin(D), intensity: 2 });
            }
            const I = this.pacer.getPerfSnapshot();
            I.cpuMs && (g += I.cpuMs, M++), m = Math.max(m, this.pool.live), s?.(u, (d + Math.min(1, _ / e)) / t.length), _ >= e ? L() : requestAnimationFrame(W);
          };
          requestAnimationFrame(W);
        }), this.memoryEstimate = null;
        const T = this.getPerfStats();
        c.push({
          quality: u,
          seconds: e,
          frames: vr(p),
          cpuMs: M ? Math.round(g / M * 10) / 10 : 0,
          gpuMs: T.gpuMs,
          calls: T.calls,
          triangles: T.triangles,
          resolution: T.resolution,
          memoryMiB: (T.memory.textureBytes + T.memory.geometryBytes + T.memory.targetBytes) / 1048576,
          peakParticles: m
        });
      }
    } finally {
      this.targetYaw = n, this.fpsAutoChecked = r, this.setGraphicsQuality(o, a), this.autoHold = !1, this.autoGov?.sync(o, performance.now() / 1e3), l ? this.setModalPaused(!0) : this.poke();
    }
    return c;
  }
  /** Unmasked WebGL renderer string for benchmark reports, when the browser exposes it. */
  gpuName() {
    if (this.gpuNameCached || this.contextLost) return this.gpuNameCached;
    const t = this.renderer.getContext(), e = t.getExtension("WEBGL_debug_renderer_info");
    return this.gpuNameCached = String(e ? t.getParameter(e.UNMASKED_RENDERER_WEBGL) : t.getParameter(t.RENDERER)), this.gpuNameCached;
  }
  /** Moves sub-pixel model parts off the render layer; never touches `visible` (modelLod.ts). */
  updateModelLod(t) {
    if (t < this.lodTimer || (this.lodTimer = t + 250, this.lodPixels === 0 && this.lodCulled === 0)) return;
    this.renderer.getDrawingBufferSize(this.lodBuffer);
    const e = this.viewCam;
    let s = 0;
    const o = (a) => {
      a && (a.root.getWorldPosition(this.lodPoint), s += Dh(a.root, Gh(e, this.lodPoint, this.lodBuffer.y), this.lodPixels));
    };
    o(this.heroVisual);
    for (const a of this.enemyVisuals.values()) o(a);
    for (const a of this.allyVisuals.values()) o(a);
    this.lodCulled = s;
  }
  /** Numbers for the performance panel (#2588 item 10). */
  getPerfStats() {
    const t = this.renderer.info, e = performance.now();
    if (!this.memoryEstimate || e - this.memoryEstimate.at > 2e3) {
      const n = new h.Vector2();
      this.renderer.getDrawingBufferSize(n);
      const r = this.renderer.shadowMap.enabled && this.dirLight.castShadow ? this.dirLight.shadow.mapSize.x * this.dirLight.shadow.mapSize.y * 4 : 0, l = this.postEnabled ? Wh(this.composerTarget) + n.x * n.y * 4 * 2 * (1 + 1 / 3) : 0, c = Math.round(n.x * n.y * 8 + r + l);
      this.memoryEstimate = { ...Qo(this.scene), targetBytes: c, at: e };
    }
    let s = 0, o = 0;
    this.scene.traverseVisible((n) => {
      const r = n;
      !r.isLight || r.intensity <= 0 || (s++, this.renderer.shadowMap.enabled && r.castShadow && o++);
    });
    const a = this.pacer.getPerfSnapshot();
    return {
      fps: a.fps,
      cpuMs: a.cpuMs,
      gpuMs: this.gpuTimer?.averageMs ?? null,
      gpuTimingSupported: this.gpuTimer?.supported ?? !1,
      browserFps: a.browserFps,
      p95Ms: a.p95Ms,
      avgMs: a.avgMs,
      resolution: `${this.renderer.domElement.width}×${this.renderer.domElement.height}`,
      lights: s,
      shadowLights: o,
      particles: this.pool.live,
      calls: t.render.calls,
      triangles: t.render.triangles,
      programs: t.programs?.length ?? 0,
      geometries: t.memory.geometries,
      textures: t.memory.textures,
      idle: this.frameStats.idle,
      props: { ...this.propStats },
      quality: this.gfxQuality,
      lodCulled: this.lodCulled,
      memory: { textureBytes: this.memoryEstimate.textureBytes, geometryBytes: this.memoryEstimate.geometryBytes, targetBytes: this.memoryEstimate.targetBytes }
    };
  }
  /** Stereo pan for a sound at tile (x, y): its screen x, -1 (left edge) .. 1 (right edge) (#2588 item 9). */
  screenPan(t, e) {
    const s = new h.Vector3(t, 0.5, e).project(this.viewCam);
    return Number.isFinite(s.x) ? Math.max(-1, Math.min(1, s.x * 0.8)) : 0;
  }
  /** Page (client) pixel position of tile (x, y) at item height, or null when it's off screen. */
  screenPoint(t, e) {
    const s = new h.Vector3(t, 0.45, e).project(this.viewCam);
    if (!Number.isFinite(s.x) || Math.abs(s.x) > 1.05 || Math.abs(s.y) > 1.05) return null;
    const o = this.container.getBoundingClientRect();
    return { x: o.left + (s.x + 1) / 2 * o.width, y: o.top + (1 - s.y) / 2 * o.height };
  }
  /** Mark the scene as active: full frame rate for the next ~1.2 s. */
  poke() {
    this.pacer.poke();
  }
  /**
   * Is anything moving that needs the full frame rate (#2588 item 3)? A turn-based game spends most of its time
   * waiting for input; warm idle targets 30 fps and calm deep idle steps down to 15 fps (framePacer.ts).
   */
  isBusy(t) {
    if (!this.fpsAutoChecked || this.photoMode || this.pacer.isRecentActivity(t) || this.projectiles.length || this.brews.length || this.transientFx.length || this.dyingActors.length || this.floaters.length || this.staggerQueue.length || this.pendingImpacts.length || this.slashes.length || this.fireTransitions > 0 || this.composeNow.distanceToSquared(this.composeGoal) > 1e-5 || this.doorSwingAnims.size || this.chestOpenAnims.size || this.trauma > 0 || this.shakeTime > 0 || this.hitStopTime > 0) return !0;
    const e = `${this.camYaw.toFixed(3)}|${this.camera.zoom.toFixed(3)}|${this.camPitchTarget.toFixed(3)}|${this.panOffset.x.toFixed(2)},${this.panOffset.z.toFixed(2)}|${this.followHero}`;
    return !!this.pacer.checkCameraSignature(e, t);
  }
  onFrameError(t) {
    const e = performance.now();
    if (this.lastFrameErrorAt = e, this.frameErrorTimes = this.frameErrorTimes.filter((s) => e - s < 4e3), this.frameErrorTimes.push(e), this.frameErrorTimes.length === 1 && console.error("[torchworn] render error", t), !(this.frameErrorTimes.length < 3)) {
      if (this.frameErrorTimes = [], this.recoverySteps++, this.recoverySteps === 1)
        try {
          const s = this.postEnabled ? this.gfxQuality === "low" ? "low" : "medium" : void 0;
          s && this.setGraphicsQuality(s, {}), this.resetProps(), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.poke(), this.callbacks.onRenderRecover?.(s);
          return;
        } catch (s) {
          console.error("[torchworn] in-place rebuild failed", s);
        }
      this.giveUp(t);
    }
  }
  /** Stop drawing and ask the host for a brand-new renderer. */
  giveUp(t) {
    this.crashed || (this.crashed = !0, console.error("[torchworn] renderer gave up; host will rebuild it", t), this.callbacks.onRenderCrash?.(t));
  }
  frame(t) {
    const e = typeof document < "u" && document.hidden, s = !e && !this.contextLost && !this.pacer.isModalPaused() && this.isBusy(t), o = this.pacer.shouldDraw(t, {
      busy: s,
      hidden: e,
      contextLost: this.contextLost,
      reduceMotion: this.reduceMotion
    });
    if (!o.draw) {
      o.reason === "modal" && (this.lastFrameBusy = !1);
      return;
    }
    const a = performance.now();
    this.flushStaggered(a);
    const { frameSec: n, rawDt: r } = this.pacer.consumeFrameDelta(t);
    if (this.lastFrameSec = n, this.lastTime = t, !this.fpsAutoChecked && n > 1e-3 && n < 0.25 && (this.fpsSampleFrames += 1, this.fpsSampleTime += n, this.fpsSampleFrames >= 120 && (this.fpsAutoChecked = !0)), this.autoGov && !this.autoHold) {
      const k = this.autoGov.sample(n, t / 1e3, s && this.lastFrameBusy);
      k && (this.setGraphicsQuality(k.quality, {}), this.callbacks.onAutoQualityChange?.(k.quality, k.fps, k.direction));
    }
    this.lastFrameBusy = s;
    let l = r;
    this.hitStopTime > 0 && !this.reduceMotion && (this.hitStopTime = Math.max(0, this.hitStopTime - r), l = r * 0.08), this.pendingImpacts.advance(l), this.lightPool.step(r), this.elapsed += l, this.flameWarn && (this.flameWarn.material.opacity = 0.22 + 0.14 * Math.sin(this.elapsed * 4));
    for (const k of this.matchSpin)
      k.rotation.y += l * 1.6, k.position.y = k.userData.baseY + Math.sin(this.elapsed * 2.4 + k.position.x) * 0.05;
    if (this.telegraphMeshes.length > 0)
      for (const k of this.telegraphMeshes) {
        const f = k.mesh.material;
        this.reduceMotion ? f.opacity = k.baseOpacity : f.opacity = k.baseOpacity * (0.8 + 0.2 * Math.sin(this.elapsed * k.speed + k.phase));
      }
    const c = this.camYaw;
    this.camYaw += (this.targetYaw - this.camYaw) * Math.min(1, l * 10), Math.abs(this.camYaw - c) > 0.01 && this.updateTileVisibility();
    const d = (k, f) => {
      var oo;
      const G = this.actorPositions.get(k);
      if (!G) return;
      const $ = G.curX, C = G.curZ, P = tn(G, l, this.animSpeed), R = G.curX - $, B = G.curZ - C, E = this.engine.getFloor(), z = Math.round(G.curX), N = Math.round(G.curZ), K = z >= 0 && N >= 0 && z < E.width && N < E.height ? E.tiles[N * E.width + z] : void 0, J = K?.type === F.Water;
      if (!this.reduceMotion && f.root.visible && K?.visible && J && P > 0) {
        const q = f.root.userData.waterStride, nt = (q ?? 0) + P;
        q === void 0 || nt >= 0.5 ? (f.root.userData.waterStride = q === void 0 ? 0 : nt % 0.5, this.wadeFx(f, G.curX, G.curZ, R, B, q === void 0)) : f.root.userData.waterStride = nt;
      } else (!K?.visible || !J || !f.root.visible) && (f.root.userData.waterStride = void 0);
      const lt = this.reduceMotion ? Math.min(1, mo(G.vel, this.animSpeed)) * 0.5 : mo(G.vel, this.animSpeed);
      if (f.breath === void 0) {
        let q = 0;
        for (let nt = 0; nt < k.length; nt++) q = (q * 31 + k.charCodeAt(nt)) % 997;
        f.breath = q / 997 * Math.PI * 2;
      }
      const vt = f.root.userData.facing;
      let ct = null, mt = 9;
      if (f.aim && f.aim.hold > 0)
        f.aim.hold -= l, ct = f.aim.yaw, mt = 22;
      else if (vt && (vt.x || vt.y))
        ct = Math.atan2(vt.x, vt.y), mt = 10;
      else if (P > 1e-4) {
        ct = Math.atan2(R, B), mt = 15;
        const q = f === this.heroVisual ? this.nearestThreat(G.curX, G.curZ) : null;
        q && Dd(R, B, q.x - G.curX, q.y - G.curZ) && (ct = Math.atan2(q.x - G.curX, q.y - G.curZ));
      }
      f.body.rotation.y -= f.attackTwist ?? 0, f.attackTwist = 0, f.poseRoll && (f.body.rotation.z -= f.poseRoll, f.poseRoll = 0), ct !== null && (f.body.rotation.y = this.reduceMotion ? ct : en(f.body.rotation.y, ct, l, mt));
      let gt = 0, St = 0, xt = 0, Pt = 0, it = null;
      this.reduceMotion && (f.lunge.t = 0), f.lunge.t > 0 && (f.lunge.t = Math.max(0, f.lunge.t - l * (f.lunge.speed ?? 3)), it = po(f.lunge.style ?? "lunge", 1 - f.lunge.t, f.missed), gt = f.lunge.dx * it.reach, St = f.lunge.dz * it.reach, xt = it.pitch, Pt = it.lift);
      let Dt = null;
      f.react && (f.react.t -= l / sn[f.react.kind] * this.animSpeed, f.react.t <= 0 || this.reduceMotion ? f.react = void 0 : Dt = on(f.kind, f.joints, f.react.kind, ks.pulse(1 - f.react.t, 0.25) * (1 - Math.max(it?.wind ?? 0, it?.strike ?? 0)), f.react.side));
      let Gt = f.kind === "slime" && !this.reduceMotion ? go(f.kind, void 0, G.stride ?? 0, lt) : null;
      if (f.joints) {
        f.hold = an(f.hold ?? 0, f.ready ?? 0, it?.phase ?? null, l, this.reduceMotion);
        const q = nn(f.kind, it && f.jarred && it.phase !== "windup" && it.phase !== "strike" ? rn(it) : it, f.hold, this.reduceMotion ? 0 : Math.sin(this.elapsed * 4.5 + (f.breath ?? 0))), nt = ln(q, Dt, Dt ? 1 - 0.7 * ks.pulse(1 - (f.react?.t ?? 0), 0.25) : 1), Ft = Math.max(it?.wind ?? 0, it?.strike ?? 0, f.hold * 0.7);
        Gt = go(f.kind, f.joints, G.stride ?? 0, this.reduceMotion ? 0 : lt, this.elapsed + (f.breath ?? 0), this.reduceMotion ? 1 : Ft), Gt && it && (f.joints.legL ? Gt.joints = { legL: [it.stance, 0, 0], legR: [-it.stance, 0, 0] } : f.joints.legFL && (Gt.joints = {})), hn(f.joints, nt, Gt), nt && (xt += nt.pitch, Pt += nt.lift);
      }
      const ye = (oo = f.root.userData).bowString ?? (oo.bowString = f.body.getObjectByName("bowString") ?? null);
      ye && cn(ye, it && f.lunge.style === "draw" ? dn(1 - f.lunge.t) : 0), it && !this.reduceMotion && (f.attackTwist = it.twist, f.body.rotation.y += it.twist);
      let Ke = 0, qe = 0;
      if (f.flinch && f.flinch.t > 0) {
        f.flinch.t = Math.max(0, f.flinch.t - l * f.flinch.speed * this.animSpeed);
        const q = ks.pulse(1 - f.flinch.t, 0.2), nt = f.flinch.stagger ?? 1;
        gt += f.flinch.dx * q, St += f.flinch.dz * q, Ke = f.flinch.dz * q * 1.9 * nt, qe = -f.flinch.dx * q * 1.9 * nt;
      }
      if (f.dodge && f.dodge.t > 0) {
        f.dodge.t = Math.max(0, f.dodge.t - l * 3.4 * this.animSpeed);
        const q = ks.pulse(1 - f.dodge.t, 0.3);
        gt += f.dodge.px * 0.26 * q, St += f.dodge.pz * 0.26 * q, Ke += f.dodge.pz * q * 0.45, qe += -f.dodge.px * q * 0.45;
      }
      if (f.blockT && f.blockT > 0 && (f.blockT = Math.max(0, f.blockT - l * 3.2 * this.animSpeed)), P > 1e-4 && !this.reduceMotion) {
        const q = Math.hypot(R, B) || 1;
        Ke += B / q * 0.06 * lt, qe += -(R / q) * 0.06 * lt;
      }
      const Be = un(f.root.userData.mood);
      if (Be.lean !== 0 && !this.reduceMotion && !it) {
        const q = this.heroVisual.root.position, nt = q.x - f.root.position.x, Ft = q.z - f.root.position.z, zt = Math.hypot(nt, Ft);
        zt > 0.3 && zt < 9 && (Ke += Ft / zt * Be.lean, qe += -(nt / zt) * Be.lean);
      }
      f.root.rotation.x = Ke, f.root.rotation.z = qe;
      const bs = G.stride ?? 0, Ss = 1 - lt, Qi = this.reduceMotion ? 0 : Math.sin(this.elapsed * 2.1 * Be.breathRate + f.breath), Ji = f.root.userData.gait === "hover", s0 = (Gt ? Gt.lift : lt * Math.abs(Math.sin(bs)) * 0.075) + (Ji ? Math.sin(this.elapsed * 3.2 + f.breath) * 0.04 : Ss * Qi * 8e-3), to = G.curX + gt, eo = G.curZ + St;
      f.root.position.set(to, this.groundYAt(to, eo), eo), f.wardenAura && pn(f.root, f.wardenAura, G.targetX, G.targetZ);
      const so = J && !Ji ? -0.09 : 0, io = f.root.userData.wade ?? so;
      if (f.root.userData.wade = io + (so - io) * Math.min(1, l * 12), f.body.position.y = s0 + Pt + f.root.userData.wade, !f.leftLeg && f.root.userData.gait === "waddle" && (f.body.rotation.z = this.reduceMotion ? 0 : Gt ? Gt.roll : Math.sin(bs) * 0.12 * lt), f.leftLeg && f.rightLeg) {
        const q = fn(bs, lt, J, this.reduceMotion);
        f.leftLeg.rotation.x = it ? it.stance : q.left, f.rightLeg.rotation.x = it ? -it.stance : q.right;
      }
      if (f.weaponPivot) {
        const q = f.weaponPivot.rotation;
        if (it)
          q.x = it.weaponX, q.z = it.weaponZ;
        else {
          const nt = f === this.heroVisual && this.nearestThreat(G.curX, G.curZ, 6) ? -0.26 : 0, Ft = this.reduceMotion ? nt : nt + lt * Math.sin(bs) * -0.14 + Ss * Math.sin(this.elapsed * 1.3 + f.breath) * 0.04, zt = Math.min(1, l * 12);
          q.x += (Ft - q.x) * zt, q.z += (0 - q.z) * zt;
        }
      }
      const Ze = f.body.userData.mimicLid;
      if (Ze) {
        f.body.userData.mimicAge === void 0 && (Ze.rotation.x = 0);
        const q = f.body.userData.mimicAge = (f.body.userData.mimicAge ?? 0) + l;
        let nt;
        if (this.reduceMotion) nt = oi;
        else if (it) nt = oi * (1 - Math.min(1, it.reach * 1.4)) - 0.05 * (1 - it.reach);
        else {
          const Ft = oi + Math.sin(this.elapsed * 3.1 + f.breath) * 0.07 * Ss;
          nt = q < 0.45 ? Ft * (1 - Math.exp(-q * 11) * Math.cos(q * 13)) : Ft;
        }
        Ze.rotation.x = this.reduceMotion ? nt : Ze.rotation.x + (nt - Ze.rotation.x) * Math.min(1, l * (it ? 30 : 16));
      }
      if (f.shieldPivot && f !== this.heroVisual) {
        const q = mn(f.blockT ?? 0), nt = it ? it.offhandY : 0, Ft = it ? it.offhandX : 0;
        f.shieldPivot.rotation.y += ((q ? -0.12 : -0.54 + nt) - f.shieldPivot.rotation.y) * Math.min(1, l * 14), f.shieldPivot.rotation.x += (-0.32 + Ft - f.shieldPivot.rotation.x) * Math.min(1, l * 14);
      }
      if (f.statusRing && f.statusRing.visible) {
        const q = 1 + Math.sin(this.elapsed * 5.5) * 0.08;
        f.statusRing.scale.setScalar(q);
      }
      if (f.sleepSprite && f.sleepSprite.visible && (f.sleepSprite.position.y = (f.root.userData.overheadY ?? 1.05) - 0.03 + Math.sin(this.elapsed * 2.6 + G.curX) * 0.08), f.alertSprite && (f.alertTimer ?? 0) > 0) {
        f.alertTimer = Math.max(0, (f.alertTimer ?? 0) - r);
        const q = Math.min(1, (1.6 - (f.alertTimer ?? 0)) * 6), nt = Math.sin(q * Math.PI * 0.75) * 0.15;
        f.alertSprite.position.y = (f.root.userData.overheadY ?? 1.05) + 0.27 + nt, f.alertSprite.material.opacity = Math.min(1, (f.alertTimer ?? 0) * 1.5), (f.alertTimer ?? 0) <= 0 && (f.alertSprite.visible = !1);
      }
      const jt = f.windupKind ?? "none";
      if (jt !== "none") {
        const q = this.reduceMotion ? 0 : Math.sin(this.elapsed * (jt === "critical" ? 9 : 4.5)), nt = f.joints !== void 0 && gn(f.kind), Ft = nt || f.aspect && jt === "critical" ? 0 : jt === "melee" ? -0.2 + q * 0.04 : jt === "ranged" ? 0.1 + q * 0.03 : -0.24 + q * 0.06;
        if (f.basePitch = (f.basePitch ?? 0) + (Ft - (f.basePitch ?? 0)) * Math.min(1, l * 8), f.body.rotation.x = f.basePitch + xt, !nt && (jt === "aoe" || jt === "critical") && (f.body.position.y += Math.abs(q) * 0.05), f.windupOrb && (f.windupOrb.visible = !f.aspect && (jt === "ranged" || jt === "aoe" || jt === "critical"), f.windupOrb.visible)) {
          const zt = 0.94 + Math.abs(q) * 0.22;
          f.windupOrb.scale.setScalar(zt), this.reduceMotion || (f.windupOrb.rotation.z += l * 1.4);
          const ao = f.windupOrb.material;
          ao.color.setHex(jt === "critical" ? 15680580 : jt === "aoe" ? 3800852 : 15235577), ao.opacity = 0.42 + Math.abs(q) * 0.3;
        }
      } else
        f.basePitch = (f.basePitch ?? 0) * Math.max(0, 1 - l * 10), f.body.rotation.x = f.basePitch + xt, f.windupOrb && (f.windupOrb.visible = !1);
      if (f.allyRing && f.allyRing.visible && f.allyRing.scale.setScalar(1 + Math.sin(this.elapsed * 5) * 0.08), f.upgradeGlow && f.upgradeGlow.scale.setScalar(1 + Math.sin(this.elapsed * 4) * 0.07), f.hitFlash > 0) {
        f.hitFlash = Math.max(0, f.hitFlash - l * 6);
        const q = 1 + Math.sin(f.hitFlash * Math.PI) * (f.aspect ? 0.07 : 0.18);
        f.body.scale.set(f.baseScale * q, f.baseScale * (2 - q * 0.95), f.baseScale * q);
      } else {
        const q = it ? 0 : Qi * 0.014 * Be.breathAmp * Ss, nt = it ? 0 : Be.crouch * (this.reduceMotion ? 0.5 : 1);
        f.body.scale.set(f.baseScale * (1 - q * 0.4 + nt * 0.3), f.baseScale * (1 + q - nt), f.baseScale * (1 - q * 0.4 + nt * 0.3));
      }
      const vs = (Gt?.squash ?? 0) + (Dt?.squash ?? 0);
      if (vs && (f.body.scale.y *= 1 - vs, f.body.scale.x *= 1 + vs * 0.5, f.body.scale.z *= 1 + vs * 0.5), f.aspect) {
        const q = this.engine.getFloor().enemies.find((zt) => zt.id === k), nt = q?.windup;
        f.body.position.x = 0, f.body.position.z = 0;
        const Ft = (zt) => {
          vn(f.body, zt, f.body.rotation.y), f.poseRoll = zt.roll, f.attackTwist = (f.attackTwist ?? 0) + zt.yaw;
        };
        if (f.rising !== void 0 && !f.release && !nt)
          f.rising += l / wn, f.rising >= 1 ? f.rising = void 0 : this.reduceMotion || Ft(yn(f.rising));
        else if (f.release)
          f.release.u += l / Mn, f.release.u >= 1 ? f.release = void 0 : Ft(xn(f.release.pose, f.release.result, this.reduceMotion ? f.release.u * 0.5 + 0.5 : f.release.u));
        else if (nt?.pose) {
          const zt = Math.max(1, nt.total ?? 1);
          Ft(bn(nt.pose, (zt - (nt.turns ?? 1) + 1) / zt, this.elapsed, this.reduceMotion));
        }
        q && Sn(f.aspect, this.bossMood.get(k) ?? [], q.bossPhase ?? 1, this.elapsed, this.reduceMotion);
      }
      if (f.gesture) {
        const q = f.gesture;
        if (q.t += l, q.t >= Pi[q.kind] || it) this.endGesture(f);
        else {
          const nt = Rd(q.kind, this.reduceMotion ? 0.5 : q.t / Pi[q.kind]);
          f.body.rotation.x += nt.bend, f.body.scale.y *= 1 - nt.sink, q.prop && Bd(q.prop, nt);
        }
      }
      if (f.rise !== void 0) {
        f.rise += l;
        const q = this.reduceMotion ? 1 : Gd(f.rise);
        q >= 1 ? f.rise = void 0 : f.body.scale.y *= Math.max(0.06, q);
      }
      if (f.hpBarBg && f.hpBarBg.quaternion.copy(this.viewCam.quaternion), f.stageWard?.visible && (this.reduceMotion || (f.stageWard.rotation.y = this.elapsed * 0.5), f.stageWard.material.opacity = this.reduceMotion ? 0.55 : 0.5 + Math.sin(this.elapsed * 3) * 0.15), f.stageShards && !this.reduceMotion && (f.stageShards.rotation.y = -this.elapsed * 0.9), f.telegraphRing && f.telegraphRing.visible) {
        const q = 1 + Math.sin(this.elapsed * 10) * 0.06;
        f.telegraphRing.scale.setScalar(q);
      }
      if (f.eliteRing && f.eliteRing.visible) {
        const q = 1 + Math.sin(this.elapsed * 4.5) * 0.08;
        f.eliteRing.scale.setScalar(q);
      }
    };
    d(this.engine.state.hero.id, this.heroVisual), this.engine.state.hero.sneaking && this.heroDeathProgress === 0 && (this.heroVisual.body.scale.y = this.heroVisual.baseScale * 0.84);
    const p = (this.engine.state.hero.shield > 0 || this.engine.state.hero.statuses.some((k) => k.kind === "barkskin")) && this.heroDeathProgress === 0 ? 1 : 0;
    if (this.shieldFade += (p - this.shieldFade) * Math.min(1, r * 5), this.shieldFlare = Math.max(0, this.shieldFlare - r * 3), this.heroVisual.shieldBarrier) {
      this.heroVisual.shieldBarrier.visible = this.shieldFade > 0.02;
      const k = this.heroVisual.shieldBarrier.material;
      k.uniforms?.uTime && (k.uniforms.uTime.value = this.elapsed), k.uniforms?.uFade && (k.uniforms.uFade.value = this.shieldFade), k.uniforms?.uFlare && (k.uniforms.uFlare.value = this.shieldFlare);
    }
    if (this.heroVisual.shieldPivot && this.heroDeathProgress === 0) {
      const k = (this.heroVisual.blockT ?? 0) > 0 || this.heroVisual.hitFlash > 0.4, f = this.heroVisual.lunge.t > 0 && !this.reduceMotion ? po(this.heroVisual.lunge.style ?? "lunge", 1 - this.heroVisual.lunge.t, this.heroVisual.missed) : null, G = k ? -0.18 : -0.54 + (f?.offhandY ?? 0), $ = -0.32 + (f?.offhandX ?? 0), C = k ? 0.27 : 0.2;
      this.heroVisual.shieldPivot.rotation.y += (G - this.heroVisual.shieldPivot.rotation.y) * Math.min(1, l * 12), this.heroVisual.shieldPivot.rotation.x += ($ - this.heroVisual.shieldPivot.rotation.x) * Math.min(1, l * 12), this.heroVisual.shieldPivot.position.z += (C - this.heroVisual.shieldPivot.position.z) * Math.min(1, l * 12);
    }
    if (this.engine.state.hero.hp <= 0 || this.engine.state.status === "dead") {
      this.heroDeathProgress = Math.min(1, this.heroDeathProgress + r * 0.85);
      const k = 1 - Math.pow(1 - this.heroDeathProgress, 3);
      if (this.heroVisual.body.rotation.z = k * (Math.PI / 2.05), this.heroVisual.body.position.y = -k * 0.14, !this.reduceMotion) {
        const f = this.container.clientWidth / Math.max(1, this.container.clientHeight), G = this.frustumSize * (1 + k * 0.32);
        this.camera.left = -G * f / 2, this.camera.right = G * f / 2, this.camera.top = G / 2, this.camera.bottom = -G / 2, this.camera.updateProjectionMatrix(), this.camYaw += r * 0.14 * (1 - k * 0.5);
      }
    } else this.heroDeathProgress > 0 && (this.heroDeathProgress = 0, this.heroVisual.body.rotation.z = 0, this.handleResize());
    for (const [k, f] of this.allyVisuals.entries())
      if (d(k, f), f.root.userData.downed) {
        const G = Y0(this.elapsed, f.breath ?? 0, this.reduceMotion);
        f.body.rotation.z = G.roll, f.body.scale.set(f.baseScale * (1 - G.breath * 0.4), f.baseScale * (1 + G.breath), f.baseScale * (1 - G.breath * 0.4));
      }
    const M = performance.now();
    for (const [k, f] of this.enemyVisuals.entries()) {
      const G = f.root.userData.goneAt;
      if (G !== void 0 && M - G > 1500) {
        this.dropEnemyVisual(k, f);
        continue;
      }
      d(k, f);
    }
    for (let k = this.dyingActors.length - 1; k >= 0; k--) {
      const f = this.dyingActors[k];
      f.age += l;
      const G = Math.min(1, f.age / f.duration), $ = K0(f.style ?? "topple", G, f.fallDir);
      f.joints && q0(f.joints, l);
      const C = f.yaw ?? 0;
      f.root.rotation.set(-$.pitch, C, $.roll), f.body.rotation.set(0, (f.bodyYaw ?? 0) - C + $.spin, 0), f.body.position.y = $.sink, f.body.scale.set(f.baseScale * $.scaleXZ, f.baseScale * Math.max(0.02, $.scaleY), f.baseScale * $.scaleXZ), f.startX !== void 0 && f.startZ !== void 0 && f.root.position.set(f.startX + Math.sin(C) * $.slide, 0, f.startZ + Math.cos(C) * $.slide), f.root.visible = ft(this.engine.getFloor(), Math.round(f.root.position.x), Math.round(f.root.position.z)), f.root.visible && f.dust && !f.settled && G > Z0(f.style ?? "topple") && (f.settled = !0, this.dustPuff(f.root.position.x + Math.sin(C) * 0.3, f.root.position.z + Math.cos(C) * 0.3, 5)), G >= 1 && (this.actorsGroup.remove(f.root), Tt(f.root), this.dyingActors.splice(k, 1));
    }
    if (this.bleedDripAccum += l, this.bleedDripAccum >= 0.42) {
      this.bleedDripAccum = 0;
      const k = this.engine.state.hero;
      if (k.hp > 0 && k.statuses.some((G) => G.kind === "bleeding")) {
        const G = this.heroVisual.root.position;
        this.spawnBurst(G.x, 0.38, G.z, 14427686, 2);
      }
      const f = this.engine.getFloor();
      for (const G of f.enemies)
        if (G.hp > 0 && G.statuses.some(($) => $.kind === "bleeding")) {
          const $ = this.enemyVisuals.get(G.id);
          $ && $.root.visible && this.spawnBurst($.root.position.x, 0.35, $.root.position.z, 14427686, 2);
        }
    }
    const m = this.heroVisual.root.position;
    this.heroLight.position.set(
      m.x + Math.sin(this.camYaw) * ht.HERO_LIGHT_OFFSET,
      1.68,
      m.z + Math.cos(this.camYaw) * ht.HERO_LIGHT_OFFSET
    );
    const x = this.engine.state.hero, v = Tl(this.torchState, {
      heroId: x.id,
      stance: tr(x),
      guttering: Jn(x),
      fuel: Qn(x),
      dimAt: er,
      dt: r,
      time: this.elapsed,
      reducedMotion: this.reduceMotion || this.steadyFlame
    });
    this.torchGlow = v.glow;
    const y = v.flicker, T = v.dark;
    if (this.levelGlow = Math.max(0, this.levelGlow - r / 1.6), this.heroLight.intensity = Math.max(0, 7.6 + y) * this.torchGlow * v.sputter + this.levelGlow * this.levelGlow * 6, this.heroLight.distance = (ht.HERO_LIGHT_RANGE + 1) * (0.45 + 0.55 * this.torchGlow), this.heroLight.color.copy(ht.TORCH_WARM).lerp(ht.TORCH_EMBER, Math.max(0, Math.min(1, (0.35 - this.torchGlow) / 0.3))), this.levelGlow > 0 && this.heroLight.color.lerp(ht.LEVEL_GOLD, this.levelGlow * 0.7), this.bounceLight.position.set(m.x, 0.22, m.z), this.bounceLight.color.copy(ht.BOUNCE_WARM).lerp(ht.BOUNCE_COOL, T), this.bounceLight.intensity = Math.max((1.15 + y * 0.12) * (0.35 + 0.65 * this.torchGlow) * v.sputter, 0.62 * T), this.hemiLight.color.copy(this.hemiBase.sky).lerp(ht.DARK_SKY, T * 0.65), this.hemiLight.groundColor.copy(this.hemiBase.ground).lerp(ht.DARK_GROUND, T * 0.5), this.hemiLight.intensity = this.hemiBase.intensity, this.applyMood(r), this.vision && yh(this.vision, r, v.visionFade), !this.reduceMotion && this.heroVisual.root.visible) {
      const k = m.x + Math.sin(this.camYaw) * 0.32 + Math.cos(this.camYaw) * 0.18, f = m.z + Math.cos(this.camYaw) * 0.32 - Math.sin(this.camYaw) * 0.18;
      for (let G = 0; G < v.embers; G++)
        this.pool.emit(
          k + (Math.random() - 0.5) * 0.12,
          1.28,
          f + (Math.random() - 0.5) * 0.12,
          (Math.random() - 0.5) * 0.5,
          0.25 + Math.random() * 0.5,
          (Math.random() - 0.5) * 0.5,
          Math.random() < 0.5 ? 16747050 : 16760928,
          0.045 + Math.random() * 0.03,
          0.55 + Math.random() * 0.5,
          1.4,
          { shape: "spark" }
        );
      for (let G = 0; G < v.smoke; G++)
        this.pool.emit(
          k + (Math.random() - 0.5) * 0.08,
          1.32,
          f + (Math.random() - 0.5) * 0.08,
          (Math.random() - 0.5) * 0.12,
          0.35 + Math.random() * 0.25,
          (Math.random() - 0.5) * 0.12,
          7236198,
          0.12 + Math.random() * 0.06,
          1.4 + Math.random() * 0.8,
          -0.05,
          { opacity: 0.22 + 0.2 * Math.random(), turbulence: 0.16, sizeCurve: "expand" }
        );
    }
    if (this.placeShadowLight(m.x, m.z), this.rimLight.target.position.set(m.x, 0.4, m.z), this.rimLight.position.set(
      m.x - Math.sin(this.camYaw + 0.42) * 16,
      9.5,
      m.z - Math.cos(this.camYaw + 0.42) * 16
    ), this.atmosphereEnabled && this.mistInst && this.mistPatches.length > 0) {
      const k = this.engine.getFloor();
      for (let f = 0; f < this.mistPatches.length; f++) {
        const G = this.mistPatches[f];
        if (!k.tiles[G.idx]?.visible) {
          this.mistInst.setMatrixAt(f, this.hiddenMatrix);
          continue;
        }
        const C = this.reduceMotion ? 0 : Math.sin(this.elapsed * G.speed + G.phase) * 0.32, P = this.reduceMotion ? 0 : Math.cos(this.elapsed * G.speed * 0.8 + G.phase * 1.3) * 0.28, R = this.reduceMotion ? 1 : 0.92 + Math.sin(this.elapsed * 0.75 + G.phase) * 0.1, B = G.scale * R;
        this.tmpObj.position.set(G.x + C, G.baseY, G.z + P), this.tmpObj.rotation.set(0, G.phase + (this.reduceMotion ? 0 : this.elapsed * 0.04), 0), this.tmpObj.scale.set(B, 1, B), this.tmpObj.updateMatrix(), this.mistInst.setMatrixAt(f, this.tmpObj.matrix);
      }
      this.mistInst.instanceMatrix.needsUpdate = !0, this.tmpObj.rotation.set(0, 0, 0);
    }
    for (let k = 0; k < this.veinMats.length; k++)
      this.veinMats[k].emissiveIntensity = 0.55 + Math.sin(this.elapsed * 1.6 + k) * 0.35;
    if (this.seamPulse && (this.seamPulse.value = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 1.6) * 0.22), this.waterUniforms.uWaterTime.value = this.reduceMotion ? 0 : this.elapsed, this.waterUniforms.uWaterSwell.value = this.reduceMotion ? 0 : 1, this.waterRings.step(l), this.textures.lava.offset.set(this.elapsed * 0.05, -this.elapsed * 0.04), this.lavaUniforms.uLavaTime.value = this.reduceMotion ? 0 : this.elapsed, this.fissurePulse.value = this.reduceMotion ? 1 : 0.9 + Math.sin(this.elapsed * 0.9) * 0.1, this.wallInst && this.wallScales.length === this.wallCoords.length) {
      const k = this.engine.getFloor();
      let f = "";
      if (this.allyVisuals.size > 0)
        for (const $ of this.allyVisuals.values())
          f += `|${$.root.position.x * 20 | 0},${$.root.position.z * 20 | 0}`;
      const G = `${this.builtDepth}|${this.engine.state.turn}|${m.x * 20 | 0},${m.z * 20 | 0}|${this.camYaw * 100 | 0}${f}`;
      if (G !== this.wallCutawayKey && (this.wallCutawayKey = G, this.wallCutawaySettled = !1), !this.wallCutawaySettled) {
        const $ = k.inscription, C = $?.seen && this.propMap.get("inscription")?.obj, P = -Math.sin(this.camYaw), R = -Math.cos(this.camYaw);
        let B = !1;
        const E = Math.min(1, l * 10);
        for (let z = 0; z < this.wallCoords.length; z++) {
          const { x: N, y: K, idx: J } = this.wallCoords[z];
          if (!this.wallShown[J]) continue;
          const lt = N - m.x, vt = K - m.z;
          let ct = lt * P + vt * R < -0.2 && lt * lt + vt * vt < 27.04;
          if (!ct && this.allyVisuals.size > 0)
            for (const St of this.allyVisuals.values()) {
              const xt = N - St.root.position.x, Pt = K - St.root.position.z;
              if (xt * P + Pt * R < -0.2 && xt * xt + Pt * Pt < 12.96) {
                ct = !0;
                break;
              }
            }
          const mt = ct ? 0.22 : 1, gt = this.wallScales[z];
          if (Math.abs(mt - gt) > 5e-3) {
            const St = gt + (mt - gt) * E;
            this.wallScales[z] = St, this.placeWall(z, St), B = !0;
          }
          C && $.x === N && $.y === K && (C.scale.y = this.wallScales[z]);
        }
        B ? this.flushWalls() : this.wallCutawaySettled = !0;
      }
    }
    for (const k of this.ambientMotes) {
      const f = this.torchPool.length ? this.torchPool[k.torchIdx % this.torchPool.length] : null, G = f && f.torch >= 0 && f.level > 0.3 ? this.torchLights[f.torch] : void 0;
      if (this.atmosphereEnabled && !this.reduceMotion && this.particleQuality !== "low" && !!(G && G.flame.visible) && G) {
        const C = (this.elapsed * k.speed + k.phase) % 1;
        this.emberCol.setHex(16773572).lerp(this.emberTint.setHex(this.emberHex), Math.min(1, C * 1.8)), C > 0.6 && this.emberCol.multiplyScalar(1 - (C - 0.6) * 1.2);
        const P = 0.04 + C * 0.08, R = Math.min(1, C * 8);
        this.pool.setStatic(
          k.slot,
          G.x - 0.04 + k.offX + Math.sin(this.elapsed * 3.5 + k.phase) * P,
          1.02 + C * 0.6 + C * C * 0.15,
          G.y + k.offZ + Math.cos(this.elapsed * 3 + k.phase) * P,
          this.emberCol.getHex(),
          0.05 * R * Math.max(0.1, 1 - C),
          0.85 * (1 - C * C)
        );
      } else
        this.pool.setStatic(k.slot, 0, 0, 0, 0, 0, 0);
    }
    for (let k = this.slashes.length - 1; k >= 0; k--) {
      const f = this.slashes[k];
      if (f.age += l, f.age >= f.duration || !ft(this.engine.getFloor(), Math.round(f.mesh.position.x), Math.round(f.mesh.position.z)))
        this.fxGroup.remove(f.mesh), Tt(f.mesh), this.slashes.splice(k, 1);
      else {
        const G = f.age / f.duration;
        f.mesh.scale.setScalar(0.9 + G * 0.35), f.sweepZ && f.sweepBaseZ !== void 0 && (f.mesh.rotation.z = f.sweepBaseZ + f.sweepZ * (G - 0.5));
        const $ = (f.alpha ?? 1) * Math.pow(1 - G, 1.5);
        f.mesh.material.opacity = $;
        for (const C of f.mesh.children) C.material.opacity = $;
      }
    }
    for (const k of this.torchLights) {
      if (!k.flame.visible) continue;
      if (this.reduceMotion) {
        k.flame.scale.setScalar(1), k.flame.rotation.set(0, 0, 0);
        continue;
      }
      const f = this.elapsed, G = k.phase, $ = Do(f, G, !1), C = $ * 0.32 + Math.sin(f * 23.7 + G * 2.1) * 0.04, P = 1 + $ * 0.16, R = 1 - $ * 0.055;
      k.flame.scale.set(R, P, R), k.flame.rotation.z = Math.sin(f * 2.3 + G) * 0.09 + Math.sin(f * 6.1 + G * 1.7) * 0.04, k.flame.rotation.x = Math.cos(f * 1.9 + G * 0.8) * 0.06;
      const [B, E, z] = k.flame.children;
      B && (B.rotation.y = f * 1.6 + G), E && (E.rotation.y = -f * 2.4 + G, E.scale.set(0.85, 1.2 + Math.sin(f * 19 + G) * 0.1, 0.85)), z && (z.position.x = Math.sin(f * 7.3 + G * 1.9) * 0.02, z.position.y = 0.15 + Math.sin(f * 11 + G) * 0.025, z.scale.y = 0.8 + Math.max(0, C) * 1.4);
    }
    if (this.updateTorchPool(l), this.updateCelebration(l), this.updateGlow(), this.doorSwingAnims.size > 0)
      for (const [k, f] of this.doorSwingAnims.entries()) {
        f.age += r;
        const G = Math.min(1, f.age / f.duration), $ = 1 - Math.pow(1 - G, 3), C = f.opening ? $ : 1 - $;
        for (const P of this.propsGroup.children)
          if (P.userData.doorKey === k) {
            const R = P.userData.doorHinge ?? P;
            R.rotation.y = P.userData.doorBaseYaw + C * ea;
          }
        G >= 1 && this.doorSwingAnims.delete(k);
      }
    if (this.chestOpenAnims.size > 0)
      for (const [k, f] of this.chestOpenAnims.entries()) {
        f.age += r;
        const G = f.age * f.speed;
        if (!f.glinted && G >= Q0) {
          f.glinted = !0;
          const [$, C] = k.split(",").map(Number);
          this.chestGlintBurst($, C);
        }
        for (const $ of this.propsGroup.children) {
          if ($.userData.chestTile !== k) continue;
          const C = $.userData.chestLid;
          C && (C.rotation.x = ho(G));
        }
        G >= J0 && this.chestOpenAnims.delete(k);
      }
    this.works.tick(this.elapsed, this.reduceMotion);
    for (const [k, f] of this.gateFalls) {
      const G = this.propMap.get(`dropgate:${k}`)?.obj, $ = Math.min(1, (f + l) / 0.22);
      G && (G.position.y = 1.02 * (1 - $ * $)), $ >= 1 || !G ? this.gateFalls.delete(k) : this.gateFalls.set(k, f + l);
    }
    this.fireSmokeAllowance = Math.min(2, this.fireSmokeAllowance + l * 4), this.fireEmberAllowance = Math.min(4, this.fireEmberAllowance + l * 8), this.fireTransitions = 0, this.fireHalos.length = 0;
    const L = [];
    let W = null;
    for (const k of this.propsGroup.children)
      if (k.userData.bob !== void 0)
        k.position.y = (k.userData.bobBase ?? 0.05) + Math.sin(this.elapsed * 3.5 + k.userData.bob) * (k.userData.bobAmp ?? 0.06), k.rotation.y += l * 1.4;
      else if (k.userData.idle !== void 0) {
        const f = k.userData.phase ?? 0, G = k.children[1];
        if (G && !this.reduceMotion && (G.scale.y = 1 + Math.sin(this.elapsed * 1.7 + f) * 0.012), k.userData.idle) {
          const C = this.heroVisual.root.position;
          let R = Math.atan2(C.x - k.position.x, C.z - k.position.z) - k.rotation.y;
          R = Math.atan2(Math.sin(R), Math.cos(R)), k.rotation.y += R * Math.min(1, l * 2.2);
        }
        if (k.userData.glow) {
          const C = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 13 + f) * 0.12 + Math.sin(this.elapsed * 23.7 + f * 2) * 0.07;
          fc(k, C);
        }
      } else if (k.userData.swayGroup) {
        const f = k.userData.grassTile;
        f && (W ?? (W = this.thingsInView()), Vr(k, Wr(f.x, f.y, W, this.camYaw), l, this.reduceMotion)), $r(k, this.elapsed, this.reduceMotion) || Lr(k, this.elapsed, this.reduceMotion);
      } else if (k.userData.fireLayers) {
        const f = k.userData.fireLife, G = f ? hl(f, Math.min(0.5, this.lastFrameSec)) : null, $ = k.userData.fireLayers, C = k.userData.fireGlow, P = k.userData.fireMats, R = G ? G.flame : 1;
        if (G && G.stage !== "burning" && G.stage !== "diminishing" && this.fireTransitions++, G?.stage === "out") {
          L.push(k);
          continue;
        }
        if (C) {
          const ct = k.userData.firePhase, mt = this.reduceMotion ? 1 : 1 + 0.035 * Math.sin(this.elapsed * 7 + ct) + 0.025 * Math.sin(this.elapsed * 13.1 + ct * 1.7);
          C.scale.setScalar(1.1 * mt * (G ? G.glowScale : 1));
        }
        P && G && (P.glow.opacity = 0.9 * G.glowOpacity, P.bed.opacity = 0.6 * G.scorch, P.ember.color.setRGB(0.16 + 0.84 * G.ember, 0.08 + 0.4 * G.ember, 0.05 + 0.09 * G.ember));
        for (const ct of $) {
          const [mt, gt] = ct.userData.base, St = ct.userData.ph;
          if (ct.visible = R > 0.02, !ct.visible) continue;
          const xt = this.reduceMotion ? 0 : Math.sin(this.elapsed * 11 + St) * 0.14 + Math.sin(this.elapsed * 17.3 + St * 1.9) * 0.08, Pt = mt * (0.55 + 0.45 * R);
          ct.scale.set(Pt * (1 - xt * 0.35), gt * R * (1 + xt), Pt * (1 - xt * 0.35)), this.reduceMotion || (ct.rotation.x = Math.sin(this.elapsed * 3.1 + St) * 0.09, ct.rotation.z = Math.cos(this.elapsed * 2.7 + St) * 0.09);
        }
        const B = k.position, E = this.engine.getFloor(), z = Math.round(B.x), N = Math.round(B.z), K = z >= 0 && N >= 0 && z < E.width && N < E.height && E.tiles[N * E.width + z]?.visible;
        K && G && this.fireHalos.push({ x: B.x, z: B.z, k: G.glowOpacity * 0.55, s: G.glowScale });
        const J = G ? G.sparkRate : 2.5, lt = G ? G.smokeRate : 2, vt = 0.2 + 0.25 * Math.max(0.3, R);
        if (K && this.fireEmberAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * J && (this.fireEmberAllowance--, this.pool.emit(B.x + (Math.random() - 0.5) * 0.3, vt, B.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.6 + R * 0.4, (Math.random() - 0.5) * 0.3, Math.random() < 0.5 ? 16756800 : 16738848, 0.05, 0.7 + Math.random() * 0.4, -0.6)), K && this.fireSmokeAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * lt) {
          this.fireSmokeAllowance--;
          const ct = G ? G.stage === "embers" || G.stage === "smoke" : !1;
          this.pool.emit(
            B.x + (Math.random() - 0.5) * 0.16,
            ct ? 0.18 : 0.72 * Math.max(0.5, R),
            B.z + (Math.random() - 0.5) * 0.16,
            (Math.random() - 0.5) * 0.18,
            0.38 + Math.random() * 0.2,
            (Math.random() - 0.5) * 0.18,
            ct ? 5788236 : 6906202,
            0.09,
            0.9 + Math.random() * 0.4,
            -0.06,
            { opacity: ct ? 0.22 : 0.28, turbulence: 0.12, sizeCurve: "expand" }
          );
        }
      } else if (k.userData.flicker !== void 0)
        k.scale.y = 0.85 + Math.sin(this.elapsed * 16 + k.userData.flicker) * 0.25;
      else if (k.userData.poisonSwirl !== void 0) {
        k.rotation.y += l * 0.55;
        for (const f of k.children) {
          const G = f.userData.puffPhase ?? 0, $ = f.userData.puffBaseY ?? 0.45, C = f.userData.puffBaseScale ?? 0.65;
          f.position.y = $ + Math.sin(this.elapsed * 1.9 + G) * 0.09;
          const P = C * (0.9 + Math.sin(this.elapsed * 1.4 + G) * 0.14);
          f.scale.set(P, P, 1);
        }
      } else if (k.userData.secretDraft) {
        const f = k.userData.secretDraft, G = (this.elapsed * 0.65 + f.phase) % 1;
        k.position.set(
          f.bx + f.dx * G * 0.42 + Math.sin(this.elapsed * 3 + f.phase) * 0.04,
          0.32 + G * 0.25,
          f.bz + f.dz * G * 0.42 + Math.cos(this.elapsed * 3 + f.phase) * 0.04
        );
        const $ = k.material;
        $.opacity = Math.sin(G * Math.PI) * 0.36;
      }
    for (const k of L) {
      const f = k.userData.fireKey, G = this.propMap.get(f);
      if (G?.obj !== k) continue;
      this.propsGroup.remove(k), Tt(k), this.propMap.delete(f);
      const $ = f.slice(5), [C, P] = $.split(",").map(Number);
      if (this.engine.getFloor().tiles[P * this.engine.getFloor().width + C]?.type === F.Water) continue;
      this.scorchTiles.add($);
      const R = this.sharedRes(), B = new h.Mesh(R.fireBedGeo, R.scorchMat);
      B.position.set(C, 9e-3, P), B.rotation.y = (C * 1.7 + P * 2.3) % Math.PI, B.scale.setScalar(0.85), this.propsGroup.add(B), this.propMap.set(`scorch:${$}`, { obj: B, sig: "s", idx: G.idx });
    }
    for (let k = this.projectiles.length - 1; k >= 0; k--) {
      const f = this.projectiles[k], G = () => {
        f.glow && (this.fxGroup.remove(f.glow), Tt(f.glow), f.glow = void 0);
      };
      if (!Ue(this.engine.getFloor(), f.from.x, f.from.z, f.to.x, f.to.z)) {
        this.fxGroup.remove(f.mesh), this.projectilePool.release(f.mesh), G(), this.projectiles.splice(k, 1);
        continue;
      }
      if (f.t += l / f.duration, !(f.t < 0))
        if (f.mesh.visible = !0, f.t >= 1)
          this.fxGroup.remove(f.mesh), this.projectilePool.release(f.mesh), G(), this.projectiles.splice(k, 1), this.waterImpact(f.to.x, f.to.z, f.style === "arrow" || f.style === "bolt" ? 0.45 : 0.8, f.to.x - f.from.x, f.to.z - f.from.z);
        else {
          _r(f.mesh, f.from, f.to, f.t, f.style), Rr(f.mesh, f.style, this.elapsed, this.reduceMotion || !this.combatFlashes), f.light && f.light.position.set(f.mesh.position.x, f.mesh.position.y + 0.15, f.mesh.position.z), f.glow && (f.glow.position.set(f.mesh.position.x, 0.035, f.mesh.position.z), f.glow.material.opacity = 0.5 * Math.min(1, f.t * 4));
          const $ = Dr(f.style, f.color);
          if (f.trailAccum += l, f.trailAccum >= $.every) {
            f.trailAccum = 0;
            const C = f.mesh.position;
            this.pool.emit(C.x, C.y, C.z, (Math.random() - 0.5) * $.spread, $.rise, (Math.random() - 0.5) * $.spread, $.color, $.size, $.life, $.gravity, { shape: $.shape });
          }
        }
    }
    this.animateBrews(l);
    for (let k = this.transientFx.length - 1; k >= 0; k--) {
      const f = this.transientFx[k];
      f.age += r;
      const G = f.mesh.userData.effectPath, $ = f.kind === "ring" ? 0.34 * (1 + Math.min(1, f.age / f.life) * 3.8) : f.kind === "patch" ? 0.9 : 0, C = G ? Ue(this.engine.getFloor(), ...G) : rs(this.engine.getFloor(), f.mesh.position.x, f.mesh.position.z, $);
      if (f.kind === "echo" && (f.mesh.visible = C), f.age >= f.life || !C && f.kind !== "echo")
        this.fxGroup.remove(f.mesh), Tt(f.mesh), this.transientFx.splice(k, 1);
      else {
        const P = f.age / f.life;
        if (f.kind === "echo") {
          const R = f.mesh, B = Math.max(0, P);
          R.material.opacity = f.age < 0 ? 0 : (f.peak ?? 0.5) * Math.min(1, B / 0.18) * Math.min(1, (1 - B) / 0.3);
          const E = f.path, z = B * (E.length - 1), N = Math.min(E.length - 2, Math.floor(z));
          N >= 0 && R.position.set(E[N].x + (E[N + 1].x - E[N].x) * (z - N), 0, E[N].y + (E[N + 1].y - E[N].y) * (z - N)), R.rotation.y = this.camYaw, f.pose === "kneel" ? R.scale.y = 0.72 - 0.1 * Math.sin(Math.min(1, B * 1.6) * Math.PI) : !this.reduceMotion && f.pose === "work" ? R.rotation.z = 0.28 * Math.sin(f.age * 5.2) : !this.reduceMotion && f.pose === "walk" && E.length > 1 && (R.position.y = Math.abs(Math.sin(f.age * 6.5)) * 0.035);
        } else if (f.kind === "figment") {
          const R = f.mesh;
          R.material.opacity = (f.peak ?? 0.5) * Math.min(1, P / 0.3) * Math.min(1, (1 - P) / 0.45), R.rotation.y = this.camYaw, !this.reduceMotion && f.spin && (R.position.x += Math.cos(this.camYaw) * f.spin * r, R.position.z -= Math.sin(this.camYaw) * f.spin * r);
        } else if (f.kind === "ring")
          f.mesh.scale.setScalar(1 + P * 3.8), f.mesh.material.opacity = 0.85 * (1 - P);
        else if (f.kind === "pillar")
          f.mesh.scale.set(1 + P * 0.5, 1, 1 + P * 0.5), f.mesh.material.opacity = 0.5 * (1 - P);
        else if (f.kind === "rune" || f.kind === "glow") {
          const [R, B] = f.grow ?? [1, 1], E = 1 - Math.pow(1 - P, 3);
          f.mesh.scale.setScalar(R + (B - R) * E), f.spin && !this.reduceMotion && (f.mesh.rotation.z += f.spin * Math.PI * 2 * r);
          const z = Math.min(1, P / 0.2) * Math.min(1, (1 - P) / 0.5);
          f.mesh.material.opacity = (f.peak ?? 0.8) * z;
        } else if (f.kind === "embers") {
          const R = Math.ceil((f.left ?? 0) * (1 - P)), B = f.mesh.position;
          for (; (f.left ?? 0) > R; ) {
            f.left = (f.left ?? 0) - 1;
            const E = Math.random() * Math.PI * 2, z = 0.15 + Math.random() * 0.55;
            this.pool.emit(B.x + Math.cos(E) * z, 0.1 + Math.random() * 0.3, B.z + Math.sin(E) * z, Math.cos(E) * 0.12, 0.9 + Math.random() * 0.9, Math.sin(E) * 0.12, Math.random() < 0.3 ? 16774084 : f.color ?? 16103746, 0.06 + Math.random() * 0.05, 0.9 + Math.random() * 0.6, -0.3, { shape: "soft", turbulence: 0.25 });
          }
        } else if (f.kind === "cone" || f.kind === "patch")
          f.mesh.material.opacity = (this.combatFlashes ? 0.58 : 0.2) * (1 - P);
        else if (f.kind === "beam") {
          const R = f.mesh.material;
          R.opacity = (this.combatFlashes ? 1 : 0.2) * (1 - P);
        }
      }
    }
    this.ensureRegionParticles();
    const w = this.engine.getFloor();
    for (const k of this.regionParticles) {
      this.builtRegion === "metropolis" ? (k.y += r * k.speed * 0.85, k.y > 2.2 && (k.y = 0.2)) : this.builtRegion === "halls" ? (k.y -= r * k.speed * 0.55, k.y < 0.15 && (k.y = 2.2)) : k.y = Math.max(0.2, Math.min(1.9, k.y + Math.sin(this.elapsed * 1.4 + k.phase) * r * 0.18));
      const f = m.x + k.offX + Math.sin(this.elapsed * 0.7 + k.phase) * 0.28, G = m.z + k.offZ + Math.cos(this.elapsed * 0.65 + k.phase) * 0.28, $ = Math.round(f), C = Math.round(G), P = $ >= 0 && C >= 0 && $ < w.width && C < w.height ? w.tiles[C * w.width + $] : null, R = !!(P && P.visible && P.type !== F.Wall && P.type !== F.DoorSecret && P.type !== F.Chasm), B = this.regionMote;
      this.pool.setStatic(k.slot, f, Math.max(0.15, k.y), G, B.color, B.size, R ? B.alpha : 0);
    }
    if (this.updateAmbientLife(r, w, m), this.regionSweepTimer > 0) {
      this.regionSweepTimer = Math.max(0, this.regionSweepTimer - r);
      const k = this.regionSweepTimer / 1.4;
      this.camYaw = this.regionSweepYawBase + Math.sin(k * Math.PI) * 0.16;
    }
    this.pool.update(l, this.glowMat.uniforms.uScale.value, w);
    for (let k = this.floorSplats.length - 1; k >= 0; k--) {
      const f = this.floorSplats[k];
      if (f.age += r, f.age >= f.life || !ft(w, Math.round(f.mesh.position.x), Math.round(f.mesh.position.z)))
        this.fxGroup.remove(f.mesh), f.mesh.geometry.dispose(), f.mesh.material.dispose(), this.floorSplats.splice(k, 1);
      else {
        const G = f.mesh.material;
        G.opacity = 0.55 * (1 - f.age / f.life);
      }
    }
    if (this.followHero) {
      const k = this.engine.state, f = this.engine.getFloor(), G = `${k.turn}|${k.hero.x},${k.hero.y}|${f.depth}|${this.camera.zoom.toFixed(2)}`;
      if (G !== this.composeKey) {
        this.composeKey = G;
        const $ = this.frustumSize * this.camModeZoom / Math.max(0.1, this.camera.zoom), C = mh({
          hero: k.hero,
          floor: f,
          foes: f.enemies,
          points: [f.exit, ...f.chests.filter((P) => !P.opened)],
          maxLean: $ * 0.16,
          solid: this.composeSolidSet,
          doorTypes: this.composeDoorSet,
          rangedTarget: f.enemies.find((P) => P.hp > 0 && !P.isAlly && f.tiles[P.y * f.width + P.x]?.visible && Math.max(Math.abs(P.x - k.hero.x), Math.abs(P.y - k.hero.y)) > 1.6) ?? null
        });
        this.composeGoal.set(C.x, 0, C.z);
      }
    } else
      this.composeGoal.set(0, 0, 0);
    if (this.landmarkBeat) {
      const k = this.landmarkBeat, f = this.engine.state, $ = this.engine.getFloor().enemies.some((C) => C.hp > 0 && !C.isAlly && C.aiState === "hunting" && Math.max(Math.abs(C.x - f.hero.x), Math.abs(C.y - f.hero.y)) <= 7);
      if (this.elapsed > k.until || $ || !this.followHero)
        this.landmarkBeat = null, this.composeKey = "";
      else {
        const C = this.frustumSize * this.camModeZoom / Math.max(0.1, this.camera.zoom), P = k.x - f.hero.x, R = k.z - f.hero.y, B = Math.hypot(P, R), E = C * 0.24, z = B > E ? E / B : 0.7;
        this.composeGoal.set(P * z, 0, R * z);
      }
    }
    this.composeNow.lerp(this.composeGoal, 1 - Math.exp(-2.6 * Math.min(0.5, r))), this.composeNow.distanceToSquared(this.composeGoal) < 1e-5 && this.composeNow.copy(this.composeGoal);
    const _ = this.followHero ? this.desiredTargetTmp.set(m.x + this.composeNow.x, 0, m.z + this.composeNow.z) : this.desiredTargetTmp.set(m.x + this.panOffset.x, 0, m.z + this.panOffset.z), I = l < r ? Math.min(1, l * 8) : 1 - Math.exp(-8 * Math.min(0.5, this.lastFrameSec));
    this.camTarget.lerp(_, I);
    let A = 0, D = 0;
    if (!this.reduceMotion) {
      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - r * 2.1);
        const k = this.trauma * this.trauma * 0.42;
        A += (Math.sin(this.elapsed * 58) + (Math.random() - 0.5)) * k, D += (Math.cos(this.elapsed * 63) + (Math.random() - 0.5)) * k;
      }
      this.shakeTime > 0 && (this.shakeTime = Math.max(0, this.shakeTime - r), A += (Math.random() - 0.5) * this.shakeIntensity, D += (Math.random() - 0.5) * this.shakeIntensity);
    }
    this.camPitch += (this.camPitchTarget - this.camPitch) * Math.min(1, r * 6), Math.abs(this.camModeZoomTarget - this.camModeZoom) > 2e-3 && (this.camModeZoom += (this.camModeZoomTarget - this.camModeZoom) * Math.min(1, r * 6), this.handleResize());
    const X = Math.hypot(24, 21), O = Math.cos(this.camPitch) * X, j = Math.sin(this.camPitch) * X;
    if (this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * O + A,
      j,
      this.camTarget.z + Math.cos(this.camYaw) * O + D
    ), this.camera.lookAt(this.camTarget.x + A, 0, this.camTarget.z + D), this.viewCam === this.persp) {
      const f = (this.camera.top - this.camera.bottom) / this.camera.zoom / 2 / Math.tan(h.MathUtils.degToRad(this.persp.fov / 2));
      this.perspTargetTmp.set(this.camTarget.x + A, 0, this.camTarget.z + D), this.perspDirTmp.copy(this.camera.position).sub(this.perspTargetTmp).normalize(), this.persp.position.copy(this.perspTargetTmp).addScaledVector(this.perspDirTmp, f), this.persp.lookAt(this.perspTargetTmp);
      const G = Math.max(1, this.container.clientWidth), $ = Math.max(1, this.container.clientHeight);
      this.persp.aspect !== G / $ && (this.persp.aspect = G / $);
      const C = this.camera.view;
      C && C.enabled ? this.persp.setViewOffset(G, $, C.offsetX, C.offsetY, G, $) : this.persp.clearViewOffset(), this.persp.updateProjectionMatrix();
    }
    if (this.renderPass && (this.renderPass.camera = this.viewCam), this.scene.fog instanceof h.Fog) {
      const k = this.viewCam === this.persp ? this.persp.position.distanceTo(this.camTarget) : X, f = this.viewCam === this.persp, G = Math.max(0, this.frustumSize - 24) * 0.6;
      this.scene.fog.near = k + (f ? 5.5 : 7.5) + G, this.scene.fog.far = k + (f ? 22 : 30) + G;
    }
    this.updateModelLod(t), this.syncPointLightOcclusion(), Yd(this.scene), this.renderer.info.reset(), this.gpuTimer?.begin(t);
    const Y = ka(this.worldGroup, this.viewCam);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.viewCam);
    } finally {
      Ia(Y), this.gpuTimer?.end();
    }
    if (this.pacer.recordDrawnFrame(t, performance.now() - a), this.litSpanTick++ % 30 === 1) {
      const k = this.engine.getFloor();
      let f = 1 / 0, G = -1 / 0;
      const $ = this.litSpanTmp;
      for (let C = 0; C < k.tiles.length; C++) {
        const P = k.tiles[C];
        !P.visible || ms(P.type) || ($.set(C % k.width, 0, Math.floor(C / k.width)).project(this.viewCam), $.x < f && (f = $.x), $.x > G && (G = $.x));
      }
      G > f && (this.container.dataset.litSpan = (Math.min(1, G) - Math.max(-1, f)) / 2 + "");
    }
    if (this.callbacks.onFloatersUpdate && this.floaters.length > 0) {
      const k = this.container.clientWidth, f = this.container.clientHeight, G = [];
      for (let $ = this.floaters.length - 1; $ >= 0; $--) {
        const C = this.floaters[$];
        if (C.age += l, C.age >= C.duration || !ft(this.engine.getFloor(), Math.round(C.worldX), Math.round(C.worldZ))) {
          this.floaters.splice($, 1);
          continue;
        }
        const P = C.age / C.duration, R = 1 - (1 - P) * (1 - P), B = new h.Vector3(C.worldX, C.worldY + R * 0.75, C.worldZ);
        B.project(this.viewCam);
        const E = this.reduceMotion || C.age >= 0.14 ? 1 : 1 + (1 - C.age / 0.14) * 0.55;
        G.push({
          id: C.id,
          text: C.text,
          color: C.color,
          x: (B.x * 0.5 + 0.5) * k + C.drift * Math.min(1, C.age / 0.2),
          y: (-B.y * 0.5 + 0.5) * f + C.lift,
          opacity: P < 0.66 ? 1 : Math.max(0, (1 - P) / 0.34),
          scale: C.scale * E,
          kind: C.kind
        });
      }
      this.callbacks.onFloatersUpdate(G);
    } else this.callbacks.onFloatersUpdate && this.floaters.length === 0 && this.callbacks.onFloatersUpdate([]);
  }
  dispose() {
    cancelAnimationFrame(this.rafId), Fi.delete(this.programKeeper), this.programKeeper.dispose(), this.works.clear(), window.clearTimeout(this.contextLostTimer), this.crashed = !0, this.renderer.domElement.removeEventListener("webglcontextlost", this.onContextLost), this.renderer.domElement.removeEventListener("webglcontextrestored", this.onContextRestored), this.resetProps(), this.unsub?.(), this.resizeObserver.disconnect(), this.textures.dispose(), this.mistTex?.dispose(), this.tileLight?.texture.dispose(), this.lavaMask?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.shoreTex?.dispose(), this.waterField?.texture.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.glowGeo.dispose(), this.pool.dispose(), this.projectilePool.clear(), this.lightPool.dispose(), this.glowMat.dispose(), this.resizeTorchPool(0), this.gpuTimer?.dispose(), this.gpuTimer = null, this.lightOcclusion.dispose(), this.recoveryBanner.dispose(), this.renderer.dispose(), this.renderer.domElement.parentElement === this.container && this.container.removeChild(this.renderer.domElement);
  }
};
b(ht, "DARK_SKY", new h.Color(5073576)), b(ht, "DARK_GROUND", new h.Color(1778227)), b(ht, "TORCH_WARM", new h.Color(16749616)), b(ht, "TORCH_EMBER", new h.Color(16733208)), b(ht, "LEVEL_GOLD", new h.Color(16765562)), b(ht, "BOUNCE_WARM", new h.Color(14189386)), b(ht, "BOUNCE_COOL", new h.Color(8361932)), b(ht, "HERO_LIGHT_RANGE", 9.5), b(ht, "HERO_LIGHT_OFFSET", 0.72), b(ht, "GLOW_CAP", 600), // Camera modes (#2584 item 6): pitch = elevation angle of the view; the close view also frames tighter
b(ht, "CAM_MODES", {
  classic: { pitch: Math.atan2(21, 24), zoom: 1 },
  topdown: { pitch: 1.4, zoom: 1.08 },
  close: { pitch: 0.5, zoom: 0.68 }
}), b(ht, "SHADOW_DIR", new h.Vector3(12, 22, 10).normalize()), b(ht, "SHADOW_RIGHT", new h.Vector3().crossVectors(new h.Vector3(0, 1, 0), ht.SHADOW_DIR).normalize()), b(ht, "SHADOW_UP", new h.Vector3().crossVectors(ht.SHADOW_DIR, ht.SHADOW_RIGHT).normalize()), /** How the room's light answers the end of a run (endings.ts moods); eased in, and lifted for the next run. */
b(ht, "MOODS", {
  dawn: { hemi: 2.1, hero: 1.25, tint: 16763530, by: 0.55 },
  night: { hemi: 0.5, hero: 0.1, tint: 4874152, by: 0.7 },
  still: { hemi: 1.2, hero: 0.65, tint: 14210248, by: 0.6 },
  ember: { hemi: 0.5, hero: 0.55, tint: 16756838, by: 0.5 },
  gold: { hemi: 1.8, hero: 1, tint: 16773324, by: 0.55 },
  death: { hemi: 0.6, hero: 0.3, tint: 9067098, by: 0.45 }
}), /** Keep a prop whose signature is unchanged; otherwise build it again (and free the old one). */
/**
 * Prop kinds that stand up off the floor (phase 7). One rule for all of them: every solid lit part casts a shadow
 * and receives one. Flat or tiny kinds (plates, traps, seals, grass, items, gas, fire) cast none, so a kind never
 * casts on one floor and not on the next.
 */
b(ht, "SHADOW_CASTING_PROPS", /* @__PURE__ */ new Set([
  "door",
  "stairs",
  "pot",
  "bar",
  "shelf",
  "bars",
  "crys",
  "statue",
  "pylon",
  "lever",
  "push",
  "gate",
  "plank",
  "chest",
  "shrine",
  "barrel",
  "station",
  "campfire",
  "camper",
  "shop",
  "crate",
  "pillar",
  "brazier",
  "mirror",
  "ledge"
]));
let Da = ht;
const g1 = 0.14;
function w1(i, t, e) {
  const s = i.tiles[e * i.width + t];
  if (!s || !s.explored) return 0;
  switch (s.type) {
    case F.DoorClosed:
    case F.DoorLocked:
    case F.DoorOpen:
    case F.SealedDoor:
    case F.VaultGate:
      return 1.6;
    case F.AlchemyPot:
      return 1;
    case F.Bookshelf:
      return 1.4;
    case F.Pillar:
    case F.Mirror:
      return 1.2;
    case F.Brazier:
      return 0.8;
    case F.Crate:
      return 0.7;
  }
  const o = i.questNpc;
  if (o && !o.rewardClaimed && o.x === t && o.y === e) return 1.5;
  if (o && !o.prisonerFreed && o.prisonerX === t && o.prisonerY === e) return 1.4;
  const a = i.explorer;
  return a && a.state === "waiting" && a.x === t && a.y === e ? 0.9 : i.chests.some((n) => !n.opened && n.x === t && n.y === e) ? 0.8 : i.barrels?.some((n) => n.intact && n.x === t && n.y === e) ? 0.9 : 0;
}
function y1(i, t, e, s = [], o = []) {
  const a = new h.Ray(t, e), n = new h.Box3(), r = new h.Vector3();
  let l = null;
  const c = (W, w, _ = !1) => {
    if (!a.intersectBox(n, r)) return;
    const I = r.distanceToSquared(t);
    (!l || I < l.d) && (l = { x: W, y: w, d: I, wall: _ ? { px: r.x, pz: r.z } : void 0 });
  }, d = (W, w, _, I = 0.45, A = !1) => {
    _ <= 0 || (n.min.set(W - I, 0.05, w - I), n.max.set(W + I, _, w + I), c(W, w, A));
  };
  for (let W = 0; W < i.height; W++)
    for (let w = 0; w < i.width; w++) d(w, W, w1(i, w, W));
  for (const W of s) W.hp > 0 && d(W.x, W.y, 1.1 * (W.scale ?? 1));
  const u = i.inscription;
  let p = 1.12;
  for (const W of o)
    i.tiles[W.y * i.width + W.x]?.explored && d(W.x, W.y, W.h - 0.05, 0.5, !0), u?.x === W.x && u.y === W.y && (p = W.h);
  if (u?.seen) {
    const W = u.fx - u.x, w = u.fy - u.y;
    if (e.x * W + e.z * w < 0) {
      const _ = u.x + W * 0.56, I = u.y + w * 0.56, A = W ? 0.09 : 0.45, D = w ? 0.09 : 0.45;
      n.min.set(_ - A, 0.1 * p, I - D), n.max.set(_ + A, 0.94 * p, I + D), c(u.x, u.y);
    }
  }
  const g = l;
  if (!g) return null;
  if (!g.wall) return { x: g.x, y: g.y };
  const M = g.wall.px - g.x, m = g.wall.pz - g.y;
  let x = 0, v = 0;
  Math.abs(M) > 0.49 || Math.abs(m) > 0.49 ? Math.abs(M) >= Math.abs(m) ? x = Math.sign(M) : v = Math.sign(m) : Math.abs(e.x) >= Math.abs(e.z) ? x = -Math.sign(e.x) : v = -Math.sign(e.z);
  const y = g.x + x, T = g.y + v, L = i.tiles[T * i.width + y];
  return y >= 0 && T >= 0 && y < i.width && T < i.height && L?.explored && Wa(L.type) ? { x: y, y: T } : null;
}
function M1(i, t, e, s, o, a) {
  const n = o - e, r = a - s, l = n * n + r * r, c = l > 0 ? Math.max(0, Math.min(1, ((i - e) * n + (t - s) * r) / l)) : 0;
  return Math.hypot(i - (e + c * n), t - (s + c * r));
}
function x1(i, t, e) {
  if (e.kind === "line") return [];
  const s = e.kind === "adjacent" ? 1 : Math.max(1, e.range ?? 1), o = [];
  for (let a = t.y - s; a <= t.y + s; a++)
    for (let n = t.x - s; n <= t.x + s; n++) {
      if (n < 0 || a < 0 || n >= i.width || a >= i.height) continue;
      const r = i.tiles[a * i.width + n];
      !r?.visible || ms(r.type) || Oa(i, t, s, n, a) === null && o.push({ x: n, y: a });
    }
  return o;
}
export {
  Da as DungeonRenderer,
  x1 as aimReachTiles,
  Li as disposeMaterial,
  Aa as ownedTexture,
  y1 as pickTallTile,
  f1 as sanitizeCameraSnapshot
};
