var g0 = Object.defineProperty;
var w0 = (i, t, s) => t in i ? g0(i, t, { enumerable: !0, configurable: !0, writable: !0, value: s }) : i[t] = s;
var x = (i, t, s) => w0(i, typeof t != "symbol" ? t + "" : t, s);
import { M as ve, a as y0, c as Ha, m as M0, s as ut, b as Ut, B as V, S as Z, f as oe, d as ja, p as b, e as Ht, g as q, h as dt, l as jt, i as at, r as vs, j as $i, k as Xa, n as Ya, o as Tt, q as Ka, t as ss, u as me, v as le, w as uo, x as x0, y as b0, z as po, A as S0, C as v0, D as Cs, E as fo, F as P0, G as k0, H as I0, I as C0, J as T0, K as _0, L as z0, N as D0, O as G0, P as A0, Q as R0, R as F0, T as L0, U as B0, V as E0, W as O0, X as W0, Y as V0, Z as N0, _ as $0, $ as U0, a0 as mo, a1 as H0, a2 as j0, a3 as X0, a4 as Y0, a5 as K0, a6 as go, a7 as q0, a8 as wo, a9 as Q0, aa as Z0, ab as J0, ac as tn, ad as en, ae as sn, af as on, ag as an, ah as nn, ai as yo, aj as Mo, ak as rn, al as ln, am as hn, an as cn, ao as dn, ap as un, aq as xo, ar as pn, as as fn, at as mn, au as gn, av as wn, aw as yn, ax as Ts, ay as bo, az as Mn, aA as xn, aB as bn, aC as Sn, aD as vn, aE as Pn, aF as kn, aG as In, aH as Cn, aI as Tn, aJ as ri, aK as _n, aL as zn, aM as Dn, aN as Gn, aO as An, aP as Rn, aQ as Fn, aR as Ln, aS as Bn } from "./shattered-chunk-models-CDcDPUw_.js";
import { dQ as E, e4 as je, e5 as Ui, av as Us, e6 as En, e7 as On, e8 as Wn, e9 as Oe, ea as Vn, eb as Nn, dL as $n, ec as qa, b4 as Un, ed as is, ee as Hn, ef as So, eg as vo, eh as jn, ei as Hs, ej as Xn, ek as Yn, el as Kn, em as qn, en as Qn, eo as Zn, ep as Jn, eq as tr, bw as er, bv as sr, er as ir, es as or, et as ar, eu as Qa, ev as nr, dC as rr, ah as lr, ap as hr, ew as cr, ex as dr, ey as ur, ez as pr, eA as fr, eB as mr, eC as gr, eD as wr, dK as yr, eE as Mr, dM as xr, eF as br, eG as Po, eH as We, eI as Sr } from "./shattered-chunk-gameNightEntry-fR7d3Cf9.js";
import * as h from "./shattered-three.js";
import { Mesh as vr, OrthographicCamera as Pr, BufferGeometry as kr, Float32BufferAttribute as ko, ShaderMaterial as Xe, UniformsUtils as ei, Vector2 as fe, WebGLRenderTarget as js, HalfFloatType as Xs, NoBlending as Ir, Clock as Cr, Color as si, Vector3 as os, AdditiveBlending as Tr, MeshBasicMaterial as _r, RawShaderMaterial as zr, ColorManagement as Dr, SRGBTransfer as Gr, LinearToneMapping as Ar, ReinhardToneMapping as Rr, CineonToneMapping as Fr, ACESFilmicToneMapping as Lr, AgXToneMapping as Br, NeutralToneMapping as Er, CustomToneMapping as Or } from "./shattered-three.js";
import { s as Io, r as Co } from "./shattered-chunk-graphicsQuality-D0qfmKq3.js";
import { w as Wr } from "./shattered-chunk-combatFoley-DEnuS5d9.js";
import { s as Vr } from "./shattered-chunk-benchmark-B6dxeczD.js";
const Nr = 0.11, $r = 0.55, Ur = 40;
class Hr {
  constructor() {
    x(this, "slots", /* @__PURE__ */ new WeakMap());
    x(this, "count", 0);
    x(this, "lastAt", -1 / 0);
    x(this, "lastAttacker", "");
  }
  /** The same event always gets the same slot: the sound and the picture both ask. */
  slotFor(t, s, e, o) {
    const a = this.slots.get(t);
    if (a) return a;
    s - this.lastAt > Ur && (this.count = 0, this.lastAttacker = "");
    const r = { delay: o ? 0 : Math.min(this.count * Nr, $r) / Math.max(0.1, e), again: this.count > 0 && this.lastAttacker === t.attackerId };
    return this.slots.set(t, r), this.count++, this.lastAt = s, this.lastAttacker = t.attackerId, r;
  }
}
function Ys(i) {
  if (!i.hit || i.reducedMotion || !Number.isFinite(i.speed) || i.speed > 2.5) return 0;
  const t = i.maxHp ?? 0, s = t > 0 ? Math.min(1, Math.max(0, i.damage) / t) : 0;
  return i.crit ? Number((0.04 + s * 0.02).toFixed(4)) : i.isBoss && i.isKill ? 0.06 : i.defenderIsHero && i.damage >= Math.max(8, t * 0.18) ? 0.045 : i.surprise ? 0.04 : 0;
}
function To(i, t) {
  const s = Number.isFinite(t.speed) && t.speed > 0 ? t.speed : 1, e = ve[t.move], o = e.duration / s, a = t.reducedMotion || s > 2.5, n = y0(i, t.defenderIsHero, t.shielded);
  return {
    duration: o,
    swingDelay: a ? 0 : e.impactAt * o * 0.7,
    impactDelay: a ? 0 : t.ranged ? Gi(t.projectileDuration, s, t.reducedMotion) : e.impactAt * o,
    outcome: n,
    hitStopSec: Ys({
      hit: n === "hit" || n === "crit",
      crit: n === "crit",
      damage: i.damage,
      maxHp: t.maxHp,
      defenderIsHero: t.defenderIsHero,
      surprise: i.surprise,
      speed: s,
      reducedMotion: t.reducedMotion
    })
  };
}
function Gi(i, t, s) {
  const e = Number.isFinite(t) && t > 0 ? t : 1;
  return s || e > 2.5 ? 0 : Math.max(0, i) / e;
}
function _s(i, t) {
  const s = Number.isFinite(i) ? Math.max(0.5, i) : 1, e = t === "lightning" ? 0.78 : t === "arrow" || t === "bolt" ? 0.88 : 1, o = (0.16 + s * 0.032) * e;
  return Math.max(0.18, Math.min(0.46, o));
}
let li = null, hi = null, ci = null, di = null, ui = null, pi = null, fi = null;
const as = /* @__PURE__ */ new Map(), ns = /* @__PURE__ */ new Map(), rs = /* @__PURE__ */ new Map(), ls = /* @__PURE__ */ new Map();
function ie(i) {
  return i.userData.shared = !0, i;
}
function jr(i, t) {
  const s = t === "arrow" || t === "bolt" || t === "lightning";
  s && !li && (li = ie(new h.CylinderGeometry(0.035, 0.055, 0.42, 6).rotateX(Math.PI / 2))), !s && !hi && (hi = ie(new h.SphereGeometry(0.11, 8, 8)));
  let e = as.get(i);
  if (!e) {
    if (as.size >= 64) {
      for (const o of as.values()) o.dispose();
      as.clear();
    }
    e = ie(new h.MeshBasicMaterial({ color: i })), as.set(i, e);
  }
  return new h.Mesh(s ? li : hi, e);
}
function Xr(i, t, s, e, o) {
  const a = Math.max(0, Math.min(1, e));
  i.position.lerpVectors(t, s, a);
  const n = o === "lightning" || o === "disintegration" ? 0.04 : o === "fire" || o === "blast" ? 0.22 : o === "arrow" || o === "bolt" ? 0.35 : 0.32;
  i.position.y += Math.sin(a * Math.PI) * n;
}
function Yr(i, t) {
  let s = ns.get(i);
  if (!s) {
    if (ns.size >= 48) {
      for (const o of ns.values()) o.dispose();
      ns.clear();
    }
    const e = {
      color: i,
      transparent: !0,
      opacity: 0.88,
      blending: h.AdditiveBlending,
      depthWrite: !1
    };
    t && (e.map = t), s = ie(new h.SpriteMaterial(e)), ns.set(i, s);
  }
  return s;
}
function ge(i) {
  let t = rs.get(i);
  if (!t) {
    if (rs.size >= 48) {
      for (const s of rs.values()) s.dispose();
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
      for (const s of ls.values()) s.dispose();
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
function Kr(i, t, s, e) {
  if (!s || s === "arrow" || s === "bolt") return;
  const o = s === "shadow" || s === "corruption" ? 12616956 : t, a = new h.Sprite(Yr(o, e));
  a.name = "halo";
  const n = s === "fire" ? 1.05 : s === "lightning" ? 0.9 : s === "shadow" || s === "corruption" ? 1.05 : s === "holy" ? 1 : 0.9;
  if (a.scale.setScalar(n), a.userData.base = n, i.add(a), s === "frost") {
    ci || (ci = ie(new h.OctahedronGeometry(0.11, 0).scale(0.72, 0.72, 2))), i.geometry = ci, i.material = ge(zs(t, 0.55));
    const r = new h.Mesh(zo(), hs(12248829));
    r.name = "shell", i.add(r);
  } else if (s === "fire") {
    i.material = ge(16774084), i.scale.setScalar(0.88);
    const r = new h.Mesh(_o(), hs(16347926));
    r.name = "shell", i.add(r);
  } else if (s === "shadow" || s === "corruption") {
    i.material = ge(1181212), i.scale.setScalar(1.05);
    const r = new h.Mesh(mi(), ge(14239471));
    r.name = "edgeRing", i.add(r);
  } else if (s === "poison") {
    i.material = ge(14285213), i.scale.setScalar(0.85);
    const r = new h.Mesh(_o(), hs(6660877));
    r.name = "shell", i.add(r);
  } else if (s === "holy") {
    i.geometry = zo(), i.material = ge(16777215);
    const r = new h.Mesh(mi(), hs(16638023));
    r.name = "edgeRing", i.add(r);
  } else if (s === "blast" || s === "disintegration") {
    i.material = ge(zs(t, 0.6)), i.scale.setScalar(0.92);
    const r = new h.Mesh(mi(), hs(t));
    r.name = "edgeRing", i.add(r);
  } else if (i.material = ge(zs(t, 0.5)), i.scale.setScalar(s === "lightning" ? 1 : 0.8), s !== "lightning") {
    di || (di = ie(new h.SphereGeometry(0.038, 6, 6)));
    for (let r = 0; r < 3; r++) {
      const l = new h.Mesh(di, ge(zs(t, 0.65)));
      l.name = "mote", l.userData.phase = r / 3 * Math.PI * 2, i.add(l);
    }
  }
}
function qr(i, t, s, e) {
  if (!t || t === "arrow" || t === "bolt") return;
  const o = i.getObjectByName("halo"), a = o?.userData.base ?? 0.5;
  if (e) return;
  const n = i.getObjectByName("shell"), r = i.getObjectByName("edgeRing");
  if (t === "fire") {
    if (o && o.scale.setScalar(a * (0.88 + Math.sin(s * 41) * 0.09 + Math.sin(s * 23) * 0.06)), n) {
      n.rotation.y = s * 8, n.rotation.x = s * 5;
      const l = 1 + Math.sin(s * 31) * 0.14;
      n.scale.setScalar(l);
    }
  } else if (t === "frost")
    i.rotation.z = s * 12, n && (n.rotation.z = -s * 16);
  else if (t === "lightning")
    o && o.scale.setScalar(a * (0.72 + Math.random() * 0.58)), i.position.x += (Math.random() - 0.5) * 0.07, i.position.y += (Math.random() - 0.5) * 0.07;
  else if (t === "poison") {
    const l = 1 + Math.sin(s * 19) * 0.15;
    n && (n.scale.set(l, 2 - l, l), n.rotation.y = s * 4), o && o.scale.setScalar(a * (0.9 + Math.sin(s * 13) * 0.12));
  } else if (t === "shadow" || t === "corruption")
    o && o.scale.setScalar(a * (0.92 + Math.sin(s * 9) * 0.1)), r && (r.rotation.x = s * 7, r.rotation.y = s * 11);
  else if (t === "holy" || t === "blast" || t === "disintegration") {
    if (r) {
      r.rotation.z = s * 10;
      const l = 0.95 + Math.sin(s * 18) * 0.15;
      r.scale.setScalar(l);
    }
    o && o.scale.setScalar(a * (0.95 + Math.sin(s * 16) * 0.1));
  } else {
    let l = 0;
    for (const c of i.children) {
      if (c.name !== "mote") continue;
      const d = s * 14 + c.userData.phase;
      c.position.set(Math.cos(d) * 0.17, Math.sin(d) * 0.17, Math.sin(d * 0.5 + l) * 0.05), l++;
    }
    o && o.scale.setScalar(a * (0.92 + Math.sin(s * 15) * 0.08));
  }
}
function Qr(i, t) {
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
function Go(i, t = !1, s = !1) {
  return i && Do[i] !== void 0 ? Do[i] : t ? 15909997 : s ? 11041132 : 13814717;
}
function Ao(i, t = 0.72, s = 0.075, e = 0.55) {
  const a = new Float32Array(42), n = new Float32Array(42), r = [], l = new h.Color(i);
  for (let u = 0; u <= 6; u++) {
    const p = u / 6, w = -p * t, M = s * 0.5 * (1 - p * 0.85), S = Math.pow(1 - p, 1.4), P = u * 2;
    if (a[P * 3] = -M, a[P * 3 + 1] = 0, a[P * 3 + 2] = w, a[(P + 1) * 3] = M, a[(P + 1) * 3 + 1] = 0, a[(P + 1) * 3 + 2] = w, n[P * 3] = l.r * S, n[P * 3 + 1] = l.g * S, n[P * 3 + 2] = l.b * S, n[(P + 1) * 3] = l.r * S, n[(P + 1) * 3 + 1] = l.g * S, n[(P + 1) * 3 + 2] = l.b * S, u < 6) {
      const y = P, f = P + 1, v = P + 2, A = P + 3;
      r.push(y, v, f, f, v, A);
    }
  }
  const c = new h.BufferGeometry();
  c.setAttribute("position", new h.BufferAttribute(a, 3)), c.setAttribute("color", new h.BufferAttribute(n, 3)), c.setIndex(r);
  const d = new h.MeshBasicMaterial({
    vertexColors: !0,
    transparent: !0,
    opacity: e,
    depthWrite: !1,
    side: h.DoubleSide,
    forceSinglePass: !0,
    blending: h.AdditiveBlending
  });
  return new h.Mesh(c, d);
}
class Zr {
  constructor(t, s = 3) {
    x(this, "lights", []);
    x(this, "active", 0);
    this.parent = t, this.maxLights = s, this.setMaxLights(s);
  }
  setMaxLights(t) {
    for (this.maxLights = Math.max(0, t); this.lights.length > this.maxLights; ) {
      const s = this.lights.pop();
      this.parent.remove(s.light), s.light.dispose();
    }
    for (; this.lights.length < this.maxLights; ) {
      const s = new h.PointLight(16777215, 0, 3, 2);
      s.position.set(0, -20, 0), this.parent.add(s), this.lights.push({ light: s, age: 1, life: 1, peak: 0 });
    }
  }
  spawn(t, s, e, o, a, n, r) {
    if (this.maxLights <= 0 || r <= 0) return null;
    this.lights.length < this.maxLights && this.setMaxLights(this.maxLights);
    let l = this.lights.find((c) => c.age >= c.life);
    return l || (l = this.lights.reduce((c, d) => c.age / c.life > d.age / d.life ? c : d)), l.light.color.setHex(o), l.light.distance = n, l.light.position.set(t, s, e), l.light.intensity = a, l.age = 0, l.life = r, l.peak = a, this.active = Math.min(this.maxLights, this.active + 1), l.light;
  }
  step(t) {
    for (const s of this.lights) {
      if (s.age >= s.life) {
        s.light.intensity = 0;
        continue;
      }
      s.age += t;
      const e = Math.min(1, s.age / s.life);
      s.light.intensity = s.peak * Math.pow(1 - e, 1.6);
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
class Jr {
  constructor() {
    x(this, "free", /* @__PURE__ */ new Map());
  }
  key(t, s) {
    return `${s ?? "default"}:${t}`;
  }
  acquire(t, s, e) {
    const o = this.key(t, s), n = this.free.get(o)?.pop();
    if (n)
      return n.visible = !0, n.scale.setScalar(
        s === "fire" ? 0.88 : s === "shadow" || s === "corruption" ? 1.05 : s === "poison" ? 0.85 : s === "blast" || s === "disintegration" ? 0.92 : s === "arcane" || s === "magic" ? 0.8 : 1
      ), n.rotation.set(0, 0, 0), n;
    const r = jr(t, s);
    return Kr(r, t, s, e), r.userData.poolKey = o, r;
  }
  release(t) {
    t.visible = !1;
    const s = t.userData.poolKey;
    if (!s) return;
    let e = this.free.get(s);
    e || (e = [], this.free.set(s, e)), e.length < 12 && e.push(t);
  }
  clear() {
    this.free.clear();
  }
}
const Za = 0.26, Ro = 0.26, tl = 0.13, Ja = 0.09, el = 0.14;
function sl(i, t) {
  const s = Math.max(1, Math.min(2.5, t)), e = Math.max(Math.abs(i.toX - i.fromX), Math.abs(i.toY - i.fromY)), o = (Ja + e * tl) / s;
  return { fromX: i.fromX, fromY: i.fromY, toX: i.toX, toY: i.toY, smashed: i.smashed, blasts: i.smashed ? [{ x: i.toX, y: i.toY }] : [], age: 0, rolling: o, duration: o + (i.smashed ? 0 : el / s) };
}
function il(i) {
  const t = new h.Group(), s = new h.Group(), e = new h.Group(), o = Ha(i), a = o.children[0];
  return o.remove(a), t.add(a), o.position.y = -Za, e.add(o), s.add(e), t.add(s), t.userData.lean = s, t.userData.spin = e, t;
}
function Fo(i, t) {
  const s = t.toX - t.fromX, e = t.toY - t.fromY, o = Math.hypot(s, e) || 1, a = Math.min(1, t.age / t.rolling), n = t.smashed ? a : 1 - (1 - a) ** 1.7, r = Math.min(1, t.age / Ja) * (t.age <= t.rolling ? 1 : 1 - Math.min(1, (t.age - t.rolling) / Math.max(1e-3, t.duration - t.rolling)));
  i.position.set(t.fromX + s * n, 0, t.fromY + e * n);
  const l = i.userData.lean, c = i.userData.spin, d = new h.Vector3(-e / o, 0, s / o), u = new h.Vector3(0, 1, 0);
  l.quaternion.slerpQuaternions(new h.Quaternion(), new h.Quaternion().setFromUnitVectors(u, d), r);
  const p = r * Math.PI / 2;
  l.position.y = Za * Math.cos(p) + Ro * Math.sin(p), c.rotation.y = -(o * n) / Ro;
}
class ol {
  constructor() {
    x(this, "now", 0);
    // A stalled renderer or a burst of turns must not build an unbounded backlog.
    x(this, "capacity", 128);
    x(this, "entries", []);
  }
  enqueue(t, s, e) {
    if (!Number.isFinite(t) || t <= 1e-3) {
      e();
      return;
    }
    for (; this.entries.length >= this.capacity; ) this.entries.shift().fn();
    this.entries.push({ due: this.now + t, actorId: s, fn: e }), this.entries.sort((o, a) => o.due - a.due);
  }
  remaining(t) {
    let s = 0;
    for (const e of this.entries) e.actorId === t && (s = Math.max(s, e.due - this.now));
    return s;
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
    this.entries = this.entries.filter((s) => s.actorId !== t);
  }
  /** Immediately resolve all queued cues for a specific actor (e.g. before floor transition or death). */
  flushActor(t) {
    const s = [], e = [];
    for (const o of this.entries)
      o.actorId === t ? e.push(o) : s.push(o);
    this.entries = s;
    for (const o of e) o.fn();
  }
  hasPending() {
    return this.entries.length > 0;
  }
  get length() {
    return this.entries.length;
  }
}
function al(i, t, s) {
  for (const e of i.children) {
    const o = e.userData.sway;
    if (typeof o != "number" || !Number.isFinite(o)) continue;
    const a = typeof e.userData.swayBase == "number" ? e.userData.swayBase : 0;
    e.rotation.z = a + (s ? 0 : Math.sin(t * 2.4 + o) * 0.12);
  }
}
function nl(i, t, s) {
  const e = new h.Group(), o = (i * 73856093 ^ t * 19349663) >>> 0, a = new h.Mesh(s.moss, s.grasses[2]);
  a.scale.set(1.45, 0.38, 1.35), a.position.set(i + (o % 7 - 3) * 0.02, 0.03, t + ((o >> 3) % 7 - 3) * 0.02), e.add(a);
  const n = [];
  for (let l = 0; l < 7; l++) {
    const c = o + l * 2654435761 >>> 0, d = l / 7 * Math.PI * 2 + c % 100 / 100 * 0.55, u = 0.06 + (c >> 4) % 10 * 0.026, p = 0.65 + (c >> 8) % 10 * 0.085, w = new h.Object3D();
    w.scale.set(0.85 + (c >> 12) % 4 * 0.15, p, 1), w.position.set(i + Math.cos(d) * u, 0.2 * p, t + Math.sin(d) * u), w.rotation.set(Math.sin(d) * 0.32, d, -Math.cos(d) * 0.32), n.push({ pose: w, phase: l * 1.15 + i * 0.7 + t * 0.9, material: (l + (c & 3)) % s.grasses.length });
  }
  const r = [];
  for (let l = 0; l < s.grasses.length; l++) {
    const c = n.filter((u) => u.material === l);
    if (!c.length) continue;
    const d = new h.InstancedMesh(s.blade, s.grasses[l], c.length);
    d.instanceMatrix.setUsage(h.DynamicDrawUsage), c.forEach(({ pose: u, phase: p }, w) => {
      u.updateMatrix(), d.setMatrixAt(w, u.matrix), r.push({ mesh: d, index: w, pose: u, phase: p, baseZ: u.rotation.z, height: u.scale.y });
    }), d.instanceMatrix.needsUpdate = !0, d.computeBoundingSphere(), d.boundingSphere && (d.boundingSphere.radius += 0.1), e.add(d);
  }
  if (o % 3 === 0) {
    const l = i + ((o >> 5) % 5 - 2) * 0.07, c = t + ((o >> 9) % 5 - 2) * 0.07, d = new h.Mesh(s.mushroomStem, s.mushroomStemMaterial), u = new h.Mesh(s.mushroomCap, s.mushroomCapMaterial);
    d.position.set(l, 0.045, c), u.position.set(l, 0.085, c), e.add(d, u);
  }
  return e.userData.swayGroup = !0, e.userData.grassTile = { x: i, y: t }, e.userData.instancedGrassBlades = r, e;
}
const rl = 0.62;
function ll(i, t, s, e) {
  const o = Math.sin(e), a = Math.cos(e);
  return s.some((n) => {
    const r = i - n.x, l = t - n.y, c = r * o + l * a, d = r * a - l * o;
    return c > -0.6 && c < 1.5 && Math.abs(d) < 0.8;
  });
}
function hl(i, t, s, e) {
  const o = i.userData.parted ?? 0, a = t ? 1 : 0;
  i.userData.parted = e || Math.abs(a - o) < 0.01 ? a : o + (a - o) * Math.min(1, s * 7);
}
function cl(i, t, s) {
  const e = i.userData.instancedGrassBlades;
  if (!e) return !1;
  const o = 1 - rl * (i.userData.parted ?? 0);
  for (const a of e)
    a.pose.scale.y = a.height * o, a.pose.position.y = 0.2 * a.height * o, a.pose.rotation.z = a.baseZ + (s ? 0 : Math.sin(t * 2.4 + a.phase) * 0.12), a.pose.updateMatrix(), a.mesh.setMatrixAt(a.index, a.pose.matrix), a.mesh.instanceMatrix.needsUpdate = !0;
  return !0;
}
function ze(i) {
  return (t) => {
    const s = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
}
function bt(i, t, s, e = Math.min(i, t, s) * 0.2, o = 1, a = 0) {
  const n = [i / 2, t / 2, s / 2], r = [], l = [], c = [], d = new h.Vector3(), u = new h.Vector3(), p = new h.Vector3(), w = new h.Vector3(), M = (y) => {
    const f = y.map(([g, I, C]) => new h.Vector3(g * (1 + (o - 1) * (0.5 - I / t)), I, C));
    w.set(0, 0, 0);
    for (const g of f) w.add(g);
    p.crossVectors(d.subVectors(f[1], f[0]), u.subVectors(f[2], f[0])).normalize(), p.dot(w) < 0 && (f.reverse(), p.negate());
    const v = Math.abs(p.x), A = Math.abs(p.y), W = Math.abs(p.z);
    for (let g = 1; g < f.length - 1; g++)
      for (const I of [f[0], f[g], f[g + 1]])
        r.push(I.x, I.y, I.z), l.push(p.x, p.y, p.z), A > v && A > W ? c.push(I.x + a * 0.37, I.z + a * 0.61) : v > W ? c.push(I.z + a * 0.37, I.y + a * 0.61) : c.push(I.x + a * 0.37, I.y + a * 0.61);
  }, S = (y, f, v, A) => {
    const W = [0, 0, 0];
    return W[y] = f * n[y], W[(y + 1) % 3] = v * (n[(y + 1) % 3] - e), W[(y + 2) % 3] = A * (n[(y + 2) % 3] - e), W;
  };
  for (let y = 0; y < 3; y++)
    for (const f of [-1, 1]) {
      M([S(y, f, -1, -1), S(y, f, 1, -1), S(y, f, 1, 1), S(y, f, -1, 1)]);
      for (const v of [-1, 1]) M([S(y, f, v, -1), S(y, f, v, 1), S((y + 1) % 3, v, 1, f), S((y + 1) % 3, v, -1, f)]);
    }
  for (const y of [-1, 1]) for (const f of [-1, 1]) for (const v of [-1, 1]) M([S(0, y, f, v), S(1, f, v, y), S(2, v, y, f)]);
  const P = new h.BufferGeometry();
  return P.setAttribute("position", new h.Float32BufferAttribute(r, 3)), P.setAttribute("normal", new h.Float32BufferAttribute(l, 3)), P.setAttribute("uv", new h.Float32BufferAttribute(c, 2)), P;
}
class Te {
  constructor() {
    x(this, "parts", []);
  }
  add(t, s, e = [0, 0, 0]) {
    const o = t.index ? t.toNonIndexed() : t;
    return o !== t && t.dispose(), o.applyMatrix4(new h.Matrix4().makeRotationFromEuler(new h.Euler(...e)).setPosition(...s)), this.parts.push(o), this;
  }
  /** Tint everything added since the last call (for materials with vertex colours). */
  tint(t, s) {
    const e = new h.Color(s);
    for (const o of this.parts.slice(t)) {
      const a = o.attributes.position.count, n = new Float32Array(a * 3);
      for (let r = 0; r < a; r++) e.toArray(n, r * 3);
      o.setAttribute("color", new h.BufferAttribute(n, 3));
    }
    return this;
  }
  /** Add parts in one colour (for materials with vertex colours). */
  paint(t, s) {
    const e = this.parts.length;
    return s(this), this.tint(e, t);
  }
  get count() {
    return this.parts.length;
  }
  done() {
    const t = M0(this.parts, !1);
    t.userData.shared = !0, t.userData.parts = this.parts.length;
    for (const s of this.parts) s.dispose();
    return t;
  }
}
const Lo = /* @__PURE__ */ new Map();
function qt(i, t) {
  let s = Lo.get(i);
  if (!s) {
    const e = new Te();
    t(e), Lo.set(i, s = e.done());
  }
  return s;
}
const t0 = (i, t, s, e) => {
  const o = Ut(i, t, 16777215, { roughness: s, metalness: e });
  return o.vertexColors = !0, o;
}, ys = () => t0("floor_iron", "metal", 0.72, 0.4), dl = () => t0("floor_stone", "stone", 0.94, 0.02), ul = () => ut("floor_plain", () => new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.92 })), gi = ul, pl = () => ut("floor_fungus", () => new h.MeshStandardMaterial({ vertexColors: !0, emissive: 1740672, emissiveIntensity: 0.4, roughness: 0.65 })), It = (i, t, s) => new h.BoxGeometry(i, t, s), Bo = () => qt("grate", (i) => {
  i.paint(460810, (t) => t.add(It(0.46, 0.012, 0.46), [0, 1e-3, 0])), i.paint(5914672, (t) => {
    for (const s of [-1, 1])
      t.add(bt(0.56, 0.034, 0.066, 8e-3), [0, 0.01, s * 0.247]), t.add(bt(0.066, 0.034, 0.43, 8e-3), [s * 0.247, 0.01, 0]);
  }), i.paint(4930096, (t) => {
    for (let s = -2; s <= 2; s++) t.add(It(0.03, 0.02, 0.45), [s * 0.083, 0.011, 0], [0, s === 1 ? 0.13 : 0, 0]);
    t.add(It(0.45, 0.014, 0.03), [0, 0.014, 0.05]);
  }), i.paint(8018498, (t) => {
    for (const s of [-1, 1]) for (const e of [-1, 1]) t.add(new h.CylinderGeometry(0.016, 0.02, 0.014, 6), [s * 0.247, 0.032, e * 0.247]);
  });
}), fl = () => qt("pipe", (i) => {
  const t = [Math.PI / 2, 0, 0];
  i.paint(7029810, (s) => s.add(new h.CylinderGeometry(0.08, 0.08, 0.24, 10, 1, !0), [0, 0, 0.02], t)), i.paint(8213824, (s) => {
    s.add(new h.CylinderGeometry(0.125, 0.125, 0.035, 10), [0, 0, -0.035], t), s.add(new h.TorusGeometry(0.082, 0.017, 5, 10), [0, 0, 0.14]);
  }), i.paint(4863275, (s) => {
    for (let e = 0; e < 4; e++) s.add(It(0.026, 0.026, 0.03), [Math.cos(e * 1.571 + 0.785) * 0.104, Math.sin(e * 1.571 + 0.785) * 0.104, -0.01]);
  }), i.paint(460810, (s) => s.add(new h.CircleGeometry(0.078, 10), [0, 0, 0.125])), i.paint(5582879, (s) => s.add(It(0.05, 0.16, 0.012), [0.012, -0.17, -0.05]));
}), ml = () => qt("moss", (i) => {
  const t = ze(4);
  for (let s = 0; s < 5; s++) {
    const e = s * 1.35, o = s ? 0.09 : 0;
    i.paint(s % 2 ? 5012037 : 3892036, (a) => a.add(new h.IcosahedronGeometry(s ? 0.05 + t(s) * 0.025 : 0.1, 0).scale(1, 0.55, 1), [Math.cos(e) * o, 0, Math.sin(e) * o], [0, t(s + 7) * 3, 0]));
  }
}), Eo = (i) => qt(`mushroom${i}`, (t) => {
  [[0, 0, 1], [0.085, 0.035, 0.72], [-0.05, 0.07, 0.55]].forEach(([e, o, a], n) => {
    const r = (n - 1) * 0.14;
    t.paint(i ? 10471869 : 13616040, (l) => l.add(new h.CylinderGeometry(0.014 * a, 0.022 * a, 0.09 * a, 5), [e, 0.045 * a, o], [0, 0, r])), t.paint(i ? 6220500 : 10111794, (l) => l.add(new h.SphereGeometry(0.062 * a, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.8, 1), [e - r * 0.06, 0.082 * a, o], [0, n, r])), t.paint(i ? 3116932 : 12167564, (l) => l.add(new h.CircleGeometry(0.06 * a, 8), [e - r * 0.06, 0.083 * a, o], [Math.PI / 2, 0, 0]));
  });
}), gl = () => qt("bones", (i) => {
  i.paint(14275524, (t) => {
    for (const [s, e, o, a] of [[-0.08, 0.06, 0.6, 0.024], [0.09, -0.04, -0.7, 0.03], [0.03, 0.12, 1.4, 0.046]]) {
      t.add(new h.CylinderGeometry(0.017, 0.017, 0.27, 6), [s, a, e], [0, o, Math.PI / 2]);
      for (const n of [-1, 1]) t.add(new h.IcosahedronGeometry(0.031, 0), [s + n * Math.cos(o) * 0.14, a + 4e-3, e - n * Math.sin(o) * 0.14]);
    }
    for (let s = 0; s < 3; s++) t.add(new h.TorusGeometry(0.07, 0.01, 4, 6, Math.PI * 0.8), [0.15 + s * 0.045, 0, 0.09 - s * 0.02], [0, 1.2, 0]);
  }), i.paint(15196884, (t) => {
    t.add(new h.IcosahedronGeometry(0.082, 1).scale(0.92, 0.95, 1.1), [-0.1, 0.085, -0.1], [0, 0.5, 0]), t.add(bt(0.075, 0.05, 0.06, 0.012), [-0.068, 0.035, -0.037], [0, 0.5, 0]);
  }), i.paint(1709844, (t) => {
    for (const s of [-1, 1]) t.add(new h.OctahedronGeometry(0.021, 0), [-0.062 + s * 0.03, 0.09, -0.024 - s * 0.016]);
  });
}), ke = (i) => new h.Color(i, i, i).getHex(h.LinearSRGBColorSpace), e0 = new h.Color(0.42, 0.55, 0.85).getHex(h.LinearSRGBColorSpace), wl = () => qt("cask", (i) => {
  const t = ze(17), s = 12, e = [[0.142, 0], [0.166, 0.11], [0.175, 0.22], [0.166, 0.33], [0.142, 0.44]];
  for (let o = 0; o < s; o++)
    i.paint(ke(0.74 + t(o) * 0.26), (a) => {
      a.add(new h.LatheGeometry(e.map(([n, r]) => new h.Vector2(n, r)), 1, o / s * Math.PI * 2, Math.PI * 2 / s), [0, 0, 0]);
    });
  i.paint(e0, (o) => {
    for (const [a, n, r] of [[0.035, 0.152, 0.157], [0.125, 0.171, 0.174], [0.315, 0.174, 0.171], [0.405, 0.157, 0.152]]) o.add(new h.CylinderGeometry(r, n, 0.034, s, 1, !0), [0, a, 0]);
  }), i.paint(ke(0.42), (o) => o.add(new h.CircleGeometry(0.14, s), [0, 0.422, 0], [-Math.PI / 2, 0, 0])), i.paint(ke(0.85), (o) => {
    for (let a = -1; a < 2; a++) o.add(It(0.072, 8e-3, a ? 0.21 : 0.265), [a * 0.077, 0.424, 0]);
    o.add(new h.CylinderGeometry(0.02, 0.024, 0.02, 6), [0, 0.22, 0.177], [Math.PI / 2, 0, 0]);
  });
}), yl = () => qt("storecrate", (i) => {
  const t = ze(29);
  i.paint(ke(0.14), (s) => s.add(It(0.88, 0.9, 0.88), [0, 0.48, 0]));
  for (let s = 0; s < 4; s++) {
    const e = s * Math.PI / 2, o = Math.sin(e), a = Math.cos(e), n = (r, l, c, d, u = 0) => {
      u && r.rotateZ(u), i.add(r, [a * l + o * d, c, -o * l + a * d], [0, e, 0]);
    };
    for (let r = 0; r < 4; r++) i.paint(ke(0.72 + t(s * 4 + r) * 0.28), () => n(It(0.84, 0.17, 0.05), 0, 0.2 + r * 0.2, 0.445));
    i.paint(ke(0.56), () => {
      for (const r of [0.075, 0.925]) n(It(0.84, 0.13, 0.05), 0, r, 0.468);
      n(It(0.98, 0.1, 0.035), 0, 0.5, 0.472, (s % 2 ? 1 : -1) * 0.72), n(It(0.13, 1, 0.13), 0.432, 0.5, 0.432);
    }), i.paint(e0, () => {
      for (const r of [0.09, 0.91]) n(It(0.17, 0.1, 0.17), 0.425, r, 0.425);
    });
  }
  for (let s = 0; s < 5; s++) i.paint(ke(0.74 + t(s + 40) * 0.26), (e) => e.add(It(0.178, 0.05, 0.98), [(s - 2) * 0.19, 1 + t(s + 50) * 0.012, 0]));
  i.paint(ke(0.56), (s) => {
    for (const e of [-0.3, 0.3]) s.add(It(0.96, 0.035, 0.11), [0, 1.035, e]);
  });
}), s0 = 0.95, Ml = (i) => qt(`chasm${i}`, (t) => {
  const s = ze(i * 31 + 8), e = [5130821, 3486255, 2039325, 855568], o = s0 / e.length;
  e.forEach((n, r) => t.paint(n, (l) => l.add(It(1, o, 0.04), [0, -0.012 - o * (r + 0.5), -0.5])));
  let a = -0.5;
  for (let n = 0; n < 4; n++) {
    const r = n === 3 ? 0.5 - a : 0.2 + s(n) * 0.09, l = 0.06 + s(n + 5) * 0.09, c = 0.1 + s(n + 9) * 0.05;
    t.paint(n % 2 ? 8354417 : 7170401, (d) => d.add(bt(r - 0.012, c, l + 0.04, 0.016, 1, n), [a + r / 2, -0.012 - c / 2, -0.52 + (l + 0.04) / 2], [s(n + 13) * 0.09, (s(n + 17) - 0.5) * 0.12, 0])), a += r;
  }
  for (let n = 0; n < 5; n++) {
    const r = -0.24 - n * 0.12;
    t.paint(e[Math.min(3, 1 + (n >> 1))], (l) => l.add(bt(0.2 + s(n + 20) * 0.16, 0.09, 0.07 + s(n + 25) * 0.05, 0.014), [(s(n + 30) - 0.5) * 0.66, r, -0.465]));
  }
}), Oo = 3;
function xl(i, t) {
  const s = [];
  for (const { x: e, y: o } of i) for (const [a, n] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) t(e + a, o + n) === !1 && s.push({ x: e, y: o, dx: a, dy: n });
  return s;
}
function bl(i) {
  const t = new h.Group(), s = Array.from({ length: Oo }, () => []);
  for (const o of i) s[(o.x * 7 + o.y * 13 + o.dx * 3 + o.dy * 5 + 80) % Oo].push(o);
  const e = new h.Matrix4();
  return s.forEach((o, a) => {
    if (!o.length) return;
    const n = new h.InstancedMesh(Ml(a), dl(), o.length);
    o.forEach((r, l) => n.setMatrixAt(l, e.makeRotationY(Math.atan2(-r.dx, -r.dy)).setPosition(r.x, 0, r.y))), n.instanceMatrix.needsUpdate = !0, n.computeBoundingSphere(), t.add(n);
  }), t;
}
const Sl = (i) => qt(`crack${i}`, (t) => {
  const s = ze(i * 11 + 2), e = (a, n, r) => {
    const l = [];
    for (let d = 0; d < a.length - 1; d++) {
      const [u, p] = a[d], [w, M] = a[d + 1], S = Math.hypot(w - u, M - p), P = -(M - p) / S, y = (w - u) / S, f = n + (r - n) * d / (a.length - 1), v = n + (r - n) * (d + 1) / (a.length - 1);
      l.push(u - P * f, p - y * f, 0, w - P * v, M - y * v, 0, w + P * v, M + y * v, 0), l.push(u - P * f, p - y * f, 0, w + P * v, M + y * v, 0, u + P * f, p + y * f, 0);
    }
    const c = new h.BufferGeometry();
    c.setAttribute("position", new h.Float32BufferAttribute(l, 3)), c.computeVertexNormals(), t.add(c, [0, 0, 0]);
  }, o = [];
  for (let a = 0; a <= 7; a++) o.push([(a % 2 ? 1 : -1) * (0.02 + s(a) * 0.045) + (a - 3.5) * 0.018, -0.38 + a * 0.108]);
  e(o, 0.017, 6e-3), e([o[2], [o[2][0] - 0.1, o[2][1] + 0.07], [o[2][0] - 0.13, o[2][1] + 0.17]], 0.01, 3e-3), e([o[4], [o[4][0] + 0.09, o[4][1] + 0.05], [o[4][0] + 0.15, o[4][1] + 0.03]], 9e-3, 3e-3);
}), vl = () => qt("spikes", (i) => {
  const t = ze(6);
  for (let s = 0; s < 8; s++) {
    const e = s / 8 * Math.PI * 2, o = 0.26 + t(s) * 0.12, a = Math.cos(e) * 0.46, n = Math.sin(e) * 0.46;
    i.paint(4866118, (r) => r.add(new h.ConeGeometry(0.036, o, 4), [a, o / 2, n], [Math.sin(e) * 0.22, e, -Math.cos(e) * 0.22])), i.paint(3024939, (r) => r.add(bt(0.1, 0.05, 0.1, 0.014), [a, 0.022, n], [0, e, 0]));
  }
}), Wo = {
  poison_dart: [8843180, 1483594],
  fire: [16347926, 15357964],
  alarm: [16096779, 14251782],
  chilling: [3718648, 165063],
  toxic_vent: [4906624, 1483594],
  gripping: [15680580, 12131356]
};
function Pl(i, t) {
  const s = [Math.PI / 2, 0, 0], e = (o, a) => i.add(new h.TorusGeometry(o, a, 4, 16), [0, 0.048, 0], s);
  if (t === "poison_dart")
    for (const [o, a] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]]) i.add(new h.ConeGeometry(0.021, 0.06, 5), [o, 0.17, a]);
  else if (t === "fire") {
    e(0.25, 0.017);
    for (let o = 0; o < 3; o++) {
      const a = o * Math.PI * 2 / 3;
      i.add(new h.OctahedronGeometry(0.05, 0).scale(0.8, 0.45, 2), [Math.sin(a) * 0.13, 0.05, Math.cos(a) * 0.13], [0, a, 0]);
    }
  } else if (t === "chilling") {
    e(0.25, 0.013);
    for (let o = 0; o < 3; o++) i.add(It(0.03, 0.016, 0.4), [0, 0.05, 0], [0, o * Math.PI / 3, 0]);
    for (let o = 0; o < 6; o++) i.add(new h.OctahedronGeometry(0.03, 0).scale(1, 1.9, 1), [Math.sin(o * Math.PI / 3) * 0.19, 0.07, Math.cos(o * Math.PI / 3) * 0.19]);
  } else if (t === "toxic_vent")
    for (let o = -2; o <= 2; o++) i.add(It(0.04, 8e-3, 0.36 - Math.abs(o) * 0.06), [o * 0.085, 0.04, 0]);
  else t === "alarm" ? (e(0.25, 0.014), i.add(new h.IcosahedronGeometry(0.036, 0), [0, 0.19, 0])) : i.add(new h.CylinderGeometry(0.055, 0.06, 0.02, 8), [0, 0.056, 0]);
}
function kl(i, t) {
  i.paint(4869458, (e) => {
    for (const o of [-1, 1])
      e.add(bt(0.68, 0.046, 0.085, 0.01), [0, 0.018, o * 0.2975]), e.add(bt(0.085, 0.046, 0.51, 0.01), [o * 0.2975, 0.018, 0]);
  });
  const s = t === "fire" ? 2761248 : t === "chilling" ? 3885653 : t === "toxic_vent" ? 1318938 : 3948614;
  i.paint(s, (e) => e.add(It(0.52, 0.03, 0.52), [0, 0.016, 0])), i.paint(7041664, (e) => {
    if (t === "poison_dart")
      for (const [o, a] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14], [0, 0]])
        e.add(new h.CylinderGeometry(0.012, 0.02, 0.12, 5), [o, 0.085, a]), e.add(new h.CylinderGeometry(0.05, 0.056, 0.016, 8), [o, 0.036, a]);
    else if (t === "toxic_vent") {
      for (const o of [-1, 1]) e.add(It(0.48, 0.026, 0.035), [0, 0.046, o * 0.12]);
      for (let o = -2; o <= 3; o++) e.add(bt(0.036, 0.034, 0.48, 6e-3), [o * 0.085 - 0.0425, 0.046, 0]);
    } else if (t === "gripping") {
      e.add(It(0.5, 0.022, 0.05), [0, 0.04, 0]);
      for (const o of [-1, 1]) {
        e.add(new h.TorusGeometry(0.21, 0.018, 4, 9, Math.PI), [0, 0.05, o * 0.012], [o * 1.25, 0, 0]);
        for (let a = 1; a < 7; a++) {
          const n = a / 7 * Math.PI;
          e.add(new h.ConeGeometry(0.021, 0.085, 4), [Math.cos(n) * 0.205, 0.095 + Math.sin(n) * 0.065, o * Math.sin(n) * 0.2], [o * -0.35, 0, 0]);
        }
        e.add(new h.CylinderGeometry(0.034, 0.034, 0.05, 6), [o * 0.225, 0.05, 0]);
      }
    } else t === "fire" && e.add(new h.CylinderGeometry(0.06, 0.085, 0.04, 8), [0, 0.045, 0]);
  }), t === "alarm" && i.paint(11828024, (e) => {
    e.add(new h.CylinderGeometry(0.035, 0.06, 0.06, 10), [0, 0.14, 0]), e.add(new h.CylinderGeometry(0.06, 0.105, 0.075, 10), [0, 0.075, 0]);
    for (const o of [-1, 1]) e.add(It(0.44, 0.012, 0.022), [0, 0.038, 0], [0, o * 0.785, 0]);
  }), i.paint(10122304, (e) => {
    for (const o of [-1, 1]) for (const a of [-1, 1]) e.add(bt(0.05, 0.03, 0.05, 0.01), [o * 0.2975, 0.045, a * 0.2975]);
  });
}
function Vo(i) {
  const t = i && i in Wo ? i : "poison_dart", [s, e] = Wo[t], o = new h.Group();
  return o.add(
    new h.Mesh(qt(`trap_${t}`, (a) => kl(a, t)), ys()),
    new h.Mesh(qt(`trapglow_${t}`, (a) => Pl(a, t)), ut(`trap_glow_${t}`, () => new h.MeshStandardMaterial({ color: s, emissive: e, emissiveIntensity: 0.72, roughness: 0.35 })))
  ), o;
}
function Il(i, t, s) {
  const e = new h.InstancedMesh(t, s, i.length), o = new h.Matrix4();
  return i.forEach(({ x: a, y: n }, r) => {
    e.setMatrixAt(r, o.makeTranslation(a, -s0, n));
  }), e.instanceMatrix.needsUpdate = !0, e.computeBoundingSphere(), e;
}
const oi = 0.45, Ss = 1.5, Hi = 1.7, Ai = 0.5;
function Cl(i) {
  const t = Math.max(1, i), s = t >= 3;
  return { remaining: t, peak: Math.max(3, t), level: s ? 0 : i0(t, 3), age: s ? 0 : oi, outAge: -1 };
}
function i0(i, t) {
  if (i <= 0) return 0;
  const s = Math.max(3, t), e = Math.min(1, Math.max(0, (i - 1) / Math.max(1, s - 1)));
  return Ai + (1 - Ai) * e;
}
function Tl(i, t) {
  t > 0 && i.outAge >= 0 && (i.outAge = -1, i.age = Math.min(i.age, oi * 0.5)), i.remaining = Math.max(0, t), t > i.peak && (i.peak = t);
}
function _l(i) {
  i.outAge < 0 && (i.outAge = 0, i.remaining = 0);
}
function zl(i) {
  return i.outAge >= 0 ? i.outAge < Ss ? "embers" : i.outAge < Ss + Hi ? "smoke" : "out" : i.age < oi ? "ignition" : i.remaining / Math.max(3, i.peak) >= 0.6 ? "burning" : "diminishing";
}
const Ds = (i) => {
  const t = Math.min(1, Math.max(0, i));
  return t * t * (3 - 2 * t);
};
function Dl(i, t) {
  i.age += t, i.outAge >= 0 && (i.outAge += t);
  const s = i.outAge >= 0 ? 0 : i0(i.remaining, i.peak), e = 1 - Math.exp(-t * (s > i.level ? 9 : 4.5));
  i.level += (s - i.level) * e;
  const o = zl(i), a = i.level;
  switch (o) {
    case "ignition": {
      const n = i.age / oi, r = Math.sin(Math.PI * Math.min(1, n)) * 0.35, l = Ds(n * 1.6);
      return { stage: o, flame: Math.max(a, l) * (1 + r), glowScale: 0.6 + 0.7 * l + r, glowOpacity: Math.min(1, 0.4 + l * 0.8), ember: l, scorch: l, sparkRate: 14 * (1 - n) + 2, smokeRate: 0.5 };
    }
    case "burning":
    case "diminishing":
      return { stage: o, flame: a, glowScale: 0.55 + 0.55 * a, glowOpacity: 0.35 + 0.65 * a, ember: 0.7 + 0.3 * a, scorch: 1, sparkRate: 2.5 * a * a, smokeRate: 1.2 + 1.2 * (1 - a) };
    case "embers": {
      const n = i.outAge / Ss, r = Math.max(0, 1 - n * 4) * Math.min(a + 0.15, Ai) * 0.6;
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
const Gl = Ss + Hi, cs = ["low", "medium", "high"], Al = {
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
  constructor(t, s = Al) {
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
    this.cfg = s, this.level = Ms.indexOf(t), this.ceiling = cs.length - 1;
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
  sync(t, s) {
    this.level = Math.min(this.ceiling, Ms.indexOf(t)), this.lastChangeAt = s, this.resetWindow(), this.slow = this.fast = 0;
  }
  /** Feed one frame interval. Returns a change to apply, or null. */
  sample(t, s, e) {
    if (!e || !(t > 1e-3) || t > 0.25 || (this.frames++, this.time += t, t > (this.cfg.slowFrameSec ?? 0.036) && this.slowFrames++, this.time < this.cfg.windowSec)) return null;
    const o = this.frames / this.time, a = this.slowFrames / Math.max(1, this.frames);
    if (this.lastFps = Math.round(o), this.windows++, this.resetWindow(), o < this.cfg.downFps || a >= (this.cfg.slowShareDown ?? 0.25) ? (this.slow++, this.fast = 0) : o >= this.cfg.upFps && a < 0.08 ? (this.fast++, this.slow = 0) : this.slow = this.fast = 0, s - this.lastChangeAt < this.cfg.cooldownSec) return null;
    const n = this.quality;
    if (this.slow >= this.cfg.downWindows && this.level > 0)
      return this.droppedAt[this.level] = s, this.level--, this.changed(n, o, "down", s);
    const r = this.level + 1;
    return this.fast >= this.cfg.upWindows && r <= this.ceiling && s - this.droppedAt[r] >= this.cfg.retryAfterSec ? (this.level = r, this.changed(n, o, "up", s)) : null;
  }
  changed(t, s, e, o) {
    return this.lastChangeAt = o, this.slow = this.fast = 0, { quality: this.quality, from: t, fps: Math.round(s), direction: e };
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
const Rl = new Pr(-1, 1, 1, -1, 0, 1);
class Fl extends kr {
  constructor() {
    super(), this.setAttribute("position", new ko([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), this.setAttribute("uv", new ko([0, 2, 0, 0, 2, 0], 2));
  }
}
const Ll = new Fl();
class ji {
  /**
   * Constructs a new full screen quad.
   *
   * @param {?Material} material - The material to render te full screen quad with.
   */
  constructor(t) {
    this._mesh = new vr(Ll, t);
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
    t.render(this._mesh, Rl);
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
class Bl extends Qe {
  /**
   * Constructs a new shader pass.
   *
   * @param {Object|ShaderMaterial} [shader] - A shader object holding vertex and fragment shader as well as
   * defines and uniforms. It's also valid to pass a custom shader material.
   * @param {string} [textureID='tDiffuse'] - The name of the texture uniform that should sample
   * the read buffer.
   */
  constructor(t, s = "tDiffuse") {
    super(), this.textureID = s, this.uniforms = null, this.material = null, t instanceof Xe ? (this.uniforms = t.uniforms, this.material = t) : t && (this.uniforms = ei.clone(t.uniforms), this.material = new Xe({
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
  render(t, s, e) {
    this.uniforms[this.textureID] && (this.uniforms[this.textureID].value = e.texture), this._fsQuad.material = this.material, this.renderToScreen ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(s), this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), this._fsQuad.render(t));
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the pass is no longer used in your app.
   */
  dispose() {
    this.material.dispose(), this._fsQuad.dispose();
  }
}
class No extends Qe {
  /**
   * Constructs a new mask pass.
   *
   * @param {Scene} scene - The 3D objects in this scene will define the mask.
   * @param {Camera} camera - The camera.
   */
  constructor(t, s) {
    super(), this.scene = t, this.camera = s, this.clear = !0, this.needsSwap = !1, this.inverse = !1;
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
  render(t, s, e) {
    const o = t.getContext(), a = t.state;
    a.buffers.color.setMask(!1), a.buffers.depth.setMask(!1), a.buffers.color.setLocked(!0), a.buffers.depth.setLocked(!0);
    let n, r;
    this.inverse ? (n = 0, r = 1) : (n = 1, r = 0), a.buffers.stencil.setTest(!0), a.buffers.stencil.setOp(o.REPLACE, o.REPLACE, o.REPLACE), a.buffers.stencil.setFunc(o.ALWAYS, n, 4294967295), a.buffers.stencil.setClear(r), a.buffers.stencil.setLocked(!0), t.setRenderTarget(e), this.clear && t.clear(), t.render(this.scene, this.camera), t.setRenderTarget(s), this.clear && t.clear(), t.render(this.scene, this.camera), a.buffers.color.setLocked(!1), a.buffers.depth.setLocked(!1), a.buffers.color.setMask(!0), a.buffers.depth.setMask(!0), a.buffers.stencil.setLocked(!1), a.buffers.stencil.setFunc(o.EQUAL, 1, 4294967295), a.buffers.stencil.setOp(o.KEEP, o.KEEP, o.KEEP), a.buffers.stencil.setLocked(!0);
  }
}
class El extends Qe {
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
class Ol {
  /**
   * Constructs a new effect composer.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGLRenderTarget} [renderTarget] - This render target and a clone will
   * be used as the internal read and write buffers. If not given, the composer creates
   * the buffers automatically.
   */
  constructor(t, s) {
    if (this.renderer = t, this._pixelRatio = t.getPixelRatio(), s === void 0) {
      const e = t.getSize(new fe());
      this._width = e.width, this._height = e.height, s = new js(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: Xs }), s.texture.name = "EffectComposer.rt1";
    } else
      this._width = s.width, this._height = s.height;
    this.renderTarget1 = s, this.renderTarget2 = s.clone(), this.renderTarget2.texture.name = "EffectComposer.rt2", this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2, this.renderToScreen = !0, this.passes = [], this.copyPass = new Bl(Ks), this.copyPass.material.blending = Ir, this.clock = new Cr();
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
  insertPass(t, s) {
    this.passes.splice(s, 0, t), t.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
  }
  /**
   * Removes the given pass from the pass chain.
   *
   * @param {Pass} pass - The pass to remove.
   */
  removePass(t) {
    const s = this.passes.indexOf(t);
    s !== -1 && this.passes.splice(s, 1);
  }
  /**
   * Returns `true` if the pass for the given index is the last enabled pass in the pass chain.
   *
   * @param {number} passIndex - The pass index.
   * @return {boolean} Whether the the pass for the given index is the last pass in the pass chain.
   */
  isLastEnabledPass(t) {
    for (let s = t + 1; s < this.passes.length; s++)
      if (this.passes[s].enabled)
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
    const s = this.renderer.getRenderTarget();
    let e = !1;
    for (let o = 0, a = this.passes.length; o < a; o++) {
      const n = this.passes[o];
      if (n.enabled !== !1) {
        if (n.renderToScreen = this.renderToScreen && this.isLastEnabledPass(o), n.render(this.renderer, this.writeBuffer, this.readBuffer, t, e), n.needsSwap) {
          if (e) {
            const r = this.renderer.getContext(), l = this.renderer.state.buffers.stencil;
            l.setFunc(r.NOTEQUAL, 1, 4294967295), this.copyPass.render(this.renderer, this.writeBuffer, this.readBuffer, t), l.setFunc(r.EQUAL, 1, 4294967295);
          }
          this.swapBuffers();
        }
        No !== void 0 && (n instanceof No ? e = !0 : n instanceof El && (e = !1));
      }
    }
    this.renderer.setRenderTarget(s);
  }
  /**
   * Resets the internal state of the EffectComposer.
   *
   * @param {WebGLRenderTarget} [renderTarget] - This render target has the same purpose like
   * the one from the constructor. If set, it is used to setup the read and write buffers.
   */
  reset(t) {
    if (t === void 0) {
      const s = this.renderer.getSize(new fe());
      this._pixelRatio = this.renderer.getPixelRatio(), this._width = s.width, this._height = s.height, t = this.renderTarget1.clone(), t.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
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
  setSize(t, s) {
    this._width = t, this._height = s;
    const e = this._width * this._pixelRatio, o = this._height * this._pixelRatio;
    this.renderTarget1.setSize(e, o), this.renderTarget2.setSize(e, o);
    for (let a = 0; a < this.passes.length; a++)
      this.passes[a].setSize(e, o);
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
class Wl extends Qe {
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
  constructor(t, s, e = null, o = null, a = null) {
    super(), this.scene = t, this.camera = s, this.overrideMaterial = e, this.clearColor = o, this.clearAlpha = a, this.clear = !0, this.clearDepth = !1, this.needsSwap = !1, this._oldClearColor = new si();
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
  render(t, s, e) {
    const o = t.autoClear;
    t.autoClear = !1;
    let a, n;
    this.overrideMaterial !== null && (n = this.scene.overrideMaterial, this.scene.overrideMaterial = this.overrideMaterial), this.clearColor !== null && (t.getClearColor(this._oldClearColor), t.setClearColor(this.clearColor, t.getClearAlpha())), this.clearAlpha !== null && (a = t.getClearAlpha(), t.setClearAlpha(this.clearAlpha)), this.clearDepth == !0 && t.clearDepth(), t.setRenderTarget(this.renderToScreen ? null : e), this.clear === !0 && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), t.render(this.scene, this.camera), this.clearColor !== null && t.setClearColor(this._oldClearColor), this.clearAlpha !== null && t.setClearAlpha(a), this.overrideMaterial !== null && (this.scene.overrideMaterial = n), t.autoClear = o;
  }
}
const Vl = {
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
  constructor(t, s = 1, e, o) {
    super(), this.strength = s, this.radius = e, this.threshold = o, this.resolution = t !== void 0 ? new fe(t.x, t.y) : new fe(256, 256), this.clearColor = new si(0, 0, 0), this.needsSwap = !1, this.renderTargetsHorizontal = [], this.renderTargetsVertical = [], this.nMips = 5;
    let a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    this.renderTargetBright = new js(a, n, { type: Xs }), this.renderTargetBright.texture.name = "UnrealBloomPass.bright", this.renderTargetBright.texture.generateMipmaps = !1;
    for (let d = 0; d < this.nMips; d++) {
      const u = new js(a, n, { type: Xs });
      u.texture.name = "UnrealBloomPass.h" + d, u.texture.generateMipmaps = !1, this.renderTargetsHorizontal.push(u);
      const p = new js(a, n, { type: Xs });
      p.texture.name = "UnrealBloomPass.v" + d, p.texture.generateMipmaps = !1, this.renderTargetsVertical.push(p), a = Math.round(a / 2), n = Math.round(n / 2);
    }
    const r = Vl;
    this.highPassUniforms = ei.clone(r.uniforms), this.highPassUniforms.luminosityThreshold.value = o, this.highPassUniforms.smoothWidth.value = 0.01, this.materialHighPassFilter = new Xe({
      uniforms: this.highPassUniforms,
      vertexShader: r.vertexShader,
      fragmentShader: r.fragmentShader
    }), this.separableBlurMaterials = [];
    const l = [3, 5, 7, 9, 11];
    a = Math.round(this.resolution.x / 2), n = Math.round(this.resolution.y / 2);
    for (let d = 0; d < this.nMips; d++)
      this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[d])), this.separableBlurMaterials[d].uniforms.invSize.value = new fe(1 / a, 1 / n), a = Math.round(a / 2), n = Math.round(n / 2);
    this.compositeMaterial = this._getCompositeMaterial(this.nMips), this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture, this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture, this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture, this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture, this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture, this.compositeMaterial.uniforms.bloomStrength.value = s, this.compositeMaterial.uniforms.bloomRadius.value = 0.1;
    const c = [1, 0.8, 0.6, 0.4, 0.2];
    this.compositeMaterial.uniforms.bloomFactors.value = c, this.bloomTintColors = [new os(1, 1, 1), new os(1, 1, 1), new os(1, 1, 1), new os(1, 1, 1), new os(1, 1, 1)], this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, this.copyUniforms = ei.clone(Ks.uniforms), this.blendMaterial = new Xe({
      uniforms: this.copyUniforms,
      vertexShader: Ks.vertexShader,
      fragmentShader: Ks.fragmentShader,
      blending: Tr,
      depthTest: !1,
      depthWrite: !1,
      transparent: !0
    }), this._oldClearColor = new si(), this._oldClearAlpha = 1, this._basic = new _r(), this._fsQuad = new ji(null);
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
  setSize(t, s) {
    let e = Math.round(t / 2), o = Math.round(s / 2);
    this.renderTargetBright.setSize(e, o);
    for (let a = 0; a < this.nMips; a++)
      this.renderTargetsHorizontal[a].setSize(e, o), this.renderTargetsVertical[a].setSize(e, o), this.separableBlurMaterials[a].uniforms.invSize.value = new fe(1 / e, 1 / o), e = Math.round(e / 2), o = Math.round(o / 2);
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
  render(t, s, e, o, a) {
    t.getClearColor(this._oldClearColor), this._oldClearAlpha = t.getClearAlpha();
    const n = t.autoClear;
    t.autoClear = !1, t.setClearColor(this.clearColor, 0), a && t.state.buffers.stencil.setTest(!1), this.renderToScreen && (this._fsQuad.material = this._basic, this._basic.map = e.texture, t.setRenderTarget(null), t.clear(), this._fsQuad.render(t)), this.highPassUniforms.tDiffuse.value = e.texture, this.highPassUniforms.luminosityThreshold.value = this.threshold, this._fsQuad.material = this.materialHighPassFilter, t.setRenderTarget(this.renderTargetBright), t.clear(), this._fsQuad.render(t);
    let r = this.renderTargetBright;
    for (let l = 0; l < this.nMips; l++)
      this._fsQuad.material = this.separableBlurMaterials[l], this.separableBlurMaterials[l].uniforms.colorTexture.value = r.texture, this.separableBlurMaterials[l].uniforms.direction.value = _e.BlurDirectionX, t.setRenderTarget(this.renderTargetsHorizontal[l]), t.clear(), this._fsQuad.render(t), this.separableBlurMaterials[l].uniforms.colorTexture.value = this.renderTargetsHorizontal[l].texture, this.separableBlurMaterials[l].uniforms.direction.value = _e.BlurDirectionY, t.setRenderTarget(this.renderTargetsVertical[l]), t.clear(), this._fsQuad.render(t), r = this.renderTargetsVertical[l];
    this._fsQuad.material = this.compositeMaterial, this.compositeMaterial.uniforms.bloomStrength.value = this.strength, this.compositeMaterial.uniforms.bloomRadius.value = this.radius, this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, t.setRenderTarget(this.renderTargetsHorizontal[0]), t.clear(), this._fsQuad.render(t), this._fsQuad.material = this.blendMaterial, this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture, a && t.state.buffers.stencil.setTest(!0), this.renderToScreen ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(e), this._fsQuad.render(t)), t.setClearColor(this._oldClearColor, this._oldClearAlpha), t.autoClear = n;
  }
  // internals
  _getSeparableBlurMaterial(t) {
    const s = [];
    for (let e = 0; e < t; e++)
      s.push(0.39894 * Math.exp(-0.5 * e * e / (t * t)) / t);
    return new Xe({
      defines: {
        KERNEL_RADIUS: t
      },
      uniforms: {
        colorTexture: { value: null },
        invSize: { value: new fe(0.5, 0.5) },
        // inverse texture size
        direction: { value: new fe(0.5, 0.5) },
        gaussianCoefficients: { value: s }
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
_e.BlurDirectionX = new fe(1, 0);
_e.BlurDirectionY = new fe(0, 1);
const Gs = {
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
class Nl extends Qe {
  /**
   * Constructs a new output pass.
   */
  constructor() {
    super(), this.uniforms = ei.clone(Gs.uniforms), this.material = new zr({
      name: Gs.name,
      uniforms: this.uniforms,
      vertexShader: Gs.vertexShader,
      fragmentShader: Gs.fragmentShader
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
  render(t, s, e) {
    this.uniforms.tDiffuse.value = e.texture, this.uniforms.toneMappingExposure.value = t.toneMappingExposure, (this._outputColorSpace !== t.outputColorSpace || this._toneMapping !== t.toneMapping) && (this._outputColorSpace = t.outputColorSpace, this._toneMapping = t.toneMapping, this.material.defines = {}, Dr.getTransfer(this._outputColorSpace) === Gr && (this.material.defines.SRGB_TRANSFER = ""), this._toneMapping === Ar ? this.material.defines.LINEAR_TONE_MAPPING = "" : this._toneMapping === Rr ? this.material.defines.REINHARD_TONE_MAPPING = "" : this._toneMapping === Fr ? this.material.defines.CINEON_TONE_MAPPING = "" : this._toneMapping === Lr ? this.material.defines.ACES_FILMIC_TONE_MAPPING = "" : this._toneMapping === Br ? this.material.defines.AGX_TONE_MAPPING = "" : this._toneMapping === Er ? this.material.defines.NEUTRAL_TONE_MAPPING = "" : this._toneMapping === Or && (this.material.defines.CUSTOM_TONE_MAPPING = ""), this.material.needsUpdate = !0), this.renderToScreen === !0 ? (t.setRenderTarget(null), this._fsQuad.render(t)) : (t.setRenderTarget(s), this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil), this._fsQuad.render(t));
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
function o0(i) {
  return i === E.Wall || i === E.DoorSecret || i === E.DoorClosed || i === E.DoorLocked || i === E.BossExitLocked || i === E.SealedDoor;
}
function Ri(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  for (let s = 0; s < t.length; s++) {
    const e = i.tiles[s];
    e?.explored ? e.visible && (t[s] = o0(e.type) ? 3 : ii(e.type) ? 2 : 1) : t[s] = 0;
  }
}
function Xi(i) {
  return !i.visible || ii(i.type);
}
function $o(i, t, s) {
  return s ? 0 : Math.sin(i * 9 + t) * 0.5 + Math.cos(i * 15.3 + t * 1.3) * 0.24 - Math.max(0, Math.sin(i * 0.9 + t * 0.7) - 0.92) * 9;
}
const $l = 12, Ul = 6.5;
function Hl(i, t, s) {
  if (s && s.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const e = [];
  for (let a = 0; a < i.tiles.length; a++) (s ? s[a] !== 1 : Xi(i.tiles[a])) && e.push(a);
  const o = t.map(({ x: a, y: n }) => {
    const r = a >= 0 && n >= 0 && a < i.width && n < i.height;
    return `${a},${n},${r && i.tiles[n * i.width + a]?.visible ? 1 : 0}`;
  });
  return `${i.width}x${i.height}|${e.join(",")}|${o.join(";")}`;
}
function jl(i, t, s = 5.5, e) {
  if (e && e.length !== i.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  const o = new Float32Array(i.tiles.length), a = t.map(({ x: n, y: r }) => {
    if (n < 0 || r < 0 || n >= i.width || r >= i.height || !i.tiles[r * i.width + n]?.visible)
      return /* @__PURE__ */ new Set();
    const l = Ui(i, n, r, Math.ceil(s), (c, d, u) => e ? e[u * i.width + d] !== 1 : Xi(c));
    for (const c of l) {
      const d = Math.hypot(c % i.width - n, Math.floor(c / i.width) - r), u = Math.pow(Math.max(0, 1 - d / (s + 0.45)), 1.65);
      u > o[c] && (o[c] = u);
    }
    return l;
  });
  return { strength: o, visibleTiles: a };
}
function Xl(i) {
  return [
    ...(i.sconces ?? []).filter((t) => t.lit).map((t) => ({ x: t.fx, y: t.fy })),
    ...(i.flares ?? []).filter((t) => t.turns > 0).map((t) => ({ x: t.x, y: t.y })),
    ...(i.campfires ?? []).map((t) => ({ x: t.x, y: t.y })),
    ...(i.stations ?? []).filter((t) => t.kind === "brazier" && !t.used).map((t) => ({ x: t.x, y: t.y }))
  ];
}
function Yl(i, t, s) {
  let e = !1;
  for (const o of i)
    o.torch < 0 || t[o.torch]?.flame.visible || (s.delete(o.torch), o.torch = -1, o.level = 0, o.light.intensity = 0, e = !0);
  return e;
}
const Uo = { bright: 1, low: 0.62, doused: 0.22, out: 0.05 }, Ho = 2.2;
function Kl(i, t) {
  const s = t.guttering ? Uo.out : Uo[t.stance], e = Math.max(0, Math.min(0.1, t.dt));
  i.heroId !== t.heroId && (i.heroId = t.heroId, i.glow = s, i.outTimer = 0, i.wasOut = t.guttering, i.emberAcc = i.smokeAcc = 0), t.guttering && !i.wasOut && (i.outTimer = Ho), t.guttering || (i.outTimer = 0), i.wasOut = t.guttering;
  const o = i.outTimer > 0, a = i.glow < s ? 3.2 : o ? 1.05 : 2.4;
  i.glow += (s - i.glow) * Math.min(1, e * a), i.outTimer = Math.max(0, i.outTimer - e);
  const n = t.time, r = !t.guttering && t.fuel > 0 && t.fuel <= t.dimAt ? 1 - t.fuel / t.dimAt : 0, l = o ? 1 - i.outTimer / Ho : 0;
  let c = 0, d = 1;
  if (!t.reducedMotion) {
    const M = 0.7 + 0.3 * Math.sin(n * 0.83 + 1.1) * Math.sin(n * 0.31) + 0.25 * Math.sin(n * 2.17 + Math.sin(n * 0.57) * 2.4);
    c = (Math.sin(n * 6.4) * 0.26 + Math.cos(n * 11.7) * 0.13 + Math.sin(n * 19.1 + 0.6) * 0.06 * (1 + r)) * M * (1 + r * 1.6 + l * 2);
    const S = Math.max(0, Math.sin(n * 17.3) * Math.sin(n * 5.9 + 1.7)), P = o ? 0.35 + 0.55 * l : r * 0.45;
    d = Math.max(0.12, 1 - P * Math.pow(S, o ? 0.6 : 1.4));
  }
  const u = Math.max(0, Math.min(1, (0.4 - i.glow) / 0.35));
  let p = 0, w = 0;
  if (!t.reducedMotion) {
    const M = o ? 16 * (1 - l) + 2 : r > 0 ? 0.4 + 2.2 * r : 0, S = o ? 3 + 8 * l : t.guttering ? 0.7 : 0;
    i.emberAcc += M * e, i.smokeAcc += S * e, p = Math.floor(i.emberAcc), w = Math.floor(i.smokeAcc), i.emberAcc -= p, i.smokeAcc -= w;
  }
  return { glow: i.glow, flicker: c, sputter: d, dark: u, embers: p, smoke: w, visionFade: o ? 0.7 : 1.6 };
}
function Jt(i, t, s = {}) {
  const e = document.createElement("canvas");
  e.width = i, e.height = i;
  const o = e.getContext("2d");
  o.imageSmoothingEnabled = !1, t(o, i);
  const a = new h.CanvasTexture(e);
  return a.magFilter = h.NearestFilter, a.minFilter = h.NearestMipmapLinearFilter, s.srgb !== !1 && (a.colorSpace = h.SRGBColorSpace), s.repeat && (a.wrapS = h.RepeatWrapping, a.wrapT = h.RepeatWrapping), a.needsUpdate = !0, a;
}
function ql(i) {
  let t = i >>> 0;
  const s = () => (t = t * 1664525 + 1013904223 >>> 0, t / 4294967296), e = [], o = [];
  let a = 13 + Math.floor(s() * 6);
  for (let n = 3; n < 30; n++)
    if (e.push([a, n]), s() < 0.45 && (a += s() < 0.5 ? -1 : 1), a = Math.max(6, Math.min(25, a)), (n === 9 || n === 19) && o.length < 2) {
      const r = o.length === 0 ? -1 : 1, l = [];
      let c = a, d = n;
      for (let u = 0; u < 6 + Math.floor(s() * 4); u++)
        c += r, s() < 0.55 && (d += 1), l.push([c, d]);
      o.push(l);
    }
  return Jt(32, (n) => {
    n.fillStyle = "#000000", n.fillRect(0, 0, 32, 32), n.fillStyle = "#0a2a3a";
    for (const [r, l] of e) n.fillRect(r - 2, l, 7, 1);
    for (const r of o) for (const [l, c] of r) n.fillRect(l - 1, c - 1, 3, 3);
    n.fillStyle = "#0f6f9c";
    for (const [r, l] of e) n.fillRect(r - 1, l, 5, 1);
    for (const r of o) for (const [l, c] of r) n.fillRect(l, c, 2, 1);
    n.fillStyle = "#1fa6d8";
    for (const [r, l] of e) n.fillRect(r, l, 3, 1);
    n.fillStyle = "#8fe3ff";
    for (let r = 0; r < 3; r++) {
      const [l, c] = e[Math.floor(s() * e.length)];
      n.fillRect(l + 1, c, 1, 2);
    }
  }, { repeat: !0 });
}
function jo(i, t = 2.6) {
  const s = i.image, e = s.width, a = s.getContext("2d").getImageData(0, 0, e, e).data, n = (S, P) => {
    const y = (S % e + e) % e, v = ((P % e + e) % e * e + y) * 4;
    return (a[v] * 0.299 + a[v + 1] * 0.587 + a[v + 2] * 0.114) / 255;
  }, r = document.createElement("canvas");
  r.width = e, r.height = e;
  const l = r.getContext("2d"), c = l.createImageData(e, e), d = document.createElement("canvas");
  d.width = e, d.height = e;
  const u = d.getContext("2d"), p = u.createImageData(e, e);
  for (let S = 0; S < e; S++)
    for (let P = 0; P < e; P++) {
      const y = n(P - 1, S), f = n(P + 1, S), v = n(P, S - 1), A = n(P, S + 1), W = (y - f) * t, g = (v - A) * t, I = 1, C = Math.hypot(W, g, I) || 1, D = (S * e + P) * 4;
      c.data[D] = Math.round((W / C * 0.5 + 0.5) * 255), c.data[D + 1] = Math.round((g / C * 0.5 + 0.5) * 255), c.data[D + 2] = Math.round((I / C * 0.5 + 0.5) * 255), c.data[D + 3] = 255;
      const R = n(P, S), H = Math.max(154, Math.min(248, Math.round(248 - R * 92)));
      p.data[D] = H, p.data[D + 1] = H, p.data[D + 2] = H, p.data[D + 3] = 255;
    }
  l.putImageData(c, 0, 0), u.putImageData(p, 0, 0);
  const w = new h.CanvasTexture(r);
  w.magFilter = h.LinearFilter, w.minFilter = h.LinearMipmapLinearFilter, w.needsUpdate = !0;
  const M = new h.CanvasTexture(d);
  return M.magFilter = h.LinearFilter, M.minFilter = h.LinearMipmapLinearFilter, M.needsUpdate = !0, { normal: w, roughness: M };
}
let Ql = null;
function Zl() {
  const t = document.createElement("canvas");
  t.width = t.height = 128;
  const s = t.getContext("2d"), e = s.createImageData(128, 128);
  let o = 90173;
  const a = () => (o = o * 16807 % 2147483647) / 2147483647, n = Array.from({ length: 18 }, (c, d) => {
    const u = d * 2.399963 + a() * 0.5, p = 2 + d * 0.55 + a(), w = Math.round(Math.cos(u) * p), M = Math.round(Math.sin(u) * p);
    return { fx: w || (M ? 0 : 1), fy: M, phase: a() * Math.PI * 2, amp: 1.5 / (2 + d * 0.55) };
  }), r = new Float32Array(16384);
  for (let c = 0; c < 128; c++) for (let d = 0; d < 128; d++) {
    let u = 0;
    for (const p of n) {
      const w = Math.sin((d * p.fx + c * p.fy) / 128 * Math.PI * 2 + p.phase);
      u += p.amp * (w + 0.25 * w * w);
    }
    r[c * 128 + d] = u;
  }
  const l = (c, d) => r[(d + 128) % 128 * 128 + (c + 128) % 128];
  for (let c = 0; c < 128; c++) for (let d = 0; d < 128; d++) {
    const u = (l(d - 1, c) - l(d + 1, c)) * 1.5, p = (l(d, c - 1) - l(d, c + 1)) * 1.5, w = Math.hypot(u, p, 1), M = (c * 128 + d) * 4;
    e.data[M] = Math.round((u / w * 0.5 + 0.5) * 255), e.data[M + 1] = Math.round((p / w * 0.5 + 0.5) * 255), e.data[M + 2] = Math.round((1 / w * 0.5 + 0.5) * 255), e.data[M + 3] = 255;
  }
  return s.putImageData(e, 0, 0), t;
}
function Jl() {
  const i = new h.CanvasTexture(Ql ?? (Ql = Zl()));
  return i.wrapS = i.wrapT = h.RepeatWrapping, i.magFilter = h.LinearFilter, i.minFilter = h.LinearMipmapLinearFilter, i.colorSpace = h.NoColorSpace, i.needsUpdate = !0, i;
}
function Xo(i = "sewers") {
  const t = Us[i], s = Jt(64, (f) => {
    f.fillStyle = t.wallBase, f.fillRect(0, 0, 64, 64);
    let v = i.charCodeAt(0) * 1291 + 47 >>> 0;
    const A = () => (v = v * 1664525 + 1013904223 >>> 0, v / 4294967296), W = [0, 16, 32, 48];
    for (let I = 0; I < W.length; I++) {
      const C = W[I], D = I % 2 === 0 ? 0 : 16;
      for (let R = D - 32; R < 64; R += 32) {
        const H = Math.max(0, R), O = Math.min(64, R + 32) - H;
        if (O <= 0) continue;
        const $ = (A() - 0.45) * 0.16;
        f.fillStyle = $ >= 0 ? `rgba(235,240,248,${$.toFixed(3)})` : `rgba(8,12,18,${(-$).toFixed(3)})`, f.fillRect(H + 1, C + 1, Math.max(0, O - 2), 14), f.fillStyle = "rgba(255,252,244,0.05)", f.fillRect(H + 3, C + 3, Math.max(0, O - 6), 8);
      }
      f.fillStyle = "rgba(240,246,255,0.14)", f.fillRect(0, C + 2, 64, 1), f.fillStyle = "rgba(240,246,255,0.06)", f.fillRect(0, C + 3, 64, 1), f.fillStyle = "rgba(6,9,14,0.46)", f.fillRect(0, C + 14, 64, 2);
      for (let R = D; R < 64; R += 32)
        f.fillStyle = "rgba(6,9,14,0.48)", f.fillRect(R, C, 2, 16), f.fillStyle = "rgba(240,246,255,0.10)", f.fillRect(R + 2, C + 2, 1, 11);
    }
    for (let I = 0; I < 85; I++) {
      const C = Math.floor(A() * 62) + 1, D = Math.floor(A() * 62) + 1, R = A() < 0.72 ? 1 : 2;
      f.fillStyle = A() < 0.5 ? "rgba(6,9,14,0.20)" : "rgba(230,238,248,0.09)", f.fillRect(C, D, R, R);
    }
    if (f.fillStyle = "rgba(6,9,14,0.34)", f.fillRect(12, 8, 4, 2), f.fillRect(42, 22, 5, 2), f.fillRect(22, 38, 4, 3), f.fillRect(50, 52, 4, 2), i === "sewers")
      f.fillStyle = "rgba(42, 84, 58, 0.50)", f.fillRect(4, 36, 10, 8), f.fillRect(8, 44, 4, 10), f.fillRect(42, 48, 12, 8), f.fillStyle = "rgba(84, 142, 92, 0.42)", f.fillRect(6, 38, 6, 4), f.fillRect(44, 50, 6, 4);
    else if (i === "prison") {
      f.fillStyle = "#1b2028", f.fillRect(20, 20, 24, 10), f.fillStyle = "#8b99ad";
      for (let I = 24; I <= 40; I += 6) f.fillRect(I, 20, 2, 10);
    } else if (i === "caves")
      f.fillStyle = "rgba(94, 178, 212, 0.42)", f.fillRect(10, 20, 4, 6), f.fillRect(46, 6, 4, 6), f.fillStyle = "rgba(204, 242, 255, 0.42)", f.fillRect(11, 22, 2, 2);
    else if (i === "metropolis")
      f.fillStyle = t.wallAccent, f.fillRect(0, 0, 64, 5), f.fillRect(0, 55, 64, 5), f.fillStyle = "#fde68a", f.fillRect(0, 2, 64, 2), f.fillRect(0, 57, 64, 2);
    else if (i === "halls") {
      f.fillStyle = "rgba(18, 14, 13, 0.55)", f.fillRect(24, 20, 16, 4), f.fillRect(30, 16, 4, 16), f.fillRect(24, 28, 16, 4), f.fillStyle = "rgba(170, 160, 150, 0.16)", f.fillRect(24, 20, 16, 1), f.fillRect(24, 28, 16, 1);
      const I = f.createLinearGradient(0, 40, 0, 64);
      I.addColorStop(0, "rgba(120, 52, 24, 0)"), I.addColorStop(1, "rgba(120, 52, 24, 0.16)"), f.fillStyle = I, f.fillRect(0, 40, 64, 24);
    }
    f.fillStyle = "rgba(220,234,248,0.12)", f.fillRect(0, 0, 64, 2);
    const g = f.createLinearGradient(0, 50, 0, 64);
    g.addColorStop(0, "rgba(0,0,0,0)"), g.addColorStop(1, "rgba(4,7,12,0.38)"), f.fillStyle = g, f.fillRect(0, 50, 64, 14);
  }), e = Jt(
    32,
    (f) => {
      f.fillStyle = "#c8c8c8", f.fillRect(0, 0, 32, 32);
      const v = [0, 8, 16, 24];
      for (let A = 0; A < v.length; A++) {
        const W = v[A];
        f.fillStyle = "#282828", f.fillRect(0, W + 7, 32, 1);
        const g = A % 2 === 0 ? 0 : 8;
        for (let I = g; I < 32; I += 16)
          f.fillRect(I, W, 1, 8);
      }
    },
    { srgb: !1 }
  ), o = Jt(64, (f) => {
    f.fillStyle = t.wallBase, f.fillRect(0, 0, 64, 64), f.fillStyle = "rgba(255,255,255,0.09)", f.fillRect(2, 2, 60, 10), f.fillRect(2, 52, 60, 10), f.fillRect(2, 12, 10, 40), f.fillRect(52, 12, 10, 40), f.fillStyle = "rgba(0,0,0,0.38)";
    for (const A of [0, 62])
      f.fillRect(0, A, 64, 2), f.fillRect(A, 0, 2, 64);
    f.fillRect(12, 12, 40, 2), f.fillRect(12, 50, 40, 2), f.fillRect(12, 12, 2, 40), f.fillRect(50, 12, 2, 40);
    for (const A of [20, 42])
      f.fillRect(A, 0, 2, 12), f.fillRect(A + 4, 52, 2, 12), f.fillRect(0, A + 2, 12, 2), f.fillRect(52, A - 2, 12, 2);
    f.fillStyle = "rgba(0,0,0,0.16)", f.fillRect(14, 14, 36, 36);
    const v = [
      [16, 16, 15, 14],
      [33, 16, 15, 16],
      [16, 32, 17, 16],
      [35, 34, 13, 14]
    ];
    for (const [A, W, g, I] of v)
      f.fillStyle = "rgba(255,255,255,0.06)", f.fillRect(A, W, g, I), f.fillStyle = "rgba(0,0,0,0.22)", f.fillRect(A, W + I - 1, g, 1), f.fillRect(A + g - 1, W, 1, I);
    f.fillStyle = t.wallAccent, f.globalAlpha = 0.45, f.fillRect(4, 4, 7, 5), f.fillRect(51, 53, 8, 6), f.globalAlpha = 1;
  }, { repeat: !0 }), a = (f) => Jt(64, (v) => {
    v.fillStyle = t.floorBase, v.fillRect(0, 0, 64, 64);
    let A = i.charCodeAt(0) * 977 + 131 + f * 7919 >>> 0;
    const W = () => (A = A * 1664525 + 1013904223 >>> 0, A / 4294967296), g = [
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
    ], I = g[f % g.length];
    for (const C of I) {
      const D = (W() - 0.44) * 0.14;
      v.fillStyle = D >= 0 ? `rgba(242,248,255,${D.toFixed(3)})` : `rgba(8,12,18,${(-D).toFixed(3)})`, v.fillRect(C.x, C.y, C.w, C.h), C.w > 12 && C.h > 12 && (v.fillStyle = "rgba(255,250,242,0.045)", v.fillRect(C.x + 3, C.y + 3, C.w - 6, C.h - 6)), v.fillStyle = "rgba(235,244,255,0.11)", v.fillRect(C.x, C.y, C.w, 1), v.fillRect(C.x, C.y, 1, C.h), v.fillStyle = "rgba(6,10,16,0.28)", v.fillRect(C.x, C.y + C.h, C.w + 1, 1), v.fillRect(C.x + C.w, C.y, 1, C.h + 1);
    }
    for (let C = 0; C < 80; C++) {
      const D = Math.floor(W() * 62) + 1, R = Math.floor(W() * 62) + 1, H = W() < 0.72 ? 1 : 2;
      v.fillStyle = W() < 0.5 ? "rgba(6,10,16,0.16)" : "rgba(235,242,250,0.08)", v.fillRect(D, R, H, H);
    }
    if (f === 1 || f === 5) {
      v.fillStyle = "rgba(0,0,0,0.34)";
      let C = 12 + Math.floor(W() * 24), D = 8 + Math.floor(W() * 16);
      for (let R = 0; R < 20; R++)
        v.fillRect(C, D, 1, 1), C += W() < 0.65 ? 1 : 0, D += W() < 0.55 ? 1 : -1;
    }
    if (f === 2 || f === 6) {
      v.fillStyle = i === "sewers" ? "rgba(62,118,74,0.42)" : "rgba(72,96,68,0.28)";
      for (let C = 0; C < 4; C++) {
        const D = Math.floor(W() * 48) + 4, R = Math.floor(W() * 48) + 4;
        v.fillRect(D, R, 5 + Math.floor(W() * 6), 3 + Math.floor(W() * 4));
      }
    }
    if (f === 3 || f === 7) {
      v.fillStyle = "rgba(18,32,38,0.22)";
      const C = 10 + Math.floor(W() * 22), D = 10 + Math.floor(W() * 22);
      v.fillRect(C, D, 18, 14), v.fillStyle = "rgba(180,220,215,0.06)", v.fillRect(C + 3, D + 2, 8, 3);
    }
    if (f === 4 && (v.fillStyle = i === "halls" ? "rgba(150,142,134,0.2)" : "rgba(84,72,56,0.24)", v.fillRect(2, 42, 22, 20), v.fillRect(10, 36, 14, 10)), i === "halls") {
      for (const C of I) {
        v.fillStyle = "rgba(160,152,144,0.13)", v.fillRect(C.x, C.y + C.h, C.w + 1, 1), v.fillRect(C.x + C.w, C.y, 1, C.h + 1);
        const D = W();
        if (D < 0.22) {
          const R = v.createRadialGradient(C.x + C.w * 0.5, C.y + C.h * 0.5, 1, C.x + C.w * 0.5, C.y + C.h * 0.5, Math.max(C.w, C.h) * 0.6);
          R.addColorStop(0, "rgba(10,8,7,0.34)"), R.addColorStop(1, "rgba(10,8,7,0)"), v.fillStyle = R, v.fillRect(C.x, C.y, C.w, C.h);
        } else if (D < 0.36) {
          const R = v.createRadialGradient(C.x + C.w * 0.4, C.y + C.h * 0.6, 1, C.x + C.w * 0.4, C.y + C.h * 0.6, Math.max(C.w, C.h) * 0.55);
          R.addColorStop(0, "rgba(128,62,30,0.2)"), R.addColorStop(1, "rgba(128,62,30,0)"), v.fillStyle = R, v.fillRect(C.x, C.y, C.w, C.h);
        }
      }
      for (let C = 0; C < 46; C++) {
        const D = Math.floor(W() * 62) + 1, R = Math.floor(W() * 62) + 1;
        v.fillStyle = W() < 0.6 ? "rgba(6,5,5,0.3)" : "rgba(176,168,160,0.12)", v.fillRect(D, R, 1, 1);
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
            W() < 0.3 && R.w > 14 && R.h > 14 && (v.fillStyle = "rgba(220,214,204,0.06)", v.fillRect(R.x + R.w * 0.3, R.y + 2, R.w * 0.4, R.h - 4));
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
            if (W() < 0.45) {
              v.strokeStyle = "rgba(236,228,214,0.13)", v.lineWidth = 0.7, v.beginPath();
              let H = R.x + W() * R.w * 0.3, O = R.y + W() * R.h;
              v.moveTo(H, O);
              for (let $ = 0; $ < 4; $++)
                H += R.w * (0.15 + W() * 0.2), O += (W() - 0.5) * R.h * 0.4, v.lineTo(Math.min(R.x + R.w, H), Math.max(R.y, Math.min(R.y + R.h, O)));
              v.stroke();
            }
          }
        }
      }[i];
      if (D) {
        for (const R of I) {
          v.fillStyle = D.joint, v.fillRect(R.x, R.y + R.h, R.w + 1, 1), v.fillRect(R.x + R.w, R.y, 1, R.h + 1);
          let H = W();
          for (const [O, $] of D.stains) {
            if (H < O) {
              const Y = R.x + R.w * (0.3 + W() * 0.4), X = R.y + R.h * (0.3 + W() * 0.4), z = v.createRadialGradient(Y, X, 1, Y, X, Math.max(R.w, R.h) * 0.6);
              z.addColorStop(0, $), z.addColorStop(1, $.replace(/[\d.]+\)$/, "0)")), v.fillStyle = z, v.fillRect(R.x, R.y, R.w, R.h);
              break;
            }
            H -= O;
          }
          D.extra?.(R);
        }
        for (let R = 0; R < 46; R++) {
          const H = Math.floor(W() * 62) + 1, O = Math.floor(W() * 62) + 1;
          v.fillStyle = W() < 0.6 ? D.grain[0] : D.grain[1], v.fillRect(H, O, 1, 1);
        }
      }
    }
  }, { repeat: !0 }), n = Array.from({ length: 8 }, (f, v) => a(v)), r = n[0], l = Jt(
    64,
    (f) => {
      f.fillStyle = "#c4c4c4", f.fillRect(0, 0, 64, 64), f.fillStyle = "#2a2a2a", f.fillRect(0, 0, 64, 2), f.fillRect(0, 0, 2, 64), f.fillRect(32, 0, 2, 34), f.fillRect(28, 30, 2, 34), f.fillRect(0, 30, 32, 2), f.fillRect(30, 34, 34, 2), f.fillRect(10, 12, 8, 1), f.fillRect(17, 13, 4, 2), f.fillRect(42, 46, 9, 1);
    },
    { srgb: !1 }
  ), c = Jl(), d = Jt(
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
  }), w = Jt(32, (f) => {
    f.fillStyle = "#242022", f.fillRect(0, 0, 32, 32), f.fillStyle = "#3d2a26", f.fillRect(4, 4, 24, 24), f.fillStyle = "#f97316", f.fillRect(8, 10, 4, 3), f.fillRect(19, 20, 4, 2);
  }), M = Jt(32, (f) => {
    f.fillStyle = "#524e46", f.fillRect(0, 0, 32, 32), f.fillStyle = "#8f836a", f.fillRect(3, 3, 26, 26), f.fillStyle = "#d4b464", f.fillRect(7, 7, 18, 18);
  }), S = i === "caves" ? ql(7) : null, P = jo(s, 3), y = n.map((f) => jo(f, 2.2));
  return {
    wall: s,
    wallTop: o,
    wallBump: e,
    wallNormal: P.normal,
    wallRoughness: P.roughness,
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
    embers: w,
    pedestal: M,
    veins: S,
    dispose() {
      S?.dispose(), s.dispose(), o.dispose(), e.dispose(), P.normal.dispose(), P.roughness.dispose(), r.dispose();
      for (let f = 1; f < n.length; f++) n[f].dispose();
      l.dispose();
      for (const f of y)
        f.normal.dispose(), f.roughness.dispose();
      c.dispose(), d.dispose(), u.dispose(), p.dispose(), w.dispose(), M.dispose();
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
}, wi = ["sewers", "prison", "caves", "metropolis", "halls"], th = 15;
function eh(i) {
  const t = wi.indexOf(i.region), s = i.depth % 5 === 4 && t < wi.length - 1, e = i.depth % 5 === 1 && i.depth > 1 && t > 0;
  if (i.plainSenses || !s && !e) return null;
  const o = s ? i.exit : i.entrance, a = s ? 0.85 : 0.65;
  return {
    stain: Fi[wi[t + (s ? 1 : -1)]].stain,
    at: (n, r) => {
      const l = 1 - Math.hypot(n - o.x, r - o.y) / th;
      if (l <= 0) return 0;
      const c = ((n * 73856093 ^ r * 19349663) >>> 0) % 100;
      return a * Math.min(1, l * (0.75 + c / 160));
    }
  };
}
const qs = 2;
function sh(i, t) {
  const s = new Uint8Array(i * t * 4), e = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return e.magFilter = h.LinearFilter, e.minFilter = h.LinearFilter, e.generateMipmaps = !1, e.wrapS = h.ClampToEdgeWrapping, e.wrapT = h.ClampToEdgeWrapping, e.colorSpace = h.NoColorSpace, e.needsUpdate = !0, { width: i, height: t, data: s, set: new Uint8Array(i * t), texture: e };
}
function ih(i) {
  i.set.fill(0);
}
function oh(i, t, s, e = 0) {
  const o = t * 4;
  i.data[o] = Math.max(0, Math.min(255, Math.round(s.r / qs * 255))), i.data[o + 1] = Math.max(0, Math.min(255, Math.round(s.g / qs * 255))), i.data[o + 2] = Math.max(0, Math.min(255, Math.round(s.b / qs * 255))), i.data[o + 3] = Math.round(Math.max(0, Math.min(1, e)) * 255), i.set[t] = 1;
}
function ah(i) {
  const { width: t, height: s, data: e, set: o } = i;
  for (let a = 0; a < s; a++)
    for (let n = 0; n < t; n++) {
      const r = a * t + n;
      if (o[r]) continue;
      let l = 0, c = 0, d = 0, u = 0, p = 0;
      for (let M = -1; M <= 1; M++)
        for (let S = -1; S <= 1; S++) {
          const P = n + S, y = a + M;
          if (P < 0 || y < 0 || P >= t || y >= s) continue;
          const f = y * t + P;
          o[f] && (l += e[f * 4], c += e[f * 4 + 1], d += e[f * 4 + 2], u += e[f * 4 + 3], p++);
        }
      const w = r * 4;
      p > 0 ? (e[w] = Math.round(l / p), e[w + 1] = Math.round(c / p), e[w + 2] = Math.round(d / p), e[w + 3] = Math.round(u / p)) : e[w] = e[w + 1] = e[w + 2] = e[w + 3] = 0;
    }
  i.texture.needsUpdate = !0;
}
function Yi(i, t, s) {
  i.userData.tileLight = !0, i.onBeforeCompile = (e) => {
    e.uniforms.uTileLight = t.uTileLight, e.uniforms.uTileSize = t.uTileSize, s && (e.uniforms.uWallOcclusion = s.uWallOcclusion, e.uniforms.uWallOcclusionStrength = s.uWallOcclusionStrength), e.vertexShader = e.vertexShader.replace("#include <common>", `#include <common>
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
    ), e.fragmentShader = e.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D uTileLight;
uniform vec2 uTileSize;
varying vec2 vTileUv;`).replace(
      "#include <color_fragment>",
      `#include <color_fragment>
  diffuseColor.rgb *= texture2D(uTileLight, vTileUv).rgb * ${qs.toFixed(1)};`
    ), s && (e.fragmentShader = e.fragmentShader.replace("#include <common>", `#include <common>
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
  }, i.customProgramCacheKey = () => s ? "tileLight-wallAO-v1" : "tileLight";
}
function nh(i) {
  const t = new Float32Array(i * i), s = [
    [0.5, 0.5, 0.46, 0.65],
    [0.34, 0.4, 0.3, 0.42],
    [0.66, 0.58, 0.3, 0.42]
  ];
  for (let e = 0; e < i; e++)
    for (let o = 0; o < i; o++) {
      const a = (o + 0.5) / i, n = (e + 0.5) / i;
      let r = 0;
      for (const [d, u, p, w] of s) {
        const M = Math.hypot(a - d, n - u) / p;
        if (M < 1) {
          const S = 1 - M;
          r = r + w * S * S * (1 - r);
        }
      }
      const l = Math.hypot(a - 0.5, n - 0.5) * 2, c = l >= 1 ? 0 : 1 - l * l * (3 - 2 * l);
      t[e * i + o] = r * c;
    }
  return t;
}
function rh(i, t) {
  const s = new Float32Array(i * t);
  for (let e = 0; e < t; e++) {
    const o = (e + 0.5) / t, a = Math.max(0, 1 - o / 0.95);
    for (let n = 0; n < i; n++) {
      const r = (n + 0.5) / i, l = Math.min(r, 1 - r) / 0.12, c = l >= 1 ? 1 : l * l * (3 - 2 * l);
      s[e * i + n] = a * a * c;
    }
  }
  return s;
}
function yi(i, t, s, e) {
  const o = new Uint8Array(t * s * 4);
  for (let n = 0; n < t * s; n++) {
    const r = Math.round(Math.max(0, Math.min(1, i[n])) * 255);
    o[n * 4] = o[n * 4 + 1] = o[n * 4 + 2] = e ? r : 255, o[n * 4 + 3] = e ? 255 : r;
  }
  const a = new h.DataTexture(o, t, s, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = h.LinearFilter, a.minFilter = h.LinearFilter, a.generateMipmaps = !1, a.needsUpdate = !0, a;
}
const xe = 4, Ki = 0.75, qi = 3, As = 3;
var Me = /* @__PURE__ */ ((i) => (i[i.Unknown = 0] = "Unknown", i[i.Ground = 1] = "Ground", i[i.Solid = 2] = "Solid", i[i.Wall = 3] = "Wall", i[i.Water = 4] = "Water", i))(Me || {});
function lh(i, t) {
  const s = i * xe, e = t * xe, o = new Uint8Array(s * e * 4), a = new h.DataTexture(o, s, e, h.RGBAFormat, h.UnsignedByteType);
  return a.magFilter = a.minFilter = h.LinearFilter, a.wrapS = a.wrapT = h.ClampToEdgeWrapping, a.generateMipmaps = !1, a.colorSpace = h.NoColorSpace, a.needsUpdate = !0, { width: i, height: t, kinds: new Uint8Array(i * t), presets: new Uint8Array(i * t).fill(255), data: o, texture: a, baked: !1 };
}
const Yo = (i) => Math.max(0, Math.min(255, Math.round((i + Ki) / qi * 255))), Ko = (i, t, s, e) => Math.hypot(Math.max(0, Math.abs(i - s) - 0.5), Math.max(0, Math.abs(t - e) - 0.5));
function hh(i, t, s) {
  const { width: e, height: o, kinds: a, data: n } = i;
  let r = !i.baked;
  for (let u = 0; u < a.length; u++) {
    const p = t(u);
    a[u] !== p && (a[u] = p, r = !0), i.presets[u] !== s[u] && (i.presets[u] = s[u], r = !0);
  }
  if (!r) return !1;
  i.baked = !0;
  const l = [], c = [], d = e * xe * 4;
  for (let u = 0; u < o; u++) for (let p = 0; p < e; p++) {
    const w = a[u * e + p];
    l.length = c.length = 0;
    let M = w === 4;
    for (let y = -1; !M && y <= 1; y++) for (let f = -1; f <= 1; f++) {
      const v = p + f, A = u + y;
      v >= 0 && A >= 0 && v < e && A < o && a[A * e + v] === 4 && (M = !0);
    }
    const S = w === 3 ? 255 : 0, P = w === 1 || w === 2 || w === 3;
    if (M)
      for (let y = -As; y <= As; y++) for (let f = -As; f <= As; f++) {
        const v = p + f, A = u + y;
        if (v < 0 || A < 0 || v >= e || A >= o) continue;
        const W = A * e + v, g = a[W];
        g === 4 ? Math.abs(f) <= 1 && Math.abs(y) <= 1 && c.push(v, A, i.presets[W]) : g !== 0 && l.push(v, A, g);
      }
    for (let y = 0; y < xe; y++) for (let f = 0; f < xe; f++) {
      const v = (u * xe + y) * d + (p * xe + f) * 4;
      if (!M) {
        n[v] = n[v + 1] = 0, n[v + 2] = S, n[v + 3] = 0;
        continue;
      }
      const A = p - 0.5 + (f + 0.5) / xe, W = u - 0.5 + (y + 0.5) / xe;
      let g = 1 / 0, I = 0;
      for (let R = 0; R < c.length; R += 3) {
        const H = Ko(A, W, c[R], c[R + 1]);
        H < g && (g = H, I = c[R + 2]);
      }
      let C = qi - Ki, D = C;
      for (let R = 0; R < l.length; R += 3) {
        const H = Ko(A, W, l[R], l[R + 1]);
        H < C && (C = H), l[R + 2] === 1 && H < D && (D = H);
      }
      P && (C = -g), w === 1 && (D = -g), n[v] = Yo(C), n[v + 1] = Yo(D), n[v + 2] = S, n[v + 3] = Math.round((Math.min(7, I) + 0.5) / 8 * 255);
    }
  }
  return i.texture.needsUpdate = !0, !0;
}
const Ie = 16;
class ch {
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
  add(t, s, e, o = 0, a = 0) {
    if (!(e > 0) || !Number.isFinite(t + s)) return;
    const n = Math.min(1.4, e), r = this.uniforms.uWaterRings.value;
    let l = this.count;
    if (l >= Ie) {
      l = 0;
      for (let u = 1; u < Ie; u++) r[u].w * (1 - r[u].z) < r[l].w * (1 - r[l].z) && (l = u);
    } else this.uniforms.uWaterRingCount.value++;
    r[l].set(t, s, 0, n);
    const c = Math.hypot(o, a), d = c > 1e-4 ? 0.8 / c : 0;
    this.uniforms.uWaterRingDirs.value[l].set(o * d, a * d, 0.3 + n * 1.05, 0), this.life[l] = 1.1 + n * 1.3;
  }
  step(t) {
    const s = this.uniforms.uWaterRings.value, e = this.uniforms.uWaterRingDirs.value;
    for (let o = 0; o < this.count; o++) {
      if (s[o].z += t / this.life[o], s[o].z < 1) continue;
      const a = --this.uniforms.uWaterRingCount.value;
      s[o].copy(s[a]), e[o].copy(e[a]), this.life[o] = this.life[a], o--;
    }
  }
  /** Drop rings the viewer may no longer see. */
  keep(t) {
    const s = this.uniforms.uWaterRings.value;
    for (let e = 0; e < this.count; e++) t(s[e].x, s[e].y) || (s[e].z = 1);
    this.step(0);
  }
  clear() {
    this.uniforms.uWaterRingCount.value = 0;
  }
}
const ai = ["sewer", "crypt", "spring", "flooded", "deep", "corrupt"], a0 = {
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
}, dh = 26;
function uh(i, t, s, e) {
  return i.eclipse || i.region === "halls" || e === "ritual" || s?.feature === "ritual" || s?.kind === "cursed_vault" ? "corrupt" : s?.kind === "garden" || s?.feature === "sanctuary" ? "spring" : e === "burial" || s?.feature === "crypt" ? "crypt" : i.modifier === "flooded" || s?.feature === "flooded" ? "flooded" : i.region === "sewers" ? "sewer" : t >= dh ? "deep" : i.region === "prison" ? "crypt" : i.region === "caves" ? "spring" : "deep";
}
function ph(i, t, s) {
  const { width: e, height: o, tiles: a } = i, n = new Uint8Array(e * o).fill(255), r = [], l = [];
  for (let c = 0; c < a.length; c++) {
    if (n[c] !== 255 || !t(c)) continue;
    l.length = 0, r.push(c), n[c] = 254;
    const d = /* @__PURE__ */ new Map();
    for (; r.length; ) {
      const S = r.pop();
      l.push(S);
      const P = a[S].roomId;
      P >= 0 && d.set(P, (d.get(P) ?? 0) + 1);
      const y = S % e, f = S / e | 0;
      for (let v = -1; v <= 1; v++) for (let A = -1; A <= 1; A++) {
        const W = y + A, g = f + v;
        if (W < 0 || g < 0 || W >= e || g >= o) continue;
        const I = g * e + W;
        n[I] !== 255 || !t(I) || (n[I] = 254, r.push(I));
      }
    }
    let u = -1, p = 0;
    for (const [S, P] of d) P > p && (p = P, u = S);
    const w = u >= 0 ? i.rooms.find((S) => S.id === u) : void 0, M = ai.indexOf(uh(i, l.length, w, s?.get(u)));
    for (const S of l) n[S] = M;
  }
  return n;
}
const qo = /* @__PURE__ */ new Set([E.Statue, E.Pillar, E.Crystal, E.Mirror]);
function Qo(i, t, s) {
  if (!qo.has(i(t, s))) return !1;
  let e = 0;
  for (const [o, a] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = i(t + o, s + a);
    if (n === E.Water) e++;
    else if (n >= 0 && n !== E.Wall && n !== E.DoorSecret && !qo.has(n)) return !1;
  }
  return e >= 2;
}
function fh() {
  const i = new h.Color(), t = ai.map((s) => a0[s]);
  return {
    uWpDeep: { value: t.map((s) => (i.setHex(s.deep), new h.Vector4(i.r, i.g, i.b, s.turbidity))) },
    uWpFilm: { value: t.map((s) => (i.setHex(s.film), new h.Vector4(i.r, i.g, i.b, s.filmCover))) },
    uWpMotion: { value: t.map((s) => new h.Vector4(s.wave, s.speed, s.roughness, s.caustics)) },
    uWpLook: { value: t.map((s) => new h.Vector4(s.opacity, s.sheen, s.foam, s.glow)) },
    uWpGlow: { value: t.map((s) => (i.setHex(s.glowColor), new h.Vector3(i.r, i.g, i.b))) }
  };
}
const te = -0.085;
function mh(i) {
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
function gh(i, t, s) {
  const e = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.2, metalness: 0 });
  Yi(e, t, s);
  const o = e.onBeforeCompile, a = fh(), n = ai.length;
  return e.onBeforeCompile = (r, l) => {
    o.call(e, r, l), Object.assign(r.uniforms, i, a), r.vertexShader = r.vertexShader.replace("#include <common>", `#include <common>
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
  }, e.customProgramCacheKey = () => `${s ? "tileLight-water-wallAO" : "tileLight-water"}-v5`, e;
}
function wh(i, t) {
  const s = i.onBeforeCompile, e = i.customProgramCacheKey();
  i.onBeforeCompile = (o, a) => {
    s.call(i, o, a), o.uniforms.uWaterField = t.uWaterField, o.uniforms.uWaterReflection = t.uWaterReflection, o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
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
  }, i.customProgramCacheKey = () => `${e}-wet-v1`;
}
const Rs = 7;
function yh() {
  const i = [], t = [], s = [], e = [[-0.03, -6e-3, 0], [0, -0.016, 1], [0.025, -0.24, 1]];
  for (const [n, r, l] of e) for (let c = 0; c <= Rs; c++)
    i.push((c / Rs - 0.5) * 1.1, r, n), t.push(l);
  const o = Rs + 1;
  for (let n = 0; n < 2; n++) for (let r = 0; r < Rs; r++) {
    const l = n * o + r, c = l + 1, d = l + o, u = d + 1;
    s.push(l, d, c, c, d, u);
  }
  const a = new h.BufferGeometry();
  return a.setAttribute("position", new h.Float32BufferAttribute(i, 3)), a.setAttribute("bankReach", new h.Float32BufferAttribute(t, 1)), a.setIndex(s), a.computeVertexNormals(), a.boundingSphere = new h.Sphere(new h.Vector3(0, -0.1, 0.05), 0.65), a;
}
function Mh(i, t) {
  const s = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.5, metalness: 0, flatShading: !0 });
  Yi(s, t);
  const e = s.onBeforeCompile, o = { value: i };
  return s.onBeforeCompile = (a, n) => {
    e.call(s, a, n), a.uniforms.uBankStone = o, a.vertexShader = a.vertexShader.replace("#include <common>", `#include <common>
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
  }, s.customProgramCacheKey = () => "water-bank-v1", s;
}
function xh(i, t) {
  i.onBeforeCompile = (s) => {
    s.uniforms.uWaterTime = t, s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
varying vec2 vFoamXZ;`).replace("#include <project_vertex>", `#include <project_vertex>
        {
          vec4 fw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            fw = instanceMatrix * fw;
          #endif
          vFoamXZ = (modelMatrix * fw).xz;
        }`), s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform float uWaterTime;
varying vec2 vFoamXZ;`).replace("#include <alphamap_fragment>", `#include <alphamap_fragment>
        float foamLap = sin(dot(vFoamXZ, vec2(7.3, 5.1)) + uWaterTime * 1.3) * sin(dot(vFoamXZ, vec2(-4.7, 9.2)) - uWaterTime * 0.9);
        diffuseColor.a *= smoothstep(-0.35, 0.6, foamLap);`);
  }, i.customProgramCacheKey = () => "shore-lapping-foam-v1";
}
let we = null, De = null;
function Zo() {
  if (we) return we;
  const i = 64, t = new Uint8Array(i * i * 4), s = [[8, 0, 22], [19, 30, 26], [31, 8, 16], [40, 40, 20], [53, 18, 28]];
  for (let e = 0; e < i; e++) for (let o = 0; o < i; o++) {
    let a = 0;
    for (const [r, l, c] of s) {
      const d = (e - l + i) % i;
      if (d > c) continue;
      const u = Math.sin(e / i * Math.PI * 2) * 1.6;
      a = Math.max(a, Math.max(0, 1 - Math.abs(o - r - u) / 2) * Math.sin(d / c * Math.PI));
    }
    const n = (e * i + o) * 4;
    t[n] = t[n + 1] = t[n + 2] = 255, t[n + 3] = Math.round(a * 255);
  }
  return we = new h.DataTexture(t, i, i), we.wrapS = we.wrapT = h.RepeatWrapping, we.magFilter = we.minFilter = h.LinearFilter, we.needsUpdate = !0, we;
}
function n0() {
  if (De) return De;
  const i = 64, t = new Uint8Array(i * i * 4);
  for (let s = 0; s < i; s++) for (let e = 0; e < i; e++) {
    const o = Math.hypot(e - 31.5, s - 31.5) / 32, a = (s * i + e) * 4;
    t[a] = t[a + 1] = t[a + 2] = 255, t[a + 3] = Math.round(Math.max(0, 1 - o) ** 2 * 255);
  }
  return De = new h.DataTexture(t, i, i), De.magFilter = De.minFilter = h.LinearFilter, De.needsUpdate = !0, De;
}
function bh(i, t, s) {
  const e = new h.Group();
  e.add(ja());
  const o = ut("watcher_gilt", () => new h.MeshStandardMaterial({ color: 14263868, emissive: 5913096, emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.34 })), a = ut(`watcher_eye_${s}`, () => new h.MeshBasicMaterial({ color: s ? 4930076 : 16773296 })), n = new h.Box3().setFromObject(e).max.y, r = new h.Group(), l = new h.Mesh(new V(0.26, 0.3, 0.09), o);
  l.position.z = 0.15;
  const c = new h.Mesh(new h.TorusGeometry(0.19, 0.022, 6, 20), o);
  c.position.set(0, 0.1, -0.02), r.add(l, c);
  for (const d of [-1, 1]) {
    const u = new h.Mesh(new V(0.065, 0.035, 0.03), a);
    u.position.set(d * 0.062, 0.035, 0.205), r.add(u);
  }
  return r.position.y = n - 0.14, e.add(r), e.rotation.y = Math.atan2(i, t), oe(e);
}
const Qs = (i, t) => new h.PlaneGeometry(i, t).rotateX(-Math.PI / 2);
class Sh {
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
      const s = t;
      s.geometry.dispose(), s.material.dispose(), s.dispose();
    }
    this.sig = "", this.foamMat = this.haloMat = this.gazeMat = null;
  }
  sync(t) {
    const s = t.works;
    if (!s) {
      this.sig && this.clear();
      return;
    }
    const e = t.width, o = (u) => t.tiles[u]?.explored, a = (s.flow ?? []).filter(([u]) => t.tiles[u]?.visible && En(t, u % e, Math.floor(u / e))), n = On(t).filter(o), r = n.length ? t.tiles.reduce((u, p, w) => p.visible ? u * 31 + w | 0 : u, 7) : 0, l = [...new Set((s.watchers ?? []).filter((u) => u.seen && !u.rest).flatMap((u) => Wn(t, u)))].filter((u) => t.tiles[u].visible), c = `${t.seed}:${t.depth}|${a.map(([u, p]) => `${u}>${p}`).join()}|${n.join()}:${r}|${l.join()}`;
    if (c === this.sig) return;
    this.clear(), this.sig = c;
    const d = new h.Object3D();
    if (a.length) {
      this.foamMat = new h.MeshBasicMaterial({ map: Zo(), color: 12902107, transparent: !0, opacity: 0.34, depthWrite: !1 });
      const u = new h.InstancedMesh(Qs(1, 1), this.foamMat, a.length);
      a.forEach(([p, w], M) => {
        d.position.set(p % e, te + 0.012, Math.floor(p / e)), d.rotation.y = Math.atan2(-(w % e - p % e), -(Math.floor(w / e) - Math.floor(p / e))), d.scale.setScalar(1), d.updateMatrix(), u.setMatrixAt(M, d.matrix);
      }), this.add(u, "flow");
    }
    if (n.length) {
      const u = /* @__PURE__ */ new Map();
      for (const p of n) {
        const w = p % e, M = Math.floor(p / e);
        for (let S = Math.max(0, M - Oe); S <= Math.min(t.height - 1, M + Oe); S++)
          for (let P = Math.max(0, w - Oe); P <= Math.min(e - 1, w + Oe); P++) {
            const y = S * e + P, f = 1 - Math.hypot(P - w, S - M) / (Oe + 0.5);
            f <= 0 || !t.tiles[y].visible || Vn(t.tiles[y].type) || !Nn(t, w, M, P, S, Oe + 1) || u.set(y, Math.max(u.get(y) ?? 0, f));
          }
      }
      if (u.size) {
        this.haloMat = new h.MeshBasicMaterial({ map: n0(), transparent: !0, opacity: 0.4, depthWrite: !1, blending: h.AdditiveBlending });
        const p = new h.InstancedMesh(Qs(1.9, 1.9), this.haloMat, u.size), w = new h.Color();
        let M = 0;
        for (const [S, P] of u)
          d.position.set(S % e, 0.035, Math.floor(S / e)), d.rotation.y = 0, d.updateMatrix(), p.setMatrixAt(M, d.matrix), p.setColorAt(M++, w.setHex(6012904).multiplyScalar(P));
        this.add(p, "glow");
      }
    }
    if (l.length) {
      this.gazeMat = new h.MeshBasicMaterial({ color: 16106577, transparent: !0, opacity: 0.24, depthWrite: !1 });
      const u = new h.InstancedMesh(Qs(0.86, 0.86), this.gazeMat, l.length);
      l.forEach((p, w) => {
        d.position.set(p % e, 0.03, Math.floor(p / e)), d.rotation.y = 0, d.updateMatrix(), u.setMatrixAt(w, d.matrix);
      }), this.add(u, "gaze");
    }
  }
  add(t, s) {
    t.name = `works_${s}`, t.frustumCulled = !1, t.renderOrder = 2, this.group.add(t);
  }
  tick(t, s) {
    s || (this.foamMat && (Zo().offset.y = t * 0.45 % 1), this.haloMat && (this.haloMat.opacity = 0.4 + Math.sin(t * 1.7) * 0.07), this.gazeMat && (this.gazeMat.opacity = 0.24 + Math.sin(t * 2.1) * 0.06));
  }
}
const xs = () => ut("gate_iron", () => new h.MeshStandardMaterial({ color: 4937059, metalness: 0.75, roughness: 0.46 })), Jo = () => ut("winch_oak", () => new h.MeshStandardMaterial({ color: 5979428, roughness: 0.86 }));
function vh(i) {
  const t = new h.Group();
  for (const n of [-1, 1]) {
    const r = new h.Mesh(new V(0.1, 0.62, 0.3), Jo());
    r.position.set(n * 0.26, 0.31, 0), t.add(r);
  }
  const s = new h.Mesh(new Z(i === "ready" ? 0.17 : 0.11, i === "ready" ? 0.17 : 0.11, 0.42, 12), xs());
  s.rotation.z = Math.PI / 2, s.position.y = 0.5;
  const e = new h.Mesh(new V(0.05, 0.3, 0.05), xs());
  e.position.set(0.36, i === "ready" ? 0.62 : 0.38, 0);
  const o = new h.Mesh(new Z(0.03, 0.03, 0.16, 8), Jo());
  o.rotation.z = Math.PI / 2, o.position.set(0.43, i === "ready" ? 0.76 : 0.24, 0);
  const a = new h.Mesh(new V(0.12, 0.2, 0.02), ut(`winch_rag_${i === "ready"}`, () => new h.MeshStandardMaterial({ color: i === "ready" ? 11813167 : 5722958, roughness: 0.95 })));
  return a.position.set(-0.26, 0.56, 0.17), t.add(s, e, o, a), oe(t);
}
function Ph(i) {
  const t = new h.Group(), s = i ? 0 : 1.02;
  for (let e = -2; e <= 2; e++) {
    const o = new h.Mesh(new V(0.055, i ? 1.12 : 0.2, 0.055), xs());
    o.position.set(e * 0.19, i ? 0.56 : s + 0.1, 0);
    const a = new h.Mesh(new h.ConeGeometry(0.045, 0.12, 4).rotateX(Math.PI), xs());
    a.position.set(e * 0.19, i ? 0.02 : s - 0.04, 0), t.add(o, a);
  }
  for (const e of i ? [0.3, 0.66, 1.02] : [s + 0.12]) {
    const o = new h.Mesh(new V(0.94, 0.06, 0.08), xs());
    o.position.y = e, t.add(o);
  }
  return oe(t);
}
function kh(i, t, s) {
  const e = new h.Group(), o = t ? 0 : i === 1 ? 2 : i === 2 ? 1 : 0, a = ut("vent_lip", () => new h.MeshStandardMaterial({ color: 1643539, roughness: 0.95 })), n = ut(`vent_core_${t ? "ice" : o}`, () => new h.MeshBasicMaterial({ color: t ? 13626108 : [4855306, 12730636, 16747050][o] }));
  let r = -0.5, l = (s * 7 % 5 - 2) * 0.05;
  for (let c = 0; c < 7; c++) {
    const d = r + 0.14285714285714285, u = (s * (c + 3) * 13 % 7 - 3) * 0.04, p = Math.hypot(d - r, u - l) + 0.04, w = -Math.atan2(u - l, d - r);
    for (const [M, S, P] of [[a, 0.13, 0.012], [n, 0.035 + o * 0.012, 0.018]]) {
      const y = new h.Mesh(new h.BoxGeometry(p, 0.012, S), M);
      y.position.set((r + d) / 2, P, (l + u) / 2), y.rotation.y = w, e.add(y);
    }
    r = d, l = u;
  }
  if (o) {
    const c = new h.Mesh(Qs(1.5, 1.5), ut(`vent_glow_${o}`, () => new h.MeshBasicMaterial({ map: n0(), color: 16738847, transparent: !0, opacity: o === 2 ? 0.85 : 0.45, depthWrite: !1, blending: h.AdditiveBlending })));
    c.position.y = 0.04, e.add(c);
  }
  return e;
}
function Ih(i, t, s) {
  const e = (o, a) => {
    const n = i.tiles[a * i.width + o]?.type;
    return n === E.Wall || n === E.IronBars || n === E.Pillar || n === E.Void;
  };
  return e(t - 1, s) || e(t + 1, s);
}
const qe = (i) => i === E.Ice ? E.Water : i;
function ds(i) {
  return i === E.Wall || i === E.DoorSecret ? 1 : i === E.Water || i === E.Ice ? 2 : i === E.Lava ? 4 : i === E.Void || i === E.Chasm || i < 0 ? 0 : 8;
}
function Ch(i, t) {
  if (!i || typeof i != "object") return [];
  const s = i;
  if (s.version !== 1 || s.runSeed !== t.config.seed || s.viewerId !== t.hero.id || !Array.isArray(s.floors)) return [];
  const e = [], o = /* @__PURE__ */ new Set();
  for (const a of s.floors) {
    if (!a || !Number.isInteger(a.depth) || o.has(a.depth)) continue;
    const n = t.floors[a.depth];
    if (!n || n.seed !== a.seed || n.width !== a.width || n.height !== a.height || !Number.isInteger(n.width) || !Number.isInteger(n.height) || n.width <= 0 || n.height <= 0 || !Array.isArray(n.tiles) || n.tiles.length !== n.width * n.height || !Array.isArray(a.types) || a.types.length !== n.tiles.length) continue;
    const r = Array.from(a.types, (p, w) => n.tiles[w]?.explored && Number.isInteger(p) && p > 0 && p <= E.SealedDoor + 1 ? p : 0), l = [], c = /* @__PURE__ */ new Set();
    if (Array.isArray(a.depths) && a.depths.length <= n.tiles.length) for (const p of a.depths) {
      if (!Array.isArray(p) || p.length !== 2) continue;
      const [w, M] = p;
      !Number.isInteger(w) || w < 0 || w >= r.length || c.has(w) || r[w] !== E.Water + 1 || typeof M != "number" || !Number.isFinite(M) || M < 0 || M > 1 || (c.add(w), l.push([w, M]));
    }
    const d = [], u = /* @__PURE__ */ new Set();
    if (Array.isArray(a.shores) && a.shores.length <= n.tiles.length * 4) for (const p of a.shores) {
      if (!Array.isArray(p) || p.length !== 3) continue;
      const [w, M, S] = p;
      if (!Number.isInteger(w) || !Number.isInteger(M) || w < 0 || M < 0 || w >= r.length || M >= r.length || !r[w] || !r[M] || typeof S != "boolean" || Math.abs(w % n.width - M % n.width) + Math.abs(Math.floor(w / n.width) - Math.floor(M / n.width)) !== 1) continue;
      const P = `${w}:${M}`;
      u.has(P) || (u.add(P), d.push([w, M, S]));
    }
    e.push({ depth: n.depth, seed: n.seed, width: n.width, height: n.height, types: r, depths: l, shores: d }), o.add(a.depth);
  }
  return e;
}
function Th(i, t, s) {
  if (!i?.explored || !t?.explored) return !1;
  const e = qe(i.type) === E.Water || i.type === E.Lava, o = qe(t.type) !== E.Water && t.type !== E.Lava && t.type !== E.Wall && t.type !== E.DoorSecret && t.type !== E.Void;
  return i.visible && !e || t.visible && !o ? !1 : !i.visible || !t.visible ? s : e && o;
}
function _h(i, t) {
  if (t.length !== i.tiles.length) throw new Error("Water observation dimensions do not match the floor");
  for (let s = 0; s < t.length; s++) {
    const e = i.tiles[s];
    e?.explored ? e.visible && (t[s] = qe(e.type) === E.Water ? 2 : 1) : t[s] = 0;
  }
}
const zh = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function Dh(i, t, s, e, o) {
  let a = 0;
  for (const [n, r] of zh) {
    const l = e + n, c = o + r;
    l >= 0 && c >= 0 && l < t && c < s && i[c * t + l] === 2 && a++;
  }
  return a >= 4 ? 1 : a === 3 ? 0.6 : a === 2 ? 0.2 : 0;
}
function Gh(i, t, s = 0) {
  return i?.explored ? i.visible ? i.waterDepth === void 0 ? Number.isFinite(s) ? Math.max(0, Math.min(1, s)) : 0 : typeof i.waterDepth == "number" && Number.isFinite(i.waterDepth) && i.waterDepth > 1 ? 1 : 0 : t : 0;
}
class ta {
  constructor(t, s = !0) {
    x(this, "ext");
    x(this, "active", null);
    x(this, "pending", []);
    x(this, "values", []);
    x(this, "lastStart", -1 / 0);
    x(this, "lastPoll", -1 / 0);
    this.gl = t, this.ext = s ? t.getExtension("EXT_disjoint_timer_query_webgl2") : null;
  }
  lost() {
    return !!this.gl.isContextLost?.();
  }
  get supported() {
    return this.ext !== null;
  }
  get averageMs() {
    return this.values.length ? this.values.reduce((t, s) => t + s, 0) / this.values.length : null;
  }
  /** Poll without waiting for the GPU, and start at most four bounded queries per second. */
  begin(t) {
    if (!this.ext || this.lost() || (t - this.lastPoll >= 250 && (this.poll(), this.lastPoll = t), this.active || this.pending.length >= 4 || t - this.lastStart < 250)) return;
    const s = this.gl.createQuery();
    s && (this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, s), this.active = s, this.lastStart = t);
  }
  end() {
    !this.ext || !this.active || (this.lost() || this.gl.endQuery(this.ext.TIME_ELAPSED_EXT), this.pending.push(this.active), this.active = null);
  }
  poll() {
    if (!this.ext || this.lost()) return;
    if (this.gl.getParameter(this.ext.GPU_DISJOINT_EXT)) {
      for (const s of this.pending) this.gl.deleteQuery(s);
      this.pending = [], this.values = [];
      return;
    }
    const t = [];
    for (const s of this.pending) {
      if (!this.gl.getQueryParameter(s, this.gl.QUERY_RESULT_AVAILABLE)) {
        t.push(s);
        continue;
      }
      const e = Number(this.gl.getQueryParameter(s, this.gl.QUERY_RESULT));
      this.gl.deleteQuery(s), Number.isFinite(e) && e >= 0 && this.values.push(e / 1e6);
    }
    this.pending = t, this.values.length > 30 && this.values.splice(0, this.values.length - 30);
  }
  /** Discard old samples when the workload changes or a context is lost. */
  reset() {
    const t = this.lost();
    if (this.active && this.ext && (t || (this.gl.endQuery(this.ext.TIME_ELAPSED_EXT), this.gl.deleteQuery(this.active)), this.active = null), !t)
      for (const s of this.pending) this.gl.deleteQuery(s);
    this.pending = [], this.values = [], this.lastStart = this.lastPoll = -1 / 0;
  }
  dispose() {
    this.reset();
  }
}
const r0 = 10;
function Ah(i, t) {
  const s = new Uint8Array(i * t * 4), e = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return e.magFilter = e.minFilter = h.NearestFilter, e.wrapS = e.wrapT = h.ClampToEdgeWrapping, e.generateMipmaps = !1, e.colorSpace = h.NoColorSpace, e.needsUpdate = !0, { width: i, height: t, data: s, texture: e };
}
function Rh(i, t, s, e) {
  if (e && e.length !== t.tiles.length) throw new Error("Visual topology dimensions do not match the floor");
  i.data.fill(0), s.slice(0, r0).forEach((o, a) => {
    if (!o || o.x < 0 || o.y < 0 || o.x >= t.width || o.y >= t.height) return;
    const n = a < 2 ? 11 : 9, r = Ui(t, o.x, o.y, n, (d, u, p) => e ? e[p * t.width + u] !== 1 : Xi(d)), l = Math.floor(a / 8), c = 1 << a % 8;
    for (const d of r) i.data[d * 4 + l] |= c;
  }), i.texture.needsUpdate = !0;
}
const Bi = /* @__PURE__ */ new WeakMap(), Mi = /* @__PURE__ */ new WeakSet(), ea = /* @__PURE__ */ new WeakMap();
function Fh(i, t, s) {
  if (!i.isMeshStandardMaterial) return;
  const e = ea.get(i);
  if (e && i.onBeforeCompile === e.compile && i.onBeforeRender === e.beforeRender) return;
  const o = e && i.onBeforeCompile === e.compile ? e.originalCompile : i.onBeforeCompile, a = e && i.onBeforeRender === e.beforeRender ? e.originalRender : i.onBeforeRender, n = i.customProgramCacheKey(), r = n.endsWith("|point-mask-v2") ? n.slice(0, -14) : n, l = Mi.has(i.onBeforeCompile) || n.endsWith("|point-mask-v2"), c = e && n === `${e.originalKey}|point-mask-v2` ? e.originalKey : l ? r : n, d = {
    uPointMask: { value: null },
    uPointMaskSize: { value: new h.Vector2(1, 1) },
    uPointMaskEnabled: { value: 0 },
    uVision: { value: null },
    uVisionEnabled: { value: 0 },
    uMemTint: { value: new h.Vector3(0.16, 0.18, 0.21) },
    uVoidColor: { value: new h.Color(856858) }
  }, u = (M, S) => {
    const P = Bi.get(M), y = P?.scene === S && !!P.texture;
    d.uPointMask.value = y ? P.texture : null, y && d.uPointMaskSize.value.copy(P.size), d.uPointMaskEnabled.value = y ? 1 : 0;
    const f = y ? P.vision : null;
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
    const P = h.ShaderChunk.lights_fragment_begin.replace(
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
      #if UNROLLED_LOOP_INDEX < ${r0}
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
        uniform vec3 uVoidColor;`).replace("#include <lights_fragment_begin>", P).replace("#include <opaque_fragment>", `if (uVisionEnabled > 0.5) {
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
  }, w = function(M, S, P, y, f, v) {
    a.call(i, M, S, P, y, f, v), u(M, S);
  };
  Mi.add(p), Mi.add(w), i.onBeforeCompile = p, i.onBeforeRender = w, i.customProgramCacheKey = () => `${c}|point-mask-v2`, ea.set(i, { compile: p, beforeRender: w, originalCompile: o, originalRender: a, originalKey: c }), u(t, s), i.needsUpdate = !0;
}
class Lh {
  /** onMaterial runs for every material drawn in this scene, before the mask patch (e.g. metal reflections). */
  constructor(t, s, e) {
    x(this, "mask", null);
    x(this, "key", "");
    x(this, "context");
    x(this, "originalRender");
    this.renderer = t, this.context = { scene: s, texture: null, size: new h.Vector2(1, 1), vision: { texture: null, memTint: new h.Vector3(0.16, 0.18, 0.21), voidColor: new h.Color(856858) } }, Bi.set(t, this.context), this.originalRender = t.renderBufferDirect;
    const o = this.originalRender;
    t.renderBufferDirect = function(a, n, r, l, c, d) {
      n === s && (e?.(l), Fh(l, t, s)), o.call(t, a, n, r, l, c, d);
    };
  }
  update(t, s, e, o, a) {
    const n = `${o}|${s.x},${s.y}|${e.map((r) => r ? `${r.x},${r.y}` : "-").join(";")}`;
    this.key === n && this.mask || ((!this.mask || this.mask.width !== t.width || this.mask.height !== t.height) && (this.mask?.texture.dispose(), this.mask = Ah(t.width, t.height), this.context.texture = this.mask.texture, this.context.size.set(t.width, t.height)), this.key = n, Rh(this.mask, t, [s, s, ...e], a));
  }
  /** Hand the vision field (or null to switch it off) and its look to every patched material. */
  setVision(t, s, e) {
    this.context.vision.texture = t, s && this.context.vision.memTint.copy(s), e && this.context.vision.voidColor.copy(e);
  }
  dispose() {
    this.renderer.renderBufferDirect = this.originalRender, Bi.delete(this.renderer), this.mask?.texture.dispose(), this.mask = null;
  }
}
const sa = 7, Fs = 8;
function Bh(i) {
  const { hero: t, floor: s, foes: e, maxLean: o } = i;
  if (o <= 0) return { x: 0, z: 0 };
  const a = (p, w) => p >= 0 && w >= 0 && p < s.width && w < s.height && !!s.tiles[w * s.width + p]?.visible;
  let n = 0, r = 0, l = 0;
  for (const p of e) {
    if (p.hp <= 0 || p.isAlly || p.aiState === "sleeping") continue;
    const w = Math.max(Math.abs(p.x - t.x), Math.abs(p.y - t.y));
    w === 0 || w > sa || !a(p.x, p.y) || (n += p.x - t.x, r += p.y - t.y, l++);
  }
  let c, d;
  if (l > 0)
    c = n / l * 0.5, d = r / l * 0.5;
  else if (i.rangedTarget && a(i.rangedTarget.x, i.rangedTarget.y)) {
    const p = i.rangedTarget.x - t.x, w = i.rangedTarget.y - t.y, M = Math.hypot(p, w);
    M > 0 && M <= sa + 4 ? (c = p * 0.28, d = w * 0.28) : (c = 0, d = 0);
  } else {
    let p = t.x, w = t.x, M = t.y, S = t.y;
    for (let y = t.y - Fs; y <= t.y + Fs; y++)
      for (let f = t.x - Fs; f <= t.x + Fs; f++) {
        if (!a(f, y)) continue;
        const v = s.tiles[y * s.width + f];
        i.solid.has(v.type) || (f < p && (p = f), f > w && (w = f), y < M && (M = y), y > S && (S = y));
      }
    if (c = ((p + w) / 2 - t.x) * 0.4, d = ((M + S) / 2 - t.y) * 0.4, i.doorTypes && i.doorTypes.size > 0) {
      let y = 0, f = 0, v = 0;
      for (let A = t.y - 2; A <= t.y + 2; A++)
        for (let W = t.x - 2; W <= t.x + 2; W++) {
          if (W === t.x && A === t.y || !a(W, A)) continue;
          const g = s.tiles[A * s.width + W];
          i.doorTypes.has(g.type) && (y += W - t.x, f += A - t.y, v++);
        }
      v > 0 && (c += y / v * 0.22, d += f / v * 0.22);
    }
    const P = (i.points ?? []).filter((y) => a(y.x, y.y) && Math.max(Math.abs(y.x - t.x), Math.abs(y.y - t.y)) <= 5);
    if (P.length) {
      let y = 0, f = 0;
      for (const v of P)
        y += v.x - t.x, f += v.y - t.y;
      c += y / P.length * 0.15, d += f / P.length * 0.15;
    }
  }
  const u = Math.hypot(c, d);
  return u > o && (c *= o / u, d *= o / u), { x: Math.round(c * 4) / 4, z: Math.round(d * 4) / 4 };
}
const xi = { reveal: 5, fade: 1.6, remember: 2.5 }, ia = [0.5, 0.82];
function Eh(i, t) {
  const s = i * t, e = new Uint8Array(s * 4), o = new h.DataTexture(e, i, t, h.RGBAFormat, h.UnsignedByteType);
  return o.magFilter = h.LinearFilter, o.minFilter = h.LinearFilter, o.generateMipmaps = !1, o.wrapS = o.wrapT = h.ClampToEdgeWrapping, o.colorSpace = h.NoColorSpace, o.needsUpdate = !0, {
    width: i,
    height: t,
    data: e,
    texture: o,
    settled: !0,
    vis: new Float32Array(s),
    mem: new Float32Array(s),
    visTarget: new Float32Array(s),
    memTarget: new Float32Array(s)
  };
}
function Oh(i, t, s, e = [], o = !1) {
  const { width: a, height: n, visTarget: r, memTarget: l } = i;
  if (t.width !== a || t.height !== n || s.length !== a * n) throw new Error("Vision field dimensions do not match the floor");
  const c = a * n;
  for (let p = 0; p < c; p++) {
    const w = t.tiles[p];
    l[p] = w?.explored ? 1 : 0, r[p] = w?.visible ? 1 : 0;
  }
  const d = (p) => s[p] !== 2 && s[p] !== 3, u = new Uint8Array(c);
  for (let p = 0; p < n; p++) for (let w = 0; w < a; w++) {
    const M = p * a + w;
    !r[M] || !d(M) || (w > 0 && !r[M - 1] && d(M - 1) || w < a - 1 && !r[M + 1] && d(M + 1) || p > 0 && !r[M - a] && d(M - a) || p < n - 1 && !r[M + a] && d(M + a)) && (u[M] = 1);
  }
  for (let p = 0; p < n; p++) for (let w = 0; w < a; w++) {
    const M = p * a + w;
    u[M] || !r[M] || !d(M) || (w > 0 && u[M - 1] === 1 || w < a - 1 && u[M + 1] === 1 || p > 0 && u[M - a] === 1 || p < n - 1 && u[M + a] === 1) && (u[M] = 2);
  }
  for (let p = 0; p < c; p++) u[p] && (r[p] = ia[u[p] - 1]);
  for (let p = 0; p < n; p++) for (let w = 0; w < a; w++) {
    const M = p * a + w;
    if (!r[M] || d(M)) continue;
    let S = 0, P = !1;
    const y = (f) => {
      r[f] && d(f) && (P = !0, S = Math.max(S, u[f] ? ia[u[f] - 1] : 1));
    };
    w > 0 && y(M - 1), w < a - 1 && y(M + 1), p > 0 && y(M - a), p < n - 1 && y(M + a), P && (r[M] = S);
  }
  for (const p of e) p >= 0 && p < c && t.tiles[p]?.visible && (r[p] = 1);
  if (o) {
    i.vis.set(r), i.mem.set(l), l0(i), i.settled = !0;
    return;
  }
  i.settled = !1;
}
function Wh(i, t, s = xi.fade) {
  if (i.settled) return !1;
  const { vis: e, mem: o, visTarget: a, memTarget: n } = i, r = xi.reveal * t, l = s * t, c = xi.remember * t;
  let d = !1;
  for (let u = 0; u < e.length; u++) {
    const p = a[u];
    let w = e[u];
    w !== p && (w = w < p ? Math.min(p, w + r) : Math.max(p, w - l), e[u] = w, w !== p && (d = !0));
    const M = n[u];
    let S = o[u];
    S !== M && (S = S < M ? Math.min(M, S + c) : M, o[u] = S, S !== M && (d = !0));
  }
  return l0(i), i.settled = !d, !0;
}
function l0(i) {
  const { vis: t, mem: s, data: e } = i;
  for (let o = 0; o < t.length; o++) {
    const a = o * 4;
    e[a] = Math.round(t[o] * 255), e[a + 1] = Math.round(s[o] * 255);
  }
  i.texture.needsUpdate = !0;
}
function Vh(i, t = new h.Vector3()) {
  const s = 0.2 * i;
  return t.set(0.78 * s, 0.88 * s, 1.06 * s);
}
const Nh = 0.5, $h = 0.42, Uh = [118, 86, 54], oa = [66, 62, 60], aa = [20, 24, 31], Hh = [9, 11, 15];
function jh(i) {
  const t = Math.max(-1, Math.min(1, i)), s = (e, o, a) => [
    Math.round(e[0] + (o[0] - e[0]) * a),
    Math.round(e[1] + (o[1] - e[1]) * a),
    Math.round(e[2] + (o[2] - e[2]) * a)
  ];
  return t >= 0.35 ? s(oa, Uh, (t - 0.35) / 0.65) : t >= -0.15 ? s(aa, oa, (t + 0.15) / 0.5) : s(Hh, aa, (t + 1) / 0.85);
}
const be = 16;
function Xh() {
  if (typeof document > "u") return null;
  const i = [];
  for (let s = 0; s < 6; s++) {
    const e = document.createElement("canvas");
    e.width = e.height = be;
    const o = e.getContext("2d");
    if (!o) return null;
    const a = o.createImageData(be, be);
    for (let n = 0; n < be; n++)
      for (let r = 0; r < be; r++) {
        const l = (r + 0.5) / be * 2 - 1, c = 1 - (n + 0.5) / be * 2, d = s === 2 ? [l, 1, -c] : s === 3 ? [l, -1, c] : [1, c, l], u = d[1] / Math.hypot(d[0], d[1], d[2]), p = jh(u), w = (n * be + r) * 4;
        a.data[w] = p[0], a.data[w + 1] = p[1], a.data[w + 2] = p[2], a.data[w + 3] = 255;
      }
    o.putImageData(a, 0, 0), i.push(e);
  }
  const t = new h.CubeTexture(i);
  return t.colorSpace = h.SRGBColorSpace, t.needsUpdate = !0, t;
}
let bi;
function Yh() {
  return bi === void 0 && (bi = Xh()), bi;
}
class Kh {
  constructor(t = Yh) {
    x(this, "owned", /* @__PURE__ */ new WeakSet());
    x(this, "enabled", !0);
    this.texture = t;
  }
  /** Cheap enough to call for every draw: one comparison for non-metals, a WeakSet lookup otherwise. */
  apply(t) {
    const s = t;
    if (!s.isMeshStandardMaterial || s.metalness < Nh || s.envMap && !this.owned.has(s)) return;
    const e = this.enabled ? this.texture() : null;
    s.envMap !== e && (s.envMap = e, s.envMapIntensity = $h, s.needsUpdate = !0, this.owned.add(s));
  }
}
const na = 7, qh = 0.07, ra = { low: 3, medium: 1.5, high: 1, ultra: 0 }, la = new h.Sphere(), Ls = new h.Vector3(), Qh = new h.Vector3(), Zh = new h.Quaternion();
function Jh(i) {
  if (i.isInstancedMesh || i.userData.lodKeep) return 0;
  const t = Array.isArray(i.material) ? i.material : [i.material];
  for (const o of t) {
    if (!o || o.transparent) return 0;
    const a = o.emissive;
    if (a && o.emissiveIntensity > 0 && a.r + a.g + a.b > 0.02) return 0;
  }
  const s = i.geometry;
  if (!s) return 0;
  s.boundingSphere || s.computeBoundingSphere(), la.copy(s.boundingSphere), i.matrixWorld.decompose(Qh, Zh, Ls);
  const e = la.radius * Math.max(Math.abs(Ls.x), Math.abs(Ls.y), Math.abs(Ls.z));
  return e > 0 && e <= qh ? e : 0;
}
function tc(i, t, s) {
  let e = 0;
  return i.traverse((o) => {
    const a = o;
    if (!a.isMesh) return;
    const n = a.layers.isEnabled(na) && !a.layers.isEnabled(0), r = s > 0 ? Jh(a) : 0;
    r > 0 && r * 2 * t < s ? (n || a.layers.set(na), e++) : n && a.layers.set(0);
  }), e;
}
function ec(i, t, s) {
  const e = i;
  if (e.isOrthographicCamera) return s / Math.max(1e-6, (e.top - e.bottom) / e.zoom);
  const o = i, a = Math.max(0.01, o.position.distanceTo(t));
  return s / (2 * Math.tan(h.MathUtils.degToRad(o.fov / 2)) * a / o.zoom);
}
function sc(i) {
  const t = i.format === h.RedFormat ? 1 : i.format === h.RGFormat ? 2 : 4, s = i.type === h.FloatType ? 4 : i.type === h.HalfFloatType ? 2 : 1;
  return t * s;
}
function ic(i) {
  const t = i;
  return t ? [t.width ?? t.videoWidth ?? 0, t.height ?? t.videoHeight ?? 0] : [0, 0];
}
function oc(i) {
  const t = i.isCubeTexture, s = t ? i.image?.[0] : i.image, [e, o] = ic(s);
  if (!e || !o) return 0;
  const a = i.generateMipmaps && i.minFilter !== h.NearestFilter && i.minFilter !== h.LinearFilter ? 4 / 3 : 1;
  return Math.round(e * o * sc(i) * a * (t ? 6 : 1));
}
function ac(i) {
  let t = i.index ? i.index.array.byteLength : 0;
  for (const s in i.attributes) {
    const e = i.attributes[s];
    t += e.isInterleavedBufferAttribute ? e.data.array.byteLength : e.array.byteLength;
  }
  return t;
}
const nc = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "bumpMap", "envMap", "lightMap", "displacementMap"];
function ha(i, t = []) {
  const s = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  let o = 0;
  const a = (l) => {
    const c = l;
    for (const u of nc) {
      const p = c[u];
      p?.isTexture && s.add(p);
    }
    const d = l.uniforms;
    if (d) for (const u in d) {
      const p = d[u]?.value;
      p?.isTexture && s.add(p);
    }
  };
  i.traverse((l) => {
    const c = l;
    c.geometry?.isBufferGeometry && e.add(c.geometry);
    const d = l;
    d.isInstancedMesh && (o += d.instanceMatrix.array.byteLength + (d.instanceColor?.array.byteLength ?? 0));
    const u = c.material;
    Array.isArray(u) ? u.forEach(a) : u && a(u);
  });
  for (const l of t) l?.isTexture && s.add(l);
  let n = 0, r = o;
  for (const l of s) n += oc(l);
  for (const l of e) r += ac(l);
  return { textureBytes: n, geometryBytes: r, textures: s.size, geometries: e.size };
}
function rc(i, t = 4) {
  if (!i) return 0;
  const s = Math.max(1, i.samples || 1);
  return i.width * i.height * t * s;
}
function lc(i, t) {
  const s = new Uint8Array(i * t * 4), e = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return e.magFilter = e.minFilter = h.NearestFilter, e.wrapS = e.wrapT = h.ClampToEdgeWrapping, e.generateMipmaps = !1, e.colorSpace = h.NoColorSpace, e.needsUpdate = !0, { width: i, height: t, data: s, observed: new Uint8Array(i * t), texture: e };
}
function ca(i, t, s) {
  if (i.width !== t.width || i.height !== t.height || s && s.length !== t.tiles.length) throw new Error("Wall occlusion dimensions do not match the floor");
  s || Ri(t, i.observed);
  const e = s ?? i.observed;
  let o = !1;
  const a = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let n = 0; n < t.height; n++) for (let r = 0; r < t.width; r++) {
    const l = t.tiles[n * t.width + r], c = !!(l?.visible || l?.explored);
    for (let d = 0; d < 4; d++) {
      const u = r + a[d][0], p = n + a[d][1], w = c && u >= 0 && p >= 0 && u < t.width && p < t.height && e[p * t.width + u] === 3 ? 255 : 0, M = (n * t.width + r) * 4 + d;
      i.data[M] !== w && (i.data[M] = w, o = !0);
    }
  }
  return o && (i.texture.needsUpdate = !0), o;
}
class hc {
  constructor(t, s) {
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
    }), this.points = new h.Points(this.geo, this.material), this.points.frustumCulled = !1, this.points.renderOrder = 4, this.resize(t, s);
  }
  get capacity() {
    return this.cap;
  }
  /** Live (visible) particles, for the perf panel and tests. */
  get live() {
    let t = 0;
    for (let s = 0; s < this.cap; s++) this.alpha[s] > 0 && t++;
    return t;
  }
  resize(t, s) {
    this.geo.dispose(), this.cap = Math.max(s + 8, t), this.staticCount = s, this.next = s, this.pos = new Float32Array(this.cap * 3), this.col = new Float32Array(this.cap * 3), this.size = new Float32Array(this.cap), this.alpha = new Float32Array(this.cap), this.vel = new Float32Array(this.cap * 3), this.age = new Float32Array(this.cap), this.life = new Float32Array(this.cap), this.grav = new Float32Array(this.cap), this.baseSize = new Float32Array(this.cap), this.baseAlpha = new Float32Array(this.cap), this.turbulence = new Float32Array(this.cap), this.expanding = new Uint8Array(this.cap), this.shape = new Float32Array(this.cap), this.geo.setAttribute("position", new h.BufferAttribute(this.pos, 3).setUsage(h.DynamicDrawUsage)), this.geo.setAttribute("color", new h.BufferAttribute(this.col, 3).setUsage(h.DynamicDrawUsage)), this.geo.setAttribute("size", new h.BufferAttribute(this.size, 1).setUsage(h.DynamicDrawUsage)), this.geo.setAttribute("alpha", new h.BufferAttribute(this.alpha, 1).setUsage(h.DynamicDrawUsage)), this.geo.setAttribute("shape", new h.BufferAttribute(this.shape, 1).setUsage(h.DynamicDrawUsage));
  }
  /** A moving particle: velocity, gravity, life in seconds; it shrinks and fades out over its life. */
  emit(t, s, e, o, a, n, r, l, c, d = 7.5, u) {
    const p = Math.max(0, Math.min(1, u?.opacity ?? 1));
    if (p <= 0 || c <= 0 || l <= 0) return;
    const w = this.next;
    this.next = this.next + 1 >= this.cap ? this.staticCount : this.next + 1, this.pos[w * 3] = t, this.pos[w * 3 + 1] = s, this.pos[w * 3 + 2] = e, this.vel[w * 3] = o, this.vel[w * 3 + 1] = a, this.vel[w * 3 + 2] = n, this.tmp.setHex(r), this.col[w * 3] = this.tmp.r, this.col[w * 3 + 1] = this.tmp.g, this.col[w * 3 + 2] = this.tmp.b, this.baseSize[w] = l, this.size[w] = l, this.alpha[w] = p, this.baseAlpha[w] = p, this.turbulence[w] = u?.turbulence ?? 0, this.expanding[w] = u?.sizeCurve === "expand" ? 1 : 0, this.shape[w] = u?.shape === "shard" ? 1 : u?.shape === "spark" ? 2 : u?.shape === "drop" ? 3 : u?.shape === "chip" ? 4 : u?.shape === "splinter" ? 5 : 0, this.age[w] = 0, this.life[w] = c, this.grav[w] = d;
  }
  /** The old box-debris burst: count chips flung up and out from a point. */
  burst(t, s, e, o, a) {
    for (let n = 0; n < a; n++)
      this.emit(t, s, e, (Math.random() - 0.5) * 3.2, 1.6 + Math.random() * 2.2, (Math.random() - 0.5) * 3.2, o, 0.09, 0.45 + Math.random() * 0.25);
  }
  /** Place (or hide, with alpha 0) one of the reserved persistent slots. */
  setStatic(t, s, e, o, a, n, r) {
    t < 0 || t >= this.staticCount || (this.pos[t * 3] = s, this.pos[t * 3 + 1] = e, this.pos[t * 3 + 2] = o, this.tmp.setHex(a), this.col[t * 3] = this.tmp.r, this.col[t * 3 + 1] = this.tmp.g, this.col[t * 3 + 2] = this.tmp.b, this.size[t] = n, this.alpha[t] = r);
  }
  update(t, s, e) {
    for (let o = this.staticCount; o < this.cap; o++) {
      if (this.alpha[o] <= 0) continue;
      if (this.age[o] += t, this.age[o] >= this.life[o]) {
        this.alpha[o] = 0;
        continue;
      }
      const a = this.turbulence[o];
      if (this.pos[o * 3] += (this.vel[o * 3] + (a ? Math.sin(this.age[o] * 3.1 + o * 1.7) * a : 0)) * t, this.pos[o * 3 + 1] += this.vel[o * 3 + 1] * t - 0.5 * this.grav[o] * t * t, this.vel[o * 3 + 1] -= this.grav[o] * t, this.pos[o * 3 + 2] += (this.vel[o * 3 + 2] + (a ? Math.cos(this.age[o] * 2.3 + o * 2.1) * a : 0)) * t, e) {
        const r = Math.round(this.pos[o * 3]), l = Math.round(this.pos[o * 3 + 2]);
        if (r < 0 || l < 0 || r >= e.width || l >= e.height || !e.tiles[l * e.width + r]?.visible) {
          this.alpha[o] = 0;
          continue;
        }
      }
      const n = 1 - this.age[o] / this.life[o];
      this.size[o] = this.baseSize[o] * (this.expanding[o] ? 0.65 + (1 - n) * 1.1 : n), this.alpha[o] = this.baseAlpha[o] * Math.min(1, n * 1.6);
    }
    for (const o of ["position", "color", "size", "alpha", "shape"]) this.geo.getAttribute(o).needsUpdate = !0;
    this.material.uniforms.uScale.value = s;
  }
  /** Remove hidden particles immediately, including persistent motes, before any out-of-band render. */
  cullInvisible(t) {
    let s = !1;
    for (let e = 0; e < this.cap; e++) {
      if (this.alpha[e] <= 0) continue;
      const o = Math.round(this.pos[e * 3]), a = Math.round(this.pos[e * 3 + 2]);
      (o < 0 || a < 0 || o >= t.width || a >= t.height || !t.tiles[a * t.width + o]?.visible) && (this.alpha[e] = 0, s = !0);
    }
    s && (this.geo.getAttribute("alpha").needsUpdate = !0);
  }
  clear(t = !1) {
    this.alpha.fill(0, t ? 0 : this.staticCount), this.geo.getAttribute("alpha").needsUpdate = !0;
  }
  dispose() {
    this.geo.dispose(), this.material.dispose();
  }
}
const Si = { low: 150, medium: 400, high: 1e3, ultra: 1400 };
function cc(i, t) {
  if (i === "low") return { dustMotes: 0, ashEmbers: 0 };
  const s = i === "ultra" ? 30 : i === "high" ? 24 : 12, e = i === "ultra" ? 34 : i === "high" ? 28 : 14;
  return {
    dustMotes: t ? Math.floor(s * 0.5) : s,
    ashEmbers: t ? Math.floor(e * 0.5) : e
  };
}
const wt = (i) => ({ count: 8, color: 11905688, speed: 1, spread: 1, gravity: 7, size: 0.07, life: 0.5, height: 0.5, rise: 0.8, radius: 0, opacity: 1, turbulence: 0, sizeCurve: "shrink", shape: "soft", ...i }), dc = {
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
function it(i, t, s) {
  const e = s.random ?? Math.random, o = (u) => Number.isFinite(u) ? Math.max(0, u) : 1, a = o(s.scale), n = o(s.intensity), r = o(s.speedMultiplier), l = o(s.spreadMultiplier), c = o(s.lifeMultiplier), d = o(s.gravityMultiplier);
  for (const u of dc[t].layers) {
    const p = { opacity: u.opacity, turbulence: u.turbulence * a, sizeCurve: u.sizeCurve, shape: u.shape };
    for (let w = 0; w < Math.min(1e3, Math.round(u.count * n)); w++) {
      const M = e() * Math.PI * 2, S = e() * u.spread * l * u.speed * r * 0.6, P = e() * u.radius * a;
      i.emit(
        s.x + Math.cos(M) * P,
        (s.y ?? 0) + u.height * a,
        s.z + Math.sin(M) * P,
        ((s.dx ?? 0) * u.speed * r + Math.cos(M) * S) * a,
        u.rise * r * (0.75 + e() * 0.5) * a,
        ((s.dz ?? 0) * u.speed * r + Math.sin(M) * S) * a,
        s.color ?? u.color,
        u.size * a * (0.7 + e() * 0.6),
        u.life * c * (0.75 + e() * 0.5),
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
function uc(i) {
  const t = { burning: 0, bleeding: 1, poison: 2, corrosion: 3, paralysis: 4, slow: 5, crippled: 6 };
  return [...new Set(i.filter((e) => e.duration > 0).map((e) => e.kind))].sort((e, o) => (t[e] ?? 10) - (t[o] ?? 10) || e.localeCompare(o)).slice(0, 4).map((e) => ({ kind: e, shape: Zi[e], color: Number.parseInt($n[e].color.slice(1), 16) }));
}
const pc = new Map(Object.keys(Zi).map((i, t) => [i, 2 ** t])), fc = {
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
  let s = 0;
  for (const l of t) l.duration > 0 && (s |= pc.get(l.kind) ?? 0);
  let e = i.userData.statusMarks;
  if (e && e.userData.membership === s) return;
  const o = uc(t), a = o.map((l) => l.kind).join("|");
  if (!e && !o.length || (e || (e = new h.Mesh(new h.BufferGeometry(), new h.MeshBasicMaterial({ vertexColors: !0, transparent: !0, opacity: 0.8, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })), e.renderOrder = 3, e.frustumCulled = !1, i.add(e), i.userData.statusMarks = e), e.visible = o.length > 0, e.userData.membership = s, e.userData.signature === a)) return;
  e.userData.signature = a;
  const n = [], r = [];
  for (let l = 0; l < o.length; l++) {
    const c = l * Math.PI / 2 + Math.PI / 4, d = Math.cos(c) * 0.39, u = Math.sin(c) * 0.39, p = new h.Color(o[l].color);
    for (const w of fc[o[l].shape]) for (let M = 0; M < 3; M++)
      n.push(d + w[M * 2] * 0.075, 0.72, u + w[M * 2 + 1] * 0.075), r.push(p.r, p.g, p.b);
  }
  e.geometry.dispose(), e.geometry.setAttribute("position", new h.Float32BufferAttribute(n, 3)), e.geometry.setAttribute("color", new h.Float32BufferAttribute(r, 3)), e.geometry.computeBoundingSphere();
}
function mt(i, t, s) {
  return !Number.isInteger(t) || !Number.isInteger(s) || t < 0 || s < 0 || t >= i.width || s >= i.height ? !1 : i.tiles[s * i.width + t]?.visible === !0;
}
function us(i, t, s, e) {
  if (!Number.isFinite(t) || !Number.isFinite(s) || !Number.isFinite(e) || e < 0 || e > Math.max(i.width, i.height)) return !1;
  const o = Math.ceil(t - e - 0.5), a = Math.floor(t + e + 0.5), n = Math.ceil(s - e - 0.5), r = Math.floor(s + e + 0.5);
  for (let l = n; l <= r; l++) for (let c = o; c <= a; c++) {
    const d = Math.max(0, Math.abs(t - c) - 0.5), u = Math.max(0, Math.abs(s - l) - 0.5);
    if (d * d + u * u <= e * e && !mt(i, c, l)) return !1;
  }
  return !0;
}
function Ye(i, t, s, e, o) {
  const [a, n, r, l] = [t, s, e, o].map(Math.round);
  return !mt(i, a, n) || !mt(i, r, l) ? !1 : qa(a, n, r, l).every(({ x: c, y: d }) => mt(i, c, d));
}
function mc(i, t) {
  switch (t.type) {
    case "projectile":
    case "zap_fx":
    case "barrel_rolled":
      return Ye(i, t.fromX, t.fromY, t.toX, t.toY);
    case "lightning_arc":
      return t.points.every((s, e) => mt(i, s.x, s.y) && (e === 0 || Ye(i, t.points[e - 1].x, t.points[e - 1].y, s.x, s.y)));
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
function gc(i, t) {
  const s = (r) => Math.hypot(r[0].x - r[1].x, r[0].y - r[1].y), e = s(i), o = s(t), a = (r) => Math.atan2(r[1].y - r[0].y, r[1].x - r[0].x);
  let n = e > 4 && o > 4 ? a(t) - a(i) : 0;
  return n > Math.PI ? n -= Math.PI * 2 : n < -Math.PI && (n += Math.PI * 2), {
    dx: (t[0].x + t[1].x - i[0].x - i[1].x) / 2,
    dy: (t[0].y + t[1].y - i[0].y - i[1].y) / 2,
    zoomFactor: e > 4 && o > 4 ? e / o : 1,
    rotation: n === 0 ? 0 : n
    // never -0, so a still gesture compares equal to 0
  };
}
const da = { lights: 16761963, exit: 8176872, chest: 13936428 };
function wc(i, t, s, e, o, a) {
  const n = new h.Group(), r = new h.MeshStandardMaterial({ color: 7037529, roughness: 0.9 }), l = new h.MeshStandardMaterial({ color: 3817286, metalness: 0.7, roughness: 0.42 }), c = new h.MeshStandardMaterial({
    color: da[i],
    emissive: da[i],
    emissiveIntensity: s ? 1.4 : e ? 0.35 : 0.03,
    roughness: 0.25
  }), d = (p, w, M, S, P, y = 0) => {
    const f = new h.Mesh(p, w);
    f.position.set(M, S, P), y && (f.rotation.x = y), f.castShadow = !0, f.receiveShadow = !0, n.add(f);
  };
  d(new h.BoxGeometry(0.5, 0.72, 0.06), r, 0, 0.72, 0.03), d(new h.CylinderGeometry(0.16, 0.18, 0.06, 20), l, 0, 0.8, 0.08, Math.PI / 2), d(new h.SphereGeometry(0.105, 18, 12), c, 0, 0.8, 0.09);
  for (const p of [0.42, 1.02]) for (const w of [-0.2, 0.2]) d(new h.CylinderGeometry(0.022, 0.022, 0.03, 8), l, w, p, 0.07, Math.PI / 2);
  for (let p = 0; p < t; p++) d(new h.BoxGeometry(0.06, 0.1, 0.03), c, (p - (t - 1) / 2) * 0.1, 0.52, 0.075);
  i === "chest" && (d(new h.BoxGeometry(0.36, 0.24, 0.16), l, 0, 0.2, 0.09), s ? d(new h.BoxGeometry(0.32, 0.02, 0.18), r, 0, 0.09, 0.25) : d(new h.BoxGeometry(0.05, 0.07, 0.02), c, 0, 0.2, 0.18)), n.rotation.y = Math.atan2(o, a), n.position.set(o * 0.5, 0, a * 0.5);
  const u = new h.Group();
  return u.add(n), u;
}
const Zs = 0.17, ni = () => ({
  light: Ut("cover_stone", "stone", 9079430, { roughness: 0.92 }),
  dark: Ut("cover_stone_dark", "stone", 5987680, { roughness: 0.96 })
}), h0 = () => Ut("cover_iron", "metal", 4936284, { metalness: 0.7, roughness: 0.46 }), Ji = () => ut("cover_moss", () => new h.MeshStandardMaterial({ color: 4874036, roughness: 1 }));
function Le(i) {
  return (t) => {
    const s = Math.sin((i + 1) * 12.9898 + t * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
}
function yc(i = 0, t = !1) {
  const s = new h.Group(), e = Le(i), o = Ut("crate_wood", "wood", 8876111, { roughness: 0.9 }), a = Ut("crate_wood_pale", "wood", 10521190, { roughness: 0.88 }), n = Ut("crate_wood_dark", "wood", 5719343, { roughness: 0.93 }), r = ut("crate_gap", () => new h.MeshStandardMaterial({ color: 1380363, roughness: 1 })), l = h0(), c = 0.7, d = 0.62, u = c / 2;
  s.add(b(new h.BoxGeometry(c - 0.07, d - 0.06, c - 0.07), r, [0, d / 2 + 0.02, 0]));
  for (let p = 0; p < 4; p++) {
    const w = p * Math.PI / 2, M = (P, y, f, v, A, W = 0) => {
      s.add(b(P, y, [Math.cos(w) * f + Math.sin(w) * A, v, -Math.sin(w) * f + Math.cos(w) * A], [0, w, W]));
    };
    for (let P = 0; P < 4; P++) {
      const y = p * 4 + P, f = 0.112 + e(y) * 0.012;
      M(new V(c - 0.08, f, 0.03), e(y + 20) > 0.6 ? a : o, 0, 0.12 + P * 0.132, u - 0.03, (e(y + 40) - 0.5) * 0.02);
    }
    for (const P of [0.075, d - 0.035]) M(new V(c - 0.1, 0.075, 0.035), n, 0, P, u - 8e-3);
    const S = Math.atan2(d - 0.22, c - 0.2) * (p % 2 ? 1 : -1);
    M(new V(Math.hypot(d - 0.22, c - 0.2), 0.07, 0.024), n, 0, d / 2 + 0.02, u - 4e-3, S);
    for (const P of [-1, 1]) M(new q(0.013, 8, 6), l, P * 0.21, d / 2 + 0.02 + P * Math.tan(S) * 0.21, u + 9e-3);
    M(new V(0.085, d + 0.01, 0.085), n, u - 0.03, d / 2 + 0.01, u - 0.03);
    for (const P of [0.075, d - 0.05]) M(new V(0.1, 0.1, 0.1), l, u - 0.03, P, u - 0.03);
  }
  for (let p = 0; p < 5; p++)
    s.add(b(new V(0.142, 0.035, c + 0.02), e(p + 60) > 0.5 ? a : o, [(p - 2) * 0.146, d + 0.032 + e(p + 70) * 6e-3, 0], [0, (e(p + 80) - 0.5) * 0.03, 0]));
  for (const p of [-0.22, 0.22]) {
    s.add(b(new V(c, 0.026, 0.08), n, [0, d + 0.06, p]));
    for (let w = 0; w < 5; w++) s.add(b(new q(0.012, 8, 6), l, [(w - 2) * 0.146, d + 0.074, p]));
  }
  if (t) {
    const p = ut("crate_mimic_seam", () => new h.MeshStandardMaterial({ color: 6033167, emissive: 10425878, emissiveIntensity: 0.75, roughness: 0.4 }));
    s.add(b(new h.BoxGeometry(c - 0.02, 0.014, c - 0.02), p, [0, d + 0.01, 0]));
  }
  return Ht(s), s.rotation.y = (e(99) - 0.5) * 0.24, s;
}
function Mc(i = 0, t = ni()) {
  const s = new h.Group(), e = Le(i);
  s.add(b(new V(0.74, 0.1, 0.74), t.dark, [0, 0.05, 0])), s.add(b(new V(0.64, 0.07, 0.64), t.light, [0, 0.135, 0])), s.add(b(new dt(0.245, 0.04, 8, 24), t.light, [0, 0.2, 0], [Math.PI / 2, 0, 0]));
  const o = new h.CylinderGeometry(0.215, 0.245, 0.74, 48, 4), a = o.attributes.position;
  for (let n = 0; n < a.count; n++) {
    const r = a.getX(n), l = a.getZ(n), c = 1 - 0.05 * (1 + Math.cos(Math.atan2(l, r) * 12));
    a.setX(n, r * c), a.setZ(n, l * c);
  }
  o.computeVertexNormals(), s.add(b(o, t.light, [0, 0.57, 0])), s.add(b(new Z(0.226, 0.23, 0.018, 24), t.dark, [0, 0.5 + e(1) * 0.12, 0])), s.add(b(new dt(0.215, 0.026, 8, 24), t.dark, [0, 0.93, 0], [Math.PI / 2, 0, 0])), s.add(b(jt([[0.2, 0], [0.22, 0.03], [0.29, 0.08], [0.3, 0.1], [0, 0.1]], 24), t.light, [0, 0.935, 0])), s.add(b(new V(0.64, 0.085, 0.64), t.light, [0, 1.075, 0], [0, (e(2) - 0.5) * 0.06, 0]));
  for (let n = 0; n < 4; n++) {
    const r = e(n + 10) * Math.PI * 2, l = 0.36 + e(n + 20) * 0.08;
    s.add(b(new h.DodecahedronGeometry(0.03 + e(n + 30) * 0.035, 0), n % 2 ? t.dark : t.light, [Math.cos(r) * l, 0.025, Math.sin(r) * l], [r, r * 2, 0]));
  }
  return Ht(s), s;
}
const xc = 0.56;
function bc(i = 0) {
  const t = new h.Group(), s = Le(i), e = h0(), o = ut("brazier_coal", () => new h.MeshStandardMaterial({ color: 1840402, roughness: 1 })), a = ut("brazier_hot", () => new h.MeshStandardMaterial({ color: 14239759, emissive: 16081679, emissiveIntensity: 1.3, roughness: 0.8 }));
  t.add(b(jt([[0, 0], [0.1, 0.01], [0.2, 0.06], [0.27, 0.15], [0.29, 0.2], [0.265, 0.2], [0.24, 0.14], [0, 0.1]], 28), e, [0, 0.36, 0])), t.add(b(new dt(0.28, 0.018, 8, 28), e, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 3; n++) {
    const r = n / 3 * Math.PI * 2 + 0.4, l = (c, d) => [Math.cos(r) * c, d, Math.sin(r) * c];
    t.add(at(e, l(0.3, 0.02), l(0.15, 0.26), 0.02, 0.022)), t.add(at(e, l(0.15, 0.26), l(0.27, 0.5), 0.022, 0.018)), t.add(b(new q(0.034, 12, 8), e, l(0.3, 0.03))), t.add(b(new q(0.028, 12, 8), e, l(0.292, 0.58)));
  }
  t.add(b(new dt(0.17, 0.013, 8, 24), e, [0, 0.24, 0], [Math.PI / 2, 0, 0]));
  for (let n = 0; n < 16; n++) {
    const r = n * 2.4, l = 0.055 * Math.sqrt(n), c = 0.045 + s(n) * 0.02;
    t.add(b(new h.DodecahedronGeometry(c, 0), n % 3 === 0 ? o : a, [Math.cos(r) * l, 0.575 - l * 0.22, Math.sin(r) * l], [r, n, 0]));
  }
  return Ht(t), t;
}
function Sc(i = ni()) {
  const t = new h.Group(), s = Ut("mirror_bronze", "metal", 9728058, { metalness: 0.76, roughness: 0.36 }), e = ut("mirror_glass", () => new h.MeshStandardMaterial({
    color: 13622760,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 8246268,
    emissiveIntensity: 0.14
  }));
  t.add(b(new V(0.68, 0.1, 0.68), i.dark, [0, 0.05, 0])), t.add(b(new h.CylinderGeometry(0.29, 0.33, 0.08, 8), i.light, [0, 0.14, 0], [0, Math.PI / 8, 0]));
  const o = new h.CylinderGeometry(0.235, 0.235, 0.84, 8, 1).toNonIndexed();
  o.computeVertexNormals(), t.add(b(o, e, [0, 0.6, 0], [0, Math.PI / 8, 0]));
  for (let a = 0; a < 8; a++) {
    const n = (a + 0.5) / 8 * Math.PI * 2;
    t.add(b(new V(0.034, 0.86, 0.034), s, [Math.cos(n) * 0.237, 0.6, Math.sin(n) * 0.237], [0, -n, 0]));
  }
  for (const a of [0.2, 0.6, 1.02]) {
    const n = a === 0.6 ? 0.245 : 0.27;
    t.add(b(new h.CylinderGeometry(n, n, a === 0.6 ? 0.03 : 0.055, 8), s, [0, a, 0], [0, Math.PI / 8, 0]));
  }
  return t.add(b(jt([[0.24, 0], [0.2, 0.05], [0.07, 0.1], [0.05, 0.13], [0, 0.13]], 24), s, [0, 1.045, 0])), t.add(b(new q(0.055, 14, 10), e, [0, 1.21, 0])), Ht(t), t;
}
function vc(i = 0, t = ni()) {
  const s = new h.Group(), e = Le(i), o = 0.055;
  for (const l of [-0.24, 0.24]) {
    const c = (l < 0 ? -0.12 : 0.14) + (e(l < 0 ? 1 : 2) - 0.5) * 0.12;
    for (const [d, u] of [[-0.46, c - 8e-3], [c + 8e-3, 0.46]])
      s.add(b(new V(u - d, Zs - o, 0.44), t.dark, [(d + u) / 2, (Zs - o) / 2, l]));
  }
  const a = new h.Group(), n = (e(3) - 0.5) * 0.2, r = (l, c, d, u, p) => {
    const w = e(p + 10) * 0.01;
    a.add(b(
      new V(c - l - 0.014, o, u - d - 0.014),
      e(p + 20) > 0.7 ? t.dark : t.light,
      [(l + c) / 2, Zs - o / 2 - w, (d + u) / 2],
      [(e(p + 30) - 0.5) * 0.014, 0, (e(p + 40) - 0.5) * 0.014]
    ));
  };
  r(-0.485, 0.485, -0.485, -0.02, 0), r(-0.485, n, -0.02, 0.485, 1), r(n, 0.485, -0.02, 0.485, 2), Ht(a), a.rotation.y = Math.floor(e(4) * 4) * (Math.PI / 2), s.add(a);
  for (let l = 0; l < 6; l++) {
    const c = e(l + 50) * Math.PI * 2, d = 0.47 / Math.max(Math.abs(Math.cos(c)), Math.abs(Math.sin(c))), u = [Math.cos(c) * d, 0.02, Math.sin(c) * d];
    l < 3 ? s.add(b(new h.DodecahedronGeometry(0.026 + e(l + 60) * 0.022, 0), t.light, u, [c, l, 0])) : s.add(b(new q(0.07 + e(l + 60) * 0.03, 10, 6), Ji(), u, [0, c, 0], [1.2, 0.35, 0.9]));
  }
  return Ht(s), s;
}
function Pc(i = 0, t = ni()) {
  const s = new h.Group(), e = Le(i), o = ut("basin_water", () => new h.MeshStandardMaterial({ color: 1785161, roughness: 0.12, metalness: 0.25 })), a = ut("basin_deep", () => new h.MeshBasicMaterial({ color: 330511, transparent: !0, opacity: 0.55, depthWrite: !1 }));
  s.add(b(new h.CircleGeometry(0.37, 32), o, [0, 0.014, 0], [-Math.PI / 2, 0, 0])), s.add(b(new h.CircleGeometry(0.23, 28), a, [0, 0.018, 0], [-Math.PI / 2, 0, 0]));
  const n = 11;
  for (let r = 0; r < n; r++) {
    const l = r / n * Math.PI * 2, c = 0.21 + e(r) * 0.025;
    s.add(b(new V(c, 0.05 + e(r + 20) * 0.014, 0.1), e(r + 40) > 0.65 ? t.dark : t.light, [Math.sin(l) * 0.405, 0.022, Math.cos(l) * 0.405], [0, l + (e(r + 60) - 0.5) * 0.08, 0]));
  }
  for (let r = 0; r < 3; r++) {
    const l = e(r + 80) * Math.PI * 2;
    s.add(b(new q(0.05, 10, 6), Ji(), [Math.cos(l) * 0.4, 0.045, Math.sin(l) * 0.4], [0, l, 0], [1.4, 0.35, 0.9]));
  }
  return Ht(s), s;
}
function kc(i, t, s, e, o, a, n, r) {
  const l = e + Math.cos(r) * a * 0.18, c = o + Math.sin(r) * a * 0.18;
  i.add(at(s, [e, 0, o], [l, a, c], n * 0.3, n * 0.2, 8));
  const d = [Math.sin(r) * 0.22, 0, -Math.cos(r) * 0.22];
  i.add(b(jt([[n * 0.2, 0], [n * 0.92, -n * 0.1], [n, 0], [n * 0.88, n * 0.32], [n * 0.5, n * 0.6], [0, n * 0.7]], 16), t, [l, a, c], d));
}
function Ic(i = 0) {
  const t = new h.Group(), s = Le(i), e = ut("fungus_cap", () => new h.MeshStandardMaterial({ color: 3844541, emissive: 2282478, emissiveIntensity: 0.62, roughness: 0.5 })), o = ut("fungus_stem", () => new h.MeshStandardMaterial({ color: 11127238, emissive: 1400437, emissiveIntensity: 0.4, roughness: 0.8 }));
  for (let a = 0; a < 7; a++) {
    const n = a * 2.4 + i, r = 0.075 * Math.sqrt(a);
    kc(t, e, o, Math.cos(n) * r, Math.sin(n) * r, 0.24 - a * 0.024 + s(a) * 0.05, 0.085 - a * 6e-3 + s(a + 9) * 0.015, n);
  }
  for (let a = 0; a < 3; a++) t.add(b(new q(0.09, 10, 6), Ji(), [Math.cos(a * 2.1 + i) * 0.12, 8e-3, Math.sin(a * 2.1 + i) * 0.12], void 0, [1.3, 0.3, 1]));
  return Ht(t), t;
}
function Cc(i = 0) {
  const t = new h.Group(), s = Le(i), e = ut("puff_sac", () => new h.MeshStandardMaterial({ color: 14271626, emissive: 12158232, emissiveIntensity: 0.26, roughness: 0.75 })), o = ut("puff_wart", () => new h.MeshStandardMaterial({ color: 9399092, roughness: 0.9 })), a = ut("puff_vent", () => new h.MeshStandardMaterial({ color: 3088656, roughness: 1 })), n = [[0, 0, 0.17], [0.2, 0.09, 0.105], [-0.14, 0.17, 0.09], [0.04, -0.2, 0.075]];
  for (const [r, [l, c, d]] of n.entries()) {
    const u = d * (0.92 + s(r) * 0.16);
    t.add(b(jt([[0, 0], [u * 0.45, 0], [u * 0.6, u * 0.25], [u, u * 0.85], [u * 0.9, u * 1.35], [u * 0.5, u * 1.7], [u * 0.2, u * 1.76]], 20), e, [l, 0, c])), t.add(b(new Z(u * 0.24, u * 0.2, u * 0.1, 12), a, [l, u * 1.75, c]));
    const p = d > 0.1 ? 9 : 5;
    for (let w = 0; w < p; w++) {
      const M = w / p * Math.PI * 2 + r, S = w % 2 ? 1.3 : 0.95, P = u * (w % 2 ? 0.9 : 0.98);
      t.add(b(new q(u * 0.12, 8, 6), o, [l + Math.cos(M) * P, u * S, c + Math.sin(M) * P]));
    }
  }
  return Ht(t), t;
}
const Tc = -0.44, ua = Math.PI * 0.48, Pi = 3, Bs = 1.02, ps = 0.86;
function _c(i, t) {
  const s = new Te(), e = t ? 0.33 : 0.29;
  for (const o of [-1, 1]) {
    s.add(bt(0.18, 0.13, e + 0.05, 0.02, 1, o + 2), [o * 0.455, 0.065, 0]);
    let a = 0.13;
    const n = [0.3 + i(o + 3) * 0.05, 0.3 + i(o + 7) * 0.05];
    [n[0], n[1], 0.93 - n[0] - n[1]].forEach((l, c) => {
      s.add(bt(0.13 + c % 2 * 0.018, l - 8e-3, e - (c % 2 ? 0 : 0.02), 0.016, 1, c + o * 5 + 9), [o * (0.47 - c % 2 * 4e-3), a + l / 2, 0]), a += l;
    });
  }
  s.add(new h.BoxGeometry(1.02, 0.13, e - 0.05), [0, 1.135, 0]);
  for (const o of [-2, -1, 1, 2])
    s.add(bt(0.205, 0.18, e, 0.016, 0.9, o + 20), [o * 0.205 + Math.sign(o) * 0.012, 1.145 + i(o + 30) * 6e-3, 0], [0, 0, -o * 0.055]);
  return s.add(bt(0.17, 0.25, e + 0.05, 0.02, 0.76, 31), [0, 1.165, 0]), s.done();
}
function zc(i, t) {
  const s = ze(t * 17 + (i === "boss" ? 5 : i === "locked" ? 11 : 0)), e = i === "boss", o = new Te(), a = new Te(), n = Bs / 2 + 0.02, r = 0.44;
  o.add(new h.BoxGeometry(ps - 0.02, Bs - 0.03, 0.03), [r, n, 0]);
  const l = Array.from({ length: 5 }, (P, y) => 1 + (s(y) - 0.5) * 0.36), c = l.reduce((P, y) => P + y, 0);
  let d = r - ps / 2;
  l.forEach((P, y) => {
    const f = P / c * ps, v = s(y + 10) * 0.022;
    o.add(bt(f - 8e-3, Bs - v, 0.074 + s(y + 20) * 0.012, 0.012, 1, y * 3 + t), [d + f / 2, n + v / 2, 0]), d += f;
  });
  for (const P of [0.16, 0.9]) o.add(bt(ps - 0.05, 0.085, 0.118, 0.012, 1, P * 10), [r, P, 0], [0, 0, (s(P * 50) - 0.5) * 0.012]);
  const u = 0.58, p = ps - 0.16;
  o.add(bt(Math.hypot(u, p), 0.07, 0.106, 0.012, 1, 40), [r, 0.53, 0], [0, 0, Math.atan2(u, p)]);
  const w = e ? [0.27, 0.53, 0.79] : [0.29, 0.77], M = e ? 0.085 : 0.06;
  for (const P of w) {
    a.add(bt(0.68, M, 0.132, 8e-3), [0.36, P, 0]), a.add(bt(M * 0.95, M * 0.95, 0.13, 8e-3), [0.71, P, 0], [0, 0, Math.PI / 4]), a.add(new h.CylinderGeometry(0.026, 0.026, M + 0.05, 6), [0, P, 0.04]);
    for (const y of [0.14, 0.38, 0.62])
      for (const f of [-1, 1]) a.add(new h.ConeGeometry(0.021, 0.018, 4), [y, P, f * 0.073], [f * Math.PI / 2, 0, 0]);
  }
  if (a.add(bt(0.085, 0.16, 0.128, 0.01), [0.77, 0.53, 0]), i === "wood") for (const P of [-1, 1]) a.add(new h.TorusGeometry(0.044, 0.01, 5, 10), [0.77, 0.5, P * 0.078], [P * -0.16, 0, 0]);
  let S = null;
  if (i === "locked") {
    a.add(bt(0.84, 0.07, 0.17, 0.01), [r, 0.53, 0]);
    for (const P of [-1, 1]) a.add(new h.TorusGeometry(0.05, 0.013, 5, 6, Math.PI), [r, 0.55, P * 0.105]);
    S = new Te(), S.add(bt(0.165, 0.15, 0.26, 0.022), [r, 0.475, 0]);
    for (const P of [-1, 1]) a.add(new h.BoxGeometry(0.034, 0.062, 0.012), [r, 0.468, P * 0.132]);
  } else if (e) {
    a.add(bt(0.07, Bs - 0.06, 0.126, 0.01), [r, n, 0]), S = new Te();
    for (const P of [-1, 1])
      a.add(new h.CylinderGeometry(0.18, 0.2, 0.03, 8), [r, 0.53, P * 0.078], [P * Math.PI / 2, 0, 0]), S.add(new h.OctahedronGeometry(0.115, 0).scale(1, 1.3, 0.4), [r, 0.53, P * 0.1]);
  }
  return { frame: _c(s, e), wood: o.done(), iron: a.done(), lock: S?.done() ?? null };
}
const pa = /* @__PURE__ */ new Map();
function Dc(i, t) {
  const s = ze(t * 23 + 3), e = new Te();
  for (const o of [-1, 1]) {
    const a = o * 0.145;
    if (i === "sewers") {
      for (let n = 0; n < 5; n++) e.add(new h.ConeGeometry(0.035 + s(n) * 0.02, 0.1 + s(n + 9) * 0.12, 5, 1, !0), [-0.42 + n * 0.2 + s(n + 4) * 0.06, 1.05, a], [Math.PI, 0, 0]);
      for (const n of [-1, 1]) e.add(new h.IcosahedronGeometry(0.08, 0).scale(1, 0.6, 0.6), [n * 0.45, 0.13, o * 0.165]);
    } else if (i === "prison") {
      for (const n of [-1, 1]) for (const r of [0.36, 0.82]) e.add(new h.BoxGeometry(0.15, 0.045, 0.03), [n * 0.465, r, o * 0.15]);
      for (let n = 0; n < 2; n++) e.add(new h.TorusGeometry(0.034, 0.01, 3, 4), [0.465, 0.77 - n * 0.055, o * 0.175], [0, n % 2 ? Math.PI / 2 : 0, 0]);
    } else if (i === "caves")
      [[-0.47, 0.2, 0], [0.46, 0.9, 0], [0.3, 1.2, 0]].forEach(([r, l], c) => {
        for (let d = -1; d <= 1; d++) e.add(new h.OctahedronGeometry(0.035, 0).scale(0.8, 2.1 - Math.abs(d) * 0.7 + s(c * 3 + d + 5) * 0.4, 0.8), [r + d * 0.035, l + 0.03, o * 0.15], [o * 0.5, 0, -d * 0.45]);
      });
    else if (i === "metropolis") {
      for (const n of [-1, 1]) for (const r of [0.17, 0.98]) e.add(new h.BoxGeometry(0.17, 0.04, 0.03), [n * 0.465, r, o * 0.15]);
      e.add(new h.OctahedronGeometry(0.06, 0).scale(1, 1.2, 0.4), [0, 1.175, o * 0.175]);
    } else
      [[-0.47, 0.3, 0.3], [-0.45, 0.42, -0.5], [0.47, 0.62, -0.25], [0.45, 0.75, 0.55], [0.2, 1.15, 0.9]].forEach(([r, l, c], d) => e.add(new h.OctahedronGeometry(0.05, 0).scale(0.2, 1.5 + s(d) * 0.5, 0.2), [r, l, o * 0.146], [0, 0, c]));
  }
  return e.done();
}
const fa = /* @__PURE__ */ new Map(), Gc = (i) => ut(`door_dressing_${i}`, () => i === "sewers" ? new h.MeshStandardMaterial({ color: 5073717, roughness: 1 }) : i === "prison" ? new h.MeshStandardMaterial({ color: 9062954, roughness: 0.85, metalness: 0.3 }) : i === "caves" ? new h.MeshStandardMaterial({ color: 9141232, emissive: 5981656, emissiveIntensity: 0.55, roughness: 0.25 }) : i === "metropolis" ? new h.MeshStandardMaterial({ color: 14199103, roughness: 0.35, metalness: 0.6, emissive: 7031312, emissiveIntensity: 0.25 }) : new h.MeshStandardMaterial({ color: 16742954, emissive: 16730640, emissiveIntensity: 1.2, roughness: 0.6 }));
function Ac(i, t = 0, s, e) {
  const o = (Math.floor(t) % Pi + Pi) % Pi, a = `${i}${o}`;
  let n = pa.get(a);
  n || pa.set(a, n = zc(i, o));
  const r = i === "boss", l = r ? Ut("door_wood_boss", "wood", 7034188, { roughness: 0.78, emissive: 2364948, emissiveIntensity: 0.26 }) : i === "locked" ? Ut("door_wood_locked", "wood", 9662024, { roughness: 0.8, emissive: 2234126, emissiveIntensity: 0.22 }) : Ut("door_wood", "wood", 11043416, { roughness: 0.8, emissive: 2497040, emissiveIntensity: 0.24 }), c = Ut("door_iron", "metal", 7699850, { metalness: 0.52, roughness: 0.44, emissive: 1777704, emissiveIntensity: 0.22 }), d = new h.Group();
  if (d.add(new h.Mesh(n.frame, s ?? Ut("door_stone", "stone", 10462120, { roughness: 0.85, emissive: 1580066, emissiveIntensity: 0.2 }))), e) {
    const p = `${e}${o}`;
    let w = fa.get(p);
    w || fa.set(p, w = Dc(e, o)), d.add(new h.Mesh(w, Gc(e)));
  }
  const u = new h.Group();
  if (u.position.x = Tc, u.add(new h.Mesh(n.wood, l), new h.Mesh(n.iron, c)), n.lock) {
    const p = r ? ut("door_seal", () => new h.MeshStandardMaterial({ color: 16281969, emissive: 14427686, emissiveIntensity: 1.1, roughness: 0.3 })) : ut("door_brass", () => new h.MeshStandardMaterial({ color: 14724424, emissive: 11817737, emissiveIntensity: 0.4, metalness: 0.55, roughness: 0.36 }));
    u.add(new h.Mesh(n.lock, p));
  }
  return d.add(u), { root: d, hinge: u };
}
function Rc() {
  const i = new Te();
  i.add(new h.BoxGeometry(0.32, 0.46, 0.03), [0, 0.01, 0.02]).tint(0, 1316634);
  let t = i.count;
  for (const e of [-1, 1])
    i.add(bt(0.075, 0.23, 0.115, 0.012), [e * 0.192, -0.125, 0]), i.add(bt(0.085, 0.2, 0.115, 0.012), [e * 0.19, 0.095, 0]), i.add(bt(0.1, 0.15, 0.115, 0.012), [e * 0.142, 0.235, 0], [0, 0, e * 0.72]);
  i.add(bt(0.11, 0.13, 0.135, 0.014, 0.8), [0, 0.285, 0]), i.add(bt(0.5, 0.075, 0.17, 0.014), [0, -0.265, 0.02]), i.tint(t, 9278102), t = i.count, i.add(new h.CylinderGeometry(0.022, 0.026, 0.11, 7), [0.06, -0.175, 0.07]), i.add(new h.CylinderGeometry(0.03, 0.05, 0.018, 7), [0.06, -0.222, 0.06]), i.tint(t, 12168588);
  const s = i.done();
  return s.userData.shared = !1, s;
}
function j(i, t, s = 0.85, e = 0, o = {}) {
  return ut(`npc_${i}`, () => Xa(new h.MeshStandardMaterial({ color: t, roughness: s, metalness: e, ...o }), 11056320, 0.26));
}
function Vt(i, t, s = 1.6) {
  return ut(`npc_glow_${i}`, () => {
    const e = new h.MeshStandardMaterial({ color: t, emissive: t, emissiveIntensity: s, roughness: 0.4 });
    return e.userData.noAo = !0, e;
  });
}
function ae(i) {
  const t = new h.Group(), s = i.h ?? 0.62, e = i.w ?? 0.15, o = i.hem ?? 0.22, a = i.hunch ?? 0, n = i.sleeve ?? i.coat;
  t.add(
    b(
      vs(
        [
          [o, 0],
          [o * 0.93, 0.08],
          [e * 1.08, s * 0.5],
          [e * 1.02, s * 0.8],
          [e * 0.95, s],
          [0.055, s + 0.05]
        ],
        i.folds ?? 8,
        0.03
      ),
      i.coat,
      [0, 0, -a * 0.3]
    )
  ), t.add(b(new q(e * 0.98, 16, 10), i.coat, [0, s - 0.03, -a * 0.2], void 0, [1.05, 0.45, 0.78]));
  const r = s + 0.14;
  t.add(b(new q(0.092, 16, 12), i.skin, [0, r, a], void 0, [0.92, 1.05, 0.96]));
  const l = [e + 0.01, s - 0.04, 0], c = i.raiseR ? [e + 0.07, s - 0.14, 0.1] : [e + 0.04, s - 0.22, 0.05], d = i.raiseR ? [e + 0.08, s - 0.08, 0.2] : [e + 0.02, s - 0.34, 0.15], u = [-e - 0.01, s - 0.04, 0], p = [-e - 0.04, s - 0.22, 0.05], w = [-e - 0.02, s - 0.34, 0.15];
  return t.add(at(n, l, c, 0.048, 0.042), at(n, c, d, 0.042, 0.05)), t.add(at(n, u, p, 0.048, 0.042), at(n, p, w, 0.042, 0.05)), t.add(b(new q(0.034, 10, 8), i.skin, d), b(new q(0.034, 10, 8), i.skin, w)), { body: t, headY: r, handR: d, handL: w };
}
function Be(i, t, s, e, o = 0.034, a = 0.012) {
  i.add(b(new q(a, 8, 6), e, [o, t, s]), b(new q(a, 8, 6), e, [-o, t, s]));
}
function ma(i, t, s, e = 8e-3) {
  return at(i, t, s, e, e * 0.4, 5);
}
function Nt(i, t, s = [], e = 0.62) {
  const o = new h.Group();
  return o.name = `npc:${i}`, o.add(Ya(e)), Ht(t.body, s), o.add(t.body), o.userData.idle = !0, oe(o);
}
function to(i, t) {
  i.userData.glow = t, i.userData.glowBaseScale = t.scale.clone();
}
function Fc(i, t) {
  const s = i.userData.glow, e = i.userData.glowBaseScale;
  s && e && s.scale.copy(e).multiplyScalar(t);
}
function c0() {
  const i = j("drowned_coat", 2502703, 0.62), t = j("drowned_skin", 8227974, 0.55), s = ae({ coat: i, skin: t, h: 0.6, w: 0.14, hem: 0.2, hunch: 0.05, raiseR: !0, folds: 6 }), e = s.body, o = s.headY, a = j("drowned_hat", 1711902, 0.55);
  e.add(b(jt([[0.2, -0.02], [0.17, 0], [0.1, 0.012], [0.085, 0.02]], 22), a, [0, o + 0.07, 0.05], [0.12, 0, 0])), e.add(b(jt([[0.085, 0], [0.08, 0.07], [0.06, 0.1], [1e-3, 0.105]], 18), a, [0, o + 0.08, 0.04], [0.12, 0, 0])), Be(e, o + 0, 0.13, Vt("drowned_eye", 10477768, 1.3), 0.03, 0.01);
  const n = j("drowned_weed", 3099184, 0.7);
  for (let M = 0; M < 7; M++) {
    const S = -1.2 + M * 0.4, P = Math.sin(S) * 0.18, y = Math.cos(S) * 0.18 + 0.04;
    e.add(ma(n, [P, o + 0.06, y], [P * 1.05, o - 0.08 - M % 3 * 0.05, y * 1.04]));
  }
  for (let M = 0; M < 5; M++) {
    const S = -0.14 + M * 0.07;
    e.add(ma(n, [S, 0.56, -0.06 - Math.abs(S) * 0.3], [S * 1.1, 0.36 - M % 2 * 0.08, -0.1]));
  }
  e.add(b(new dt(0.15, 0.014, 6, 24), j("drowned_rope", 5917236, 0.95), [0, 0.32, 0], [Math.PI / 2, 0, 0], [1, 0.88, 1]));
  const r = j("drowned_pole", 3812642, 0.9), [l, , c] = s.handR;
  e.add(at(r, [l, 0.02, c], [l, 1.18, c], 0.017, 0.013));
  const d = j("drowned_iron", 3947062, 0.5, 0.65);
  e.add(b(new dt(0.06, 9e-3, 6, 14, Math.PI * 1.2), d, [l + 0.055, 1.17, c], [0, 0, Math.PI * 0.85]));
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
  u.add(p), e.add(u);
  const w = Nt("Drowned Lamplighter", s, [u]);
  return to(w, p), w.add(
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
  ), w;
}
function Lc() {
  const i = j("rod_robe", 3814214, 0.88), t = j("rod_skin", 12098176, 0.75), s = ae({ coat: i, skin: t, h: 0.64, w: 0.14, hem: 0.21, folds: 9 }), e = s.body, o = s.headY;
  e.add(b(new q(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), i, [0, o + 0.02, -0.02], [-0.35, 0, 0], [1, 1.1, 1.1])), e.add(b(new Tt(0.05, 0.12, 10), i, [0, o + 0.1, -0.12], [-1.1, 0, 0])), Be(e, o + 5e-3, 0.08, j("rod_eye", 1118481, 0.3), 0.03, 9e-3), e.add(b(new Tt(0.05, 0.12, 10), j("rod_beard", 9210244, 0.95), [0, o - 0.08, 0.07], [Math.PI + 0.25, 0, 0]));
  const a = j("rod_leather", 4863012, 0.8);
  e.add(b(new V(0.03, 0.5, 0.02), a, [0, 0.47, 0.11], [0.2, 0, 0.62])), e.add(b(new Z(0.05, 0.045, 0.32, 12), a, [0.04, 0.56, -0.16], [0.25, 0, -0.35])), [12730636, 959977, 8141549, 6660877].forEach((M, S) => {
    const P = 0.04 + (S - 1.5) * 0.018;
    e.add(at(j("rod_wood", 5980976, 0.7), [P + 0.02, 0.66, -0.2], [P + 0.1, 0.86, -0.25], 7e-3, 6e-3)), e.add(b(new q(0.012, 8, 6), Vt(`rod_tip_${S}`, M, 0.9), [P + 0.1, 0.865, -0.25]));
  });
  const [r, l, c] = s.handR;
  e.add(at(j("rod_wood", 5980976, 0.7), [r - 0.02, l - 0.02, c - 0.02], [r + 0.05, l + 0.2, c + 0.1], 9e-3, 7e-3)), e.add(b(new q(0.018, 10, 8), Vt("rod_live", 9684477, 1.8), [r + 0.05, l + 0.21, c + 0.1]));
  const d = j("rod_iron", 4934479, 0.45, 0.75), [u, p, w] = s.handL;
  e.add(b(new dt(0.04, 0.012, 6, 14), d, [u, p + 0.05, w - 0.03], [Math.PI / 2 - 0.4, 0, 0]));
  for (const M of $i(d, [u, p + 0.02, w - 0.03], [u - 0.02, p - 0.12, w - 0.02], 0.016, 4e-3)) e.add(M);
  return Nt("Exiled Rodwright", s);
}
function Bc() {
  const i = new h.Group(), t = j("ogre_skin", 7305813, 0.78), s = j("ogre_apron", 4861984, 0.82), e = j("ogre_cloth", 3947059, 0.95);
  i.add(at(e, [0.11, 0, 0], [0.12, 0.32, 0], 0.075, 0.08), at(e, [-0.11, 0, 0], [-0.12, 0.32, 0], 0.075, 0.08)), i.add(b(new V(0.13, 0.06, 0.18), j("ogre_boot", 2760986, 0.8), [0.11, 0.03, 0.03]), b(new V(0.13, 0.06, 0.18), j("ogre_boot", 2760986, 0.8), [-0.11, 0.03, 0.03])), i.add(b(new q(0.26, 20, 14), t, [0, 0.55, 0.02], void 0, [1.05, 1, 0.9])), i.add(b(new q(0.22, 18, 12), t, [0, 0.78, -0.02], void 0, [1.25, 0.8, 0.9])), i.add(b(jt([[0.27, 0], [0.275, 0.2], [0.25, 0.42], [0.18, 0.55]], 24, -Math.PI * 0.42, Math.PI * 0.84), s, [0, 0.33, 0.03])), i.add(b(new V(0.12, 0.08, 0.02), j("ogre_soot", 2365972, 0.9), [0.06, 0.45, 0.28], [-0.15, 0, 0]));
  const o = 0.98;
  i.add(b(new q(0.12, 16, 12), t, [0, o, 0.08], void 0, [1.05, 0.95, 1])), i.add(b(new V(0.2, 0.04, 0.08), t, [0, o + 0.04, 0.16], [0.25, 0, 0])), Be(i, o + 0.01, 0.19, Vt("ogre_eye", 16757575, 0.6), 0.045, 0.012);
  const a = j("ogre_tusk", 15260864, 0.45);
  i.add(b(new Tt(0.018, 0.07, 8), a, [0.045, o - 0.06, 0.18], [-0.3, 0, -0.2]), b(new Tt(0.018, 0.07, 8), a, [-0.045, o - 0.06, 0.18], [-0.3, 0, 0.2])), i.add(at(t, [0.28, 0.84, 0], [0.36, 0.6, 0.06], 0.085, 0.07), at(t, [0.36, 0.6, 0.06], [0.3, 0.5, 0.2], 0.07, 0.065)), i.add(at(t, [-0.28, 0.84, 0], [-0.36, 0.6, 0.04], 0.085, 0.07), at(t, [-0.36, 0.6, 0.04], [-0.38, 0.4, 0.1], 0.07, 0.065)), i.add(b(new q(0.07, 12, 10), t, [0.3, 0.5, 0.2]), b(new q(0.07, 12, 10), t, [-0.38, 0.38, 0.1]));
  const n = j("ogre_haft", 4863782, 0.85), r = j("ogre_steel", 5592924, 0.4, 0.8);
  i.add(at(n, [0.3, 0.42, 0.22], [0.3, 0.92, 0], 0.022, 0.02)), i.add(b(new V(0.22, 0.11, 0.11), r, [0.3, 0.96, -0.02], [0.45, 0, 0])), i.add(b(new Z(0.075, 0.08, 0.1, 14), s, [-0.37, 0.47, 0.08], [0.2, 0, -0.1]));
  const l = new h.Group();
  l.position.set(-0.42, 0, 0.32), l.add(b(new V(0.16, 0.12, 0.12), r, [0, 0.06, 0])), l.add(b(new V(0.09, 0.1, 0.07), r, [0, 0.16, 0])), l.add(b(new V(0.26, 0.07, 0.12), r, [0.02, 0.24, 0])), l.add(b(new Tt(0.05, 0.12, 10), r, [0.2, 0.24, 0], [0, 0, -Math.PI / 2])), l.add(b(new q(0.014, 6, 5), Vt("ogre_ember", 16742954, 2.2), [-0.03, 0.28, 0.02])), l.add(b(new q(0.01, 6, 5), Vt("ogre_ember", 16742954, 2.2), [0.04, 0.28, -0.02])), i.add(l);
  const c = Nt("Ogre Smith", { body: i }, [l], 0.9);
  return c.userData.glow = null, c;
}
function Ec() {
  const i = j("broker_coat", 2824748, 0.6), t = j("broker_skin", 10259066, 0.7), s = ae({ coat: i, skin: t, h: 0.7, w: 0.13, hem: 0.17, folds: 5 }), e = s.body, o = s.headY, a = j("broker_gold", 13214282, 0.3, 0.85);
  e.add(b(new V(0.012, 0.6, 0.012), a, [0.035, 0.36, 0.125], [0.12, 0, 0])), e.add(b(new V(0.012, 0.6, 0.012), a, [-0.035, 0.36, 0.125], [0.12, 0, 0])), e.add(b(new V(0.07, 0.22, 0.02), j("broker_vest", 7020330, 0.55), [0, 0.56, 0.125]));
  const n = j("broker_mask", 15327958, 0.25);
  e.add(b(new q(0.088, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), n, [0, o, 0.018], [Math.PI / 2 - 0.1, 0, 0], [0.98, 0.6, 1.08]));
  const r = j("broker_ink", 1708050, 0.4);
  e.add(b(new dt(0.04, 7e-3, 6, 16, Math.PI * 0.9), r, [0, o - 0.022, 0.085], [0, 0, Math.PI * 1.05], [1.2, 0.8, 1])), e.add(b(new V(0.03, 6e-3, 0.01), r, [0.033, o + 0.025, 0.088], [0, 0, -0.25]), b(new V(0.03, 6e-3, 0.01), r, [-0.033, o + 0.025, 0.088], [0, 0, 0.25]));
  const l = j("broker_hat", 1380373, 0.5);
  e.add(b(new Z(0.13, 0.13, 0.012, 22), l, [0, o + 0.08, 0])), e.add(b(new Z(0.078, 0.072, 0.17, 20), l, [0, o + 0.17, 0])), e.add(b(new Z(0.074, 0.074, 0.025, 20), a, [0, o + 0.105, 0]));
  const [c, d, u] = s.handR;
  e.add(at(j("broker_cane", 1709078, 0.35, 0.2), [c + 0.02, 0, u + 0.06], [c, d + 0.02, u], 9e-3, 0.011)), e.add(b(new q(0.026, 12, 10), a, [c, d + 0.04, u])), e.add(b(new q(0.05, 12, 10), j("broker_purse", 4864546, 0.8), [-0.15, 0.32, 0.06], void 0, [1, 1.2, 0.8])), e.add(b(new q(0.014, 8, 6), a, [-0.15, 0.38, 0.1]));
  const [p, w, M] = s.handL;
  return e.add(b(new Z(0.02, 0.02, 4e-3, 14), a, [p, w + 0.04, M + 0.02], [Math.PI / 2, 0, 0.3])), Nt("Grinning Broker", s);
}
function Oc() {
  const i = j("sluice_oilskin", 4147758, 0.42), t = j("sluice_skin", 12753532, 0.75), s = ae({ coat: i, skin: t, h: 0.58, w: 0.17, hem: 0.23, folds: 5 }), e = s.body, o = s.headY;
  e.add(b(jt([[0.1, 0], [0.098, 0.05], [0.075, 0.09], [1e-3, 0.1]], 18), i, [0, o + 0.04, -0.01], [-0.12, 0, 0])), e.add(b(jt([[0.19, -0.035], [0.15, -0.012], [0.1, 0], [0.09, 5e-3]], 22), i, [0, o + 0.045, -0.04], [-0.28, 0, 0], [1, 1, 1.18])), Be(e, o + 5e-3, 0.086, j("sluice_eye", 1118481, 0.3), 0.032, 9e-3), e.add(b(new q(0.06, 12, 8), j("sluice_beard", 7031346, 0.95), [0, o - 0.06, 0.06], void 0, [1.1, 0.8, 0.8]));
  const a = j("sluice_rubber", 2040609, 0.35);
  e.add(b(new Z(0.24, 0.235, 0.14, 24), a, [0, 0.07, 0])), e.add(b(new dt(0.175, 0.02, 6, 24), j("sluice_belt", 3811868, 0.7), [0, 0.34, 0], [Math.PI / 2, 0, 0])), e.add(b(new V(0.05, 0.04, 0.02), j("sluice_brass", 11897402, 0.35, 0.8), [0, 0.34, 0.18]));
  const n = j("sluice_iron", 4867136, 0.5, 0.7), [r, l, c] = s.handR;
  return e.add(at(n, [r, l, c], [r - 0.08, l + 0.5, c - 0.3], 0.016)), e.add(at(n, [r - 0.16, l + 0.5, c - 0.3], [r + 0, l + 0.5, c - 0.3], 0.014)), e.add(b(new V(0.05, 0.05, 0.05), n, [r + 5e-3, l - 0.03, c + 0.02])), e.add(b(new dt(0.035, 6e-3, 6, 14), n, [-0.17, 0.3, 0.08], [0, 1.2, 0])), Nt("Sluice Warden", s);
}
function Wc() {
  const i = j("widow_dress", 1512474, 0.7), t = j("widow_skin", 13351080, 0.7), s = ae({ coat: i, skin: t, h: 0.6, w: 0.12, hem: 0.24, folds: 11 }), e = s.body, o = s.headY, a = ut("npc_widow_veil", () => Xa(new h.MeshStandardMaterial({ color: 854799, transparent: !0, opacity: 0.78, depthWrite: !1, roughness: 0.9, side: h.DoubleSide }), 11056320, 0.2));
  e.add(b(vs([[0.16, o - 0.2], [0.12, o - 0.05], [0.1, o + 0.06], [0.04, o + 0.11]], 9, 0.012, 22), a)), e.add(b(new Z(0.06, 0.07, 0.03, 16), i, [0, o + 0.1, 0])), e.add(b(new dt(0.075, 0.012, 6, 20), j("widow_lace", 4867664, 0.95), [0, 0.6, 0.01], [Math.PI / 2, 0, 0])), e.add(b(new q(0.016, 10, 8), j("widow_cameo", 14207152, 0.4), [0, 0.55, 0.12], void 0, [1, 1.2, 0.5]));
  const n = j("widow_iron", 5985356, 0.45, 0.75);
  e.add(b(new dt(0.05, 7e-3, 6, 16), n, [-0.13, 0.32, 0.12], [0.3, 0.6, 0]));
  for (let p = 0; p < 3; p++) e.add(b(new V(0.012, 0.07, 6e-3), n, [-0.13 + (p - 1) * 0.03, 0.26, 0.15], [0, 0, (p - 1) * 0.3]));
  const [r, l, c] = s.handR;
  e.add(b(new Z(0.04, 0.035, 0.012, 14), n, [r - 0.06, l + 0.02, c + 0.04])), e.add(b(new Z(0.014, 0.016, 0.06, 10), j("widow_wax", 15261896, 0.6), [r - 0.06, l + 0.055, c + 0.04]));
  const d = b(new q(0.012, 8, 6), Vt("widow_flame", 16760944, 2.6), [r - 0.06, l + 0.1, c + 0.04], void 0, [1, 1.7, 1]);
  e.add(d);
  const u = Nt("Turnkey's Widow", s, [d]);
  return to(u, d), u;
}
function Vc() {
  const i = j("carto_coat", 4864554, 0.88), t = j("carto_skin", 13149318, 0.75), s = ae({ coat: i, skin: t, h: 0.58, w: 0.14, hem: 0.19, hunch: 0.06, folds: 7 }), e = s.body, o = s.headY;
  e.add(b(jt([[0.1, 0], [0.095, 0.04], [0.06, 0.07], [1e-3, 0.075]], 18), j("carto_cap", 2898490, 0.9), [0, o + 0.05, 0.05], [0.15, 0, 0.1])), e.add(at(j("carto_quill", 15262416, 0.6), [0.07, o + 0.08, 0.02], [0.16, o + 0.24, -0.08], 6e-3, 0.014, 6));
  const a = j("carto_brass", 11570506, 0.35, 0.8);
  e.add(b(new dt(0.02, 4e-3, 6, 14), a, [0.03, o + 0.01, 0.14]), b(new dt(0.02, 4e-3, 6, 14), a, [-0.03, o + 0.01, 0.14])), e.add(b(new q(0.07, 12, 8), j("carto_hair", 11841188, 0.95), [0, o - 0.02, 0], void 0, [1.3, 0.55, 1.1]));
  const n = j("carto_leather", 6177064, 0.8);
  e.add(b(new V(0.24, 0.26, 0.12), n, [0, 0.5, -0.17], [0.15, 0, 0]));
  for (let w = 0; w < 3; w++) e.add(b(new Z(0.03, 0.03, 0.32, 12), j("carto_case", 3812386, 0.6), [-0.07 + w * 0.07, 0.72, -0.2], [0.2, 0, 0.12 * (w - 1)]));
  e.add(b(new V(0.03, 0.4, 0.015), n, [0.09, 0.48, 0.05], [0.1, 0, 0]), b(new V(0.03, 0.4, 0.015), n, [-0.09, 0.48, 0.05], [0.1, 0, 0]));
  const r = j("carto_paper", 14207136, 0.9, 0, { side: h.DoubleSide }), [l, c, d] = s.handR, [u, , p] = s.handL;
  return e.add(b(new h.PlaneGeometry(Math.abs(l - u) + 0.04, 0.16), r, [(l + u) / 2, c + 0.03, (d + p) / 2 + 0.03], [-0.9, 0, 0])), e.add(b(new Z(0.018, 0.018, 0.17, 10), r, [l + 0.02, c + 0.03, d + 0.03], [0.67, 0, 0])), e.add(b(new V(0.05, 4e-3, 0.04), j("carto_ink", 7027242, 0.9), [l - 0.08, c + 0.05, d + 0.05], [-0.9, 0, 0.3])), Nt("Lost Cartographer", s);
}
function Nc() {
  const i = j("fencer_coat", 5919824, 0.75), t = j("fencer_skin", 11049616, 0.7), s = ae({ coat: i, skin: t, h: 0.66, w: 0.13, hem: 0.18, folds: 6, raiseR: !0 }), e = s.body, o = s.headY, a = j("fencer_hair", 14209736, 0.9);
  e.add(b(new q(0.096, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [0, o + 0.02, -0.02], [-0.5, 0, 0], [1.05, 1, 1.15])), e.add(at(a, [0, o + 0.02, -0.09], [0, o - 0.16, -0.13], 0.03, 0.012, 8));
  for (const d of [-0.05, 0.05]) e.add(at(a, [d, o + 0.06, 0.03], [d * 1.6, o - 0.04, 0.02], 0.016, 6e-3, 6));
  e.add(b(new V(6e-3, 0.05, 4e-3), j("fencer_scar", 7023146, 0.7), [0.046, o - 0.04, 0.077], [0, 0, 0.3])), Be(e, o + 5e-3, 0.085, Vt("fencer_eye", 16752736, 0.5), 0.03, 9e-3), e.add(b(vs([[0.16, 0.3], [0.15, 0.45], [0.13, 0.62]], 5, 0.02, 18), j("fencer_cape", 2761762, 0.85), [-0.04, 0, -0.03], [0, 0.4, 0], [0.8, 1, 0.9]));
  for (let d = 0; d < 5; d++) {
    const u = 1.6 + d * 0.35;
    e.add(b(new q(9e-3, 6, 5), Vt("fencer_ember", 16738858, 2), [-0.04 + Math.cos(u) * 0.13, 0.3, Math.sin(u) * -0.12]));
  }
  e.add(b(new Z(0.07, 0.085, 0.07, 18, 1, !0), i, [0, 0.69, 0])), e.add(b(new dt(0.14, 0.018, 6, 24), j("fencer_sash", 8003359, 0.7), [0, 0.38, 0], [Math.PI / 2 + 0.15, 0, 0]));
  const n = j("fencer_steel", 13159634, 0.22, 0.9), [r, l, c] = s.handR;
  return e.add(b(new dt(0.035, 5e-3, 6, 14, Math.PI * 1.3), n, [r, l + 0.02, c + 0.02], [0, Math.PI / 2, 0])), e.add(at(n, [r, l + 0.02, c + 0.02], [r - 0.08, l + 0.62, c + 0.28], 6e-3, 3e-3, 6)), e.add(b(new q(0.016, 8, 6), n, [r + 5e-3, l - 0.04, c - 0.01])), Nt("Ashen Fencing Master", s);
}
function $c() {
  const i = j("lamp_coat", 3881562, 0.62), t = j("lamp_skin", 10519664, 0.7), s = ae({ coat: i, skin: t, h: 0.6, w: 0.135, hem: 0.18, folds: 6 }), e = s.body, o = s.headY, a = j("lamp_brass", 11569726, 0.35, 0.8);
  e.add(b(new V(0.03, 0.5, 0.012), a, [0, 0.4, 0.13], [0.1, 0, 0.6])), e.add(b(new Z(0.1, 0.09, 0.05, 18), j("lamp_collar", 2763072, 0.6), [0, o - 0.08, 0])), e.add(b(new q(0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), j("lamp_cap", 2302522, 0.7), [0, o + 0.03, -0.01], [-0.25, 0, 0])), e.add(b(new Z(0.018, 0.018, 6e-3, 12), a, [0, o + 0.07, 0.075], [Math.PI / 2 - 0.3, 0, 0]));
  const [n, r, l] = s.handR, c = j("lamp_pole", 3811868, 0.6);
  e.add(at(c, [n + 0.02, 0, l + 0.02], [n - 0.03, r + 0.55, l - 0.04], 8e-3, 7e-3)), e.add(b(new Z(4e-3, 0.026, 0.05, 12), a, [n - 0.033, r + 0.58, l - 0.045]));
  const [d, u, p] = s.handL;
  return e.add(b(new V(0.07, 0.09, 0.07), j("lamp_glass", 1844528, 0.15, 0.1), [d, u - 0.07, p + 0.02])), e.add(b(new Z(0.045, 0.045, 0.012, 12), a, [d, u - 0.02, p + 0.02])), e.add(b(new Z(0.045, 0.045, 0.012, 12), a, [d, u - 0.12, p + 0.02])), e.add(b(new dt(0.022, 4e-3, 6, 12), a, [d, u, p + 0.02])), Nt("Court Lamplighter", s);
}
function Uc() {
  const i = j("scribe_robe", 4867136, 0.8), t = j("scribe_skin", 9402472, 0.7), s = ae({ coat: i, skin: t, h: 0.64, w: 0.13, hem: 0.2, folds: 7 }), e = s.body, o = s.headY, a = j("scribe_ember", 16747066, 0.4, 0, { emissive: 16738842, emissiveIntensity: 1.2 });
  e.add(b(new dt(0.09, 0.03, 8, 16), j("scribe_hood", 3617327, 0.85), [0, o - 0.06, -0.03], [Math.PI / 2 + 0.3, 0, 0])), e.add(b(new Z(0.2, 0.2, 0.02, 20), j("scribe_ash", 2762018, 0.95), [0, 0.03, 0])), e.add(at(j("scribe_quill", 15261904, 0.6), [0.07, o + 0.02, -0.01], [0.11, o + 0.13, -0.05], 4e-3, 0.012, 6));
  const [n, r, l] = s.handR, [c, , d] = s.handL, u = (n + c) / 2, p = Math.max(l, d) + 0.05, w = j("scribe_cover", 3808788, 0.7), M = j("scribe_page", 14207920, 0.9);
  return e.add(b(new V(0.12, 0.012, 0.15), w, [u - 0.06, r, p], [0, 0, 0.25])), e.add(b(new V(0.12, 0.012, 0.15), w, [u + 0.06, r, p], [0, 0, -0.25])), e.add(b(new V(0.1, 0.01, 0.13), M, [u - 0.055, r + 0.012, p], [0, 0, 0.25])), e.add(b(new V(0.1, 0.01, 0.13), M, [u + 0.055, r + 0.012, p], [0, 0, -0.25])), e.add(b(new V(6e-3, 6e-3, 0.13), a, [u + 0.1, r + 0.035, p], [0, 0, -0.25])), Nt("Ember Scribe", s);
}
const Hc = {
  "Court Lamplighter": $c,
  "Ember Scribe": Uc,
  "Drowned Lamplighter": c0,
  "Exiled Rodwright": Lc,
  "Ogre Smith": Bc,
  "Grinning Broker": Ec,
  "Sluice Warden": Oc,
  "Turnkey's Widow": Wc,
  "Lost Cartographer": Vc,
  "Ashen Fencing Master": Nc
};
function jc(i) {
  return (Hc[i] ?? c0)();
}
function Xc() {
  const i = new h.Group(), t = j("prisoner_rags", 7036492, 0.95), s = j("prisoner_skin", 12163710, 0.8), e = j("prisoner_iron", 4671050, 0.45, 0.75);
  i.add(at(t, [0.08, 0.04, -0.12], [0.08, 0.05, 0.08], 0.045), at(t, [-0.08, 0.04, -0.12], [-0.08, 0.05, 0.08], 0.045)), i.add(at(t, [0.08, 0.06, 0.08], [0.06, 0.24, -0.02], 0.05, 0.055), at(t, [-0.08, 0.06, 0.08], [-0.06, 0.24, -0.02], 0.05, 0.055)), i.add(b(vs([[0.13, 0.2], [0.12, 0.3], [0.1, 0.44], [0.05, 0.48]], 6, 0.02, 18), t, [0, 0, 0.02], [0.35, 0, 0])), i.add(b(new q(0.08, 14, 10), s, [0, 0.52, 0.16], void 0, [0.92, 1.05, 0.96])), i.add(b(new q(0.08, 12, 8), j("prisoner_hair", 3024416, 0.95), [0, 0.55, 0.14], void 0, [1.05, 0.8, 1.05])), i.add(at(s, [0.1, 0.42, 0.1], [0.04, 0.27, 0.2], 0.032, 0.028), at(s, [-0.1, 0.42, 0.1], [-0.04, 0.27, 0.2], 0.032, 0.028)), i.add(b(new dt(0.034, 0.012, 6, 14), e, [0.035, 0.27, 0.2], [0, Math.PI / 2, 0]), b(new dt(0.034, 0.012, 6, 14), e, [-0.035, 0.27, 0.2], [0, Math.PI / 2, 0])), i.add(b(new Z(0.05, 0.06, 0.03, 12), e, [0, 0.015, 0.36])), i.add(b(new dt(0.04, 0.01, 6, 14), e, [0, 0.05, 0.36], [0, 0, 0]));
  for (const a of $i(e, [0, 0.06, 0.34], [0, 0.25, 0.21], 0.018, 5e-3)) i.add(a);
  const o = Nt("prisoner", { body: i }, [], 0.5);
  return o.userData.idle = !1, o;
}
function Yc() {
  const i = new h.Group(), t = j("explorer_cloth", 5991246, 0.92), s = j("explorer_leather", 7031342, 0.85), e = j("explorer_skin", 13148803, 0.8), o = j("explorer_bandage", 12143176, 0.9);
  i.add(at(t, [0.08, 0.05, 0], [0.09, 0.05, 0.3], 0.05, 0.045), at(t, [-0.08, 0.05, 0], [-0.06, 0.2, 0.16], 0.05, 0.045)), i.add(at(t, [-0.06, 0.2, 0.16], [-0.06, 0.04, 0.3], 0.045, 0.04)), i.add(b(new dt(0.052, 0.018, 6, 12), o, [0.085, 0.05, 0.16], [0, 0, Math.PI / 2])), i.add(b(vs([[0.13, 0.04], [0.13, 0.16], [0.11, 0.32], [0.05, 0.38]], 6, 0.02, 16), s, [0, 0, -0.04], [-0.3, 0, 0])), i.add(b(new V(0.26, 0.22, 0.14), j("explorer_pack", 4864552, 0.9), [0, 0.16, -0.2], [-0.2, 0, 0])), i.add(b(new q(0.075, 14, 10), e, [0, 0.44, -0.1], void 0, [0.92, 1.05, 0.96])), i.add(b(new q(0.08, 12, 8), j("explorer_hood", 4147767, 0.95), [0, 0.47, -0.12], void 0, [1.1, 0.9, 1.1])), i.add(at(e, [0.11, 0.32, -0.02], [0.09, 0.12, 0.14], 0.03, 0.026), at(e, [-0.11, 0.32, -0.02], [-0.2, 0.08, 0.06], 0.03, 0.026));
  const a = j("explorer_lamp", 9071931, 0.5, 0.6);
  i.add(b(new Z(0.04, 0.05, 0.1, 8), a, [0.28, 0.05, 0.08])), i.add(b(new q(0.03, 8, 6), new h.MeshBasicMaterial({ color: 16761963 }), [0.28, 0.12, 0.08]));
  const n = Nt("explorer", { body: i }, [], 0.5);
  return n.userData.idle = !1, n;
}
const ga = {
  quartermaster: { coat: 5913898, sleeve: 8017460, apron: 9071172, beard: 9077880, hat: 3811870, band: 9054750, feather: 13123626, ledger: 5971738, bearded: !0, head: "hat", tool: "ledger", lamp: 16761963, glow: 1.8 },
  armorer: { coat: 3879728, sleeve: 9267794, apron: 2826523, beard: 3810328, hat: 2761762, band: 14251839, feather: 14251839, ledger: 4868688, bearded: !0, head: "bald", tool: "hammer", lamp: 16747068, glow: 2.1 },
  alchemist: { coat: 3099194, sleeve: 4154192, apron: 12170382, beard: 14210244, hat: 2504749, band: 7319164, feather: 7319164, ledger: 3099194, bearded: !1, head: "cap", tool: "flask", lamp: 10350760, glow: 1.6 },
  arcanist: { coat: 3813212, sleeve: 5325692, apron: 2761284, beard: 13618144, hat: 2761284, band: 13938794, feather: 9404374, ledger: 3813212, bearded: !0, head: "circlet", tool: "orb", lamp: 12166911, glow: 1.9 },
  curio: { coat: 7221043, sleeve: 9192e3, apron: 11568958, beard: 2760214, hat: 13214286, band: 4161414, feather: 4161414, ledger: 7221043, bearded: !0, head: "turban", tool: "idol", lamp: 16765562, glow: 1.8 },
  peddler: { coat: 7036741, sleeve: 8220754, apron: 5529663, beard: 10721926, hat: 4999733, band: 5529663, feather: 10135646, ledger: 5529663, bearded: !0, head: "hood", tool: "staff", lamp: 16761963, glow: 1.6 },
  archivist: { coat: 3360602, sleeve: 4612216, apron: 2766658, beard: 14867920, hat: 2766658, band: 13219978, feather: 15260864, ledger: 3360602, bearded: !1, head: "cap", tool: "scroll", lamp: 16769710, glow: 2 },
  lampless: { coat: 1512735, sleeve: 2038826, apron: 1052438, beard: 1512735, hat: 1183769, band: 2893888, feather: 2893888, ledger: 1052438, bearded: !1, head: "hood", tool: "none", lamp: 7301808, glow: 0.5 }
};
function Kc(i, t, s, e) {
  const o = j(`merchant_hat_${s}`, t.hat, 0.85), a = j(`merchant_band_${s}`, t.band, 0.5);
  switch (t.head) {
    case "cap":
      i.add(b(new Z(0.075, 0.1, 0.07, 18), o, [0, e + 0.085, -5e-3])), i.add(b(new dt(0.098, 0.01, 6, 22), a, [0, e + 0.055, 0], [Math.PI / 2, 0, 0]));
      break;
    case "hood":
      i.add(b(new q(0.125, 16, 12), o, [0, e + 0.03, -0.035], void 0, [1, 1.12, 0.95])), i.add(b(new dt(0.1, 0.018, 8, 22), o, [0, e + 0.01, 0.045]));
      break;
    case "circlet":
      i.add(b(new dt(0.095, 9e-3, 6, 24), j("merchant_circlet", t.band, 0.3, 0.85), [0, e + 0.05, 0], [Math.PI / 2, 0, 0])), i.add(b(new q(0.017, 10, 8), Vt("merchant_circlet_gem", t.lamp, 1.2), [0, e + 0.055, 0.095]));
      break;
    case "turban":
      for (const [n, r] of [[0.06, 0.092], [0.09, 0.08], [0.115, 0.055]]) i.add(b(new dt(r, 0.028, 8, 24), o, [0, e + n, 0], [Math.PI / 2 + 0.12, 0, 0]));
      i.add(b(new q(0.02, 10, 8), a, [0, e + 0.09, 0.105]));
      break;
    default:
      i.add(b(new dt(0.093, 0.013, 6, 22), a, [0, e + 0.045, 0], [Math.PI / 2, 0, 0]));
  }
}
function qc(i, t, s, e, o) {
  const a = j("merchant_wood", 5914664, 0.85), n = j("merchant_steel", 9146264, 0.35, 0.8), r = j("merchant_gold", 13936188, 0.3, 0.85);
  switch (t) {
    case "hammer":
      i.add(at(a, [s, e - 0.06, o], [s, e + 0.14, o + 0.03], 0.011)), i.add(b(new V(0.11, 0.055, 0.055), n, [s, e + 0.15, o + 0.03], [0.15, 0.3, 0]));
      break;
    case "flask":
      i.add(b(new q(0.045, 14, 10), Vt("merchant_flask", 8380556, 0.7), [s, e + 0.02, o + 0.03])), i.add(b(new Z(0.014, 0.018, 0.05, 10), j("merchant_glass", 13625564, 0.2), [s, e + 0.075, o + 0.03])), i.add(b(new Z(0.017, 0.017, 0.018, 8), a, [s, e + 0.105, o + 0.03]));
      break;
    case "orb":
      i.add(b(new dt(0.04, 7e-3, 6, 20), r, [s, e + 0.015, o + 0.03], [Math.PI / 2, 0, 0])), i.add(b(new q(0.042, 16, 12), Vt("merchant_orb", 10521855, 1.1), [s, e + 0.05, o + 0.03]));
      break;
    case "idol":
      i.add(b(new V(0.05, 0.02, 0.05), a, [s, e + 0.01, o + 0.03])), i.add(b(new Z(0.014, 0.028, 0.08, 10), r, [s, e + 0.055, o + 0.03])), i.add(b(new q(0.02, 10, 8), r, [s, e + 0.11, o + 0.03]));
      break;
    case "staff":
      i.add(at(a, [s, 0.02, o + 0.02], [s, e + 0.3, o + 0.02], 0.012)), i.add(b(new q(0.05, 12, 10), j("merchant_bundle", 9071172, 0.9), [s, e + 0.26, o - 0.03], void 0, [1.1, 0.85, 1]));
      break;
    case "scroll":
      i.add(b(new V(0.12, 4e-3, 0.13), j("merchant_page", 15260864, 0.9), [s + 0.04, e + 0.03, o + 0.03], [0.5, 0, 0.05]));
      for (const l of [-0.065, 0.065]) i.add(b(new Z(0.011, 0.011, 0.15, 8), a, [s + 0.04, e + 0.033 - l * 0.48, o + 0.03 + l * 0.88], [0, 0, Math.PI / 2]));
      break;
  }
}
function Qc(i = "quartermaster") {
  const t = ga[i] ?? ga.quartermaster, s = j(`merchant_coat_${i}`, t.coat, 0.82), e = j("merchant_skin", 12884602, 0.75), o = ae({ coat: s, skin: e, h: 0.6, w: 0.17, hem: 0.24, folds: 7, sleeve: j(`merchant_sleeve_${i}`, t.sleeve, 0.85) }), a = o.body, n = o.headY, r = j(`merchant_apron_${i}`, t.apron, 0.7);
  a.add(b(new V(0.2, 0.34, 0.02), r, [0, 0.3, 0.2], [0.18, 0, 0])), a.add(b(new V(0.1, 0.06, 0.02), j("merchant_pocket", 7032624, 0.75), [0, 0.24, 0.225], [0.18, 0, 0])), a.add(b(new dt(0.19, 0.018, 6, 26), j("merchant_belt", 3022872, 0.6), [0, 0.44, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]));
  const l = j("merchant_gold", 13936188, 0.3, 0.85);
  a.add(b(new q(0.016, 8, 6), l, [0, 0.44, 0.17])), a.add(b(new q(0.055, 12, 10), j("merchant_purse", 4863522, 0.85), [0.18, 0.36, 0.04], void 0, [1, 1.25, 0.85]));
  const c = j(`merchant_beard_${i}`, t.beard, 0.95);
  if (t.bearded && a.add(b(new q(0.07, 12, 10), c, [0, n - 0.06, 0.05], void 0, [1.1, 1.05, 0.8])), a.add(b(new q(0.022, 8, 6), e, [0, n, 0.09])), Be(a, n + 0.025, 0.08, j("merchant_eye", 1709072, 0.4), 0.032, 0.01), t.head === "hat") {
    const v = j(`merchant_hat_${i}`, t.hat, 0.8);
    a.add(b(new Z(0.17, 0.17, 0.014, 24), v, [0, n + 0.07, 0])), a.add(b(new Z(0.08, 0.095, 0.09, 20), v, [0, n + 0.12, 0])), a.add(b(new Z(0.097, 0.097, 0.02, 20), j(`merchant_band_${i}`, t.band, 0.6), [0, n + 0.09, 0])), a.add(at(j(`merchant_feather_${i}`, t.feather, 0.7), [-0.08, n + 0.1, -0.02], [-0.16, n + 0.26, -0.1], 0.016, 4e-3, 6));
  } else Kc(a, t, i, n);
  const [d, u, p] = o.handL;
  t.tool === "ledger" ? (a.add(b(new V(0.12, 0.016, 0.09), j(`merchant_ledger_${i}`, t.ledger, 0.7), [d + 0.04, u + 0.03, p + 0.03], [0.5, 0, 0.1])), a.add(b(new V(0.11, 8e-3, 0.08), j("merchant_page", 15260864, 0.9), [d + 0.04, u + 0.042, p + 0.03], [0.5, 0, 0.1]))) : qc(a, t.tool, d, u, p);
  const [w, M, S] = o.handR, P = j("merchant_brass", 10517050, 0.4, 0.7);
  a.add(at(P, [w, M, S], [w, M - 0.08, S], 4e-3)), a.add(b(new Z(0.035, 0.04, 0.012, 10), P, [w, M - 0.08, S])), a.add(b(new Z(0.04, 0.04, 0.012, 10), P, [w, M - 0.17, S]));
  const y = b(new Z(0.03, 0.034, 0.075, 10), Vt(`merchant_lamp_${i}`, t.lamp, t.glow), [w, M - 0.125, S]), f = Nt(Un[i]?.name ?? "Dungeon Merchant", o, [y], 0.7);
  return o.body.add(y), to(f, y), f;
}
const wa = /* @__PURE__ */ new Map();
function Zc(i, t) {
  if (typeof document > "u") return null;
  const s = `${i}:${t ?? ""}`, e = wa.get(s);
  if (e) return e;
  const o = document.createElement("canvas");
  o.width = 128, o.height = 64;
  const a = o.getContext("2d");
  if (!a) return null;
  a.fillStyle = t ? "#f2d27a" : "#e9dcbc", a.fillRect(0, 0, 128, 64), a.strokeStyle = "#5b3a1e", a.lineWidth = 5, a.strokeRect(3, 3, 122, 58), a.fillStyle = "#2a1a0e", a.textAlign = "center", a.textBaseline = "middle", a.font = "bold 34px sans-serif", t ? (a.fillText(`${i}g`, 64, 40), a.font = "bold 18px sans-serif", a.fillStyle = "#8a2a1e", a.fillText(`${t}g`, 64, 15), a.fillRect(40, 14, 48, 3)) : a.fillText(`${i}g`, 64, 34);
  const n = new h.CanvasTexture(o);
  return n.colorSpace = h.SRGBColorSpace, wa.set(s, n), n;
}
function Ei(i) {
  const t = { "Old Brigid": [5200710, 13223099], Tallow: [7031348, 3811870], "Brother Corin": [5919048, 8018488], Mirella: [4867683, 2103322] }[i] ?? [5919048, 3811870], s = j(`camper_cloak_${t[0]}`, t[0], 0.92), e = j("camper_skin", 12424308, 0.78), o = ae({ coat: s, skin: e, h: 0.55, w: 0.14, hem: 0.21, folds: 9, hunch: 0.05 }), a = o.body, n = o.headY;
  a.add(b(new q(0.096, 14, 10), j(`camper_hair_${t[1]}`, t[1], 0.95), [0, n + 0.025, 0.025], void 0, [1.02, 0.92, 0.95])), a.add(b(new dt(0.1, 0.035, 8, 20), s, [0, n - 0.1, 0.01], [Math.PI / 2.3, 0, 0], [1.15, 1, 1])), a.add(b(new Z(0.075, 0.075, 0.32, 12), j("camper_roll", 8219212, 0.95), [0, 0.44, -0.16], [0, 0, Math.PI / 2]));
  for (const r of [-0.09, 0.09]) a.add(b(new dt(0.077, 0.01, 6, 16), j("camper_strap", 3351834, 0.8), [r, 0.44, -0.16], [0, Math.PI / 2, 0]));
  return Be(a, n + 0.012, 0.135, j("camper_eye", 1709330, 0.4)), Nt(`camper ${i}`, o);
}
const ee = 0.34;
function Jc(i, t, s = 0, e = !1) {
  const o = new h.Group();
  o.name = "shop:stall";
  const a = j("stall_wood", 7031342, 0.88), n = j("stall_wood_dark", 4862496, 0.9), r = [8006186, 2771562, 3824170, 6965786], l = e ? j("stall_cloth_show", 3809098, 0.8) : j(`stall_cloth_${s % r.length}`, r[s % r.length], 0.95);
  if (e) {
    const d = j("stall_gilt", 13936970, 0.35);
    o.add(b(new V(0.56, 0.01, 0.56), d, [0, ee + 1e-3, 0]), b(new V(0.52, 0.02, 0.016), d, [0, ee - 0.115, 0.258]));
  }
  o.add(b(new V(0.7, 0.05, 0.56), a, [0, ee - 0.025, 0]));
  for (const d of [-1, 1]) for (const u of [-1, 1]) o.add(b(new V(0.05, ee - 0.05, 0.05), n, [d * 0.3, (ee - 0.05) / 2, u * 0.22]));
  o.add(b(new V(0.62, 0.02, 0.05), n, [0, 0.1, 0.22]), b(new V(0.62, 0.02, 0.05), n, [0, 0.1, -0.22])), o.add(b(new V(0.5, 0.012, 0.5), l, [0, ee + 4e-3, 0], void 0, i === void 0 ? [0.85, 1, 0.7] : void 0)), o.add(b(new V(0.5, 0.12, 0.012), l, [0, ee - 0.06, 0.255]));
  const c = i !== void 0 ? Zc(i, t) : null;
  if (c) {
    const d = new h.Mesh(new h.PlaneGeometry(0.34, 0.17), new h.MeshBasicMaterial({ map: c }));
    d.position.set(0.14, ee + 0.09, 0.2), d.rotation.x = -0.5, o.add(d), o.add(b(new V(0.02, 0.1, 0.015), n, [0.14, ee + 0.04, 0.17], [-0.5, 0, 0]));
  }
  return o;
}
function td(i, t) {
  const s = new h.Group();
  s.name = "shop:rug";
  const e = j("shop_rug", 5907490, 0.98), o = j("shop_rug_trim", 11569722, 0.9);
  return s.add(b(new V(i, 0.012, t), e, [0, 8e-3, 0])), s.add(b(new V(i - 0.2, 0.014, t - 0.2), o, [0, 9e-3, 0])), s.add(b(new V(i - 0.3, 0.016, t - 0.3), e, [0, 0.01, 0])), s;
}
const Ge = -1;
class Ft extends h.InstancedMesh {
  constructor(s, e, o) {
    super(s, e, o);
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
    this.capacity = o, this.placed = new Float32Array(o).fill(NaN), this.logicalMatrix = this.instanceMatrix, this.packedMatrix = new h.InstancedBufferAttribute(new Float32Array(o * 16), 16), this.packedMatrix.setUsage(h.DynamicDrawUsage), s.boundingSphere || s.computeBoundingSphere();
    const a = s.boundingSphere;
    this.radius = a ? a.center.length() + a.radius : 1, this.frustumCulled = !1;
  }
  /**
   * Ask before composing slot `i`'s matrix. `key` stands for the placement (SLOT_HIDDEN, or any other number that fully
   * decides the matrix, such as a wall's height scale). False means the slot already holds it, so there is nothing to
   * write: a step reveals a few tiles, and rewriting every tile of the floor cost more than the rest of the turn.
   * A mesh that uses this must place every slot through it; finish with placedAll().
   */
  place(s, e) {
    const o = Math.fround(e);
    return this.placed[s] === o ? !1 : (this.placed[s] = o, this.moved = !0, !0);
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
  pack(s, e = 0.2) {
    if (this.swapped) return;
    this.logicalColor = this.instanceColor;
    const o = s.elements, a = this.logicalColor ? this.logicalColor.version : -1;
    let n = !0;
    for (let S = 0; S < 16; S++) if (this.lastVp[S] !== o[S]) {
      n = !1;
      break;
    }
    if (n && this.lastMatrixVersion === this.logicalMatrix.version && this.lastColorVersion === a && (!this.logicalColor || this.packedColor)) return;
    this.lastVp.set(o), this.lastMatrixVersion = this.logicalMatrix.version, this.lastColorVersion = a;
    const r = this.logicalMatrix.array, l = this.packedMatrix.array, c = this.logicalColor ? this.logicalColor.array : null;
    c && (!this.packedColor || this.packedColor.array.length !== c.length) && (this.packedColor = new h.InstancedBufferAttribute(new Float32Array(c.length), 3), this.packedColor.setUsage(h.DynamicDrawUsage));
    const d = this.packedColor ? this.packedColor.array : null, u = Math.abs(o[0]) + Math.abs(o[4]) + Math.abs(o[8]), p = Math.abs(o[1]) + Math.abs(o[5]) + Math.abs(o[9]), w = Math.abs(o[3]) + Math.abs(o[7]) + Math.abs(o[11]);
    let M = 0;
    for (let S = 0; S < this.capacity; S++) {
      const P = S * 16, y = r[P + 13];
      if (y < -5) continue;
      const f = r[P] * r[P] + r[P + 1] * r[P + 1] + r[P + 2] * r[P + 2];
      if (f < 1e-4) continue;
      const v = r[P + 4] * r[P + 4] + r[P + 5] * r[P + 5] + r[P + 6] * r[P + 6];
      if (v < 1e-4) continue;
      const A = r[P + 8] * r[P + 8] + r[P + 9] * r[P + 9] + r[P + 10] * r[P + 10];
      if (A < 1e-4) continue;
      const W = r[P + 12], g = r[P + 14], I = this.radius * Math.sqrt(Math.max(f, v, A)), C = o[0] * W + o[4] * y + o[8] * g + o[12], D = o[1] * W + o[5] * y + o[9] * g + o[13], R = o[3] * W + o[7] * y + o[11] * g + o[15] + I * w;
      if (R <= 0) continue;
      const H = R * (1 + e), O = I * u, $ = I * p;
      if (C - O > H || C + O < -H || D - $ > H || D + $ < -H) continue;
      const Y = M * 16;
      for (let X = 0; X < 16; X++) l[Y + X] = r[P + X];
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
    const s = this.instanceColor;
    return this.instanceMatrix = this.packedMatrix, this.instanceColor = this.packedColor ?? s, super.dispose(), this.instanceMatrix = this.logicalMatrix, this.instanceColor = s, this;
  }
}
const ki = new h.Matrix4();
function ya(i) {
  i.instanceMatrix.needsUpdate = !0, i.boundingSphere = null, i.boundingBox = null;
}
function Ma(i, t, s) {
  t.updateMatrixWorld(), ki.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), i.updateMatrixWorld(), ba(i.matrixWorld) || ki.multiply(i.matrixWorld);
  const e = [];
  for (const o of i.children)
    !(o instanceof Ft) || !o.visible || ba(o.matrix) && (o.pack(ki, s), o.begin(), e.push(o));
  return e;
}
function xa(i) {
  for (const t of i) t.end();
}
function ba(i) {
  const t = i.elements;
  return t[0] === 1 && t[5] === 1 && t[10] === 1 && t[15] === 1 && t[1] === 0 && t[2] === 0 && t[3] === 0 && t[4] === 0 && t[6] === 0 && t[7] === 0 && t[8] === 0 && t[9] === 0 && t[11] === 0 && t[12] === 0 && t[13] === 0 && t[14] === 0;
}
const Sa = {
  sewers: { rubble: 0.1, moss: 0.2, damp: 0.16, puddle: 0.05, roots: 0.06, web: 0.25, shackle: 0, bones: 0.02, mossHex: 4151860, rootHex: 3877920, stoneHex: 6975606 },
  prison: { rubble: 0.12, moss: 0.05, damp: 0.12, puddle: 0.03, roots: 0.02, web: 0.45, shackle: 0.07, bones: 0.05, mossHex: 4280634, rootHex: 3483935, stoneHex: 6581108 },
  caves: { rubble: 0.2, moss: 0.12, damp: 0.1, puddle: 0.04, roots: 0.1, web: 0.2, shackle: 0, bones: 0.03, mossHex: 4743226, rootHex: 4075042, stoneHex: 7235165 },
  metropolis: { rubble: 0.1, moss: 0.03, damp: 0.05, puddle: 0.02, roots: 0.02, web: 0.35, shackle: 0, bones: 0.02, mossHex: 4871744, rootHex: 3812642, stoneHex: 6973042 },
  halls: { rubble: 0.15, moss: 0, damp: 0, puddle: 0, roots: 0.07, web: 0.3, shackle: 0.02, bones: 0.06, mossHex: 3815984, rootHex: 1840402, stoneHex: 5914950 }
};
function Et(i, t, s, e) {
  let o = i * 374761393 + t * 668265263 + s * 2246822519 + e * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
let bs = null;
function ed() {
  if (bs) return bs;
  try {
    return sd();
  } catch {
    return null;
  }
}
function sd() {
  if (typeof document > "u") return null;
  const i = document.createElement("canvas");
  i.width = i.height = 128;
  const t = i.getContext("2d");
  if (!t) return null;
  t.clearRect(0, 0, 128, 128), t.strokeStyle = "rgba(225,228,232,0.85)", t.lineWidth = 1;
  const s = 2, e = 126, o = 7, a = [];
  for (let n = 0; n < o; n++) a.push(-Math.PI / 2 * (n / (o - 1)) + (n % 2 ? 0.03 : -0.02));
  for (const n of a)
    t.beginPath(), t.moveTo(s, e), t.lineTo(s + Math.cos(n) * 128, e + Math.sin(n) * 128), t.stroke();
  t.lineWidth = 0.8;
  for (let n = 14; n < 120; n += 11 + n % 3) {
    t.beginPath();
    for (let r = 0; r < o - 1; r++) {
      if ((n * 7 + r * 13) % 17 === 0) continue;
      const l = a[r], c = a[r + 1], d = s + Math.cos(l) * n, u = e + Math.sin(l) * n, p = s + Math.cos(c) * n, w = e + Math.sin(c) * n, M = s + Math.cos((l + c) / 2) * n * 0.9, S = e + Math.sin((l + c) / 2) * n * 0.9;
      t.moveTo(d, u), t.quadraticCurveTo(M, S, p, w);
    }
    t.stroke();
  }
  return bs = new h.CanvasTexture(i), bs.colorSpace = h.SRGBColorSpace, bs;
}
function id() {
  const i = document.createElement("canvas");
  i.width = 8, i.height = 64;
  const t = i.getContext("2d");
  if (!t) return null;
  const s = t.createLinearGradient(0, 0, 0, 64);
  return s.addColorStop(0, "#fff"), s.addColorStop(0.55, "#999"), s.addColorStop(1, "#000"), t.fillStyle = s, t.fillRect(0, 0, 8, 64), new h.CanvasTexture(i);
}
function od() {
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
  ), s = ad(i, t);
  return i.dispose(), t.dispose(), s;
}
function ad(i, t) {
  const s = i.index ? i.toNonIndexed() : i, e = t.index ? t.toNonIndexed() : t, o = new h.BufferGeometry();
  for (const a of ["position", "normal", "uv"]) {
    const n = s.getAttribute(a), r = e.getAttribute(a), l = new Float32Array(n.array.length + r.array.length);
    l.set(n.array, 0), l.set(r.array, n.array.length), o.setAttribute(a, new h.BufferAttribute(l, n.itemSize));
  }
  return s !== i && s.dispose(), e !== t && e.dispose(), o;
}
const Es = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function nd(i, t) {
  const s = Sa[i.region] ?? Sa.sewers, e = i.width, o = i.height, a = i.depth, n = /* @__PURE__ */ new Map();
  t.forEach((C, D) => n.set(C.y * e + C.x, D));
  const r = (C, D) => C < 0 || D < 0 || C >= e || D >= o ? null : i.tiles[D * e + C].type, l = (C, D) => {
    const R = r(C, D);
    return R === E.Wall || R === E.DoorSecret;
  }, c = (C, D) => {
    for (let R = -2; R <= 2; R++) for (let H = -2; H <= 2; H++) if (r(C + H, D + R) === E.Water) return !0;
    return !1;
  }, d = new h.Object3D(), u = () => (d.updateMatrix(), d.matrix.clone()), p = new h.Color(s.stoneHex), w = (C, D, R, H, O = 0.22) => C.clone().multiplyScalar(1 - O / 2 + Et(D, R, a, H) * O), M = [], S = [], P = [], y = [], f = [], v = [], A = [], W = [];
  for (let C = 0; C < o; C++)
    for (let D = 0; D < e; D++) {
      const R = i.tiles[C * e + D].type;
      if (R !== E.Floor && R !== E.Grass) continue;
      const H = C * e + D, O = c(D, C);
      for (let $ = 0; $ < 4; $++) {
        const [Y, X] = Es[$];
        if (!l(D + Y, C + X)) continue;
        const z = n.get((C + X) * e + (D + Y));
        if (z === void 0) continue;
        const m = t[z], F = Math.atan2(Y, X), _ = D + Y * 0.5, k = C + X * 0.5, G = (B) => [-X * B, Y * B], L = (B) => Et(D, C, a, $ * 31 + B);
        if (L(1) < s.rubble * (m.h < 1 ? 3 : 1)) {
          const B = 3 + Math.floor(L(2) * 4);
          for (let T = 0; T < B; T++) {
            const [N, K] = G((L(10 + T) - 0.5) * 0.8), J = 0.08 + L(20 + T) * 0.22, pt = 0.45 + L(30 + T) * 0.75 * (T === 0 ? 1.4 : 1);
            d.position.set(_ + N - Y * J, 0.035 * pt, k + K - X * J), d.rotation.set(L(40 + T) * 3, L(50 + T) * 6.28, L(60 + T) * 3), d.scale.set(pt, pt * (0.55 + L(70 + T) * 0.4), pt * (0.8 + L(80 + T) * 0.4)), M.push({ idx: H, m: u(), col: w(p, D + T, C, 90 + $) });
          }
        }
        if (L(3) < s.bones)
          for (let B = 0; B < 3; B++) {
            const [T, N] = G((L(110 + B) - 0.5) * 0.7), K = 0.12 + L(120 + B) * 0.25;
            d.position.set(_ + T - Y * K, 0.018, k + N - X * K), d.rotation.set(Math.PI / 2, 0, L(130 + B) * 6.28);
            const J = 0.7 + L(140 + B) * 0.5;
            d.scale.set(J, J, J), W.push({ idx: H, m: u(), col: w(new h.Color(13616814), D, C + B, 150) });
          }
        if (L(4) < s.moss * (O ? 2.2 : 1)) {
          const [B, T] = G((L(160) - 0.5) * 0.5);
          d.position.set(_ + B - Y * 0.015, 0.05, k + T - X * 0.015), d.rotation.set(0, F, 0);
          const N = 0.8 + L(161) * 0.6;
          d.scale.set(0.42 * N, 0.2 * N * (0.7 + L(162) * 0.8), 0.07), S.push({ idx: H, m: u(), cut: [z], col: w(new h.Color(s.mossHex), D, C, 163, 0.35) }), d.position.set(_ + B - Y * 0.1, 8e-3, k + T - X * 0.1), d.scale.set(0.3 * N, 0.03, 0.14 * N), S.push({ idx: H, m: u(), col: w(new h.Color(s.mossHex), D, C, 164, 0.35) });
        }
        if (L(5) < s.damp * (O ? 2.5 : 1)) {
          const [B, T] = G((L(170) - 0.5) * 0.6), N = 0.45 + L(171) * 0.5;
          d.position.set(_ + B - Y * 0.012, m.h - N / 2 - 0.02, k + T - X * 0.012), d.rotation.set(0, F + Math.PI, 0), d.scale.set(0.12 + L(172) * 0.18, N, 1), P.push({ idx: H, m: u(), cut: [z] });
        }
        if (L(6) < s.roots) {
          const B = 1 + Math.floor(L(180) * 3);
          for (let T = 0; T < B; T++) {
            const [N, K] = G((L(181 + T) - 0.5) * 0.7);
            d.position.set(_ + N - Y * 0.03, m.h - 0.02 - L(185 + T) * 0.15, k + K - X * 0.03), d.rotation.set(0, F + Math.PI + (L(188 + T) - 0.5) * 0.5, 0);
            const J = 0.7 + L(190 + T) * 0.6;
            d.scale.set(L(193 + T) < 0.5 ? -J : J, J, J), f.push({ idx: H, m: u(), cut: [z], col: w(new h.Color(s.rootHex), D + T, C, 196, 0.3) });
          }
        }
        if (L(7) < s.shackle) {
          const [B, T] = G((L(200) - 0.5) * 0.5);
          for (let N = 0; N < 2; N++)
            d.position.set(_ + B + (N ? -X * 0.16 : 0) - Y * 0.03, 0.55 - N * 0.04, k + T + (N ? Y * 0.16 : 0) - X * 0.03), d.rotation.set(0.25, F, 0), d.scale.set(1, 1, 1), A.push({ idx: H, m: u(), cut: [z] });
        }
      }
      if (s.puddle > 0 && Et(D, C, a, 300) < s.puddle * (c(D, C) ? 3 : 1)) {
        d.position.set(D + (Et(D, C, a, 301) - 0.5) * 0.5, 4e-3, C + (Et(D, C, a, 302) - 0.5) * 0.5), d.rotation.set(-Math.PI / 2, 0, Et(D, C, a, 303) * 6.28);
        const $ = 0.18 + Et(D, C, a, 304) * 0.22;
        d.scale.set($, $ * (0.55 + Et(D, C, a, 305) * 0.4), 1), y.push({ idx: H, m: u() });
      }
      for (let $ = 0; $ < 4; $++) {
        const [Y, X] = Es[$], [z, m] = Es[($ + 1) % 4];
        if (!l(D + Y, C + X) || !l(D + z, C + m) || Et(D, C, a, 400 + $) >= s.web) continue;
        const F = n.get((C + X) * e + (D + Y)), _ = n.get((C + m) * e + (D + z));
        if (F === void 0 || _ === void 0) continue;
        const k = Math.min(t[F].h, t[_].h) - 0.04, G = D + (Y + z) * 0.5, L = C + (X + m) * 0.5;
        d.position.set(G - (Y + z) * 0.01, k, L - (X + m) * 0.01), d.rotation.set(0, 0, 0);
        const B = -(Y + z), T = -(X + m);
        d.rotation.y = B > 0 && T > 0 ? 0 : B < 0 && T > 0 ? -Math.PI / 2 : B < 0 && T < 0 ? Math.PI : Math.PI / 2;
        const N = 0.6 + Et(D, C, a, 410 + $) * 0.55;
        d.scale.set(N, N, N), v.push({ idx: H, m: u(), cut: [F, _] });
      }
    }
  s.moss > 0 && t.forEach((C, D) => {
    if (Et(C.x, C.y, a, 500) >= s.moss * 0.5) return;
    let R = -1;
    for (const [O, $] of Es) {
      const Y = r(C.x + O, C.y + $);
      if (Y !== null && Y !== E.Wall && Y !== E.DoorSecret && Y !== E.Void) {
        R = (C.y + $) * e + (C.x + O);
        break;
      }
    }
    if (R < 0) return;
    d.position.set(C.x + (Et(C.x, C.y, a, 501) - 0.5) * 0.6, C.h + 0.072, C.y + (Et(C.x, C.y, a, 502) - 0.5) * 0.6), d.rotation.set(0, Et(C.x, C.y, a, 503) * 6.28, 0);
    const H = 0.8 + Et(C.x, C.y, a, 504) * 0.9;
    d.scale.set(0.36 * H, 0.035, 0.26 * H), S.push({ idx: R, m: u(), cut: [D], col: w(new h.Color(s.mossHex), C.x, C.y, 505, 0.35) });
  });
  const g = [], I = (C, D, R, H = !1) => {
    if (R.length === 0) {
      C.dispose();
      const Y = D.alphaMap;
      Y?.userData.ownedByMaterial && Y.dispose(), D.dispose();
      return;
    }
    const O = new Ft(C, D, R.length);
    O.castShadow = H, O.receiveShadow = !0, O.instanceMatrix.setUsage(h.DynamicDrawUsage);
    const $ = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
    R.forEach((Y, X) => {
      O.setMatrixAt(X, $), Y.col && O.setColorAt(X, Y.col);
    }), g.push({ inst: O, items: R });
  };
  I(new h.DodecahedronGeometry(0.095, 0), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.92, metalness: 0.02 }), M, !1), I(new h.CapsuleGeometry(0.012, 0.11, 2, 5), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.8 }), W), I(new h.SphereGeometry(0.5, 10, 6), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.97, metalness: 0 }), S);
  {
    const C = new h.PlaneGeometry(1, 1);
    I(
      C,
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
            const D = id();
            return D && (D.userData.ownedByMaterial = !0), D;
          } catch {
            return null;
          }
        })()
      }),
      P
    );
  }
  I(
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
  ), I(od(), new h.MeshStandardMaterial({ color: 16777215, roughness: 0.9 }), f, !1);
  {
    const C = new h.BufferGeometry();
    C.setAttribute("position", new h.BufferAttribute(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, -0.5, 0]), 3)), C.setAttribute("uv", new h.BufferAttribute(new Float32Array([1, 0.5, 0.5, 1, 0, 0]), 2)), C.computeVertexNormals();
    const D = ed();
    I(
      C,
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
  return I(new h.TorusGeometry(0.05, 0.011, 6, 14), new h.MeshStandardMaterial({ color: 4865590, roughness: 0.55, metalness: 0.7 }), A), g;
}
const Ze = (i, t, s = 0.9, e = 0) => ut(`station_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: s, metalness: e })), pe = (i, t, s = 1) => ut(`station_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: s < 1, opacity: s, depthWrite: s >= 1 })), Pe = () => Ze("wood", 6045993, 0.86), Os = () => Ze("steel", 6119783, 0.42, 0.7), Ae = () => Ze("iron", 3750720, 0.55, 0.6), eo = () => Ze("stone", 7037786, 0.94), Ke = () => Ze("soot", 1446415, 1), Ws = () => Ze("copper", 11035450, 0.35, 0.75);
function Js(i, t, s) {
  Ht(i);
  const e = new h.Group();
  return e.name = s, e.add(Ya(t), i), oe(e);
}
function rd(i, t) {
  const s = new h.Group();
  if (i === "anvil") {
    s.add(b(new Z(0.24, 0.28, 0.3, 14), Pe(), [0, 0.15, 0]));
    for (const o of [0.07, 0.24]) s.add(b(new dt(0.262 - o * 0.06, 0.014, 6, 24), Ae(), [0, o, 0], [Math.PI / 2, 0, 0]));
    return s.add(b(new V(0.3, 0.07, 0.2), Os(), [0, 0.335, 0])), s.add(b(new V(0.16, 0.12, 0.12), Os(), [0, 0.42, 0])), s.add(b(new V(0.42, 0.11, 0.19), Os(), [-0.02, 0.53, 0])), s.add(b(new Tt(0.075, 0.24, 14), Os(), [0.3, 0.545, 0], [0, 0, -Math.PI / 2])), t ? (s.add(b(new V(0.012, 0.012, 0.17), Ke(), [-0.06, 0.586, 0], [0, 0.5, 0])), s.add(at(Pe(), [0.2, 0.03, 0.3], [0.42, 0.03, 0.16], 0.016), b(new V(0.07, 0.07, 0.13), Ae(), [0.2, 0.04, 0.3], [0, -0.6, 0]))) : (s.add(at(Pe(), [-0.18, 0.61, 0.09], [0.1, 0.61, -0.05], 0.015), b(new V(0.07, 0.07, 0.13), Ae(), [0.09, 0.625, -0.045], [0, 0.46, 0])), s.add(b(new V(0.09, 8e-3, 0.05), pe("hot", 16747060), [-0.12, 0.589, -0.04]))), Js(s, 0.8, "station:anvil");
  }
  if (i === "brazier") {
    for (let o = 0; o < 3; o++) {
      const a = o / 3 * Math.PI * 2 + 0.5, n = Math.cos(a), r = Math.sin(a);
      s.add(at(Ae(), [n * 0.29, 0.02, r * 0.29], [n * 0.15, 0.4, r * 0.15], 0.026, 0.02), b(new q(0.036, 8, 6), Ae(), [n * 0.29, 0.03, r * 0.29]));
    }
    s.add(b(new dt(0.2, 0.012, 6, 24), Ae(), [0, 0.2, 0], [Math.PI / 2, 0, 0])), s.add(b(jt([[0.03, 0.38], [0.16, 0.41], [0.26, 0.5], [0.29, 0.58], [0.26, 0.58], [0.22, 0.52], [0, 0.49]], 24), Ws()));
    for (let o = 0; o < 8; o++) {
      const a = o / 8 * Math.PI * 2;
      s.add(b(new V(0.035, 0.05, 0.012), t ? Ke() : pe("rune", 12033023), [Math.sin(a) * 0.277, 0.53, Math.cos(a) * 0.277], [0.35, a, 0]));
    }
    for (let o = 0; o < 7; o++) {
      const a = o * 0.9;
      s.add(b(new q(0.055, 8, 6), t ? Ke() : o % 2 ? pe("coal", 9268223) : Ae(), [Math.cos(a) * 0.12 * (o ? 1 : 0), 0.54, Math.sin(a) * 0.12 * (o ? 1 : 0)], [o, o, 0], [1, 0.7, 1.1]));
    }
    return Js(s, 0.75, "station:brazier");
  }
  s.add(b(new V(0.82, 0.05, 0.44), Pe(), [0, 0.4, 0]));
  for (const o of [-0.35, 0.35]) for (const a of [-0.16, 0.16]) s.add(b(new V(0.055, 0.38, 0.055), Pe(), [o, 0.19, a]));
  s.add(b(new V(0.7, 0.03, 0.05), Pe(), [0, 0.12, 0])), s.add(b(new Z(0.13, 0.15, 0.06, 16), eo(), [-0.2, 0.455, 0])), s.add(b(jt([[0.06, 0], [0.13, 0.04], [0.145, 0.11], [0.1, 0.19], [0.04, 0.24], [0.035, 0.32], [0.05, 0.34], [0, 0.36]], 20), Ws(), [-0.2, 0.485, 0])), s.add(at(Ws(), [-0.19, 0.8, 0], [0.1, 0.74, 0], 0.022, 0.016), at(Ws(), [0.1, 0.74, 0], [0.2, 0.6, 0], 0.016, 0.012));
  const e = pe("glass", 12572892, 0.38);
  if (s.add(b(new q(0.075, 14, 10), e, [0.21, 0.5, 0]), b(new Z(0.024, 0.03, 0.07, 12), e, [0.21, 0.58, 0])), t) s.add(b(new V(0.1, 6e-3, 0.12), Ke(), [0.02, 0.43, 0.1], [0, 0.4, 0]));
  else {
    s.add(b(new q(0.06, 12, 8), pe("elixir", 5887648), [0.21, 0.485, 0], void 0, [1, 0.72, 1]));
    for (const [o, a] of [[0.05, 13916762], [0.34, 5935060]])
      s.add(b(new Z(0.03, 0.034, 0.08, 10), pe(`vial_${a}`, a), [o, 0.465, 0.14]), b(new Z(0.014, 0.014, 0.03, 8), Pe(), [o, 0.52, 0.14]));
    s.add(b(new Tt(0.03, 0.05, 8), pe("burner", 16752700), [-0.2, 0.45, 0.12]));
  }
  return Js(s, 0.95, "station:distillation");
}
function ld() {
  const i = new h.Group();
  for (let t = 0; t < 9; t++) {
    const s = t / 9 * Math.PI * 2;
    i.add(b(new q(0.07, 8, 6), eo(), [Math.cos(s) * 0.28, 0.035, Math.sin(s) * 0.28], [0, t * 1.7, 0], [1.15, 0.75, 0.9]));
  }
  i.add(b(new Z(0.22, 0.22, 0.012, 18), Ke(), [0, 0.012, 0]));
  for (let t = 0; t < 4; t++) {
    const s = t / 4 * Math.PI * 2 + 0.4;
    i.add(at(Pe(), [Math.cos(s) * 0.22, 0.03, Math.sin(s) * 0.22], [-Math.cos(s) * 0.03, 0.17, -Math.sin(s) * 0.03], 0.034, 0.026));
  }
  for (let t = 0; t < 5; t++) i.add(b(new q(0.028, 7, 5), pe("ember", 16742954), [Math.cos(t * 1.3) * 0.09, 0.035, Math.sin(t * 1.3) * 0.09]));
  return Js(i, 0.8, "campfire");
}
function hd(i) {
  const t = new h.Group(), s = pe("flame_out", 16747052, 0.55), e = pe("flame_in", 16769696);
  for (const [o, a, n] of [[0, 0, 1], [0.07, 0.04, 0.66], [-0.06, 0.05, 0.58]])
    t.add(b(new Tt(0.09 * n, 0.36 * n, 10), s, [o, 0.08 + 0.18 * n, a])), t.add(b(new Tt(0.045 * n, 0.22 * n, 8), e, [o, 0.08 + 0.11 * n, a]));
  return Ht(t), t.userData.flicker = i, t;
}
function cd(i) {
  const t = new h.Group();
  t.name = "weakwall";
  const s = [
    [[-0.06, 0.02], [0.04, 0.2], [-0.05, 0.38], [0.09, 0.56], [0.02, 0.74], [0.11, 0.9]],
    [[-0.05, 0.38], [-0.2, 0.47], [-0.27, 0.64]],
    [[0.09, 0.56], [0.24, 0.6], [0.31, 0.49]]
  ];
  for (const e of i) {
    const o = new h.Group();
    s.forEach((a, n) => {
      for (let r = 1; r < a.length; r++) {
        const [l, c] = a[r - 1], [d, u] = a[r], p = Math.hypot(d - l, u - c);
        o.add(b(new V((n ? 0.016 : 0.03) * (1 - r * 0.09), p + 0.012, 0.014), Ke(), [(l + d) / 2, (c + u) / 2, 0.012], [0, 0, -Math.atan2(d - l, u - c)]));
      }
    });
    for (const [a, n, r] of [[-0.16, 0.1, 1], [0.05, 0.14, 0.7], [0.2, 0.08, 0.85], [-0.02, 0.07, 0.5]]) o.add(b(new V(0.07 * r, 0.045 * r, 0.06 * r), eo(), [a, 0.02 * r, n], [0, a * 9, 0]));
    Ht(o), o.rotation.y = Math.atan2(e.dx, e.dz), o.position.set(e.dx * 0.5, 0, e.dz * 0.5), t.add(o);
  }
  return oe(t);
}
const zt = (i, t, s = 0.9, e = 0) => ut(`secret_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: s, metalness: e })), et = {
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
function dd(i, t, s, e) {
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
  o.rotation.y = Math.atan2(s, e), o.position.set(s * 0.5, 0, e * 0.5);
  const a = new h.Group();
  return a.add(o), oe(a);
}
function Ii(i, t, s, e, o) {
  i.add(b(new Tt(e * 0.27, e * 0.8, 14), o, [t, e * 0.4, s]), b(new q(e * 0.13, 14, 10), o, [t, e * 0.86, s - 0.02], void 0, [1, 1.1, 1]), b(new q(e * 0.09, 12, 8), et.pale(), [t, e * 0.86, s + e * 0.06], void 0, [0.85, 1.1, 0.7]));
}
function ud(i, t) {
  const s = new h.Group();
  switch (i) {
    case "chained_man":
      s.add(Ei("Brother Corin"));
      for (let e = 0; e < 6; e++) s.add(b(new dt(0.035, 0.01, 6, 12), et.iron(), [0.2 + e * 0.05, 0.025, 0.12 + Math.sin(e) * 0.04], [Math.PI / 2, 0, e % 2 ? 0.8 : -0.4]));
      break;
    case "freed_man":
      s.add(Ei("Brother Corin"));
      break;
    case "cold_camp":
      s.add(b(new Z(0.26, 0.3, 0.06, 14), et.stone(), [0, 0.03, 0]));
      for (let e = 0; e < 4; e++) s.add(b(new Z(0.03, 0.035, 0.42, 8), t ? et.dark() : et.wood(), [0, 0.12, 0], [Math.PI / 2.6, e * Math.PI / 2, 0]));
      break;
    case "procession":
      for (const [e, o, a] of [[-0.24, -0.2, 0.95], [0.24, -0.16, 1], [-0.22, 0.26, 0.9]]) Ii(s, e, o, a, zt("shroud", 8357014, 0.95));
      break;
    case "counting_engine":
      s.add(b(new V(0.62, 0.7, 0.44), et.wood(), [0, 0.35, 0]), b(new Z(0.15, 0.15, 0.5, 18), et.brass(), [0, 0.8, 0.04], [0, 0, Math.PI / 2]), b(new Tt(0.13, 0.16, 14), et.brass(), [-0.18, 1.02, -0.06], [Math.PI, 0, 0])), s.add(b(new V(0.22, 0.09, 0.02), t ? et.dark() : et.paper(), [0, 0.8, 0.19]), b(new dt(0.1, 0.014, 8, 20), et.iron(), [0.37, 0.5, 0], [0, Math.PI / 2, 0]), b(new Z(0.014, 0.014, 0.12, 8), et.iron(), [0.42, 0.6, 0], [0, 0, Math.PI / 2]));
      break;
    case "unpaid_table":
      s.add(b(new V(0.92, 0.05, 0.56), et.wood(), [0, 0.46, 0]));
      for (const e of [-0.4, 0.4]) for (const o of [-0.22, 0.22]) s.add(b(new V(0.05, 0.44, 0.05), et.wood(), [e, 0.22, o]));
      if (!t) for (let e = 0; e < 7; e++) s.add(b(new Tt(0.06, 0.06, 10), et.gold(), [-0.36 + e * 0.12, 0.515, e % 2 ? 0.12 : -0.12]));
      break;
    case "blind_whelp":
    case "whelp_grown": {
      const e = i === "whelp_grown" ? 1.9 : 1, o = new h.Group();
      o.add(b(new q(0.16, 16, 12), et.pale(), [0, 0.16, -0.05], void 0, [0.9, 0.8, 1.35]), b(new q(0.095, 14, 10), et.pale(), [0, 0.2, 0.2], void 0, [0.9, 0.85, 1.2]));
      for (const a of [-0.1, 0.1]) for (const n of [-0.16, 0.1]) o.add(b(new Z(0.025, 0.035, 0.14, 8), et.pale(), [a, 0.07, n]), b(new Tt(0.028, 0.08, 6), et.dark(), [a, 0.02, n + 0.06], [Math.PI / 2, 0, 0]));
      o.scale.setScalar(e), s.add(o);
      break;
    }
    case "still_place":
      if (s.add(b(new Z(0.4, 0.46, 0.3, 18), et.stone(), [0, 0.15, 0]), b(new Z(0.3, 0.3, 0.02, 18), et.dark(), [0, 0.305, 0])), !t) for (let e = 0; e < 9; e++) s.add(b(new q(0.012, 6, 4), et.pale(), [Math.cos(e * 2.4) * 0.03 * e, 0.42 + e % 4 * 0.1, Math.sin(e * 2.4) * 0.03 * e]));
      break;
    case "collector":
      Ii(s, 0, -0.16, 1.15, zt("clerk", 2499371, 0.95)), s.add(b(new V(0.5, 0.04, 0.3), et.wood(), [0, 0.42, 0.18]), b(new V(0.26, 0.03, 0.18), et.paper(), [0, 0.455, 0.18]));
      for (const e of [-0.21, 0.21]) s.add(b(new V(0.04, 0.4, 0.04), et.wood(), [e, 0.2, 0.18]));
      break;
    case "lender":
    case "lender_back":
      Ii(s, 0, -0.26, 0.9, zt("lender", 4865848, 0.95)), s.add(b(new V(0.5, 0.04, 0.32), et.wood(), [0, 0.36, 0.08]), b(new V(0.44, 0.012, 0.28), zt("cloth", 5907760, 0.95), [0, 0.386, 0.08]));
      for (const e of [-0.21, 0.21]) s.add(b(new V(0.04, 0.34, 0.26), et.wood(), [e, 0.17, 0.08]));
      s.add(b(new Z(0.11, 0.13, 0.2, 14), et.wood(), [0, 0.1, 0.38])), i === "lender" && !t && s.add(b(new V(0.03, 0.02, 0.18), et.iron(), [-0.14, 0.4, 0.08]), b(new Z(0.02, 0.025, 0.09, 8), et.pale(), [0, 0.44, 0.08]), b(new q(0.035, 12, 8), et.brass(), [0.14, 0.42, 0.08]));
      break;
    case "thirsty_lamp":
      s.add(b(new Z(0.2, 0.26, 0.08, 16), et.iron(), [0, 0.04, 0]), b(new Z(0.045, 0.06, 0.55, 10), et.iron(), [0, 0.34, 0]), b(new Z(0.28, 0.13, 0.15, 18), et.iron(), [0, 0.68, 0]), b(new Z(0.24, 0.24, 0.01, 18), t ? et.gold() : et.dark(), [0, 0.752, 0])), t && s.add(b(new Tt(0.05, 0.16, 10), et.gold(), [0, 0.84, 0]));
      break;
    case "cage":
      s.add(b(new V(0.84, 0.05, 0.84), et.iron(), [0, 0.025, 0]), b(new V(0.84, 0.05, 0.84), et.iron(), [0, 1.05, 0]));
      for (let e = 0; e < 5; e++) for (const o of [-0.38, 0.38]) s.add(b(new Z(0.018, 0.018, 1, 8), et.iron(), [-0.38 + e * 0.19, 0.53, o]), b(new Z(0.018, 0.018, 1, 8), et.iron(), [o, 0.53, -0.38 + e * 0.19]));
      s.add(b(new q(0.24, 16, 12), et.dark(), [0, 0.32, -0.04], void 0, [1, 1.1, 0.9]), b(new V(0.09, 0.12, 0.05), et.brass(), [0, 0.55, 0.42]));
      for (const e of [-0.06, 0.06]) s.add(b(new q(0.02, 8, 6), et.gold(), [e, 0.44, 0.16]));
      break;
    case "seventh_guest":
      s.add(b(new V(0.36, 0.04, 0.36), et.wood(), [0, 0.36, 0]), b(new V(0.36, 0.5, 0.04), et.wood(), [0, 0.62, -0.17]), b(new V(0.2, 0.09, 0.14), et.paper(), [0, 0.43, 0]), b(new V(0.12, 0.08, 0.01), et.paper(), [0, 0.52, 0.02], [-0.3, 0, 0]));
      for (const e of [-0.15, 0.15]) for (const o of [-0.15, 0.15]) s.add(b(new V(0.04, 0.35, 0.04), et.wood(), [e, 0.17, o]));
      break;
  }
  return oe(s);
}
const Bt = (i, t, s = 0.9, e = 0) => ut(`disc_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: s, metalness: e })), Yt = (i, t, s = 1) => ut(`disc_lit_${i}`, () => new h.MeshBasicMaterial({ color: t, transparent: s < 1, opacity: s, depthWrite: s >= 1 })), tt = {
  stone: () => Bt("stone", 7300957),
  dark: () => Bt("dark", 2367775, 1),
  wood: () => Bt("wood", 5914665, 0.86),
  iron: () => Bt("iron", 4474959, 0.5, 0.6),
  bronze: () => Bt("bronze", 9399350, 0.42, 0.7),
  cloth: () => Bt("cloth", 7158580, 0.95),
  paper: () => Bt("paper", 13483933, 0.95),
  soot: () => Bt("soot", 1315087, 1)
};
function Vs(i, t, s, e, o) {
  i.add(b(new q(0.06 * s, 10, 8), Yt(`core_${e}`, e), t, void 0, [1, 1.7, 1])), i.add(b(new q(0.11 * s, 10, 8), Yt(`shell_${o}`, o, 0.4), [t[0], t[1] + 0.02 * s, t[2]], void 0, [1, 1.75, 1]));
}
function Ci(i, t, s = 0.26) {
  i.add(b(new V(s * 2.4, 0.1, s * 2.4), tt.stone(), [0, 0.05, 0])), i.add(b(new Z(s * 0.72, s * 0.86, t - 0.18, 10), tt.stone(), [0, t / 2, 0])), i.add(b(new V(s * 2.1, 0.08, s * 2.1), tt.stone(), [0, t - 0.05, 0]));
}
function pd(i, t) {
  const s = new h.Group();
  switch (i) {
    case "wick_shrine": {
      Ci(s, 0.62), s.add(b(new Z(0.3, 0.16, 0.16, 20), tt.bronze(), [0, 0.7, 0])), s.add(b(new Z(0.25, 0.25, 0.02, 20), t ? Yt("oil", 16756810) : tt.soot(), [0, 0.775, 0])), s.add(b(new dt(0.16, 0.016, 8, 26), tt.bronze(), [0, 0.38, 0.215])), t && Vs(s, [0, 0.86, 0], 1.1, 16773314, 16752700);
      break;
    }
    case "fractured_altar": {
      const e = t ? 5e-3 : 0.07;
      for (const o of [-1, 1])
        s.add(b(new V(0.38, 0.5, 0.56), tt.stone(), [o * (0.19 + e), 0.25, 0], [0, 0, t ? 0 : o * -0.07])), s.add(b(new V(0.42, 0.07, 0.64), tt.stone(), [o * (0.2 + e), 0.53, 0], [0, 0, t ? 0 : o * -0.07]));
      s.add(b(new V(t ? 0.012 : 0.05, 0.012, 0.6), Yt("choir", 14714474), [0, 0.575, 0])), t || (s.add(b(new V(0.055, 0.72, 0.016), tt.iron(), [0, 0.72, 0])), s.add(b(new V(0.24, 0.035, 0.045), tt.bronze(), [0, 1.08, 0])), s.add(b(new Z(0.02, 0.02, 0.17, 8), tt.wood(), [0, 1.18, 0])), s.add(b(new q(0.035, 8, 6), tt.bronze(), [0, 1.28, 0])));
      break;
    }
    case "gilded_clock": {
      s.add(b(new V(0.5, 0.12, 0.36), tt.iron(), [0, 0.06, 0])), s.add(b(new V(0.36, 0.72, 0.26), tt.bronze(), [0, 0.48, 0])), s.add(b(new V(0.48, 0.44, 0.32), tt.bronze(), [0, 1.04, 0])), s.add(b(new V(0.54, 0.05, 0.38), tt.iron(), [0, 1.285, 0])), s.add(b(new Z(0.17, 0.17, 0.02, 24), tt.paper(), [0, 1.04, 0.165], [Math.PI / 2, 0, 0])), s.add(b(new dt(0.175, 0.016, 8, 26), tt.iron(), [0, 1.04, 0.172]));
      const e = (o, a) => s.add(b(new V(0.014, o, 8e-3), tt.soot(), [Math.sin(a) * o / 2, 1.04 + Math.cos(a) * o / 2, 0.18], [0, 0, -a]));
      e(0.13, t ? 2.1 : -0.1), e(0.09, t ? 0.7 : -0.01), s.add(b(new V(0.18, 0.4, 0.01), tt.soot(), [0, 0.48, 0.133])), s.add(b(new q(0.05, 10, 8), t ? Yt("brass_hot", 16762726) : tt.iron(), [t ? 0.05 : 0, 0.36, 0.142]));
      break;
    }
    case "peddlers_rest": {
      s.add(b(new V(0.84, 0.46, 0.4), tt.wood(), [0, 0.23, 0])), s.add(b(new V(0.92, 0.05, 0.5), tt.wood(), [0, 0.48, 0]));
      for (const e of [-0.41, 0.41]) s.add(b(new V(0.05, 0.72, 0.05), tt.wood(), [e, 0.84, -0.16]));
      s.add(b(new V(0.96, 0.05, 0.5), tt.cloth(), [0, 1.2, 0.02], [0.24, 0, 0])), s.add(b(new V(0.8, t ? 0.62 : 0.24, 0.03), tt.wood(), [0, t ? 0.84 : 1.02, -0.16])), s.add(b(new V(0.18, 0.13, 0.14), tt.iron(), [-0.27, 0.565, 0.04])), s.add(b(new V(0.2, 0.025, 0.16), tt.paper(), [0.28, 0.515, 0.06], [0, 0.3, 0])), t || s.add(b(new V(0.17, 0.12, 0.13), tt.paper(), [0.02, 0.56, 0.02], [0, 0.2, 0]));
      break;
    }
    case "sealed_grave": {
      s.add(b(new V(0.62, 0.34, 0.94), tt.stone(), [0, 0.17, 0])), s.add(b(new V(0.46, 0.02, 0.78), tt.soot(), [0, 0.345, 0]));
      const e = new h.Group();
      e.add(b(new V(0.68, 0.09, 1), tt.stone()), b(new V(0.08, 0.03, 0.62), tt.iron(), [0, 0.055, 0]), b(new V(0.34, 0.03, 0.08), tt.iron(), [0, 0.055, -0.14])), t ? (e.position.set(0.44, 0.24, 0.02), e.rotation.z = -1.1) : e.position.set(0, 0.4, 0), s.add(e);
      break;
    }
    case "glass_flame": {
      if (Ci(s, 0.5), t) {
        for (let e = 0; e < 7; e++) s.add(b(new V(0.05, 0.012, 0.09), Yt("glass", 12572892, 0.4), [Math.cos(e * 0.9) * 0.17, 0.52, Math.sin(e * 0.9) * 0.17], [0.2, e, 0.3]));
        s.add(b(new Z(0.2, 0.2, 6e-3, 20), tt.soot(), [0, 0.505, 0]));
      } else
        Vs(s, [0, 0.72, 0], 1.3, 16777215, 13624575), s.add(b(new Z(0.2, 0.2, 0.34, 20, 1, !0), Yt("glass", 12572892, 0.4), [0, 0.68, 0])), s.add(b(new q(0.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), Yt("glass", 12572892, 0.4), [0, 0.85, 0])), s.add(b(new q(0.035, 8, 6), tt.bronze(), [0, 1.07, 0]));
      break;
    }
    case "unlit_library": {
      s.add(b(new V(0.1, 0.62, 0.1), tt.wood(), [0, 0.31, 0]), b(new V(0.44, 0.07, 0.36), tt.wood(), [0, 0.035, 0]));
      const e = new h.Group();
      if (e.add(b(new V(0.72, 0.05, 0.5), tt.wood())), t) e.add(b(new V(0.3, 0.06, 0.36), tt.cloth(), [0, 0.055, 0], [0, 0.15, 0]));
      else for (const o of [-1, 1]) e.add(b(new V(0.27, 0.035, 0.34), tt.paper(), [o * 0.14, 0.045, 0], [0, 0, o * 0.09]));
      e.position.set(0, 0.68, 0), e.rotation.x = 0.34, s.add(e);
      break;
    }
    case "choir_circle": {
      s.add(b(new Z(0.34, 0.4, 0.3, 9), tt.stone(), [0, 0.15, 0]));
      const e = t ? Yt("choir", 14714474) : Bt("chalk", 12433062);
      s.add(b(new h.TorusGeometry(0.22, 0.016, 6, 30, t ? Math.PI * 2 : Math.PI * 1.7), e, [0, 0.305, 0], [-Math.PI / 2, 0, 0.45])), s.add(b(new q(0.035, 8, 6), e, [0, 0.31, 0]));
      break;
    }
    case "black_hearth": {
      for (let e = 0; e < 9; e++) {
        const o = e / 9 * Math.PI * 2;
        s.add(b(new q(0.12, 8, 6), tt.stone(), [Math.cos(o) * 0.33, 0.07, Math.sin(o) * 0.33], [0, o, 0], [1, 0.8, 1]));
      }
      for (let e = 0; e < 4; e++) s.add(b(new Z(0.04, 0.05, 0.5, 8), tt.soot(), [0, 0.13, 0], [1.25, e * Math.PI / 4, 0]));
      if (t) for (const [e, o, a] of [[0, 0, 2], [0.11, 0.05, 1.3], [-0.1, -0.04, 1.4]]) Vs(s, [e, 0.24 + a * 0.05, o], a, 16773314, 16751162);
      else for (const [e, o, a] of [[0, 0, 2.1], [0.11, 0.05, 1.4], [-0.1, -0.04, 1.5]]) s.add(b(new Tt(0.1 * a, 0.32 * a, 10), Yt("blackfire", 722706, 0.86), [e, 0.12 + 0.16 * a, o]), b(new Tt(0.12 * a, 0.35 * a, 10), Yt("blackrim", 5982860, 0.22), [e, 0.12 + 0.17 * a, o]));
      break;
    }
    case "eternal_flame": {
      Ci(s, 0.78, 0.22), s.add(b(new dt(0.24, 0.02, 8, 30), tt.bronze(), [0, 1.06, 0])), s.add(b(new Z(0.14, 0.08, 0.12, 16), tt.bronze(), [0, 0.84, 0])), t || Vs(s, [0, 1.04, 0], 2, 16777215, 16761962);
      break;
    }
    case "singing_stone": {
      s.add(b(new V(0.5, 1.36, 0.34), tt.stone(), [0, 0.68, 0], [0, 0.2, 0.03])), s.add(b(new V(0.38, 0.22, 0.28), tt.stone(), [0.02, 1.42, 0], [0, 0.35, 0.12])), s.add(b(new q(0.12, 14, 10), t ? Yt("voice", 11122904) : Bt("polished", 3947072, 0.25, 0.1), [0.035, 1.02, 0.165], [0, 0.2, 0], [1.2, 0.7, 0.3]));
      break;
    }
    case "tenth_camp": {
      s.add(b(new V(0.8, 0.14, 0.62), tt.stone(), [0, 0.07, 0], [0, 0.12, 0]));
      for (let e = 0; e < 3; e++) s.add(b(new V(0.42 - e * 0.07, 6e-3, 0.022), tt.dark(), [-0.05 + e * 0.02, 0.143, 0.1 + e * 0.07], [0, 0.12, 0]));
      t ? s.add(b(new V(0.3, 0.012, 0.24), tt.paper(), [0.05, 0.148, -0.12], [0, 0.4, 0])) : (s.add(b(new V(0.26, 0.17, 0.2), tt.paper(), [0.05, 0.225, -0.12], [0, 0.4, 0])), s.add(b(new V(0.27, 0.175, 0.025), tt.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0]), b(new V(0.025, 0.175, 0.21), tt.cloth(), [0.05, 0.226, -0.12], [0, 0.4, 0])));
      break;
    }
  }
  return oe(s);
}
function fd(i, t, s, e, o) {
  const a = new h.Group(), n = new h.MeshBasicMaterial({ color: 11450070, transparent: !0, opacity: t ? 0.12 : s ? 0.55 : 0.2, depthWrite: !1, fog: !1 }), r = (c, d) => {
    a.add(b(new V(0.05, d, 0.05), n, [-c / 2, d / 2, 0.03]), b(new V(0.05, d, 0.05), n, [c / 2, d / 2, 0.03]), b(new V(c + 0.05, 0.05, 0.05), n, [0, d, 0.03]));
  };
  if (i === "door")
    t || (r(0.62, 0.98), s && a.add(b(new V(0.54, 0.92, 0.03), tt.dark(), [0, 0.47, 0.02]), b(new q(0.03, 8, 6), tt.bronze(), [0.18, 0.46, 0.05])));
  else if (i === "shrine") {
    if (r(0.56, 0.96), s || t) {
      a.add(b(new q(0.17, 16, 12), Bt("faceless", 10130574, 0.7), [0, 0.7, 0.05], void 0, [0.85, 1.15, 0.5]));
      for (const c of [-1, 1]) a.add(b(new q(0.08, 10, 8), Bt("faceless", 10130574, 0.7), [c * 0.07, 0.33, 0.12], void 0, [1, 0.45, 0.8]));
      t || a.add(b(new Tt(0.07, 0.06, 10), Bt("dust", 7828108, 1), [0, 0.38, 0.13]));
    }
  } else if (r(0.66, 1), s && !t) {
    a.add(b(new V(0.58, 0.96, 0.02), tt.soot(), [0, 0.49, 0.015]));
    const c = Bt("shawl", 4998744, 0.96);
    a.add(b(new Tt(0.2, 0.62, 14), c, [0.04, 0.31, 0.12]), b(new q(0.12, 14, 10), c, [0.04, 0.68, 0.12])), a.add(b(new q(0.085, 12, 8), Bt("unface", 12038312, 0.8), [0.04, 0.67, 0.18], void 0, [0.85, 1.05, 0.7])), a.add(b(new V(0.12, 0.12, 0.1), tt.wood(), [-0.17, 0.06, 0.16]));
  }
  a.rotation.y = Math.atan2(e, o), a.position.set(e * 0.5, 0, o * 0.5);
  const l = new h.Group();
  return l.add(a), oe(l);
}
const md = { flame: 1511950, fire: 10194804, cold: 7309972, dark: 4867136, fray: 7170176 }, gd = { flame: 14722136, fire: 15784352, cold: 11066602, dark: 11117513, fray: 12891624 };
function wd(i, t, s) {
  const e = new h.Group(), o = new h.MeshBasicMaterial({ color: t ? gd[i] : md[i], transparent: !0, opacity: t ? 0.55 : 0.34, depthWrite: !1 });
  let a = s >>> 0;
  const n = () => ((a = Math.imul(a ^ a >>> 15, 2246822519) + 2654435769) >>> 0) / 4294967296;
  for (let r = 0; r < 4; r++)
    for (let l = -0.32; l < 0.3; ) {
      const c = 0.03 + n() * 0.08, d = new h.Mesh(new h.PlaneGeometry(c, 0.018 + n() * 0.05), o);
      d.rotation.set(-Math.PI / 2, 0, (n() - 0.5) * 0.35), d.position.set(l + c / 2, 0, -0.21 + r * 0.14 + (n() - 0.5) * 0.015), t || n() < 0.62 ? e.add(d) : d.geometry.dispose(), l += c + 0.025 + n() * 0.02;
    }
  return e.rotation.y = (n() - 0.5) * 0.5, e;
}
let ye = null;
function yd() {
  if (ye) return ye;
  const i = Ka().image, t = new Uint8Array(i.data);
  for (let s = 0; s < i.height; s++) for (let e = 0; e < i.width; e++) {
    const o = (s * i.width + e) * 4, a = s / i.height;
    t.set([214, 224, 240, Math.round(t[o + 3] * (0.15 + 0.85 * Math.min(1, a / 0.55)))], o);
  }
  return ye = new h.DataTexture(t, i.width, i.height, h.RGBAFormat), ye.colorSpace = h.SRGBColorSpace, ye.magFilter = ye.minFilter = h.LinearFilter, ye.userData.shared = !0, ye.needsUpdate = !0, ye;
}
function Md(i) {
  const t = new h.MeshBasicMaterial({ map: yd(), transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), s = new h.PlaneGeometry(i ? 0.95 : 0.78, i ? 1.9 : 1.3);
  return s.translate(0, i ? 0.95 : 0.65, 0), new h.Mesh(s, t);
}
function xd(i) {
  const t = new h.Group(), s = Bt("bone", 13221540, 0.82), e = new h.Group();
  e.add(b(new q(0.1, 14, 10), s, [0, 0.08, 0.3], [0.5, 0.3, 0], [1.05, 0.95, 1.1]));
  for (const o of [-0.036, 0.036]) e.add(b(new q(0.024, 8, 6), tt.soot(), [o + 0.02, 0.105, 0.39]));
  for (let o = 0; o < 4; o++) e.add(b(new dt(0.11 - o * 0.012, 0.014, 6, 16), s, [0, 0.04, 0.14 - o * 0.07], [0, 0, 0], [1, 0.6, 1]));
  for (const [o, a, n, r] of [[-0.09, -0.3, 0.12, 0.34], [0.09, -0.28, -0.2, 0.32], [-0.23, 0.08, 0.7, 0.26], [0.24, 0.12, -0.9, 0.24]])
    e.add(b(new Z(0.017, 0.021, r, 8), s, [o, 0.028, a], [Math.PI / 2, 0, n]));
  return e.add(b(new V(0.42, 0.012, 0.6), tt.cloth(), [0, 0.012, 0.02], [0, 0.2, 0])), e.add(b(new Z(0.022, 0.028, 0.36, 10), tt.wood(), [0.36, 0.035, 0.2], [Math.PI / 2, 0, 0.5])), e.add(b(new q(0.05, 10, 8), tt.soot(), [0.27, 0.05, 0.36])), e.rotation.y = i % 628 / 100, t.add(e), oe(t);
}
const Qt = 6177065, Wt = 4864040, Ct = 4606544, Gt = 10122296, Ve = 13214282, he = 2038552, va = 10261893, ce = 13616294, bd = 13615778, Re = [12075322, 5216858, 4880576], At = Math.PI / 2;
function Pa(i, t, s, e, o) {
  i.put("cone", t, s, [0, o * 0.4, 0], [0.5, o * 0.85, 0.44]), i.put("ball", t, s, [0, o * 0.62, 0], [0.36, 0.26, 0.28]), i.put("ball", t, s, [0, o * 0.86, -0.02], [0.25, 0.28, 0.26]), i.put("ball", t === "glass" ? "glass" : "clay", e, [0, o * 0.85, 0.05], [0.17, 0.2, 0.18]);
  for (const a of [-0.17, 0.17])
    i.put("cyl", t, s, [a, o * 0.5, 0.1], [0.09, 0.26, 0.09], [1, 0, a > 0 ? -0.3 : 0.3]), i.put("ball", t === "glass" ? "glass" : "clay", e, [a * 0.7, o * 0.42, 0.22], 0.07);
}
function ka(i, t, s, e) {
  for (const o of [-t, t]) for (const a of [-s, s]) i.put("slab", "wood", Wt, [o, e / 2, a], [0.05, e, 0.05]);
}
const Sd = {
  cabinet(i, t, s) {
    i.put("box", "wood", Qt, [0, 0.5, -0.2], [0.72, 1, 0.36]);
    for (const e of [-0.17, 0.17])
      i.put("slab", "wood", Wt, [e, 0.5, -0.01], [0.31, 0.88, 0.02]), i.put("ball", "iron", Gt, [e * 0.35, 0.5, 0.015], 0.035);
    i.put("slab", "cloth", Re[s % 3], [0.17, 0.8, 0.012], [0.16, 0.1, 0.01]), i.put("slab", "wood", Wt, [0, 1.02, -0.2], [0.8, 0.05, 0.42]);
  },
  gauge(i) {
    i.put("cyl", "iron", Ct, [0, 0.45, -0.3], [0.08, 0.9, 0.08]), i.put("cyl", "iron", Gt, [0, 0.98, -0.28], [0.42, 0.08, 0.42], [At, 0, 0]), i.put("cyl", "bone", ce, [0, 0.98, -0.235], [0.34, 0.02, 0.34], [At, 0, 0]), i.put("slab", "iron", he, [0.05, 1.03, -0.22], [0.02, 0.16, 0.01], [0, 0, -0.8]);
    for (let t = 0; t < 4; t++) i.put("slab", "stone", 9416872, [0, 0.24 + t * 0.2, -0.47], [0.9, 0.015, 0.01]);
  },
  figure: (i) => Pa(i, "cloth", 5654586, 11898220, 0.95),
  ghost: (i) => Pa(i, "glass", 10470616, 14676730, 1.25),
  eggs(i, t) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.05, 0.6, 0.05]), i.put("cone", "iron", Gt, [0, 0.62, 0], [0.42, 0.34, 0.42]);
    for (let s = 0; s < 5; s++) {
      const e = s * 1.26 + t;
      i.put("ball", "glass", 12574916, [Math.cos(e) * 0.14, 0.42 - s % 2 * 0.08, Math.sin(e) * 0.14], [0.13, 0.18, 0.13]), i.put("ball", "dark", he, [Math.cos(e) * 0.14, 0.4 - s % 2 * 0.08, Math.sin(e) * 0.14], [0.04, 0.07, 0.04]);
    }
  },
  nameplates(i) {
    i.put("box", "stone", i.stone, [0, 0.55, -0.36], [0.92, 1.1, 0.16]);
    for (let t = 0; t < 6; t++) {
      const s = [t % 2 ? 0.21 : -0.21, 0.88 - Math.floor(t / 2) * 0.26, -0.275];
      i.put("slab", t === 5 ? "dark" : "iron", t === 5 ? he : Ve, s, [0.34, 0.15, 0.015]);
    }
  },
  nameplate(i) {
    i.put("box", "iron", Ct, [0, 0.11, 0], [0.42, 0.2, 0.24]), i.put("slab", "iron", Ct, [0, 0.29, -0.15], [0.42, 0.22, 0.03], [-0.35, 0, 0]), i.put("slab", "iron", Ve, [0, 0.22, 0.02], [0.28, 0.02, 0.13]), i.put("cyl", "wood", Qt, [0.34, 0.03, 0.08], [0.035, 0.3, 0.035], [At, 0, 0.5]);
  },
  chart(i) {
    i.put("slab", "wood", Wt, [0, 0.8, -0.42], [0.86, 0.66, 0.04]), i.put("slab", "cloth", va, [0, 0.8, -0.395], [0.76, 0.56, 0.01]);
    for (let t = 0; t < 3; t++)
      i.put("ring", "iron", Re[t], [-0.22 + t * 0.22, 0.86, -0.385], [0.07, 0.07, 0.03]), i.put("slab", "dark", he, [-0.22 + t * 0.22, 0.68, -0.386], [0.012, 0.18, 6e-3]);
    for (const t of [-0.36, 0.36]) i.put("slab", "wood", Wt, [t, 0.25, -0.42], [0.05, 0.5, 0.05]);
  },
  valve(i, t, s) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.16, 0.6, 0.16]);
    for (const e of [0.06, 0.5]) i.put("cyl", "iron", Gt, [0, e, 0], [0.24, 0.05, 0.24]);
    i.put("ring", "iron", Re[s % 3], [0, 0.68, 0], [0.2, 0.2, 0.22], [At, 0, 0]);
    for (const e of [0, At]) i.put("slab", "iron", Re[s % 3], [0, 0.68, 0], [0.36, 0.025, 0.035], [0, e, 0]);
  },
  oven(i) {
    i.put("box", "stone", i.stone, [0, 0.42, -0.18], [0.86, 0.84, 0.5]), i.put("box", "dark", he, [0, 0.36, 0.06], [0.4, 0.34, 0.06]), i.put("slab", "iron", Ct, [0.32, 0.36, 0.14], [0.03, 0.36, 0.3]), i.put("box", "stone", i.stone, [0, 1.05, -0.28], [0.34, 0.5, 0.3]), i.put("ball", "clay", 11106623, [0, 0.24, 0.05], [0.24, 0.12, 0.12]);
  },
  booth(i) {
    i.put("slab", "wood", Wt, [0, 0.5, -0.1], [0.95, 0.06, 0.4]), i.put("slab", "wood", Qt, [0, 0.25, -0.1], [0.92, 0.5, 0.05]);
    for (let t = 0; t < 6; t++) i.put("cyl", "iron", Ct, [-0.4 + t * 0.16, 0.85, -0.1], [0.03, 0.64, 0.03]);
    i.put("slab", "iron", Ct, [0, 1.18, -0.1], [0.95, 0.05, 0.06]);
  },
  hooks(i, t, s) {
    i.put("slab", "wood", Wt, [0, 0.95, -0.42], [0.95, 0.1, 0.05]);
    for (let e = 0; e < 4; e++) {
      const o = -0.36 + e * 0.24;
      if (i.put("ring", "iron", Gt, [o, 0.9, -0.36], 0.05), s && e === 2) {
        i.put("slab", "cloth", va, [o, 0.78, -0.37], [0.08, 0.12, 0.01]);
        continue;
      }
      i.put(e % 2 ? "box" : "cone", e % 2 ? "cloth" : "iron", [7036747, Ct, 8014394, 5858411][(e + t) % 4], [o, 0.68, -0.36], [0.15, 0.3, 0.09]);
    }
  },
  target(i, t) {
    i.put("cyl", "wood", Qt, [0, 0.78, -0.3], [0.66, 0.08, 0.66], [At, 0, 0]), i.put("ring", "cloth", Re[0], [0, 0.78, -0.25], [0.24, 0.24, 0.08]), i.put("cyl", "cloth", Re[0], [0, 0.78, -0.255], [0.1, 0.02, 0.1], [At, 0, 0]), i.put("slab", "dark", he, [0.08, 0.86, -0.25], [0.02, 0.42, 0.01], [0, 0, 0.5 + t % 3 * 0.3]);
    for (const s of [-0.2, 0.2]) i.put("slab", "wood", Wt, [s, 0.28, -0.32], [0.05, 0.56, 0.05]);
  },
  bench(i) {
    i.put("slab", "wood", Qt, [0, 0.34, 0], [0.95, 0.06, 0.32]), ka(i, 0.4, 0.1, 0.34);
    for (let t = 0; t < 9; t++) i.put("slab", "dark", he, [-0.36 + t * 0.09, 0.372, 0.02], [0.012, 4e-3, 0.14]);
  },
  specimen(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.44, 0.6, 0.44]), i.put("rock", "glass", 14866175, [0, 0.74, 0], [0.18, 0.28, 0.18]), i.put("ball", "glass", 14674674, [0, 0.74, 0], [0.42, 0.44, 0.42]), i.put("cyl", "iron", Gt, [0, 0.61, 0], [0.48, 0.04, 0.48]);
  },
  tray(i, t, s) {
    i.put("slab", "wood", Qt, [0, 0.44, 0], [0.62, 0.05, 0.42]), ka(i, 0.26, 0.16, 0.44);
    for (let e = 0; e < 6; e++) i.put("rock", "glass", Re[s % 3], [-0.2 + e % 3 * 0.2, 0.51, e < 3 ? -0.08 : 0.1], 0.11);
  },
  fossil(i, t, s) {
    if (i.put("box", "stone", i.stone, [0, 0.6, -0.4], [0.95, 1.05, 0.16]), s === 0) for (let e = 0; e < 4; e++) i.put("ring", "bone", ce, [e * 0.015, 0.62, -0.31], [0.32 - e * 0.075, 0.32 - e * 0.075, 0.1]);
    else if (s === 1) {
      for (let e = 0; e < 6; e++) i.put("slab", "bone", ce, [-0.3 + e * 0.12, 0.62 + Math.sin(e) * 0.05, -0.3], [0.1, 0.34 - e * 0.03, 0.03], [0, 0, 0.35]);
      i.put("cone", "bone", ce, [-0.38, 0.6, -0.3], [0.16, 0.22, 0.05], [0, 0, At]);
    } else {
      i.put("ball", "bone", ce, [0, 0.5, -0.3], [0.13, 0.2, 0.05]);
      for (const e of [-1, 1]) for (let o = 0; o < 3; o++) i.put("cyl", "bone", ce, [e * (0.2 + o * 0.03), 0.72 - o * 0.12, -0.3], [0.025, 0.38, 0.025], [0, 0, e * (0.9 + o * 0.25)]);
    }
  },
  lift(i) {
    i.put("slab", "wood", Wt, [0, 0.1, 0], [0.92, 0.08, 0.92], [0.05, 0, 0.09]);
    for (const t of [-0.42, 0.42]) for (const s of [-0.42, 0.42]) i.put("slab", "iron", Ct, [t, 0.66, s], [0.05, 1.15, 0.05], [0, 0, 0.09]);
    for (const t of [-0.42, 0.42]) i.put("slab", "iron", Ct, [-0.05, 1.24, t], [0.92, 0.05, 0.05], [0, 0, 0.09]);
    i.put("cyl", "cloth", 8022604, [-0.05, 1.7, 0], [0.03, 0.95, 0.03]);
  },
  glassroot(i, t) {
    for (let s = 0; s < 7; s++) {
      const e = s * 0.9 + t, o = 0.3 + (s * 37 + t) % 5 * 0.11;
      i.put("cone", "glass", s % 2 ? 10479861 : 13104383, [Math.cos(e) * 0.2, o / 2, Math.sin(e) * 0.2], [0.1, o, 0.1], [Math.sin(e) * 0.35, 0, -Math.cos(e) * 0.35]);
    }
  },
  limb(i, t) {
    for (const s of [-0.3, 0.3]) i.put("slab", "wood", Wt, [s, 0.14, -0.1], [0.07, 0.28, 0.4]);
    i.put("cyl", "iron", Gt, [-0.16, 0.36, -0.1], [0.2, 0.46, 0.2], [0, 0, At]), i.put("ball", "iron", Ct, [0.08, 0.36, -0.1], 0.24), i.put("cyl", "iron", Gt, [0.27, 0.36, -0.1], [0.16, 0.32, 0.16], [0, 0, At]);
    for (let s = 0; s < 3; s++) i.put("slab", "iron", Ct, [0.48, 0.36, -0.18 + s * 0.08], [0.18, 0.04, 0.05], [0, 0, (t % 2 ? 1 : -1) * 0.2]);
  },
  press(i, t, s) {
    i.put("box", "iron", Ct, [0, 0.25, -0.2], [0.6, 0.5, 0.42]);
    for (const e of [-0.24, 0.24]) i.put("cyl", "iron", Ct, [e, 0.8, -0.2], [0.07, 0.6, 0.07]);
    i.put("slab", "iron", Ct, [0, 1.1, -0.2], [0.62, 0.1, 0.24]), i.put("cyl", "iron", Gt, [0, 0.86, -0.2], [0.12, 0.42, 0.12]), i.put("cyl", "iron", Ve, [0, 0.53, -0.1], [0.24 - s * 0.03, 0.04, 0.24 - s * 0.03]), i.put("slab", "wood", Qt, [0, 1.18, -0.2], [0.8, 0.04, 0.05], [0, 0.4 + s * 0.5, 0]);
  },
  clock(i) {
    i.put("box", "wood", Qt, [0, 0.6, -0.32], [0.42, 1.2, 0.26]), i.put("cone", "wood", Wt, [0, 1.3, -0.32], [0.56, 0.22, 0.36]), i.put("cyl", "bone", ce, [0, 0.98, -0.18], [0.3, 0.02, 0.3], [At, 0, 0]), i.put("slab", "dark", he, [-0.045, 1, -0.165], [0.02, 0.1, 0.01], [0, 0, 1.3]), i.put("slab", "dark", he, [0.05, 1.02, -0.165], [0.015, 0.12, 0.01], [0, 0, -1.1]), i.put("cyl", "iron", Gt, [0, 0.46, -0.18], [0.14, 0.02, 0.14], [At, 0, 0]), i.put("slab", "iron", Gt, [0, 0.62, -0.18], [0.015, 0.3, 0.01]);
  },
  mirror(i) {
    i.put("cyl", "iron", Ct, [0, 0.3, 0], [0.07, 0.6, 0.07]), i.put("cyl", "iron", Ct, [0, 0.03, 0], [0.4, 0.06, 0.4]), i.put("cyl", "iron", Gt, [0, 0.8, 0], [0.76, 0.05, 0.76], [0.95, 0, 0]), i.put("cyl", "glass", 15266807, [0, 0.82, 0.02], [0.68, 0.05, 0.68], [0.95, 0, 0]);
  },
  fern(i, t) {
    i.put("cyl", "clay", 9067068, [0, 0.12, 0], [0.3, 0.24, 0.3]);
    for (let s = 0; s < 8; s++) {
      const e = s * 0.785 + t;
      i.put("cone", "cloth", s % 2 ? 10271114 : 8363892, [Math.cos(e) * 0.17, 0.38, Math.sin(e) * 0.17], [0.07, 0.42, 0.025], [Math.sin(e) * 0.75, 0, -Math.cos(e) * 0.75]);
    }
  },
  brazier(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "iron", Ct, [Math.cos(t * 2.1) * 0.16, 0.2, Math.sin(t * 2.1) * 0.16], [0.04, 0.42, 0.04]);
    i.put("cyl", "iron", Ct, [0, 0.42, 0], [0.5, 0.14, 0.5]), i.put("ring", "iron", Gt, [0, 0.49, 0], [0.26, 0.26, 0.3], [At, 0, 0]);
    for (let t = 0; t < 5; t++) i.put("rock", "glow", 16742954, [Math.cos(t * 1.3) * 0.12, 0.52, Math.sin(t * 1.3) * 0.12], 0.12);
    i.put("cone", "glow", 16752704, [0, 0.66, 0], [0.17, 0.3, 0.17]);
  },
  boat(i) {
    for (const t of [-1, 1]) for (let s = 0; s < 3; s++) i.put("slab", "wood", s % 2 ? Wt : Qt, [t * (0.1 + s * 0.07), 0.08 + s * 0.09, 0], [0.09, 0.03, 0.92 - s * 0.04], [0, 0, t * (0.5 + s * 0.25)]);
    for (const t of [-0.25, 0.2]) i.put("slab", "wood", Qt, [0, 0.24, t], [0.44, 0.03, 0.1]);
    i.put("cone", "wood", Wt, [0, 0.2, 0.52], [0.24, 0.24, 0.2], [At, 0, 0]);
  },
  mask(i, t, s) {
    i.put("box", "stone", i.stone, [0, 0.35, -0.2], [0.34, 0.7, 0.3]), i.put("ball", "glass", 2301995, [0, 0.95, -0.16], [0.32, 0.42, 0.16]);
    for (const e of [-0.07, 0.07]) (s !== 2 || e < 0) && i.put("slab", "bone", ce, [e, 1, -0.08], [0.07, s === 1 ? 0.012 : 0.035, 0.01]);
    i.put("slab", "bone", ce, [0, 0.86, -0.085], [0.08, s === 0 ? 0.08 : 0.015, 0.01]), i.put("slab", "iron", Ve, [0, 0.55, -0.045], [0.24, 0.07, 0.01]);
  },
  crown(i, t, s) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.42, 0.6, 0.42]);
    const e = s === 0 ? "iron" : s === 1 ? "glass" : "bone", o = s === 0 ? Ve : s === 1 ? 16770752 : ce;
    i.put("ring", e, o, [0, 0.67, 0], [0.17, 0.17, 0.24], [At + 0.12, 0, 0]);
    for (let a = 0; a < 5; a++) a !== s + 1 && i.put("cone", e, o, [Math.cos(a * 1.257) * 0.16, 0.76, Math.sin(a * 1.257) * 0.16], [0.06, 0.17, 0.06]);
  },
  plate(i) {
    i.put("cyl", "stone", i.stone, [0, 0.3, 0], [0.4, 0.6, 0.4]), i.put("cyl", "iron", Gt, [0, 0.65, 0.02], [0.66, 0.05, 0.66], [0.3, 0, 0]);
    for (let t = 0; t < 4; t++) i.put("slab", "dark", he, [-0.12 + t % 2 * 0.24, 0.69 - (t > 1 ? 0.07 : 0), t > 1 ? 0.16 : -0.08], [0.16, 6e-3, 0.02], [0.3, t % 2 ? 0.5 : -0.3, 0]);
  },
  telescope(i) {
    for (let t = 0; t < 3; t++) i.put("cyl", "wood", Qt, [Math.cos(t * 2.1) * 0.14, 0.4, Math.sin(t * 2.1) * 0.14], [0.035, 0.84, 0.035], [-Math.sin(t * 2.1) * 0.3, 0, Math.cos(t * 2.1) * 0.3]);
    i.put("cyl", "iron", Gt, [0, 0.9, 0.05], [0.13, 0.62, 0.13], [At - 0.25, 0, 0]), i.put("cyl", "iron", Gt, [0, 0.98, 0.36], [0.17, 0.08, 0.17], [At - 0.25, 0, 0]), i.put("cyl", "glass", 13624558, [0, 0.99, 0.41], [0.14, 0.02, 0.14], [At - 0.25, 0, 0]);
  },
  mural(i, t) {
    i.put("slab", "stone", 10984582, [0, 0.78, -0.47], [0.92, 0.8, 0.03]), i.put("slab", "clay", 4086371, [0, 0.52, -0.45], [0.84, 0.2, 0.01]);
    for (let s = 0; s < 6; s++) {
      const e = -0.33 + s * 0.13;
      i.put("slab", "clay", [8014394, 5925706, 9071162][(s + t) % 3], [e, 0.7, -0.445], [0.07, 0.24, 0.01]), i.put("ball", "clay", 11898220, [e, 0.87, -0.445], [0.07, 0.07, 0.015]);
    }
    i.put("cone", "clay", 14197306, [0.02, 1.06, -0.445], [0.08, 0.13, 0.01]);
  },
  knots(i, t) {
    i.put("box", "stone", i.stone, [0, 0.4, -0.34], [0.26, 0.8, 0.2]), i.put("cyl", "cloth", 10521180, [0, 0.52, -0.21], [0.04, 0.5, 0.04]);
    for (let s = 0; s <= t % 3; s++) i.put("ball", "cloth", 11902056, [0, 0.64 - s * 0.14, -0.205], 0.09);
    i.put("ring", "cloth", 10521180, [0, 0.27, -0.2], [0.07, 0.07, 0.1]);
  },
  artwork(i, t) {
    i.put("cyl", "wood", Wt, [0, 0.22, 0], [0.46, 0.44, 0.46]), i.put("cyl", "iron", Gt, [0, 0.66, 0], [0.05, 0.44, 0.05]);
    for (let s = 0; s < 6; s++) {
      const e = s * 1.05 + t;
      i.put("cyl", "iron", Gt, [Math.cos(e) * 0.1, 0.8 + s % 3 * 0.06, Math.sin(e) * 0.1], [0.02, 0.26, 0.02], [Math.sin(e), 0, -Math.cos(e)]), i.put(s % 2 ? "ball" : "slab", s % 2 ? "glass" : "iron", s % 2 ? 12447479 : Ve, [Math.cos(e) * 0.22, 0.86 + s % 3 * 0.06, Math.sin(e) * 0.22], [0.06, 0.09, 0.03]);
    }
    i.put("ball", "clay", bd, [0.16, 0.48, 0.1], 0.05);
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
  const s = Math.sin(i * 12.9898 + t * 78.233) * 43758.5453;
  return s - Math.floor(s);
}
function Ne(i, t, s = 0.11, e = 0) {
  const o = [e, 0, 0], a = (n, r, l) => ti(t, o, n * s, r * s, l * s);
  i.put("ball", "bone", U.bone, t, [s * 1.15, s, s * 1.1], o), i.put("ball", "bone", U.boneOld, a(0, -0.35, 0.25), [s * 0.78, s * 0.42, s * 0.76], o);
  for (const n of [-1, 1])
    i.put("ball", "dark", U.char, a(n * 0.26, 0.02, 0.49), [s * 0.28, s * 0.3, s * 0.12], o), i.put("ball", "bone", U.bone, a(n * 0.4, -0.22, 0.35), [s * 0.24, s * 0.18, s * 0.3], o);
  i.put("ball", "dark", U.char, a(0, -0.2, 0.51), [s * 0.14, s * 0.18, s * 0.1], o), i.put("slab", "dark", U.char, a(0, -0.38, 0.52), [s * 0.46, s * 0.045, s * 0.06], o);
}
function ti(i, t, s, e, o) {
  const a = new h.Vector3(s, e, o).applyEuler(new h.Euler(...t));
  return [i[0] + a.x, i[1] + a.y, i[2] + a.z];
}
function Ti(i, t, s) {
  i.put("cyl", "bone", U.boneOld, ti(t, s, 0, 0, -0.035), [0.025, 0.22, 0.025], s), i.put("cyl", "bone", U.bone, ti(t, s, 0, 0, 0.055), [0.018, 0.16, 0.018], s);
  const e = new h.Euler().setFromQuaternion(
    new h.Quaternion().setFromEuler(new h.Euler(...s)).multiply(new h.Quaternion().setFromAxisAngle(new h.Vector3(1, 0, 0), Math.PI / 2))
  ), o = [e.x, e.y, e.z];
  for (let a = 0; a < 3; a++) {
    const n = 0.055 - a * 0.055, r = 0.18 - a * 0.015;
    i.put("ring", "bone", a === 1 ? U.boneOld : U.bone, ti(t, s, 0, n, 5e-3), [r, 0.13, 0.13], o);
  }
}
function $t(i, t, s, e, o = U.bone) {
  i.put("cyl", "bone", o, t, [0.035, s, 0.035], e);
}
const Ia = {
  ...Sd,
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
    for (let s = 0; s < 13; s++) {
      const e = gt(t, s) * Math.PI * 2, o = 0.05 + gt(t, s + 20) * 0.27, a = 0.05 + gt(t, s + 40) * 0.1;
      i.put("cyl", "wax", st(U.wax, 0.7 + gt(t, s + 60) * 0.3), [Math.cos(e) * o, a / 2 + (0.3 - o) * 0.25, Math.sin(e) * o], [0.05, a, 0.05], s % 4 === 0 ? [1.4, e, 0] : [0, 0, 0]);
    }
  },
  brazier_cold(i) {
    i.put("cyl", "iron", U.iron, [0, 0.16, 0], [0.06, 0.3, 0.06]), i.put("cyl", "iron", U.iron, [0, 0.02, 0], [0.24, 0.04, 0.24]), i.put("cyl", "iron", st(U.iron, 0.85), [0, 0.34, 0], [0.32, 0.12, 0.32]), i.put("ball", "stone", 9273444, [0, 0.39, 0], [0.27, 0.09, 0.27]);
  },
  portrait(i, t) {
    const s = [-0.2, 0, (gt(t, 1) - 0.5) * 0.12];
    i.put("box", "wood", U.gold, [0, 0.34, -0.3], [0.46, 0.62, 0.05], s), i.put("box", "wood", st(U.woodOld, 0.7), [0, 0.34, -0.272], [0.36, 0.52, 0.04], s), i.put("ball", "wood", st(U.wood, 1.35), [0, 0.4, -0.262], [0.16, 0.2, 0.03], s), i.put("box", "cloth", 4927290, [0, 0.2, -0.245], [0.26, 0.14, 0.03], s);
  },
  torch_stub(i, t) {
    const s = gt(t, 1) * 3;
    i.put("cyl", "wood", U.woodOld, [0, 0.035, 0], [0.05, 0.2, 0.05], [Math.PI / 2, 0, s]), i.put("ball", "dark", U.char, [Math.sin(-s) * 0.1, 0.04, Math.cos(s) * 0.1], [0.08, 0.07, 0.08]);
  },
  vigil_lamp(i, t, s) {
    i.put("cyl", "stone", i.stone, [0, 0.03, 0], [0.28, 0.06, 0.28]), i.put("cyl", "wood", U.wood, [0, 0.3, 0], [0.08, 0.52, 0.08]), i.put("cyl", "iron", U.bronze, [0, 0.6, 0], [0.2, 0.08, 0.2]), i.put("ball", "glow", 16762219, [0, 0.69, 0], [0.07, 0.13, 0.07]);
    for (let e = 0; e <= s; e++) i.put("ring", "bone", U.chalk, [0, 0.18 + e * 0.085, 0], [0.13, 0.13, 0.1], [Math.PI / 2, 0, 0]);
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
    for (let s = 0; s < 3; s++)
      i.put("slab", "wood", st(U.wood, 0.85 + s * 0.12), [0, 0.1 + s * 0.16, -0.16], [0.82, 0.145, 0.025], [0.08, 0, 0]);
    i.put("slab", "wood", U.woodOld, [0, 0.26, -0.135], [0.07, 0.48, 0.025], [0.08, 0, -0.65]), i.put("box", "wood", st(U.wood, 1.2), [0.25, 0.16, 0.12], 0.3, [0, 0.4, 0]), i.put("slab", "wood", U.woodOld, [-0.15, 0.02, 0.25], [0.7, 0.03, 0.09], [0, 0.6, 0]), i.put("slab", "wood", U.woodOld, [-0.05, 0.045, 0.32], [0.6, 0.03, 0.08], [0, -0.3, 0]);
  },
  candle_out(i, t) {
    const s = 0.06 + gt(t, 1) * 0.08;
    i.put("cyl", "clay", U.wax, [0, s / 2, 0], [0.04, s, 0.04]), i.put("cyl", "dark", U.char, [0, s + 0.012, 0], [6e-3, 0.025, 6e-3]), i.put("cyl", "clay", st(U.wax, 0.9), [0, 4e-3, 0], [0.08, 8e-3, 0.08]);
  },
  shrine_broken(i, t) {
    i.put("box", "stone", st(i.stone, 0.85), [0, 0.22, 0], [0.42, 0.44, 0.34]), i.put("rock", "stone", i.stone, [0.12, 0.5, 0.02], 0.14), i.put("rock", "stone", st(i.stone, 0.8), [0.3, 0.06, 0.24], 0.12), i.put("cone", "stone", st(i.stone, 1.1), [-0.26, 0.07, 0.24], [0.12, 0.3, 0.12], [0, 0, Math.PI / 2 + gt(t, 4) * 0.3]), i.put("ball", "stone", st(i.stone, 1.08), [-0.42, 0.075, 0.24], [0.11, 0.12, 0.11]), i.put("slab", "stone", st(i.stone, 0.7), [-0.16, 0.08, 0.24], [0.035, 0.13, 0.14]), i.put("ring", "stone", st(i.stone, 1.15), [0, 0.3, 0.18], [0.12, 0.12, 0.04]);
  },
  bedroll(i) {
    i.put("slab", "cloth", U.cloth, [0, 0.025, 0], [0.42, 0.05, 0.9]), i.put("slab", "cloth", st(U.cloth, 1.15), [0, 0.054, -0.23], [0.32, 0.02, 0.22]), i.put("cyl", "cloth", st(U.cloth, 0.8), [0, 0.07, 0.4], [0.12, 0.42, 0.12], [0, 0, Math.PI / 2]);
    for (const t of [-0.13, 0.13]) i.put("slab", "cloth", U.clothDark, [t, 0.13, 0.4], [0.035, 0.012, 0.13]);
  },
  cold_fire(i, t) {
    for (let s = 0; s < 7; s++) {
      const e = s / 7 * Math.PI * 2;
      i.put("rock", "stone", st(i.stone, 0.7 + gt(t, s) * 0.3), [Math.cos(e) * 0.24, 0.04, Math.sin(e) * 0.24], 0.1);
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
      const s = t ? 0.16 : -0.16;
      i.put("ring", "iron", U.iron, [s, 0.55, -0.44], [0.08, 0.08, 0.08]);
      for (let e = 0; e < 4; e++) i.put("ring", "iron", st(U.iron, 0.9), [s * (1 - e * 0.2), 0.45 - e * 0.11, -0.44 + e * 0.03], [0.05, 0.05, 0.05], [0, e % 2 ? Math.PI / 2 : 0, 0]);
      i.put("ring", "iron", U.iron, [s * 0.3, 0.02, -0.3], [0.08, 0.08, 0.08], [Math.PI / 2, 0, 0]);
    }
  },
  tally(i) {
    i.put("ring", "bone", U.chalk, [0, 0.72, -0.49], [0.1, 0.1, 0.01]), i.put("cone", "bone", U.chalk, [0, 0.72, -0.488], [0.04, 0.1, 0.01]);
    for (let t = 0; t < 2; t++) for (let s = 0; s < 6; s++) i.put("slab", "bone", U.chalk, [-0.15 + s * 0.06, 0.5 - t * 0.09, -0.488], [0.012, 0.06, 5e-3], [0, 0, 0.2]);
  },
  pick(i, t) {
    i.put("cyl", "wood", U.wood, [0, 0.03, 0], [0.03, 0.6, 0.03], [Math.PI / 2, 0, 0]), i.put("box", "iron", U.iron, [0, 0.035, 0.27], [0.075, 0.055, 0.07]);
    for (const s of [-1, 1]) i.put("cone", "iron", U.iron, [s * 0.1, 0.035, 0.27], [0.055, 0.2, 0.045], [0, 0, -s * (Math.PI / 2 + gt(t, 1) * 0.1)]);
  },
  lantern_crushed(i) {
    i.put("slab", "iron", U.iron, [0, 0.025, 0], [0.17, 0.025, 0.16], [0, 0.4, 0.1]), i.put("slab", "iron", U.iron, [0.02, 0.1, 0], [0.15, 0.025, 0.14], [0.25, 0.4, 0.3]);
    for (const t of [-0.06, 0.06]) i.put("cyl", "iron", U.iron, [t, 0.06, 0.055], [0.012, 0.1, 0.012], [0.3, 0, t < 0 ? 0.3 : -0.35]);
    i.put("ring", "iron", U.iron, [0, 0.11, 0], [0.06, 0.06, 0.06]), i.put("ball", "glass", 14209200, [0.12, 0.01, 0.08], [0.04, 0.01, 0.03]), i.put("ball", "glass", 14209200, [-0.1, 0.01, 0.1], [0.03, 0.01, 0.04]);
  },
  rubble(i, t) {
    for (let s = 0; s < 6; s++) {
      const e = gt(t, s) * Math.PI * 2, o = gt(t, s + 9) * 0.3;
      i.put("rock", "stone", st(i.stone, 0.75 + gt(t, s + 3) * 0.3), [Math.cos(e) * o, 0.08 + (s < 2 ? 0.1 : 0), Math.sin(e) * o], 0.14 + gt(t, s + 5) * 0.12);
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
    for (const s of [0.07, 0.2]) i.put("slab", "wood", U.woodOld, [0, s, -0.13], [0.32, 0.025, 0.015]);
    i.put("slab", "wood", U.woodOld, [0.25, 0.015, 0.2], [0.36, 0.025, 0.08], [0, gt(t, 2) * 3, 0]), i.put("slab", "wood", U.woodOld, [-0.22, 0.015, 0.26], [0.32, 0.025, 0.07], [0, gt(t, 3) * 3, 0]), i.put("slab", "wood", st(U.woodOld, 0.8), [-0.05, 0.31, 0.05], [0.34, 0.025, 0.1], [0.4, 0.3, 0]);
  },
  chalk_circle(i) {
    for (let s = 0; s < 16; s++) {
      if (s === 3 || s === 4) continue;
      const e = s / 16 * Math.PI * 2;
      i.put("slab", "bone", U.chalk, [Math.cos(e) * 0.95, 4e-3, Math.sin(e) * 0.95], [0.38, 6e-3, 0.035], [0, -e + Math.PI / 2, 0]);
    }
    i.put("cyl", "bone", U.chalk, [0, 4e-3, 0], [0.12, 6e-3, 0.12]);
  },
  bone_pile(i, t) {
    for (let s = 0; s < 9; s++) {
      const e = gt(t, s) * Math.PI * 2, o = gt(t, s + 20) * 0.28;
      $t(i, [Math.cos(e) * o, 0.03 + s % 3 * 0.03, Math.sin(e) * o], 0.2 + gt(t, s + 40) * 0.15, [Math.PI / 2, e, gt(t, s + 60) * 0.6], s % 2 ? U.bone : U.boneOld);
    }
    Ne(i, [0.05, 0.14, 0], 0.09, 0.8), Ne(i, [-0.18, 0.06, 0.15], 0.08, -0.6);
  },
  nest(i, t) {
    for (let s = 0; s < 14; s++) {
      const e = s / 14 * Math.PI * 2;
      i.put("cyl", "wood", st(7232058, 0.7 + gt(t, s) * 0.4), [Math.cos(e) * 0.3, 0.05, Math.sin(e) * 0.3], [0.025, 0.36, 0.025], [Math.PI / 2, -e + 0.4, 0.15]);
    }
    i.put("cyl", "cloth", 3945254, [0, 0.02, 0], [0.5, 0.03, 0.5]), Ne(i, [0.06, 0.07, -0.04], 0.07, 1.4);
  },
  lamp_pole(i) {
    i.put("cyl", "wood", U.wood, [0, 0.03, 0], [0.03, 0.95, 0.03], [Math.PI / 2, 0, 0]), i.put("ring", "iron", U.iron, [0, 0.04, 0.5], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "iron", U.bronze, [0.18, 0.01, -0.12], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]);
  },
  desk(i) {
    i.put("slab", "wood", U.wood, [0, 0.5, -0.2], [0.8, 0.05, 0.42]);
    for (const [t, s] of [[-0.36, -0.38], [0.36, -0.38], [-0.36, -0.02], [0.36, -0.02]]) i.put("slab", "wood", U.woodOld, [t, 0.25, s], [0.05, 0.5, 0.05]);
    i.put("slab", "cloth", 10261893, [0.05, 0.53, -0.2], [0.34, 6e-3, 0.26], [0, 0.15, 0]), i.put("cyl", "dark", U.char, [-0.28, 0.56, -0.28], [0.05, 0.07, 0.05]);
  },
  table_long(i) {
    i.put("slab", "wood", U.wood, [0, 0.5, 0], [1.6, 0.06, 0.62]);
    for (const t of [-0.72, 0.72]) for (const s of [-0.24, 0.24]) i.put("slab", "wood", U.woodOld, [t, 0.25, s], [0.06, 0.5, 0.06]);
    i.put("slab", "cloth", 5910058, [0, 0.535, 0], [1.4, 8e-3, 0.3]);
  },
  goblet(i) {
    i.put("cyl", "iron", U.gold, [0, 0.58, 0], [0.045, 0.08, 0.045]), i.put("cyl", "iron", U.gold, [0, 0.54, 0], [0.06, 0.01, 0.06]);
  },
  chair_turned(i) {
    i.put("slab", "wood", U.wood, [0, 0.3, 0], [0.4, 0.05, 0.4]), i.put("slab", "wood", U.wood, [0, 0.62, -0.18], [0.4, 0.6, 0.05]);
    for (const [t, s] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) i.put("slab", "wood", U.woodOld, [t, 0.15, s], [0.04, 0.3, 0.04]);
  },
  shoes(i, t) {
    for (const s of [-0.07, 0.07])
      i.put("box", "cloth", 3812642, [s, 0.04, 0], [0.1, 0.08, 0.22], [0, gt(t, s > 0 ? 1 : 2) * 0.2 - 0.1, 0]), i.put("cyl", "dark", U.ash, [s, 0.085, -0.03], [0.07, 0.01, 0.09]);
  }
};
function vd(i, t) {
  const s = t.width;
  for (const e of t.stories ?? [])
    [...e.props, ...e.room?.awayProp ? [e.room.awayProp] : []].forEach((o, a) => {
      const n = Math.round(o.x), r = Math.round(o.y), l = r * s + n, c = n * 31 + r * 17 + a;
      i.atPoint(o.x, o.y, o.r, l), Ia[o.k]?.(i, c, o.v ?? 0);
    });
  [...t.strange?.props ?? [], ...t.meeting?.props ?? []].forEach((e, o) => {
    const a = Math.round(e.x), n = Math.round(e.y);
    i.atPoint(e.x, e.y, e.r, n * s + a), Ia[e.k]?.(i, a * 31 + n * 17 + o, e.v ?? 0);
  });
}
function ue(i, t) {
  const s = [];
  return i.rows.forEach((e, o) => [...e].forEach((a, n) => a === t && s.push({ x: i.x + n, y: i.y + o }))), s;
}
function Pd(i, t, s, e, o) {
  const a = t.landmark;
  if (!a) return;
  const n = t.width, r = a.x + (a.w - 1) / 2, l = a.y + (a.h - 1) / 2, c = Math.round(l) * n + Math.round(r), d = a.w >= a.h, u = d ? 0 : Math.PI / 2, p = ue(a, "X");
  switch (a.id) {
    case "weeping_culvert": {
      const w = p[0], M = w.y * n + w.x;
      i.atPoint(w.x, w.y, 0, M), i.put("cyl", "stone", st(i.stone, 0.8), [0, 0.12, 0], [0.62, 0.24, 0.62]);
      for (let S = 0; S < 6; S++) i.put("cyl", "glass", U.water, [0, 0.35 + S * 0.22, 0], [0.26 - S * 0.012, 0.24, 0.2 - S * 0.01]);
      i.put("ring", "glass", 15398648, [0, 0.08, 0], [0.46, 0.46, 0.2], [Math.PI / 2, 0, 0]), i.put("ring", "glass", 15398648, [0, 0.05, 0], [0.7, 0.7, 0.14], [Math.PI / 2, 0, 0]), i.put("box", "stone", st(i.stone, 0.7), [0, 1.72, 0], [0.7, 0.26, 0.7]), i.put("ring", "dark", U.char, [0, 1.58, 0], [0.24, 0.24, 0.3], [Math.PI / 2, 0, 0]), i.put("slab", "dark", U.char, [0.42, 0.9, 0], [0.04, 1.3, 0.16]), e.push({ kind: "drip", x: w.x, y: 1.5, z: w.y, idx: M, color: U.water }), e.push({ kind: "drip", x: w.x + 0.12, y: 1.5, z: w.y - 0.08, idx: M, color: U.water }), s.push({ x: w.x, y: 0.4, z: w.y, idx: M, color: 10476774, size: 1.1, flick: 0.15 });
      for (const S of ue(a, "~")) o.push({ x: S.x, z: S.y, idx: S.y * n + S.x, scale: 2.1 });
      break;
    }
    case "sunken_bell": {
      const w = p[0], M = w.y * n + w.x;
      i.atPoint(w.x, w.y, 0.6, M), i.put("cone", "iron", U.bronze, [0, 0.3, 0], [0.9, 0.95, 0.9], [0, 0, 1.25]), i.put("ring", "iron", st(U.bronze, 0.85), [-0.42, 0.12, 0], [0.48, 0.48, 0.5], [0, Math.PI / 2, 0.3]), i.put("ring", "iron", st(U.bronze, 1.15), [0.05, 0.42, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]), i.put("ball", "iron", U.iron, [-0.48, 0.1, 0.12], 0.16);
      for (let S = 0; S < 5; S++) i.put("ring", "iron", U.iron, [-0.4 + S * 0.08, 0.06 + S % 2 * 0.02, 0.18 + S * 0.03], 0.06, [0, S % 2 ? Math.PI / 2 : 0, 0]);
      s.push({ x: w.x, y: 0.2, z: w.y, idx: M, color: 9425092, size: 0.7, flick: 0.05 });
      break;
    }
    case "warden_gate": {
      for (const M of p) {
        const S = M.y * n + M.x;
        i.atPoint(M.x, M.y, u, S), i.put("box", "stone", st(i.stone, 0.9), [0, 0.68, 0], [0.98, 1.36, 0.6]), i.put("slab", "stone", st(i.stone, 0.7), [0, 0.06, 0], [1, 0.12, 0.7]);
      }
      const w = ue(a, "G")[0];
      if (w) {
        const M = w.y * n + w.x;
        i.atPoint(w.x, w.y, u, M), i.put("slab", "stone", st(i.stone, 1.1), [0, 1.46, 0], [(a.w >= a.h, 5), 0.22, 0.72]), i.put("box", "iron", U.iron, [0, 0.62, 0.08], [0.22, 0.26, 0.08]), i.put("ring", "iron", U.iron, [0, 0.8, 0.08], [0.1, 0.1, 0.1]);
        for (const S of [-0.37, 0.37])
          i.put("ring", "iron", U.bronze, [-0.12, 1.46, S], [0.07, 0.07, 0.04]), i.put("slab", "iron", U.bronze, [0.04, 1.46, S], [0.24, 0.035, 0.02]);
      }
      break;
    }
    case "gaol_beacon": {
      const w = p[0], M = w.y * n + w.x;
      i.atPoint(w.x, w.y, 0, M), i.put("cyl", "stone", st(i.stone, 0.75), [0, 0.08, 0], [0.9, 0.16, 0.9]), i.put("cyl", "stone", st(i.stone, 0.95), [0, 0.95, 0], [0.42, 1.6, 0.42]);
      for (const S of [0.4, 1, 1.55]) i.put("ring", "iron", U.iron, [0, S, 0], [0.24, 0.24, 0.2], [Math.PI / 2, 0, 0]);
      i.put("cyl", "iron", U.iron, [0, 1.8, 0], [0.5, 0.06, 0.5]);
      for (let S = 0; S < 6; S++) {
        const P = S / 6 * Math.PI * 2;
        i.put("cyl", "iron", U.iron, [Math.cos(P) * 0.22, 2, Math.sin(P) * 0.22], [0.025, 0.38, 0.025]);
      }
      i.put("cone", "iron", st(U.iron, 0.8), [0, 2.3, 0], [0.56, 0.26, 0.56]), i.put("cyl", "dark", U.char, [0, 1.88, 0], [0.04, 0.08, 0.04]), i.put("cyl", "dark", U.ash, [0, 1.84, 0], [0.3, 0.02, 0.3]);
      break;
    }
    case "broken_span": {
      for (const M of ue(a, "b")) {
        const S = M.y * n + M.x, P = d ? Math.sign(r - M.x) : 0, y = d ? 0 : Math.sign(l - M.y);
        i.atPoint(M.x, M.y, Math.atan2(P, y), S), i.put("slab", "stone", st(i.stone, 0.9), [0, -0.04, 0.55], [0.8, 0.16, 1.1]);
        for (const f of [-0.36, 0.36])
          i.put("slab", "stone", st(i.stone, 0.8), [f, 0.18, 0.4], [0.1, 0.3, 0.8]), i.put("cyl", "stone", st(i.stone, 0.7), [f, 0.2, 0.02], [0.14, 0.4, 0.14]);
        i.put("rock", "stone", st(i.stone, 0.7), [0.2, -0.02, 1.12], 0.2), i.put("rock", "stone", st(i.stone, 0.6), [-0.15, -0.08, 1.15], 0.16), i.put("rock", "stone", st(i.stone, 0.75), [0, -0.3, 1], 0.22);
      }
      const w = ue(a, "b")[0];
      w && (i.atPoint(w.x, w.y, 0, w.y * n + w.x), i.put("ring", "stone", st(i.stone, 1.25), [0, 0.32, 0.03], [0.08, 0.08, 0.03], [Math.PI / 2, 0, 0]));
      break;
    }
    case "glimmer_garden": {
      const w = ue(a, "*");
      for (const M of [...ue(a, '"'), ...ue(a, ",")]) {
        const S = M.y * n + M.x, P = w.reduce((f, v) => Math.hypot(v.x - M.x, v.y - M.y) < Math.hypot(f.x - M.x, f.y - M.y) ? v : f, w[0]), y = Math.atan2(P.x - M.x, P.y - M.y);
        for (let f = 0; f < 3; f++) {
          const v = (gt(S, f) - 0.5) * 0.6, A = (gt(S, f + 7) - 0.5) * 0.6;
          i.atPoint(M.x + v, M.y + A, y, S);
          const W = 0.3 + gt(S, f + 3) * 0.3;
          i.put("cyl", "bone", 12175552, [0, W / 2, 0.04], [0.02, W, 0.02], [0.35, 0, 0]), i.put("ball", "glow", 7327712, [0, W, 0.12], 0.06);
        }
      }
      for (const M of w) s.push({ x: M.x, y: 0.5, z: M.y, idx: M.y * n + M.x, color: U.cyan, size: 1.2, flick: 0.1 });
      e.push({ kind: "magic", x: r, y: 0.2, z: l, idx: c, color: U.cyan });
      break;
    }
    case "sovereign_likeness": {
      const w = p.reduce((f, v) => f + v.x, 0) / p.length, M = p.reduce((f, v) => f + v.y, 0) / p.length, S = Math.round(M) * n + Math.round(w), P = t.rooms[a.roomId], y = P ? Math.atan2(P.x + P.w / 2 - w, P.y + P.h / 2 - M) : 0;
      i.atPoint(w, M, y, S), i.put("box", "stone", st(i.stone, 0.75), [0, 0.22, 0], [1.7, 0.44, 1.7]), i.put("slab", "iron", U.gold, [0, 0.45, 0.86], [1.5, 0.05, 0.03]), i.put("cone", "stone", st(i.stone, 1.05), [0, 1.2, 0], [1, 1.55, 0.9]), i.put("ball", "stone", st(i.stone, 1.05), [0, 1.95, 0], [0.8, 0.35, 0.55]), i.put("ball", "stone", st(i.stone, 1.1), [0, 2.28, 0.02], [0.32, 0.36, 0.32]), i.put("rock", "stone", st(i.stone, 0.85), [0, 2.48, 0], [0.26, 0.1, 0.26]), i.put("cyl", "stone", st(i.stone, 1.05), [0.3, 1.85, 0.4], [0.12, 0.7, 0.12], [1.25, 0, -0.25]), i.put("box", "stone", st(i.stone, 1.1), [0.36, 1.72, 0.76], [0.2, 0.06, 0.24]), s.push({ x: w, y: 0.6, z: M, idx: S, color: 16764794, size: 0.9, flick: 0.5 });
      break;
    }
    case "quiet_library": {
      const w = ue(a, "l")[0];
      if (w) {
        const M = w.y * n + w.x;
        i.atPoint(w.x, w.y, u, M), i.put("cyl", "wood", U.wood, [0, 0.22, 0], [0.08, 0.44, 0.08]), i.put("slab", "wood", U.wood, [0, 0.46, 0], [0.42, 0.04, 0.32], [0.35, 0, 0]), i.put("slab", "cloth", 13221798, [0, 0.49, 0.01], [0.36, 0.01, 0.26], [0.35, 0, 0]), i.put("cyl", "clay", 6969928, [0.2, 0.05, -0.18], [0.1, 0.1, 0.1]), s.push({ x: w.x, y: 0.5, z: w.y, idx: M, color: 15260864, size: 0.5, flick: 0 });
      }
      e.push({ kind: "dust", x: r, y: 1.2, z: l, idx: c, color: 14209216 });
      break;
    }
    case "ember_choir": {
      const w = p.reduce((M, S) => Math.hypot(M.x - r, M.y - l) < Math.hypot(S.x - r, S.y - l) ? M : S, p[0]);
      for (const M of p) {
        const S = M.y * n + M.x;
        if (M === w) {
          i.atPoint(M.x, M.y, 0, S), i.put("cyl", "iron", U.iron, [0, 0.3, 0], [0.12, 0.6, 0.12]), i.put("cyl", "iron", st(U.iron, 0.85), [0, 0.66, 0], [0.62, 0.14, 0.62]), i.put("rock", "dark", U.ash, [0, 0.74, 0], [0.46, 0.08, 0.46]), i.put("rock", "dark", U.char, [0.1, 0.78, 0.05], 0.1);
          continue;
        }
        i.atPoint(M.x, M.y, Math.atan2(w.x - M.x, w.y - M.y), S), i.put("box", "stone", st(i.stone, 0.85), [0, 0.18, -0.05], [0.46, 0.36, 0.5]), i.put("cone", "stone", st(i.stone, 0.95), [0, 0.6, 0], [0.48, 0.62, 0.42]), i.put("ball", "stone", st(i.stone, 1), [0, 0.98, 0.05], 0.24), i.put("ball", "dark", U.char, [0, 0.94, 0.16], [0.07, 0.09, 0.04]), i.put("cyl", "dark", U.ash, [0, 5e-3, 0.25], [0.3, 0.01, 0.2]);
      }
      e.push({ kind: "ember", x: w.x, y: 0.8, z: w.y, idx: w.y * n + w.x, color: 16752736 }), s.push({ x: w.x, y: 0.78, z: w.y, idx: w.y * n + w.x, color: 16747082, size: 0.55, flick: 0.6 });
      break;
    }
    case "heart_gate": {
      const [w, M] = p;
      if (!w || !M) break;
      const S = (w.x + M.x) / 2, P = (w.y + M.y) / 2, y = Math.round(P) * n + Math.round(S), f = Math.hypot(M.x - w.x, M.y - w.y) / 2, v = Math.atan2(M.x - w.x, M.y - w.y) + Math.PI / 2;
      i.atPoint(S, P, v, y), i.put("ring", "iron", U.glassDark, [0, 0, 0], [f * 2, f * 2.3, 1.6]);
      for (const A of [-f, f]) i.put("box", "iron", U.glassDark, [A, 0.3, 0], [0.42, 0.6, 0.42]);
      for (let A = 0; A < 5; A++) {
        const W = 0.25 + A * 0.12;
        i.put("slab", "glow", U.ember, [Math.cos(Math.PI * W) * f * 1.06, Math.sin(Math.PI * W) * f * 1.13, 0.1], [0.06, 0.24, 0.02], [0, 0, Math.PI * W + (A % 2 ? 0.5 : -0.4)]);
      }
      s.push({ x: S, y: f * 1.1, z: P, idx: y, color: U.ember, size: 1.3, flick: 0.35 }), e.push({ kind: "ember", x: S, y: 0.3, z: P, idx: y, color: U.ember });
      break;
    }
  }
}
function kd(i) {
  const t = /* @__PURE__ */ new Set();
  i.strange && t.add(i.strange.y * i.width + i.strange.x), i.meeting && t.add(i.meeting.y * i.width + i.meeting.x);
  const s = i.landmark;
  if (!s) return t;
  for (const e of ue(s, "X")) t.add(e.y * i.width + e.x);
  return t;
}
const Ca = {
  // camp = an expedition that got this far and no further; ritual = a chalk circle someone drew down here
  sewers: { flooded: 4, storage: 3, plain: 2, shrine: 1, guardpost: 1, collapsed: 1, burial: 0.5, camp: 1.2, ritual: 0.3 },
  prison: { cells: 4, guardpost: 3, plain: 2, storage: 1.5, burial: 1, collapsed: 1, flooded: 0.5, camp: 1, ritual: 0.6 },
  caves: { collapsed: 4, plain: 2, flooded: 1.5, burial: 1.5, storage: 1, shrine: 1, camp: 1.5, ritual: 0.8 },
  metropolis: { shrine: 3, burial: 2.5, plain: 2, storage: 1.5, guardpost: 1.5, collapsed: 1, camp: 0.8, ritual: 1.5 },
  halls: { burial: 3, shrine: 3, collapsed: 2.5, plain: 1.5, guardpost: 1, storage: 0.5, camp: 0.6, ritual: 2 }
}, Id = {
  sewers: 10479832,
  prison: 12109055,
  caves: 9433343,
  metropolis: 16767114,
  halls: 16743018
}, Ta = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
];
function xt(i, t, s, e) {
  let o = i * 374761393 + t * 668265263 + s * 2246822519 + e * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function d0(i) {
  const t = i.seed;
  return typeof t == "number" ? t >>> 0 : i.depth * 7919;
}
const Cd = {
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
}, Td = {
  collapsed: "collapsed",
  armory: "guardpost",
  nest: "storage",
  ritual: "ritual",
  sanctuary: "shrine",
  crypt: "burial",
  cells: "cells",
  flooded: "flooded"
}, _d = /* @__PURE__ */ new Set(["standard", "trap", "statue", "timed_arena", "cursed_vault"]);
function zd(i) {
  const t = /* @__PURE__ */ new Map(), s = d0(i), e = i.width;
  for (const o of i.rooms) {
    const a = Cd[o.kind];
    if (a) {
      t.set(o.id, a);
      continue;
    }
    if (o.landmark || o.story) {
      t.set(o.id, "plain");
      continue;
    }
    const n = o.feature ? Td[o.feature] : void 0;
    if (n) {
      t.set(o.id, n);
      continue;
    }
    if (!_d.has(o.kind)) {
      t.set(o.id, "plain");
      continue;
    }
    let r = 0;
    for (let y = o.y; y < o.y + o.h; y++) for (let f = o.x; f < o.x + o.w; f++) i.tiles[y * e + f]?.type === E.Water && r++;
    if (r / (o.w * o.h) >= 0.18 && xt(o.x, o.y, s, 7) < (i.region === "sewers" ? 0.85 : 0.5)) {
      t.set(o.id, "flooded");
      continue;
    }
    const c = Ca[i.region] ?? Ca.sewers, d = ((i.depth - 1) % 5 + 5) % 5 / 4, u = Object.entries(c).map(([y, f]) => [y, y === "collapsed" ? f * (1 + d * 0.7) : y === "plain" ? f * (1 - d * 0.4) : y === "camp" ? f * (1 + d * 0.5) : f]), p = o.w * o.h < 12, w = u.filter(([y]) => !(p && (y === "burial" || y === "shrine" || y === "ritual"))), M = w.reduce((y, [, f]) => y + f, 0);
    let S = xt(o.x * 3 + o.w, o.y * 5 + o.h, s, i.depth) * M, P = "plain";
    for (const [y, f] of w)
      if (S -= f, S <= 0) {
        P = y;
        break;
      }
    t.set(o.id, P);
  }
  return t;
}
const Dd = {
  box: () => new V(1, 1, 1),
  slab: () => new h.BoxGeometry(1, 1, 1),
  cyl: () => new h.CylinderGeometry(0.5, 0.5, 1, 12),
  ball: () => new h.SphereGeometry(0.5, 12, 8),
  rock: () => new h.DodecahedronGeometry(0.5, 0),
  ring: () => new h.TorusGeometry(0.5, 0.12, 6, 14),
  cone: () => new h.ConeGeometry(0.5, 1, 8),
  // whole props baked into one piece, standing on y = 0 (use with 'timber', which reads their painted shades)
  cask: wl,
  crate: yl
}, Gd = {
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
class Ad {
  constructor(t) {
    x(this, "parts", []);
    x(this, "base", new h.Matrix4());
    x(this, "o", new h.Object3D());
    x(this, "idx", 0);
    x(this, "cut");
    this.stoneHex = t;
  }
  /** Anchor on the wall face of tile (x,y) whose wall lies in direction (dx,dy). */
  at(t, s, e, o, a, n) {
    return this.base.makeRotationY(Math.atan2(-e, -o)).setPosition(t + e * 0.5, 0, s + o * 0.5), this.idx = a, this.cut = n, this;
  }
  /** Anchor at a free point (yaw about y). */
  atPoint(t, s, e, o) {
    return this.base.makeRotationY(e).setPosition(t, 0, s), this.idx = o, this.cut = void 0, this;
  }
  put(t, s, e, o, a, n = [0, 0, 0], r = !1) {
    const l = this.o;
    l.position.set(o[0], o[1], o[2]), l.rotation.set(n[0], n[1], n[2]), typeof a == "number" ? l.scale.setScalar(a) : l.scale.set(a[0], a[1], a[2]), l.updateMatrix();
    const c = this.base.clone().multiply(l.matrix);
    this.parts.push({ geo: t, mat: s, m: c, col: new h.Color(e), idx: this.idx, cut: r ? this.cut : void 0 });
  }
  /** World position of a local point (for glows and emitters). */
  world(t) {
    return new h.Vector3(t[0], t[1], t[2]).applyMatrix4(this.base);
  }
  get stone() {
    return this.stoneHex;
  }
}
function ft(i, t, s = 0.2) {
  return new h.Color(i).multiplyScalar(1 - s / 2 + t * s).getHex();
}
function Rd(i, t) {
  const s = 1 + Math.floor(t(1) * 3);
  let e = 0;
  for (let o = 0; o < s; o++) {
    const a = (o === 0 ? 0.38 : 0.3) + t(2 + o) * 0.06, n = (t(5 + o) - 0.5) * 0.3, r = ft(o % 2 ? nt.woodPale : nt.wood, t(9 + o));
    if (i.put("crate", "timber", r, [n, e, 0.06 + a / 2], a, [0, (t(12 + o) - 0.5) * 0.5, 0]), e += a * 1.05, t(20 + o) < 0.35) break;
  }
  t(30) < 0.5 && (i.put("slab", "wood", ft(nt.woodPale, t(31)), [0.35, 0.012, 0.45], [0.4, 0.02, 0.08], [0, t(32) * 3, 0]), i.put("slab", "wood", ft(nt.wood, t(33)), [0.3, 0.012, 0.36], [0.36, 0.02, 0.07], [0, t(34) * 3, 0]));
}
function Fd(i, t) {
  const s = 2 + Math.floor(t(1) * 3);
  for (let e = 0; e < s; e++) {
    const o = (e - (s - 1) / 2) * 0.2 + (t(2 + e) - 0.5) * 0.06, a = 0.2 + t(6 + e) * 0.06, n = ft(nt.cloth, t(9 + e), 0.3);
    i.put("ball", "cloth", n, [o, a * 0.42, 0.14 + t(12 + e) * 0.06], [a, a * 0.85, a * 0.9]), i.put("ball", "cloth", n, [o, a * 0.88, 0.14 + t(12 + e) * 0.06], [a * 0.35, a * 0.3, a * 0.35]);
  }
  t(20) < 0.5 && i.put("ball", "cloth", nt.straw, [0.15, 0.01, 0.38], [0.32, 0.02, 0.2], [0, t(21) * 3, 0]);
}
function Ld(i, t) {
  const s = 1 + Math.floor(t(1) * 2);
  for (let e = 0; e < s; e++) {
    const o = (e - (s - 1) / 2) * 0.36, a = ft(nt.woodDark, t(2 + e));
    if (e === 1 && t(5) < 0.5) {
      i.put("cask", "timber", a, [o, 0.17, 0.1], 1, [Math.PI / 2, 0, t(6) - 0.5]), i.put("slab", "wood", a, [o + 0.2, 0.01, 0.55], [0.06, 0.02, 0.36], [0, t(7) * 3, 0]);
      continue;
    }
    i.put("cask", "timber", a, [o, 0, 0.2], 1, [0, t(8 + e) * 6, 0]);
  }
  t(10) < 0.5 && i.put("ring", "cloth", 9074e3, [0.42, 0.02, 0.42], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function _a(i, t) {
  i.put("cyl", "iron", nt.rust, [(t(1) - 0.5) * 0.4, 0.34, 0.06], [0.16, 0.18, 0.16], [Math.PI / 2, 0, 0], !0), i.put("ring", "iron", 5913130, [(t(1) - 0.5) * 0.4, 0.34, 0.15], [0.18, 0.18, 0.3], [0, 0, 0], !0), i.put("ball", "cloth", 3099186, [(t(1) - 0.5) * 0.4, 8e-3, 0.2], [0.3, 0.015, 0.22]);
}
function za(i, t) {
  for (let s = 0; s < 4; s++)
    i.put("rock", "stone", ft(12104870, t(s)), [(t(4 + s) - 0.5) * 0.7, 0.02 + t(8 + s) * 0.35, 0.025], [0.12, 0.06 + t(12 + s) * 0.1, 0.04], [0, 0, t(16 + s)], !0);
}
function Bd(i, t, s, e, o) {
  const a = i.stone;
  i.put("box", "stone", ft(a, t(1), 0.1), [0, 0.2, 0.22], [0.72, 0.4, 0.34]), i.put("box", "stone", ft(a, t(2), 0.1), [0, 0.43, 0.22], [0.84, 0.06, 0.42]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.462, 0.22], [0.26, 0.012, 0.44]), i.put("slab", "cloth", t(3) < 0.5 ? 5906992 : 2898522, [0, 0.3, 0.442], [0.26, 0.3, 8e-3]), i.put("cyl", "stone", ft(a, t(4), 0.1), [0, 0.6, 0.1], [0.16, 0.26, 0.14]), i.put("ball", "stone", ft(a, t(5), 0.1), [0, 0.78, 0.1], [0.12, 0.13, 0.12]), i.put("cone", "stone", ft(a, t(6), 0.1), [0, 0.84, 0.09], [0.16, 0.12, 0.15]), i.put("cyl", "iron", 6969914, [0, 0.49, 0.3], [0.16, 0.04, 0.16]);
  const n = 3 + Math.floor(t(7) * 3);
  for (let l = 0; l < n; l++) {
    const c = (l / (n - 1) - 0.5) * 0.68 + (t(8 + l) - 0.5) * 0.04, d = 0.05 + t(14 + l) * 0.1, u = 0.16 + l % 2 * 0.14;
    i.put("cyl", "wax", nt.wax, [c, 0.465 + d / 2, u], [0.035, d, 0.035]);
    const p = i.world([c, 0.5 + d, u]);
    s.push({ x: p.x, y: p.y, z: p.z, idx: i.idx, color: 16757594, size: 0.55, flick: 0.9 });
  }
  const r = i.world([0, 0.9, 0.12]);
  e.push({ kind: "magic", x: r.x, y: r.y, z: r.z, idx: i.idx, color: o }), s.push({ x: r.x, y: 0.75, z: r.z, idx: i.idx, color: o, size: 1.1, flick: 0.15 });
  for (const l of [-0.22, 0.22]) i.put("cyl", "stone", ft(a, t(20), 0.15), [l, 0.02, 0.62], [0.2, 0.04, 0.16]);
}
function fs(i, t, s) {
  const e = 2 + Math.floor(t(1) * 4);
  for (let o = 0; o < e; o++) {
    const a = (t(2 + o) - 0.5) * 0.6, n = 0.06 + t(8 + o) * 0.16, r = 0.04 + t(14 + o) * 0.12;
    if (i.put("cyl", "wax", nt.wax, [a, r / 2, n], [0.04, r, 0.04]), i.put("cyl", "wax", nt.wax, [a, 3e-3, n], [0.09, 6e-3, 0.09]), t(20 + o) < 0.7) {
      const l = i.world([a, r + 0.03, n]);
      s.push({ x: l.x, y: l.y, z: l.z, idx: i.idx, color: 16757594, size: 0.5, flick: 1 });
    }
  }
}
function Ed(i, t) {
  const s = (t(1) - 0.5) * 0.3;
  if (i.put("slab", "cloth", ft(6116416, t(2), 0.3), [0, 0.02, 0.3], [0.78, 0.04, 0.34], [0, s, 0]), i.put("cyl", "cloth", ft(7299656, t(3), 0.3), [-0.36, 0.07, 0.3], [0.12, 0.34, 0.12], [Math.PI / 2, s, 0]), i.put("box", "cloth", ft(5916208, t(4), 0.25), [0.42, 0.13, 0.12], [0.24, 0.26, 0.16], [0.12, (t(5) - 0.5) * 0.6, 0.05]), i.put("slab", "cloth", 4141346, [0.42, 0.27, 0.13], [0.24, 0.02, 0.17], [0.3, 0, 0]), t(6) < 0.6)
    for (let e = 0; e < 3; e++) i.put("slab", "wax", ft(13616035, t(7 + e), 0.2), [0.1 + t(10 + e) * 0.4, 6e-3, 0.45 + t(13 + e) * 0.12], [0.1, 4e-3, 0.13], [0, t(16 + e) * 3, 0]);
}
function Od(i, t) {
  i.put("cyl", "dark", 2762018, [0, 6e-3, 0.42], [0.32, 0.012, 0.32]);
  const e = 7;
  for (let o = 0; o < e; o++) {
    const a = o / e * Math.PI * 2 + t(1);
    i.put("rock", "stone", ft(nt.stoneDark, t(2 + o)), [Math.cos(a) * 0.2, 0.035, 0.42 + Math.sin(a) * 0.2], [0.09, 0.07, 0.08], [t(9 + o), t(12 + o) * 3, 0]);
  }
  for (let o = 0; o < 3; o++) i.put("cyl", "dark", 1841174, [(t(20 + o) - 0.5) * 0.12, 0.025, 0.42 + (t(23 + o) - 0.5) * 0.12], [0.028, 0.26, 0.028], [Math.PI / 2, t(26 + o) * 3, 0.2]);
  t(30) < 0.6 && i.put("cyl", "iron", nt.iron, [0.34, 0.07, 0.2], [0.16, 0.14, 0.16], [Math.PI / 2 - 0.2, t(31) * 3, 0]);
}
function Wd(i, t) {
  i.put("box", "iron", nt.iron, [-0.25, 0.09, 0.14], [0.11, 0.16, 0.11]), i.put("cone", "iron", nt.iron, [-0.25, 0.2, 0.14], [0.08, 0.07, 0.08]), i.put("ring", "iron", nt.rust, [-0.25, 0.25, 0.14], [0.05, 0.05, 0.05]), t(1) < 0.55 ? (i.put("slab", "iron", 9080468, [0.18, 0.18, 0.18], [0.05, 0.34, 0.012], [0, 0, (t(2) - 0.5) * 0.25]), i.put("slab", "iron", nt.rust, [0.18, 0.36, 0.18], [0.18, 0.03, 0.03], [0, 0, (t(2) - 0.5) * 0.25]), i.put("cyl", "wood", nt.woodDark, [0.18, 0.43, 0.18], [0.025, 0.12, 0.025])) : i.put("ring", "cloth", 9074e3, [0.2, 0.02, 0.3], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
}
function Vd(i, t, s, e, o) {
  i.put("ring", "bone", o, [0, 6e-3, 0], [s, s, 0.05], [Math.PI / 2, 0, 0]), i.put("ring", "bone", o, [0, 6e-3, 0], [s * 0.72, s * 0.72, 0.035], [Math.PI / 2, 0, 0]);
  const a = 5;
  for (let n = 0; n < a; n++) {
    const r = n / a * Math.PI * 2 + t(1), l = Math.cos(r) * s * 0.5, c = Math.sin(r) * s * 0.5, d = (n + 2) / a * Math.PI * 2 + t(1), u = Math.cos(d) * s * 0.5, p = Math.sin(d) * s * 0.5, w = Math.hypot(u - l, p - c);
    i.put("slab", "bone", o, [(l + u) / 2, 5e-3, (c + p) / 2], [w, 3e-3, 0.025], [0, -Math.atan2(p - c, u - l), 0]);
    const M = 0.03 + t(4 + n) * 0.05;
    if (i.put("cyl", "wax", nt.wax, [l, M / 2, c], [0.035, M, 0.035]), t(10 + n) < 0.35) {
      const S = i.world([l, M + 0.025, c]);
      e.push({ x: S.x, y: S.y, z: S.z, idx: i.idx, color: 16755021, size: 0.42, flick: 1 });
    }
  }
}
function Da(i, t) {
  for (const e of [-0.3, 0.3]) i.put("box", "wood", nt.woodDark, [e, 0.32, 0.1], [0.05, 0.64, 0.05]);
  i.put("box", "wood", nt.woodDark, [0, 0.56, 0.1], [0.66, 0.05, 0.05]), i.put("box", "wood", nt.woodDark, [0, 0.12, 0.1], [0.66, 0.04, 0.05]);
  const s = 1 + Math.floor(t(1) * 3);
  for (let e = 0; e < s; e++) {
    const o = -0.18 + e * 0.18, a = (t(2 + e) - 0.5) * 0.12;
    i.put("cyl", "wood", nt.wood, [o, 0.44, 0.13], [0.024, 0.86, 0.024], [0.08, 0, a]), i.put("cone", "iron", nt.iron, [o - a * 0.45, 0.92, 0.165], [0.045, 0.12, 0.03], [0.08, 0, a]);
  }
  t(9) < 0.6 && i.put("cyl", "wood", nt.wood, [0.05, 0.02, 0.5], [0.024, 0.9, 0.024], [0, t(10) * 0.6 - 0.3, Math.PI / 2]);
}
function Nd(i, t) {
  const s = (t(1) - 0.5) * 0.5;
  i.put("box", "wood", ft(nt.wood, t(2)), [0, 0.26, 0.3], [0.78, 0.5, 0.05], [0, s, 0]);
  for (const e of [-0.3, 0.3])
    for (const o of [0.08, 0.44]) i.put("cyl", "wood", nt.woodDark, [e, o, 0.12], [0.04, 0.34, 0.04], [Math.PI / 2, 0, 0]);
  i.put("cyl", "wood", nt.woodPale, [0.4, 0.1, 0.58], [0.2, 0.04, 0.2], [Math.PI / 2, t(3), 0]), i.put("ball", "iron", nt.iron, [-0.32, 0.05, 0.56], [0.16, 0.13, 0.17], [0.3, t(4) * 3, 0]), i.put("slab", "bone", nt.bone, [-0.05, 0.015, 0.6], 0.03, [0, t(5), 0]), i.put("slab", "bone", nt.bone, [0.02, 0.015, 0.64], 0.03, [0, t(6), 0]), i.put("cyl", "iron", 6971216, [0.15, 0.06, 0.52], [0.07, 0.11, 0.07], [Math.PI / 2, 0, t(7)]);
}
function Ga(i, t, s, e, o) {
  for (let r = 0; r < 3; r++) {
    const l = r / 3 * Math.PI * 2;
    i.put("cyl", "iron", nt.iron, [Math.cos(l) * 0.09, 0.2, 0.3 + Math.sin(l) * 0.09], [0.022, 0.42, 0.022], [Math.sin(l) * 0.25, 0, -Math.cos(l) * 0.25]);
  }
  i.put("cyl", "iron", 3816770, [0, 0.42, 0.3], [0.3, 0.09, 0.3]), i.put("ring", "iron", 3816770, [0, 0.46, 0.3], [0.3, 0.3, 0.25], [Math.PI / 2, 0, 0]);
  for (let r = 0; r < 4; r++) i.put("rock", "dark", o ? 5904904 : 2761760, [(t(1 + r) - 0.5) * 0.14, 0.48, 0.3 + (t(5 + r) - 0.5) * 0.14], 0.07);
  const n = i.world([0, 0.52, 0.3]);
  o ? (s.push({ x: n.x, y: n.y + 0.05, z: n.z, idx: i.idx, color: 16747050, size: 1.4, flick: 1 }), e.push({ kind: "ember", x: n.x, y: n.y, z: n.z, idx: i.idx, color: 16752704 })) : s.push({ x: n.x, y: n.y, z: n.z, idx: i.idx, color: 11024912, size: 0.45, flick: 0.4 });
}
function Aa(i, t, s) {
  const e = i.stone, o = 8 + Math.floor(t(1) * 7);
  for (let n = 0; n < o; n++) {
    const r = t(2 + n) * Math.PI, l = Math.sqrt(t(30 + n)) * 0.5, c = 0.1 + t(60 + n) * 0.2 * (1 - l);
    i.put("rock", "stone", ft(e, t(90 + n), 0.3), [Math.cos(r) * l * 0.9, c * 0.35, 0.05 + Math.sin(r) * l * 0.75], [c, c * 0.7, c * 0.9], [t(120 + n) * 3, t(150 + n) * 6, 0]);
  }
  t(200) < 0.6 ? i.put("cyl", "stone", ft(e, t(201), 0.1), [(t(202) - 0.5) * 0.3, 0.16, 0.48], [0.32, 0.42, 0.32], [Math.PI / 2, 0, t(203) * 3]) : i.put("box", "wood", nt.woodDark, [(t(204) - 0.5) * 0.3, 0.45, 0.32], [0.12, 1, 0.12], [0.62, 0, (t(205) - 0.5) * 0.4]);
  const a = i.world([0, 1.15, 0.3]);
  s.push({ kind: "dust", x: a.x, y: a.y, z: a.z, idx: i.idx, color: 12103064 });
}
function $d(i, t) {
  const s = i.stone;
  i.put("box", "stone", ft(s, t(1), 0.1), [0, 0.18, 0.24], [0.9, 0.36, 0.4]), i.put("box", "stone", ft(s, t(1), 0.1), [0, 0.03, 0.24], [0.96, 0.06, 0.46]);
  const e = t(2) < 0.45;
  i.put("box", "stone", ft(s, t(3), 0.08), [e ? 0.14 : 0, 0.39, e ? 0.3 : 0.24], [0.94, 0.07, 0.46], [0, e ? 0.22 : 0, 0]), i.put("box", "stone", ft(s, t(4), 0.1), [e ? 0.14 : 0, 0.45, e ? 0.3 : 0.24], [0.6, 0.05, 0.16], [0, e ? 0.22 : 0, 0]), i.put("ball", "stone", ft(s, t(5), 0.1), [(e ? 0.14 : 0) - 0.32, 0.47, e ? 0.27 : 0.24], [0.1, 0.06, 0.12]), e && i.put("slab", "dark", nt.niche, [-0.2, 0.425, 0.2], [0.5, 5e-3, 0.26]);
}
function Ud(i, t) {
  for (let s = 0; s < 2; s++)
    for (let e = 0; e < 2; e++) {
      const o = (e - 0.5) * 0.44, a = 0.36 + s * 0.36;
      i.put("slab", "stone", ft(i.stone, t(40 + s * 2 + e), 0.1), [o, a - 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "stone", ft(i.stone, t(44 + s * 2 + e), 0.1), [o, a + 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], !0), i.put("slab", "dark", nt.niche, [o, a, 5e-3], [0.34, 0.19, 0.02], [0, 0, 0], !0), t(s * 2 + e) < 0.6 && (i.put("ball", "bone", nt.bone, [o + (t(5 + e) - 0.5) * 0.1, a - 0.04, 0.04], [0.08, 0.075, 0.09], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + e) - 0.5) * 0.1 - 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0), i.put("slab", "dark", 1709586, [o + (t(5 + e) - 0.5) * 0.1 + 0.018, a - 0.035, 0.082], [0.018, 0.018, 5e-3], [0, 0, 0], !0));
    }
}
function Ns(i, t) {
  const s = 1 + Math.floor(t(1) * 3);
  for (let e = 0; e < s; e++) {
    const o = (t(2 + e) - 0.5) * 0.6, a = 0.1 + t(6 + e) * 0.1;
    t(10 + e) < 0.3 ? (i.put("ball", "clay", ft(nt.clay, t(14 + e)), [o, 0.06, a + 0.1], [0.2, 0.14, 0.17], [0, 0, Math.PI / 2]), i.put("slab", "clay", ft(nt.clay, t(18 + e)), [o + 0.14, 8e-3, a + 0.22], [0.08, 0.012, 0.06], [0, t(22 + e) * 3, 0])) : (i.put("ball", "clay", ft(nt.clay, t(14 + e)), [o, 0.12, a], [0.2, 0.22, 0.2]), i.put("cyl", "clay", ft(nt.clay, t(14 + e)), [o, 0.25, a], [0.1, 0.06, 0.1]));
  }
  i.put("ball", "bone", nt.bone, [0.2, 0.04, 0.42], [0.08, 0.075, 0.09], [0.3, t(30) * 3, 0]);
  for (let e = 0; e < 3; e++) i.put("cyl", "bone", ft(nt.bone, t(31 + e)), [(t(34 + e) - 0.5) * 0.5, 0.012, 0.32 + t(37 + e) * 0.2], [0.022, 0.24, 0.022], [Math.PI / 2, 0, t(40 + e) * 3]);
}
function Hd(i, t) {
  for (let e = 0; e < 5; e++) i.put("ball", "cloth", ft(nt.straw, t(e), 0.3), [(t(5 + e) - 0.5) * 0.6, 0.02, 0.22 + (t(10 + e) - 0.5) * 0.18], [0.3, 0.05, 0.22], [0, t(15 + e) * 3, 0]);
  t(20) < 0.6 && (i.put("cyl", "wood", nt.woodDark, [0.35, 0.09, 0.12], [0.16, 0.18, 0.16]), i.put("ring", "iron", nt.rust, [0.35, 0.17, 0.12], [0.16, 0.16, 0.2], [Math.PI / 2, 0, 0]));
  const s = (t(21) - 0.5) * 0.3;
  i.put("ring", "iron", nt.rust, [s, 0.78, 0.03], [0.1, 0.1, 0.2], [0, 0, 0], !0);
  for (let e = 0; e < 4; e++)
    i.put("ring", "iron", nt.iron, [s, 0.68 - e * 0.075, 0.04], [0.06, 0.09, 0.2], [0, e % 2 ? Math.PI / 2 : 0, 0], !0);
  i.put("ring", "iron", nt.iron, [s + 0.02, 0.36, 0.06], [0.12, 0.12, 0.25], [1.2, 0, 0], !0);
}
function Ra(i, t) {
  const s = i.stone;
  i.put("box", "stone", ft(s, 0.4, 0.1), [0, 0.06, 0.06], [0.36, 0.12, 0.2], [0, 0, 0], !0), i.put("cyl", "stone", ft(s, 0.6, 0.1), [0, t / 2, 0.04], [0.24, t - 0.2, 0.24], [0, 0, 0], !0), i.put("box", "stone", ft(s, 0.5, 0.1), [0, t - 0.08, 0.06], [0.36, 0.1, 0.2], [0, 0, 0], !0);
}
function jd(i, t, s) {
  i.put("cyl", "wood", nt.woodDark, [0, 0.98, 0.04], [0.025, 0.5, 0.025], [0, 0, Math.PI / 2], !0);
  const e = 0.5 + s(1) * 0.2;
  i.put("slab", "cloth", t, [0, 0.98 - e / 2, 0.035], [0.4, e, 0.012], [0.03, 0, 0], !0), i.put("cone", "cloth", t, [-0.1, 0.98 - e - 0.04, 0.035], [0.18, 0.1, 0.012], [Math.PI, 0, 0], !0), i.put("cone", "cloth", t, [0.1, 0.98 - e - 0.02, 0.035], [0.18, 0.06, 0.012], [Math.PI, 0, 0], !0);
}
const Xd = {
  sewers: 3099194,
  prison: 3817295,
  caves: 3820122,
  metropolis: 8018458,
  halls: 5904922
}, Fa = {
  sewers: 8028808,
  prison: 7568004,
  caves: 8287852,
  metropolis: 9077880,
  halls: 6179404
}, Yd = /* @__PURE__ */ new Set([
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
function Kd(i, t, s) {
  const e = i.width, o = i.height, a = d0(i), n = zd(i), r = i.region, l = new Ad(Fa[r] ?? Fa.sewers), c = [], d = [], u = [], p = Id[r] ?? 12109055, w = new Set((i.ambushes ?? []).map((O) => O.roomId)), M = new Map((i.encounters ?? []).map((O) => [O.roomId, O.id])), S = /* @__PURE__ */ new Map();
  t.forEach((O, $) => S.set(O.y * e + O.x, $));
  const P = (O, $) => O < 0 || $ < 0 || O >= e || $ >= o ? null : i.tiles[$ * e + O].type, y = (O, $) => {
    const Y = P(O, $);
    return Y === E.Wall || Y === E.DoorSecret;
  }, f = /* @__PURE__ */ new Set(), v = (O, $) => f.add($ * e + O);
  for (const O of i.chests ?? []) v(O.x, O.y);
  for (const O of i.shrines ?? []) v(O.x, O.y);
  for (const O of i.barrels ?? []) v(O.x, O.y);
  i.questNpc && v(i.questNpc.x, i.questNpc.y);
  for (const O of i.torches ?? []) v(O.x, O.y);
  v(i.entrance.x, i.entrance.y), v(i.exit.x, i.exit.y);
  const A = (O, $) => {
    for (let Y = -1; Y <= 1; Y++) for (let X = -1; X <= 1; X++) if (Yd.has(P(O + X, $ + Y))) return !0;
    return !1;
  }, W = (O) => {
    const $ = [];
    for (let Y = O.y; Y < O.y + O.h; Y++)
      for (let X = O.x; X < O.x + O.w; X++) {
        const z = P(X, Y);
        if (z === null || !$s.has(z)) continue;
        const m = Y * e + X;
        if (!(f.has(m) || A(X, Y)))
          for (const [F, _] of Ta) {
            if (!y(X + F, Y + _)) continue;
            const k = S.get((Y + _) * e + (X + F));
            k !== void 0 && $.push({ x: X, y: Y, dx: F, dy: _, idx: m, wall: k });
          }
      }
    return $;
  };
  for (const O of i.rooms) {
    const $ = n.get(O.id) ?? "plain", Y = W(O), X = (B, T) => (N) => xt(B.x * 13 + B.dx + 7, B.y * 17 + B.dy + 11, a + T, N), z = /* @__PURE__ */ new Set(), m = (B) => z.has(B.idx) ? !1 : (z.add(B.idx), !0), F = (B, T = !0) => l.at(B.x, B.y, B.dx, B.dy, B.idx, T ? [B.wall] : void 0), _ = O.w * O.h;
    if ((O.kind === "boss" || O.kind === "elite_sanctum" || O.kind === "exit" || _ >= 42) && O.kind !== "secret") {
      const B = O.kind === "boss" ? 2 : 3;
      for (const T of Y) {
        if ((T.dx === 0 ? T.x - O.x : T.y - O.y) % B !== 1 || T.dx === 0 && (T.x === O.x || T.x === O.x + O.w - 1) || T.dy === 0 && (T.y === O.y || T.y === O.y + O.h - 1)) continue;
        const K = t[T.wall]?.h ?? 1.1;
        F(T), Ra(l, Math.min(1.12, K)), z.add(T.idx);
      }
      if (O.kind === "boss" || r === "metropolis" || r === "halls")
        for (const T of Y)
          (T.dx === 0 ? T.x - O.x : T.y - O.y) % 3 !== 2 || z.has(T.idx) || xt(T.x, T.y, a, 77) < 0.5 || (F(T), jd(l, Xd[r], X(T, 8)));
    }
    if (O.kind === "entrance") {
      const B = Y.filter((T) => xt(T.x, T.y, a, 31) < 0.35).slice(0, 2);
      for (const T of B)
        m(T) && (F(T, !1), Ga(l, X(T, 3), c, d, !0));
      continue;
    }
    const G = (B, T) => Y.filter((N) => !z.has(N.idx) && xt(N.x * 3 + N.dx, N.y * 3 + N.dy, a, T) < B);
    switch ($) {
      case "storage": {
        for (const B of G(0.42, 101)) {
          if (!m(B)) continue;
          F(B, !1);
          const T = xt(B.x, B.y, a, 102);
          T < 0.4 ? Rd(l, X(B, 1)) : T < 0.7 ? Ld(l, X(B, 2)) : Fd(l, X(B, 3));
        }
        break;
      }
      case "flooded": {
        for (const B of G(0.22, 201))
          m(B) && (F(B), xt(B.x, B.y, a, 202) < 0.45 ? _a(l, X(B, 1)) : za(l, X(B, 2)));
        for (const B of G(0.3, 203)) {
          const T = t[B.wall]?.h ?? 1.1;
          d.push({ kind: "drip", x: B.x + B.dx * 0.38, y: T + 0.05, z: B.y + B.dy * 0.38, idx: B.idx, color: 11061464 });
        }
        for (let B = O.y; B < O.y + O.h; B++)
          for (let T = O.x; T < O.x + O.w; T++) {
            const N = P(T, B);
            N === null || N === E.Wall || N === E.Void || N === E.Chasm || xt(T, B, a, 204) < 0.45 && u.push({ x: T + (xt(T, B, a, 205) - 0.5) * 0.4, z: B + (xt(T, B, a, 206) - 0.5) * 0.4, idx: B * e + T, scale: 1.7 + xt(T, B, a, 207) * 0.9 });
          }
        break;
      }
      case "shrine": {
        const B = Y.filter((T) => !z.has(T.idx)).map((T) => {
          const N = T.dx === 0 ? T.x - (O.x + (O.w - 1) / 2) : T.y - (O.y + (O.h - 1) / 2), K = T.dx === 0 ? O.w : O.h;
          return { s: T, score: Math.abs(N) - K * 0.5 };
        }).sort((T, N) => T.score - N.score);
        if (B.length) {
          const T = B[0].s;
          m(T), F(T, !1), Bd(l, X(T, 1), c, d, p);
        }
        for (const T of G(0.2, 301))
          m(T) && (F(T, !1), fs(l, X(T, 2), c));
        break;
      }
      case "guardpost": {
        let B = 0;
        for (const T of G(0.3, 401)) {
          if (!m(T)) continue;
          F(T, !1);
          const N = B++ % 3;
          N === 0 ? Da(l, X(T, 1)) : N === 1 ? Nd(l, X(T, 2)) : Ga(l, X(T, 3), c, d, xt(T.x, T.y, a, 402) < 0.4);
        }
        break;
      }
      case "collapsed": {
        G(0.24, 501).slice(0, Math.max(1, Math.floor(_ / 14))).forEach((T) => {
          m(T) && (F(T, !1), Aa(l, X(T, 1), d));
        });
        break;
      }
      case "burial": {
        let B = 0;
        for (const T of G(0.36, 601)) {
          if (!m(T)) continue;
          const N = B++ % 3;
          N === 0 ? (F(T, !1), $d(l, X(T, 1))) : N === 1 ? (F(T), Ud(l, X(T, 2)), F(T, !1), Ns(l, X(T, 3))) : (F(T, !1), fs(l, X(T, 4), c));
        }
        break;
      }
      case "cells": {
        for (const B of G(0.26, 701))
          m(B) && (F(B), Hd(l, X(B, 1)));
        break;
      }
      case "camp": {
        G(0.5, 1001).slice(0, 3).forEach((T, N) => {
          m(T) && (F(T, !1), N === 0 ? Ed(l, X(T, 1)) : N === 1 ? Od(l, X(T, 2)) : Wd(l, X(T, 3)));
        });
        break;
      }
      case "ritual": {
        const B = Math.round(O.x + (O.w - 1) / 2), T = Math.round(O.y + (O.h - 1) / 2), N = P(B, T);
        if (N !== null && $s.has(N)) {
          l.atPoint(O.x + (O.w - 1) / 2, O.y + (O.h - 1) / 2, xt(B, T, a, 1101) * Math.PI, T * e + B);
          const J = Math.min(1.25, Math.max(0.7, Math.min(O.w, O.h) * 0.3));
          Vd(l, (pt) => xt(B, T, a + 1102, pt), J, c, r === "halls" ? 10111548 : 14209730), d.push({ kind: "magic", x: B, y: 0.3, z: T, idx: T * e + B, color: p });
        }
        let K = 0;
        for (const J of G(0.22, 1103))
          m(J) && (F(J, !1), K++ % 2 === 0 ? fs(l, X(J, 4), c) : Ns(l, X(J, 5)));
        break;
      }
    }
    if (w.has(O.id)) {
      let B = 0;
      for (const T of G(0.35, 930)) {
        if (B >= 2) break;
        m(T) && (F(T, !1), B % 2 === 0 ? Ns(l, X(T, 91)) : Aa(l, X(T, 92), d), B++);
      }
    }
    const L = M.get(O.id);
    if (L) {
      for (const B of G(0.5, 940))
        if (m(B)) {
          F(B, !1), L === "shield_wall" || L === "war_band" || L === "stone_guard" ? Da(l, X(B, 93)) : L === "crypt_court" || L === "ember_choir" ? fs(l, X(B, 94), c) : Ns(l, X(B, 95));
          break;
        }
    }
    if (O.kind === "puzzle_vault")
      for (const B of i.puzzles ?? []) {
        if (B.roomId !== O.id) continue;
        const T = [
          [B.leverX, B.leverY],
          [B.plateX, B.plateY],
          [B.gateX, B.gateY]
        ];
        for (const [N, K] of T)
          N === void 0 || K === void 0 || N < 0 || K < 0 || N >= e || K >= o || d.push({ kind: "magic", x: N, y: 0.35, z: K, idx: K * e + N, color: p });
      }
  }
  for (let O = 0; O < o; O++)
    for (let $ = 0; $ < e; $++) {
      const Y = O * e + $, X = i.tiles[Y];
      if (!(!X || X.roomId !== -1 || !$s.has(X.type) || f.has(Y) || A($, O)) && !(xt($, O, a, 811) >= 0.08))
        for (const [z, m] of Ta) {
          if (!y($ + z, O + m)) continue;
          const F = S.get((O + m) * e + ($ + z));
          if (F === void 0) continue;
          const _ = (G) => xt($ * 13 + z + 7, O * 17 + m + 11, a + 813, G), k = xt($, O, a, 812);
          if (l.at($, O, z, m, Y, [F]), (r === "sewers" || r === "prison") && k < 0.5)
            _a(l, _);
          else if (r === "caves" && k < 0.5)
            za(l, _);
          else if ((r === "metropolis" || r === "halls") && k < 0.35)
            fs(l, _, c);
          else {
            const G = t[F]?.h ?? 1.1;
            Ra(l, Math.min(1.08, G));
          }
          break;
        }
    }
  const g = (O) => {
    const $ = i.tiles[O]?.roomId;
    return $ === void 0 || $ < 0 ? "plain" : n.get($) ?? "plain";
  }, I = [], C = new h.Object3D();
  for (let O = 0; O < o; O++)
    for (let $ = 0; $ < e; $++) {
      const Y = P($, O);
      if (Y === null || !$s.has(Y)) continue;
      const X = O * e + $, z = g(X), m = z === "collapsed" ? 0.5 : z === "shrine" ? 0.04 : 0.13;
      if (xt($, O, a, 901) < m) {
        C.position.set($ + (xt($, O, a, 902) - 0.5) * 0.3, 3e-3, O + (xt($, O, a, 903) - 0.5) * 0.3), C.rotation.set(-Math.PI / 2, 0, xt($, O, a, 904) * 6.28);
        const F = 0.55 + xt($, O, a, 905) * 0.5;
        C.scale.set(F, F, 1), C.updateMatrix(), I.push({ idx: X, m: C.matrix.clone() });
      }
      if (xt($, O, a, 910) < (z === "collapsed" ? 0.25 : 0.05) && !A($, O) && !f.has(X)) {
        const F = (xt($, O, a, 911) - 0.5) * 0.6, _ = (xt($, O, a, 912) - 0.5) * 0.6;
        l.atPoint($ + F, O + _, xt($, O, a, 913) * 6.28, X), l.put("slab", "stone", ft(new h.Color(l.stone).multiplyScalar(0.62).getHex(), xt($, O, a, 914), 0.25), [0, 6e-3, 0], [0.26, 0.03, 0.2], [0.07, 0, 0.04]), z === "collapsed" && l.put("rock", "stone", ft(l.stone, xt($, O, a, 915), 0.25), [0.16, 0.03, 0.05], 0.08);
      }
    }
  vd(l, i), Pd(l, i, c, d, u);
  const D = /* @__PURE__ */ new Map();
  for (const O of l.parts) {
    const $ = `${O.geo}|${O.mat}`;
    let Y = D.get($);
    Y || D.set($, Y = []), Y.push(O);
  }
  const R = [], H = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0);
  for (const [O, $] of D) {
    const [Y, X] = O.split("|"), z = new Ft(Dd[Y](), Gd[X](), $.length);
    z.castShadow = (Y === "box" || Y === "crate" || Y === "cask") && X !== "wax" && X !== "glass" && X !== "glow", z.receiveShadow = !0, z.instanceMatrix.setUsage(h.DynamicDrawUsage), z.name = `theme:${O}`;
    const m = $.map((F, _) => (z.setMatrixAt(_, H), z.setColorAt(_, F.col), { idx: F.idx, m: F.m, cut: F.cut, col: F.col }));
    R.push({ inst: z, items: m });
  }
  if (I.length) {
    const O = new h.PlaneGeometry(1, 1), $ = qd(), Y = new h.MeshStandardMaterial({
      color: 789774,
      ...$ ? { alphaMap: $ } : {},
      transparent: !0,
      opacity: $ ? 0.7 : 0,
      roughness: 1,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2
    }), X = new Ft(O, Y, I.length);
    X.name = "theme:cracks", X.receiveShadow = !0, X.renderOrder = 1, X.instanceMatrix.setUsage(h.DynamicDrawUsage), I.forEach((z, m) => X.setMatrixAt(m, H)), R.push({ inst: X, items: I });
  }
  return { themes: n, insts: R, emitters: d, glows: c, mist: u };
}
let $e;
function qd() {
  if ($e !== void 0) return $e;
  if ($e = null, typeof document > "u") return null;
  try {
    const i = document.createElement("canvas");
    i.width = i.height = 128;
    const t = i.getContext("2d");
    if (!t || typeof t.fillRect != "function") return null;
    t.fillStyle = "#000", t.fillRect(0, 0, 128, 128), t.strokeStyle = "#fff", t.lineCap = "round";
    let s = 12345;
    const e = () => (s = s * 16807 % 2147483647) / 2147483647, o = (a, n, r, l, c, d) => {
      t.lineWidth = c, t.beginPath(), t.moveTo(a, n);
      for (let u = 0; u < l; u++)
        r += (e() - 0.5) * 0.9, a += Math.cos(r) * 4, n += Math.sin(r) * 4, t.lineTo(a, n), d < 2 && e() < 0.08 && (t.stroke(), o(a, n, r + (e() < 0.5 ? 0.9 : -0.9), l * 0.4, c * 0.6, d + 1), t.lineWidth = c, t.beginPath(), t.moveTo(a, n));
      t.stroke();
    };
    o(20, 64, -0.1, 24, 2.2, 0), o(64, 30, 1.6, 14, 1.6, 1), $e = new h.CanvasTexture(i);
  } catch {
    $e = null;
  }
  return $e;
}
function Qd(i) {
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
function Zd(i, t, s, e, o) {
  const a = t > 0 ? Math.min(1, Math.max(0, i) / t) : 0, n = s === "smash" ? 1.35 : s === "jab2" || s === "bite" ? 0.8 : 1, r = e === "stone" || e === "metal" ? 0.5 : e === "bone" ? 0.8 : 1;
  return Math.min(0.25, (0.07 + a * 0.16) * n * r * (o ? 1.3 : 1));
}
const _i = { drink: 0.6, read: 0.65, eat: 0.55, pour: 0.5, open: 0.45, unlock: 0.45, help: 0.8, give: 0.5, land: 0.32 }, Ce = (i) => i * i * (3 - 2 * i), ms = (i, t, s) => i < t ? Ce(i / t) : i > 1 - s ? Ce((1 - i) / s) : 1;
function Jd(i, t) {
  const s = Math.max(0, Math.min(1, t)), e = ms(s, 0.28, 0.24), o = [0.2, 0.42, 0.12], a = (r, l, c) => [o[0] + (r - o[0]) * e, o[1] + (l - o[1]) * e, o[2] + (c - o[2]) * e], n = { tilt: 0, roll: 0, open: 0, bend: 0, sink: 0 };
  switch (i) {
    case "drink":
      return { ...n, hand: a(0.05, 0.74, 0.19), tilt: -1.9 * ms(s, 0.45, 0.25), bend: -0.12 * e };
    case "eat": {
      const r = s > 0.28 && s < 0.76 ? Math.abs(Math.sin((s - 0.28) / 0.48 * Math.PI * 2)) : 0;
      return { ...n, hand: a(0.03, 0.69 + r * 0.03, 0.2 - r * 0.04), bend: 0.05 * e + r * 0.05 };
    }
    case "read":
      return { ...n, hand: a(0, 0.55 + 0.1 * Ce(s), 0.27), tilt: -0.7, open: e, bend: 0.07 * e };
    case "pour":
      return { ...n, hand: a(-0.08, 0.72, 0.24), tilt: 2.1 * ms(s, 0.4, 0.25), bend: 0.04 * e };
    case "open":
      return { ...n, hand: a(0.12, 0.3 + 0.38 * Ce(Math.max(0, (s - 0.35) / 0.65)), 0.38), bend: 0.32 * ms(s, 0.25, 0.5), sink: 0.06 * e };
    case "unlock":
      return { ...n, hand: a(0.07, 0.5, 0.3 + 0.12 * ms(s, 0.3, 0.25)), roll: 1.57 * Ce(Math.max(0, Math.min(1, (s - 0.35) / 0.3))), bend: 0.12 * e };
    case "help":
      return { ...n, hand: a(0.1, 0.24, 0.42), bend: 0.36 * e, sink: 0.24 * e };
    case "give":
      return { ...n, hand: a(0.06, 0.52, 0.5), bend: 0.12 * e };
    case "land":
      return { ...n, hand: o, bend: 0.16 * (1 - Ce(s)), sink: 0.17 * (1 - Ce(s)) };
  }
}
function tu(i, t, s, e) {
  const o = Math.hypot(s, e), a = Math.hypot(i, t);
  return o > 0.2 && o < 2.6 && a > 0 && (i * s + t * e) / (o * a) < -0.6;
}
function eu(i, t = 0.55) {
  return Ce(Math.max(0, Math.min(1, i / t)));
}
const Fe = (i, t, s = 0.6, e = 0) => ut(`gesture_${i}`, () => new h.MeshStandardMaterial({ color: t, roughness: s, metalness: e })), La = /* @__PURE__ */ new Map();
function se(i, t) {
  let s = La.get(i);
  return s || (s = t(), s.userData.shared = !0, La.set(i, s)), s;
}
function su(i, t) {
  const s = new h.Group();
  if (s.name = `gesture:${i}`, i === "drink" || i === "pour") {
    const e = new h.Color(t ?? "#c0563b").getHex();
    s.add(b(se("flask", () => new q(0.06, 10, 8)), Fe(`flask_${e.toString(16)}`, e, 0.25), [0, 0, 0])), s.add(b(se("neck", () => new Z(0.018, 0.022, 0.07, 8)), Fe("glass", 14214374, 0.2), [0, 0.075, 0]));
  } else if (i === "eat") {
    const e = new h.Color(t ?? "#b98a4a").getHex();
    s.add(b(se("bite", () => new V(0.11, 0.05, 0.08)), Fe(`food_${e.toString(16)}`, e, 0.9), [0, 0, 0]));
  } else if (i === "read") {
    const e = b(se("sheet", () => new h.BoxGeometry(0.3, 0.2, 6e-3)), Fe("paper", 14865840, 0.95), [0, 0, 0]);
    e.name = "sheet", s.add(e);
    for (const o of [-1, 1]) {
      const a = b(se("roll", () => new Z(0.02, 0.02, 0.24, 8)), Fe("rod", 7030054, 0.7), [0, 0, 0]);
      a.name = o < 0 ? "rollL" : "rollR", s.add(a);
    }
  } else if (i === "unlock") {
    const e = Fe("key", 10133672, 0.4, 0.7);
    s.add(b(se("shaft", () => new Z(0.011, 0.011, 0.15, 8)), e, [0, 0, 0.05], [Math.PI / 2, 0, 0])), s.add(b(se("bow", () => new dt(0.032, 0.01, 6, 12)), e, [0, 0, -0.05])), s.add(b(se("bit", () => new V(0.035, 0.012, 0.02)), e, [0.022, 0, 0.11]));
  } else if (i === "give")
    s.add(b(se("parcel", () => new V(0.13, 0.1, 0.1)), Fe("parcel", 9071171, 0.9), [0, 0, 0]));
  else return null;
  return s;
}
function iu(i, t) {
  i.position.set(t.hand[0], t.hand[1], t.hand[2]), i.rotation.set(t.tilt, 0, t.roll);
  const s = i.getObjectByName("sheet");
  s && (s.scale.x = Math.max(0.08, t.open), i.getObjectByName("rollL")?.position.setX(-0.15 * t.open - 0.012), i.getObjectByName("rollR")?.position.setX(0.15 * t.open + 0.012));
}
function ou(i, t) {
  const s = new h.Group(), e = ut(`ward_wall_${i}`, () => new h.MeshBasicMaterial({ color: 11006928, transparent: !0, opacity: 0.08 + i * 0.022, side: h.DoubleSide, depthWrite: !1 })), o = ut("ward_line", () => new h.MeshBasicMaterial({ color: 13761253, transparent: !0, opacity: 0.8 }));
  for (const [a, n] of t) {
    const r = [0, a ? Math.PI / 2 : 0, 0];
    s.add(b(se("wardWall", () => new h.PlaneGeometry(1, 0.8)), e, [a * 0.5, 0.4, n * 0.5], r));
    for (const l of [0.025, 0.8]) s.add(b(se("wardLine", () => new h.BoxGeometry(1.02, 0.022, 0.022)), o, [a * 0.5, l, n * 0.5], r));
  }
  return s;
}
function au(i, t, s) {
  const e = (o, a) => {
    let n = 0;
    for (let r = -1; r <= 1; r++) for (let l = -1; l <= 1; l++) (l || r) && i(o + l, a + r) && n++;
    return n >= 5;
  };
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([o, a]) => !i(t + o, s + a) && !e(t + o, s + a));
}
const u0 = /* @__PURE__ */ new Set([E.Floor, E.Embers, E.Grass, E.TrapHidden, E.TrapRevealed, E.TrapTriggered, E.PressurePlate]), Ba = {
  caves: { type: E.Crystal, hex: 8369919, radius: 3.2, strength: 1.4 },
  sewers: { type: E.Water, hex: 6277560, radius: 1.8, strength: 0.45 }
};
function Zt(i, t, s, e) {
  let o = i * 374761393 + t * 668265263 + s * 2246822519 + e * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function Ea(i, t, s = 4) {
  const { width: e, height: o, tiles: a } = i, n = new Uint8Array(e * o).fill(255);
  let r = [];
  for (let l = 0; l < a.length; l++) t(a[l].type) && (n[l] = 0, r.push(l));
  for (let l = 1; l <= s && r.length; l++) {
    const c = [];
    for (const d of r) {
      const u = d % e, p = d / e | 0;
      for (let w = -1; w <= 1; w++) for (let M = -1; M <= 1; M++) {
        const S = u + M, P = p + w;
        if (S < 0 || P < 0 || S >= e || P >= o) continue;
        const y = P * e + S;
        n[y] !== 255 || !u0.has(a[y].type) || (n[y] = l, c.push(y));
      }
    }
    r = c;
  }
  return n;
}
const nu = {
  sewers: { rate: [0.4, 0.18, 0.08], featureRate: 0.4, feature: E.Water, wall: [3, 5, 1.5, 0], open: [3, 0, 4, 1.2], near: [5, 3, 1, 0], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.35, 0.4], [0, 0], [0, 0], [0, 0]] },
  prison: { rate: [0.4, 0.17, 0.08], wall: [5, 3, 1, 1.2], open: [1, 3, 4, 2.5], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0, 0], [0, 0], [0, 0], [0, 0]] },
  caves: { rate: [0.4, 0.18, 0.09], featureRate: 0.55, feature: E.Crystal, wall: [4, 1, 3, 2], open: [1.5, 1.5, 3, 4], near: [6, 4, 0.5, 0.5], round: /* @__PURE__ */ new Set([1, 3]), glow: [[0.8, 0.45], [0.45, 0.35], [0, 0], [0, 0]] },
  metropolis: { rate: [0.32, 0.16, 0.1], wall: [0, 3, 3, 4], open: [1.6, 3, 3, 2], round: /* @__PURE__ */ new Set([0, 3]), glow: [[0.3, 0.3], [0.18, 0.2], [0, 0], [0, 0]] }
};
function ru(i, t) {
  const s = i.reduce((o, a) => o + a, 0);
  let e = 0;
  for (let o = 0; o < i.length; o++)
    if (e += i[o] / s, t < e) return o;
  return i.length - 1;
}
function lu(i, t) {
  const s = nu[i.region];
  if (!s) return [];
  const { width: e, height: o, tiles: a } = i, n = (p) => p === E.Wall, r = Ea(i, n, 3), l = s.feature !== void 0 ? Ea(i, (p) => p === s.feature, 2) : null, c = /* @__PURE__ */ new Set();
  for (const p of i.rooms) c.add((p.y + (p.h >> 1)) * e + p.x + (p.w >> 1));
  const d = [], u = /* @__PURE__ */ new Set();
  for (let p = 0; p < o; p++) for (let w = 0; w < e; w++) {
    const M = p * e + w;
    if (!u0.has(a[M].type)) continue;
    const S = r[M], P = l ? l[M] : 255, y = P <= 2, f = i.region === "metropolis" && c.has(M) && Zt(w, p, t, 11) < 0.7;
    let v = S <= 1 ? s.rate[0] : S === 2 ? s.rate[1] : s.rate[2];
    if (y && s.featureRate && (v = Math.max(v, s.featureRate * (P <= 1 ? 1 : 0.6))), !f && Zt(w, p, t, 1) >= v || !f && (u.has(M - 1) || u.has(M - e) || u.has(M - e - 1) || u.has(M - e + 1))) continue;
    u.add(M);
    const A = y && s.near ? s.near : S <= 1 ? s.wall : s.open, W = f ? 0 : ru(A, Zt(w, p, t, 9));
    let g = 0, I = 0;
    const C = y ? (z) => z === s.feature : n;
    for (let z = -2; z <= 2; z++) for (let m = -2; m <= 2; m++) {
      const F = w + m, _ = p + z;
      if (!m && !z || F < 0 || _ < 0 || F >= e || _ >= o || !C(a[_ * e + F].type)) continue;
      const k = 1 / (m * m + z * z);
      g -= m * k, I -= z * k;
    }
    const D = s.round.has(W), R = !D && (g || I), H = R ? Math.atan2(I, g) + (Zt(w, p, t, 2) - 0.5) * 0.7 : Zt(w, p, t, 3) * Math.PI * 2, O = R && (S <= 1 || y) ? 0.32 : 0, $ = 0.7 + Zt(w, p, t, 6) * 0.4, [Y, X] = s.glow[W];
    d.push({
      idx: M,
      x: w - Math.cos(H) * O + (Zt(w, p, t, 4) - 0.5) * (D ? 0.35 : 0.2),
      z: p - Math.sin(H) * O + (Zt(w, p, t, 5) - 0.5) * (D ? 0.35 : 0.2),
      angle: H,
      len: f ? 1.35 : D ? $ : $ + 0.25,
      width: f ? 1.35 : D ? $ * (0.85 + Zt(w, p, t, 7) * 0.3) : 0.45 + Zt(w, p, t, 7) * 0.3,
      heat: Y > 0 ? Y + Zt(w, p, t, 8) * X * (y ? 1.3 : 1) : 0,
      variant: W
    });
  }
  return d;
}
function hu(i) {
  let t = i;
  return () => (t = t * 16807 % 2147483647) / 2147483647;
}
function gs(i, t, s, e, o, a, n, r = 0.26) {
  const l = [], c = (d, u, p, w, M, S) => {
    const P = p;
    let y = 0;
    for (let f = 0; f < w; f++) {
      y = y * 0.72 + (i() - 0.5) * 0.42, p = P + (p - P + y) * 0.9;
      const v = (3 + i() * 2.5) * (t / 128), A = d + Math.cos(p) * v, W = u + Math.sin(p) * v;
      if (A < 3 || W < 3 || A > t - 3 || W > t - 3) break;
      const g = 1 - f / w;
      if (l.push({ x0: d, y0: u, x1: A, y1: W, w: M * (0.15 + 0.85 * g * g) * (0.75 + i() * 0.5) }), d = A, u = W, S < 2 && i() < (S ? 0.12 : r)) {
        const I = i() < 0.5 ? -1 : 1;
        c(d, u, p + I * (0.6 + i() * 0.6), Math.floor((w - f) * (0.35 + i() * 0.3)), M * 0.5, S + 1);
      }
    }
  };
  return c(s, e, o, a, n, 0), l;
}
function Ot(i, t, s, e, o, a = 0) {
  i.strokeStyle = s, i.lineCap = "round", i.lineJoin = "round";
  for (const n of t)
    n.w < a || (i.lineWidth = Math.max(0.6, n.w * e + o), i.beginPath(), i.moveTo(n.x0, n.y0), i.lineTo(n.x1, n.y1), i.stroke());
}
function Se(i, t, s, e, o, a, n = 9, r = 4) {
  i.save(), i.filter = `blur(${r}px)`, i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const c = t() * Math.PI * 2, d = t() * o * 0.55;
    i.beginPath(), i.ellipse(s + Math.cos(c) * d, e + Math.sin(c) * d, o * (0.3 + t() * 0.35), o * (0.22 + t() * 0.3), t() * Math.PI, 0, Math.PI * 2), i.fill();
  }
  i.restore();
}
function ws(i, t, s, e, o, a, n, r) {
  i.fillStyle = a;
  for (let l = 0; l < n; l++) {
    const c = t() * Math.PI * 2, d = Math.sqrt(t()) * o;
    i.beginPath(), i.arc(s + Math.cos(c) * d, e + Math.sin(c) * d, r * (0.4 + t() * 0.8), 0, Math.PI * 2), i.fill();
  }
}
function cu(i, t, s, e, o) {
  const a = s / 2;
  i.save(), i.filter = "blur(3px)", i.fillStyle = e, i.beginPath(), i.moveTo(4, a - s * 0.22);
  const n = s * (0.78 + t() * 0.16);
  i.bezierCurveTo(s * 0.35, a - s * 0.24, n * 0.8, a - s * (0.08 + t() * 0.08), n, a + (t() - 0.5) * s * 0.1), i.bezierCurveTo(n * 0.8, a + s * (0.08 + t() * 0.08), s * 0.35, a + s * 0.26, 4, a + s * 0.22), i.closePath(), i.fill();
  for (let r = 0; r < 4; r++) {
    const l = a + (t() - 0.5) * s * 0.3;
    i.beginPath(), i.ellipse(s * (0.5 + t() * 0.3), l, s * (0.12 + t() * 0.1), s * 0.03, (t() - 0.5) * 0.4, 0, Math.PI * 2), i.fill();
  }
  i.restore(), i.save(), i.strokeStyle = o, i.lineWidth = s / 90, i.filter = "blur(0.6px)", i.beginPath(), i.moveTo(6, a - s * 0.2), i.bezierCurveTo(s * 0.38, a - s * 0.23, n * 0.78, a - s * 0.1, n - 4, a), i.bezierCurveTo(n * 0.78, a + s * 0.1, s * 0.38, a + s * 0.24, 6, a + s * 0.2), i.stroke(), i.restore();
}
const du = {
  sewers: [
    // 0 algae: green-black slime, a few bioluminescent flecks
    (i, t, s, e) => {
      Se(i, s, e / 2, e / 2, e * 0.4, "rgba(26,48,30,0.42)", 10, e / 32), Se(i, s, e / 2, e / 2, e * 0.22, "rgba(38,70,40,0.5)", 7, e / 40), ws(i, s, e / 2, e / 2, e * 0.36, "rgba(70,104,60,0.55)", 26, e / 70), t.save(), t.filter = `blur(${e / 100}px)`, ws(t, s, e / 2, e / 2, e * 0.3, "rgb(60,200,170)", 9, e / 80), t.restore();
    },
    // 1 seep: a wet dark run out from the wall foot with a pale mineral rim
    (i, t, s, e) => cu(i, s, e, "rgba(14,22,26,0.42)", "rgba(196,206,196,0.22)"),
    // 2 mossy crack
    (i, t, s, e) => {
      const o = gs(s, e, 6, e / 2 + (s() - 0.5) * e * 0.15, (s() - 0.5) * 0.3, 30, e / 22);
      i.save(), i.filter = `blur(${e / 50}px)`, Ot(i, o, "rgba(40,74,40,0.5)", 2.2, 3), i.restore(), Ot(i, o, "rgba(10,12,10,0.9)", 0.9, 0.8);
    },
    // 3 drain grate: a round iron grille with a rust halo
    (i, t, s, e) => {
      const o = e / 2, a = e * 0.26;
      Se(i, s, o, o, e * 0.4, "rgba(70,40,20,0.28)", 8, e / 28), i.fillStyle = "rgba(8,9,10,0.95)", i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.fill(), i.strokeStyle = "rgba(58,56,54,1)", i.lineWidth = e / 26, i.beginPath(), i.arc(o, o, a, 0, Math.PI * 2), i.stroke(), i.lineWidth = e / 42;
      for (let n = -2; n <= 2; n++) {
        const r = n * a / 2.6, l = Math.sqrt(Math.max(0, a * a - r * r));
        i.beginPath(), i.moveTo(o + r, o - l), i.lineTo(o + r, o + l), i.stroke();
      }
      i.strokeStyle = "rgba(120,70,36,0.5)", i.lineWidth = e / 90, i.beginPath(), i.arc(o, o, a + e / 40, 0.3, 2.2), i.stroke();
    }
  ],
  prison: [
    // 0 rust bloom with drips
    (i, t, s, e) => {
      Se(i, s, e / 2, e / 2, e * 0.38, "rgba(96,46,18,0.36)", 10, e / 30), Se(i, s, e / 2, e / 2, e * 0.18, "rgba(120,58,22,0.45)", 6, e / 46), ws(i, s, e / 2, e / 2, e * 0.42, "rgba(110,52,20,0.5)", 18, e / 80);
    },
    // 1 chain scrapes: parallel gouges with a bright worn edge
    (i, t, s, e) => {
      const o = 3 + Math.floor(s() * 3), a = (s() - 0.5) * e * 0.2;
      for (let n = 0; n < o; n++) {
        const r = e * 0.36 + n * e * 0.28 / o + (s() - 0.5) * 4, l = 6 + s() * e * 0.15, c = e * (0.7 + s() * 0.25);
        i.strokeStyle = "rgba(12,12,14,0.75)", i.lineWidth = e / 70, i.beginPath(), i.moveTo(l, r), i.quadraticCurveTo((l + c) / 2, r + a, c, r + a * 0.3), i.stroke(), i.strokeStyle = "rgba(200,196,186,0.32)", i.lineWidth = e / 160, i.beginPath(), i.moveTo(l, r + e / 90), i.quadraticCurveTo((l + c) / 2, r + a + e / 90, c, r + a * 0.3 + e / 90), i.stroke();
      }
    },
    // 2 impact crack: a star of cracks from a chipped point
    (i, t, s, e) => {
      const o = e / 2;
      i.fillStyle = "rgba(14,14,16,0.6)", i.beginPath(), i.arc(o, o, e / 30, 0, Math.PI * 2), i.fill();
      for (let a = 0; a < 5; a++) {
        const n = a / 5 * Math.PI * 2 + s() * 0.6, r = gs(s, e, o, o, n, 12 + Math.floor(s() * 10), e / 40, 0.15);
        Ot(i, r, "rgba(10,10,12,0.9)", 0.9, 0.6);
      }
    },
    // 3 old stain: a dark splash with droplets
    (i, t, s, e) => {
      Se(i, s, e / 2, e / 2, e * 0.3, "rgba(38,20,15,0.42)", 9, e / 36), ws(i, s, e / 2, e / 2, e * 0.45, "rgba(38,20,15,0.5)", 14, e / 60);
    }
  ],
  caves: [
    // 0 crystal vein: a branching crack whose core glows blue-violet
    (i, t, s, e) => {
      const o = gs(s, e, 5, e / 2 + (s() - 0.5) * e * 0.15, (s() - 0.5) * 0.3, 34, e / 19);
      i.save(), i.filter = `blur(${e / 64}px)`, Ot(i, o, "rgba(30,36,60,0.3)", 1.6, 3), i.restore(), Ot(i, o, "rgba(14,16,26,0.95)", 1.1, 1), Ot(i, o, "rgba(90,120,190,1)", 0.45, 0, e / 64), t.save(), t.filter = `blur(${e / 85}px)`, Ot(t, o, "rgb(60,90,200)", 0.7, 0, e / 64), t.restore(), Ot(t, o, "rgb(140,200,255)", 0.25, 0, e / 40), Ot(t, o, "rgb(220,240,255)", 0.08, 0, e / 22);
    },
    // 1 shard glints: little angular crystal flakes catching the light
    (i, t, s, e) => {
      Se(i, s, e / 2, e / 2, e * 0.3, "rgba(24,26,36,0.12)", 7, e / 30);
      for (let o = 0; o < 9; o++) {
        const a = s() * Math.PI * 2, n = Math.sqrt(s()) * e * 0.3, r = e / 2 + Math.cos(a) * n, l = e / 2 + Math.sin(a) * n, c = e * (0.025 + s() * 0.045), d = s() * Math.PI, u = [0, 1, 2, 3].map((p) => [r + Math.cos(d + p * 1.57 + s() * 0.4) * c * (p % 2 ? 0.45 : 1), l + Math.sin(d + p * 1.57 + s() * 0.4) * c * (p % 2 ? 0.45 : 1)]);
        for (const [p, w] of [[i, "rgba(150,180,230,0.85)"], [t, "rgb(90,150,240)"]]) {
          p.fillStyle = w, p.beginPath(), p.moveTo(u[0][0], u[0][1]);
          for (const M of u.slice(1)) p.lineTo(M[0], M[1]);
          p.closePath(), p.fill();
        }
        i.strokeStyle = "rgba(20,24,40,0.8)", i.lineWidth = e / 200, i.stroke();
      }
    },
    // 2 mineral crack: ochre seepage along a fracture
    (i, t, s, e) => {
      const o = gs(s, e, 6, e / 2 + (s() - 0.5) * e * 0.15, (s() - 0.5) * 0.3, 30, e / 24);
      i.save(), i.filter = `blur(${e / 40}px)`, Ot(i, o, "rgba(120,84,40,0.4)", 2.6, 4), i.restore(), Ot(i, o, "rgba(14,12,10,0.92)", 0.9, 0.8);
    },
    // 3 gravel: pebbles with a little shadow each
    (i, t, s, e) => {
      for (let o = 0; o < 26; o++) {
        const a = s() * Math.PI * 2, n = Math.sqrt(s()) * e * 0.36, r = e / 2 + Math.cos(a) * n, l = e / 2 + Math.sin(a) * n, c = e * (0.012 + s() * 0.03), d = s() * Math.PI;
        i.fillStyle = "rgba(8,8,10,0.55)", i.beginPath(), i.ellipse(r + c * 0.3, l + c * 0.35, c, c * 0.7, d, 0, Math.PI * 2), i.fill();
        const u = 70 + Math.floor(s() * 50);
        i.fillStyle = `rgba(${u},${u - 6},${u - 12},0.95)`, i.beginPath(), i.ellipse(r, l, c, c * 0.7, d, 0, Math.PI * 2), i.fill();
      }
    }
  ],
  metropolis: [
    // 0 worn rune circle: engraved rings and glyph ticks, gold in the grooves
    (i, t, s, e) => {
      const o = e / 2, a = e * 0.42;
      for (const [n, r, l] of [[i, "rgba(22,16,8,0.7)", e / 70], [i, "rgba(170,128,48,0.75)", e / 160], [t, "rgb(190,140,50)", e / 120]]) {
        n.strokeStyle = r, n.lineWidth = l;
        for (const c of [a, a * 0.82, a * 0.34]) {
          let d = s() * Math.PI * 2;
          const u = d + Math.PI * 2;
          for (; d < u; ) {
            const p = 0.5 + s() * 1.4;
            n.beginPath(), n.arc(o, o, c, d, Math.min(u, d + p)), n.stroke(), d += p + 0.08 + s() * 0.25;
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
    (i, t, s, e) => {
      const o = gs(s, e, 6, e / 2 + (s() - 0.5) * e * 0.15, (s() - 0.5) * 0.3, 30, e / 26, 0.2);
      Ot(i, o, "rgba(16,12,8,0.85)", 1.2, 1), Ot(i, o, "rgba(196,152,62,1)", 0.55, 0.4), Ot(t, o, "rgb(150,105,30)", 0.5, 0.3);
    },
    // 2 inlay: a worn band of thin gilt lines with a diamond lozenge
    (i, t, s, e) => {
      const o = e / 2;
      i.lineWidth = e / 140;
      for (const [a, n] of [["rgba(20,16,10,0.55)", e / 200], ["rgba(170,134,64,0.6)", 0]]) {
        i.strokeStyle = a;
        for (const r of [-e * 0.14, e * 0.14]) {
          let l = 8;
          for (; l < e - 8; ) {
            const c = e * (0.1 + s() * 0.25);
            i.beginPath(), i.moveTo(l, o + r + n), i.lineTo(Math.min(e - 8, l + c), o + r + n), i.stroke(), l += c + e * (0.02 + s() * 0.06);
          }
        }
        i.beginPath(), i.moveTo(o - e * 0.12, o + n), i.lineTo(o, o - e * 0.1 + n), i.lineTo(o + e * 0.12, o + n), i.lineTo(o, o + e * 0.1 + n), i.closePath(), i.stroke();
      }
    },
    // 3 soot: a smoky scorch with ash flecks
    (i, t, s, e) => {
      Se(i, s, e / 2, e / 2, e * 0.38, "rgba(10,9,8,0.4)", 10, e / 24), ws(i, s, e / 2, e / 2, e * 0.36, "rgba(150,142,130,0.3)", 16, e / 110);
    }
  ]
}, zi = /* @__PURE__ */ new Map();
function uu(i) {
  if (zi.has(i)) return zi.get(i);
  const t = du[i];
  let s = null;
  if (t && typeof document < "u")
    try {
      const a = () => {
        const d = document.createElement("canvas");
        return d.width = d.height = 512, d;
      }, n = a(), r = a(), l = n.getContext("2d"), c = r.getContext("2d");
      if (l && c && typeof l.fillRect == "function") {
        l.clearRect(0, 0, 512, 512), c.fillStyle = "#000", c.fillRect(0, 0, 512, 512);
        const d = hu(4231 + i.length * 977);
        t.forEach((w, M) => {
          const S = M % 2 * 256, P = Math.floor(M / 2) * 256;
          for (const y of [l, c])
            y.save(), y.beginPath(), y.rect(S, P, 256, 256), y.clip(), y.translate(S, P);
          w(l, c, d, 256), l.restore(), c.restore();
        });
        const u = new h.CanvasTexture(n);
        u.colorSpace = h.SRGBColorSpace;
        const p = new h.CanvasTexture(r);
        p.colorSpace = h.SRGBColorSpace;
        for (const w of [u, p])
          w.magFilter = h.LinearFilter, w.minFilter = h.LinearMipmapLinearFilter, w.anisotropy = 4;
        s = { map: u, glow: p };
      }
    } catch {
      s = null;
    }
  return zi.set(i, s), s;
}
function pu(i, t, s) {
  const e = uu(i.region);
  if (!e) return null;
  const o = lu(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let p = 0; p < n.count; p++) n.setXY(p, n.getX(p) * 0.5, 0.5 + n.getY(p) * 0.5);
  const r = new h.MeshStandardMaterial({
    map: e.map,
    emissiveMap: e.glow,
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
    p.uniforms.uDetailPulse = s, p.vertexShader = p.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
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
  const c = new h.Object3D(), d = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((p, w) => {
    c.position.set(p.x, 3e-3, p.z), c.rotation.set(0, -p.angle, 0), c.scale.set(p.len, 1, p.width), c.updateMatrix();
    const M = new h.Color(1, p.heat, p.variant / 3);
    return l.setMatrixAt(w, d), l.setColorAt(w, M), { idx: p.idx, m: c.matrix.clone(), col: M };
  });
  return { inst: l, items: u };
}
const Oa = () => new h.MeshDepthMaterial({ depthPacking: h.RGBADepthPacking });
let Wa = null, Va = null;
function fu(i) {
  i.traverse((t) => {
    t.isInstancedMesh && p0(t);
  });
}
function p0(i) {
  const t = i.customDepthMaterial;
  !i.castShadow || t && t !== Wa && t !== Va || (Array.isArray(i.material) ? i.material : [i.material]).some((e) => e.alphaTest > 0) || (i.customDepthMaterial = i.instanceColor ? Va ?? (Va = Oa()) : Wa ?? (Wa = Oa()));
}
function mu(i) {
  i.traverseVisible((t) => {
    const s = t;
    s.isMesh && !Array.isArray(s.material) && gu(s.material, s.geometry) && (s.material.forceSinglePass = !0);
  });
}
function gu(i, t) {
  if (!i.transparent || i.forceSinglePass || i.side !== h.DoubleSide || i.depthWrite) return !1;
  const s = i;
  if (!s.isMeshBasicMaterial) return !1;
  const e = !s.map && !s.alphaMap && !s.vertexColors && !s.envMap, o = t.type === "PlaneGeometry" && t.attributes.position?.count === 4;
  return e || o || s.blending === h.AdditiveBlending;
}
class wu {
  constructor(t, s = 48) {
    x(this, "kept", /* @__PURE__ */ new Map());
    x(this, "keptMaterials", /* @__PURE__ */ new Set());
    this.renderer = t, this.limit = s;
  }
  /** Take `material` instead of disposing it; false means the caller should dispose it as usual. */
  retire(t) {
    const s = this.renderer.properties;
    if (this.keptMaterials.has(t)) return !0;
    if (!s.has?.(t)) return !1;
    const e = s.get(t);
    if (!e.programs) return !1;
    let o = null;
    for (const [a, n] of e.programs)
      if (n.usedTimes === 1) {
        o = a;
        break;
      }
    if (o === null) return !1;
    for (Mu(t, e.uniforms), this.kept.set(o, t), this.keptMaterials.add(t); this.kept.size > this.limit; ) {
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
const yu = [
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
function Mu(i, t) {
  const s = i;
  for (const e of Object.keys(s)) {
    const o = s[e];
    o && typeof o == "object" && o.isTexture && (s[e] = null);
  }
  if (!(!t || i.isShaderMaterial))
    for (const e of yu) {
      const o = t[e];
      o && o.value?.isTexture && (o.value = null);
    }
}
const Oi = /* @__PURE__ */ new Set();
function xu(i) {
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
  setModalPaused(t, s = typeof performance < "u" ? performance.now() : 0) {
    const e = !!t;
    return this.modalPaused === e ? !1 : (this.modalPaused = e, this.resetPerfWindow(), e ? (this.frameStats.idle = !0, !1) : (this.wakePending = !0, this.lastActivityAt = s, this.lastDrawTime = s, !0));
  }
  /** Mark the scene as active: full frame rate for ACTIVE_HOLD_MS. */
  poke(t = typeof performance < "u" ? performance.now() : 0) {
    this.lastActivityAt = t;
  }
  isRecentActivity(t) {
    return t - this.lastActivityAt < Kt.ACTIVE_HOLD_MS;
  }
  /** Returns true if camera parameters changed since the previous check (and refreshes activity). */
  checkCameraSignature(t, s) {
    return t !== this.lastCamSig ? (this.lastCamSig = t, this.lastActivityAt = s, !0) : !1;
  }
  /** Target idle FPS given time since last activity and reduced-motion preference. */
  targetIdleFps(t, s) {
    return t - this.lastActivityAt >= Kt.DEEP_IDLE_AFTER_MS ? s ? Kt.REDUCED_MOTION_DEEP_IDLE_FPS : Kt.DEEP_IDLE_FPS : Kt.IDLE_FPS;
  }
  resetPerfWindow() {
    this.perf.start = 0, this.perf.lastDraw = 0;
  }
  /** Track browser requestAnimationFrame cadence; resets window cleanly while suspended. */
  beginBrowserFrame(t, s) {
    const e = this.perf;
    if (s || this.modalPaused) {
      e.start = 0, e.lastDraw = 0;
      return;
    }
    e.start || (e.start = t, e.frames = 0, e.browserFrames = 0, e.cpuAcc = 0, e.frameTimes = []), e.browserFrames++;
  }
  /**
   * Decide whether this tick should perform a GPU render pass or skip it.
   * Updates frameStats.idle / drawn / skipped consistently.
   */
  shouldDraw(t, s) {
    if (s.hidden || s.contextLost)
      return { draw: !1, reason: "hidden" };
    if (this.modalPaused)
      return this.frameStats.idle = !0, this.frameStats.skipped++, { draw: !1, reason: "modal" };
    if (this.wakePending)
      return this.wakePending = !1, this.frameStats.idle = !1, this.frameStats.drawn++, { draw: !0, reason: "wake" };
    if (this.frameStats.idle = !s.busy, !s.busy) {
      const e = this.targetIdleFps(t, s.reduceMotion);
      if (t - this.lastDrawTime < 1e3 / e - 2)
        return this.frameStats.skipped++, { draw: !1, reason: "throttled" };
    }
    return this.frameStats.drawn++, { draw: !0, reason: "draw" };
  }
  /** Advance draw timestamp and return both wall frame interval and clamped simulation dt. */
  consumeFrameDelta(t) {
    const s = Math.max(0, (t - this.lastDrawTime) / 1e3), e = Math.min(0.05, s);
    return this.lastDrawTime = t, { frameSec: s, rawDt: e };
  }
  syncDrawTime(t) {
    this.lastDrawTime = t;
  }
  /** Record a completed frame's CPU time and roll the 1-second perf window when elapsed. */
  recordDrawnFrame(t, s) {
    const e = this.perf;
    if (e.start || (e.start = t, e.frames = 0, e.browserFrames = 0, e.cpuAcc = 0, e.frameTimes = []), e.frames++, e.lastDraw > 0 && t > e.lastDraw && e.frameTimes.push(t - e.lastDraw), e.lastDraw = t, e.cpuAcc += s, t - e.start >= 1e3) {
      e.fps = Math.round(e.frames * 1e3 / Math.max(1, t - e.start)), e.cpuMs = +(e.cpuAcc / Math.max(1, e.frames)).toFixed(1), e.browserFps = Math.round(e.browserFrames * 1e3 / Math.max(1, t - e.start));
      const o = e.frameTimes.sort((a, n) => a - n);
      e.avgMs = o.length ? +(o.reduce((a, n) => a + n, 0) / o.length).toFixed(1) : 0, e.p95Ms = o.length ? +o[Math.ceil(o.length * 0.95) - 1].toFixed(1) : 0, e.frameTimes = [], e.browserFrames = 0, e.start = t, e.frames = 0, e.cpuAcc = 0;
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
const bu = [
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
  for (const s of bu) {
    const e = t[s];
    e?.isTexture && e.userData?.ownedByMaterial && e.dispose();
  }
  xu(i) || i.dispose();
}
function Na(i) {
  return i && (i.userData.ownedByMaterial = !0), i;
}
function kt(i) {
  i.traverse((t) => {
    const s = t;
    t.isInstancedMesh && t.dispose(), t.isSkinnedMesh && t.skeleton.dispose(), s.geometry && !t.isSprite && !s.geometry.userData?.shared && s.geometry.dispose();
    const e = s.material;
    e && !Array.isArray(e) && e.userData?.fireClone ? e.dispose() : Array.isArray(e) ? e.forEach((a) => !a.userData?.shared && Vi(a)) : e && !e.userData?.shared && Vi(e);
    const o = t;
    o.isLight && o.dispose();
  });
}
function Su(i, t, s) {
  const e = new h.BoxGeometry(i, t, s), o = e.getIndex(), a = e.groups, n = [], r = [];
  for (const l of a) {
    const c = l.materialIndex === 2 ? r : l.materialIndex === 3 ? null : n;
    if (c)
      for (let d = l.start; d < l.start + l.count; d++) c.push(o.getX(d));
  }
  return e.setIndex([...n, ...r]), e.clearGroups(), e.addGroup(0, n.length, 0), e.addGroup(n.length, r.length, 1), e;
}
function Ue() {
  const i = new h.Shape(), t = 0.485;
  i.moveTo(-t, -t), i.lineTo(t, -t), i.lineTo(t, t), i.lineTo(-t, t), i.closePath();
  const s = new h.ExtrudeGeometry(i, {
    depth: 0.11,
    bevelEnabled: !0,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1
  });
  s.rotateX(Math.PI / 2), s.translate(0, 0.055, 0);
  const e = new h.PlaneGeometry(1, 1, 3, 3);
  e.rotateX(-Math.PI / 2);
  const o = {
    wall: Su(1.005, 1.12, 1.005),
    wallCap: new V(1.05, 0.075, 1.05),
    pillar: new V(0.3, 1.3, 0.3),
    pillarCap: new V(0.38, 0.07, 0.38),
    niche: Rc(),
    beveledFloor: s,
    water: e
  };
  for (const a of Object.values(o)) a.userData.shared = !0;
  return {
    ...o,
    dispose() {
      for (const a of Object.values(o)) a.dispose();
    }
  };
}
function vu(i, t) {
  const s = { value: 1 };
  return i.onBeforeCompile = (e) => {
    e.uniforms.uSeamMap = { value: t }, e.uniforms.uSeamPulse = s, e.vertexShader = e.vertexShader.replace("#include <common>", `#include <common>
varying vec2 vSeamCell;`).replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
#ifdef USE_INSTANCING
  vSeamCell = floor(instanceMatrix[3].xz + 0.5);
#else
  vSeamCell = vec2(0.0);
#endif`
    ), e.fragmentShader = e.fragmentShader.replace(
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
  }, i.customProgramCacheKey = () => "crystal-seams", i.needsUpdate = !0, s;
}
function Pu() {
  return { uLavaTime: { value: 0 }, uLavaDetail: { value: 2 }, uLavaMask: { value: null }, uLavaSize: { value: new h.Vector2(1, 1) } };
}
function ku(i, t) {
  const s = new Uint8Array(i * t * 4), e = new h.DataTexture(s, i, t, h.RGBAFormat, h.UnsignedByteType);
  return e.magFilter = h.LinearFilter, e.minFilter = h.LinearFilter, e.generateMipmaps = !1, e.wrapS = e.wrapT = h.ClampToEdgeWrapping, e.colorSpace = h.NoColorSpace, e.needsUpdate = !0, { data: s, texture: e };
}
function Iu(i, t, s) {
  let e = !1;
  for (let o = 0; o < t; o++) {
    const a = s(o) ? 255 : 0, n = o * 4;
    i.data[n] !== a && (i.data[n] = i.data[n + 1] = i.data[n + 2] = a, i.data[n + 3] = 255, e = !0);
  }
  return e && (i.texture.needsUpdate = !0), e;
}
const Cu = (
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
function Tu(i) {
  const t = new h.MeshStandardMaterial({ color: 16777215, roughness: 0.86, metalness: 0, emissive: 16777215 });
  return t.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, i), s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
varying vec3 vLavaWorld;`).replace("#include <project_vertex>", `#include <project_vertex>
        {
          vec4 lw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            lw = instanceMatrix * lw;
          #endif
          vLavaWorld = (modelMatrix * lw).xyz;
        }`), s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
        uniform float uLavaTime;
        uniform float uLavaDetail;
        uniform sampler2D uLavaMask;
        uniform vec2 uLavaSize;
        varying vec3 vLavaWorld;
        ${Cu}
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
function $a(i, t, s = 2.6) {
  const { width: e, height: o } = i, a = new Float32Array(e * o), n = Math.ceil(s);
  for (let r = 0; r < o; r++) for (let l = 0; l < e; l++) {
    const c = r * e + l;
    if (t(c))
      for (let d = -n; d <= n; d++) for (let u = -n; u <= n; u++) {
        const p = l + u, w = r + d;
        if (p < 0 || w < 0 || p >= e || w >= o || !u && !d) continue;
        const M = Math.pow(Math.max(0, 1 - Math.hypot(u, d) / (s + 0.4)), 1.6), S = w * e + p;
        a[S] = 1 - (1 - a[S]) * (1 - M * 0.7);
      }
  }
  for (let r = 0; r < a.length; r++) t(r) && (a[r] = 0);
  return a;
}
const f0 = /* @__PURE__ */ new Set([E.Floor, E.Embers, E.Grass, E.TrapHidden, E.TrapRevealed, E.TrapTriggered, E.PressurePlate]);
function de(i, t, s, e) {
  let o = i * 374761393 + t * 668265263 + s * 2246822519 + e * 3266489917 >>> 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177) >>> 0, ((o ^ o >>> 16) >>> 0) / 4294967296;
}
function _u(i, t = 4) {
  const { width: s, height: e, tiles: o } = i, a = new Uint8Array(s * e).fill(255);
  let n = [];
  for (let r = 0; r < o.length; r++) o[r].type === E.Lava && (a[r] = 0, n.push(r));
  for (let r = 1; r <= t && n.length; r++) {
    const l = [];
    for (const c of n) {
      const d = c % s, u = c / s | 0;
      for (let p = -1; p <= 1; p++) for (let w = -1; w <= 1; w++) {
        const M = d + w, S = u + p;
        if (M < 0 || S < 0 || M >= s || S >= e) continue;
        const P = S * s + M;
        a[P] !== 255 || !f0.has(o[P].type) || (a[P] = r, l.push(P));
      }
    }
    n = l;
  }
  return a;
}
function zu(i, t) {
  const { width: s, height: e, tiles: o } = i, a = _u(i, 4), n = [], r = /* @__PURE__ */ new Set(), l = [0, 0.26, 0.12, 0.05, 0.02];
  for (let c = 0; c < e; c++) for (let d = 0; d < s; d++) {
    const u = c * s + d;
    if (!f0.has(o[u].type)) continue;
    const p = a[u], w = p <= 4 ? l[p] : 8e-3;
    if (de(d, c, t, 1) >= w || r.has(u - 1) || r.has(u - s) || r.has(u - s - 1) || r.has(u - s + 1)) continue;
    r.add(u);
    let M = 0, S = 0;
    if (p <= 4)
      for (let A = -3; A <= 3; A++) for (let W = -3; W <= 3; W++) {
        const g = d + W, I = c + A;
        if (g < 0 || I < 0 || g >= s || I >= e || o[I * s + g].type !== E.Lava) continue;
        const C = 1 / (W * W + A * A);
        M -= W * C, S -= A * C;
      }
    const P = (de(d, c, t, 2) - 0.5) * 0.9, y = (M || S ? Math.atan2(S, M) : de(d, c, t, 3) * Math.PI * 2) + P, f = p <= 4 ? 1 - (p - 1) / 4 : 0, v = p <= 2 ? 0.3 : 0;
    n.push({
      idx: u,
      x: d - Math.cos(y) * v + (de(d, c, t, 4) - 0.5) * 0.2,
      z: c - Math.sin(y) * v + (de(d, c, t, 5) - 0.5) * 0.2,
      angle: y,
      len: 0.85 + f * 0.45 + de(d, c, t, 6) * 0.35,
      width: 0.45 + f * 0.25 + de(d, c, t, 7) * 0.2,
      heat: p <= 4 ? Math.max(0.1, f * f * (0.55 + de(d, c, t, 8) * 0.45)) : 0.05 + de(d, c, t, 8) * 0.08,
      variant: Math.floor(de(d, c, t, 9) * 4)
    });
  }
  return n;
}
let He;
function Du() {
  if (He !== void 0) return He;
  if (He = null, typeof document > "u") return null;
  try {
    const s = () => {
      const u = document.createElement("canvas");
      return u.width = u.height = 256, u;
    }, e = s(), o = s(), a = e.getContext("2d"), n = o.getContext("2d");
    if (!a || !n || typeof a.fillRect != "function") return null;
    a.clearRect(0, 0, 256, 256), n.fillStyle = "#000", n.fillRect(0, 0, 256, 256);
    let r = 9173;
    const l = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let u = 0; u < 4; u++) {
      const p = u % 2 * 128, w = Math.floor(u / 2) * 128, M = [], S = (y, f, v, A, W, g) => {
        let I = 0;
        for (let C = 0; C < A; C++) {
          I = I * 0.72 + (l() - 0.5) * 0.42, v = (v + I) * 0.9;
          const D = 3 + l() * 2.5, R = y + Math.cos(v) * D, H = f + Math.sin(v) * D;
          if (R < 3 || H < 3 || R > 125 || H > 125) break;
          const O = 1 - C / A;
          if (M.push({ x0: y, y0: f, x1: R, y1: H, w: W * (0.12 + 0.88 * O * O) * (0.75 + l() * 0.5) }), y = R, f = H, g < 2 && l() < (g ? 0.12 : 0.26)) {
            const $ = l() < 0.5 ? -1 : 1;
            S(y, f, v + $ * (0.6 + l() * 0.6), Math.floor((A - C) * (0.35 + l() * 0.3)), W * 0.5, g + 1);
          }
        }
      };
      S(5, 128 / 2 + (l() - 0.5) * 20, (l() - 0.5) * 0.3, 34, 6 + l() * 2.5, 0);
      const P = (y, f, v, A, W = 0) => {
        y.strokeStyle = f, y.lineCap = "round", y.lineJoin = "round";
        for (const g of M)
          g.w < W || (y.lineWidth = Math.max(0.6, g.w * v + A), y.beginPath(), y.moveTo(p + g.x0, w + g.y0), y.lineTo(p + g.x1, w + g.y1), y.stroke());
      };
      a.save(), a.beginPath(), a.rect(p, w, 128, 128), a.clip(), a.filter = "blur(2px)", P(a, "rgba(14,9,7,0.26)", 1.5, 3), a.filter = "none", P(a, "rgba(8,5,4,0.95)", 1.15, 1.2), P(a, "rgba(46,14,6,1)", 0.55, 0, 2.2), a.restore(), n.save(), n.beginPath(), n.rect(p, w, 128, 128), n.clip(), n.filter = "blur(1.5px)", P(n, "rgb(120,36,6)", 0.6, 0, 2.6), n.filter = "blur(0.6px)", P(n, "rgb(230,110,24)", 0.28, 0, 3.6), n.filter = "none", P(n, "rgb(255,200,120)", 0.1, 0, 6.2), n.restore();
    }
    const c = new h.CanvasTexture(e);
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
function Gu(i, t, s) {
  const e = Du();
  if (!e) return null;
  const o = zu(i, t);
  if (!o.length) return null;
  const a = new h.PlaneGeometry(1, 1);
  a.rotateX(-Math.PI / 2);
  const n = a.getAttribute("uv");
  for (let p = 0; p < n.count; p++) n.setXY(p, n.getX(p) * 0.5, 0.5 + n.getY(p) * 0.5);
  const r = new h.MeshStandardMaterial({
    map: e.map,
    emissiveMap: e.glow,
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
    p.uniforms.uFissurePulse = s, p.vertexShader = p.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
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
  const c = new h.Object3D(), d = new h.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -10, 0), u = o.map((p, w) => {
    c.position.set(p.x, 4e-3, p.z), c.rotation.set(0, -p.angle, 0), c.scale.set(p.len, 1, p.width), c.updateMatrix();
    const M = new h.Color(1, p.heat, p.variant / 3);
    return l.setMatrixAt(w, d), l.setColorAt(w, M), { idx: p.idx, m: c.matrix.clone(), col: M };
  });
  return { inst: l, items: u };
}
const Au = 2.8, Ru = 34, Ni = (i) => Math.max(Au, Math.min(Ru, i));
function Fu(i) {
  if (!i || typeof i != "object") return null;
  const t = i, s = (l) => typeof l == "number" && Number.isFinite(l) ? l : null, e = s(t.yaw), o = s(t.zoom);
  if (e === null || o === null) return null;
  const a = s(t.panX) ?? 0, n = s(t.panZ) ?? 0, r = (l) => Math.max(-60, Math.min(60, l));
  return { yaw: Math.atan2(Math.sin(e), Math.cos(e)), zoom: Ni(o), panX: r(a), panZ: r(n), follow: t.follow !== !1 };
}
const Di = 44;
function Lu(i) {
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
  constructor(t, s, e) {
    x(this, "container");
    x(this, "engine");
    x(this, "callbacks");
    x(this, "renderer");
    x(this, "composer");
    x(this, "composerTarget");
    x(this, "bloomPass");
    x(this, "outputPass");
    /** Kicked kegs under way. The keg itself already stands where it will stop, out of sight until the roll gets there. */
    x(this, "kegRolls", []);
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
    x(this, "works", new Sh());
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
    x(this, "waterRings", new ch());
    x(this, "waterUniforms", mh(this.waterRings.uniforms));
    /** Distance to the banks this viewer knows of, and the preset of each pool. */
    x(this, "waterField", null);
    x(this, "waterPresets", new Uint8Array(0));
    /** Props that may turn out to stand in a pool: they get a water tile (after waterCoords in the mesh) instead of a slab. */
    x(this, "wadingPropCoords", []);
    x(this, "inPool", new Uint8Array(0));
    /** Rough stone kerbs along every known edge of a pool. */
    x(this, "bankInst", null);
    x(this, "bankCoords", []);
    x(this, "metalReflections", new Kh());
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
    x(this, "lavaUniforms", Pu());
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
    x(this, "lastHoverSig", "");
    x(this, "hadProjectedFloaters", !1);
    x(this, "pathMarkers", []);
    x(this, "previewPath", []);
    x(this, "previewPathSig", "");
    x(this, "previewStepInst", null);
    x(this, "previewDestMesh", null);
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
    x(this, "projectilePool", new Jr());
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
    x(this, "pendingImpacts", new ol());
    /** Teammates' weapons (from the co-op overlay), so their swings match their gear like yours do. */
    x(this, "allyWeapons", /* @__PURE__ */ new Map());
    x(this, "attackSequence", new Hr());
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
    x(this, "recoveryBanner", new wr());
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
        } catch (s) {
          this.onFrameError(s);
        }
      }
    });
    x(this, "loop", (t) => {
      if (this.rafId = requestAnimationFrame(this.loop), this.crashed) return;
      const s = typeof document < "u" && document.hidden;
      this.pacer.beginBrowserFrame(t, s || this.contextLost);
      try {
        this.frame(t);
      } catch (e) {
        this.onFrameError(e);
        return;
      }
      this.recoverySteps && t - this.lastFrameErrorAt > 3e4 && (this.recoverySteps = 0);
    });
    this.container = t, this.engine = s, this.callbacks = e, this.scene = new h.Scene(), this.scene.background = new h.Color(856858), this.scene.fog = new h.Fog(988960, 38, 62);
    const o = Math.max(1, t.clientWidth), a = Math.max(1, t.clientHeight), n = o / a;
    this.frustumSize = this.defaultFrustumFor(o, a), this.camera = new h.OrthographicCamera(
      -this.frustumSize * n / 2,
      this.frustumSize * n / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      120
    );
    const r = is(), l = r || e.initialQuality === "low", c = l ? "" : Hn(), d = l || br(c);
    this.renderer = new h.WebGLRenderer({ antialias: !d, powerPreference: "high-performance" }), this.lightOcclusion = new Lh(this.renderer, this.scene, (C) => this.metalReflections.apply(C)), this.programKeeper = new wu(this.renderer), Oi.add(this.programKeeper);
    try {
      this.gpuName();
    } catch {
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, r ? 1 : 2)), this.renderer.setSize(o, a), this.renderer.shadowMap.enabled = !0, this.renderer.shadowMap.autoUpdate = !1, this.renderer.shadowMap.type = d ? h.PCFShadowMap : h.PCFSoftShadowMap, this.renderer.toneMapping = h.ACESFilmicToneMapping, this.renderer.toneMappingExposure = 1.18, this.renderer.info.autoReset = !1, this.renderer.domElement.addEventListener("webglcontextlost", this.onContextLost, !1), this.renderer.domElement.addEventListener("webglcontextrestored", this.onContextRestored, !1), t.appendChild(this.renderer.domElement);
    const u = this.renderer.getContext(), p = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(u.getParameter(u.MAX_SAMPLES)) || 0) : 0, w = u.getExtension("WEBGL_debug_renderer_info"), M = String(
      (w ? u.getParameter(w.UNMASKED_RENDERER_WEBGL) : u.getParameter(u.RENDERER)) || ""
    ), S = /SwiftShader|llvmpipe|Software/i.test(M);
    this.isSoftwareRenderer = S, this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new ta(u, So(r, M)) : null;
    const P = S ? "low" : e.initialQuality ?? "high", y = S ? {} : Io(e.initialOverrides ?? {}), f = Co(P, y, {
      pixelRatio: window.devicePixelRatio || 1,
      mobile: r,
      software: S,
      maxSamples: p
    });
    this.gfxQuality = P, this.graphicsOverrides = y, this.effectiveGraphicsKey = JSON.stringify([P, f]), this.particleQuality = f.particleQuality, this.textureDetail = f.textureDetail, this.atmosphereEnabled = f.atmosphere, this.metalReflections.enabled = f.reflections, this.lodPixels = f.modelDetail === "full" ? 0 : ra[P], this.postEnabled = f.postProcessing, this.waterUniforms.uWaterReflection.value = f.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = P === "low" ? 0 : P === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = P === "low" ? 0 : P === "medium" ? 1 : 2, this.wallOcclusionUniforms.uWallOcclusionStrength.value = f.ambientOcclusion ? 0.42 : 0, this.renderer.setPixelRatio(f.pixelRatio), this.renderer.shadowMap.enabled = f.shadowSize > 0;
    const v = this.postEnabled ? o : 1, A = this.postEnabled ? a : 1;
    this.composerTarget = new h.WebGLRenderTarget(v, A, {
      samples: this.postEnabled ? f.postSamples : 0
    }), this.bloomPass = new _e(new h.Vector2(v, A), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.textures = Xo("sewers"), this.hemiLight = new h.HemisphereLight(9280166, 3485223, 0.92), this.scene.add(this.hemiLight);
    const W = f.shadowSize || 512;
    this.dirLight = new h.DirectionalLight(11121595, 0.6), this.dirLight.position.set(14, 24, 12), this.dirLight.castShadow = f.shadowSize > 0, this.dirLight.shadow.mapSize.set(W, W), this.dirLight.shadow.camera.near = 2, this.dirLight.shadow.camera.far = 60;
    const g = 14;
    this.dirLight.shadow.camera.left = -g, this.dirLight.shadow.camera.right = g, this.dirLight.shadow.camera.top = g, this.dirLight.shadow.camera.bottom = -g, this.dirLight.shadow.bias = -8e-4, this.dirLight.shadow.normalBias = 0.025, this.dirLight.shadow.radius = 2.8, this.scene.add(this.dirLight, this.dirLight.target), this.rimLight = new h.DirectionalLight(9346219, 0.4), this.rimLight.position.set(-16, 10, -14), this.scene.add(this.rimLight, this.rimLight.target), this.pool = new hc(Si[this.particleQuality], Di), this.scene.add(this.pool.points), this.lightPool = new Zr(this.fxGroup, this.particleQuality === "low" ? 0 : this.particleQuality === "medium" ? 1 : 3);
    for (let C = 0; C < 18; C++)
      this.ambientMotes.push({
        slot: C,
        torchIdx: C % 6,
        offX: (Math.random() - 0.5) * 0.14,
        offZ: (Math.random() - 0.5) * 0.14,
        speed: 0.55 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    this.heroLight = new h.PointLight(16749616, 7.6, ht.HERO_LIGHT_RANGE + 1, 1.82), this.heroLight.position.set(0, 1.68, 0), this.scene.add(this.heroLight), this.bounceLight = new h.PointLight(14189386, 1.15, 4.2, 2), this.bounceLight.position.set(0, 0.22, 0), this.scene.add(this.bounceLight);
    const I = ht.GLOW_CAP;
    this.glowGeo.setAttribute("position", new h.BufferAttribute(new Float32Array(I * 3), 3)), this.glowGeo.setAttribute("color", new h.BufferAttribute(new Float32Array(I * 3), 3)), this.glowGeo.setAttribute("size", new h.BufferAttribute(new Float32Array(I), 1)), this.glowGeo.setDrawRange(0, 0), this.glowMat = new h.ShaderMaterial({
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
    }), this.previewStepGeo.userData.shared = !0, this.previewStepMat.userData.shared = !0, this.glowPoints = new h.Points(this.glowGeo, this.glowMat), this.glowPoints.frustumCulled = !1, this.glowPoints.renderOrder = 5, this.scene.add(this.glowPoints), this.glowMat.uniforms.uStrength.value = this.postEnabled ? 0.5 : 0.72, this.resizeTorchPool(f.torchBudget), this.scene.add(this.works.group, this.worldGroup, this.propsGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup), this.overlayGroup.add(this.telegraphGroup), this.overlayGroup.add(this.aimGroup), this.builtHeroClass = this.engine.state.hero.heroClass, this.heroVisual = ss(this.engine.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.hoverMarker = me("hover", 15261649, 0.96, 0.5), this.hoverMarker.rotation.x = -Math.PI / 2, this.hoverMarker.position.y = 0.04, this.hoverMarker.visible = !1, this.hoverTarget = le("target", 13660239, 0.46, 0.85), this.hoverTarget.rotation.x = -Math.PI / 2, this.hoverTarget.visible = !1, this.overlayGroup.add(this.hoverTarget), this.overlayGroup.add(this.targetingGroup), this.overlayGroup.add(this.hoverMarker), this.bindEvents(), this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent), this.resizeObserver = new ResizeObserver(() => this.handleResize()), this.resizeObserver.observe(t), this.lastTime = performance.now(), this.pacer.syncDrawTime(this.lastTime), this.rafId = requestAnimationFrame(this.loop);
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
  setMindEffects(t, s) {
    this.mindEffects = t, this.steadyFlame = s;
  }
  /** A shape at the edge of sight: a soft-edged standing shadow that thickens, holds and thins away. */
  spawnFigment(t, s, e, o) {
    const a = new h.MeshBasicMaterial({ map: Ka(), color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0, fog: !1 }), n = new h.Mesh(new h.PlaneGeometry(0.9, 1.5), a);
    n.position.set(t, 0.76, s), n.rotation.y = this.camYaw, this.fxGroup.add(n);
    const r = this.mindEffects === "reduced" ? 0.55 : 1;
    this.transientFx.push({ mesh: n, age: 0, life: e === "shadow" ? 1.1 : 1.9, kind: "figment", peak: (0.5 + o * 0.08) * r, spin: e === "shadow" ? t % 2 ? 0.9 : -0.9 : 0 });
  }
  /** A moment the stone kept (core/echoes.ts): pale figures walk their paths and are gone. The board plays on. */
  spawnEcho(t) {
    if (this.mindEffects === "off") return;
    const s = this.mindEffects === "reduced" ? 0.4 : 0.62;
    for (const e of t) {
      const o = this.reduceMotion ? [e.path[Math.floor(e.path.length / 2)]] : e.path, a = Md(e.pose === "tall");
      a.position.set(o[0].x, 0, o[0].y), a.rotation.y = this.camYaw, this.fxGroup.add(a), this.transientFx.push({ mesh: a, age: -e.delay, life: e.secs, kind: "echo", peak: s, path: o, pose: e.pose });
    }
  }
  setCombatFeedback(t, s, e, o, a) {
    this.combatShake = t, this.combatHitStop = s, this.combatParticles = e, this.combatFlashes = o, this.combatParticleIntensity = Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 1, o || (this.shieldFlare = 0), t || (this.trauma = 0, this.shakeTime = 0), s || (this.hitStopTime = 0);
  }
  triggerImpact(t, s = 0) {
    this.reduceMotion || (this.combatShake && (this.trauma = Math.min(1, this.trauma + t)), this.combatHitStop && s > 0 && this.animSpeed <= 2.5 && (this.hitStopTime = Math.max(this.hitStopTime, s)));
  }
  setEngine(t) {
    this.unsub?.(), this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "", this.soloTerrainMemory = !0, this.engine = t, this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.builtHeroClass = t.state.hero.heroClass, this.heroVisual = ss(t.state.hero.heroClass), this.actorsGroup.add(this.heroVisual.root), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.unsub = this.engine.events.subscribe(this.onSimEvent);
  }
  /**
   * Smoothly applies an authoritative server state update in Co-op mode without snapping
   * the camera or rebuilding static geometry unless the floor depth actually changed.
   */
  applyExternalState(t, s = []) {
    this.soloTerrainMemory && (this.soloTerrainMemory = !1, this.terrainMemory.clear(), this.visualFloor = null, this.visualViewerId = "\0");
    const e = this.builtDepth, o = this.builtFloorSeed, a = t.state.currentDepth, n = t.getFloor().seed, r = t.state.hero.heroClass, l = this.visualViewerId !== t.state.hero.id;
    this.engine = t, r !== this.builtHeroClass && (this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.builtHeroClass = r, this.heroVisual = ss(r), this.actorsGroup.add(this.heroVisual.root)), e !== a || o !== n ? (this.flushImpacts(0, !0), this.builtDepth = -1, this.builtFloorSeed = null, this.snapAlliesOnNextOverlay = !0, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0)) : (l && (this.snapAlliesOnNextOverlay = !0), this.syncEntities(l), this.updateTileVisibility(), l && this.recenter(!0));
    for (const d of s)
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
    const s = performance.now() / 1e3;
    this.autoGov ? this.autoGov.quality !== this.gfxQuality && this.autoGov.sync(this.gfxQuality, s) : (this.autoGov = new Ms(this.gfxQuality), this.contextLossCount && this.autoGov.capAt("low"));
  }
  /** What Auto graphics is doing, for the perf panel and diagnostics. */
  autoQualityStatus() {
    return this.autoGov ? { enabled: !0, quality: this.autoGov.quality, lastFps: this.autoGov.lastFps, windows: this.autoGov.windows } : { enabled: !1 };
  }
  setGraphicsQuality(t, s) {
    s !== void 0 && (this.graphicsOverrides = Io(s));
    const e = this.renderer.getContext(), o = this.renderer.capabilities.isWebGL2 ? Math.min(4, Number(e.getParameter(e.MAX_SAMPLES)) || 0) : 0, a = Co(t, this.graphicsOverrides, {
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
    this.atmosphereEnabled = a.atmosphere, this.metalReflections.enabled = a.reflections, this.lodPixels = a.modelDetail === "full" ? 0 : ra[t], this.lodTimer = 0, this.waterUniforms.uWaterReflection.value = a.reflections ? 1 : 0, this.waterUniforms.uWaterDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.lavaUniforms.uLavaDetail.value = t === "low" ? 0 : t === "medium" ? 1 : 2, this.memoryEstimate = null;
    const c = this.postEnabled;
    this.postEnabled = a.postProcessing, this.wallOcclusionUniforms.uWallOcclusionStrength.value = a.ambientOcclusion ? 0.42 : 0, a.ambientOcclusion && this.wallOcclusion && ca(this.wallOcclusion, this.engine.getFloor(), this.visualTopology), this.pool && this.pool.capacity !== Math.max(Di + 8, Si[a.particleQuality]) && (this.pool.resize(Si[a.particleQuality], Di), this.regionParticles = []);
    const d = this.renderer.shadowMap.enabled, u = this.torchPool.length;
    this.renderer.setPixelRatio(a.pixelRatio), this.renderer.shadowMap.enabled = a.shadowSize > 0, this.dirLight.castShadow = a.shadowSize > 0, a.shadowSize && this.dirLight.shadow.mapSize.x !== a.shadowSize && (this.dirLight.shadow.map?.dispose(), this.dirLight.shadow.map = null, this.dirLight.shadow.mapSize.set(a.shadowSize, a.shadowSize), this.dirLight.shadow.needsUpdate = !0), this.renderer.shadowMap.enabled && (this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN);
    const p = Math.max(1, this.container.clientWidth), w = Math.max(1, this.container.clientHeight), M = this.postEnabled ? a.postSamples : 0, S = this.postEnabled ? p : 1, P = this.postEnabled ? w : 1;
    (this.composerTarget.samples !== M || this.postEnabled !== c && (this.composerTarget.width !== S || this.composerTarget.height !== P)) && (this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(S, P, { samples: M }), this.bloomPass = new _e(new h.Vector2(S, P), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget)), this.handleResize(), this.resizeTorchPool(a.torchBudget), (this.renderer.shadowMap.enabled !== d || this.torchPool.length !== u) && this.programKeeper.clear(), this.mistInst && (this.mistInst.visible = a.atmosphere), this.glowMat.uniforms.uStrength.value = a.postProcessing ? 0.5 : 0.72, this.poke();
  }
  /** The hero's melee move from the equipped weapon's family (#2584 item 8). */
  heroAttackStyle() {
    const t = vo(this.engine.state.hero.equipment.weapon ?? null).family;
    return t === "sword" ? "arc" : t === "spear" ? "thrust" : t === "axe" || t === "mace" ? "smash" : t === "dagger" ? "jab2" : "lunge";
  }
  setShadowBound(t) {
    if (this.shadowBound === t) return;
    this.shadowBound = t;
    const s = this.dirLight.shadow.camera;
    s.left = -t, s.right = t, s.top = t, s.bottom = -t, s.updateProjectionMatrix(), this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN;
  }
  /**
   * Follow the hero with the sun's shadow box, snapped to whole shadow-map texels in the light's own frame
   * (#2588 item 5). Moving it smoothly made shadow edges crawl while walking or panning.
   * Snapping to a small integer multiple of texels also keeps the shadow map steady across micro-steps so we only
   * re-render the shadow pass when the frustum actually shifts.
   */
  placeShadowLight(t, s) {
    if (!this.renderer.shadowMap.enabled) return;
    const e = 2 * this.shadowBound / this.dirLight.shadow.mapSize.x, o = Math.max(e, Math.round(0.4 / e) * e), a = this.shadowTmp.set(t, 0, s), n = ht.SHADOW_RIGHT, r = ht.SHADOW_UP, l = ht.SHADOW_DIR, c = Math.round(a.dot(n) / o) * o, d = Math.round(a.dot(r) / o) * o;
    if (c === this.shadowLastR && d === this.shadowLastU) return;
    this.shadowLastR = c, this.shadowLastU = d;
    const u = a.dot(l), p = this.shadowSnappedTmp.set(0, 0, 0).addScaledVector(n, c).addScaledVector(r, d).addScaledVector(l, u);
    this.dirLight.target.position.copy(p), this.dirLight.position.copy(p).addScaledVector(l, Math.hypot(12, 22, 10)), this.shadowDirty = !0;
  }
  setCameraMode(t) {
    const s = ht.CAM_MODES[t] ?? ht.CAM_MODES.classic;
    this.camMode = t, this.setShadowBound(t === "close" ? 8 : 14), this.photoMode || (this.camPitchTarget = s.pitch), this.camModeZoomTarget = s.zoom;
  }
  /** Photo mode (#2584 item 11): free tilt (0 = low, 1 = overhead); leaving it restores the camera mode's tilt. */
  setPhotoMode(t, s = 0.5) {
    this.photoMode = t, this.camPitchTarget = t ? 0.3 + Math.max(0, Math.min(1, s)) * 1.1 : ht.CAM_MODES[this.camMode].pitch;
  }
  /** Render a frame now and return it as a PNG data URL with a caption strip (seed · floor · class). */
  capturePng(t, s = "none") {
    this.syncPointLightOcclusion(), this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    const e = Ma(this.worldGroup, this.viewCam);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.viewCam);
    } finally {
      xa(e);
    }
    const o = this.renderer.domElement, a = document.createElement("canvas");
    a.width = o.width, a.height = o.height;
    const n = a.getContext("2d");
    if (!n) return o.toDataURL("image/png");
    n.filter = s, n.drawImage(o, 0, 0), n.filter = "none";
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
    const s = new Ol(this.renderer, t);
    return this.renderPass = new Wl(this.scene, this.camera), s.addPass(this.renderPass), s.addPass(this.bloomPass), this.outputPass = new Nl(), s.addPass(this.outputPass), s;
  }
  /**
   * Torch light pool (#2584 items 2 and 4). A fixed set of point lights stays visible all the time (a change in the
   * number of visible lights recompiles every lit material, which hitched on entering rooms); each frame they go to
   * the visible torches nearest the hero, fading out before they move and back in after. The size changes only with
   * the graphics preset: Low 2, Medium 4, High 6.
   */
  resizeTorchPool(t) {
    for (; this.torchPool.length > t; ) {
      const e = this.torchPool.pop();
      this.scene.remove(e.light), e.light.dispose();
    }
    const s = Us[this.engine.getFloor().region]?.torchHex ?? 16751158;
    for (; this.torchPool.length < t; ) {
      const e = new h.PointLight(s, 0, 9.4, 1.8);
      e.position.set(0, -20, 0), this.scene.add(e), this.torchPool.push({ light: e, torch: -1, level: 0 });
    }
  }
  /**
   * The mask has one slot per point light, in the order the renderer meets them: hero, bounce, then wall torches and
   * the brief lights of spells and impacts. The torch pool grows and shrinks with the graphics setting, so spell
   * lights (in fxGroup) can fall before or after torches: read the order off the scene rather than assume it. (They
   * used to be left out, landed in an empty torch slot and lit nothing.)
   */
  syncPointLightOcclusion() {
    const t = this.engine.getFloor(), s = this.engine.state.hero, e = [];
    for (const o of this.scene.children)
      if (o === this.fxGroup)
        for (const a of o.children) {
          if (!a.isPointLight) continue;
          const n = a.intensity > 0;
          e.push(n ? { x: Math.round(a.position.x), y: Math.round(a.position.z) } : null);
        }
      else if (o.isPointLight && o !== this.heroLight && o !== this.bounceLight) {
        const a = this.torchPool.find((r) => r.light === o), n = a && a.torch >= 0 ? this.torchLights[a.torch] : void 0;
        e.push(n?.flame.visible ? { x: n.x, y: n.y } : null);
      }
    this.lightOcclusion.update(t, { x: s.x, y: s.y }, e, this.lightKey, this.visualTopology);
  }
  updateTorchPool(t) {
    if (this.torchPool.length === 0) return;
    const s = this.engine.state.hero;
    if (this.torchPoolTimer -= t, this.torchPoolTimer <= 0) {
      this.torchPoolTimer = 0.2;
      const a = this.torchLights.map((n, r) => ({ i: r, d: Math.hypot(n.x - s.x, n.y - s.y), vis: n.flame.visible })).filter((n) => n.vis).sort((n, r) => n.d - r.d).slice(0, this.torchPool.length).map((n) => n.i);
      this.torchWanted = new Set(a);
    }
    const e = new Set(this.torchPool.map((a) => a.torch)), o = Math.min(1, t * 4);
    for (const a of this.torchPool) {
      if (a.torch >= 0 && this.torchWanted.has(a.torch))
        a.level += (1 - a.level) * o;
      else if (a.level = Math.max(0, a.level - t * 4), a.level <= 0.01) {
        e.delete(a.torch), a.torch = -1;
        for (const l of this.torchWanted)
          if (this.torchLights[l]?.flame.visible && !e.has(l)) {
            a.torch = l, e.add(l);
            break;
          }
      }
      const r = a.torch >= 0 ? this.torchLights[a.torch] : null;
      if (r) {
        a.light.position.set(r.x, 1.18, r.y);
        const l = $o(this.elapsed, r.phase, this.reduceMotion);
        a.light.intensity = ($l + l) * a.level;
      } else
        a.light.intensity = 0;
    }
  }
  /** Fill the halo buffer: static sources from updateTileVisibility (flickered here) plus bosses where they stand. */
  updateGlow() {
    const t = this.glowGeo.getAttribute("position"), s = this.glowGeo.getAttribute("color"), e = this.glowGeo.getAttribute("size"), o = ht.GLOW_CAP;
    let a = 0;
    const n = (c, d, u, p, w, M) => {
      a >= o || (t.setXYZ(a, c, d, u), s.setXYZ(a, p.r * M, p.g * M, p.b * M), e.setX(a, w), a++);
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
    this.glowGeo.setDrawRange(0, a), a > 0 && (t.needsUpdate = !0, s.needsUpdate = !0, e.needsUpdate = !0), this.renderer.getDrawingBufferSize(this.glowBufSize);
    const l = (this.camera.top - this.camera.bottom) / this.camera.zoom;
    this.glowMat.uniforms.uScale.value = l > 0 ? this.glowBufSize.y / l : 40;
  }
  rotateBy(t) {
    this.targetYaw += t;
  }
  /** Screen space the HUD covers at the top and bottom, so the hero sits in the middle of the free area (#2586). */
  setHudInsets(t, s) {
    const e = Math.max(0, Math.round(t)), o = Math.max(0, Math.round(s));
    e === this.hudInsetTop && o === this.hudInsetBottom || (this.hudInsetTop = e, this.hudInsetBottom = o, this.handleResize());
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
  panBy(t, s) {
    const e = this.frustumSize * this.camModeZoom / Math.max(1, this.renderer.domElement.clientHeight), o = new h.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw)), a = new h.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    this.panOffset.addScaledVector(o, -t * e), this.panOffset.addScaledVector(a, s * e * 1.4), this.followHero = !1;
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
    const s = Fu(t);
    if (!s) return !1;
    this.targetYaw = this.camYaw = s.yaw, this.setZoom(s.zoom), this.followHero = s.follow, this.panOffset.set(s.follow ? 0 : s.panX, 0, s.follow ? 0 : s.panZ);
    const e = this.engine.state.hero;
    return this.camTarget.set(e.x + this.panOffset.x, 0, e.y + this.panOffset.z), !0;
  }
  recenter(t = !1) {
    this.followHero = !0, this.panOffset.set(0, 0, 0);
    const s = this.engine.state.hero;
    t && this.camTarget.set(s.x, 0, s.y);
  }
  setCoopOverlay(t, s, e, o, a) {
    this.inMatch = a !== void 0;
    const n = /* @__PURE__ */ new Set();
    for (const u of t) {
      if (u.dead) continue;
      n.add(u.id), this.allyWeapons.set(u.id, u.equipment?.weapon ?? null);
      let p = this.allyVisuals.get(u.id);
      const w = a === void 0 ? u.equipment : void 0, M = uo(w);
      p && (p.kind !== u.heroClass || p.gearSig !== M) && (this.actorsGroup.remove(p.root), kt(p.root), this.allyVisuals.delete(u.id), p = void 0);
      const S = a !== void 0 && (u.team ?? 0) !== a;
      if (p) {
        const P = this.actorPositions.get(u.id);
        this.snapAlliesOnNextOverlay ? (P.curX = P.targetX = u.x, P.curZ = P.targetZ = u.y, p.root.position.set(u.x, 0, u.y)) : (P.targetX = u.x, P.targetZ = u.y);
      } else {
        p = ss(u.heroClass, w && M !== "::" ? { weapon: null, armor: null, head: w.head, hands: w.hands, feet: w.feet } : void 0), p.kind = u.heroClass, p.gearSig = M;
        const P = le("ally", new h.Color(S ? "#ef4444" : u.color), S ? 0.56 : 0.48, 0.9);
        P.rotation.x = -Math.PI / 2, P.position.y = 0.035, p.root.add(P);
        const y = document.createElement("canvas");
        y.width = 256, y.height = 64;
        const f = y.getContext("2d"), v = `${S ? "⚔ " : ""}${u.playerName.slice(0, 14)}`;
        f.font = '600 24px Georgia, "Times New Roman", serif';
        const W = Math.min(200, f.measureText(v).width) + 46, g = 128 - W / 2;
        f.fillStyle = "rgba(10, 9, 8, 0.66)", f.beginPath(), f.roundRect(g, 14, W, 34, 8), f.fill(), f.fillStyle = S ? "#ef4444" : u.color, f.globalAlpha = 0.9, f.fillRect(g + 10, 44, W - 20, 2), f.beginPath(), f.arc(g + 16, 31, 5, 0, Math.PI * 2), f.fill(), f.globalAlpha = 1, f.fillStyle = "#ede4d3", f.textAlign = "left", f.textBaseline = "middle", f.fillText(v, g + 28, 31, 200);
        const I = Na(new h.CanvasTexture(y));
        I.colorSpace = h.SRGBColorSpace;
        const C = new h.Sprite(new h.SpriteMaterial({ map: I, transparent: !0, depthTest: !1 }));
        C.position.set(0, 1.34, 0), C.scale.set(1, 0.25, 1), p.root.add(C), this.actorsGroup.add(p.root), this.allyVisuals.set(u.id, p), this.actorPositions.set(u.id, { curX: u.x, curZ: u.y, targetX: u.x, targetZ: u.y }), p.root.position.set(u.x, 0, u.y);
      }
      if (p.root.userData.downed = !!u.downed, p.body.rotation.z = u.downed ? Math.PI / 2.2 : 0, vi(p.root, u.downed ? [] : u.statuses), p.statusRing) {
        const P = this.getPrimaryStatusColor(u.statuses);
        p.statusRing.visible = P !== null && !u.downed, P !== null && p.statusRing.material.color.setHex(P);
      }
    }
    for (const [u, p] of this.allyVisuals.entries())
      n.has(u) || (this.actorsGroup.remove(p.root), kt(p.root), this.allyVisuals.delete(u), this.actorPositions.delete(u));
    this.clearGroup(this.coopGroup);
    const r = /* @__PURE__ */ new Map(), l = this.engine.state.hero;
    r.set(l.id, { x: l.x, y: l.y, color: "#38bdf8" });
    for (const u of t)
      r.set(u.id, { x: u.x, y: u.y, color: u.color });
    for (const u of Object.values(s)) {
      if (u.targetX === void 0 || u.targetY === void 0) continue;
      const p = u.confirmed ? 4906624 : 16436245, w = new h.Mesh(
        new h.RingGeometry(0.24, 0.36, 16),
        new h.MeshBasicMaterial({ color: p, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.85 })
      );
      w.rotation.x = -Math.PI / 2, w.position.set(u.targetX, 0.08, u.targetY), this.coopGroup.add(w);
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
        ], P = new h.QuadraticBezierCurve3(S[0], S[1], S[2]), y = new h.BufferGeometry().setFromPoints(P.getPoints(12)), f = new h.LineBasicMaterial({ color: p, transparent: !0, opacity: 0.85 });
        this.coopGroup.add(new h.Line(y, f));
        const v = new h.Mesh(
          new h.ConeGeometry(0.11, 0.24, 6),
          new h.MeshBasicMaterial({ color: p })
        );
        v.position.set(u.targetX, 0.22, u.targetY);
        const A = Math.atan2(u.targetX - M.x, u.targetY - M.y);
        v.rotation.x = Math.PI / 2, v.rotation.z = -A, this.coopGroup.add(v);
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
    for (const u of e) {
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
    for (const s of t) {
      if (s.kind === "hearth") {
        const e = new h.Mesh(
          new h.ConeGeometry(0.28, 0.9, 12, 1, !0),
          new h.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.85, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
        );
        e.position.set(s.x, 0.55, s.y), e.userData.baseY = 0.55, this.matchGroup.add(e), this.matchSpin.push(e);
        const o = new h.Mesh(
          new h.CircleGeometry(1.1, 24),
          new h.MeshBasicMaterial({ color: 16747546, transparent: !0, opacity: 0.3, depthWrite: !1 })
        );
        o.rotation.x = -Math.PI / 2, o.position.set(s.x, 0.03, s.y), this.matchGroup.add(o);
        continue;
      }
      if (s.kind === "relic") {
        const e = s.value ?? 1, o = e >= 10 ? 0.32 : e >= 6 ? 0.26 : e >= 3 ? 0.2 : 0.15, a = e >= 10 ? 16436245 : e >= 6 ? 16738877 : e >= 3 ? 16765286 : 13218686, n = new h.Mesh(
          new h.OctahedronGeometry(o, 0),
          new h.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: e >= 3 ? 0.9 : 0.55, roughness: 0.3, metalness: 0.6 })
        );
        n.position.set(s.x, 0.42, s.y), n.userData.baseY = 0.42, this.matchGroup.add(n), this.matchSpin.push(n);
        const r = new h.Mesh(
          new h.CircleGeometry(o * 2.2, 18),
          new h.MeshBasicMaterial({ color: a, transparent: !0, opacity: 0.28, depthWrite: !1 })
        );
        r.rotation.x = -Math.PI / 2, r.position.set(s.x, 0.03, s.y), this.matchGroup.add(r);
      } else {
        const e = s.open ? 3003583 : 12131356, o = new h.Mesh(
          new h.RingGeometry(0.32, 0.46, 24),
          new h.MeshBasicMaterial({ color: e, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.85, depthWrite: !1 })
        );
        o.rotation.x = -Math.PI / 2, o.position.set(s.x, 0.04, s.y), this.matchGroup.add(o);
        const a = new h.Mesh(
          new h.CylinderGeometry(0.3, 0.38, 1.8, 16, 1, !0),
          new h.MeshBasicMaterial({ color: e, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: s.open ? 0.22 : 0.1, depthWrite: !1 })
        );
        a.position.set(s.x, 0.9, s.y), this.matchGroup.add(a);
      }
    }
    this.poke();
  }
  /** The Last Flame: shroud the dark tiles, and lay a pulsing red film on those the dark takes next. */
  setFlameZones(t, s, e) {
    let o = 0;
    for (const r of s) o = (o + r * 31) % 1000003;
    for (const r of e) o = (o + r * 17) % 1000003;
    const a = `${t}|${s.length}|${e.length}|${o}`;
    if (a === this.flameKey) return;
    this.flameKey = a, this.clearGroup(this.flameGroup), this.flameWarn = null;
    const n = (r, l, c, d) => {
      if (!r.length) return null;
      const u = new h.PlaneGeometry(1, 1);
      u.rotateX(-Math.PI / 2);
      const p = new h.InstancedMesh(u, new h.MeshBasicMaterial({ color: l, transparent: !0, opacity: c, depthWrite: !1 }), r.length), w = new h.Matrix4();
      return r.forEach((M, S) => {
        w.makeTranslation(M % t, d, Math.floor(M / t)), p.setMatrixAt(S, w);
      }), p.instanceMatrix.needsUpdate = !0, p.renderOrder = 3, this.flameGroup.add(p), p;
    };
    n(s, 328458, 0.72, 0.06), this.flameWarn = n(e, 14427686, 0.3, 0.05), this.poke();
  }
  /** Enter/leave aiming (App's target mode). Presentation only; App still validates and dispatches the tap. */
  setTargeting(t) {
    this.targeting = t, this.clearGroup(this.aimGroup), this.aimKey = "", this.lastHoverSig = "", this.refreshTargeting(), this.showHover(this.hoverTile), this.poke();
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
    const s = this.engine.getFloor(), e = this.engine.state.hero, o = s.enemies.filter((a) => a.hp > 0 && !a.isAlly && s.tiles[a.y * s.width + a.x]?.visible);
    return t.kind === "enemy" ? [...jn(s, e, t.range ?? 1, o), ...this.aimRivals.filter((a) => !Hs(s, e, t.range ?? 1, a.x, a.y))] : t.kind === "adjacent" ? t.kicks ?? [...o, ...this.aimRivals].filter((a) => Math.max(Math.abs(a.x - e.x), Math.abs(a.y - e.y)) === 1) : [...o, ...this.aimRivals];
  }
  refreshTargeting() {
    if (this.clearGroup(this.targetingGroup), !this.targeting) return;
    if (this.targeting.kind !== "line") {
      const e = this.engine.getFloor(), o = this.engine.state.hero;
      for (const { x: a, y: n } of Vu(e, o, this.targeting)) {
        const r = me("hover", 13214826, 0.94, 0.22);
        r.rotation.x = -Math.PI / 2, r.position.set(a, 0.043, n), r.userData.rangeRing = !0, this.targetingGroup.add(r);
      }
    }
    const t = this.engine.getFloor(), s = this.engine.state.hero;
    if (this.targeting.strikesKegs)
      for (const e of t.barrels ?? []) {
        if (!e.intact || e.kind !== "explosive" || !Xn(t, s, e)) continue;
        const o = le("target", 16750405, 0.49, 0.95);
        o.rotation.x = -Math.PI / 2, o.position.set(e.x, 0.06, e.y), this.targetingGroup.add(o);
      }
    for (const e of this.aimTargets()) {
      const o = !this.inMatch && this.targeting.kind === "enemy" && "hp" in e && Yn(t, s, e, { surprise: Kn(t, s, e) }).active, a = le("target", o ? 16498468 : 13214826, e.isBoss ? 0.7 : 0.44, o ? 0.9 : 0.6);
      if (a.rotation.x = -Math.PI / 2, a.position.set(e.x, 0.05, e.y), this.targetingGroup.add(a), this.targeting.kind === "line") continue;
      const n = this.targeting.kicks?.find((c) => c.x === e.x && c.y === e.y)?.outcome;
      if (n && n.kind !== "unknown" && n.kind !== "heavy") {
        const c = n.kind === "open" ? 15851444 : 16750405, d = me(n.kind === "open" ? "hover" : "aoe", c, 0.9, 0.85);
        d.rotation.x = -Math.PI / 2, d.position.set(n.x, 0.047, n.y), this.targetingGroup.add(d);
        const u = n.x - e.x, p = n.y - e.y, w = Math.hypot(u, p);
        if (w > 0) {
          const M = new h.Group();
          M.position.set(e.x, 0.19, e.y), M.rotation.y = Math.atan2(u, p);
          const S = new h.MeshBasicMaterial({ color: c, depthTest: !1, transparent: !0, opacity: 0.95 }), P = new h.Mesh(new h.BoxGeometry(0.07, 0.04, w - 0.65), S);
          P.position.z = w / 2;
          const y = new h.Mesh(new h.ConeGeometry(0.15, 0.29, 6), S);
          y.rotation.x = Math.PI / 2, y.position.z = w - 0.2, M.add(P, y), this.targetingGroup.add(M);
        }
      }
      const r = le("target", o ? 16639626 : 15255946, e.isBoss ? 0.7 : 0.44, o ? 0.58 : 0.35), l = r.material;
      l.depthTest = !1, r.renderOrder = 20, r.rotation.x = -Math.PI / 2, r.position.set(e.x, 0.06, e.y), this.targetingGroup.add(r);
    }
  }
  /**
   * While aiming, a tap near a legal target takes it even when a wall or another model covers that spot (the ground
   * under the pointer is often a tile behind the wall). Measured in screen pixels against the foe's standing height.
   */
  snapAim(t, s, e) {
    const o = this.targeting;
    if (!o) return null;
    const a = this.engine.getFloor();
    if (o.kind === "line" && e) {
      const u = a.tiles[e.y * a.width + e.x];
      if (u && !je(u.type) && u.explored) return null;
    }
    const n = this.renderer.domElement.getBoundingClientRect(), r = t - n.left, l = s - n.top, c = (u, p, w) => {
      const M = new h.Vector3(u, p, w).project(this.viewCam);
      return { x: (M.x + 1) / 2 * n.width, y: (1 - M.y) / 2 * n.height };
    };
    let d = null;
    for (const u of this.aimTargets()) {
      const p = c(u.x, 0, u.y), w = c(u.x, 1.1 * (u.scale ?? 1), u.y), M = c(u.x + 0.5, 0, u.y), S = Math.max(30, Math.hypot(M.x - p.x, M.y - p.y) * (u.isBoss ? 1.4 : 0.9)), P = Wu(r, l, p.x, p.y, w.x, w.y);
      P <= S && (!d || P < d.d) && (d = { x: u.x, y: u.y, d: P });
    }
    return d ? { x: d.x, y: d.y } : null;
  }
  /** The nearest awake foe in sight, within `reach` tiles. */
  nearestThreat(t, s, e = 2) {
    const o = this.engine.getFloor();
    let a = null, n = e + 0.6;
    for (const r of o.enemies) {
      if (r.hp <= 0 || r.isAlly || r.aiState !== "hunting" || !o.tiles[r.y * o.width + r.x]?.visible) continue;
      const l = Math.max(Math.abs(r.x - t), Math.abs(r.y - s));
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
    const s = this.engine.getFloor(), e = s.enemies.find((o) => o.x === t.x && o.y === t.y && o.hp > 0 && !o.isAlly && s.tiles[o.y * s.width + o.x]?.visible) ?? this.aimRivals.find((o) => o.x === t.x && o.y === t.y);
    e ? (this.hoverTarget.visible = !0, this.hoverTarget.position.set(e.x, 0.05, e.y), this.hoverTarget.scale.setScalar("isBoss" in e && e.isBoss ? 1.6 : 1), this.hoverMarker.visible = !1) : (this.hoverTarget.visible = !1, this.hoverMarker.visible = !0, this.hoverMarker.position.set(t.x, 0.04, t.y)), this.updateAim(t);
  }
  /** The aim preview: flight pips + blast targets for throws/wands, or secondary splash targets for weapon arts. */
  updateAim(t) {
    const s = this.targeting, e = this.engine.state.hero, o = qn(e.equipment.weapon) ?? "sword", a = s && (s.kind === "line" || s.kind === "enemy") ? `${s.kind}:${o}|${e.x},${e.y}>${t.x},${t.y}|${s.aoe ?? 0}` : "";
    if (a === this.aimKey || (this.aimKey = a, this.clearGroup(this.aimGroup), !s || t.x === e.x && t.y === e.y)) return;
    const n = this.engine.getFloor();
    if (s.kind === "enemy") {
      const M = n.enemies.find((P) => P.x === t.x && P.y === t.y && P.hp > 0 && !P.isAlly);
      if (!M || Hs(n, e, s.range ?? 1, t.x, t.y) !== null) return;
      const S = [];
      if (o === "sword") {
        for (const P of n.enemies)
          if (!(P.id === M.id || P.hp <= 0 || P.isAlly) && Math.max(Math.abs(P.x - e.x), Math.abs(P.y - e.y)) <= 1 && Hs(n, e, 1, P.x, P.y) === null && (S.push(P), S.length >= 2))
            break;
      } else if (o === "spear" && Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) === 2) {
        const P = e.x + Math.sign(t.x - e.x), y = e.y + Math.sign(t.y - e.y), f = n.enemies.find((v) => v.x === P && v.y === y && v.hp > 0 && !v.isAlly && v.id !== M.id);
        f && S.push(f);
      }
      for (const P of S) {
        const y = le("target", 16498468, P.isBoss ? 0.68 : 0.44, 0.85);
        y.rotation.x = -Math.PI / 2, y.position.set(P.x, 0.056, P.y), this.aimGroup.add(y);
      }
      return;
    }
    if (s.kind !== "line") return;
    const r = qa(e.x, e.y, t.x, t.y);
    let l = { x: e.x, y: e.y };
    for (let M = 1; M < r.length; M++) {
      const S = r[M], P = n.tiles[S.y * n.width + S.x];
      if (!P?.visible) return;
      if (Qn(P) || (l = S, n.enemies.some((y) => y.x === S.x && y.y === S.y && y.hp > 0) || this.aimRivals.some((y) => y.x === S.x && y.y === S.y))) break;
    }
    const c = 15391152;
    for (let M = 1; M < r.length; M++) {
      const S = r[M];
      if (l.x === e.x && l.y === e.y || S.x === l.x && S.y === l.y) break;
      const P = me("aim", c, 0.42, 0.55);
      P.rotation.x = -Math.PI / 2, P.position.set(S.x, 0.045, S.y), this.aimGroup.add(P);
    }
    const d = s.strikesKegs && l.x === t.x && l.y === t.y ? Zn(n, l.x, l.y) : [], u = Math.max(s.aoe ?? 0, d.length ? 1 : 0), p = [], w = /* @__PURE__ */ new Set();
    for (const M of d.length ? d : [l]) {
      const S = M.x === l.x && M.y === l.y ? u : 1;
      for (let P = M.y - S; P <= M.y + S; P++)
        for (let y = M.x - S; y <= M.x + S; y++) {
          if (y < 0 || P < 0 || y >= n.width || P >= n.height) continue;
          const f = P * n.width + y, v = n.tiles[f];
          if (!v?.visible || je(v.type) || w.has(f)) continue;
          w.add(f);
          const A = u > 0 && (s.hurtsYou || d.length > 0) && y === e.x && P === e.y, W = me(u > 0 ? "aoe" : "hover", A ? 15680580 : u > 0 ? 11132159 : 15851444, 0.96, u > 0 ? 0.95 : 0.8);
          u > 0 && !A && p.push({ x: y, y: P }), W.rotation.x = -Math.PI / 2, W.position.set(y, 0.046, P), this.aimGroup.add(W);
        }
    }
    if (p.length) {
      const M = new h.InstancedMesh(new h.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new h.MeshBasicMaterial({ color: 8176885, transparent: !0, opacity: 0.2, depthWrite: !1 }), p.length);
      p.forEach((S, P) => M.setMatrixAt(P, new h.Matrix4().makeTranslation(S.x, 0.044, S.y))), M.instanceMatrix.needsUpdate = !0, M.frustumCulled = !1, this.aimGroup.add(M);
    }
    if (u > 0) {
      const M = me("hover", 15851444, 0.96, 0.8);
      M.rotation.x = -Math.PI / 2, M.position.set(l.x, 0.048, l.y), this.aimGroup.add(M);
      for (const S of [...n.enemies.filter((P) => P.hp > 0 && !P.isAlly), ...this.aimRivals]) {
        const P = n.tiles[S.y * n.width + S.x];
        if (!(!P?.visible || je(P.type)) && w.has(S.y * n.width + S.x)) {
          const y = le("target", 15680580, "isBoss" in S && S.isBoss ? 0.72 : 0.48, 0.92);
          y.rotation.x = -Math.PI / 2, y.position.set(S.x, 0.056, S.y), this.aimGroup.add(y);
        }
      }
    }
  }
  /** #2596: Highlight a newly spotted enemy when auto-walk is interrupted. */
  highlightInterruptedTarget(t, s, e = "!") {
    const o = this.floorGlow(t, s, 15680580, 0.72, 0);
    this.transientFx.push({ mesh: o, age: 0, life: 1.4, kind: "glow", peak: 0.85 }), this.addFloater(e, "#f87171", t, 1.35, s, 1.15, "hurt"), this.poke();
  }
  setPreviewPath(t) {
    if (this.previewPath = t, this.lastHoverSig = "", this.pathMarkers?.length)
      for (const a of this.pathMarkers)
        a !== this.previewStepInst && a !== this.previewDestMesh && (this.overlayGroup.remove(a), kt(a));
    const s = t.length === 0 ? "" : t.map((a) => `${a.x},${a.y}`).join(";");
    if (s === this.previewPathSig && this.previewDestMesh && t.length > 0) {
      this.pathMarkers = [], this.previewStepInst && t.length > 1 && this.pathMarkers.push(this.previewStepInst), this.pathMarkers.push(this.previewDestMesh);
      return;
    }
    if (this.previewPathSig = s, this.pathMarkers = [], t.length === 0) {
      this.previewStepInst && (this.previewStepInst.count = 0, this.previewStepInst.visible = !1), this.previewDestMesh && (this.previewDestMesh.visible = !1);
      return;
    }
    const e = t.length - 1;
    if (e > 0) {
      const a = Math.max(64, e);
      if (!this.previewStepInst || this.previewStepInst.instanceMatrix.count < e) {
        this.previewStepInst && (this.overlayGroup.remove(this.previewStepInst), this.previewStepInst.dispose()), this.previewStepGeo.userData.shared = !0, this.previewStepMat.userData.shared = !0;
        const r = new h.InstancedMesh(this.previewStepGeo, this.previewStepMat, a);
        r.frustumCulled = !1, r.instanceMatrix.setUsage(h.DynamicDrawUsage), this.previewStepInst = r;
      }
      this.previewStepInst.parent !== this.overlayGroup && this.overlayGroup.add(this.previewStepInst);
      const n = new h.Matrix4().makeRotationX(-Math.PI / 2);
      for (let r = 0; r < e; r++) {
        const l = t[r];
        n.setPosition(l.x, 0.05, l.y), this.previewStepInst.setMatrixAt(r, n);
      }
      this.previewStepInst.count = e, this.previewStepInst.visible = !0, this.previewStepInst.instanceMatrix.needsUpdate = !0, this.pathMarkers.push(this.previewStepInst);
    } else this.previewStepInst && (this.previewStepInst.count = 0, this.previewStepInst.visible = !1);
    if (!this.previewDestMesh) {
      const a = le("target", 15851444, 0.36, 0.75);
      a.geometry.userData.shared = !0, a.material.userData.shared = !0, a.rotation.x = -Math.PI / 2, this.previewDestMesh = a;
    }
    this.previewDestMesh.parent !== this.overlayGroup && this.overlayGroup.add(this.previewDestMesh);
    const o = t[t.length - 1];
    this.previewDestMesh.position.set(o.x, 0.05, o.y), this.previewDestMesh.visible = !0, this.pathMarkers.push(this.previewDestMesh);
  }
  /** Default orthographic vertical frustum sized so rooms read well on desktop, landscape, and portrait phones. */
  defaultFrustumFor(t, s) {
    const e = t / Math.max(1, s);
    return t >= 1e3 && s >= 700 ? 9.5 : s < 500 && t > s * 1.5 ? 8 : e < 0.85 ? Math.min(18, Math.max(12.5, 8.2 / Math.max(0.42, e))) : 11.5;
  }
  handleResize() {
    this.poke();
    const t = Math.max(1, this.container.clientWidth), s = Math.max(1, this.container.clientHeight), e = t / s, o = this.frustumSize * this.camModeZoom;
    this.camera.left = -o * e / 2, this.camera.right = o * e / 2, this.camera.top = o / 2, this.camera.bottom = -o / 2;
    const a = Math.max(-s * 0.15, Math.min(s * 0.15, (this.hudInsetBottom - this.hudInsetTop) / 2));
    Math.abs(a) >= 2 ? this.camera.setViewOffset(t, s, 0, Math.round(a), t, s) : this.camera.clearViewOffset(), this.camera.updateProjectionMatrix(), this.renderer.setSize(t, s), this.postEnabled && (this.composer.setPixelRatio(this.renderer.getPixelRatio()), this.composer.setSize(t, s));
  }
  bindEvents() {
    const t = this.renderer.domElement;
    t.style.touchAction = "none", t.addEventListener("contextmenu", (s) => s.preventDefault()), t.addEventListener("pointerdown", (s) => {
      if (this.poke(), s.pointerType === "touch") {
        try {
          t.setPointerCapture(s.pointerId);
        } catch {
        }
        if (this.activeTouches.set(s.pointerId, { x: s.clientX, y: s.clientY }), this.activeTouches.size === 2) {
          this.pinchDrift = { x: 0, y: 0 }, this.pinchPanning = !1, this.pinchTwist = 0, this.pinchTwisting = !1, this.wasPinching = !0, this.dragMoved = !0;
          return;
        }
      }
      this.dragStart = { x: s.clientX, y: s.clientY }, this.dragMoved = !1, s.button === 2 ? this.dragging = "rotate" : s.button === 1 || s.button === 0 && s.shiftKey ? (this.dragging = "pan", this.followHero = !1) : this.dragging = "none";
    }), t.addEventListener("pointermove", (s) => {
      if (this.poke(), s.pointerType === "touch" && this.activeTouches.has(s.pointerId)) {
        const l = [...this.activeTouches.values()];
        if (this.activeTouches.set(s.pointerId, { x: s.clientX, y: s.clientY }), this.activeTouches.size === 2) {
          const c = [...this.activeTouches.values()], d = gc([l[0], l[1]], [c[0], c[1]]);
          this.pinchPanning ? this.panBy(d.dx, d.dy) : (this.pinchDrift.x += d.dx, this.pinchDrift.y += d.dy, Math.hypot(this.pinchDrift.x, this.pinchDrift.y) > 14 && (this.pinchPanning = !0, this.panBy(this.pinchDrift.x, this.pinchDrift.y))), d.zoomFactor !== 1 && this.setZoom(this.frustumSize * d.zoomFactor), this.pinchTwisting ? this.targetYaw += d.rotation : (this.pinchTwist += d.rotation, Math.abs(this.pinchTwist) > Bu && (this.pinchTwisting = !0, this.targetYaw += this.pinchTwist)), this.wasPinching = !0, this.dragMoved = !0;
          return;
        }
      }
      const e = s.clientX - this.dragStart.x, o = s.clientY - this.dragStart.y;
      if (Math.hypot(e, o) > 5 && (this.dragMoved = !0), this.dragging === "rotate") {
        this.targetYaw -= e * 8e-3, this.dragStart = { x: s.clientX, y: s.clientY };
        return;
      }
      if (this.dragging === "pan") {
        this.panBy(e, o), this.dragStart = { x: s.clientX, y: s.clientY };
        return;
      }
      const a = this.pickTile(s.clientX, s.clientY), n = this.targeting, r = a ? `${a.x},${a.y}|${this.engine.state.turn}|${this.builtDepth}|${n ? `${n.kind}:${n.range ?? 0}:${n.aoe ?? 0}` : ""}` : "";
      r !== this.lastHoverSig && (this.showHover(a), a && this.callbacks.onTileHover(a.x, a.y), this.lastHoverSig = r);
    }), t.addEventListener("pointerup", (s) => {
      if (this.poke(), s.pointerType === "touch" && (this.activeTouches.delete(s.pointerId), this.wasPinching)) {
        this.activeTouches.size === 0 && (this.wasPinching = !1), this.dragging = "none";
        return;
      }
      const e = this.dragging !== "none" && this.dragMoved;
      if (this.dragging = "none", e || s.pointerType === "mouse" && s.button !== 0 || s.shiftKey) return;
      const o = this.pickTile(s.clientX, s.clientY);
      o || this.callbacks.onTapNowhere?.(), o && this.callbacks.onTileClick(o.x, o.y);
    }), t.addEventListener("pointercancel", (s) => {
      this.activeTouches.delete(s.pointerId), this.activeTouches.size === 0 && (this.wasPinching = !1);
    }), t.addEventListener(
      "wheel",
      (s) => {
        s.preventDefault(), this.zoomBy(s.deltaY > 0 ? 1.1 : -1.1);
      },
      { passive: !1 }
    );
  }
  pickTile(t, s) {
    const e = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = (t - e.left) / e.width * 2 - 1, this.pointer.y = -((s - e.top) / e.height) * 2 + 1, this.raycaster.setFromCamera(this.pointer, this.viewCam);
    const o = this.raycaster.ray, a = new h.Vector3();
    if (!o.intersectPlane(this.groundPlane, a)) return null;
    const n = this.engine.getFloor(), r = Math.round(a.x), l = Math.round(a.z), c = r < 0 || l < 0 || r >= n.width || l >= n.height ? null : { x: r, y: l };
    if (this.targeting) {
      const u = this.snapAim(t, s, c);
      if (u) return u;
    }
    const d = Ou(n, o.origin, o.direction, this.engine.getVisibleEnemies(), this.wallCoords, this.wallScales);
    return d || c;
  }
  handleSimEvent(t) {
    this.poke(), this.batchOpen || (this.batchOpen = !0, queueMicrotask(() => {
      this.batchOpen = !1, this.batchAttacks = 0, this.batchDelay = 0;
    }));
    const s = this.engine.state.hero.id;
    if (t.type === "attack" && t.attackerId !== "hero" && t.attackerId !== s && !this.reduceMotion && this.animSpeed <= 2.5) {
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
  flushStaggered(t, s = !1) {
    for (; this.staggerQueue.length && (s || this.staggerQueue[0].due <= t); )
      this.applySimEvent(this.staggerQueue.shift().ev);
  }
  applySimEvent(t) {
    if (!mc(this.engine.getFloor(), t)) return;
    const s = this.blastWait(t);
    if (s > 0) {
      this.queueImpact(s + 0.01, void 0, () => this.applySimEvent(t));
      return;
    }
    switch (t.type) {
      case "floor_changed":
        this.clearKegRolls(), this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.clearGroup(this.fxGroup), this.projectiles.length = this.slashes.length = this.transientFx.length = this.floorSplats.length = 0, this.projectilePool.clear(), this.lightPool.clear();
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
        const e = (t.source || "").toLowerCase(), o = e.includes("bleed"), a = e.includes("poison") || e.includes("toxic") || e.includes("corros") || e.includes("caustic"), n = e.includes("burn") || e.includes("fire") || e.includes("lava");
        if (o || a || n || e.includes("trap") || e.includes("fall") || e.includes("starv")) {
          const l = t.targetId === this.engine.state.hero.id || t.targetId === "hero" ? this.heroVisual : this.enemyVisuals.get(t.targetId) ?? this.allyVisuals.get(t.targetId);
          l && (l.hitFlash = 0.85), o ? (this.addFloater(`-${t.amount}`, "#ef4444", t.x, 1.05, t.y, 0.9, "bleed"), it(this.pool, "bleed", { x: t.x, z: t.y }), (t.targetId === this.engine.state.hero.id || t.targetId === "hero") && this.triggerImpact(0.22, 0)) : a ? (this.addFloater(`-${t.amount}`, "#a3e635", t.x, 1.02, t.y, 0.9, "poison"), it(this.pool, "poison", { x: t.x, z: t.y, intensity: 0.65 })) : n ? (this.addFloater(`-${t.amount}`, "#fb923c", t.x, 1.02, t.y, 0.9, "burn"), it(this.pool, "fire", { x: t.x, z: t.y, intensity: 0.6 })) : (this.addFloater(`-${t.amount}`, "#f87171", t.x, 1, t.y, 1, "hurt"), this.spawnBurst(t.x, 0.45, t.y, 15680580, 6));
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
        const e = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), o = Gi(_s(e, t.style), this.animSpeed, this.reduceMotion);
        if (o === 0) break;
        const a = this.engine.state.hero;
        let n = 0;
        const r = t.actorId ? this.visualFor(t.actorId) : t.fromX === a.x && t.fromY === a.y ? this.heroVisual : void 0;
        if (r && (t.toX !== t.fromX || t.toY !== t.fromY)) {
          const P = t.toX - t.fromX, y = t.toY - t.fromY, f = Math.hypot(P, y) || 1, v = r !== this.heroVisual && !this.allyVisuals.has(t.actorId ?? ""), A = t.style === "arrow" ? "draw" : v ? po(r.kind ?? "", !0) : "flick", W = ve[A].duration / this.animSpeed;
          A === "draw" && (n = ve.draw.impactAt * W), r.lunge.t <= 0 && !this.reduceMotion && (r.lunge = { dx: P / f * ve[A].reach, dz: y / f * ve[A].reach, t: 1, style: A, speed: 1 / W }, r.missed = !1), r.aim = { yaw: Math.atan2(P, y), hold: Math.max(r.aim?.hold ?? 0, W + 0.12) };
        }
        const l = new h.Color(t.color).getHex(), c = this.projectilePool.acquire(l, t.style, S0()), d = t.style && t.style !== "arrow" && t.style !== "bolt";
        if (!c.getObjectByName("flightRibbon")) {
          if (t.style === "arrow" || t.style === "bolt") {
            const P = this.engine.state.hero.equipment.weapon?.enchant, y = Go(P, !1, !1), f = Ao(y);
            f.name = "flightRibbon", c.add(f);
          } else if (d) {
            const P = t.style === "shadow" || t.style === "corruption" ? 11032055 : l, y = Ao(P, 0.58, 0.095, 0.48);
            y.name = "flightRibbon", c.add(y);
          }
        }
        const u = this.getProjectileOrigin(r, t.fromX, t.fromY, t.toX, t.toY), p = new h.Vector3(t.toX, 0.4, t.toY);
        c.position.copy(u), c.lookAt(p), this.fxGroup.add(c);
        const w = t.style === "shadow" || t.style === "corruption" ? 8141549 : l, M = d ? this.floorGlow(u.x, u.z, w, 0.65, 0.52) : void 0, S = d && this.combatFlashes ? this.lightPool.spawn(u.x, u.y + 0.15, u.z, w, 1.35, 3.2, o + 0.12) : null;
        this.projectiles.push({
          mesh: c,
          from: u,
          to: p,
          t: -n / o,
          duration: o,
          color: l,
          trailAccum: 0,
          style: t.style,
          glow: M,
          light: S
        }), c.visible = n === 0, this.lastShot = { x: t.toX, y: t.toY, at: performance.now(), lands: n + o };
        break;
      }
      case "zap_fx": {
        const e = new h.Color(t.color).getHex(), o = this.getProjectileOrigin(this.heroVisual, t.fromX, t.fromY, t.toX, t.toY), a = new h.Vector3(t.toX, 0.4, t.toY), n = Math.hypot(t.toX - t.fromX, t.toY - t.fromY), r = t.wandKind === "wand_fireblast" ? "fire" : t.wandKind === "wand_frost" ? "frost" : t.wandKind === "wand_lightning" ? "lightning" : t.wandKind === "wand_corruption" || t.wandKind === "wand_hush" ? "shadow" : "arcane", l = Gi(_s(n, r), this.animSpeed, this.reduceMotion);
        if (t.wandKind === "wand_fireblast") {
          const c = Math.max(1, o.distanceTo(a)), d = new h.Mesh(
            new h.ConeGeometry(0.75, c, 10, 1, !0),
            new h.MeshBasicMaterial({ color: 16347926, transparent: !0, opacity: 0.55, side: h.DoubleSide, forceSinglePass: !0, depthWrite: !1, blending: h.AdditiveBlending })
          );
          d.position.copy(o).lerp(a, 0.5), d.lookAt(a), d.rotateX(-Math.PI / 2), d.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 0.36, kind: "cone" }), this.queueImpact(l, void 0, () => {
            mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "fire", { x: t.toX, z: t.toY, intensity: 1.35 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.65, t.toY, 16347926, 1.8, 3.8, 0.45));
          });
        } else if (t.wandKind === "wand_frost")
          this.queueImpact(l, void 0, () => {
            if (!mt(this.engine.getFloor(), t.toX, t.toY)) return;
            const c = new h.Mesh(
              new h.CircleGeometry(0.9, 12),
              new h.MeshBasicMaterial({ color: 12248829, transparent: !0, opacity: 0.6, depthWrite: !1 })
            );
            c.rotation.x = -Math.PI / 2, c.position.set(t.toX, 0.045, t.toY), this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: 1.2, kind: "patch" }), it(this.pool, "frost", { x: t.toX, z: t.toY, intensity: 1.6 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.55, t.toY, 3718648, 1.5, 3.4, 0.35);
          });
        else if (t.wandKind === "wand_corruption")
          this.queueImpact(l, void 0, () => {
            mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "shadow", { x: t.toX, z: t.toY, intensity: 1.6 }), this.spawnShockwaveRing(t.toX, t.toY, 11032055, 0.38), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 11032055, 1.4, 3.2, 0.35));
          });
        else if (t.wandKind === "wand_blast_wave")
          this.queueImpact(l, void 0, () => {
            mt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 14870768, 0.42), this.spawnBurst(t.toX, 0.35, t.toY, 13358561, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 14870768, 1.6, 3.5, 0.28));
          });
        else if (t.wandKind === "wand_tides" || t.wandKind === "wand_dawn" || t.wandKind === "wand_hush") {
          const c = t.wandKind;
          this.queueImpact(l, void 0, () => {
            mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, c === "wand_dawn" ? "holy" : c === "wand_tides" ? "frost" : "arcane", { x: t.toX, z: t.toY, color: e, intensity: c === "wand_hush" ? 0.7 : 1.3 }), (c === "wand_tides" || c === "wand_dawn") && this.spawnShockwaveRing(t.toX, t.toY, e, c === "wand_dawn" ? 1.1 : 0.7), c === "wand_dawn" && this.combatFlashes && this.lightPool.spawn(t.toX, 0.8, t.toY, e, 2, 4.5, 0.5));
          });
        } else if (t.wandKind === "wand_regrowth")
          this.queueImpact(l, void 0, () => {
            mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, "poison", { x: t.toX, z: t.toY, color: 2278750, intensity: 1.3 }), this.spawnBurst(t.toX, 0.45, t.toY, 12513892, 10));
          });
        else if (t.wandKind === "wand_warding")
          this.queueImpact(l, void 0, () => {
            mt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnShockwaveRing(t.toX, t.toY, 3003583, 0.55), it(this.pool, "arcane", { x: t.toX, z: t.toY, color: 3003583, intensity: 1.3 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 3003583, 1.4, 3.2, 0.38));
          });
        else if (t.wandKind === "wand_disintegration") {
          const c = Math.max(0.5, o.distanceTo(a)), d = new h.Mesh(
            new h.CylinderGeometry(0.08, 0.08, c, 8),
            new h.MeshBasicMaterial({ color: 15235577, transparent: !0, opacity: 0.9, depthWrite: !1, blending: h.AdditiveBlending })
          );
          d.position.copy(o).lerp(a, 0.5), d.lookAt(a), d.rotateX(Math.PI / 2), d.userData.effectPath = [t.fromX, t.fromY, t.toX, t.toY], this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 0.38, kind: "beam" }), this.queueImpact(l * 0.4, void 0, () => {
            mt(this.engine.getFloor(), t.toX, t.toY) && (this.spawnBurst(t.toX, 0.5, t.toY, 15235577, 14), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, 15235577, 1.6, 3.5, 0.32));
          });
        } else
          this.queueImpact(l, void 0, () => {
            mt(this.engine.getFloor(), t.toX, t.toY) && (it(this.pool, t.wandKind === "tome" ? "holy" : "arcane", { x: t.toX, z: t.toY, color: e, intensity: 1.2 }), this.combatFlashes && this.lightPool.spawn(t.toX, 0.6, t.toY, e, 1.4, 3.2, 0.32));
          });
        break;
      }
      case "lightning_arc": {
        const e = t.points, o = new h.Color(t.color).getHex();
        for (let a = 0; a < e.length - 1; a++) {
          const n = new h.Vector3(e[a].x, 0.55, e[a].y), r = new h.Vector3(e[a + 1].x, 0.55, e[a + 1].y), l = [n], c = 5;
          for (let f = 1; f < c; f++) {
            const v = n.clone().lerp(r, f / c);
            v.x += (Math.random() - 0.5) * 0.28, v.y += (Math.random() - 0.5) * 0.2, v.z += (Math.random() - 0.5) * 0.28, l.push(v);
          }
          l.push(r);
          const d = new h.BufferGeometry().setFromPoints(l), u = new h.LineBasicMaterial({ color: o, transparent: !0, opacity: 1 }), p = new h.Line(d, u);
          p.userData.effectPath = [e[a].x, e[a].y, e[a + 1].x, e[a + 1].y], this.fxGroup.add(p), this.transientFx.push({ mesh: p, age: 0, life: 0.36, kind: "beam" });
          const w = l[Math.floor(l.length / 2)], M = w.clone().add(new h.Vector3((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.75)), S = w.clone().lerp(M, 0.5).add(new h.Vector3((Math.random() - 0.5) * 0.2, 0.08, (Math.random() - 0.5) * 0.2)), P = new h.BufferGeometry().setFromPoints([w, S, M]), y = new h.Line(P, new h.LineBasicMaterial({ color: 14742270, transparent: !0, opacity: 0.85 }));
          y.userData.effectPath = [e[a].x, e[a].y, e[a + 1].x, e[a + 1].y], this.fxGroup.add(y), this.transientFx.push({ mesh: y, age: 0, life: 0.24, kind: "beam" }), it(this.pool, "lightning", { x: e[a + 1].x, z: e[a + 1].y, intensity: 0.85 }), this.waterImpact(e[a + 1].x, e[a + 1].y, 0.6), this.combatFlashes && this.lightPool.spawn(e[a + 1].x, 0.75, e[a + 1].y, o, 1.7, 3.8, 0.22);
        }
        break;
      }
      case "enemy_alert": {
        const e = this.enemyVisuals.get(t.enemyId);
        e && e.alertSprite && (e.alertSprite.material.map = b0(t.state), e.alertSprite.material.needsUpdate = !0, e.alertSprite.visible = !0, e.alertKind = t.state, e.alertTimer = 1.6);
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
        for (let o = 0; o < e; o++) {
          const a = o / e * Math.PI * 2;
          this.pool.emit(
            t.x + Math.cos(a) * 0.2,
            0.2 + Math.random() * 0.8,
            t.y + Math.sin(a) * 0.2,
            Math.cos(a) * 0.3,
            0.35 + Math.random() * 0.4,
            Math.sin(a) * 0.3,
            o % 5 === 0 ? 13095678 : 1775656,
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
        const e = new h.Color(Jn[t.theme].color).getHex();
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
      case "barrel_rolled": {
        if (this.reduceMotion) break;
        const e = il(t.kind);
        this.fxGroup.add(e), this.kegRolls.push({ ...sl(t, this.animSpeed), mesh: e, key: `barrel:${t.toX},${t.toY}` }), Fo(e, this.kegRolls[this.kegRolls.length - 1]);
        break;
      }
      case "level_up": {
        this.addFloater(`Level ${t.level}`, "#facc15", t.x, 1.35, t.y, 1.25, "level"), t.statsText && this.addFloater(t.statsText, "#fef08a", t.x, 1.05, t.y), this.spawnRune(t.x, t.y, 15909997, 1.25, 1.9, 0.12, [0.35, 1.25], 0.85), this.spawnRune(t.x, t.y, 16769696, 0.62, 1.6, -0.22, [0.2, 0.95], 0.7);
        const e = this.floorGlow(t.x, t.y, 16103746, 1.9, 0);
        this.transientFx.push({ mesh: e, age: 0, life: 1.8, kind: "glow", peak: 0.55, grow: [0.6, 1.15] });
        const o = new h.Group();
        o.position.set(t.x, 0, t.y), this.fxGroup.add(o), this.transientFx.push({ mesh: o, age: 0, life: 1.2, kind: "embers", color: 16103746, left: this.reduceMotion ? 10 : 34 }), this.levelGlow = 1;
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
        const e = t.wx + (t.x - t.wx) * 0.7, o = t.wy + (t.y - t.wy) * 0.7;
        this.glowPulse(e, 1.08, o, 16757575, 1.1), it(this.pool, "sconceSparks", { x: e, z: o });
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
        const o = t.rarity ?? 0, a = [15129803, 6280074, 6990335, 12946687, 16105546, 16743001][Math.min(5, o)], n = e ? 15978356 : a;
        it(this.pool, "pickupGlint", { x: t.x, z: t.y, color: n, intensity: e ? 1.2 : 0.8 + Math.max(0, o - 1) * 0.3 }), this.glowPulse(t.x, 0.3, t.y, n, 0.35 + Math.max(0, o - 1) * 0.12), o >= 2 && !e && (o >= 4 && this.spawnShockwaveRing(t.x, t.y, n, 0.5), this.addFloater(["", "", "Rare!", "Epic!", "Legendary!", "Mythic!"][o], `#${n.toString(16).padStart(6, "0")}`, t.x, 1.1, t.y, o >= 4 ? 1.1 : 0.9));
        break;
      }
      case "trap_triggered": {
        const o = { poison_dart: 8037194, fire: 15764028, alarm: 15123306, chilling: 10473702, toxic_vent: 7049018, gripping: 9141082 }[t.kind] ?? 13358561;
        this.spawnShockwaveRing(t.x, t.y, o, 0.35), this.dustPuff(t.x, t.y, 6), t.kind === "fire" ? it(this.pool, "trapFlames", { x: t.x, z: t.y, color: o }) : t.kind === "toxic_vent" ? it(this.pool, "trapFumes", { x: t.x, z: t.y, color: o }) : t.kind === "chilling" ? it(this.pool, "trapChill", { x: t.x, z: t.y, color: o }) : t.kind === "alarm" ? this.glowPulse(t.x, 0.6, t.y, o, 0.7) : it(this.pool, "trapSparks", { x: t.x, z: t.y, color: o }), this.triggerImpact(0.18, 0);
        break;
      }
      case "status_applied": {
        const e = x0(t.kind);
        if (!e) break;
        if (!this.floaters.some((a) => a.text === e.text && a.age < 0.6 && Math.abs(a.worldX - t.x) < 0.5 && Math.abs(a.worldZ - t.y) < 0.5) && (this.addFloater(e.text, e.color, t.x, 1.25, t.y, 0.72), !this.reduceMotion)) {
          const a = new h.Color(e.color).getHex(), n = this.particleQuality === "low" ? 0.35 : 0.7;
          t.kind === "burning" ? it(this.pool, "fire", { x: t.x, z: t.y, intensity: n }) : t.kind === "poison" || t.kind === "corrosion" ? it(this.pool, "poison", { x: t.x, z: t.y, intensity: n }) : t.kind === "paralysis" ? it(this.pool, "lightning", { x: t.x, z: t.y, intensity: n }) : t.kind === "slow" ? it(this.pool, "frost", { x: t.x, z: t.y, intensity: n }) : t.kind === "shielding" || t.kind === "magic_immunity" ? it(this.pool, "arcane", { x: t.x, z: t.y, intensity: n }) : t.kind === "invisibility" || t.kind === "terror" || t.kind === "blindness" ? it(this.pool, "shadow", { x: t.x, z: t.y, intensity: n }) : t.kind === "healing" ? it(this.pool, "holy", { x: t.x, z: t.y, intensity: n }) : t.kind === "bleeding" ? it(this.pool, "bleed", { x: t.x, z: t.y, y: -0.1, color: 10369076, intensity: this.particleQuality === "low" ? 0.5 : 0.85, scale: 0.7 }) : it(this.pool, "statusWisps", { x: t.x, z: t.y, color: a, intensity: this.particleQuality === "low" ? 0.5 : 1 });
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
  /** Seconds this event must wait for the rolling keg that causes it: the bang, and what it does to whoever stands there. */
  blastWait(t) {
    if (t.type !== "explosion" && t.type !== "damage" && t.type !== "death" && t.type !== "status_applied") return 0;
    let s = 0;
    for (const e of this.kegRolls)
      e.blasts.some((o) => tr(o.x, o.y, t.x, t.y) <= 1) && (s = Math.max(s, e.duration - e.age), t.type === "explosion" && e.blasts.push({ x: t.x, y: t.y }));
    return s;
  }
  tickKegRolls(t) {
    this.kegRolls.length && (this.shadowDirty = !0, this.kegRolls = this.kegRolls.filter((s) => {
      s.age += t;
      const e = this.propMap.get(s.key)?.obj, o = s.age >= s.duration;
      return e && (e.visible = o), o ? (this.fxGroup.remove(s.mesh), kt(s.mesh), !1) : (Fo(s.mesh, s), !0);
    }));
  }
  clearKegRolls() {
    this.tickKegRolls(1 / 0);
  }
  queueImpact(t, s, e) {
    this.pendingImpacts.enqueue(t, s, e);
  }
  /** Schedule presentation audio on the same clock as the visible strike. */
  scheduleAttackCue(t, s, e) {
    this.queueImpact(t, e, s);
  }
  /** When this attack's swing starts and its result shows, after its place in the exchange and any shot in the air. */
  attackTiming(t, s, e, o) {
    const a = performance.now();
    if (e) {
      const c = this.lastShot, d = a - c.at < 40 && Math.abs(c.x - t.x) < 0.5 && Math.abs(c.y - t.y) < 0.5;
      return { start: 0, from: 0, swingDelay: o.swingDelay, impactDelay: d ? c.lands : o.impactDelay };
    }
    const n = this.attackSequence.slotFor(t, a, this.animSpeed, this.reduceMotion || this.animSpeed > 2.5), r = n.again && n.delay > 0 ? ve[s].impactAt * 0.72 : 0, l = r * ve[s].duration / this.animSpeed;
    return { start: n.delay + l, from: r, swingDelay: o.swingDelay + n.delay, impactDelay: o.impactDelay + n.delay };
  }
  impactDueFor(t) {
    return this.pendingImpacts.remaining(t);
  }
  flushImpacts(t, s = !1) {
    this.pendingImpacts.flush(s);
  }
  /** A low puff of floor dust (sidesteps, whiffs, landings, doors). */
  dustPuff(t, s, e = 6, o = 9076592) {
    it(this.pool, "dust", { x: t, z: s, color: o, intensity: e / 6 });
  }
  visualFor(t) {
    const s = this.engine.state.hero.id;
    return t === "hero" || t === s ? this.heroVisual : this.allyVisuals.get(t) ?? this.enemyVisuals.get(t);
  }
  /** The authoritative tile of an actor (where the game says it is, not where its model has walked to yet). */
  tileOf(t, s) {
    const e = this.actorPositions.get(t === "hero" ? this.engine.state.hero.id : t);
    return e ? { x: e.targetX, z: e.targetZ } : s ? { x: s.root.position.x, z: s.root.position.z } : null;
  }
  isHeroId(t) {
    return t === "hero" || t === this.engine.state.hero.id || this.allyVisuals.has(t);
  }
  /** Resolve the world-space wand tip / bow nock / caster hand for projectile origination. */
  getProjectileOrigin(t, s, e, o, a) {
    if (t) {
      const n = o - s, r = a - e;
      (Math.abs(n) > 0.01 || Math.abs(r) > 0.01) && (t.body.rotation.y = Math.atan2(n, r)), t.root.updateMatrixWorld(!0);
      const l = t.body.getObjectByName("projectileTip") ?? t.body.getObjectByName("handTip");
      if (l) {
        const c = new h.Vector3();
        if (l.getWorldPosition(c), Number.isFinite(c.x) && Number.isFinite(c.y) && Number.isFinite(c.z))
          return c;
      }
      return new h.Vector3(t.root.position.x, t.root.position.y + 0.58, t.root.position.z);
    }
    return new h.Vector3(s, 0.58, e);
  }
  moveFor(t, s) {
    if (this.isHeroId(t)) {
      const a = t === "hero" || t === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(t) ?? null;
      if (!a && !s) return "unarmed";
      const n = /bow/i.test(a?.templateId ?? "");
      return v0(vo(a).family, s, n);
    }
    const e = this.enemyVisuals.get(t)?.kind ?? this.engine.getFloor().enemies.find((o) => o.id === t)?.kind ?? "";
    return po(e, s);
  }
  /**
   * How an attack event will be shown (move, timing, what was struck), so the sound layer can voice the same swing
   * at the same strike frame. Read-only; safe to call before or after the renderer handles the event.
   */
  describeAttack(t) {
    const s = this.visualFor(t.attackerId), e = this.visualFor(t.defenderId), o = this.tileOf(t.attackerId, s), a = this.tileOf(t.defenderId, e) ?? { x: t.x, z: t.y }, n = o ? Math.hypot(a.x - o.x, a.z - o.z) : 1, r = n > 1.6, l = this.moveFor(t.attackerId, r), c = this.isHeroId(t.defenderId), d = To(t, { move: l, ranged: r, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: c, shielded: !1, projectileDuration: _s(n) }), u = this.attackTiming(t, l, r, d), p = !this.isHeroId(t.attackerId), w = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id, M = p ? null : w ? this.engine.state.hero.equipment.weapon ?? null : this.allyWeapons.get(t.attackerId) ?? null, S = p ? l === "bite" ? "natural" : l === "cast" ? "wand" : l === "draw" ? "bow" : l === "thrust" ? "spear" : l === "smash" ? "hammer" : "sword" : Wr(M?.templateId), P = c ? void 0 : this.engine.getFloor().enemies.find((A) => A.id === t.defenderId), y = c ? t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id ? this.engine.state.hero.hp : 1 : P?.hp ?? 1, f = t.hit && t.damage > 0 && y <= 0, v = M ? er(sr(M)) : 0;
    return {
      move: l,
      ranged: r,
      impactDelay: u.impactDelay,
      swingDelay: u.swingDelay,
      defenderMaterial: c ? "flesh" : Cs(e?.kind ?? P?.kind ?? ""),
      defenderIsHero: c,
      attackerIsEnemy: p,
      attackerKind: p ? s?.kind ?? "" : "",
      weaponCategory: S,
      upgradeLevel: M?.level ?? 0,
      rarityRank: v,
      isLegendary: v >= 4,
      enchant: M?.enchant,
      distance: n,
      killingBlow: f,
      defenderKind: c ? void 0 : e?.kind ?? P?.kind
    };
  }
  /**
   * One authoritative attack, shown as a move: the attacker turns to the target, winds up, strikes and recovers; the
   * outcome the server/engine decided (hit, crit, block, miss, dodge) appears at the strike frame, never before.
   * Presentation only: nothing here waits on or feeds back into the game.
   */
  showAttack(t) {
    const s = this.visualFor(t.attackerId), e = this.tileOf(t.attackerId, s), o = e && mt(this.engine.getFloor(), e.x, e.z) ? s : void 0, a = this.visualFor(t.defenderId), n = t.defenderId === "hero" || t.defenderId === this.engine.state.hero.id, r = this.isHeroId(t.defenderId), l = e, c = this.tileOf(t.defenderId, a) ?? { x: t.x, z: t.y };
    let d = 0, u = 0, p = 1;
    if (l) {
      const A = c.x - l.x, W = c.z - l.z;
      p = Math.hypot(A, W), p > 0.01 && (d = A / p, u = W / p);
    }
    const w = p > 1.6, M = this.moveFor(t.attackerId, w), S = ve[M], P = n && this.engine.state.hero.shield > 0, y = To(t, { move: M, ranged: w, speed: this.animSpeed, reducedMotion: this.reduceMotion, defenderIsHero: r, shielded: P, projectileDuration: _s(p) }), f = y.duration, v = this.attackTiming(t, M, w, y);
    if (o) {
      if (!this.reduceMotion) {
        const A = () => {
          o.lunge = { dx: d * S.reach, dz: u * S.reach, t: 1 - v.from, style: M, speed: 1 / f }, o.missed = !t.hit, o.jarred = !1;
        };
        v.start > 0 ? this.queueImpact(v.start, t.attackerId, A) : A();
      }
      if (o.aim = { yaw: Math.atan2(d, u), hold: v.start + f + 0.12 }, !w && !this.reduceMotion) {
        const W = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant;
        this.queueImpact(v.swingDelay, t.attackerId, () => {
          mt(this.engine.getFloor(), Math.round(o.root.position.x), Math.round(o.root.position.z)) && this.spawnTrail(o, d, u, M, y.outcome, r, W);
        });
      }
      if (o !== this.heroVisual && !this.allyVisuals.has(t.attackerId) && n && t.hit && t.damage > 0) {
        const A = o.root.position.x, W = o.root.position.z;
        this.queueImpact(v.impactDelay, void 0, () => {
          mt(this.engine.getFloor(), Math.round(A), Math.round(W)) && this.spawnShockwaveRing(A, W, 12080172, 0.3);
        });
      }
    }
    this.queueImpact(v.impactDelay, t.defenderId, () => this.showImpact(t, o, a, d, u, M, y.outcome, w, n));
  }
  showImpact(t, s, e, o, a, n, r, l, c) {
    if (!mt(this.engine.getFloor(), t.x, t.y)) return;
    const d = s ? this.tileOf(t.attackerId, s) : null;
    (!d || !mt(this.engine.getFloor(), d.x, d.z)) && (s = void 0, o = 0, a = 0), r !== "miss" && r !== "dodge" && this.waterImpact(t.x, t.y, r === "crit" ? 0.8 : r === "block" ? 0.35 : 0.5, o, a);
    const u = this.isHeroId(t.defenderId), w = t.attackerId === "hero" || t.attackerId === this.engine.state.hero.id ? this.engine.state.hero.equipment.weapon?.enchant : this.allyWeapons.get(t.attackerId)?.enchant, M = Qd(r), S = t.x - o * 0.28, P = t.y - a * 0.28;
    e && (!e.aim || e.aim.hold <= 0) && (e.aim = { yaw: Math.atan2(-o, -a), hold: 0.45 });
    const y = u ? "" : e?.kind ?? this.engine.getFloor().enemies.find((A) => A.id === t.defenderId)?.kind ?? "", f = u ? "flesh" : Cs(y), v = c ? this.engine.state.hero.maxHp : this.engine.getFloor().enemies.find((A) => A.id === t.defenderId)?.maxHp ?? 0;
    if (e && !u && !this.reduceMotion) {
      const A = r === "dodge" ? "miss" : r === "parry" ? "block" : r;
      e.react = { kind: A, t: 1, side: (Math.round(t.x * 3 + t.y) + t.defenderId.length) % 2 ? 1 : -1 };
    }
    if (s && !l && r === "block" && (s.jarred = !0), r === "hit" || r === "crit") {
      if (e) {
        e.hitFlash = 1;
        const g = Zd(t.damage, v, n, f, r === "crit"), I = f === "stone" || f === "metal" ? 0.55 : 1;
        e.flinch = { dx: o * g, dz: a * g, t: 1, speed: r === "crit" ? 2.4 : 4.6, stagger: (r === "crit" ? 1.45 : 1) * I }, e.lastHit = { x: o, z: a };
      }
      const A = xo(f), W = Math.round(A.count * (r === "crit" ? 1.6 : 1));
      if (this.combatParticles && A.shape === "spark") it(this.pool, "impactSparks", { x: S, z: P, dx: o, dz: a, color: A.color, intensity: W / 8 * this.combatParticleIntensity });
      else if (this.combatParticles && A.shape === "wisp") it(this.pool, "impactWisps", { x: t.x, z: t.y, color: A.color, intensity: W / 6 * this.combatParticleIntensity });
      else if (this.combatParticles && A.shape !== "spark" && A.shape !== "wisp") {
        const g = A.surface === "stone" ? "stoneImpact" : A.surface === "wood" ? "woodImpact" : A.surface === "crystal" ? "crystalImpact" : "impact";
        it(this.pool, g, { x: S, z: P, dx: o, dz: a, color: A.color, intensity: W / 8 * this.combatParticleIntensity });
      }
      if (this.combatParticles && !l && w) {
        const g = w === "blazing" ? "fire" : w === "chilling" ? "frost" : w === "shocking" ? "lightning" : w === "venomous" ? "poison" : w === "vampiric" ? "bleed" : w === "lucky" ? "holy" : null;
        g && it(this.pool, g, { x: S, z: P, dx: o, dz: a, intensity: 0.75 * this.combatParticleIntensity });
      }
      if ((A.shape === "blood" || A.shape === "splash") && this.spawnFloorSplat(t.x + o * 0.25, t.y + a * 0.25, A.shape === "splash" ? 4153130 : c ? 8001046 : 6231060), r === "crit") {
        this.combatParticles && it(this.pool, "critical", { x: S, y: 0.1, z: P, dx: o, dz: a, intensity: 0.55 * this.combatParticleIntensity }), this.spawnShockwaveRing(t.x, t.y, 16638023, 0.34), this.combatFlashes && this.lightPool.spawn(t.x, 0.65, t.y, 16638023, 1.5, 3.2, 0.24);
        const g = Ys({ hit: !0, crit: !0, damage: t.damage, maxHp: v, defenderIsHero: c, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.5, g);
      } else if (c) {
        const g = Ys({ hit: !0, crit: !1, damage: t.damage, maxHp: v, defenderIsHero: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.3, g);
      } else if (t.surprise) {
        const g = Ys({ hit: !0, crit: !1, damage: t.damage, maxHp: v, surprise: !0, speed: this.animSpeed, reducedMotion: this.reduceMotion });
        this.triggerImpact(0.36, g);
      }
    } else if (r === "block")
      e && (e.blockT = 1, e.flinch = { dx: o * 0.06, dz: a * 0.06, t: 1, speed: 6 }), this.combatParticles && it(this.pool, "block", { x: S, y: 0.08, z: P, dx: -o, dz: -a, intensity: this.combatParticleIntensity }), this.combatFlashes && c && this.engine.state.hero.shield > 0 && (this.shieldFlare = 1);
    else {
      const A = (t.defenderId.length + Math.round(t.x * 3 + t.y)) % 2 ? 1 : -1;
      e && r === "dodge" ? e.dodge = { px: -a * A, pz: o * A, t: 1 } : e && M.defenderTilt === 0 && (e.dodge = { px: -a * A * 0.5, pz: o * A * 0.5, t: 1 }), this.combatParticles && this.dustPuff(t.x - a * A * 0.2, t.y + o * A * 0.2, 5 * this.combatParticleIntensity);
    }
    if (r === "dodge") this.addFloater("Dodged", "#9cc9e0", t.x, 0.95, t.y, 0.95, "miss");
    else if (r === "miss") this.addFloater("Miss", "#8f949c", t.x, 0.9, t.y, 0.85, "miss");
    else if (r === "block" && t.damage <= 0) this.addFloater(u ? "Blocked" : "No harm", u ? "#9cc9e0" : "#a8a29e", t.x, 0.95, t.y, 0.9, "block");
    else {
      const A = c ? this.engine.state.hero.maxHp : this.engine.getFloor()?.enemies.find((H) => H.id === t.defenderId)?.maxHp ?? 0, W = A > 0 ? Math.min(1, t.damage / A) : 0, g = (t.crit ? 1.45 : t.surprise ? 1.3 : 1) * (1 + W * 0.6);
      if (t.graze) {
        this.addFloater(`Graze ${t.damage}`, u ? "#d39a8f" : "#c9c2b4", t.x, 0.92, t.y, 0.82);
        return;
      }
      const I = t.crit ? `Crit ${t.damage}!` : t.surprise ? `${t.damage}!` : `${t.damage}`, C = n === "cast" || l && n === "flick", D = u ? "#f87171" : t.crit ? "#fde047" : C ? "#c4b5fd" : t.surprise ? "#facc15" : "#f5efe6", R = t.crit ? "crit" : u ? "hurt" : C ? "magic" : "hit";
      this.addFloater(I, D, t.x, 0.95, t.y, g, R);
    }
  }
  /** A restrained weapon trail per move: a flat sweep for swords, a vertical arc for smashes, a streak for stabs. */
  spawnTrail(t, s, e, o, a, n, r) {
    if (o === "draw" || o === "flick" || o === "cast") return;
    const l = a === "crit", c = Go(r, l, n), d = a === "miss" || a === "dodge" ? 0.28 : l ? 0.72 : 0.5, u = t.root.position.x, p = t.root.position.z;
    let w;
    if (o === "arc" || o === "lunge")
      w = fo(c), w.position.set(u + s * 0.44, 0.55, p + e * 0.44), w.rotation.z = -Math.atan2(e, s);
    else if (o === "smash")
      w = fo(c), w.rotation.order = "YXZ", w.rotation.set(0, Math.atan2(-e, s), 0), w.position.set(u + s * 0.18, 0.5, p + e * 0.18);
    else if (o === "bite") {
      w = new h.Mesh(
        new h.PlaneGeometry(0.42, 0.035),
        new h.MeshBasicMaterial({ color: c, transparent: !0, opacity: d, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      );
      for (const P of [-0.09, 0.09]) {
        const y = new h.Mesh(w.geometry.clone(), w.material.clone());
        y.position.set(0, P, 0), w.add(y);
      }
      w.rotation.order = "YXZ", w.rotation.set(-Math.PI / 2 + 0.5, Math.atan2(s, e) + Math.PI / 2, 0), w.position.set(u + s * 0.62, 0.42, p + e * 0.62);
    } else
      w = new h.Mesh(
        new h.PlaneGeometry(0.62, 0.05),
        new h.MeshBasicMaterial({ color: c, transparent: !0, opacity: d, depthWrite: !1, side: h.DoubleSide, forceSinglePass: !0 })
      ), w.rotation.order = "YXZ", w.rotation.set(-Math.PI / 2, Math.atan2(s, e) + Math.PI / 2, 0), w.position.set(u + s * 0.6, 0.55, p + e * 0.6);
    w.material.opacity = d, this.fxGroup.add(w);
    const M = w.rotation.z, S = o === "arc" || o === "lunge" ? -0.65 : o === "smash" ? 0.35 : 0;
    this.slashes.push({ mesh: w, age: 0, duration: (o === "smash" ? 0.26 : 0.2) / Math.min(2.5, this.animSpeed), alpha: d, sweepBaseZ: M, sweepZ: S });
  }
  /** A death that matches the body: fall away from the killing blow, slump, crumble or fade. */
  showDeath(t) {
    if (!mt(this.engine.getFloor(), t.x, t.y)) return;
    if (this.waterImpact(t.x, t.y, t.isBoss ? 1.4 : 0.95), t.isHero) {
      this.combatParticles && it(this.pool, "heroDeath", { x: t.x, z: t.y, intensity: this.combatParticleIntensity }), this.triggerImpact(0.75, 0.075);
      return;
    }
    const s = this.enemyVisuals.get(t.actorId), e = s?.kind ?? this.engine.getFloor().enemies.find((l) => l.id === t.actorId)?.kind ?? "", o = P0(e), a = o.style, n = xo(Cs(e));
    let r = s?.lastHit;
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
    if (t.isBoss && this.spawnShockwaveRing(t.x, t.y, 12747834, 0.6), s) {
      this.enemyVisuals.delete(t.actorId), this.actorPositions.delete(t.actorId);
      for (const c of [s.hpBarBg, s.statusRing, s.sleepSprite, s.telegraphRing, s.alertSprite, s.intentSprite, s.windupOrb, s.eliteRing, s.allyRing])
        c && (c.visible = !1);
      const l = Math.atan2(r.x, r.z);
      s.root.rotation.order = "YXZ", this.dyingActors.push({
        root: s.root,
        body: s.body,
        joints: s.joints,
        baseScale: s.baseScale,
        age: 0,
        duration: k0(a, !!t.isBoss) / Math.min(2.5, this.animSpeed),
        fallDir: Math.random() < 0.5 ? 1 : -1,
        style: a,
        yaw: l,
        bodyYaw: s.body.rotation.y,
        startX: s.root.position.x,
        startZ: s.root.position.z,
        dust: a !== "dissolve",
        settled: !1
      });
    }
    this.triggerImpact(t.isBoss ? 0.9 : 0.3, t.isBoss ? 0.09 : 0.045);
  }
  /** The light and glints of a chest giving up its loot: brief, so an emptied chest is left dark. */
  chestGlintBurst(t, s) {
    this.glowPulse(t, 0.42, s, 15843965, 0.75), it(this.pool, "chestGlint", { x: t, z: s });
  }
  glowPulse(t, s, e, o, a) {
    this.glowPulses.length > 12 && this.glowPulses.shift(), this.glowPulses.push({ x: t, y: s, z: e, c: new h.Color(o), born: this.elapsed, life: 0.6, size: a }), this.poke();
  }
  /** Arriving on a new floor: a settle of dust around the hero's boots, so the cut reads as a step down. */
  arrivalFx() {
    const t = this.engine.state.hero;
    this.dustPuff(t.x, t.y, 8), this.startGesture(t.id, "land");
  }
  /** Begin something done with the hands. A new one replaces the last; nothing waits for it. */
  startGesture(t, s, e) {
    const o = t === this.engine.state.hero.id ? this.heroVisual : this.allyVisuals.get(t);
    if (!o) return;
    this.endGesture(o), e?.toX !== void 0 && e.toY !== void 0 && (e.toX !== e.x || e.toY !== e.y) && (o.aim = { yaw: Math.atan2(e.toX - e.x, e.toY - e.y), hold: _i[s] });
    const a = su(s, e?.color);
    a && o.body.add(a), o.gesture = { kind: s, t: 0, prop: a ?? void 0 };
  }
  endGesture(t) {
    t.gesture?.prop?.removeFromParent(), t.gesture = void 0;
  }
  /** One end of a teleport, kept inside its own tile. */
  jumpFx(t, s, e) {
    mt(this.engine.getFloor(), t, s) && (e && (this.onWater(t, s) ? this.waterImpact(t, s, 0.8) : this.ripple(t, s, 0.42, 0.05)), it(this.pool, "arcane", { x: t, z: s, intensity: e ? 0.9 : 0.45, scale: e ? 0.7 : 0.45 }));
  }
  addFloater(t, s, e, o, a, n = 1, r = "info") {
    const l = this.floaters.filter((w) => w.age < 0.5 && Math.abs(w.worldX - e) < 0.5 && Math.abs(w.worldZ - a) < 0.5), c = l.length, d = t.length > 4 || l.some((w) => w.text.length > 4), u = c === 0 || d ? 0 : (c % 2 ? 1 : -1) * Math.ceil(c / 2) * 18, p = d ? Math.min(c, 4) * 22 : 0;
    this.floaters.push({
      id: this.floaterSeq++,
      text: t,
      color: s,
      worldX: e,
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
  spawnFloorSplat(t, s, e) {
    if (this.onWater(t, s)) return;
    if (this.floorSplats.length >= 24) {
      const n = this.floorSplats.shift();
      n && (this.fxGroup.remove(n.mesh), n.mesh.geometry.dispose(), n.mesh.material.dispose());
    }
    const o = 0.16 + Math.random() * 0.14, a = new h.Mesh(
      new h.CircleGeometry(o, 7),
      new h.MeshBasicMaterial({ color: e, transparent: !0, opacity: 0.55, depthWrite: !1 })
    );
    a.rotation.x = -Math.PI / 2, a.position.set(t + (Math.random() - 0.5) * 0.3, 0.018, s + (Math.random() - 0.5) * 0.3), this.fxGroup.add(a), this.floorSplats.push({ mesh: a, age: 0, life: 6 });
  }
  setHeroCloak(t) {
    this.heroCloak = t;
  }
  concludeMood(t) {
    this.mood = t, this.moodIn = t && this.reduceMotion ? 1 : 0;
  }
  applyMood(t) {
    if (!this.mood) return;
    const s = ht.MOODS[this.mood];
    this.moodIn = Math.min(1, this.moodIn + t / 3);
    const e = this.moodIn * this.moodIn * (3 - 2 * this.moodIn);
    this.hemiLight.color.lerp(this.moodTint.setHex(s.tint), e * s.by), this.hemiLight.intensity *= 1 + (s.hemi - 1) * e, this.heroLight.intensity *= 1 + (s.hero - 1) * e, this.bounceLight.intensity *= 1 + (Math.min(1, s.hero) - 1) * e;
  }
  /** Victory: a few seconds of gold/white ember volleys around the hero (polish plan phase 3 juice). */
  celebrate(t = 3.6) {
    if (this.reduceMotion) {
      const s = this.engine.state.hero;
      this.spawnBurst(s.x, 0.9, s.y, 16436245, 30);
      return;
    }
    this.celebrateLeft = t, this.celebrateNext = 0;
  }
  updateCelebration(t) {
    if (this.celebrateLeft <= 0 || (this.celebrateLeft -= t, this.celebrateNext -= t, this.celebrateNext > 0)) return;
    this.celebrateNext = 0.16;
    const s = this.engine.state.hero, e = [16436245, 16774092, 16347926, 16639626, 16777215];
    for (let o = 0; o < 2; o++) {
      const a = Math.random() * Math.PI * 2, n = 0.6 + Math.random() * 1.6;
      this.spawnBurst(s.x + Math.cos(a) * n, 1.1 + Math.random() * 1.2, s.y + Math.sin(a) * n, e[Math.random() * e.length | 0], 14);
    }
  }
  spawnBurst(t, s, e, o, a) {
    this.pool.burst(t, s, e, o, a);
  }
  /** Stone near a region's border has begun to take the other region's colour. Reads and writes tmpColor. */
  stainStone(t, s) {
    const e = this.stain?.at(t, s) ?? 0;
    if (e <= 0) return;
    const [o, a, n] = this.stain.stain;
    this.tmpColor.setRGB(this.tmpColor.r * (1 + (o - 1) * e), this.tmpColor.g * (1 + (a - 1) * e), this.tmpColor.b * (1 + (n - 1) * e));
  }
  clearGroup(t) {
    for (; t.children.length > 0; ) {
      const s = t.children[0];
      t.remove(s), kt(s);
    }
  }
  captureTerrain() {
    if (!this.visualFloor || this.visualViewerId !== this.engine.state.hero.id || !this.visualTileTypes.length) return null;
    const t = [];
    for (let e = 0; e < this.waterCoords.length; e++) {
      const o = this.waterDepthSeen[e];
      o > 0 && t.push([this.waterCoords[e].idx, o]);
    }
    const s = this.shoreCoords.filter((e) => e.remembered).map((e) => [e.idx, e.neighbour, e.lava]);
    return { ...this.visualFloor, types: Array.from(this.visualTileTypes), depths: t, shores: s };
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
      floors: Array.from(this.terrainMemory.values(), (s) => ({
        ...s,
        types: [...s.types],
        depths: s.depths?.map((e) => [...e]),
        shores: s.shores?.map((e) => [...e])
      }))
    });
  }
  importTerrainMemory(t) {
    if (!this.soloTerrainMemory) return;
    const s = Ch(t, this.engine.state);
    this.terrainMemory.clear();
    for (const a of s) this.terrainMemory.set(a.depth, a);
    const e = this.engine.getFloor(), o = this.terrainMemory.get(e.depth);
    !o || o.seed !== e.seed || o.width !== e.width || o.height !== e.height || (this.visualFloor = null, this.builtDepth = -1, this.rebuildFloor(), this.poke());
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
    const s = this.visualFloor?.depth === t.depth && this.visualFloor.seed === t.seed && this.visualFloor.width === t.width && this.visualFloor.height === t.height, e = s ? this.captureTerrain() : null;
    this.rememberTerrain(), this.builtDepth = t.depth, this.builtFloorSeed = t.seed, this.visualFloor = { depth: t.depth, seed: t.seed, width: t.width, height: t.height }, s || (this.resetProps(), this.scorchTiles.clear());
    const o = Us[t.region];
    this.builtRegion !== t.region && (this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.textures = Xo(t.region), this.builtRegion = t.region);
    const a = t.depth >= 18 ? Math.min(1, (t.depth - 17) / 8) : 0, n = new h.Color(o.bgHex), r = new h.Color(o.fogHex);
    if (a > 0) {
      const k = new h.Color(2494476);
      n.lerp(k, a * 0.35), r.lerp(k, a * 0.4);
    }
    this.scene.background = n, this.scene.fog = new h.Fog(r.getHex(), 38, 62), this.hemiLight.color.setHex(o.ambientSky), this.hemiLight.groundColor.setHex(o.ambientGround), a > 0 && this.hemiLight.groundColor.lerp(new h.Color(5382676), a * 0.35), this.dirLight.color.setHex(o.dirHex), this.rimLight.color.setHex(Fi[t.region].rim), this.stain = eh(t), this.clearGroup(this.worldGroup), this.torchLights = [], this.wallCoords = [], this.floorCoords = [], this.waterCoords = [], this.wadingPropCoords = [], this.inPool = new Uint8Array(t.tiles.length), this.waterDepthSeen = new Float32Array(0), this.waterTileMemory = new Uint8Array(t.tiles.length), this.visualTopology = new Uint8Array(t.tiles.length), this.visualTileTypes = new Uint8Array(t.tiles.length);
    const l = e ?? (this.soloTerrainMemory && this.visualViewerId === this.engine.state.hero.id ? this.terrainMemory.get(t.depth) : void 0), c = l && l.seed === t.seed && l.width === t.width && l.height === t.height ? l : void 0;
    if (c)
      for (let k = 0; k < t.tiles.length; k++) {
        const G = t.tiles[k].explored ? c.types[k] : 0;
        if (!G) continue;
        const L = G - 1;
        this.visualTileTypes[k] = G, this.visualTopology[k] = o0(L) ? 3 : ii(L) ? 2 : 1, this.waterTileMemory[k] = L === E.Water ? 2 : 1;
      }
    this.lavaCoords = [], this.glowFeatureCoords = [], this.builtTerrainMask = new Uint8Array(t.tiles.length);
    for (let k = 0; k < t.height; k++)
      for (let G = 0; G < t.width; G++) {
        const L = k * t.width + G, B = t.tiles[L].type;
        (B === E.Crystal || B === E.PylonActive || B === E.PylonInactive) && this.glowFeatureCoords.push({ x: G, y: k, idx: L });
        const T = ds(B) | ds((this.visualTileTypes[L] || 0) - 1);
        if (this.builtTerrainMask[L] = T, T & 1) {
          const N = (G * 2654435761 ^ k * 40503 ^ t.depth * 97) >>> 0;
          this.wallCoords.push({ x: G, y: k, idx: L, h: 1.12 * (0.965 + (N >>> 3) % 9 * 9e-3), tint: 0.9 + (N >>> 7) % 8 * 0.018, crumb: !1, cw: 1.05, cd: 1.05, cox: 0, coz: 0 });
        }
        T & 2 ? this.waterCoords.push({ x: G, y: k, idx: L }) : Qo((N, K) => t.tiles[K * t.width + N]?.type ?? -1, G, k) && this.wadingPropCoords.push({ x: G, y: k, idx: L }), T & 4 && this.lavaCoords.push({ x: G, y: k, idx: L }), T & 8 && this.floorCoords.push({ x: G, y: k, idx: L });
      }
    this.wallScales = new Float32Array(this.wallCoords.length).fill(1), this.wallCutawayKey = "", this.wallCutawaySettled = !1, this.ambientMotes.length > 0 && (this.emberHex = o.torchHex);
    const d = Fi[t.region];
    this.memoryLift = d.memoryLift ?? 1, this.hemiLight.intensity = d.hemi ?? 0.92, this.hemiBase.sky.copy(this.hemiLight.color), this.hemiBase.ground.copy(this.hemiLight.groundColor), this.hemiBase.intensity = this.hemiLight.intensity;
    const p = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).wall, w = new h.MeshStandardMaterial({
      map: this.textures.wall,
      normalMap: this.textures.wallNormal,
      normalScale: new h.Vector2(0.95, 0.95),
      roughnessMap: this.textures.wallRoughness,
      roughness: d.wallRough,
      metalness: d.wallMetal
    });
    this.veinMats = [], this.seamPulse = null, d.wallVeins && this.textures.veins && (this.seamPulse = vu(w, this.textures.veins));
    const M = [
      w,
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
    const S = (k, G) => {
      if (k < 0 || G < 0 || k >= t.width || G >= t.height) return !0;
      const L = t.tiles[G * t.width + k].type;
      return L === E.Wall || L === E.DoorSecret;
    }, P = (k, G) => {
      if (k < 0 || G < 0 || k >= t.width || G >= t.height) return !1;
      const L = t.tiles[G * t.width + k].type;
      return L === E.DoorClosed || L === E.DoorOpen || L === E.DoorLocked;
    }, y = (k, G) => {
      if (k < 0 || G < 0 || k >= t.width || G >= t.height) return !1;
      const L = t.tiles[G * t.width + k].type;
      return L !== E.Wall && L !== E.DoorSecret && L !== E.Void && L !== E.Chasm;
    };
    for (const k of this.wallCoords) {
      const { x: G, y: L, idx: B } = k, T = S(G, L - 1), N = S(G, L + 1), K = S(G + 1, L), J = S(G - 1, L), pt = (T ? 1 : 0) + (N ? 1 : 0) + (K ? 1 : 0) + (J ? 1 : 0), vt = P(G, L - 1) || P(G, L + 1) || P(G + 1, L) || P(G - 1, L), Mt = pt === 2 && !(T && N || K && J), ot = pt <= 1, ct = pt === 3;
      {
        const yt = (ne) => ne ? 0.5 : 0.525, St = yt(J), _t = yt(K), Lt = yt(T), rt = yt(N);
        k.cw = St + _t, k.cd = Lt + rt, k.cox = (_t - St) / 2, k.coz = (rt - Lt) / 2;
      }
      {
        const yt = (G * 19349663 ^ L * 83492791 ^ t.depth * 31) >>> 0;
        pt === 2 && !Mt && !vt && yt % 9 === 0 && (k.crumb = !0, k.h = 1.12 * (0.8 + (yt >>> 5) % 4 * 0.035)), [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([_t, Lt]) => {
          const rt = G + _t, ne = L + Lt;
          return rt >= 0 && ne >= 0 && rt < t.width && ne < t.height && qe(t.tiles[ne * t.width + rt].type) === E.Water;
        }) && (k.tint *= 0.84);
      }
      const Pt = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([yt, St]) => y(G + yt, L + St));
      (Mt || ot || ct || vt) && Pt ? this.wallPillarCoords.push({ x: G, y: L, wx: G, wz: L, idx: B, top: k.h }) : pt === 2 && ((G * 73856093 ^ L * 19349663 ^ t.depth * 2654435761) >>> 0) % 7 === 0 && (K && J && y(G, L + 1) ? this.wallNicheCoords.push({ x: G, y: L, wx: G, wz: L + 0.48, idx: B, rotY: 0 }) : K && J && y(G, L - 1) ? this.wallNicheCoords.push({ x: G, y: L, wx: G, wz: L - 0.48, idx: B, rotY: Math.PI }) : T && N && y(G + 1, L) ? this.wallNicheCoords.push({ x: G, y: L, wx: G + 0.48, wz: L, idx: B, rotY: Math.PI / 2 }) : T && N && y(G - 1, L) && this.wallNicheCoords.push({ x: G, y: L, wx: G - 0.48, wz: L, idx: B, rotY: -Math.PI / 2 }));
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
      const k = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).wallCap, G = new h.MeshStandardMaterial({
        map: this.textures.wallTop,
        normalMap: this.textures.wallNormal,
        normalScale: new h.Vector2(0.7, 0.7),
        roughnessMap: this.textures.wallRoughness,
        color: d.capMetal > 0 ? d.capColor : 9410194,
        roughness: d.capMetal > 0 ? 0.5 : 0.98,
        metalness: d.capMetal
      });
      this.wallCapInst = new Ft(k, G, Math.max(1, this.wallCoords.length)), this.wallCapInst.castShadow = !1, this.wallCapInst.receiveShadow = !0, this.wallCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallCapInst);
    }
    if (this.wallPillarCoords.length > 0) {
      const k = this.staticFloorGeos ?? (this.staticFloorGeos = Ue());
      this.wallPillarInst = new Ft(k.pillar, f, this.wallPillarCoords.length), this.wallPillarInst.castShadow = !0, this.wallPillarInst.receiveShadow = !0, this.wallPillarInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarInst), this.wallPillarCapInst = new Ft(k.pillarCap, f, this.wallPillarCoords.length), this.wallPillarCapInst.castShadow = !1, this.wallPillarCapInst.receiveShadow = !0, this.wallPillarCapInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallPillarCapInst);
    } else
      this.wallPillarInst = null, this.wallPillarCapInst = null;
    if (this.wallNicheCoords.length > 0) {
      const k = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).niche, G = new h.MeshStandardMaterial({ vertexColors: !0, roughness: 0.94, metalness: 0.03 });
      this.wallNicheInst = new Ft(k, G, this.wallNicheCoords.length), this.wallNicheInst.receiveShadow = !0, this.wallNicheInst.instanceMatrix.setUsage(h.DynamicDrawUsage), this.worldGroup.add(this.wallNicheInst);
    } else
      this.wallNicheInst = null;
    const v = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).beveledFloor, A = this.textures.floorVariants.length;
    this.floorBuckets = Array.from({ length: A }, () => []);
    for (const k of this.floorCoords) {
      const G = (k.x * 73856093 ^ k.y * 19349663 ^ t.depth * 83492791) >>> 0, L = G % A, B = (G >>> 4 & 3) * (Math.PI / 2), T = 0.93 + (G >>> 8 & 15) / 15 * 0.14;
      this.floorBuckets[L].push({ ...k, rot: B, tint: T });
    }
    this.floorInsts = [], this.tileLight?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.wallOcclusion = lc(t.width, t.height), this.wallOcclusionUniforms.uWallOcclusion.value = this.wallOcclusion.texture, this.tileLight = sh(t.width, t.height), this.vision?.texture.dispose(), this.vision = Eh(t.width, t.height), this.visionInstant = !0, this.lightOcclusion.setVision(this.vision.texture, Vh(this.memoryLift), this.scene.background instanceof h.Color ? this.scene.background : void 0), this.tileLightUniforms.uTileLight.value = this.tileLight.texture, this.tileLightUniforms.uTileSize.value.set(t.width, t.height);
    for (let k = 0; k < A; k++) {
      const G = this.floorBuckets[k];
      if (G.length === 0) continue;
      const L = new h.MeshStandardMaterial({
        map: this.textures.floorVariants[k],
        normalMap: this.textures.floorNormalVariants[this.textureDetail === "detailed" ? k : 0],
        normalScale: new h.Vector2(0.75, 0.75),
        roughnessMap: this.textures.floorRoughnessVariants[this.textureDetail === "detailed" ? k : 0],
        roughness: d.floorRough,
        metalness: Math.min(0.1, d.floorMetal),
        // only some flagstones carry the glowing veins, so a whole floor doesn't read as one repeated texture
        ...d.floorVeins && this.textures.veins && k % 3 === 0 ? { emissiveMap: this.textures.veins, emissive: new h.Color(16777215), emissiveIntensity: 0.75 } : {}
      });
      d.floorVeins && this.textures.veins && k % 3 === 0 && this.veinMats.push(L), Yi(L, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length > 0 && wh(L, this.waterUniforms);
      const B = new Ft(v, L, G.length);
      B.receiveShadow = !0, B.userData.variantIdx = k, this.worldGroup.add(B), this.floorInsts.push(B);
    }
    this.waterDepthSeen = new Float32Array(this.waterCoords.length);
    const W = new Map(c?.depths ?? []);
    for (let k = 0; k < this.waterCoords.length; k++) this.waterDepthSeen[k] = W.get(this.waterCoords[k].idx) ?? 0;
    if (this.waterField?.texture.dispose(), this.waterField = null, this.waterUniforms.uWaterField.value = null, this.waterRings.clear(), this.bankCoords = [], this.bankInst = null, this.waterInst = null, this.waterCoords.length > 0) {
      this.waterField = lh(t.width, t.height), this.waterUniforms.uWaterField.value = this.waterField.texture, this.waterUniforms.uWaterSize.value.set(t.width, t.height), this.waterUniforms.uWaterNormal.value = this.textures.waterNormal, this.waterUniforms.uWaterBed.value = this.textures.floorVariants[1] ?? this.textures.floorVariants[0] ?? null;
      const k = (this.staticFloorGeos ?? (this.staticFloorGeos = Ue())).water;
      this.waterInst = new Ft(k, gh(this.waterUniforms, this.tileLightUniforms, this.wallOcclusionUniforms), this.waterCoords.length + this.wadingPropCoords.length), this.waterInst.receiveShadow = !0, this.worldGroup.add(this.waterInst);
      for (const { x: G, y: L, idx: B } of [...this.waterCoords, ...this.wadingPropCoords])
        for (const [T, N] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const K = G + T, J = L + N;
          K < 0 || J < 0 || K >= t.width || J >= t.height || (this.tmpObj.position.set(G + T * 0.5, 0, L + N * 0.5), this.tmpObj.rotation.set(0, Math.atan2(-T, -N), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.bankCoords.push({ idx: B, neighbour: J * t.width + K, m: this.tmpObj.matrix.clone() }));
        }
      this.tmpObj.rotation.set(0, 0, 0), this.bankInst = new h.InstancedMesh(yh(), Mh(this.waterUniforms.uWaterBed.value, this.tileLightUniforms), this.bankCoords.length), this.bankInst.name = "water:banks", this.bankInst.count = 0, this.bankInst.frustumCulled = !1, this.bankInst.receiveShadow = !0, this.worldGroup.add(this.bankInst);
    }
    if (this.lavaMask?.texture.dispose(), this.lavaMask = null, this.lavaBake = new Float32Array(t.tiles.length), this.featureGlowKnown = -1, this.lavaTint.set(Ba[t.region]?.hex ?? 16747068), this.lavaCoords.length > 0 && (this.lavaMask = ku(t.width, t.height), this.lavaUniforms.uLavaMask.value = this.lavaMask.texture, this.lavaUniforms.uLavaSize.value.set(t.width, t.height)), this.lavaCoords.length > 0) {
      const k = new h.BoxGeometry(1, 0.08, 1), G = Tu(this.lavaUniforms);
      this.lavaInst = new Ft(k, G, this.lavaCoords.length), this.lavaInst.receiveShadow = !0, this.worldGroup.add(this.lavaInst);
    } else
      this.lavaInst = null;
    this.shoreCoords = [], this.shoreInst = null;
    const g = [], I = new Map((c?.shores ?? []).map(([k, G, L]) => [`${k}:${G}`, L])), C = /* @__PURE__ */ new Set();
    for (const { x: k, y: G, idx: L } of [...this.waterCoords, ...this.lavaCoords]) {
      if (C.has(L)) continue;
      C.add(L);
      const B = this.visualTileTypes[L] ? this.visualTileTypes[L] === E.Lava + 1 : t.tiles[L].type === E.Lava;
      for (const T of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0]
      ]) {
        const N = k + T[0], K = G + T[1];
        if (N < 0 || K < 0 || N >= t.width || K >= t.height) continue;
        this.tmpObj.position.set(k + T[0] * 0.37, -0.012, G + T[1] * 0.37), this.tmpObj.rotation.set(0, Math.atan2(T[0], T[1]), 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), g.push(this.tmpObj.matrix.clone());
        const J = K * t.width + N, pt = `${L}:${J}`;
        this.shoreCoords.push({ idx: L, neighbour: J, lava: I.get(pt) ?? B, m: g[g.length - 1], remembered: I.has(pt) });
      }
    }
    if (this.tmpObj.rotation.set(0, 0, 0), g.length > 0) {
      this.shoreTex || (this.shoreTex = yi(rh(16, 32), 16, 32, !0));
      const k = new h.PlaneGeometry(1.2, 0.26);
      k.rotateX(-Math.PI / 2);
      const G = new h.MeshBasicMaterial({ color: 16777215, alphaMap: this.shoreTex, transparent: !0, depthWrite: !1 });
      xh(G, this.waterUniforms.uWaterTime), this.shoreInst = new h.InstancedMesh(k, G, g.length);
      const L = new h.Color(0, 0, 0);
      this.shoreInst.setColorAt(0, L), this.shoreInst.count = 0, this.shoreInst.frustumCulled = !1, this.shoreInst.renderOrder = 2, this.worldGroup.add(this.shoreInst);
    }
    const D = new h.CylinderGeometry(0.038, 0.024, 0.34, 6), R = new h.MeshStandardMaterial({ color: 6045224, roughness: 0.82 }), H = new h.TorusGeometry(0.055, 0.016, 5, 8), O = new h.MeshStandardMaterial({ color: 3883597, metalness: 0.72, roughness: 0.42 }), $ = new h.LatheGeometry([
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
    t.torches.forEach((k, G) => {
      const L = new h.Group();
      L.position.set(k.x, 0.72, k.y);
      const B = new h.Mesh(D, R);
      B.rotation.z = 0.22;
      const T = new h.Mesh(H, O);
      T.rotation.x = Math.PI / 2, T.position.set(-0.025, 0.09, 0), L.add(B, T);
      const N = new h.Group();
      N.position.set(k.x - 0.04, 0.93, k.y);
      const K = new h.Mesh($, z);
      K.scale.set(0.9, 1.35, 0.9);
      const J = new h.Mesh(Y, F);
      J.position.y = -0.015, J.scale.set(0.85, 1.2, 0.85), J.renderOrder = 1;
      const pt = new h.Mesh(X, m);
      pt.position.y = 0.16, N.add(K, J, pt), this.worldGroup.add(L, N), this.torchLights.push({ x: k.x, y: k.y, stick: L, flame: N, phase: G * 1.7, lit: /* @__PURE__ */ new Set() });
    });
    for (const k of this.torchPool)
      k.light.color.setHex(o.torchHex), k.torch = -1, k.level = 0, k.light.intensity = 0;
    if (this.torchWanted = /* @__PURE__ */ new Set(), this.torchPoolTimer = 0, this.lightKey = "", this.torchTint.setHex(o.torchHex), this.decorInsts = [], t.region === "sewers") {
      const k = [], G = [], L = [];
      for (const T of t.rooms) {
        if (T.kind === "entrance" || T.kind === "exit") continue;
        const N = (T.x * 73856093 ^ T.y * 19349663 ^ t.depth * 2654435761) >>> 0, K = T.x + 1 + N % Math.max(1, T.w - 2), J = T.y + 1 + (N >>> 4) % Math.max(1, T.h - 2), pt = J * t.width + K, vt = t.tiles[pt];
        vt && vt.type === E.Floor && N % 3 !== 0 && k.push({ x: K, y: J, idx: pt });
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
          St % 3 === 0 ? G.push({ x: ct.x + ct.ox, y: ct.y + ct.oz, idx: Pt, rot: St % 6 * 0.5, s: 0.75 + St % 4 * 0.12 }) : St % 5 === 1 && L.push({ x: ct.x, y: ct.y, idx: Pt, offX: ct.ox * 0.85, offZ: ct.oz * 0.85 });
        }
      }
      if (k.length > 0) {
        const T = new h.InstancedMesh(Bo(), ys(), k.length);
        T.receiveShadow = !0;
        const N = [];
        k.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.012, K.y), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: N });
      }
      if (G.length > 0) {
        const T = new h.InstancedMesh(ml(), gi(), G.length), N = [];
        G.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.015, K.y), this.tmpObj.rotation.set(0, K.rot, 0), this.tmpObj.scale.set(K.s, K.s, K.s), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: N });
      }
      if (L.length > 0) {
        const T = new h.InstancedMesh(Eo(!0), pl(), L.length), N = [];
        L.forEach((K, J) => {
          this.tmpObj.position.set(K.x + K.offX, 0, K.y + K.offZ), this.tmpObj.rotation.set(0, J * 1.1, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: N });
      }
      const B = [];
      for (const T of this.waterCoords)
        ((T.x * 73856093 ^ T.y * 19349663) >>> 0) % 5 === 0 && (T.y > 0 && t.tiles[(T.y - 1) * t.width + T.x]?.type === E.Wall ? B.push({ x: T.x, y: T.y - 0.44, idx: T.idx, rotY: 0 }) : T.x > 0 && t.tiles[T.y * t.width + (T.x - 1)]?.type === E.Wall && B.push({ x: T.x - 0.44, y: T.y, idx: T.idx, rotY: Math.PI / 2 }));
      if (B.length > 0) {
        const T = new h.InstancedMesh(fl(), ys(), B.length), N = [];
        B.forEach((K, J) => {
          this.tmpObj.position.set(K.x, 0.32, K.y), this.tmpObj.rotation.set(0, K.rotY, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), N.push({ idx: K.idx, m: this.tmpObj.matrix.clone() }), T.setMatrixAt(J, this.hiddenMatrix);
        }), T.instanceMatrix.needsUpdate = !0, this.worldGroup.add(T), this.decorInsts.push({ inst: T, items: N });
      }
      this.tmpObj.rotation.set(0, 0, 0);
    }
    for (const k of nd(t, this.wallCoords))
      this.worldGroup.add(k.inst), this.decorInsts.push(k);
    const _ = Kd(t, this.wallCoords);
    this.landmarkBody = kd(t);
    for (const k of _.insts)
      this.worldGroup.add(k.inst), this.decorInsts.push(k);
    this.fissures = Us[t.region].isLava ? Gu(t, t.seed, this.fissurePulse) : pu(t, t.seed, this.fissurePulse), this.fissures && this.worldGroup.add(this.fissures.inst), this.roomThemes = _.themes, this.themeGlows = _.glows, this.themeEmitters = _.emitters.map((k, G) => ({ ...k, next: G * 0.37 % 2 }));
    for (const k of this.ripples) k.mesh.visible = !1;
    if (this.waterField) {
      const k = new Set(this.wadingPropCoords.map((L) => L.idx)), G = new Set(this.waterCoords.map((L) => L.idx));
      this.waterPresets = ph(t, (L) => G.has(L) || k.has(L), this.roomThemes);
    }
    this.mistPatches = [], this.mistInst = null;
    for (const k of this.waterCoords) {
      const G = (k.x * 73856093 ^ k.y * 19349663 ^ t.depth * 83492791) >>> 0;
      G % 2 === 0 && this.mistPatches.push({
        x: k.x + ((G >> 4) % 7 - 3) * 0.08,
        z: k.y + ((G >> 8) % 7 - 3) * 0.08,
        idx: k.idx,
        scale: 1.8 + (G >> 12) % 7 * 0.16,
        phase: G % 628 / 100,
        speed: 0.24 + (G >> 16) % 5 * 0.05,
        baseY: 0.1 + (G >> 20) % 4 * 0.04,
        damp: !0
      });
    }
    for (const k of this.lavaCoords) {
      const G = (k.x * 73856093 ^ k.y * 19349663 ^ t.depth * 83492791) >>> 0;
      G % 3 === 0 && this.mistPatches.push({
        x: k.x + ((G >> 4) % 7 - 3) * 0.08,
        z: k.y + ((G >> 8) % 7 - 3) * 0.08,
        idx: k.idx,
        scale: 1.6 + (G >> 12) % 7 * 0.14,
        phase: G % 628 / 100,
        speed: 0.3 + (G >> 16) % 5 * 0.05,
        baseY: 0.22 + (G >> 20) % 4 * 0.05,
        damp: !1
      });
    }
    for (const k of _.mist) {
      const G = (k.idx * 2654435761 ^ t.depth * 97) >>> 0;
      this.mistPatches.push({
        x: k.x,
        z: k.z,
        idx: k.idx,
        scale: k.scale,
        phase: G % 628 / 100,
        speed: 0.16 + (G >> 9) % 5 * 0.03,
        baseY: 0.08 + (G >> 13) % 4 * 0.03,
        damp: !0
      });
    }
    if (this.mistPatches.length > 0) {
      this.mistTex || (this.mistTex = yi(nh(64), 64, 64, !1));
      const k = {
        sewers: 10662570,
        prison: 10135973,
        caves: 10202540,
        metropolis: 12759704,
        halls: 4867136
      }, G = new h.PlaneGeometry(1, 1);
      G.rotateX(-Math.PI / 2);
      const L = new h.MeshBasicMaterial({
        map: this.mistTex ?? void 0,
        color: k[t.region] ?? 10077404,
        transparent: !0,
        // thin over open water: thicker, it hid the surface it is meant to rise from
        opacity: this.waterCoords.length ? 0.08 : 0.14,
        depthWrite: !1,
        fog: !0
      });
      this.mistInst = new Ft(G, L, this.mistPatches.length), this.mistInst.renderOrder = 3, this.mistInst.visible = this.atmosphereEnabled;
      for (let B = 0; B < this.mistPatches.length; B++)
        this.mistInst.setMatrixAt(B, this.hiddenMatrix);
      this.mistInst.instanceMatrix.needsUpdate = !0, this.mistHadVisible = !1, this.worldGroup.add(this.mistInst);
    }
    this.shadowDirty = !0, this.shadowLastR = NaN, this.shadowLastU = NaN, this.singlePassDirty = !0, this.applySoakHide(), this.updateTileVisibility(), fu(this.worldGroup);
  }
  /** GPU soak test (soakFlags.ts): park the suspect objects on a layer the camera never draws. */
  applySoakHide() {
    const t = (s, e) => {
      s && (e ? s.layers.set(Po) : s.layers.isEnabled(Po) && s.layers.set(0));
    };
    t(this.waterInst, We.water), t(this.bankInst, We.water), t(this.mistInst, We.water);
    for (const s of this.ripples) t(s.mesh, We.water);
    t(this.lavaInst, We.lava), t(this.fissures?.inst, We.lava);
  }
  /** One line of GPU-side numbers for the dev diagnostics heartbeat: the trend before a context loss. */
  diagSnapshot() {
    const t = this.getPerfStats(), s = this.renderer.info;
    let e = 0, o = 0, a = 0;
    const n = this.engine.getFloor();
    for (const r of n.tiles)
      r.visible && (qe(r.type) === E.Water ? e++ : r.type === E.Lava && o++, r.fire > 0 && a++);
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
      frames: s.render.frame,
      seen: { water: e, lava: o, fire: a }
    };
  }
  /** Set wall i's block and capstone for a cutaway scale s (1 = full height). */
  placeWall(t, s) {
    const e = this.wallCoords[t];
    if (!this.wallInst?.place(t, s)) return;
    const o = e.h * s;
    if (this.tmpObj.position.set(e.x, o / 2, e.y), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, o / 1.12, 1), this.tmpObj.updateMatrix(), this.wallInst.setMatrixAt(t, this.tmpObj.matrix), !this.wallCapInst) return;
    const a = (e.x * 7919 ^ e.y * 104729) >>> 0;
    if (e.crumb) {
      const n = (a % 7 - 3) * 0.05;
      this.tmpObj.position.set(e.x + n, o + 0.03, e.y - n * 0.6), this.tmpObj.rotation.set(((a >>> 3) % 5 - 2) * 0.07, a % 11 * 0.29, ((a >>> 6) % 5 - 2) * 0.08), this.tmpObj.scale.set(0.58, 1.1, 0.5);
    } else
      this.tmpObj.position.set(e.x + e.cox, o + 0.03, e.y + e.coz), this.tmpObj.rotation.set(((a >>> 2) % 5 - 2) * 4e-3, 0, ((a >>> 8) % 5 - 2) * 4e-3), this.tmpObj.scale.set(e.cw / 1.05, 1, e.cd / 1.05);
    this.tmpObj.updateMatrix(), this.wallCapInst.setMatrixAt(t, this.tmpObj.matrix), this.tmpObj.rotation.set(0, 0, 0);
  }
  /**
   * Baked torch light (#2584 item 3): each torch floods light over the tiles it can see within 6 tiles (same
   * line-of-sight rules as vision, so it stops at walls and closed doors). Recomputed when blockers or source visibility change.
   */
  rebakeTorchLight(t) {
    Ri(t, this.visualTopology);
    const s = [...this.torchLights, ...Xl(t)], e = Hl(t, s, this.visualTopology);
    if (this.lightKey && e === this.lightBakeKey && this.torchBake.length === t.tiles.length) return;
    this.lightBakeKey = e, this.lightKey = `v${++this.lightBakes}`;
    const o = jl(t, s, Ul, this.visualTopology);
    for (let a = 0; a < this.torchLights.length; a++) this.torchLights[a].lit = o.visibleTiles[a];
    this.torchBake = o.strength;
  }
  /**
   * Light that must not cross walls (#2584 item 3): a remembered tile that the hero's light or a pooled torch light
   * reaches only through a wall is gently dimmed to prevent light bleed while preserving fog-of-war legibility.
   */
  /** Standing height at a world point: 0 on the floor, the top of a ledge, the tread on a down-stairs tile (#2770). */
  groundYAt(t, s) {
    const e = this.engine.getFloor?.();
    if (!e) return 0;
    const o = Math.round(t), a = Math.round(s);
    if (o < 0 || a < 0 || o >= e.width || a >= e.height) return 0;
    const n = e.tiles[a * e.width + o].type;
    return n === E.Ledge ? Zs * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(s - a))) / 0.15) : n === E.Water ? (te + 0.02) * Math.min(1, (0.5 - Math.max(Math.abs(t - o), Math.abs(s - a))) / 0.18) : n !== E.StairsDown ? 0 : I0(s - a);
  }
  leakShade(t, s, e, o, a, n) {
    if (t.tiles[s].visible || this.vision) return 1;
    let r = 1;
    const l = ht.HERO_LIGHT_RANGE + ht.HERO_LIGHT_OFFSET, c = Math.hypot(e - a, o - n);
    c <= l && (r = Math.min(r, 1 - 0.34 * (1 - c / l)));
    for (const d of this.torchPool) {
      if (d.torch < 0 || d.level < 0.05) continue;
      const u = this.torchLights[d.torch];
      if (!u || u.lit.has(s)) continue;
      const p = Math.hypot(e - u.x, o - u.y);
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
  setColorIfChanged(t, s, e) {
    const o = t.instanceColor;
    if (o) {
      const a = s * 3, n = o.array;
      if (Math.abs(n[a] - e.r) < 1e-4 && Math.abs(n[a + 1] - e.g) < 1e-4 && Math.abs(n[a + 2] - e.b) < 1e-4)
        return !1;
    }
    return t.setColorAt(s, e), !0;
  }
  writeLight(t, s, e, o = 0) {
    if (!this.tileLight)
      return this.setColorIfChanged(e, s, this.tmpColor);
    const a = this.albedo;
    return this.tmpColor.setRGB(this.tmpColor.r / Math.max(a.r, 1e-3), this.tmpColor.g / Math.max(a.g, 1e-3), this.tmpColor.b / Math.max(a.b, 1e-3)), oh(this.tileLight, t, this.tmpColor, o), this.setColorIfChanged(e, s, a);
  }
  updateTorchSightLine(t) {
    const s = this.engine.state.hero, e = this.visualTopology;
    e.length === t.tiles.length && Ri(t, e), this.torchSightLine = this.torchLights.length && e.length === t.tiles.length ? Ui(t, s.x, s.y, 14, (o, a, n) => e[n * t.width + a] !== 1) : /* @__PURE__ */ new Set();
  }
  /**
   * A burning wall torch is a point of fire you can see from across a dark room, even when your own flame is out
   * (sight 2): it shows when its wall is explored and in a clear line of sight. It is static scenery, so this
   * reveals nothing new; its pooled light only reaches ground this viewer already knows (topology-masked), and the
   * vision field keeps that ground looking remembered, so no foe or unexplored tile is shown by it.
   */
  torchFlameSeen(t, s) {
    const e = s.y * t.width + s.x, o = t.tiles[e];
    return o?.explored ? o.visible || this.vision !== null && this.visualTileTypes[e] !== 0 && this.torchSightLine.has(e) : !1;
  }
  /**
   * With the vision field on, every surface keeps its seen colour and the shader decides how much of it shows
   * (seen / remembered / unknown), so the fog never darkens twice. Without it (headless) the old split stays.
   */
  seenLook(t) {
    return t || this.vision !== null;
  }
  /** Sight and memory targets for this viewer; the hero, visible foes and loot stay fully readable in the dark. */
  updateVisionTargets(t, s) {
    const e = this.vision;
    if (!e || e.width !== t.width || e.height !== t.height) return;
    const o = [], a = (r, l) => {
      r >= 0 && l >= 0 && r < t.width && l < t.height && o.push(l * t.width + r);
    }, n = this.engine.state.hero;
    a(n.x, n.y);
    for (const r of t.enemies) r.hp > 0 && a(r.x, r.y);
    for (const r of t.groundItems ?? []) a(r.x, r.y);
    for (const r of t.chests ?? []) a(r.x, r.y);
    for (const r of this.allyVisuals.values()) r.root.visible && a(Math.round(r.root.position.x), Math.round(r.root.position.z));
    Oh(e, t, this.visualTopology, o, this.visionInstant || s), this.visionInstant = !1;
  }
  /** Heroes, foes and loot drawn on screen now, for the grass to part around. Hidden foes are never listed. */
  thingsInView() {
    const t = this.engine.getFloor(), s = [], e = (o) => {
      o.root.visible && s.push({ x: o.root.position.x, y: o.root.position.z });
    };
    e(this.heroVisual);
    for (const o of this.allyVisuals.values()) e(o);
    for (const o of t.enemies) {
      const a = this.enemyVisuals.get(o.id);
      a && o.hp > 0 && t.tiles[o.y * t.width + o.x]?.visible && e(a);
    }
    for (const o of t.groundItems) t.tiles[o.y * t.width + o.x]?.visible && s.push(o);
    return s;
  }
  /** Warm the colour by the baked torch light on this tile so torch pools glow amber against cool ambient shadows. */
  applyTorchBake(t, s) {
    const e = this.torchBake[t] ?? 0;
    if (e > 0) {
      const a = s ? 0.65 : 0.28;
      this.tmpColor.multiplyScalar(1 + e * a), this.tmpColor.lerp(this.torchTint, e * (s ? 0.3 : 0.14));
    }
    const o = (this.lavaBake[t] ?? 0) * (1 - e * 0.5);
    o > 0 && (this.tmpColor.multiplyScalar(1 + o * (s ? 0.5 : 0.22)), this.tmpColor.lerp(this.lavaTint, o * (s ? 0.26 : 0.12)));
  }
  /**
   * Updates fog-of-war colors, foreground wall cutaways, and dynamic tile props (doors, grass, traps, stairs, chests, items).
   */
  updateTileVisibility() {
    var S, P;
    this.wallCutawaySettled = !1;
    const t = this.engine.getFloor(), s = this.engine.state.hero, e = this.floaters.length, o = this.visualViewerId !== "" && this.visualViewerId !== s.id;
    if (o) {
      this.pendingImpacts.clear(), this.staggerQueue.length = 0, this.pendingDrips.length = 0, this.terrainMemory.clear(), this.clearKegRolls(), this.doorSwingAnims.clear(), this.chestOpenAnims.clear(), this.resetProps(), this.glowPulses.length = 0, this.floaters.length = 0, this.pool.clear(!0);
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
    if (this.visualViewerId !== s.id) {
      this.visualViewerId = s.id, this.visualTopology.fill(0), this.visualTileTypes.fill(0), this.waterTileMemory.fill(0), this.waterDepthSeen.fill(0);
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
      Iu(this.lavaMask, t.tiles.length, y) && (this.lavaBake = $a(t, y));
    } else {
      const y = Ba[t.region];
      if (y) {
        const f = y.type + 1;
        let v = 0;
        for (let A = 0; A < t.tiles.length; A++) this.visualTileTypes[A] === f && v++;
        if (v !== this.featureGlowKnown) {
          this.featureGlowKnown = v;
          const A = v ? $a(t, (W) => this.visualTileTypes[W] === f, y.radius) : new Float32Array(t.tiles.length);
          if (y.strength !== 1) for (let W = 0; W < A.length; W++) A[W] *= y.strength;
          this.lavaBake = A;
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
      const f = this.transientFx[y], v = f.mesh.userData.effectPath, A = f.kind === "ring" ? 0.34 * f.mesh.scale.x : f.kind === "patch" ? 0.9 : 0;
      (v ? Ye(t, ...v) : us(t, f.mesh.position.x, f.mesh.position.z, A)) || (this.fxGroup.remove(f.mesh), kt(f.mesh), this.transientFx.splice(y, 1));
    }
    for (const y of [this.slashes, this.floorSplats])
      for (let f = y.length - 1; f >= 0; f--) {
        const v = y[f];
        mt(t, Math.round(v.mesh.position.x), Math.round(v.mesh.position.z)) || (this.fxGroup.remove(v.mesh), kt(v.mesh), y.splice(f, 1));
      }
    for (const y of this.dyingActors)
      mt(t, Math.round(y.root.position.x), Math.round(y.root.position.z)) || (y.root.visible = !1);
    this.floaters = this.floaters.filter((y) => mt(t, Math.round(y.worldX), Math.round(y.worldZ))), this.floaters.length < e && this.floaters.length === 0 && (this.hadProjectedFloaters = !1, this.callbacks.onFloatersUpdate?.([])), this.pendingDrips = this.pendingDrips.filter((y) => mt(t, Math.round(y.x), Math.round(y.z))), this.pool.cullInvisible(t);
    for (const y of this.ambientMotes) this.pool.setStatic(y.slot, 0, 0, 0, 0, 0, 0);
    this.pool.points.geometry.getAttribute("alpha").needsUpdate = !0;
    for (const y of this.ripples)
      y.mesh.visible && !us(t, y.mesh.position.x, y.mesh.position.z, y.mesh.scale.x) && (y.mesh.visible = !1);
    this.updateTorchSightLine(t);
    for (const y of this.torchLights) y.flame.visible = this.torchFlameSeen(t, y);
    Yl(this.torchPool, this.torchLights, this.torchWanted) && (this.torchPoolTimer = 0);
    const n = -Math.sin(this.camYaw), r = -Math.cos(this.camYaw);
    this.rebakeTorchLight(t), this.updateVisionTargets(t, o), this.wallOcclusion && this.wallOcclusionUniforms.uWallOcclusionStrength.value > 0 && ca(this.wallOcclusion, t, this.visualTopology), this.updateWallShown(t), this.wallCutNow.length !== this.wallCoords.length ? this.wallCutNow = new Uint8Array(this.wallCoords.length) : this.wallCutNow.fill(0);
    const l = [];
    {
      const y = (f) => Math.max(Math.abs(f.x - s.x), Math.abs(f.y - s.y)) <= 8 && !!t.tiles[f.y * t.width + f.x]?.visible;
      for (const f of t.enemies) f.hp > 0 && y(f) && l.push(f);
      for (const f of t.chests) !f.opened && y(f) && l.push(f);
      for (const f of t.groundItems) y(f) && l.push(f);
    }
    if (this.wallInst) {
      let y = !1, f = !1;
      for (let v = 0; v < this.wallCoords.length; v++) {
        const { x: A, y: W, idx: g } = this.wallCoords[v], I = t.tiles[g];
        if (!this.wallShown[g]) {
          this.wallInst.place(v, Ge) && (this.wallInst.setMatrixAt(v, this.hiddenMatrix), this.wallCapInst?.setMatrixAt(v, this.hiddenMatrix));
          continue;
        }
        const C = A - s.x, D = W - s.y;
        let R = C * n + D * r < -0.2 && Math.hypot(C, D) < 5.2;
        for (let O = 0; !R && O < l.length; O++) {
          const $ = A - l[O].x, Y = W - l[O].y, X = $ * n + Y * r;
          X < -0.2 && X > -2.4 && Math.abs($ * r - Y * n) < 0.95 && (R = !0);
        }
        const H = R ? 0.22 : 1;
        R && (this.wallCutNow[v] = 1), this.placeWall(v, H), this.seenLook(I.visible) ? this.tmpColor.setHex(16119282) : this.tmpColor.setHex(6120300).multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.wallCoords[v].tint * this.leakShade(t, g, A, W, s.x, s.y)), this.stainStone(A, W), this.applyTorchBake(g, this.seenLook(I.visible)), this.setColorIfChanged(this.wallInst, v, this.tmpColor) && (y = !0), this.wallCapInst && this.setColorIfChanged(this.wallCapInst, v, this.tmpColor) && (f = !0);
      }
      this.wallInst.placementsPending && (this.shadowDirty = !0), this.flushWalls(), y && this.wallInst.instanceColor && (this.wallInst.instanceColor.needsUpdate = !0), f && this.wallCapInst?.instanceColor && (this.wallCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallPillarInst) {
      let y = !1, f = !1;
      for (let v = 0; v < this.wallPillarCoords.length; v++) {
        const { x: A, y: W, wx: g, wz: I, idx: C, top: D } = this.wallPillarCoords[v], R = t.tiles[C];
        if (!(this.wallShown[C] === 1)) {
          this.wallPillarInst.place(v, Ge) && (this.wallPillarInst.setMatrixAt(v, this.hiddenMatrix), this.wallPillarCapInst?.setMatrixAt(v, this.hiddenMatrix));
          continue;
        }
        const O = A - s.x, $ = W - s.y;
        let Y = O * n + $ * r < -0.2 && Math.hypot(O, $) < 5.2;
        for (let m = 0; !Y && m < l.length; m++) {
          const F = A - l[m].x, _ = W - l[m].y, k = F * n + _ * r;
          k < -0.2 && k > -2.4 && Math.abs(F * r - _ * n) < 0.95 && (Y = !0);
        }
        const X = Y ? 0.22 : 1;
        if (this.wallPillarInst.place(v, X)) {
          const m = D * X + 0.11;
          this.tmpObj.position.set(g, m / 2, I), this.tmpObj.rotation.set(0, 0, 0), this.tmpObj.scale.set(1, m / 1.3, 1), this.tmpObj.updateMatrix(), this.wallPillarInst.setMatrixAt(v, this.tmpObj.matrix), this.wallPillarCapInst && (this.tmpObj.position.set(g, m + 0.025, I), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallPillarCapInst.setMatrixAt(v, this.tmpObj.matrix));
        }
        const z = this.seenLook(R.visible);
        this.tmpColor.setHex(z ? 16119282 : 6120300), z || this.tmpColor.multiplyScalar(this.memoryLift), this.tmpColor.multiplyScalar(this.leakShade(t, C, A, W, s.x, s.y)), this.applyTorchBake(C, z), this.setColorIfChanged(this.wallPillarInst, v, this.tmpColor) && (y = !0), this.wallPillarCapInst && this.setColorIfChanged(this.wallPillarCapInst, v, this.tmpColor) && (f = !0);
      }
      this.wallPillarInst.placementsPending && (this.shadowDirty = !0, this.wallPillarCapInst && (this.wallPillarCapInst.instanceMatrix.needsUpdate = !0)), this.wallPillarInst.placedAll(), y && this.wallPillarInst.instanceColor && (this.wallPillarInst.instanceColor.needsUpdate = !0), f && this.wallPillarCapInst?.instanceColor && (this.wallPillarCapInst.instanceColor.needsUpdate = !0);
    }
    if (this.wallNicheInst) {
      let y = !1;
      for (let f = 0; f < this.wallNicheCoords.length; f++) {
        const { x: v, y: A, wx: W, wz: g, idx: I, rotY: C } = this.wallNicheCoords[f], D = t.tiles[I], R = this.wallShown[I] === 1;
        let H = !1;
        if (R) {
          const O = v - s.x, $ = A - s.y;
          H = O * n + $ * r < -0.2 && Math.hypot(O, $) < 5.2;
          for (let Y = 0; !H && Y < l.length; Y++) {
            const X = v - l[Y].x, z = A - l[Y].y, m = X * n + z * r;
            m < -0.2 && m > -2.4 && Math.abs(X * r - z * n) < 0.95 && (H = !0);
          }
        }
        if (!R || H) {
          this.wallNicheInst.place(f, Ge) && this.wallNicheInst.setMatrixAt(f, this.hiddenMatrix);
          continue;
        }
        this.wallNicheInst.place(f, 1) && (this.tmpObj.position.set(W, 0.56, g), this.tmpObj.rotation.set(0, C, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.wallNicheInst.setMatrixAt(f, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(D.visible) ? 15790317 : 5199197), this.setColorIfChanged(this.wallNicheInst, f, this.tmpColor) && (y = !0);
      }
      this.wallNicheInst.placedAll(), y && this.wallNicheInst.instanceColor && (this.wallNicheInst.instanceColor.needsUpdate = !0);
    }
    if (this.wadingPropCoords.length) {
      const y = (f, v) => f < 0 || v < 0 || f >= t.width || v >= t.height ? -1 : (this.visualTileTypes[v * t.width + f] || 0) - 1;
      for (const f of this.wadingPropCoords) this.inPool[f.idx] = Qo(y, f.x, f.y) ? 1 : 0;
    }
    this.tileLight && ih(this.tileLight), this.waterCoords.length && _h(t, this.waterTileMemory);
    for (const y of this.floorInsts) {
      const f = this.floorBuckets[y.userData.variantIdx] ?? [];
      let v = !1;
      for (let A = 0; A < f.length; A++) {
        const { x: W, y: g, idx: I, rot: C, tint: D } = f[A], R = t.tiles[I], H = (this.visualTileTypes[I] || 0) - 1;
        if (!R.explored || this.inPool[I] || ds(H) !== 8 || H === E.CollapsingBridge || H === E.StairsDown || R.type === E.StairsDown) {
          y.place(A, Ge) && y.setMatrixAt(A, this.hiddenMatrix);
          continue;
        }
        y.place(A, 1) && (this.tmpObj.position.set(W, -0.07, g), this.tmpObj.rotation.set(0, C, 0), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), y.setMatrixAt(A, this.tmpObj.matrix));
        const O = this.visualTileTypes[I] - 1, $ = this.seenLook(R.visible);
        O === E.Embers ? (this.tmpColor.setHex($ ? 9066566 : 4600107), this.albedo.setHex(9066566)) : O === E.Grass ? (this.tmpColor.setHex($ ? 7251554 : 4152130), this.albedo.setHex(7251554)) : O === E.Pedestal ? (this.tmpColor.setHex($ ? 14730360 : 8155216), this.albedo.setHex(14730360)) : (this.tmpColor.setHex($ ? 15724782 : 6975867), $ || this.tmpColor.multiplyScalar(this.memoryLift), this.albedo.setHex(15724782)), this.tmpColor.multiplyScalar(D * this.leakShade(t, I, W, g, s.x, s.y)), this.stainStone(W, g), this.applyTorchBake(I, $), this.albedo.multiplyScalar(D), this.writeLight(I, A, y) && (v = !0);
      }
      y.placedAll(), v && y.instanceColor && (y.instanceColor.needsUpdate = !0);
    }
    if (this.tmpObj.rotation.set(0, 0, 0), this.waterInst) {
      let y = !1;
      for (let f = 0; f < this.waterCoords.length; f++) {
        const { x: v, y: A, idx: W } = this.waterCoords[f], g = t.tiles[W], I = g.visible && g.waterDepth === void 0 ? Dh(this.waterTileMemory, t.width, t.height, v, A) : 0;
        if (this.waterDepthSeen[f] = Gh(g, this.waterDepthSeen[f], I), !g.explored || this.visualTileTypes[W] !== E.Water + 1) {
          this.waterInst.place(f, Ge) && this.waterInst.setMatrixAt(f, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(f, 1) && (this.tmpObj.position.set(v, te, A), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(f, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(g.visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(W, f, this.waterInst, this.waterDepthSeen[f]) && (y = !0);
      }
      for (let f = 0; f < this.wadingPropCoords.length; f++) {
        const { x: v, y: A, idx: W } = this.wadingPropCoords[f], g = this.waterCoords.length + f;
        if (!this.inPool[W]) {
          this.waterInst.place(g, Ge) && this.waterInst.setMatrixAt(g, this.hiddenMatrix);
          continue;
        }
        this.waterInst.place(g, 1) && (this.tmpObj.position.set(v, te, A), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.waterInst.setMatrixAt(g, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(t.tiles[W].visible) ? 11847108 : 4872539), this.albedo.setHex(11847108), this.writeLight(W, g, this.waterInst, 0.5) && (y = !0);
      }
      this.waterInst.placedAll(), y && this.waterInst.instanceColor && (this.waterInst.instanceColor.needsUpdate = !0);
    }
    if (this.tileLight && ah(this.tileLight), this.waterField) {
      const y = (f) => {
        const v = (this.visualTileTypes[f] || 0) - 1;
        return v < 0 ? Me.Unknown : v === E.Water || this.inPool[f] ? Me.Water : v === E.Wall || v === E.DoorSecret ? Me.Wall : ii(v) || v === E.Statue || v === E.Crystal ? Me.Solid : Me.Ground;
      };
      if (hh(this.waterField, y, this.waterPresets) && this.bankInst) {
        const f = this.waterField.kinds;
        let v = 0;
        for (const A of this.bankCoords)
          f[A.idx] !== Me.Water || f[A.neighbour] === Me.Water || f[A.neighbour] === Me.Unknown || this.bankInst.setMatrixAt(v++, A.m);
        this.bankInst.count = v, this.bankInst.instanceMatrix.needsUpdate = !0;
      }
      this.waterRings.keep((f, v) => mt(t, Math.round(f), Math.round(v)));
    }
    if (this.lavaInst) {
      let y = !1;
      for (let f = 0; f < this.lavaCoords.length; f++) {
        const { x: v, y: A, idx: W } = this.lavaCoords[f], g = t.tiles[W];
        if (!g.explored || this.visualTileTypes[W] !== E.Lava + 1) {
          this.lavaInst.place(f, Ge) && this.lavaInst.setMatrixAt(f, this.hiddenMatrix);
          continue;
        }
        this.lavaInst.place(f, 1) && (this.tmpObj.position.set(v, -0.06, A), this.tmpObj.scale.set(1, 1, 1), this.tmpObj.updateMatrix(), this.lavaInst.setMatrixAt(f, this.tmpObj.matrix)), this.tmpColor.setHex(this.seenLook(g.visible) ? 16777215 : 6184542), this.setColorIfChanged(this.lavaInst, f, this.tmpColor) && (y = !0);
      }
      this.lavaInst.placedAll(), y && this.lavaInst.instanceColor && (this.lavaInst.instanceColor.needsUpdate = !0);
    }
    if (this.shoreInst) {
      const y = new h.Color(1839632);
      let f = 0;
      for (const v of this.shoreCoords) {
        const A = t.tiles[v.idx], W = t.tiles[v.neighbour];
        v.remembered = Th(A, W, v.remembered), A?.visible && W?.visible && (v.lava = A.type === E.Lava), !(!v.remembered || !v.lava) && (this.shoreInst.setMatrixAt(f, v.m), this.tmpColor.copy(y).multiplyScalar(A.visible ? 1 : 0.8), this.shoreInst.setColorAt(f, this.tmpColor), f++);
      }
      this.shoreInst.count = f, this.shoreInst.instanceColor && (this.shoreInst.instanceColor.needsUpdate = !0), this.shoreInst.instanceMatrix.needsUpdate = !0;
    }
    for (const y of this.decorInsts) {
      let f = !1, v = !1;
      const A = y.placed ?? (y.placed = new Uint8Array(y.items.length)), W = y.tint ?? (y.tint = new Float32Array(y.items.length));
      for (let g = 0; g < y.items.length; g++) {
        const I = y.items[g], C = t.tiles[I.idx], D = I.cut ? I.cut.some((O) => this.wallCutNow[O] === 1) : !1, R = !!C?.explored && this.visualTileTypes[I.idx] !== 0, H = R && !D ? 2 : 1;
        if (A[g] !== H && (A[g] = H, y.inst.setMatrixAt(g, H === 2 ? I.m : this.hiddenMatrix), v = !0), I.col && R) {
          const O = this.seenLook(C.visible) ? 1 : 0.5;
          W[g] !== O && (W[g] = O, this.tmpColor.copy(I.col).multiplyScalar(O), y.inst.setColorAt(g, this.tmpColor), f = !0);
        }
      }
      v && (y.inst instanceof Ft ? y.inst.instanceMatrix.needsUpdate = !0 : ya(y.inst), y.inst.castShadow && (this.shadowDirty = !0)), f && y.inst.instanceColor && (y.inst.instanceColor.needsUpdate = !0, p0(y.inst));
    }
    if (this.fissures) {
      const { inst: y, items: f } = this.fissures, v = (S = this.fissures).placed ?? (S.placed = new Uint8Array(f.length)), A = (P = this.fissures).tint ?? (P.tint = new Float32Array(f.length));
      let W = !1, g = !1;
      for (let I = 0; I < f.length; I++) {
        const C = f[I], D = t.tiles[C.idx], R = !!D?.explored && ds((this.visualTileTypes[C.idx] || 0) - 1) === 8, H = R ? 2 : 1;
        if (v[I] !== H && (v[I] = H, y.setMatrixAt(I, R ? C.m : this.hiddenMatrix), W = !0), R) {
          const O = this.seenLook(D.visible) ? 1 : 0.5;
          A[I] !== O && (A[I] = O, y.setColorAt(I, this.tmpColor.setRGB(O, C.col.g, C.col.b)), g = !0);
        }
      }
      W && (y instanceof Ft ? y.instanceMatrix.needsUpdate = !0 : ya(y)), g && y.instanceColor && (y.instanceColor.needsUpdate = !0);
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
      const v = y.x + (y.fx - y.x) * 0.7, A = y.y + (y.fy - y.y) * 0.7;
      c.push({ x: v, y: 1.08, z: A, c: d, size: 1.5, flick: 1 }), c.push({ x: v, y: 1, z: A, c: u, size: 3.4, flick: 0.65 });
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
    const p = new h.Color(16742948).multiplyScalar(0.2), w = new h.Color(8246268).multiplyScalar(0.4), M = new h.Color(10980346).multiplyScalar(0.5);
    for (const { x: y, y: f, idx: v } of this.lavaCoords)
      t.tiles[v].visible && (y + f) % 2 === 0 && c.push({ x: y, y: 0.05, z: f, c: p, size: 1.7, flick: 0.3 });
    for (const { x: y, y: f, idx: v } of this.glowFeatureCoords) {
      const A = t.tiles[v];
      A?.visible && (A.type === E.Crystal ? c.push({ x: y, y: 0.6, z: f, c: w, size: 1.6, flick: 0 }) : A.type === E.PylonActive && c.push({ x: y, y: 0.9, z: f, c: M, size: 1.8, flick: 0.5 }));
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
    const s = t.tiles.length;
    this.wallShown.length !== s ? this.wallShown = new Uint8Array(s) : this.wallShown.fill(0);
    for (let e = 0; e < this.wallCoords.length; e++) {
      const { x: o, y: a, idx: n } = this.wallCoords[e];
      t.tiles[n].explored && (this.visualTileTypes[n] === E.Wall + 1 || this.visualTileTypes[n] === E.DoorSecret + 1) && this.hasExploredOpenNeighbor(t, o, a) && (this.wallShown[n] = 1);
    }
  }
  hasExploredOpenNeighbor(t, s, e) {
    for (let o = -1; o <= 1; o++)
      for (let a = -1; a <= 1; a++) {
        if (a === 0 && o === 0) continue;
        const n = s + a, r = e + o;
        if (n < 0 || r < 0 || n >= t.width || r >= t.height) continue;
        const l = r * t.width + n, c = this.visualTileTypes[l];
        if (t.tiles[l].explored && c && c !== E.Wall + 1 && c !== E.DoorSecret + 1) return !0;
      }
    return !1;
  }
  sharedRes() {
    if (this.propRes) return this.propRes;
    const t = 32, s = new Float32Array(t * t);
    for (let a = 0; a < t; a++)
      for (let n = 0; n < t; n++) {
        const r = Math.hypot((n + 0.5) / t - 0.5, (a + 0.5) / t - 0.5) / 0.5, l = Math.max(0, 1 - r);
        s[a * t + n] = l * l;
      }
    const e = Na(yi(s, t, t, !0)), o = {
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
      fireBedMat: new h.MeshBasicMaterial({ color: 1312772, alphaMap: e, transparent: !0, opacity: 0.6, depthWrite: !1 }),
      fireGlowMat: new h.MeshBasicMaterial({ color: 16738842, alphaMap: e, transparent: !0, opacity: 0.9, blending: h.AdditiveBlending, depthWrite: !1 }),
      // what a burnt-out fire leaves on bare floor: faint soot, plainly not alight
      scorchMat: new h.MeshBasicMaterial({ color: 788486, alphaMap: e, transparent: !0, opacity: 0.34, depthWrite: !1 }),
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
  static applyPropShadows(t, s) {
    const e = ht.SHADOW_CASTING_PROPS.has(s);
    t.traverse((o) => {
      const a = o;
      if (!a.isMesh) return;
      const n = Array.isArray(a.material) ? a.material[0] : a.material, r = !!n && n.isMeshStandardMaterial === !0 && !n.transparent;
      a.castShadow = e && r, r && (a.receiveShadow = !0);
    });
  }
  placeProp(t, s, e) {
    this.propSeen.add(t);
    const o = this.propMap.get(t);
    if (o && o.sig === s) {
      this.propStats.kept++;
      return;
    }
    o && (this.propsGroup.remove(o.obj), kt(o.obj));
    const a = e();
    ht.applyPropShadows(a, t.slice(0, t.indexOf(":"))), this.propsGroup.add(a), this.propMap.set(t, { obj: a, sig: s, idx: this.propOriginIdx }), this.propStats.built++;
  }
  /**
   * Doors, grass, stairs, traps, fire, gas, chests, items and the rest. Called on every tile update, so it only
   * builds what is new or changed and keeps the rest (#2588 item 1): before, every prop on the floor was thrown
   * away and rebuilt, with new geometry and materials, each step.
   */
  rebuildProps(t) {
    const s = this.sharedRes(), e = (g) => s[g], o = (g) => s[g], a = () => ({ light: o("coverStoneMat"), dark: o("coverStoneDarkMat") }), n = (g, I, C) => (g.position.set(I, 0, C), g);
    this.propSeen.clear(), this.propStats = { built: 0, kept: 0, removed: 0 };
    let r = !1;
    try {
      const g = this.engine.getDotForecast();
      r = g.gas > 0 && g.lethal;
    } catch {
      r = !1;
    }
    const l = this.engine.state.hero, c = [], d = ir(t, l), u = (g, I) => g < 0 || I < 0 || g >= t.width || I >= t.height ? -1 : (this.visualTileTypes[I * t.width + g] || 0) - 1;
    for (let g = 0; g < t.height; g++)
      for (let I = 0; I < t.width; I++) {
        const C = g * t.width + I, D = t.tiles[C];
        if (!D.explored) continue;
        if (!D.visible) {
          (this.visualTileTypes[C] === E.Chasm + 1 || this.visualTileTypes[C] === E.CollapsingBridge + 1) && c.push({ x: I, y: g });
          continue;
        }
        this.propOriginIdx = C;
        const R = `${I},${g}`, H = this.inPool[C] === 1, O = (_) => (H && (_.position.y = te - 0.05), _);
        if (D.trail && D.type === E.Floor) {
          const _ = D.trail / 12;
          let k = 0, G = 0;
          const L = l.x - I, B = l.y - g;
          if (D.trail >= 11 && Math.abs(L) <= 1 && Math.abs(B) <= 1 && (L !== 0 || B !== 0))
            k = L, G = B;
          else {
            let K = D.trail;
            for (let J = -1; J <= 1; J++)
              for (let pt = -1; pt <= 1; pt++) {
                if (pt === 0 && J === 0) continue;
                const vt = I + pt, Mt = g + J;
                if (vt < 0 || Mt < 0 || vt >= t.width || Mt >= t.height) continue;
                const ot = t.tiles[Mt * t.width + vt].trail ?? 0;
                ot > K && (K = ot, k = pt, G = J);
              }
          }
          const T = k !== 0 || G !== 0 ? Math.atan2(-k, -G) : 0, N = Math.round(T / Math.PI * 4);
          this.placeProp(`trail:${R}`, `t${Math.ceil(D.trail / 3)}:${N}`, () => {
            const K = C0(16486972, 0.16 + 0.54 * _, T, (I + g & 1) === 1);
            return K.position.set(I, 0.03, g), K;
          });
        }
        if (D.type === E.DoorClosed || D.type === E.DoorOpen || D.type === E.DoorLocked || D.type === E.BossExitLocked)
          this.placeProp(`door:${R}`, `${D.type}:${u(I - 1, g) === E.Wall}`, () => {
            const _ = I > 0 && u(I - 1, g) === E.Wall, k = D.type === E.DoorLocked ? "locked" : D.type === E.BossExitLocked ? "boss" : "wood", { root: G, hinge: L } = Ac(k, I * 7 + g * 13, o("doorFrameMat"), t.region);
            G.position.set(I, 0, g), G.rotation.y = _ ? 0 : -Math.PI / 2;
            const B = this.doorSwingAnims.get(R);
            let T = D.type === E.DoorOpen ? 1 : D.ajar ? 0.32 : 0;
            if (B) {
              const N = Math.min(1, B.age / B.duration), K = 1 - Math.pow(1 - N, 3);
              T = B.opening ? K : 1 - K;
            }
            return L.rotation.y = T * ua, G.userData.doorKey = R, G.userData.doorHinge = L, G.userData.doorBaseYaw = 0, G;
          });
        else if (D.type === E.Chasm)
          c.push({ x: I, y: g });
        else if (D.type === E.HighGrass)
          this.placeProp(`grass:${R}`, "g", () => nl(I, g, {
            blade: e("grassGeo"),
            moss: e("mossGeo"),
            mushroomStem: e("shroomStemGeo"),
            mushroomCap: e("shroomCapGeo"),
            grasses: [o("grassMat"), o("grassMatLight"), o("grassMatOlive")],
            mushroomStemMaterial: o("shroomStemMat"),
            mushroomCapMaterial: o("shroomCapMat")
          }));
        else if (D.type === E.StairsDown || D.type === E.StairsUp) {
          const _ = !!t.perilousStairs && t.perilousStairs.x === I && t.perilousStairs.y === g;
          this.placeProp(`stairs:${R}`, `${D.type}:${_}:${t.region}`, () => {
            const k = T0(D.type === E.StairsDown, t.region);
            return k.position.set(I, 0, g), _ && (_0(k), k.add(new h.Mesh(vl(), ys()))), k;
          });
        } else if (D.type === E.AlchemyPot)
          this.placeProp(`pot:${R}`, "p", () => {
            const _ = z0();
            return _.position.set(I, 0, g), _;
          });
        else if (D.type === E.Ledge)
          this.placeProp(`ledge:${R}`, "l", () => n(vc(C, a()), I, g));
        else if (D.type === E.Crate) {
          const _ = t.mimicDisguises?.some((k) => k.x === I && k.y === g) ?? !1;
          this.placeProp(`crate:${R}`, `c:${_}`, () => n(yc(C, _), I, g));
        } else if (D.type === E.Pillar)
          this.placeProp(`pillar:${R}`, H ? "pl~" : "pl", () => O(n(Mc(C, a()), I, g)));
        else if (D.type === E.Brazier)
          this.placeProp(`brazier:${R}`, "br", () => {
            const _ = bc(C), k = [];
            for (const [G, L, B, T] of [["fireGeo", "fireMat", 0.8, 0.55], ["fireCoreGeo", "fireCoreMat", 0.8, 0.7]]) {
              const N = new h.Mesh(e(G), o(L));
              N.position.y = xc, N.scale.set(B, T, B), N.userData.base = [B, T], N.userData.ph = C + k.length * 1.7, N.renderOrder = 3, _.add(N), k.push(N);
            }
            return _.userData.fireLayers = k, n(_, I, g);
          });
        else if (D.type === E.Fungus)
          this.placeProp(`fungus:${R}`, "fg", () => n(Ic(C), I, g));
        else if (D.type === E.PuffShroom)
          this.placeProp(`shroom:${R}`, "sh", () => n(Cc(C), I, g));
        else if (D.type === E.Mirror)
          this.placeProp(`mirror:${R}`, H ? "mr~" : "mr", () => O(n(Sc(a()), I, g)));
        else if (D.type === E.Basin)
          this.placeProp(`basin:${R}`, "p", () => n(Pc(C, a()), I, g));
        else if (D.type === E.Barricade)
          this.placeProp(`bar:${R}`, "b", () => {
            const _ = D0();
            return _.position.set(I, 0, g), _;
          });
        else if (D.type === E.Bookshelf)
          this.placeProp(`shelf:${R}`, "s", () => {
            const _ = G0();
            return _.position.set(I, 0, g), _;
          });
        else if (D.type === E.IronBars && t.works?.gates?.some((_) => _.wx === I && _.wy === g || _.x === I && _.y === g)) {
          const _ = t.works.gates.find((k) => k.wx === I && k.wy === g);
          if (_) {
            const k = _.down ? "down" : _.winding ? "winding" : "ready";
            this.placeProp(`winch:${R}`, k, () => n(vh(k), I, g));
          }
        } else if (D.type === E.IronBars)
          this.placeProp(`bars:${R}`, "i", () => {
            const _ = A0();
            return _.position.set(I, 0, g), _;
          });
        else if (D.type === E.Crystal) {
          const _ = !!t.works?.glow?.[C];
          this.placeProp(`crys:${R}`, `${H ? "c~" : "c"}${_}`, () => {
            const k = R0(_);
            return k.position.set(I, 0, g), O(k);
          });
        } else if (D.type === E.Statue && !this.landmarkBody.has(g * t.width + I)) {
          const _ = t.works?.watchers?.find((k) => k.x === I && k.y === g);
          this.placeProp(`statue:${R}`, `${H ? "s~" : "s"}${_ ? `w${!!_.rest}` : ""}`, () => {
            const k = _ ? bh(_.dx, _.dy, !!_.rest) : ja();
            return k.position.set(I, 0, g), O(k);
          });
        } else if (D.type === E.PylonInactive || D.type === E.PylonActive)
          this.placeProp(`pylon:${R}`, `${D.type}`, () => {
            const _ = F0(D.type === E.PylonActive);
            return _.position.set(I, 0, g), D.type === E.PylonActive && (_.userData.bob = I + g), _;
          });
        else if (D.type === E.Floor && t.region === "sewers") {
          const _ = (I * 73856093 ^ g * 19349663) >>> 0, k = I > 0 && u(I - 1, g) === E.Water || I + 1 < t.width && u(I + 1, g) === E.Water || g > 0 && u(I, g - 1) === E.Water || g + 1 < t.height && u(I, g + 1) === E.Water, G = g > 0 && u(I, g - 1) === E.Wall;
          k && _ % 7 === 0 ? this.placeProp(`grate:${R}`, "g", () => {
            const L = new h.Mesh(Bo(), ys());
            return L.position.set(I, 6e-3, g), L.scale.setScalar(0.84), L;
          }) : G && _ % 11 === 0 && this.placeProp(`shroom:${R}`, "m", () => {
            const L = new h.Mesh(Eo(!1), gi());
            return L.position.set(I + (_ % 5 - 2) * 0.12, 0, g - 0.38), L;
          });
        } else if (D.type === E.TrapRevealed) {
          const _ = D.trap?.kind || "dart";
          this.placeProp(`trap:${R}`, `t:${_}`, () => {
            const k = Vo(_);
            return k.position.set(I, 0, g), k;
          });
        } else if (D.type === E.LeverOff || D.type === E.LeverOn) {
          const _ = t.puzzles?.some((k) => k.kind === "sluice" && k.leverX === I && k.leverY === g) || t.rooms.some((k) => k.kind === "boss" && k.id === D.roomId);
          this.placeProp(`lever:${R}`, `${D.type}:${_}`, () => {
            const k = _ ? L0(D.type === E.LeverOn) : B0(D.type === E.LeverOn);
            return k.position.set(I, 0, g), k;
          });
        } else if (D.type === E.PressurePlate)
          this.placeProp(`plate:${R}`, "p", () => {
            const _ = E0();
            return _.position.set(I, 0, g), _;
          });
        else if (D.type === E.PushBlock)
          this.placeProp(`push:${R}`, "p", () => {
            const _ = O0();
            return _.position.set(I, 0, g), _;
          });
        else if (D.type === E.SealedDoor)
          this.placeProp(`seal:${R}`, `g:${u(I - 1, g) === E.Wall}:${u(I + 1, g) === E.Wall}`, () => {
            const _ = I > 0 && u(I - 1, g) === E.Wall, k = I < t.width - 1 && u(I + 1, g) === E.Wall, G = W0();
            return G.position.set(I, 0, g), G.rotation.y = _ || k ? 0 : Math.PI / 2, G;
          });
        else if (D.type === E.VaultGate) {
          const _ = t.puzzles?.some((G) => G.kind === "sluice" && G.gateX === I && G.gateY === g), k = u(I - 1, g) === E.Wall || u(I + 1, g) === E.Wall;
          this.placeProp(`gate:${R}`, `g:${_}:${k}`, () => {
            const G = V0(_);
            return G.position.set(I, 0, g), G.rotation.y = k ? 0 : Math.PI / 2, G;
          });
        } else D.type === E.CollapsingBridge && (c.push({ x: I, y: g }), this.placeProp(`plank:${R}`, "p", () => {
          const _ = N0();
          _.position.set(I, 0, g);
          const k = (G, L) => G >= 0 && L >= 0 && G < t.width && L < t.height && u(G, L) === E.Chasm;
          return (k(I, g - 1) || k(I, g + 1)) && (_.rotation.y = Math.PI / 2), _;
        }));
        if (D.visible && D.bonePile && this.placeProp(`bone:${R}`, `b:${D.bonePile}`, () => {
          const _ = new h.Mesh(gl(), gi());
          return _.position.set(I, 0, g), _.rotation.y = (I * 5 + g * 3) % 6, _;
        }), D.visible && D.fire > 0) {
          this.placeProp(`fire:${R}`, "f", () => {
            const k = new h.Group();
            k.position.set(I, 0, g);
            const G = I * 7.31 + g * 3.17, L = (ot) => {
              const ct = o(ot).clone();
              return ct.userData = { fireClone: !0 }, ct;
            }, B = L("fireBedMat"), T = L("fireGlowMat"), N = L("emberMat");
            k.userData.fireMats = { bed: B, glow: T, ember: N }, k.userData.fireLife = Cl(D.fire), k.userData.fireKey = `fire:${R}`;
            const K = new h.Mesh(e("fireBedGeo"), B);
            K.position.y = 0.012;
            const J = new h.Mesh(e("fireBedGeo"), T);
            J.position.y = 0.016, J.scale.setScalar(1.1), k.userData.fireGlow = J, k.userData.firePhase = G, k.add(K, J);
            const pt = this.gfxQuality === "low" || is();
            for (let ot = 0; ot < (pt ? 2 : 5); ot++) {
              const ct = G + ot * 1.26, Pt = new h.Mesh(e("emberGeo"), N);
              Pt.position.set(Math.cos(ct) * (0.12 + ot % 3 * 0.07), 0.02, Math.sin(ct) * (0.12 + ot % 3 * 0.07)), Pt.rotation.set(ct, ct * 2, 0), k.add(Pt);
            }
            const vt = [], Mt = (ot, ct, Pt, yt, St, _t) => {
              const Lt = new h.Mesh(e(ot), o(ct));
              Lt.position.set(Pt, 0.02, yt), Lt.scale.set(St, _t, St), Lt.userData.base = [St, _t], Lt.userData.ph = G + vt.length * 1.7, Lt.renderOrder = 3, k.add(Lt), vt.push(Lt);
            };
            if (Mt("fireGeo", "fireMat", 0, 0, 1.05, 1), !pt) {
              for (let ot = 0; ot < 3; ot++) {
                const ct = G + ot * 2.09;
                Mt("fireGeo", "fireMidMat", Math.cos(ct) * 0.12, Math.sin(ct) * 0.12, 0.6, 0.55 + ot * 37 % 3 * 0.12);
              }
              Mt("fireGeo", "fireMidMat", 0, 0, 0.7, 0.85);
            }
            return Mt("fireCoreGeo", "fireCoreMat", 0, 0, 1, 1), k.userData.fireLayers = vt, k;
          });
          const _ = this.propMap.get(`fire:${R}`)?.obj.userData.fireLife;
          _ && Tl(_, D.fire), this.scorchTiles.delete(R);
        } else D.visible && this.scorchTiles.has(R) && D.type !== E.Water && !this.propMap.has(`fire:${R}`) && this.placeProp(`scorch:${R}`, "s", () => {
          const _ = new h.Mesh(e("fireBedGeo"), o("scorchMat"));
          return _.position.set(I, 9e-3, g), _.rotation.y = (I * 1.7 + g * 2.3) % Math.PI, _.scale.setScalar(0.85), _;
        });
        if (D.visible && D.toxicGas > 0.5) {
          const _ = Math.min(10, Math.round(D.toxicGas)), k = r && Math.max(Math.abs(I - l.x), Math.abs(g - l.y)) <= 2 && D.toxicGas > 0.8;
          this.placeProp(`gas:${R}`, `${_}:${k}`, () => {
            const G = $0(I * 7 + g, D.toxicGas, k);
            return G.position.set(I, 0, g), G;
          });
        }
        if (D.visible && (D.steam ?? 0) > 0) {
          const _ = D.steam ?? 0;
          this.placeProp(`steam:${R}`, `${_}`, () => {
            const k = U0(I * 11 + g, _);
            return k.position.set(I, 0, g), k;
          });
        }
        if (D.visible && (D.ward ?? 0) > 0) {
          const _ = Math.min(8, D.ward), k = au((G, L) => (t.tiles[L * t.width + G]?.ward ?? 0) > 0, I, g);
          this.placeProp(`ward:${R}`, `${_}:${k.join(";")}`, () => {
            const G = ou(_, k);
            return G.position.set(I, 0, g), G;
          });
        }
        if (D.visible && D.type === E.Ice) {
          const _ = (D.ice ?? 0) <= or;
          this.placeProp(`ice:${R}`, `${_}`, () => n(mo(C, _), I, g));
        }
        const $ = t.works?.gates?.find((_) => _.x === I && _.y === g);
        $ && this.placeProp(`dropgate:${R}`, `${!!$.down}`, () => {
          const _ = n(Ph(!!$.down), I, g);
          return _.rotation.y = Ih(t, I, g) ? 0 : Math.PI / 2, _;
        });
        const Y = t.works?.vents?.find((_) => _.x === I && _.y === g);
        Y && this.placeProp(`vent:${R}`, `${D.heat ?? 0}:${!!Y.iced}`, () => n(kh(D.heat ?? 0, !!Y.iced, C), I, g));
        const X = D.visible ? t.seeps?.find((_) => _.x === I && _.y === g) : void 0;
        if (X && this.placeProp(`seep:${R}`, X.state ?? "open", () => {
          const _ = Vo("toxic_vent");
          return X.state === "iced" && _.add(mo(C, !1)), n(_, I, g);
        }), D.visible && (D.oil ?? 0) > 0) {
          const _ = D.oil ?? 0;
          this.placeProp(`oil:${R}`, `${_}`, () => {
            const k = H0(I * 13 + g, _);
            return k.position.set(I, 0, g), k;
          });
        }
        const z = t.flares?.find((_) => _.x === I && _.y === g && _.turns > 0);
        D.visible && z && this.placeProp(`flare:${R}`, z.candle ? `candle${z.turns <= 8 ? ":low" : ""}` : `${z.turns}`, () => {
          const _ = z.candle ? j0(z.turns <= 8) : X0(I * 17 + g, z.turns);
          return _.position.set(I, 0, g), _;
        });
        const m = d.find((_) => _.x === I && _.y === g);
        m && this.placeProp(`gloam:${R}`, m.kind, () => {
          const _ = Y0(m.kind);
          return _.position.set(I, 0.03, g), _;
        });
        const F = t.signs?.find((_) => _.x === I && _.y === g);
        if (F) {
          const _ = ar(F.id)?.by ?? "flame";
          this.placeProp(`sign:${R}`, `${_}:${!!F.read}`, () => {
            const k = wd(_, !!F.read, I * 7919 + g * 104729);
            return k.position.set(I, 0.026, g), k;
          });
        }
        if (D.type === E.DoorSecret) {
          const _ = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 }
          ];
          for (const k of _) {
            const G = I + k.dx, L = g + k.dz;
            if (G < 0 || L < 0 || G >= t.width || L >= t.height) continue;
            const B = t.tiles[L * t.width + G], T = u(G, L);
            if (!(!B || !B.explored || T < 0 || T === E.Wall || T === E.Void || T === E.DoorSecret)) {
              this.placeProp(`crack:${R}`, `${k.dx},${k.dz}`, () => {
                const N = new h.Mesh(Sl((I + g) % 3), o("crackMat"));
                return N.rotation.y = Math.atan2(k.dx, k.dz), N.position.set(I + k.dx * 0.512, 0.52, g + k.dz * 0.512), N;
              }), B.visible && this.placeProp(`draft:${R}`, `${k.dx},${k.dz}`, () => {
                const N = o("draftMat").clone();
                N.userData.shared = !1;
                const K = new h.Mesh(e("draftGeo"), N);
                return K.position.set(I + k.dx * 0.54, 0.42, g + k.dz * 0.54), K.userData.secretDraft = {
                  bx: I + k.dx * 0.52,
                  bz: g + k.dz * 0.52,
                  dx: k.dx,
                  dz: k.dz,
                  phase: (I * 1.7 + g * 2.3) % 6.28
                }, K;
              });
              break;
            }
          }
        }
      }
    if (this.propOriginIdx = -1, c.length) {
      const g = c.map(({ x: C, y: D }) => `${C},${D}`).join(";");
      this.placeProp("rim:batch", g, () => Il(c, e("rimGeo"), o("rimMat")));
      const I = xl(c, (C, D) => {
        const R = u(C, D);
        return R < 0 || R === E.Void ? null : R === E.Chasm || R === E.CollapsingBridge;
      });
      this.placeProp("rimedge:batch", I.map((C) => `${C.x},${C.y},${C.dx},${C.dy}`).join(";"), () => bl(I));
    }
    for (const g of t.chests)
      !t.tiles[g.y * t.width + g.x]?.visible || g.opened && g.isMimic || (this.propOriginIdx = g.y * t.width + g.x, this.placeProp(`chest:${g.id}`, `${g.x},${g.y}:${g.opened}:${!!g.isMimic}:${!!g.cursed}`, () => {
        const C = K0(g.opened, !!g.isMimic), D = `${g.x},${g.y}`;
        C.userData.chestTile = D;
        const R = this.chestOpenAnims.get(D);
        if (R && g.opened && (C.userData.chestLid.rotation.x = go(R.age * R.speed)), g.cursed && !g.opened) {
          const H = new h.Mesh(
            new h.RingGeometry(0.36, 0.44, 6),
            new h.MeshBasicMaterial({ color: 9133302, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
          );
          H.rotation.x = -Math.PI / 2, H.position.y = 0.025, C.add(H);
        }
        return C.position.set(g.x, 0, g.y), C;
      }));
    for (const g of t.shrines ?? [])
      t.tiles[g.y * t.width + g.x]?.visible && (this.propOriginIdx = g.y * t.width + g.x, this.placeProp(`shrine:${g.x},${g.y}`, `${g.kind}:${g.used}:${!!g.isMimic}`, () => {
        const C = q0(g.kind, g.used);
        if (!g.used && g.isMimic) {
          const D = new h.Mesh(
            new h.RingGeometry(0.32, 0.42, 24),
            new h.MeshBasicMaterial({ color: 15680580, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.45, depthWrite: !1 })
          );
          D.rotation.x = -Math.PI / 2, D.position.y = 0.025, C.add(D);
        }
        return C.position.set(g.x, 0, g.y), C;
      }));
    for (const g of t.stations ?? []) {
      const I = g.y * t.width + g.x;
      t.tiles[I]?.explored && (this.propOriginIdx = I, this.placeProp(`station:${g.id}`, `${g.kind}:${g.used}`, () => n(rd(g.kind, g.used), g.x, g.y)));
    }
    for (const g of t.campfires ?? []) {
      const I = g.y * t.width + g.x;
      !t.tiles[I]?.explored || t.strange?.x === g.x && t.strange.y === g.y || (this.propOriginIdx = I, this.placeProp(`campfire:${g.id}`, "", () => n(ld(), g.x, g.y)), t.tiles[I].visible && (this.placeProp(`campflame:${g.id}`, "", () => n(hd(g.x * 1.7 + g.y), g.x, g.y)), g.npc && !g.npc.traded && this.placeProp(`camper:${g.id}`, g.npc.name, () => {
        const C = Ei(g.npc.name);
        return C.position.set(g.x + 0.34, 0, g.y - 0.3), C.userData.phase = g.x + g.y, C;
      })));
    }
    for (const g of t.weakWalls ?? []) {
      if (g.breached || !g.seen) continue;
      const I = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([C, D]) => {
        const R = t.tiles[(g.y + D) * t.width + g.x + C];
        return R?.explored && Qa(R.type);
      });
      I.length && (this.propOriginIdx = (g.y + I[0][1]) * t.width + g.x + I[0][0], this.placeProp(`weakwall:${g.x},${g.y}`, I.join(";"), () => n(cd(I.map(([C, D]) => ({ dx: C, dz: D }))), g.x, g.y)));
    }
    for (const g of t.barrels ?? [])
      !g.intact || !t.tiles[g.y * t.width + g.x]?.visible || (this.propOriginIdx = g.y * t.width + g.x, this.placeProp(`barrel:${g.x},${g.y}`, `${g.kind}`, () => {
        const C = Ha(g.kind);
        return C.position.set(g.x, 0, g.y), C;
      }));
    for (const g of t.groundItems) {
      if (!t.tiles[g.y * t.width + g.x]?.visible) continue;
      this.propOriginIdx = g.y * t.width + g.x;
      const C = this.engine.getItemDisplayColor(g.item);
      this.placeProp(`item:${g.item.id}`, `${g.x},${g.y}:${C}:${g.item.templateId}:${g.item.quantity}`, () => {
        const D = wo(g.item, C);
        return D.position.set(g.x, 0, g.y), D.userData.bob = g.x * 2 + g.y, D;
      });
    }
    const p = /* @__PURE__ */ new Map();
    for (const g of t.shopItems) p.set(g.y * t.width + g.x, g);
    const w = t.merchant ? new Set(t.merchant.slots.map((g) => g.y * t.width + g.x)) : null;
    for (const g of t.rooms) {
      if (g.kind !== "shop" || t.merchant?.closed) continue;
      const I = [];
      let C = !1;
      for (let H = g.y + 1; H < g.y + g.h - 1; H++)
        for (let O = g.x + 1; O < g.x + g.w - 1; O++) {
          const $ = H * t.width + O;
          t.tiles[$]?.explored && this.visualTileTypes[$] !== 0 && (C = !0), t.tiles[$]?.type === E.Floor && (w ? w.has($) : p.has($)) && I.push($);
        }
      if (!C) continue;
      this.propOriginIdx = -1, this.placeProp(`shop:rug:${g.id}`, `${g.x},${g.y},${g.w},${g.h}`, () => {
        const H = td(Math.max(1, g.w - 2.4), Math.max(1, g.h - 2.4));
        return H.position.set(g.x + (g.w - 1) / 2, 0, g.y + (g.h - 1) / 2), H;
      }), I.forEach((H, O) => {
        const $ = H % t.width, Y = Math.floor(H / t.width), X = p.get(H);
        t.tiles[H]?.visible && (this.propOriginIdx = H, this.placeProp(`shop:stall:${H}`, X ? `${X.price}:${X.originalPrice ?? ""}:${X.showpiece ?? ""}` : "sold", () => {
          const z = Jc(X?.price, X?.isDeal ? X.originalPrice : void 0, O, X?.showpiece);
          return z.position.set($, 0, Y), z;
        }));
      });
      const D = nr(t, g), R = D ? D.y * t.width + D.x : -1;
      if (R >= 0 && t.tiles[R]?.visible) {
        this.propOriginIdx = R;
        const H = R % t.width, O = Math.floor(R / t.width), $ = t.merchant?.kind;
        this.placeProp(`shop:merchant:${g.id}`, `${H},${O},${$ ?? ""}`, () => {
          const Y = Qc($);
          return Y.position.set(H + 0.22, 0, O + 0.22), Y.userData.phase = H * 1.3 + O, Y;
        });
      }
    }
    for (const g of t.shopItems) {
      if (!t.tiles[g.y * t.width + g.x]?.visible) continue;
      this.propOriginIdx = g.y * t.width + g.x;
      const C = this.engine.getItemDisplayColor(g.item);
      this.placeProp(`shop:${g.item.id}`, `${g.x},${g.y}:${C}`, () => {
        const D = wo(g.item, C);
        return D.position.set(g.x - 0.06, ee + 0.04, g.y - 0.06), D.scale.setScalar(0.85), D.userData.bob = g.x + g.y, D.userData.bobBase = ee + 0.04, D.userData.bobAmp = 0.03, D;
      });
    }
    if (t.questNpc && !t.questNpc.rewardClaimed) {
      const g = t.questNpc;
      t.tiles[g.y * t.width + g.x]?.visible && (this.propOriginIdx = g.y * t.width + g.x, this.placeProp("npc", `${g.x},${g.y}:${g.npcName}`, () => {
        const C = jc(g.npcName);
        return C.position.set(g.x, 0, g.y), C.userData.phase = g.x * 1.3 + g.y, C;
      }));
    }
    for (const g of t.sconces ?? [])
      t.tiles[g.fy * t.width + g.fx]?.visible && (this.propOriginIdx = g.fy * t.width + g.fx, this.placeProp(`sconce:${g.id}`, `${g.lit}`, () => {
        const C = Q0(g.lit, g.fx - g.x, g.fy - g.y);
        return C.position.set(g.x, 0, g.y), C;
      }));
    const M = t.inscription;
    M?.seen && (this.propOriginIdx = M.fy * t.width + M.fx, this.placeProp("inscription", `${M.entry}:${!!M.read}:${M.x},${M.y}`, () => {
      const g = Z0(rr(M), !!M.read, M.fx - M.x, M.fy - M.y);
      return g.position.set(M.x, 0, M.y), g;
    }));
    const S = t.wayside;
    S && (t.tiles[S.fy * t.width + S.fx]?.visible || t.tiles[S.y * t.width + S.x]?.visible) && (this.propOriginIdx = S.fy * t.width + S.fx, this.placeProp(`wayside:${S.id}`, `${S.kind}:${!!S.used}`, () => {
      const g = J0(S.kind, !!S.used, S.fx - S.x, S.fy - S.y);
      return g.position.set(S.x, 0, S.y), g;
    }));
    const P = t.strange;
    P && t.tiles[P.y * t.width + P.x]?.explored && (this.propOriginIdx = P.y * t.width + P.x, this.placeProp(`strange:${P.id}`, `${!!P.done}`, () => {
      const g = pd(P.id, !!P.done);
      return g.position.set(P.x, 0, P.y), g;
    }));
    const y = t.legacy;
    y && t.tiles[y.y * t.width + y.x]?.explored && (this.propOriginIdx = y.y * t.width + y.x, this.placeProp(`legacy:${y.who.id}`, "", () => {
      const g = xd(lr(y.who.id));
      return g.position.set(y.x, 0, y.y), g;
    }));
    for (const g of t.ways ?? [])
      !g.seen || g.open || !t.tiles[g.fy * t.width + g.fx]?.explored || (this.propOriginIdx = g.fy * t.width + g.fx, this.placeProp(`way:${g.id}`, `${g.worked ?? 0}`, () => {
        const I = dd(g.id, (g.worked ?? 0) > 0, g.fx - g.x, g.fy - g.y);
        return I.position.set(g.x, 0, g.y), I;
      }));
    const f = t.meeting;
    f && !(f.done && hr(f.id)?.leaves) && t.tiles[f.y * t.width + f.x]?.explored && (this.propOriginIdx = f.y * t.width + f.x, this.placeProp(`meeting:${f.id}`, `${!!f.done}`, () => {
      const g = ud(f.id, !!f.done);
      return g.position.set(f.x, 0, f.y), g;
    }));
    const v = t.veiled;
    if (v?.seen && t.tiles[v.fy * t.width + v.fx]?.visible) {
      const g = cr(this.engine.state.hero);
      this.propOriginIdx = v.fy * t.width + v.fx, this.placeProp(`veiled:${v.kind}`, `${!!v.used}:${g}`, () => {
        const I = fd(v.kind, !!v.used, g, v.fx - v.x, v.fy - v.y);
        return I.position.set(v.x, 0, v.y), I;
      });
    }
    for (const g of t.power?.sockets ?? []) {
      if (!t.tiles[g.fy * t.width + g.fx]?.visible) continue;
      this.propOriginIdx = g.fy * t.width + g.fx;
      const I = dr[g.kind].cost, C = t.power.left >= I;
      this.placeProp(`socket:${g.kind}`, `${!!g.on}:${C}`, () => {
        const D = wc(g.kind, I, !!g.on, C, g.fx - g.x, g.fy - g.y);
        return D.position.set(g.x, 0, g.y), D;
      });
    }
    if (t.breathing) {
      const g = ur(t.breathing);
      for (const [I, C, D, R, H] of [
        ["now", g.now, "aoe", 11006928, 0.55],
        ["next", g.next, "hover", 16639626, g.inTurns <= 1 ? 0.95 : 0.6]
      ])
        t.tiles[C.y * t.width + C.x]?.visible && (this.propOriginIdx = C.y * t.width + C.x, this.placeProp(`breath:${I}`, `${C.x},${C.y}:${H}`, () => {
          const O = me(D, R, 2.9, H);
          return O.rotation.x = -Math.PI / 2, O.position.set(C.x, 0.05, C.y), O;
        }));
    }
    const A = t.explorer;
    A && A.state === "waiting" && t.tiles[A.y * t.width + A.x]?.visible && (this.propOriginIdx = A.y * t.width + A.x, this.placeProp("explorer", `${A.x},${A.y}`, () => {
      const g = Yc();
      return g.position.set(A.x, 0.02, A.y), g;
    }));
    const W = t.questNpc;
    if (W && W.prisonerX !== void 0 && W.prisonerY !== void 0 && !W.prisonerFreed) {
      const g = W.prisonerX, I = W.prisonerY;
      t.tiles[I * t.width + g]?.visible && (this.propOriginIdx = I * t.width + g, this.placeProp("prisoner", `${g},${I}`, () => {
        const C = Xc();
        return C.position.set(g, 0.02, I), C;
      }));
    }
    for (const [g, I] of this.propMap) {
      if (this.propSeen.has(g)) continue;
      const C = t.tiles[I.idx];
      if (!(g.startsWith("fire:") || g.startsWith("gas:") || g.startsWith("draft:")) && C?.explored && !C.visible) continue;
      const R = I.obj.userData.fireLife;
      if (R && C?.visible && R.outAge < Gl) {
        _l(R), this.propSeen.add(g);
        continue;
      }
      this.propsGroup.remove(I.obj), kt(I.obj), this.propMap.delete(g), this.propStats.removed++;
    }
  }
  /** An additive pool of light lying on the floor (a spell's glow, the level-up's warmth); caller owns it. */
  floorGlow(t, s, e, o, a) {
    const n = le("glow", e, o, a), r = n.material;
    return r.blending = h.AdditiveBlending, r.depthWrite = !1, n.rotation.x = -Math.PI / 2, n.position.set(t, 0.035, s), n.renderOrder = 3, this.fxGroup.add(n), n;
  }
  /** A turning rune circle on the floor that spreads and fades (level-up). */
  spawnRune(t, s, e, o, a, n, r, l) {
    const c = le("rune", e, o, 0), d = c.material;
    d.blending = h.AdditiveBlending, c.rotation.x = -Math.PI / 2, c.position.set(t, 0.05, s), c.renderOrder = 4, this.fxGroup.add(c), this.transientFx.push({ mesh: c, age: 0, life: a, kind: "rune", spin: n, grow: r, peak: l });
  }
  spawnShockwaveRing(t, s, e, o = 0.45) {
    this.waterImpact(t, s, 0.9);
    const a = new h.Mesh(
      new h.RingGeometry(0.18, 0.34, 24),
      new h.MeshBasicMaterial({ color: e, side: h.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: 0.85, depthWrite: !1 })
    );
    a.rotation.x = -Math.PI / 2, a.position.set(t, 0.08, s), this.fxGroup.add(a), this.transientFx.push({ mesh: a, age: 0, life: o, kind: "ring" });
  }
  /** Screen pan -1..1 of a world point, for positional ambience. */
  panOf(t, s) {
    return this.tmpV3.set(t, 0.3, s).project(this.viewCam), Math.max(-1, Math.min(1, this.tmpV3.x));
  }
  /** The preset of the pool under a point this viewer can see, or null off the water. */
  onWater(t, s) {
    const e = this.engine.getFloor(), o = Math.round(t), a = Math.round(s);
    if (o < 0 || a < 0 || o >= e.width || a >= e.height) return null;
    const n = a * e.width + o, r = e.tiles[n];
    return !r?.visible || r.type !== E.Water ? null : a0[ai[this.waterPresets[n]] ?? "sewer"];
  }
  /** One footfall in water: a ring that leans the way the body moves, and droplets kicked ahead of it. */
  wadeFx(t, s, e, o, a, n) {
    const r = this.onWater(s, e);
    if (!r) return;
    const l = t.root.userData.gait === "hover", c = Cs(t.kind ?? ""), d = Math.max(0.6, Math.min(2, t.baseScale)) * (c === "stone" || c === "metal" ? 1.4 : 1), u = d >= 1.3, p = Math.hypot(o, a) || 1, w = t.root.userData.waterFoot = (t.root.userData.waterFoot ?? 1) * -1;
    this.waterRings.add(s - a / p * 0.09 * w, e + o / p * 0.09 * w, (l ? 0.12 : 0.34 * d) * (n ? 1.5 : 1), o, a), !(l || this.particleQuality === "low") && (it(this.pool, "water", { x: s, y: te, z: e, dx: o / p * 0.7, dz: a / p * 0.7, color: r.splash, intensity: (n ? 0.8 : 0.4) * d, scale: 0.5 + 0.12 * d }), u && t !== this.heroVisual && this.splashCue(s, e, n ? 0.7 : 0.45));
  }
  /** Something struck or fell into water: a ring and a splash by its weight. Several cues for one blow count once. */
  waterImpact(t, s, e, o = 0, a = 0) {
    const n = this.onWater(t, s);
    if (!n || this.reduceMotion) return;
    const r = this.lastSplash;
    if (this.elapsed - r.at < 0.12 && Math.hypot(r.x - t, r.z - s) < 0.6) return;
    this.lastSplash = { x: t, z: s, at: this.elapsed }, this.waterRings.add(t, s, e, o, a);
    const l = Math.hypot(o, a) || 1;
    this.combatParticles && it(this.pool, "water", { x: t, y: te, z: s, dx: o / l * 0.5, dz: a / l * 0.5, color: n.splash, intensity: (0.5 + e) * this.combatParticleIntensity * (this.particleQuality === "low" ? 0.5 : 1), scale: 0.6 + e * 0.5 }), this.splashCue(t, s, Math.min(1, e));
  }
  splashCue(t, s, e) {
    const o = this.heroVisual.root.position, a = 1 - Math.hypot(t - o.x, s - o.z) / 10;
    a > 0 && this.callbacks.onAmbientCue?.("splash", this.panOf(t, s), e * a);
  }
  ripple(t, s, e, o = 0.012) {
    if (!us(this.engine.getFloor(), t, s, 0.03)) return;
    let a = this.ripples.find((n) => !n.mesh.visible);
    if (!a) {
      if (this.ripples.length >= 12) return;
      const n = new h.RingGeometry(0.82, 1, 28);
      n.rotateX(-Math.PI / 2);
      const r = new h.MeshBasicMaterial({ color: 13624558, transparent: !0, opacity: 0, depthWrite: !1 }), l = new h.Mesh(n, r);
      l.renderOrder = 3, this.scene.add(l), a = { mesh: l, age: 0, life: 1, max: e }, this.ripples.push(a);
    }
    a.mesh.position.set(t, o, s), a.mesh.scale.setScalar(0.02), a.mesh.visible = !0, a.age = 0, a.life = 0.9 + e * 0.6, a.max = e;
  }
  /**
   * Cosmetic life in the rooms the hero can see. Purely visual: it reads the floor and never touches game state, so
   * it can't affect movement, bots or turns. Off on Low graphics and with reduced motion (rings still finish).
   */
  updateAmbientLife(t, s, e) {
    for (const a of this.ripples) {
      if (!a.mesh.visible) continue;
      const n = Math.round(a.mesh.position.x), r = Math.round(a.mesh.position.z);
      if (n < 0 || r < 0 || n >= s.width || r >= s.height || !s.tiles[r * s.width + n]?.visible) {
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
      if (!us(s, a.mesh.position.x, a.mesh.position.z, d)) {
        a.mesh.visible = !1;
        continue;
      }
      a.mesh.scale.setScalar(d), a.mesh.material.opacity = 0.42 * (1 - l) * (1 - l);
    }
    if (this.ambientTimer -= t, this.ambientTimer <= 0 && this.callbacks.onAmbientField) {
      this.ambientTimer = 0.4;
      let a = 1 / 0, n = e.x, r = e.z;
      for (const y of this.torchLights) {
        if (!y.flame.visible) continue;
        const f = Math.hypot(y.x - e.x, y.y - e.z);
        f < a && (a = f, n = y.x, r = y.y);
      }
      for (const y of this.themeGlows) {
        if (y.flick < 0.9 || y.size < 1 || !s.tiles[y.idx]?.visible) continue;
        const f = Math.hypot(y.x - e.x, y.z - e.z);
        f < a && (a = f, n = y.x, r = y.z);
      }
      let l = 0;
      for (const y of this.waterCoords)
        Math.abs(y.x - e.x) > 5 || Math.abs(y.y - e.z) > 5 || s.tiles[y.idx].visible && l++;
      const c = Math.round(e.x), d = Math.round(e.z), u = s.tiles[d * s.width + c], p = u && u.roomId >= 0 ? s.rooms.find((y) => y.id === u.roomId) : void 0, w = s.landmark;
      let M, S = 0, P = 0;
      if (w?.found) {
        const y = w.x + (w.w - 1) / 2, f = w.y + (w.h - 1) / 2, v = Math.hypot(y - e.x, f - e.z);
        v < 10 && (M = pr(w.id)?.sound, S = Math.max(0, 1 - v / 10), P = this.panOf(y, f));
      }
      this.callbacks.onAmbientField({
        landmark: M,
        landmarkNear: S,
        landmarkPan: P,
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
      if ((r >= 0 && l >= 0 && r < s.width && l < s.height ? s.tiles[l * s.width + r] : void 0)?.visible) {
        const u = this.onWater(n.x, n.z);
        u ? this.waterRings.add(n.x, n.z, 0.2) : this.ripple(n.x, n.z, 0.22), it(this.pool, "water", { x: n.x, y: u ? te : 0, z: n.z, color: u?.splash, intensity: 0.25, scale: 0.45 });
      }
      const d = Math.hypot(n.x - e.x, n.z - e.z);
      d < 9 && this.callbacks.onAmbientCue?.("drip", this.panOf(n.x, n.z), 1 - d / 9);
    }
    if (!this.atmosphereEnabled || this.particleQuality === "low" || this.reduceMotion) return;
    const o = cc(this.particleQuality, is());
    if (this.moteSpawnAccum += t, this.moteSpawnAccum >= 0.35) {
      this.moteSpawnAccum = 0;
      const a = Math.round(e.x), n = Math.round(e.z), r = a >= 0 && n >= 0 && a < s.width && n < s.height ? s.tiles[n * s.width + a] : void 0, l = r && r.roomId >= 0 ? this.roomThemes.get(r.roomId) : void 0;
      if (this.builtRegion === "halls" && o.ashEmbers > 0) {
        const c = Math.max(1, Math.round(o.ashEmbers / 14));
        for (let d = 0; d < c; d++) {
          const u = e.x + (Math.random() - 0.5) * 9, p = e.z + (Math.random() - 0.5) * 9, w = Math.round(u), M = Math.round(p), S = w >= 0 && M >= 0 && w < s.width && M < s.height ? s.tiles[M * s.width + w] : void 0;
          if (!S?.visible || S.type === E.Wall || S.type === E.Chasm) continue;
          const P = d % 2 === 0;
          this.pool.emit(u, 0.12 + Math.random() * 0.4, p, (Math.random() - 0.5) * 0.18, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.18, P ? 7893356 : 16347926, P ? 0.045 : 0.036, 1.8 + Math.random() * 0.8, -0.18, { shape: "soft", turbulence: 0.22, opacity: P ? 0.42 : 0.72 });
        }
      } else if (o.dustMotes > 0 && (l === "collapsed" || l === "shrine" || this.builtRegion === "prison" || this.builtRegion === "metropolis")) {
        const c = Math.max(1, Math.round(o.dustMotes / 12));
        for (let d = 0; d < c; d++) {
          const u = e.x + (Math.random() - 0.5) * 7.5, p = e.z + (Math.random() - 0.5) * 7.5, w = Math.round(u), M = Math.round(p), S = w >= 0 && M >= 0 && w < s.width && M < s.height ? s.tiles[M * s.width + w] : void 0;
          !S?.visible || S.type === E.Wall || S.type === E.Chasm || this.pool.emit(u, 0.45 + Math.random() * 1.15, p, (Math.random() - 0.5) * 0.06, 0.04 + Math.random() * 0.06, (Math.random() - 0.5) * 0.06, 16708551, 0.032, 2.4 + Math.random() * 1, 0, { shape: "soft", turbulence: 0.15, opacity: 0.3 });
        }
      }
    }
    for (const a of this.themeEmitters)
      if (a.next -= t, !(a.next > 0)) {
        if (!s.tiles[a.idx]?.visible) {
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
        if (Math.abs(n.x - e.x) > 7 || Math.abs(n.y - e.z) > 7) continue;
        const r = n.x + (Math.random() - 0.5) * 0.7, l = n.y + (Math.random() - 0.5) * 0.7, c = this.onWater(r, l);
        if (!c) continue;
        const d = Math.random();
        if (d < c.drips * 0.65) {
          const u = 1.7 + Math.random() * 0.4, p = Math.sqrt(2 * (u - te) / 9);
          this.pool.emit(r, u, l, 0, 0, 0, c.splash, 0.03, p + 0.02, 9), this.pendingDrips.push({ x: r, z: l, at: this.elapsed + p });
        } else if (d > 1 - c.bubbles * 0.65) {
          for (let u = 0; u < 2; u++) this.waterRings.add(r + (Math.random() - 0.5) * 0.12, l + (Math.random() - 0.5) * 0.12, 0.07 + Math.random() * 0.06);
          Math.random() < 0.25 && this.callbacks.onAmbientCue?.("bubble", this.panOf(r, l), 0.6 * Math.max(0, 1 - Math.hypot(r - e.x, l - e.z) / 9));
        }
        break;
      }
    }
    if (this.lavaEmberTimer -= t, this.lavaEmberTimer <= 0 && this.lavaCoords.length > 0 && this.atmosphereEnabled) {
      this.lavaEmberTimer = (this.particleQuality === "medium" ? 0.5 : 0.26) * (0.6 + Math.random() * 0.8);
      for (let a = 0; a < 6; a++) {
        const n = this.lavaCoords[Math.floor(Math.random() * this.lavaCoords.length)];
        if (Math.abs(n.x - e.x) > 7 || Math.abs(n.y - e.z) > 7 || !s.tiles[n.idx].visible) continue;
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
    const s = {
      sewers: 11844784,
      prison: 12894906,
      caves: 11589844,
      metropolis: 14863508,
      halls: 10130574
    }, e = this.builtDepth >= 21 ? 14256740 : this.builtDepth >= 18 ? 14726268 : void 0;
    this.regionMote = {
      region: this.builtRegion,
      color: e ?? s[this.builtRegion] ?? 12894906,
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
    const s = this.engine.getFloor(), e = this.engine.state.hero, o = tn(e);
    this.heroCloak && (o.hasCloak = !0);
    const a = e.equipment, n = `${e.heroClass}|${a.weapon?.templateId ?? ""}:${e.equipment.weapon?.level ?? 0}:${e.equipment.weapon?.enchant ?? ""}|${a.armor?.templateId ?? ""}:${e.equipment.armor?.tier ?? 1}:${e.equipment.armor?.level ?? 0}|${o.hasShield ? 1 : 0}:${o.hasHelm ? 1 : 0}:${o.hasCloak ? 1 : 0}:${o.hasLantern ? 1 : 0}:${o.lanternLit ? 1 : 0}|${this.heroCloak ?? ""}|${uo(a)}`;
    if (n !== this.heroEquipSig) {
      this.heroEquipSig = n;
      const c = this.heroVisual.root.position.clone(), d = this.heroVisual.body.rotation.y;
      if (this.actorsGroup.remove(this.heroVisual.root), kt(this.heroVisual.root), this.heroVisual = ss(e.heroClass, a, 3718648, o), this.heroCloak) {
        const u = this.heroCloak;
        this.heroVisual.root.traverse((p) => {
          (p.name === "heroCape" || p.name === "equippedCloak") && p.material.color.set(u);
        });
      }
      this.heroVisual.root.position.copy(c), this.heroVisual.body.rotation.y = d, this.actorsGroup.add(this.heroVisual.root);
    }
    let r = this.actorPositions.get(e.id);
    if (!r || t ? (r = { curX: e.x, curZ: e.y, targetX: e.x, targetZ: e.y }, this.actorPositions.set(e.id, r), this.heroVisual.root.position.set(e.x, 0, e.y)) : (r.targetX = e.x, r.targetZ = e.y), vi(this.heroVisual.root, e.statuses), this.heroVisual.statusRing) {
      const c = this.getPrimaryStatusColor(e.statuses);
      this.heroVisual.statusRing.visible = c !== null, c !== null && this.heroVisual.statusRing.material.color.setHex(c);
    }
    this.knownDepth !== s.depth && (this.knownFoes = new Set(s.enemies.map((c) => c.id))), this.knownDepth = s.depth;
    const l = /* @__PURE__ */ new Set();
    for (const c of s.enemies) {
      if (c.hp <= 0) continue;
      l.add(c.id);
      let d = this.enemyVisuals.get(c.id);
      if (!d)
        d = en(c), this.actorsGroup.add(d.root), this.enemyVisuals.set(c.id, d), this.knownDepth === s.depth && !this.knownFoes.has(c.id) && mt(s, c.x, c.y) && (d.rise = 0, this.jumpFx(c.x, c.y, !0)), this.knownFoes.add(c.id), this.actorPositions.set(c.id, { curX: c.x, curZ: c.y, targetX: c.x, targetZ: c.y }), d.root.position.set(c.x, 0, c.y);
      else {
        const w = this.actorPositions.get(c.id);
        t ? (w.curX = w.targetX = c.x, w.curZ = w.targetZ = c.y, d.root.position.set(c.x, 0, c.y)) : (w.targetX = c.x, w.targetZ = c.y);
      }
      const u = s.tiles[c.y * s.width + c.x];
      if (d.root.visible = !!u?.visible, d.wardenAura && (d.wardenAura.visible = !c.isAlly), d.root.userData.facing = c.facingX !== void 0 || c.facingY !== void 0 ? { x: c.facingX ?? 0, y: c.facingY ?? 0 } : null, d.hpBarBg && d.hpBarFill) {
        const w = Math.max(0.01, c.hp / c.maxHp), M = sn(c);
        d.hpBarBg.visible = M.visible, d.hpBarFill.material.color.setHex(M.color), d.hpBarFill.scale.x = w, d.hpBarFill.position.x = -(1 - w) * 0.29;
      }
      if (c.isBoss && d.stageWard && d.stageShards) {
        const w = c.bossPhase ?? 1;
        d.baseScale = c.scale * (1 + (w - 1) * 0.07), d.stageWard.visible = !!c.stageWard, d.stageShards.children.forEach((M, S) => M.visible = S < (w - 1) * 2);
      }
      if (c.isBoss && d.aspect && this.bossMood.set(c.id, fr(s, c).map((w) => w.id)), d.telegraphRing && (d.telegraphRing.visible = c.pumpedUp > 0, d.telegraphRing.material.color.setHex(c.pumpedUp >= 2 ? 15680580 : 3800852)), vi(d.root, c.statuses), d.root.userData.mood = on(c), d.statusRing) {
        const w = this.getPrimaryStatusColor(c.statuses);
        d.statusRing.visible = w !== null, w !== null && d.statusRing.material.color.setHex(w);
      }
      d.sleepSprite && (d.sleepSprite.visible = c.aiState === "sleeping");
      const p = u?.visible && this.engine.state.status === "playing" ? mr(c, s, this.engine.state.hero).kind : null;
      if (d.ready = p ? an(p) : 0, d.aims = p === "ranged" || p === "pull", d.intentSprite) {
        const w = this.intentPips && p ? Lu(p) : null;
        if (d.intentSprite.visible = w !== null, w) {
          const M = d.intentSprite.material, S = nn(w);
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
    this.syncEnemyTelegraphs(), this.lastHoverSig = "", this.targeting && (this.refreshTargeting(), this.aimKey = "", this.hoverTile && this.showHover(this.hoverTile));
  }
  dropEnemyVisual(t, s) {
    this.actorsGroup.remove(s.root), kt(s.root), this.enemyVisuals.delete(t), this.actorPositions.delete(t);
  }
  /** Multi-stage bosses: a line on the floor from each visible ward source to the boss it protects. */
  addWardTethers(t) {
    for (const s of t.enemies) {
      if (!s.wardFor || s.hp <= 0) continue;
      const e = t.enemies.find((r) => r.id === s.wardFor && r.hp > 0);
      if (!e || !t.tiles[s.y * t.width + s.x]?.visible || !t.tiles[e.y * t.width + e.x]?.visible) continue;
      const o = e.x - s.x, a = e.y - s.y, n = new h.Mesh(
        new h.PlaneGeometry(Math.hypot(o, a), 0.07).rotateX(-Math.PI / 2),
        new h.MeshBasicMaterial({ color: new h.Color(e.accentColor), transparent: !0, opacity: 0.6, depthWrite: !1 })
      );
      n.position.set((s.x + e.x) / 2, 0.075, (s.y + e.y) / 2), n.rotation.y = -Math.atan2(a, o), this.telegraphGroup.add(n);
    }
  }
  /**
   * The edge of a guardian's marked ground, drawn as one line round the whole area: thin amber while it winds up, thick
   * red when it lands next. Unlit, so it reads the same in the dark. One draw call.
   */
  outlineGuardianMarks(t, s) {
    const e = t.enemies.find((p) => p.isBoss && p.hp > 0 && p.windup?.turns);
    if (!e) return;
    const o = s.filter((p) => p.sourceEnemyId === e.id), a = new Set(o.map((p) => p.y * t.width + p.x)), n = [];
    for (const p of o)
      for (const [w, M] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
        a.has((p.y + M) * t.width + p.x + w) || n.push({ x: p.x + w * 0.48, z: p.y + M * 0.48, across: M !== 0 });
    if (!n.length) return;
    const r = o.some((p) => p.severity === "critical"), l = e.windup?.pose === "command", c = new h.InstancedMesh(
      new h.PlaneGeometry(1, r ? 0.13 : 0.06).rotateX(-Math.PI / 2),
      new h.MeshBasicMaterial({ color: l ? 12891645 : r ? 16731453 : 16757575, transparent: !0, opacity: r ? 0.95 : 0.8, depthWrite: !1, toneMapped: !1 }),
      n.length
    ), d = new h.Matrix4(), u = new h.Matrix4().makeRotationY(Math.PI / 2);
    n.forEach((p, w) => {
      d.identity(), p.across || d.copy(u), d.setPosition(p.x, 0.05, p.z), c.setMatrixAt(w, d);
    }), c.renderOrder = 3, c.frustumCulled = !1, this.telegraphGroup.add(c);
  }
  syncEnemyTelegraphs() {
    for (const o of [...this.telegraphGroup.children])
      this.telegraphGroup.remove(o), o instanceof h.Mesh && (o.geometry.dispose(), o.material.dispose());
    this.telegraphMeshes = [];
    for (const o of this.enemyVisuals.values())
      o.windupKind = o.aims ? "ranged" : o.ready ? "melee" : "none";
    const t = this.engine.state.status === "playing", s = this.engine.getFloor();
    this.addWardTethers(s);
    const e = t ? gr(s, this.engine.state.hero) : [];
    if (this.fadeBrokenMarks(s, e), e.length !== 0) {
      this.outlineGuardianMarks(s, e);
      for (const o of e) {
        const a = this.enemyVisuals.get(o.sourceEnemyId);
        a && (o.severity === "critical" ? a.windupKind = "critical" : o.kind === "aoe" && a.windupKind !== "critical" ? a.windupKind = "aoe" : o.kind === "ranged" && a.windupKind === "none" ? a.windupKind = "ranged" : o.kind === "melee" && a.windupKind === "none" && (a.windupKind = "melee"));
        const n = o.kind === "aoe" ? o.severity === "critical" ? 14239534 : 12607791 : o.kind === "ranged" ? 12945978 : 11879727, r = o.severity === "critical" ? 0.92 : o.kind === "aoe" ? 0.78 : 0.68, l = o.kind === "ranged" ? "hazard_rune" : "hazard_cracked", c = me(l, n, o.kind === "ranged" ? 0.86 : 0.94, r);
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
            const w = new h.Mesh(p.geo, d);
            w.rotation.x = -Math.PI / 2, w.rotation.z = p.z, w.position.set(o.x, 0.044, o.y), this.telegraphGroup.add(w);
          }
        }
      }
    }
  }
  /** #2726: the pot rises a step with each ingredient, then flares once in the colour of what came out and settles. */
  animateBrews(t) {
    for (let s = this.brews.length - 1; s >= 0; s--) {
      const e = this.brews[s], o = e.age;
      e.age += t * this.animSpeed;
      const a = this.engine.getFloor(), n = this.propMap.get(`pot:${e.y * a.width + e.x}`)?.obj.getObjectByName("potLiquid"), r = 0.16 * e.parts, l = e.age >= r + 0.9;
      if (n) {
        const c = Math.min(e.parts, Math.floor(e.age / 0.16) + 1), d = Math.max(0, Math.min(1, (e.age - r - 0.35) / 0.5));
        n.position.y = l || this.reduceMotion ? 0 : c / e.parts * 0.05 * (1 - d);
        const u = n.children[0].material, p = l ? 0 : Math.max(0, Math.min(1, (e.age - r) / 0.12)) * (1 - d);
        u.color.setHex(yo.color).lerp(new h.Color(e.color), p), u.emissive.setHex(yo.emissive).lerp(new h.Color(e.color), p * 0.8);
      }
      if (o < r && e.age >= r && a.tiles[e.y * a.width + e.x]?.visible) {
        if (this.combatParticles) for (let c = 0; c < 9; c++) this.pool.emit(e.x + (Math.random() - 0.5) * 0.3, 0.55, e.y + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.5, 0.9 + Math.random() * 0.6, (Math.random() - 0.5) * 0.5, e.color, 0.05, 0.6, 1.2, { shape: "soft" });
        this.combatFlashes && this.lightPool.spawn(e.x, 0.8, e.y, e.color, 1.1, 2.6, 0.5);
      }
      l && this.brews.splice(s, 1);
    }
  }
  /**
   * #2744: a blow that was marked and then broken (its owner staggered, stunned or killed) lets its marks go grey and
   * draw in to nothing. A blow that lands simply clears them, under its own impact.
   */
  fadeBrokenMarks(t, s) {
    const e = /* @__PURE__ */ new Map();
    for (const o of s) o.kind === "aoe" && e.set(o.sourceEnemyId, [...e.get(o.sourceEnemyId) ?? [], { x: o.x, y: o.y }]);
    for (const [o, a] of this.markedBy) {
      if (e.has(o)) continue;
      const n = t.enemies.find((l) => l.id === o);
      if (!(!(!n || n.hp <= 0 || n.statuses.some((l) => l.kind === "paralysis" || l.kind === "charm")) || this.reduceMotion))
        for (const { x: l, y: c } of a) {
          if (!t.tiles[c * t.width + l]?.visible) continue;
          const d = me("hazard_cracked", 9147297, 0.94, 0.6);
          d.rotation.x = -Math.PI / 2, d.position.set(l, 0.034, c), this.fxGroup.add(d), this.transientFx.push({ mesh: d, age: 0, life: 0.45, kind: "rune", peak: 0.6, grow: [1, 0.35] });
        }
    }
    this.markedBy = e;
  }
  getPrimaryStatusColor(t) {
    if (!t || t.length === 0) return null;
    for (const s of t)
      if (s.kind === "burning") return 16347926;
    for (const s of t)
      if (s.kind === "bleeding") return 14427686;
    for (const s of t)
      if (s.kind === "poison" || s.kind === "corrosion") return 4906624;
    for (const s of t)
      if (s.kind === "paralysis") return 15381256;
    for (const s of t)
      if (s.kind === "slow" || s.kind === "crippled") return 3718648;
    for (const s of t)
      if (s.kind === "terror" || s.kind === "vulnerable" || s.kind === "blindness" || s.kind === "weakness")
        return 11032055;
    for (const s of t)
      if (s.kind === "invisibility" || s.kind === "levitation") return 9684477;
    return 12167034;
  }
  /**
   * Pause or resume GPU rendering behind full-screen modals (Backpack, Shop, Settings, Journal).
   * Resets perf-window telemetry and auto-quality cadence cleanly; resuming wakes immediately.
   */
  setModalPaused(t) {
    const s = performance.now(), e = this.pacer.setModalPaused(t, s);
    this.lastFrameBusy = !1, e && (this.lastTime = s);
  }
  isModalPaused() {
    return this.pacer.isModalPaused();
  }
  handleContextLost(t) {
    t.preventDefault();
    try {
      const s = this.renderer.info;
      console.error("[torchworn] WebGL context lost", JSON.stringify({
        quality: this.gfxQuality,
        overrides: this.graphicsOverrides,
        gpu: this.gpuNameCached,
        elapsed: Math.round(this.elapsed),
        programs: s.programs?.length ?? 0,
        textures: s.memory.textures,
        geometries: s.memory.geometries,
        calls: s.render.calls,
        triangles: s.render.triangles,
        particles: this.pool.live,
        lodCulled: this.lodCulled,
        floor: this.engine.getFloor().depth,
        events: this.recentEvents,
        memory: ha(this.scene)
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
    this.gpuTimer = this.renderer.capabilities.isWebGL2 ? new ta(t, So(is(), this.gpuNameCached)) : null, window.clearTimeout(this.contextLostTimer), this.scene.traverse((r) => {
      const l = r.material, c = Array.isArray(l) ? l : l ? [l] : [];
      for (const d of c) {
        const u = d;
        for (const p of [u.map, u.normalMap, u.emissiveMap, u.roughnessMap, u.metalnessMap, u.alphaMap, u.aoMap, u.bumpMap, u.envMap])
          p && (p.needsUpdate = !0);
      }
    }), this.tileLight && (this.tileLight.texture.needsUpdate = !0), this.lavaMask && (this.lavaMask.texture.needsUpdate = !0), this.wallOcclusion && (this.wallOcclusion.texture.needsUpdate = !0), this.vision && (this.vision.texture.needsUpdate = !0), this.shoreTex && (this.shoreTex.needsUpdate = !0), this.waterField && (this.waterField.texture.needsUpdate = !0), this.textures.waterNormal.needsUpdate = !0, this.mistTex && (this.mistTex.needsUpdate = !0);
    const s = Math.max(1, this.container.clientWidth), e = Math.max(1, this.container.clientHeight), o = this.postEnabled ? s : 1, a = this.postEnabled ? e : 1, n = this.postEnabled ? this.composerTarget.samples : 0;
    this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.composerTarget = new h.WebGLRenderTarget(o, a, { samples: n }), this.bloomPass = new _e(new h.Vector2(o, a), 0.16, 0.24, 0.88), this.composer = this.buildComposer(this.composerTarget), this.handleResize(), this.builtDepth = -1, this.shadowDirty = !0, this.singlePassDirty = !0, this.rebuildFloor(), this.poke(), this.recoveryBanner.hide(), this.callbacks.onContextRestored?.();
  }
  /**
   * On-device benchmark (§16): for each preset, render continuously for `seconds` while the camera orbits the hero
   * and particle bursts stand in for combat, then report rendered-frame timing and load. Restores quality and
   * camera afterwards; automatic quality step-down is held off while it runs. Presentation only.
   */
  async runBenchmark(t, s, e) {
    const o = this.gfxQuality, a = { ...this.graphicsOverrides }, n = this.targetYaw, r = this.fpsAutoChecked, l = this.isModalPaused();
    l && this.setModalPaused(!1), this.fpsAutoChecked = !0, this.autoHold = !0;
    const c = [];
    try {
      for (let d = 0; d < t.length; d++) {
        const u = t[d];
        this.setGraphicsQuality(u, {}), await new Promise((A) => setTimeout(A, 1500));
        const p = [];
        let w = 0, M = 0, S = 0, P = 0, y = 0, f = 0;
        await new Promise((A) => {
          const W = (g) => {
            f || (f = g), P && p.push(g - P), P = g;
            const I = (g - f) / 1e3;
            if (this.targetYaw = n + I * 0.35, this.poke(), I - y >= 0.5) {
              y = I;
              const D = this.engine.state.hero, R = I * 3;
              it(this.pool, I % 2 < 1 ? "impactSparks" : "fire", { x: D.x + Math.cos(R), z: D.y + Math.sin(R), intensity: 2 });
            }
            const C = this.pacer.getPerfSnapshot();
            C.cpuMs && (w += C.cpuMs, M++), S = Math.max(S, this.pool.live), e?.(u, (d + Math.min(1, I / s)) / t.length), I >= s && p.length > 0 ? A() : requestAnimationFrame(W);
          };
          requestAnimationFrame(W);
        }), this.memoryEstimate = null;
        const v = this.getPerfStats();
        c.push({
          quality: u,
          seconds: s,
          frames: Vr(p),
          cpuMs: M ? Math.round(w / M * 10) / 10 : 0,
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
    const t = this.renderer.getContext(), s = t.getExtension("WEBGL_debug_renderer_info");
    return this.gpuNameCached = String(s ? t.getParameter(s.UNMASKED_RENDERER_WEBGL) : t.getParameter(t.RENDERER)), this.gpuNameCached;
  }
  /** Moves sub-pixel model parts off the render layer; never touches `visible` (modelLod.ts). */
  updateModelLod(t) {
    if (t < this.lodTimer || (this.lodTimer = t + 250, this.lodPixels === 0 && this.lodCulled === 0)) return;
    this.renderer.getDrawingBufferSize(this.lodBuffer);
    const s = this.viewCam;
    let e = 0;
    const o = (a) => {
      a && (a.root.getWorldPosition(this.lodPoint), e += tc(a.root, ec(s, this.lodPoint, this.lodBuffer.y), this.lodPixels));
    };
    o(this.heroVisual);
    for (const a of this.enemyVisuals.values()) o(a);
    for (const a of this.allyVisuals.values()) o(a);
    this.lodCulled = e;
  }
  /** Numbers for the performance panel (#2588 item 10). */
  getPerfStats() {
    const t = this.renderer.info, s = performance.now();
    if (!this.memoryEstimate || s - this.memoryEstimate.at > 2e3) {
      const n = new h.Vector2();
      this.renderer.getDrawingBufferSize(n);
      const r = this.renderer.shadowMap.enabled && this.dirLight.castShadow ? this.dirLight.shadow.mapSize.x * this.dirLight.shadow.mapSize.y * 4 : 0, l = this.postEnabled ? rc(this.composerTarget) + n.x * n.y * 4 * 2 * (1 + 1 / 3) : 0, c = Math.round(n.x * n.y * 8 + r + l);
      this.memoryEstimate = { ...ha(this.scene), targetBytes: c, at: s };
    }
    let e = 0, o = 0;
    this.scene.traverseVisible((n) => {
      const r = n;
      !r.isLight || r.intensity <= 0 || (e++, this.renderer.shadowMap.enabled && r.castShadow && o++);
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
      lights: e,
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
  screenPan(t, s) {
    const e = new h.Vector3(t, 0.5, s).project(this.viewCam);
    return Number.isFinite(e.x) ? Math.max(-1, Math.min(1, e.x * 0.8)) : 0;
  }
  /** Page (client) pixel position of tile (x, y) at item height, or null when it's off screen. */
  screenPoint(t, s) {
    const e = new h.Vector3(t, 0.45, s).project(this.viewCam);
    if (!Number.isFinite(e.x) || Math.abs(e.x) > 1.05 || Math.abs(e.y) > 1.05) return null;
    const o = this.container.getBoundingClientRect();
    return { x: o.left + (e.x + 1) / 2 * o.width, y: o.top + (1 - e.y) / 2 * o.height };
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
    if (!this.fpsAutoChecked || this.photoMode || this.pacer.isRecentActivity(t) || this.projectiles.length || this.brews.length || this.transientFx.length || this.dyingActors.length || this.floaters.length || this.staggerQueue.length || this.pendingImpacts.length || this.slashes.length || this.fireTransitions > 0 || this.composeNow.distanceToSquared(this.composeGoal) > 1e-5 || this.kegRolls.length || this.doorSwingAnims.size || this.chestOpenAnims.size || this.trauma > 0 || this.shakeTime > 0 || this.hitStopTime > 0) return !0;
    const s = `${this.camYaw.toFixed(3)}|${this.camera.zoom.toFixed(3)}|${this.camPitchTarget.toFixed(3)}|${this.panOffset.x.toFixed(2)},${this.panOffset.z.toFixed(2)}|${this.followHero}`;
    return !!this.pacer.checkCameraSignature(s, t);
  }
  onFrameError(t) {
    const s = performance.now();
    if (this.lastFrameErrorAt = s, this.frameErrorTimes = this.frameErrorTimes.filter((e) => s - e < 4e3), this.frameErrorTimes.push(s), this.frameErrorTimes.length === 1 && console.error("[torchworn] render error", t), !(this.frameErrorTimes.length < 3)) {
      if (this.frameErrorTimes = [], this.recoverySteps++, this.recoverySteps === 1)
        try {
          const e = this.postEnabled ? this.gfxQuality === "low" ? "low" : "medium" : void 0;
          e && this.setGraphicsQuality(e, {}), this.resetProps(), this.builtDepth = -1, this.rebuildFloor(), this.syncEntities(!0), this.recenter(!0), this.poke(), this.callbacks.onRenderRecover?.(e);
          return;
        } catch (e) {
          console.error("[torchworn] in-place rebuild failed", e);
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
    const s = typeof document < "u" && document.hidden, e = !s && !this.contextLost && !this.pacer.isModalPaused() && this.isBusy(t), o = this.pacer.shouldDraw(t, {
      busy: e,
      hidden: s,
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
      const z = this.autoGov.sample(n, t / 1e3, e && this.lastFrameBusy);
      z && (this.setGraphicsQuality(z.quality, {}), this.callbacks.onAutoQualityChange?.(z.quality, z.fps, z.direction));
    }
    this.lastFrameBusy = e;
    let l = r;
    this.hitStopTime > 0 && !this.reduceMotion && (this.hitStopTime = Math.max(0, this.hitStopTime - r), l = r * 0.08), this.tickKegRolls(l), this.pendingImpacts.advance(l), this.lightPool.step(r), this.elapsed += l, this.flameWarn && (this.flameWarn.material.opacity = 0.22 + 0.14 * Math.sin(this.elapsed * 4));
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
      const _ = F.curX, k = F.curZ, G = m === this.heroVisual ? pn(this.animSpeed, this.heroContinuousWalk, this.heroAutoWalking) : this.animSpeed, L = fn(F, l, G), B = F.curX - _, T = F.curZ - k, N = this.engine.getFloor(), K = Math.round(F.curX), J = Math.round(F.curZ), pt = K >= 0 && J >= 0 && K < N.width && J < N.height ? N.tiles[J * N.width + K] : void 0, vt = pt?.type === E.Water;
      if (!this.reduceMotion && m.root.visible && pt?.visible && vt && L > 0) {
        const Q = m.root.userData.waterStride, lt = (Q ?? 0) + L;
        Q === void 0 || lt >= 0.5 ? (m.root.userData.waterStride = Q === void 0 ? 0 : lt % 0.5, this.wadeFx(m, F.curX, F.curZ, B, T, Q === void 0)) : m.root.userData.waterStride = lt;
      } else (!pt?.visible || !vt || !m.root.visible) && (m.root.userData.waterStride = void 0);
      const Mt = mn(F.vel, G) * (this.reduceMotion ? 0.5 : 1);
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
        Q && tu(B, T, Q.x - F.curX, Q.y - F.curZ) && (ct = Math.atan2(Q.x - F.curX, Q.y - F.curZ));
      }
      m.body.rotation.y -= m.attackTwist ?? 0, m.attackTwist = 0, m.poseRoll && (m.body.rotation.z -= m.poseRoll, m.poseRoll = 0), ct !== null && (m.body.rotation.y = this.reduceMotion ? ct : gn(m.body.rotation.y, ct, l, Pt));
      let yt = 0, St = 0, _t = 0, Lt = 0, rt = null;
      this.reduceMotion && (m.lunge.t = 0), m.lunge.t > 0 && (m.lunge.t = Math.max(0, m.lunge.t - l * (m.lunge.speed ?? 3)), rt = Mo(m.lunge.style ?? "lunge", 1 - m.lunge.t, m.missed), yt = m.lunge.dx * rt.reach, St = m.lunge.dz * rt.reach, _t = rt.pitch, Lt = rt.lift);
      let ne = null;
      m.react && (m.react.t -= l / wn[m.react.kind] * this.animSpeed, m.react.t <= 0 || this.reduceMotion ? m.react = void 0 : ne = yn(m.kind, m.joints, m.react.kind, Ts.pulse(1 - m.react.t, 0.25) * (1 - Math.max(rt?.wind ?? 0, rt?.strike ?? 0)), m.react.side));
      let re = m.kind === "slime" && !this.reduceMotion ? bo(m.kind, void 0, F.stride ?? 0, Mt) : null;
      if (m.joints) {
        m.hold = Mn(m.hold ?? 0, m.ready ?? 0, rt?.phase ?? null, l, this.reduceMotion);
        const Q = xn(m.kind, rt && m.jarred && rt.phase !== "windup" && rt.phase !== "strike" ? bn(rt) : rt, m.hold, this.reduceMotion ? 0 : Math.sin(this.elapsed * 4.5 + (m.breath ?? 0))), lt = Sn(Q, ne, ne ? 1 - 0.7 * Ts.pulse(1 - (m.react?.t ?? 0), 0.25) : 1), Rt = Math.max(rt?.wind ?? 0, rt?.strike ?? 0, m.hold * 0.7);
        re = bo(m.kind, m.joints, F.stride ?? 0, this.reduceMotion ? 0 : Mt, this.elapsed + (m.breath ?? 0), this.reduceMotion ? 1 : Rt), re && rt && (m.joints.legL ? re.joints = { legL: [rt.stance, 0, 0], legR: [-rt.stance, 0, 0] } : m.joints.legFL && (re.joints = {})), vn(m.joints, lt, re), lt && (_t += lt.pitch, Lt += lt.lift);
      }
      const so = (ho = m.root.userData).bowString ?? (ho.bowString = m.body.getObjectByName("bowString") ?? null);
      so && Pn(so, rt && m.lunge.style === "draw" ? kn(1 - m.lunge.t) : 0), rt && !this.reduceMotion && (m.attackTwist = rt.twist, m.body.rotation.y += rt.twist);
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
      const Ee = In(m.root.userData.mood);
      if (Ee.lean !== 0 && !this.reduceMotion && !rt) {
        const Q = this.heroVisual.root.position, lt = Q.x - m.root.position.x, Rt = Q.z - m.root.position.z, Dt = Math.hypot(lt, Rt);
        Dt > 0.3 && Dt < 9 && (Je += Rt / Dt * Ee.lean, ts += -(lt / Dt) * Ee.lean);
      }
      m.root.rotation.x = Je, m.root.rotation.z = ts;
      const Ps = F.stride ?? 0, ks = 1 - Mt, io = this.reduceMotion ? 0 : Math.sin(this.elapsed * 2.1 * Ee.breathRate + m.breath), oo = m.root.userData.gait === "hover", m0 = (re ? re.lift : Mt * Math.abs(Math.sin(Ps)) * 0.075) + (oo ? Math.sin(this.elapsed * 3.2 + m.breath) * 0.04 : ks * io * 8e-3), ao = F.curX + yt, no = F.curZ + St;
      m.root.position.set(ao, this.groundYAt(ao, no), no), m.wardenAura && Cn(m.root, m.wardenAura, F.targetX, F.targetZ);
      const ro = vt && !oo ? -0.09 : 0, lo = m.root.userData.wade ?? ro;
      if (m.root.userData.wade = lo + (ro - lo) * Math.min(1, l * 12), m.body.position.y = m0 + Lt + m.root.userData.wade, !m.leftLeg && m.root.userData.gait === "waddle" && (m.body.rotation.z = this.reduceMotion ? 0 : re ? re.roll : Math.sin(Ps) * 0.12 * Mt), m.leftLeg && m.rightLeg) {
        const Q = Tn(Ps, Mt, vt, this.reduceMotion);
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
        const Q = _n(m.blockT ?? 0), lt = rt ? rt.offhandY : 0, Rt = rt ? rt.offhandX : 0;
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
        const Q = this.reduceMotion ? 0 : Math.sin(this.elapsed * (Xt === "critical" ? 9 : 4.5)), lt = m.joints !== void 0 && zn(m.kind), Rt = lt || m.aspect && Xt === "critical" ? 0 : Xt === "melee" ? -0.2 + Q * 0.04 : Xt === "ranged" ? 0.1 + Q * 0.03 : -0.24 + Q * 0.06;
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
          Bn(m.body, Dt, m.body.rotation.y), m.poseRoll = Dt.roll, m.attackTwist = (m.attackTwist ?? 0) + Dt.yaw;
        };
        if (m.rising !== void 0 && !m.release && !lt)
          m.rising += l / Dn, m.rising >= 1 ? m.rising = void 0 : this.reduceMotion || Rt(Gn(m.rising));
        else if (m.release)
          m.release.u += l / An, m.release.u >= 1 ? m.release = void 0 : Rt(Rn(m.release.pose, m.release.result, this.reduceMotion ? m.release.u * 0.5 + 0.5 : m.release.u));
        else if (lt?.pose) {
          const Dt = Math.max(1, lt.total ?? 1);
          Rt(Fn(lt.pose, (Dt - (lt.turns ?? 1) + 1) / Dt, this.elapsed, this.reduceMotion));
        }
        Q && Ln(m.aspect, this.bossMood.get(z) ?? [], Q.bossPhase ?? 1, this.elapsed, this.reduceMotion);
      }
      if (m.gesture) {
        const Q = m.gesture;
        if (Q.t += l, Q.t >= _i[Q.kind] || rt) this.endGesture(m);
        else {
          const lt = Jd(Q.kind, this.reduceMotion ? 0.5 : Q.t / _i[Q.kind]);
          m.body.rotation.x += lt.bend, m.body.scale.y *= 1 - lt.sink, Q.prop && iu(Q.prop, lt);
        }
      }
      if (m.rise !== void 0) {
        m.rise += l;
        const Q = this.reduceMotion ? 1 : eu(m.rise);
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
      const z = (this.heroVisual.blockT ?? 0) > 0 || this.heroVisual.hitFlash > 0.4, m = this.heroVisual.lunge.t > 0 && !this.reduceMotion ? Mo(this.heroVisual.lunge.style ?? "lunge", 1 - this.heroVisual.lunge.t, this.heroVisual.missed) : null, F = z ? -0.18 : -0.54 + (m?.offhandY ?? 0), _ = -0.32 + (m?.offhandX ?? 0), k = z ? 0.27 : 0.2;
      this.heroVisual.shieldPivot.rotation.y += (F - this.heroVisual.shieldPivot.rotation.y) * Math.min(1, l * 12), this.heroVisual.shieldPivot.rotation.x += (_ - this.heroVisual.shieldPivot.rotation.x) * Math.min(1, l * 12), this.heroVisual.shieldPivot.position.z += (k - this.heroVisual.shieldPivot.position.z) * Math.min(1, l * 12);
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
        const F = rn(this.elapsed, m.breath ?? 0, this.reduceMotion);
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
      const F = Math.min(1, m.age / m.duration), _ = ln(m.style ?? "topple", F, m.fallDir);
      m.joints && hn(m.joints, l);
      const k = m.yaw ?? 0;
      m.root.rotation.set(-_.pitch, k, _.roll), m.body.rotation.set(0, (m.bodyYaw ?? 0) - k + _.spin, 0), m.body.position.y = _.sink, m.body.scale.set(m.baseScale * _.scaleXZ, m.baseScale * Math.max(0.02, _.scaleY), m.baseScale * _.scaleXZ), m.startX !== void 0 && m.startZ !== void 0 && m.root.position.set(m.startX + Math.sin(k) * _.slide, 0, m.startZ + Math.cos(k) * _.slide), m.root.visible = mt(this.engine.getFloor(), Math.round(m.root.position.x), Math.round(m.root.position.z)), m.root.visible && m.dust && !m.settled && F > cn(m.style ?? "topple") && (m.settled = !0, this.dustPuff(m.root.position.x + Math.sin(k) * 0.3, m.root.position.z + Math.cos(k) * 0.3, 5)), F >= 1 && (this.actorsGroup.remove(m.root), kt(m.root), this.dyingActors.splice(z, 1));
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
    const P = this.engine.state.hero, y = Kl(this.torchState, {
      heroId: P.id,
      stance: xr(P),
      guttering: Mr(P),
      fuel: yr(P),
      dimAt: Sr,
      dt: r,
      time: this.elapsed,
      reducedMotion: this.reduceMotion || this.steadyFlame
    });
    this.torchGlow = y.glow;
    const f = y.flicker, v = y.dark;
    if (this.levelGlow = Math.max(0, this.levelGlow - r / 1.6), this.heroLight.intensity = Math.max(0, 7.6 + f) * this.torchGlow * y.sputter + this.levelGlow * this.levelGlow * 6, this.heroLight.distance = (ht.HERO_LIGHT_RANGE + 1) * (0.45 + 0.55 * this.torchGlow), this.heroLight.color.copy(ht.TORCH_WARM).lerp(ht.TORCH_EMBER, Math.max(0, Math.min(1, (0.35 - this.torchGlow) / 0.3))), this.levelGlow > 0 && this.heroLight.color.lerp(ht.LEVEL_GOLD, this.levelGlow * 0.7), this.bounceLight.position.set(S.x, 0.22, S.z), this.bounceLight.color.copy(ht.BOUNCE_WARM).lerp(ht.BOUNCE_COOL, v), this.bounceLight.intensity = Math.max((1.15 + f * 0.12) * (0.35 + 0.65 * this.torchGlow) * y.sputter, 0.62 * v), this.hemiLight.color.copy(this.hemiBase.sky).lerp(ht.DARK_SKY, v * 0.65), this.hemiLight.groundColor.copy(this.hemiBase.ground).lerp(ht.DARK_GROUND, v * 0.5), this.hemiLight.intensity = this.hemiBase.intensity, this.applyMood(r), this.vision && Wh(this.vision, r, y.visionFade), !this.reduceMotion && this.heroVisual.root.visible) {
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
        const G = this.reduceMotion ? 0 : Math.sin(this.elapsed * _.speed + _.phase) * 0.32, L = this.reduceMotion ? 0 : Math.cos(this.elapsed * _.speed * 0.8 + _.phase * 1.3) * 0.28, B = this.reduceMotion ? 1 : 0.92 + Math.sin(this.elapsed * 0.75 + _.phase) * 0.1, T = _.scale * B;
        this.tmpObj.position.set(_.x + G, _.baseY, _.z + L), this.tmpObj.rotation.set(0, _.phase + (this.reduceMotion ? 0 : this.elapsed * 0.04), 0), this.tmpObj.scale.set(T, 1, T), this.tmpObj.updateMatrix(), this.mistInst.setMatrixAt(F, this.tmpObj.matrix);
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
        const _ = z.inscription, k = _?.seen && this.propMap.get("inscription")?.obj, G = -Math.sin(this.camYaw), L = -Math.cos(this.camYaw);
        let B = !1;
        const T = Math.min(1, l * 10);
        for (let N = 0; N < this.wallCoords.length; N++) {
          const { x: K, y: J, idx: pt } = this.wallCoords[N];
          if (!this.wallShown[pt]) continue;
          const vt = K - S.x, Mt = J - S.z;
          let ot = vt * G + Mt * L < -0.2 && vt * vt + Mt * Mt < 27.04;
          if (!ot && this.allyVisuals.size > 0)
            for (const yt of this.allyVisuals.values()) {
              const St = K - yt.root.position.x, _t = J - yt.root.position.z;
              if (St * G + _t * L < -0.2 && St * St + _t * _t < 12.96) {
                ot = !0;
                break;
              }
            }
          const ct = ot ? 0.22 : 1, Pt = this.wallScales[N];
          if (Math.abs(ct - Pt) > 5e-3) {
            const yt = Pt + (ct - Pt) * T;
            this.wallScales[N] = yt, this.placeWall(N, yt), B = !0;
          }
          k && _.x === K && _.y === J && (k.scale.y = this.wallScales[N]);
        }
        B ? (this.flushWalls(), this.shadowDirty = !0) : this.wallCutawaySettled = !0;
      }
    }
    for (const z of this.ambientMotes) {
      const m = this.torchPool.length ? this.torchPool[z.torchIdx % this.torchPool.length] : null, F = m && m.torch >= 0 && m.level > 0.3 ? this.torchLights[m.torch] : void 0;
      if (this.atmosphereEnabled && !this.reduceMotion && this.particleQuality !== "low" && !!(F && F.flame.visible) && F) {
        const k = (this.elapsed * z.speed + z.phase) % 1;
        this.emberCol.setHex(16773572).lerp(this.emberTint.setHex(this.emberHex), Math.min(1, k * 1.8)), k > 0.6 && this.emberCol.multiplyScalar(1 - (k - 0.6) * 1.2);
        const G = 0.04 + k * 0.08, L = Math.min(1, k * 8);
        this.pool.setStatic(
          z.slot,
          F.x - 0.04 + z.offX + Math.sin(this.elapsed * 3.5 + z.phase) * G,
          1.02 + k * 0.6 + k * k * 0.15,
          F.y + z.offZ + Math.cos(this.elapsed * 3 + z.phase) * G,
          this.emberCol.getHex(),
          0.05 * L * Math.max(0.1, 1 - k),
          0.85 * (1 - k * k)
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
        for (const k of m.mesh.children) k.material.opacity = _;
      }
    }
    for (const z of this.torchLights) {
      if (!z.flame.visible) continue;
      if (this.reduceMotion) {
        z.flame.scale.setScalar(1), z.flame.rotation.set(0, 0, 0);
        continue;
      }
      const m = this.elapsed, F = z.phase, _ = $o(m, F, !1), k = _ * 0.32 + Math.sin(m * 23.7 + F * 2.1) * 0.04, G = 1 + _ * 0.16, L = 1 - _ * 0.055;
      z.flame.scale.set(L, G, L), z.flame.rotation.z = Math.sin(m * 2.3 + F) * 0.09 + Math.sin(m * 6.1 + F * 1.7) * 0.04, z.flame.rotation.x = Math.cos(m * 1.9 + F * 0.8) * 0.06;
      const [B, T, N] = z.flame.children;
      B && (B.rotation.y = m * 1.6 + F), T && (T.rotation.y = -m * 2.4 + F, T.scale.set(0.85, 1.2 + Math.sin(m * 19 + F) * 0.1, 0.85)), N && (N.position.x = Math.sin(m * 7.3 + F * 1.9) * 0.02, N.position.y = 0.15 + Math.sin(m * 11 + F) * 0.025, N.scale.y = 0.8 + Math.max(0, k) * 1.4);
    }
    if (this.updateTorchPool(l), this.updateCelebration(l), this.updateGlow(), this.doorSwingAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [z, m] of this.doorSwingAnims.entries()) {
        m.age += r;
        const F = Math.min(1, m.age / m.duration), _ = 1 - Math.pow(1 - F, 3), k = m.opening ? _ : 1 - _;
        for (const G of this.propsGroup.children)
          if (G.userData.doorKey === z) {
            const L = G.userData.doorHinge ?? G;
            L.rotation.y = G.userData.doorBaseYaw + k * ua;
          }
        F >= 1 && this.doorSwingAnims.delete(z);
      }
    }
    if (this.chestOpenAnims.size > 0) {
      this.shadowDirty = !0;
      for (const [z, m] of this.chestOpenAnims.entries()) {
        m.age += r;
        const F = m.age * m.speed;
        if (!m.glinted && F >= dn) {
          m.glinted = !0;
          const [_, k] = z.split(",").map(Number);
          this.chestGlintBurst(_, k);
        }
        for (const _ of this.propsGroup.children) {
          if (_.userData.chestTile !== z) continue;
          const k = _.userData.chestLid;
          k && (k.rotation.x = go(F));
        }
        F >= un && this.chestOpenAnims.delete(z);
      }
    }
    this.works.tick(this.elapsed, this.reduceMotion), this.gateFalls.size > 0 && (this.shadowDirty = !0);
    for (const [z, m] of this.gateFalls) {
      const F = this.propMap.get(`dropgate:${z}`)?.obj, _ = Math.min(1, (m + l) / 0.22);
      F && (F.position.y = 1.02 * (1 - _ * _)), _ >= 1 || !F ? this.gateFalls.delete(z) : this.gateFalls.set(z, m + l);
    }
    this.fireSmokeAllowance = Math.min(2, this.fireSmokeAllowance + l * 4), this.fireEmberAllowance = Math.min(4, this.fireEmberAllowance + l * 8), this.fireTransitions = 0, this.fireHalos.length = 0;
    const A = [];
    let W = null;
    for (const z of this.propsGroup.children)
      if (z.userData.bob !== void 0)
        z.position.y = (z.userData.bobBase ?? 0.05) + Math.sin(this.elapsed * 3.5 + z.userData.bob) * (z.userData.bobAmp ?? 0.06), z.rotation.y += l * 1.4;
      else if (z.userData.idle !== void 0) {
        const m = z.userData.phase ?? 0, F = z.children[1];
        if (F && !this.reduceMotion && (F.scale.y = 1 + Math.sin(this.elapsed * 1.7 + m) * 0.012), z.userData.idle) {
          const k = this.heroVisual.root.position;
          let L = Math.atan2(k.x - z.position.x, k.z - z.position.z) - z.rotation.y;
          L = Math.atan2(Math.sin(L), Math.cos(L)), z.rotation.y += L * Math.min(1, l * 2.2);
        }
        if (z.userData.glow) {
          const k = this.reduceMotion ? 1 : 1 + Math.sin(this.elapsed * 13 + m) * 0.12 + Math.sin(this.elapsed * 23.7 + m * 2) * 0.07;
          Fc(z, k);
        }
      } else if (z.userData.swayGroup) {
        const m = z.userData.grassTile;
        m && (W ?? (W = this.thingsInView()), hl(z, ll(m.x, m.y, W, this.camYaw), l, this.reduceMotion)), cl(z, this.elapsed, this.reduceMotion) || al(z, this.elapsed, this.reduceMotion);
      } else if (z.userData.fireLayers) {
        const m = z.userData.fireLife, F = m ? Dl(m, Math.min(0.5, this.lastFrameSec)) : null, _ = z.userData.fireLayers, k = z.userData.fireGlow, G = z.userData.fireMats, L = F ? F.flame : 1;
        if (F && F.stage !== "burning" && F.stage !== "diminishing" && this.fireTransitions++, F?.stage === "out") {
          A.push(z);
          continue;
        }
        if (k) {
          const ot = z.userData.firePhase, ct = this.reduceMotion ? 1 : 1 + 0.035 * Math.sin(this.elapsed * 7 + ot) + 0.025 * Math.sin(this.elapsed * 13.1 + ot * 1.7);
          k.scale.setScalar(1.1 * ct * (F ? F.glowScale : 1));
        }
        G && F && (G.glow.opacity = 0.9 * F.glowOpacity, G.bed.opacity = 0.6 * F.scorch, G.ember.color.setRGB(0.16 + 0.84 * F.ember, 0.08 + 0.4 * F.ember, 0.05 + 0.09 * F.ember));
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
          const F = m.userData.puffPhase ?? 0, _ = m.userData.puffBaseY ?? 0.45, k = m.userData.puffBaseScale ?? 0.65;
          m.position.y = _ + Math.sin(this.elapsed * 1.9 + F) * 0.09;
          const G = k * (0.9 + Math.sin(this.elapsed * 1.4 + F) * 0.14);
          m.scale.set(G, G, 1);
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
    for (const z of A) {
      const m = z.userData.fireKey, F = this.propMap.get(m);
      if (F?.obj !== z) continue;
      this.propsGroup.remove(z), kt(z), this.propMap.delete(m);
      const _ = m.slice(5), [k, G] = _.split(",").map(Number);
      if (this.engine.getFloor().tiles[G * this.engine.getFloor().width + k]?.type === E.Water) continue;
      this.scorchTiles.add(_);
      const L = this.sharedRes(), B = new h.Mesh(L.fireBedGeo, L.scorchMat);
      B.position.set(k, 9e-3, G), B.rotation.y = (k * 1.7 + G * 2.3) % Math.PI, B.scale.setScalar(0.85), this.propsGroup.add(B), this.propMap.set(`scorch:${_}`, { obj: B, sig: "s", idx: F.idx });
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
          Xr(m.mesh, m.from, m.to, m.t, m.style), qr(m.mesh, m.style, this.elapsed, this.reduceMotion || !this.combatFlashes), m.light && m.light.position.set(m.mesh.position.x, m.mesh.position.y + 0.15, m.mesh.position.z), m.glow && (m.glow.position.set(m.mesh.position.x, 0.035, m.mesh.position.z), m.glow.material.opacity = 0.5 * Math.min(1, m.t * 4));
          const _ = Qr(m.style, m.color);
          if (m.trailAccum += l, m.trailAccum >= _.every) {
            m.trailAccum = 0;
            const k = m.mesh.position;
            this.pool.emit(k.x, k.y, k.z, (Math.random() - 0.5) * _.spread, _.rise, (Math.random() - 0.5) * _.spread, _.color, _.size, _.life, _.gravity, { shape: _.shape });
          }
        }
    }
    this.animateBrews(l);
    for (let z = this.transientFx.length - 1; z >= 0; z--) {
      const m = this.transientFx[z];
      m.age += r;
      const F = m.mesh.userData.effectPath, _ = m.kind === "ring" ? 0.34 * (1 + Math.min(1, m.age / m.life) * 3.8) : m.kind === "patch" ? 0.9 : 0, k = F ? Ye(this.engine.getFloor(), ...F) : us(this.engine.getFloor(), m.mesh.position.x, m.mesh.position.z, _);
      if (m.kind === "echo" && (m.mesh.visible = k), m.age >= m.life || !k && m.kind !== "echo")
        this.fxGroup.remove(m.mesh), kt(m.mesh), this.transientFx.splice(z, 1);
      else {
        const G = m.age / m.life;
        if (m.kind === "echo") {
          const L = m.mesh, B = Math.max(0, G);
          L.material.opacity = m.age < 0 ? 0 : (m.peak ?? 0.5) * Math.min(1, B / 0.18) * Math.min(1, (1 - B) / 0.3);
          const T = m.path, N = B * (T.length - 1), K = Math.min(T.length - 2, Math.floor(N));
          K >= 0 && L.position.set(T[K].x + (T[K + 1].x - T[K].x) * (N - K), 0, T[K].y + (T[K + 1].y - T[K].y) * (N - K)), L.rotation.y = this.camYaw, m.pose === "kneel" ? L.scale.y = 0.72 - 0.1 * Math.sin(Math.min(1, B * 1.6) * Math.PI) : !this.reduceMotion && m.pose === "work" ? L.rotation.z = 0.28 * Math.sin(m.age * 5.2) : !this.reduceMotion && m.pose === "walk" && T.length > 1 && (L.position.y = Math.abs(Math.sin(m.age * 6.5)) * 0.035);
        } else if (m.kind === "figment") {
          const L = m.mesh;
          L.material.opacity = (m.peak ?? 0.5) * Math.min(1, G / 0.3) * Math.min(1, (1 - G) / 0.45), L.rotation.y = this.camYaw, !this.reduceMotion && m.spin && (L.position.x += Math.cos(this.camYaw) * m.spin * r, L.position.z -= Math.sin(this.camYaw) * m.spin * r);
        } else if (m.kind === "ring")
          m.mesh.scale.setScalar(1 + G * 3.8), m.mesh.material.opacity = 0.85 * (1 - G);
        else if (m.kind === "pillar")
          m.mesh.scale.set(1 + G * 0.5, 1, 1 + G * 0.5), m.mesh.material.opacity = 0.5 * (1 - G);
        else if (m.kind === "rune" || m.kind === "glow") {
          const [L, B] = m.grow ?? [1, 1], T = 1 - Math.pow(1 - G, 3);
          m.mesh.scale.setScalar(L + (B - L) * T), m.spin && !this.reduceMotion && (m.mesh.rotation.z += m.spin * Math.PI * 2 * r);
          const N = Math.min(1, G / 0.2) * Math.min(1, (1 - G) / 0.5);
          m.mesh.material.opacity = (m.peak ?? 0.8) * N;
        } else if (m.kind === "embers") {
          const L = Math.ceil((m.left ?? 0) * (1 - G)), B = m.mesh.position;
          for (; (m.left ?? 0) > L; ) {
            m.left = (m.left ?? 0) - 1;
            const T = Math.random() * Math.PI * 2, N = 0.15 + Math.random() * 0.55;
            this.pool.emit(B.x + Math.cos(T) * N, 0.1 + Math.random() * 0.3, B.z + Math.sin(T) * N, Math.cos(T) * 0.12, 0.9 + Math.random() * 0.9, Math.sin(T) * 0.12, Math.random() < 0.3 ? 16774084 : m.color ?? 16103746, 0.06 + Math.random() * 0.05, 0.9 + Math.random() * 0.6, -0.3, { shape: "soft", turbulence: 0.25 });
          }
        } else if (m.kind === "cone" || m.kind === "patch")
          m.mesh.material.opacity = (this.combatFlashes ? 0.58 : 0.2) * (1 - G);
        else if (m.kind === "beam") {
          const L = m.mesh.material;
          L.opacity = (this.combatFlashes ? 1 : 0.2) * (1 - G);
        }
      }
    }
    this.ensureRegionParticles();
    const g = this.engine.getFloor();
    for (const z of this.regionParticles) {
      this.builtRegion === "metropolis" ? (z.y += r * z.speed * 0.85, z.y > 2.2 && (z.y = 0.2)) : this.builtRegion === "halls" ? (z.y -= r * z.speed * 0.55, z.y < 0.15 && (z.y = 2.2)) : z.y = Math.max(0.2, Math.min(1.9, z.y + Math.sin(this.elapsed * 1.4 + z.phase) * r * 0.18));
      const m = S.x + z.offX + Math.sin(this.elapsed * 0.7 + z.phase) * 0.28, F = S.z + z.offZ + Math.cos(this.elapsed * 0.65 + z.phase) * 0.28, _ = Math.round(m), k = Math.round(F), G = _ >= 0 && k >= 0 && _ < g.width && k < g.height ? g.tiles[k * g.width + _] : null, L = !!(G && G.visible && G.type !== E.Wall && G.type !== E.DoorSecret && G.type !== E.Chasm), B = this.regionMote;
      this.pool.setStatic(z.slot, m, Math.max(0.15, z.y), F, B.color, B.size, L ? B.alpha : 0);
    }
    if (this.updateAmbientLife(r, g, S), this.regionSweepTimer > 0) {
      this.regionSweepTimer = Math.max(0, this.regionSweepTimer - r);
      const z = this.regionSweepTimer / 1.4;
      this.camYaw = this.regionSweepYawBase + Math.sin(z * Math.PI) * 0.16;
    }
    this.pool.update(l, this.glowMat.uniforms.uScale.value, g);
    for (let z = this.floorSplats.length - 1; z >= 0; z--) {
      const m = this.floorSplats[z];
      if (m.age += r, m.age >= m.life || !mt(g, Math.round(m.mesh.position.x), Math.round(m.mesh.position.z)))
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
        const _ = this.frustumSize * this.camModeZoom / Math.max(0.1, this.camera.zoom), k = Bh({
          hero: z.hero,
          floor: m,
          foes: m.enemies,
          points: [m.exit, ...m.chests.filter((G) => !G.opened)],
          maxLean: _ * 0.16,
          solid: this.composeSolidSet,
          doorTypes: this.composeDoorSet,
          rangedTarget: m.enemies.find((G) => G.hp > 0 && !G.isAlly && m.tiles[G.y * m.width + G.x]?.visible && Math.max(Math.abs(G.x - z.hero.x), Math.abs(G.y - z.hero.y)) > 1.6) ?? null
        });
        this.composeGoal.set(k.x, 0, k.z);
      }
    } else
      this.composeGoal.set(0, 0, 0);
    if (this.landmarkBeat) {
      const z = this.landmarkBeat, m = this.engine.state, _ = this.engine.getFloor().enemies.some((k) => k.hp > 0 && !k.isAlly && k.aiState === "hunting" && Math.max(Math.abs(k.x - m.hero.x), Math.abs(k.y - m.hero.y)) <= 7);
      if (this.elapsed > z.until || _ || !this.followHero)
        this.landmarkBeat = null, this.composeKey = "";
      else {
        const k = this.frustumSize * this.camModeZoom / Math.max(0.1, this.camera.zoom), G = z.x - m.hero.x, L = z.z - m.hero.y, B = Math.hypot(G, L), T = k * 0.24, N = B > T ? T / B : 0.7;
        this.composeGoal.set(G * N, 0, L * N);
      }
    }
    this.composeNow.lerp(this.composeGoal, 1 - Math.exp(-2.6 * Math.min(0.5, r))), this.composeNow.distanceToSquared(this.composeGoal) < 1e-5 && this.composeNow.copy(this.composeGoal);
    const I = this.followHero ? this.desiredTargetTmp.set(S.x + this.composeNow.x, 0, S.z + this.composeNow.z) : this.desiredTargetTmp.set(S.x + this.panOffset.x, 0, S.z + this.panOffset.z), C = this.followHero ? 14 : 8, D = l < r ? Math.min(1, l * 8) : 1 - Math.exp(-C * Math.min(0.5, this.lastFrameSec));
    this.camTarget.lerp(I, D);
    let R = 0, H = 0;
    if (!this.reduceMotion) {
      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - r * 2.1);
        const z = this.trauma * this.trauma * 0.42;
        R += (Math.sin(this.elapsed * 58) + (Math.random() - 0.5)) * z, H += (Math.cos(this.elapsed * 63) + (Math.random() - 0.5)) * z;
      }
      this.shakeTime > 0 && (this.shakeTime = Math.max(0, this.shakeTime - r), R += (Math.random() - 0.5) * this.shakeIntensity, H += (Math.random() - 0.5) * this.shakeIntensity);
    }
    this.camPitch += (this.camPitchTarget - this.camPitch) * Math.min(1, r * 6), Math.abs(this.camModeZoomTarget - this.camModeZoom) > 2e-3 && (this.camModeZoom += (this.camModeZoomTarget - this.camModeZoom) * Math.min(1, r * 6), this.handleResize());
    const O = Math.hypot(24, 21), $ = Math.cos(this.camPitch) * O, Y = Math.sin(this.camPitch) * O;
    if (this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * $ + R,
      Y,
      this.camTarget.z + Math.cos(this.camYaw) * $ + H
    ), this.camera.lookAt(this.camTarget.x + R, 0, this.camTarget.z + H), this.viewCam === this.persp) {
      const m = (this.camera.top - this.camera.bottom) / this.camera.zoom / 2 / Math.tan(h.MathUtils.degToRad(this.persp.fov / 2));
      this.perspTargetTmp.set(this.camTarget.x + R, 0, this.camTarget.z + H), this.perspDirTmp.copy(this.camera.position).sub(this.perspTargetTmp).normalize(), this.persp.position.copy(this.perspTargetTmp).addScaledVector(this.perspDirTmp, m), this.persp.lookAt(this.perspTargetTmp);
      const F = Math.max(1, this.container.clientWidth), _ = Math.max(1, this.container.clientHeight);
      this.persp.aspect !== F / _ && (this.persp.aspect = F / _);
      const k = this.camera.view;
      k && k.enabled ? this.persp.setViewOffset(F, _, k.offsetX, k.offsetY, F, _) : this.persp.clearViewOffset(), this.persp.updateProjectionMatrix();
    }
    if (this.renderPass && (this.renderPass.camera = this.viewCam), this.scene.fog instanceof h.Fog) {
      const z = this.viewCam === this.persp ? this.persp.position.distanceTo(this.camTarget) : O, m = this.viewCam === this.persp, F = Math.max(0, this.frustumSize - 24) * 0.6;
      this.scene.fog.near = z + (m ? 5.5 : 7.5) + F, this.scene.fog.far = z + (m ? 22 : 30) + F;
    }
    this.updateModelLod(t), this.syncPointLightOcclusion(), (this.singlePassDirty || this.lastSceneCounts[0] !== this.fxGroup.children.length || this.lastSceneCounts[1] !== this.propsGroup.children.length || this.lastSceneCounts[2] !== this.actorsGroup.children.length || this.lastSceneCounts[3] !== this.worldGroup.children.length) && (mu(this.scene), this.singlePassDirty = !1, this.lastSceneCounts[0] = this.fxGroup.children.length, this.lastSceneCounts[1] = this.propsGroup.children.length, this.lastSceneCounts[2] = this.actorsGroup.children.length, this.lastSceneCounts[3] = this.worldGroup.children.length), this.renderer.info.reset(), this.gpuTimer?.begin(t);
    const X = Ma(this.worldGroup, this.viewCam);
    this.shadowDirty && this.renderer.shadowMap.enabled && (this.renderer.shadowMap.needsUpdate = !0, this.shadowDirty = !1);
    try {
      this.postEnabled ? this.composer.render() : this.renderer.render(this.scene, this.viewCam);
    } finally {
      xa(X), this.gpuTimer?.end();
    }
    if (this.pacer.recordDrawnFrame(t, performance.now() - a), this.litSpanTick++ % 30 === 1) {
      const z = this.engine.getFloor();
      let m = 1 / 0, F = -1 / 0;
      const _ = this.litSpanTmp;
      for (let k = 0; k < z.tiles.length; k++) {
        const G = z.tiles[k];
        !G.visible || je(G.type) || (_.set(k % z.width, 0, Math.floor(k / z.width)).project(this.viewCam), _.x < m && (m = _.x), _.x > F && (F = _.x));
      }
      F > m && (this.container.dataset.litSpan = (Math.min(1, F) - Math.max(-1, m)) / 2 + "");
    }
    if (this.callbacks.onFloatersUpdate && this.floaters.length > 0) {
      const z = this.container.clientWidth, m = this.container.clientHeight, F = [];
      for (let _ = this.floaters.length - 1; _ >= 0; _--) {
        const k = this.floaters[_];
        if (k.age += l, k.age >= k.duration || !mt(this.engine.getFloor(), Math.round(k.worldX), Math.round(k.worldZ))) {
          this.floaters.splice(_, 1);
          continue;
        }
        const G = k.age / k.duration, L = 1 - (1 - G) * (1 - G), B = new h.Vector3(k.worldX, k.worldY + L * 0.75, k.worldZ);
        B.project(this.viewCam);
        const T = this.reduceMotion || k.age >= 0.14 ? 1 : 1 + (1 - k.age / 0.14) * 0.55;
        F.push({
          id: k.id,
          text: k.text,
          color: k.color,
          x: (B.x * 0.5 + 0.5) * z + k.drift * Math.min(1, k.age / 0.2),
          y: (-B.y * 0.5 + 0.5) * m + k.lift,
          opacity: G < 0.66 ? 1 : Math.max(0, (1 - G) / 0.34),
          scale: k.scale * T,
          kind: k.kind
        });
      }
      this.hadProjectedFloaters = F.length > 0, this.callbacks.onFloatersUpdate(F);
    } else this.callbacks.onFloatersUpdate && this.hadProjectedFloaters && (this.hadProjectedFloaters = !1, this.callbacks.onFloatersUpdate([]));
  }
  dispose() {
    cancelAnimationFrame(this.rafId), Oi.delete(this.programKeeper), this.programKeeper.dispose(), this.works.clear(), window.clearTimeout(this.contextLostTimer), this.crashed = !0, this.hadProjectedFloaters && this.callbacks.onFloatersUpdate?.([]), this.hadProjectedFloaters = !1, this.renderer.domElement.removeEventListener("webglcontextlost", this.onContextLost), this.renderer.domElement.removeEventListener("webglcontextrestored", this.onContextRestored), this.resetProps();
    for (const t of [this.worldGroup, this.actorsGroup, this.fxGroup, this.overlayGroup, this.coopGroup, this.matchGroup, this.flameGroup])
      this.clearGroup(t);
    this.pathMarkers = [], this.previewPathSig = "", this.previewStepInst && (this.previewStepInst.dispose(), this.previewStepInst = null), this.previewDestMesh && (this.previewDestMesh.geometry.dispose(), this.previewDestMesh.material.dispose(), this.previewDestMesh = null), this.unsub?.(), this.resizeObserver.disconnect(), this.textures.dispose(), this.staticFloorGeos?.dispose(), this.staticFloorGeos = null, this.mistTex?.dispose(), this.tileLight?.texture.dispose(), this.lavaMask?.texture.dispose(), this.wallOcclusion?.texture.dispose(), this.vision?.texture.dispose(), this.shoreTex?.dispose(), this.waterField?.texture.dispose(), this.dirLight.shadow.map?.dispose(), this.previewStepGeo.dispose(), this.previewStepMat.dispose(), this.composerTarget.dispose(), this.bloomPass.dispose(), this.outputPass.dispose(), this.composer.dispose(), this.glowGeo.dispose(), this.pool.dispose(), this.projectilePool.clear(), this.lightPool.dispose(), this.glowMat.dispose(), this.resizeTorchPool(0), this.gpuTimer?.dispose(), this.gpuTimer = null, this.lightOcclusion.dispose(), this.recoveryBanner.dispose(), this.renderer.renderLists?.dispose(), this.renderer.dispose(), this.renderer.domElement.parentElement === this.container && this.container.removeChild(this.renderer.domElement);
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
let Ua = ht;
const Bu = 0.14;
function Eu(i, t, s) {
  const e = i.tiles[s * i.width + t];
  if (!e || !e.explored) return 0;
  switch (e.type) {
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
  if (o && !o.rewardClaimed && o.x === t && o.y === s) return 1.5;
  if (o && !o.prisonerFreed && o.prisonerX === t && o.prisonerY === s) return 1.4;
  const a = i.explorer;
  return a && a.state === "waiting" && a.x === t && a.y === s ? 0.9 : i.chests.some((n) => !n.opened && n.x === t && n.y === s) ? 0.8 : i.barrels?.some((n) => n.intact && n.x === t && n.y === s) ? 0.9 : 0;
}
function Ou(i, t, s, e = [], o = [], a) {
  const n = new h.Ray(t, s), r = new h.Box3(), l = new h.Vector3();
  let c = null;
  const d = (g, I, C = !1) => {
    if (!n.intersectBox(r, l)) return;
    const D = l.distanceToSquared(t);
    (!c || D < c.d) && (c = { x: g, y: I, d: D, wall: C ? { px: l.x, pz: l.z } : void 0 });
  }, u = (g, I, C, D = 0.45, R = !1) => {
    C <= 0 || (r.min.set(g - D, 0.05, I - D), r.max.set(g + D, C, I + D), d(g, I, R));
  };
  for (let g = 0; g < i.height; g++)
    for (let I = 0; I < i.width; I++) u(I, g, Eu(i, I, g));
  for (const g of e) g.hp > 0 && u(g.x, g.y, 1.1 * (g.scale ?? 1));
  const p = i.inscription;
  let w = 1.12;
  for (let g = 0; g < o.length; g++) {
    const I = o[g], C = I.h * (a ? a[g] ?? 1 : 1);
    i.tiles[I.y * i.width + I.x]?.explored && u(I.x, I.y, C - 0.05, 0.5, !0), p?.x === I.x && p.y === I.y && (w = C);
  }
  if (p?.seen) {
    const g = p.fx - p.x, I = p.fy - p.y;
    if (s.x * g + s.z * I < 0) {
      const C = p.x + g * 0.56, D = p.y + I * 0.56, R = g ? 0.09 : 0.45, H = I ? 0.09 : 0.45;
      r.min.set(C - R, 0.1 * w, D - H), r.max.set(C + R, 0.94 * w, D + H), d(p.x, p.y);
    }
  }
  const M = c;
  if (!M) return null;
  if (!M.wall) return { x: M.x, y: M.y };
  const S = M.wall.px - M.x, P = M.wall.pz - M.y;
  let y = 0, f = 0;
  Math.abs(S) > 0.49 || Math.abs(P) > 0.49 ? Math.abs(S) >= Math.abs(P) ? y = Math.sign(S) : f = Math.sign(P) : Math.abs(s.x) >= Math.abs(s.z) ? y = -Math.sign(s.x) : f = -Math.sign(s.z);
  const v = M.x + y, A = M.y + f, W = i.tiles[A * i.width + v];
  return v >= 0 && A >= 0 && v < i.width && A < i.height && W?.explored && Qa(W.type) ? { x: v, y: A } : null;
}
function Wu(i, t, s, e, o, a) {
  const n = o - s, r = a - e, l = n * n + r * r, c = l > 0 ? Math.max(0, Math.min(1, ((i - s) * n + (t - e) * r) / l)) : 0;
  return Math.hypot(i - (s + c * n), t - (e + c * r));
}
function Vu(i, t, s) {
  if (s.kind === "line") return [];
  const e = s.kind === "adjacent" ? 1 : Math.max(1, s.range ?? 1), o = [];
  for (let a = t.y - e; a <= t.y + e; a++)
    for (let n = t.x - e; n <= t.x + e; n++) {
      if (n < 0 || a < 0 || n >= i.width || a >= i.height) continue;
      const r = i.tiles[a * i.width + n];
      !r?.visible || je(r.type) || Hs(i, t, e, n, a) === null && o.push({ x: n, y: a });
    }
  return o;
}
export {
  Ua as DungeonRenderer,
  Vu as aimReachTiles,
  Vi as disposeMaterial,
  Na as ownedTexture,
  Ou as pickTallTile,
  Fu as sanitizeCameraSnapshot
};
