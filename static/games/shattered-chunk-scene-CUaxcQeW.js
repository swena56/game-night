var d0 = Object.defineProperty;
var u0 = (i, t, e) => t in i ? d0(i, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : i[t] = e;
var x = (i, t, e) => u0(i, typeof t != "symbol" ? t + "" : t, e);
import { M as ve, a as p0, m as f0, s as ut, b as Ut, B as V, S as Z, f as oe, c as $a, p as b, d as Ht, e as q, g as dt, l as jt, h as at, r as vs, i as $i, j as Ua, k as Ha, n as Tt, o as ja, q as ss, t as fe, u as me, v as uo, w as m0, x as g0, y as po, z as w0, A as y0, C as Cs, D as fo, E as M0, F as x0, G as b0, H as S0, I as v0, J as P0, K as k0, L as I0, N as C0, O as T0, P as _0, Q as z0, R as D0, T as A0, U as G0, V as R0, W as F0, X as L0, Y as B0, Z as E0, _ as O0, $ as mo, a0 as W0, a1 as V0, a2 as N0, a3 as $0, a4 as U0, a5 as go, a6 as H0, a7 as j0, a8 as wo, a9 as X0, aa as Y0, ab as K0, ac as q0, ad as Q0, ae as Z0, af as J0, ag as tn, ah as en, ai as yo, aj as Mo, ak as sn, al as on, am as an, an as nn, ao as rn, ap as ln, aq as xo, ar as hn, as as cn, at as dn, au as un, av as pn, aw as fn, ax as Ts, ay as bo, az as mn, aA as gn, aB as wn, aC as yn, aD as Mn, aE as xn, aF as bn, aG as Sn, aH as vn, aI as Pn, aJ as ri, aK as kn, aL as In, aM as Cn, aN as Tn, aO as _n, aP as zn, aQ as Dn, aR as An, aS as Gn } from "./shattered-chunk-models-CSCTjR8r.js";
import { dQ as E, e2 as je, e3 as Ui, av as Us, e4 as Rn, e5 as Fn, e6 as Ln, e7 as Oe, e8 as Bn, e9 as En, dL as On, ea as Xa, b4 as Wn, eb as is, ec as Vn, ed as So, ee as vo, ef as Nn, eg as Hs, eh as $n, ei as Un, ej as Hn, ek as jn, el as Xn, em as Yn, bw as Kn, bv as qn, en as Qn, eo as Zn, ep as Jn, eq as Ya, er as tr, dC as er, ah as sr, ap as ir, es as or, et as ar, eu as nr, ev as rr, ew as lr, ex as hr, ey as cr, ez as dr, dK as ur, eA as pr, dM as fr, eB as mr, eC as Po, eD as We, eE as gr } from "./shattered-chunk-gameNightEntry-zUB9wM0Y.js";
import * as h from "./shattered-three.js";
import { Mesh as wr, OrthographicCamera as yr, BufferGeometry as Mr, Float32BufferAttribute as ko, ShaderMaterial as Xe, UniformsUtils as ei, Vector2 as pe, WebGLRenderTarget as js, HalfFloatType as Xs, NoBlending as xr, Clock as br, Color as si, Vector3 as os, AdditiveBlending as Sr, MeshBasicMaterial as vr, RawShaderMaterial as Pr, ColorManagement as kr, SRGBTransfer as Ir, LinearToneMapping as Cr, ReinhardToneMapping as Tr, CineonToneMapping as _r, ACESFilmicToneMapping as zr, AgXToneMapping as Dr, NeutralToneMapping as Ar, CustomToneMapping as Gr } from "./shattered-three.js";
import { s as Io, r as Co } from "./shattered-chunk-graphicsQuality-D0qfmKq3.js";
import { w as Rr } from "./shattered-chunk-combatFoley-DEnuS5d9.js";
import { s as Fr } from "./shattered-chunk-benchmark-B6dxeczD.js";
const Lr = 0.11, Br = 0.55, Er = 40;
class Or {
  constructor() {
    x(this, "slots", /* @__PURE__ */ new WeakMap());
    x(this, "count", 0);
    x(this, "lastAt", -1 / 0);
    x(this, "lastAttacker", "");
  }
  /** The same event always gets the same slot: the sound and the picture both ask. */
  slotFor(t, e, s, o) {
    const a = this.slots.get(t);
    if (a) return a;
    e - this.lastAt > Er && (this.count = 0, this.lastAttacker = "");
    const r = { delay: o ? 0 : Math.min(this.count * Lr, Br) / Math.max(0.1, s), again: this.count > 0 && this.lastAttacker === t.attackerId };
    return this.slots.set(t, r), this.count++, this.lastAt = e, this.lastAttacker = t.attackerId, r;
  }
}
function Ys(i) {
  if (!i.hit || i.reducedMotion || !Number.isFinite(i.speed) || i.speed > 2.5) return 0;
  const t = i.maxHp ?? 0, e = t > 0 ? Math.min(1, Math.max(0, i.damage) / t) : 0;
  return i.crit ? Number((0.04 + e * 0.02).toFixed(4)) : i.isBoss && i.isKill ? 0.06 : i.defenderIsHero && i.damage >= Math.max(8, t * 0.18) ? 0.045 : i.surprise ? 0.04 : 0;
}
function To(i, t) {
  const e = Number.isFinite(t.speed) && t.speed > 0 ? t.speed : 1, s = ve[t.move], o = s.duration / e, a = t.reducedMotion || e > 2.5, n = p0(i, t.defenderIsHero, t.shielded);
  return {
    duration: o,
    swingDelay: a ? 0 : s.impactAt * o * 0.7,
    impactDelay: a ? 0 : t.ranged ? Ai(t.projectileDuration, e, t.reducedMotion) : s.impactAt * o,
    outcome: n,
    hitStopSec: Ys({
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
function Ai(i, t, e) {
  const s = Number.isFinite(t) && t > 0 ? t : 1;
  return e || s > 2.5 ? 0 : Math.max(0, i) / s;
}
function _s(i, t) {
  const e = Number.isFinite(i) ? Math.max(0.5, i) : 1, s = t === "lightning" ? 0.78 : t === "arrow" || t === "bolt" ? 0.88 : 1, o = (0.16 + e * 0.032) * s;
  return Math.max(0.18, Math.min(0.46, o));
}
let li = null, hi = null, ci = null, di = null, ui = null, pi = null, fi = null;
const as = /* @__PURE__ */ new Map(), ns = /* @__PURE__ */ new Map(), rs = /* @__PURE__ */ new Map(), ls = /* @__PURE__ */ new Map();
function ie(i) {
  return i.userData.shared = !0, i;
}
function Wr(i, t) {
  const e = t === "arrow" || t === "bolt" || t === "lightning";
  e && !li && (li = ie(new h.CylinderGeometry(0.035, 0.055, 0.42, 6).rotateX(Math.PI / 2))), !e && !hi && (hi = ie(new h.SphereGeometry(0.11, 8, 8)));
  let s = as.get(i);
  if (!s) {
    if (as.size >= 64) {
      for (const o of as.values()) o.dispose();
      as.clear();
    }
    s = ie(new h.MeshBasicMaterial({ color: i })), as.set(i, s);
  }
  return new h.Mesh(e ? li : hi, s);
}
function Vr(i, t, e, s, o) {
  const a = Math.max(0, Math.min(1, s));
  i.position.lerpVectors(t, e, a);
  const n = o === "lightning" || o === "disintegration" ? 0.04 : o === "fire" || o === "blast" ? 0.22 : o === "arrow" || o === "bolt" ? 0.35 : 0.32;
  i.position.y += Math.sin(a * Math.PI) * n;
}
function Nr(i, t) {
  let e = ns.get(i);
  if (!e) {
    if (ns.size >= 48) {
      for (const o of ns.values()) o.dispose();
      ns.clear();
    }
    const s = {
      color: i,
      transparent: !0,
      opacity: 0.88,
      blending: h.AdditiveBlending,
      depthWrite: !1
    };
    t && (s.map = t), e = ie(new h.SpriteMaterial(s)), ns.set(i, e);
  }
  return e;
}
function ge(i) {
  let t = rs.get(i);
  if (!t) {
    if (rs.size >= 48) {
      for (const e of rs.values()) e.dispose();
      rs.clear();
    }
    t = ie(new h.MeshBasicMaterial({ color: i })), rs.set(i, t);
  }
  return t;
}
function hs(i) {
  let t = ls.get(i);
  if (!t) {
    if (ls.size >= 48) {
      for (const e of ls.values()) e.dispose();
      ls.clear();
    }
    t = ie(new h.MeshBasicMaterial({
      color: i,
      transparent: !0,
      opacity: 0.42,
      blending: h.AdditiveBlending,
      depthWrite: !1
    })), ls.set(i, t);
  }
  return t;
}
function zs(i, t = 0.45) {
  return new h.Color(i).lerp(new h.Color(16777215), t).getHex();
}
function mi() {
  return pi || (pi = ie(new h.TorusGeometry(0.16, 0.022, 6, 16))), pi;
}
function _o() {
  return ui || (ui = ie(new h.IcosahedronGeometry(0.17, 0))), ui;
}
function zo() {
  return fi || (fi = ie(new h.OctahedronGeometry(0.13, 0).scale(0.85, 0.85, 1.45))), fi;
}
function $r(i, t, e, s) {
  if (!e || e === "arrow" || e === "bolt") return;
  const o = e === "shadow" || e === "corruption" ? 12616956 : t, a = new h.Sprite(Nr(o, s));
  a.name = "halo";
  const n = e === "fire" ? 1.05 : e === "lightning" ? 0.9 : e === "shadow" || e === "corruption" ? 1.05 : e === "holy" ? 1 : 0.9;
  if (a.scale.setScalar(n), a.userData.base = n, i.add(a), e === "frost") {
    ci || (ci = ie(new h.OctahedronGeometry(0.11, 0).scale(0.72, 0.72, 2))), i.geometry = ci, i.material = ge(zs(t, 0.55));
    const r = new h.Mesh(zo(), hs(12248829));
    r.name = "shell", i.add(r);
  } else if (e === "fire") {
    i.material = ge(16774084), i.scale.setScalar(0.88);
    const r = new h.Mesh(_o(), hs(16347926));
    r.name = "shell", i.add(r);
  } else if (e === "shadow" || e === "corruption") {
    i.material = ge(1181212), i.scale.setScalar(1.05);
    const r = new h.Mesh(mi(), ge(14239471));
    r.name = "edgeRing", i.add(r);
  } else if (e === "poison") {
    i.material = ge(14285213), i.scale.setScalar(0.85);
    const r = new h.Mesh(_o(), hs(6660877));
    r.name = "shell", i.add(r);
  } else if (e === "holy") {
    i.geometry = zo(), i.material = ge(16777215);
    const r = new h.Mesh(mi(), hs(16638023));
    r.name = "edgeRing", i.add(r);
  } else if (e === "blast" || e === "disintegration") {
    i.material = ge(zs(t, 0.6)), i.scale.setScalar(0.92);
    const r = new h.Mesh(mi(), hs(t));
    r.name = "edgeRing", i.add(r);
  } else if (i.material = ge(zs(t, 0.5)), i.scale.setScalar(e === "lightning" ? 1 : 0.8), e !== "lightning") {
    di || (di = ie(new h.SphereGeometry(0.038, 6, 6)));
    for (let r = 0; r < 3; r++) {
      const l = new h.Mesh(di, ge(zs(t, 0.65)));
      l.name = "mote", l.userData.phase = r / 3 * Math.PI * 2, i.add(l);
    }
  }
}
function Ur(i, t, e, s) {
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
function Hr(i, t) {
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
const Do = {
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
function Ao(i, t = !1, e = !1) {
  return i && Do[i] !== void 0 ? Do[i] : t ? 15909997 : e ? 11041132 : 13814717;
}
function Go(i, t = 0.72, e = 0.075, s = 0.55) {
  const a = new Float32Array(42), n = new Float32Array(42), r = [], l = new h.Color(i);
  for (let u = 0; u <= 6; u++) {
    const p = u / 6, g = -p * t, M = e * 0.5 * (1 - p * 0.85), S = Math.pow(1 - p, 1.4), k = u * 2;
    if (a[k * 3] = -M, a[k * 3 + 1] = 0, a[k * 3 + 2] = g, a[(k + 1) * 3] = M, a[(k + 1) * 3 + 1] = 0, a[(k + 1) * 3 + 2] = g, n[k * 3] = l.r * S, n[k * 3 + 1] = l.g * S, n[k * 3 + 2] = l.b * S, n[(k + 1) * 3] = l.r * S, n[(k + 1) * 3 + 1] = l.g * S, n[(k + 1) * 3 + 2] = l.b * S, u < 6) {
      const y = k, f = k + 1, v = k + 2, G = k + 3;
      r.push(y, v, f, f, v, G);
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
    forceSinglePass: !0,
    blending: h.AdditiveBlending
  });
  return new h.Mesh(c, d);
}
class jr {
  constructor(t, e = 3) {
    x(this, "lights", []);
    x(this, "active", 0);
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
class Xr {
  constructor() {
    x(this, "free", /* @__PURE__ */ new Map());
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
    const r = Wr(t, e);
    return $r(r, t, e, s), r.userData.poolKey = o, r;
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
class Yr {
  constructor() {
    x(this, "now", 0);
    // A stalled renderer or a burst of turns must not build an unbounded backlog.
    x(this, "capacity", 128);
    x(this, "entries", []);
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
function Kr(i, t, e) {
  for (const s of i.children) {
    const o = s.userData.sway;
    if (typeof o != "number" || !Number.isFinite(o)) continue;
    const a = typeof s.userData.swayBase == "number" ? s.userData.swayBase : 0;
    s.rotation.z = a + (e ? 0 : Math.sin(t * 2.4 + o) * 0.12);
  }
}
function qr(i, t, e) {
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
const Qr = 0.62;
function Zr(i, t, e, s) {
  const o = Math.sin(s), a = Math.cos(s);
  return e.some((n) => {
    const r = i - n.x, l = t - n.y, c = r * o + l * a, d = r * a - l * o;
    return c > -0.6 && c < 1.5 && Math.abs(d) < 0.8;
  });
}
function Jr(i, t, e, s) {
  const o = i.userData.parted ?? 0, a = t ? 1 : 0;
  i.userData.parted = s || Math.abs(a - o) < 0.01 ? a : o + (a - o) * Math.min(1, e * 7);
}
function tl(i, t, e) {
  const s = i.userData.instancedGrassBlades;
  if (!s) return !1;
  const o = 1 - Qr * (i.userData.parted ?? 0);
  for (const a of s)
    a.pose.scale.y = a.height * o, a.pose.position.y = 0.2 * a.height * o, a.pose.rotation.z = a.baseZ + (e ? 0 : Math.sin(t * 2.4 + a.phase) * 0.12), a.pose.updateMatrix(), a.mesh.setMatrixAt(a.index, a.pose.matrix), a.mesh.instanceMatrix.needsUpdate = !0;
  return !0;
}
function ze(i) {
  return (t) => {
    const e = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return e - Math.floor(e);
  };
}
function bt(i, t, e, s = Math.min(i, t, e) * 0.2, o = 1, a = 0) {
  const n = [i / 2, t / 2, e / 2], r = [], l = [], c = [], d = new h.Vector3(), u = new h.Vector3(), p = new h.Vector3(), g = new h.Vector3(), M = (y) => {
    const f = y.map(([w, C, I]) => new h.Vector3(w * (1 + (o - 1) * (0.5 - C / t)), C, I));
    g.set(0, 0, 0);
    for (const w of f) g.add(w);
    p.crossVectors(d.subVectors(f[1], f[0]), u.subVectors(f[2], f[0])).normalize(), p.dot(g) < 0 && (f.reverse(), p.negate());
    const v = Math.abs(p.x), G = Math.abs(p.y), O = Math.abs(p.z);
    for (let w = 1; w < f.length - 1; w++)
      for (const C of [f[0], f[w], f[w + 1]])
        r.push(C.x, C.y, C.z), l.push(p.x, p.y, p.z), G > v && G > O ? c.push(C.x + a * 0.37, C.z + a * 0.61) : v > O ? c.push(C.z + a * 0.37, C.y + a * 0.61) : c.push(C.x + a * 0.37, C.y + a * 0.61);
  }, S = (y, f, v, G) => {
    const O = [0, 0, 0];
    return O[y] = f * n[y], O[(y + 1) % 3] = v * (n[(y + 1) % 3] - s), O[(y + 2) % 3] = G * (n[(y + 2) % 3] - s), O;
  };
  for (let y = 0; y < 3; y++)
    for (const f of [-1, 1]) {
      M([S(y, f, -1, -1), S(y, f, 1, -1), S(y, f, 1, 1), S(y, f, -1, 1)]);
      for (const v of [-1, 1]) M([S(y, f, v, -1), S(y, f, v, 1), S((y + 1) % 3, v, 1, f), S((y + 1) % 3, v, -1, f)]);
    }
  for (const y of [-1, 1]) for (const f of [-1, 1]) for (const v of [-1, 1]) M([S(0, y, f, v), S(1, f, v, y), S(2, v, y, f)]);
  const k = new h.BufferGeometry();
  return k.setAttribute("position", new h.Float32BufferAttribute(r, 3)), k.setAttribute("normal", new h.Float32BufferAttribute(l, 3)), k.setAttribute("uv", new h.Float32BufferAttribute(c, 2)), k;
}
class Te {
  constructor() {
    x(this, "parts", []);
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
    const t = f0(this.parts, !1);
    t.userData.shared = !0, t.userData.parts = this.parts.length;
    for (const e of this.parts) e.dispose();
    return t;
  }
}
const Ro = /* @__PURE__ */ new Map();
function qt(i, t) {
  let e = Ro.get(i);
  if (!e) {
    const s = new Te();
    t(s), Ro.set(i, e = s.done());
  }
  return e;
}
const Ka = (i, t, e, s) => {
  const o = Ut(i, t, 16777215, { roughness: e, metalness: s });
  return o.vertexColors = !0, o;
}, ys = () => Ka("floor_iron", "metal", 0.72, 0.4), el = () => Ka("floor_stone", "stone", 0.94, 0.02), sl = () => ut("floor_plain", () => new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.92 })), gi = sl, il = () => ut("floor_fungus", () => new h.MeshStandardMaterial({ vertexColors: !0, emissive: 1740672, emissiveIntensity: 0.4, roughness: 0.65 })), It = (i, t, e) => new h.BoxGeometry(i, t, e), Fo = () => qt("grate", (i) => {
  i.paint(460810, (t) => t.add(It(0.46, 0.012, 0.46), [0, 1e-3, 0])), i.paint(5914672, (t) => {
    for (const e of [-1, 1])
      t.add(bt(0.56, 0.034, 0.066, 8e-3), [0, 0.01, e * 0.247]), t.add(bt(0.066, 0.034, 0.43, 8e-3), [e * 0.247, 0.01, 0]);
  }), i.paint(4930096, (t) => {
    for (let e = -2; e <= 2; e++) t.add(It(0.03, 0.02, 0.45), [e * 0.083, 0.011, 0], [0, e === 1 ? 0.13 : 0, 0]);
    t.add(It(0.45, 0.014, 0.03), [0, 0.014, 0.05]);
  }), i.paint(8018498, (t) => {
    for (const e of [-1, 1]) for (const s of [-1, 1]) t.add(new h.CylinderGeometry(0.016, 0.02, 0.014, 6), [e * 0.247, 0.032, s * 0.247]);
  });
}), ol = () => qt("pipe", (i) => {
  const t = [Math.PI / 2, 0, 0];
  i.paint(7029810, (e) => e.add(new h.CylinderGeometry(0.08, 0.08, 0.24, 10, 1, !0), [0, 0, 0.02], t)), i.paint(8213824, (e) => {
    e.add(new h.CylinderGeometry(0.125, 0.125, 0.035, 10), [0, 0, -0.035], t), e.add(new h.TorusGeometry(0.082, 0.017, 5, 10), [0, 0, 0.14]);
  }), i.paint(4863275, (e) => {
    for (let s = 0; s < 4; s++) e.add(It(0.026, 0.026, 0.03), [Math.cos(s * 1.571 + 0.785) * 0.104, Math.sin(s * 1.571 + 0.785) * 0.104, -0.01]);
  }), i.paint(460810, (e) => e.add(new h.CircleGeometry(0.078, 10), [0, 0, 0.125])), i.paint(5582879, (e) => e.add(It(0.05, 0.16, 0.012), [0.012, -0.17, -0.05]));
}), al = () => qt("moss", (i) => {
  const t = ze(4);
  for (let e = 0; e < 5; e++) {
    const s = e * 1.35, o = e ? 0.09 : 0;
    i.paint(e % 2 ? 5012037 : 3892036, (a) => a.add(new h.IcosahedronGeometry(e ? 0.05 + t(e) * 0.025 : 0.1, 0).scale(1, 0.55, 1), [Math.cos(s) * o, 0, Math.sin(s) * o], [0, t(e + 7) * 3, 0]));
  }
}), Lo = (i) => qt(`mushroom${i}`, (t) => {
  [[0, 0, 1], [0.085, 0.035, 0.72], [-0.05, 0.07, 0.55]].forEach(([s, o, a], n) => {
    const r = (n - 1) * 0.14;
    t.paint(i ? 10471869 : 13616040, (l) => l.add(new h.CylinderGeometry(0.014 * a, 0.022 * a, 0.09 * a, 5), [s, 0.045 * a, o], [0, 0, r])), t.paint(i ? 6220500 : 10111794, (l) => l.add(new h.SphereGeometry(0.062 * a, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.8, 1), [s - r * 0.06, 0.082 * a, o], [0, n, r])), t.paint(i ? 3116932 : 12167564, (l) => l.add(new h.CircleGeometry(0.06 * a, 8), [s - r * 0.06, 0.083 * a, o], [Math.PI / 2, 0, 0]));
  });
}), nl = () => qt("bones", (i) => {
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
}), ke = (i) => new h.Color(i, i, i).getHex(h.LinearSRGBColorSpace), qa = new h.Color(0.42, 0.55, 0.85).getHex(h.LinearSRGBColorSpace), rl = () => qt("cask", (i) => {
  const t = ze(17), e = 12, s = [[0.142, 0], [0.166, 0.11], [0.175, 0.22], [0.166, 0.33], [0.142, 0.44]];
  for (let o = 0; o < e; o++)
    i.paint(ke(0.74 + t(o) * 0.26), (a) => {
      a.add(new h.LatheGeometry(s.map(([n, r]) => new h.Vector2(n, r)), 1, o / e * Math.PI * 2, Math.PI * 2 / e), [0, 0, 0]);
    });
  i.paint(qa, (o) => {
    for (const [a, n, r] of [[0.035, 0.152, 0.157], [0.125, 0.171, 0.174], [0.315, 0.174, 0.171], [0.405, 0.157, 0.152]]) o.add(new h.CylinderGeometry(r, n, 0.034, e, 1, !0), [0, a, 0]);
  }), i.paint(ke(0.42), (o) => o.add(new h.CircleGeometry(0.14, e), [0, 0.422, 0], [-Math.PI / 2, 0, 0])), i.paint(ke(0.85), (o) => {
    for (let a = -1; a < 2; a++) o.add(It(0.072, 8e-3, a ? 0.21 : 0.265), [a * 0.077, 0.424, 0]);
    o.add(new h.CylinderGeometry(0.02, 0.024, 0.02, 6), [0, 0.22, 0.177], [Math.PI / 2, 0, 0]);
  });
}), ll = () => qt("storecrate", (i) => {
  const t = ze(29);
  i.paint(ke(0.14), (e) => e.add(It(0.88, 0.9, 0.88), [0, 0.48, 0]));
  for (let e = 0; e < 4; e++) {
    const s = e * Math.PI / 2, o = Math.sin(s), a = Math.cos(s), n = (r, l, c, d, u = 0) => {
      u && r.rotateZ(u), i.add(r, [a * l + o * d, c, -o * l + a * d], [0, s, 0]);
    };
    for (let r = 0; r < 4; r++) i.paint(ke(0.72 + t(e * 4 + r) * 0.28), () => n(It(0.84, 0.17, 0.05), 0, 0.2 + r * 0.2, 0.445));
    i.paint(ke(0.56), () => {
      for (const r of [0.075, 0.925]) n(It(0.84, 0.13, 0.05), 0, r, 0.468);
      n(It(0.98, 0.1, 0.035), 0, 0.5, 0.472, (e % 2 ? 1 : -1) * 0.72), n(It(0.13, 1, 0.13), 0.432, 0.5, 0.432);
    }), i.paint(qa, () => {
      for (const r of [0.09, 0.91]) n(It(0.17, 0.1, 0.17), 0.425, r, 0.425);
    });
  }
  for (let e = 0; e < 5; e++) i.paint(ke(0.74 + t(e + 40) * 0.26), (s) => s.add(It(0.178, 0.05, 0.98), [(e - 2) * 0.19, 1 + t(e + 50) * 0.012, 0]));
  i.paint(ke(0.56), (e) => {
    for (const s of [-0.3, 0.3]) e.add(It(0.96, 0.035, 0.11), [0, 1.035, s]);
  });
}), Qa = 0.95, hl = (i) => qt(`chasm${i}`, (t) => {
  const e = ze(i * 31 + 8), s = [5130821, 3486255, 2039325, 855568], o = Qa / s.length;
  s.forEach((n, r) => t.paint(n, (l) => l.add(It(1, o, 0.04), [0, -0.012 - o * (r + 0.5), -0.5])));
  let a = -0.5;
  for (let n = 0; n < 4; n++) {
    const r = n === 3 ? 0.5 - a : 0.2 + e(n) * 0.09, l = 0.06 + e(n + 5) * 0.09, c = 0.1 + e(n + 9) * 0.05;
    t.paint(n % 2 ? 8354417 : 7170401, (d) => d.add(bt(r - 0.012, c, l + 0.04, 0.016, 1, n), [a + r / 2, -0.012 - c / 2, -0.52 + (l + 0.04) / 2], [e(n + 13) * 0.09, (e(n + 17) - 0.5) * 0.12, 0])), a += r;
  }
  for (let n = 0; n < 5; n++) {
    const r = -0.24 - n * 0.12;
    t.paint(s[Math.min(3, 1 + (n >> 1))], (l) => l.add(bt(0.2 + e(n + 20) * 0.16, 0.09, 0.07 + e(n + 25) * 0.05, 0.014), [(e(n + 30) - 0.5) * 0.66, r, -0.465]));
  }
}), Bo = 3;
function cl(i, t) {
  const e = [];
  for (const { x: s, y: o } of i) for (const [a, n] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) t(s + a, o + n) === !1 && e.push({ x: s, y: o, dx: a, dy: n });
  return e;
}
function dl(i) {
  const t = new h.Group(), e = Array.from({ length: Bo }, () => []);
  for (const o of i) e[(o.x * 7 + o.y * 13 + o.dx * 3 + o.dy * 5 + 80) % Bo].push(o);
  const s = new h.Matrix4();
  return e.forEach((o, a) => {
    if (!o.length) return;
    const n = new h.InstancedMesh(hl(a), el(), o.length);
    o.forEach((r, l) => n.setMatrixAt(l, s.makeRotationY(Math.atan2(-r.dx, -r.dy)).setPosition(r.x, 0, r.y))), n.instanceMatrix.needsUpdate = !0, n.computeBoundingSphere(), t.add(n);
  }), t;
}
const ul = (i) => qt(`crack${i}`, (t) => {
  const e = ze(i * 11 + 2), s = (a, n, r) => {
    const l = [];
    for (let d = 0; d < a.length - 1; d++) {
      const [u, p] = a[d], [g, M] = a[d + 1], S = Math.hypot(g - u, M - p), k = -(M - p) / S, y = (g - u) / S, f = n + (r - n) * d / (a.length - 1), v = n + (r - n) * (d + 1) / (a.length - 1);
      l.push(u - k * f, p - y * f, 0, g - k * v, M - y * v, 0, g + k * v, M + y * v, 0), l.push(u - k * f, p - y * f, 0, g + k * v, M + y * v, 0, u + k * f, p + y * f, 0);
    }
    const c = new h.BufferGeometry();
    c.setAttribute("position", new h.Float32BufferAttribute(l, 3)), c.computeVertexNormals(), t.add(c, [0, 0, 0]);
  }, o = [];
  for (let a = 0; a <= 7; a++) o.push([(a % 2 ? 1 : -1) * (0.02 + e(a) * 0.045) + (a - 3.5) * 0.018, -0.38 + a * 0.108]);
  s(o, 0.017, 6e-3), s([o[2], [o[2][0] - 0.1, o[2][1] + 0.07], [o[2][0] - 0.13, o[2][1] + 0.17]], 0.01, 3e-3), s([o[4], [o[4][0] + 0.09, o[4][1] + 0.05], [o[4][0] + 0.15, o[4][1] + 0.03]], 9e-3, 3e-3);
}), pl = () => qt("spikes", (i) => {
  const t = ze(6);
  for (let e = 0; e < 8; e++) {
    const s = e / 8 * Math.PI * 2, o = 0.26 + t(e) * 0.12, a = Math.cos(s) * 0.46, n = Math.sin(s) * 0.46;
    i.paint(4866118, (r) => r.add(new h.ConeGeometry(0.036, o, 4), [a, o / 2, n], [Math.sin(s) * 0.22, s, -Math.cos(s) * 0.22])), i.paint(3024939, (r) => r.add(bt(0.1, 0.05, 0.1, 0.014), [a, 0.022, n], [0, s, 0]));
  }
}), Eo = {
  poison_dart: [8843180, 1483594],
  fire: [16347926, 15357964],
  alarm: [16096779, 14251782],
  chilling: [3718648, 165063],
  toxic_vent: [4906624, 1483594],
  gripping: [15680580, 12131356]
};
function fl(i, t) {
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
    for (let o = 0; o < 3; o++) i.add(It(0.03, 0.016, 0.4), [0, 0.05, 0], [0, o * Math.PI / 3, 0]);
    for (let o = 0; o < 6; o++) i.add(new h.OctahedronGeometry(0.03, 0).scale(1, 1.9, 1), [Math.sin(o * Math.PI / 3) * 0.19, 0.07, Math.cos(o * Math.PI / 3) * 0.19]);
  } else if (t === "toxic_vent")
    for (let o = -2; o <= 2; o++) i.add(It(0.04, 8e-3, 0.36 - Math.abs(o) * 0.06), [o * 0.085, 0.04, 0]);
  else t === "alarm" ? (s(0.25, 0.014), i.add(new h.IcosahedronGeometry(0.036, 0), [0, 0.19, 0])) : i.add(new h.CylinderGeometry(0.055, 0.06, 0.02, 8), [0, 0.056, 0]);
}
function ml(i, t) {
  i.paint(4869458, (s) => {
    for (const o of [-1, 1])
      s.add(bt(0.68, 0.046, 0.085, 0.01), [0, 0.018, o * 0.2975]), s.add(bt(0.085, 0.046, 0.51, 0.01), [o * 0.2975, 0.018, 0]);
  });
  const e = t === "fire" ? 2761248 : t === "chilling" ? 3885653 : t === "toxic_vent" ? 1318938 : 3948614;
  i.paint(e, (s) => s.add(It(0.52, 0.03, 0.52), [0, 0.016, 0])), i.paint(7041664, (s) => {
    if (t === "poison_dart")
      for (const [o, a] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]])
        s.add(new h.CylinderGeometry(0.012, 0.02, 0.12, 5), [o, 0.085, a]), s.add(new h.CylinderGeometry(0.05, 0.056, 0.016, 8), [o, 0.036, a]);
    else if (t === "toxic_vent") {
      for (const o of [-1, 1]) s.add(It(0.48, 0.026, 0.035), [0, 0.046, o * 0.12]);
      for (let o = -2; o <= 3; o++) s.add(bt(0.036, 0.034, 0.48, 6e-3), [o * 0.085 - 0.0425, 0.046, 0]);
    } else if (t === "gripping") {
      s.add(It(0.5, 0.022, 0.05), [0, 0.04, 0]);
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
    for (const o of [-1, 1]) s.add(It(0.44, 0.012, 0.022), [0, 0.038, 0], [0, o * 0.785, 0]);
  }), i.paint(10122304, (s) => {
    for (const o of [-1, 1]) for (const a of [-1, 1]) s.add(bt(0.05, 0.03, 0.05, 0.01), [o * 0.2975, 0.045, a * 0.2975]);
  });
}
function Oo(i) {
  const t = i && i in Eo ? i : "poison_dart", [e, s] = Eo[t], o = new h.Group();
  return o.add(
    new h.Mesh(qt(`trap_${t}`, (a) => ml(a, t)), ys()),
    new h.Mesh(qt(`trapglow_${t}`, (a) => fl(a, t)), ut(`trap_glow_${t}`, () => new h.MeshStandardMaterial({ color: e, emissive: s, emissiveIntensity: 0.72, roughness: 0.35 })))
  ), o;
}
function gl(i, t, e) {
  const s = new h.InstancedMesh(t, e, i.length), o = new h.Matrix4();
  return i.forEach(({ x: a, y: n }, r) => {
    s.setMatrixAt(r, o.makeTranslation(a, -Qa, n));
  }), s.instanceMatrix.needsUpdate = !0, s.computeBoundingSphere(), s;
}
const oi = 0.45, Ss = 1.5, Hi = 1.7, Gi = 0.5;
function wl(i) {
  const t = Math.max(1, i), e = t >= 3;
  return { remaining: t, peak: Math.max(3, t), level: e ? 0 : Za(t, 3), age: e ? 0 : oi, outAge: -1 };
}
function Za(i, t) {
  if (i <= 0) return 0;
  const e = Math.max(3, t), s = Math.min(1, Math.max(0, (i - 1) / Math.max(1, e - 1)));
  return Gi + (1 - Gi) * s;
}
function yl(i, t) {
  t > 0 && i.outAge >= 0 && (i.outAge = -1, i.age = Math.min(i.age, oi * 0.5)), i.remaining = Math.max(0, t), t > i.peak && (i.peak = t);
}
function Ml(i) {
  i.outAge < 0 && (i.outAge = 0, i.remaining = 0);
}
function xl(i) {
  return i.outAge >= 0 ? i.outAge < Ss ? "embers" : i.outAge < Ss + Hi ? "smoke" : "out" : i.age < oi ? "ignition" : i.remaining / Math.max(3, i.peak) >= 0.6 ? "burning" : "diminishing";
}
const Ds = (i) => {
  const t = Math.min(1, Math.max(0, i));
  return t * t * (3 - 2 * t);
};
function bl(i, t) {
  i.age += t, i.outAge >= 0 && (i.outAge += t);
  const e = i.outAge >= 0 ? 0 : Za(i.remaining, i.peak), s = 1 - Math.exp(-t * (e > i.level ? 9 : 4.5));
  i.level += (e - i.level) * s;
  const o = xl(i), a = i.level;
  switch (o) {
    case "ignition": {
      const n = i.age / oi, r = Math.sin(Math.PI * Math.min(1, n)) * 0.35, l = Ds(n * 1.6);
      return { stage: o, flame: Math.max(a, l) * (1 + r), glowScale: 0.6 + 0.7 * l + r, glowOpacity: Math.min(1, 0.4 + l * 0.8), ember: l, scorch: l, sparkRate: 14 * (1 - n) + 2, smokeRate: 0.5 };
    }
    case "burning":
    case "diminishing":
      return { stage: o, flame: a, glowScale: 0.55 + 0.55 * a, glowOpacity: 0.35 + 0.65 * a, ember: 0.7 + 0.3 * a, scorch: 1, sparkRate: 2.5 * a * a, smokeRate: 1.2 + 1.2 * (1 - a) };
    case "embers": {
      const n = i.outAge / Ss, r = Math.max(0, 1 - n * 4) * Math.min(a + 0.15, Gi) * 0.6;
      return { stage: o, flame: r, glowScale: 0.55 - 0.15 * n, glowOpacity: 0.32 * (1 - Ds(n)), ember: 0.75 * (1 - Ds(n)) + 0.08, scorch: 1, sparkRate: 0.9 * (1 - n), smokeRate: 2.2 };
    }
    case "smoke": {
      const n = (i.outAge - Ss) / Hi;
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0.08 * (1 - n), scorch: 1 - 0.45 * Ds(n), sparkRate: 0, smokeRate: 1.4 * (1 - n) };
    }
    default:
      return { stage: o, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0, scorch: 0.55, sparkRate: 0, smokeRate: 0 };
  }
}
const Sl = Ss + Hi, cs = ["low", "medium", "high"], vl = {
  windowSec: 3,
  downFps: 40,
  upFps: 56,
  downWindows: 2,
  upWindows: 6,
  cooldownSec: 15,
  retryAfterSec: 180,
  slowFrameSec: 0.036,
  slowShareDown: 0.25
};
class Ms {
  constructor(t, e = vl) {
    x(this, "level");
    x(this, "ceiling");
    x(this, "frames", 0);
    x(this, "time", 0);
    x(this, "slowFrames", 0);
    x(this, "slow", 0);
    x(this, "fast", 0);
    x(this, "lastChangeAt", -1 / 0);
    /** Seconds at which each level was last dropped from. */
    x(this, "droppedAt", cs.map(() => -1 / 0));
    x(this, "lastFps", 0);
    x(this, "windows", 0);
    this.cfg = e, this.level = Ms.indexOf(t), this.ceiling = cs.length - 1;
  }
  static indexOf(t) {
    return t === "ultra" ? cs.length - 1 : Math.max(0, cs.indexOf(t));
  }
  get quality() {
    return cs[this.level];
  }
  /** Never climb above this (after a GPU context loss, for example). Lowers the current level if needed. */
  capAt(t) {
    this.ceiling = Ms.indexOf(t), this.level > this.ceiling && (this.level = this.ceiling);
  }
  /** Follow an outside change (benchmark, recovery) without counting it as the governor's own. */
  sync(t, e) {
    this.level = Math.min(this.ceiling, Ms.indexOf(t)), this.lastChangeAt = e, this.resetWindow(), this.slow = this.fast = 0;
  }
  /** Feed one frame interval. Returns a change to apply, or null. */
  sample(t, e, s) {
    if (!s || !(t > 1e-3) || t > 0.25 || (this.frames++, this.time += t, t > (this.cfg.slowFrameSec ?? 0.036) && this.slowFrames++, this.time < this.cfg.windowSec)) return null;
    const o = this.frames / this.time, a = this.slowFrames / Math.max(1, this.frames);
    if (this.lastFps = Math.round(o), this.windows++, this.resetWindow(), o < this.cfg.downFps || a >= (this.cfg.slowShareDown ?? 0.25) ? (this.slow++, this.fast = 0) : o >= this.cfg.upFps && a < 0.08 ? (this.fast++, this.slow = 0) : this.slow = this.fast = 0, e - this.lastChangeAt < this.cfg.cooldownSec) return null;
    const n = this.quality;
    if (this.slow >= this.cfg.downWindows && this.level > 0)
      return this.droppedAt[this.level] = e, this.level--, this.changed(n, o, "down", e);
    const r = this.level + 1;
    return this.fast >= this.cfg.upWindows && r <= this.ceiling && e - this.droppedAt[r] >= this.cfg.retryAfterSec ? (this.level = r, this.changed(n, o, "up", e)) : null;
  }
  changed(t, e, s, o) {
    return this.lastChangeAt = o, this.slow = this.fast = 0, { quality: this.quality, from: t, fps: Math.round(e), direction: s };
  }
  resetWindow() {
    this.frames = 0, this.time = 0, this.slowFrames = 0;
  }
}
const Ks = {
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
class Qe {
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
const Pl = new yr(-1, 1, 1, -1, 0, 1);
class kl extends Mr {
  constructor() {
    super(), this.setAttribute("position", new ko([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), this.setAttribute("uv", new ko([0, 2, 0, 0, 2, 0], 2));
  }
}
const Il = new kl();
class ji {
  /**
   * Constructs a new full screen quad.
   *
   * @param {?Material} material - The material to render te full screen quad with.
   */
  constructor(t) {
    this._mesh = new wr(Il, t);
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
    t.render(this._mesh, Pl);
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
class Cl extends Qe {
  /**
   * Constructs a new shader pass.
   *
   * @param {Object|ShaderMaterial} [shader] - A shader object holding vertex and fragment shader as well as
   * defines and uniforms. It's also valid to pass a custom shader material.
   * @param {string} [textureID='tDiffuse'] - The name of the texture uniform that should sample
   * the read buffer.
   */
  constructor(t, e = "tDiffuse") {
    super(), this.textureID = e, this.uniforms = null, this.material = null, t instanceof Xe ? (this.uniforms = t.uniforms, this.material = t) : t && (this.uniforms = ei.clone(t.uniforms), this.material = new Xe({
      name: t.name !== void 0 ? t.name : "unspecified",
      defines: Object.assign({}, t.defines),
      uniforms: this.uniforms,
      vertexShader: t.vertexShader,
      fragmentShader: t.fragmentShader
    })), this._fsQuad = new ji(this.material);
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
class Wo extends Qe {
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
class Tl extends Qe {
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
class _l {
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
      const s = t.getSize(new pe());
      this._width = s.width, this._height = s.height, e = new js(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: Xs }), e.texture.name = "EffectComposer.rt1";
    } else
      this._width = e.width, this._height = e.height;
    this.renderTarget1 = e, this.renderTarget2 = e.clone(), this.renderTarget2.texture.name = "EffectComposer.rt2", this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2, this.renderToScreen = !0, this.passes = [], this.copyPass = new Cl(Ks), this.copyPass.material.blending = xr, this.clock = new br();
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
        Wo !== void 0 && (n instanceof Wo ? s = !0 : n instanceof Tl && (s = !1));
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
      const e = this.renderer.getSize(new pe());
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
class zl extends Qe {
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
    super(), this.scene = t, this.camera = e, this.overrideMaterial = s, this.clearColor = o, this.clearAlpha = a, this.clear = !0, this.clearDepth = !1, this.needsSwap = !1, this._oldClearColor = new si();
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
const Dl = {
  uniforms: {
    tDiffuse: { value: null },
    luminosityThreshold: { value: 1 },
    smoothWidth: { value: 1 },
    defaultColor: { value: new si(0) },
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
class _e extends Qe {
  /**
   * Constructs a new Unreal Bloom pass.
   *
   * @param {Vector2} [resolution] - The effect's resolution.
   * @param {number} [strength=1] - The Bloom strength.
   * @param {number} radius - The Bloom radius.
   * @param {number} threshold - The luminance threshold limits which bright areas contribute to the Bloom effect.
   */
  constructor(t, e = 1, s, o) {
    super(), this.strength = e, this.radius = s, this.threshold = o, this.resolution = t !== void 0 ? new pe(t.x, t.y) : new pe(256, 256), this.clearColor = new si(0, 0, 0), this.needsSwap = !1, this.renderTargetsHorizontal = [], this.renderTargetsVertical = [], this.nMips = 5;
    let a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    this.renderTargetBright = new js(a, n, { type: Xs }), this.renderTargetBright.texture.name = "UnrealBloomPass.bright", this.renderTargetBright.texture.generateMipmaps = !1;
    for (let d = 0; d < this.nMips; d++) {
      const u = new js(a, n, { type: Xs });
      u.texture.name = "UnrealBloomPass.h" + d, u.texture.generateMipmaps = !1, this.renderTargetsHorizontal.push(u);
      const p = new js(a, n, { type: Xs });
      p.texture.name = "UnrealBloomPass.v" + d, p.texture.generateMipmaps = !1, this.renderTargetsVertical.push(p), a = Math.round(a / 2), n = Math.round(n / 2);
    }
    const r = Dl;
    this.highPassUniforms = ei.clone(r.uniforms), this.highPassUniforms.luminosityThreshold.value = o, this.highPassUniforms.smoothWidth.value = 0.01, this.materialHighPassFilter = new Xe({
      uniforms: this.highPassUniforms,
      vertexShader: r.vertexShader,
      fragmentShader: r.fragmentShader
    }), this.separableBlurMaterials = [];
    const l = [3, 5, 7, 9, 11];
    a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    for (let d = 0; d < this.nMips; d++)
      this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[d])), this.separableBlurMaterials[d].uniforms.invSize.value = new pe(1 / a, 1 / n), a = Math.round(a / 2), n = Math.round(n / 2);
    this.compositeMaterial = this._getCompositeMaterial(this.nMips), this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture, this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture, this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture, this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture, this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture, this.compositeMaterial.uniforms.bloomStrength.value = e, this.compositeMaterial.uniforms.bloomRadius.value = 0.1;
    const c = [1, 0.8, 0.6, 0.4, 0.2];
    this.compositeMaterial.uniforms.bloomFactors.value = c, this.bloomTintColors = [new os(1, 1, 1), new os(1, 1, 1), new os(1, 1, 1), new os(1, 1, 1), new os(1, 1, 1)], this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, this.copyUniforms = ei.clone(Ks.uniforms), this.blendMaterial = new Xe({
      uniforms: this.copyUniforms,
      vertexShader: Ks.vertexShader,
      fragmentShader: Ks.fragmentShader,
      blending: Sr,
      depthTest: !1,
      depthWrite: !1,
      transparent: !0
    }), this._oldClearColor = new si(), this._oldClearAlpha = 1, this._basic = new vr(), this._fsQuad = new ji(null);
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
      this.renderTargetsHorizontal[a].setSize(s, o), this.renderTargetsVertical[a].setSize(s, o), this.separableBlurMaterials[a].uniforms.invSize.value = new pe(1 / s, 1 / o), s = Math.round(s / 2), o = Math.round(o / 2);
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
      this._fsQuad.material = this.separableBlurMaterials[l], this.separableBlurMaterials[l].uniforms.colorTexture.value = r.texture, this.separableBlurMaterials[l].uniforms.direction.value = _e.BlurDirectionX, t.setRenderTarget(this.renderTargetsHorizontal[l]), t.clear(), this._fsQuad.render(t), this.separableBlurMaterials[l].uniforms.colorTexture.value = this.renderTargetsHorizontal[l].texture, this.separableBlurMaterials[l].uniforms.direction.value = _e.BlurDirectionY, t.setRenderTarget(this.renderTargetsVertical[l]), t.clear(), this._fsQuad.render(t), r = this.renderTargetsVertical[l];
    this._fsQuad.material = this.compositeMaterial, this.compositeMaterial.uniforms.bloomStrength.value = this.strength, this.compositeMaterial.uniforms.bloomRadius.value = this.radius, this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, t.setRenderTarget(this.renderTargetsHorizontal[0]), t.clear(), this._fsQuad.render(t), this._fsQuad.material = this.blendMaterial, this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture, a && t.state.buffers.stencil.setTest(!0), this.renderToScreen ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(s), this._fsQuad.render(t)), t.setClearColor(this._oldClearColor, this._oldClearAlpha), t.autoClear = n;
  }
  // internals
  _getSeparableBlurMaterial(t) {
    const e = [];
    for (let s = 0; s < t; s++)
      e.push(0.39894 * Math.exp(-0.5 * s * s / (t * t)) / t);
    return new Xe({
      defines: {
        KERNEL_RADIUS: t
      },
      uniforms: {
        colorTexture: { value: null },
        invSize: { value: new pe(0.5, 0.5) },
        // inverse texture size
        direction: { value: new pe(0.5, 0.5) },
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
    return new Xe({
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
_e.BlurDirectionX = new pe(1, 0);
_e.BlurDirectionY = new pe(0, 1);
const As = {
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
class Al extends Qe {
  /**
   * Constructs a new output pass.
   */
  constructor() {
    super(), this.uniforms = ei.clone(As.uniforms), this.material = new Pr({
      name: As.name,
      uniforms: this.uniforms,
      vertexShader: As.vertexShader,
      fragmentShader: As.fragmentShader
    }), this._fsQuad = new ji(this.material), this._outputColorSpace = null, this._toneMapping = null;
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
    this.uniforms.tDiffuse.value = s.texture, this.uniforms.toneMappingExposure.value = t.toneMappingExposure, (this._outputColorSpace !== t.outputColorSpace || this._toneMapping !== t.toneMapping) && (this._outputColorSpace = t.outputColorSpace, this._toneMapping = t.toneMapping, this.material.defines = {}, kr.getTransfer(this._outputColorSpace) === Ir && (this.material.defines.SRGB_TRANSFER = ""), this._toneMapping === Cr ? this.material.defines.LINEAR_TONE_MAPPING = "" : this._toneMapping === Tr ? this.material.defines.REINHARD_TONE_MAPPING = "" : this._toneMapping === _r ? this.material.defines.CINEON_TONE_MAPPING = "" : this._toneMapping === zr ? this.material.defines.ACES_FILMIC_TONE_MAPPING = "" : this._toneMapping === Dr ? this.material.defines.AGX_TONE_MAPPING = "" : this._toneMapping === Ar ? this.material.defines.NEUTRAL_TONE_MAPPING = "" : this._toneMapping === Gr && (this.material.defines.CUSTOM_TONE_MAPPING = ""), this.material.needsUpdate = !0), this.renderToScreen === !0 ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(e), this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), this._fsQuad.render(t));
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   */
  dispose() {
    this.material.dispose(), this._fsQuad.dispose();
  }
}
function ii(i) {
  return i !== E.HighGrass && je(i);
}
function Ja(i) {
  return i === E.Wall || i === E.DoorSecret || i === E.DoorClosed || i === E.DoorLocked || i === E.BossExitLocked || i === E.SealedDoor;
}
function Ri(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  for (let e = 0; e < t.length; e++) {
    const s = i.tiles[e];
    s?.explored ? s.visible && (t[e] = Ja(s.type) ? 3 : ii(s.type) ? 2 : 1) : t[e] = 0;
  }
}
function Xi(i) {
  return !i.visible || ii(i.type);
}
function Vo(i, t, e) {
  return e ? 0 : Math.sin(i * 9 + t) * 0.5 + Math.cos(i * 15.3 + t * 1.3) * 0.24 - Math.max(0, Math.sin(i * 0.9 + t * 0.7) - 0.92) * 9;
}
const Gl = 12, Rl = 6.5;
function Fl(i, t, e) {
  if (e && e.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const s = [];
  for (let a = 0; a < i.tiles.length; a++) (e ? e[a] !== 1 : Xi(i.tiles[a])) && s.push(a);
  const o = t.map(({ x: a, y: n }) => {
    const r = a >= 0 && n >= 0 && a < i.width && n < i.height;
    return `${a},${n},${r && i.tiles[n * i.width + a]?.visible ? 1 : 0}`;
  });
  return `${i.width}x${i.height}|${s.join(",")}|${o.join(";")}`;
}
function Ll(i, t, e = 5.5, s) {
  if (s && s.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const o = new Float32Array(i.tiles.length), a = t.map(({ x: n, y: r }) => {
    if (n < 0 || r < 0 || n >= i.width || r >= i.height || !i.tiles[r * i.width + n]?.visible)
      return /* @__PURE__ */ new Set();
    const l = Ui(i, n, r, Math.ceil(e), (c, d, u) => s ? s[u * i.width + d] !== 1 : Xi(c));
    for (const c of l) {
      const d = Math.hypot(c % i.width - n, Math.floor(c / i.width) - r), u = Math.pow(Math.max(0, 1 - d / (e + 0.45)), 1.65);
      u > o[c] && (o[c] = u);
    }
    return l;
  });
  return { strength: o, visibleTiles: a };
}
function Bl(i) {
  return [
    ...(i.sconces ?? []).filter((t) => t.lit).map((t) => ({ x: t.fx, y: t.fy })),
    ...(i.flares ?? []).filter((t) => t.turns > 0).map((t) => ({ x: t.x, y: t.y })),
    ...(i.campfires ?? []).map((t) => ({ x: t.x, y: t.y })),
    ...(i.stations ?? []).filter((t) => t.kind === "brazier" && !t.used).map((t) => ({ x: t.x, y: t.y }))
  ];
}
function El(i, t, e) {
  let s = !1;
  for (const o of i)
    o.torch < 0 || t[o.torch]?.flame.visible || (e.delete(o.torch), o.torch = -1, o.level = 0, o.light.intensity = 0, s = !0);
  return s;
}
const No = { bright: 1, low: 0.62, doused: 0.22, out: 0.05 }, $o = 2.2;
function Ol(i, t) {
  const e = t.guttering ? No.out : No[t.stance], s = Math.max(0, Math.min(0.1, t.dt));
  i.heroId !== t.heroId && (i.heroId = t.heroId, i.glow = e, i.outTimer = 0, i.wasOut = t.guttering, i.emberAcc = i.smokeAcc = 0), t.guttering && !i.wasOut && (i.outTimer = $o), t.guttering || (i.outTimer = 0), i.wasOut = t.guttering;
  const o = i.outTimer > 0, a = i.glow < e ? 3.2 : o ? 1.05 : 2.4;
  i.glow += (e - i.glow) * Math.min(1, s * a), i.outTimer = Math.max(0, i.outTimer - s);
  const n = t.time, r = !t.guttering && t.fuel > 0 && t.fuel <= t.dimAt ? 1 - t.fuel / t.dimAt : 0, l = o ? 1 - i.outTimer / $o : 0;
  let c = 0, d = 1;
  if (!t.reducedMotion) {
    const M = 0.7 + 0.3 * Math.sin(n * 0.83 + 1.1) * Math.sin(n * 0.31) + 0.25 * Math.sin(n * 2.17 + Math.sin(n * 0.57) * 2.4);
    c = (Math.sin(n * 6.4) * 0.26 + Math.cos(n * 11.7) * 0.13 + Math.sin(n * 19.1 + 0.6) * 0.06 * (1 + r)) * M * (1 + r * 1.6 + l * 2);
    const S = Math.max(0, Math.sin(n * 17.3) * Math.sin(n * 5.9 + 1.7)), k = o ? 0.35 + 0.55 * l : r * 0.45;
    d = Math.max(0.12, 1 - k * Math.pow(S, o ? 0.6 : 1.4));
  }
  const u = Math.max(0, Math.min(1, (0.4 - i.glow) / 0.35));
  let p = 0, g = 0;
  if (!t.reducedMotion) {
    const M = o ? 16 * (1 - l) + 2 : r > 0 ? 0.4 + 2.2 * r : 0, S = o ? 3 + 8 * l : t.guttering ? 0.7 : 0;
    i.emberAcc += M * s, i.smokeAcc += S * s, p = Math.floor(i.emberAcc), g = Math.floor(i.smokeAcc), i.emberAcc -= p, i.smokeAcc -= g;
  }
  return { glow: i.glow, flicker: c, sputter: d, dark: u, embers: p, smoke: g, visionFade: o ? 0.7 : 1.6 };
}
function Jt(i, t, e = {}) {
  const s = document.createElement("canvas");
  s.width = i, s.height = i;
  const o = s.getContext("2d");
  o.imageSmoothingEnabled = !1, t(o, i);
  const a = new h.CanvasTexture(s);
  return a.magFilter = h.NearestFilter, a.minFilter = h.NearestMipmapLinearFilter, e.srgb !== !1 && (a.colorSpace = h.SRGBColorSpace), e.repeat && (a.wrapS = h.RepeatWrapping, a.wrapT = h.RepeatWrapping), a.needsUpdate = !0, a;
}
function Wl(i) {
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
  return Jt(32, (n) => {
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
function Uo(i, t = 2.6) {
  const e = i.image, s = e.width, a = e.getContext("2d").getImageData(0, 0, s, s).data, n = (S, k) => {
    const y = (S % s + s) % s, v = ((k % s + s) % s * s + y) * 4;
    return (a[v] * 0.299 + a[v + 1] * 0.587 + a[v + 2] * 0.114) / 255;
  }, r = document.createElement("canvas");
  r.width = s, r.height = s;
  const l = r.getContext("2d"), c = l.createImageData(s, s), d = document.createElement("canvas");
  d.width = s, d.height = s;
  const u = d.getContext("2d"), p = u.createImageData(s, s);
  for (let S = 0; S < s; S++)
    for (let k = 0; k < s; k++) {
      const y = n(k - 1, S), f = n(k + 1, S), v = n(k, S - 1), G = n(k, S + 1), O = (y - f) * t, w = (v - G) * t, C = 1, I = Math.hypot(O, w, C) || 1, D = (S * s + k) * 4;
      c.data[D] = Math.round((O / I * 0.5 + 0.5) * 255), c.data[D + 1] = Math.round((w / I * 0.5 + 0.5) * 255), c.data[D + 2] = Math.round((C / I * 0.5 + 0.5) * 255), c.data[D + 3] = 255;
      const R = n(k, S), j = Math.max(154, Math.min(248, Math.round(248 - R * 92)));
      p.data[D] = j, p.data[D + 1] = j, p.data[D + 2] = j, p.data[D + 3] = 255;
    }
  l.putImageData(c, 0, 0), u.putImageData(p, 0, 0);
  const g = new h.CanvasTexture(r);
  g.magFilter = h.LinearFilter, g.minFilter = h.LinearMipmapLinearFilter, g.needsUpdate = !0;
  const M = new h.CanvasTexture(d);
  return M.magFilter = h.LinearFilter, M.minFilter = h.LinearMipmapLinearFilter, M.needsUpdate = !0, { normal: g, roughness: M };
}
let Vl = null;
function Nl() {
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
function $l() {
  const i = new h.CanvasTexture(Vl ?? (Vl = Nl()));
  return i.wrapS = i.wrapT = h.RepeatWrapping, i.magFilter = h.LinearFilter, i.minFilter = h.LinearMipmapLinearFilter, i.colorSpace = h.NoColorSpace, i.needsUpdate = !0, i;
}
function Ho(i = "sewers") {
  const t = Us[i], e = Jt(64, (f) => {
    f.fillStyle = t.wallBase, f.fillRect(0, 0, 64, 64);
    let v = i.charCodeAt(0) * 1291 + 47 >>> 0;
    const G = () => (v = v * 1664525 + 1013904223 >>> 0, v / 4294967296), O = [0, 16, 32, 48];
    for (let C = 0; C < O.length; C++) {
      const I = O[C], D = C % 2 === 0 ? 0 : 16;
      for (let R = D - 32; R < 64; R += 32) {
        const j = Math.max(0, R), W = Math.min(64, R + 32) - j;
        if (W <= 0) continue;
        const $ = (G() - 0.45) * 0.16;
        f.fillStyle = $ >= 0 ? `rgba(235,240,248,${$.toFixed(3)})` : `rgba(8,12,18,${(-$).toFixed(3)})`, f.fillRect(j + 1, I + 1, Math.max(0, W - 2), 14), f.fillStyle = "rgba(255,252,244,0.05)", f.fillRect(j + 3, I + 3, Math.max(0, W - 6), 8);
      }
      f.fillStyle = "rgba(240,246,255,0.14)", f.fillRect(0, I + 2, 64, 1), f.fillStyle = "rgba(240,246,255,0.06)", f.fillRect(0, I + 3, 64, 1), f.fillStyle = "rgba(6,9,14,0.46)", f.fillRect(0, I + 14, 64, 2);
      for (let R = D; R < 64; R += 32)
        f.fillStyle = "rgba(6,9,14,0.48)", f.fillRect(R, I, 2, 16), f.fillStyle = "rgba(240,246,255,0.10)", f.fillRect(R + 2, I + 2, 1, 11);
    }
    for (let C = 0; C < 85; C++) {
      const I = Math.floor(G() * 62) + 1, D = Math.floor(G() * 62) + 1, R = G() < 0.72 ? 1 : 2;
      f.fillStyle = G() < 0.5 ? "rgba(6,9,14,0.20)" : "rgba(230,238,248,0.09)", f.fillRect(I, D, R, R);
    }
    if (f.fillStyle = "rgba(6,9,14,0.34)", f.fillRect(12, 8, 4, 2), f.fillRect(42, 22, 5, 2), f.fillRect(22, 38, 4, 3), f.fillRect(50, 52, 4, 2), i === "sewers")
      f.fillStyle = "rgba(42, 84, 58, 0.50)", f.fillRect(4, 36, 10, 8), f.fillRect(8, 44, 4, 10), f.fillRect(42, 48, 12, 8), f.fillStyle = "rgba(84, 142, 92, 0.42)", f.fillRect(6, 38, 6, 4), f.fillRect(44, 50, 6, 4);
    else if (i === "prison") {
      f.fillStyle = "#1b2028", f.fillRect(20, 20, 24, 10), f.fillStyle = "#8b99ad";
      for (let C = 24; C <= 40; C += 6) f.fillRect(C, 20, 2, 10);
    } else if (i === "caves")
      f.fillStyle = "rgba(94, 178, 212, 0.42)", f.fillRect(10, 20, 4, 6), f.fillRect(46, 6, 4, 6), f.fillStyle = "rgba(204, 242, 255, 0.42)", f.fillRect(11, 22, 2, 2);
    else if (i === "metropolis")
      f.fillStyle = t.wallAccent, f.fillRect(0, 0, 64, 5), f.fillRect(0, 55, 64, 5), f.fillStyle = "#fde68a", f.fillRect(0, 2, 64, 2), f.fillRect(0, 57, 64, 2);
    else if (i === "halls") {
      f.fillStyle = "rgba(18, 14, 13, 0.55)", f.fillRect(24, 20, 16, 4), f.fillRect(30, 16, 4, 16), f.fillRect(24, 28, 16, 4), f.fillStyle = "rgba(170, 160, 150, 0.16)", f.fillRect(24, 20, 16, 1), f.fillRect(24, 28, 16, 1);
      const C = f.createLinearGradient(0, 40, 0, 64);
      C.addColorStop(0, "rgba(120, 52, 24, 0)"), C.addColorStop(1, "rgba(120, 52, 24, 0.16)"), f.fillStyle = C, f.fillRect(0, 40, 64, 24);
    }
    f.fillStyle = "rgba(220,234,248,0.12)", f.fillRect(0, 0, 64, 2);
    const w = f.createLinearGradient(0, 50, 0, 64);
    w.addColorStop(0, "rgba(0,0,0,0)"), w.addColorStop(1, "rgba(4,7,12,0.38)"), f.fillStyle = w, f.fillRect(0, 50, 64, 14);
  }), s = Jt(
    32,
    (f) => {
      f.fillStyle = "#c8c8c8", f.fillRect(0, 0, 32, 32);
      const v = [0, 8, 16, 24];
      for (let G = 0; G < v.length; G++) {
        const O = v[G];
        f.fillStyle = "#282828", f.fillRect(0, O + 7, 32, 1);
        const w = G % 2 === 0 ? 0 : 8;
        for (let C = w; C < 32; C += 16)
          f.fillRect(C, O, 1, 8);
      }
    },
    { srgb: !1 }
  ), o = Jt(64, (f) => {
    f.fillStyle = t.wallBase, f.fillRect(0, 0, 64, 64), f.fillStyle = "rgba(255,255,255,0.09)", f.fillRect(2, 2, 60, 10), f.fillRect(2, 52, 60, 10), f.fillRect(2, 12, 10, 40), f.fillRect(52, 12, 10, 40), f.fillStyle = "rgba(0,0,0,0.38)";
    for (const G of [0, 62])
      f.fillRect(0, G, 64, 2), f.fillRect(G, 0, 2, 64);
    f.fillRect(12, 12, 40, 2), f.fillRect(12, 50, 40, 2), f.fillRect(12, 12, 2, 40), f.fillRect(50, 12, 2, 40);
    for (const G of [20, 42])
      f.fillRect(G, 0, 2, 12), f.fillRect(G + 4, 52, 2, 12), f.fillRect(0, G + 2, 12, 2), f.fillRect(52, G - 2, 12, 2);
    f.fillStyle = "rgba(0,0,0,0.16)", f.fillRect(14, 14, 36, 36);
    const v = [
      [16, 16, 15, 14],
      [33, 16, 15, 16],
      [16, 32, 17, 16],
      [35, 34, 13, 14]
    ];
    for (const [G, O, w, C] of v)
      f.fillStyle = "rgba(255,255,255,0.06)", f.fillRect(G, O, w, C), f.fillStyle = "rgba(0,0,0,0.22)", f.fillRect(G, O + C - 1, w, 1), f.fillRect(G + w - 1, O, 1, C);
    f.fillStyle = t.wallAccent, f.globalAlpha = 0.45, f.fillRect(4, 4, 7, 5), f.fillRect(51, 53, 8, 6), f.globalAlpha = 1;
  }, { repeat: !0 }), a = (f) => Jt(64, (v) => {
    v.fillStyle = t.floorBase, v.fillRect(0, 0, 64, 64);
    let G = i.charCodeAt(0) * 977 + 131 + f * 7919 >>> 0;
    const O = () => (G = G * 1664525 + 1013904223 >>> 0, G / 4294967296), w = [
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
    ], C = w[f % w.length];
    for (const I of C) {
      const D = (O() - 0.44) * 0.14;
      v.fillStyle = D >= 0 ? `rgba(242,248,255,${D.toFixed(3)})` : `rgba(8,12,18,${(-D).toFixed(3)})`, v.fillRect(I.x, I.y, I.w, I.h), I.w > 12 && I.h > 12 && (v.fillStyle = "rgba(255,250,242,0.045)", v.fillRect(I.x + 3, I.y + 3, I.w - 6, I.h - 6)), v.fillStyle = "rgba(235,244,255,0.11)", v.fillRect(I.x, I.y, I.w, 1), v.fillRect(I.x, I.y, 1, I.h), v.fillStyle = "rgba(6,10,16,0.28)", v.fillRect(I.x, I.y + I.h, I.w + 1, 1), v.fillRect(I.x + I.w, I.y, 1, I.h + 1);
    }
    for (let I = 0; I < 80; I++) {
      const D = Math.floor(O() * 62) + 1, R = Math.floor(O() * 62) + 1, j = O() < 0.72 ? 1 : 2;
      v.fillStyle = O() < 0.5 ? "rgba(6,10,16,0.16)" : "rgba(235,242,250,0.08)", v.fillRect(D, R, j, j);
    }
    if (f === 1 || f === 5) {
      v.fillStyle = "rgba(0,0,0,0.34)";
      let I = 12 + Math.floor(O() * 24), D = 8 + Math.floor(O() * 16);
      for (let R = 0; R < 20; R++)
        v.fillRect(I, D, 1, 1), I += O() < 0.65 ? 1 : 0, D += O() < 0.55 ? 1 : -1;
    }
    if (f === 2 || f === 6) {
      v.fillStyle = i === "sewers" ? "rgba(62,118,74,0.42)" : "rgba(72,96,68,0.28)";
      for (let I = 0; I < 4; I++) {
        const D = Math.floor(O() * 48) + 4, R = Math.floor(O() * 48) + 4;
        v.fillRect(D, R, 5 + Math.floor(O() * 6), 3 + Math.floor(O() * 4));
      }
    }
    if (f === 3 || f === 7) {
      v.fillStyle = "rgba(18,32,38,0.22)";
      const I = 10 + Math.floor(O() * 22), D = 10 + Math.floor(O() * 22);
      v.fillRect(I, D, 18, 14), v.fillStyle = "rgba(180,220,215,0.06)", v.fillRect(I + 3, D + 2, 8, 3);
    }
    if (f === 4 && (v.fillStyle = i === "halls" ? "rgba(150,142,134,0.2)" : "rgba(84,72,56,0.24)", v.fillRect(2, 42, 22, 20), v.fillRect(10, 36, 14, 10)), i === "halls") {
      for (const I of C) {
        v.fillStyle = "rgba(160,152,144,0.13)", v.fillRect(I.x, I.y + I.h, I.w + 1, 1), v.fillRect(I.x + I.w, I.y, 1, I.h + 1);
        const D = O();
        if (D < 0.22) {
          const R = v.createRadialGradient(I.x + I.w * 0.5, I.y + I.h * 0.5, 1, I.x + I.w * 0.5, I.y + I.h * 0.5, Math.max(I.w, I.h) * 0.6);
          R.addColorStop(0, "rgba(10,8,7,0.34)"), R.addColorStop(1, "rgba(10,8,7,0)"), v.fillStyle = R, v.fillRect(I.x, I.y, I.w, I.h);
        } else if (D < 0.36) {
          const R = v.createRadialGradient(I.x + I.w * 0.4, I.y + I.h * 0.6, 1, I.x + I.w * 0.4, I.y + I.h * 0.6, Math.max(I.w, I.h) * 0.55);
          R.addColorStop(0, "rgba(128,62,30,0.2)"), R.addColorStop(1, "rgba(128,62,30,0)"), v.fillStyle = R, v.fillRect(I.x, I.y, I.w, I.h);
        }
      }
      for (let I = 0; I < 46; I++) {
        const D = Math.floor(O() * 62) + 1, R = Math.floor(O() * 62) + 1;
        v.fillStyle = O() < 0.6 ? "rgba(6,5,5,0.3)" : "rgba(176,168,160,0.12)", v.fillRect(D, R, 1, 1);
      }
    } else {
      const D = {
        // silt and slime in the joints, damp-dark slabs, algae blooms, pale lime flecks
        sewers: { joint: "rgba(34,58,40,0.22)", stains: [[0.24, "rgba(10,22,24,0.3)"], [0.14, "rgba(46,86,50,0.22)"]], grain: ["rgba(4,10,10,0.26)", "rgba(200,214,196,0.1)"] },
        // grime in the joints, rust blooms and old dark stains; slabs worn pale down the middle where feet go
        prison: {
          joint: "rgba(8,8,10,0.3)",
          stains: [[0.16, "rgba(112,54,24,0.22)"], [0.12, "rgba(26,16,13,0.28)"]],
          grain: ["rgba(6,6,8,0.28)", "rgba(196,192,186,0.1)"],
          extra: (R) => {
            O() < 0.3 && R.w > 14 && R.h > 14 && (v.fillStyle = "rgba(220,214,204,0.06)", v.fillRect(R.x + R.w * 0.3, R.y + 2, R.w * 0.4, R.h - 4));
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
          extra: (R) => {
            if (O() < 0.45) {
              v.strokeStyle = "rgba(236,228,214,0.13)", v.lineWidth = 0.7, v.beginPath();
              let j = R.x + O() * R.w * 0.3, W = R.y + O() * R.h;
              v.moveTo(j, W);
              for (let $ = 0; $ < 4; $++)
                j += R.w * (0.15 + O() * 0.2), W += (O() - 0.5) * R.h * 0.4, v.lineTo(Math.min(R.x + R.w, j), Math.max(R.y, Math.min(R.y + R.h, W)));
              v.stroke();
            }
          }
        }
      }[i];
      if (D) {
        for (const R of C) {
          v.fillStyle = D.joint, v.fillRect(R.x, R.y + R.h, R.w + 1, 1), v.fillRect(R.x + R.w, R.y, 1, R.h + 1);
          let j = O();
          for (const [W, $] of D.stains) {
            if (j < W) {
              const Y = R.x + R.w * (0.3 + O() * 0.4), X = R.y + R.h * (0.3 + O() * 0.4), z = v.createRadialGradient(Y, X, 1, Y, X, Math.max(R.w, R.h) * 0.6);
              z.addColorStop(0, $), z.addColorStop(1, $.replace(/[\d.]+\)$/, "0)")), v.fillStyle = z, v.fillRect(R.x, R.y, R.w, R.h);
              break;
            }
            j -= W;
          }
          D.extra?.(R);
        }
        for (let R = 0; R < 46; R++) {
          const j = Math.floor(O() * 62) + 1, W = Math.floor(O() * 62) + 1;
          v.fillStyle = O() < 0.6 ? D.grain[0] : D.grain[1], v.fillRect(j, W, 1, 1);
        }
      }
    }
  }, { repeat: !0 }), n = Array.from({ length: 8 }, (f, v) => a(v)), r = n[0], l = Jt(
    64,
    (f) => {
      f.fillStyle = "#c4c4c4", f.fillRect(0, 0, 64, 64), f.fillStyle = "#2a2a2a", f.fillRect(0, 0, 64, 2), f.fillRect(0, 0, 2, 64), f.fillRect(32, 0, 2, 34), f.fillRect(28, 30, 2, 34), f.fillRect(0, 30, 32, 2), f.fillRect(30, 34, 34, 2), f.fillRect(10, 12, 8, 1), f.fillRect(17, 13, 4, 2), f.fillRect(42, 46, 9, 1);
    },
    { srgb: !1 }
  ), c = $l(), d = Jt(
    32,
    (f) => {
      f.fillStyle = "#991b1b", f.fillRect(0, 0, 32, 32), f.fillStyle = "#ea580c", f.fillRect(2, 4, 14, 5), f.fillRect(16, 16, 14, 6), f.fillRect(4, 24, 12, 4), f.fillStyle = "#facc15", f.fillRect(5, 6, 7, 2), f.fillRect(19, 18, 8, 2), f.fillRect(7, 25, 5, 1);
    },
    { repeat: !0 }
  ), u = Jt(32, (f) => {
    f.fillStyle = "#9c663a", f.fillRect(0, 0, 32, 32), f.fillStyle = "#b47a49";
    for (let v = 2; v < 32; v += 6) f.fillRect(v, 0, 3, 32);
    f.fillStyle = "#633c1e";
    for (let v = 0; v < 32; v += 6) f.fillRect(v, 0, 1, 32);
    f.fillStyle = "#47515e", f.fillRect(0, 6, 32, 3), f.fillRect(0, 22, 32, 3), f.fillStyle = "#7b8a9c", f.fillRect(0, 6, 32, 1), f.fillRect(0, 22, 32, 1), f.fillStyle = "#fbbf24", f.fillRect(23, 14, 4, 4);
  }), p = Jt(32, (f) => {
    f.fillStyle = "#5c6675", f.fillRect(0, 0, 32, 32), f.fillStyle = "#363e4a", f.fillRect(0, 0, 32, 3), f.fillRect(0, 29, 32, 3), f.fillRect(4, 3, 3, 26), f.fillRect(25, 3, 3, 26), f.fillStyle = "#7c8899", f.fillRect(7, 4, 18, 2), f.fillStyle = "#fbbf24", f.fillRect(14, 12, 4, 8);
  }), g = Jt(32, (f) => {
    f.fillStyle = "#242022", f.fillRect(0, 0, 32, 32), f.fillStyle = "#3d2a26", f.fillRect(4, 4, 24, 24), f.fillStyle = "#f97316", f.fillRect(8, 10, 4, 3), f.fillRect(19, 20, 4, 2);
  }), M = Jt(32, (f) => {
    f.fillStyle = "#524e46", f.fillRect(0, 0, 32, 32), f.fillStyle = "#8f836a", f.fillRect(3, 3, 26, 26), f.fillStyle = "#d4b464", f.fillRect(7, 7, 18, 18);
  }), S = i === "caves" ? Wl(7) : null, k = Uo(e, 3), y = n.map((f) => Uo(f, 2.2));
  return {
    wall: e,
    wallTop: o,
    wallBump: s,
    wallNormal: k.normal,
    wallRoughness: k.roughness,
    floor: r,
    floorVariants: n,
    floorBump: l,
    floorNormal: y[0].normal,
    floorRoughness: y[0].roughness,
    floorNormalVariants: y.map((f) => f.normal),
    floorRoughnessVariants: y.map((f) => f.roughness),
    waterNormal: c,
    lava: d,
    doorWood: u,
    doorLocked: p,
    embers: g,
    pedestal: M,
    veins: S,
    dispose() {
      S?.dispose(), e.dispose(), o.dispose(), s.dispose(), k.normal.dispose(), k.roughness.dispose(), r.dispose();
      for (let f = 1; f < n.length; f++) n[f].dispose();
      l.dispose();
      for (const f of y)
        f.normal.dispose(), f.roughness.dispose();
      c.dispose(), d.dispose(), u.dispose(), p.dispose(), g.dispose(), M.dispose();
    }
  };
}
const Fi = {
  sewers: { floorRough: 0.72, floorMetal: 0.04, wallRough: 0.84, wallMetal: 0.02, capColor: 6451325, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9346219, stain: [0.8, 1.04, 0.95] },
  prison: { floorRough: 0.84, floorMetal: 0.02, wallRough: 0.85, wallMetal: 0.06, capColor: 5858677, capMetal: 0, wallVeins: !1, floorVeins: !1, rim: 9411240, stain: [0.86, 0.94, 1.12] },
  caves: { floorRough: 0.82, floorMetal: 0.02, wallRough: 0.78, wallMetal: 0.04, capColor: 7038072, capMetal: 0, wallVeins: !0, floorVeins: !1, rim: 9086132, stain: [0.95, 0.88, 1.2] },
  metropolis: { floorRough: 0.7, floorMetal: 0.08, wallRough: 0.76, wallMetal: 0.12, capColor: 13214282, capMetal: 0.55, wallVeins: !1, floorVeins: !1, rim: 10726588, stain: [1.2, 1.04, 0.74] },
  // basalt is darker than other regions' stone: remembered tiles and the cool fill are lifted so explored halls
  // still read with a guttering torch, without touching how bright lit stone looks
  halls: { floorRough: 0.86, floorMetal: 0.02, wallRough: 0.9, wallMetal: 0.02, capColor: 4867138, capMetal: 0, wallVeins: !1, floorVeins: !1, memoryLift: 1.6, hemi: 1.1, rim: 9345712, stain: [1.14, 0.78, 0.66] }
}, wi = ["sewers", "prison", "caves", "metropolis", "halls"], Ul = 15;
function Hl(i) {
  const t = wi.indexOf(i.region), e = i.depth % 5 === 4 && t < wi.length - 1, s = i.depth % 5 === 1 && i.depth > 1 && t > 0;
  if (i.plainSenses || !e && !s) return null;
  const o = e ? i.exit : i.entrance, a = e ? 0.85 : 0.65;
  return {
    stain: Fi[wi[t + (e ? 1 : -1)]].stain,
    at: (n, r) => {
      const l = 1 - Math.hypot(n - o.x, r - o.y) / Ul;
      if (l <= 0) return 0;
      const c = ((n * 73856093 ^ r * 19349663) >>> 0) % 100;
      return a * Math.min(1, l * (0.75 + c / 160));
    }
  };
}
const qs = 2;
function jl(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = h.LinearFilter, s.minFilter = h.LinearFilter, s.generateMipmaps = !1, s.wrapS = h.ClampToEdgeWrapping, s.wrapT = h.ClampToEdgeWrapping, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, set: new Uint8Array(i * t), texture: s };
}
function Xl(i) {
  i.set.fill(0);
}
function Yl(i, t, e, s = 0) {
  const o = t * 4;
  i.data[o] = Math.max(0, Math.min(255, Math.round(e.r / qs * 255))), i.data[o + 1] = Math.max(0, Math.min(255, Math.round(e.g / qs * 255))), i.data[o + 2] = Math.max(0, Math.min(255, Math.round(e.b / qs * 255))), i.data[o + 3] = Math.round(Math.max(0, Math.min(1, s)) * 255), i.set[t] = 1;
}
function Kl(i) {
  const { width: t, height: e, data: s, set: o } = i;
  for (let a = 0; a < e; a++)
    for (let n = 0; n < t; n++) {
      const r = a * t + n;
      if (o[r]) continue;
      let l = 0, c = 0, d = 0, u = 0, p = 0;
      for (let M = -1; M <= 1; M++)
        for (let S = -1; S <= 1; S++) {
          const k = n + S, y = a + M;
          if (k < 0 || y < 0 || k >= t || y >= e) continue;
          const f = y * t + k;
          o[f] && (l += s[f * 4], c += s[f * 4 + 1], d += s[f * 4 + 2], u += s[f * 4 + 3], p++);
        }
      const g = r * 4;
      p > 0 ? (s[g] = Math.round(l / p), s[g + 1] = Math.round(c / p), s[g + 2] = Math.round(d / p), s[g + 3] = Math.round(u / p)) : s[g] = s[g + 1] = s[g + 2] = s[g + 3] = 0;
    }
  i.texture.needsUpdate = !0;
}
function Yi(i, t, e) {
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
uniform vec2 uTileSize;
varying vec2 vTileUv;`).replace(
      "#include <color_fragment>",
      `#include <color_fragment>
  diffuseColor.rgb *= texture2D(uTileLight, vTileUv).rgb * ${qs.toFixed(1)};`
    ), e && (s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
          uniform sampler2D uWallOcclusion;
          uniform float uWallOcclusionStrength;`).replace("#include <aomap_fragment>", `#include <aomap_fragment>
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
function ql(i) {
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
          const S = 1 - M;
          r = r + g * S * S * (1 - r);
        }
      }
      const l = Math.hypot(a - 0.5, n - 0.5) * 2, c = l >= 1 ? 0 : 1 - l * l * (3 - 2 * l);
      t[s * i + o] = r * c;
    }
  return t;
}
function Ql(i, t) {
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
function yi(i, t, e, s) {
  const o = new Uint8Array(t * e * 4);
  for (let n = 0; n < t * e; n++) {
    const r = Math.round(Math.max(0, Math.min(1, i[n])) * 255);
    o[n * 4] = o[n * 4 + 1] = o[n * 4 + 2] = s ? r : 255, o[n * 4 + 3] = s ? 255 : r;
  }
  const a = new h.DataTexture(o, t, e, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = h.LinearFilter, a.minFilter = h.LinearFilter, a.generateMipmaps = !1, a.needsUpdate = !0, a;
}
const xe = 4, Ki = 0.75, qi = 3, Gs = 3;
var Me = /* @__PURE__ */ ((i) => (i[i.Unknown = 0] = "Unknown", i[i.Ground = 1] = "Ground", i[i.Solid = 2] = "Solid", i[i.Wall = 3] = "Wall", i[i.Water = 4] = "Water", i))(Me || {});
function Zl(i, t) {
  const e = i * xe, s = t * xe, o = new Uint8Array(e * s * 4), a = new h.DataTexture(o, e, s, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = a.minFilter = h.LinearFilter, a.wrapS = a.wrapT = h.ClampToEdgeWrapping, a.generateMipmaps = !1, a.colorSpace = h.NoColorSpace, a.needsUpdate = !0, { width: i, height: t, kinds: new Uint8Array(i * t), presets: new Uint8Array(i * t).fill(255), data: o, texture: a, baked: !1 };
}
const jo = (i) => Math.max(0, Math.min(255, Math.round((i + Ki) / qi * 255))), Xo = (i, t, e, s) => Math.hypot(Math.max(0, Math.abs(i - e) - 0.5), Math.max(0, Math.abs(t - s) - 0.5));
function Jl(i, t, e) {
  const { width: s, height: o, kinds: a, data: n } = i;
  let r = !i.baked;
  for (let u = 0; u < a.length; u++) {
    const p = t(u);
    a[u] !== p && (a[u] = p, r = !0), i.presets[u] !== e[u] && (i.presets[u] = e[u], r = !0);
  }
  if (!r) return !1;
  i.baked = !0;
  const l = [], c = [], d = s * xe * 4;
  for (let u = 0; u < o; u++) for (let p = 0; p < s; p++) {
    const g = a[u * s + p];
    l.length = c.length = 0;
    let M = g === 4;
    for (let y = -1; !M && y <= 1; y++) for (let f = -1; f <= 1; f++) {
      const v = p + f, G = u + y;
      v >= 0 && G >= 0 && v < s && G < o && a[G * s + v] === 4 && (M = !0);
    }
    const S = g === 3 ? 255 : 0, k = g === 1 || g === 2 || g === 3;
    if (M)
      for (let y = -Gs; y <= Gs; y++) for (let f = -Gs; f <= Gs; f++) {
        const v = p + f, G = u + y;
        if (v < 0 || G < 0 || v >= s || G >= o) continue;
        const O = G * s + v, w = a[O];
        w === 4 ? Math.abs(f) <= 1 && Math.abs(y) <= 1 && c.push(v, G, i.presets[O]) : w !== 0 && l.push(v, G, w);
      }
    for (let y = 0; y < xe; y++) for (let f = 0; f < xe; f++) {
      const v = (u * xe + y) * d + (p * xe + f) * 4;
      if (!M) {
        n[v] = n[v + 1] = 0, n[v + 2] = S, n[v + 3] = 0;
        continue;
      }
      const G = p - 0.5 + (f + 0.5) / xe, O = u - 0.5 + (y + 0.5) / xe;
      let w = 1 / 0, C = 0;
      for (let R = 0; R < c.length; R += 3) {
        const j = Xo(G, O, c[R], c[R + 1]);
        j < w && (w = j, C = c[R + 2]);
      }
      let I = qi - Ki, D = I;
      for (let R = 0; R < l.length; R += 3) {
        const j = Xo(G, O, l[R], l[R + 1]);
        j < I && (I = j), l[R + 2] === 1 && j < D && (D = j);
      }
      k && (I = -w), g === 1 && (D = -w), n[v] = jo(I), n[v + 1] = jo(D), n[v + 2] = S, n[v + 3] = Math.round((Math.min(7, C) + 0.5) / 8 * 255);
    }
  }
  return i.texture.needsUpdate = !0, !0;
}
const Ie = 16;
class th {
  constructor() {
    x(this, "uniforms", {
      uWaterRings: { value: Array.from({ length: Ie }, () => new h.Vector4()) },
      uWaterRingDirs: { value: Array.from({ length: Ie }, () => new h.Vector4()) },
      uWaterRingCount: { value: 0 }
    });
    x(this, "life", new Float32Array(Ie));
  }
  get count() {
    return this.uniforms.uWaterRingCount.value;
  }
  /** `strength` 0.1 a drip, 0.4 a footstep, 1 a heavy body. When full, the ring nearest its end makes way. */
  add(t, e, s, o = 0, a = 0) {
    if (!(s > 0) || !Number.isFinite(t + e)) return;
    const n = Math.min(1.4, s), r = this.uniforms.uWaterRings.value;
    let l = this.count;
    if (l >= Ie) {
      l = 0;
      for (let u = 1; u < Ie; u++) r[u].w * (1 - r[u].z) < r[l].w * (1 - r[l].z) && (l = u);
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
const ai = ["sewer", "crypt", "spring", "flooded", "deep", "corrupt"], t0 = {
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
}, eh = 26;
function sh(i, t, e, s) {
  return i.eclipse || i.region === "halls" || s === "ritual" || e?.feature === "ritual" || e?.kind === "cursed_vault" ? "corrupt" : e?.kind === "garden" || e?.feature === "sanctuary" ? "spring" : s === "burial" || e?.feature === "crypt" ? "crypt" : i.modifier === "flooded" || e?.feature === "flooded" ? "flooded" : i.region === "sewers" ? "sewer" : t >= eh ? "deep" : i.region === "prison" ? "crypt" : i.region === "caves" ? "spring" : "deep";
}
function ih(i, t, e) {
  const { width: s, height: o, tiles: a } = i, n = new Uint8Array(s * o).fill(255), r = [], l = [];
  for (let c = 0; c < a.length; c++) {
    if (n[c] !== 255 || !t(c)) continue;
    l.length = 0, r.push(c), n[c] = 254;
    const d = /* @__PURE__ */ new Map();
    for (; r.length; ) {
      const S = r.pop();
      l.push(S);
      const k = a[S].roomId;
      k >= 0 && d.set(k, (d.get(k) ?? 0) + 1);
      const y = S % s, f = S / s | 0;
      for (let v = -1; v <= 1; v++) for (let G = -1; G <= 1; G++) {
        const O = y + G, w = f + v;
        if (O < 0 || w < 0 || O >= s || w >= o) continue;
        const C = w * s + O;
        n[C] !== 255 || !t(C) || (n[C] = 254, r.push(C));
      }
    }
    let u = -1, p = 0;
    for (const [S, k] of d) k > p && (p = k, u = S);
    const g = u >= 0 ? i.rooms.find((S) => S.id === u) : void 0, M = ai.indexOf(sh(i, l.length, g, e?.get(u)));
    for (const S of l) n[S] = M;
  }
  return n;
}
const Yo = /* @__PURE__ */ new Set([E.Statue, E.Pillar, E.Crystal, E.Mirror]);
function Ko(i, t, e) {
  if (!Yo.has(i(t, e))) return !1;
  let s = 0;
  for (const [o, a] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = i(t + o, e + a);
    if (n === E.Water) s++;
    else if (n >= 0 && n !== E.Wall && n !== E.DoorSecret && !Yo.has(n)) return !1;
  }
  return s >= 2;
}
function oh() {
  const i = new h.Color(), t = ai.map((e) => t0[e]);
  return {
    uWpDeep: { value: t.map((e) => (i.setHex(e.deep), new h.Vector4(i.r, i.g, i.b, e.turbidity))) },
    uWpFilm: { value: t.map((e) => (i.setHex(e.film), new h.Vector4(i.r, i.g, i.b, e.filmCover))) },
    uWpMotion: { value: t.map((e) => new h.Vector4(e.wave, e.speed, e.roughness, e.caustics)) },
    uWpLook: { value: t.map((e) => new h.Vector4(e.opacity, e.sheen, e.foam, e.glow)) },
    uWpGlow: { value: t.map((e) => (i.setHex(e.glowColor), new h.Vector3(i.r, i.g, i.b))) }
  };
}
const te = -0.085;
function ah(i) {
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
const Qi = (
  /* glsl */
  `
  float wtHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float wtNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(wtHash(i), wtHash(i + vec2(1.0, 0.0)), u.x), mix(wtHash(i + vec2(0.0, 1.0)), wtHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }`
), Li = `* ${qi.toFixed(1)} - ${Ki.toFixed(2)}`;
function nh(i, t, e) {
  const s = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.2, metalness: 0 });
  Yi(s, t, e);
  const o = s.onBeforeCompile, a = oh(), n = ai.length;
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
        uniform vec4 uWaterRings[${Ie}];
        uniform vec4 uWaterRingDirs[${Ie}];
        uniform int uWaterRingCount;
        uniform vec4 uWpDeep[${n}];
        uniform vec4 uWpFilm[${n}];
        uniform vec4 uWpMotion[${n}];
        uniform vec4 uWpLook[${n}];
        uniform vec3 uWpGlow[${n}];
        varying vec3 vWaterWorld;
        ${Qi}
        vec2 wtSlope(vec2 uv) { return texture2D(uWaterNormal, uv).xy * 2.0 - 1.0; }
        // expanding rings: xy = surface slope, z = crest height
        vec3 waterRings(vec2 p) {
          vec3 sum = vec3(0.0);
          for (int i = 0; i < ${Ie}; i++) {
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
            float amp = ring.w * pow(max(0.0001, 1.0 - k), 1.5) * (1.0 - 0.5 * exp(-r * 9.0)) * exp(-x * x * 0.35) * max(0.15, 1.0 + dot(dir, lean.xy));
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
          float edge = field.r ${Li};
          float bank = field.g ${Li};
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
            float net = pow(clamp(1.0 - abs(a - b) * 1.6, 0.0001, 1.0), 7.0);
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
            wtGlowOut = uWpGlow[kind] * wtLook.w * pow(max(0.0001, 1.0 - min(abs(vein) * 2.0, 1.0)), 4.0) * (0.35 + 0.65 * depth);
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
          float fresnel = pow(max(0.0001, 1.0 - facing), 5.0);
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
function rh(i, t) {
  const e = i.onBeforeCompile, s = i.customProgramCacheKey();
  i.onBeforeCompile = (o, a) => {
    e.call(i, o, a), o.uniforms.uWaterField = t.uWaterField, o.uniforms.uWaterReflection = t.uWaterReflection, o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
        uniform sampler2D uWaterField;
        uniform float uWaterReflection;
        float wtWet;
        ${Qi}`).replace("#include <color_fragment>", `#include <color_fragment>
        {
          float dry = -(texture2D(uWaterField, vTileUv).r ${Li});
          wtWet = 0.0;
          if (dry < 0.5) {
            // vTileUv counts in tiles once scaled by the lightmap's size; the noise only needs to be steady
            vec2 at = vTileUv * uTileSize;
            wtWet = 1.0 - smoothstep(0.02, 0.36, dry + (wtNoise(at * 5.7) - 0.5) * 0.22);
            diffuseColor.rgb *= 1.0 - 0.5 * wtWet;
          }
        }`).replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.3, wtWet * (0.45 + 0.4 * uWaterReflection));`);
  }, i.customProgramCacheKey = () => `${s}-wet-v1`;
}
const Rs = 7;
function lh() {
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
function hh(i, t) {
  const e = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.5, metalness: 0, flatShading: !0 });
  Yi(e, t);
  const s = e.onBeforeCompile, o = { value: i };
  return e.onBeforeCompile = (a, n) => {
    s.call(e, a, n), a.uniforms.uBankStone = o, a.vertexShader = a.vertexShader.replace("#include <common>", `#include <common>
        attribute float bankReach;
        varying vec3 vBankAt;
        ${Qi}`).replace("#include <begin_vertex>", `#include <begin_vertex>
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
          diffuseColor.rgb *= stone * mix(0.3, 0.62, smoothstep(${(te - 0.01).toFixed(3)}, -0.01, vBankAt.y));
        }`);
  }, e.customProgramCacheKey = () => "water-bank-v1", e;
}
function ch(i, t) {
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
let we = null, De = null;
function qo() {
  if (we) return we;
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
  return we = new h.DataTexture(t, i, i), we.wrapS = we.wrapT = h.RepeatWrapping, we.magFilter = we.minFilter = h.LinearFilter, we.needsUpdate = !0, we;
}
function e0() {
  if (De) return De;
  const i = 64, t = new Uint8Array(i * i * 4);
  for (let e = 0; e < i; e++) for (let s = 0; s < i; s++) {
    const o = Math.hypot(s - 31.5, e - 31.5) / 32, a = (e * i + s) * 4;
    t[a] = t[a + 1] = t[a + 2] = 255, t[a + 3] = Math.round(Math.max(0, 1 - o) ** 2 * 255);
  }
  return De = new h.DataTexture(t, i, i), De.magFilter = De.minFilter = h.LinearFilter, De.needsUpdate = !0, De;
}
function dh(i, t, e) {
  const s = new h.Group();
  s.add($a());
  const o = ut("watcher_gilt", () => new h.MeshStandardMaterial({ color: 14263868, emissive: 5913096, emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.34 })), a = ut(`watcher_eye_${e}`, () => new h.MeshBasicMaterial({ color: e ? 4930076 : 16773296 })), n = new h.Box3().setFromObject(s).max.y, r = new h.Group(), l = new h.Mesh(new V(0.26, 0.3, 0.09), o);
  l.position.z = 0.15;
  const c = new h.Mesh(new h.TorusGeometry(0.19, 0.022, 6, 20), o);
  c.position.set(0, 0.1, -0.02), r.add(l, c);
  for (const d of [-1, 1]) {
    const u = new h.Mesh(new V(0.065, 0.035, 0.03), a);
    u.position.set(d * 0.062, 0.035, 0.205), r.add(u);
  }
  return r.position.y = n - 0.14, s.add(r), s.rotation.y = Math.atan2(i, t), oe(s);
}
const Qs = (i, t) => new h.PlaneGeometry(i, t).rotateX(-Math.PI / 2);
class uh {
  constructor() {
    x(this, "group", new h.Group());
    x(this, "sig", "");
    x(this, "foamMat", null);
    x(this, "haloMat", null);
    x(this, "gazeMat", null);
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
    const s = t.width, o = (u) => t.tiles[u]?.explored, a = (e.flow ?? []).filter(([u]) => t.tiles[u]?.visible && Rn(t, u % s, Math.floor(u / s))), n = Fn(t).filter(o), r = n.length ? t.tiles.reduce((u, p, g) => p.visible ? u * 31 + g | 0 : u, 7) : 0, l = [...new Set((e.watchers ?? []).filter((u) => u.seen && !u.rest).flatMap((u) => Ln(t, u)))].filter((u) => t.tiles[u].visible), c = `${t.seed}:${t.depth}|${a.map(([u, p]) => `${u}>${p}`).join()}|${n.join()}:${r}|${l.join()}`;
    if (c === this.sig) return;
    this.clear(), this.sig = c;
    const d = new h.Object3D();
    if (a.length) {
      this.foamMat = new h.MeshBasicMaterial({ map: qo(), color: 12902107, transparent: !0, opacity: 0.34, depthWrite: !1 });
      const u = new h.InstancedMesh(Qs(1, 1), this.foamMat, a.length);
      a.forEach(([p, g], M) => {
        d.position.set(p % s, te + 0.012, Math.floor(p / s)), d.rotation.y = Math.atan2(-(g % s - p % s), -(Math.floor(g / s) - Math.floor(p / s))), d.scale.setScalar(1), d.updateMatrix(), u.setMatrixAt(M, d.matrix);
      }), this.add(u, "flow");
    }
    if (n.length) {
      const u = /* @__PURE__ */ new Map();
      for (const p of n) {
        const g = p % s, M = Math.floor(p / s);
        for (let S = Math.max(0, M - Oe); S <= Math.min(t.height - 1, M + Oe); S++)
          for (let k = Math.max(0, g - Oe); k <= Math.min(s - 1, g + Oe); k++) {
            const y = S * s + k, f = 1 - Math.hypot(k - g, S - M) / (Oe + 0.5);
            f <= 0 || !t.tiles[y].visible || Bn(t.tiles[y].type) || !En(t, g, M, k, S, Oe + 1) || u.set(y, Math.max(u.get(y) ?? 0, f));
          }
      }
      if (u.size) {
        this.haloMat = new h.MeshBasicMaterial({ map: e0(), transparent: !0, opacity: 0.4, depthWrite: !1, blending: h.AdditiveBlending });
        const p = new h.InstancedMesh(Qs(1.9, 1.9), this.haloMat, u.size), g = new h.Color();
        let M = 0;
        for (const [S, k] of u)
          d.position.set(S % s, 0.035, Math.floor(S / s)), d.rotation.y = 0, d.updateMatrix(), p.setMatrixAt(M, d.matrix), p.setColorAt(M++, g.setHex(6012904).multiplyScalar(k));
        this.add(p, "glow");
      }
    }
    if (l.length) {
      this.gazeMat = new h.MeshBasicMaterial({ color: 16106577, transparent: !0, opacity: 0.24, depthWrite: !1 });
      const u = new h.InstancedMesh(Qs(0.86, 0.86), this.gazeMat, l.length);
      l.forEach((p, g) => {
        d.position.set(p % s, 0.03, Math.floor(p / s)), d.rotation.y = 0, d.updateMatrix(), u.setMatrixAt(g, d.matrix);
      }), this.add(u, "gaze");
    }
  }
  add(t, e) {
    t.name = `works_${e}`, t.frustumCulled = !1, t.renderOrder = 2, this.group.add(t);
  }
  tick(t, e) {
    e || (this.foamMat && (qo().offset.y = t * 0.45 % 1), this.haloMat && (this.haloMat.opacity = 0.4 + Math.sin(t * 1.7) * 0.07), this.gazeMat && (this.gazeMat.opacity = 0.24 + Math.sin(t * 2.1) * 0.06));
  }
}
const xs = () => ut("gate_iron", () => new h.MeshStandardMaterial({ color: 4937059, metalness: 0.75, roughness: 0.46 })), Qo = () => ut("winch_oak", () => new h.MeshStandardMaterial({ color: 5979428, roughness: 0.86 }));
function ph(i) {
  const t = new h.Group();
  for (const n of [-1, 1]) {
    const r = new h.Mesh(new V(0.1, 0.62, 0.3), Qo());
    r.position.set(n * 0.26, 0.31, 0), t.add(r);
  }
  const e = new h.Mesh(new Z(i === "ready" ? 0.17 : 0.11, i === "ready" ? 0.17 : 0.11, 0.42, 12), xs());
  e.rotation.z = Math.PI / 2, e.position.y = 0.5;
  const s = new h.Mesh(new V(0.05, 0.3, 0.05), xs());
  s.position.set(0.36, i === "ready" ? 0.62 : 0.38, 0);
  const o = new h.Mesh(new Z(0.03, 0.03, 0.16, 8), Qo());
  o.rotation.z = Math.PI / 2, o.position.set(0.43, i === "ready" ? 0.76 : 0.24, 0);
  const a = new h.Mesh(new V(0.12, 0.2, 0.02), ut(`winch_rag_${i === "ready"}`, () => new h.MeshStandardMaterial({ color: i === "ready" ? 11813167 : 5722958, roughness: 0.95 })));
  return a.position.set(-0.26, 0.56, 0.17), t.add(e, s, o, a), oe(t);
}
function fh(i) {
  const t = new h.Group(), e = i ? 0 : 1.02;
  for (let s = -2; s <= 2; s++) {
    const o = new h.Mesh(new V(0.055, i ? 1.12 : 0.2, 0.055), xs());
    o.position.set(s * 0.19, i ? 0.56 : e + 0.1, 0);
    const a = new h.Mesh(new h.ConeGeometry(0.045, 0.12, 4).rotateX(Math.PI), xs());
    a.position.set(s * 0.19, i ? 0.02 : e - 0.04, 0), t.add(o, a);
  }
  for (const s of i ? [0.3, 0.66, 1.02] : [e + 0.12]) {
    const o = new h.Mesh(new V(0.94, 0.06, 0.08), xs());
    o.position.y = s, t.add(o);
  }
  return oe(t);
}
function mh(i, t, e) {
  const s = new h.Group(), o = t ? 0 : i === 1 ? 2 : i === 2 ? 1 : 0, a = ut("vent_lip", () => new h.MeshStandardMaterial({ color: 1643539, roughness: 0.95 })), n = ut(`vent_core_${t ? "ice" : o}`, () => new h.MeshBasicMaterial({ color: t ? 13626108 : [4855306, 12730636, 16747050][o] }));
  let r = -0.5, l = (e * 7 % 5 - 2) * 0.05;
  for (let c = 0; c < 7; c++) {
    const d = r + 0.14285714285714285, u = (e * (c + 3) * 13 % 7 - 3) * 0.04, p = Math.hypot(d - r, u - l) + 0.04, g = -Math.atan2(u - l, d - r);
    for (const [M, S, k] of [[a, 0.13, 0.012], [n, 0.035 + o * 0.012, 0.018]]) {
      const y = new h.Mesh(new h.BoxGeometry(p, 0.012, S), M);
      y.position.set((r + d) / 2, k, (l + u) / 2), y.rotation.y = g, s.add(y);
    }
    r = d, l = u;
  }
  if (o) {
    const c = new h.Mesh(Qs(1.5, 1.5), ut(`vent_glow_${o}`, () => new h.MeshBasicMaterial({ map: e0(), color: 16738847, transparent: !0, opacity: o === 2 ? 0.85 : 0.45, depthWrite: !1, blending: h.AdditiveBlending })));
    c.position.y = 0.04, s.add(c);
  }
  return s;
}
function gh(i, t, e) {
  const s = (o, a) => {
    const n = i.tiles[a * i.width + o]?.type;
    return n === E.Wall || n === E.IronBars || n === E.Pillar || n === E.Void;
  };
  return s(t - 1, e) || s(t + 1, e);
}
const qe = (i) => i === E.Ice ? E.Water : i;
function ds(i) {
  return i === E.Wall || i === E.DoorSecret ? 1 : i === E.Water || i === E.Ice ? 2 : i === E.Lava ? 4 : i === E.Void || i === E.Chasm || i < 0 ? 0 : 8;
}
function wh(i, t) {
  if (!i || typeof i != "object") return [];
  const e = i;
  if (e.version !== 1 || e.runSeed !== t.config.seed || e.viewerId !== t.hero.id || !Array.isArray(e.floors)) return [];
  const s = [], o = /* @__PURE__ */ new Set();
  for (const a of e.floors) {
    if (!a || !Number.isInteger(a.depth) || o.has(a.depth)) continue;
    const n = t.floors[a.depth];
    if (!n || n.seed !== a.seed || n.width !== a.width || n.height !== a.height || !Number.isInteger(n.width) || !Number.isInteger(n.height) || n.width <= 0 || n.height <= 0 || !Array.isArray(n.tiles) || n.tiles.length !== n.width * n.height || !Array.isArray(a.types) || a.types.length !== n.tiles.length) continue;
    const r = Array.from(a.types, (p, g) => n.tiles[g]?.explored && Number.isInteger(p) && p > 0 && p <= E.SealedDoor + 1 ? p : 0), l = [], c = /* @__PURE__ */ new Set();
    if (Array.isArray(a.depths) && a.depths.length <= n.tiles.length) for (const p of a.depths) {
      if (!Array.isArray(p) || p.length !== 2) continue;
      const [g, M] = p;
      !Number.isInteger(g) || g < 0 || g >= r.length || c.has(g) || r[g] !== E.Water + 1 || typeof M != "number" || !Number.isFinite(M) || M < 0 || M > 1 || (c.add(g), l.push([g, M]));
    }
    const d = [], u = /* @__PURE__ */ new Set();
    if (Array.isArray(a.shores) && a.shores.length <= n.tiles.length * 4) for (const p of a.shores) {
      if (!Array.isArray(p) || p.length !== 3) continue;
      const [g, M, S] = p;
      if (!Number.isInteger(g) || !Number.isInteger(M) || g < 0 || M < 0 || g >= r.length || M >= r.length || !r[g] || !r[M] || typeof S != "boolean" || Math.abs(g % n.width - M % n.width) + Math.abs(Math.floor(g / n.width) - Math.floor(M / n.width)) !== 1) continue;
      const k = `${g}:${M}`;
      u.has(k) || (u.add(k), d.push([g, M, S]));
    }
    s.push({ depth: n.depth, seed: n.seed, width: n.width, height: n.height, types: r, depths: l, shores: d }), o.add(a.depth);
  }
  return s;
}
function yh(i, t, e) {
  if (!i?.explored || !t?.explored) return !1;
  const s = qe(i.type) === E.Water || i.type === E.Lava, o = qe(t.type) !== E.Water && t.type !== E.Lava && t.type !== E.Wall && t.type !== E.DoorSecret && t.type !== E.Void;
  return i.visible && !s || t.visible && !o ? !1 : !i.visible || !t.visible ? e : s && o;
}
function Mh(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Water observation dimensions do not match the floor");
  for (let e = 0; e < t.length; e++) {
    const s = i.tiles[e];
    s?.explored ? s.visible && (t[e] = qe(s.type) === E.Water ? 2 : 1) : t[e] = 0;
  }
}
const xh = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function bh(i, t, e, s, o) {
  let a = 0;
  for (const [n, r] of xh) {
    const l = s + n, c = o + r;
    l >= 0 && c >= 0 && l < t && c < e && i[c * t + l] === 2 && a++;
  }
  return a >= 4 ? 1 : a === 3 ? 0.6 : a === 2 ? 0.2 : 0;
}
function Sh(i, t, e = 0) {
  return i?.explored ? i.visible ? i.waterDepth === void 0 ? Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 0 : typeof i.waterDepth == "number" && Number.isFinite(i.waterDepth) && i.waterDepth > 1 ? 1 : 0 : t : 0;
}
class Zo {
  constructor(t, e = !0) {
    x(this, "ext");
    x(this, "active", null);
    x(this, "pending", []);
    x(this, "values", []);
    x(this, "lastStart", -1 / 0);
    x(this, "lastPoll", -1 / 0);
    this.gl = t, this.ext = e ? t.getExtension("EXT_disjoint_timer_query_webgl2") : null;
  }
  lost() {
    return !!this.gl.isContextLost?.();
  }
  get supported() {
    return this.ext !== null;
  }
  get averageMs() {
    return this.values.length ? this.values.reduce((t, e) => t + e, 0) / this.values.length : null;
  }
  /** Poll without waiting for the GPU, and start at most four bounded queries per second. */
  begin(t) {
    if (!this.ext || this.lost() || (t - this.lastPoll >= 250 && (this.poll(), this.lastPoll = t), this.active || this.pending.length >= 4 || t - this.lastStart < 250)) return;
    const e = this.gl.createQuery();
    e && (this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, e), this.active = e, this.lastStart = t);
  }
  end() {
    !this.ext || !this.active || (this.lost() || this.gl.endQuery(this.ext.TIME_ELAPSED_EXT), this.pending.push(this.active), this.active = null);
  }
  poll() {
    if (!this.ext || this.lost()) return;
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
    const t = this.lost();
    if (this.active && this.ext && (t || (this.gl.endQuery(this.ext.TIME_ELAPSED_EXT), this.gl.deleteQuery(this.active)), this.active = null), !t)
      for (const e of this.pending) this.gl.deleteQuery(e);
    this.pending = [], this.values = [], this.lastStart = this.lastPoll = -1 / 0;
  }
  dispose() {
    this.reset();
  }
}
const s0 = 10;
function vh(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = s.minFilter = h.NearestFilter, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.generateMipmaps = !1, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, texture: s };
}
function Ph(i, t, e, s) {
  if (s && s.length !== t.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  i.data.fill(0), e.slice(0, s0).forEach((o, a) => {
    if (!o || o.x < 0 || o.y < 0 || o.x >= t.width || o.y >= t.height) return;
    const n = a < 2 ? 11 : 9, r = Ui(t, o.x, o.y, n, (d, u, p) => s ? s[p * t.width + u] !== 1 : Xi(d)), l = Math.floor(a / 8), c = 1 << a % 8;
    for (const d of r) i.data[d * 4 + l] |= c;
  }), i.texture.needsUpdate = !0;
}
const Bi = /* @__PURE__ */ new WeakMap(), Mi = /* @__PURE__ */ new WeakSet(), Jo = /* @__PURE__ */ new WeakMap();
function kh(i, t, e) {
  if (!i.isMeshStandardMaterial) return;
  const s = Jo.get(i);
  if (s && i.onBeforeCompile === s.compile && i.onBeforeRender === s.beforeRender) return;
  const o = s && i.onBeforeCompile === s.compile ? s.originalCompile : i.onBeforeCompile, a = s && i.onBeforeRender === s.beforeRender ? s.originalRender : i.onBeforeRender, n = i.customProgramCacheKey(), r = n.endsWith("|point-mask-v2") ? n.slice(0, -14) : n, l = Mi.has(i.onBeforeCompile) || n.endsWith("|point-mask-v2"), c = s && n === `${s.originalKey}|point-mask-v2` ? s.originalKey : l ? r : n, d = {
    uPointMask: { value: null },
    uPointMaskSize: { value: new h.Vector2(1, 1) },
    uPointMaskEnabled: { value: 0 },
    uVision: { value: null },
    uVisionEnabled: { value: 0 },
    uMemTint: { value: new h.Vector3(0.16, 0.18, 0.21) },
    uVoidColor: { value: new h.Color(856858) }
  }, u = (M, S) => {
    const k = Bi.get(M), y = k?.scene === S && !!k.texture;
    d.uPointMask.value = y ? k.texture : null, y && d.uPointMaskSize.value.copy(k.size), d.uPointMaskEnabled.value = y ? 1 : 0;
    const f = y ? k.vision : null;
    d.uVision.value = f?.texture ?? null, d.uVisionEnabled.value = f?.texture ? 1 : 0, f?.texture && (d.uMemTint.value.copy(f.memTint), d.uVoidColor.value.copy(f.voidColor));
  }, p = function(M, S) {
    if (o.call(i, M, S), Object.assign(M.uniforms, d), M.vertexShader.includes("vPointMaskWorld")) return;
    M.vertexShader = M.vertexShader.replace("#include <common>", `#include <common>
varying vec2 vPointMaskWorld;`).replace("#include <project_vertex>", `#include <project_vertex>
        vec4 pointMaskWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pointMaskWorld = instanceMatrix * pointMaskWorld;
        #endif
        vPointMaskWorld = (modelMatrix * pointMaskWorld).xz;`);
    const k = h.ShaderChunk.lights_fragment_begin.replace(
      "#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )",
      `#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
      vec2 pointMaskBytes = vec2( 0.0 );
      if ( uPointMaskEnabled > 0.5 ) {
        vec2 pmTile = floor( vPointMaskWorld + 0.5 );
        if ( pmTile.x >= 0.0 && pmTile.y >= 0.0 && pmTile.x < uPointMaskSize.x && pmTile.y < uPointMaskSize.y ) {
          pointMaskBytes = texture2D( uPointMask, ( pmTile + 0.5 ) / uPointMaskSize ).rg * 255.0;
        }
      }`
    ).replace(
      "getPointLightInfo( pointLight, geometryPosition, directLight );",
      `getPointLightInfo( pointLight, geometryPosition, directLight );
      #if UNROLLED_LOOP_INDEX < ${s0}
        if ( uPointMaskEnabled > 0.5 && directLight.visible ) {
          _pointMaskBytes = pointMaskBytes;
          if ( pointMaskVisibility(float(UNROLLED_LOOP_INDEX)) < 0.5 ) {
            directLight.color = vec3( 0.0 );
            directLight.visible = false;
          }
        }
      #endif`
    ).replace(
      "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );",
      "if ( directLight.visible ) { RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); }"
    );
    M.fragmentShader = M.fragmentShader.replace("#include <common>", `#include <common>
        uniform sampler2D uPointMask;
        uniform vec2 uPointMaskSize;
        uniform float uPointMaskEnabled;
        varying vec2 vPointMaskWorld;
        vec2 _pointMaskBytes;
        float pointMaskVisibility(float slot) {
          float packed = slot < 8.0 ? _pointMaskBytes.x : _pointMaskBytes.y;
          return mod(floor((packed + 0.5) / exp2(mod(slot, 8.0))), 2.0);
        }
        uniform sampler2D uVision;
        uniform float uVisionEnabled;
        uniform vec3 uMemTint;
        uniform vec3 uVoidColor;`).replace("#include <lights_fragment_begin>", k).replace("#include <opaque_fragment>", `if (uVisionEnabled > 0.5) {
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
  }, g = function(M, S, k, y, f, v) {
    a.call(i, M, S, k, y, f, v), u(M, S);
  };
  Mi.add(p), Mi.add(g), i.onBeforeCompile = p, i.onBeforeRender = g, i.customProgramCacheKey = () => `${c}|point-mask-v2`, Jo.set(i, { compile: p, beforeRender: g, originalCompile: o, originalRender: a, originalKey: c }), u(t, e), i.needsUpdate = !0;
}
class Ih {
  /** onMaterial runs for every material drawn in this scene, before the mask patch (e.g. metal reflections). */
  constructor(t, e, s) {
    x(this, "mask", null);
    x(this, "key", "");
    x(this, "context");
    x(this, "originalRender");
    this.renderer = t, this.context = { scene: e, texture: null, size: new h.Vector2(1, 1), vision: { texture: null, memTint: new h.Vector3(0.16, 0.18, 0.21), voidColor: new h.Color(856858) } }, Bi.set(t, this.context), this.originalRender = t.renderBufferDirect;
    const o = this.originalRender;
    t.renderBufferDirect = function(a, n, r, l, c, d) {
      n === e && (s?.(l), kh(l, t, e)), o.call(t, a, n, r, l, c, d);
    };
  }
  update(t, e, s, o, a) {
    const n = `${o}|${e.x},${e.y}|${s.map((r) => r ? `${r.x},${r.y}` : "-").join(";")}`;
    this.key === n && this.mask || ((!this.mask || this.mask.width !== t.width || this.mask.height !== t.height) && (this.mask?.texture.dispose(), this.mask = vh(t.width, t.height), this.context.texture = this.mask.texture, this.context.size.set(t.width, t.height)), this.key = n, Ph(this.mask, t, [e, e, ...s], a));
  }
  /** Hand the vision field (or null to switch it off) and its look to every patched material. */
  setVision(t, e, s) {
    this.context.vision.texture = t, e && this.context.vision.memTint.copy(e), s && this.context.vision.voidColor.copy(s);
  }
  dispose() {
    this.renderer.renderBufferDirect = this.originalRender, Bi.delete(this.renderer), this.mask?.texture.dispose(), this.mask = null;
  }
}
const ta = 7, Fs = 8;
function Ch(i) {
  const { hero: t, floor: e, foes: s, maxLean: o } = i;
  if (o <= 0) return { x: 0, z: 0 };
  const a = (p, g) => p >= 0 && g >= 0 && p < e.width && g < e.height && !!e.tiles[g * e.width + p]?.visible;
  let n = 0, r = 0, l = 0;
  for (const p of s) {
    if (p.hp <= 0 || p.isAlly || p.aiState === "sleeping") continue;
    const g = Math.max(Math.abs(p.x - t.x), Math.abs(p.y - t.y));
    g === 0 || g > ta || !a(p.x, p.y) || (n += p.x - t.x, r += p.y - t.y, l++);
  }
  let c, d;
  if (l > 0)
    c = n / l * 0.5, d = r / l * 0.5;
  else if (i.rangedTarget && a(i.rangedTarget.x, i.rangedTarget.y)) {
    const p = i.rangedTarget.x - t.x, g = i.rangedTarget.y - t.y, M = Math.hypot(p, g);
    M > 0 && M <= ta + 4 ? (c = p * 0.28, d = g * 0.28) : (c = 0, d = 0);
  } else {
    let p = t.x, g = t.x, M = t.y, S = t.y;
    for (let y = t.y - Fs; y <= t.y + Fs; y++)
      for (let f = t.x - Fs; f <= t.x + Fs; f++) {
        if (!a(f, y)) continue;
        const v = e.tiles[y * e.width + f];
        i.solid.has(v.type) || (f < p && (p = f), f > g && (g = f), y < M && (M = y), y > S && (S = y));
      }
    if (c = ((p + g) / 2 - t.x) * 0.4, d = ((M + S) / 2 - t.y) * 0.4, i.doorTypes && i.doorTypes.size > 0) {
      let y = 0, f = 0, v = 0;
      for (let G = t.y - 2; G <= t.y + 2; G++)
        for (let O = t.x - 2; O <= t.x + 2; O++) {
          if (O === t.x && G === t.y || !a(O, G)) continue;
          const w = e.tiles[G * e.width + O];
          i.doorTypes.has(w.type) && (y += O - t.x, f += G - t.y, v++);
        }
      v > 0 && (c += y / v * 0.22, d += f / v * 0.22);
    }
    const k = (i.points ?? []).filter((y) => a(y.x, y.y) && Math.max(Math.abs(y.x - t.x), Math.abs(y.y - t.y)) <= 5);
    if (k.length) {
      let y = 0, f = 0;
      for (const v of k)
        y += v.x - t.x, f += v.y - t.y;
      c += y / k.length * 0.15, d += f / k.length * 0.15;
    }
  }
  const u = Math.hypot(c, d);
  return u > o && (c *= o / u, d *= o / u), { x: Math.round(c * 4) / 4, z: Math.round(d * 4) / 4 };
}
const xi = { reveal: 5, fade: 1.6, remember: 2.5 }, ea = [0.5, 0.82];
function Th(i, t) {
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
function _h(i, t, e, s = [], o = !1) {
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
  for (let p = 0; p < c; p++) u[p] && (r[p] = ea[u[p] - 1]);
  for (let p = 0; p < n; p++) for (let g = 0; g < a; g++) {
    const M = p * a + g;
    if (!r[M] || d(M)) continue;
    let S = 0, k = !1;
    const y = (f) => {
      r[f] && d(f) && (k = !0, S = Math.max(S, u[f] ? ea[u[f] - 1] : 1));
    };
    g > 0 && y(M - 1), g < a - 1 && y(M + 1), p > 0 && y(M - a), p < n - 1 && y(M + a), k && (r[M] = S);
  }
  for (const p of s) p >= 0 && p < c && t.tiles[p]?.visible && (r[p] = 1);
  if (o) {
    i.vis.set(r), i.mem.set(l), i0(i), i.settled = !0;
    return;
  }
  i.settled = !1;
}
function zh(i, t, e = xi.fade) {
  if (i.settled) return !1;
  const { vis: s, mem: o, visTarget: a, memTarget: n } = i, r = xi.reveal * t, l = e * t, c = xi.remember * t;
  let d = !1;
  for (let u = 0; u < s.length; u++) {
    const p = a[u];
    let g = s[u];
    g !== p && (g = g < p ? Math.min(p, g + r) : Math.max(p, g - l), s[u] = g, g !== p && (d = !0));
    const M = n[u];
    let S = o[u];
    S !== M && (S = S < M ? Math.min(M, S + c) : M, o[u] = S, S !== M && (d = !0));
  }
  return i0(i), i.settled = !d, !0;
}
function i0(i) {
  const { vis: t, mem: e, data: s } = i;
  for (let o = 0; o < t.length; o++) {
    const a = o * 4;
    s[a] = Math.round(t[o] * 255), s[a + 1] = Math.round(e[o] * 255);
  }
  i.texture.needsUpdate = !0;
}
function Dh(i, t = new h.Vector3()) {
  const e = 0.2 * i;
  return t.set(0.78 * e, 0.88 * e, 1.06 * e);
}
const Ah = 0.5, Gh = 0.42, Rh = [118, 86, 54], sa = [66, 62, 60], ia = [20, 24, 31], Fh = [9, 11, 15];
function Lh(i) {
  const t = Math.max(-1, Math.min(1, i)), e = (s, o, a) => [
    Math.round(s[0] + (o[0] - s[0]) * a),
    Math.round(s[1] + (o[1] - s[1]) * a),
    Math.round(s[2] + (o[2] - s[2]) * a)
  ];
  return t >= 0.35 ? e(sa, Rh, (t - 0.35) / 0.65) : t >= -0.15 ? e(ia, sa, (t + 0.15) / 0.5) : e(Fh, ia, (t + 1) / 0.85);
}
const be = 16;
function Bh() {
  if (typeof document > "u") return null;
  const i = [];
  for (let e = 0; e < 6; e++) {
    const s = document.createElement("canvas");
    s.width = s.height = be;
    const o = s.getContext("2d");
    if (!o) return null;
    const a = o.createImageData(be, be);
    for (let n = 0; n < be; n++)
      for (let r = 0; r < be; r++) {
        const l = (r + 0.5) / be * 2 - 1, c = 1 - (n + 0.5) / be * 2, d = e === 2 ? [l, 1, -c] : e === 3 ? [l, -1, c] : [1, c, l], u = d[1] / Math.hypot(d[0], d[1], d[2]), p = Lh(u), g = (n * be + r) * 4;
        a.data[g] = p[0], a.data[g + 1] = p[1], a.data[g + 2] = p[2], a.data[g + 3] = 255;
      }
    o.putImageData(a, 0, 0), i.push(s);
  }
  const t = new h.CubeTexture(i);
  return t.colorSpace = h.SRGBColorSpace, t.needsUpdate = !0, t;
}
let bi;
function Eh() {
  return bi === void 0 && (bi = Bh()), bi;
}
class Oh {
  constructor(t = Eh) {
    x(this, "owned", /* @__PURE__ */ new WeakSet());
    x(this, "enabled", !0);
    this.texture = t;
  }
  /** Cheap enough to call for every draw: one comparison for non-metals, a WeakSet lookup otherwise. */
  apply(t) {
    const e = t;
    if (!e.isMeshStandardMaterial || e.metalness < Ah || e.envMap && !this.owned.has(e)) return;
    const s = this.enabled ? this.texture() : null;
    e.envMap !== s && (e.envMap = s, e.envMapIntensity = Gh, e.needsUpdate = !0, this.owned.add(e));
  }
}
const oa = 7, Wh = 0.07, aa = { low: 3, medium: 1.5, high: 1, ultra: 0 }, na = new h.Sphere(), Ls = new h.Vector3(), Vh = new h.Vector3(), Nh = new h.Quaternion();
function $h(i) {
  if (i.isInstancedMesh || i.userData.lodKeep) return 0;
  const t = Array.isArray(i.material) ? i.material : [i.material];
  for (const o of t) {
    if (!o || o.transparent) return 0;
    const a = o.emissive;
    if (a && o.emissiveIntensity > 0 && a.r + a.g + a.b > 0.02) return 0;
  }
  const e = i.geometry;
  if (!e) return 0;
  e.boundingSphere || e.computeBoundingSphere(), na.copy(e.boundingSphere), i.matrixWorld.decompose(Vh, Nh, Ls);
  const s = na.radius * Math.max(Math.abs(Ls.x), Math.abs(Ls.y), Math.abs(Ls.z));
  return s > 0 && s <= Wh ? s : 0;
}
function Uh(i, t, e) {
  let s = 0;
  return i.traverse((o) => {
    const a = o;
    if (!a.isMesh) return;
    const n = a.layers.isEnabled(oa) && !a.layers.isEnabled(0), r = e > 0 ? $h(a) : 0;
    r > 0 && r * 2 * t < e ? (n || a.layers.set(oa), s++) : n && a.layers.set(0);
  }), s;
}
function Hh(i, t, e) {
  const s = i;
  if (s.isOrthographicCamera) return e / Math.max(1e-6, (s.top - s.bottom) / s.zoom);
  const o = i, a = Math.max(0.01, o.position.distanceTo(t));
  return e / (2 * Math.tan(h.MathUtils.degToRad(o.fov / 2)) * a / o.zoom);
}
function jh(i) {
  const t = i.format === h.RedFormat ? 1 : i.format === h.RGFormat ? 2 : 4, e = i.type === h.FloatType ? 4 : i.type === h.HalfFloatType ? 2 : 1;
  return t * e;
}
function Xh(i) {
  const t = i;
  return t ? [t.width ?? t.videoWidth ?? 0, t.height ?? t.videoHeight ?? 0] : [0, 0];
}
function Yh(i) {
  const t = i.isCubeTexture, e = t ? i.image?.[0] : i.image, [s, o] = Xh(e);
  if (!s || !o) return 0;
  const a = i.generateMipmaps && i.minFilter !== h.NearestFilter && i.minFilter !== h.LinearFilter ? 4 / 3 : 1;
  return Math.round(s * o * jh(i) * a * (t ? 6 : 1));
}
function Kh(i) {
  let t = i.index ? i.index.array.byteLength : 0;
  for (const e in i.attributes) {
    const s = i.attributes[e];
    t += s.isInterleavedBufferAttribute ? s.data.array.byteLength : s.array.byteLength;
  }
  return t;
}
const qh = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "bumpMap", "envMap", "lightMap", "displacementMap"];
function ra(i, t = []) {
  const e = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
  let o = 0;
  const a = (l) => {
    const c = l;
    for (const u of qh) {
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
  for (const l of e) n += Yh(l);
  for (const l of s) r += Kh(l);
  return { textureBytes: n, geometryBytes: r, textures: e.size, geometries: s.size };
}
function Qh(i, t = 4) {
  if (!i) return 0;
  const e = Math.max(1, i.samples || 1);
  return i.width * i.height * t * e;
}
function Zh(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = s.minFilter = h.NearestFilter, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.generateMipmaps = !1, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { width: i, height: t, data: e, observed: new Uint8Array(i * t), texture: s };
}
function la(i, t, e) {
  if (i.width !== t.width || i.height !== t.height || e && e.length !== t.tiles.length) throw new Error("Wall occlusion dimensions do not match the floor");
  e || Ri(t, i.observed);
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
class Jh {
  constructor(t, e) {
    x(this, "points");
    x(this, "material");
    x(this, "geo", new h.BufferGeometry());
    x(this, "cap", 0);
    x(this, "staticCount", 0);
    x(this, "next", 0);
    x(this, "pos");
    x(this, "col");
    x(this, "size");
    x(this, "alpha");
    x(this, "vel");
    x(this, "age");
    x(this, "life");
    x(this, "grav");
    x(this, "baseSize");
    x(this, "baseAlpha");
    x(this, "turbulence");
    x(this, "expanding");
    x(this, "shape");
    x(this, "tmp", new h.Color());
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
const Si = { low: 150, medium: 400, high: 1e3, ultra: 1400 };
function tc(i, t) {
  if (i === "low") return { dustMotes: 0, ashEmbers: 0 };
  const e = i === "ultra" ? 30 : i === "high" ? 24 : 12, s = i === "ultra" ? 34 : i === "high" ? 28 : 14;
  return {
    dustMotes: t ? Math.floor(e * 0.5) : e,
    ashEmbers: t ? Math.floor(s * 0.5) : s
  };
}
const wt = (i) => ({ count: 8, color: 11905688, speed: 1, spread: 1, gravity: 7, size: 0.07, life: 0.5, height: 0.5, rise: 0.8, radius: 0, opacity: 1, turbulence: 0, sizeCurve: "shrink", shape: "soft", ...i }), ec = {
  impact: { label: "Physical impact", category: "combat", layers: [wt({ speed: 1.5, spread: 0.75, gravity: 8 })] },
  stoneImpact: { label: "Stone chips", category: "combat", layers: [wt({ shape: "chip", size: 0.09, speed: 1.5, spread: 0.55, gravity: 8 })] },
  woodImpact: { label: "Wood splinters", category: "combat", layers: [wt({ shape: "splinter", size: 0.09, speed: 1.5, spread: 0.7, gravity: 8 })] },
  crystalImpact: { label: "Crystal fragments", category: "combat", layers: [wt({ shape: "shard", size: 0.055, speed: 1.5, spread: 0.85, gravity: 8 })] },
  block: { label: "Shield block", category: "combat", layers: [wt({ color: 16767388, count: 7, speed: 2.2, gravity: 9, size: 0.045, life: 0.26, shape: "spark" })] },
  critical: { label: "Critical impact", category: "combat", layers: [wt({ color: 13088929, count: 10, speed: 1.8 }), wt({ color: 15980442, count: 6, speed: 2.8, spread: 0.5, gravity: 6, size: 0.045, life: 0.25, shape: "spark" })] },
  dust: { label: "Dust", category: "environment", layers: [wt({ color: 9076592, count: 6, height: 0.06, radius: 0.12, speed: 0.9, gravity: 1.4, size: 0.09, rise: 0.4 })] },
  fire: { label: "Fire embers and smoke", category: "environment", layers: [wt({ color: 14056504, count: 9, height: 0.15, radius: 0.18, speed: 0.25, gravity: -0.25, size: 0.055, life: 0.9, rise: 0.9 }), wt({ color: 7235680, count: 5, height: 0.4, radius: 0.15, speed: 0.2, gravity: -0.1, size: 0.13, life: 1.1, rise: 0.5, opacity: 0.35, turbulence: 0.14, sizeCurve: "expand" })] },
  water: { label: "Water splash", category: "environment", layers: [wt({ color: 7904155, count: 9, height: 0.05, speed: 0.9, gravity: 4, size: 0.05, life: 0.55, shape: "drop" })] },
  frost: { label: "Frost fragments", category: "magic", layers: [wt({ color: 11060676, speed: 1.3, gravity: 3, size: 0.055, life: 0.65, shape: "shard" })] },
  lightning: { label: "Lightning sparks", category: "magic", layers: [wt({ color: 14210469, count: 12, speed: 2.5, gravity: 1, size: 0.04, life: 0.18, shape: "spark" })] },
  poison: { label: "Poison vapor", category: "magic", layers: [wt({ color: 7832666, count: 8, speed: 0.2, gravity: -0.1, radius: 0.25, size: 0.11, life: 1.1, rise: 0.45, opacity: 0.5, turbulence: 0.12, sizeCurve: "expand" })] },
  arcane: { label: "Arcane motes", category: "magic", layers: [wt({ color: 10063028, speed: 0.4, gravity: -0.2, size: 0.06, life: 0.8, rise: 0.6 })] },
  holy: { label: "Holy motes", category: "magic", layers: [wt({ color: 14141329, speed: 0.25, gravity: -0.2, size: 0.05, life: 0.9, rise: 0.8 })] },
  shadow: { label: "Shadow wisps", category: "magic", layers: [wt({ color: 6642547, speed: 0.25, gravity: -0.2, size: 0.1, life: 1, rise: 0.6, opacity: 0.5, turbulence: 0.14, sizeCurve: "expand" })] },
  // Gameplay events that used the scene's ad-hoc spray/wisp emitters (overhaul brief §9). Parameters match the old calls.
  bleed: { label: "Bleeding", category: "combat", layers: [wt({ count: 6, color: 9379101, speed: 0.9, spread: 1, gravity: 7.5, size: 0.07, life: 0.42, height: 0.5, rise: 1.1, shape: "drop" })] },
  impactSparks: { label: "Metal sparks", category: "combat", layers: [wt({ count: 8, color: 16765562, speed: 2.4, spread: 0.9, gravity: 9, size: 0.05, life: 0.3, height: 0.55, rise: 0.5, shape: "spark" })] },
  impactWisps: { label: "Spectral hit", category: "combat", layers: [wt({ count: 6, color: 10135495, speed: 1.2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  heroDeath: { label: "Hero falls", category: "combat", layers: [wt({ count: 10, color: 8001046, speed: 1.2, spread: 1, gravity: 8, size: 0.08, life: 0.42, height: 0.45, rise: 1, shape: "drop" })] },
  deathFall: { label: "Death: falls away", category: "combat", layers: [wt({ count: 9, color: 9379101, speed: 1.3, spread: 0.8, gravity: 8, size: 0.075, life: 0.42, height: 0.45, rise: 1, shape: "drop" })] },
  deathCrumble: { label: "Death: crumbles", category: "combat", layers: [wt({ count: 10, color: 10129796, speed: 1.2, spread: 1, gravity: 9, size: 0.08, life: 0.42, height: 0.5, rise: 1, shape: "chip" })] },
  deathCollapse: { label: "Death: slumps", category: "combat", layers: [wt({ count: 8, color: 8215100, speed: 1, spread: 1, gravity: 9, size: 0.07, life: 0.42, height: 0.3, rise: 1 })] },
  deathDissolve: { label: "Death: dissolves", category: "magic", layers: [wt({ count: 12, color: 11056336, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  statusWisps: { label: "Status motes", category: "magic", layers: [wt({ count: 6, color: 13222580, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand" })] },
  sconceSparks: { label: "Sconce catches", category: "environment", layers: [wt({ count: 8, color: 16761963, speed: 0.7, spread: 1.2, gravity: 3, size: 0.04, life: 0.6, height: 1.08, rise: 1.3, shape: "spark" })] },
  doorDust: { label: "Door frame dust", category: "environment", layers: [wt({ count: 4, color: 9273971, speed: 0.4, spread: 1, gravity: 5, size: 0.05, life: 0.6, height: 1.05, rise: 2 })] },
  // gold catching the light as the lid lifts: a few sparks out of the box, then slow motes that drift and fade
  chestGlint: { label: "Chest glints", category: "environment", layers: [
    wt({ count: 7, color: 15779960, speed: 0.8, spread: 0.55, gravity: 3.2, size: 0.045, life: 0.75, height: 0.3, radius: 0.16, rise: 1, shape: "spark" }),
    wt({ count: 6, color: 15252842, speed: 0.25, spread: 0.6, gravity: -0.15, size: 0.035, life: 1.5, height: 0.33, radius: 0.18, rise: 0.38, opacity: 0.7, turbulence: 0.05, shape: "spark" })
  ] },
  pickupGlint: { label: "Pickup glints", category: "environment", layers: [wt({ count: 5, color: 15129803, speed: 1.4, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.95, height: 0.5, radius: 0.25, rise: 0.62, opacity: 0.8, sizeCurve: "expand", shape: "spark" })] },
  trapSparks: { label: "Trap fires", category: "environment", layers: [wt({ count: 6, color: 13358561, speed: 1.6, spread: 0.6, gravity: 9, size: 0.05, life: 0.42, height: 0.4, rise: 0.8, shape: "spark" })] },
  trapChill: { label: "Chilling trap", category: "environment", layers: [wt({ count: 10, color: 10473702, speed: 1.2, spread: 1, gravity: 3, size: 0.06, life: 0.8, height: 0.3, rise: 0.9, shape: "shard" })] },
  trapFumes: { label: "Trap fumes", category: "environment", layers: [wt({ count: 12, color: 7049018, speed: 0.8, spread: 0.35, gravity: -0.2, size: 0.08, life: 1.1, height: 0.45, radius: 0.25, rise: 0.62, opacity: 0.7, turbulence: 0.12, sizeCurve: "expand" })] },
  trapFlames: { label: "Fire trap", category: "environment", layers: [wt({ count: 10, color: 15764028, speed: 2, spread: 0.35, gravity: -0.2, size: 0.075, life: 0.8, height: 0.45, radius: 0.2, rise: 0.62, opacity: 0.85, sizeCurve: "shrink" })] }
};
function it(i, t, e) {
  const s = e.random ?? Math.random, o = (u) => Number.isFinite(u) ? Math.max(0, u) : 1, a = o(e.scale), n = o(e.intensity), r = o(e.speedMultiplier), l = o(e.spreadMultiplier), c = o(e.lifeMultiplier), d = o(e.gravityMultiplier);
  for (const u of ec[t].layers) {
    const p = { opacity: u.opacity, turbulence: u.turbulence * a, sizeCurve: u.sizeCurve, shape: u.shape };
    for (let g = 0; g < Math.min(1e3, Math.round(u.count * n)); g++) {
      const M = s() * Math.PI * 2, S = s() * u.spread * l * u.speed * r * 0.6, k = s() * u.radius * a;
      i.emit(
        e.x + Math.cos(M) * k,
        (e.y ?? 0) + u.height * a,
        e.z + Math.sin(M) * k,
        ((e.dx ?? 0) * u.speed * r + Math.cos(M) * S) * a,
        u.rise * r * (0.75 + s() * 0.5) * a,
        ((e.dz ?? 0) * u.speed * r + Math.sin(M) * S) * a,
        e.color ?? u.color,
        u.size * a * (0.7 + s() * 0.6),
        u.life * c * (0.75 + s() * 0.5),
        u.gravity * d * a,
        p
      );
    }
  }
}
const Zi = {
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
Object.freeze(Object.keys(Zi));
function sc(i) {
  const t = { burning: 0, bleeding: 1, poison: 2, corrosion: 3, paralysis: 4, slow: 5, crippled: 6 };
  return [...new Set(i.filter((s) => s.duration > 0).map((s) => s.kind))].sort((s, o) => (t[s] ?? 10) - (t[o] ?? 10) || s.localeCompare(o)).slice(0, 4).map((s) => ({ kind: s, shape: Zi[s], color: Number.parseInt(On[s].color.slice(1), 16) }));
}
const ic = new Map(Object.keys(Zi).map((i, t) => [i, 2 ** t])), oc = {
  flame: [[0, 1, -0.7, -0.8, 0.7, -0.8]],
  drop: [[0, 1, -0.65, -0.1, 0, -0.9], [0, 1, 0, -0.9, 0.65, -0.1]],
  diamond: [[0, 1, -0.8, 0, 0, -1], [0, 1, 0, -1, 0.8, 0]],
  bolt: [[-0.3, 1, -0.8, -0.1, 0, -0.1], [0, 0.15, 0.75, 0.15, 0.15, -1]],
  cross: [[-0.23, 1, 0.23, 1, 0.23, -1], [-0.23, 1, 0.23, -1, -0.23, -1], [-0.85, 0.22, 0.85, 0.22, 0.85, -0.22], [-0.85, 0.22, 0.85, -0.22, -0.85, -0.22]],
  ward: [[-0.8, 0.75, 0.8, 0.75, 0, -1]],
  wisp: [[-0.7, -0.8, 0.15, -0.45, 0.7, 0.8], [-0.7, -0.8, 0.7, 0.8, -0.2, 0.45]],
  thorn: [[0, 1, -0.65, -1, 0, -0.35], [0, 1, 0, -0.35, 0.65, -1]]
};
function vi(i, t) {
  let e = 0;
  for (const l of t) l.duration > 0 && (e |= ic.get(l.kind) ?? 0);
  let s = i.userData.statusMarks;
  if (s && s.userData.membership === e) return;
  const o = sc(t), a = o.map((l) => l.kind).join("|");
  if (!s && !o.length || (s || (s = new h.Mesh(new h.BufferGeometry(), new h.MeshBasicMaterial({ vertexColors: !0, transparent: !0, opacity: 0.8, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })), s.renderOrder = 3, s.frustumCulled = !1, i.add(s), i.userData.statusMarks = s), s.visible = o.length > 0, s.userData.membership = e, s.userData.signature === a)) return;
  s.userData.signature = a;
  const n = [], r = [];
  for (let l = 0; l < o.length; l++) {
    const c = l * Math.PI / 2 + Math.PI / 4, d = Math.cos(c) * 0.39, u = Math.sin(c) * 0.39, p = new h.Color(o[l].color);
    for (const g of oc[o[l].shape]) for (let M = 0; M < 3; M++)
      n.push(d + g[M * 2] * 0.075, 0.72, u + g[M * 2 + 1] * 0.075), r.push(p.r, p.g, p.b);
  }
  s.geometry.dispose(), s.geometry.setAttribute("position", new h.Float32BufferAttribute(n, 3)), s.geometry.setAttribute("color", new h.Float32BufferAttribute(r, 3)), s.geometry.computeBoundingSphere();
}
function mt(i, t, e) {
  return !Number.isInteger(t) || !Number.isInteger(e) || t < 0 || e < 0 || t >= i.width || e >= i.height ? !1 : i.tiles[e * i.width + t]?.visible === !0;
}
function us(i, t, e, s) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || !Number.isFinite(s) || s < 0 || s > Math.max(i.width, i.height)) return !1;
  const o = Math.ceil(t - s - 0.5), a = Math.floor(t + s + 0.5), n = Math.ceil(e - s - 0.5), r = Math.floor(e + s + 0.5);
  for (let l = n; l <= r; l++) for (let c = o; c <= a; c++) {
    const d = Math.max(0, Math.abs(t - c) - 0.5), u = Math.max(0, Math.abs(e - l) - 0.5);
    if (d * d + u * u <= s * s && !mt(i, c, l)) return !1;
  }
  return !0;
}
function Ye(i, t, e, s, o) {
  const [a, n, r, l] = [t, e, s, o].map(Math.round);
  return !mt(i, a, n) || !mt(i, r, l) ? !1 : Xa(a, n, r, l).every(({ x: c, y: d }) => mt(i, c, d));
}
function ac(i, t) {
  switch (t.type) {
    case "projectile":
    case "zap_fx":
      return Ye(i, t.fromX, t.fromY, t.toX, t.toY);
    case "lightning_arc":
      return t.points.every((e, s) => mt(i, e.x, e.y) && (s === 0 || Ye(i, t.points[s - 1].x, t.points[s - 1].y, e.x, e.y)));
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
      return mt(i, t.x, t.y);
    case "region_fx":
      return t.kind === "gate_down" || t.kind === "gate_broken" || t.kind === "watcher" || mt(i, t.x, t.y);
    case "psyche":
      return t.cue === "silhouette" || t.cue === "shadow" ? mt(i, t.x, t.y) : !0;
    default:
      return !0;
  }
}
function nc(i, t) {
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
const ha = { lights: 16761963, exit: 8176872, chest: 13936428 };
function rc(i, t, e, s, o, a) {
  const n = new h.Group(), r = new h.MeshStandardMaterial({ color: 7037529, roughness: 0.9 }), l = new h.MeshStandardMaterial({ color: 3817286, metalness: 0.7, roughness: 0.42 }), c = new h.MeshStandardMaterial({
    color: ha[i],
    emissive: ha[i],
    emissiveIntensity: e ? 1.4 : s ? 0.35 : 0.03,
    roughness: 0.25
  }), d = (p, g, M, S, k, y = 0) => {
    const f = new h.Mesh(p, g);
    f.position.set(M, S, k), y && (f.rotation.x = y), f.castShadow = !0, f.receiveShadow = !0, n.add(f);
  };
  d(new h.BoxGeometry(0.5, 0.72, 0.06), r, 0, 0.72, 0.03), d(new h.CylinderGeometry(0.16, 0.18, 0.06, 20), l, 0, 0.8, 0.08, Math.PI / 2), d(new h.SphereGeometry(0.105, 18, 12), c, 0, 0.8, 0.09);
  for (const p of [0.42, 1.02]) for (const g of [-0.2, 0.2]) d(new h.CylinderGeometry(0.022, 0.022, 0.03, 8), l, g, p, 0.07, Math.PI / 2);
  for (let p = 0; p < t; p++) d(new h.BoxGeometry(0.06, 0.1, 0.03), c, (p - (t - 1) / 2) * 0.1, 0.52, 0.075);
  i === "chest" && (d(new h.BoxGeometry(0.36, 0.24, 0.16), l, 0, 0.2, 0.09), e ? d(new h.BoxGeometry(0.32, 0.02, 0.18), r, 0, 0.09, 0.25) : d(new h.BoxGeometry(0.05, 0.07, 0.02), c, 0, 0.2, 0.18)), n.rotation.y = Math.atan2(o, a), n.position.set(o * 0.5, 0, a * 0.5);
  const u = new h.Group();
  return u.add(n), u;
}
const Zs = 0.17, ni = () => ({
  light: Ut("cover_stone", "stone", 9079430, { roughness: 0.92 }),
  dark: Ut("cover_stone_dark", "stone", 5987680, { roughness: 0.96 })
}), o0 = () => Ut("cover_iron", "metal", 4936284, { metalness: 0.7, roughness: 0.46 }), Ji = () => ut("cover_moss", () => new h.MeshStandardMaterial({ color: 4874036, roughness: 1 }));
function Le(i) {
  return (t) => {
    const e = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return e - Math.floor(e);
  };
}
function lc(i = 0, t = !1) {
  const e = new h.Group(), s = Le(i), o = Ut("crate_wood", "wood", 8876111, { roughness: 0.9 }), a = Ut("crate_wood_pale", "wood", 10521190, { roughness: 0.88 }), n = Ut("crate_wood_dark", "wood", 5719343, { roughness: 0.93 }), r = ut("crate_gap", () => new h.MeshStandardMaterial({ color: 1380363, roughness: 1 })), l = o0(), c = 0.7, d = 0.62, u = c / 2;
  e.add(b(new h.BoxGeometry(c - 0.07, d - 0.06, c - 0.07), r, [0, d / 2 + 0.02, 0]));
  for (let p = 0; p < 4; p++) {
    const g = p * Math.PI / 2, M = (k, y, f, v, G, O = 0) => {
      e.add(b(k, y, [Math.cos(g) * f + Math.sin(g) * G, v, -Math.sin(g) * f + Math.cos(g) * G], [0, g, O]));
    };
    for (let k = 0; k < 4; k++) {
      const y = p * 4 + k, f = 0.112 + s(y) * 0.012;
      M(new V(c - 0.08, f, 0.03), s(y + 20) > 0.6 ? a : o, 0, 0.12 + k * 0.132, u - 0.03, (s(y + 40) - 0.5) * 0.02);
    }
    for (const k of [0.075, d - 0.035]) M(new V(c - 0.1, 0.075, 0.035), n, 0, k, u - 8e-3);
    const S = Math.atan2(d - 0.22, c - 0.2) * (p % 2 ? 1 : -1);
    M(new V(Math.hypot(d - 0.22, c - 0.2), 0.07, 0.024), n, 0, d / 2 + 0.02, u - 4e-3, S);
    for (const k of [-1, 1]) M(new q(0.013, 8, 6), l, k * 0.21, d / 2 + 0.02 + k * Math.tan(S) * 0.21, u + 9e-3);
    M(new V(0.085, d + 0.01, 0.085), n, u - 0.03, d / 2 + 0.01, u - 0.03);
    for (const k of [0.075, d - 0.05]) M(new V(0.1, 0.1, 0.1), l, u - 0.03, k, u - 0.03);
  }
  for (let p = 0; p < 5; p++)
    e.add(b(new V(0.142, 0.035, c + 0.02), s(p + 60) > 0.5 ? a : o, [(p - 2) * 0.146, d + 0.032 + s(p + 70) * 6e-3, 0], [0, (s(p + 80) - 0.5) * 0.03, 0]));
  for (const p of [-0.22, 0.22]) {
    e.add(b(new V(c, 0.026, 0.08), n, [0, d + 0.06, p]));
    for (let g = 0; g < 5; g++) e.add(b(new q(0.012, 8, 6), l, [(g - 2) * 0.146, d + 0.074, p]));
  }
  if (t) {
    const p = ut("crate_mimic_seam", () => new h.MeshStandardMaterial({ color: 6033167, emissive: 10425878, emissiveIntensity: 0.75, roughness: 0.4 }));
    e.add(b(new h.BoxGeometry(c - 0.02, 0.014, c - 0.02), p, [0, d + 0.01, 0]));
  }
  return Ht(e), e.rotation.y = (s(99) - 0.5) * 0.24, e;
}
function hc(i = 0, t = ni()) {
  const e = new h.Group(), s = Le(i);
  e.add(b(new V(0.74, 0.1, 0.74), t.dark, [0, 0.05, 0])), e.add(b(new V(0.64, 0.07, 0.64), t.light, [0, 0.135, 0])), e.add(b(new dt(0.245, 0.04, 8, 24), t.light, [0, 0.2, 0], [Math.PI / 2, 0, 0]));
  const o = new h.CylinderGeometry(0.215, 0.245, 0.74, 48, 4), a = o.attributes.position;
  for (let n = 0; n < a.count; n++) {
    const r = a.getX(n), l = a.getZ(n), c = 1 - 0.05 * (1 + Math.cos(Math.atan2(l, r) * 12));
    a.setX(n, r * c), a.setZ(n, l * c);
  }
  o.computeVertexNormals(), e.add(b(o, t.light, [0, 0.57, 0])), e.add(b(new Z(0.226, 0.23, 0.018, 24), t.dark, [0, 0.5 + s(1) * 0.12, 0])), e.add(b(new dt(0.215, 0.026, 8, 24), t.dark, [0, 0.93, 0], [Math.PI / 2, 0, 0])), e.add(b(jt([[0.2, 0], [0.22, 0.03], [0.29, 0.08], [0.3, 0.1], [0, 0.1]], 24), t.light, [0, 0.935, 0])), e.add(b(new V(0.64, 0.085, 0.64), t.light, [0, 1.075, 0], [0, (s(2) - 0.5) * 0.06, 0]));
  for (let n = 0; n < 4; n++) {
    const r = s(n + 10) * Math.PI * 2, l = 0.36 + s(n + 20) * 0.08;
    e.add(b(new h.DodecahedronGeometry(0.03 + s(n + 30) * 0.035, 0), n % 2 ? t.dark : t.light, [Math.cos(r) * l, 0.025, Math.sin(r) * l], [r, r * 2, 0]));
  }
  return Ht(e), e;
}
const cc = 0.56;
function dc(i = 0) {
  const t = new h.Group(), e = Le(i), s = o0(), o = ut("brazier_coal", () => new h.MeshStandardMaterial({ color: 1840402, roughness: 1 })), a = ut("brazier_hot", () => new h.MeshStandardMaterial({ color: 14239759, emissive: 16081679, emissiveIntensity: 1.3, roughness: 0.8 }));
  t.add(b(jt([[0, 0], [0.1, 0.01], [0.2, 0.06], [0.27, 0.15], [0.29, 0.2], [0.265, 0.2], [0.24, 0.14], [0, 0.1]], 28), s, [0, 0.36, 0])), t.add(b(new dt(0.28, 0.018, 8, 28), s, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 3; n++) {
    const r = n / 3 * Math.PI * 2 + 0.4, l = (c, d) => [Math.cos(r) * c, d, Math.sin(r) * c];
    t.add(at(s, l(0.3, 0.02), l(0.15, 0.26), 0.02, 0.022)), t.add(at(s, l(0.15, 0.26), l(0.27, 0.5), 0.022, 0.018)), t.add(b(new q(0.034, 12, 8), s, l(0.3, 0.03))), t.add(b(new q(0.028, 12, 8), s, l(0.292, 0.58)));
  }
  t.add(b(new dt(0.17, 0.013, 8, 24), s, [0, 0.24, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 16; n++) {
    const r = n * 2.4, l = 0.055 * Math.sqrt(n), c = 0.045 + e(n) * 0.02;
    t.add(b(new h.DodecahedronGeometry(c, 0), n % 3 === 0 ? o : a, [Math.cos(r) * l, 0.575 - l * 0.22, Math.sin(r) * l], [r, n, 0]));
  }
  return Ht(t), t;
}
function uc(i = ni()) {
  const t = new h.Group(), e = Ut("mirror_bronze", "metal", 9728058, { metalness: 0.76, roughness: 0.36 }), s = ut("mirror_glass", () => new h.MeshStandardMaterial({
    color: 13622760,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 8246268,
    emissiveIntensity: 0.14
  }));
  t.add(b(new V(0.68, 0.1, 0.68), i.dark, [0, 0.05, 0])), t.add(b(new h.CylinderGeometry(0.29, 0.33, 0.08, 8), i.light, [0, 0.14, 0], [0, Math.PI / 8, 0]));
  const o = new h.CylinderGeometry(0.235, 0.235, 0.84, 8, 1).toNonIndexed();
  o.computeVertexNormals(), t.add(b(o, s, [0, 0.6, 0], [0, Math.PI / 8, 0]));
  for (let a = 0; a < 8; a++) {
    const n = (a + 0.5) / 8 * Math.PI * 2;
    t.add(b(new V(0.034, 0.86, 0.034), e, [Math.cos(n) * 0.237, 0.6, Math.sin(n) * 0.237], [0, -n, 0]));
  }
  for (const a of [0.2, 0.6, 1.02]) {
    const n = a === 0.6 ? 0.245 : 0.27;
    t.add(b(new h.CylinderGeometry(n, n, a === 0.6 ? 0.03 : 0.055, 8), e, [0, a, 0], [0, Math.PI / 8, 0]));
  }
  return t.add(b(jt([[0.24, 0], [0.2, 0.05], [0.07, 0.1], [0.05, 0.13], [0, 0.13]], 24), e, [0, 1.045, 0])), t.add(b(new q(0.055, 14, 10), s, [0, 1.21, 0])), Ht(t), t;
}
function pc(i = 0, t = ni()) {
  const e = new h.Group(), s = Le(i), o = 0.055;
  for (const l of [-0.24, 0.24]) {
    const c = (l < 0 ? -0.12 : 0.14) + (s(l < 0 ? 1 : 2) - 0.5) * 0.12;
    for (const [d, u] of [[-0.46, c - 8e-3], [c + 8e-3, 0.46]])
      e.add(b(new V(u - d, Zs - o, 0.44), t.dark, [(d + u) / 2, (Zs - o) / 2, l]));
  }
  const a = new h.Group(), n = (s(3) - 0.5) * 0.2, r = (l, c, d, u, p) => {
    const g = s(p + 10) * 0.01;
    a.add(b(
      new V(c - l - 0.014, o, u - d - 0.014),
      s(p + 20) > 0.7 ? t.dark : t.light,
      [(l + c) / 2, Zs - o / 2 - g, (d + u) / 2],
      [(s(p + 30) - 0.5) * 0.014, 0, (s(p + 40) - 0.5) * 0.014]
    ));
  };
  r(-0.485, 0.485, -0.485, -0.02, 0), r(-0.485, n, -0.02, 0.485, 1), r(n, 0.485, -0.02, 0.485, 2), Ht(a), a.rotation.y = Math.floor(s(4) * 4) * (Math.PI / 2), e.add(a);
  for (let l = 0; l < 6; l++) {
    const c = s(l + 50) * Math.PI * 2, d = 0.47 / Math.max(Math.abs(Math.cos(c)), Math.abs(Math.sin(c))), u = [Math.cos(c) * d, 0.02, Math.sin(c) * d];
    l < 3 ? e.add(b(new h.DodecahedronGeometry(0.026 + s(l + 60) * 0.022, 0), t.light, u, [c, l, 0])) : e.add(b(new q(0.07 + s(l + 60) * 0.03, 10, 6), Ji(), u, [0, c, 0], [1.2, 0.35, 0.9]));
  }
  return Ht(e), e;
}
function fc(i = 0, t = ni()) {
  const e = new h.Group(), s = Le(i), o = ut("basin_water", () => new h.MeshStandardMaterial({ color: 1785161, roughness: 0.12, metalness: 0.25 })), a = ut("basin_deep", () => new h.MeshBasicMaterial({ color: 330511, transparent: !0, opacity: 0.55, depthWrite: !1 }));
  e.add(b(new h.CircleGeometry(0.37, 32), o, [0, 0.014, 0], [-Math.PI / 2, 0, 0])), e.add(b(new h.CircleGeometry(0.23, 28), a, [0, 0.018, 0], [-Math.PI / 2, 0, 0]));
  const n = 11;
  for (let r = 0; r < n; r++) {
    const l = r / n * Math.PI * 2, c = 0.21 + s(r) * 0.025;
    e.add(b(new V(c, 0.05 + s(r + 20) * 0.014, 0.1), s(r + 40) > 0.65 ? t.dark : t.light, [Math.sin(l) * 0.405, 0.022, Math.cos(l) * 0.405], [0, l + (s(r + 60) - 0.5) * 0.08, 0]));
  }
  for (let r = 0; r < 3; r++) {
    const l = s(r + 80) * Math.PI * 2;
    e.add(b(new q(0.05, 10, 6), Ji(), [Math.cos(l) * 0.4, 0.045, Math.sin(l) * 0.4], [0, l, 0], [1.4, 0.35, 0.9]));
  }
  return Ht(e), e;
}
function mc(i, t, e, s, o, a, n, r) {
  const l = s + Math.cos(r) * a * 0.18, c = o + Math.sin(r) * a * 0.18;
  i.add(at(e, [s, 0, o], [l, a, c], n * 0.3, n * 0.2, 8));
  const d = [Math.sin(r) * 0.22, 0, -Math.cos(r) * 0.22];
  i.add(b(jt([[n * 0.2, 0], [n * 0.92, -n * 0.1], [n, 0], [n * 0.88, n * 0.32], [n * 0.5, n * 0.6], [0, n * 0.7]], 16), t, [l, a, c], d));
}
function gc(i = 0) {
  const t = new h.Group(), e = Le(i), s = ut("fungus_cap", () => new h.MeshStandardMaterial({ color: 3844541, emissive: 2282478, emissiveIntensity: 0.62, roughness: 0.5 })), o = ut("fungus_stem", () => new h.MeshStandardMaterial({ color: 11127238, emissive: 1400437, emissiveIntensity: 0.4, roughness: 0.8 }));
  for (let a = 0; a < 7; a++) {
    const n = a * 2.4 + i, r = 0.075 * Math.sqrt(a);
    mc(t, s, o, Math.cos(n) * r, Math.sin(n) * r, 0.24 - a * 0.024 + e(a) * 0.05, 0.085 - a * 6e-3 + e(a + 9) * 0.015, n);
  }
  for (let a = 0; a < 3; a++) t.add(b(new q(0.09, 10, 6), Ji(), [Math.cos(a * 2.1 + i) * 0.12, 8e-3, Math.sin(a * 2.1 + i) * 0.12], void 0, [1.3, 0.3, 1]));
  return Ht(t), t;
}
function wc(i = 0) {
  const t = new h.Group(), e = Le(i), s = ut("puff_sac", () => new h.MeshStandardMaterial({ color: 14271626, emissive: 12158232, emissiveIntensity: 0.26, roughness: 0.75 })), o = ut("puff_wart", () => new h.MeshStandardMaterial({ color: 9399092, roughness: 0.9 })), a = ut("puff_vent", () => new h.MeshStandardMaterial({ color: 3088656, roughness: 1 })), n = [[0, 0, 0.17], [0.2, 0.09, 0.105], [-0.14, 0.17, 0.09], [0.04, -0.2, 0.075]];
  for (const [r, [l, c, d]] of n.entries()) {
    const u = d * (0.92 + e(r) * 0.16);
    t.add(b(jt([[0, 0], [u * 0.45, 0], [u * 0.6, u * 0.25], [u, u * 0.85], [u * 0.9, u * 1.35], [u * 0.5, u * 1.7], [u * 0.2, u * 1.76]], 20), s, [l, 0, c])), t.add(b(new Z(u * 0.24, u * 0.2, u * 0.1, 12), a, [l, u * 1.75, c]));
    const p = d > 0.1 ? 9 : 5;
    for (let g = 0; g < p; g++) {
      const M = g / p * Math.PI * 2 + r, S = g % 2 ? 1.3 : 0.95, k = u * (g % 2 ? 0.9 : 0.98);
      t.add(b(new q(u * 0.12, 8, 6), o, [l + Math.cos(M) * k, u * S, c + Math.sin(M) * k]));
    }
  }
  return Ht(t), t;
}
const yc = -0.44, ca = Math.PI * 0.48, Pi = 3, Bs = 1.02, ps = 0.86;
function Mc(i, t) {
  const e = new Te(), s = t ? 0.33 : 0.29;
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
function xc(i, t) {
  const e = ze(t * 17 + (i === "boss" ? 5 : i === "locked" ? 11 : 0)), s = i === "boss", o = new Te(), a = new Te(), n = Bs / 2 + 0.02, r = 0.44;
  o.add(new h.BoxGeometry(ps - 0.02, Bs - 0.03, 0.03), [r, n, 0]);
  const l = Array.from({ length: 5 }, (k, y) => 1 + (e(y) - 0.5) * 0.36), c = l.reduce((k, y) => k + y, 0);
  let d = r - ps / 2;
  l.forEach((k, y) => {
    const f = k / c * ps, v = e(y + 10) * 0.022;
    o.add(bt(f - 8e-3, Bs - v, 0.074 + e(y + 20) * 0.012, 0.012, 1, y * 3 + t), [d + f / 2, n + v / 2, 0]), d += f;
  });
  for (const k of [0.16, 0.9]) o.add(bt(ps - 0.05, 0.085, 0.118, 0.012, 1, k * 10), [r, k, 0], [0, 0, (e(k * 50) - 0.5) * 0.012]);
  const u = 0.58, p = ps - 0.16;
  o.add(bt(Math.hypot(u, p), 0.07, 0.106, 0.012, 1, 40), [r, 0.53, 0], [0, 0, Math.atan2(u, p)]);
  const g = s ? [0.27, 0.53, 0.79] : [0.29, 0.77], M = s ? 0.085 : 0.06;
  for (const k of g) {
    a.add(bt(0.68, M, 0.132, 8e-3), [0.36, k, 0]), a.add(bt(M * 0.95, M * 0.95, 0.13, 8e-3), [0.71, k, 0], [0, 0, Math.PI / 4]), a.add(new h.CylinderGeometry(0.026, 0.026, M + 0.05, 6), [0, k, 0.04]);
    for (const y of [0.14, 0.38, 0.62])
      for (const f of [-1, 1]) a.add(new h.ConeGeometry(0.021, 0.018, 4), [y, k, f * 0.073], [f * Math.PI / 2, 0, 0]);
  }
  if (a.add(bt(0.085, 0.16, 0.128, 0.01), [0.77, 0.53, 0]), i === "wood") for (const k of [-1, 1]) a.add(new h.TorusGeometry(0.044, 0.01, 5, 10), [0.77, 0.5, k * 0.078], [k * -0.16, 0, 0]);
  let S = null;
  if (i === "locked") {
    a.add(bt(0.84, 0.07, 0.17, 0.01), [r, 0.53, 0]);
    for (const k of [-1, 1]) a.add(new h.TorusGeometry(0.05, 0.013, 5, 6, Math.PI), [r, 0.55, k * 0.105]);
    S = new Te(), S.add(bt(0.165, 0.15, 0.26, 0.022), [r, 0.475, 0]);
    for (const k of [-1, 1]) a.add(new h.BoxGeometry(0.034, 0.062, 0.012), [r, 0.468, k * 0.132]);
  } else if (s) {
    a.add(bt(0.07, Bs - 0.06, 0.126, 0.01), [r, n, 0]), S = new Te();
    for (const k of [-1, 1])
      a.add(new h.CylinderGeometry(0.18, 0.2, 0.03, 8), [r, 0.53, k * 0.078], [k * Math.PI / 2, 0, 0]), S.add(new h.OctahedronGeometry(0.115, 0).scale(1, 1.3, 0.4), [r, 0.53, k * 0.1]);
  }
  return { frame: Mc(e, s), wood: o.done(), iron: a.done(), lock: S?.done() ?? null };
}
const da = /* @__PURE__ */ new Map();
function bc(i, t) {
  const e = ze(t * 23 + 3), s = new Te();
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
const ua = /* @__PURE__ */ new Map(), Sc = (i) => ut(`door_dressing_${i}`, () => i === "sewers" ? new h.MeshStandardMaterial({ color: 5073717, roughness: 1 }) : i === "prison" ? new h.MeshStandardMaterial({ color: 9062954, roughness: 0.85, metalness: 0.3 }) : i === "caves" ? new h.MeshStandardMaterial({ color: 9141232, emissive: 5981656, emissiveIntensity: 0.55, roughness: 0.25 }) : i === "metropolis" ? new h.MeshStandardMaterial({ color: 14199103, roughness: 0.35, metalness: 0.6, emissive: 7031312, emissiveIntensity: 0.25 }) : new h.MeshStandardMaterial({ color: 16742954, emissive: 16730640, emissiveIntensity: 1.2, roughness: 0.6 }));
function vc(i, t = 0, e, s) {
  const o = (Math.floor(t) % Pi + Pi) % Pi, a = `${i}${o}`;
  let n = da.get(a);
  n || da.set(a, n = xc(i, o));
  const r = i === "boss", l = r ? Ut("door_wood_boss", "wood", 7034188, { roughness: 0.78, emissive: 2364948, emissiveIntensity: 0.26 }) : i === "locked" ? Ut("door_wood_locked", "wood", 9662024, { roughness: 0.8, emissive: 2234126, emissiveIntensity: 0.22 }) : Ut("door_wood", "wood", 11043416, { roughness: 0.8, emissive: 2497040, emissiveIntensity: 0.24 }), c = Ut("door_iron", "metal", 7699850, { metalness: 0.52, roughness: 0.44, emissive: 1777704, emissiveIntensity: 0.22 }), d = new h.Group();
  if (d.add(new h.Mesh(n.frame, e ?? Ut("door_stone", "stone", 10462120, { roughness: 0.85, emissive: 1580066, emissiveIntensity: 0.2 }))), s) {
    const p = `${s}${o}`;
    let g = ua.get(p);
    g || ua.set(p, g = bc(s, o)), d.add(new h.Mesh(g, Sc(s)));
  }
  const u = new h.Group();
  if (u.position.x = yc, u.add(new h.Mesh(n.wood, l), new h.Mesh(n.iron, c)), n.lock) {
    const p = r ? ut("door_seal", () => new h.MeshStandardMaterial({ color: 16281969, emissive: 14427686, emissiveIntensity: 1.1, roughness: 0.3 })) : ut("door_brass", () => new h.MeshStandardMaterial({ color: 14724424, emissive: 11817737, emissiveIntensity: 0.4, metalness: 0.55, roughness: 0.36 }));
    u.add(new h.Mesh(n.lock, p));
  }
  return d.add(u), { root: d, hinge: u };
}
function Pc() {
  const i = new Te();
  i.add(new h.BoxGeometry(0.32, 0.46, 0.03), [0, 0.01, 0.02]).tint(0, 1316634);
  let t = i.count;
  for (const s of [-1, 1])
    i.add(bt(0.075, 0.23, 0.115, 0.012), [s * 0.192, -0.125, 0]), i.add(bt(0.085, 0.2, 0.115, 0.012), [s * 0.19, 0.095, 0]), i.add(bt(0.1, 0.15, 0.115, 0.012), [s * 0.142, 0.235, 0], [0, 0, s * 0.72]);
  i.add(bt(0.11, 0.13, 0.135, 0.014, 0.8), [0, 0.285, 0]), i.add(bt(0.5, 0.075, 0.17, 0.014), [0, -0.265, 0.02]), i.tint(t, 9278102), t = i.count, i.add(new h.CylinderGeometry(0.022, 0.026, 0.11, 7), [0.06, -0.175, 0.07]), i.add(new h.CylinderGeometry(0.03, 0.05, 0.018, 7), [0.06, -0.222, 0.06]), i.tint(t, 12168588);
  const e = i.done();
  return e.userData.shared = !1, e;
}
function H(i, t, e = 0.85, s = 0, o = {}) {
  return ut(`npc_${i}`, () => Ua(new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s, ...o }), 11056320, 0.26));
}
function Vt(i, t, e = 1.6) {
  return ut(`npc_glow_${i}`, () => {
    const s = new h.MeshStandardMaterial({ color: t, emissive: t, emissiveIntensity: e, roughness: 0.4 });
    return s.userData.noAo = !0, s;
  });
}
function ae(i) {
  const t = new h.Group(), e = i.h ?? 0.62, s = i.w ?? 0.15, o = i.hem ?? 0.22, a = i.hunch ?? 0, n = i.sleeve ?? i.coat;
  t.add(
    b(
      vs(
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
  ), t.add(b(new q(s * 0.98, 16, 10), i.coat, [0, e - 0.03, -a * 0.2], void 0, [1.05, 0.45, 0.78]));
  const r = e + 0.14;
  t.add(b(new q(0.092, 16, 12), i.skin, [0, r, a], void 0, [0.92, 1.05, 0.96]));
  const l = [s + 0.01, e - 0.04, 0], c = i.raiseR ? [s + 0.07, e - 0.14, 0.1] : [s + 0.04, e - 0.22, 0.05], d = i.raiseR ? [s + 0.08, e - 0.08, 0.2] : [s + 0.02, e - 0.34, 0.15], u = [-s - 0.01, e - 0.04, 0], p = [-s - 0.04, e - 0.22, 0.05], g = [-s - 0.02, e - 0.34, 0.15];
  return t.add(at(n, l, c, 0.048, 0.042), at(n, c, d, 0.042, 0.05)), t.add(at(n, u, p, 0.048, 0.042), at(n, p, g, 0.042, 0.05)), t.add(b(new q(0.034, 10, 8), i.skin, d), b(new q(0.034, 10, 8), i.skin, g)), { body: t, headY: r, handR: d, handL: g };
}
function Be(i, t, e, s, o = 0.034, a = 0.012) {
  i.add(b(new q(a, 8, 6), s, [o, t, e]), b(new q(a, 8, 6), s, [-o, t, e]));
}
function pa(i, t, e, s = 8e-3) {
  return at(i, t, e, s, s * 0.4, 5);
}
function Nt(i, t, e = [], s = 0.62) {
  const o = new h.Group();
  return o.name = `npc:${i}`, o.add(Ha(s)), Ht(t.body, e), o.add(t.body), o.userData.idle = !0, oe(o);
}
function to(i, t) {
  i.userData.glow = t, i.userData.glowBaseScale = t.scale.clone();
}
function kc(i, t) {
  const e = i.userData.glow, s = i.userData.glowBaseScale;
  e && s && e.scale.copy(s).multiplyScalar(t);
}
function a0() {
  const i = H("drowned_coat", 2502703, 0.62), t = H("drowned_skin", 8227974, 0.55), e = ae({ coat: i, skin: t, h: 0.6, w: 0.14, hem: 0.2, hunch: 0.05, raiseR: !0, folds: 6 }), s = e.body, o = e.headY, a = H("drowned_hat", 1711902, 0.55);
  s.add(b(jt([[0.2, -0.02], [0.17, 0], [0.1, 0.012], [0.085, 0.02]], 22), a, [0, o + 0.07, 0.05], [0.12, 0, 0])), s.add(b(jt([[0.085, 0], [0.08, 0.07], [0.06, 0.1], [1e-3, 0.105]], 18), a, [0, o + 0.08, 0.04], [0.12, 0, 0])), Be(s, o + 0, 0.13, Vt("drowned_eye", 10477768, 1.3), 0.03, 0.01);
  const n = H("drowned_weed", 3099184, 0.7);
  for (let M = 0; M < 7; M++) {
    const S = -1.2 + M * 0.4, k = Math.sin(S) * 0.18, y = Math.cos(S) * 0.18 + 0.04;
    s.add(pa(n, [k, o + 0.06, y], [k * 1.05, o - 0.08 - M % 3 * 0.05, y * 1.04]));
  }
  for (let M = 0; M < 5; M++) {
    const S = -0.14 + M * 0.07;
    s.add(pa(n, [S, 0.56, -0.06 - Math.abs(S) * 0.3], [S * 1.1, 0.36 - M % 2 * 0.08, -0.1]));
  }
  s.add(b(new dt(0.15, 0.014, 6, 24), H("drowned_rope", 5917236, 0.95), [0, 0.32, 0], [Math.PI / 2, 0, 0], [1, 0.88, 1]));
  const r = H("drowned_pole", 3812642, 0.9), [l, , c] = e.handR;
  s.add(at(r, [l, 0.02, c], [l, 1.18, c], 0.017, 0.013));
  const d = H("drowned_iron", 3947062, 0.5, 0.65);
  s.add(b(new dt(0.06, 9e-3, 6, 14, Math.PI * 1.2), d, [l + 0.055, 1.17, c], [0, 0, Math.PI * 0.85]));
  const u = new h.Group();
  u.position.set(l + 0.11, 1, c);
  for (const M of $i(d, [0, 0.17, 0], [0, 0.08, 0], 0.012, 3e-3)) u.add(M);
  u.add(b(new Tt(0.055, 0.04, 6), d, [0, 0.07, 0])), u.add(b(new Z(0.05, 0.045, 0.012, 6), d, [0, -0.045, 0]));
  for (let M = 0; M < 4; M++) {
    const S = M / 4 * Math.PI * 2 + Math.PI / 4;
    u.add(at(d, [Math.cos(S) * 0.045, -0.04, Math.sin(S) * 0.045], [Math.cos(S) * 0.048, 0.05, Math.sin(S) * 0.048], 5e-3));
  }
  u.add(
    b(
      new Z(0.04, 0.038, 0.085, 10),
      ut("npc_drowned_glass", () => {
        const M = new h.MeshStandardMaterial({ color: 12568736, transparent: !0, opacity: 0.35, roughness: 0.15, depthWrite: !1 });
        return M.userData.noAo = !0, M;
      }),
      [0, 0, 0]
    )
  );
  const p = b(new q(0.022, 10, 8), Vt("drowned_flame", 14205040, 2.4), [0, -5e-3, 0], void 0, [1, 1.5, 1]);
  u.add(p), s.add(u);
  const g = Nt("Drowned Lamplighter", e, [u]);
  return to(g, p), g.add(
    b(
      new h.CircleGeometry(0.3, 20),
      ut("npc_drowned_puddle", () => {
        const M = new h.MeshStandardMaterial({ color: 1712678, transparent: !0, opacity: 0.5, roughness: 0.05, metalness: 0.2, depthWrite: !1 });
        return M.userData.noAo = !0, M;
      }),
      [0.03, 6e-3, 0.04],
      [-Math.PI / 2, 0, 0],
      [1.2, 0.85, 1]
    )
  ), g;
}
function Ic() {
  const i = H("rod_robe", 3814214, 0.88), t = H("rod_skin", 12098176, 0.75), e = ae({ coat: i, skin: t, h: 0.64, w: 0.14, hem: 0.21, folds: 9 }), s = e.body, o = e.headY;
  s.add(b(new q(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), i, [0, o + 0.02, -0.02], [-0.35, 0, 0], [1, 1.1, 1.1])), s.add(b(new Tt(0.05, 0.12, 10), i, [0, o + 0.1, -0.12], [-1.1, 0, 0])), Be(s, o + 5e-3, 0.08, H("rod_eye", 1118481, 0.3), 0.03, 9e-3), s.add(b(new Tt(0.05, 0.12, 10), H("rod_beard", 9210244, 0.95), [0, o - 0.08, 0.07], [Math.PI + 0.25, 0, 0]));
  const a = H("rod_leather", 4863012, 0.8);
  s.add(b(new V(0.03, 0.5, 0.02), a, [0, 0.47, 0.11], [0.2, 0, 0.62])), s.add(b(new Z(0.05, 0.045, 0.32, 12), a, [0.04, 0.56, -0.16], [0.25, 0, -0.35])), [12730636, 959977, 8141549, 6660877].forEach((M, S) => {
    const k = 0.04 + (S - 1.5) * 0.018;
    s.add(at(H("rod_wood", 5980976, 0.7), [k + 0.02, 0.66, -0.2], [k + 0.1, 0.86, -0.25], 7e-3, 6e-3)), s.add(b(new q(0.012, 8, 6), Vt(`rod_tip_${S}`, M, 0.9), [k + 0.1, 0.865, -0.25]));
  });
  const [r, l, c] = e.handR;
  s.add(at(H("rod_wood", 5980976, 0.7), [r - 0.02, l - 0.02, c - 0.02], [r + 0.05, l + 0.2, c + 0.1], 9e-3, 7e-3)), s.add(b(new q(0.018, 10, 8), Vt("rod_live", 9684477, 1.8), [r + 0.05, l + 0.21, c + 0.1]));
  const d = H("rod_iron", 4934479, 0.45, 0.75), [u, p, g] = e.handL;
  s.add(b(new dt(0.04, 0.012, 6, 14), d, [u, p + 0.05, g - 0.03], [Math.PI / 2 - 0.4, 0, 0]));
  for (const M of $i(d, [u, p + 0.02, g - 0.03], [u - 0.02, p - 0.12, g - 0.02], 0.016, 4e-3)) s.add(M);
  return Nt("Exiled Rodwright", e);
}
function Cc() {
  const i = new h.Group(), t = H("ogre_skin", 7305813, 0.78), e = H("ogre_apron", 4861984, 0.82), s = H("ogre_cloth", 3947059, 0.95);
  i.add(at(s, [0.11, 0, 0], [0.12, 0.32, 0], 0.075, 0.08), at(s, [-0.11, 0, 0], [-0.12, 0.32, 0], 0.075, 0.08)), i.add(b(new V(0.13, 0.06, 0.18), H("ogre_boot", 2760986, 0.8), [0.11, 0.03, 0.03]), b(new V(0.13, 0.06, 0.18), H("ogre_boot", 2760986, 0.8), [-0.11, 0.03, 0.03])), i.add(b(new q(0.26, 20, 14), t, [0, 0.55, 0.02], void 0, [1.05, 1, 0.9])), i.add(b(new q(0.22, 18, 12), t, [0, 0.78, -0.02], void 0, [1.25, 0.8, 0.9])), i.add(b(jt([[0.27, 0], [0.275, 0.2], [0.25, 0.42], [0.18, 0.55]], 24, -Math.PI * 0.42, Math.PI * 0.84), e, [0, 0.33, 0.03])), i.add(b(new V(0.12, 0.08, 0.02), H("ogre_soot", 2365972, 0.9), [0.06, 0.45, 0.28], [-0.15, 0, 0]));
  const o = 0.98;
  i.add(b(new q(0.12, 16, 12), t, [0, o, 0.08], void 0, [1.05, 0.95, 1])), i.add(b(new V(0.2, 0.04, 0.08), t, [0, o + 0.04, 0.16], [0.25, 0, 0])), Be(i, o + 0.01, 0.19, Vt("ogre_eye", 16757575, 0.6), 0.045, 0.012);
  const a = H("ogre_tusk", 15260864, 0.45);
  i.add(b(new Tt(0.018, 0.07, 8), a, [0.045, o - 0.06, 0.18], [-0.3, 0, -0.2]), b(new Tt(0.018, 0.07, 8), a, [-0.045, o - 0.06, 0.18], [-0.3, 0, 0.2])), i.add(at(t, [0.28, 0.84, 0], [0.36, 0.6, 0.06], 0.085, 0.07), at(t, [0.36, 0.6, 0.06], [0.3, 0.5, 0.2], 0.07, 0.065)), i.add(at(t, [-0.28, 0.84, 0], [-0.36, 0.6, 0.04], 0.085, 0.07), at(t, [-0.36, 0.6, 0.04], [-0.38, 0.4, 0.1], 0.07, 0.065)), i.add(b(new q(0.07, 12, 10), t, [0.3, 0.5, 0.2]), b(new q(0.07, 12, 10), t, [-0.38, 0.38, 0.1]));
  const n = H("ogre_haft", 4863782, 0.85), r = H("ogre_steel", 5592924, 0.4, 0.8);
  i.add(at(n, [0.3, 0.42, 0.22], [0.3, 0.92, 0], 0.022, 0.02)), i.add(b(new V(0.22, 0.11, 0.11), r, [0.3, 0.96, -0.02], [0.45, 0, 0])), i.add(b(new Z(0.075, 0.08, 0.1, 14), e, [-0.37, 0.47, 0.08], [0.2, 0, -0.1]));
  const l = new h.Group();
  l.position.set(-0.42, 0, 0.32), l.add(b(new V(0.16, 0.12, 0.12), r, [0, 0.06, 0])), l.add(b(new V(0.09, 0.1, 0.07), r, [0, 0.16, 0])), l.add(b(new V(0.26, 0.07, 0.12), r, [0.02, 0.24, 0])), l.add(b(new Tt(0.05, 0.12, 10), r, [0.2, 0.24, 0], [0, 0, -Math.PI / 2])), l.add(b(new q(0.014, 6, 5), Vt("ogre_ember", 16742954, 2.2), [-0.03, 0.28, 0.02])), l.add(b(new q(0.01, 6, 5), Vt("ogre_ember", 16742954, 2.2), [0.04, 0.28, -0.02])), i.add(l);
  const c = Nt("Ogre Smith", { body: i }, [l], 0.9);
  return c.userData.glow = null, c;
}
function Tc() {
  const i = H("broker_coat", 2824748, 0.6), t = H("broker_skin", 10259066, 0.7), e = ae({ coat: i, skin: t, h: 0.7, w: 0.13, hem: 0.17, folds: 5 }), s = e.body, o = e.headY, a = H("broker_gold", 13214282, 0.3, 0.85);
  s.add(b(new V(0.012, 0.6, 0.012), a, [0.035, 0.36, 0.125], [0.12, 0, 0])), s.add(b(new V(0.012, 0.6, 0.012), a, [-0.035, 0.36, 0.125], [0.12, 0, 0])), s.add(b(new V(0.07, 0.22, 0.02), H("broker_vest", 7020330, 0.55), [0, 0.56, 0.125]));
  const n = H("broker_mask", 15327958, 0.25);
  s.add(b(new q(0.088, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), n, [0, o, 0.018], [Math.PI / 2 - 0.1, 0, 0], [0.98, 0.6, 1.08]));
  const r = H("broker_ink", 1708050, 0.4);
  s.add(b(new dt(0.04, 7e-3, 6, 16, Math.PI * 0.9), r, [0, o - 0.022, 0.085], [0, 0, Math.PI * 1.05], [1.2, 0.8, 1])), s.add(b(new V(0.03, 6e-3, 0.01), r, [0.033, o + 0.025, 0.088], [0, 0, -0.25]), b(new V(0.03, 6e-3, 0.01), r, [-0.033, o + 0.025, 0.088], [0, 0, 0.25]));
  const l = H("broker_hat", 1380373, 0.5);
  s.add(b(new Z(0.13, 0.13, 0.012, 22), l, [0, o + 0.08, 0])), s.add(b(new Z(0.078, 0.072, 0.17, 20), l, [0, o + 0.17, 0])), s.add(b(new Z(0.074, 0.074, 0.025, 20), a, [0, o + 0.105, 0]));
  const [c, d, u] = e.handR;
  s.add(at(H("broker_cane", 1709078, 0.35, 0.2), [c + 0.02, 0, u + 0.06], [c, d + 0.02, u], 9e-3, 0.011)), s.add(b(new q(0.026, 12, 10), a, [c, d + 0.04, u])), s.add(b(new q(0.05, 12, 10), H("broker_purse", 4864546, 0.8), [-0.15, 0.32, 0.06], void 0, [1, 1.2, 0.8])), s.add(b(new q(0.014, 8, 6), a, [-0.15, 0.38, 0.1]));
  const [p, g, M] = e.handL;
  return s.add(b(new Z(0.02, 0.02, 4e-3, 14), a, [p, g + 0.04, M + 0.02], [Math.PI / 2, 0, 0.3])), Nt("Grinning Broker", e);
}
function _c() {
  const i = H("sluice_oilskin", 4147758, 0.42), t = H("sluice_skin", 12753532, 0.75), e = ae({ coat: i, skin: t, h: 0.58, w: 0.17, hem: 0.23, folds: 5 }), s = e.body, o = e.headY;
  s.add(b(jt([[0.1, 0], [0.098, 0.05], [0.075, 0.09], [1e-3, 0.1]], 18), i, [0, o + 0.04, -0.01], [-0.12, 0, 0])), s.add(b(jt([[0.19, -0.035], [0.15, -0.012], [0.1, 0], [0.09, 5e-3]], 22), i, [0, o + 0.045, -0.04], [-0.28, 0, 0], [1, 1, 1.18])), Be(s, o + 5e-3, 0.086, H("sluice_eye", 1118481, 0.3), 0.032, 9e-3), s.add(b(new q(0.06, 12, 8), H("sluice_beard", 7031346, 0.95), [0, o - 0.06, 0.06], void 0, [1.1, 0.8, 0.8]));
  const a = H("sluice_rubber", 2040609, 0.35);
  s.add(b(new Z(0.24, 0.235, 0.14, 24), a, [0, 0.07, 0])), s.add(b(new dt(0.175, 0.02, 6, 24), H("sluice_belt", 3811868, 0.7), [0, 0.34, 0], [Math.PI / 2, 0, 0])), s.add(b(new V(0.05, 0.04, 0.02), H("sluice_brass", 11897402, 0.35, 0.8), [0, 0.34, 0.18]));
  const n = H("sluice_iron", 4867136, 0.5, 0.7), [r, l, c] = e.handR;
  return s.add(at(n, [r, l, c], [r - 0.08, l + 0.5, c - 0.3], 0.016)), s.add(at(n, [r - 0.16, l + 0.5, c - 0.3], [r + 0, l + 0.5, c - 0.3], 0.014)), s.add(b(new V(0.05, 0.05, 0.05), n, [r + 5e-3, l - 0.03, c + 0.02])), s.add(b(new dt(0.035, 6e-3, 6, 14), n, [-0.17, 0.3, 0.08], [0, 1.2, 0])), Nt("Sluice Warden", e);
}
function zc() {
  const i = H("widow_dress", 1512474, 0.7), t = H("widow_skin", 13351080, 0.7), e = ae({ coat: i, skin: t, h: 0.6, w: 0.12, hem: 0.24, folds: 11 }), s = e.body, o = e.headY, a = ut("npc_widow_veil", () => Ua(new h.MeshStandardMaterial({ color: 854799, transparent: !0, opacity: 0.78, depthWrite: !1, roughness: 0.9, side: h.DoubleSide }), 11056320, 0.2));
  s.add(b(vs([[0.16, o - 0.2], [0.12, o - 0.05], [0.1, o + 0.06], [0.04, o + 0.11]], 9, 0.012, 22), a)), s.add(b(new Z(0.06, 0.07, 0.03, 16), i, [0, o + 0.1, 0])), s.add(b(new dt(0.075, 0.012, 6, 20), H("widow_lace", 4867664, 0.95), [0, 0.6, 0.01], [Math.PI / 2, 0, 0])), s.add(b(new q(0.016, 10, 8), H("widow_cameo", 14207152, 0.4), [0, 0.55, 0.12], void 0, [1, 1.2, 0.5]));
  const n = H("widow_iron", 5985356, 0.45, 0.75);
  s.add(b(new dt(0.05, 7e-3, 6, 16), n, [-0.13, 0.32, 0.12], [0.3, 0.6, 0]));
  for (let p = 0; p < 3; p++) s.add(b(new V(0.012, 0.07, 6e-3), n, [-0.13 + (p - 1) * 0.03, 0.26, 0.15], [0, 0, (p - 1) * 0.3]));
  const [r, l, c] = e.handR;
  s.add(b(new Z(0.04, 0.035, 0.012, 14), n, [r - 0.06, l + 0.02, c + 0.04])), s.add(b(new Z(0.014, 0.016, 0.06, 10), H("widow_wax", 15261896, 0.6), [r - 0.06, l + 0.055, c + 0.04]));
  const d = b(new q(0.012, 8, 6), Vt("widow_flame", 16760944, 2.6), [r - 0.06, l + 0.1, c + 0.04], void 0, [1, 1.7, 1]);
  s.add(d);
  const u = Nt("Turnkey's Widow", e, [d]);
  return to(u, d), u;
}
function Dc() {
  const i = H("carto_coat", 4864554, 0.88), t = H("carto_skin", 13149318, 0.75), e = ae({ coat: i, skin: t, h: 0.58, w: 0.14, hem: 0.19, hunch: 0.06, folds: 7 }), s = e.body, o = e.headY;
  s.add(b(jt([[0.1, 0], [0.095, 0.04], [0.06, 0.07], [1e-3, 0.075]], 18), H("carto_cap", 2898490, 0.9), [0, o + 0.05, 0.05], [0.15, 0, 0.1])), s.add(at(H("carto_quill", 15262416, 0.6), [0.07, o + 0.08, 0.02], [0.16, o + 0.24, -0.08], 6e-3, 0.014, 6));
  const a = H("carto_brass", 11570506, 0.35, 0.8);
  s.add(b(new dt(0.02, 4e-3, 6, 14), a, [0.03, o + 0.01, 0.14]), b(new dt(0.02, 4e-3, 6, 14), a, [-0.03, o + 0.01, 0.14])), s.add(b(new q(0.07, 12, 8), H("carto_hair", 11841188, 0.95), [0, o - 0.02, 0], void 0, [1.3, 0.55, 1.1]));
  const n = H("carto_leather", 6177064, 0.8);
  s.add(b(new V(0.24, 0.26, 0.12), n, [0, 0.5, -0.17], [0.15, 0, 0]));
  for (let g = 0; g < 3; g++) s.add(b(new Z(0.03, 0.03, 0.32, 12), H("carto_case", 3812386, 0.6), [-0.07 + g * 0.07, 0.72, -0.2], [0.2, 0, 0.12 * (g - 1)]));
  s.add(b(new V(0.03, 0.4, 0.015), n, [0.09, 0.48, 0.05], [0.1, 0, 0]), b(new V(0.03, 0.4, 0.015), n, [-0.09, 0.48, 0.05], [0.1, 0, 0]));
  const r = H("carto_paper", 14207136, 0.9, 0, { side: h.DoubleSide }), [l, c, d] = e.handR, [u, , p] = e.handL;
  return s.add(b(new h.PlaneGeometry(Math.abs(l - u) + 0.04, 0.16), r, [(l + u) / 2, c + 0.03, (d + p) / 2 + 0.03], [-0.9, 0, 0])), s.add(b(new Z(0.018, 0.018, 0.17, 10), r, [l + 0.02, c + 0.03, d + 0.03], [0.67, 0, 0])), s.add(b(new V(0.05, 4e-3, 0.04), H("carto_ink", 7027242, 0.9), [l - 0.08, c + 0.05, d + 0.05], [-0.9, 0, 0.3])), Nt("Lost Cartographer", e);
}
function Ac() {
  const i = H("fencer_coat", 5919824, 0.75), t = H("fencer_skin", 11049616, 0.7), e = ae({ coat: i, skin: t, h: 0.66, w: 0.13, hem: 0.18, folds: 6, raiseR: !0 }), s = e.body, o = e.headY, a = H("fencer_hair", 14209736, 0.9);
  s.add(b(new q(0.096, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [0, o + 0.02, -0.02], [-0.5, 0, 0], [1.05, 1, 1.15])), s.add(at(a, [0, o + 0.02, -0.09], [0, o - 0.16, -0.13], 0.03, 0.012, 8));
  for (const d of [-0.05, 0.05]) s.add(at(a, [d, o + 0.06, 0.03], [d * 1.6, o - 0.04, 0.02], 0.016, 6e-3, 6));
  s.add(b(new V(6e-3, 0.05, 4e-3), H("fencer_scar", 7023146, 0.7), [0.046, o - 0.04, 0.077], [0, 0, 0.3])), Be(s, o + 5e-3, 0.085, Vt("fencer_eye", 16752736, 0.5), 0.03, 9e-3), s.add(b(vs([[0.16, 0.3], [0.15, 0.45], [0.13, 0.62]], 5, 0.02, 18), H("fencer_cape", 2761762, 0.85), [-0.04, 0, -0.03], [0, 0.4, 0], [0.8, 1, 0.9]));
  for (let d = 0; d < 5; d++) {
    const u = 1.6 + d * 0.35;
    s.add(b(new q(9e-3, 6, 5), Vt("fencer_ember", 16738858, 2), [-0.04 + Math.cos(u) * 0.13, 0.3, Math.sin(u) * -0.12]));
  }
  s.add(b(new Z(0.07, 0.085, 0.07, 18, 1, !0), i, [0, 0.69, 0])), s.add(b(new dt(0.14, 0.018, 6, 24), H("fencer_sash", 8003359, 0.7), [0, 0.38, 0], [Math.PI / 2 + 0.15, 0, 0]));
  const n = H("fencer_steel", 13159634, 0.22, 0.9), [r, l, c] = e.handR;
  return s.add(b(new dt(0.035, 5e-3, 6, 14, Math.PI * 1.3), n, [r, l + 0.02, c + 0.02], [0, Math.PI / 2, 0])), s.add(at(n, [r, l + 0.02, c + 0.02], [r - 0.08, l + 0.62, c + 0.28], 6e-3, 3e-3, 6)), s.add(b(new q(0.016, 8, 6), n, [r + 5e-3, l - 0.04, c - 0.01])), Nt("Ashen Fencing Master", e);
}
function Gc() {
  const i = H("lamp_coat", 3881562, 0.62), t = H("lamp_skin", 10519664, 0.7), e = ae({ coat: i, skin: t, h: 0.6, w: 0.135, hem: 0.18, folds: 6 }), s = e.body, o = e.headY, a = H("lamp_brass", 11569726, 0.35, 0.8);
  s.add(b(new V(0.03, 0.5, 0.012), a, [0, 0.4, 0.13], [0.1, 0, 0.6])), s.add(b(new Z(0.1, 0.09, 0.05, 18), H("lamp_collar", 2763072, 0.6), [0, o - 0.08, 0])), s.add(b(new q(0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), H("lamp_cap", 2302522, 0.7), [0, o + 0.03, -0.01], [-0.25, 0, 0])), s.add(b(new Z(0.018, 0.018, 6e-3, 12), a, [0, o + 0.07, 0.075], [Math.PI / 2 - 0.3, 0, 0]));
  const [n, r, l] = e.handR, c = H("lamp_pole", 3811868, 0.6);
  s.add(at(c, [n + 0.02, 0, l + 0.02], [n - 0.03, r + 0.55, l - 0.04], 8e-3, 7e-3)), s.add(b(new Z(4e-3, 0.026, 0.05, 12), a, [n - 0.033, r + 0.58, l - 0.045]));
  const [d, u, p] = e.handL;
  return s.add(b(new V(0.07, 0.09, 0.07), H("lamp_glass", 1844528, 0.15, 0.1), [d, u - 0.07, p + 0.02])), s.add(b(new Z(0.045, 0.045, 0.012, 12), a, [d, u - 0.02, p + 0.02])), s.add(b(new Z(0.045, 0.045, 0.012, 12), a, [d, u - 0.12, p + 0.02])), s.add(b(new dt(0.022, 4e-3, 6, 12), a, [d, u, p + 0.02])), Nt("Court Lamplighter", e);
}
function Rc() {
  const i = H("scribe_robe", 4867136, 0.8), t = H("scribe_skin", 9402472, 0.7), e = ae({ coat: i, skin: t, h: 0.64, w: 0.13, hem: 0.2, folds: 7 }), s = e.body, o = e.headY, a = H("scribe_ember", 16747066, 0.4, 0, { emissive: 16738842, emissiveIntensity: 1.2 });
  s.add(b(new dt(0.09, 0.03, 8, 16), H("scribe_hood", 3617327, 0.85), [0, o - 0.06, -0.03], [Math.PI / 2 + 0.3, 0, 0])), s.add(b(new Z(0.2, 0.2, 0.02, 20), H("scribe_ash", 2762018, 0.95), [0, 0.03, 0])), s.add(at(H("scribe_quill", 15261904, 0.6), [0.07, o + 0.02, -0.01], [0.11, o + 0.13, -0.05], 4e-3, 0.012, 6));
  const [n, r, l] = e.handR, [c, , d] = e.handL, u = (n + c) / 2, p = Math.max(l, d) + 0.05, g = H("scribe_cover", 3808788, 0.7), M = H("scribe_page", 14207920, 0.9);
  return s.add(b(new V(0.12, 0.012, 0.15), g, [u - 0.06, r, p], [0, 0, 0.25])), s.add(b(new V(0.12, 0.012, 0.15), g, [u + 0.06, r, p], [0, 0, -0.25])), s.add(b(new V(0.1, 0.01, 0.13), M, [u - 0.055, r + 0.012, p], [0, 0, 0.25])), s.add(b(new V(0.1, 0.01, 0.13), M, [u + 0.055, r + 0.012, p], [0, 0, -0.25])), s.add(b(new V(6e-3, 6e-3, 0.13), a, [u + 0.1, r + 0.035, p], [0, 0, -0.25])), Nt("Ember Scribe", e);
}
const Fc = {
  "Court Lamplighter": Gc,
  "Ember Scribe": Rc,
  "Drowned Lamplighter": a0,
  "Exiled Rodwright": Ic,
  "Ogre Smith": Cc,
  "Grinning Broker": Tc,
  "Sluice Warden": _c,
  "Turnkey's Widow": zc,
  "Lost Cartographer": Dc,
  "Ashen Fencing Master": Ac
};
function Lc(i) {
  return (Fc[i] ?? a0)();
}
function Bc() {
  const i = new h.Group(), t = H("prisoner_rags", 7036492, 0.95), e = H("prisoner_skin", 12163710, 0.8), s = H("prisoner_iron", 4671050, 0.45, 0.75);
  i.add(at(t, [0.08, 0.04, -0.12], [0.08, 0.05, 0.08], 0.045), at(t, [-0.08, 0.04, -0.12], [-0.08, 0.05, 0.08], 0.045)), i.add(at(t, [0.08, 0.06, 0.08], [0.06, 0.24, -0.02], 0.05, 0.055), at(t, [-0.08, 0.06, 0.08], [-0.06, 0.24, -0.02], 0.05, 0.055)), i.add(b(vs([[0.13, 0.2], [0.12, 0.3], [0.1, 0.44], [0.05, 0.48]], 6, 0.02, 18), t, [0, 0, 0.02], [0.35, 0, 0])), i.add(b(new q(0.08, 14, 10), e, [0, 0.52, 0.16], void 0, [0.92, 1.05, 0.96])), i.add(b(new q(0.08, 12, 8), H("prisoner_hair", 3024416, 0.95), [0, 0.55, 0.14], void 0, [1.05, 0.8, 1.05])), i.add(at(e, [0.1, 0.42, 0.1], [0.04, 0.27, 0.2], 0.032, 0.028), at(e, [-0.1, 0.42, 0.1], [-0.04, 0.27, 0.2], 0.032, 0.028)), i.add(b(new dt(0.034, 0.012, 6, 14), s, [0.035, 0.27, 0.2], [0, Math.PI / 2, 0]), b(new dt(0.034, 0.012, 6, 14), s, [-0.035, 0.27, 0.2], [0, Math.PI / 2, 0])), i.add(b(new Z(0.05, 0.06, 0.03, 12), s, [0, 0.015, 0.36])), i.add(b(new dt(0.04, 0.01, 6, 14), s, [0, 0.05, 0.36], [0, 0, 0]));
  for (const a of $i(s, [0, 0.06, 0.34], [0, 0.25, 0.21], 0.018, 5e-3)) i.add(a);
  const o = Nt("prisoner", { body: i }, [], 0.5);
  return o.userData.idle = !1, o;
}
function Ec() {
  const i = new h.Group(), t = H("explorer_cloth", 5991246, 0.92), e = H("explorer_leather", 7031342, 0.85), s = H("explorer_skin", 13148803, 0.8), o = H("explorer_bandage", 12143176, 0.9);
  i.add(at(t, [0.08, 0.05, 0], [0.09, 0.05, 0.3], 0.05, 0.045), at(t, [-0.08, 0.05, 0], [-0.06, 0.2, 0.16], 0.05, 0.045)), i.add(at(t, [-0.06, 0.2, 0.16], [-0.06, 0.04, 0.3], 0.045, 0.04)), i.add(b(new dt(0.052, 0.018, 6, 12), o, [0.085, 0.05, 0.16], [0, 0, Math.PI / 2])), i.add(b(vs([[0.13, 0.04], [0.13, 0.16], [0.11, 0.32], [0.05, 0.38]], 6, 0.02, 16), e, [0, 0, -0.04], [-0.3, 0, 0])), i.add(b(new V(0.26, 0.22, 0.14), H("explorer_pack", 4864552, 0.9), [0, 0.16, -0.2], [-0.2, 0, 0])), i.add(b(new q(0.075, 14, 10), s, [0, 0.44, -0.1], void 0, [0.92, 1.05, 0.96])), i.add(b(new q(0.08, 12, 8), H("explorer_hood", 4147767, 0.95), [0, 0.47, -0.12], void 0, [1.1, 0.9, 1.1])), i.add(at(s, [0.11, 0.32, -0.02], [0.09, 0.12, 0.14], 0.03, 0.026), at(s, [-0.11, 0.32, -0.02], [-0.2, 0.08, 0.06], 0.03, 0.026));
  const a = H("explorer_lamp", 9071931, 0.5, 0.6);
  i.add(b(new Z(0.04, 0.05, 0.1, 8), a, [0.28, 0.05, 0.08])), i.add(b(new q(0.03, 8, 6), new h.MeshBasicMaterial({ color: 16761963 }), [0.28, 0.12, 0.08]));
  const n = Nt("explorer", { body: i }, [], 0.5);
  return n.userData.idle = !1, n;
}
const fa = {
  quartermaster: { coat: 5913898, sleeve: 8017460, apron: 9071172, beard: 9077880, hat: 3811870, band: 9054750, feather: 13123626, ledger: 5971738, bearded: !0, head: "hat", tool: "ledger", lamp: 16761963, glow: 1.8 },
  armorer: { coat: 3879728, sleeve: 9267794, apron: 2826523, beard: 3810328, hat: 2761762, band: 14251839, feather: 14251839, ledger: 4868688, bearded: !0, head: "bald", tool: "hammer", lamp: 16747068, glow: 2.1 },
  alchemist: { coat: 3099194, sleeve: 4154192, apron: 12170382, beard: 14210244, hat: 2504749, band: 7319164, feather: 7319164, ledger: 3099194, bearded: !1, head: "cap", tool: "flask", lamp: 10350760, glow: 1.6 },
  arcanist: { coat: 3813212, sleeve: 5325692, apron: 2761284, beard: 13618144, hat: 2761284, band: 13938794, feather: 9404374, ledger: 3813212, bearded: !0, head: "circlet", tool: "orb", lamp: 12166911, glow: 1.9 },
  curio: { coat: 7221043, sleeve: 9192e3, apron: 11568958, beard: 2760214, hat: 13214286, band: 4161414, feather: 4161414, ledger: 7221043, bearded: !0, head: "turban", tool: "idol", lamp: 16765562, glow: 1.8 },
  peddler: { coat: 7036741, sleeve: 8220754, apron: 5529663, beard: 10721926, hat: 4999733, band: 5529663, feather: 10135646, ledger: 5529663, bearded: !0, head: "hood", tool: "staff", lamp: 16761963, glow: 1.6 },
  archivist: { coat: 3360602, sleeve: 4612216, apron: 2766658, beard: 14867920, hat: 2766658, band: 13219978, feather: 15260864, ledger: 3360602, bearded: !1, head: "cap", tool: "scroll", lamp: 16769710, glow: 2 },
  lampless: { coat: 1512735, sleeve: 2038826, apron: 1052438, beard: 1512735, hat: 1183769, band: 2893888, feather: 2893888, ledger: 1052438, bearded: !1, head: "hood", tool: "none", lamp: 7301808, glow: 0.5 }
};
function Oc(i, t, e, s) {
  const o = H(`merchant_hat_${e}`, t.hat, 0.85), a = H(`merchant_band_${e}`, t.band, 0.5);
  switch (t.head) {
    case "cap":
      i.add(b(new Z(0.075, 0.1, 0.07, 18), o, [0, s + 0.085, -5e-3])), i.add(b(new dt(0.098, 0.01, 6, 22), a, [0, s + 0.055, 0], [Math.PI / 2, 0, 0]));
      break;
    case "hood":
      i.add(b(new q(0.125, 16, 12), o, [0, s + 0.03, -0.035], void 0, [1, 1.12, 0.95])), i.add(b(new dt(0.1, 0.018, 8, 22), o, [0, s + 0.01, 0.045]));
      break;
    case "circlet":
      i.add(b(new dt(0.095, 9e-3, 6, 24), H("merchant_circlet", t.band, 0.3, 0.85), [0, s + 0.05, 0], [Math.PI / 2, 0, 0])), i.add(b(new q(0.017, 10, 8), Vt("merchant_circlet_gem", t.lamp, 1.2), [0, s + 0.055, 0.095]));
      break;
    case "turban":
      for (const [n, r] of [[0.06, 0.092], [0.09, 0.08], [0.115, 0.055]]) i.add(b(new dt(r, 0.028, 8, 24), o, [0, s + n, 0], [Math.PI / 2 + 0.12, 0, 0]));
      i.add(b(new q(0.02, 10, 8), a, [0, s + 0.09, 0.105]));
      break;
    default:
      i.add(b(new dt(0.093, 0.013, 6, 22), a, [0, s + 0.045, 0], [Math.PI / 2, 0, 0]));
  }
}
function Wc(i, t, e, s, o) {
  const a = H("merchant_wood", 5914664, 0.85), n = H("merchant_steel", 9146264, 0.35, 0.8), r = H("merchant_gold", 13936188, 0.3, 0.85);
  switch (t) {
    case "hammer":
      i.add(at(a, [e, s - 0.06, o], [e, s + 0.14, o + 0.03], 0.011)), i.add(b(new V(0.11, 0.055, 0.055), n, [e, s + 0.15, o + 0.03], [0.15, 0.3, 0]));
      break;
    case "flask":
      i.add(b(new q(0.045, 14, 10), Vt("merchant_flask", 8380556, 0.7), [e, s + 0.02, o + 0.03])), i.add(b(new Z(0.014, 0.018, 0.05, 10), H("merchant_glass", 13625564, 0.2), [e, s + 0.075, o + 0.03])), i.add(b(new Z(0.017, 0.017, 0.018, 8), a, [e, s + 0.105, o + 0.03]));
      break;
    case "orb":
      i.add(b(new dt(0.04, 7e-3, 6, 20), r, [e, s + 0.015, o + 0.03], [Math.PI / 2, 0, 0])), i.add(b(new q(0.042, 16, 12), Vt("merchant_orb", 10521855, 1.1), [e, s + 0.05, o + 0.03]));
      break;
    case "idol":
      i.add(b(new V(0.05, 0.02, 0.05), a, [e, s + 0.01, o + 0.03])), i.add(b(new Z(0.014, 0.028, 0.08, 10), r, [e, s + 0.055, o + 0.03])), i.add(b(new q(0.02, 10, 8), r, [e, s + 0.11, o + 0.03]));
      break;
    case "staff":
      i.add(at(a, [e, 0.02, o + 0.02], [e, s + 0.3, o + 0.02], 0.012)), i.add(b(new q(0.05, 12, 10), H("merchant_bundle", 9071172, 0.9), [e, s + 0.26, o - 0.03], void 0, [1.1, 0.85, 1]));
      break;
    case "scroll":
      i.add(b(new V(0.12, 4e-3, 0.13), H("merchant_page", 15260864, 0.9), [e + 0.04, s + 0.03, o + 0.03], [0.5, 0, 0.05]));
      for (const l of [-0.065, 0.065]) i.add(b(new Z(0.011, 0.011, 0.15, 8), a, [e + 0.04, s + 0.033 - l * 0.48, o + 0.03 + l * 0.88], [0, 0, Math.PI / 2]));
      break;
  }
}
function Vc(i = "quartermaster") {
  const t = fa[i] ?? fa.quartermaster, e = H(`merchant_coat_${i}`, t.coat, 0.82), s = H("merchant_skin", 12884602, 0.75), o = ae({ coat: e, skin: s, h: 0.6, w: 0.17, hem: 0.24, folds: 7, sleeve: H(`merchant_sleeve_${i}`, t.sleeve, 0.85) }), a = o.body, n = o.headY, r = H(`merchant_apron_${i}`, t.apron, 0.7);
  a.add(b(new V(0.2, 0.34, 0.02), r, [0, 0.3, 0.2], [0.18, 0, 0])), a.add(b(new V(0.1, 0.06, 0.02), H("merchant_pocket", 7032624, 0.75), [0, 0.24, 0.225], [0.18, 0, 0])), a.add(b(new dt(0.19, 0.018, 6, 26), H("merchant_belt", 3022872, 0.6), [0, 0.44, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]));
  const l = H("merchant_gold", 13936188, 0.3, 0.85);
  a.add(b(new q(0.016, 8, 6), l, [0, 0.44, 0.17])), a.add(b(new q(0.055, 12, 10), H("merchant_purse", 4863522, 0.85), [0.18, 0.36, 0.04], void 0, [1, 1.25, 0.85]));
  const c = H(`merchant_beard_${i}`, t.beard, 0.95);
  if (t.bearded && a.add(b(new q(0.07, 12, 10), c, [0, n - 0.06, 0.05], void 0, [1.1, 1.05, 0.8])), a.add(b(new q(0.022, 8, 6), s, [0, n, 0.09])), Be(a, n + 0.025, 0.08, H("merchant_eye", 1709072, 0.4), 0.032, 0.01), t.head === "hat") {
    const v = H(`merchant_hat_${i}`, t.hat, 0.8);
    a.add(b(new Z(0.17, 0.17, 0.014, 24), v, [0, n + 0.07, 0])), a.add(b(new Z(0.08, 0.095, 0.09, 20), v, [0, n + 0.12, 0])), a.add(b(new Z(0.097, 0.097, 0.02, 20), H(`merchant_band_${i}`, t.band, 0.6), [0, n + 0.09, 0])), a.add(at(H(`merchant_feather_${i}`, t.feather, 0.7), [-0.08, n + 0.1, -0.02], [-0.16, n + 0.26, -0.1], 0.016, 4e-3, 6));
  } else Oc(a, t, i, n);
  const [d, u, p] = o.handL;
  t.tool === "ledger" ? (a.add(b(new V(0.12, 0.016, 0.09), H(`merchant_ledger_${i}`, t.ledger, 0.7), [d + 0.04, u + 0.03, p + 0.03], [0.5, 0, 0.1])), a.add(b(new V(0.11, 8e-3, 0.08), H("merchant_page", 15260864, 0.9), [d + 0.04, u + 0.042, p + 0.03], [0.5, 0, 0.1]))) : Wc(a, t.tool, d, u, p);
  const [g, M, S] = o.handR, k = H("merchant_brass", 10517050, 0.4, 0.7);
  a.add(at(k, [g, M, S], [g, M - 0.08, S], 4e-3)), a.add(b(new Z(0.035, 0.04, 0.012, 10), k, [g, M - 0.08, S])), a.add(b(new Z(0.04, 0.04, 0.012, 10), k, [g, M - 0.17, S]));
  const y = b(new Z(0.03, 0.034, 0.075, 10), Vt(`merchant_lamp_${i}`, t.lamp, t.glow), [g, M - 0.125, S]), f = Nt(Wn[i]?.name ?? "Dungeon Merchant", o, [y], 0.7);
  return o.body.add(y), to(f, y), f;
}
const ma = /* @__PURE__ */ new Map();
function Nc(i, t) {
  if (typeof document > "u") return null;
  const e = `${i}:${t ?? ""}`, s = ma.get(e);
  if (s) return s;
  const o = document.createElement("canvas");
  o.width = 128, o.height = 64;
  const a = o.getContext("2d");
  if (!a) return null;
  a.fillStyle = t ? "#f2d27a" : "#e9dcbc", a.fillRect(0, 0, 128, 64), a.strokeStyle = "#5b3a1e", a.lineWidth = 5, a.strokeRect(3, 3, 122, 58), a.fillStyle = "#2a1a0e", a.textAlign = "center", a.textBaseline = "middle", a.font = "bold 34px sans-serif", t ? (a.fillText(`${i}g`, 64, 40), a.font = "bold 18px sans-serif", a.fillStyle = "#8a2a1e", a.fillText(`${t}g`, 64, 15), a.fillRect(40, 14, 48, 3)) : a.fillText(`${i}g`, 64, 34);
  const n = new h.CanvasTexture(o);
  return n.colorSpace = h.SRGBColorSpace, ma.set(e, n), n;
}
function Ei(i) {
  const t = { "Old Brigid": [5200710, 13223099], Tallow: [7031348, 3811870], "Brother Corin": [5919048, 8018488], Mirella: [4867683, 2103322] }[i] ?? [5919048, 3811870], e = H(`camper_cloak_${t[0]}`, t[0], 0.92), s = H("camper_skin", 12424308, 0.78), o = ae({ coat: e, skin: s, h: 0.55, w: 0.14, hem: 0.21, folds: 9, hunch: 0.05 }), a = o.body, n = o.headY;
  a.add(b(new q(0.096, 14, 10), H(`camper_hair_${t[1]}`, t[1], 0.95), [0, n + 0.025, 0.025], void 0, [1.02, 0.92, 0.95])), a.add(b(new dt(0.1, 0.035, 8, 20), e, [0, n - 0.1, 0.01], [Math.PI / 2.3, 0, 0], [1.15, 1, 1])), a.add(b(new Z(0.075, 0.075, 0.32, 12), H("camper_roll", 8219212, 0.95), [0, 0.44, -0.16], [0, 0, Math.PI / 2]));
  for (const r of [-0.09, 0.09]) a.add(b(new dt(0.077, 0.01, 6, 16), H("camper_strap", 3351834, 0.8), [r, 0.44, -0.16], [0, Math.PI / 2, 0]));
  return Be(a, n + 0.012, 0.135, H("camper_eye", 1709330, 0.4)), Nt(`camper ${i}`, o);
}
const ee = 0.34;
function $c(i, t, e = 0, s = !1) {
  const o = new h.Group();
  o.name = "shop:stall";
  const a = H("stall_wood", 7031342, 0.88), n = H("stall_wood_dark", 4862496, 0.9), r = [8006186, 2771562, 3824170, 6965786], l = s ? H("stall_cloth_show", 3809098, 0.8) : H(`stall_cloth_${e % r.length}`, r[e % r.length], 0.95);
  if (s) {
    const d = H("stall_gilt", 13936970, 0.35);
    o.add(b(new V(0.56, 0.01, 0.56), d, [0, ee + 1e-3, 0]), b(new V(0.52, 0.02, 0.016), d, [0, ee - 0.115, 0.258]));
  }
  o.add(b(new V(0.7, 0.05, 0.56), a, [0, ee - 0.025, 0]));
  for (const d of [-1, 1]) for (const u of [-1, 1]) o.add(b(new V(0.05, ee - 0.05, 0.05), n, [d * 0.3, (ee - 0.05) / 2, u * 0.22]));
  o.add(b(new V(0.62, 0.02, 0.05), n, [0, 0.1, 0.22]), b(new V(0.62, 0.02, 0.05), n, [0, 0.1, -0.22])), o.add(b(new V(0.5, 0.012, 0.5), l, [0, ee + 4e-3, 0], void 0, i === void 0 ? [0.85, 1, 0.7] : void 0)), o.add(b(new V(0.5, 0.12, 0.012), l, [0, ee - 0.06, 0.255]));
  const c = i !== void 0 ? Nc(i, t) : null;
  if (c) {
    const d = new h.Mesh(new h.PlaneGeometry(0.34, 0.17), new h.MeshBasicMaterial({ map: c }));
    d.position.set(0.14, ee + 0.09, 0.2), d.rotation.x = -0.5, o.add(d), o.add(b(new V(0.02, 0.1, 0.015), n, [0.14, ee + 0.04, 0.17], [-0.5, 0, 0]));
  }
  return o;
}
function Uc(i, t) {
  const e = new h.Group();
  e.name = "shop:rug";
  const s = H("shop_rug", 5907490, 0.98), o = H("shop_rug_trim", 11569722, 0.9);
  return e.add(b(new V(i, 0.012, t), s, [0, 8e-3, 0])), e.add(b(new V(i - 0.2, 0.014, t - 0.2), o, [0, 9e-3, 0])), e.add(b(new V(i - 0.3, 0.016, t - 0.3), s, [0, 0.01, 0])), e;
}
const Ae = -1;
class Ft extends h.InstancedMesh {
  constructor(e, s, o) {
    super(e, s, o);
    x(this, "capacity");
    /** Instances drawn by the last pack (for the performance panel and tests). */
    x(this, "drawn", 0);
    x(this, "logicalMatrix");
    x(this, "logicalColor", null);
    x(this, "packedMatrix");
    x(this, "packedColor", null);
    /** Bounding radius of the geometry around the instance origin. */
    x(this, "radius");
    x(this, "lastMatrixVersion", -1);
    x(this, "lastColorVersion", -1);
    x(this, "lastVp", new Float64Array(16));
    x(this, "swapped", !1);
    x(this, "hiddenForDraw", !1);
    /** What each slot was last placed as; NaN = never placed. See place(). */
    x(this, "placed");
    x(this, "moved", !1);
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
    for (let S = 0; S < 16; S++) if (this.lastVp[S] !== o[S]) {
      n = !1;
      break;
    }
    if (n && this.lastMatrixVersion === this.logicalMatrix.version && this.lastColorVersion === a && (!this.logicalColor || this.packedColor)) return;
    this.lastVp.set(o), this.lastMatrixVersion = this.logicalMatrix.version, this.lastColorVersion = a;
    const r = this.logicalMatrix.array, l = this.packedMatrix.array, c = this.logicalColor ? this.logicalColor.array : null;
    c && (!this.packedColor || this.packedColor.array.length !== c.length) && (this.packedColor = new h.InstancedBufferAttribute(new Float32Array(c.length), 3), this.packedColor.setUsage(h.DynamicDrawUsage));
    const d = this.packedColor ? this.packedColor.array : null, u = Math.abs(o[0]) + Math.abs(o[4]) + Math.abs(o[8]), p = Math.abs(o[1]) + Math.abs(o[5]) + Math.abs(o[9]), g = Math.abs(o[3]) + Math.abs(o[7]) + Math.abs(o[11]);
    let M = 0;
    for (let S = 0; S < this.capacity; S++) {
      const k = S * 16, y = r[k + 13];
      if (y < -5) continue;
      const f = r[k] * r[k] + r[k + 1] * r[k + 1] + r[k + 2] * r[k + 2];
      if (f < 1e-4) continue;
      const v = r[k + 4] * r[k + 4] + r[k + 5] * r[k + 5] + r[k + 6] * r[k + 6];
      if (v < 1e-4) continue;
      const G = r[k + 8] * r[k + 8] + r[k + 9] * r[k + 9] + r[k + 10] * r[k + 10];
      if (G < 1e-4) continue;
      const O = r[k + 12], w = r[k + 14], C = this.radius * Math.sqrt(Math.max(f, v, G)), I = o[0] * O + o[4] * y + o[8] * w + o[12], D = o[1] * O + o[5] * y + o[9] * w + o[13], R = o[3] * O + o[7] * y + o[11] * w + o[15] + C * g;
      if (R <= 0) continue;
      const j = R * (1 + s), W = C * u, $ = C * p;
      if (I - W > j || I + W < -j || D - $ > j || D + $ < -j) continue;
      const Y = M * 16;
      for (let X = 0; X < 16; X++) l[Y + X] = r[k + X];
      c && d && (d[M * 3] = c[S * 3], d[M * 3 + 1] = c[S * 3 + 1], d[M * 3 + 2] = c[S * 3 + 2]), M++;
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
const ki = new h.Matrix4();
function ga(i) {
  i.instanceMatrix.needsUpdate = !0, i.boundingSphere = null, i.boundingBox = null;
}
function wa(i, t, e) {
  t.updateMatrixWorld(), ki.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), i.updateMatrixWorld(), Ma(i.matrixWorld) || ki.multiply(i.matrixWorld);
  const s = [];
  for (const o of i.children)
    !(o instanceof Ft) || !o.visible || Ma(o.matrix) && (o.pack(ki, e), o.begin(), s.push(o));
  return s;
}
function ya(i) {
  for (const t of i) t.end();
}
function Ma(i) {
  const t = i.elements;
  return t[0] === 1 && t[5] === 1 && t[10] === 1 && t[15] === 1 && t[1] === 0 && t[2] === 0 && t[3] === 0 && t[4] === 0 && t[6] === 0 && t[7] === 0 && t[8] === 0 && t[9] === 0 && t[11] === 0 && t[12] === 0 && t[13] === 0 && t[14] === 0;
}
const xa = {
  sewers: { rubble: 0.1, moss: 0.2, damp: 0.16, puddle: 0.05, roots: 0.06, web: 0.25, shackle: 0, bones: 0.02, mossHex: 4151860, rootHex: 3877920, stoneHex: 6975606 },
  prison: { rubble: 0.12, moss: 0.05, damp: 0.12, puddle: 0.03, roots: 0.02, web: 0.45, shackle: 0.07, bones: 0.05, mossHex: 4280634, rootHex: 3483935, stoneHex: 6581108 },
  caves: { rubble: 0.2, moss: 0.12, damp: 0.1, puddle: 0.04, roots: 0.1, web: 0.2, shackle: 0, bones: 0.03, mossHex: 4743226, rootHex: 4075042, stoneHex: 7235165 },
  metropolis: { rubble: 0.1, moss: 0.03, damp: 0.05, puddle: 0.02, roots: 0.02, web: 0.35, shackle: 0, bones: 0.02, mossHex: 4871744, rootHex: 3812642, stoneHex: 6973042 },
  halls: { rubble: 0.15, moss: 0, damp: 0, puddle: 0, roots: 0.07, web: 0.3, shackle: 0.02, bones: 0.06, mossHex: 3815984, rootHex: 1840402, stoneHex: 5914950 }
};
function Et(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
let bs = null;
function Hc() {
  if (bs) return bs;
  try {
    return jc();
  } catch {
    return null;
  }
}
function jc() {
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
      const l = a[r], c = a[r + 1], d = e + Math.cos(l) * n, u = s + Math.sin(l) * n, p = e + Math.cos(c) * n, g = s + Math.sin(c) * n, M = e + Math.cos((l + c) / 2) * n * 0.9, S = s + Math.sin((l + c) / 2) * n * 0.9;
      t.moveTo(d, u), t.quadraticCurveTo(M, S, p, g);
    }
    t.stroke();
  }
  return bs = new h.CanvasTexture(i), bs.colorSpace = h.SRGBColorSpace, bs;
}
function Xc() {
  const i = document.createElement("canvas");
  i.width = 8, i.height = 64;
  const t = i.getContext("2d");
  if (!t) return null;
  const e = t.createLinearGradient(0, 0, 0, 64);
  return e.addColorStop(0, "#fff"), e.addColorStop(0.55, "#999"), e.addColorStop(1, "#000"), t.fillStyle = e, t.fillRect(0, 0, 8, 64), new h.CanvasTexture(i);
}
function Yc() {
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
  ), e = Kc(i, t);
  return i.dispose(), t.dispose(), e;
}
function Kc(i, t) {
  const e = i.index ? i.toNonIndexed() : i, s = t.index ? t.toNonIndexed() : t, o = new h.BufferGeometry();
  for (const a of ["position", "normal", "uv"]) {
    const n = e.getAttribute(a), r = s.getAttribute(a), l = new Float32Array(n.array.length + r.array.length);
    l.set(n.array, 0), l.set(r.array, n.array.length), o.setAttribute(a, new h.BufferAttribute(l, n.itemSize));
  }
  return e !== i && e.dispose(), s !== t && s.dispose(), o;
}
const Es = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function qc(i, t) {
  const e = xa[i.region] ?? xa.sewers, s = i.width, o = i.height, a = i.depth, n = /* @__PURE__ */ new Map();
  t.forEach((I, D) => n.set(I.y * s + I.x, D));
  const r = (I, D) => I < 0 || D < 0 || I >= s || D >= o ? null : i.tiles[D * s + I].type, l = (I, D) => {
    const R = r(I, D);
    return R === E.Wall || R === E.DoorSecret;
  }, c = (I, D) => {
    for (let R = -2; R <= 2; R++) for (let j = -2; j <= 2; j++) if (r(I + j, D + R) === E.Water) return !0;
    return !1;
  }, d = new h.Object3D(), u = () => (d.updateMatrix(), d.matrix.clone()), p = new h.Color(e.stoneHex), g = (I, D, R, j, W = 0.22) => I.clone().multiplyScalar(1 - W / 2 + Et(D, R, a, j) * W), M = [], S = [], k = [], y = [], f = [], v = [], G = [], O = [];
  for (let I = 0; I < o; I++)
    for (let D = 0; D < s; D++) {
      const R = i.tiles[I * s + D].type;
      if (R !== E.Floor && R !== E.Grass) continue;
      const j = I * s + D, W = c(D, I);
      for (let $ = 0; $ < 4; $++) {
        const [Y, X] = Es[$];
        if (!l(D + Y, I + X)) continue;
        const z = n.get((I + X) * s + (D + Y));
        if (z === void 0) continue;
        const m = t[z], F = Math.atan2(Y, X), _ = D + Y * 0.5, P = I + X * 0.5, A = (B) => [-X * B, Y * B], L = (B) => Et(D, I, a, $ * 31 + B);
        if (L(1) < e.rubble * (m.h < 1 ? 3 : 1)) {
          const B = 3 + Math.floor(L(2) * 4);
          for (let T = 0; T < B; T++) {
            const [N, K] = A((L(10 + T) - 0.5) * 0.8), J = 0.08 + L(20 + T) * 0.22, pt = 0.45 + L(30 + T) * 0.75 * (T === 0 ? 1.4 : 1);
            d.position.set(_ + N - Y * J, 0.035 * pt, P + K - X * J), d.rotation.set(L(40 + T) * 3, L(50 + T) * 6.28, L(60 + T) * 3), d.scale.set(pt, pt * (0.55 + L(70 + T) * 0.4), pt * (0.8 + L(80 + T) * 0.4)), M.push({ idx: j, m: u(), col: g(p, D + T, I, 90 + $) });
          }
        }
        if (L(3) < e.bones)
          for (let B = 0; B < 3; B++) {
            const [T, N] = A((L(110 + B) - 0.5) * 0.7), K = 0.12 + L(120 + B) * 0.25;
            d.position.set(_ + T - Y * K, 0.018, P + N - X * K), d.rotation.set(Math.PI / 2, 0, L(130 + B) * 6.28);
            const J = 0.7 + L(140 + B) * 0.5;
            d.scale.set(J, J, J), O.push({ idx: j, m: u(), col: g(new h.Color(13616814), D, I + B, 150) });
          }
        if (L(4) < e.moss * (W ? 2.2 : 1)) {
          const [B, T] = A((L(160) - 0.5) * 0.5);
          d.position.set(_ + B - Y * 0.015, 0.05, P + T - X * 0.015), d.rotation.set(0, F, 0);
          const N = 0.8 + L(161) * 0.6;
          d.scale.set(0.42 * N, 0.2 * N * (0.7 + L(162) * 0.8), 0.07), S.push({ idx: j, m: u(), cut: [z], col: g(new h.Color(e.mossHex), D, I, 163, 0.35) }), d.position.set(_ + B - Y * 0.1, 8e-3, P + T - X * 0.1), d.scale.set(0.3 * N, 0.03, 0.14 * N), S.push({ idx: j, m: u(), col: g(new h.Color(e.mossHex), D, I, 164, 0.35) });
        }
        if (L(5) < e.damp * (W ? 2.5 : 1)) {
          const [B, T] = A((L(170) - 0.5) * 0.6), N = 0.45 + L(171) * 0.5;
          d.position.set(_ + B - Y * 0.012, m.h - N / 2 - 0.02, P + T - X * 0.012), d.rotation.set(0, F + Math.PI, 0), d.scale.set(0.12 + L(172) * 0.18, N, 1), k.push({ idx: j, m: u(), cut: [z] });
        }
        if (L(6) < e.roots) {
          const B = 1 + Math.floor(L(180) * 3);
          for (let T = 0; T < B; T++) {
            const [N, K] = A((L(181 + T) - 0.5) * 0.7);
            d.position.set(_ + N - Y * 0.03, m.h - 0.02 - L(185 + T) * 0.15, P + K - X * 0.03), d.rotation.set(0, F + Math.PI + (L(188 + T) - 0.5) * 0.5, 0);
            const J = 0.7 + L(190 + T) * 0.6;
            d.scale.set(L(193 + T) < 0.5 ? -J : J, J, J), f.push({ idx: j, m: u(), cut: [z], col: g(new h.Color(e.rootHex), D + T, I, 196, 0.3) });
          }
        }
        if (L(7) < e.shackle) {
          const [B, T] = A((L(200) - 0.5) * 0.5);
          for (let N = 0; N < 2; N++)
            d.position.set(_ + B + (N ? -X * 0.16 : 0) - Y * 0.03, 0.55 - N * 0.04, P + T + (N ? Y * 0.16 : 0) - X * 0.03), d.rotation.set(0.25, F, 0), d.scale.set(1, 1, 1), G.push({ idx: j, m: u(), cut: [z] });
        }
      }
      if (e.puddle > 0 && Et(D, I, a, 300) < e.puddle * (c(D, I) ? 3 : 1)) {
        d.position.set(D + (Et(D, I, a, 301) - 0.5) * 0.5, 4e-3, I + (Et(D, I, a, 302) - 0.5) * 0.5), d.rotation.set(-Math.PI / 2, 0, Et(D, I, a, 303) * 6.28);
        const $ = 0.18 + Et(D, I, a, 304) * 0.22;
        d.scale.set($, $ * (0.55 + Et(D, I, a, 305) * 0.4), 1), y.push({ idx: j, m: u() });
      }
      for (let $ = 0; $ < 4; $++) {
        const [Y, X] = Es[$], [z, m] = Es[($ + 1) % 4];
        if (!l(D + Y, I + X) || !l(D + z, I + m) || Et(D, I, a, 400 + $) >= e.web) continue;
        const F = n.get((I + X) * s + (D + Y)), _ = n.get((I + m) * s + (D + z));
        if (F === void 0 || _ === void 0) continue;
        const P = Math.min(t[F].h, t[_].h) - 0.04, A = D + (Y + z) * 0.5, L = I + (X + m) * 0.5;
        d.position.set(A - (Y + z) * 0.01, P, L - (X + m) * 0.01), d.rotation.set(0, 0, 0);
        const B = -(Y + z), T = -(X + m);
        d.rotation.y = B > 0 && T > 0 ? 0 : B < 0 && T > 0 ? -Math.PI / 2 : B < 0 && T < 0 ? Math.PI : Math.PI / 2;
        const N = 0.6 + Et(D, I, a, 410 + $) * 0.55;
        d.scale.set(N, N, N), v.push({ idx: j, m: u(), cut: [F, _] });
      }
    }
  e.moss > 0 && t.forEach((I, D) => {
    if (Et(I.x, I.y, a, 500) >= e.moss * 0.5) return;
    let R = -1;
    for (const [W, $] of Es) {
      const Y = r(I.x + W, I.y + $);
      if (Y !== null && Y !== E.Wall && Y !== E.DoorSecret && Y !== E.Void) {
        R = (I.y + $) * s + (I.x + W);
        break;
      }
    }
    if (R < 0) return;
    d.position.set(I.x + (Et(I.x, I.y, a, 501) - 0.5) * 0.6, I.h + 0.072, I.y + (Et(I.x, I.y, a, 502) - 0.5) * 0.6), d.rotation.set(0, Et(I.x, I.y, a, 503) * 6.28, 0);
    const j = 0.8 + Et(I.x, I.y, a, 504) * 0.9;
    d.scale.set(0.36 * j, 0.035, 0.26 * j), S.push({ idx: R, m: u(), cut: [D], col: g(new h.Color(e.mossHex), I.x, I.y, 505, 0.35) });
  });
  const w = [], C = (I, D, R, j = !1) => {
    if (R.length === 0) {
      I.dispose();
      const Y = D.alphaMap;
      Y?.userData.ownedByMaterial && Y.dispose(), D.dispose();
      return;
    }
    const W = new Ft(I, D, R.length);
    W.castShadow = j, W.receiveShadow = !0, W.instanceMatrix.setUsage(h.DynamicDrawUsage);
    const $ = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
    R.forEach((Y, X) => {
      W.setMatrixAt(X, $), Y.col && W.setColorAt(X, Y.col);
    }), w.push({ inst: W, items: R });
  };
  C(new h.DodecahedronGeometry(0.095, 0), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.92, metalness: 0.02 }), M, !1), C(new h.CapsuleGeometry(0.012, 0.11, 2, 5), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.8 }), O), C(new h.SphereGeometry(0.5, 10, 6), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.97, metalness: 0 }), S);
  {
    const I = new h.PlaneGeometry(1, 1);
    C(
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
            const D = Xc();
            return D && (D.userData.ownedByMaterial = !0), D;
          } catch {
            return null;
          }
        })()
      }),
      k
    );
  }
  C(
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
    y
  ), C(Yc(), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.9 }), f, !1);
  {
    const I = new h.BufferGeometry();
    I.setAttribute("position", new h.BufferAttribute(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, -0.5, 0]), 3)), I.setAttribute("uv", new h.BufferAttribute(new Float32Array([1, 0.5, 0.5, 1, 0, 0]), 2)), I.computeVertexNormals();
    const D = Hc();
    C(
      I,
      new h.MeshStandardMaterial({
        color: 14080476,
        map: D,
        transparent: !0,
        opacity: D ? 0.55 : 0.12,
        side: h.DoubleSide,
        // a flat sheet has no back half to sort behind its front: two passes would only rebuild the program twice a frame
        forceSinglePass: !0,
        depthWrite: !1,
        roughness: 1
      }),
      v
    );
  }
  return C(new h.TorusGeometry(0.05, 0.011, 6, 14), new h.MeshStandardMaterial({ color: 4865590, roughness: 0.55, metalness: 0.7 }), G), w;
}
const Ze = (i, t, e = 0.9, s = 0) => ut(`station_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), ue = (i, t, e = 1) => ut(`station_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: e < 1, opacity: e, depthWrite: e >= 1 })), Pe = () => Ze("wood", 6045993, 0.86), Os = () => Ze("steel", 6119783, 0.42, 0.7), Ge = () => Ze("iron", 3750720, 0.55, 0.6), eo = () => Ze("stone", 7037786, 0.94), Ke = () => Ze("soot", 1446415, 1), Ws = () => Ze("copper", 11035450, 0.35, 0.75);
function Js(i, t, e) {
  Ht(i);
  const s = new h.Group();
  return s.name = e, s.add(Ha(t), i), oe(s);
}
function Qc(i, t) {
  const e = new h.Group();
  if (i === "anvil") {
    e.add(b(new Z(0.24, 0.28, 0.3, 14), Pe(), [0, 0.15, 0]));
    for (const o of [0.07, 0.24]) e.add(b(new dt(0.262 - o * 0.06, 0.014, 6, 24), Ge(), [0, o, 0], [Math.PI / 2, 0, 0]));
    return e.add(b(new V(0.3, 0.07, 0.2), Os(), [0, 0.335, 0])), e.add(b(new V(0.16, 0.12, 0.12), Os(), [0, 0.42, 0])), e.add(b(new V(0.42, 0.11, 0.19), Os(), [-0.02, 0.53, 0])), e.add(b(new Tt(0.075, 0.24, 14), Os(), [0.3, 0.545, 0], [0, 0, -Math.PI / 2])), t ? (e.add(b(new V(0.012, 0.012, 0.17), Ke(), [-0.06, 0.586, 0], [0, 0.5, 0])), e.add(at(Pe(), [0.2, 0.03, 0.3], [0.42, 0.03, 0.16], 0.016), b(new V(0.07, 0.07, 0.13), Ge(), [0.2, 0.04, 0.3], [0, -0.6, 0]))) : (e.add(at(Pe(), [-0.18, 0.61, 0.09], [0.1, 0.61, -0.05], 0.015), b(new V(0.07, 0.07, 0.13), Ge(), [0.09, 0.625, -0.045], [0, 0.46, 0])), e.add(b(new V(0.09, 8e-3, 0.05), ue("hot", 16747060), [-0.12, 0.589, -0.04]))), Js(e, 0.8, "station:anvil");
  }
  if (i === "brazier") {
    for (let o = 0; o < 3; o++) {
      const a = o / 3 * Math.PI * 2 + 0.5, n = Math.cos(a), r = Math.sin(a);
      e.add(at(Ge(), [n * 0.29, 0.02, r * 0.29], [n * 0.15, 0.4, r * 0.15], 0.026, 0.02), b(new q(0.036, 8, 6), Ge(), [n * 0.29, 0.03, r * 0.29]));
    }
    e.add(b(new dt(0.2, 0.012, 6, 24), Ge(), [0, 0.2, 0], [Math.PI / 2, 0, 0])), e.add(b(jt([[0.03, 0.38], [0.16, 0.41], [0.26, 0.5], [0.29, 0.58], [0.26, 0.58], [0.22, 0.52], [0, 0.49]], 24), Ws()));
    for (let o = 0; o < 8; o++) {
      const a = o / 8 * Math.PI * 2;
      e.add(b(new V(0.035, 0.05, 0.012), t ? Ke() : ue("rune", 12033023), [Math.sin(a) * 0.277, 0.53, Math.cos(a) * 0.277], [0.35, a, 0]));
    }
    for (let o = 0; o < 7; o++) {
      const a = o * 0.9;
      e.add(b(new q(0.055, 8, 6), t ? Ke() : o % 2 ? ue("coal", 9268223) : Ge(), [Math.cos(a) * 0.12 * (o ? 1 : 0), 0.54, Math.sin(a) * 0.12 * (o ? 1 : 0)], [o, o, 0], [1, 0.7, 1.1]));
    }
    return Js(e, 0.75, "station:brazier");
  }
  e.add(b(new V(0.82, 0.05, 0.44), Pe(), [0, 0.4, 0]));
  for (const o of [-0.35, 0.35]) for (const a of [-0.16, 0.16]) e.add(b(new V(0.055, 0.38, 0.055), Pe(), [o, 0.19, a]));
  e.add(b(new V(0.7, 0.03, 0.05), Pe(), [0, 0.12, 0])), e.add(b(new Z(0.13, 0.15, 0.06, 16), eo(), [-0.2, 0.455, 0])), e.add(b(jt([[0.06, 0], [0.13, 0.04], [0.145, 0.11], [0.1, 0.19], [0.04, 0.24], [0.035, 0.32], [0.05, 0.34], [0, 0.36]], 20), Ws(), [-0.2, 0.485, 0])), e.add(at(Ws(), [-0.19, 0.8, 0], [0.1, 0.74, 0], 0.022, 0.016), at(Ws(), [0.1, 0.74, 0], [0.2, 0.6, 0], 0.016, 0.012));
  const s = ue("glass", 12572892, 0.38);
  if (e.add(b(new q(0.075, 14, 10), s, [0.21, 0.5, 0]), b(new Z(0.024, 0.03, 0.07, 12), s, [0.21, 0.58, 0])), t) e.add(b(new V(0.1, 6e-3, 0.12), Ke(), [0.02, 0.43, 0.1], [0, 0.4, 0]));
  else {
    e.add(b(new q(0.06, 12, 8), ue("elixir", 5887648), [0.21, 0.485, 0], void 0, [1, 0.72, 1]));
    for (const [o, a] of [[0.05, 13916762], [0.34, 5935060]])
      e.add(b(new Z(0.03, 0.034, 0.08, 10), ue(`vial_${a}`, a), [o, 0.465, 0.14]), b(new Z(0.014, 0.014, 0.03, 8), Pe(), [o, 0.52, 0.14]));
    e.add(b(new Tt(0.03, 0.05, 8), ue("burner", 16752700), [-0.2, 0.45, 0.12]));
  }
  return Js(e, 0.95, "station:distillation");
}
function Zc() {
  const i = new h.Group();
  for (let t = 0; t < 9; t++) {
    const e = t / 9 * Math.PI * 2;
    i.add(b(new q(0.07, 8, 6), eo(), [Math.cos(e) * 0.28, 0.035, Math.sin(e) * 0.28], [0, t * 1.7, 0], [1.15, 0.75, 0.9]));
  }
  i.add(b(new Z(0.22, 0.22, 0.012, 18), Ke(), [0, 0.012, 0]));
  for (let t = 0; t < 4; t++) {
    const e = t / 4 * Math.PI * 2 + 0.4;
    i.add(at(Pe(), [Math.cos(e) * 0.22, 0.03, Math.sin(e) * 0.22], [-Math.cos(e) * 0.03, 0.17, -Math.sin(e) * 0.03], 0.034, 0.026));
  }
  for (let t = 0; t < 5; t++) i.add(b(new q(0.028, 7, 5), ue("ember", 16742954), [Math.cos(t * 1.3) * 0.09, 0.035, Math.sin(t * 1.3) * 0.09]));
  return Js(i, 0.8, "campfire");
}
function Jc(i) {
  const t = new h.Group(), e = ue("flame_out", 16747052, 0.55), s = ue("flame_in", 16769696);
  for (const [o, a, n] of [[0, 0, 1], [0.07, 0.04, 0.66], [-0.06, 0.05, 0.58]])
    t.add(b(new Tt(0.09 * n, 0.36 * n, 10), e, [o, 0.08 + 0.18 * n, a])), t.add(b(new Tt(0.045 * n, 0.22 * n, 8), s, [o, 0.08 + 0.11 * n, a]));
  return Ht(t), t.userData.flicker = i, t;
}
function td(i) {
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
        o.add(b(new V((n ? 0.016 : 0.03) * (1 - r * 0.09), p + 0.012, 0.014), Ke(), [(l + d) / 2, (c + u) / 2, 0.012], [0, 0, -Math.atan2(d - l, u - c)]));
      }
    });
    for (const [a, n, r] of [[-0.16, 0.1, 1], [0.05, 0.14, 0.7], [0.2, 0.08, 0.85], [-0.02, 0.07, 0.5]]) o.add(b(new V(0.07 * r, 0.045 * r, 0.06 * r), eo(), [a, 0.02 * r, n], [0, a * 9, 0]));
    Ht(o), o.rotation.y = Math.atan2(s.dx, s.dz), o.position.set(s.dx * 0.5, 0, s.dz * 0.5), t.add(o);
  }
  return oe(t);
}
const zt = (i, t, e = 0.9, s = 0) => ut(`secret_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), et = {
  stone: () => zt("stone", 7300957),
  dark: () => zt("dark", 1907225, 1),
  wood: () => zt("wood", 5914665, 0.86),
  iron: () => zt("iron", 4474959, 0.5, 0.6),
  brass: () => zt("brass", 10123320, 0.4, 0.7),
  wax: () => zt("wax", 12756326, 0.55),
  copper: () => zt("copper", 6259826, 0.6, 0.45),
  glass: () => zt("glass", 1053722, 0.08, 0.3),
  paper: () => zt("paper", 13483933, 0.95),
  cloth: () => zt("cloth", 4998744, 0.96),
  pale: () => zt("pale", 12169380, 0.7),
  gold: () => zt("gold", 13673800, 0.35, 0.8)
};
function ed(i, t, e, s) {
  const o = new h.Group();
  switch (i) {
    case "wax_seam":
      o.add(b(new V(0.05, 1, 0.03), et.wax(), [-0.26, 0.5, 0.02]), b(new V(0.05, 1, 0.03), et.wax(), [0.26, 0.5, 0.02]), b(new V(0.56, 0.05, 0.03), et.wax(), [0, 1, 0.02]));
      for (const [n, r, l] of [[-0.26, 0.3, 1], [0.27, 0.62, 0.8], [0.25, 0.14, 1.2]]) o.add(b(new q(0.045 * l, 10, 8), et.wax(), [n, r, 0.035], void 0, [0.8, t ? 2.2 : 1.4, 0.6]));
      break;
    case "fevered_door":
      o.add(b(new V(0.62, 1.02, 0.05), zt("hot_iron", t ? 4864566 : 6172450, 0.6, 0.5), [0, 0.51, 0.02]));
      for (const n of [0.2, 0.52, 0.84]) o.add(b(new V(0.64, 0.05, 0.03), et.iron(), [0, n, 0.055]));
      break;
    case "dead_contact":
      for (const n of [-0.14, 0.14]) {
        o.add(b(new V(0.2, 0.42, 0.03), et.copper(), [n, 0.62, 0.02]));
        for (const r of [0.46, 0.78]) o.add(b(new q(0.018, 8, 6), et.brass(), [n, r, 0.045]));
      }
      break;
    case "blind_glass":
      o.add(b(new V(0.5, 1, 0.02), et.glass(), [0, 0.52, 0.02]));
      for (const n of [-0.27, 0.27]) o.add(b(new V(0.04, 1.04, 0.05), et.stone(), [n, 0.52, 0.025]));
      break;
    case "night_door":
      o.add(b(new V(0.6, 1, 0.012), zt("unlit", 2894384, 1), [0, 0.5, 0.012]));
      break;
    case "hollow_wall":
      for (const [n, r, l, c] of [[-0.08, 0.6, 0.5, 0.42], [0.1, 0.42, -0.7, 0.3], [0.05, 0.8, 0.2, 0.26]]) o.add(b(new V(0.018, c, 0.012), et.dark(), [n, r, 0.012], [0, 0, l]));
      o.add(b(new Tt(0.13, 0.05, 10), zt("dust", 7827562, 1), [0.04, 0.025, 0.12]));
      break;
  }
  o.rotation.y = Math.atan2(e, s), o.position.set(e * 0.5, 0, s * 0.5);
  const a = new h.Group();
  return a.add(o), oe(a);
}
function Ii(i, t, e, s, o) {
  i.add(b(new Tt(s * 0.27, s * 0.8, 14), o, [t, s * 0.4, e]), b(new q(s * 0.13, 14, 10), o, [t, s * 0.86, e - 0.02], void 0, [1, 1.1, 1]), b(new q(s * 0.09, 12, 8), et.pale(), [t, s * 0.86, e + s * 0.06], void 0, [0.85, 1.1, 0.7]));
}
function sd(i, t) {
  const e = new h.Group();
  switch (i) {
    case "chained_man":
      e.add(Ei("Brother Corin"));
      for (let s = 0; s < 6; s++) e.add(b(new dt(0.035, 0.01, 6, 12), et.iron(), [0.2 + s * 0.05, 0.025, 0.12 + Math.sin(s) * 0.04], [Math.PI / 2, 0, s % 2 ? 0.8 : -0.4]));
      break;
    case "freed_man":
      e.add(Ei("Brother Corin"));
      break;
    case "cold_camp":
      e.add(b(new Z(0.26, 0.3, 0.06, 14), et.stone(), [0, 0.03, 0]));
      for (let s = 0; s < 4; s++) e.add(b(new Z(0.03, 0.035, 0.42, 8), t ? et.dark() : et.wood(), [0, 0.12, 0], [Math.PI / 2.6, s * Math.PI / 2, 0]));
      break;
    case "procession":
      for (const [s, o, a] of [[-0.24, -0.2, 0.95], [0.24, -0.16, 1], [-0.22, 0.26, 0.9]]) Ii(e, s, o, a, zt("shroud", 8357014, 0.95));
      break;
    case "counting_engine":
      e.add(b(new V(0.62, 0.7, 0.44), et.wood(), [0, 0.35, 0]), b(new Z(0.15, 0.15, 0.5, 18), et.brass(), [0, 0.8, 0.04], [0, 0, Math.PI / 2]), b(new Tt(0.13, 0.16, 14), et.brass(), [-0.18, 1.02, -0.06], [Math.PI, 0, 0])), e.add(b(new V(0.22, 0.09, 0.02), t ? et.dark() : et.paper(), [0, 0.8, 0.19]), b(new dt(0.1, 0.014, 8, 20), et.iron(), [0.37, 0.5, 0], [0, Math.PI / 2, 0]), b(new Z(0.014, 0.014, 0.12, 8), et.iron(), [0.42, 0.6, 0], [0, 0, Math.PI / 2]));
      break;
    case "unpaid_table":
      e.add(b(new V(0.92, 0.05, 0.56), et.wood(), [0, 0.46, 0]));
      for (const s of [-0.4, 0.4]) for (const o of [-0.22, 0.22]) e.add(b(new V(0.05, 0.44, 0.05), et.wood(), [s, 0.22, o]));
      if (!t) for (let s = 0; s < 7; s++) e.add(b(new Tt(0.06, 0.06, 10), et.gold(), [-0.36 + s * 0.12, 0.515, s % 2 ? 0.12 : -0.12]));
      break;
    case "blind_whelp":
    case "whelp_grown": {
      const s = i === "whelp_grown" ? 1.9 : 1, o = new h.Group();
      o.add(b(new q(0.16, 16, 12), et.pale(), [0, 0.16, -0.05], void 0, [0.9, 0.8, 1.35]), b(new q(0.095, 14, 10), et.pale(), [0, 0.2, 0.2], void 0, [0.9, 0.85, 1.2]));
      for (const a of [-0.1, 0.1]) for (const n of [-0.16, 0.1]) o.add(b(new Z(0.025, 0.035, 0.14, 8), et.pale(), [a, 0.07, n]), b(new Tt(0.028, 0.08, 6), et.dark(), [a, 0.02, n + 0.06], [Math.PI / 2, 0, 0]));
      o.scale.setScalar(s), e.add(o);
      break;
    }
    case "still_place":
      if (e.add(b(new Z(0.4, 0.46, 0.3, 18), et.stone(), [0, 0.15, 0]), b(new Z(0.3, 0.3, 0.02, 18), et.dark(), [0, 0.305, 0])), !t) for (let s = 0; s < 9; s++) e.add(b(new q(0.012, 6, 4), et.pale(), [Math.cos(s * 2.4) * 0.03 * s, 0.42 + s % 4 * 0.1, Math.sin(s * 2.4) * 0.03 * s]));
      break;
    case "collector":
      Ii(e, 0, -0.16, 1.15, zt("clerk", 2499371, 0.95)), e.add(b(new V(0.5, 0.04, 0.3), et.wood(), [0, 0.42, 0.18]), b(new V(0.26, 0.03, 0.18), et.paper(), [0, 0.455, 0.18]));
      for (const s of [-0.21, 0.21]) e.add(b(new V(0.04, 0.4, 0.04), et.wood(), [s, 0.2, 0.18]));
      break;
    case "lender":
    case "lender_back":
      Ii(e, 0, -0.26, 0.9, zt("lender", 4865848, 0.95)), e.add(b(new V(0.5, 0.04, 0.32), et.wood(), [0, 0.36, 0.08]), b(new V(0.44, 0.012, 0.28), zt("cloth", 5907760, 0.95), [0, 0.386, 0.08]));
      for (const s of [-0.21, 0.21]) e.add(b(new V(0.04, 0.34, 0.26), et.wood(), [s, 0.17, 0.08]));
      e.add(b(new Z(0.11, 0.13, 0.2, 14), et.wood(), [0, 0.1, 0.38])), i === "lender" && !t && e.add(b(new V(0.03, 0.02, 0.18), et.iron(), [-0.14, 0.4, 0.08]), b(new Z(0.02, 0.025, 0.09, 8), et.pale(), [0, 0.44, 0.08]), b(new q(0.035, 12, 8), et.brass(), [0.14, 0.42, 0.08]));
      break;
    case "thirsty_lamp":
      e.add(b(new Z(0.2, 0.26, 0.08, 16), et.iron(), [0, 0.04, 0]), b(new Z(0.045, 0.06, 0.55, 10), et.iron(), [0, 0.34, 0]), b(new Z(0.28, 0.13, 0.15, 18), et.iron(), [0, 0.68, 0]), b(new Z(0.24, 0.24, 0.01, 18), t ? et.gold() : et.dark(), [0, 0.752, 0])), t && e.add(b(new Tt(0.05, 0.16, 10), et.gold(), [0, 0.84, 0]));
      break;
    case "cage":
      e.add(b(new V(0.84, 0.05, 0.84), et.iron(), [0, 0.025, 0]), b(new V(0.84, 0.05, 0.84), et.iron(), [0, 1.05, 0]));
      for (let s = 0; s < 5; s++) for (const o of [-0.38, 0.38]) e.add(b(new Z(0.018, 0.018, 1, 8), et.iron(), [-0.38 + s * 0.19, 0.53, o]), b(new Z(0.018, 0.018, 1, 8), et.iron(), [o, 0.53, -0.38 + s * 0.19]));
      e.add(b(new q(0.24, 16, 12), et.dark(), [0, 0.32, -0.04], void 0, [1, 1.1, 0.9]), b(new V(0.09, 0.12, 0.05), et.brass(), [0, 0.55, 0.42]));
      for (const s of [-0.06, 0.06]) e.add(b(new q(0.02, 8, 6), et.gold(), [s, 0.44, 0.16]));
      break;
    case "seventh_guest":
      e.add(b(new V(0.36, 0.04, 0.36), et.wood(), [0, 0.36, 0]), b(new V(0.36, 0.5, 0.04), et.wood(), [0, 0.62, -0.17]), b(new V(0.2, 0.09, 0.14), et.paper(), [0, 0.43, 0]), b(new V(0.12, 0.08, 0.01), et.paper(), [0, 0.52, 0.02], [-0.3, 0, 0]));
      for (const s of [-0.15, 0.15]) for (const o of [-0.15, 0.15]) e.add(b(new V(0.04, 0.35, 0.04), et.wood(), [s, 0.17, o]));
      break;
  }
  return oe(e);
}
const Bt = (i, t, e = 0.9, s = 0) => ut(`disc_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), Yt = (i, t, e = 1) => ut(`disc_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: e < 1, opacity: e, depthWrite: e >= 1 })), tt = {
  stone: () => Bt("stone", 7300957),
  dark: () => Bt("dark", 2367775, 1),
  wood: () => Bt("wood", 5914665, 0.86),
  iron: () => Bt("iron", 4474959, 0.5, 0.6),
  bronze: () => Bt("bronze", 9399350, 0.42, 0.7),
  cloth: () => Bt("cloth", 7158580, 0.95),
  paper: () => Bt("paper", 13483933, 0.95),
  soot: () => Bt("soot", 1315087, 1)
};
function Vs(i, t, e, s, o) {
  i.add(b(new q(0.06 * e, 10, 8), Yt(`core_${s}`, s), t, void 0, [1, 1.7, 1])), i.add(b(new q(0.11 * e, 10, 8), Yt(`shell_${o}`, o, 0.4), [t[0], t[1] + 0.02 * e, t[2]], void 0, [1, 1.75, 1]));
}
function Ci(i, t, e = 0.26) {
  i.add(b(new V(e * 2.4, 0.1, e * 2.4), tt.stone(), [0, 0.05, 0])), i.add(b(new Z(e * 0.72, e * 0.86, t - 0.18, 10), tt.stone(), [0, t / 2, 0])), i.add(b(new V(e * 2.1, 0.08, e * 2.1), tt.stone(), [0, t - 0.05, 0]));
}
function id(i, t) {
  const e = new h.Group();
  switch (i) {
    case "wick_shrine": {
      Ci(e, 0.62), e.add(b(new Z(0.3, 0.16, 0.16, 20), tt.bronze(), [0, 0.7, 0])), e.add(b(new Z(0.25, 0.25, 0.02, 20), t ? Yt("oil", 16756810) : tt.soot(), [0, 0.775, 0])), e.add(b(new dt(0.16, 0.016, 8, 26), tt.bronze(), [0, 0.38, 0.215])), t && Vs(e, [0, 0.86, 0], 1.1, 16773314, 16752700);
      break;
    }
    case "fractured_altar": {
      const s = t ? 5e-3 : 0.07;
      for (const o of [-1, 1])
        e.add(b(new V(0.38, 0.5, 0.56), tt.stone(), [o * (0.19 + s), 0.25, 0], [0, 0, t ? 0 : o * -0.07])), e.add(b(new V(0.42, 0.07, 0.64), tt.stone(), [o * (0.2 + s), 0.53, 0], [0, 0, t ? 0 : o * -0.07]));
      e.add(b(new V(t ? 0.012 : 0.05, 0.012, 0.6), Yt("choir", 14714474), [0, 0.575, 0])), t || (e.add(b(new V(0.055, 0.72, 0.016), tt.iron(), [0, 0.72, 0])), e.add(b(new V(0.24, 0.035, 0.045), tt.bronze(), [0, 1.08, 0])), e.add(b(new Z(0.02, 0.02, 0.17, 8), tt.wood(), [0, 1.18, 0])), e.add(b(new q(0.035, 8, 6), tt.bronze(), [0, 1.28, 0])));
      break;
    }
    case "gilded_clock": {
      e.add(b(new V(0.5, 0.12, 0.36), tt.iron(), [0, 0.06, 0])), e.add(b(new V(0.36, 0.72, 0.26), tt.bronze(), [0, 0.48, 0])), e.add(b(new V(0.48, 0.44, 0.32), tt.bronze(), [0, 1.04, 0])), e.add(b(new V(0.54, 0.05, 0.38), tt.iron(), [0, 1.285, 0])), e.add(b(new Z(0.17, 0.17, 0.02, 24), tt.paper(), [0, 1.04, 0.165], [Math.PI / 2, 0, 0])), e.add(b(new dt(0.175, 0.016, 8, 26), tt.iron(), [0, 1.04, 0.172]));
      const s = (o, a) => e.add(b(new V(0.014, o, 8e-3), tt.soot(), [Math.sin(a) * o / 2, 1.04 + Math.cos(a) * o / 2, 0.18], [0, 0, -a]));
      s(0.13, t ? 2.1 : -0.1), s(0.09, t ? 0.7 : -0.01), e.add(b(new V(0.18, 0.4, 0.01), tt.soot(), [0, 0.48, 0.133])), e.add(b(new q(0.05, 10, 8), t ? Yt("brass_hot", 16762726) : tt.iron(), [t ? 0.05 : 0, 0.36, 0.142]));
      break;
    }
    case "peddlers_rest": {
      e.add(b(new V(0.84, 0.46, 0.4), tt.wood(), [0, 0.23, 0])), e.add(b(new V(0.92, 0.05, 0.5), tt.wood(), [0, 0.48, 0]));
      for (const s of [-0.41, 0.41]) e.add(b(new V(0.05, 0.72, 0.05), tt.wood(), [s, 0.84, -0.16]));
      e.add(b(new V(0.96, 0.05, 0.5), tt.cloth(), [0, 1.2, 0.02], [0.24, 0, 0])), e.add(b(new V(0.8, t ? 0.62 : 0.24, 0.03), tt.wood(), [0, t ? 0.84 : 1.02, -0.16])), e.add(b(new V(0.18, 0.13, 0.14), tt.iron(), [-0.27, 0.565, 0.04])), e.add(b(new V(0.2, 0.025, 0.16), tt.paper(), [0.28, 0.515, 0.06], [0, 0.3, 0])), t || e.add(b(new V(0.17, 0.12, 0.13), tt.paper(), [0.02, 0.56, 0.02], [0, 0.2, 0]));
      break;
    }
    case "sealed_grave": {
      e.add(b(new V(0.62, 0.34, 0.94), tt.stone(), [0, 0.17, 0])), e.add(b(new V(0.46, 0.02, 0.78), tt.soot(), [0, 0.345, 0]));
      const s = new h.Group();
      s.add(b(new V(0.68, 0.09, 1), tt.stone()), b(new V(0.08, 0.03, 0.62), tt.iron(), [0, 0.055, 0]), b(new V(0.34, 0.03, 0.08), tt.iron(), [0, 0.055, -0.14])), t ? (s.position.set(0.44, 0.24, 0.02), s.rotation.z = -1.1) : s.position.set(0, 0.4, 0), e.add(s);
      break;
    }
    case "glass_flame": {
      if (Ci(e, 0.5), t) {
        for (let s = 0; s < 7; s++) e.add(b(new V(0.05, 0.012, 0.09), Yt("glass", 12572892, 0.4), [Math.cos(s * 0.9) * 0.17, 0.52, Math.sin(s * 0.9) * 0.17], [0.2, s, 0.3]));
        e.add(b(new Z(0.2, 0.2, 6e-3, 20), tt.soot(), [0, 0.505, 0]));
      } else
        Vs(e, [0, 0.72, 0], 1.3, 16777215, 13624575), e.add(b(new Z(0.2, 0.2, 0.34, 20, 1, !0), Yt("glass", 12572892, 0.4), [0, 0.68, 0])), e.add(b(new q(0.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), Yt("glass", 12572892, 0.4), [0, 0.85, 0])), e.add(b(new q(0.035, 8, 6), tt.bronze(), [0, 1.07, 0]));
      break;
    }
    case "unlit_library": {
      e.add(b(new V(0.1, 0.62, 0.1), tt.wood(), [0, 0.31, 0]), b(new V(0.44, 0.07, 0.36), tt.wood(), [0, 0.035, 0]));
      const s = new h.Group();
      if (s.add(b(new V(0.72, 0.05, 0.5), tt.wood())), t) s.add(b(new V(0.3, 0.06, 0.36), tt.cloth(), [0, 0.055, 0], [0, 0.15, 0]));
      else for (const o of [-1, 1]) s.add(b(new V(0.27, 0.035, 0.34), tt.paper(), [o * 0.14, 0.045, 0], [0, 0, o * 0.09]));
      s.position.set(0, 0.68, 0), s.rotation.x = 0.34, e.add(s);
      break;
    }
    case "choir_circle": {
      e.add(b(new Z(0.34, 0.4, 0.3, 9), tt.stone(), [0, 0.15, 0]));
      const s = t ? Yt("choir", 14714474) : Bt("chalk", 12433062);
      e.add(b(new h.TorusGeometry(0.22, 0.016, 6, 30, t ? Math.PI * 2 : Math.PI * 1.7), s, [0, 0.305, 0], [-Math.PI / 2, 0, 0.45])), e.add(b(new q(0.035, 8, 6), s, [0, 0.31, 0]));
      break;
    }
    case "black_hearth": {
      for (let s = 0; s < 9; s++) {
        const o = s / 9 * Math.PI * 2;
        e.add(b(new q(0.12, 8, 6), tt.stone(), [Math.cos(o) * 0.33, 0.07, Math.sin(o) * 0.33], [0, o, 0], [1, 0.8, 1]));
      }
      for (let s = 0; s < 4; s++) e.add(b(new Z(0.04, 0.05, 0.5, 8), tt.soot(), [0, 0.13, 0], [1.25, s * Math.PI / 4, 0]));
      if (t) for (const [s, o, a] of [[0, 0, 2], [0.11, 0.05, 1.3], [-0.1, -0.04, 1.4]]) Vs(e, [s, 0.24 + a * 0.05, o], a, 16773314, 16751162);
      else for (const [s, o, a] of [[0, 0, 2.1], [0.11, 0.05, 1.4], [-0.1, -0.04, 1.5]]) e.add(b(new Tt(0.1 * a, 0.32 * a, 10), Yt("blackfire", 722706, 0.86), [s, 0.12 + 0.16 * a, o]), b(new Tt(0.12 * a, 0.35 * a, 10), Yt("blackrim", 5982860, 0.22), [s, 0.12 + 0.17 * a, o]));
      break;
    }
    case "eternal_flame": {
      Ci(e, 0.78, 0.22), e.add(b(new dt(0.24, 0.02, 8, 30), tt.bronze(), [0, 1.06, 0])), e.add(b(new Z(0.14, 0.08, 0.12, 16), tt.bronze(), [0, 0.84, 0])), t || Vs(e, [0, 1.04, 0], 2, 16777215, 16761962);
      break;
    }
    case "singing_stone": {
      e.add(b(new V(0.5, 1.36, 0.34), tt.stone(), [0, 0.68, 0], [0, 0.2, 0.03])), e.add(b(new V(0.38, 0.22, 0.28), tt.stone(), [0.02, 1.42, 0], [0, 0.35, 0.12])), e.add(b(new q(0.12, 14, 10), t ? Yt("voice", 11122904) : Bt("polished", 3947072, 0.25, 0.1), [0.035, 1.02, 0.165], [0, 0.2, 0], [1.2, 0.7, 0.3]));
      break;
    }
    case "tenth_camp": {
      e.add(b(new V(0.8, 0.14, 0.62), tt.stone(), [0, 0.07, 0], [0, 0.12, 0]));
      for (let s = 0; s < 3; s++) e.add(b(new V(0.42 - s * 0.07, 6e-3, 0.022), tt.dark(), [-0.05 + s * 0.02, 0.143, 0.1 + s * 0.07], [0, 0.12, 0]));
      t ? e.add(b(new V(0.3, 0.012, 0.24), tt.paper(), [0.05, 0.148, -0.12], [0, 0.4, 0])) : (e.add(b(new V(0.26, 0.17, 0.2), tt.paper(), [0.05, 0.225, -0.12], [0, 0.4, 0])), e.add(b(new V(0.27, 0.175, 0.025), tt.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0]), b(new V(0.025, 0.175, 0.21), tt.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0])));
      break;
    }
  }
  return oe(e);
}
function od(i, t, e, s, o) {
  const a = new h.Group(), n = new h.MeshBasicMaterial({ color: 11450070, transparent: !0, opacity: t ? 0.12 : e ? 0.55 : 0.2, depthWrite: !1, fog: !1 }), r = (c, d) => {
    a.add(b(new V(0.05, d, 0.05), n, [-c / 2, d / 2, 0.03]), b(new V(0.05, d, 0.05), n, [c / 2, d / 2, 0.03]), b(new V(c + 0.05, 0.05, 0.05), n, [0, d, 0.03]));
  };
  if (i === "door")
    t || (r(0.62, 0.98), e && a.add(b(new V(0.54, 0.92, 0.03), tt.dark(), [0, 0.47, 0.02]), b(new q(0.03, 8, 6), tt.bronze(), [0.18, 0.46, 0.05])));
  else if (i === "shrine") {
    if (r(0.56, 0.96), e || t) {
      a.add(b(new q(0.17, 16, 12), Bt("faceless", 10130574, 0.7), [0, 0.7, 0.05], void 0, [0.85, 1.15, 0.5]));
      for (const c of [-1, 1]) a.add(b(new q(0.08, 10, 8), Bt("faceless", 10130574, 0.7), [c * 0.07, 0.33, 0.12], void 0, [1, 0.45, 0.8]));
      t || a.add(b(new Tt(0.07, 0.06, 10), Bt("dust", 7828108, 1), [0, 0.38, 0.13]));
    }
  } else if (r(0.66, 1), e && !t) {
    a.add(b(new V(0.58, 0.96, 0.02), tt.soot(), [0, 0.49, 0.015]));
    const c = Bt("shawl", 4998744, 0.96);
    a.add(b(new Tt(0.2, 0.62, 14), c, [0.04, 0.31, 0.12]), b(new q(0.12, 14, 10), c, [0.04, 0.68, 0.12])), a.add(b(new q(0.085, 12, 8), Bt("unface", 12038312, 0.8), [0.04, 0.67, 0.18], void 0, [0.85, 1.05, 0.7])), a.add(b(new V(0.12, 0.12, 0.1), tt.wood(), [-0.17, 0.06, 0.16]));
  }
  a.rotation.y = Math.atan2(s, o), a.position.set(s * 0.5, 0, o * 0.5);
  const l = new h.Group();
  return l.add(a), oe(l);
}
const ad = { flame: 1511950, fire: 10194804, cold: 7309972, dark: 4867136, fray: 7170176 }, nd = { flame: 14722136, fire: 15784352, cold: 11066602, dark: 11117513, fray: 12891624 };
function rd(i, t, e) {
  const s = new h.Group(), o = new h.MeshBasicMaterial({ color: t ? nd[i] : ad[i], transparent: !0, opacity: t ? 0.55 : 0.34, depthWrite: !1 });
  let a = e >>> 0;
  const n = () => ((a = Math.imul(a ^ a >>> 15, 2246822519) + 2654435769) >>> 0) / 4294967296;
  for (let r = 0; r < 4; r++)
    for (let l = -0.32; l < 0.3; ) {
      const c = 0.03 + n() * 0.08, d = new h.Mesh(new h.PlaneGeometry(c, 0.018 + n() * 0.05), o);
      d.rotation.set(-Math.PI / 2, 0, (n() - 0.5) * 0.35), d.position.set(l + c / 2, 0, -0.21 + r * 0.14 + (n() - 0.5) * 0.015), t || n() < 0.62 ? s.add(d) : d.geometry.dispose(), l += c + 0.025 + n() * 0.02;
    }
  return s.rotation.y = (n() - 0.5) * 0.5, s;
}
let ye = null;
function ld() {
  if (ye) return ye;
  const i = ja().image, t = new Uint8Array(i.data);
  for (let e = 0; e < i.height; e++) for (let s = 0; s < i.width; s++) {
    const o = (e * i.width + s) * 4, a = e / i.height;
    t.set([214, 224, 240, Math.round(t[o + 3] * (0.15 + 0.85 * Math.min(1, a / 0.55)))], o);
  }
  return ye = new h.DataTexture(t, i.width, i.height, h.RGBAFormat), ye.colorSpace = h.SRGBColorSpace, ye.magFilter = ye.minFilter = h.LinearFilter, ye.userData.shared = !0, ye.needsUpdate = !0, ye;
}
function hd(i) {
  const t = new h.MeshBasicMaterial({ map: ld(), transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), e = new h.PlaneGeometry(i ? 0.95 : 0.78, i ? 1.9 : 1.3);
  return e.translate(0, i ? 0.95 : 0.65, 0), new h.Mesh(e, t);
}
function cd(i) {
  const t = new h.Group(), e = Bt("bone", 13221540, 0.82), s = new h.Group();
  s.add(b(new q(0.1, 14, 10), e, [0, 0.08, 0.3], [0.5, 0.3, 0], [1.05, 0.95, 1.1]));
  for (const o of [-0.036, 0.036]) s.add(b(new q(0.024, 8, 6), tt.soot(), [o + 0.02, 0.105, 0.39]));
  for (let o = 0; o < 4; o++) s.add(b(new dt(0.11 - o * 0.012, 0.014, 6, 16), e, [0, 0.04, 0.14 - o * 0.07], [0, 0, 0], [1, 0.6, 1]));
  for (const [o, a, n, r] of [[-0.09, -0.3, 0.12, 0.34], [0.09, -0.28, -0.2, 0.32], [-0.23, 0.08, 0.7, 0.26], [0.24, 0.12, -0.9, 0.24]])
    s.add(b(new Z(0.017, 0.021, r, 8), e, [o, 0.028, a], [Math.PI / 2, 0, n]));
  return s.add(b(new V(0.42, 0.012, 0.6), tt.cloth(), [0, 0.012, 0.02], [0, 0.2, 0])), s.add(b(new Z(0.022, 0.028, 0.36, 10), tt.wood(), [0.36, 0.035, 0.2], [Math.PI / 2, 0, 0.5])), s.add(b(new q(0.05, 10, 8), tt.soot(), [0.27, 0.05, 0.36])), s.rotation.y = i % 628 / 100, t.add(s), oe(t);
}
const Qt = 6177065, Wt = 4864040, Ct = 4606544, At = 10122296, Ve = 13214282, le = 2038552, ba = 10261893, he = 13616294, dd = 13615778, Re = [12075322, 5216858, 4880576], Gt = Math.PI / 2;
function Sa(i, t, e, s, o) {
  i.put("cone", t, e, [0, o * 0.4, 0], [0.5, o * 0.85, 0.44]), i.put("ball", t, e, [0, o * 0.62, 0], [0.36, 0.26, 0.28]), i.put("ball", t, e, [0, o * 0.86, -0.02], [0.25, 0.28, 0.26]), i.put("ball", t === "glass" ? "glass" : "clay", s, [0, o * 0.85, 0.05], [0.17, 0.2, 0.18]);
  for (const a of [-0.17, 0.17])
    i.put("cyl", t, e, [a, o * 0.5, 0.1], [0.09, 0.26, 0.09], [1, 0, a > 0 ? -0.3 : 0.3]), i.put("ball", t === "glass" ? "glass" : "clay", s, [a * 0.7, o * 0.42, 0.22], 0.07);
}
function va(i, t, e, s) {
  for (const o of [-t, t]) for (const a of [-e, e]) i.put("slab", "wood", Wt, [o, s / 2, a], [0.05, s, 0.05]);
}
const ud = {
  cabinet(i, t, e) {
    i.put("box", "wood", Qt, [0, 0.5, -0.2], [0.72, 1, 0.36]);
    for (const s of [-0.17, 0.17])
      i.put("slab", "wood", Wt, [s, 0.5, -0.01], [0.31, 0.88, 0.02]), i.put("ball", "iron", At, [s * 0.35, 0.5, 0.015], 0.035);
    i.put("slab", "cloth", Re[e % 3], [0.17, 0.8, 0.012], [0.16, 0.1, 0.01]), i.put("slab", "wood", Wt, [0, 1.02, -0.2], [0.8, 0.05, 0.42]);
  },
  gauge(i) {
    i.put("cyl", "iron", Ct, [0, 0.45, -0.3], [0.08, 0.9, 0.08]), i.put("cyl", "iron", At, [0, 0.98, -0.28], [0.42, 0.08, 0.42], [Gt, 0, 0]), i.put("cyl", "bone", he, [0, 0.98, -0.235], [0.34, 0.02, 0.34], [Gt, 0, 0]), i.put("slab", "iron", le, [0.05, 1.03, -0.22], [0.02, 0.16, 0.01], [0, 0, -0.8]);
    for (let t = 0; t < 4; t++) i.put("slab", "stone", 9416872, [0, 0.24 + t * 0.2, -0.47], [0.9, 0.015, 0.01]);
  },
  figure: (i) => Sa(i, "cloth", 5654586, 11898220, 0.95),
  ghost: (i) => Sa(i, "glass", 10470616, 14676730, 1.25),
  eggs(i, t) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.05, 0.6, 0.05]), i.put("cone", "iron", At, [0, 0.62, 0], [0.42, 0.34, 0.42]);
    for (let e = 0; e < 5; e++) {
      const s = e * 1.26 + t;
      i.put("ball", "glass", 12574916, [Math.cos(s) * 0.14, 0.42 - e % 2 * 0.08, Math.sin(s) * 0.14], [0.13, 0.18, 0.13]), i.put("ball", "dark", le, [Math.cos(s) * 0.14, 0.4 - e % 2 * 0.08, Math.sin(s) * 0.14], [0.04, 0.07, 0.04]);
    }
  },
  nameplates(i) {
    i.put("box", "stone", i.stone, [0, 0.55, -0.36], [0.92, 1.1, 0.16]);
    for (let t = 0; t < 6; t++) {
      const e = [t % 2 ? 0.21 : -0.21, 0.88 - Math.floor(t / 2) * 0.26, -0.275];
      i.put("slab", t === 5 ? "dark" : "iron", t === 5 ? le : Ve, e, [0.34, 0.15, 0.015]);
    }
  },
  nameplate(i) {
    i.put("box", "iron", Ct, [0, 0.11, 0], [0.42, 0.2, 0.24]), i.put("slab", "iron", Ct, [0, 0.29, -0.15], [0.42, 0.22, 0.03], [-0.35, 0, 0]), i.put("slab", "iron", Ve, [0, 0.22, 0.02], [0.28, 0.02, 0.13]), i.put("cyl", "wood", Qt, [0.34, 0.03, 0.08], [0.035, 0.3, 0.035], [Gt, 0, 0.5]);
  },
  chart(i) {
    i.put("slab", "wood", Wt, [0, 0.8, -0.42], [0.86, 0.66, 0.04]), i.put("slab", "cloth", ba, [0, 0.8, -0.395], [0.76, 0.56, 0.01]);
    for (let t = 0; t < 3; t++)
      i.put("ring", "iron", Re[t], [-0.22 + t * 0.22, 0.86, -0.385], [0.07, 0.07, 0.03]), i.put("slab", "dark", le, [-0.22 + t * 0.22, 0.68, -0.386], [0.012, 0.18, 6e-3]);
    for (const t of [-0.36, 0.36]) i.put("slab", "wood", Wt, [t, 0.25, -0.42], [0.05, 0.5, 0.05]);
  },
  valve(i, t, e) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.16, 0.6, 0.16]);
    for (const s of [0.06, 0.5]) i.put("cyl", "iron", At, [0, s, 0], [0.24, 0.05, 0.24]);
    i.put("ring", "iron", Re[e % 3], [0, 0.68, 0], [0.2, 0.2, 0.22], [Gt, 0, 0]);
    for (const s of [0, Gt]) i.put("slab", "iron", Re[e % 3], [0, 0.68, 0], [0.36, 0.025, 0.035], [0, s, 0]);
  },
  oven(i) {
    i.put("box", "stone", i.stone, [0, 0.42, -0.18], [0.86, 0.84, 0.5]), i.put("box", "dark", le, [0, 0.36, 0.06], [0.4, 0.34, 0.06]), i.put("slab", "iron", Ct, [0.32, 0.36, 0.14], [0.03, 0.36, 0.3]), i.put("box", "stone", i.stone, [0, 1.05, -0.28], [0.34, 0.5, 0.3]), i.put("ball", "clay", 11106623, [0, 0.24, 0.05], [0.24, 0.12, 0.12]);
  },
  booth(i) {
    i.put("slab", "wood", Wt, [0, 0.5, -0.1], [0.95, 0.06, 0.4]), i.put("slab", "wood", Qt, [0, 0.25, -0.1], [0.92, 0.5, 0.05]);
    for (let t = 0; t < 6; t++) i.put("cyl", "iron", Ct, [-0.4 + t * 0.16, 0.85, -0.1], [0.03, 0.64, 0.03]);
    i.put("slab", "iron", Ct, [0, 1.18, -0.1], [0.95, 0.05, 0.06]);
  },
  hooks(i, t, e) {
    i.put("slab", "wood", Wt, [0, 0.95, -0.42], [0.95, 0.1, 0.05]);
    for (let s = 0; s < 4; s++) {
      const o = -0.36 + s * 0.24;
      if (i.put("ring", "iron", At, [o, 0.9, -0.36], 0.05), e && s === 2) {
        i.put("slab", "cloth", ba, [o, 0.78, -0.37], [0.08, 0.12, 0.01]);
        continue;
      }
      i.put(s % 2 ? "box" : "cone", s % 2 ? "cloth" : "iron", [7036747, Ct, 8014394, 5858411][(s + t) % 4], [o, 0.68, -0.36], [0.15, 0.3, 0.09]);
    }
  },
  target(i, t) {
    i.put("cyl", "wood", Qt, [0, 0.78, -0.3], [0.66, 0.08, 0.66], [Gt, 0, 0]), i.put("ring", "cloth", Re[0], [0, 0.78, -0.25], [0.24, 0.24, 0.08]), i.put("cyl", "cloth", Re[0], [0, 0.78, -0.255], [0.1, 0.02, 0.1], [Gt, 0, 0]), i.put("slab", "dark", le, [0.08, 0.86, -0.25], [0.02, 0.42, 0.01], [0, 0, 0.5 + t % 3 * 0.3]);
    for (const e of [-0.2, 0.2]) i.put("slab", "wood", Wt, [e, 0.28, -0.32], [0.05, 0.56, 0.05]);
  },
  bench(i) {
    i.put("slab", "wood", Qt, [0, 0.34, 0], [0.95, 0.06, 0.32]), va(i, 0.4, 0.1, 0.34);
    for (let t = 0; t < 9; t++) i.put("slab", "dark", le, [-0.36 + t * 0.09, 0.372, 0.02], [0.012, 4e-3, 0.14]);
  },
  specimen(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.44, 0.6, 0.44]), i.put("rock", "glass", 14866175, [0, 0.74, 0], [0.18, 0.28, 0.18]), i.put("ball", "glass", 14674674, [0, 0.74, 0], [0.42, 0.44, 0.42]), i.put("cyl", "iron", At, [0, 0.61, 0], [0.48, 0.04, 0.48]);
  },
  tray(i, t, e) {
    i.put("slab", "wood", Qt, [0, 0.44, 0], [0.62, 0.05, 0.42]), va(i, 0.26, 0.16, 0.44);
    for (let s = 0; s < 6; s++) i.put("rock", "glass", Re[e % 3], [-0.2 + s % 3 * 0.2, 0.51, s < 3 ? -0.08 : 0.1], 0.11);
  },
  fossil(i, t, e) {
    if (i.put("box", "stone", i.stone, [0, 0.6, -0.4], [0.95, 1.05, 0.16]), e === 0) for (let s = 0; s < 4; s++) i.put("ring", "bone", he, [s * 0.015, 0.62, -0.31], [0.32 - s * 0.075, 0.32 - s * 0.075, 0.1]);
    else if (e === 1) {
      for (let s = 0; s < 6; s++) i.put("slab", "bone", he, [-0.3 + s * 0.12, 0.62 + Math.sin(s) * 0.05, -0.3], [0.1, 0.34 - s * 0.03, 0.03], [0, 0, 0.35]);
      i.put("cone", "bone", he, [-0.38, 0.6, -0.3], [0.16, 0.22, 0.05], [0, 0, Gt]);
    } else {
      i.put("ball", "bone", he, [0, 0.5, -0.3], [0.13, 0.2, 0.05]);
      for (const s of [-1, 1]) for (let o = 0; o < 3; o++) i.put("cyl", "bone", he, [s * (0.2 + o * 0.03), 0.72 - o * 0.12, -0.3], [0.025, 0.38, 0.025], [0, 0, s * (0.9 + o * 0.25)]);
    }
  },
  lift(i) {
    i.put("slab", "wood", Wt, [0, 0.1, 0], [0.92, 0.08, 0.92], [0.05, 0, 0.09]);
    for (const t of [-0.42, 0.42]) for (const e of [-0.42, 0.42]) i.put("slab", "iron", Ct, [t, 0.66, e], [0.05, 1.15, 0.05], [0, 0, 0.09]);
    for (const t of [-0.42, 0.42]) i.put("slab", "iron", Ct, [-0.05, 1.24, t], [0.92, 0.05, 0.05], [0, 0, 0.09]);
    i.put("cyl", "cloth", 8022604, [-0.05, 1.7, 0], [0.03, 0.95, 0.03]);
  },
  glassroot(i, t) {
    for (let e = 0; e < 7; e++) {
      const s = e * 0.9 + t, o = 0.3 + (e * 37 + t) % 5 * 0.11;
      i.put("cone", "glass", e % 2 ? 10479861 : 13104383, [Math.cos(s) * 0.2, o / 2, Math.sin(s) * 0.2], [0.1, o, 0.1], [Math.sin(s) * 0.35, 0, -Math.cos(s) * 0.35]);
    }
  },
  limb(i, t) {
    for (const e of [-0.3, 0.3]) i.put("slab", "wood", Wt, [e, 0.14, -0.1], [0.07, 0.28, 0.4]);
    i.put("cyl", "iron", At, [-0.16, 0.36, -0.1], [0.2, 0.46, 0.2], [0, 0, Gt]), i.put("ball", "iron", Ct, [0.08, 0.36, -0.1], 0.24), i.put("cyl", "iron", At, [0.27, 0.36, -0.1], [0.16, 0.32, 0.16], [0, 0, Gt]);
    for (let e = 0; e < 3; e++) i.put("slab", "iron", Ct, [0.48, 0.36, -0.18 + e * 0.08], [0.18, 0.04, 0.05], [0, 0, (t % 2 ? 1 : -1) * 0.2]);
  },
  press(i, t, e) {
    i.put("box", "iron", Ct, [0, 0.25, -0.2], [0.6, 0.5, 0.42]);
    for (const s of [-0.24, 0.24]) i.put("cyl", "iron", Ct, [s, 0.8, -0.2], [0.07, 0.6, 0.07]);
    i.put("slab", "iron", Ct, [0, 1.1, -0.2], [0.62, 0.1, 0.24]), i.put("cyl", "iron", At, [0, 0.86, -0.2], [0.12, 0.42, 0.12]), i.put("cyl", "iron", Ve, [0, 0.53, -0.1], [0.24 - e * 0.03, 0.04, 0.24 - e * 0.03]), i.put("slab", "wood", Qt, [0, 1.18, -0.2], [0.8, 0.04, 0.05], [0, 0.4 + e * 0.5, 0]);
  },
  clock(i) {
    i.put("box", "wood", Qt, [0, 0.6, -0.32], [0.42, 1.2, 0.26]), i.put("cone", "wood", Wt, [0, 1.3, -0.32], [0.56, 0.22, 0.36]), i.put("cyl", "bone", he, [0, 0.98, -0.18], [0.3, 0.02, 0.3], [Gt, 0, 0]), i.put("slab", "dark", le, [-0.045, 1, -0.165], [0.02, 0.1, 0.01], [0, 0, 1.3]), i.put("slab", "dark", le, [0.05, 1.02, -0.165], [0.015, 0.12, 0.01], [0, 0, -1.1]), i.put("cyl", "iron", At, [0, 0.46, -0.18], [0.14, 0.02, 0.14], [Gt, 0, 0]), i.put("slab", "iron", At, [0, 0.62, -0.18], [0.015, 0.3, 0.01]);
  },
  mirror(i) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.07, 0.6, 0.07]), i.put("cyl", "iron", Ct, [0, 0.03, 0], [0.4, 0.06, 0.4]), i.put("cyl", "iron", At, [0, 0.8, 0], [0.76, 0.05, 0.76], [0.95, 0, 0]), i.put("cyl", "glass", 15266807, [0, 0.82, 0.02], [0.68, 0.05, 0.68], [0.95, 0, 0]);
  },
  fern(i, t) {
    i.put("cyl", "clay", 9067068, [0, 0.12, 0], [0.3, 0.24, 0.3]);
    for (let e = 0; e < 8; e++) {
      const s = e * 0.785 + t;
      i.put("cone", "cloth", e % 2 ? 10271114 : 8363892, [Math.cos(s) * 0.17, 0.38, Math.sin(s) * 0.17], [0.07, 0.42, 0.025], [Math.sin(s) * 0.75, 0, -Math.cos(s) * 0.75]);
    }
  },
  brazier(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "iron", Ct, [Math.cos(t * 2.1) * 0.16, 0.2, Math.sin(t * 2.1) * 0.16], [0.04, 0.42, 0.04]);
    i.put("cyl", "iron", Ct, [0, 0.42, 0], [0.5, 0.14, 0.5]), i.put("ring", "iron", At, [0, 0.49, 0], [0.26, 0.26, 0.3], [Gt, 0, 0]);
    for (let t = 0; t < 5; t++) i.put("rock", "glow", 16742954, [Math.cos(t * 1.3) * 0.12, 0.52, Math.sin(t * 1.3) * 0.12], 0.12);
    i.put("cone", "glow", 16752704, [0, 0.66, 0], [0.17, 0.3, 0.17]);
  },
  boat(i) {
    for (const t of [-1, 1]) for (let e = 0; e < 3; e++) i.put("slab", "wood", e % 2 ? Wt : Qt, [t * (0.1 + e * 0.07), 0.08 + e * 0.09, 0], [0.09, 0.03, 0.92 - e * 0.04], [0, 0, t * (0.5 + e * 0.25)]);
    for (const t of [-0.25, 0.2]) i.put("slab", "wood", Qt, [0, 0.24, t], [0.44, 0.03, 0.1]);
    i.put("cone", "wood", Wt, [0, 0.2, 0.52], [0.24, 0.24, 0.2], [Gt, 0, 0]);
  },
  mask(i, t, e) {
    i.put("box", "stone", i.stone, [0, 0.35, -0.2], [0.34, 0.7, 0.3]), i.put("ball", "glass", 2301995, [0, 0.95, -0.16], [0.32, 0.42, 0.16]);
    for (const s of [-0.07, 0.07]) (e !== 2 || s < 0) && i.put("slab", "bone", he, [s, 1, -0.08], [0.07, e === 1 ? 0.012 : 0.035, 0.01]);
    i.put("slab", "bone", he, [0, 0.86, -0.085], [0.08, e === 0 ? 0.08 : 0.015, 0.01]), i.put("slab", "iron", Ve, [0, 0.55, -0.045], [0.24, 0.07, 0.01]);
  },
  crown(i, t, e) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.42, 0.6, 0.42]);
    const s = e === 0 ? "iron" : e === 1 ? "glass" : "bone", o = e === 0 ? Ve : e === 1 ? 16770752 : he;
    i.put("ring", s, o, [0, 0.67, 0], [0.17, 0.17, 0.24], [Gt + 0.12, 0, 0]);
    for (let a = 0; a < 5; a++) a !== e + 1 && i.put("cone", s, o, [Math.cos(a * 1.257) * 0.16, 0.76, Math.sin(a * 1.257) * 0.16], [0.06, 0.17, 0.06]);
  },
  plate(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.4, 0.6, 0.4]), i.put("cyl", "iron", At, [0, 0.65, 0.02], [0.66, 0.05, 0.66], [0.3, 0, 0]);
    for (let t = 0; t < 4; t++) i.put("slab", "dark", le, [-0.12 + t % 2 * 0.24, 0.69 - (t > 1 ? 0.07 : 0), t > 1 ? 0.16 : -0.08], [0.16, 6e-3, 0.02], [0.3, t % 2 ? 0.5 : -0.3, 0]);
  },
  telescope(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "wood", Qt, [Math.cos(t * 2.1) * 0.14, 0.4, Math.sin(t * 2.1) * 0.14], [0.035, 0.84, 0.035], [-Math.sin(t * 2.1) * 0.3, 0, Math.cos(t * 2.1) * 0.3]);
    i.put("cyl", "iron", At, [0, 0.9, 0.05], [0.13, 0.62, 0.13], [Gt - 0.25, 0, 0]), i.put("cyl", "iron", At, [0, 0.98, 0.36], [0.17, 0.08, 0.17], [Gt - 0.25, 0, 0]), i.put("cyl", "glass", 13624558, [0, 0.99, 0.41], [0.14, 0.02, 0.14], [Gt - 0.25, 0, 0]);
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
    i.put("cyl", "wood", Wt, [0, 0.22, 0], [0.46, 0.44, 0.46]), i.put("cyl", "iron", At, [0, 0.66, 0], [0.05, 0.44, 0.05]);
    for (let e = 0; e < 6; e++) {
      const s = e * 1.05 + t;
      i.put("cyl", "iron", At, [Math.cos(s) * 0.1, 0.8 + e % 3 * 0.06, Math.sin(s) * 0.1], [0.02, 0.26, 0.02], [Math.sin(s), 0, -Math.cos(s)]), i.put(e % 2 ? "ball" : "slab", e % 2 ? "glass" : "iron", e % 2 ? 12447479 : Ve, [Math.cos(s) * 0.22, 0.86 + e % 3 * 0.06, Math.sin(s) * 0.22], [0.06, 0.09, 0.03]);
    }
    i.put("ball", "clay", dd, [0.16, 0.48, 0.1], 0.05);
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
function st(i, t) {
  return new h.Color(i).multiplyScalar(t).getHex();
}
function gt(i, t) {
  const e = Math.sin(i * 12.9898 + t * 78.233) * 43758.5453;
  return e - Math.floor(e);
}
function Ne(i, t, e = 0.11, s = 0) {
  const o = [s, 0, 0], a = (n, r, l) => ti(t, o, n * e, r * e, l * e);
  i.put("ball", "bone", U.bone, t, [e * 1.15, e, e * 1.1], o), i.put("ball", "bone", U.boneOld, a(0, -0.35, 0.25), [e * 0.78, e * 0.42, e * 0.76], o);
  for (const n of [-1, 1])
    i.put("ball", "dark", U.char, a(n * 0.26, 0.02, 0.49), [e * 0.28, e * 0.3, e * 0.12], o), i.put("ball", "bone", U.bone, a(n * 0.4, -0.22, 0.35), [e * 0.24, e * 0.18, e * 0.3], o);
  i.put("ball", "dark", U.char, a(0, -0.2, 0.51), [e * 0.14, e * 0.18, e * 0.1], o), i.put("slab", "dark", U.char, a(0, -0.38, 0.52), [e * 0.46, e * 0.045, e * 0.06], o);
}
function ti(i, t, e, s, o) {
  const a = new h.Vector3(e, s, o).applyEuler(new h.Euler(...t));
  return [i[0] + a.x, i[1] + a.y, i[2] + a.z];
}
function Ti(i, t, e) {
  i.put("cyl", "bone", U.boneOld, ti(t, e, 0, 0, -0.035), [0.025, 0.22, 0.025], e), i.put("cyl", "bone", U.bone, ti(t, e, 0, 0, 0.055), [0.018, 0.16, 0.018], e);
  const s = new h.Euler().setFromQuaternion(
    new h.Quaternion().setFromEuler(new h.Euler(...e)).multiply(new h.Quaternion().setFromAxisAngle(new h.Vector3(1, 0, 0), Math.PI / 2))
  ), o = [s.x, s.y, s.z];
  for (let a = 0; a < 3; a++) {
    const n = 0.055 - a * 0.055, r = 0.18 - a * 0.015;
    i.put("ring", "bone", a === 1 ? U.boneOld : U.bone, ti(t, e, 0, n, 5e-3), [r, 0.13, 0.13], o);
  }
}
function $t(i, t, e, s, o = U.bone) {
  i.put("cyl", "bone", o, t, [0.035, e, 0.035], s);
}
const Pa = {
  ...ud,
  grave_open(i, t) {
    i.put("box", "stone", st(i.stone, 0.85), [-0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", st(i.stone, 0.85), [0.24, 0.07, 0], [0.09, 0.14, 0.86]), i.put("box", "stone", st(i.stone, 0.8), [0, 0.07, 0.4], [0.42, 0.14, 0.08]), i.put("box", "stone", st(i.stone, 0.8), [0, 0.07, -0.4], [0.42, 0.14, 0.08]), i.put("slab", "dark", U.char, [0, 0.03, 0], [0.4, 0.02, 0.74]), i.put("slab", "stone", i.stone, [0.37, 0.12, 0.02 + gt(t, 1) * 0.04], [0.42, 0.05, 0.84], [0, 0, -0.5]);
  },
  shield(i, t) {
    i.put("cyl", "iron", U.iron, [0, 0.32, 0], [0.52, 0.04, 0.52], [Math.PI / 2 - 0.14, 0, 0]), i.put("ball", "iron", U.bronze, [0, 0.33, 0.035], [0.13, 0.13, 0.08]), i.put("ring", "iron", U.bronze, [0, 0.32, 0.015], [0.5, 0.5, 0.5], [-0.14, 0, 0]), i.put("cyl", "wood", U.woodOld, [0.1, 0.26, -0.18], [0.035, 0.66, 0.035], [0.7, 0, 0.1 + gt(t, 1) * 0.2]);
  },
  machine(i, t) {
    i.put("box", "iron", U.iron, [0, 0.16, -0.12], [0.62, 0.3, 0.34]), i.put("cyl", "iron", U.bronze, [-0.14, 0.42, -0.12], [0.2, 0.36, 0.2], [0, 0, 0.2]), i.put("ring", "iron", U.iron, [0.22, 0.4, 0], [0.4, 0.4, 0.4], [0.3, 0.5, 0]), i.put("cyl", "iron", U.bronze, [0.2, 0.05, 0.24], [0.06, 0.44, 0.06], [Math.PI / 2, 0, 1 + gt(t, 1)]), i.put("box", "iron", st(U.iron, 0.7), [-0.24, 0.04, 0.22], [0.16, 0.05, 0.12], [0, gt(t, 2) * 3, 0]);
  },
  candle_heap(i, t) {
    for (let e = 0; e < 13; e++) {
      const s = gt(t, e) * Math.PI * 2, o = 0.05 + gt(t, e + 20) * 0.27, a = 0.05 + gt(t, e + 40) * 0.1;
      i.put("cyl", "wax", st(U.wax, 0.7 + gt(t, e + 60) * 0.3), [Math.cos(s) * o, a / 2 + (0.3 - o) * 0.25, Math.sin(s) * o], [0.05, a, 0.05], e % 4 === 0 ? [1.4, s, 0] : [0, 0, 0]);
    }
  },
  brazier_cold(i) {
    i.put("cyl", "iron", U.iron, [0, 0.16, 0], [0.06, 0.3, 0.06]), i.put("cyl", "iron", U.iron, [0, 0.02, 0], [0.24, 0.04, 0.24]), i.put("cyl", "iron", st(U.iron, 0.85), [0, 0.34, 0], [0.32, 0.12, 0.32]), i.put("ball", "stone", 9273444, [0, 0.39, 0], [0.27, 0.09, 0.27]);
  },
  portrait(i, t) {
    const e = [-0.2, 0, (gt(t, 1) - 0.5) * 0.12];
    i.put("box", "wood", U.gold, [0, 0.34, -0.3], [0.46, 0.62, 0.05], e), i.put("box", "wood", st(U.woodOld, 0.7), [0, 0.34, -0.272], [0.36, 0.52, 0.04], e), i.put("ball", "wood", st(U.wood, 1.35), [0, 0.4, -0.262], [0.16, 0.2, 0.03], e), i.put("box", "cloth", 4927290, [0, 0.2, -0.245], [0.26, 0.14, 0.03], e);
  },
  torch_stub(i, t) {
    const e = gt(t, 1) * 3;
    i.put("cyl", "wood", U.woodOld, [0, 0.035, 0], [0.05, 0.2, 0.05], [Math.PI / 2, 0, e]), i.put("ball", "dark", U.char, [Math.sin(-e) * 0.1, 0.04, Math.cos(e) * 0.1], [0.08, 0.07, 0.08]);
  },
  vigil_lamp(i, t, e) {
    i.put("cyl", "stone", i.stone, [0, 0.03, 0], [0.28, 0.06, 0.28]), i.put("cyl", "wood", U.wood, [0, 0.3, 0], [0.08, 0.52, 0.08]), i.put("cyl", "iron", U.bronze, [0, 0.6, 0], [0.2, 0.08, 0.2]), i.put("ball", "glow", 16762219, [0, 0.69, 0], [0.07, 0.13, 0.07]);
    for (let s = 0; s <= e; s++) i.put("ring", "bone", U.chalk, [0, 0.18 + s * 0.085, 0], [0.13, 0.13, 0.1], [Math.PI / 2, 0, 0]);
  },
  skeleton_sit(i, t) {
    i.put("ball", "bone", U.boneOld, [0, 0.07, -0.12], [0.18, 0.1, 0.14]), Ti(i, [0, 0.24, -0.16], [-0.35, 0, 0]), Ne(i, [0.05, 0.44, -0.1], 0.1, 0.5 + gt(t, 1) * 0.3), $t(i, [-0.07, 0.05, 0.08], 0.36, [Math.PI / 2, 0, 0.15]), $t(i, [0.07, 0.05, 0.08], 0.34, [Math.PI / 2, 0, -0.2]), $t(i, [-0.15, 0.16, -0.06], 0.26, [0.6, 0, 0.5]), $t(i, [0.16, 0.1, 0], 0.24, [1.2, 0, -0.4]);
  },
  skeleton_lie(i, t) {
    Ne(i, [0, 0.07, 0.36], 0.1, -1.2), Ti(i, [0, 0.07, 0.1], [-Math.PI / 2, 0, 0.2]), i.put("ball", "bone", U.boneOld, [0, 0.05, -0.14], [0.17, 0.08, 0.12]), $t(i, [-0.08, 0.03, -0.36], 0.36, [Math.PI / 2, 0, 0.1 + gt(t, 2) * 0.2]), $t(i, [0.08, 0.03, -0.34], 0.34, [Math.PI / 2, 0, -0.15]), $t(i, [-0.22, 0.03, 0.12], 0.28, [Math.PI / 2, 0, 0.9]), $t(i, [0.24, 0.03, 0.2], 0.26, [Math.PI / 2, 0, -1.3 + gt(t, 3)]);
  },
  skeleton_kneel(i) {
    $t(i, [-0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), $t(i, [0.07, 0.06, -0.1], 0.3, [Math.PI / 2, 0, 0]), i.put("ball", "bone", U.boneOld, [0, 0.16, -0.18], [0.17, 0.1, 0.13]), Ti(i, [0, 0.22, 0.02], [1, 0, 0]), Ne(i, [0, 0.12, 0.22], 0.1, 1.2), $t(i, [-0.12, 0.08, 0.16], 0.22, [1.4, 0, 0.2]), $t(i, [0.12, 0.08, 0.16], 0.22, [1.4, 0, -0.2]);
  },
  barricade(i, t) {
    i.put("slab", "wood", U.wood, [0, 0.26, -0.2], [0.86, 0.5, 0.06], [0.08, gt(t, 1) * 0.2 - 0.1, 0]), i.put("cyl", "wood", U.woodOld, [-0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]), i.put("cyl", "wood", U.woodOld, [0.36, 0.24, -0.05], [0.05, 0.34, 0.05], [Math.PI / 2, 0, 0]);
    for (let e = 0; e < 3; e++)
      i.put("slab", "wood", st(U.wood, 0.85 + e * 0.12), [0, 0.1 + e * 0.16, -0.16], [0.82, 0.145, 0.025], [0.08, 0, 0]);
    i.put("slab", "wood", U.woodOld, [0, 0.26, -0.135], [0.07, 0.48, 0.025], [0.08, 0, -0.65]), i.put("box", "wood", st(U.wood, 1.2), [0.25, 0.16, 0.12], 0.3, [0, 0.4, 0]), i.put("slab", "wood", U.woodOld, [-0.15, 0.02, 0.25], [0.7, 0.03, 0.09], [0, 0.6, 0]), i.put("slab", "wood", U.woodOld, [-0.05, 0.045, 0.32], [0.6, 0.03, 0.08], [0, -0.3, 0]);
  },
  candle_out(i, t) {
    const e = 0.06 + gt(t, 1) * 0.08;
    i.put("cyl", "clay", U.wax, [0, e / 2, 0], [0.04, e, 0.04]), i.put("cyl", "dark", U.char, [0, e + 0.012, 0], [6e-3, 0.025, 6e-3]), i.put("cyl", "clay", st(U.wax, 0.9), [0, 4e-3, 0], [0.08, 8e-3, 0.08]);
  },
  shrine_broken(i, t) {
    i.put("box", "stone", st(i.stone, 0.85), [0, 0.22, 0], [0.42, 0.44, 0.34]), i.put("rock", "stone", i.stone, [0.12, 0.5, 0.02], 0.14), i.put("rock", "stone", st(i.stone, 0.8), [0.3, 0.06, 0.24], 0.12), i.put("cone", "stone", st(i.stone, 1.1), [-0.26, 0.07, 0.24], [0.12, 0.3, 0.12], [0, 0, Math.PI / 2 + gt(t, 4) * 0.3]), i.put("ball", "stone", st(i.stone, 1.08), [-0.42, 0.075, 0.24], [0.11, 0.12, 0.11]), i.put("slab", "stone", st(i.stone, 0.7), [-0.16, 0.08, 0.24], [0.035, 0.13, 0.14]), i.put("ring", "stone", st(i.stone, 1.15), [0, 0.3, 0.18], [0.12, 0.12, 0.04]);
  },
  bedroll(i) {
    i.put("slab", "cloth", U.cloth, [0, 0.025, 0], [0.42, 0.05, 0.9]), i.put("slab", "cloth", st(U.cloth, 1.15), [0, 0.054, -0.23], [0.32, 0.02, 0.22]), i.put("cyl", "cloth", st(U.cloth, 0.8), [0, 0.07, 0.4], [0.12, 0.42, 0.12], [0, 0, Math.PI / 2]);
    for (const t of [-0.13, 0.13]) i.put("slab", "cloth", U.clothDark, [t, 0.13, 0.4], [0.035, 0.012, 0.13]);
  },
  cold_fire(i, t) {
    for (let e = 0; e < 7; e++) {
      const s = e / 7 * Math.PI * 2;
      i.put("rock", "stone", st(i.stone, 0.7 + gt(t, e) * 0.3), [Math.cos(s) * 0.24, 0.04, Math.sin(s) * 0.24], 0.1);
    }
    i.put("cyl", "dark", U.ash, [0, 6e-3, 0], [0.36, 0.012, 0.36]), i.put("cyl", "dark", U.char, [0, 0.05, 0], [0.04, 0.3, 0.04], [Math.PI / 2, 0.5, 0.3]), i.put("cyl", "dark", U.char, [0.02, 0.05, 0.02], [0.035, 0.26, 0.035], [Math.PI / 2, 2.1, -0.3]);
  },
  pack(i) {
    i.put("box", "cloth", U.clothDark, [0, 0.13, 0], [0.26, 0.26, 0.18], [0.2, 0, 0]), i.put("slab", "cloth", U.cloth, [0, 0.22, 0.1], [0.24, 0.1, 0.025], [0.2, 0, 0]);
    for (const t of [-0.075, 0.075])
      i.put("slab", "cloth", st(U.clothDark, 0.65), [t, 0.15, 0.115], [0.025, 0.19, 0.018]), i.put("slab", "iron", U.iron, [t, 0.12, 0.127], [0.035, 0.025, 8e-3]);
    i.put("cyl", "cloth", U.cloth, [0, 0.29, -0.015], [0.065, 0.24, 0.065], [0, 0, Math.PI / 2]);
  },
  page(i) {
    i.put("slab", "cloth", 9275256, [0, 6e-3, 0], [0.18, 0.01, 0.24], [0, 0.3, 0]), i.put("rock", "stone", i.stone, [0.04, 0.035, 0.03], 0.07);
  },
  chains(i) {
    for (let t = 0; t < 2; t++) {
      const e = t ? 0.16 : -0.16;
      i.put("ring", "iron", U.iron, [e, 0.55, -0.44], [0.08, 0.08, 0.08]);
      for (let s = 0; s < 4; s++) i.put("ring", "iron", st(U.iron, 0.9), [e * (1 - s * 0.2), 0.45 - s * 0.11, -0.44 + s * 0.03], [0.05, 0.05, 0.05], [0, s % 2 ? Math.PI / 2 : 0, 0]);
      i.put("ring", "iron", U.iron, [e * 0.3, 0.02, -0.3], [0.08, 0.08, 0.08], [Math.PI / 2, 0, 0]);
    }
  },
  tally(i) {
    i.put("ring", "bone", U.chalk, [0, 0.72, -0.49], [0.1, 0.1, 0.01]), i.put("cone", "bone", U.chalk, [0, 0.72, -0.488], [0.04, 0.1, 0.01]);
    for (let t = 0; t < 2; t++) for (let e = 0; e < 6; e++) i.put("slab", "bone", U.chalk, [-0.15 + e * 0.06, 0.5 - t * 0.09, -0.488], [0.012, 0.06, 5e-3], [0, 0, 0.2]);
  },
  pick(i, t) {
    i.put("cyl", "wood", U.wood, [0, 0.03, 0], [0.03, 0.6, 0.03], [Math.PI / 2, 0, 0]), i.put("box", "iron", U.iron, [0, 0.035, 0.27], [0.075, 0.055, 0.07]);
    for (const e of [-1, 1]) i.put("cone", "iron", U.iron, [e * 0.1, 0.035, 0.27], [0.055, 0.2, 0.045], [0, 0, -e * (Math.PI / 2 + gt(t, 1) * 0.1)]);
  },
  lantern_crushed(i) {
    i.put("slab", "iron", U.iron, [0, 0.025, 0], [0.17, 0.025, 0.16], [0, 0.4, 0.1]), i.put("slab", "iron", U.iron, [0.02, 0.1, 0], [0.15, 0.025, 0.14], [0.25, 0.4, 0.3]);
    for (const t of [-0.06, 0.06]) i.put("cyl", "iron", U.iron, [t, 0.06, 0.055], [0.012, 0.1, 0.012], [0.3, 0, t < 0 ? 0.3 : -0.35]);
    i.put("ring", "iron", U.iron, [0, 0.11, 0], [0.06, 0.06, 0.06]), i.put("ball", "glass", 14209200, [0.12, 0.01, 0.08], [0.04, 0.01, 0.03]), i.put("ball", "glass", 14209200, [-0.1, 0.01, 0.1], [0.03, 0.01, 0.04]);
  },
  rubble(i, t) {
    for (let e = 0; e < 6; e++) {
      const s = gt(t, e) * Math.PI * 2, o = gt(t, e + 9) * 0.3;
      i.put("rock", "stone", st(i.stone, 0.75 + gt(t, e + 3) * 0.3), [Math.cos(s) * o, 0.08 + (e < 2 ? 0.1 : 0), Math.sin(s) * o], 0.14 + gt(t, e + 5) * 0.12);
    }
  },
  alembic(i, t) {
    i.put("ball", "glass", 10135706, [0, 0.62, 0], [0.12, 0.12, 0.12]), i.put("cone", "glass", 10135706, [0, 0.72, 0], [0.04, 0.14, 0.04], [0, 0, 0.6 + gt(t, 1)]), i.put("cyl", "dark", 2893344, [0, 0.58, 0], [0.13, 0.03, 0.13]);
  },
  stain(i, t) {
    i.put("cyl", "dark", 2300953, [0, 3e-3, 0], [0.5 + gt(t, 1) * 0.3, 4e-3, 0.36 + gt(t, 2) * 0.2]);
  },
  crate_broken(i, t) {
    i.put("slab", "wood", U.woodOld, [0, 0.02, 0], [0.34, 0.04, 0.34]), i.put("slab", "wood", U.wood, [-0.15, 0.14, 0], [0.035, 0.25, 0.34], [0, 0, 0.06]), i.put("slab", "wood", st(U.wood, 1.1), [0, 0.14, -0.15], [0.34, 0.25, 0.035]), i.put("slab", "wood", U.woodOld, [0.13, 0.09, 0], [0.035, 0.14, 0.3], [0, 0, -0.2]);
    for (const e of [0.07, 0.2]) i.put("slab", "wood", U.woodOld, [0, e, -0.13], [0.32, 0.025, 0.015]);
    i.put("slab", "wood", U.woodOld, [0.25, 0.015, 0.2], [0.36, 0.025, 0.08], [0, gt(t, 2) * 3, 0]), i.put("slab", "wood", U.woodOld, [-0.22, 0.015, 0.26], [0.32, 0.025, 0.07], [0, gt(t, 3) * 3, 0]), i.put("slab", "wood", st(U.woodOld, 0.8), [-0.05, 0.31, 0.05], [0.34, 0.025, 0.1], [0.4, 0.3, 0]);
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
      const s = gt(t, e) * Math.PI * 2, o = gt(t, e + 20) * 0.28;
      $t(i, [Math.cos(s) * o, 0.03 + e % 3 * 0.03, Math.sin(s) * o], 0.2 + gt(t, e + 40) * 0.15, [Math.PI / 2, s, gt(t, e + 60) * 0.6], e % 2 ? U.bone : U.boneOld);
    }
    Ne(i, [0.05, 0.14, 0], 0.09, 0.8), Ne(i, [-0.18, 0.06, 0.15], 0.08, -0.6);
  },
  nest(i, t) {
    for (let e = 0; e < 14; e++) {
      const s = e / 14 * Math.PI * 2;
      i.put("cyl", "wood", st(7232058, 0.7 + gt(t, e) * 0.4), [Math.cos(s) * 0.3, 0.05, Math.sin(s) * 0.3], [0.025, 0.36, 0.025], [Math.PI / 2, -s + 0.4, 0.15]);
    }
    i.put("cyl", "cloth", 3945254, [0, 0.02, 0], [0.5, 0.03, 0.5]), Ne(i, [0.06, 0.07, -0.04], 0.07, 1.4);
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
      i.put("box", "cloth", 3812642, [e, 0.04, 0], [0.1, 0.08, 0.22], [0, gt(t, e > 0 ? 1 : 2) * 0.2 - 0.1, 0]), i.put("cyl", "dark", U.ash, [e, 0.085, -0.03], [0.07, 0.01, 0.09]);
  }
};
function pd(i, t) {
  const e = t.width;
  for (const s of t.stories ?? [])
    [...s.props, ...s.room?.awayProp ? [s.room.awayProp] : []].forEach((o, a) => {
      const n = Math.round(o.x), r = Math.round(o.y), l = r * e + n, c = n * 31 + r * 17 + a;
      i.atPoint(o.x, o.y, o.r, l), Pa[o.k]?.(i, c, o.v ?? 0);
    });
  [...t.strange?.props ?? [], ...t.meeting?.props ?? []].forEach((s, o) => {
    const a = Math.round(s.x), n = Math.round(s.y);
    i.atPoint(s.x, s.y, s.r, n * e + a), Pa[s.k]?.(i, a * 31 + n * 17 + o, s.v ?? 0);
  });
}
function de(i, t) {
  const e = [];
  return i.rows.forEach((s, o) => [...s].forEach((a, n) => a === t && e.push({ x: i.x + n, y: i.y + o }))), e;
}
function fd(i, t, e, s, o) {
  const a = t.landmark;
  if (!a) return;
  const n = t.width, r = a.x + (a.w - 1) / 2, l = a.y + (a.h - 1) / 2, c = Math.round(l) * n + Math.round(r), d = a.w >= a.h, u = d ? 0 : Math.PI / 2, p = de(a, "X");
  switch (a.id) {
    case "weeping_culvert": {
      const g = p[0], M = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, M), i.put("cyl", "stone", st(i.stone, 0.8), [0, 0.12, 0], [0.62, 0.24, 0.62]);
      for (let S = 0; S < 6; S++) i.put("cyl", "glass", U.water, [0, 0.35 + S * 0.22, 0], [0.26 - S * 0.012, 0.24, 0.2 - S * 0.01]);
      i.put("ring", "glass", 15398648, [0, 0.08, 0], [0.46, 0.46, 0.2], [Math.PI / 2, 0, 0]), i.put("ring", "glass", 15398648, [0, 0.05, 0], [0.7, 0.7, 0.14], [Math.PI / 2, 0, 0]), i.put("box", "stone", st(i.stone, 0.7), [0, 1.72, 0], [0.7, 0.26, 0.7]), i.put("ring", "dark", U.char, [0, 1.58, 0], [0.24, 0.24, 0.3], [Math.PI / 2, 0, 0]), i.put("slab", "dark", U.char, [0.42, 0.9, 0], [0.04, 1.3, 0.16]), s.push({ kind: "drip", x: g.x, y: 1.5, z: g.y, idx: M, color: U.water }), s.push({ kind: "drip", x: g.x + 0.12, y: 1.5, z: g.y - 0.08, idx: M, color: U.water }), e.push({ x: g.x, y: 0.4, z: g.y, idx: M, color: 10476774, size: 1.1, flick: 0.15 });
      for (const S of de(a, "~")) o.push({ x: S.x, z: S.y, idx: S.y * n + S.x, scale: 2.1 });
      break;
    }
    case "sunken_bell": {
      const g = p[0], M = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0.6, M), i.put("cone", "iron", U.bronze, [0, 0.3, 0], [0.9, 0.95, 0.9], [0, 0, 1.25]), i.put("ring", "iron", st(U.bronze, 0.85), [-0.42, 0.12, 0], [0.48, 0.48, 0.5], [0, Math.PI / 2, 0.3]), i.put("ring", "iron", st(U.bronze, 1.15), [0.05, 0.42, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]), i.put("ball", "iron", U.iron, [-0.48, 0.1, 0.12], 0.16);
      for (let S = 0; S < 5; S++) i.put("ring", "iron", U.iron, [-0.4 + S * 0.08, 0.06 + S % 2 * 0.02, 0.18 + S * 0.03], 0.06, [0, S % 2 ? Math.PI / 2 : 0, 0]);
      e.push({ x: g.x, y: 0.2, z: g.y, idx: M, color: 9425092, size: 0.7, flick: 0.05 });
      break;
    }
    case "warden_gate": {
      for (const M of p) {
        const S = M.y * n + M.x;
        i.atPoint(M.x, M.y, u, S), i.put("box", "stone", st(i.stone, 0.9), [0, 0.68, 0], [0.98, 1.36, 0.6]), i.put("slab", "stone", st(i.stone, 0.7), [0, 0.06, 0], [1, 0.12, 0.7]);
      }
      const g = de(a, "G")[0];
      if (g) {
        const M = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, M), i.put("slab", "stone", st(i.stone, 1.1), [0, 1.46, 0], [(a.w >= a.h, 5), 0.22, 0.72]), i.put("box", "iron", U.iron, [0, 0.62, 0.08], [0.22, 0.26, 0.08]), i.put("ring", "iron", U.iron, [0, 0.8, 0.08], [0.1, 0.1, 0.1]);
        for (const S of [-0.37, 0.37])
          i.put("ring", "iron", U.bronze, [-0.12, 1.46, S], [0.07, 0.07, 0.04]), i.put("slab", "iron", U.bronze, [0.04, 1.46, S], [0.24, 0.035, 0.02]);
      }
      break;
    }
    case "gaol_beacon": {
      const g = p[0], M = g.y * n + g.x;
      i.atPoint(g.x, g.y, 0, M), i.put("cyl", "stone", st(i.stone, 0.75), [0, 0.08, 0], [0.9, 0.16, 0.9]), i.put("cyl", "stone", st(i.stone, 0.95), [0, 0.95, 0], [0.42, 1.6, 0.42]);
      for (const S of [0.4, 1, 1.55]) i.put("ring", "iron", U.iron, [0, S, 0], [0.24, 0.24, 0.2], [Math.PI / 2, 0, 0]);
      i.put("cyl", "iron", U.iron, [0, 1.8, 0], [0.5, 0.06, 0.5]);
      for (let S = 0; S < 6; S++) {
        const k = S / 6 * Math.PI * 2;
        i.put("cyl", "iron", U.iron, [Math.cos(k) * 0.22, 2, Math.sin(k) * 0.22], [0.025, 0.38, 0.025]);
      }
      i.put("cone", "iron", st(U.iron, 0.8), [0, 2.3, 0], [0.56, 0.26, 0.56]), i.put("cyl", "dark", U.char, [0, 1.88, 0], [0.04, 0.08, 0.04]), i.put("cyl", "dark", U.ash, [0, 1.84, 0], [0.3, 0.02, 0.3]);
      break;
    }
    case "broken_span": {
      for (const M of de(a, "b")) {
        const S = M.y * n + M.x, k = d ? Math.sign(r - M.x) : 0, y = d ? 0 : Math.sign(l - M.y);
        i.atPoint(M.x, M.y, Math.atan2(k, y), S), i.put("slab", "stone", st(i.stone, 0.9), [0, -0.04, 0.55], [0.8, 0.16, 1.1]);
        for (const f of [-0.36, 0.36])
          i.put("slab", "stone", st(i.stone, 0.8), [f, 0.18, 0.4], [0.1, 0.3, 0.8]), i.put("cyl", "stone", st(i.stone, 0.7), [f, 0.2, 0.02], [0.14, 0.4, 0.14]);
        i.put("rock", "stone", st(i.stone, 0.7), [0.2, -0.02, 1.12], 0.2), i.put("rock", "stone", st(i.stone, 0.6), [-0.15, -0.08, 1.15], 0.16), i.put("rock", "stone", st(i.stone, 0.75), [0, -0.3, 1], 0.22);
      }
      const g = de(a, "b")[0];
      g && (i.atPoint(g.x, g.y, 0, g.y * n + g.x), i.put("ring", "stone", st(i.stone, 1.25), [0, 0.32, 0.03], [0.08, 0.08, 0.03], [Math.PI / 2, 0, 0]));
      break;
    }
    case "glimmer_garden": {
      const g = de(a, "*");
      for (const M of [...de(a, '"'), ...de(a, ",")]) {
        const S = M.y * n + M.x, k = g.reduce((f, v) => Math.hypot(v.x - M.x, v.y - M.y) < Math.hypot(f.x - M.x, f.y - M.y) ? v : f, g[0]), y = Math.atan2(k.x - M.x, k.y - M.y);
        for (let f = 0; f < 3; f++) {
          const v = (gt(S, f) - 0.5) * 0.6, G = (gt(S, f + 7) - 0.5) * 0.6;
          i.atPoint(M.x + v, M.y + G, y, S);
          const O = 0.3 + gt(S, f + 3) * 0.3;
          i.put("cyl", "bone", 12175552, [0, O / 2, 0.04], [0.02, O, 0.02], [0.35, 0, 0]), i.put("ball", "glow", 7327712, [0, O, 0.12], 0.06);
        }
      }
      for (const M of g) e.push({ x: M.x, y: 0.5, z: M.y, idx: M.y * n + M.x, color: U.cyan, size: 1.2, flick: 0.1 });
      s.push({ kind: "magic", x: r, y: 0.2, z: l, idx: c, color: U.cyan });
      break;
    }
    case "sovereign_likeness": {
      const g = p.reduce((f, v) => f + v.x, 0) / p.length, M = p.reduce((f, v) => f + v.y, 0) / p.length, S = Math.round(M) * n + Math.round(g), k = t.rooms[a.roomId], y = k ? Math.atan2(k.x + k.w / 2 - g, k.y + k.h / 2 - M) : 0;
      i.atPoint(g, M, y, S), i.put("box", "stone", st(i.stone, 0.75), [0, 0.22, 0], [1.7, 0.44, 1.7]), i.put("slab", "iron", U.gold, [0, 0.45, 0.86], [1.5, 0.05, 0.03]), i.put("cone", "stone", st(i.stone, 1.05), [0, 1.2, 0], [1, 1.55, 0.9]), i.put("ball", "stone", st(i.stone, 1.05), [0, 1.95, 0], [0.8, 0.35, 0.55]), i.put("ball", "stone", st(i.stone, 1.1), [0, 2.28, 0.02], [0.32, 0.36, 0.32]), i.put("rock", "stone", st(i.stone, 0.85), [0, 2.48, 0], [0.26, 0.1, 0.26]), i.put("cyl", "stone", st(i.stone, 1.05), [0.3, 1.85, 0.4], [0.12, 0.7, 0.12], [1.25, 0, -0.25]), i.put("box", "stone", st(i.stone, 1.1), [0.36, 1.72, 0.76], [0.2, 0.06, 0.24]), e.push({ x: g, y: 0.6, z: M, idx: S, color: 16764794, size: 0.9, flick: 0.5 });
      break;
    }
    case "quiet_library": {
      const g = de(a, "l")[0];
      if (g) {
        const M = g.y * n + g.x;
        i.atPoint(g.x, g.y, u, M), i.put("cyl", "wood", U.wood, [0, 0.22, 0], [0.08, 0.44, 0.08]), i.put("slab", "wood", U.wood, [0, 0.46, 0], [0.42, 0.04, 0.32], [0.35, 0, 0]), i.put("slab", "cloth", 13221798, [0, 0.49, 0.01], [0.36, 0.01, 0.26], [0.35, 0, 0]), i.put("cyl", "clay", 6969928, [0.2, 0.05, -0.18], [0.1, 0.1, 0.1]), e.push({ x: g.x, y: 0.5, z: g.y, idx: M, color: 15260864, size: 0.5, flick: 0 });
      }
      s.push({ kind: "dust", x: r, y: 1.2, z: l, idx: c, color: 14209216 });
      break;
    }
    case "ember_choir": {
      const g = p.reduce((M, S) => Math.hypot(M.x - r, M.y - l) < Math.hypot(S.x - r, S.y - l) ? M : S, p[0]);
      for (const M of p) {
        const S = M.y * n + M.x;
        if (M === g) {
          i.atPoint(M.x, M.y, 0, S), i.put("cyl", "iron", U.iron, [0, 0.3, 0], [0.12, 0.6, 0.12]), i.put("cyl", "iron", st(U.iron, 0.85), [0, 0.66, 0], [0.62, 0.14, 0.62]), i.put("rock", "dark", U.ash, [0, 0.74, 0], [0.46, 0.08, 0.46]), i.put("rock", "dark", U.char, [0.1, 0.78, 0.05], 0.1);
          continue;
        }
        i.atPoint(M.x, M.y, Math.atan2(g.x - M.x, g.y - M.y), S), i.put("box", "stone", st(i.stone, 0.85), [0, 0.18, -0.05], [0.46, 0.36, 0.5]), i.put("cone", "stone", st(i.stone, 0.95), [0, 0.6, 0], [0.48, 0.62, 0.42]), i.put("ball", "stone", st(i.stone, 1), [0, 0.98, 0.05], 0.24), i.put("ball", "dark", U.char, [0, 0.94, 0.16], [0.07, 0.09, 0.04]), i.put("cyl", "dark", U.ash, [0, 5e-3, 0.25], [0.3, 0.01, 0.2]);
      }
      s.push({ kind: "ember", x: g.x, y: 0.8, z: g.y, idx: g.y * n + g.x, color: 16752736 }), e.push({ x: g.x, y: 0.78, z: g.y, idx: g.y * n + g.x, color: 16747082, size: 0.55, flick: 0.6 });
      break;
    }
    case "heart_gate": {
      const [g, M] = p;
      if (!g || !M) break;
      const S = (g.x + M.x) / 2, k = (g.y + M.y) / 2, y = Math.round(k) * n + Math.round(S), f = Math.hypot(M.x - g.x, M.y - g.y) / 2, v = Math.atan2(M.x - g.x, M.y - g.y) + Math.PI / 2;
      i.atPoint(S, k, v, y), i.put("ring", "iron", U.glassDark, [0, 0, 0], [f * 2, f * 2.3, 1.6]);
      for (const G of [-f, f]) i.put("box", "iron", U.glassDark, [G, 0.3, 0], [0.42, 0.6, 0.42]);
      for (let G = 0; G < 5; G++) {
        const O = 0.25 + G * 0.12;
        i.put("slab", "glow", U.ember, [Math.cos(Math.PI * O) * f * 1.06, Math.sin(Math.PI * O) * f * 1.13, 0.1], [0.06, 0.24, 0.02], [0, 0, Math.PI * O + (G % 2 ? 0.5 : -0.4)]);
      }
      e.push({ x: S, y: f * 1.1, z: k, idx: y, color: U.ember, size: 1.3, flick: 0.35 }), s.push({ kind: "ember", x: S, y: 0.3, z: k, idx: y, color: U.ember });
      break;
    }
  }
}
function md(i) {
  const t = /* @__PURE__ */ new Set();
  i.strange && t.add(i.strange.y * i.width + i.strange.x), i.meeting && t.add(i.meeting.y * i.width + i.meeting.x);
  const e = i.landmark;
  if (!e) return t;
  for (const s of de(e, "X")) t.add(s.y * i.width + s.x);
  return t;
}
const ka = {
  // camp = an expedition that got this far and no further; ritual = a chalk circle someone drew down here
  sewers: { flooded: 4, storage: 3, plain: 2, shrine: 1, guardpost: 1, collapsed: 1, burial: 0.5, camp: 1.2, ritual: 0.3 },
  prison: { cells: 4, guardpost: 3, plain: 2, storage: 1.5, burial: 1, collapsed: 1, flooded: 0.5, camp: 1, ritual: 0.6 },
  caves: { collapsed: 4, plain: 2, flooded: 1.5, burial: 1.5, storage: 1, shrine: 1, camp: 1.5, ritual: 0.8 },
  metropolis: { shrine: 3, burial: 2.5, plain: 2, storage: 1.5, guardpost: 1.5, collapsed: 1, camp: 0.8, ritual: 1.5 },
  halls: { burial: 3, shrine: 3, collapsed: 2.5, plain: 1.5, guardpost: 1, storage: 0.5, camp: 0.6, ritual: 2 }
}, gd = {
  sewers: 10479832,
  prison: 12109055,
  caves: 9433343,
  metropolis: 16767114,
  halls: 16743018
}, Ia = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function xt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function n0(i) {
  const t = i.seed;
  return typeof t == "number" ? t >>> 0 : i.depth * 7919;
}
const wd = {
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
}, yd = {
  collapsed: "collapsed",
  armory: "guardpost",
  nest: "storage",
  ritual: "ritual",
  sanctuary: "shrine",
  crypt: "burial",
  cells: "cells",
  flooded: "flooded"
}, Md = /* @__PURE__ */ new Set(["standard", "trap", "statue", "timed_arena", "cursed_vault"]);
function xd(i) {
  const t = /* @__PURE__ */ new Map(), e = n0(i), s = i.width;
  for (const o of i.rooms) {
    const a = wd[o.kind];
    if (a) {
      t.set(o.id, a);
      continue;
    }
    if (o.landmark || o.story) {
      t.set(o.id, "plain");
      continue;
    }
    const n = o.feature ? yd[o.feature] : void 0;
    if (n) {
      t.set(o.id, n);
      continue;
    }
    if (!Md.has(o.kind)) {
      t.set(o.id, "plain");
      continue;
    }
    let r = 0;
    for (let y = o.y; y < o.y + o.h; y++) for (let f = o.x; f < o.x + o.w; f++) i.tiles[y * s + f]?.type === E.Water && r++;
    if (r / (o.w * o.h) >= 0.18 && xt(o.x, o.y, e, 7) < (i.region === "sewers" ? 0.85 : 0.5)) {
      t.set(o.id, "flooded");
      continue;
    }
    const c = ka[i.region] ?? ka.sewers, d = ((i.depth - 1) % 5 + 5) % 5 / 4, u = Object.entries(c).map(([y, f]) => [y, y === "collapsed" ? f * (1 + d * 0.7) : y === "plain" ? f * (1 - d * 0.4) : y === "camp" ? f * (1 + d * 0.5) : f]), p = o.w * o.h < 12, g = u.filter(([y]) => !(p && (y === "burial" || y === "shrine" || y === "ritual"))), M = g.reduce((y, [, f]) => y + f, 0);
    let S = xt(o.x * 3 + o.w, o.y * 5 + o.h, e, i.depth) * M, k = "plain";
    for (const [y, f] of g)
      if (S -= f, S <= 0) {
        k = y;
        break;
      }
    t.set(o.id, k);
  }
  return t;
}
const bd = {
  box: () => new V(1, 1, 1),
  slab: () => new h.BoxGeometry(1, 1, 1),
  cyl: () => new h.CylinderGeometry(0.5, 0.5, 1, 12),
  ball: () => new h.SphereGeometry(0.5, 12, 8),
  rock: () => new h.DodecahedronGeometry(0.5, 0),
  ring: () => new h.TorusGeometry(0.5, 0.12, 6, 14),
  cone: () => new h.ConeGeometry(0.5, 1, 8),
  // whole props baked into one piece, standing on y = 0 (use with 'timber', which reads their painted shades)
  cask: rl,
  crate: ll
}, Sd = {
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
}, nt = {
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
class vd {
  constructor(t) {
    x(this, "parts", []);
    x(this, "base", new h.Matrix4());
    x(this, "o", new h.Object3D());
    x(this, "idx", 0);
    x(this, "cut");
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
function ft(i, t, e = 0.2) {
  return new h.Color(i).multiplyScalar(1 - e / 2 + t * e).getHex();
}
function Pd(i, t) {
  const e = 1 + Math.floor(t(1) * 3);
  let s = 0;
  for (let o = 0; o < e; o++) {
    const a = (o === 0 ? 0.38 : 0.3) + t(2 + o) * 0.06, n = (t(5 + o) - 0.5) * 0.3, r = ft(o % 2 ? nt.woodPale : nt.wood, t(9 + o));
    if (i.put("crate", "timber", r, [n, s, 0.06 + a / 2], a, [0, (t(12 + o) - 0.5) * 0.5, 0]), s += a * 1.05, t(20 + o) < 0.35) break;
  }
  t(30) < 0.5 && (i.put("slab", "wood", ft(nt.woodPale, t(31)), [0.35, 0.012, 0.45], [0.4, 0.02, 0.08], [0, t(32) * 3, 0]), i.put("slab", "wood", ft(nt.wood, t(33)), [0.3, 0.012, 0.36], [0.36, 0.02, 0.07], [0, t(34) * 3, 0]));
}
function kd(i, t) {
  const e = 2 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = (s - (e - 1) / 2) * 0.2 + (t(2 + s) - 0.5) * 0.06, a = 0.2 + t(6 + s) * 0.06, n = ft(nt.cloth, t(9 + s), 0.3);
    i.put("ball", "cloth", n, [o, a * 0.42, 0.14 + t(12 + s) * 0.06], [a, a * 0.85, a * 0.9]), i.put("ball", "cloth", n, [o, a * 0.88, 0.14 + t(12 + s) * 0.06], [a * 0.35, a * 0.3, a * 0.35]);
  }
  t(20) < 0.5 && i.put("ball", "cloth", nt.straw, [0.15, 0.01, 0.38], [0.32, 0.02, 0.2], [0, t(21) * 3, 0]);
}
function Id(i, t) {
  const e = 1 + Math.floor(t(1) * 2);
  for (let s = 0; s < e; s++) {
    const o = (s - (e - 1) / 2) * 0.36, a = ft(nt.woodDark, t(2 + s));
    if (s === 1 && t(5) < 0.5) {
      i.put("cask", "timber", a, [o, 0.17, 0.1], 1, [Math.PI / 2, 0, t(6) - 0.5]), i.put("slab", "wood", a, [o + 0.2, 0.01, 0.55], [0.06, 0.02, 0.36], [0, t(7) * 3, 0]);
      continue;
    }
    i.put("cask", "timber", a, [o, 0, 0.2], 1, [0, t(8 + s) * 6, 0]);
  }
  t(10) < 0.5 && i.put("ring", "cloth", 9074e3, [0.42, 0.02, 0.42], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function Ca(i, t) {
  i.put("cyl", "iron", nt.rust, [(t(1) - 0.5) * 0.4, 0.34, 0.06], [0.16, 0.18, 0.16], [Math.PI / 2, 0, 0], !0), i.put("ring", "iron", 5913130, [(t(1) - 0.5) * 0.4, 0.34, 0.15], [0.18, 0.18, 0.3], [0, 0, 0], !0), i.put("ball", "cloth", 3099186, [(t(1) - 0.5) * 0.4, 8e-3, 0.2], [0.3, 0.015, 0.22]);
}
function Ta(i, t) {
  for (let e = 0; e < 4; e++)
    i.put("rock", "stone", ft(12104870, t(e)), [(t(4 + e) - 0.5) * 0.7, 0.02 + t(8 + e) * 0.35, 0.025], [0.12, 0.06 + t(12 + e) * 0.1, 0.04], [0, 0, t(16 + e)], !0);
}
function Cd(i, t, e, s, o) {
  const a = i.stone;
  i.put("box", "stone", ft(a, t(1), 0.1), [0, 0.2, 0.22], [0.72, 0.4, 0.34]), i.put("box", "stone", ft(a, t(2), 0.1), [0, 0.43, 0.22], [0.84, 0.06, 0.42]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.462, 0.22], [0.26, 0.012, 0.44]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.3, 0.442], [0.26, 0.3, 8e-3]), i.put("cyl", "stone", ft(a, t(4), 0.1), [0, 0.6, 0.1], [0.16, 0.26, 0.14]), i.put("ball", "stone", ft(a, t(5), 0.1), [0, 0.78, 0.1], [0.12, 0.13, 0.12]), i.put("cone", "stone", ft(a, t(6), 0.1), [0, 0.84, 0.09], [0.16, 0.12, 0.15]), i.put("cyl", "iron", 6969914, [0, 0.49, 0.3], [0.16, 0.04, 0.16]);
  const n = 3 + Math.floor(t(7) * 3);
  for (let l = 0; l < n; l++) {
    const c = (l / (n - 1) - 0.5) * 0.68 + (t(8 + l) - 0.5) * 0.04, d = 0.05 + t(14 + l) * 0.1, u = 0.16 + l % 2 * 0.14;
    i.put("cyl", "wax", nt.wax, [c, 0.465 + d / 2, u], [0.035, d, 0.035]);
    const p = i.world([c, 0.5 + d, u]);
    e.push({ x: p.x, y: p.y, z: p.z, idx: i.idx, color: 16757594, size: 0.55, flick: 0.9 });
  }
  const r = i.world([0, 0.9, 0.12]);
  s.push({ kind: "magic", x: r.x, y: r.y, z: r.z, idx: i.idx, color: o }), e.push({ x: r.x, y: 0.75, z: r.z, idx: i.idx, color: o, size: 1.1, flick: 0.15 });
  for (const l of [-0.22, 0.22]) i.put("cyl", "stone", ft(a, t(20), 0.15), [l, 0.02, 0.62], [0.2, 0.04, 0.16]);
}
function fs(i, t, e) {
  const s = 2 + Math.floor(t(1) * 4);
  for (let o = 0; o < s; o++) {
    const a = (t(2 + o) - 0.5) * 0.6, n = 0.06 + t(8 + o) * 0.16, r = 0.04 + t(14 + o) * 0.12;
    if (i.put("cyl", "wax", nt.wax, [a, r / 2, n], [0.04, r, 0.04]), i.put("cyl", "wax", nt.wax, [a, 3e-3, n], [0.09, 6e-3, 0.09]), t(20 + o) < 0.7) {
      const l = i.world([a, r + 0.03, n]);
      e.push({ x: l.x, y: l.y, z: l.z, idx: i.idx, color: 16757594, size: 0.5, flick: 1 });
    }
  }
}
function Td(i, t) {
  const e = (t(1) - 0.5) * 0.3;
  if (i.put("slab", "cloth", ft(6116416, t(2), 0.3), [0, 0.02, 0.3], [0.78, 0.04, 0.34], [0, e, 0]), i.put("cyl", "cloth", ft(7299656, t(3), 0.3), [-0.36, 0.07, 0.3], [0.12, 0.34, 0.12], [Math.PI / 2, e, 0]), i.put("box", "cloth", ft(5916208, t(4), 0.25), [0.42, 0.13, 0.12], [0.24, 0.26, 0.16], [0.12, (t(5) - 0.5) * 0.6, 0.05]), i.put("slab", "cloth", 4141346, [0.42, 0.27, 0.13], [0.24, 0.02, 0.17], [0.3, 0, 0]), t(6) < 0.6)
    for (let s = 0; s < 3; s++) i.put("slab", "wax", ft(13616035, t(7 + s), 0.2), [0.1 + t(10 + s) * 0.4, 6e-3, 0.45 + t(13 + s) * 0.12], [0.1, 4e-3, 0.13], [0, t(16 + s) * 3, 0]);
}
function _d(i, t) {
  i.put("cyl", "dark", 2762018, [0, 6e-3, 0.42], [0.32, 0.012, 0.32]);
  const s = 7;
  for (let o = 0; o < s; o++) {
    const a = o / s * Math.PI * 2 + t(1);
    i.put("rock", "stone", ft(nt.stoneDark, t(2 + o)), [Math.cos(a) * 0.2, 0.035, 0.42 + Math.sin(a) * 0.2], [0.09, 0.07, 0.08], [t(9 + o), t(12 + o) * 3, 0]);
  }
  for (let o = 0; o < 3; o++) i.put("cyl", "dark", 1841174, [(t(20 + o) - 0.5) * 0.12, 0.025, 0.42 + (t(23 + o) - 0.5) * 0.12], [0.028, 0.26, 0.028], [Math.PI / 2, t(26 + o) * 3, 0.2]);
  t(30) < 0.6 && i.put("cyl", "iron", nt.iron, [0.34, 0.07, 0.2], [0.16, 0.14, 0.16], [Math.PI / 2 - 0.2, t(31) * 3, 0]);
}
function zd(i, t) {
  i.put("box", "iron", nt.iron, [-0.25, 0.09, 0.14], [0.11, 0.16, 0.11]), i.put("cone", "iron", nt.iron, [-0.25, 0.2, 0.14], [0.08, 0.07, 0.08]), i.put("ring", "iron", nt.rust, [-0.25, 0.25, 0.14], [0.05, 0.05, 0.05]), t(1) < 0.55 ? (i.put("slab", "iron", 9080468, [0.18, 0.18, 0.18], [0.05, 0.34, 0.012], [0, 0, (t(2) - 0.5) * 0.25]), i.put("slab", "iron", nt.rust, [0.18, 0.36, 0.18], [0.18, 0.03, 0.03], [0, 0, (t(2) - 0.5) * 0.25]), i.put("cyl", "wood", nt.woodDark, [0.18, 0.43, 0.18], [0.025, 0.12, 0.025])) : i.put("ring", "cloth", 9074e3, [0.2, 0.02, 0.3], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function Dd(i, t, e, s, o) {
  i.put("ring", "bone", o, [0, 6e-3, 0], [e, e, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "bone", o, [0, 6e-3, 0], [e * 0.72, e * 0.72, 0.035], [Math.PI / 2, 0, 0]);
  const a = 5;
  for (let n = 0; n < a; n++) {
    const r = n / a * Math.PI * 2 + t(1), l = Math.cos(r) * e * 0.5, c = Math.sin(r) * e * 0.5, d = (n + 2) / a * Math.PI * 2 + t(1), u = Math.cos(d) * e * 0.5, p = Math.sin(d) * e * 0.5, g = Math.hypot(u - l, p - c);
    i.put("slab", "bone", o, [(l + u) / 2, 5e-3, (c + p) / 2], [g, 3e-3, 0.025], [0, -Math.atan2(p - c, u - l), 0]);
    const M = 0.03 + t(4 + n) * 0.05;
    if (i.put("cyl", "wax", nt.wax, [l, M / 2, c], [0.035, M, 0.035]), t(10 + n) < 0.35) {
      const S = i.world([l, M + 0.025, c]);
      s.push({ x: S.x, y: S.y, z: S.z, idx: i.idx, color: 16755021, size: 0.42, flick: 1 });
    }
  }
}
function _a(i, t) {
  for (const s of [-0.3, 0.3]) i.put("box", "wood", nt.woodDark, [s, 0.32, 0.1], [0.05, 0.64, 0.05]);
  i.put("box", "wood", nt.woodDark, [0, 0.56, 0.1], [0.66, 0.05, 0.05]), i.put("box", "wood", nt.woodDark, [0, 0.12, 0.1], [0.66, 0.04, 0.05]);
  const e = 1 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = -0.18 + s * 0.18, a = (t(2 + s) - 0.5) * 0.12;
    i.put("cyl", "wood", nt.wood, [o, 0.44, 0.13], [0.024, 0.86, 0.024], [0.08, 0, a]), i.put("cone", "iron", nt.iron, [o - a * 0.45, 0.92, 0.165], [0.045, 0.12, 0.03], [0.08, 0, a]);
  }
  t(9) < 0.6 && i.put("cyl", "wood", nt.wood, [0.05, 0.02, 0.5], [0.024, 0.9, 0.024], [0, t(10) * 0.6 - 0.3, Math.PI / 2]);
}
function Ad(i, t) {
  const e = (t(1) - 0.5) * 0.5;
  i.put("box", "wood", ft(nt.wood, t(2)), [0, 0.26, 0.3], [0.78, 0.5, 0.05], [0, e, 0]);
  for (const s of [-0.3, 0.3])
    for (const o of [0.08, 0.44]) i.put("cyl", "wood", nt.woodDark, [s, o, 0.12], [0.04, 0.34, 0.04], [Math.PI / 2, 0, 0]);
  i.put("cyl", "wood", nt.woodPale, [0.4, 0.1, 0.58], [0.2, 0.04, 0.2], [Math.PI / 2, t(3), 0]), i.put("ball", "iron", nt.iron, [-0.32, 0.05, 0.56], [0.16, 0.13, 0.17], [0.3, t(4) * 3, 0]), i.put("slab", "bone", nt.bone, [-0.05, 0.015, 0.6], 0.03, [0, t(5), 0]), i.put("slab", "bone", nt.bone, [0.02, 0.015, 0.64], 0.03, [0, t(6), 0]), i.put("cyl", "iron", 6971216, [0.15, 0.06, 0.52], [0.07, 0.11, 0.07], [Math.PI / 2, 0, t(7)]);
}
function za(i, t, e, s, o) {
  for (let r = 0; r < 3; r++) {
    const l = r / 3 * Math.PI * 2;
    i.put("cyl", "iron", nt.iron, [Math.cos(l) * 0.09, 0.2, 0.3 + Math.sin(l) * 0.09], [0.022, 0.42, 0.022], [Math.sin(l) * 0.25, 0, -Math.cos(l) * 0.25]);
  }
  i.put("cyl", "iron", 3816770, [0, 0.42, 0.3], [0.3, 0.09, 0.3]), i.put("ring", "iron", 3816770, [0, 0.46, 0.3], [0.3, 0.3, 0.25], [Math.PI / 2, 0, 0]);
  for (let r = 0; r < 4; r++) i.put("rock", "dark", o ? 5904904 : 2761760, [(t(1 + r) - 0.5) * 0.14, 0.48, 0.3 + (t(5 + r) - 0.5) * 0.14], 0.07);
  const n = i.world([0, 0.52, 0.3]);
  o ? (e.push({ x: n.x, y: n.y + 0.05, z: n.z, idx: i.idx, color: 16747050, size: 1.4, flick: 1 }), s.push({ kind: "ember", x: n.x, y: n.y, z: n.z, idx: i.idx, color: 16752704 })) : e.push({ x: n.x, y: n.y, z: n.z, idx: i.idx, color: 11024912, size: 0.45, flick: 0.4 });
}
function Da(i, t, e) {
  const s = i.stone, o = 8 + Math.floor(t(1) * 7);
  for (let n = 0; n < o; n++) {
    const r = t(2 + n) * Math.PI, l = Math.sqrt(t(30 + n)) * 0.5, c = 0.1 + t(60 + n) * 0.2 * (1 - l);
    i.put("rock", "stone", ft(s, t(90 + n), 0.3), [Math.cos(r) * l * 0.9, c * 0.35, 0.05 + Math.sin(r) * l * 0.75], [c, c * 0.7, c * 0.9], [t(120 + n) * 3, t(150 + n) * 6, 0]);
  }
  t(200) < 0.6 ? i.put("cyl", "stone", ft(s, t(201), 0.1), [(t(202) - 0.5) * 0.3, 0.16, 0.48], [0.32, 0.42, 0.32], [Math.PI / 2, 0, t(203) * 3]) : i.put("box", "wood", nt.woodDark, [(t(204) - 0.5) * 0.3, 0.45, 0.32], [0.12, 1, 0.12], [0.62, 0, (t(205) - 0.5) * 0.4]);
  const a = i.world([0, 1.15, 0.3]);
  e.push({ kind: "dust", x: a.x, y: a.y, z: a.z, idx: i.idx, color: 12103064 });
}
function Gd(i, t) {
  const e = i.stone;
  i.put("box", "stone", ft(e, t(1), 0.1), [0, 0.18, 0.24], [0.9, 0.36, 0.4]), i.put("box", "stone", ft(e, t(1), 0.1), [0, 0.03, 0.24], [0.96, 0.06, 0.46]);
  const s = t(2) < 0.45;
  i.put("box", "stone", ft(e, t(3), 0.08), [s ? 0.14 : 0, 0.39, s ? 0.3 : 0.24], [0.94, 0.07, 0.46], [0, s ? 0.22 : 0, 0]), i.put("box", "stone", ft(e, t(4), 0.1), [s ? 0.14 : 0, 0.45, s ? 0.3 : 0.24], [0.6, 0.05, 0.16], [0, s ? 0.22 : 0, 0]), i.put("ball", "stone", ft(e, t(5), 0.1), [(s ? 0.14 : 0) - 0.32, 0.47, s ? 0.27 : 0.24], [0.1, 0.06, 0.12]), s && i.put("slab", "dark", nt.niche, [-0.2, 0.425, 0.2], [0.5, 5e-3, 0.26]);
}
function Rd(i, t) {
  for (let e = 0; e < 2; e++)
    for (let s = 0; s < 2; s++) {
      const o = (s - 0.5) * 0.44, a = 0.36 + e * 0.36;
      i.put("slab", "stone", ft(i.stone, t(40 + e * 2 + s), 0.1), [o, a - 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "stone", ft(i.stone, t(44 + e * 2 + s), 0.1), [o, a + 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "dark", nt.niche, [o, a, 5e-3], [0.34, 0.19, 0.02], [0, 0, 0], !0), t(e * 2 + s) < 0.6 && (i.put("ball", "bone", nt.bone, [o + (t(5 + s) - 0.5) * 0.1, a - 0.04, 0.04], [0.08, 0.075, 0.09], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + s) - 0.5) * 0.1 - 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + s) - 0.5) * 0.1 + 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0));
    }
}
function Ns(i, t) {
  const e = 1 + Math.floor(t(1) * 3);
  for (let s = 0; s < e; s++) {
    const o = (t(2 + s) - 0.5) * 0.6, a = 0.1 + t(6 + s) * 0.1;
    t(10 + s) < 0.3 ? (i.put("ball", "clay", ft(nt.clay, t(14 + s)), [o, 0.06, a + 0.1], [0.2, 0.14, 0.17], [0, 0, Math.PI / 2]), i.put("slab", "clay", ft(nt.clay, t(18 + s)), [o + 0.14, 8e-3, a + 0.22], [0.08, 0.012, 0.06], [0, t(22 + s) * 3, 0])) : (i.put("ball", "clay", ft(nt.clay, t(14 + s)), [o, 0.12, a], [0.2, 0.22, 0.2]), i.put("cyl", "clay", ft(nt.clay, t(14 + s)), [o, 0.25, a], [0.1, 0.06, 0.1]));
  }
  i.put("ball", "bone", nt.bone, [0.2, 0.04, 0.42], [0.08, 0.075, 0.09], [0.3, t(30) * 3, 0]);
  for (let s = 0; s < 3; s++) i.put("cyl", "bone", ft(nt.bone, t(31 + s)), [(t(34 + s) - 0.5) * 0.5, 0.012, 0.32 + t(37 + s) * 0.2], [0.022, 0.24, 0.022], [Math.PI / 2, 0, t(40 + s) * 3]);
}
function Fd(i, t) {
  for (let s = 0; s < 5; s++) i.put("ball", "cloth", ft(nt.straw, t(s), 0.3), [(t(5 + s) - 0.5) * 0.6, 0.02, 0.22 + (t(10 + s) - 0.5) * 0.18], [0.3, 0.05, 0.22], [0, t(15 + s) * 3, 0]);
  t(20) < 0.6 && (i.put("cyl", "wood", nt.woodDark, [0.35, 0.09, 0.12], [0.16, 0.18, 0.16]), i.put("ring", "iron", nt.rust, [0.35, 0.17, 0.12], [0.16, 0.16, 0.2], [Math.PI / 2, 0, 0]));
  const e = (t(21) - 0.5) * 0.3;
  i.put("ring", "iron", nt.rust, [e, 0.78, 0.03], [0.1, 0.1, 0.2], [0, 0, 0], !0);
  for (let s = 0; s < 4; s++)
    i.put("ring", "iron", nt.iron, [e, 0.68 - s * 0.075, 0.04], [0.06, 0.09, 0.2], [0, s % 2 ? Math.PI / 2 : 0, 0], !0);
  i.put("ring", "iron", nt.iron, [e + 0.02, 0.36, 0.06], [0.12, 0.12, 0.25], [1.2, 0, 0], !0);
}
function Aa(i, t) {
  const e = i.stone;
  i.put("box", "stone", ft(e, 0.4, 0.1), [0, 0.06, 0.06], [0.36, 0.12, 0.2], [0, 0, 0], !0), i.put("cyl", "stone", ft(e, 0.6, 0.1), [0, t / 2, 0.04], [0.24, t - 0.2, 0.24], [0, 0, 0], !0), i.put("box", "stone", ft(e, 0.5, 0.1), [0, t - 0.08, 0.06], [0.36, 0.1, 0.2], [0, 0, 0], !0);
}
function Ld(i, t, e) {
  i.put("cyl", "wood", nt.woodDark, [0, 0.98, 0.04], [0.025, 0.5, 0.025], [0, 0, Math.PI / 2], !0);
  const s = 0.5 + e(1) * 0.2;
  i.put("slab", "cloth", t, [0, 0.98 - s / 2, 0.035], [0.4, s, 0.012], [0.03, 0, 0], !0), i.put("cone", "cloth", t, [-0.1, 0.98 - s - 0.04, 0.035], [0.18, 0.1, 0.012], [Math.PI, 0, 0], !0), i.put("cone", "cloth", t, [0.1, 0.98 - s - 0.02, 0.035], [0.18, 0.06, 0.012], [Math.PI, 0, 0], !0);
}
const Bd = {
  sewers: 3099194,
  prison: 3817295,
  caves: 3820122,
  metropolis: 8018458,
  halls: 5904922
}, Ga = {
  sewers: 8028808,
  prison: 7568004,
  caves: 8287852,
  metropolis: 9077880,
  halls: 6179404
}, Ed = /* @__PURE__ */ new Set([
  E.DoorClosed,
  E.DoorOpen,
  E.DoorLocked,
  E.BossExitLocked,
  E.SealedDoor,
  E.VaultGate
]), $s = /* @__PURE__ */ new Set([
  E.Floor,
  E.Grass,
  E.TrapHidden,
  E.TrapRevealed,
  E.TrapTriggered
]);
function Od(i, t, e) {
  const s = i.width, o = i.height, a = n0(i), n = xd(i), r = i.region, l = new vd(Ga[r] ?? Ga.sewers), c = [], d = [], u = [], p = gd[r] ?? 12109055, g = new Set((i.ambushes ?? []).map((W) => W.roomId)), M = new Map((i.encounters ?? []).map((W) => [W.roomId, W.id])), S = /* @__PURE__ */ new Map();
  t.forEach((W, $) => S.set(W.y * s + W.x, $));
  const k = (W, $) => W < 0 || $ < 0 || W >= s || $ >= o ? null : i.tiles[$ * s + W].type, y = (W, $) => {
    const Y = k(W, $);
    return Y === E.Wall || Y === E.DoorSecret;
  }, f = /* @__PURE__ */ new Set(), v = (W, $) => f.add($ * s + W);
  for (const W of i.chests ?? []) v(W.x, W.y);
  for (const W of i.shrines ?? []) v(W.x, W.y);
  for (const W of i.barrels ?? []) v(W.x, W.y);
  i.questNpc && v(i.questNpc.x, i.questNpc.y);
  for (const W of i.torches ?? []) v(W.x, W.y);
  v(i.entrance.x, i.entrance.y), v(i.exit.x, i.exit.y);
  const G = (W, $) => {
    for (let Y = -1; Y <= 1; Y++) for (let X = -1; X <= 1; X++) if (Ed.has(k(W + X, $ + Y))) return !0;
    return !1;
  }, O = (W) => {
    const $ = [];
    for (let Y = W.y; Y < W.y + W.h; Y++)
      for (let X = W.x; X < W.x + W.w; X++) {
        const z = k(X, Y);
        if (z === null || !$s.has(z)) continue;
        const m = Y * s + X;
        if (!(f.has(m) || G(X, Y)))
          for (const [F, _] of Ia) {
            if (!y(X + F, Y + _)) continue;
            const P = S.get((Y + _) * s + (X + F));
            P !== void 0 && $.push({ x: X, y: Y, dx: F, dy: _, idx: m, wall: P });
          }
      }
    return $;
  };
  for (const W of i.rooms) {
    const $ = n.get(W.id) ?? "plain", Y = O(W), X = (B, T) => (N) => xt(B.x * 13 + B.dx + 7, B.y * 17 + B.dy + 11, a + T, N), z = /* @__PURE__ */ new Set(), m = (B) => z.has(B.idx) ? !1 : (z.add(B.idx), !0), F = (B, T = !0) => l.at(B.x, B.y, B.dx, B.dy, B.idx, T ? [B.wall] : void 0), _ = W.w * W.h;
    if ((W.kind === "boss" || W.kind === "elite_sanctum" || W.kind === "exit" || _ >= 42) && W.kind !== "secret") {
      const B = W.kind === "boss" ? 2 : 3;
      for (const T of Y) {
        if ((T.dx === 0 ? T.x - W.x : T.y - W.y) % B !== 1 || T.dx === 0 && (T.x === W.x || T.x === W.x + W.w - 1) || T.dy === 0 && (T.y === W.y || T.y === W.y + W.h - 1)) continue;
        const K = t[T.wall]?.h ?? 1.1;
        F(T), Aa(l, Math.min(1.12, K)), z.add(T.idx);
      }
      if (W.kind === "boss" || r === "metropolis" || r === "halls")
        for (const T of Y)
          (T.dx === 0 ? T.x - W.x : T.y - W.y) % 3 !== 2 || z.has(T.idx) || xt(T.x, T.y, a, 77) < 0.5 || (F(T), Ld(l, Bd[r], X(T, 8)));
    }
    if (W.kind === "entrance") {
      const B = Y.filter((T) => xt(T.x, T.y, a, 31) < 0.35).slice(0, 2);
      for (const T of B)
        m(T) && (F(T, !1), za(l, X(T, 3), c, d, !0));
      continue;
    }
    const A = (B, T) => Y.filter((N) => !z.has(N.idx) && xt(N.x * 3 + N.dx, N.y * 3 + N.dy, a, T) < B);
    switch ($) {
      case "storage": {
        for (const B of A(0.42, 101)) {
          if (!m(B)) continue;
          F(B, !1);
          const T = xt(B.x, B.y, a, 102);
          T < 0.4 ? Pd(l, X(B, 1)) : T < 0.7 ? Id(l, X(B, 2)) : kd(l, X(B, 3));
        }
        break;
      }
      case "flooded": {
        for (const B of A(0.22, 201))
          m(B) && (F(B), xt(B.x, B.y, a, 202) < 0.45 ? Ca(l, X(B, 1)) : Ta(l, X(B, 2)));
        for (const B of A(0.3, 203)) {
          const T = t[B.wall]?.h ?? 1.1;
          d.push({ kind: "drip", x: B.x + B.dx * 0.38, y: T + 0.05, z: B.y + B.dy * 0.38, idx: B.idx, color: 11061464 });
        }
        for (let B = W.y; B < W.y + W.h; B++)
          for (let T = W.x; T < W.x + W.w; T++) {
            const N = k(T, B);
            N === null || N === E.Wall || N === E.Void || N === E.Chasm || xt(T, B, a, 204) < 0.45 && u.push({ x: T + (xt(T, B, a, 205) - 0.5) * 0.4, z: B + (xt(T, B, a, 206) - 0.5) * 0.4, idx: B * s + T, scale: 1.7 + xt(T, B, a, 207) * 0.9 });
          }
        break;
      }
      case "shrine": {
        const B = Y.filter((T) => !z.has(T.idx)).map((T) => {
          const N = T.dx === 0 ? T.x - (W.x + (W.w - 1) / 2) : T.y - (W.y + (W.h - 1) / 2), K = T.dx === 0 ? W.w : W.h;
          return { s: T, score: Math.abs(N) - K * 0.5 };
        }).sort((T, N) => T.score - N.score);
        if (B.length) {
          const T = B[0].s;
          m(T), F(T, !1), Cd(l, X(T, 1), c, d, p);
        }
        for (const T of A(0.2, 301))
          m(T) && (F(T, !1), fs(l, X(T, 2), c));
        break;
      }
      case "guardpost": {
        let B = 0;
        for (const T of A(0.3, 401)) {
          if (!m(T)) continue;
          F(T, !1);
          const N = B++ % 3;
          N === 0 ? _a(l, X(T, 1)) : N === 1 ? Ad(l, X(T, 2)) : za(l, X(T, 3), c, d, xt(T.x, T.y, a, 402) < 0.4);
        }
        break;
      }
      case "collapsed": {
        A(0.24, 501).slice(0, Math.max(1, Math.floor(_ / 14))).forEach((T) => {
          m(T) && (F(T, !1), Da(l, X(T, 1), d));
        });
        break;
      }
      case "burial": {
        let B = 0;
        for (const T of A(0.36, 601)) {
          if (!m(T)) continue;
          const N = B++ % 3;
          N === 0 ? (F(T, !1), Gd(l, X(T, 1))) : N === 1 ? (F(T), Rd(l, X(T, 2)), F(T, !1), Ns(l, X(T, 3))) : (F(T, !1), fs(l, X(T, 4), c));
        }
        break;
      }
      case "cells": {
        for (const B of A(0.26, 701))
          m(B) && (F(B), Fd(l, X(B, 1)));
        break;
      }
      case "camp": {
        A(0.5, 1001).slice(0, 3).forEach((T, N) => {
          m(T) && (F(T, !1), N === 0 ? Td(l, X(T, 1)) : N === 1 ? _d(l, X(T, 2)) : zd(l, X(T, 3)));
        });
        break;
      }
      case "ritual": {
        const B = Math.round(W.x + (W.w - 1) / 2), T = Math.round(W.y + (W.h - 1) / 2), N = k(B, T);
        if (N !== null && $s.has(N)) {
          l.atPoint(W.x + (W.w - 1) / 2, W.y + (W.h - 1) / 2, xt(B, T, a, 1101) * Math.PI, T * s + B);
          const J = Math.min(1.25, Math.max(0.7, Math.min(W.w, W.h) * 0.3));
          Dd(l, (pt) => xt(B, T, a + 1102, pt), J, c, r === "halls" ? 10111548 : 14209730), d.push({ kind: "magic", x: B, y: 0.3, z: T, idx: T * s + B, color: p });
        }
        let K = 0;
        for (const J of A(0.22, 1103))
          m(J) && (F(J, !1), K++ % 2 === 0 ? fs(l, X(J, 4), c) : Ns(l, X(J, 5)));
        break;
      }
    }
    if (g.has(W.id)) {
      let B = 0;
      for (const T of A(0.35, 930)) {
        if (B >= 2) break;
        m(T) && (F(T, !1), B % 2 === 0 ? Ns(l, X(T, 91)) : Da(l, X(T, 92), d), B++);
      }
    }
    const L = M.get(W.id);
    if (L) {
      for (const B of A(0.5, 940))
        if (m(B)) {
          F(B, !1), L === "shield_wall" || L === "war_band" || L === "stone_guard" ? _a(l, X(B, 93)) : L === "crypt_court" || L === "ember_choir" ? fs(l, X(B, 94), c) : Ns(l, X(B, 95));
          break;
        }
    }
    if (W.kind === "puzzle_vault")
      for (const B of i.puzzles ?? []) {
        if (B.roomId !== W.id) continue;
        const T = [
          [B.leverX, B.leverY],
          [B.plateX, B.plateY],
          [B.gateX, B.gateY]
        ];
        for (const [N, K] of T)
          N === void 0 || K === void 0 || N < 0 || K < 0 || N >= s || K >= o || d.push({ kind: "magic", x: N, y: 0.35, z: K, idx: K * s + N, color: p });
      }
  }
  for (let W = 0; W < o; W++)
    for (let $ = 0; $ < s; $++) {
      const Y = W * s + $, X = i.tiles[Y];
      if (!(!X || X.roomId !== -1 || !$s.has(X.type) || f.has(Y) || G($, W)) && !(xt($, W, a, 811) >= 0.08))
        for (const [z, m] of Ia) {
          if (!y($ + z, W + m)) continue;
          const F = S.get((W + m) * s + ($ + z));
          if (F === void 0) continue;
          const _ = (A) => xt($ * 13 + z + 7, W * 17 + m + 11, a + 813, A), P = xt($, W, a, 812);
          if (l.at($, W, z, m, Y, [F]), (r === "sewers" || r === "prison") && P < 0.5)
            Ca(l, _);
          else if (r === "caves" && P < 0.5)
            Ta(l, _);
          else if ((r === "metropolis" || r === "halls") && P < 0.35)
            fs(l, _, c);
          else {
            const A = t[F]?.h ?? 1.1;
            Aa(l, Math.min(1.08, A));
          }
          break;
        }
    }
  const w = (W) => {
    const $ = i.tiles[W]?.roomId;
    return $ === void 0 || $ < 0 ? "plain" : n.get($) ?? "plain";
  }, C = [], I = new h.Object3D();
  for (let W = 0; W < o; W++)
    for (let $ = 0; $ < s; $++) {
      const Y = k($, W);
      if (Y === null || !$s.has(Y)) continue;
      const X = W * s + $, z = w(X), m = z === "collapsed" ? 0.5 : z === "shrine" ? 0.04 : 0.13;
      if (xt($, W, a, 901) < m) {
        I.position.set($ + (xt($, W, a, 902) - 0.5) * 0.3, 3e-3, W + (xt($, W, a, 903) - 0.5) * 0.3), I.rotation.set(-Math.PI / 2, 0, xt($, W, a, 904) * 6.28);
        const F = 0.55 + xt($, W, a, 905) * 0.5;
        I.scale.set(F, F, 1), I.updateMatrix(), C.push({ idx: X, m: I.matrix.clone() });
      }
      if (xt($, W, a, 910) < (z === "collapsed" ? 0.25 : 0.05) && !G($, W) && !f.has(X)) {
        const F = (xt($, W, a, 911) - 0.5) * 0.6, _ = (xt($, W, a, 912) - 0.5) * 0.6;
        l.atPoint($ + F, W + _, xt($, W, a, 913) * 6.28, X), l.put("slab", "stone", ft(new h.Color(l.stone).multiplyScalar(0.62).getHex(), xt($, W, a, 914), 0.25), [0, 6e-3, 0], [0.26, 0.03, 0.2], [0.07, 0, 0.04]), z === "collapsed" && l.put("rock", "stone", ft(l.stone, xt($, W, a, 915), 0.25), [0.16, 0.03, 0.05], 0.08);
      }
    }
  pd(l, i), fd(l, i, c, d, u);
  const D = /* @__PURE__ */ new Map();
  for (const W of l.parts) {
    const $ = `${W.geo}|${W.mat}`;
    let Y = D.get($);
    Y || D.set($, Y = []), Y.push(W);
  }
  const R = [], j = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
  for (const [W, $] of D) {
    const [Y, X] = W.split("|"), z = new Ft(bd[Y](), Sd[X](), $.length);
    z.castShadow = (Y === "box" || Y === "crate" || Y === "cask") && X !== "wax" && X !== "glass" && X !== "glow", z.receiveShadow = !0, z.instanceMatrix.setUsage(h.DynamicDrawUsage), z.name = `theme:${W}`;
    const m = $.map((F, _) => (z.setMatrixAt(_, j), z.setColorAt(_, F.col), { idx: F.idx, m: F.m, cut: F.cut, col: F.col }));
    R.push({ inst: z, items: m });
  }
  if (C.length) {
    const W = new h.PlaneGeometry(1, 1), $ = Wd(), Y = new h.MeshStandardMaterial({
      color: 789774,
      ...$ ? { alphaMap: $ } : {},
      transparent: !0,
      opacity: $ ? 0.7 : 0,
      roughness: 1,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2
    }), X = new Ft(W, Y, C.length);
    X.name = "theme:cracks", X.receiveShadow = !0, X.renderOrder = 1, X.instanceMatrix.setUsage(h.DynamicDrawUsage), C.forEach((z, m) => X.setMatrixAt(m, j)), R.push({ inst: X, items: C });
  }
  return { themes: n, insts: R, emitters: d, glows: c, mist: u };
}
let $e;
function Wd() {
  if ($e !== void 0) return $e;
  if ($e = null, typeof document > "u") return null;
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
    o(20, 64, -0.1, 24, 2.2, 0), o(64, 30, 1.6, 14, 1.6, 1), $e = new h.CanvasTexture(i);
  } catch {
    $e = null;
  }
  return $e;
}
function Vd(i) {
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
function Nd(i, t, e, s, o) {
  const a = t > 0 ? Math.min(1, Math.max(0, i) / t) : 0, n = e === "smash" ? 1.35 : e === "jab2" || e === "bite" ? 0.8 : 1, r = s === "stone" || s === "metal" ? 0.5 : s === "bone" ? 0.8 : 1;
  return Math.min(0.25, (0.07 + a * 0.16) * n * r * (o ? 1.3 : 1));
}
const _i = { drink: 0.6, read: 0.65, eat: 0.55, pour: 0.5, open: 0.45, unlock: 0.45, help: 0.8, give: 0.5, land: 0.32 }, Ce = (i) => i * i * (3 - 2 * i), ms = (i, t, e) => i < t ? Ce(i / t) : i > 1 - e ? Ce((1 - i) / e) : 1;
function $d(i, t) {
  const e = Math.max(0, Math.min(1, t)), s = ms(e, 0.28, 0.24), o = [0.2, 0.42, 0.12], a = (r, l, c) => [o[0] + (r - o[0]) * s, o[1] + (l - o[1]) * s, o[2] + (c - o[2]) * s], n = { tilt: 0, roll: 0, open: 0, bend: 0, sink: 0 };
  switch (i) {
    case "drink":
      return { ...n, hand: a(0.05, 0.74, 0.19), tilt: -1.9 * ms(e, 0.45, 0.25), bend: -0.12 * s };
    case "eat": {
      const r = e > 0.28 && e < 0.76 ? Math.abs(Math.sin((e - 0.28) / 0.48 * Math.PI * 2)) : 0;
      return { ...n, hand: a(0.03, 0.69 + r * 0.03, 0.2 - r * 0.04), bend: 0.05 * s + r * 0.05 };
    }
    case "read":
      return { ...n, hand: a(0, 0.55 + 0.1 * Ce(e), 0.27), tilt: -0.7, open: s, bend: 0.07 * s };
    case "pour":
      return { ...n, hand: a(-0.08, 0.72, 0.24), tilt: 2.1 * ms(e, 0.4, 0.25), bend: 0.04 * s };
    case "open":
      return { ...n, hand: a(0.12, 0.3 + 0.38 * Ce(Math.max(0, (e - 0.35) / 0.65)), 0.38), bend: 0.32 * ms(e, 0.25, 0.5), sink: 0.06 * s };
    case "unlock":
      return { ...n, hand: a(0.07, 0.5, 0.3 + 0.12 * ms(e, 0.3, 0.25)), roll: 1.57 * Ce(Math.max(0, Math.min(1, (e - 0.35) / 0.3))), bend: 0.12 * s };
    case "help":
      return { ...n, hand: a(0.1, 0.24, 0.42), bend: 0.36 * s, sink: 0.24 * s };
    case "give":
      return { ...n, hand: a(0.06, 0.52, 0.5), bend: 0.12 * s };
    case "land":
      return { ...n, hand: o, bend: 0.16 * (1 - Ce(e)), sink: 0.17 * (1 - Ce(e)) };
  }
}
function Ud(i, t, e, s) {
  const o = Math.hypot(e, s), a = Math.hypot(i, t);
  return o > 0.2 && o < 2.6 && a > 0 && (i * e + t * s) / (o * a) < -0.6;
}
function Hd(i, t = 0.55) {
  return Ce(Math.max(0, Math.min(1, i / t)));
}
const Fe = (i, t, e = 0.6, s = 0) => ut(`gesture_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: e, metalness: s })), Ra = /* @__PURE__ */ new Map();
function se(i, t) {
  let e = Ra.get(i);
  return e || (e = t(), e.userData.shared = !0, Ra.set(i, e)), e;
}
function jd(i, t) {
  const e = new h.Group();
  if (e.name = `gesture:${i}`, i === "drink" || i === "pour") {
    const s = new h.Color(t ?? "#c0563b").getHex();
    e.add(b(se("flask", () => new q(0.06, 10, 8)), Fe(`flask_${s.toString(16)}`, s, 0.25), [0, 0, 0])), e.add(b(se("neck", () => new Z(0.018, 0.022, 0.07, 8)), Fe("glass", 14214374, 0.2), [0, 0.075, 0]));
  } else if (i === "eat") {
    const s = new h.Color(t ?? "#b98a4a").getHex();
    e.add(b(se("bite", () => new V(0.11, 0.05, 0.08)), Fe(`food_${s.toString(16)}`, s, 0.9), [0, 0, 0]));
  } else if (i === "read") {
    const s = b(se("sheet", () => new h.BoxGeometry(0.3, 0.2, 6e-3)), Fe("paper", 14865840, 0.95), [0, 0, 0]);
    s.name = "sheet", e.add(s);
    for (const o of [-1, 1]) {
      const a = b(se("roll", () => new Z(0.02, 0.02, 0.24, 8)), Fe("rod", 7030054, 0.7), [0, 0, 0]);
      a.name = o < 0 ? "rollL" : "rollR", e.add(a);
    }
  } else if (i === "unlock") {
    const s = Fe("key", 10133672, 0.4, 0.7);
    e.add(b(se("shaft", () => new Z(0.011, 0.011, 0.15, 8)), s, [0, 0, 0.05], [Math.PI / 2, 0, 0])), e.add(b(se("bow", () => new dt(0.032, 0.01, 6, 12)), s, [0, 0, -0.05])), e.add(b(se("bit", () => new V(0.035, 0.012, 0.02)), s, [0.022, 0, 0.11]));
  } else if (i === "give")
    e.add(b(se("parcel", () => new V(0.13, 0.1, 0.1)), Fe("parcel", 9071171, 0.9), [0, 0, 0]));
  else return null;
  return e;
}
function Xd(i, t) {
  i.position.set(t.hand[0], t.hand[1], t.hand[2]), i.rotation.set(t.tilt, 0, t.roll);
  const e = i.getObjectByName("sheet");
  e && (e.scale.x = Math.max(0.08, t.open), i.getObjectByName("rollL")?.position.setX(-0.15 * t.open - 0.012), i.getObjectByName("rollR")?.position.setX(0.15 * t.open + 0.012));
}
function Yd(i, t) {
  const e = new h.Group(), s = ut(`ward_wall_${i}`, () => new h.MeshBasicMaterial({ color: 11006928, transparent: !0, opacity: 0.08 + i * 0.022, side: h.DoubleSide, depthWrite: !1 })), o = ut("ward_line", () => new h.MeshBasicMaterial({ color: 13761253, transparent: !0, opacity: 0.8 }));
  for (const [a, n] of t) {
    const r = [0, a ? Math.PI / 2 : 0, 0];
    e.add(b(se("wardWall", () => new h.PlaneGeometry(1, 0.8)), s, [a * 0.5, 0.4, n * 0.5], r));
    for (const l of [0.025, 0.8]) e.add(b(se("wardLine", () => new h.BoxGeometry(1.02, 0.022, 0.022)), o, [a * 0.5, l, n * 0.5], r));
  }
  return e;
}
function Kd(i, t, e) {
  const s = (o, a) => {
    let n = 0;
    for (let r = -1; r <= 1; r++) for (let l = -1; l <= 1; l++) (l || r) && i(o + l, a + r) && n++;
    return n >= 5;
  };
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([o, a]) => !i(t + o, e + a) && !s(t + o, e + a));
}
const r0 = /* @__PURE__ */ new Set([E.Floor, E.Embers, E.Grass, E.TrapHidden, E.TrapRevealed, E.TrapTriggered, E.PressurePlate]), Fa = {
  caves: { type: E.Crystal, hex: 8369919, radius: 3.2, strength: 1.4 },
  sewers: { type: E.Water, hex: 6277560, radius: 1.8, strength: 0.45 }
};
function Zt(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function La(i, t, e = 4) {
  const { width: s, height: o, tiles: a } = i, n = new Uint8Array(s * o).fill(255);
  let r = [];
  for (let l = 0; l < a.length; l++) t(a[l].type) && (n[l] = 0, r.push(l));
  for (let l = 1; l <= e && r.length; l++) {
    const c = [];
    for (const d of r) {
      const u = d % s, p = d / s | 0;
      for (let g = -1; g <= 1; g++) for (let M = -1; M <= 1; M++) {
        const S = u + M, k = p + g;
        if (S < 0 || k < 0 || S >= s || k >= o) continue;
        const y = k * s + S;
        n[y] !== 255 || !r0.has(a[y].type) || (n[y] = l, c.push(y));
      }
    }
    r = c;
  }
  return n;
}
const qd = {
  sewers: { rate: [0.4, 0.18, 0.08], featureRate: 0.4, feature: E.Water, wall: [3, 5, 1.5, 0], open: [3, 0, 4, 1.2], near: [5, 3, 1, 0], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.35, 0.4], [0, 0], [0, 0], [0, 0]] },
  prison: { rate: [0.4, 0.17, 0.08], wall: [5, 3, 1, 1.2], open: [1, 3, 4, 2.5], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0, 0], [0, 0], [0, 0], [0, 0]] },
  caves: { rate: [0.4, 0.18, 0.09], featureRate: 0.55, feature: E.Crystal, wall: [4, 1, 3, 2], open: [1.5, 1.5, 3, 4], near: [6, 4, 0.5, 0.5], round: /* @__PURE__ */ new Set([1, 3]), glow: [[0.8, 0.45], [0.45, 0.35], [0, 0], [0, 0]] },
  metropolis: { rate: [0.32, 0.16, 0.1], wall: [0, 3, 3, 4], open: [1.6, 3, 3, 2], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.3, 0.3], [0.18, 0.2], [0, 0], [0, 0]] }
};
function Qd(i, t) {
  const e = i.reduce((o, a) => o + a, 0);
  let s = 0;
  for (let o = 0; o < i.length; o++)
    if (s += i[o] / e, t < s) return o;
  return i.length - 1;
}
function Zd(i, t) {
  const e = qd[i.region];
  if (!e) return [];
  const { width: s, height: o, tiles: a } = i, n = (p) => p === E.Wall, r = La(i, n, 3), l = e.feature !== void 0 ? La(i, (p) => p === e.feature, 2) : null, c = /* @__PURE__ */ new Set();
  for (const p of i.rooms) c.add((p.y + (p.h >> 1)) * s + p.x + (p.w >> 1));
  const d = [], u = /* @__PURE__ */ new Set();
  for (let p = 0; p < o; p++) for (let g = 0; g < s; g++) {
    const M = p * s + g;
    if (!r0.has(a[M].type)) continue;
    const S = r[M], k = l ? l[M] : 255, y = k <= 2, f = i.region === "metropolis" && c.has(M) && Zt(g, p, t, 11) < 0.7;
    let v = S <= 1 ? e.rate[0] : S === 2 ? e.rate[1] : e.rate[2];
    if (y && e.featureRate && (v = Math.max(v, e.featureRate * (k <= 1 ? 1 : 0.6))), !f && Zt(g, p, t, 1) >= v || !f && (u.has(M - 1) || u.has(M - s) || u.has(M - s - 1) || u.has(M - s + 1))) continue;
    u.add(M);
    const G = y && e.near ? e.near : S <= 1 ? e.wall : e.open, O = f ? 0 : Qd(G, Zt(g, p, t, 9));
    let w = 0, C = 0;
    const I = y ? (z) => z === e.feature : n;
    for (let z = -2; z <= 2; z++) for (let m = -2; m <= 2; m++) {
      const F = g + m, _ = p + z;
      if (!m && !z || F < 0 || _ < 0 || F >= s || _ >= o || !I(a[_ * s + F].type)) continue;
      const P = 1 / (m * m + z * z);
      w -= m * P, C -= z * P;
    }
    const D = e.round.has(O), R = !D && (w || C), j = R ? Math.atan2(C, w) + (Zt(g, p, t, 2) - 0.5) * 0.7 : Zt(g, p, t, 3) * Math.PI * 2, W = R && (S <= 1 || y) ? 0.32 : 0, $ = 0.7 + Zt(g, p, t, 6) * 0.4, [Y, X] = e.glow[O];
    d.push({
      idx: M,
      x: g - Math.cos(j) * W + (Zt(g, p, t, 4) - 0.5) * (D ? 0.35 : 0.2),
      z: p - Math.sin(j) * W + (Zt(g, p, t, 5) - 0.5) * (D ? 0.35 : 0.2),
      angle: j,
      len: f ? 1.35 : D ? $ : $ + 0.25,
      width: f ? 1.35 : D ? $ * (0.85 + Zt(g, p, t, 7) * 0.3) : 0.45 + Zt(g, p, t, 7) * 0.3,
      heat: Y > 0 ? Y + Zt(g, p, t, 8) * X * (y ? 1.3 : 1) : 0,
      variant: O
    });
  }
  return d;
}
function Jd(i) {
  let t = i;
  return () => (t = t * 16807 % 2147483647) / 2147483647;
}
function gs(i, t, e, s, o, a, n, r = 0.26) {
  const l = [], c = (d, u, p, g, M, S) => {
    const k = p;
    let y = 0;
    for (let f = 0; f < g; f++) {
      y = y * 0.72 + (i() - 0.5) * 0.42, p = k + (p - k + y) * 0.9;
      const v = (3 + i() * 2.5) * (t / 128), G = d + Math.cos(p) * v, O = u + Math.sin(p) * v;
      if (G < 3 || O < 3 || G > t - 3 || O > t - 3) break;
      const w = 1 - f / g;
      if (l.push({ x0: d, y0: u, x1: G, y1: O, w: M * (0.15 + 0.85 * w * w) * (0.75 + i() * 0.5) }), d = G, u = O, S < 2 && i() < (S ? 0.12 : r)) {
        const C = i() < 0.5 ? -1 : 1;
        c(d, u, p + C * (0.6 + i() * 0.6), Math.floor((g - f) * (0.35 + i() * 0.3)), M * 0.5, S + 1);
      }
    }
  };
  return c(e, s, o, a, n, 0), l;
}
function Ot(i, t, e, s, o, a = 0) {
  i.strokeStyle = e, i.lineCap = "round", i.lineJoin = "round";
  for (const n of t)
    n.w < a || (i.lineWidth = Math.max(0.6, n.w * s + o), i.beginPath(), i.moveTo(n.x0, n.y0), i.lineTo(n.x1, n.y1), i.stroke());
}
function Se(i, t, e, s, o, a, n = 9, r = 4) {
  i.save(), i.filter = `blur(${r}px)`, i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const c = t() * Math.PI * 2, d = t() * o * 0.55;
    i.beginPath(), i.ellipse(e + Math.cos(c) * d, s + Math.sin(c) * d, o * (0.3 + t() * 0.35), o * (0.22 + t() * 0.3), t() * Math.PI, 0, Math.PI * 2), i.fill();
  }
  i.restore();
}
function ws(i, t, e, s, o, a, n, r) {
  i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const c = t() * Math.PI * 2, d = Math.sqrt(t()) * o;
    i.beginPath(), i.arc(e + Math.cos(c) * d, s + Math.sin(c) * d, r * (0.4 + t() * 0.8), 0, Math.PI * 2), i.fill();
  }
}
function tu(i, t, e, s, o) {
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
const eu = {
  sewers: [
    // 0 algae: green-black slime, a few bioluminescent flecks
    (i, t, e, s) => {
      Se(i, e, s / 2, s / 2, s * 0.4, "rgba(26,48,30,0.42)", 10, s / 32), Se(i, e, s / 2, s / 2, s * 0.22, "rgba(38,70,40,0.5)", 7, s / 40), ws(i, e, s / 2, s / 2, s * 0.36, "rgba(70,104,60,0.55)", 26, s / 70), t.save(), t.filter = `blur(${s / 100}px)`, ws(t, e, s / 2, s / 2, s * 0.3, "rgb(60,200,170)", 9, s / 80), t.restore();
    },
    // 1 seep: a wet dark run out from the wall foot with a pale mineral rim
    (i, t, e, s) => tu(i, e, s, "rgba(14,22,26,0.42)", "rgba(196,206,196,0.22)"),
    // 2 mossy crack
    (i, t, e, s) => {
      const o = gs(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 22);
      i.save(), i.filter = `blur(${s / 50}px)`, Ot(i, o, "rgba(40,74,40,0.5)", 2.2, 3), i.restore(), Ot(i, o, "rgba(10,12,10,0.9)", 0.9, 0.8);
    },
    // 3 drain grate: a round iron grille with a rust halo
    (i, t, e, s) => {
      const o = s / 2, a = s * 0.26;
      Se(i, e, o, o, s * 0.4, "rgba(70,40,20,0.28)", 8, s / 28), i.fillStyle = "rgba(8,9,10,0.95)", i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.fill(), i.strokeStyle = "rgba(58,56,54,1)", i.lineWidth = s / 26, i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.stroke(), i.lineWidth = s / 42;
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
      Se(i, e, s / 2, s / 2, s * 0.38, "rgba(96,46,18,0.36)", 10, s / 30), Se(i, e, s / 2, s / 2, s * 0.18, "rgba(120,58,22,0.45)", 6, s / 46), ws(i, e, s / 2, s / 2, s * 0.42, "rgba(110,52,20,0.5)", 18, s / 80);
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
        const n = a / 5 * Math.PI * 2 + e() * 0.6, r = gs(e, s, o, o, n, 12 + Math.floor(e() * 10), s / 40, 0.15);
        Ot(i, r, "rgba(10,10,12,0.9)", 0.9, 0.6);
      }
    },
    // 3 old stain: a dark splash with droplets
    (i, t, e, s) => {
      Se(i, e, s / 2, s / 2, s * 0.3, "rgba(38,20,15,0.42)", 9, s / 36), ws(i, e, s / 2, s / 2, s * 0.45, "rgba(38,20,15,0.5)", 14, s / 60);
    }
  ],
  caves: [
    // 0 crystal vein: a branching crack whose core glows blue-violet
    (i, t, e, s) => {
      const o = gs(e, s, 5, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 34, s / 19);
      i.save(), i.filter = `blur(${s / 64}px)`, Ot(i, o, "rgba(30,36,60,0.3)", 1.6, 3), i.restore(), Ot(i, o, "rgba(14,16,26,0.95)", 1.1, 1), Ot(i, o, "rgba(90,120,190,1)", 0.45, 0, s / 64), t.save(), t.filter = `blur(${s / 85}px)`, Ot(t, o, "rgb(60,90,200)", 0.7, 0, s / 64), t.restore(), Ot(t, o, "rgb(140,200,255)", 0.25, 0, s / 40), Ot(t, o, "rgb(220,240,255)", 0.08, 0, s / 22);
    },
    // 1 shard glints: little angular crystal flakes catching the light
    (i, t, e, s) => {
      Se(i, e, s / 2, s / 2, s * 0.3, "rgba(24,26,36,0.12)", 7, s / 30);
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
      const o = gs(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 24);
      i.save(), i.filter = `blur(${s / 40}px)`, Ot(i, o, "rgba(120,84,40,0.4)", 2.6, 4), i.restore(), Ot(i, o, "rgba(14,12,10,0.92)", 0.9, 0.8);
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
      const o = gs(e, s, 6, s / 2 + (e() - 0.5) * s * 0.15, (e() - 0.5) * 0.3, 30, s / 26, 0.2);
      Ot(i, o, "rgba(16,12,8,0.85)", 1.2, 1), Ot(i, o, "rgba(196,152,62,1)", 0.55, 0.4), Ot(t, o, "rgb(150,105,30)", 0.5, 0.3);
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
      Se(i, e, s / 2, s / 2, s * 0.38, "rgba(10,9,8,0.4)", 10, s / 24), ws(i, e, s / 2, s / 2, s * 0.36, "rgba(150,142,130,0.3)", 16, s / 110);
    }
  ]
}, zi = /* @__PURE__ */ new Map();
function su(i) {
  if (zi.has(i)) return zi.get(i);
  const t = eu[i];
  let e = null;
  if (t && typeof document < "u")
    try {
      const a = () => {
        const d = document.createElement("canvas");
        return d.width = d.height = 512, d;
      }, n = a(), r = a(), l = n.getContext("2d"), c = r.getContext("2d");
      if (l && c && typeof l.fillRect == "function") {
        l.clearRect(0, 0, 512, 512), c.fillStyle = "#000", c.fillRect(0, 0, 512, 512);
        const d = Jd(4231 + i.length * 977);
        t.forEach((g, M) => {
          const S = M % 2 * 256, k = Math.floor(M / 2) * 256;
          for (const y of [l, c])
            y.save(), y.beginPath(), y.rect(S, k, 256, 256), y.clip(), y.translate(S, k);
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
  return zi.set(i, e), e;
}
function iu(i, t, e) {
  const s = su(i.region);
  if (!s) return null;
  const o = Zd(i, t);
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
  const l = new Ft(a, r, o.length);
  l.name = `ground-detail:${i.region}`, l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const c = new h.Object3D(), d = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((p, g) => {
    c.position.set(p.x, 3e-3, p.z), c.rotation.set(0, -p.angle, 0), c.scale.set(p.len, 1, p.width), c.updateMatrix();
    const M = new h.Color(1, p.heat, p.variant / 3);
    return l.setMatrixAt(g, d), l.setColorAt(g, M), { idx: p.idx, m: c.matrix.clone(), col: M };
  });
  return { inst: l, items: u };
}
const Ba = () => new h.MeshDepthMaterial({ depthPacking: h.RGBADepthPacking });
let Ea = null, Oa = null;
function ou(i) {
  i.traverse((t) => {
    t.isInstancedMesh && l0(t);
  });
}
function l0(i) {
  const t = i.customDepthMaterial;
  !i.castShadow || t && t !== Ea && t !== Oa || (Array.isArray(i.material) ? i.material : [i.material]).some((s) => s.alphaTest > 0) || (i.customDepthMaterial = i.instanceColor ? Oa ?? (Oa = Ba()) : Ea ?? (Ea = Ba()));
}
function au(i) {
  i.traverseVisible((t) => {
    const e = t;
    e.isMesh && !Array.isArray(e.material) && nu(e.material, e.geometry) && (e.material.forceSinglePass = !0);
  });
}
function nu(i, t) {
  if (!i.transparent || i.forceSinglePass || i.side !== h.DoubleSide || i.depthWrite) return !1;
  const e = i;
  if (!e.isMeshBasicMaterial) return !1;
  const s = !e.map && !e.alphaMap && !e.vertexColors && !e.envMap, o = t.type === "PlaneGeometry" && t.attributes.position?.count === 4;
  return s || o || e.blending === h.AdditiveBlending;
}
class ru {
  constructor(t, e = 48) {
    x(this, "kept", /* @__PURE__ */ new Map());
    x(this, "keptMaterials", /* @__PURE__ */ new Set());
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
    for (hu(t, s.uniforms), this.kept.set(o, t), this.keptMaterials.add(t); this.kept.size > this.limit; ) {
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
const lu = [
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
function hu(i, t) {
  const e = i;
  for (const s of Object.keys(e)) {
    const o = e[s];
    o && typeof o == "object" && o.isTexture && (e[s] = null);
  }
  if (!(!t || i.isShaderMaterial))
    for (const s of lu) {
      const o = t[s];
      o && o.value?.isTexture && (o.value = null);
    }
}
const Oi = /* @__PURE__ */ new Set();
function cu(i) {
  for (const t of Oi) if (t.retire(i)) return !0;
  return !1;
}
const Kt = class Kt {
  constructor(t = 0) {
    x(this, "frameStats", { drawn: 0, skipped: 0, idle: !1 });
    x(this, "modalPaused", !1);
    x(this, "wakePending", !1);
    x(this, "lastActivityAt", 0);
    x(this, "lastCamSig", "");
    x(this, "lastDrawTime", 0);
    x(this, "perf", {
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
    return t - this.lastActivityAt < Kt.ACTIVE_HOLD_MS;
  }
  /** Returns true if camera parameters changed since the previous check (and refreshes activity). */
  checkCameraSignature(t, e) {
    return t !== this.lastCamSig ? (this.lastCamSig = t, this.lastActivityAt = e, !0) : !1;
  }
  /** Target idle FPS given time since last activity and reduced-motion preference. */
  targetIdleFps(t, e) {
    return t - this.lastActivityAt >= Kt.DEEP_IDLE_AFTER_MS ? e ? Kt.REDUCED_MOTION_DEEP_IDLE_FPS : Kt.DEEP_IDLE_FPS : Kt.IDLE_FPS;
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
x(Kt, "ACTIVE_HOLD_MS", 1200), /** Initial idle frame rate while ambient transitions settle. */
x(Kt, "IDLE_FPS", 30), /** Calm-dungeon deep-idle frame rate once nothing has moved for DEEP_IDLE_AFTER_MS. */
x(Kt, "DEEP_IDLE_FPS", 15), /** Further lowered deep-idle cadence when the user enabled reduced motion. */
x(Kt, "REDUCED_MOTION_DEEP_IDLE_FPS", 10), /** Milliseconds of calm after last activity before stepping down from IDLE_FPS to DEEP_IDLE_FPS. */
x(Kt, "DEEP_IDLE_AFTER_MS", 4e3);
let Wi = Kt;
const du = [
  "map",
  "alphaMap",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "bumpMap"
];
function Vi(i) {
  const t = i;
  for (const e of du) {
    const s = t[e];
    s?.isTexture && s.userData?.ownedByMaterial && s.dispose();
  }
  cu(i) || i.dispose();
}
function Wa(i) {
  return i && (i.userData.ownedByMaterial = !0), i;
}
function kt(i) {
  i.traverse((t) => {
    const e = t;
    t.isInstancedMesh && t.dispose(), t.isSkinnedMesh && t.skeleton.dispose(), e.geometry && !t.isSprite && !e.geometry.userData?.shared && e.geometry.dispose();
    const s = e.material;
    s && !Array.isArray(s) && s.userData?.fireClone ? s.dispose() : Array.isArray(s) ? s.forEach((a) => !a.userData?.shared && Vi(a)) : s && !s.userData?.shared && Vi(s);
    const o = t;
    o.isLight && o.dispose();
  });
}
function uu(i, t, e) {
  const s = new h.BoxGeometry(i, t, e), o = s.getIndex(), a = s.groups, n = [], r = [];
  for (const l of a) {
    const c = l.materialIndex === 2 ? r : l.materialIndex === 3 ? null : n;
    if (c)
      for (let d = l.start; d < l.start + l.count; d++) c.push(o.getX(d));
  }
  return s.setIndex([...n, ...r]), s.clearGroups(), s.addGroup(0, n.length, 0), s.addGroup(n.length, r.length, 1), s;
}
function Ue() {
  const i = new h.Shape(), t = 0.485;
  i.moveTo(-t, -t), i.lineTo(t, -t), i.lineTo(t, t), i.lineTo(-t, t), i.closePath();
  const e = new h.ExtrudeGeometry(i, {
    depth: 0.11,
    bevelEnabled: !0,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1
  });
  e.rotateX(Math.PI / 2), e.translate(0, 0.055, 0);
  const s = new h.PlaneGeometry(1, 1, 3, 3);
  s.rotateX(-Math.PI / 2);
  const o = {
    wall: uu(1.005, 1.12, 1.005),
    wallCap: new V(1.05, 0.075, 1.05),
    pillar: new V(0.3, 1.3, 0.3),
    pillarCap: new V(0.38, 0.07, 0.38),
    niche: Pc(),
    beveledFloor: e,
    water: s
  };
  for (const a of Object.values(o)) a.userData.shared = !0;
  return {
    ...o,
    dispose() {
      for (const a of Object.values(o)) a.dispose();
    }
  };
}
function pu(i, t) {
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
function fu() {
  return { uLavaTime: { value: 0 }, uLavaDetail: { value: 2 }, uLavaMask: { value: null }, uLavaSize: { value: new h.Vector2(1, 1) } };
}
function mu(i, t) {
  const e = new Uint8Array(i * t * 4), s = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return s.magFilter = h.LinearFilter, s.minFilter = h.LinearFilter, s.generateMipmaps = !1, s.wrapS = s.wrapT = h.ClampToEdgeWrapping, s.colorSpace = h.NoColorSpace, s.needsUpdate = !0, { data: e, texture: s };
}
function gu(i, t, e) {
  let s = !1;
  for (let o = 0; o < t; o++) {
    const a = e(o) ? 255 : 0, n = o * 4;
    i.data[n] !== a && (i.data[n] = i.data[n + 1] = i.data[n + 2] = a, i.data[n + 3] = 255, s = !0);
  }
  return s && (i.texture.needsUpdate = !0), s;
}
const wu = (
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
function yu(i) {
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
        ${wu}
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
function Va(i, t, e = 2.6) {
  const { width: s, height: o } = i, a = new Float32Array(s * o), n = Math.ceil(e);
  for (let r = 0; r < o; r++) for (let l = 0; l < s; l++) {
    const c = r * s + l;
    if (t(c))
      for (let d = -n; d <= n; d++) for (let u = -n; u <= n; u++) {
        const p = l + u, g = r + d;
        if (p < 0 || g < 0 || p >= s || g >= o || !u && !d) continue;
        const M = Math.pow(Math.max(0, 1 - Math.hypot(u, d) / (e + 0.4)), 1.6), S = g * s + p;
        a[S] = 1 - (1 - a[S]) * (1 - M * 0.7);
      }
  }
  for (let r = 0; r < a.length; r++) t(r) && (a[r] = 0);
  return a;
}
const h0 = /* @__PURE__ */ new Set([E.Floor, E.Embers, E.Grass, E.TrapHidden, E.TrapRevealed, E.TrapTriggered, E.PressurePlate]);
function ce(i, t, e, s) {
  let o = i * 374761393 + t * 668265263 + e * 2246822519 + s * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function Mu(i, t = 4) {
  const { width: e, height: s, tiles: o } = i, a = new Uint8Array(e * s).fill(255);
  let n = [];
  for (let r = 0; r < o.length; r++) o[r].type === E.Lava && (a[r] = 0, n.push(r));
  for (let r = 1; r <= t && n.length; r++) {
    const l = [];
    for (const c of n) {
      const d = c % e, u = c / e | 0;
      for (let p = -1; p <= 1; p++) for (let g = -1; g <= 1; g++) {
        const M = d + g, S = u + p;
        if (M < 0 || S < 0 || M >= e || S >= s) continue;
        const k = S * e + M;
        a[k] !== 255 || !h0.has(o[k].type) || (a[k] = r, l.push(k));
      }
    }
    n = l;
  }
  return a;
}
function xu(i, t) {
  const { width: e, height: s, tiles: o } = i, a = Mu(i, 4), n = [], r = /* @__PURE__ */ new Set(), l = [0, 0.26, 0.12, 0.05, 0.02];
  for (let c = 0; c < s; c++) for (let d = 0; d < e; d++) {
    const u = c * e + d;
    if (!h0.has(o[u].type)) continue;
    const p = a[u], g = p <= 4 ? l[p] : 8e-3;
    if (ce(d, c, t, 1) >= g || r.has(u - 1) || r.has(u - e) || r.has(u - e - 1) || r.has(u - e + 1)) continue;
    r.add(u);
    let M = 0, S = 0;
    if (p <= 4)
      for (let G = -3; G <= 3; G++) for (let O = -3; O <= 3; O++) {
        const w = d + O, C = c + G;
        if (w < 0 || C < 0 || w >= e || C >= s || o[C * e + w].type !== E.Lava) continue;
        const I = 1 / (O * O + G * G);
        M -= O * I, S -= G * I;
      }
    const k = (ce(d, c, t, 2) - 0.5) * 0.9, y = (M || S ? Math.atan2(S, M) : ce(d, c, t, 3) * Math.PI * 2) + k, f = p <= 4 ? 1 - (p - 1) / 4 : 0, v = p <= 2 ? 0.3 : 0;
    n.push({
      idx: u,
      x: d - Math.cos(y) * v + (ce(d, c, t, 4) - 0.5) * 0.2,
      z: c - Math.sin(y) * v + (ce(d, c, t, 5) - 0.5) * 0.2,
      angle: y,
      len: 0.85 + f * 0.45 + ce(d, c, t, 6) * 0.35,
      width: 0.45 + f * 0.25 + ce(d, c, t, 7) * 0.2,
      heat: p <= 4 ? Math.max(0.1, f * f * (0.55 + ce(d, c, t, 8) * 0.45)) : 0.05 + ce(d, c, t, 8) * 0.08,
      variant: Math.floor(ce(d, c, t, 9) * 4)
    });
  }
  return n;
}
let He;
function bu() {
  if (He !== void 0) return He;
  if (He = null, typeof document > "u") return null;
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
      const p = u % 2 * 128, g = Math.floor(u / 2) * 128, M = [], S = (y, f, v, G, O, w) => {
        let C = 0;
        for (let I = 0; I < G; I++) {
          C = C * 0.72 + (l() - 0.5) * 0.42, v = (v + C) * 0.9;
          const D = 3 + l() * 2.5, R = y + Math.cos(v) * D, j = f + Math.sin(v) * D;
          if (R < 3 || j < 3 || R > 125 || j > 125) break;
          const W = 1 - I / G;
          if (M.push({ x0: y, y0: f, x1: R, y1: j, w: O * (0.12 + 0.88 * W * W) * (0.75 + l() * 0.5) }), y = R, f = j, w < 2 && l() < (w ? 0.12 : 0.26)) {
            const $ = l() < 0.5 ? -1 : 1;
            S(y, f, v + $ * (0.6 + l() * 0.6), Math.floor((G - I) * (0.35 + l() * 0.3)), O * 0.5, w + 1);
          }
        }
      };
      S(5, 128 / 2 + (l() - 0.5) * 20, (l() - 0.5) * 0.3, 34, 6 + l() * 2.5, 0);
      const k = (y, f, v, G, O = 0) => {
        y.strokeStyle = f, y.lineCap = "round", y.lineJoin = "round";
        for (const w of M)
          w.w < O || (y.lineWidth = Math.max(0.6, w.w * v + G), y.beginPath(), y.moveTo(p + w.x0, g + w.y0), y.lineTo(p + w.x1, g + w.y1), y.stroke());
      };
      a.save(), a.beginPath(), a.rect(p, g, 128, 128), a.clip(), a.filter = "blur(2px)", k(a, "rgba(14,9,7,0.26)", 1.5, 3), a.filter = "none", k(a, "rgba(8,5,4,0.95)", 1.15, 1.2), k(a, "rgba(46,14,6,1)", 0.55, 0, 2.2), a.restore(), n.save(), n.beginPath(), n.rect(p, g, 128, 128), n.clip(), n.filter = "blur(1.5px)", k(n, "rgb(120,36,6)", 0.6, 0, 2.6), n.filter = "blur(0.6px)", k(n, "rgb(230,110,24)", 0.28, 0, 3.6), n.filter = "none", k(n, "rgb(255,200,120)", 0.1, 0, 6.2), n.restore();
    }
    const c = new h.CanvasTexture(s);
    c.colorSpace = h.SRGBColorSpace;
    const d = new h.CanvasTexture(o);
    d.colorSpace = h.SRGBColorSpace;
    for (const u of [c, d])
      u.magFilter = h.LinearFilter, u.minFilter = h.LinearMipmapLinearFilter, u.anisotropy = 4;
    He = { map: c, glow: d };
  } catch {
    He = null;
  }
  return He;
}
function Su(i, t, e) {
  const s = bu();
  if (!s) return null;
  const o = xu(i, t);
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
  const l = new Ft(a, r, o.length);
  l.name = "volcanic:fissures", l.receiveShadow = !0, l.renderOrder = 1, l.instanceMatrix.setUsage(h.DynamicDrawUsage);
  const c = new h.Object3D(), d = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((p, g) => {
    c.position.set(p.x, 4e-3, p.z), c.rotation.set(0, -p.angle, 0), c.scale.set(p.len, 1, p.width), c.updateMatrix();
    const M = new h.Color(1, p.heat, p.variant / 3);
    return l.setMatrixAt(g, d), l.setColorAt(g, M), { idx: p.idx, m: c.matrix.clone(), col: M };
  });
  return { inst: l, items: u };
}
const vu = 2.8, Pu = 34, Ni = (i) => Math.max(vu, Math.min(Pu, i));
function ku(i) {
  if (!i || typeof i != "object") return null;
  const t = i, e = (l) => typeof l == "number" && Number.isFinite(l) ? l : null, s = e(t.yaw), o = e(t.zoom);
  if (s === null || o === null) return null;
  const a = e(t.panX) ?? 0, n = e(t.panZ) ?? 0, r = (l) => Math.max(-60, Math.min(60, l));
  return { yaw: Math.atan2(Math.sin(s), Math.cos(s)), zoom: Ni(o), panX: r(a), panZ: r(n), follow: t.follow !== !1 };
}
const Di = 44;
function Iu(i) {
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
    x(this, "container");
    x(this, "engine");
    x(this, "callbacks");
    x(this, "renderer");
    x(this, "composer");
    x(this, "composerTarget");
    x(this, "bloomPass");
    x(this, "outputPass");
    x(this, "doorSwingAnims", /* @__PURE__ */ new Map());
    /** Chest lids swinging open, by tile "x,y"; the glints spill out once the lid has cracked (glinted). */
    x(this, "chestOpenAnims", /* @__PURE__ */ new Map());
    x(this, "fpsSampleFrames", 0);
    x(this, "fpsSampleTime", 0);
    x(this, "fpsAutoChecked", !1);
    /** Auto graphics (phase 6 §3): null when the player picked a preset themselves. */
    x(this, "autoGov", null);
    x(this, "autoHold", !1);
    x(this, "lastFrameBusy", !1);
    x(this, "isSoftwareRenderer", !1);
    x(this, "contextLossCount", 0);
    x(this, "scene");
    x(this, "camera");
    x(this, "textures");
    x(this, "staticFloorGeos", null);
    // Groups
    x(this, "worldGroup", new h.Group());
    x(this, "works", new uh());
    /** The next region's stone showing through near the stairs to it. */
    x(this, "stain", null);
    /** Gates on their way down: tile key, seconds since. */
    x(this, "gateFalls", /* @__PURE__ */ new Map());
    x(this, "propsGroup", new h.Group());
    x(this, "actorsGroup", new h.Group());
    x(this, "fxGroup", new h.Group());
    x(this, "overlayGroup", new h.Group());
    x(this, "coopGroup", new h.Group());
    /** Phase 6 Relic Rush: relics on the ground and extraction gates (rebuilt with the overlay, spun in the loop). */
    x(this, "matchGroup", new h.Group());
    x(this, "matchSpin", []);
    /** The Last Flame: a shroud over the dark tiles and a pulsing red film over the soon-dark ones. */
    x(this, "flameGroup", new h.Group());
    x(this, "flameKey", "");
    x(this, "flameWarn", null);
    x(this, "allyVisuals", /* @__PURE__ */ new Map());
    // Instanced geometry for walls, floors, water & lava
    x(this, "wallInst", null);
    x(this, "wallPillarInst", null);
    /** A cap stone on each pillar, wider than the shaft, so pillar tops read as finished. */
    x(this, "wallPillarCapInst", null);
    x(this, "wallPillarCoords", []);
    x(this, "wallNicheInst", null);
    x(this, "wallNicheCoords", []);
    x(this, "floorInsts", []);
    x(this, "floorBuckets", []);
    x(this, "waterInst", null);
    /** Rings on the water, and everything the water, its banks and the wet stone beside it share (waterMaterial.ts). */
    x(this, "waterRings", new th());
    x(this, "waterUniforms", ah(this.waterRings.uniforms));
    /** Distance to the banks this viewer knows of, and the preset of each pool. */
    x(this, "waterField", null);
    x(this, "waterPresets", new Uint8Array(0));
    /** Props that may turn out to stand in a pool: they get a water tile (after waterCoords in the mesh) instead of a slab. */
    x(this, "wadingPropCoords", []);
    x(this, "inPool", new Uint8Array(0));
    /** Rough stone kerbs along every known edge of a pool. */
    x(this, "bankInst", null);
    x(this, "bankCoords", []);
    x(this, "metalReflections", new Oh());
    /** Projected-size model LOD: threshold in device pixels (0 = full detail), refreshed four times a second. */
    x(this, "lodPixels", 0);
    x(this, "lodTimer", 0);
    x(this, "lodCulled", 0);
    x(this, "lodPoint", new h.Vector3());
    x(this, "lodBuffer", new h.Vector2());
    x(this, "memoryEstimate", null);
    x(this, "gpuTimer", null);
    x(this, "lightOcclusion");
    /** Phase 7: floor/water light (fog of war, torch pools, light leak) as a smooth per-tile lightmap, not stepped instance colours. */
    x(this, "tileLight", null);
    /** Sight + memory as one smooth per-tile field every lit material reads (visionField.ts); null = old instance-colour fog. */
    x(this, "vision", null);
    x(this, "visionInstant", !0);
    x(this, "wallOcclusion", null);
    x(this, "wallOcclusionUniforms", { uWallOcclusion: { value: null }, uWallOcclusionStrength: { value: 0.42 } });
    x(this, "tileLightUniforms", { uTileLight: { value: null }, uTileSize: { value: new h.Vector2(1, 1) } });
    x(this, "albedo", new h.Color());
    x(this, "lavaInst", null);
    /** Volcanic floors: shared magma shader uniforms, the known-lava bank mask and warm light it throws (render/volcanic.ts). */
    x(this, "lavaUniforms", fu());
    x(this, "lavaMask", null);
    x(this, "lavaBake", new Float32Array(0));
    x(this, "lavaTint", new h.Color(16747068));
    /** Known feature-glow tiles the current bake was made from (-1 = not baked yet). */
    x(this, "featureGlowKnown", -1);
    /** Branching fissures around the lava banks; their molten cores breathe with `fissurePulse`. */
    x(this, "fissures", null);
    x(this, "fissurePulse", { value: 1 });
    x(this, "lavaEmberTimer", 0);
    /** Shore strips (#2584 item 9): foam on water, a charred rim on lava, along every edge that meets dry ground. */
    x(this, "shoreInst", null);
    x(this, "shoreCoords", []);
    x(this, "waterDepthSeen", new Float32Array(0));
    x(this, "waterTileMemory", new Uint8Array(0));
    x(this, "visualTopology", new Uint8Array(0));
    /** Last observed terrain, encoded as type + 1; zero means unknown to this viewer. */
    x(this, "visualTileTypes", new Uint8Array(0));
    x(this, "builtTerrainMask", new Uint8Array(0));
    x(this, "visualViewerId", "");
    x(this, "terrainMemory", /* @__PURE__ */ new Map());
    x(this, "soloTerrainMemory", !0);
    x(this, "visualFloor", null);
    x(this, "shoreTex", null);
    x(this, "hiddenMatrix", new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0));
    /** h: weathered wall height; tint: per-block stone tone (damp walls darker); crumb: a broken-down wall top. */
    /** cw/cd/cox/coz: capstone size and offset, overhanging only the sides that face open floor (phase 7: no z-fighting). */
    x(this, "wallCoords", []);
    /** Capstone coping along every wall top (a beveled ledge with a shadow line), displaced on crumbled walls. */
    x(this, "wallCapInst", null);
    x(this, "wallScales", new Float32Array(0));
    x(this, "wallCutawayKey", "");
    x(this, "wallCutawaySettled", !1);
    x(this, "desiredTargetTmp", new h.Vector3());
    x(this, "perspTargetTmp", new h.Vector3());
    x(this, "perspDirTmp", new h.Vector3());
    x(this, "litSpanTmp", new h.Vector3());
    x(this, "composeSolidSet", /* @__PURE__ */ new Set([E.Wall, E.DoorSecret, E.Chasm]));
    x(this, "composeDoorSet", /* @__PURE__ */ new Set([E.DoorOpen]));
    x(this, "floorCoords", []);
    x(this, "waterCoords", []);
    x(this, "lavaCoords", []);
    /** Localized floor-hugging mist patches over damp water, room corners, and distant corridors. */
    x(this, "mistInst", null);
    x(this, "mistTex", null);
    x(this, "mistPatches", []);
    x(this, "mistHadVisible", !1);
    /** Crystal / pylon tiles collected once per floor so updateTileVisibility avoids scanning the full grid. */
    x(this, "glowFeatureCoords", []);
    /** Dirty-driven shadow map updates: static walls/props cast shadows, actors use contact discs. */
    x(this, "shadowDirty", !0);
    x(this, "shadowLastR", NaN);
    x(this, "shadowLastU", NaN);
    x(this, "shadowTmp", new h.Vector3());
    x(this, "shadowSnappedTmp", new h.Vector3());
    /** Skip full-scene drawInOnePass traversal unless scene groups actually gained children. */
    x(this, "singlePassDirty", !0);
    x(this, "lastSceneCounts", [-1, -1, -1, -1]);
    /** Global allowance keeps many burning tiles from emitting unbounded ambient smoke. */
    x(this, "fireSmokeAllowance", 0);
    x(this, "fireEmberAllowance", 0);
    /** Fires mid-transition (catching, dying down) this frame: the loop stays at full rate so the fades are smooth. */
    x(this, "fireTransitions", 0);
    /** Burning or dying fire tiles this frame, for their halos (x, z, glow 0..1, size). */
    x(this, "fireHalos", []);
    /** Tiles a seen fire burnt out on this floor: a faint scorch mark stays (cosmetic; never a hazard). */
    x(this, "scorchTiles", /* @__PURE__ */ new Set());
    x(this, "fireHaloCol", new h.Color(16742954).multiplyScalar(0.5));
    /** Region floor/wall storytelling instanced props gated by tile exploration so nothing floats in unexplored darkness. */
    /** placed: per instance, 0 = not written yet, 1 = hidden, 2 = shown; tint: the brightness its colour was written at. */
    x(this, "decorInsts", []);
    /** 1 where a wall is cut away in front of the hero this turn: props hung on it hide with it. */
    x(this, "wallCutNow", new Uint8Array(0));
    /** Room purposes on this floor (room id → theme) and what they give off: candle/brazier halos, drips, dust, motes. */
    x(this, "roomThemes", /* @__PURE__ */ new Map());
    /** Statue tiles a landmark draws itself (their stock statue mesh is skipped). */
    x(this, "landmarkBody", /* @__PURE__ */ new Set());
    x(this, "themeGlows", []);
    x(this, "themeEmitters", []);
    /** Pooled expanding rings for drips landing and water stirring (cosmetic only). */
    x(this, "ripples", []);
    x(this, "rippleTimer", 0);
    /** Where the ambience is coming from, refreshed a few times a second for the soundscape. */
    x(this, "ambientTimer", 0);
    x(this, "pendingDrips", []);
    x(this, "tmpV3", new h.Vector3());
    // Dynamic lights
    x(this, "hemiLight");
    x(this, "dirLight");
    x(this, "rimLight");
    x(this, "heroLight");
    /** Eased 0..1 share of the hero's torchlight for the current stance (phase 2). */
    x(this, "torchGlow", 1);
    /** Torch burn-out state (torchLighting.ts torchFrame): sputter timeline, ember/smoke timers, who it belongs to. */
    x(this, "torchState", { glow: 1, outTimer: 0, wasOut: !1, emberAcc: 0, smokeAcc: 0, heroId: "" });
    /** Region ambient as built; the cool dark fill is mixed in from these each frame. */
    x(this, "hemiBase", { sky: new h.Color(9280166), ground: new h.Color(3485223), intensity: 0.92 });
    /** Torchlight reflected off the flagstones: a low, soft warm fill that lifts wall bases and undersides near the hero. */
    x(this, "bounceLight");
    /** Every torch on the floor (flame + sconce/stick); `lit` is the set of tiles its light reaches without passing a wall. */
    x(this, "torchLights", []);
    x(this, "torchPool", []);
    x(this, "torchPoolTimer", 0);
    x(this, "torchWanted", /* @__PURE__ */ new Set());
    /** Baked warm torch light per tile (0..1), from a wall-stopping flood around each torch (#2584 item 3). */
    x(this, "torchBake", new Float32Array(0));
    // Additive glow halos that work on every preset (#2584 item 5): one Points draw call, radial falloff in the shader.
    x(this, "glowGeo", new h.BufferGeometry());
    x(this, "glowPoints");
    x(this, "glowMat");
    x(this, "glowStatic", []);
    x(this, "builtRegion", "sewers");
    // Actor visuals
    x(this, "heroVisual");
    x(this, "enemyVisuals", /* @__PURE__ */ new Map());
    x(this, "actorPositions", /* @__PURE__ */ new Map());
    // Overlay markers
    x(this, "hoverMarker");
    x(this, "hoverTarget");
    x(this, "hoverTile", null);
    /** Aiming a throw / wand / weapon art / kick: eligible foes get a sigil, a line shows where it will land. */
    x(this, "targeting", null);
    x(this, "aimRivals", []);
    x(this, "targetingGroup", new h.Group());
    x(this, "aimGroup", new h.Group());
    x(this, "aimKey", "");
    x(this, "pathMarkers", []);
    x(this, "previewPath", []);
    x(this, "previewStepGeo", new h.CircleGeometry(0.05, 10));
    x(this, "previewStepMat", new h.MeshBasicMaterial({ color: 15391152, transparent: !0, opacity: 0.4, depthWrite: !1 }));
    x(this, "telegraphGroup", new h.Group());
    x(this, "telegraphMeshes", []);
    // Camera state
    x(this, "frustumSize", 11.5);
    /** Close 3/4 view uses a true perspective camera (#2584 item 6); the orthographic one stays for the other modes. */
    x(this, "persp", new h.PerspectiveCamera(38, 1, 0.1, 300));
    /** Holds the last material of each compiled shader so floor rebuilds reuse programs instead of relinking them. */
    x(this, "programKeeper");
    x(this, "renderPass", null);
    x(this, "litSpanTick", 0);
    x(this, "camPitch", Math.atan2(21, 24));
    x(this, "camPitchTarget", Math.atan2(21, 24));
    x(this, "camModeZoom", 1);
    x(this, "camModeZoomTarget", 1);
    x(this, "photoMode", !1);
    x(this, "hudInsetTop", 0);
    x(this, "hudInsetBottom", 0);
    x(this, "camYaw", Math.PI / 4);
    x(this, "targetYaw", Math.PI / 4);
    x(this, "camTarget", new h.Vector3());
    x(this, "panOffset", new h.Vector3());
    x(this, "followHero", !0);
    /** level-up flare of the hero's light, 1 → 0 over 1.6 s */
    x(this, "levelGlow", 0);
    /** Camera composition lean (cameraComposition.ts): the goal for this turn and the eased value in use. */
    x(this, "composeGoal", new h.Vector3());
    x(this, "composeNow", new h.Vector3());
    x(this, "composeKey", "");
    /** World building: a newly seen landmark holds the camera's lean for a moment (world tiles, elapsed seconds). */
    x(this, "landmarkBeat", null);
    /** Uncapped seconds since the previous frame (camera catch-up on slow frames). */
    x(this, "lastFrameSec", 0);
    x(this, "shakeTime", 0);
    x(this, "shakeIntensity", 0);
    x(this, "trauma", 0);
    x(this, "hitStopTime", 0);
    x(this, "reduceMotion", !1);
    x(this, "combatShake", !0);
    x(this, "combatHitStop", !0);
    x(this, "combatParticles", !0);
    x(this, "combatFlashes", !0);
    x(this, "combatParticleIntensity", 1);
    // Input / Raycasting
    x(this, "raycaster", new h.Raycaster());
    x(this, "pointer", new h.Vector2());
    x(this, "groundPlane", new h.Plane(new h.Vector3(0, 1, 0), 0));
    x(this, "dragging", "none");
    x(this, "dragStart", { x: 0, y: 0 });
    x(this, "dragMoved", !1);
    x(this, "activeTouches", /* @__PURE__ */ new Map());
    x(this, "wasPinching", !1);
    /** Midpoint drift of the current two-finger gesture; it only pans (and stops following the hero) past a threshold. */
    x(this, "pinchDrift", { x: 0, y: 0 });
    x(this, "pinchPanning", !1);
    /** Twist of the current two-finger gesture (#2769); it only turns the view once past TWIST_START. */
    x(this, "pinchTwist", 0);
    x(this, "pinchTwisting", !1);
    x(this, "gfxQuality", "high");
    x(this, "graphicsOverrides", {});
    x(this, "effectiveGraphicsKey", "");
    x(this, "particleQuality", "high");
    x(this, "textureDetail", "detailed");
    x(this, "atmosphereEnabled", !0);
    x(this, "postEnabled", !0);
    // Animations & FX
    x(this, "projectiles", []);
    x(this, "projectilePool", new Xr());
    x(this, "lightPool");
    /** One pooled particle system for bursts, drips, trails, embers and region motes (#2584 item 10). */
    x(this, "pool");
    x(this, "emberHex", 16757575);
    x(this, "emberCol", new h.Color());
    x(this, "emberTint", new h.Color());
    x(this, "regionMote", { region: "", color: 13358561, size: 0.044, alpha: 0.3 });
    x(this, "slashes", []);
    x(this, "transientFx", []);
    x(this, "regionParticles", []);
    x(this, "floorSplats", []);
    x(this, "dyingActors", []);
    /** Ward flare when the hero's magical shield turns a blow (decays in the loop). */
    x(this, "shieldFlare", 0);
    x(this, "shieldFade", 0);
    x(this, "bleedDripAccum", 0);
    x(this, "heroDeathProgress", 0);
    x(this, "heroEquipSig", "");
    x(this, "regionSweepTimer", 0);
    x(this, "regionSweepYawBase", Math.PI / 4);
    x(this, "ambientMotes", []);
    x(this, "floaters", []);
    x(this, "floaterSeq", 1);
    x(this, "animSpeed", 1);
    // Loop
    x(this, "rafId", 0);
    x(this, "lastTime", 0);
    x(this, "elapsed", 0);
    x(this, "unsub", null);
    x(this, "builtDepth", -1);
    /** Foes already on this floor, so a new one can be shown arriving. */
    x(this, "knownFoes", /* @__PURE__ */ new Set());
    x(this, "knownDepth", -1);
    x(this, "builtFloorSeed", null);
    x(this, "snapAlliesOnNextOverlay", !1);
    x(this, "builtHeroClass", "");
    x(this, "resizeObserver");
    x(this, "tmpObj", new h.Object3D());
    x(this, "tmpColor", new h.Color());
    /** Board intent pips over awake foes (gameplay depth phase 1); a setting can hide them. */
    x(this, "intentPips", !0);
    /** Shapes on colour-coded threat tiles (✕ melee, ○ ranged, ◇ area), for colour-vision accessibility. */
    x(this, "shapeCues", !1);
    /** What a frayed mind sees, and whether the hero's flame holds still. Looks only: the rules never read these. */
    x(this, "mindEffects", "full");
    x(this, "steadyFlame", !1);
    x(this, "heroContinuousWalk", !1);
    x(this, "heroAutoWalking", !1);
    /** Classic (angled), Top-down (clearest on phones) or Close (lower tilt, tighter framing) (#2584 item 6). */
    /** Half-size of the shadow box in tiles: tighter in the Close view, where it is seen up close (#2588 item 5). */
    x(this, "shadowBound", 14);
    x(this, "camMode", "classic");
    /** Materials whose emissive veins pulse (#2588 item 8). */
    x(this, "veinMats", []);
    /** Brightness multiplier for remembered (not visible) stone in regions with dark stone. */
    x(this, "memoryLift", 1);
    /** Pulse uniform of the Crystal Warren wall seams, which glow by the torchlight on them. */
    x(this, "seamPulse", null);
    x(this, "glowBufSize", new h.Vector2());
    x(this, "bossGlowCol", new h.Color(16726832).multiplyScalar(0.42));
    /** A competitive match is on: weapon arts have no Moment there. */
    x(this, "inMatch", !1);
    /** Enemy attacks of one turn play one after another (#2588 item 7), so you can see who hit you. */
    x(this, "staggerQueue", []);
    x(this, "batchAttacks", 0);
    x(this, "batchDelay", 0);
    x(this, "batchOpen", !1);
    // ---------------------------------------------------------------- Phase 3: combat presentation
    /** Cosmetic contact cues advance on the same clock as weapon poses and projectiles. */
    x(this, "pendingImpacts", new Yr());
    /** Teammates' weapons (from the co-op overlay), so their swings match their gear like yours do. */
    x(this, "allyWeapons", /* @__PURE__ */ new Map());
    x(this, "attackSequence", new Or());
    /** The shot most recently loosed and when it lands, so its attack result shows on arrival. */
    x(this, "lastShot", { x: NaN, y: NaN, at: -1 / 0, lands: 0 });
    /** A brief additive light bloom at a point (chest light, pickups, alarms), through the glow-halo channel. */
    x(this, "glowPulses", []);
    /** The colour the player chose for the hero's cloak, or null for the class's own. */
    x(this, "heroCloak", null);
    x(this, "mood", null);
    x(this, "moodIn", 0);
    x(this, "moodTint", new h.Color());
    /** Seconds of victory embers left, and the clock for the next volley. */
    x(this, "celebrateLeft", 0);
    x(this, "celebrateNext", 0);
    /** Names the current bake ('' = bake again). Short, because the light mask compares it every frame. */
    x(this, "lightKey", "");
    /** The blockers and sources that bake was made from: thousands of characters on a big floor. */
    x(this, "lightBakeKey", "");
    x(this, "lightBakes", 0);
    /** Explored tiles in a clear line from the hero, through ground this viewer knows is open (no radius limit). */
    x(this, "torchSightLine", /* @__PURE__ */ new Set());
    x(this, "torchTint", new h.Color(16752704));
    /** Per tile: 1 = a wall this viewer knows, bordering open floor they have explored. As of the last visibility pass. */
    x(this, "wallShown", new Uint8Array(0));
    /** Shared prop geometry/materials, built once per floor (#2588 item 1). Marked shared so disposeObject skips them. */
    x(this, "propRes", null);
    /** Live props by key ('door:3,4', 'item:<id>'), with the signature they were built from (#2588 item 1). */
    x(this, "propMap", /* @__PURE__ */ new Map());
    x(this, "propOriginIdx", -1);
    x(this, "propSeen", /* @__PURE__ */ new Set());
    /** Props built in the last rebuild (for the perf panel and tests). */
    x(this, "propStats", { built: 0, kept: 0, removed: 0 });
    x(this, "lastSplash", { x: 0, z: 0, at: -1 });
    /** What makes each guardian on the floor weak or strong now (bossConditions), for its aspect. */
    x(this, "bossMood", /* @__PURE__ */ new Map());
    x(this, "brews", []);
    /** The area marks each foe had out at the last sync. */
    x(this, "markedBy", /* @__PURE__ */ new Map());
    /** Frame pacing, modal pause, idle throttling, and rolling perf-window stats (framePacer.ts). */
    x(this, "pacer", new Wi());
    /** Frames actually drawn and frames skipped while idle or modal-paused, for the perf panel. */
    x(this, "frameStats", this.pacer.frameStats);
    x(this, "contextLost", !1);
    x(this, "contextLostTimer", 0);
    x(this, "recoveryBanner", new dr());
    x(this, "moteSpawnAccum", 0);
    x(this, "onContextLost", (t) => this.handleContextLost(t));
    x(this, "onContextRestored", () => this.handleContextRestored());
    x(this, "gpuNameCached", "");
    /** Self-healing (render crash): a frame or a sim event that throws must not kill the view (the loop would
     * throw every frame) nor the engine (EventBus listeners run inside engine actions). */
    x(this, "crashed", !1);
    x(this, "frameErrorTimes", []);
    x(this, "recoverySteps", 0);
    x(this, "lastFrameErrorAt", 0);
    /** Last few event types and when they arrived, for the context-loss report (GPU crashes leave no stack). */
    x(this, "recentEvents", []);
    x(this, "onSimEvent", (t) => {
      if (!this.crashed) {
        this.recentEvents.push(`${t.type}@${Math.round(this.elapsed * 10) / 10}`), this.recentEvents.length > 12 && this.recentEvents.shift();
        try {
          this.handleSimEvent(t);
        } catch (e) {
          this.onFrameError(e);
        }
      }
    });
    x(this, "loop", (t) => {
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
    const r = is(), l = r || s.initialQuality === "low", c = l ? "" : Vn(), d = l || mr(c);
    this.renderer = new h.WebGLRenderer({ antialias: !d, powerPreference: "high-performance" }), this.lightOcclusion = new Ih(this.renderer, this.scene, (I) => this.metalReflections.apply(I)), this.programKeeper = new ru(this.renderer), Oi.add(this.programKeeper);
    try {
      this.gpuName();
    } catch {
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, r ? 1 : 2)), this.renderer.setSize(o, a), this.renderer.shadowMap.enabled = !0, this.renderer.shadowMap.autoUpdate = !1, this.renderer.shadowMap.type = d ? h.PCFShadowMap : h.PCFSoftShadowMap, this.renderer.toneMapping = h.ACESFilmicToneMapping, this.renderer.toneMappingExposure = 1.18, this.renderer.info.autoReset = !1, this.renderer.domElement.addEventListener("webglcontextlost", this.onContextLost, !1), this.renderer.domElement.addEventListener("webglcontextrestored", this.onContextRestored, !1), t.appendChild(this.renderer.domElement);
    const u = this.renderer.getContext(), p = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(u.getParameter(u.MAX_SAMPLES)) || 0) : 0, g = u.getExtension("WEBGL_debug_renderer_info"), M = String(
      (g ? u.getParameter(g.UNMASKED_RENDERER_WEBGL) : u.getParameter(u.RENDERER)) || ""
    ), S = /SwiftShader|llvmpipe|Software/i.test(M);
    this.isSoftwareRenderer = S, this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new Zo(u, So(r, M)) : null;
    const k = S ? "low" : s.initialQuality ?? "high", y = S ? {} : Io(s.initialOverrides ?? {}), f = Co(k, y, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: r,
      software: S,
      maxSamples: p
    });
    this.gfxQuality = k, this.graphicsOverrides = y, this.effectiveGraphicsKey = JSON.stringify([k, f]), this.particleQuality = f.particleQuality, this.textureDetail = f.textureDetail, this.atmosphereEnabled = f.atmosphere, this.metalReflections.enabled = f.reflections, this.lodPixels = f.modelDetail === "full" ? 0 : aa[k], this.postEnabled = f.postProcessing, this.waterUniforms.uWaterReflection.value = f.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = k === "low" ? 0 : k === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = k === "low" ? 0 : k === "medium" ? 1 : 2, this.wallOcclusionUniforms.uWallOcclusionStrength.value = f.ambientOcclusion ? 0.42 : 0, this.renderer.setPixelRatio(f.pixelRatio), this.renderer.shadowMap.enabled = f.shadowSize > 0;
    const v = this.postEnabled ? o : 1, G = this.postEnabled ? a : 1;
    this.composerTarget = new h.WebGLRenderTarget(v, G, {
      samples: this.postEnabled ? f.postSamples : 0
    }), this.bloomPass = new _e(new h.Vector2(v, G), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.textures = Ho("sewers"), this.hemiLight = new h.HemisphereLight(9280166, 3485223, 0.92), this.scene.add(this.hemiLight);
    const O = f.shadowSize || 512;
    this.dirLight = new h.DirectionalLight(11121595, 0.6), this.dirLight.position.set(14, 24, 12), this.dirLight.castShadow = f.shadowSize > 0, this.dirLight.shadow.mapSize.set(O, O), this.dirLight.shadow.camera.near = 2, this.dirLight.shadow.camera.far = 60;
    const w = 14;
    this.dirLight.shadow.camera.left = -w, this.dirLight.shadow.camera.right = w, this.dirLight.shadow.camera.top = w, this.dirLight.shadow.camera.bottom = -w, this.dirLight.shadow.bias = -8e-4, this.dirLight.shadow.normalBias = 0.025, this.dirLight.shadow.radius = 2.8, this.scene.add(this.dirLight, this.dirLight.target), this.rimLight = new h.DirectionalLight(9346219, 0.4), this.rimLight.position.set(-16, 10, -14), this.scene.add(this.rimLight, this.rimLight.target), this.pool = new Jh(Si[this.particleQuality], Di), this.scene.add(this.pool.points), this.lightPool = new jr(this.fxGroup, this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    for (let I = 0; I < 18; I++)
      this.ambientMotes.push({
        slot: I,
        torchIdx: I % 6,
        offX: (Math.random() - 0.5) * 0.14,
        offZ: (Math.random() - 0.5) * 0.14,
        speed: 0.55 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    this.heroLight = new h.PointLight(16749616, 7.6, ht.HERO_LIGHT_RANGE + 1, 1.82), this.heroLight.position.set(0, 1.68, 0), this.scene.add(this.heroLight), this.bounceLight = new h.PointLight(14189386, 1.15, 4.2, 2), this.bounceLight.position.set(0, 0.22, 0), this.scene.add(this.bounceLight);
    const C = ht.GLOW_CAP;
    this.glowGeo.setAttribute("position", new h.BufferAttribute(new Float32Array(C * 3), 3)), this.glowGeo.setAttribute("color", new h.BufferAttribute(new Float32Array(C * 3), 3)), this.glowGeo.setAttribute("size", new h.BufferAttribute(new Float32Array(C), 1)), this.glowGeo.setDrawRange(0, 0), this.glowMat = new h.ShaderMaterial({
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
    }), this.previewStepGeo.userData.shared = !0, this.previewStepMat.userData.shared = !0, this.glowPoints = new h.Points(this.glowGeo, this.glowMat), this.glowPoints.frustumCulled = !1, this.glowPoints.renderOrder = 5, this.scene.add(this.glowPoints), this.glowMat.uniforms.uStrength.value = this.postEnabled ? 0.5 : 0.72, this.resizeTorchPool(f.torchBudget), this.scene.add(this.works.group, this.worldGroup, this.propsGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup), this.overlayGroup.add(this.telegraphGroup), this.overlayGroup.add(this.aimGroup), this.builtHeroClass = this.engine.state.hero.heroClass, this.heroVisual = ss(this.engine.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.hoverMarker = fe("hover", 15261649, 0.96, 0.5), this.hoverMarker.rotation.x = -Math.PI / 2, this.hoverMarker.position.y = 0.04, this.hoverMarker.visible = !1, this.hoverTarget = me("target", 13660239, 0.46, 0.85), this.hoverTarget.rotation.x = -Math.PI / 2, this.hoverTarget.visible = !1, this.overlayGroup.add(this.hoverTarget), this.overlayGroup.add(this.targetingGroup), this.overlayGroup.add(this.hoverMarker), this.bindEvents(), this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent), this.resizeObserver = new ResizeObserver(() => this.handleResize()), this.resizeObserver.observe(t), this.lastTime = performance.now(), this.pacer.syncDrawTime(this.lastTime), this.rafId = requestAnimationFrame(this.loop);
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
    const a = new h.MeshBasicMaterial({ map: ja(), color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), n = new h.Mesh(new h.PlaneGeometry(0.9, 1.5), a);
    n.position.set(t, 0.76, e), n.rotation.y = this.camYaw, this.fxGroup.add(n);
    const r = this.mindEffects === "reduced" ? 0.55 : 1;
    this.transientFx.push({ mesh: n, age: 0, life: s === "shadow" ? 1.1 : 1.9, kind: "figment", peak: (0.5 + o * 0.08) * r, spin: s === "shadow" ? t % 2 ? 0.9 : -0.9 : 0 });
  }
  /** A moment the stone kept (core/echoes.ts): pale figures walk their paths and are gone. The board plays on. */
  spawnEcho(t) {
    if (this.mindEffects === "off") return;
    const e = this.mindEffects === "reduced" ? 0.4 : 0.62;
    for (const s of t) {
      const o = this.reduceMotion ? [s.path[Math.floor(s.path.length / 2)]] : s.path, a = hd(s.pose === "tall");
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
    this.unsub?.(), this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "", this.soloTerrainMemory = !0, this.engine = t, this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.builtHeroClass = t.state.hero.heroClass, this.heroVisual = ss(t.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent);
  }
  /**
   * Smoothly applies an authoritative server state update in Co-op mode without snapping
   * the camera or rebuilding static geometry unless the floor depth actually changed.
   */
  applyExternalState(t, e = []) {
    this.soloTerrainMemory && (this.soloTerrainMemory = !1, this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "\0");
    const s = this.builtDepth, o = this.builtFloorSeed, a = t.state.currentDepth, n = t.getFloor().seed, r = t.state.hero.heroClass, l = this.visualViewerId !== t.state.hero.id;
    this.engine = t, r !== this.builtHeroClass && (this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.builtHeroClass = r, this.heroVisual = ss(r), this.actorsGroup.add(this.heroVisual.root)), s !== a || o !== n ? (this.flushImpacts(0, !0), this.builtDepth = -1, this.builtFloorSeed = null, this.snapAlliesOnNextOverlay = !0, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0)) : (l && (this.snapAlliesOnNextOverlay = !0), this.syncEntities(l), this.updateTileVisibility(), l && this.recenter(!0));
    for (const d of e)
      d.type !== "state_updated" && d.type !== "floor_changed" && this.handleSimEvent(d);
    this.poke();
  }
  setAnimationSpeed(t) {
    this.animSpeed = Math.max(0.5, Math.min(20, t));
  }
  /** Match hero cruise speed to held-arrow cadence so continuous walking glides across tiles without stopping on each. */
  setHeroContinuousWalk(t) {
    this.heroContinuousWalk = t;
  }
  setHeroAutoWalking(t) {
    this.heroAutoWalking = t;
  }
  /** Turn Auto graphics on (from the current preset) or off. An outside preset change re-syncs it. */
  setAutoQuality(t) {
    if (!t) {
      this.autoGov = null;
      return;
    }
    const e = performance.now() / 1e3;
    this.autoGov ? this.autoGov.quality !== this.gfxQuality && this.autoGov.sync(this.gfxQuality, e) : (this.autoGov = new Ms(this.gfxQuality), this.contextLossCount && this.autoGov.capAt("low"));
  }
  /** What Auto graphics is doing, for the perf panel and diagnostics. */
  autoQualityStatus() {
    return this.autoGov ? { enabled: !0, quality: this.autoGov.quality, lastFps: this.autoGov.lastFps, windows: this.autoGov.windows } : { enabled: !1 };
  }
  setGraphicsQuality(t, e) {
    e !== void 0 && (this.graphicsOverrides = Io(e));
    const s = this.renderer.getContext(), o = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(s.getParameter(s.MAX_SAMPLES)) || 0) : 0, a = Co(t, this.graphicsOverrides, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: is(),
      software: this.isSoftwareRenderer,
      maxSamples: o
    }), n = JSON.stringify([t, a]);
    this.gfxQuality = t;
    const r = a.postProcessing ? a.postSamples : 0;
    if (n === this.effectiveGraphicsKey && this.composerTarget.samples === r) return;
    this.effectiveGraphicsKey = n, this.gpuTimer?.reset(), this.particleQuality = a.particleQuality, this.lightPool?.setMaxLights(this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    const l = this.textureDetail !== a.textureDetail;
    if (this.textureDetail = a.textureDetail, l) {
      for (const y of this.floorInsts) {
        const f = this.textureDetail === "detailed" ? y.userData.variantIdx : 0, v = y.material;
        v.normalMap = this.textures.floorNormalVariants[f], v.roughnessMap = this.textures.floorRoughnessVariants[f], v.needsUpdate = !0;
      }
      if (this.textureDetail === "shared")
        for (let y = 1; y < this.textures.floorNormalVariants.length; y++)
          this.textures.floorNormalVariants[y].dispose(), this.textures.floorRoughnessVariants[y].dispose();
    }
    this.atmosphereEnabled = a.atmosphere, this.metalReflections.enabled = a.reflections, this.lodPixels = a.modelDetail === "full" ? 0 : aa[t], this.lodTimer = 0, this.waterUniforms.uWaterReflection.value = a.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.memoryEstimate = null;
    const c = this.postEnabled;
    this.postEnabled = a.postProcessing, this.wallOcclusionUniforms.uWallOcclusionStrength.value = a.ambientOcclusion ? 0.42 : 0, a.ambientOcclusion && this.wallOcclusion && la(this.wallOcclusion, this.engine.getFloor(), this.visualTopology), this.pool && this.pool.capacity !== Math.max(Di + 8, Si[a.particleQuality]) && (this.pool.resize(Si[a.particleQuality], Di), this.regionParticles = []);
    const d = this.renderer.shadowMap.enabled, u = this.torchPool.length;
    this.renderer.setPixelRatio(a.pixelRatio), this.renderer.shadowMap.enabled = a.shadowSize > 0, this.dirLight.castShadow = a.shadowSize > 0, a.shadowSize && this.dirLight.shadow.mapSize.x !== a.shadowSize && (this.dirLight.shadow.map?.dispose(), this.dirLight.shadow.map = null, this.dirLight.shadow.mapSize.set(a.shadowSize, a.shadowSize), this.dirLight.shadow.needsUpdate = !0), this.renderer.shadowMap.enabled && (this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN);
    const p = Math.max(1, this.container.clientWidth), g = Math.max(1, this.container.clientHeight), M = this.postEnabled ? a.postSamples : 0, S = this.postEnabled ? p : 1, k = this.postEnabled ? g : 1;
    (this.composerTarget.samples !== M || this.postEnabled !== c && (this.composerTarget.width !== S || this.composerTarget.height !== k)) && (this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(S, k, { samples: M }), this.bloomPass = new _e(new h.Vector2(S, k), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget)), this.handleResize(), this.resizeTorchPool(a.torchBudget), (this.renderer.shadowMap.enabled !== d || this.torchPool.length !== u) && this.programKeeper.clear(), this.mistInst && (this.mistInst.visible = a.atmosphere), this.glowMat.uniforms.uStrength.value = a.postProcessing ? 0.5 : 0.72, this.poke();
  }
  /** The hero's melee move from the equipped weapon's family (#2584 item 8). */
  heroAttackStyle() {
    const t = vo(this.engine.state.hero.equipment.weapon ?? null).family;
    return t === "sword" ? "arc" : t === "spear" ? "thrust" : t === "axe" || t === "mace" ? "smash" : t === "dagger" ? "jab2" : "lunge";
  }
  setShadowBound(t) {
    if (this.shadowBound === t) return;
    this.shadowBound = t;
    const e = this.dirLight.shadow.camera;
    e.left = -t, e.right = t, e.top = t, e.bottom = -t, e.updateProjectionMatrix(), this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN;
  }
  /**
   * Follow the hero with the sun's shadow box, snapped to whole shadow-map texels in the light's own frame
   * (#2588 item 5). Moving it smoothly made shadow edges crawl while walking or panning.
   * Snapping to a small integer multiple of texels also keeps the shadow map steady across micro-steps so we only
   * re-render the shadow pass when the frustum actually shifts.
   */
  placeShadowLight(t, e) {
    if (!this.renderer.shadowMap.enabled) return;
    const s = 2 * this.shadowBound / this.dirLight.shadow.mapSize.x, o = Math.max(s, Math.round(0.4 / s) * s), a = this.shadowTmp.set(t, 0, e), n = ht.SHADOW_RIGHT, r = ht.SHADOW_UP, l = ht.SHADOW_DIR, c = Math.round(a.dot(n) / o) * o, d = Math.round(a.dot(r) / o) * o;
    if (c === this.shadowLastR && d === this.shadowLastU) return;
    this.shadowLastR = c, this.shadowLastU = d;
    const u = a.dot(l), p = this.shadowSnappedTmp.set(0, 0, 0).addScaledVector(n, c).addScaledVector(r, d).addScaledVector(l, u);
    this.dirLight.target.position.copy(p), this.dirLight.position.copy(p).addScaledVector(l, Math.hypot(12, 22, 10)), this.shadowDirty = !0;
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
    this.syncPointLightOcclusion(), this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    const s = wa(this.worldGroup, this.viewCam);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.viewCam);
    } finally {
      ya(s);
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
    const e = new _l(this.renderer, t);
    return this.renderPass = new zl(this.scene, this.camera), e.addPass(this.renderPass), e.addPass(this.bloomPass), this.outputPass = new Al(), e.addPass(this.outputPass), e;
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
    const e = Us[this.engine.getFloor().region]?.torchHex ?? 16751158;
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
        const l = Vo(this.elapsed, r.phase, this.reduceMotion);
        a.light.intensity = (Gl + l) * a.level;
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
      if (u >= 1 || u < 0 || !mt(r, Math.round(d.x), Math.round(d.z))) {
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
    this.frustumSize = Ni(this.frustumSize + t), this.handleResize();
  }
  /** One key press of zoom, the same proportion at any distance. */
  zoomStep(t) {
    this.setZoom(this.frustumSize * (t ? 0.88 : 1 / 0.88));
  }
  setZoom(t) {
    this.frustumSize = Ni(t), this.handleResize();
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
    const e = ku(t);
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
    this.inMatch = a !== void 0;
    const n = /* @__PURE__ */ new Set();
    for (const u of t) {
      if (u.dead) continue;
      n.add(u.id), this.allyWeapons.set(u.id, u.equipment?.weapon ?? null);
      let p = this.allyVisuals.get(u.id);
      const g = a === void 0 ? u.equipment : void 0, M = uo(g);
      p && (p.kind !== u.heroClass || p.gearSig !== M) && (this.actorsGroup.remove(p.root), kt(p.root), this.allyVisuals.delete(u.id), p = void 0);
      const S = a !== void 0 && (u.team ?? 0) !== a;
      if (p) {
        const k = this.actorPositions.get(u.id);
        this.snapAlliesOnNextOverlay ? (k.curX = k.targetX = u.x, k.curZ = k.targetZ = u.y, p.root.position.set(u.x, 0, u.y)) : (k.targetX = u.x, k.targetZ = u.y);
      } else {
        p = ss(u.heroClass, g && M !== "::" ? { weapon: null, armor: null, head: g.head, hands: g.hands, feet: g.feet } : void 0), p.kind = u.heroClass, p.gearSig = M;
        const k = me("ally", new h.Color(S ? "#ef4444" : u.color), S ? 0.56 : 0.48, 0.9);
        k.rotation.x = -Math.PI / 2, k.position.y = 0.035, p.root.add(k);
        const y = document.createElement("canvas");
        y.width = 256, y.height = 64;
        const f = y.getContext("2d"), v = `${S ? "⚔ " : ""}${u.playerName.slice(0, 14)}`;
        f.font = '600 24px Georgia, "Times New Roman", serif';
        const O = Math.min(200, f.measureText(v).width) + 46, w = 128 - O / 2;
        f.fillStyle = "rgba(10, 9, 8, 0.66)", f.beginPath(), f.roundRect(w, 14, O, 34, 8), f.fill(), f.fillStyle = S ? "#ef4444" : u.color, f.globalAlpha = 0.9, f.fillRect(w + 10, 44, O - 20, 2), f.beginPath(), f.arc(w + 16, 31, 5, 0, Math.PI * 2), f.fill(), f.globalAlpha = 1, f.fillStyle = "#ede4d3", f.textAlign = "left", f.textBaseline = "middle", f.fillText(v, w + 28, 31, 200);
        const C = Wa(new h.CanvasTexture(y));
        C.colorSpace = h.SRGBColorSpace;
        const I = new h.Sprite(new h.SpriteMaterial({ map: C, transparent: !0, depthTest: !1 }));
        I.position.set(0, 1.34, 0), I.scale.set(1, 0.25, 1), p.root.add(I), this.actorsGroup.add(p.root), this.allyVisuals.set(u.id, p), this.actorPositions.set(u.id, { curX: u.x, curZ: u.y, targetX: u.x, targetZ: u.y }), p.root.position.set(u.x, 0, u.y);
      }
      if (p.root.userData.downed = !!u.downed, p.body.rotation.z = u.downed ? Math.PI / 2.2 : 0, vi(p.root, u.downed ? [] : u.statuses), p.statusRing) {
        const k = this.getPrimaryStatusColor(u.statuses);
        p.statusRing.visible = k !== null && !u.downed, k !== null && p.statusRing.material.color.setHex(k);
      }
    }
    for (const [u, p] of this.allyVisuals.entries())
      n.has(u) || (this.actorsGroup.remove(p.root), kt(p.root), this.allyVisuals.delete(u), this.actorPositions.delete(u));
    this.clearGroup(this.coopGroup);
    const r = /* @__PURE__ */ new Map(), l = this.engine.state.hero;
    r.set(l.id, { x: l.x, y: l.y, color: "#38bdf8" });
    for (const u of t)
      r.set(u.id, { x: u.x, y: u.y, color: u.color });
    for (const u of Object.values(e)) {
      if (u.targetX === void 0 || u.targetY === void 0) continue;
      const p = u.confirmed ? 4906624 : 16436245, g = new h.Mesh(
        new h.RingGeometry(0.24, 0.36, 16),
        new h.MeshBasicMaterial({ color: p, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.85 })
      );
      g.rotation.x = -Math.PI / 2, g.position.set(u.targetX, 0.08, u.targetY), this.coopGroup.add(g);
      const M = r.get(u.heroId);
      if (M && (M.x !== u.targetX || M.y !== u.targetY)) {
        const S = [
          new h.Vector3(M.x, 0.35, M.y),
          new h.Vector3(
            (M.x + u.targetX) * 0.5,
            0.55,
            (M.y + u.targetY) * 0.5
          ),
          new h.Vector3(u.targetX, 0.2, u.targetY)
        ], k = new h.QuadraticBezierCurve3(S[0], S[1], S[2]), y = new h.BufferGeometry().setFromPoints(k.getPoints(12)), f = new h.LineBasicMaterial({ color: p, transparent: !0, opacity: 0.85 });
        this.coopGroup.add(new h.Line(y, f));
        const v = new h.Mesh(
          new h.ConeGeometry(0.11, 0.24, 6),
          new h.MeshBasicMaterial({ color: p })
        );
        v.position.set(u.targetX, 0.22, u.targetY);
        const G = Math.atan2(u.targetX - M.x, u.targetY - M.y);
        v.rotation.x = Math.PI / 2, v.rotation.z = -G, this.coopGroup.add(v);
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
          new h.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.85, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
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
          new h.MeshBasicMaterial({ color: s, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.85, depthWrite: !1 })
        );
        o.rotation.x = -Math.PI / 2, o.position.set(e.x, 0.04, e.y), this.matchGroup.add(o);
        const a = new h.Mesh(
          new h.CylinderGeometry(0.3, 0.38, 1.8, 16, 1, !0),
          new h.MeshBasicMaterial({ color: s, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: e.open ? 0.22 : 0.1, depthWrite: !1 })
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
      return r.forEach((M, S) => {
        g.makeTranslation(M % t, d, Math.floor(M / t)), p.setMatrixAt(S, g);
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
    return t.kind === "enemy" ? [...Nn(e, s, t.range ?? 1, o), ...this.aimRivals.filter((a) => !Hs(e, s, t.range ?? 1, a.x, a.y))] : t.kind === "adjacent" ? [...o, ...this.aimRivals].filter((a) => Math.max(Math.abs(a.x - s.x), Math.abs(a.y - s.y)) === 1) : [...o, ...this.aimRivals];
  }
  refreshTargeting() {
    if (this.clearGroup(this.targetingGroup), !this.targeting) return;
    if (this.targeting.kind !== "line") {
      const s = this.engine.getFloor(), o = this.engine.state.hero;
      for (const { x: a, y: n } of Du(s, o, this.targeting)) {
        const r = fe("hover", 13214826, 0.94, 0.22);
        r.rotation.x = -Math.PI / 2, r.position.set(a, 0.043, n), r.userData.rangeRing = !0, this.targetingGroup.add(r);
      }
    }
    const t = this.engine.getFloor(), e = this.engine.state.hero;
    for (const s of this.aimTargets()) {
      const o = !this.inMatch && this.targeting.kind === "enemy" && "hp" in s && $n(t, e, s, { surprise: Un(t, e, s) }).active, a = me("target", o ? 16498468 : 13214826, s.isBoss ? 0.7 : 0.44, o ? 0.9 : 0.6);
      if (a.rotation.x = -Math.PI / 2, a.position.set(s.x, 0.05, s.y), this.targetingGroup.add(a), this.targeting.kind === "line") continue;
      if (this.targeting.kind === "adjacent" && "hp" in s) {
        const l = Hn(t, e.x, e.y, s);
        if (l.kind !== "heavy" && (l.x !== s.x || l.y !== s.y)) {
          const c = fe(l.kind === "open" ? "hover" : "aoe", l.kind === "open" ? 15851444 : 13666890, 0.9, 0.75);
          c.rotation.x = -Math.PI / 2, c.position.set(l.x, 0.047, l.y), this.targetingGroup.add(c);
        }
      }
      const n = me("target", o ? 16639626 : 15255946, s.isBoss ? 0.7 : 0.44, o ? 0.58 : 0.35), r = n.material;
      r.depthTest = !1, n.renderOrder = 20, n.rotation.x = -Math.PI / 2, n.position.set(s.x, 0.06, s.y), this.targetingGroup.add(n);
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
      if (u && !je(u.type) && u.explored) return null;
    }
    const n = this.renderer.domElement.getBoundingClientRect(), r = t - n.left, l = e - n.top, c = (u, p, g) => {
      const M = new h.Vector3(u, p, g).project(this.viewCam);
      return { x: (M.x + 1) / 2 * n.width, y: (1 - M.y) / 2 * n.height };
    };
    let d = null;
    for (const u of this.aimTargets()) {
      const p = c(u.x, 0, u.y), g = c(u.x, 1.1 * (u.scale ?? 1), u.y), M = c(u.x + 0.5, 0, u.y), S = Math.max(30, Math.hypot(M.x - p.x, M.y - p.y) * (u.isBoss ? 1.4 : 0.9)), k = zu(r, l, p.x, p.y, g.x, g.y);
      k <= S && (!d || k < d.d) && (d = { x: u.x, y: u.y, d: k });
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
  /** The aim preview: flight pips + blast targets for throws/wands, or secondary splash targets for weapon arts. */
  updateAim(t) {
    const e = this.targeting, s = this.engine.state.hero, o = jn(s.equipment.weapon) ?? "sword", a = e && (e.kind === "line" || e.kind === "enemy") ? `${e.kind}:${o}|${s.x},${s.y}>${t.x},${t.y}|${e.aoe ?? 0}` : "";
    if (a === this.aimKey || (this.aimKey = a, this.clearGroup(this.aimGroup), !e || t.x === s.x && t.y === s.y)) return;
    const n = this.engine.getFloor();
    if (e.kind === "enemy") {
      const p = n.enemies.find((M) => M.x === t.x && M.y === t.y && M.hp > 0 && !M.isAlly);
      if (!p || Hs(n, s, e.range ?? 1, t.x, t.y) !== null) return;
      const g = [];
      if (o === "sword") {
        for (const M of n.enemies)
          if (!(M.id === p.id || M.hp <= 0 || M.isAlly) && Math.max(Math.abs(M.x - s.x), Math.abs(M.y - s.y)) <= 1 && Hs(n, s, 1, M.x, M.y) === null && (g.push(M), g.length >= 2))
            break;
      } else if (o === "spear" && Math.max(Math.abs(t.x - s.x), Math.abs(t.y - s.y)) === 2) {
        const M = s.x + Math.sign(t.x - s.x), S = s.y + Math.sign(t.y - s.y), k = n.enemies.find((y) => y.x === M && y.y === S && y.hp > 0 && !y.isAlly && y.id !== p.id);
        k && g.push(k);
      }
      for (const M of g) {
        const S = me("target", 16498468, M.isBoss ? 0.68 : 0.44, 0.85);
        S.rotation.x = -Math.PI / 2, S.position.set(M.x, 0.056, M.y), this.aimGroup.add(S);
      }
      return;
    }
    if (e.kind !== "line") return;
    const r = Xa(s.x, s.y, t.x, t.y);
    let l = { x: s.x, y: s.y };
    for (let p = 1; p < r.length; p++) {
      const g = r[p], M = n.tiles[g.y * n.width + g.x];
      if (!M || Xn(M) || (l = g, n.enemies.some((S) => S.x === g.x && S.y === g.y && S.hp > 0) || this.aimRivals.some((S) => S.x === g.x && S.y === g.y))) break;
    }
    const c = 15391152;
    for (let p = 1; p < r.length; p++) {
      const g = r[p];
      if (g.x === l.x && g.y === l.y) break;
      const M = fe("aim", c, 0.42, 0.55);
      M.rotation.x = -Math.PI / 2, M.position.set(g.x, 0.045, g.y), this.aimGroup.add(M);
    }
    const d = e.aoe ?? 0, u = [];
    for (let p = -d; p <= d; p++)
      for (let g = -d; g <= d; g++) {
        const M = l.x + g, S = l.y + p, k = n.tiles[S * n.width + M];
        if (!k || je(k.type) || M < 0 || S < 0 || M >= n.width || S >= n.height) continue;
        const y = d > 0 && e.hurtsYou && M === s.x && S === s.y, f = fe(d > 0 ? "aoe" : "hover", y ? 15680580 : d > 0 ? 11132159 : 15851444, 0.96, d > 0 ? 0.95 : 0.8);
        d > 0 && !y && u.push({ x: M, y: S }), f.rotation.x = -Math.PI / 2, f.position.set(M, 0.046, S), this.aimGroup.add(f);
      }
    if (u.length) {
      const p = new h.InstancedMesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 8176885, transparent: !0, opacity: 0.2, depthWrite: !1 }), u.length);
      u.forEach((g, M) => p.setMatrixAt(M, new h.Matrix4().makeTranslation(g.x, 0.044, g.y))), p.instanceMatrix.needsUpdate = !0, p.frustumCulled = !1, this.aimGroup.add(p);
    }
    if (d > 0) {
      const p = fe("hover", 15851444, 0.96, 0.8);
      p.rotation.x = -Math.PI / 2, p.position.set(l.x, 0.048, l.y), this.aimGroup.add(p);
      for (const g of [...n.enemies.filter((M) => M.hp > 0 && !M.isAlly), ...this.aimRivals]) {
        const M = n.tiles[g.y * n.width + g.x];
        if (!(!M?.visible || je(M.type)) && Math.max(Math.abs(g.x - l.x), Math.abs(g.y - l.y)) <= d) {
          const S = me("target", 15680580, "isBoss" in g && g.isBoss ? 0.72 : 0.48, 0.92);
          S.rotation.x = -Math.PI / 2, S.position.set(g.x, 0.056, g.y), this.aimGroup.add(S);
        }
      }
    }
  }
  /** #2596: Highlight a newly spotted enemy when auto-walk is interrupted. */
  highlightInterruptedTarget(t, e, s = "!") {
    const o = this.floorGlow(t, e, 15680580, 0.72, 0);
    this.transientFx.push({ mesh: o, age: 0, life: 1.4, kind: "glow", peak: 0.85 }), this.addFloater(s, "#f87171", t, 1.35, e, 1.15, "hurt"), this.poke();
  }
  setPreviewPath(t) {
    this.previewPath = t;
    for (const e of this.pathMarkers)
      this.overlayGroup.remove(e), kt(e);
    this.pathMarkers = [];
    for (let e = 0; e < t.length; e++) {
      const s = t[e], a = e === t.length - 1 ? me("target", 15851444, 0.36, 0.75) : new h.Mesh(this.previewStepGeo, this.previewStepMat);
      a.rotation.x = -Math.PI / 2, a.position.set(s.x, 0.05, s.y), this.overlayGroup.add(a), this.pathMarkers.push(a);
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
    Math.abs(a) >= 2 ? this.camera.setViewOffset(t, e, 0, Math.round(a), t, e) : this.camera.clearViewOffset(), this.camera.updateProjectionMatrix(), this.renderer.setSize(t, e), this.postEnabled && (this.composer.setPixelRatio(this.renderer.getPixelRatio()), this.composer.setSize(t, e));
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
          const r = [...this.activeTouches.values()], l = nc([n[0], n[1]], [r[0], r[1]]);
          this.pinchPanning ? this.panBy(l.dx, l.dy) : (this.pinchDrift.x += l.dx, this.pinchDrift.y += l.dy, Math.hypot(this.pinchDrift.x, this.pinchDrift.y) > 14 && (this.pinchPanning = !0, this.panBy(this.pinchDrift.x, this.pinchDrift.y))), l.zoomFactor !== 1 && this.setZoom(this.frustumSize * l.zoomFactor), this.pinchTwisting ? this.targetYaw += l.rotation : (this.pinchTwist += l.rotation, Math.abs(this.pinchTwist) > Cu && (this.pinchTwisting = !0, this.targetYaw += this.pinchTwist)), this.wasPinching = !0, this.dragMoved = !0;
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
    const d = this.wallCoords.map((p, g) => ({ x: p.x, y: p.y, h: p.h * (this.wallScales[g] ?? 1) })), u = _u(n, o.origin, o.direction, this.engine.getVisibleEnemies(), d);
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
    if (ac(this.engine.getFloor(), t))
      switch (t.type) {
        case "floor_changed":
          this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.clearGroup(this.fxGroup), this.projectiles.length = this.slashes.length = this.transientFx.length = this.floorSplats.length = 0, this.projectilePool.clear(), this.lightPool.clear();
          for (const e of this.dyingActors)
            this.actorsGroup.remove(e.root), kt(e.root);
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
            r && (r.hitFlash = 0.85), s ? (this.addFloater(`-${t.amount}`, "#ef4444", t.x, 1.05, t.y, 0.9, "bleed"), it(this.pool, "bleed", { x: t.x, z: t.y }), (t.targetId === this.engine.state.hero.id || t.targetId === "hero") && this.triggerImpact(0.22, 0)) : o ? (this.addFloater(`-${t.amount}`, "#a3e635", t.x, 1.02, t.y, 0.9, "poison"), it(this.pool, "poison", { x: t.x, z: t.y, intensity: 0.65 })) : a ? (this.addFloater(`-${t.amount}`, "#fb923c", t.x, 1.02, t.y, 0.9, "burn"), it(this.pool, "fire", { x: t.x, z: t.y, intensity: 0.6 })) : (this.addFloater(`-${t.amount}`, "#f87171", t.x, 1, t.y, 1, "hurt"), this.spawnBurst(t.x, 0.45, t.y, 15680580, 6));
          }
          break;
        }
        case "heal":
          this.addFloater(`+${t.amount}`, "#86efac", t.x, 1, t.y, t.amount >= 3 ? 1 : 0.8, "heal"), it(this.pool, "holy", { x: t.x, z: t.y, intensity: t.amount >= 3 ? 0.9 : 0.25 });
          break;
        case "death": {
          const e = this.impactDueFor(t.actorId);
          e > 0 ? this.queueImpact(e + 0.01, void 0, () => this.showDeath(t)) : this.showDeath(t);
          break;
        }
        case "projectile": {
          const e = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), s = Ai(_s(e, t.style), this.animSpeed, this.reduceMotion);
          if (s === 0) break;
          const o = this.engine.state.hero;
          let a = 0;
          const n = t.actorId ? this.visualFor(t.actorId) : t.fromX === o.x && t.fromY === o.y ? this.heroVisual : void 0;
          if (n && (t.toX !== t.fromX || t.toY !== t.fromY)) {
            const S = t.toX - t.fromX, k = t.toY - t.fromY, y = Math.hypot(S, k) || 1, f = n !== this.heroVisual && !this.allyVisuals.has(t.actorId ?? ""), v = t.style === "arrow" ? "draw" : f ? po(n.kind ?? "", !0) : "flick", G = ve[v].duration / this.animSpeed;
            v === "draw" && (a = ve.draw.impactAt * G), n.lunge.t <= 0 && !this.reduceMotion && (n.lunge = { dx: S / y * ve[v].reach, dz: k / y * ve[v].reach, t: 1, style: v, speed: 1 / G }, n.missed = !1), n.aim = { yaw: Math.atan2(S, k), hold: Math.max(n.aim?.hold ?? 0, G + 0.12) };
          }
          const r = new h.Color(t.color).getHex(), l = this.projectilePool.acquire(r, t.style, w0()), c = t.style && t.style !== "arrow" && t.style !== "bolt";
          if (!l.getObjectByName("flightRibbon")) {
            if (t.style === "arrow" || t.style === "bolt") {
              const S = this.engine.state.hero.equipment.weapon?.enchant, k = Ao(S, !1, !1), y = Go(k);
              y.name = "flightRibbon", l.add(y);
            } else if (c) {
              const S = t.style === "shadow" || t.style === "corruption" ? 11032055 : r, k = Go(S, 0.58, 0.095, 0.48);
              k.name = "flightRibbon", l.add(k);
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
          const e = new h.Color(t.color).getHex(), s = this.getProjectileOrigin(this.heroVisual, t.fromX, t.fromY, t.toX, t.toY), o = new h.Vector3(t.toX, 0.4, t.toY), a = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), n = t.wandKind === "wand_fireblast" ? "fire" : t.wandKind === "wand_frost" ? "frost" : t.wandKind === "wand_lightning" ? "lightning" : t.wandKind === "wand_corruption" || t.wandKind === "wand_hush" ? "shadow" : "arcane", r = Ai(_s(a, n), this.animSpeed, this.reduceMotion);
          if (t.wandKind === "wand_fireblast") {
            const l = Math.max(1, s.distanceTo(o)), c = new h.Mesh(
              new h.ConeGeometry(0.75, l, 10, 1, !0),
              new h.MeshBasicMaterial({ color: 16347926, transparent: !0, opacity: 0.55, side: h.DoubleSide, forceSinglePass: !0, depthWrite: !1, blending: h.AdditiveBlending })
            );
            c.position.copy(s).lerp(o, 0.5), c.lookAt(o), c.rotateX(-Math.PI / 2), c.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.36, kind: "cone" }), this.queueImpact(r, void 0, () => {
              mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "fire", { x: t.toX, z: t.toY, intensity: 1.35 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.65, t.toY, 16347926, 1.8, 3.8, 0.45));
            });
          } else if (t.wandKind === "wand_frost")
            this.queueImpact(r, void 0, () => {
              if (!mt(this.engine.getFloor(), t.toX, t.toY)) return;
              const l = new h.Mesh(
                new h.CircleGeometry(0.9, 12),
                new h.MeshBasicMaterial({ color: 12248829, transparent: !0, opacity: 0.6, depthWrite: !1 })
              );
              l.rotation.x = -Math.PI / 2, l.position.set(t.toX, 0.045, t.toY), this.fxGroup.add(l), this.transientFx.push({ mesh: l, age: 0, life: 1.2, kind: "patch" }), it(this.pool, "frost", { x: t.toX, z: t.toY, intensity: 1.6 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.55, t.toY, 3718648, 1.5, 3.4, 0.35);
            });
          else if (t.wandKind === "wand_corruption")
            this.queueImpact(r, void 0, () => {
              mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "shadow", { x: t.toX, z: t.toY, intensity: 1.6 }), this.spawnShockwaveRing(t.toX, t.toY, 11032055, 0.38), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 11032055, 1.4, 3.2, 0.35));
            });
          else if (t.wandKind === "wand_blast_wave")
            this.queueImpact(r, void 0, () => {
              mt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 14870768, 0.42), this.spawnBurst(t.toX, 0.35, t.toY, 13358561, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 14870768, 1.6, 3.5, 0.28));
            });
          else if (t.wandKind === "wand_tides" || t.wandKind === "wand_dawn" || t.wandKind === "wand_hush") {
            const l = t.wandKind;
            this.queueImpact(r, void 0, () => {
              mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, l === "wand_dawn" ? "holy" : l === "wand_tides" ? "frost" : "arcane", { x: t.toX, z: t.toY, color: e, intensity: l === "wand_hush" ? 0.7 : 1.3 }), (l === "wand_tides" || l === "wand_dawn") && this.spawnShockwaveRing(t.toX, t.toY, e, l === "wand_dawn" ? 1.1 : 0.7), l === "wand_dawn" && this.combatFlashes && this.lightPool.spawn(t.toX, 0.8, t.toY, e, 2, 4.5, 0.5));
            });
          } else if (t.wandKind === "wand_regrowth")
            this.queueImpact(r, void 0, () => {
              mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "poison", { x: t.toX, z: t.toY, color: 2278750, intensity: 1.3 }), this.spawnBurst(t.toX, 0.45, t.toY, 12513892, 10));
            });
          else if (t.wandKind === "wand_warding")
            this.queueImpact(r, void 0, () => {
              mt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 3003583, 0.55), it(this.pool, "arcane", { x: t.toX, z: t.toY, color: 3003583, intensity: 1.3 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 3003583, 1.4, 3.2, 0.38));
            });
          else if (t.wandKind === "wand_disintegration") {
            const l = Math.max(0.5, s.distanceTo(o)), c = new h.Mesh(
              new h.CylinderGeometry(0.08, 0.08, l, 8),
              new h.MeshBasicMaterial({ color: 15235577, transparent: !0, opacity: 0.9, depthWrite: !1, blending: h.AdditiveBlending })
            );
            c.position.copy(s).lerp(o, 0.5), c.lookAt(o), c.rotateX(Math.PI / 2), c.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 0.38, kind: "beam" }), this.queueImpact(r * 0.4, void 0, () => {
              mt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnBurst(t.toX, 0.5, t.toY, 15235577, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 15235577, 1.6, 3.5, 0.32));
            });
          } else
            this.queueImpact(r, void 0, () => {
              mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, t.wandKind === "tome" ? "holy" : "arcane", { x: t.toX, z: t.toY, color: e, intensity: 1.2 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, e, 1.4, 3.2, 0.32));
            });
          break;
        }
        case "lightning_arc": {
          const e = t.points, s = new h.Color(t.color).getHex();
          for (let o = 0; o < e.length - 1; o++) {
            const a = new h.Vector3(e[o].x, 0.55, e[o].y), n = new h.Vector3(e[o + 1].x, 0.55, e[o + 1].y), r = [a], l = 5;
            for (let y = 1; y < l; y++) {
              const f = a.clone().lerp(n, y / l);
              f.x += (Math.random() - 0.5) * 0.28, f.y += (Math.random() - 0.5) * 0.2, f.z += (Math.random() - 0.5) * 0.28, r.push(f);
            }
            r.push(n);
            const c = new h.BufferGeometry().setFromPoints(r), d = new h.LineBasicMaterial({ color: s, transparent: !0, opacity: 1 }), u = new h.Line(c, d);
            u.userData.effectPath = [e[o].x, e[o].y, e[o + 1].x, e[o + 1].y], this.fxGroup.add(u), this.transientFx.push({ mesh: u, age: 0, life: 0.36, kind: "beam" });
            const p = r[Math.floor(r.length / 2)], g = p.clone().add(new h.Vector3((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.75)), M = p.clone().lerp(g, 0.5).add(new h.Vector3((Math.random() - 0.5) * 0.2, 0.08, (Math.random() - 0.5) * 0.2)), S = new h.BufferGeometry().setFromPoints([p, M, g]), k = new h.Line(S, new h.LineBasicMaterial({ color: 14742270, transparent: !0, opacity: 0.85 }));
            k.userData.effectPath = [e[o].x, e[o].y, e[o + 1].x, e[o + 1].y], this.fxGroup.add(k), this.transientFx.push({ mesh: k, age: 0, life: 0.24, kind: "beam" }), it(this.pool, "lightning", { x: e[o + 1].x, z: e[o + 1].y, intensity: 0.85 }), this.waterImpact(e[o + 1].x, e[o + 1].y, 0.6), this.combatFlashes && this.lightPool.spawn(e[o + 1].x, 0.75, e[o + 1].y, s, 1.7, 3.8, 0.22);
          }
          break;
        }
        case "enemy_alert": {
          const e = this.enemyVisuals.get(t.enemyId);
          e && e.alertSprite && (e.alertSprite.material.map = g0(t.state), e.alertSprite.material.needsUpdate = !0, e.alertSprite.visible = !0, e.alertKind = t.state, e.alertTimer = 1.6);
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
          const e = new h.Color(Yn[t.theme].color).getHex();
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
          this.glowPulse(e, 1.08, s, 16757575, 1.1), it(this.pool, "sconceSparks", { x: e, z: s });
          break;
        }
        case "door_toggled":
          this.doorSwingAnims.set(`${t.x},${t.y}`, { age: 0, duration: 0.3 / Math.min(2.5, this.animSpeed), opening: !!t.open }), this.dustPuff(t.x, t.y, 5), it(this.pool, "doorDust", { x: t.x, z: t.y });
          break;
        case "door_battered":
          this.dustPuff(t.x, t.y, t.broken ? 9 : 5), this.spawnBurst(t.x, 0.6, t.y, 9132587, t.broken ? 20 : 6);
          break;
        case "region_fx":
          t.kind === "gate_down" ? (this.reduceMotion || this.gateFalls.set(`${t.x},${t.y}`, 0), this.dustPuff(t.x, t.y, 9), this.spawnBurst(t.x, 0.1, t.y, 16498468, 8)) : t.kind === "gate_up" ? this.dustPuff(t.x, t.y, 5) : t.kind === "gate_broken" ? (this.dustPuff(t.x, t.y, 12), this.spawnBurst(t.x, 0.6, t.y, 9741240, 22)) : t.kind === "crystal" ? this.spawnBurst(t.x, 0.5, t.y, 10873087, this.reduceMotion ? 3 : 8) : t.kind === "watcher" ? (this.spawnShockwaveRing(t.x, t.y, 16106577, 0.7), this.spawnBurst(t.x, 1.1, t.y, 16106577, 10)) : t.kind === "vent" ? this.spawnBurst(t.x, 0.3, t.y, 16747069, this.reduceMotion ? 3 : 9) : t.kind === "sweep" && !this.reduceMotion && it(this.pool, "water", { x: t.x, y: te, z: t.y, dx: 0, dz: 0, color: 12902107, intensity: 0.5, scale: 0.55 });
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
          t.gold && this.addFloater(`+${t.gold}`, "#f3cf74", t.x, 0.9, t.y, t.hoard ? 1.25 : 0.85), t.hoard && (this.spawnShockwaveRing(t.x, t.y, 15978356, 0.6), it(this.pool, "pickupGlint", { x: t.x, z: t.y, color: 16771496, intensity: 2 }));
          const s = t.rarity ?? 0, o = [15129803, 6280074, 6990335, 12946687, 16105546, 16743001][Math.min(5, s)], a = e ? 15978356 : o;
          it(this.pool, "pickupGlint", { x: t.x, z: t.y, color: a, intensity: e ? 1.2 : 0.8 + Math.max(0, s - 1) * 0.3 }), this.glowPulse(t.x, 0.3, t.y, a, 0.35 + Math.max(0, s - 1) * 0.12), s >= 2 && !e && (s >= 4 && this.spawnShockwaveRing(t.x, t.y, a, 0.5), this.addFloater(["", "", "Rare!", "Epic!", "Legendary!", "Mythic!"][s], `#${a.toString(16).padStart(6, "0")}`, t.x, 1.1, t.y, s >= 4 ? 1.1 : 0.9));
          break;
        }
        case "trap_triggered": {
          const s = { poison_dart: 8037194, fire: 15764028, alarm: 15123306, chilling: 10473702, toxic_vent: 7049018, gripping: 9141082 }[t.kind] ?? 13358561;
          this.spawnShockwaveRing(t.x, t.y, s, 0.35), this.dustPuff(t.x, t.y, 6), t.kind === "fire" ? it(this.pool, "trapFlames", { x: t.x, z: t.y, color: s }) : t.kind === "toxic_vent" ? it(this.pool, "trapFumes", { x: t.x, z: t.y, color: s }) : t.kind === "chilling" ? it(this.pool, "trapChill", { x: t.x, z: t.y, color: s }) : t.kind === "alarm" ? this.glowPulse(t.x, 0.6, t.y, s, 0.7) : it(this.pool, "trapSparks", { x: t.x, z: t.y, color: s }), this.triggerImpact(0.18, 0);
          break;
        }
        case "status_applied": {
          const e = m0(t.kind);
          if (!e) break;
          if (!this.floaters.some((o) => o.text === e.text && o.age < 0.6 && Math.abs(o.worldX - t.x) < 0.5 && Math.abs(o.worldZ - t.y) < 0.5) && (this.addFloater(e.text, e.color, t.x, 1.25, t.y, 0.72), !this.reduceMotion)) {
            const o = new h.Color(e.color).getHex(), a = this.particleQuality === "low" ? 0.35 : 0.7;
            t.kind === "burning" ? it(this.pool, "fire", { x: t.x, z: t.y, intensity: a }) : t.kind === "poison" || t.kind === "corrosion" ? it(this.pool, "poison", { x: t.x, z: t.y, intensity: a }) : t.kind === "paralysis" ? it(this.pool, "lightning", { x: t.x, z: t.y, intensity: a }) : t.kind === "slow" ? it(this.pool, "frost", { x: t.x, z: t.y, intensity: a }) : t.kind === "shielding" || t.kind === "magic_immunity" ? it(this.pool, "arcane", { x: t.x, z: t.y, intensity: a }) : t.kind === "invisibility" || t.kind === "terror" || t.kind === "blindness" ? it(this.pool, "shadow", { x: t.x, z: t.y, intensity: a }) : t.kind === "healing" ? it(this.pool, "holy", { x: t.x, z: t.y, intensity: a }) : t.kind === "bleeding" ? it(this.pool, "bleed", { x: t.x, z: t.y, y: -0.1, color: 10369076, intensity: this.particleQuality === "low" ? 0.5 : 0.85, scale: 0.7 }) : it(this.pool, "statusWisps", { x: t.x, z: t.y, color: o, intensity: this.particleQuality === "low" ? 0.5 : 1 });
          }
          break;
        }
        case "boss_attack": {
          const e = this.enemyVisuals.get(t.enemyId);
          e && t.pose && (e.release = { pose: t.pose, result: t.result, u: 0 }), t.result === "broken" ? (this.addFloater("Broken!", "#facc15", t.x, 1.5, t.y), this.spawnShockwaveRing(t.x, t.y, 16639626, 0.5), this.triggerImpact(0.6, 0.06)) : (t.pose === "slam" || t.pose === "swell" || t.pose === "charge") && (this.spawnShockwaveRing(t.x, t.y, 14078929, 0.7), this.triggerImpact(0.7, 0.06));
          break;
        }
        case "sconce_snuffed":
          it(this.pool, "shadow", { x: t.x, z: t.y, intensity: 0.8 });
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
    const n = this.attackSequence.slotFor(t, a, this.animSpeed, this.reduceMotion || this.animSpeed > 2.5), r = n.again && n.delay > 0 ? ve[e].impactAt * 0.72 : 0, l = r * ve[e].duration / this.animSpeed;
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
    it(this.pool, "dust", { x: t, z: e, color: o, intensity: s / 6 });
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
      return y0(vo(a).family, e, n);
    }
    const s = this.enemyVisuals.get(t)?.kind ?? this.engine.getFloor().enemies.find((o) => o.id === t)?.kind ?? "";
    return po(s, e);
  }
  /**
   * How an attack event will be shown (move, timing, what was struck), so the sound layer can voice the same swing
   * at the same strike frame. Read-only; safe to call before or after the renderer handles the event.
   */
  describeAttack(t) {
    const e = this.visualFor(t.attackerId), s = this.visualFor(t.defenderId), o = this.tileOf(t.attackerId, e), a = this.tileOf(t.defenderId, s) ?? { x: t.x, z: t.y }, n = o ? Math.hypot(a.x - o.x, a.z - o.z) : 1, r = n > 1.6, l = this.moveFor(t.attackerId, r), c = this.isHeroId(t.defenderId), d = To(t, { move: l, ranged: r, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: c, shielded: !1, projectileDuration: _s(n) }), u = this.attackTiming(t, l, r, d), p = !this.isHeroId(t.attackerId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id, M = p ? null : g ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(t.attackerId) ?? null, S = p ? l === "bite" ? "natural" : l === "cast" ? "wand" : l === "draw" ? "bow" : l === "thrust" ? "spear" : l === "smash" ? "hammer" : "sword" : Rr(M?.templateId), k = c ? void 0 : this.engine.getFloor().enemies.find((G) => G.id === t.defenderId), y = c ? t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id ? this.engine.state.hero.hp : 1 : k?.hp ?? 1, f = t.hit && t.damage > 0 && y <= 0, v = M ? Kn(qn(M)) : 0;
    return {
      move: l,
      ranged: r,
      impactDelay: u.impactDelay,
      swingDelay: u.swingDelay,
      defenderMaterial: c ? "flesh" : Cs(s?.kind ?? k?.kind ?? ""),
      defenderIsHero: c,
      attackerIsEnemy: p,
      attackerKind: p ? e?.kind ?? "" : "",
      weaponCategory: S,
      upgradeLevel: M?.level ?? 0,
      rarityRank: v,
      isLegendary: v >= 4,
      enchant: M?.enchant,
      distance: n,
      killingBlow: f,
      defenderKind: c ? void 0 : s?.kind ?? k?.kind
    };
  }
  /**
   * One authoritative attack, shown as a move: the attacker turns to the target, winds up, strikes and recovers; the
   * outcome the server/engine decided (hit, crit, block, miss, dodge) appears at the strike frame, never before.
   * Presentation only: nothing here waits on or feeds back into the game.
   */
  showAttack(t) {
    const e = this.visualFor(t.attackerId), s = this.tileOf(t.attackerId, e), o = s && mt(this.engine.getFloor(), s.x, s.z) ? e : void 0, a = this.visualFor(t.defenderId), n = t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id, r = this.isHeroId(t.defenderId), l = s, c = this.tileOf(t.defenderId, a) ?? { x: t.x, z: t.y };
    let d = 0, u = 0, p = 1;
    if (l) {
      const G = c.x - l.x, O = c.z - l.z;
      p = Math.hypot(G, O), p > 0.01 && (d = G / p, u = O / p);
    }
    const g = p > 1.6, M = this.moveFor(t.attackerId, g), S = ve[M], k = n && this.engine.state.hero.shield > 0, y = To(t, { move: M, ranged: g, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: r, shielded: k, projectileDuration: _s(p) }), f = y.duration, v = this.attackTiming(t, M, g, y);
    if (o) {
      if (!this.reduceMotion) {
        const G = () => {
          o.lunge = { dx: d * S.reach, dz: u * S.reach, t: 1 - v.from, style: M, speed: 1 / f }, o.missed = !t.hit, o.jarred = !1;
        };
        v.start > 0 ? this.queueImpact(v.start, t.attackerId, G) : G();
      }
      if (o.aim = { yaw: Math.atan2(d, u), hold: v.start + f + 0.12 }, !g && !this.reduceMotion) {
        const O = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant;
        this.queueImpact(v.swingDelay, t.attackerId, () => {
          mt(this.engine.getFloor(), Math.round(o.root.position.x), Math.round(o.root.position.z)) && this.spawnTrail(o, d, u, M, y.outcome, r, O);
        });
      }
      if (o !== this.heroVisual && !this.allyVisuals.has(t.attackerId) && n && t.hit && t.damage > 0) {
        const G = o.root.position.x, O = o.root.position.z;
        this.queueImpact(v.impactDelay, void 0, () => {
          mt(this.engine.getFloor(), Math.round(G), Math.round(O)) && this.spawnShockwaveRing(G, O, 12080172, 0.3);
        });
      }
    }
    this.queueImpact(v.impactDelay, t.defenderId, () => this.showImpact(t, o, a, d, u, M, y.outcome, g, n));
  }
  showImpact(t, e, s, o, a, n, r, l, c) {
    if (!mt(this.engine.getFloor(), t.x, t.y)) return;
    const d = e ? this.tileOf(t.attackerId, e) : null;
    (!d || !mt(this.engine.getFloor(), d.x, d.z)) && (e = void 0, o = 0, a = 0), r !== "miss" && r !== "dodge" && this.waterImpact(t.x, t.y, r === "crit" ? 0.8 : r === "block" ? 0.35 : 0.5, o, a);
    const u = this.isHeroId(t.defenderId), g = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant, M = Vd(r), S = t.x - o * 0.28, k = t.y - a * 0.28;
    s && (!s.aim || s.aim.hold <= 0) && (s.aim = { yaw: Math.atan2(-o, -a), hold: 0.45 });
    const y = u ? "" : s?.kind ?? this.engine.getFloor().enemies.find((G) => G.id === t.defenderId)?.kind ?? "", f = u ? "flesh" : Cs(y), v = c ? this.engine.state.hero.maxHp : this.engine.getFloor().enemies.find((G) => G.id === t.defenderId)?.maxHp ?? 0;
    if (s && !u && !this.reduceMotion) {
      const G = r === "dodge" ? "miss" : r === "parry" ? "block" : r;
      s.react = { kind: G, t: 1, side: (Math.round(t.x * 3 + t.y) + t.defenderId.length) % 2 ? 1 : -1 };
    }
    if (e && !l && r === "block" && (e.jarred = !0), r === "hit" || r === "crit") {
      if (s) {
        s.hitFlash = 1;
        const w = Nd(t.damage, v, n, f, r === "crit"), C = f === "stone" || f === "metal" ? 0.55 : 1;
        s.flinch = { dx: o * w, dz: a * w, t: 1, speed: r === "crit" ? 2.4 : 4.6, stagger: (r === "crit" ? 1.45 : 1) * C }, s.lastHit = { x: o, z: a };
      }
      const G = xo(f), O = Math.round(G.count * (r === "crit" ? 1.6 : 1));
      if (this.combatParticles && G.shape === "spark") it(this.pool, "impactSparks", { x: S, z: k, dx: o, dz: a, color: G.color, intensity: O / 8 * this.combatParticleIntensity });
      else if (this.combatParticles && G.shape === "wisp") it(this.pool, "impactWisps", { x: t.x, z: t.y, color: G.color, intensity: O / 6 * this.combatParticleIntensity });
      else if (this.combatParticles && G.shape !== "spark" && G.shape !== "wisp") {
        const w = G.surface === "stone" ? "stoneImpact" : G.surface === "wood" ? "woodImpact" : G.surface === "crystal" ? "crystalImpact" : "impact";
        it(this.pool, w, { x: S, z: k, dx: o, dz: a, color: G.color, intensity: O / 8 * this.combatParticleIntensity });
      }
      if (this.combatParticles && !l && g) {
        const w = g === "blazing" ? "fire" : g === "chilling" ? "frost" : g === "shocking" ? "lightning" : g === "venomous" ? "poison" : g === "vampiric" ? "bleed" : g === "lucky" ? "holy" : null;
        w && it(this.pool, w, { x: S, z: k, dx: o, dz: a, intensity: 0.75 * this.combatParticleIntensity });
      }
      if ((G.shape === "blood" || G.shape === "splash") && this.spawnFloorSplat(t.x + o * 0.25, t.y + a * 0.25, G.shape === "splash" ? 4153130 : c ? 8001046 : 6231060), r === "crit") {
        this.combatParticles && it(this.pool, "critical", { x: S, y: 0.1, z: k, dx: o, dz: a, intensity: 0.55 * this.combatParticleIntensity }), this.spawnShockwaveRing(t.x, t.y, 16638023, 0.34), this.combatFlashes && this.lightPool.spawn(t.x, 0.65, t.y, 16638023, 1.5, 3.2, 0.24);
        const w = Ys({ hit: !0, crit: !0, damage: t.damage, maxHp: v, defenderIsHero: c, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.5, w);
      } else if (c) {
        const w = Ys({ hit: !0, crit: !1, damage: t.damage, maxHp: v, defenderIsHero: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.3, w);
      } else if (t.surprise) {
        const w = Ys({ hit: !0, crit: !1, damage: t.damage, maxHp: v, surprise: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.36, w);
      }
    } else if (r === "block")
      s && (s.blockT = 1, s.flinch = { dx: o * 0.06, dz: a * 0.06, t: 1, speed: 6 }), this.combatParticles && it(this.pool, "block", { x: S, y: 0.08, z: k, dx: -o, dz: -a, intensity: this.combatParticleIntensity }), this.combatFlashes && c && this.engine.state.hero.shield > 0 && (this.shieldFlare = 1);
    else {
      const G = (t.defenderId.length + Math.round(t.x * 3 + t.y)) % 2 ? 1 : -1;
      s && r === "dodge" ? s.dodge = { px: -a * G, pz: o * G, t: 1 } : s && M.defenderTilt === 0 && (s.dodge = { px: -a * G * 0.5, pz: o * G * 0.5, t: 1 }), this.combatParticles && this.dustPuff(t.x - a * G * 0.2, t.y + o * G * 0.2, 5 * this.combatParticleIntensity);
    }
    if (r === "dodge") this.addFloater("Dodged", "#9cc9e0", t.x, 0.95, t.y, 0.95, "miss");
    else if (r === "miss") this.addFloater("Miss", "#8f949c", t.x, 0.9, t.y, 0.85, "miss");
    else if (r === "block" && t.damage <= 0) this.addFloater(u ? "Blocked" : "No harm", u ? "#9cc9e0" : "#a8a29e", t.x, 0.95, t.y, 0.9, "block");
    else {
      const G = c ? this.engine.state.hero.maxHp : this.engine.getFloor()?.enemies.find((j) => j.id === t.defenderId)?.maxHp ?? 0, O = G > 0 ? Math.min(1, t.damage / G) : 0, w = (t.crit ? 1.45 : t.surprise ? 1.3 : 1) * (1 + O * 0.6);
      if (t.graze) {
        this.addFloater(`Graze ${t.damage}`, u ? "#d39a8f" : "#c9c2b4", t.x, 0.92, t.y, 0.82);
        return;
      }
      const C = t.crit ? `Crit ${t.damage}!` : t.surprise ? `${t.damage}!` : `${t.damage}`, I = n === "cast" || l && n === "flick", D = u ? "#f87171" : t.crit ? "#fde047" : I ? "#c4b5fd" : t.surprise ? "#facc15" : "#f5efe6", R = t.crit ? "crit" : u ? "hurt" : I ? "magic" : "hit";
      this.addFloater(C, D, t.x, 0.95, t.y, w, R);
    }
  }
  /** A restrained weapon trail per move: a flat sweep for swords, a vertical arc for smashes, a streak for stabs. */
  spawnTrail(t, e, s, o, a, n, r) {
    if (o === "draw" || o === "flick" || o === "cast") return;
    const l = a === "crit", c = Ao(r, l, n), d = a === "miss" || a === "dodge" ? 0.28 : l ? 0.72 : 0.5, u = t.root.position.x, p = t.root.position.z;
    let g;
    if (o === "arc" || o === "lunge")
      g = fo(c), g.position.set(u + e * 0.44, 0.55, p + s * 0.44), g.rotation.z = -Math.atan2(s, e);
    else if (o === "smash")
      g = fo(c), g.rotation.order = "YXZ", g.rotation.set(0, Math.atan2(-s, e), 0), g.position.set(u + e * 0.18, 0.5, p + s * 0.18);
    else if (o === "bite") {
      g = new h.Mesh(
        new h.PlaneGeometry(0.42, 0.035),
        new h.MeshBasicMaterial({ color: c, transparent: !0, opacity: d, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      );
      for (const k of [-0.09, 0.09]) {
        const y = new h.Mesh(g.geometry.clone(), g.material.clone());
        y.position.set(0, k, 0), g.add(y);
      }
      g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2 + 0.5, Math.atan2(e, s) + Math.PI / 2, 0), g.position.set(u + e * 0.62, 0.42, p + s * 0.62);
    } else
      g = new h.Mesh(
        new h.PlaneGeometry(0.62, 0.05),
        new h.MeshBasicMaterial({ color: c, transparent: !0, opacity: d, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      ), g.rotation.order = "YXZ", g.rotation.set(-Math.PI / 2, Math.atan2(e, s) + Math.PI / 2, 0), g.position.set(u + e * 0.6, 0.55, p + s * 0.6);
    g.material.opacity = d, this.fxGroup.add(g);
    const M = g.rotation.z, S = o === "arc" || o === "lunge" ? -0.65 : o === "smash" ? 0.35 : 0;
    this.slashes.push({ mesh: g, age: 0, duration: (o === "smash" ? 0.26 : 0.2) / Math.min(2.5, this.animSpeed), alpha: d, sweepBaseZ: M, sweepZ: S });
  }
  /** A death that matches the body: fall away from the killing blow, slump, crumble or fade. */
  showDeath(t) {
    if (!mt(this.engine.getFloor(), t.x, t.y)) return;
    if (this.waterImpact(t.x, t.y, t.isBoss ? 1.4 : 0.95), t.isHero) {
      this.combatParticles && it(this.pool, "heroDeath", { x: t.x, z: t.y, intensity: this.combatParticleIntensity }), this.triggerImpact(0.75, 0.075);
      return;
    }
    const e = this.enemyVisuals.get(t.actorId), s = e?.kind ?? this.engine.getFloor().enemies.find((l) => l.id === t.actorId)?.kind ?? "", o = M0(s), a = o.style, n = xo(Cs(s));
    let r = e?.lastHit;
    if (!r) {
      const l = this.heroVisual.root.position, c = t.x - l.x, d = t.y - l.z, u = Math.hypot(c, d) || 1;
      r = { x: c / u, z: d / u };
    }
    if (this.combatParticles)
      if (o.particleKind === "bone_scatter") {
        it(this.pool, "deathCrumble", { x: t.x, z: t.y, color: 15197668, intensity: (t.isBoss ? 1.8 : 1.1) * this.combatParticleIntensity });
        for (let l = 0; l < 8; l++) {
          const c = l / 8 * Math.PI * 2 + Math.random() * 0.4, d = 1.2 + Math.random() * 1.4;
          this.pool.emit(t.x, 0.38, t.y, Math.cos(c) * d, 1.4 + Math.random() * 1.1, Math.sin(c) * d, l % 2 === 0 ? 15197668 : 14078929, 0.055, 0.52, 9.2, { shape: "chip" });
        }
        this.dustPuff(t.x, t.y, 6 * this.combatParticleIntensity);
      } else if (o.particleKind === "spark_short") {
        it(this.pool, "deathCrumble", { x: t.x, z: t.y, color: 6583435, intensity: this.combatParticleIntensity });
        for (let l = 0; l < 10; l++) {
          const c = Math.random() * Math.PI * 2, d = 1.6 + Math.random() * 1.8;
          this.pool.emit(t.x, 0.45, t.y, Math.cos(c) * d, 1.2 + Math.random() * 1.4, Math.sin(c) * d, l % 2 === 0 ? 16707722 : 3718648, 0.05, 0.32, 4.5, { shape: "spark" });
        }
      } else if (o.particleKind === "shadow_wisp") {
        it(this.pool, "deathDissolve", { x: t.x, z: t.y, color: 4988309, intensity: (t.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity });
        for (let l = 0; l < 8; l++) {
          const c = l / 8 * Math.PI * 2;
          this.pool.emit(t.x + Math.cos(c) * 0.16, 0.25 + Math.random() * 0.35, t.y + Math.sin(c) * 0.16, Math.cos(c) * 0.22, 0.8 + Math.random() * 0.6, Math.sin(c) * 0.22, l % 2 === 0 ? 7153881 : 1973067, 0.11, 0.75, -0.6, { shape: "soft", sizeCurve: "expand", turbulence: 0.3, opacity: 0.65 });
        }
      } else a === "dissolve" ? it(this.pool, "deathDissolve", { x: t.x, z: t.y, color: n.color, intensity: (t.isBoss ? 22 / 12 : 1) * this.combatParticleIntensity }) : a === "crumble" ? (it(this.pool, "deathCrumble", { x: t.x, z: t.y, color: n.color, intensity: (t.isBoss ? 1.8 : 1) * this.combatParticleIntensity }), this.dustPuff(t.x, t.y, 8 * this.combatParticleIntensity)) : a === "collapse" ? it(this.pool, "deathCollapse", { x: t.x, z: t.y, color: n.color, intensity: this.combatParticleIntensity }) : a === "topple" && it(this.pool, "deathFall", { x: t.x, z: t.y, dx: r.x, dz: r.z, color: n.color, intensity: (t.isBoss ? 2 : 1) * this.combatParticleIntensity });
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
        duration: x0(a, !!t.isBoss) / Math.min(2.5, this.animSpeed),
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
    this.glowPulse(t, 0.42, e, 15843965, 0.75), it(this.pool, "chestGlint", { x: t, z: e });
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
    this.endGesture(o), s?.toX !== void 0 && s.toY !== void 0 && (s.toX !== s.x || s.toY !== s.y) && (o.aim = { yaw: Math.atan2(s.toX - s.x, s.toY - s.y), hold: _i[e] });
    const a = jd(e, s?.color);
    a && o.body.add(a), o.gesture = { kind: e, t: 0, prop: a ?? void 0 };
  }
  endGesture(t) {
    t.gesture?.prop?.removeFromParent(), t.gesture = void 0;
  }
  /** One end of a teleport, kept inside its own tile. */
  jumpFx(t, e, s) {
    mt(this.engine.getFloor(), t, e) && (s && (this.onWater(t, e) ? this.waterImpact(t, e, 0.8) : this.ripple(t, e, 0.42, 0.05)), it(this.pool, "arcane", { x: t, z: e, intensity: s ? 0.9 : 0.45, scale: s ? 0.7 : 0.45 }));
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
      t.remove(e), kt(e);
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
    const e = wh(t, this.engine.state);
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
    const o = Us[t.region];
    this.builtRegion !== t.region && (this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.textures = Ho(t.region), this.builtRegion = t.region);
    const a = t.depth >= 18 ? Math.min(1, (t.depth - 17) / 8) : 0, n = new h.Color(o.bgHex), r = new h.Color(o.fogHex);
    if (a > 0) {
      const P = new h.Color(2494476);
      n.lerp(P, a * 0.35), r.lerp(P, a * 0.4);
    }
    this.scene.background = n, this.scene.fog = new h.Fog(r.getHex(), 38, 62), this.hemiLight.color.setHex(o.ambientSky), this.hemiLight.groundColor.setHex(o.ambientGround), a > 0 && this.hemiLight.groundColor.lerp(new h.Color(5382676), a * 0.35), this.dirLight.color.setHex(o.dirHex), this.rimLight.color.setHex(Fi[t.region].rim), this.stain = Hl(t), this.clearGroup(this.worldGroup), this.torchLights = [], this.wallCoords = [], this.floorCoords = [], this.waterCoords = [], this.wadingPropCoords = [], this.inPool = new Uint8Array(t.tiles.length), this.waterDepthSeen = new Float32Array(0), this.waterTileMemory = new Uint8Array(t.tiles.length), this.visualTopology = new Uint8Array(t.tiles.length), this.visualTileTypes = new Uint8Array(t.tiles.length);
    const l = s ?? (this.soloTerrainMemory && this.visualViewerId === this.engine.state.hero.id ? this.terrainMemory.get(t.depth) : void 0), c = l && l.seed === t.seed && l.width === t.width && l.height === t.height ? l : void 0;
    if (c)
      for (let P = 0; P < t.tiles.length; P++) {
        const A = t.tiles[P].explored ? c.types[P] : 0;
        if (!A) continue;
        const L = A - 1;
        this.visualTileTypes[P] = A, this.visualTopology[P] = Ja(L) ? 3 : ii(L) ? 2 : 1, this.waterTileMemory[P] = L === E.Water ? 2 : 1;
      }
    this.lavaCoords = [], this.glowFeatureCoords = [], this.builtTerrainMask = new Uint8Array(t.tiles.length);
    for (let P = 0; P < t.height; P++)
      for (let A = 0; A < t.width; A++) {
        const L = P * t.width + A, B = t.tiles[L].type;
        (B === E.Crystal || B === E.PylonActive || B === E.PylonInactive) && this.glowFeatureCoords.push({ x: A, y: P, idx: L });
        const T = ds(B) | ds((this.visualTileTypes[L] || 0) - 1);
        if (this.builtTerrainMask[L] = T, T & 1) {
          const N = (A * 2654435761 ^ P * 40503 ^ t.depth * 97) >>> 0;
          this.wallCoords.push({ x: A, y: P, idx: L, h: 1.12 * (0.965 + (N >>> 3) % 9 * 9e-3), tint: 0.9 + (N >>> 7) % 8 * 0.018, crumb: !1, cw: 1.05, cd: 1.05, cox: 0, coz: 0 });
        }
        T & 2 ? this.waterCoords.push({ x: A, y: P, idx: L }) : Ko((N, K) => t.tiles[K * t.width + N]?.type ?? -1, A, P) && this.wadingPropCoords.push({ x: A, y: P, idx: L }), T & 4 && this.lavaCoords.push({ x: A, y: P, idx: L }), T & 8 && this.floorCoords.push({ x: A, y: P, idx: L });
      }
    this.wallScales = new Float32Array(this.wallCoords.length).fill(1), this.wallCutawayKey = "", this.wallCutawaySettled = !1, this.ambientMotes.length > 0 && (this.emberHex = o.torchHex);
    const d = Fi[t.region];
    this.memoryLift = d.memoryLift ?? 1, this.hemiLight.intensity = d.hemi ?? 0.92, this.hemiBase.sky.copy(this.hemiLight.color), this.hemiBase.ground.copy(this.hemiLight.groundColor), this.hemiBase.intensity = this.hemiLight.intensity;
    const p = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).wall, g = new h.MeshStandardMaterial({
      map: this.textures.wall,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.95, 0.95),
      roughnessMap: this.textures.wallRoughness,
      roughness: d.wallRough,
      metalness: d.wallMetal
    });
    this.veinMats = [], this.seamPulse = null, d.wallVeins && this.textures.veins && (this.seamPulse = pu(g, this.textures.veins));
    const M = [
      g,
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
    this.wallInst = new Ft(p, M, Math.max(1, this.wallCoords.length)), this.wallInst.castShadow = !0, this.wallInst.receiveShadow = !0, this.wallInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallInst), this.wallPillarCoords = [], this.wallNicheCoords = [];
    const S = (P, A) => {
      if (P < 0 || A < 0 || P >= t.width || A >= t.height) return !0;
      const L = t.tiles[A * t.width + P].type;
      return L === E.Wall || L === E.DoorSecret;
    }, k = (P, A) => {
      if (P < 0 || A < 0 || P >= t.width || A >= t.height) return !1;
      const L = t.tiles[A * t.width + P].type;
      return L === E.DoorClosed || L === E.DoorOpen || L === E.DoorLocked;
    }, y = (P, A) => {
      if (P < 0 || A < 0 || P >= t.width || A >= t.height) return !1;
      const L = t.tiles[A * t.width + P].type;
      return L !== E.Wall && L !== E.DoorSecret && L !== E.Void && L !== E.Chasm;
    };
    for (const P of this.wallCoords) {
      const { x: A, y: L, idx: B } = P, T = S(A, L - 1), N = S(A, L + 1), K = S(A + 1, L), J = S(A - 1, L), pt = (T ? 1 : 0) + (N ? 1 : 0) + (K ? 1 : 0) + (J ? 1 : 0), vt = k(A, L - 1) || k(A, L + 1) || k(A + 1, L) || k(A - 1, L), Mt = pt === 2 && !(T && N || K && J), ot = pt <= 1, ct = pt === 3;
      {
        const yt = (ne) => ne ? 0.5 : 0.525, St = yt(J), _t = yt(K), Lt = yt(T), rt = yt(N);
        P.cw = St + _t, P.cd = Lt + rt, P.cox = (_t - St) / 2, P.coz = (rt - Lt) / 2;
      }
      {
        const yt = (A * 19349663 ^ L * 83492791 ^ t.depth * 31) >>> 0;
        pt === 2 && !Mt && !vt && yt % 9 === 0 && (P.crumb = !0, P.h = 1.12 * (0.8 + (yt >>> 5) % 4 * 0.035)), [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([_t, Lt]) => {
          const rt = A + _t, ne = L + Lt;
          return rt >= 0 && ne >= 0 && rt < t.width && ne < t.height && qe(t.tiles[ne * t.width + rt].type) === E.Water;
        }) && (P.tint *= 0.84);
      }
      const Pt = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([yt, St]) => y(A + yt, L + St));
      (Mt || ot || ct || vt) && Pt ? this.wallPillarCoords.push({ x: A, y: L, wx: A, wz: L, idx: B, top: P.h }) : pt === 2 && ((A * 73856093 ^ L * 19349663 ^ t.depth * 2654435761) >>> 0) % 7 === 0 && (K && J && y(A, L + 1) ? this.wallNicheCoords.push({ x: A, y: L, wx: A, wz: L + 0.48, idx: B, rotY: 0 }) : K && J && y(A, L - 1) ? this.wallNicheCoords.push({ x: A, y: L, wx: A, wz: L - 0.48, idx: B, rotY: Math.PI }) : T && N && y(A + 1, L) ? this.wallNicheCoords.push({ x: A, y: L, wx: A + 0.48, wz: L, idx: B, rotY: Math.PI / 2 }) : T && N && y(A - 1, L) && this.wallNicheCoords.push({ x: A, y: L, wx: A - 0.48, wz: L, idx: B, rotY: -Math.PI / 2 }));
    }
    const f = new h.MeshStandardMaterial({
      map: this.textures.wallTop,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.55, 0.55),
      roughnessMap: this.textures.wallRoughness,
      color: d.capMetal > 0 ? d.capColor : 10134688,
      roughness: d.capMetal > 0 ? 0.5 : 0.95,
      metalness: d.capMetal
    });
    {
      const P = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).wallCap, A = new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new h.Vector2(0.7, 0.7),
        roughnessMap: this.textures.wallRoughness,
        color: d.capMetal > 0 ? d.capColor : 9410194,
        roughness: d.capMetal > 0 ? 0.5 : 0.98,
        metalness: d.capMetal
      });
      this.wallCapInst = new Ft(P, A, Math.max(1, this.wallCoords.length)), this.wallCapInst.castShadow = !1, this.wallCapInst.receiveShadow = !0, this.wallCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallCapInst);
    }
    if (this.wallPillarCoords.length > 0) {
      const P = this.staticFloorGeos ?? (this.staticFloorGeos = Ue());
      this.wallPillarInst = new Ft(P.pillar, f, this.wallPillarCoords.length), this.wallPillarInst.castShadow = !0, this.wallPillarInst.receiveShadow = !0, this.wallPillarInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarInst), this.wallPillarCapInst = new Ft(P.pillarCap, f, this.wallPillarCoords.length), this.wallPillarCapInst.castShadow = !1, this.wallPillarCapInst.receiveShadow = !0, this.wallPillarCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarCapInst);
    } else
      this.wallPillarInst = null, this.wallPillarCapInst = null;
    if (this.wallNicheCoords.length > 0) {
      const P = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).niche, A = new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.94, metalness: 0.03 });
      this.wallNicheInst = new Ft(P, A, this.wallNicheCoords.length), this.wallNicheInst.receiveShadow = !0, this.wallNicheInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallNicheInst);
    } else
      this.wallNicheInst = null;
    const v = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).beveledFloor, G = this.textures.floorVariants.length;
    this.floorBuckets = Array.from({ length: G }, () => []);
    for (const P of this.floorCoords) {
      const A = (P.x * 73856093 ^ P.y * 19349663 ^ t.depth * 83492791) >>> 0, L = A % G, B = (A >>> 4 & 3) * (Math.PI / 2), T = 0.93 + (A >>> 8 & 15) / 15 * 0.14;
      this.floorBuckets[L].push({ ...P, rot: B, tint: T });
    }
    this.floorInsts = [], this.tileLight?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.wallOcclusion = Zh(t.width, t.height), this.wallOcclusionUniforms.uWallOcclusion.value = this.wallOcclusion.texture, this.tileLight = jl(t.width, t.height), this.vision?.texture.dispose(), this.vision = Th(t.width, t.height), this.visionInstant = !0, this.lightOcclusion.setVision(this.vision.texture, Dh(this.memoryLift), this.scene.background instanceof h.Color ? this.scene.background : void 0), this.tileLightUniforms.uTileLight.value = this.tileLight.texture, this.tileLightUniforms.uTileSize.value.set(t.width, t.height);
    for (let P = 0; P < G; P++) {
      const A = this.floorBuckets[P];
      if (A.length === 0) continue;
      const L = new h.MeshStandardMaterial({
        map: this.textures.floorVariants[P],
        normalMap: this.textures.floorNormalVariants[this.textureDetail === "detailed" ? P : 0],
        normalScale: new h.Vector2(0.75, 0.75),
        roughnessMap: this.textures.floorRoughnessVariants[this.textureDetail === "detailed" ? P : 0],
        roughness: d.floorRough,
        metalness: Math.min(0.1, d.floorMetal),
        // only some flagstones carry the glowing veins, so a whole floor doesn't read as one repeated texture
        ...d.floorVeins && this.textures.veins && P % 3 === 0 ? { emissiveMap: this.textures.veins, emissive: new h.Color(16777215), emissiveIntensity: 0.75 } : {}
      });
      d.floorVeins && this.textures.veins && P % 3 === 0 && this.veinMats.push(L), Yi(L, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length > 0 && rh(L, this.waterUniforms);
      const B = new Ft(v, L, A.length);
      B.receiveShadow = !0, B.userData.variantIdx = P, this.worldGroup.add(B), this.floorInsts.push(B);
    }
    this.waterDepthSeen = new Float32Array(this.waterCoords.length);
    const O = new Map(c?.depths ?? []);
    for (let P = 0; P < this.waterCoords.length; P++) this.waterDepthSeen[P] = O.get(this.waterCoords[P].idx) ?? 0;
    if (this.waterField?.texture.dispose(), this.waterField = null, this.waterUniforms.uWaterField.value = null, this.waterRings.clear(), this.bankCoords = [], this.bankInst = null, this.waterInst = null, this.waterCoords.length > 0) {
      this.waterField = Zl(t.width, t.height), this.waterUniforms.uWaterField.value = this.waterField.texture, this.waterUniforms.uWaterSize.value.set(t.width, t.height), this.waterUniforms.uWaterNormal.value = this.textures.waterNormal, this.waterUniforms.uWaterBed.value = this.textures.floorVariants[1] ?? this.textures.floorVariants[0] ?? null;
      const P = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).water;
      this.waterInst = new Ft(P, nh(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length + this.wadingPropCoords.length), this.waterInst.receiveShadow = !0, this.worldGroup.add(this.waterInst);
      for (const { x: A, y: L, idx: B } of [...this.waterCoords, ...this.wadingPropCoords])
        for (const [T, N] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const K = A + T, J = L + N;
          K < 0 || J < 0 || K >= t.width || J >= t.height || (this.tmpObj.position.set(A + T * 0.5, 0, L + N * 0.5), this.tmpObj.rotation.set(0, Math.atan2(-T, -N), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.bankCoords.push({ idx: B, neighbour: J * t.width + K, m: this.tmpObj.matrix.clone() }));
        }
      this.tmpObj.rotation.set(0, 0, 0), this.bankInst = new h.InstancedMesh(lh(), hh(this.waterUniforms.uWaterBed.value, this.tileLightUniforms), this.bankCoords.length), this.bankInst.name = "water:banks", this.bankInst.count = 0, this.bankInst.frustumCulled = !1, this.bankInst.receiveShadow = !0, this.worldGroup.add(this.bankInst);
    }
    if (this.lavaMask?.texture.dispose(), this.lavaMask = null, this.lavaBake = new Float32Array(t.tiles.length), this.featureGlowKnown = -1, this.lavaTint.set(Fa[t.region]?.hex ?? 16747068), this.lavaCoords.length > 0 && (this.lavaMask = mu(t.width, t.height), this.lavaUniforms.uLavaMask.value = this.lavaMask.texture, this.lavaUniforms.uLavaSize.value.set(t.width, t.height)), this.lavaCoords.length > 0) {
      const P = new h.BoxGeometry(1, 0.08, 1), A = yu(this.lavaUniforms);
      this.lavaInst = new Ft(P, A, this.lavaCoords.length), this.lavaInst.receiveShadow = !0, this.worldGroup.add(this.lavaInst);
    } else
      this.lavaInst = null;
    this.shoreCoords = [], this.shoreInst = null;
    const w = [], C = new Map((c?.shores ?? []).map(([P, A, L]) => [`${P}:${A}`, L])), I = /* @__PURE__ */ new Set();
    for (const { x: P, y: A, idx: L } of [...this.waterCoords, ...this.lavaCoords]) {
      if (I.has(L)) continue;
      I.add(L);
      const B = this.visualTileTypes[L] ? this.visualTileTypes[L] === E.Lava + 1 : t.tiles[L].type === E.Lava;
      for (const T of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0]
      ]) {
        const N = P + T[0], K = A + T[1];
        if (N < 0 || K < 0 || N >= t.width || K >= t.height) continue;
        this.tmpObj.position.set(P + T[0] * 0.37, -0.012, A + T[1] * 0.37), this.tmpObj.rotation.set(0, Math.atan2(T[0], T[1]), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), w.push(this.tmpObj.matrix.clone());
        const J = K * t.width + N, pt = `${L}:${J}`;
        this.shoreCoords.push({ idx: L, neighbour: J, lava: C.get(pt) ?? B, m: w[w.length - 1], remembered: C.has(pt) });
      }
    }
    if (this.tmpObj.rotation.set(0, 0, 0), w.length > 0) {
      this.shoreTex || (this.shoreTex = yi(Ql(16, 32), 16, 32, !0));
      const P = new h.PlaneGeometry(1.2, 0.26);
      P.rotateX(-Math.PI / 2);
      const A = new h.MeshBasicMaterial({ color: 16777215, alphaMap: this.shoreTex, transparent: !0, depthWrite: !1 });
      ch(A, this.waterUniforms.uWaterTime), this.shoreInst = new h.InstancedMesh(P, A, w.length);
      const L = new h.Color(0, 0, 0);
      this.shoreInst.setColorAt(0, L), this.shoreInst.count = 0, this.shoreInst.frustumCulled = !1, this.shoreInst.renderOrder = 2, this.worldGroup.add(this.shoreInst);
    }
    const D = new h.CylinderGeometry(0.038, 0.024, 0.34, 6), R = new h.MeshStandardMaterial({ color: 6045224, roughness: 0.82 }), j = new h.TorusGeometry(0.055, 0.016, 5, 8), W = new h.MeshStandardMaterial({ color: 3883597, metalness: 0.72, roughness: 0.42 }), $ = new h.LatheGeometry([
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
    ], 6), X = new h.ConeGeometry(0.035, 0.13, 5), z = new h.MeshBasicMaterial({
      color: o.torchHex,
      transparent: !0,
      opacity: 0.82,
      blending: h.AdditiveBlending,
      depthWrite: !1
    }), m = new h.MeshBasicMaterial({
      color: new h.Color(o.torchHex).lerp(new h.Color(16769696), 0.35),
      transparent: !0,
      opacity: 0.6,
      blending: h.AdditiveBlending,
      depthWrite: !1
    }), F = new h.MeshBasicMaterial({ color: 16774092 });
    t.torches.forEach((P, A) => {
      const L = new h.Group();
      L.position.set(P.x, 0.72, P.y);
      const B = new h.Mesh(D, R);
      B.rotation.z = 0.22;
      const T = new h.Mesh(j, W);
      T.rotation.x = Math.PI / 2, T.position.set(-0.025, 0.09, 0), L.add(B, T);
      const N = new h.Group();
      N.position.set(P.x - 0.04, 0.93, P.y);
      const K = new h.Mesh($, z);
      K.scale.set(0.9, 1.35, 0.9);
      const J = new h.Mesh(Y, F);
      J.position.y = -0.015, J.scale.set(0.85, 1.2, 0.85), J.renderOrder = 1;
      const pt = new h.Mesh(X, m);
      pt.position.y = 0.16, N.add(K, J, pt), this.worldGroup.add(L, N), this.torchLights.push({ x: P.x, y: P.y, stick: L, flame: N, phase: A * 1.7, lit: /* @__PURE__ */ new Set() });
    });
    for (const P of this.torchPool)
      P.light.color.setHex(o.torchHex), P.torch = -1, P.level = 0, P.light.intensity = 0;
    if (this.torchWanted = /* @__PURE__ */ new Set(), this.torchPoolTimer = 0, this.lightKey = "", this.torchTint.setHex(o.torchHex), this.decorInsts = [], t.region === "sewers") {
      const P = [], A = [], L = [];
      for (const T of t.rooms) {
        if (T.kind === "entrance" || T.kind === "exit") continue;
        const N = (T.x * 73856093 ^ T.y * 19349663 ^ t.depth * 2654435761) >>> 0, K = T.x + 1 + N % Math.max(1, T.w - 2), J = T.y + 1 + (N >>> 4) % Math.max(1, T.h - 2), pt = J * t.width + K, vt = t.tiles[pt];
        vt && vt.type === E.Floor && N % 3 !== 0 && P.push({ x: K, y: J, idx: pt });
        const Mt = [
          { x: T.x, y: T.y, ox: -0.34, oz: -0.34 },
          { x: T.x + T.w - 1, y: T.y, ox: 0.34, oz: -0.34 },
          { x: T.x, y: T.y + T.h - 1, ox: -0.34, oz: 0.34 },
          { x: T.x + T.w - 1, y: T.y + T.h - 1, ox: 0.34, oz: 0.34 }
        ];
        for (let ot = 0; ot < Mt.length; ot++) {
          const ct = Mt[ot], Pt = ct.y * t.width + ct.x, yt = t.tiles[Pt];
          if (!yt || yt.type !== E.Floor) continue;
          const St = N + ot * 1013904223 >>> 0;
          St % 3 === 0 ? A.push({ x: ct.x + ct.ox, y: ct.y + ct.oz, idx: Pt, rot: St % 6 * 0.5, s: 0.75 + St % 4 * 0.12 }) : St % 5 === 1 && L.push({ x: ct.x, y: ct.y, idx: Pt, offX: ct.ox * 0.85, offZ: ct.oz * 0.85 });
        }
      }
      if (P.length > 0) {
        const T = new h.InstancedMesh(Fo(), ys(), P.length);
        T.receiveShadow = !0;
        const N = [];
        P.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.012, K.y), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: N });
      }
      if (A.length > 0) {
        const T = new h.InstancedMesh(al(), gi(), A.length), N = [];
        A.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.015, K.y), this.tmpObj.rotation.set(0, K.rot, 0), this.tmpObj.scale.set(K.s, K.s, K.s), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: N });
      }
      if (L.length > 0) {
        const T = new h.InstancedMesh(Lo(!0), il(), L.length), N = [];
        L.forEach((K, J) => {
          this.tmpObj.position.set(K.x + K.offX, 0, K.y + K.offZ), this.tmpObj.rotation.set(0, J * 1.1, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: N });
      }
      const B = [];
      for (const T of this.waterCoords)
        ((T.x * 73856093 ^ T.y * 19349663) >>> 0) % 5 === 0 && (T.y > 0 && t.tiles[(T.y - 1) * t.width + T.x]?.type === E.Wall ? B.push({ x: T.x, y: T.y - 0.44, idx: T.idx, rotY: 0 }) : T.x > 0 && t.tiles[T.y * t.width + (T.x - 1)]?.type === E.Wall && B.push({ x: T.x - 0.44, y: T.y, idx: T.idx, rotY: Math.PI / 2 }));
      if (B.length > 0) {
        const T = new h.InstancedMesh(ol(), ys(), B.length), N = [];
        B.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.32, K.y), this.tmpObj.rotation.set(0, K.rotY, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: N });
      }
      this.tmpObj.rotation.set(0, 0, 0);
    }
    for (const P of qc(t, this.wallCoords))
      this.worldGroup.add(P.inst), this.decorInsts.push(P);
    const _ = Od(t, this.wallCoords);
    this.landmarkBody = md(t);
    for (const P of _.insts)
      this.worldGroup.add(P.inst), this.decorInsts.push(P);
    this.fissures = Us[t.region].isLava ? Su(t, t.seed, this.fissurePulse) : iu(t, t.seed, this.fissurePulse), this.fissures && this.worldGroup.add(this.fissures.inst), this.roomThemes = _.themes, this.themeGlows = _.glows, this.themeEmitters = _.emitters.map((P, A) => ({ ...P, next: A * 0.37 % 2 }));
    for (const P of this.ripples) P.mesh.visible = !1;
    if (this.waterField) {
      const P = new Set(this.wadingPropCoords.map((L) => L.idx)), A = new Set(this.waterCoords.map((L) => L.idx));
      this.waterPresets = ih(t, (L) => A.has(L) || P.has(L), this.roomThemes);
    }
    this.mistPatches = [], this.mistInst = null;
    for (const P of this.waterCoords) {
      const A = (P.x * 73856093 ^ P.y * 19349663 ^ t.depth * 83492791) >>> 0;
      A % 2 === 0 && this.mistPatches.push({
        x: P.x + ((A >> 4) % 7 - 3) * 0.08,
        z: P.y + ((A >> 8) % 7 - 3) * 0.08,
        idx: P.idx,
        scale: 1.8 + (A >> 12) % 7 * 0.16,
        phase: A % 628 / 100,
        speed: 0.24 + (A >> 16) % 5 * 0.05,
        baseY: 0.1 + (A >> 20) % 4 * 0.04,
        damp: !0
      });
    }
    for (const P of this.lavaCoords) {
      const A = (P.x * 73856093 ^ P.y * 19349663 ^ t.depth * 83492791) >>> 0;
      A % 3 === 0 && this.mistPatches.push({
        x: P.x + ((A >> 4) % 7 - 3) * 0.08,
        z: P.y + ((A >> 8) % 7 - 3) * 0.08,
        idx: P.idx,
        scale: 1.6 + (A >> 12) % 7 * 0.14,
        phase: A % 628 / 100,
        speed: 0.3 + (A >> 16) % 5 * 0.05,
        baseY: 0.22 + (A >> 20) % 4 * 0.05,
        damp: !1
      });
    }
    for (const P of _.mist) {
      const A = (P.idx * 2654435761 ^ t.depth * 97) >>> 0;
      this.mistPatches.push({
        x: P.x,
        z: P.z,
        idx: P.idx,
        scale: P.scale,
        phase: A % 628 / 100,
        speed: 0.16 + (A >> 9) % 5 * 0.03,
        baseY: 0.08 + (A >> 13) % 4 * 0.03,
        damp: !0
      });
    }
    if (this.mistPatches.length > 0) {
      this.mistTex || (this.mistTex = yi(ql(64), 64, 64, !1));
      const P = {
        sewers: 10662570,
        prison: 10135973,
        caves: 10202540,
        metropolis: 12759704,
        halls: 4867136
      }, A = new h.PlaneGeometry(1, 1);
      A.rotateX(-Math.PI / 2);
      const L = new h.MeshBasicMaterial({
        map: this.mistTex ?? void 0,
        color: P[t.region] ?? 10077404,
        transparent: !0,
        // thin over open water: thicker, it hid the surface it is meant to rise from
        opacity: this.waterCoords.length ? 0.08 : 0.14,
        depthWrite: !1,
        fog: !0
      });
      this.mistInst = new Ft(A, L, this.mistPatches.length), this.mistInst.renderOrder = 3, this.mistInst.visible = this.atmosphereEnabled;
      for (let B = 0; B < this.mistPatches.length; B++)
        this.mistInst.setMatrixAt(B, this.hiddenMatrix);
      this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = !1, this.worldGroup.add(this.mistInst);
    }
    this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN, this.singlePassDirty = !0, this.applySoakHide(), this.updateTileVisibility(), ou(this.worldGroup);
  }
  /** GPU soak test (soakFlags.ts): park the suspect objects on a layer the camera never draws. */
  applySoakHide() {
    const t = (e, s) => {
      e && (s ? e.layers.set(Po) : e.layers.isEnabled(Po) && e.layers.set(0));
    };
    t(this.waterInst, We.water), t(this.bankInst, We.water), t(this.mistInst, We.water);
    for (const e of this.ripples) t(e.mesh, We.water);
    t(this.lavaInst, We.lava), t(this.fissures?.inst, We.lava);
  }
  /** One line of GPU-side numbers for the dev diagnostics heartbeat: the trend before a context loss. */
  diagSnapshot() {
    const t = this.getPerfStats(), e = this.renderer.info;
    let s = 0, o = 0, a = 0;
    const n = this.engine.getFloor();
    for (const r of n.tiles)
      r.visible && (qe(r.type) === E.Water ? s++ : r.type === E.Lava && o++, r.fire > 0 && a++);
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
    Ri(t, this.visualTopology);
    const e = [...this.torchLights, ...Bl(t)], s = Fl(t, e, this.visualTopology);
    if (this.lightKey && s === this.lightBakeKey && this.torchBake.length === t.tiles.length) return;
    this.lightBakeKey = s, this.lightKey = `v${++this.lightBakes}`;
    const o = Ll(t, e, Rl, this.visualTopology);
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
    return n === E.Ledge ? Zs * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(e - a))) / 0.15) : n === E.Water ? (te + 0.02) * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(e - a))) / 0.18) : n !== E.StairsDown ? 0 : b0(e - a);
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
  /** Write an instance colour only when it changed, avoiding redundant buffer uploads and CompactInstancedMesh repacks. */
  setColorIfChanged(t, e, s) {
    const o = t.instanceColor;
    if (o) {
      const a = e * 3, n = o.array;
      if (Math.abs(n[a] - s.r) < 1e-4 && Math.abs(n[a + 1] - s.g) < 1e-4 && Math.abs(n[a + 2] - s.b) < 1e-4)
        return !1;
    }
    return t.setColorAt(e, s), !0;
  }
  writeLight(t, e, s, o = 0) {
    if (!this.tileLight)
      return this.setColorIfChanged(s, e, this.tmpColor);
    const a = this.albedo;
    return this.tmpColor.setRGB(this.tmpColor.r / Math.max(a.r, 1e-3), this.tmpColor.g / Math.max(a.g, 1e-3), this.tmpColor.b / Math.max(a.b, 1e-3)), Yl(this.tileLight, t, this.tmpColor, o), this.setColorIfChanged(s, e, a);
  }
  updateTorchSightLine(t) {
    const e = this.engine.state.hero, s = this.visualTopology;
    s.length === t.tiles.length && Ri(t, s), this.torchSightLine = this.torchLights.length && s.length === t.tiles.length ? Ui(t, e.x, e.y, 14, (o, a, n) => s[n * t.width + a] !== 1) : /* @__PURE__ */ new Set();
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
    _h(s, t, this.visualTopology, o, this.visionInstant || e), this.visionInstant = !1;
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
    var S, k;
    this.wallCutawaySettled = !1;
    const t = this.engine.getFloor(), e = this.engine.state.hero, s = this.floaters.length, o = this.visualViewerId !== "" && this.visualViewerId !== e.id;
    if (o) {
      this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.pendingDrips.length = 0, this.terrainMemory.clear(), this.doorSwingAnims.clear(), this.chestOpenAnims.clear(), this.resetProps(), this.glowPulses.length = 0, this.floaters.length = 0, this.pool.clear(!0);
      for (const y of [this.projectiles, this.slashes, this.transientFx, this.floorSplats]) {
        for (const f of y)
          this.fxGroup.remove(f.mesh), kt(f.mesh);
        y.length = 0;
      }
      for (const y of this.dyingActors)
        this.actorsGroup.remove(y.root), kt(y.root);
      this.dyingActors.length = 0;
      for (const y of this.ripples) y.mesh.visible = !1;
      this.waterRings.clear();
    }
    if (this.visualViewerId !== e.id) {
      this.visualViewerId = e.id, this.visualTopology.fill(0), this.visualTileTypes.fill(0), this.waterTileMemory.fill(0), this.waterDepthSeen.fill(0);
      for (const y of this.shoreCoords) y.remembered = !1;
      this.lightKey = "";
    }
    let a = !1;
    for (let y = 0; y < t.tiles.length; y++) {
      const f = t.tiles[y];
      if (!f?.explored) this.visualTileTypes[y] = 0;
      else if (f.visible) {
        this.visualTileTypes[y] = qe(f.type) + 1;
        const v = ds(f.type);
        v && !(this.builtTerrainMask[y] & v) && (a = !0);
      }
    }
    if (a) {
      this.builtDepth = -1, this.rebuildFloor();
      return;
    }
    if (this.lavaMask) {
      const y = (f) => this.visualTileTypes[f] === E.Lava + 1;
      gu(this.lavaMask, t.tiles.length, y) && (this.lavaBake = Va(t, y));
    } else {
      const y = Fa[t.region];
      if (y) {
        const f = y.type + 1;
        let v = 0;
        for (let G = 0; G < t.tiles.length; G++) this.visualTileTypes[G] === f && v++;
        if (v !== this.featureGlowKnown) {
          this.featureGlowKnown = v;
          const G = v ? Va(t, (O) => this.visualTileTypes[O] === f, y.radius) : new Float32Array(t.tiles.length);
          if (y.strength !== 1) for (let O = 0; O < G.length; O++) G[O] *= y.strength;
          this.lavaBake = G;
        }
      }
    }
    for (const y of this.doorSwingAnims.keys()) {
      const [f, v] = y.split(",").map(Number);
      mt(t, f, v) || this.doorSwingAnims.delete(y);
    }
    for (const y of this.chestOpenAnims.keys()) {
      const [f, v] = y.split(",").map(Number);
      mt(t, f, v) || this.chestOpenAnims.delete(y);
    }
    for (let y = this.projectiles.length - 1; y >= 0; y--) {
      const f = this.projectiles[y];
      Ye(t, f.from.x, f.from.z, f.to.x, f.to.z) || (this.fxGroup.remove(f.mesh), kt(f.mesh), this.projectiles.splice(y, 1));
    }
    for (let y = this.transientFx.length - 1; y >= 0; y--) {
      const f = this.transientFx[y], v = f.mesh.userData.effectPath, G = f.kind === "ring" ? 0.34 * f.mesh.scale.x : f.kind === "patch" ? 0.9 : 0;
      (v ? Ye(t, ...v) : us(t, f.mesh.position.x, f.mesh.position.z, G)) || (this.fxGroup.remove(f.mesh), kt(f.mesh), this.transientFx.splice(y, 1));
    }
    for (const y of [this.slashes, this.floorSplats])
      for (let f = y.length - 1; f >= 0; f--) {
        const v = y[f];
        mt(t, Math.round(v.mesh.position.x), Math.round(v.mesh.position.z)) || (this.fxGroup.remove(v.mesh), kt(v.mesh), y.splice(f, 1));
      }
    for (const y of this.dyingActors)
      mt(t, Math.round(y.root.position.x), Math.round(y.root.position.z)) || (y.root.visible = !1);
    this.floaters = this.floaters.filter((y) => mt(t, Math.round(y.worldX), Math.round(y.worldZ))), this.floaters.length < s && this.callbacks.onFloatersUpdate?.([]), this.pendingDrips = this.pendingDrips.filter((y) => mt(t, Math.round(y.x), Math.round(y.z))), this.pool.cullInvisible(t);
    for (const y of this.ambientMotes) this.pool.setStatic(y.slot, 0, 0, 0, 0, 0, 0);
    this.pool.points.geometry.getAttribute("alpha").needsUpdate = !0;
    for (const y of this.ripples)
      y.mesh.visible && !us(t, y.mesh.position.x, y.mesh.position.z, y.mesh.scale.x) && (y.mesh.visible = !1);
    this.updateTorchSightLine(t);
    for (const y of this.torchLights) y.flame.visible = this.torchFlameSeen(t, y);
    El(this.torchPool, this.torchLights, this.torchWanted) && (this.torchPoolTimer = 0);
    const n = -Math.sin(this.camYaw), r = -Math.cos(this.camYaw);
    this.rebakeTorchLight(t), this.updateVisionTargets(t, o), this.wallOcclusion && this.wallOcclusionUniforms.uWallOcclusionStrength.value > 0 && la(this.wallOcclusion, t, this.visualTopology), this.updateWallShown(t), this.wallCutNow.length !== this.wallCoords.length ? this.wallCutNow = new Uint8Array(this.wallCoords.length) : this.wallCutNow.fill(0);
    const l = [];
    {
      const y = (f) => Math.max(Math.abs(f.x - e.x), Math.abs(f.y - e.y)) <= 8 && !!t.tiles[f.y * t.width + f.x]?.visible;
      for (const f of t.enemies) f.hp > 0 && y(f) && l.push(f);
      for (const f of t.chests) !f.opened && y(f) && l.push(f);
      for (const f of t.groundItems) y(f) && l.push(f);
    }
    if (this.wallInst) {
      let y = !1, f = !1;
      for (let v = 0; v < this.wallCoords.length; v++) {
        const { x: G, y: O, idx: w } = this.wallCoords[v], C = t.tiles[w];
        if (!this.wallShown[w]) {
          this.wallInst.place(v, Ae) && (this.wallInst.setMatrixAt(v, this.hiddenMatrix), this.wallCapInst?.setMatrixAt(v, this.hiddenMatrix));
          continue;
        }
        const I = G - e.x, D = O - e.y;
        let R = I * n + D * r < -0.2 && Math.hypot(I, D) < 5.2;
        for (let W = 0; !R && W < l.length; W++) {
          const $ = G - l[W].x, Y = O - l[W].y, X = $ * n + Y * r;
          X < -0.2 && X > -2.4 && Math.abs($ * r - Y * n) < 0.95 && (R = !0);
        }
        const j = R ? 0.22 : 1;
        R && (this.wallCutNow[v] = 1), this.placeWall(v, j), this.seenLook(C.visible) ? this.tmpColor.setHex(16119282) : this.tmpColor.setHex(6120300).multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.wallCoords[v].tint * this.leakShade(t, w, G, O, e.x, e.y)), this.stainStone(G, O), this.applyTorchBake(w, this.seenLook(C.visible)), this.setColorIfChanged(this.wallInst, v, this.tmpColor) && (y = !0), this.wallCapInst && this.setColorIfChanged(this.wallCapInst, v, this.tmpColor) && (f = !0);
      }
      this.wallInst.placementsPending && (this.shadowDirty = !0), this.flushWalls(), y && this.wallInst.instanceColor && (this.wallInst.instanceColor.needsUpdate = !0), f && this.wallCapInst?.instanceColor && (this.wallCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallPillarInst) {
      let y = !1, f = !1;
      for (let v = 0; v < this.wallPillarCoords.length; v++) {
        const { x: G, y: O, wx: w, wz: C, idx: I, top: D } = this.wallPillarCoords[v], R = t.tiles[I];
        if (!(this.wallShown[I] === 1)) {
          this.wallPillarInst.place(v, Ae) && (this.wallPillarInst.setMatrixAt(v, this.hiddenMatrix), this.wallPillarCapInst?.setMatrixAt(v, this.hiddenMatrix));
          continue;
        }
        const W = G - e.x, $ = O - e.y;
        let Y = W * n + $ * r < -0.2 && Math.hypot(W, $) < 5.2;
        for (let m = 0; !Y && m < l.length; m++) {
          const F = G - l[m].x, _ = O - l[m].y, P = F * n + _ * r;
          P < -0.2 && P > -2.4 && Math.abs(F * r - _ * n) < 0.95 && (Y = !0);
        }
        const X = Y ? 0.22 : 1;
        if (this.wallPillarInst.place(v, X)) {
          const m = D * X + 0.11;
          this.tmpObj.position.set(w, m / 2, C), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, m / 1.3, 1), this.tmpObj.updateMatrix(), this.wallPillarInst.setMatrixAt(v, this.tmpObj.matrix), this.wallPillarCapInst && (this.tmpObj.position.set(w, m + 0.025, C), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallPillarCapInst.setMatrixAt(v, this.tmpObj.matrix));
        }
        const z = this.seenLook(R.visible);
        this.tmpColor.setHex(z ? 16119282 : 6120300), z || this.tmpColor.multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.leakShade(t, I, G, O, e.x, e.y)), this.applyTorchBake(I, z), this.setColorIfChanged(this.wallPillarInst, v, this.tmpColor) && (y = !0), this.wallPillarCapInst && this.setColorIfChanged(this.wallPillarCapInst, v, this.tmpColor) && (f = !0);
      }
      this.wallPillarInst.placementsPending && (this.shadowDirty = !0, this.wallPillarCapInst && (this.wallPillarCapInst.instanceMatrix.needsUpdate = !0)), this.wallPillarInst.placedAll(), y && this.wallPillarInst.instanceColor && (this.wallPillarInst.instanceColor.needsUpdate = !0), f && this.wallPillarCapInst?.instanceColor && (this.wallPillarCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallNicheInst) {
      let y = !1;
      for (let f = 0; f < this.wallNicheCoords.length; f++) {
        const { x: v, y: G, wx: O, wz: w, idx: C, rotY: I } = this.wallNicheCoords[f], D = t.tiles[C], R = this.wallShown[C] === 1;
        let j = !1;
        if (R) {
          const W = v - e.x, $ = G - e.y;
          j = W * n + $ * r < -0.2 && Math.hypot(W, $) < 5.2;
          for (let Y = 0; !j && Y < l.length; Y++) {
            const X = v - l[Y].x, z = G - l[Y].y, m = X * n + z * r;
            m < -0.2 && m > -2.4 && Math.abs(X * r - z * n) < 0.95 && (j = !0);
          }
        }
        if (!R || j) {
          this.wallNicheInst.place(f, Ae) && this.wallNicheInst.setMatrixAt(f, this.hiddenMatrix);
          continue;
        }
        this.wallNicheInst.place(f, 1) && (this.tmpObj.position.set(O, 0.56, w), this.tmpObj.rotation.set(0, I, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallNicheInst.setMatrixAt(f, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(D.visible) ? 15790317 : 5199197), this.setColorIfChanged(this.wallNicheInst, f, this.tmpColor) && (y = !0);
      }
      this.wallNicheInst.placedAll(), y && this.wallNicheInst.instanceColor && (this.wallNicheInst.instanceColor.needsUpdate = !0);
    }
    if (this.wadingPropCoords.length) {
      const y = (f, v) => f < 0 || v < 0 || f >= t.width || v >= t.height ? -1 : (this.visualTileTypes[v * t.width + f] || 0) - 1;
      for (const f of this.wadingPropCoords) this.inPool[f.idx] = Ko(y, f.x, f.y) ? 1 : 0;
    }
    this.tileLight && Xl(this.tileLight), this.waterCoords.length && Mh(t, this.waterTileMemory);
    for (const y of this.floorInsts) {
      const f = this.floorBuckets[y.userData.variantIdx] ?? [];
      let v = !1;
      for (let G = 0; G < f.length; G++) {
        const { x: O, y: w, idx: C, rot: I, tint: D } = f[G], R = t.tiles[C], j = (this.visualTileTypes[C] || 0) - 1;
        if (!R.explored || this.inPool[C] || ds(j) !== 8 || j === E.CollapsingBridge || j === E.StairsDown || R.type === E.StairsDown) {
          y.place(G, Ae) && y.setMatrixAt(G, this.hiddenMatrix);
          continue;
        }
        y.place(G, 1) && (this.tmpObj.position.set(O, -0.07, w), this.tmpObj.rotation.set(0, I, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), y.setMatrixAt(G, this.tmpObj.matrix));
        const W = this.visualTileTypes[C] - 1, $ = this.seenLook(R.visible);
        W === E.Embers ? (this.tmpColor.setHex($ ? 9066566 : 4600107), this.albedo.setHex(9066566)) : W === E.Grass ? (this.tmpColor.setHex($ ? 7251554 : 4152130), this.albedo.setHex(7251554)) : W === E.Pedestal ? (this.tmpColor.setHex($ ? 14730360 : 8155216), this.albedo.setHex(14730360)) : (this.tmpColor.setHex($ ? 15724782 : 6975867), $ || this.tmpColor.multiplyScalar(this.memoryLift), this.albedo.setHex(15724782)), this.tmpColor.multiplyScalar(D * this.leakShade(t, C, O, w, e.x, e.y)), this.stainStone(O, w), this.applyTorchBake(C, $), this.albedo.multiplyScalar(D), this.writeLight(C, G, y) && (v = !0);
      }
      y.placedAll(), v && y.instanceColor && (y.instanceColor.needsUpdate = !0);
    }
    if (this.tmpObj.rotation.set(0, 0, 0), this.waterInst) {
      let y = !1;
      for (let f = 0; f < this.waterCoords.length; f++) {
        const { x: v, y: G, idx: O } = this.waterCoords[f], w = t.tiles[O], C = w.visible && w.waterDepth === void 0 ? bh(this.waterTileMemory, t.width, t.height, v, G) : 0;
        if (this.waterDepthSeen[f] = Sh(w, this.waterDepthSeen[f], C), !w.explored || this.visualTileTypes[O] !== E.Water + 1) {
          this.waterInst.place(f, Ae) && this.waterInst.setMatrixAt(f, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(f, 1) && (this.tmpObj.position.set(v, te, G), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(f, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(w.visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(O, f, this.waterInst, this.waterDepthSeen[f]) && (y = !0);
      }
      for (let f = 0; f < this.wadingPropCoords.length; f++) {
        const { x: v, y: G, idx: O } = this.wadingPropCoords[f], w = this.waterCoords.length + f;
        if (!this.inPool[O]) {
          this.waterInst.place(w, Ae) && this.waterInst.setMatrixAt(w, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(w, 1) && (this.tmpObj.position.set(v, te, G), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(w, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(t.tiles[O].visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(O, w, this.waterInst, 0.5) && (y = !0);
      }
      this.waterInst.placedAll(), y && this.waterInst.instanceColor && (this.waterInst.instanceColor.needsUpdate = !0);
    }
    if (this.tileLight && Kl(this.tileLight), this.waterField) {
      const y = (f) => {
        const v = (this.visualTileTypes[f] || 0) - 1;
        return v < 0 ? Me.Unknown : v === E.Water || this.inPool[f] ? Me.Water : v === E.Wall || v === E.DoorSecret ? Me.Wall : ii(v) || v === E.Statue || v === E.Crystal ? Me.Solid : Me.Ground;
      };
      if (Jl(this.waterField, y, this.waterPresets) && this.bankInst) {
        const f = this.waterField.kinds;
        let v = 0;
        for (const G of this.bankCoords)
          f[G.idx] !== Me.Water || f[G.neighbour] === Me.Water || f[G.neighbour] === Me.Unknown || this.bankInst.setMatrixAt(v++, G.m);
        this.bankInst.count = v, this.bankInst.instanceMatrix.needsUpdate = !0;
      }
      this.waterRings.keep((f, v) => mt(t, Math.round(f), Math.round(v)));
    }
    if (this.lavaInst) {
      let y = !1;
      for (let f = 0; f < this.lavaCoords.length; f++) {
        const { x: v, y: G, idx: O } = this.lavaCoords[f], w = t.tiles[O];
        if (!w.explored || this.visualTileTypes[O] !== E.Lava + 1) {
          this.lavaInst.place(f, Ae) && this.lavaInst.setMatrixAt(f, this.hiddenMatrix);
          continue;
        }
        this.lavaInst.place(f, 1) && (this.tmpObj.position.set(v, -0.06, G), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.lavaInst.setMatrixAt(f, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(w.visible) ? 16777215 : 6184542), this.setColorIfChanged(this.lavaInst, f, this.tmpColor) && (y = !0);
      }
      this.lavaInst.placedAll(), y && this.lavaInst.instanceColor && (this.lavaInst.instanceColor.needsUpdate = !0);
    }
    if (this.shoreInst) {
      const y = new h.Color(1839632);
      let f = 0;
      for (const v of this.shoreCoords) {
        const G = t.tiles[v.idx], O = t.tiles[v.neighbour];
        v.remembered = yh(G, O, v.remembered), G?.visible && O?.visible && (v.lava = G.type === E.Lava), !(!v.remembered || !v.lava) && (this.shoreInst.setMatrixAt(f, v.m), this.tmpColor.copy(y).multiplyScalar(G.visible ? 1 : 0.8), this.shoreInst.setColorAt(f, this.tmpColor), f++);
      }
      this.shoreInst.count = f, this.shoreInst.instanceColor && (this.shoreInst.instanceColor.needsUpdate = !0), this.shoreInst.instanceMatrix.needsUpdate = !0;
    }
    for (const y of this.decorInsts) {
      let f = !1, v = !1;
      const G = y.placed ?? (y.placed = new Uint8Array(y.items.length)), O = y.tint ?? (y.tint = new Float32Array(y.items.length));
      for (let w = 0; w < y.items.length; w++) {
        const C = y.items[w], I = t.tiles[C.idx], D = C.cut ? C.cut.some((W) => this.wallCutNow[W] === 1) : !1, R = !!I?.explored && this.visualTileTypes[C.idx] !== 0, j = R && !D ? 2 : 1;
        if (G[w] !== j && (G[w] = j, y.inst.setMatrixAt(w, j === 2 ? C.m : this.hiddenMatrix), v = !0), C.col && R) {
          const W = this.seenLook(I.visible) ? 1 : 0.5;
          O[w] !== W && (O[w] = W, this.tmpColor.copy(C.col).multiplyScalar(W), y.inst.setColorAt(w, this.tmpColor), f = !0);
        }
      }
      v && (y.inst instanceof Ft ? y.inst.instanceMatrix.needsUpdate = !0 : ga(y.inst), y.inst.castShadow && (this.shadowDirty = !0)), f && y.inst.instanceColor && (y.inst.instanceColor.needsUpdate = !0, l0(y.inst));
    }
    if (this.fissures) {
      const { inst: y, items: f } = this.fissures, v = (S = this.fissures).placed ?? (S.placed = new Uint8Array(f.length)), G = (k = this.fissures).tint ?? (k.tint = new Float32Array(f.length));
      let O = !1, w = !1;
      for (let C = 0; C < f.length; C++) {
        const I = f[C], D = t.tiles[I.idx], R = !!D?.explored && ds((this.visualTileTypes[I.idx] || 0) - 1) === 8, j = R ? 2 : 1;
        if (v[C] !== j && (v[C] = j, y.setMatrixAt(C, R ? I.m : this.hiddenMatrix), O = !0), R) {
          const W = this.seenLook(D.visible) ? 1 : 0.5;
          G[C] !== W && (G[C] = W, y.setColorAt(C, this.tmpColor.setRGB(W, I.col.g, I.col.b)), w = !0);
        }
      }
      O && (y instanceof Ft ? y.instanceMatrix.needsUpdate = !0 : ga(y)), w && y.instanceColor && (y.instanceColor.needsUpdate = !0);
    }
    const c = this.glowStatic;
    c.length = 0;
    const d = new h.Color(this.torchTint).multiplyScalar(0.68), u = new h.Color(this.torchTint).multiplyScalar(0.22);
    this.torchLights.forEach((y) => {
      const v = !!t.tiles[y.y * t.width + y.x]?.explored && this.visualTileTypes[y.y * t.width + y.x] !== 0;
      y.stick.visible = v, y.flame.visible = this.torchFlameSeen(t, y), v && y.flame.visible && (c.push({ x: y.x - 0.04, y: 0.94, z: y.y, c: d, size: 1.55, flick: 1 }), c.push({ x: y.x - 0.04, y: 0.88, z: y.y, c: u, size: 3.1, flick: 0.65 }));
    });
    for (const y of t.sconces ?? []) {
      if (!y.lit || !t.tiles[y.fy * t.width + y.fx]?.visible) continue;
      const v = y.x + (y.fx - y.x) * 0.7, G = y.y + (y.fy - y.y) * 0.7;
      c.push({ x: v, y: 1.08, z: G, c: d, size: 1.5, flick: 1 }), c.push({ x: v, y: 1, z: G, c: u, size: 3.4, flick: 0.65 });
    }
    for (const y of t.flares ?? []) {
      if (y.turns <= 0 || !t.tiles[y.y * t.width + y.x]?.visible) continue;
      const f = y.turns <= (y.candle ? 8 : 2) ? 0.55 : 1, v = new h.Color(y.candle ? 16757854 : 16748346);
      c.push({ x: y.x, y: y.candle ? 0.5 : 0.42, z: y.y, c: v.clone().multiplyScalar(0.6 * f), size: 1.1, flick: 0.6 }), c.push({ x: y.x, y: 1, z: y.y, c: v.multiplyScalar(0.26 * f), size: 3.4, flick: 0.3 });
    }
    for (const y of t.rituals ?? [])
      y.done || !t.tiles[y.y * t.width + y.x]?.visible || c.push({ x: y.x, y: 0.7, z: y.y, c: new h.Color(8141549).multiplyScalar(0.35), size: 1.8, flick: 0.4 });
    for (const y of this.themeGlows) {
      const f = t.tiles[y.idx];
      if (!f?.explored || this.visualTileTypes[y.idx] === 0) continue;
      const v = new h.Color(y.color).multiplyScalar(f.visible ? 0.5 : 0.12);
      c.push({ x: y.x, y: y.y, z: y.z, c: v, size: f.visible ? y.size : y.size * 0.6, flick: y.flick });
    }
    const p = new h.Color(16742948).multiplyScalar(0.2), g = new h.Color(8246268).multiplyScalar(0.4), M = new h.Color(10980346).multiplyScalar(0.5);
    for (const { x: y, y: f, idx: v } of this.lavaCoords)
      t.tiles[v].visible && (y + f) % 2 === 0 && c.push({ x: y, y: 0.05, z: f, c: p, size: 1.7, flick: 0.3 });
    for (const { x: y, y: f, idx: v } of this.glowFeatureCoords) {
      const G = t.tiles[v];
      G?.visible && (G.type === E.Crystal ? c.push({ x: y, y: 0.6, z: f, c: g, size: 1.6, flick: 0 }) : G.type === E.PylonActive && c.push({ x: y, y: 0.9, z: f, c: M, size: 1.8, flick: 0.5 }));
    }
    for (const y of t.groundItems) {
      if (!t.tiles[y.y * t.width + y.x]?.visible) continue;
      const f = new h.Color(this.engine.getItemDisplayColor(y.item)).multiplyScalar(0.3);
      c.push({ x: y.x, y: 0.2, z: y.y, c: f, size: 1, flick: 0 });
    }
    this.updateGlow(), this.rebuildProps(t), (this.propStats.built > 0 || this.propStats.removed > 0) && (this.shadowDirty = !0, this.singlePassDirty = !0), this.works.sync(t);
  }
  /** Matrices of the walls and their capstones, which are always placed together (placeWall). */
  flushWalls() {
    this.wallCapInst && this.wallInst?.placementsPending && (this.wallCapInst.instanceMatrix.needsUpdate = !0), this.wallInst?.placedAll();
  }
  updateWallShown(t) {
    const e = t.tiles.length;
    this.wallShown.length !== e ? this.wallShown = new Uint8Array(e) : this.wallShown.fill(0);
    for (let s = 0; s < this.wallCoords.length; s++) {
      const { x: o, y: a, idx: n } = this.wallCoords[s];
      t.tiles[n].explored && (this.visualTileTypes[n] === E.Wall + 1 || this.visualTileTypes[n] === E.DoorSecret + 1) && this.hasExploredOpenNeighbor(t, o, a) && (this.wallShown[n] = 1);
    }
  }
  hasExploredOpenNeighbor(t, e, s) {
    for (let o = -1; o <= 1; o++)
      for (let a = -1; a <= 1; a++) {
        if (a === 0 && o === 0) continue;
        const n = e + a, r = s + o;
        if (n < 0 || r < 0 || n >= t.width || r >= t.height) continue;
        const l = r * t.width + n, c = this.visualTileTypes[l];
        if (t.tiles[l].explored && c && c !== E.Wall + 1 && c !== E.DoorSecret + 1) return !0;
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
    const s = Wa(yi(e, t, t, !0)), o = {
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
        t.isMaterial ? Vi(t) : t.dispose();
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
    o && (this.propsGroup.remove(o.obj), kt(o.obj));
    const a = s();
    ht.applyPropShadows(a, t.slice(0, t.indexOf(":"))), this.propsGroup.add(a), this.propMap.set(t, { obj: a, sig: e, idx: this.propOriginIdx }), this.propStats.built++;
  }
  /**
   * Doors, grass, stairs, traps, fire, gas, chests, items and the rest. Called on every tile update, so it only
   * builds what is new or changed and keeps the rest (#2588 item 1): before, every prop on the floor was thrown
   * away and rebuilt, with new geometry and materials, each step.
   */
  rebuildProps(t) {
    const e = this.sharedRes(), s = (w) => e[w], o = (w) => e[w], a = () => ({ light: o("coverStoneMat"), dark: o("coverStoneDarkMat") }), n = (w, C, I) => (w.position.set(C, 0, I), w);
    this.propSeen.clear(), this.propStats = { built: 0, kept: 0, removed: 0 };
    let r = !1;
    try {
      const w = this.engine.getDotForecast();
      r = w.gas > 0 && w.lethal;
    } catch {
      r = !1;
    }
    const l = this.engine.state.hero, c = [], d = Qn(t, l), u = (w, C) => w < 0 || C < 0 || w >= t.width || C >= t.height ? -1 : (this.visualTileTypes[C * t.width + w] || 0) - 1;
    for (let w = 0; w < t.height; w++)
      for (let C = 0; C < t.width; C++) {
        const I = w * t.width + C, D = t.tiles[I];
        if (!D.explored) continue;
        if (!D.visible) {
          (this.visualTileTypes[I] === E.Chasm + 1 || this.visualTileTypes[I] === E.CollapsingBridge + 1) && c.push({ x: C, y: w });
          continue;
        }
        this.propOriginIdx = I;
        const R = `${C},${w}`, j = this.inPool[I] === 1, W = (_) => (j && (_.position.y = te - 0.05), _);
        if (D.trail && D.type === E.Floor) {
          const _ = D.trail / 12;
          let P = 0, A = 0;
          const L = l.x - C, B = l.y - w;
          if (D.trail >= 11 && Math.abs(L) <= 1 && Math.abs(B) <= 1 && (L !== 0 || B !== 0))
            P = L, A = B;
          else {
            let K = D.trail;
            for (let J = -1; J <= 1; J++)
              for (let pt = -1; pt <= 1; pt++) {
                if (pt === 0 && J === 0) continue;
                const vt = C + pt, Mt = w + J;
                if (vt < 0 || Mt < 0 || vt >= t.width || Mt >= t.height) continue;
                const ot = t.tiles[Mt * t.width + vt].trail ?? 0;
                ot > K && (K = ot, P = pt, A = J);
              }
          }
          const T = P !== 0 || A !== 0 ? Math.atan2(-P, -A) : 0, N = Math.round(T / Math.PI * 4);
          this.placeProp(`trail:${R}`, `t${Math.ceil(D.trail / 3)}:${N}`, () => {
            const K = S0(16486972, 0.16 + 0.54 * _, T, (C + w & 1) === 1);
            return K.position.set(C, 0.03, w), K;
          });
        }
        if (D.type === E.DoorClosed || D.type === E.DoorOpen || D.type === E.DoorLocked || D.type === E.BossExitLocked)
          this.placeProp(`door:${R}`, `${D.type}:${u(C - 1, w) === E.Wall}`, () => {
            const _ = C > 0 && u(C - 1, w) === E.Wall, P = D.type === E.DoorLocked ? "locked" : D.type === E.BossExitLocked ? "boss" : "wood", { root: A, hinge: L } = vc(P, C * 7 + w * 13, o("doorFrameMat"), t.region);
            A.position.set(C, 0, w), A.rotation.y = _ ? 0 : -Math.PI / 2;
            const B = this.doorSwingAnims.get(R);
            let T = D.type === E.DoorOpen ? 1 : D.ajar ? 0.32 : 0;
            if (B) {
              const N = Math.min(1, B.age / B.duration), K = 1 - Math.pow(1 - N, 3);
              T = B.opening ? K : 1 - K;
            }
            return L.rotation.y = T * ca, A.userData.doorKey = R, A.userData.doorHinge = L, A.userData.doorBaseYaw = 0, A;
          });
        else if (D.type === E.Chasm)
          c.push({ x: C, y: w });
        else if (D.type === E.HighGrass)
          this.placeProp(`grass:${R}`, "g", () => qr(C, w, {
            blade: s("grassGeo"),
            moss: s("mossGeo"),
            mushroomStem: s("shroomStemGeo"),
            mushroomCap: s("shroomCapGeo"),
            grasses: [o("grassMat"), o("grassMatLight"), o("grassMatOlive")],
            mushroomStemMaterial: o("shroomStemMat"),
            mushroomCapMaterial: o("shroomCapMat")
          }));
        else if (D.type === E.StairsDown || D.type === E.StairsUp) {
          const _ = !!t.perilousStairs && t.perilousStairs.x === C && t.perilousStairs.y === w;
          this.placeProp(`stairs:${R}`, `${D.type}:${_}:${t.region}`, () => {
            const P = v0(D.type === E.StairsDown, t.region);
            return P.position.set(C, 0, w), _ && (P0(P), P.add(new h.Mesh(pl(), ys()))), P;
          });
        } else if (D.type === E.AlchemyPot)
          this.placeProp(`pot:${R}`, "p", () => {
            const _ = k0();
            return _.position.set(C, 0, w), _;
          });
        else if (D.type === E.Ledge)
          this.placeProp(`ledge:${R}`, "l", () => n(pc(I, a()), C, w));
        else if (D.type === E.Crate) {
          const _ = t.mimicDisguises?.some((P) => P.x === C && P.y === w) ?? !1;
          this.placeProp(`crate:${R}`, `c:${_}`, () => n(lc(I, _), C, w));
        } else if (D.type === E.Pillar)
          this.placeProp(`pillar:${R}`, j ? "pl~" : "pl", () => W(n(hc(I, a()), C, w)));
        else if (D.type === E.Brazier)
          this.placeProp(`brazier:${R}`, "br", () => {
            const _ = dc(I), P = [];
            for (const [A, L, B, T] of [["fireGeo", "fireMat", 0.8, 0.55], ["fireCoreGeo", "fireCoreMat", 0.8, 0.7]]) {
              const N = new h.Mesh(s(A), o(L));
              N.position.y = cc, N.scale.set(B, T, B), N.userData.base = [B, T], N.userData.ph = I + P.length * 1.7, N.renderOrder = 3, _.add(N), P.push(N);
            }
            return _.userData.fireLayers = P, n(_, C, w);
          });
        else if (D.type === E.Fungus)
          this.placeProp(`fungus:${R}`, "fg", () => n(gc(I), C, w));
        else if (D.type === E.PuffShroom)
          this.placeProp(`shroom:${R}`, "sh", () => n(wc(I), C, w));
        else if (D.type === E.Mirror)
          this.placeProp(`mirror:${R}`, j ? "mr~" : "mr", () => W(n(uc(a()), C, w)));
        else if (D.type === E.Basin)
          this.placeProp(`basin:${R}`, "p", () => n(fc(I, a()), C, w));
        else if (D.type === E.Barricade)
          this.placeProp(`bar:${R}`, "b", () => {
            const _ = I0();
            return _.position.set(C, 0, w), _;
          });
        else if (D.type === E.Bookshelf)
          this.placeProp(`shelf:${R}`, "s", () => {
            const _ = C0();
            return _.position.set(C, 0, w), _;
          });
        else if (D.type === E.IronBars && t.works?.gates?.some((_) => _.wx === C && _.wy === w || _.x === C && _.y === w)) {
          const _ = t.works.gates.find((P) => P.wx === C && P.wy === w);
          if (_) {
            const P = _.down ? "down" : _.winding ? "winding" : "ready";
            this.placeProp(`winch:${R}`, P, () => n(ph(P), C, w));
          }
        } else if (D.type === E.IronBars)
          this.placeProp(`bars:${R}`, "i", () => {
            const _ = T0();
            return _.position.set(C, 0, w), _;
          });
        else if (D.type === E.Crystal) {
          const _ = !!t.works?.glow?.[I];
          this.placeProp(`crys:${R}`, `${j ? "c~" : "c"}${_}`, () => {
            const P = _0(_);
            return P.position.set(C, 0, w), W(P);
          });
        } else if (D.type === E.Statue && !this.landmarkBody.has(w * t.width + C)) {
          const _ = t.works?.watchers?.find((P) => P.x === C && P.y === w);
          this.placeProp(`statue:${R}`, `${j ? "s~" : "s"}${_ ? `w${!!_.rest}` : ""}`, () => {
            const P = _ ? dh(_.dx, _.dy, !!_.rest) : $a();
            return P.position.set(C, 0, w), W(P);
          });
        } else if (D.type === E.PylonInactive || D.type === E.PylonActive)
          this.placeProp(`pylon:${R}`, `${D.type}`, () => {
            const _ = z0(D.type === E.PylonActive);
            return _.position.set(C, 0, w), D.type === E.PylonActive && (_.userData.bob = C + w), _;
          });
        else if (D.type === E.Floor && t.region === "sewers") {
          const _ = (C * 73856093 ^ w * 19349663) >>> 0, P = C > 0 && u(C - 1, w) === E.Water || C + 1 < t.width && u(C + 1, w) === E.Water || w > 0 && u(C, w - 1) === E.Water || w + 1 < t.height && u(C, w + 1) === E.Water, A = w > 0 && u(C, w - 1) === E.Wall;
          P && _ % 7 === 0 ? this.placeProp(`grate:${R}`, "g", () => {
            const L = new h.Mesh(Fo(), ys());
            return L.position.set(C, 6e-3, w), L.scale.setScalar(0.84), L;
          }) : A && _ % 11 === 0 && this.placeProp(`shroom:${R}`, "m", () => {
            const L = new h.Mesh(Lo(!1), gi());
            return L.position.set(C + (_ % 5 - 2) * 0.12, 0, w - 0.38), L;
          });
        } else if (D.type === E.TrapRevealed) {
          const _ = D.trap?.kind || "dart";
          this.placeProp(`trap:${R}`, `t:${_}`, () => {
            const P = Oo(_);
            return P.position.set(C, 0, w), P;
          });
        } else if (D.type === E.LeverOff || D.type === E.LeverOn) {
          const _ = t.puzzles?.some((P) => P.kind === "sluice" && P.leverX === C && P.leverY === w) || t.rooms.some((P) => P.kind === "boss" && P.id === D.roomId);
          this.placeProp(`lever:${R}`, `${D.type}:${_}`, () => {
            const P = _ ? D0(D.type === E.LeverOn) : A0(D.type === E.LeverOn);
            return P.position.set(C, 0, w), P;
          });
        } else if (D.type === E.PressurePlate)
          this.placeProp(`plate:${R}`, "p", () => {
            const _ = G0();
            return _.position.set(C, 0, w), _;
          });
        else if (D.type === E.PushBlock)
          this.placeProp(`push:${R}`, "p", () => {
            const _ = R0();
            return _.position.set(C, 0, w), _;
          });
        else if (D.type === E.SealedDoor)
          this.placeProp(`seal:${R}`, `g:${u(C - 1, w) === E.Wall}:${u(C + 1, w) === E.Wall}`, () => {
            const _ = C > 0 && u(C - 1, w) === E.Wall, P = C < t.width - 1 && u(C + 1, w) === E.Wall, A = F0();
            return A.position.set(C, 0, w), A.rotation.y = _ || P ? 0 : Math.PI / 2, A;
          });
        else if (D.type === E.VaultGate) {
          const _ = t.puzzles?.some((A) => A.kind === "sluice" && A.gateX === C && A.gateY === w), P = u(C - 1, w) === E.Wall || u(C + 1, w) === E.Wall;
          this.placeProp(`gate:${R}`, `g:${_}:${P}`, () => {
            const A = L0(_);
            return A.position.set(C, 0, w), A.rotation.y = P ? 0 : Math.PI / 2, A;
          });
        } else D.type === E.CollapsingBridge && (c.push({ x: C, y: w }), this.placeProp(`plank:${R}`, "p", () => {
          const _ = B0();
          _.position.set(C, 0, w);
          const P = (A, L) => A >= 0 && L >= 0 && A < t.width && L < t.height && u(A, L) === E.Chasm;
          return (P(C, w - 1) || P(C, w + 1)) && (_.rotation.y = Math.PI / 2), _;
        }));
        if (D.visible && D.bonePile && this.placeProp(`bone:${R}`, `b:${D.bonePile}`, () => {
          const _ = new h.Mesh(nl(), gi());
          return _.position.set(C, 0, w), _.rotation.y = (C * 5 + w * 3) % 6, _;
        }), D.visible && D.fire > 0) {
          this.placeProp(`fire:${R}`, "f", () => {
            const P = new h.Group();
            P.position.set(C, 0, w);
            const A = C * 7.31 + w * 3.17, L = (ot) => {
              const ct = o(ot).clone();
              return ct.userData = { fireClone: !0 }, ct;
            }, B = L("fireBedMat"), T = L("fireGlowMat"), N = L("emberMat");
            P.userData.fireMats = { bed: B, glow: T, ember: N }, P.userData.fireLife = wl(D.fire), P.userData.fireKey = `fire:${R}`;
            const K = new h.Mesh(s("fireBedGeo"), B);
            K.position.y = 0.012;
            const J = new h.Mesh(s("fireBedGeo"), T);
            J.position.y = 0.016, J.scale.setScalar(1.1), P.userData.fireGlow = J, P.userData.firePhase = A, P.add(K, J);
            const pt = this.gfxQuality === "low" || is();
            for (let ot = 0; ot < (pt ? 2 : 5); ot++) {
              const ct = A + ot * 1.26, Pt = new h.Mesh(s("emberGeo"), N);
              Pt.position.set(Math.cos(ct) * (0.12 + ot % 3 * 0.07), 0.02, Math.sin(ct) * (0.12 + ot % 3 * 0.07)), Pt.rotation.set(ct, ct * 2, 0), P.add(Pt);
            }
            const vt = [], Mt = (ot, ct, Pt, yt, St, _t) => {
              const Lt = new h.Mesh(s(ot), o(ct));
              Lt.position.set(Pt, 0.02, yt), Lt.scale.set(St, _t, St), Lt.userData.base = [St, _t], Lt.userData.ph = A + vt.length * 1.7, Lt.renderOrder = 3, P.add(Lt), vt.push(Lt);
            };
            if (Mt("fireGeo", "fireMat", 0, 0, 1.05, 1), !pt) {
              for (let ot = 0; ot < 3; ot++) {
                const ct = A + ot * 2.09;
                Mt("fireGeo", "fireMidMat", Math.cos(ct) * 0.12, Math.sin(ct) * 0.12, 0.6, 0.55 + ot * 37 % 3 * 0.12);
              }
              Mt("fireGeo", "fireMidMat", 0, 0, 0.7, 0.85);
            }
            return Mt("fireCoreGeo", "fireCoreMat", 0, 0, 1, 1), P.userData.fireLayers = vt, P;
          });
          const _ = this.propMap.get(`fire:${R}`)?.obj.userData.fireLife;
          _ && yl(_, D.fire), this.scorchTiles.delete(R);
        } else D.visible && this.scorchTiles.has(R) && D.type !== E.Water && !this.propMap.has(`fire:${R}`) && this.placeProp(`scorch:${R}`, "s", () => {
          const _ = new h.Mesh(s("fireBedGeo"), o("scorchMat"));
          return _.position.set(C, 9e-3, w), _.rotation.y = (C * 1.7 + w * 2.3) % Math.PI, _.scale.setScalar(0.85), _;
        });
        if (D.visible && D.toxicGas > 0.5) {
          const _ = Math.min(10, Math.round(D.toxicGas)), P = r && Math.max(Math.abs(C - l.x), Math.abs(w - l.y)) <= 2 && D.toxicGas > 0.8;
          this.placeProp(`gas:${R}`, `${_}:${P}`, () => {
            const A = E0(C * 7 + w, D.toxicGas, P);
            return A.position.set(C, 0, w), A;
          });
        }
        if (D.visible && (D.steam ?? 0) > 0) {
          const _ = D.steam ?? 0;
          this.placeProp(`steam:${R}`, `${_}`, () => {
            const P = O0(C * 11 + w, _);
            return P.position.set(C, 0, w), P;
          });
        }
        if (D.visible && (D.ward ?? 0) > 0) {
          const _ = Math.min(8, D.ward), P = Kd((A, L) => (t.tiles[L * t.width + A]?.ward ?? 0) > 0, C, w);
          this.placeProp(`ward:${R}`, `${_}:${P.join(";")}`, () => {
            const A = Yd(_, P);
            return A.position.set(C, 0, w), A;
          });
        }
        if (D.visible && D.type === E.Ice) {
          const _ = (D.ice ?? 0) <= Zn;
          this.placeProp(`ice:${R}`, `${_}`, () => n(mo(I, _), C, w));
        }
        const $ = t.works?.gates?.find((_) => _.x === C && _.y === w);
        $ && this.placeProp(`dropgate:${R}`, `${!!$.down}`, () => {
          const _ = n(fh(!!$.down), C, w);
          return _.rotation.y = gh(t, C, w) ? 0 : Math.PI / 2, _;
        });
        const Y = t.works?.vents?.find((_) => _.x === C && _.y === w);
        Y && this.placeProp(`vent:${R}`, `${D.heat ?? 0}:${!!Y.iced}`, () => n(mh(D.heat ?? 0, !!Y.iced, I), C, w));
        const X = D.visible ? t.seeps?.find((_) => _.x === C && _.y === w) : void 0;
        if (X && this.placeProp(`seep:${R}`, X.state ?? "open", () => {
          const _ = Oo("toxic_vent");
          return X.state === "iced" && _.add(mo(I, !1)), n(_, C, w);
        }), D.visible && (D.oil ?? 0) > 0) {
          const _ = D.oil ?? 0;
          this.placeProp(`oil:${R}`, `${_}`, () => {
            const P = W0(C * 13 + w, _);
            return P.position.set(C, 0, w), P;
          });
        }
        const z = t.flares?.find((_) => _.x === C && _.y === w && _.turns > 0);
        D.visible && z && this.placeProp(`flare:${R}`, z.candle ? `candle${z.turns <= 8 ? ":low" : ""}` : `${z.turns}`, () => {
          const _ = z.candle ? V0(z.turns <= 8) : N0(C * 17 + w, z.turns);
          return _.position.set(C, 0, w), _;
        });
        const m = d.find((_) => _.x === C && _.y === w);
        m && this.placeProp(`gloam:${R}`, m.kind, () => {
          const _ = $0(m.kind);
          return _.position.set(C, 0.03, w), _;
        });
        const F = t.signs?.find((_) => _.x === C && _.y === w);
        if (F) {
          const _ = Jn(F.id)?.by ?? "flame";
          this.placeProp(`sign:${R}`, `${_}:${!!F.read}`, () => {
            const P = rd(_, !!F.read, C * 7919 + w * 104729);
            return P.position.set(C, 0.026, w), P;
          });
        }
        if (D.type === E.DoorSecret) {
          const _ = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 }
          ];
          for (const P of _) {
            const A = C + P.dx, L = w + P.dz;
            if (A < 0 || L < 0 || A >= t.width || L >= t.height) continue;
            const B = t.tiles[L * t.width + A], T = u(A, L);
            if (!(!B || !B.explored || T < 0 || T === E.Wall || T === E.Void || T === E.DoorSecret)) {
              this.placeProp(`crack:${R}`, `${P.dx},${P.dz}`, () => {
                const N = new h.Mesh(ul((C + w) % 3), o("crackMat"));
                return N.rotation.y = Math.atan2(P.dx, P.dz), N.position.set(C + P.dx * 0.512, 0.52, w + P.dz * 0.512), N;
              }), B.visible && this.placeProp(`draft:${R}`, `${P.dx},${P.dz}`, () => {
                const N = o("draftMat").clone();
                N.userData.shared = !1;
                const K = new h.Mesh(s("draftGeo"), N);
                return K.position.set(C + P.dx * 0.54, 0.42, w + P.dz * 0.54), K.userData.secretDraft = {
                  bx: C + P.dx * 0.52,
                  bz: w + P.dz * 0.52,
                  dx: P.dx,
                  dz: P.dz,
                  phase: (C * 1.7 + w * 2.3) % 6.28
                }, K;
              });
              break;
            }
          }
        }
      }
    if (this.propOriginIdx = -1, c.length) {
      const w = c.map(({ x: I, y: D }) => `${I},${D}`).join(";");
      this.placeProp("rim:batch", w, () => gl(c, s("rimGeo"), o("rimMat")));
      const C = cl(c, (I, D) => {
        const R = u(I, D);
        return R < 0 || R === E.Void ? null : R === E.Chasm || R === E.CollapsingBridge;
      });
      this.placeProp("rimedge:batch", C.map((I) => `${I.x},${I.y},${I.dx},${I.dy}`).join(";"), () => dl(C));
    }
    for (const w of t.chests)
      !t.tiles[w.y * t.width + w.x]?.visible || w.opened && w.isMimic || (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`chest:${w.id}`, `${w.x},${w.y}:${w.opened}:${!!w.isMimic}:${!!w.cursed}`, () => {
        const I = U0(w.opened, !!w.isMimic), D = `${w.x},${w.y}`;
        I.userData.chestTile = D;
        const R = this.chestOpenAnims.get(D);
        if (R && w.opened && (I.userData.chestLid.rotation.x = go(R.age * R.speed)), w.cursed && !w.opened) {
          const j = new h.Mesh(
            new h.RingGeometry(0.36, 0.44, 6),
            new h.MeshBasicMaterial({ color: 9133302, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
          );
          j.rotation.x = -Math.PI / 2, j.position.y = 0.025, I.add(j);
        }
        return I.position.set(w.x, 0, w.y), I;
      }));
    for (const w of t.shrines ?? [])
      t.tiles[w.y * t.width + w.x]?.visible && (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`shrine:${w.x},${w.y}`, `${w.kind}:${w.used}:${!!w.isMimic}`, () => {
        const I = H0(w.kind, w.used);
        if (!w.used && w.isMimic) {
          const D = new h.Mesh(
            new h.RingGeometry(0.32, 0.42, 24),
            new h.MeshBasicMaterial({ color: 15680580, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.45, depthWrite: !1 })
          );
          D.rotation.x = -Math.PI / 2, D.position.y = 0.025, I.add(D);
        }
        return I.position.set(w.x, 0, w.y), I;
      }));
    for (const w of t.stations ?? []) {
      const C = w.y * t.width + w.x;
      t.tiles[C]?.explored && (this.propOriginIdx = C, this.placeProp(`station:${w.id}`, `${w.kind}:${w.used}`, () => n(Qc(w.kind, w.used), w.x, w.y)));
    }
    for (const w of t.campfires ?? []) {
      const C = w.y * t.width + w.x;
      !t.tiles[C]?.explored || t.strange?.x === w.x && t.strange.y === w.y || (this.propOriginIdx = C, this.placeProp(`campfire:${w.id}`, "", () => n(Zc(), w.x, w.y)), t.tiles[C].visible && (this.placeProp(`campflame:${w.id}`, "", () => n(Jc(w.x * 1.7 + w.y), w.x, w.y)), w.npc && !w.npc.traded && this.placeProp(`camper:${w.id}`, w.npc.name, () => {
        const I = Ei(w.npc.name);
        return I.position.set(w.x + 0.34, 0, w.y - 0.3), I.userData.phase = w.x + w.y, I;
      })));
    }
    for (const w of t.weakWalls ?? []) {
      if (w.breached || !w.seen) continue;
      const C = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([I, D]) => {
        const R = t.tiles[(w.y + D) * t.width + w.x + I];
        return R?.explored && Ya(R.type);
      });
      C.length && (this.propOriginIdx = (w.y + C[0][1]) * t.width + w.x + C[0][0], this.placeProp(`weakwall:${w.x},${w.y}`, C.join(";"), () => n(td(C.map(([I, D]) => ({ dx: I, dz: D }))), w.x, w.y)));
    }
    for (const w of t.barrels ?? [])
      !w.intact || !t.tiles[w.y * t.width + w.x]?.visible || (this.propOriginIdx = w.y * t.width + w.x, this.placeProp(`barrel:${w.x},${w.y}`, `${w.kind}`, () => {
        const I = j0(w.kind);
        return I.position.set(w.x, 0, w.y), I;
      }));
    for (const w of t.groundItems) {
      if (!t.tiles[w.y * t.width + w.x]?.visible) continue;
      this.propOriginIdx = w.y * t.width + w.x;
      const I = this.engine.getItemDisplayColor(w.item);
      this.placeProp(`item:${w.item.id}`, `${w.x},${w.y}:${I}:${w.item.templateId}:${w.item.quantity}`, () => {
        const D = wo(w.item, I);
        return D.position.set(w.x, 0, w.y), D.userData.bob = w.x * 2 + w.y, D;
      });
    }
    const p = /* @__PURE__ */ new Map();
    for (const w of t.shopItems) p.set(w.y * t.width + w.x, w);
    const g = t.merchant ? new Set(t.merchant.slots.map((w) => w.y * t.width + w.x)) : null;
    for (const w of t.rooms) {
      if (w.kind !== "shop" || t.merchant?.closed) continue;
      const C = [];
      let I = !1;
      for (let j = w.y + 1; j < w.y + w.h - 1; j++)
        for (let W = w.x + 1; W < w.x + w.w - 1; W++) {
          const $ = j * t.width + W;
          t.tiles[$]?.explored && this.visualTileTypes[$] !== 0 && (I = !0), t.tiles[$]?.type === E.Floor && (g ? g.has($) : p.has($)) && C.push($);
        }
      if (!I) continue;
      this.propOriginIdx = -1, this.placeProp(`shop:rug:${w.id}`, `${w.x},${w.y},${w.w},${w.h}`, () => {
        const j = Uc(Math.max(1, w.w - 2.4), Math.max(1, w.h - 2.4));
        return j.position.set(w.x + (w.w - 1) / 2, 0, w.y + (w.h - 1) / 2), j;
      }), C.forEach((j, W) => {
        const $ = j % t.width, Y = Math.floor(j / t.width), X = p.get(j);
        t.tiles[j]?.visible && (this.propOriginIdx = j, this.placeProp(`shop:stall:${j}`, X ? `${X.price}:${X.originalPrice ?? ""}:${X.showpiece ?? ""}` : "sold", () => {
          const z = $c(X?.price, X?.isDeal ? X.originalPrice : void 0, W, X?.showpiece);
          return z.position.set($, 0, Y), z;
        }));
      });
      const D = tr(t, w), R = D ? D.y * t.width + D.x : -1;
      if (R >= 0 && t.tiles[R]?.visible) {
        this.propOriginIdx = R;
        const j = R % t.width, W = Math.floor(R / t.width), $ = t.merchant?.kind;
        this.placeProp(`shop:merchant:${w.id}`, `${j},${W},${$ ?? ""}`, () => {
          const Y = Vc($);
          return Y.position.set(j + 0.22, 0, W + 0.22), Y.userData.phase = j * 1.3 + W, Y;
        });
      }
    }
    for (const w of t.shopItems) {
      if (!t.tiles[w.y * t.width + w.x]?.visible) continue;
      this.propOriginIdx = w.y * t.width + w.x;
      const I = this.engine.getItemDisplayColor(w.item);
      this.placeProp(`shop:${w.item.id}`, `${w.x},${w.y}:${I}`, () => {
        const D = wo(w.item, I);
        return D.position.set(w.x - 0.06, ee + 0.04, w.y - 0.06), D.scale.setScalar(0.85), D.userData.bob = w.x + w.y, D.userData.bobBase = ee + 0.04, D.userData.bobAmp = 0.03, D;
      });
    }
    if (t.questNpc && !t.questNpc.rewardClaimed) {
      const w = t.questNpc;
      t.tiles[w.y * t.width + w.x]?.visible && (this.propOriginIdx = w.y * t.width + w.x, this.placeProp("npc", `${w.x},${w.y}:${w.npcName}`, () => {
        const I = Lc(w.npcName);
        return I.position.set(w.x, 0, w.y), I.userData.phase = w.x * 1.3 + w.y, I;
      }));
    }
    for (const w of t.sconces ?? [])
      t.tiles[w.fy * t.width + w.fx]?.visible && (this.propOriginIdx = w.fy * t.width + w.fx, this.placeProp(`sconce:${w.id}`, `${w.lit}`, () => {
        const I = X0(w.lit, w.fx - w.x, w.fy - w.y);
        return I.position.set(w.x, 0, w.y), I;
      }));
    const M = t.inscription;
    M?.seen && (this.propOriginIdx = M.fy * t.width + M.fx, this.placeProp("inscription", `${M.entry}:${!!M.read}:${M.x},${M.y}`, () => {
      const w = Y0(er(M), !!M.read, M.fx - M.x, M.fy - M.y);
      return w.position.set(M.x, 0, M.y), w;
    }));
    const S = t.wayside;
    S && (t.tiles[S.fy * t.width + S.fx]?.visible || t.tiles[S.y * t.width + S.x]?.visible) && (this.propOriginIdx = S.fy * t.width + S.fx, this.placeProp(`wayside:${S.id}`, `${S.kind}:${!!S.used}`, () => {
      const w = K0(S.kind, !!S.used, S.fx - S.x, S.fy - S.y);
      return w.position.set(S.x, 0, S.y), w;
    }));
    const k = t.strange;
    k && t.tiles[k.y * t.width + k.x]?.explored && (this.propOriginIdx = k.y * t.width + k.x, this.placeProp(`strange:${k.id}`, `${!!k.done}`, () => {
      const w = id(k.id, !!k.done);
      return w.position.set(k.x, 0, k.y), w;
    }));
    const y = t.legacy;
    y && t.tiles[y.y * t.width + y.x]?.explored && (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`legacy:${y.who.id}`, "", () => {
      const w = cd(sr(y.who.id));
      return w.position.set(y.x, 0, y.y), w;
    }));
    for (const w of t.ways ?? [])
      !w.seen || w.open || !t.tiles[w.fy * t.width + w.fx]?.explored || (this.propOriginIdx = w.fy * t.width + w.fx, this.placeProp(`way:${w.id}`, `${w.worked ?? 0}`, () => {
        const C = ed(w.id, (w.worked ?? 0) > 0, w.fx - w.x, w.fy - w.y);
        return C.position.set(w.x, 0, w.y), C;
      }));
    const f = t.meeting;
    f && !(f.done && ir(f.id)?.leaves) && t.tiles[f.y * t.width + f.x]?.explored && (this.propOriginIdx = f.y * t.width + f.x, this.placeProp(`meeting:${f.id}`, `${!!f.done}`, () => {
      const w = sd(f.id, !!f.done);
      return w.position.set(f.x, 0, f.y), w;
    }));
    const v = t.veiled;
    if (v?.seen && t.tiles[v.fy * t.width + v.fx]?.visible) {
      const w = or(this.engine.state.hero);
      this.propOriginIdx = v.fy * t.width + v.fx, this.placeProp(`veiled:${v.kind}`, `${!!v.used}:${w}`, () => {
        const C = od(v.kind, !!v.used, w, v.fx - v.x, v.fy - v.y);
        return C.position.set(v.x, 0, v.y), C;
      });
    }
    for (const w of t.power?.sockets ?? []) {
      if (!t.tiles[w.fy * t.width + w.fx]?.visible) continue;
      this.propOriginIdx = w.fy * t.width + w.fx;
      const C = ar[w.kind].cost, I = t.power.left >= C;
      this.placeProp(`socket:${w.kind}`, `${!!w.on}:${I}`, () => {
        const D = rc(w.kind, C, !!w.on, I, w.fx - w.x, w.fy - w.y);
        return D.position.set(w.x, 0, w.y), D;
      });
    }
    if (t.breathing) {
      const w = nr(t.breathing);
      for (const [C, I, D, R, j] of [
        ["now", w.now, "aoe", 11006928, 0.55],
        ["next", w.next, "hover", 16639626, w.inTurns <= 1 ? 0.95 : 0.6]
      ])
        t.tiles[I.y * t.width + I.x]?.visible && (this.propOriginIdx = I.y * t.width + I.x, this.placeProp(`breath:${C}`, `${I.x},${I.y}:${j}`, () => {
          const W = fe(D, R, 2.9, j);
          return W.rotation.x = -Math.PI / 2, W.position.set(I.x, 0.05, I.y), W;
        }));
    }
    const G = t.explorer;
    G && G.state === "waiting" && t.tiles[G.y * t.width + G.x]?.visible && (this.propOriginIdx = G.y * t.width + G.x, this.placeProp("explorer", `${G.x},${G.y}`, () => {
      const w = Ec();
      return w.position.set(G.x, 0.02, G.y), w;
    }));
    const O = t.questNpc;
    if (O && O.prisonerX !== void 0 && O.prisonerY !== void 0 && !O.prisonerFreed) {
      const w = O.prisonerX, C = O.prisonerY;
      t.tiles[C * t.width + w]?.visible && (this.propOriginIdx = C * t.width + w, this.placeProp("prisoner", `${w},${C}`, () => {
        const I = Bc();
        return I.position.set(w, 0.02, C), I;
      }));
    }
    for (const [w, C] of this.propMap) {
      if (this.propSeen.has(w)) continue;
      const I = t.tiles[C.idx];
      if (!(w.startsWith("fire:") || w.startsWith("gas:") || w.startsWith("draft:")) && I?.explored && !I.visible) continue;
      const R = C.obj.userData.fireLife;
      if (R && I?.visible && R.outAge < Sl) {
        Ml(R), this.propSeen.add(w);
        continue;
      }
      this.propsGroup.remove(C.obj), kt(C.obj), this.propMap.delete(w), this.propStats.removed++;
    }
  }
  /** An additive pool of light lying on the floor (a spell's glow, the level-up's warmth); caller owns it. */
  floorGlow(t, e, s, o, a) {
    const n = me("glow", s, o, a), r = n.material;
    return r.blending = h.AdditiveBlending, r.depthWrite = !1, n.rotation.x = -Math.PI / 2, n.position.set(t, 0.035, e), n.renderOrder = 3, this.fxGroup.add(n), n;
  }
  /** A turning rune circle on the floor that spreads and fades (level-up). */
  spawnRune(t, e, s, o, a, n, r, l) {
    const c = me("rune", s, o, 0), d = c.material;
    d.blending = h.AdditiveBlending, c.rotation.x = -Math.PI / 2, c.position.set(t, 0.05, e), c.renderOrder = 4, this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: a, kind: "rune", spin: n, grow: r, peak: l });
  }
  spawnShockwaveRing(t, e, s, o = 0.45) {
    this.waterImpact(t, e, 0.9);
    const a = new h.Mesh(
      new h.RingGeometry(0.18, 0.34, 24),
      new h.MeshBasicMaterial({ color: s, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.85, depthWrite: !1 })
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
    return !r?.visible || r.type !== E.Water ? null : t0[ai[this.waterPresets[n]] ?? "sewer"];
  }
  /** One footfall in water: a ring that leans the way the body moves, and droplets kicked ahead of it. */
  wadeFx(t, e, s, o, a, n) {
    const r = this.onWater(e, s);
    if (!r) return;
    const l = t.root.userData.gait === "hover", c = Cs(t.kind ?? ""), d = Math.max(0.6, Math.min(2, t.baseScale)) * (c === "stone" || c === "metal" ? 1.4 : 1), u = d >= 1.3, p = Math.hypot(o, a) || 1, g = t.root.userData.waterFoot = (t.root.userData.waterFoot ?? 1) * -1;
    this.waterRings.add(e - a / p * 0.09 * g, s + o / p * 0.09 * g, (l ? 0.12 : 0.34 * d) * (n ? 1.5 : 1), o, a), !(l || this.particleQuality === "low") && (it(this.pool, "water", { x: e, y: te, z: s, dx: o / p * 0.7, dz: a / p * 0.7, color: r.splash, intensity: (n ? 0.8 : 0.4) * d, scale: 0.5 + 0.12 * d }), u && t !== this.heroVisual && this.splashCue(e, s, n ? 0.7 : 0.45));
  }
  /** Something struck or fell into water: a ring and a splash by its weight. Several cues for one blow count once. */
  waterImpact(t, e, s, o = 0, a = 0) {
    const n = this.onWater(t, e);
    if (!n || this.reduceMotion) return;
    const r = this.lastSplash;
    if (this.elapsed - r.at < 0.12 && Math.hypot(r.x - t, r.z - e) < 0.6) return;
    this.lastSplash = { x: t, z: e, at: this.elapsed }, this.waterRings.add(t, e, s, o, a);
    const l = Math.hypot(o, a) || 1;
    this.combatParticles && it(this.pool, "water", { x: t, y: te, z: e, dx: o / l * 0.5, dz: a / l * 0.5, color: n.splash, intensity: (0.5 + s) * this.combatParticleIntensity * (this.particleQuality === "low" ? 0.5 : 1), scale: 0.6 + s * 0.5 }), this.splashCue(t, e, Math.min(1, s));
  }
  splashCue(t, e, s) {
    const o = this.heroVisual.root.position, a = 1 - Math.hypot(t - o.x, e - o.z) / 10;
    a > 0 && this.callbacks.onAmbientCue?.("splash", this.panOf(t, e), s * a);
  }
  ripple(t, e, s, o = 0.012) {
    if (!us(this.engine.getFloor(), t, e, 0.03)) return;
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
      if (!us(e, a.mesh.position.x, a.mesh.position.z, d)) {
        a.mesh.visible = !1;
        continue;
      }
      a.mesh.scale.setScalar(d), a.mesh.material.opacity = 0.42 * (1 - l) * (1 - l);
    }
    if (this.ambientTimer -= t, this.ambientTimer <= 0 && this.callbacks.onAmbientField) {
      this.ambientTimer = 0.4;
      let a = 1 / 0, n = s.x, r = s.z;
      for (const y of this.torchLights) {
        if (!y.flame.visible) continue;
        const f = Math.hypot(y.x - s.x, y.y - s.z);
        f < a && (a = f, n = y.x, r = y.y);
      }
      for (const y of this.themeGlows) {
        if (y.flick < 0.9 || y.size < 1 || !e.tiles[y.idx]?.visible) continue;
        const f = Math.hypot(y.x - s.x, y.z - s.z);
        f < a && (a = f, n = y.x, r = y.z);
      }
      let l = 0;
      for (const y of this.waterCoords)
        Math.abs(y.x - s.x) > 5 || Math.abs(y.y - s.z) > 5 || e.tiles[y.idx].visible && l++;
      const c = Math.round(s.x), d = Math.round(s.z), u = e.tiles[d * e.width + c], p = u && u.roomId >= 0 ? e.rooms.find((y) => y.id === u.roomId) : void 0, g = e.landmark;
      let M, S = 0, k = 0;
      if (g?.found) {
        const y = g.x + (g.w - 1) / 2, f = g.y + (g.h - 1) / 2, v = Math.hypot(y - s.x, f - s.z);
        v < 10 && (M = rr(g.id)?.sound, S = Math.max(0, 1 - v / 10), k = this.panOf(y, f));
      }
      this.callbacks.onAmbientField({
        landmark: M,
        landmarkNear: S,
        landmarkPan: k,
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
        u ? this.waterRings.add(n.x, n.z, 0.2) : this.ripple(n.x, n.z, 0.22), it(this.pool, "water", { x: n.x, y: u ? te : 0, z: n.z, color: u?.splash, intensity: 0.25, scale: 0.45 });
      }
      const d = Math.hypot(n.x - s.x, n.z - s.z);
      d < 9 && this.callbacks.onAmbientCue?.("drip", this.panOf(n.x, n.z), 1 - d / 9);
    }
    if (!this.atmosphereEnabled || this.particleQuality === "low" || this.reduceMotion) return;
    const o = tc(this.particleQuality, is());
    if (this.moteSpawnAccum += t, this.moteSpawnAccum >= 0.35) {
      this.moteSpawnAccum = 0;
      const a = Math.round(s.x), n = Math.round(s.z), r = a >= 0 && n >= 0 && a < e.width && n < e.height ? e.tiles[n * e.width + a] : void 0, l = r && r.roomId >= 0 ? this.roomThemes.get(r.roomId) : void 0;
      if (this.builtRegion === "halls" && o.ashEmbers > 0) {
        const c = Math.max(1, Math.round(o.ashEmbers / 14));
        for (let d = 0; d < c; d++) {
          const u = s.x + (Math.random() - 0.5) * 9, p = s.z + (Math.random() - 0.5) * 9, g = Math.round(u), M = Math.round(p), S = g >= 0 && M >= 0 && g < e.width && M < e.height ? e.tiles[M * e.width + g] : void 0;
          if (!S?.visible || S.type === E.Wall || S.type === E.Chasm) continue;
          const k = d % 2 === 0;
          this.pool.emit(u, 0.12 + Math.random() * 0.4, p, (Math.random() - 0.5) * 0.18, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, k ? 7893356 : 16347926, k ? 0.045 : 0.036, 1.8 + Math.random() * 0.8, -0.18, { shape: "soft", turbulence: 0.22, opacity: k ? 0.42 : 0.72 });
        }
      } else if (o.dustMotes > 0 && (l === "collapsed" || l === "shrine" || this.builtRegion === "prison" || this.builtRegion === "metropolis")) {
        const c = Math.max(1, Math.round(o.dustMotes / 12));
        for (let d = 0; d < c; d++) {
          const u = s.x + (Math.random() - 0.5) * 7.5, p = s.z + (Math.random() - 0.5) * 7.5, g = Math.round(u), M = Math.round(p), S = g >= 0 && M >= 0 && g < e.width && M < e.height ? e.tiles[M * e.width + g] : void 0;
          !S?.visible || S.type === E.Wall || S.type === E.Chasm || this.pool.emit(u, 0.45 + Math.random() * 1.15, p, (Math.random() - 0.5) * 0.06, 0.04 + Math.random() * 0.06, (Math.random() - 0.5) * 0.06, 16708551, 0.032, 2.4 + Math.random() * 1, 0, { shape: "soft", turbulence: 0.15, opacity: 0.3 });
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
          const u = 1.7 + Math.random() * 0.4, p = Math.sqrt(2 * (u - te) / 9);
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
    const e = this.engine.getFloor(), s = this.engine.state.hero, o = q0(s);
    this.heroCloak && (o.hasCloak = !0);
    const a = s.equipment, n = `${s.heroClass}|${a.weapon?.templateId ?? ""}:${s.equipment.weapon?.level ?? 0}:${s.equipment.weapon?.enchant ?? ""}|${a.armor?.templateId ?? ""}:${s.equipment.armor?.tier ?? 1}:${s.equipment.armor?.level ?? 0}|${o.hasShield ? 1 : 0}:${o.hasHelm ? 1 : 0}:${o.hasCloak ? 1 : 0}:${o.hasLantern ? 1 : 0}:${o.lanternLit ? 1 : 0}|${this.heroCloak ?? ""}|${uo(a)}`;
    if (n !== this.heroEquipSig) {
      this.heroEquipSig = n;
      const c = this.heroVisual.root.position.clone(), d = this.heroVisual.body.rotation.y;
      if (this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.heroVisual = ss(s.heroClass, a, 3718648, o), this.heroCloak) {
        const u = this.heroCloak;
        this.heroVisual.root.traverse((p) => {
          (p.name === "heroCape" || p.name === "equippedCloak") && p.material.color.set(u);
        });
      }
      this.heroVisual.root.position.copy(c), this.heroVisual.body.rotation.y = d, this.actorsGroup.add(this.heroVisual.root);
    }
    let r = this.actorPositions.get(s.id);
    if (!r || t ? (r = { curX: s.x, curZ: s.y, targetX: s.x, targetZ: s.y }, this.actorPositions.set(s.id, r), this.heroVisual.root.position.set(s.x, 0, s.y)) : (r.targetX = s.x, r.targetZ = s.y), vi(this.heroVisual.root, s.statuses), this.heroVisual.statusRing) {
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
        d = Q0(c), this.actorsGroup.add(d.root), this.enemyVisuals.set(c.id, d), this.knownDepth === e.depth && !this.knownFoes.has(c.id) && mt(e, c.x, c.y) && (d.rise = 0, this.jumpFx(c.x, c.y, !0)), this.knownFoes.add(c.id), this.actorPositions.set(c.id, { curX: c.x, curZ: c.y, targetX: c.x, targetZ: c.y }), d.root.position.set(c.x, 0, c.y);
      else {
        const g = this.actorPositions.get(c.id);
        t ? (g.curX = g.targetX = c.x, g.curZ = g.targetZ = c.y, d.root.position.set(c.x, 0, c.y)) : (g.targetX = c.x, g.targetZ = c.y);
      }
      const u = e.tiles[c.y * e.width + c.x];
      if (d.root.visible = !!u?.visible, d.wardenAura && (d.wardenAura.visible = !c.isAlly), d.root.userData.facing = c.facingX !== void 0 || c.facingY !== void 0 ? { x: c.facingX ?? 0, y: c.facingY ?? 0 } : null, d.hpBarBg && d.hpBarFill) {
        const g = Math.max(0.01, c.hp / c.maxHp), M = Z0(c);
        d.hpBarBg.visible = M.visible, d.hpBarFill.material.color.setHex(M.color), d.hpBarFill.scale.x = g, d.hpBarFill.position.x = -(1 - g) * 0.29;
      }
      if (c.isBoss && d.stageWard && d.stageShards) {
        const g = c.bossPhase ?? 1;
        d.baseScale = c.scale * (1 + (g - 1) * 0.07), d.stageWard.visible = !!c.stageWard, d.stageShards.children.forEach((M, S) => M.visible = S < (g - 1) * 2);
      }
      if (c.isBoss && d.aspect && this.bossMood.set(c.id, lr(e, c).map((g) => g.id)), d.telegraphRing && (d.telegraphRing.visible = c.pumpedUp > 0, d.telegraphRing.material.color.setHex(c.pumpedUp >= 2 ? 15680580 : 3800852)), vi(d.root, c.statuses), d.root.userData.mood = J0(c), d.statusRing) {
        const g = this.getPrimaryStatusColor(c.statuses);
        d.statusRing.visible = g !== null, g !== null && d.statusRing.material.color.setHex(g);
      }
      d.sleepSprite && (d.sleepSprite.visible = c.aiState === "sleeping");
      const p = u?.visible && this.engine.state.status === "playing" ? hr(c, e, this.engine.state.hero).kind : null;
      if (d.ready = p ? tn(p) : 0, d.aims = p === "ranged" || p === "pull", d.intentSprite) {
        const g = this.intentPips && p ? Iu(p) : null;
        if (d.intentSprite.visible = g !== null, g) {
          const M = d.intentSprite.material, S = en(g);
          M.map !== S && (M.map = S, M.needsUpdate = !0);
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
    this.actorsGroup.remove(e.root), kt(e.root), this.enemyVisuals.delete(t), this.actorPositions.delete(t);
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
    const s = t ? cr(e, this.engine.state.hero) : [];
    if (this.fadeBrokenMarks(e, s), s.length !== 0) {
      this.outlineGuardianMarks(e, s);
      for (const o of s) {
        const a = this.enemyVisuals.get(o.sourceEnemyId);
        a && (o.severity === "critical" ? a.windupKind = "critical" : o.kind === "aoe" && a.windupKind !== "critical" ? a.windupKind = "aoe" : o.kind === "ranged" && a.windupKind === "none" ? a.windupKind = "ranged" : o.kind === "melee" && a.windupKind === "none" && (a.windupKind = "melee"));
        const n = o.kind === "aoe" ? o.severity === "critical" ? 14239534 : 12607791 : o.kind === "ranged" ? 12945978 : 11879727, r = o.severity === "critical" ? 0.92 : o.kind === "aoe" ? 0.78 : 0.68, l = o.kind === "ranged" ? "hazard_rune" : "hazard_cracked", c = fe(l, n, o.kind === "ranged" ? 0.86 : 0.94, r);
        if (c.renderOrder = 2, c.rotation.x = -Math.PI / 2, c.position.set(o.x, 0.032, o.y), this.telegraphGroup.add(c), this.telegraphMeshes.push({
          mesh: c,
          baseOpacity: r,
          speed: o.severity === "critical" ? 4.2 : 2.2,
          phase: (o.x * 0.7 + o.y * 0.9) % 6.28
        }), this.shapeCues) {
          const d = new h.MeshBasicMaterial({ color: 16775149, transparent: !0, opacity: 0.85, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 }), u = o.kind === "ranged" ? [{ geo: new h.RingGeometry(0.15, 0.21, 20), z: 0 }] : o.kind === "melee" ? [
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
        u.color.setHex(yo.color).lerp(new h.Color(s.color), p), u.emissive.setHex(yo.emissive).lerp(new h.Color(s.color), p * 0.8);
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
          const d = fe("hazard_cracked", 9147297, 0.94, 0.6);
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
  handleContextLost(t) {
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
        memory: ra(this.scene)
      }));
    } catch {
    }
    this.contextLost = !0, this.contextLossCount++, this.autoGov?.capAt("low"), this.programKeeper.clear(), this.gpuTimer?.dispose(), this.gpuTimer = null, this.recoveryBanner.show("Restoring dungeon view…"), this.callbacks.onContextLost?.(), this.armContextWatch();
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
  handleContextRestored() {
    this.contextLost = !1, this.programKeeper.clear();
    const t = this.renderer.getContext();
    this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new Zo(t, So(is(), this.gpuNameCached)) : null, window.clearTimeout(this.contextLostTimer), this.scene.traverse((r) => {
      const l = r.material, c = Array.isArray(l) ? l : l ? [l] : [];
      for (const d of c) {
        const u = d;
        for (const p of [u.map, u.normalMap, u.emissiveMap, u.roughnessMap, u.metalnessMap, u.alphaMap, u.aoMap, u.bumpMap, u.envMap])
          p && (p.needsUpdate = !0);
      }
    }), this.tileLight && (this.tileLight.texture.needsUpdate = !0), this.lavaMask && (this.lavaMask.texture.needsUpdate = !0), this.wallOcclusion && (this.wallOcclusion.texture.needsUpdate = !0), this.vision && (this.vision.texture.needsUpdate = !0), this.shoreTex && (this.shoreTex.needsUpdate = !0), this.waterField && (this.waterField.texture.needsUpdate = !0), this.textures.waterNormal.needsUpdate = !0, this.mistTex && (this.mistTex.needsUpdate = !0);
    const e = Math.max(1, this.container.clientWidth), s = Math.max(1, this.container.clientHeight), o = this.postEnabled ? e : 1, a = this.postEnabled ? s : 1, n = this.postEnabled ? this.composerTarget.samples : 0;
    this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(o, a, { samples: n }), this.bloomPass = new _e(new h.Vector2(o, a), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.handleResize(), this.builtDepth = -1, this.shadowDirty = !0, this.singlePassDirty = !0, this.rebuildFloor(), this.poke(), this.recoveryBanner.hide(), this.callbacks.onContextRestored?.();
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
        this.setGraphicsQuality(u, {}), await new Promise((G) => setTimeout(G, 1500));
        const p = [];
        let g = 0, M = 0, S = 0, k = 0, y = 0, f = 0;
        await new Promise((G) => {
          const O = (w) => {
            f || (f = w), k && p.push(w - k), k = w;
            const C = (w - f) / 1e3;
            if (this.targetYaw = n + C * 0.35, this.poke(), C - y >= 0.5) {
              y = C;
              const D = this.engine.state.hero, R = C * 3;
              it(this.pool, C % 2 < 1 ? "impactSparks" : "fire", { x: D.x + Math.cos(R), z: D.y + Math.sin(R), intensity: 2 });
            }
            const I = this.pacer.getPerfSnapshot();
            I.cpuMs && (g += I.cpuMs, M++), S = Math.max(S, this.pool.live), s?.(u, (d + Math.min(1, C / e)) / t.length), C >= e && p.length > 0 ? G() : requestAnimationFrame(O);
          };
          requestAnimationFrame(O);
        }), this.memoryEstimate = null;
        const v = this.getPerfStats();
        c.push({
          quality: u,
          seconds: e,
          frames: Fr(p),
          cpuMs: M ? Math.round(g / M * 10) / 10 : 0,
          gpuMs: v.gpuMs,
          calls: v.calls,
          triangles: v.triangles,
          resolution: v.resolution,
          memoryMiB: (v.memory.textureBytes + v.memory.geometryBytes + v.memory.targetBytes) / 1048576,
          peakParticles: S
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
      a && (a.root.getWorldPosition(this.lodPoint), s += Uh(a.root, Hh(e, this.lodPoint, this.lodBuffer.y), this.lodPixels));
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
      const r = this.renderer.shadowMap.enabled && this.dirLight.castShadow ? this.dirLight.shadow.mapSize.x * this.dirLight.shadow.mapSize.y * 4 : 0, l = this.postEnabled ? Qh(this.composerTarget) + n.x * n.y * 4 * 2 * (1 + 1 / 3) : 0, c = Math.round(n.x * n.y * 8 + r + l);
      this.memoryEstimate = { ...ra(this.scene), targetBytes: c, at: e };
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
    !this.contextLost && this.renderer.getContext().isContextLost?.() && (this.contextLost = !0, this.armContextWatch());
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
      const z = this.autoGov.sample(n, t / 1e3, s && this.lastFrameBusy);
      z && (this.setGraphicsQuality(z.quality, {}), this.callbacks.onAutoQualityChange?.(z.quality, z.fps, z.direction));
    }
    this.lastFrameBusy = s;
    let l = r;
    this.hitStopTime > 0 && !this.reduceMotion && (this.hitStopTime = Math.max(0, this.hitStopTime - r), l = r * 0.08), this.pendingImpacts.advance(l), this.lightPool.step(r), this.elapsed += l, this.flameWarn && (this.flameWarn.material.opacity = 0.22 + 0.14 * Math.sin(this.elapsed * 4));
    for (const z of this.matchSpin)
      z.rotation.y += l * 1.6, z.position.y = z.userData.baseY + Math.sin(this.elapsed * 2.4 + z.position.x) * 0.05;
    if (this.telegraphMeshes.length > 0)
      for (const z of this.telegraphMeshes) {
        const m = z.mesh.material;
        this.reduceMotion ? m.opacity = z.baseOpacity : m.opacity = z.baseOpacity * (0.8 + 0.2 * Math.sin(this.elapsed * z.speed + z.phase));
      }
    const c = this.camYaw;
    this.camYaw += (this.targetYaw - this.camYaw) * Math.min(1, l * 10), Math.abs(this.camYaw - c) > 0.01 && this.updateTileVisibility();
    const d = (z, m) => {
      var ho;
      const F = this.actorPositions.get(z);
      if (!F) return;
      const _ = F.curX, P = F.curZ, A = m === this.heroVisual ? hn(this.animSpeed, this.heroContinuousWalk, this.heroAutoWalking) : this.animSpeed, L = cn(F, l, A), B = F.curX - _, T = F.curZ - P, N = this.engine.getFloor(), K = Math.round(F.curX), J = Math.round(F.curZ), pt = K >= 0 && J >= 0 && K < N.width && J < N.height ? N.tiles[J * N.width + K] : void 0, vt = pt?.type === E.Water;
      if (!this.reduceMotion && m.root.visible && pt?.visible && vt && L > 0) {
        const Q = m.root.userData.waterStride, lt = (Q ?? 0) + L;
        Q === void 0 || lt >= 0.5 ? (m.root.userData.waterStride = Q === void 0 ? 0 : lt % 0.5, this.wadeFx(m, F.curX, F.curZ, B, T, Q === void 0)) : m.root.userData.waterStride = lt;
      } else (!pt?.visible || !vt || !m.root.visible) && (m.root.userData.waterStride = void 0);
      const Mt = dn(F.vel, A) * (this.reduceMotion ? 0.5 : 1);
      if (m.breath === void 0) {
        let Q = 0;
        for (let lt = 0; lt < z.length; lt++) Q = (Q * 31 + z.charCodeAt(lt)) % 997;
        m.breath = Q / 997 * Math.PI * 2;
      }
      const ot = m.root.userData.facing;
      let ct = null, Pt = 9;
      if (m.aim && m.aim.hold > 0)
        m.aim.hold -= l, ct = m.aim.yaw, Pt = 22;
      else if (ot && (ot.x || ot.y))
        ct = Math.atan2(ot.x, ot.y), Pt = 10;
      else if (L > 1e-4) {
        ct = Math.atan2(B, T), Pt = 15;
        const Q = m === this.heroVisual ? this.nearestThreat(F.curX, F.curZ) : null;
        Q && Ud(B, T, Q.x - F.curX, Q.y - F.curZ) && (ct = Math.atan2(Q.x - F.curX, Q.y - F.curZ));
      }
      m.body.rotation.y -= m.attackTwist ?? 0, m.attackTwist = 0, m.poseRoll && (m.body.rotation.z -= m.poseRoll, m.poseRoll = 0), ct !== null && (m.body.rotation.y = this.reduceMotion ? ct : un(m.body.rotation.y, ct, l, Pt));
      let yt = 0, St = 0, _t = 0, Lt = 0, rt = null;
      this.reduceMotion && (m.lunge.t = 0), m.lunge.t > 0 && (m.lunge.t = Math.max(0, m.lunge.t - l * (m.lunge.speed ?? 3)), rt = Mo(m.lunge.style ?? "lunge", 1 - m.lunge.t, m.missed), yt = m.lunge.dx * rt.reach, St = m.lunge.dz * rt.reach, _t = rt.pitch, Lt = rt.lift);
      let ne = null;
      m.react && (m.react.t -= l / pn[m.react.kind] * this.animSpeed, m.react.t <= 0 || this.reduceMotion ? m.react = void 0 : ne = fn(m.kind, m.joints, m.react.kind, Ts.pulse(1 - m.react.t, 0.25) * (1 - Math.max(rt?.wind ?? 0, rt?.strike ?? 0)), m.react.side));
      let re = m.kind === "slime" && !this.reduceMotion ? bo(m.kind, void 0, F.stride ?? 0, Mt) : null;
      if (m.joints) {
        m.hold = mn(m.hold ?? 0, m.ready ?? 0, rt?.phase ?? null, l, this.reduceMotion);
        const Q = gn(m.kind, rt && m.jarred && rt.phase !== "windup" && rt.phase !== "strike" ? wn(rt) : rt, m.hold, this.reduceMotion ? 0 : Math.sin(this.elapsed * 4.5 + (m.breath ?? 0))), lt = yn(Q, ne, ne ? 1 - 0.7 * Ts.pulse(1 - (m.react?.t ?? 0), 0.25) : 1), Rt = Math.max(rt?.wind ?? 0, rt?.strike ?? 0, m.hold * 0.7);
        re = bo(m.kind, m.joints, F.stride ?? 0, this.reduceMotion ? 0 : Mt, this.elapsed + (m.breath ?? 0), this.reduceMotion ? 1 : Rt), re && rt && (m.joints.legL ? re.joints = { legL: [rt.stance, 0, 0], legR: [-rt.stance, 0, 0] } : m.joints.legFL && (re.joints = {})), Mn(m.joints, lt, re), lt && (_t += lt.pitch, Lt += lt.lift);
      }
      const so = (ho = m.root.userData).bowString ?? (ho.bowString = m.body.getObjectByName("bowString") ?? null);
      so && xn(so, rt && m.lunge.style === "draw" ? bn(1 - m.lunge.t) : 0), rt && !this.reduceMotion && (m.attackTwist = rt.twist, m.body.rotation.y += rt.twist);
      let Je = 0, ts = 0;
      if (m.flinch && m.flinch.t > 0) {
        m.flinch.t = Math.max(0, m.flinch.t - l * m.flinch.speed * this.animSpeed);
        const Q = Ts.pulse(1 - m.flinch.t, 0.2), lt = m.flinch.stagger ?? 1;
        yt += m.flinch.dx * Q, St += m.flinch.dz * Q, Je = m.flinch.dz * Q * 1.9 * lt, ts = -m.flinch.dx * Q * 1.9 * lt;
      }
      if (m.dodge && m.dodge.t > 0) {
        m.dodge.t = Math.max(0, m.dodge.t - l * 3.4 * this.animSpeed);
        const Q = Ts.pulse(1 - m.dodge.t, 0.3);
        yt += m.dodge.px * 0.26 * Q, St += m.dodge.pz * 0.26 * Q, Je += m.dodge.pz * Q * 0.45, ts += -m.dodge.px * Q * 0.45;
      }
      if (m.blockT && m.blockT > 0 && (m.blockT = Math.max(0, m.blockT - l * 3.2 * this.animSpeed)), L > 1e-4 && !this.reduceMotion) {
        const Q = Math.hypot(B, T) || 1;
        Je += T / Q * 0.06 * Mt, ts += -(B / Q) * 0.06 * Mt;
      }
      const Ee = Sn(m.root.userData.mood);
      if (Ee.lean !== 0 && !this.reduceMotion && !rt) {
        const Q = this.heroVisual.root.position, lt = Q.x - m.root.position.x, Rt = Q.z - m.root.position.z, Dt = Math.hypot(lt, Rt);
        Dt > 0.3 && Dt < 9 && (Je += Rt / Dt * Ee.lean, ts += -(lt / Dt) * Ee.lean);
      }
      m.root.rotation.x = Je, m.root.rotation.z = ts;
      const Ps = F.stride ?? 0, ks = 1 - Mt, io = this.reduceMotion ? 0 : Math.sin(this.elapsed * 2.1 * Ee.breathRate + m.breath), oo = m.root.userData.gait === "hover", c0 = (re ? re.lift : Mt * Math.abs(Math.sin(Ps)) * 0.075) + (oo ? Math.sin(this.elapsed * 3.2 + m.breath) * 0.04 : ks * io * 8e-3), ao = F.curX + yt, no = F.curZ + St;
      m.root.position.set(ao, this.groundYAt(ao, no), no), m.wardenAura && vn(m.root, m.wardenAura, F.targetX, F.targetZ);
      const ro = vt && !oo ? -0.09 : 0, lo = m.root.userData.wade ?? ro;
      if (m.root.userData.wade = lo + (ro - lo) * Math.min(1, l * 12), m.body.position.y = c0 + Lt + m.root.userData.wade, !m.leftLeg && m.root.userData.gait === "waddle" && (m.body.rotation.z = this.reduceMotion ? 0 : re ? re.roll : Math.sin(Ps) * 0.12 * Mt), m.leftLeg && m.rightLeg) {
        const Q = Pn(Ps, Mt, vt, this.reduceMotion);
        m.leftLeg.rotation.x = rt ? rt.stance : Q.left, m.rightLeg.rotation.x = rt ? -rt.stance : Q.right;
      }
      if (m.weaponPivot) {
        const Q = m.weaponPivot.rotation;
        if (rt)
          Q.x = rt.weaponX, Q.z = rt.weaponZ;
        else {
          const lt = m === this.heroVisual && this.nearestThreat(F.curX, F.curZ, 6) ? -0.26 : 0, Rt = this.reduceMotion ? lt : lt + Mt * Math.sin(Ps) * -0.14 + ks * Math.sin(this.elapsed * 1.3 + m.breath) * 0.04, Dt = Math.min(1, l * 12);
          Q.x += (Rt - Q.x) * Dt, Q.z += (0 - Q.z) * Dt;
        }
      }
      const es = m.body.userData.mimicLid;
      if (es) {
        m.body.userData.mimicAge === void 0 && (es.rotation.x = 0);
        const Q = m.body.userData.mimicAge = (m.body.userData.mimicAge ?? 0) + l;
        let lt;
        if (this.reduceMotion) lt = ri;
        else if (rt) lt = ri * (1 - Math.min(1, rt.reach * 1.4)) - 0.05 * (1 - rt.reach);
        else {
          const Rt = ri + Math.sin(this.elapsed * 3.1 + m.breath) * 0.07 * ks;
          lt = Q < 0.45 ? Rt * (1 - Math.exp(-Q * 11) * Math.cos(Q * 13)) : Rt;
        }
        es.rotation.x = this.reduceMotion ? lt : es.rotation.x + (lt - es.rotation.x) * Math.min(1, l * (rt ? 30 : 16));
      }
      if (m.shieldPivot && m !== this.heroVisual) {
        const Q = kn(m.blockT ?? 0), lt = rt ? rt.offhandY : 0, Rt = rt ? rt.offhandX : 0;
        m.shieldPivot.rotation.y += ((Q ? -0.12 : -0.54 + lt) - m.shieldPivot.rotation.y) * Math.min(1, l * 14), m.shieldPivot.rotation.x += (-0.32 + Rt - m.shieldPivot.rotation.x) * Math.min(1, l * 14);
      }
      if (m.statusRing && m.statusRing.visible) {
        const Q = 1 + Math.sin(this.elapsed * 5.5) * 0.08;
        m.statusRing.scale.setScalar(Q);
      }
      if (m.sleepSprite && m.sleepSprite.visible && (m.sleepSprite.position.y = (m.root.userData.overheadY ?? 1.05) - 0.03 + Math.sin(this.elapsed * 2.6 + F.curX) * 0.08), m.alertSprite && (m.alertTimer ?? 0) > 0) {
        m.alertTimer = Math.max(0, (m.alertTimer ?? 0) - r);
        const Q = Math.min(1, (1.6 - (m.alertTimer ?? 0)) * 6), lt = Math.sin(Q * Math.PI * 0.75) * 0.15;
        m.alertSprite.position.y = (m.root.userData.overheadY ?? 1.05) + 0.27 + lt, m.alertSprite.material.opacity = Math.min(1, (m.alertTimer ?? 0) * 1.5), (m.alertTimer ?? 0) <= 0 && (m.alertSprite.visible = !1);
      }
      const Xt = m.windupKind ?? "none";
      if (Xt !== "none") {
        const Q = this.reduceMotion ? 0 : Math.sin(this.elapsed * (Xt === "critical" ? 9 : 4.5)), lt = m.joints !== void 0 && In(m.kind), Rt = lt || m.aspect && Xt === "critical" ? 0 : Xt === "melee" ? -0.2 + Q * 0.04 : Xt === "ranged" ? 0.1 + Q * 0.03 : -0.24 + Q * 0.06;
        if (m.basePitch = (m.basePitch ?? 0) + (Rt - (m.basePitch ?? 0)) * Math.min(1, l * 8), m.body.rotation.x = m.basePitch + _t, !lt && (Xt === "aoe" || Xt === "critical") && (m.body.position.y += Math.abs(Q) * 0.05), m.windupOrb && (m.windupOrb.visible = !m.aspect && (Xt === "ranged" || Xt === "aoe" || Xt === "critical"), m.windupOrb.visible)) {
          const Dt = 0.94 + Math.abs(Q) * 0.22;
          m.windupOrb.scale.setScalar(Dt), this.reduceMotion || (m.windupOrb.rotation.z += l * 1.4);
          const co = m.windupOrb.material;
          co.color.setHex(Xt === "critical" ? 15680580 : Xt === "aoe" ? 3800852 : 15235577), co.opacity = 0.42 + Math.abs(Q) * 0.3;
        }
      } else
        m.basePitch = (m.basePitch ?? 0) * Math.max(0, 1 - l * 10), m.body.rotation.x = m.basePitch + _t, m.windupOrb && (m.windupOrb.visible = !1);
      if (m.allyRing && m.allyRing.visible && m.allyRing.scale.setScalar(1 + Math.sin(this.elapsed * 5) * 0.08), m.upgradeGlow && m.upgradeGlow.scale.setScalar(1 + Math.sin(this.elapsed * 4) * 0.07), m.hitFlash > 0) {
        m.hitFlash = Math.max(0, m.hitFlash - l * 6);
        const Q = 1 + Math.sin(m.hitFlash * Math.PI) * (m.aspect ? 0.07 : 0.18);
        m.body.scale.set(m.baseScale * Q, m.baseScale * (2 - Q * 0.95), m.baseScale * Q);
      } else {
        const Q = rt ? 0 : io * 0.014 * Ee.breathAmp * ks, lt = rt ? 0 : Ee.crouch * (this.reduceMotion ? 0.5 : 1);
        m.body.scale.set(m.baseScale * (1 - Q * 0.4 + lt * 0.3), m.baseScale * (1 + Q - lt), m.baseScale * (1 - Q * 0.4 + lt * 0.3));
      }
      const Is = (re?.squash ?? 0) + (ne?.squash ?? 0);
      if (Is && (m.body.scale.y *= 1 - Is, m.body.scale.x *= 1 + Is * 0.5, m.body.scale.z *= 1 + Is * 0.5), m.aspect) {
        const Q = this.engine.getFloor().enemies.find((Dt) => Dt.id === z), lt = Q?.windup;
        m.body.position.x = 0, m.body.position.z = 0;
        const Rt = (Dt) => {
          Gn(m.body, Dt, m.body.rotation.y), m.poseRoll = Dt.roll, m.attackTwist = (m.attackTwist ?? 0) + Dt.yaw;
        };
        if (m.rising !== void 0 && !m.release && !lt)
          m.rising += l / Cn, m.rising >= 1 ? m.rising = void 0 : this.reduceMotion || Rt(Tn(m.rising));
        else if (m.release)
          m.release.u += l / _n, m.release.u >= 1 ? m.release = void 0 : Rt(zn(m.release.pose, m.release.result, this.reduceMotion ? m.release.u * 0.5 + 0.5 : m.release.u));
        else if (lt?.pose) {
          const Dt = Math.max(1, lt.total ?? 1);
          Rt(Dn(lt.pose, (Dt - (lt.turns ?? 1) + 1) / Dt, this.elapsed, this.reduceMotion));
        }
        Q && An(m.aspect, this.bossMood.get(z) ?? [], Q.bossPhase ?? 1, this.elapsed, this.reduceMotion);
      }
      if (m.gesture) {
        const Q = m.gesture;
        if (Q.t += l, Q.t >= _i[Q.kind] || rt) this.endGesture(m);
        else {
          const lt = $d(Q.kind, this.reduceMotion ? 0.5 : Q.t / _i[Q.kind]);
          m.body.rotation.x += lt.bend, m.body.scale.y *= 1 - lt.sink, Q.prop && Xd(Q.prop, lt);
        }
      }
      if (m.rise !== void 0) {
        m.rise += l;
        const Q = this.reduceMotion ? 1 : Hd(m.rise);
        Q >= 1 ? m.rise = void 0 : m.body.scale.y *= Math.max(0.06, Q);
      }
      if (m.hpBarBg && m.hpBarBg.quaternion.copy(this.viewCam.quaternion), m.stageWard?.visible && (this.reduceMotion || (m.stageWard.rotation.y = this.elapsed * 0.5), m.stageWard.material.opacity = this.reduceMotion ? 0.55 : 0.5 + Math.sin(this.elapsed * 3) * 0.15), m.stageShards && !this.reduceMotion && (m.stageShards.rotation.y = -this.elapsed * 0.9), m.telegraphRing && m.telegraphRing.visible) {
        const Q = 1 + Math.sin(this.elapsed * 10) * 0.06;
        m.telegraphRing.scale.setScalar(Q);
      }
      if (m.eliteRing && m.eliteRing.visible) {
        const Q = 1 + Math.sin(this.elapsed * 4.5) * 0.08;
        m.eliteRing.scale.setScalar(Q);
      }
    };
    d(this.engine.state.hero.id, this.heroVisual), this.engine.state.hero.sneaking && this.heroDeathProgress === 0 && (this.heroVisual.body.scale.y = this.heroVisual.baseScale * 0.84);
    const p = (this.engine.state.hero.shield > 0 || this.engine.state.hero.statuses.some((z) => z.kind === "barkskin")) && this.heroDeathProgress === 0 ? 1 : 0;
    if (this.shieldFade += (p - this.shieldFade) * Math.min(1, r * 5), this.shieldFlare = Math.max(0, this.shieldFlare - r * 3), this.heroVisual.shieldBarrier) {
      this.heroVisual.shieldBarrier.visible = this.shieldFade > 0.02;
      const z = this.heroVisual.shieldBarrier.material;
      z.uniforms?.uTime && (z.uniforms.uTime.value = this.elapsed), z.uniforms?.uFade && (z.uniforms.uFade.value = this.shieldFade), z.uniforms?.uFlare && (z.uniforms.uFlare.value = this.shieldFlare);
    }
    if (this.heroVisual.shieldPivot && this.heroDeathProgress === 0) {
      const z = (this.heroVisual.blockT ?? 0) > 0 || this.heroVisual.hitFlash > 0.4, m = this.heroVisual.lunge.t > 0 && !this.reduceMotion ? Mo(this.heroVisual.lunge.style ?? "lunge", 1 - this.heroVisual.lunge.t, this.heroVisual.missed) : null, F = z ? -0.18 : -0.54 + (m?.offhandY ?? 0), _ = -0.32 + (m?.offhandX ?? 0), P = z ? 0.27 : 0.2;
      this.heroVisual.shieldPivot.rotation.y += (F - this.heroVisual.shieldPivot.rotation.y) * Math.min(1, l * 12), this.heroVisual.shieldPivot.rotation.x += (_ - this.heroVisual.shieldPivot.rotation.x) * Math.min(1, l * 12), this.heroVisual.shieldPivot.position.z += (P - this.heroVisual.shieldPivot.position.z) * Math.min(1, l * 12);
    }
    if (this.engine.state.hero.hp <= 0 || this.engine.state.status === "dead") {
      this.heroDeathProgress = Math.min(1, this.heroDeathProgress + r * 0.85);
      const z = 1 - Math.pow(1 - this.heroDeathProgress, 3);
      if (this.heroVisual.body.rotation.z = z * (Math.PI / 2.05), this.heroVisual.body.position.y = -z * 0.14, !this.reduceMotion) {
        const m = this.container.clientWidth / Math.max(1, this.container.clientHeight), F = this.frustumSize * (1 + z * 0.32);
        this.camera.left = -F * m / 2, this.camera.right = F * m / 2, this.camera.top = F / 2, this.camera.bottom = -F / 2, this.camera.updateProjectionMatrix(), this.camYaw += r * 0.14 * (1 - z * 0.5);
      }
    } else this.heroDeathProgress > 0 && (this.heroDeathProgress = 0, this.heroVisual.body.rotation.z = 0, this.handleResize());
    for (const [z, m] of this.allyVisuals.entries())
      if (d(z, m), m.root.userData.downed) {
        const F = sn(this.elapsed, m.breath ?? 0, this.reduceMotion);
        m.body.rotation.z = F.roll, m.body.scale.set(m.baseScale * (1 - F.breath * 0.4), m.baseScale * (1 + F.breath), m.baseScale * (1 - F.breath * 0.4));
      }
    const M = performance.now();
    for (const [z, m] of this.enemyVisuals.entries()) {
      const F = m.root.userData.goneAt;
      if (F !== void 0 && M - F > 1500) {
        this.dropEnemyVisual(z, m);
        continue;
      }
      d(z, m);
    }
    for (let z = this.dyingActors.length - 1; z >= 0; z--) {
      const m = this.dyingActors[z];
      m.age += l;
      const F = Math.min(1, m.age / m.duration), _ = on(m.style ?? "topple", F, m.fallDir);
      m.joints && an(m.joints, l);
      const P = m.yaw ?? 0;
      m.root.rotation.set(-_.pitch, P, _.roll), m.body.rotation.set(0, (m.bodyYaw ?? 0) - P + _.spin, 0), m.body.position.y = _.sink, m.body.scale.set(m.baseScale * _.scaleXZ, m.baseScale * Math.max(0.02, _.scaleY), m.baseScale * _.scaleXZ), m.startX !== void 0 && m.startZ !== void 0 && m.root.position.set(m.startX + Math.sin(P) * _.slide, 0, m.startZ + Math.cos(P) * _.slide), m.root.visible = mt(this.engine.getFloor(), Math.round(m.root.position.x), Math.round(m.root.position.z)), m.root.visible && m.dust && !m.settled && F > nn(m.style ?? "topple") && (m.settled = !0, this.dustPuff(m.root.position.x + Math.sin(P) * 0.3, m.root.position.z + Math.cos(P) * 0.3, 5)), F >= 1 && (this.actorsGroup.remove(m.root), kt(m.root), this.dyingActors.splice(z, 1));
    }
    if (this.bleedDripAccum += l, this.bleedDripAccum >= 0.42) {
      this.bleedDripAccum = 0;
      const z = this.engine.state.hero;
      if (z.hp > 0 && z.statuses.some((F) => F.kind === "bleeding")) {
        const F = this.heroVisual.root.position;
        this.spawnBurst(F.x, 0.38, F.z, 14427686, 2);
      }
      const m = this.engine.getFloor();
      for (const F of m.enemies)
        if (F.hp > 0 && F.statuses.some((_) => _.kind === "bleeding")) {
          const _ = this.enemyVisuals.get(F.id);
          _ && _.root.visible && this.spawnBurst(_.root.position.x, 0.35, _.root.position.z, 14427686, 2);
        }
    }
    const S = this.heroVisual.root.position;
    this.heroLight.position.set(
      S.x + Math.sin(this.camYaw) * ht.HERO_LIGHT_OFFSET,
      1.68,
      S.z + Math.cos(this.camYaw) * ht.HERO_LIGHT_OFFSET
    );
    const k = this.engine.state.hero, y = Ol(this.torchState, {
      heroId: k.id,
      stance: fr(k),
      guttering: pr(k),
      fuel: ur(k),
      dimAt: gr,
      dt: r,
      time: this.elapsed,
      reducedMotion: this.reduceMotion || this.steadyFlame
    });
    this.torchGlow = y.glow;
    const f = y.flicker, v = y.dark;
    if (this.levelGlow = Math.max(0, this.levelGlow - r / 1.6), this.heroLight.intensity = Math.max(0, 7.6 + f) * this.torchGlow * y.sputter + this.levelGlow * this.levelGlow * 6, this.heroLight.distance = (ht.HERO_LIGHT_RANGE + 1) * (0.45 + 0.55 * this.torchGlow), this.heroLight.color.copy(ht.TORCH_WARM).lerp(ht.TORCH_EMBER, Math.max(0, Math.min(1, (0.35 - this.torchGlow) / 0.3))), this.levelGlow > 0 && this.heroLight.color.lerp(ht.LEVEL_GOLD, this.levelGlow * 0.7), this.bounceLight.position.set(S.x, 0.22, S.z), this.bounceLight.color.copy(ht.BOUNCE_WARM).lerp(ht.BOUNCE_COOL, v), this.bounceLight.intensity = Math.max((1.15 + f * 0.12) * (0.35 + 0.65 * this.torchGlow) * y.sputter, 0.62 * v), this.hemiLight.color.copy(this.hemiBase.sky).lerp(ht.DARK_SKY, v * 0.65), this.hemiLight.groundColor.copy(this.hemiBase.ground).lerp(ht.DARK_GROUND, v * 0.5), this.hemiLight.intensity = this.hemiBase.intensity, this.applyMood(r), this.vision && zh(this.vision, r, y.visionFade), !this.reduceMotion && this.heroVisual.root.visible) {
      const z = S.x + Math.sin(this.camYaw) * 0.32 + Math.cos(this.camYaw) * 0.18, m = S.z + Math.cos(this.camYaw) * 0.32 - Math.sin(this.camYaw) * 0.18;
      for (let F = 0; F < y.embers; F++)
        this.pool.emit(
          z + (Math.random() - 0.5) * 0.12,
          1.28,
          m + (Math.random() - 0.5) * 0.12,
          (Math.random() - 0.5) * 0.5,
          0.25 + Math.random() * 0.5,
          (Math.random() - 0.5) * 0.5,
          Math.random() < 0.5 ? 16747050 : 16760928,
          0.045 + Math.random() * 0.03,
          0.55 + Math.random() * 0.5,
          1.4,
          { shape: "spark" }
        );
      for (let F = 0; F < y.smoke; F++)
        this.pool.emit(
          z + (Math.random() - 0.5) * 0.08,
          1.32,
          m + (Math.random() - 0.5) * 0.08,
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
    if (this.placeShadowLight(S.x, S.z), this.rimLight.target.position.set(S.x, 0.4, S.z), this.rimLight.position.set(
      S.x - Math.sin(this.camYaw + 0.42) * 16,
      9.5,
      S.z - Math.cos(this.camYaw + 0.42) * 16
    ), this.atmosphereEnabled && this.mistInst && this.mistPatches.length > 0) {
      const z = this.engine.getFloor();
      let m = !1;
      for (let F = 0; F < this.mistPatches.length; F++) {
        const _ = this.mistPatches[F];
        if (!z.tiles[_.idx]?.visible) {
          this.mistHadVisible && this.mistInst.setMatrixAt(F, this.hiddenMatrix);
          continue;
        }
        m = !0;
        const A = this.reduceMotion ? 0 : Math.sin(this.elapsed * _.speed + _.phase) * 0.32, L = this.reduceMotion ? 0 : Math.cos(this.elapsed * _.speed * 0.8 + _.phase * 1.3) * 0.28, B = this.reduceMotion ? 1 : 0.92 + Math.sin(this.elapsed * 0.75 + _.phase) * 0.1, T = _.scale * B;
        this.tmpObj.position.set(_.x + A, _.baseY, _.z + L), this.tmpObj.rotation.set(0, _.phase + (this.reduceMotion ? 0 : this.elapsed * 0.04), 0), this.tmpObj.scale.set(T, 1, T), this.tmpObj.updateMatrix(), this.mistInst.setMatrixAt(F, this.tmpObj.matrix);
      }
      (m || this.mistHadVisible) && (this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = m), this.tmpObj.rotation.set(0, 0, 0);
    }
    for (let z = 0; z < this.veinMats.length; z++)
      this.veinMats[z].emissiveIntensity = 0.55 + Math.sin(this.elapsed * 1.6 + z) * 0.35;
    if (this.seamPulse && (this.seamPulse.value = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 1.6) * 0.22), this.waterUniforms.uWaterTime.value = this.reduceMotion ? 0 : this.elapsed, this.waterUniforms.uWaterSwell.value = this.reduceMotion ? 0 : 1, this.waterRings.step(l), this.textures.lava.offset.set(this.elapsed * 0.05, -this.elapsed * 0.04), this.lavaUniforms.uLavaTime.value = this.reduceMotion ? 0 : this.elapsed, this.fissurePulse.value = this.reduceMotion ? 1 : 0.9 + Math.sin(this.elapsed * 0.9) * 0.1, this.wallInst && this.wallScales.length === this.wallCoords.length) {
      const z = this.engine.getFloor();
      let m = "";
      if (this.allyVisuals.size > 0)
        for (const _ of this.allyVisuals.values())
          m += `|${_.root.position.x * 20 | 0},${_.root.position.z * 20 | 0}`;
      const F = `${this.builtDepth}|${this.engine.state.turn}|${S.x * 20 | 0},${S.z * 20 | 0}|${this.camYaw * 100 | 0}${m}`;
      if (F !== this.wallCutawayKey && (this.wallCutawayKey = F, this.wallCutawaySettled = !1), !this.wallCutawaySettled) {
        const _ = z.inscription, P = _?.seen && this.propMap.get("inscription")?.obj, A = -Math.sin(this.camYaw), L = -Math.cos(this.camYaw);
        let B = !1;
        const T = Math.min(1, l * 10);
        for (let N = 0; N < this.wallCoords.length; N++) {
          const { x: K, y: J, idx: pt } = this.wallCoords[N];
          if (!this.wallShown[pt]) continue;
          const vt = K - S.x, Mt = J - S.z;
          let ot = vt * A + Mt * L < -0.2 && vt * vt + Mt * Mt < 27.04;
          if (!ot && this.allyVisuals.size > 0)
            for (const yt of this.allyVisuals.values()) {
              const St = K - yt.root.position.x, _t = J - yt.root.position.z;
              if (St * A + _t * L < -0.2 && St * St + _t * _t < 12.96) {
                ot = !0;
                break;
              }
            }
          const ct = ot ? 0.22 : 1, Pt = this.wallScales[N];
          if (Math.abs(ct - Pt) > 5e-3) {
            const yt = Pt + (ct - Pt) * T;
            this.wallScales[N] = yt, this.placeWall(N, yt), B = !0;
          }
          P && _.x === K && _.y === J && (P.scale.y = this.wallScales[N]);
        }
        B ? (this.flushWalls(), this.shadowDirty = !0) : this.wallCutawaySettled = !0;
      }
    }
    for (const z of this.ambientMotes) {
      const m = this.torchPool.length ? this.torchPool[z.torchIdx % this.torchPool.length] : null, F = m && m.torch >= 0 && m.level > 0.3 ? this.torchLights[m.torch] : void 0;
      if (this.atmosphereEnabled && !this.reduceMotion && this.particleQuality !== "low" && !!(F && F.flame.visible) && F) {
        const P = (this.elapsed * z.speed + z.phase) % 1;
        this.emberCol.setHex(16773572).lerp(this.emberTint.setHex(this.emberHex), Math.min(1, P * 1.8)), P > 0.6 && this.emberCol.multiplyScalar(1 - (P - 0.6) * 1.2);
        const A = 0.04 + P * 0.08, L = Math.min(1, P * 8);
        this.pool.setStatic(
          z.slot,
          F.x - 0.04 + z.offX + Math.sin(this.elapsed * 3.5 + z.phase) * A,
          1.02 + P * 0.6 + P * P * 0.15,
          F.y + z.offZ + Math.cos(this.elapsed * 3 + z.phase) * A,
          this.emberCol.getHex(),
          0.05 * L * Math.max(0.1, 1 - P),
          0.85 * (1 - P * P)
        );
      } else
        this.pool.setStatic(z.slot, 0, 0, 0, 0, 0, 0);
    }
    for (let z = this.slashes.length - 1; z >= 0; z--) {
      const m = this.slashes[z];
      if (m.age += l, m.age >= m.duration || !mt(this.engine.getFloor(), Math.round(m.mesh.position.x), Math.round(m.mesh.position.z)))
        this.fxGroup.remove(m.mesh), kt(m.mesh), this.slashes.splice(z, 1);
      else {
        const F = m.age / m.duration;
        m.mesh.scale.setScalar(0.9 + F * 0.35), m.sweepZ && m.sweepBaseZ !== void 0 && (m.mesh.rotation.z = m.sweepBaseZ + m.sweepZ * (F - 0.5));
        const _ = (m.alpha ?? 1) * Math.pow(1 - F, 1.5);
        m.mesh.material.opacity = _;
        for (const P of m.mesh.children) P.material.opacity = _;
      }
    }
    for (const z of this.torchLights) {
      if (!z.flame.visible) continue;
      if (this.reduceMotion) {
        z.flame.scale.setScalar(1), z.flame.rotation.set(0, 0, 0);
        continue;
      }
      const m = this.elapsed, F = z.phase, _ = Vo(m, F, !1), P = _ * 0.32 + Math.sin(m * 23.7 + F * 2.1) * 0.04, A = 1 + _ * 0.16, L = 1 - _ * 0.055;
      z.flame.scale.set(L, A, L), z.flame.rotation.z = Math.sin(m * 2.3 + F) * 0.09 + Math.sin(m * 6.1 + F * 1.7) * 0.04, z.flame.rotation.x = Math.cos(m * 1.9 + F * 0.8) * 0.06;
      const [B, T, N] = z.flame.children;
      B && (B.rotation.y = m * 1.6 + F), T && (T.rotation.y = -m * 2.4 + F, T.scale.set(0.85, 1.2 + Math.sin(m * 19 + F) * 0.1, 0.85)), N && (N.position.x = Math.sin(m * 7.3 + F * 1.9) * 0.02, N.position.y = 0.15 + Math.sin(m * 11 + F) * 0.025, N.scale.y = 0.8 + Math.max(0, P) * 1.4);
    }
    if (this.updateTorchPool(l), this.updateCelebration(l), this.updateGlow(), this.doorSwingAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [z, m] of this.doorSwingAnims.entries()) {
        m.age += r;
        const F = Math.min(1, m.age / m.duration), _ = 1 - Math.pow(1 - F, 3), P = m.opening ? _ : 1 - _;
        for (const A of this.propsGroup.children)
          if (A.userData.doorKey === z) {
            const L = A.userData.doorHinge ?? A;
            L.rotation.y = A.userData.doorBaseYaw + P * ca;
          }
        F >= 1 && this.doorSwingAnims.delete(z);
      }
    }
    if (this.chestOpenAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [z, m] of this.chestOpenAnims.entries()) {
        m.age += r;
        const F = m.age * m.speed;
        if (!m.glinted && F >= rn) {
          m.glinted = !0;
          const [_, P] = z.split(",").map(Number);
          this.chestGlintBurst(_, P);
        }
        for (const _ of this.propsGroup.children) {
          if (_.userData.chestTile !== z) continue;
          const P = _.userData.chestLid;
          P && (P.rotation.x = go(F));
        }
        F >= ln && this.chestOpenAnims.delete(z);
      }
    }
    this.works.tick(this.elapsed, this.reduceMotion), this.gateFalls.size > 0 && (this.shadowDirty = !0);
    for (const [z, m] of this.gateFalls) {
      const F = this.propMap.get(`dropgate:${z}`)?.obj, _ = Math.min(1, (m + l) / 0.22);
      F && (F.position.y = 1.02 * (1 - _ * _)), _ >= 1 || !F ? this.gateFalls.delete(z) : this.gateFalls.set(z, m + l);
    }
    this.fireSmokeAllowance = Math.min(2, this.fireSmokeAllowance + l * 4), this.fireEmberAllowance = Math.min(4, this.fireEmberAllowance + l * 8), this.fireTransitions = 0, this.fireHalos.length = 0;
    const G = [];
    let O = null;
    for (const z of this.propsGroup.children)
      if (z.userData.bob !== void 0)
        z.position.y = (z.userData.bobBase ?? 0.05) + Math.sin(this.elapsed * 3.5 + z.userData.bob) * (z.userData.bobAmp ?? 0.06), z.rotation.y += l * 1.4;
      else if (z.userData.idle !== void 0) {
        const m = z.userData.phase ?? 0, F = z.children[1];
        if (F && !this.reduceMotion && (F.scale.y = 1 + Math.sin(this.elapsed * 1.7 + m) * 0.012), z.userData.idle) {
          const P = this.heroVisual.root.position;
          let L = Math.atan2(P.x - z.position.x, P.z - z.position.z) - z.rotation.y;
          L = Math.atan2(Math.sin(L), Math.cos(L)), z.rotation.y += L * Math.min(1, l * 2.2);
        }
        if (z.userData.glow) {
          const P = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 13 + m) * 0.12 + Math.sin(this.elapsed * 23.7 + m * 2) * 0.07;
          kc(z, P);
        }
      } else if (z.userData.swayGroup) {
        const m = z.userData.grassTile;
        m && (O ?? (O = this.thingsInView()), Jr(z, Zr(m.x, m.y, O, this.camYaw), l, this.reduceMotion)), tl(z, this.elapsed, this.reduceMotion) || Kr(z, this.elapsed, this.reduceMotion);
      } else if (z.userData.fireLayers) {
        const m = z.userData.fireLife, F = m ? bl(m, Math.min(0.5, this.lastFrameSec)) : null, _ = z.userData.fireLayers, P = z.userData.fireGlow, A = z.userData.fireMats, L = F ? F.flame : 1;
        if (F && F.stage !== "burning" && F.stage !== "diminishing" && this.fireTransitions++, F?.stage === "out") {
          G.push(z);
          continue;
        }
        if (P) {
          const ot = z.userData.firePhase, ct = this.reduceMotion ? 1 : 1 + 0.035 * Math.sin(this.elapsed * 7 + ot) + 0.025 * Math.sin(this.elapsed * 13.1 + ot * 1.7);
          P.scale.setScalar(1.1 * ct * (F ? F.glowScale : 1));
        }
        A && F && (A.glow.opacity = 0.9 * F.glowOpacity, A.bed.opacity = 0.6 * F.scorch, A.ember.color.setRGB(0.16 + 0.84 * F.ember, 0.08 + 0.4 * F.ember, 0.05 + 0.09 * F.ember));
        for (const ot of _) {
          const [ct, Pt] = ot.userData.base, yt = ot.userData.ph;
          if (ot.visible = L > 0.02, !ot.visible) continue;
          const St = this.reduceMotion ? 0 : Math.sin(this.elapsed * 11 + yt) * 0.14 + Math.sin(this.elapsed * 17.3 + yt * 1.9) * 0.08, _t = ct * (0.55 + 0.45 * L);
          ot.scale.set(_t * (1 - St * 0.35), Pt * L * (1 + St), _t * (1 - St * 0.35)), this.reduceMotion || (ot.rotation.x = Math.sin(this.elapsed * 3.1 + yt) * 0.09, ot.rotation.z = Math.cos(this.elapsed * 2.7 + yt) * 0.09);
        }
        const B = z.position, T = this.engine.getFloor(), N = Math.round(B.x), K = Math.round(B.z), J = N >= 0 && K >= 0 && N < T.width && K < T.height && T.tiles[K * T.width + N]?.visible;
        J && F && this.fireHalos.push({ x: B.x, z: B.z, k: F.glowOpacity * 0.55, s: F.glowScale });
        const pt = F ? F.sparkRate : 2.5, vt = F ? F.smokeRate : 2, Mt = 0.2 + 0.25 * Math.max(0.3, L);
        if (J && this.fireEmberAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * pt && (this.fireEmberAllowance--, this.pool.emit(B.x + (Math.random() - 0.5) * 0.3, Mt, B.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.6 + L * 0.4, (Math.random() - 0.5) * 0.3, Math.random() < 0.5 ? 16756800 : 16738848, 0.05, 0.7 + Math.random() * 0.4, -0.6)), J && this.fireSmokeAllowance >= 1 && this.particleQuality !== "low" && !this.reduceMotion && Math.random() < l * vt) {
          this.fireSmokeAllowance--;
          const ot = F ? F.stage === "embers" || F.stage === "smoke" : !1;
          this.pool.emit(
            B.x + (Math.random() - 0.5) * 0.16,
            ot ? 0.18 : 0.72 * Math.max(0.5, L),
            B.z + (Math.random() - 0.5) * 0.16,
            (Math.random() - 0.5) * 0.18,
            0.38 + Math.random() * 0.2,
            (Math.random() - 0.5) * 0.18,
            ot ? 5788236 : 6906202,
            0.09,
            0.9 + Math.random() * 0.4,
            -0.06,
            { opacity: ot ? 0.22 : 0.28, turbulence: 0.12, sizeCurve: "expand" }
          );
        }
      } else if (z.userData.flicker !== void 0)
        z.scale.y = 0.85 + Math.sin(this.elapsed * 16 + z.userData.flicker) * 0.25;
      else if (z.userData.poisonSwirl !== void 0) {
        z.rotation.y += l * 0.55;
        for (const m of z.children) {
          const F = m.userData.puffPhase ?? 0, _ = m.userData.puffBaseY ?? 0.45, P = m.userData.puffBaseScale ?? 0.65;
          m.position.y = _ + Math.sin(this.elapsed * 1.9 + F) * 0.09;
          const A = P * (0.9 + Math.sin(this.elapsed * 1.4 + F) * 0.14);
          m.scale.set(A, A, 1);
        }
      } else if (z.userData.secretDraft) {
        const m = z.userData.secretDraft, F = (this.elapsed * 0.65 + m.phase) % 1;
        z.position.set(
          m.bx + m.dx * F * 0.42 + Math.sin(this.elapsed * 3 + m.phase) * 0.04,
          0.32 + F * 0.25,
          m.bz + m.dz * F * 0.42 + Math.cos(this.elapsed * 3 + m.phase) * 0.04
        );
        const _ = z.material;
        _.opacity = Math.sin(F * Math.PI) * 0.36;
      }
    for (const z of G) {
      const m = z.userData.fireKey, F = this.propMap.get(m);
      if (F?.obj !== z) continue;
      this.propsGroup.remove(z), kt(z), this.propMap.delete(m);
      const _ = m.slice(5), [P, A] = _.split(",").map(Number);
      if (this.engine.getFloor().tiles[A * this.engine.getFloor().width + P]?.type === E.Water) continue;
      this.scorchTiles.add(_);
      const L = this.sharedRes(), B = new h.Mesh(L.fireBedGeo, L.scorchMat);
      B.position.set(P, 9e-3, A), B.rotation.y = (P * 1.7 + A * 2.3) % Math.PI, B.scale.setScalar(0.85), this.propsGroup.add(B), this.propMap.set(`scorch:${_}`, { obj: B, sig: "s", idx: F.idx });
    }
    for (let z = this.projectiles.length - 1; z >= 0; z--) {
      const m = this.projectiles[z], F = () => {
        m.glow && (this.fxGroup.remove(m.glow), kt(m.glow), m.glow = void 0);
      };
      if (!Ye(this.engine.getFloor(), m.from.x, m.from.z, m.to.x, m.to.z)) {
        this.fxGroup.remove(m.mesh), this.projectilePool.release(m.mesh), F(), this.projectiles.splice(z, 1);
        continue;
      }
      if (m.t += l / m.duration, !(m.t < 0))
        if (m.mesh.visible = !0, m.t >= 1)
          this.fxGroup.remove(m.mesh), this.projectilePool.release(m.mesh), F(), this.projectiles.splice(z, 1), this.waterImpact(m.to.x, m.to.z, m.style === "arrow" || m.style === "bolt" ? 0.45 : 0.8, m.to.x - m.from.x, m.to.z - m.from.z);
        else {
          Vr(m.mesh, m.from, m.to, m.t, m.style), Ur(m.mesh, m.style, this.elapsed, this.reduceMotion || !this.combatFlashes), m.light && m.light.position.set(m.mesh.position.x, m.mesh.position.y + 0.15, m.mesh.position.z), m.glow && (m.glow.position.set(m.mesh.position.x, 0.035, m.mesh.position.z), m.glow.material.opacity = 0.5 * Math.min(1, m.t * 4));
          const _ = Hr(m.style, m.color);
          if (m.trailAccum += l, m.trailAccum >= _.every) {
            m.trailAccum = 0;
            const P = m.mesh.position;
            this.pool.emit(P.x, P.y, P.z, (Math.random() - 0.5) * _.spread, _.rise, (Math.random() - 0.5) * _.spread, _.color, _.size, _.life, _.gravity, { shape: _.shape });
          }
        }
    }
    this.animateBrews(l);
    for (let z = this.transientFx.length - 1; z >= 0; z--) {
      const m = this.transientFx[z];
      m.age += r;
      const F = m.mesh.userData.effectPath, _ = m.kind === "ring" ? 0.34 * (1 + Math.min(1, m.age / m.life) * 3.8) : m.kind === "patch" ? 0.9 : 0, P = F ? Ye(this.engine.getFloor(), ...F) : us(this.engine.getFloor(), m.mesh.position.x, m.mesh.position.z, _);
      if (m.kind === "echo" && (m.mesh.visible = P), m.age >= m.life || !P && m.kind !== "echo")
        this.fxGroup.remove(m.mesh), kt(m.mesh), this.transientFx.splice(z, 1);
      else {
        const A = m.age / m.life;
        if (m.kind === "echo") {
          const L = m.mesh, B = Math.max(0, A);
          L.material.opacity = m.age < 0 ? 0 : (m.peak ?? 0.5) * Math.min(1, B / 0.18) * Math.min(1, (1 - B) / 0.3);
          const T = m.path, N = B * (T.length - 1), K = Math.min(T.length - 2, Math.floor(N));
          K >= 0 && L.position.set(T[K].x + (T[K + 1].x - T[K].x) * (N - K), 0, T[K].y + (T[K + 1].y - T[K].y) * (N - K)), L.rotation.y = this.camYaw, m.pose === "kneel" ? L.scale.y = 0.72 - 0.1 * Math.sin(Math.min(1, B * 1.6) * Math.PI) : !this.reduceMotion && m.pose === "work" ? L.rotation.z = 0.28 * Math.sin(m.age * 5.2) : !this.reduceMotion && m.pose === "walk" && T.length > 1 && (L.position.y = Math.abs(Math.sin(m.age * 6.5)) * 0.035);
        } else if (m.kind === "figment") {
          const L = m.mesh;
          L.material.opacity = (m.peak ?? 0.5) * Math.min(1, A / 0.3) * Math.min(1, (1 - A) / 0.45), L.rotation.y = this.camYaw, !this.reduceMotion && m.spin && (L.position.x += Math.cos(this.camYaw) * m.spin * r, L.position.z -= Math.sin(this.camYaw) * m.spin * r);
        } else if (m.kind === "ring")
          m.mesh.scale.setScalar(1 + A * 3.8), m.mesh.material.opacity = 0.85 * (1 - A);
        else if (m.kind === "pillar")
          m.mesh.scale.set(1 + A * 0.5, 1, 1 + A * 0.5), m.mesh.material.opacity = 0.5 * (1 - A);
        else if (m.kind === "rune" || m.kind === "glow") {
          const [L, B] = m.grow ?? [1, 1], T = 1 - Math.pow(1 - A, 3);
          m.mesh.scale.setScalar(L + (B - L) * T), m.spin && !this.reduceMotion && (m.mesh.rotation.z += m.spin * Math.PI * 2 * r);
          const N = Math.min(1, A / 0.2) * Math.min(1, (1 - A) / 0.5);
          m.mesh.material.opacity = (m.peak ?? 0.8) * N;
        } else if (m.kind === "embers") {
          const L = Math.ceil((m.left ?? 0) * (1 - A)), B = m.mesh.position;
          for (; (m.left ?? 0) > L; ) {
            m.left = (m.left ?? 0) - 1;
            const T = Math.random() * Math.PI * 2, N = 0.15 + Math.random() * 0.55;
            this.pool.emit(B.x + Math.cos(T) * N, 0.1 + Math.random() * 0.3, B.z + Math.sin(T) * N, Math.cos(T) * 0.12, 0.9 + Math.random() * 0.9, Math.sin(T) * 0.12, Math.random() < 0.3 ? 16774084 : m.color ?? 16103746, 0.06 + Math.random() * 0.05, 0.9 + Math.random() * 0.6, -0.3, { shape: "soft", turbulence: 0.25 });
          }
        } else if (m.kind === "cone" || m.kind === "patch")
          m.mesh.material.opacity = (this.combatFlashes ? 0.58 : 0.2) * (1 - A);
        else if (m.kind === "beam") {
          const L = m.mesh.material;
          L.opacity = (this.combatFlashes ? 1 : 0.2) * (1 - A);
        }
      }
    }
    this.ensureRegionParticles();
    const w = this.engine.getFloor();
    for (const z of this.regionParticles) {
      this.builtRegion === "metropolis" ? (z.y += r * z.speed * 0.85, z.y > 2.2 && (z.y = 0.2)) : this.builtRegion === "halls" ? (z.y -= r * z.speed * 0.55, z.y < 0.15 && (z.y = 2.2)) : z.y = Math.max(0.2, Math.min(1.9, z.y + Math.sin(this.elapsed * 1.4 + z.phase) * r * 0.18));
      const m = S.x + z.offX + Math.sin(this.elapsed * 0.7 + z.phase) * 0.28, F = S.z + z.offZ + Math.cos(this.elapsed * 0.65 + z.phase) * 0.28, _ = Math.round(m), P = Math.round(F), A = _ >= 0 && P >= 0 && _ < w.width && P < w.height ? w.tiles[P * w.width + _] : null, L = !!(A && A.visible && A.type !== E.Wall && A.type !== E.DoorSecret && A.type !== E.Chasm), B = this.regionMote;
      this.pool.setStatic(z.slot, m, Math.max(0.15, z.y), F, B.color, B.size, L ? B.alpha : 0);
    }
    if (this.updateAmbientLife(r, w, S), this.regionSweepTimer > 0) {
      this.regionSweepTimer = Math.max(0, this.regionSweepTimer - r);
      const z = this.regionSweepTimer / 1.4;
      this.camYaw = this.regionSweepYawBase + Math.sin(z * Math.PI) * 0.16;
    }
    this.pool.update(l, this.glowMat.uniforms.uScale.value, w);
    for (let z = this.floorSplats.length - 1; z >= 0; z--) {
      const m = this.floorSplats[z];
      if (m.age += r, m.age >= m.life || !mt(w, Math.round(m.mesh.position.x), Math.round(m.mesh.position.z)))
        this.fxGroup.remove(m.mesh), m.mesh.geometry.dispose(), m.mesh.material.dispose(), this.floorSplats.splice(z, 1);
      else {
        const F = m.mesh.material;
        F.opacity = 0.55 * (1 - m.age / m.life);
      }
    }
    if (this.followHero) {
      const z = this.engine.state, m = this.engine.getFloor(), F = `${z.turn}|${z.hero.x},${z.hero.y}|${m.depth}|${this.camera.zoom.toFixed(2)}`;
      if (F !== this.composeKey) {
        this.composeKey = F;
        const _ = this.frustumSize * this.camModeZoom / Math.max(0.1, this.camera.zoom), P = Ch({
          hero: z.hero,
          floor: m,
          foes: m.enemies,
          points: [m.exit, ...m.chests.filter((A) => !A.opened)],
          maxLean: _ * 0.16,
          solid: this.composeSolidSet,
          doorTypes: this.composeDoorSet,
          rangedTarget: m.enemies.find((A) => A.hp > 0 && !A.isAlly && m.tiles[A.y * m.width + A.x]?.visible && Math.max(Math.abs(A.x - z.hero.x), Math.abs(A.y - z.hero.y)) > 1.6) ?? null
        });
        this.composeGoal.set(P.x, 0, P.z);
      }
    } else
      this.composeGoal.set(0, 0, 0);
    if (this.landmarkBeat) {
      const z = this.landmarkBeat, m = this.engine.state, _ = this.engine.getFloor().enemies.some((P) => P.hp > 0 && !P.isAlly && P.aiState === "hunting" && Math.max(Math.abs(P.x - m.hero.x), Math.abs(P.y - m.hero.y)) <= 7);
      if (this.elapsed > z.until || _ || !this.followHero)
        this.landmarkBeat = null, this.composeKey = "";
      else {
        const P = this.frustumSize * this.camModeZoom / Math.max(0.1, this.camera.zoom), A = z.x - m.hero.x, L = z.z - m.hero.y, B = Math.hypot(A, L), T = P * 0.24, N = B > T ? T / B : 0.7;
        this.composeGoal.set(A * N, 0, L * N);
      }
    }
    this.composeNow.lerp(this.composeGoal, 1 - Math.exp(-2.6 * Math.min(0.5, r))), this.composeNow.distanceToSquared(this.composeGoal) < 1e-5 && this.composeNow.copy(this.composeGoal);
    const C = this.followHero ? this.desiredTargetTmp.set(S.x + this.composeNow.x, 0, S.z + this.composeNow.z) : this.desiredTargetTmp.set(S.x + this.panOffset.x, 0, S.z + this.panOffset.z), I = this.followHero ? 14 : 8, D = l < r ? Math.min(1, l * 8) : 1 - Math.exp(-I * Math.min(0.5, this.lastFrameSec));
    this.camTarget.lerp(C, D);
    let R = 0, j = 0;
    if (!this.reduceMotion) {
      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - r * 2.1);
        const z = this.trauma * this.trauma * 0.42;
        R += (Math.sin(this.elapsed * 58) + (Math.random() - 0.5)) * z, j += (Math.cos(this.elapsed * 63) + (Math.random() - 0.5)) * z;
      }
      this.shakeTime > 0 && (this.shakeTime = Math.max(0, this.shakeTime - r), R += (Math.random() - 0.5) * this.shakeIntensity, j += (Math.random() - 0.5) * this.shakeIntensity);
    }
    this.camPitch += (this.camPitchTarget - this.camPitch) * Math.min(1, r * 6), Math.abs(this.camModeZoomTarget - this.camModeZoom) > 2e-3 && (this.camModeZoom += (this.camModeZoomTarget - this.camModeZoom) * Math.min(1, r * 6), this.handleResize());
    const W = Math.hypot(24, 21), $ = Math.cos(this.camPitch) * W, Y = Math.sin(this.camPitch) * W;
    if (this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * $ + R,
      Y,
      this.camTarget.z + Math.cos(this.camYaw) * $ + j
    ), this.camera.lookAt(this.camTarget.x + R, 0, this.camTarget.z + j), this.viewCam === this.persp) {
      const m = (this.camera.top - this.camera.bottom) / this.camera.zoom / 2 / Math.tan(h.MathUtils.degToRad(this.persp.fov / 2));
      this.perspTargetTmp.set(this.camTarget.x + R, 0, this.camTarget.z + j), this.perspDirTmp.copy(this.camera.position).sub(this.perspTargetTmp).normalize(), this.persp.position.copy(this.perspTargetTmp).addScaledVector(this.perspDirTmp, m), this.persp.lookAt(this.perspTargetTmp);
      const F = Math.max(1, this.container.clientWidth), _ = Math.max(1, this.container.clientHeight);
      this.persp.aspect !== F / _ && (this.persp.aspect = F / _);
      const P = this.camera.view;
      P && P.enabled ? this.persp.setViewOffset(F, _, P.offsetX, P.offsetY, F, _) : this.persp.clearViewOffset(), this.persp.updateProjectionMatrix();
    }
    if (this.renderPass && (this.renderPass.camera = this.viewCam), this.scene.fog instanceof h.Fog) {
      const z = this.viewCam === this.persp ? this.persp.position.distanceTo(this.camTarget) : W, m = this.viewCam === this.persp, F = Math.max(0, this.frustumSize - 24) * 0.6;
      this.scene.fog.near = z + (m ? 5.5 : 7.5) + F, this.scene.fog.far = z + (m ? 22 : 30) + F;
    }
    this.updateModelLod(t), this.syncPointLightOcclusion(), (this.singlePassDirty || this.lastSceneCounts[0] !== this.fxGroup.children.length || this.lastSceneCounts[1] !== this.propsGroup.children.length || this.lastSceneCounts[2] !== this.actorsGroup.children.length || this.lastSceneCounts[3] !== this.worldGroup.children.length) && (au(this.scene), this.singlePassDirty = !1, this.lastSceneCounts[0] = this.fxGroup.children.length, this.lastSceneCounts[1] = this.propsGroup.children.length, this.lastSceneCounts[2] = this.actorsGroup.children.length, this.lastSceneCounts[3] = this.worldGroup.children.length), this.renderer.info.reset(), this.gpuTimer?.begin(t);
    const X = wa(this.worldGroup, this.viewCam);
    this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.viewCam);
    } finally {
      ya(X), this.gpuTimer?.end();
    }
    if (this.pacer.recordDrawnFrame(t, performance.now() - a), this.litSpanTick++ % 30 === 1) {
      const z = this.engine.getFloor();
      let m = 1 / 0, F = -1 / 0;
      const _ = this.litSpanTmp;
      for (let P = 0; P < z.tiles.length; P++) {
        const A = z.tiles[P];
        !A.visible || je(A.type) || (_.set(P % z.width, 0, Math.floor(P / z.width)).project(this.viewCam), _.x < m && (m = _.x), _.x > F && (F = _.x));
      }
      F > m && (this.container.dataset.litSpan = (Math.min(1, F) - Math.max(-1, m)) / 2 + "");
    }
    if (this.callbacks.onFloatersUpdate && this.floaters.length > 0) {
      const z = this.container.clientWidth, m = this.container.clientHeight, F = [];
      for (let _ = this.floaters.length - 1; _ >= 0; _--) {
        const P = this.floaters[_];
        if (P.age += l, P.age >= P.duration || !mt(this.engine.getFloor(), Math.round(P.worldX), Math.round(P.worldZ))) {
          this.floaters.splice(_, 1);
          continue;
        }
        const A = P.age / P.duration, L = 1 - (1 - A) * (1 - A), B = new h.Vector3(P.worldX, P.worldY + L * 0.75, P.worldZ);
        B.project(this.viewCam);
        const T = this.reduceMotion || P.age >= 0.14 ? 1 : 1 + (1 - P.age / 0.14) * 0.55;
        F.push({
          id: P.id,
          text: P.text,
          color: P.color,
          x: (B.x * 0.5 + 0.5) * z + P.drift * Math.min(1, P.age / 0.2),
          y: (-B.y * 0.5 + 0.5) * m + P.lift,
          opacity: A < 0.66 ? 1 : Math.max(0, (1 - A) / 0.34),
          scale: P.scale * T,
          kind: P.kind
        });
      }
      this.callbacks.onFloatersUpdate(F);
    } else this.callbacks.onFloatersUpdate && this.floaters.length === 0 && this.callbacks.onFloatersUpdate([]);
  }
  dispose() {
    cancelAnimationFrame(this.rafId), Oi.delete(this.programKeeper), this.programKeeper.dispose(), this.works.clear(), window.clearTimeout(this.contextLostTimer), this.crashed = !0, this.renderer.domElement.removeEventListener("webglcontextlost", this.onContextLost), this.renderer.domElement.removeEventListener("webglcontextrestored", this.onContextRestored), this.resetProps();
    for (const t of [this.worldGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup])
      this.clearGroup(t);
    this.pathMarkers = [], this.unsub?.(), this.resizeObserver.disconnect(), this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.mistTex?.dispose(), this.tileLight?.texture.dispose(), this.lavaMask?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.vision?.texture.dispose(), this.shoreTex?.dispose(), this.waterField?.texture.dispose(), this.dirLight.shadow.map?.dispose(), this.previewStepGeo.dispose(), this.previewStepMat.dispose(), this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.glowGeo.dispose(), this.pool.dispose(), this.projectilePool.clear(), this.lightPool.dispose(), this.glowMat.dispose(), this.resizeTorchPool(0), this.gpuTimer?.dispose(), this.gpuTimer = null, this.lightOcclusion.dispose(), this.recoveryBanner.dispose(), this.renderer.renderLists?.dispose(), this.renderer.dispose(), this.renderer.domElement.parentElement === this.container && this.container.removeChild(this.renderer.domElement);
  }
};
x(ht, "DARK_SKY", new h.Color(5073576)), x(ht, "DARK_GROUND", new h.Color(1778227)), x(ht, "TORCH_WARM", new h.Color(16749616)), x(ht, "TORCH_EMBER", new h.Color(16733208)), x(ht, "LEVEL_GOLD", new h.Color(16765562)), x(ht, "BOUNCE_WARM", new h.Color(14189386)), x(ht, "BOUNCE_COOL", new h.Color(8361932)), x(ht, "HERO_LIGHT_RANGE", 9.5), x(ht, "HERO_LIGHT_OFFSET", 0.72), x(ht, "GLOW_CAP", 600), // Camera modes (#2584 item 6): pitch = elevation angle of the view; the close view also frames tighter
x(ht, "CAM_MODES", {
  classic: { pitch: Math.atan2(21, 24), zoom: 1 },
  topdown: { pitch: 1.4, zoom: 1.08 },
  close: { pitch: 0.5, zoom: 0.68 }
}), x(ht, "SHADOW_DIR", new h.Vector3(12, 22, 10).normalize()), x(ht, "SHADOW_RIGHT", new h.Vector3().crossVectors(new h.Vector3(0, 1, 0), ht.SHADOW_DIR).normalize()), x(ht, "SHADOW_UP", new h.Vector3().crossVectors(ht.SHADOW_DIR, ht.SHADOW_RIGHT).normalize()), /** How the room's light answers the end of a run (endings.ts moods); eased in, and lifted for the next run. */
x(ht, "MOODS", {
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
x(ht, "SHADOW_CASTING_PROPS", /* @__PURE__ */ new Set([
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
let Na = ht;
const Cu = 0.14;
function Tu(i, t, e) {
  const s = i.tiles[e * i.width + t];
  if (!s || !s.explored) return 0;
  switch (s.type) {
    case E.DoorClosed:
    case E.DoorLocked:
    case E.DoorOpen:
    case E.SealedDoor:
    case E.VaultGate:
      return 1.6;
    case E.AlchemyPot:
      return 1;
    case E.Bookshelf:
      return 1.4;
    case E.Pillar:
    case E.Mirror:
      return 1.2;
    case E.Brazier:
      return 0.8;
    case E.Crate:
      return 0.7;
  }
  const o = i.questNpc;
  if (o && !o.rewardClaimed && o.x === t && o.y === e) return 1.5;
  if (o && !o.prisonerFreed && o.prisonerX === t && o.prisonerY === e) return 1.4;
  const a = i.explorer;
  return a && a.state === "waiting" && a.x === t && a.y === e ? 0.9 : i.chests.some((n) => !n.opened && n.x === t && n.y === e) ? 0.8 : i.barrels?.some((n) => n.intact && n.x === t && n.y === e) ? 0.9 : 0;
}
function _u(i, t, e, s = [], o = []) {
  const a = new h.Ray(t, e), n = new h.Box3(), r = new h.Vector3();
  let l = null;
  const c = (O, w, C = !1) => {
    if (!a.intersectBox(n, r)) return;
    const I = r.distanceToSquared(t);
    (!l || I < l.d) && (l = { x: O, y: w, d: I, wall: C ? { px: r.x, pz: r.z } : void 0 });
  }, d = (O, w, C, I = 0.45, D = !1) => {
    C <= 0 || (n.min.set(O - I, 0.05, w - I), n.max.set(O + I, C, w + I), c(O, w, D));
  };
  for (let O = 0; O < i.height; O++)
    for (let w = 0; w < i.width; w++) d(w, O, Tu(i, w, O));
  for (const O of s) O.hp > 0 && d(O.x, O.y, 1.1 * (O.scale ?? 1));
  const u = i.inscription;
  let p = 1.12;
  for (const O of o)
    i.tiles[O.y * i.width + O.x]?.explored && d(O.x, O.y, O.h - 0.05, 0.5, !0), u?.x === O.x && u.y === O.y && (p = O.h);
  if (u?.seen) {
    const O = u.fx - u.x, w = u.fy - u.y;
    if (e.x * O + e.z * w < 0) {
      const C = u.x + O * 0.56, I = u.y + w * 0.56, D = O ? 0.09 : 0.45, R = w ? 0.09 : 0.45;
      n.min.set(C - D, 0.1 * p, I - R), n.max.set(C + D, 0.94 * p, I + R), c(u.x, u.y);
    }
  }
  const g = l;
  if (!g) return null;
  if (!g.wall) return { x: g.x, y: g.y };
  const M = g.wall.px - g.x, S = g.wall.pz - g.y;
  let k = 0, y = 0;
  Math.abs(M) > 0.49 || Math.abs(S) > 0.49 ? Math.abs(M) >= Math.abs(S) ? k = Math.sign(M) : y = Math.sign(S) : Math.abs(e.x) >= Math.abs(e.z) ? k = -Math.sign(e.x) : y = -Math.sign(e.z);
  const f = g.x + k, v = g.y + y, G = i.tiles[v * i.width + f];
  return f >= 0 && v >= 0 && f < i.width && v < i.height && G?.explored && Ya(G.type) ? { x: f, y: v } : null;
}
function zu(i, t, e, s, o, a) {
  const n = o - e, r = a - s, l = n * n + r * r, c = l > 0 ? Math.max(0, Math.min(1, ((i - e) * n + (t - s) * r) / l)) : 0;
  return Math.hypot(i - (e + c * n), t - (s + c * r));
}
function Du(i, t, e) {
  if (e.kind === "line") return [];
  const s = e.kind === "adjacent" ? 1 : Math.max(1, e.range ?? 1), o = [];
  for (let a = t.y - s; a <= t.y + s; a++)
    for (let n = t.x - s; n <= t.x + s; n++) {
      if (n < 0 || a < 0 || n >= i.width || a >= i.height) continue;
      const r = i.tiles[a * i.width + n];
      !r?.visible || je(r.type) || Hs(i, t, s, n, a) === null && o.push({ x: n, y: a });
    }
  return o;
}
export {
  Na as DungeonRenderer,
  Du as aimReachTiles,
  Vi as disposeMaterial,
  Wa as ownedTexture,
  _u as pickTallTile,
  ku as sanitizeCameraSnapshot
};
